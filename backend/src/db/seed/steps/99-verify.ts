import { eq, sql } from 'drizzle-orm';
import { db } from '../../index';
import { users } from '../../schema/users';
import { passwordHasher } from '../../../services/auth/password-hasher';
import { reconciliationService } from '../../../services/finance/ReconciliationService';
import { ledgerProblems, resequenceLedger } from '../lib/ledger';
import { at, stampAt, timeZoneColumns } from '../lib/stamp';
import { HORIZON_END_DATE, horizonDays } from '../lib/horizon';
import { DEMO_ADMIN, DEMO_OWNERS, DEMO_PASSWORD, DEMO_PLAYERS, EMPTY_WALLET_KEY, FEATURED_PLAYER, FEATURED_PLAYER_KEY, MAIN_FINAL_BALANCE, MAIN_PLAYER_KEY } from '../data/people';
import { walletService } from '../../../services/payments/WalletService';
import { walletTopUpService } from '../../../services/payments/WalletTopUpService';
import type { SeedContext } from '../context';
import { existsSync } from 'fs';
import { FACILITY_IMAGE_MAX, FACILITY_IMAGE_MIN } from '../../schema/facilities';
import { privateMediaService } from '../../../services/media/PrivateMediaService';

/** Final fix-ups and checks. Any problem fails the seed: a broken demo dataset is worse than none. */
export async function finalizeAndVerify(ctx: SeedContext): Promise<void> {
  // The main account tops up yesterday evening so the live demo can book and register.
  const main = ctx.players.get(MAIN_PLAYER_KEY)!;
  const wallet = await walletService.getWallet(main.id);
  const missing = MAIN_FINAL_BALANCE - Number(wallet.available);
  if (missing > 0) {
    const amount = Math.ceil(missing / 100_000) * 100_000;
    await stampAt(ctx.clock.at(-1, '20:30'), async () => {
      const topUp = await walletTopUpService.createTopUp({ userId: main.id, amount, provider: 'MOCK', idempotencyKey: 'seed-final-topup-main' });
      await walletTopUpService.mockConfirm(topUp.topUpId, main.id);
    });
  }
  const resequenced = await resequenceLedger();
  // wallet_accounts rows are created lazily by the first money movement: date them like the ledger.
  await db.execute(sql`
    UPDATE wallet_accounts a SET created_at = l.first_at, updated_at = l.last_at
    FROM (SELECT user_id, MIN(created_at) AS first_at, MAX(created_at) AS last_at FROM wallet_ledger_entries GROUP BY user_id) l
    WHERE a.user_id = l.user_id`);

  // People read their old notifications: only the last 3 days stay unread.
  await db.execute(sql`
    UPDATE notifications SET read_at = created_at + interval '2 hours'
    WHERE read_at IS NULL AND created_at < (now() AT TIME ZONE 'UTC') - interval '3 days'`);

  const problems = await ledgerProblems();

  // Every "something happened" timestamp must be in the past. Columns that legitimately point
  // to the future (expiries, schedules, lock windows, tournament dates) are excluded.
  const FUTURE_OK = new Set(['expires_at', 'locked_until', 'next_attempt_at', 'resend_available_at', 'booking_deadline_at', 'scheduled_at',
    'start_at', 'registration_start', 'registration_end', 'tournament_start', 'tournament_end', 'reminder_sent_for', 'last_seen_at']);
  const columns = await db.execute(sql`
    SELECT table_name, column_name FROM information_schema.columns
    WHERE table_schema = 'public' AND data_type LIKE 'timestamp%' AND table_name <> 'custom_migration_history'`);
  const soon = new Date(Date.now() + 60_000);
  for (const { table_name: table, column_name: column } of columns.rows as Array<{ table_name: string; column_name: string }>) {
    if (FUTURE_OK.has(column)) continue;
    const result = await db.execute(sql`SELECT COUNT(*) AS n FROM ${sql.identifier(table)} WHERE ${sql.identifier(column)} > ${await at(table, column, soon)}`);
    const n = Number((result.rows[0] as { n: string }).n);
    if (n > 0) problems.push(`${table}.${column}: ${n} rows dated in the future`);
  }

  // The Admin Finance reconciliation itself must find nothing (each range it offers + all data).
  for (const query of [{ range: 'today' }, { range: '7d' }, { range: '30d' }, { range: 'this_month' },
    { range: 'custom', startDate: ctx.clock.date(-60), endDate: ctx.clock.date(10) }]) {
    const report = await reconciliationService.run(query) as { discrepancies: Array<{ key: string; expected: string; actual: string }> };
    for (const d of report.discrepancies) problems.push(`reconciliation ${query.range}: ${d.key} expected ${d.expected}, actual ${d.actual}`);
  }

  const empty = await walletService.getWallet(ctx.players.get(EMPTY_WALLET_KEY)!.id);
  if (Number(empty.balance) !== 0) problems.push(`${EMPTY_WALLET_KEY} should have an empty wallet, has ${empty.balance}`);

  const outbox = await db.execute(sql`SELECT COUNT(*) AS n FROM email_outbox`);
  if (Number((outbox.rows[0] as { n: string }).n) > 0) problems.push('email_outbox is not empty: the seed must never send e-mail');

  for (const email of [DEMO_ADMIN.email, DEMO_OWNERS[0].email, DEMO_PLAYERS[0].email, FEATURED_PLAYER.email]) {
    const [row] = await db.select({ hash: users.passwordHash }).from(users).where(eq(users.email, email));
    if (!row || !(await passwordHasher.verify(DEMO_PASSWORD, row.hash))) problems.push(`${email}: cannot sign in with the demo password`);
  }

  // Plan 20: every facility shows 3–10 photos whose files exist; the photo-review demo is in place.
  const photoCounts = await db.execute(sql`
    SELECT f.name, COUNT(fi.id)::int AS n FROM facilities f LEFT JOIN facility_images fi ON fi.facility_id = f.id
    WHERE f.deleted_at IS NULL GROUP BY f.id, f.name HAVING COUNT(fi.id) < ${FACILITY_IMAGE_MIN} OR COUNT(fi.id) > ${FACILITY_IMAGE_MAX}`);
  for (const row of photoCounts.rows as { name: string; n: number }[]) problems.push(`${row.name}: ${row.n} photos, expected ${FACILITY_IMAGE_MIN}–${FACILITY_IMAGE_MAX}`);
  const keys = await db.execute(sql`
    SELECT m.storage_key FROM facility_images fi JOIN media_files m ON m.id IN (fi.media_id, fi.thumb_media_id)`);
  let missingFiles = 0;
  for (const row of keys.rows as { storage_key: string }[]) {
    if (!existsSync(privateMediaService.storage.pathFor(row.storage_key))) missingFiles++;
  }
  if (missingFiles) problems.push(`${missingFiles} facility photo files are missing from private storage`);
  const imageReviews = await db.execute(sql`SELECT status, COUNT(*)::int AS n FROM court_owner_reviews WHERE kind = 'IMAGE_CHANGE' GROUP BY status`);
  const byStatus = new Map((imageReviews.rows as { status: string; n: number }[]).map(row => [row.status, row.n]));
  if (byStatus.get('PENDING') !== 1 || byStatus.get('REJECTED') !== 1) problems.push(`photo review demo: expected 1 pending and 1 rejected IMAGE_CHANGE, got ${JSON.stringify(Object.fromEntries(byStatus))}`);

  problems.push(...await horizonProblems(ctx));

  if (problems.length > 0) throw new Error(`Seed verification failed:\n  - ${problems.join('\n  - ')}`);
  ctx.log(`Kiểm tra: sổ ví khớp số dư (${resequenced} dòng sắp lại theo thời gian), đối soát Tài chính 0 chỗ lệch, không gửi email, đăng nhập được, mỗi cơ sở đủ ảnh, dữ liệu liên tục đến ${HORIZON_END_DATE}`);
}

export async function printSummary(): Promise<void> {
  const tables = ['users', 'player_profiles', 'facilities', 'courts', 'court_pricings', 'court_owner_reviews', 'court_slot_blocks', 'bookings', 'payments', 'payment_refunds', 'owner_earning_settlements', 'wallet_top_ups', 'wallet_ledger_entries', 'wallet_holds', 'wallet_payout_requests', 'wallet_bank_accounts', 'posts', 'post_comments', 'post_reactions', 'user_blocks', 'conversations', 'messages', 'message_reactions', 'matchmaking_requests', 'matchmaking_invitations', 'matches', 'match_players', 'booking_cost_shares', 'player_ratings', 'tournaments', 'tournament_registrations', 'tournament_teams', 'tournament_matches', 'tournament_ranking_points', 'skill_rating_events', 'skill_level_changes', 'reports', 'system_config_audit', 'notifications'];
  const select = sql.join(tables.map(t => sql`(SELECT COUNT(*) FROM ${sql.identifier(t)}) AS ${sql.identifier(t)}`), sql`, `);
  const counts = (await db.execute(sql`SELECT ${select}`)).rows[0] as Record<string, string>;
  console.log('\nSố bản ghi:');
  for (const t of tables) console.log(`  ${t.padEnd(24)} ${counts[t]}`);
}

/** SQL for the Vietnam calendar date of `table.column`, whatever its timestamp type. */
async function localDate(table: string, column: string) {
  const id = sql`${sql.identifier(table)}.${sql.identifier(column)}`;
  return (await timeZoneColumns()).has(`${table}.${column}`) ? sql`((${id} AT TIME ZONE 'Asia/Ho_Chi_Minh')::date)` : sql`((${id} + interval '7 hours')::date)`;
}

/** Calendar days of [from, to] (Vietnam dates, as `YYYY-MM-DD`) for which `exists` finds nothing. */
async function emptyDays(ctx: SeedContext, from: number, to: number, existsFor: (day: ReturnType<typeof sql>) => Promise<ReturnType<typeof sql>>): Promise<string[]> {
  const day = sql`d.day`;
  const result = await db.execute(sql`
    SELECT d.day::text AS day FROM generate_series(${ctx.clock.date(from)}::date, ${ctx.clock.date(to)}::date, interval '1 day') AS d(day)
    WHERE NOT EXISTS (${await existsFor(day)}) ORDER BY 1`);
  return (result.rows as Array<{ day: string }>).map(r => r.day);
}

/**
 * The demo timeline is continuous: scheduled data (bookings, games, tournaments) exists for every
 * day from today to HORIZON_END_DATE, and what already happened (games, posts, chats) for every
 * day of the weeks before. The second featured account has his own data and the Admin raised
 * the booking window to cover the whole period.
 */
async function horizonProblems(ctx: SeedContext): Promise<string[]> {
  const problems: string[] = [];
  const days = horizonDays(ctx.clock);
  const report = (what: string, missing: string[]) => {
    if (missing.length > 0) problems.push(`${what}: no data on ${missing.length} day(s): ${missing.slice(0, 6).join(', ')}${missing.length > 6 ? ', …' : ''}`);
  };

  if (days > 0) {
    const bookingDate = sql`b.booking_date`;
    report('bookings', await emptyDays(ctx, 1, days, async day => sql`SELECT 1 FROM bookings b WHERE ${bookingDate} = ${day}::date AND b.status IN ('PENDING_PAYMENT', 'CONFIRMED', 'IN_PROGRESS')`));
    const startDay = (await timeZoneColumns()).has('matchmaking_requests.start_at') ? sql`((r.start_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date)` : sql`((r.start_at + interval '7 hours')::date)`;
    // A game can be found within 3 days from any day: no gap between recruitment start dates is wider.
    const starts = (await db.execute(sql`SELECT DISTINCT ${startDay}::text AS d FROM matchmaking_requests r WHERE r.status NOT IN ('CANCELLED', 'EXPIRED') ORDER BY 1`)).rows as Array<{ d: string }>;
    const dates = [ctx.clock.date(0), ...starts.map(r => r.d).filter(d => d > ctx.clock.date(0) && d <= HORIZON_END_DATE), HORIZON_END_DATE];
    for (let i = 1; i < dates.length; i += 1) {
      const gap = (Date.parse(dates[i]) - Date.parse(dates[i - 1])) / 86_400_000;
      if (gap > 3) problems.push(`matchmaking: no recruitment between ${dates[i - 1]} and ${dates[i]}`);
    }
    const open = (await db.execute(sql`SELECT COUNT(*)::int AS n FROM matchmaking_requests WHERE status = 'OPEN' AND start_at > now() + interval '40 days'`)).rows[0] as { n: number };
    if (days > 45 && open.n === 0) problems.push('matchmaking: no open recruitment more than 40 days ahead');
    const regStart = await localDate('tournaments', 'registration_start');
    const end = await localDate('tournaments', 'tournament_end');
    report('tournaments', await emptyDays(ctx, 0, days, async day => sql`SELECT 1 FROM tournaments WHERE deleted_at IS NULL
      AND status IN ('OPEN_FOR_REGISTRATION', 'REGISTRATION_CLOSED', 'READY', 'IN_PROGRESS') AND ${regStart} <= ${day}::date AND ${end} >= ${day}::date`));
    const [window] = (await db.execute(sql`SELECT config_value FROM system_configs WHERE config_key = 'BOOKING_ADVANCE_WINDOW_DAYS'`)).rows as Array<{ config_value: string }>;
    if (!window || Number(window.config_value) < days) problems.push(`BOOKING_ADVANCE_WINDOW_DAYS (${window?.config_value ?? 'default 7'}) does not reach ${HORIZON_END_DATE} (${days} days)`);
  }

  const postDay = await localDate('posts', 'published_at');
  report('posts', await emptyDays(ctx, -44, -1, async day => sql`SELECT 1 FROM posts WHERE published_at IS NOT NULL AND deleted_at IS NULL AND hidden_at IS NULL AND ${postDay} = ${day}::date`));
  const messageDay = await localDate('messages', 'created_at');
  report('messages', await emptyDays(ctx, -26, -1, async day => sql`SELECT 1 FROM messages WHERE ${messageDay} = ${day}::date`));
  const playedDay = await localDate('matches', 'scheduled_at');
  report('completed games', await emptyDays(ctx, -41, -1, async day => sql`SELECT 1 FROM matches WHERE status = 'COMPLETED' AND ${playedDay} = ${day}::date`));
  const bookedDay = sql`b.booking_date`;
  report('played bookings', await emptyDays(ctx, -40, -1, async day => sql`SELECT 1 FROM bookings b WHERE ${bookedDay} = ${day}::date AND b.status = 'COMPLETED'`));

  const players = await db.execute(sql`SELECT COUNT(*)::int AS n FROM users WHERE role = 'PLAYER'`);
  const expectedPlayers = DEMO_PLAYERS.length + 1;
  if ((players.rows[0] as { n: number }).n !== expectedPlayers) problems.push(`expected ${expectedPlayers} players, found ${(players.rows[0] as { n: number }).n}`);

  const featured = ctx.players.get(FEATURED_PLAYER_KEY)!;
  const own = (await db.execute(sql`SELECT
      (SELECT COUNT(*)::int FROM bookings WHERE player_id = ${featured.id} AND status = 'CONFIRMED' AND booking_date > current_date) AS upcoming,
      (SELECT COUNT(*)::int FROM bookings WHERE player_id = ${featured.id} AND status = 'COMPLETED') AS played,
      (SELECT COUNT(*)::int FROM tournament_registrations r WHERE r.cancelled_at IS NULL AND (r.player_id = ${featured.id}
        OR r.team_id IN (SELECT team_id FROM tournament_team_players WHERE player_id = ${featured.id}))) AS tournaments,
      (SELECT COUNT(*)::int FROM match_players WHERE player_id = ${featured.id}) AS games,
      (SELECT COUNT(*)::int FROM posts WHERE author_id = ${featured.id} AND deleted_at IS NULL) AS posts,
      (SELECT COUNT(*)::int FROM conversation_members WHERE user_id = ${featured.id}) AS chats`)).rows[0] as Record<'upcoming' | 'played' | 'tournaments' | 'games' | 'posts' | 'chats', number>;
  // The featured account's plans (bookings up to +12 days, tournaments ending by +19) only fit when enough of the timeline is left.
  if (days >= 20) {
    if (own.upcoming < 3) problems.push(`${FEATURED_PLAYER.email}: only ${own.upcoming} upcoming bookings`);
    if (own.tournaments < 2) problems.push(`${FEATURED_PLAYER.email}: only ${own.tournaments} tournament registrations`);
  }
  if (own.played < 2) problems.push(`${FEATURED_PLAYER.email}: only ${own.played} played bookings`);
  if (own.games < 2) problems.push(`${FEATURED_PLAYER.email}: only ${own.games} games`);
  if (own.posts < 2) problems.push(`${FEATURED_PLAYER.email}: only ${own.posts} posts`);
  if (own.chats < 3) problems.push(`${FEATURED_PLAYER.email}: only ${own.chats} chats`);
  return problems;
}
