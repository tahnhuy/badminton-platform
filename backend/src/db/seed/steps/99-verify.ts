import { eq, sql } from 'drizzle-orm';
import { db } from '../../index';
import { users } from '../../schema/users';
import { passwordHasher } from '../../../services/auth/password-hasher';
import { reconciliationService } from '../../../services/finance/ReconciliationService';
import { ledgerProblems, resequenceLedger } from '../lib/ledger';
import { at, stampAt } from '../lib/stamp';
import { DEMO_ADMIN, DEMO_OWNERS, DEMO_PASSWORD, DEMO_PLAYERS, EMPTY_WALLET_KEY, MAIN_FINAL_BALANCE, MAIN_PLAYER_KEY } from '../data/people';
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

  for (const email of [DEMO_ADMIN.email, DEMO_OWNERS[0].email, DEMO_PLAYERS[0].email]) {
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

  if (problems.length > 0) throw new Error(`Seed verification failed:\n  - ${problems.join('\n  - ')}`);
  ctx.log(`Kiểm tra: sổ ví khớp số dư (${resequenced} dòng sắp lại theo thời gian), đối soát Tài chính 0 chỗ lệch, không gửi email, đăng nhập được, mỗi cơ sở đủ ảnh`);
}

export async function printSummary(): Promise<void> {
  const tables = ['users', 'player_profiles', 'facilities', 'courts', 'court_pricings', 'court_owner_reviews', 'court_slot_blocks', 'bookings', 'payments', 'payment_refunds', 'owner_earning_settlements', 'wallet_top_ups', 'wallet_ledger_entries', 'wallet_holds', 'wallet_payout_requests', 'wallet_bank_accounts', 'posts', 'post_comments', 'post_reactions', 'user_blocks', 'conversations', 'messages', 'message_reactions', 'matchmaking_requests', 'matchmaking_invitations', 'matches', 'match_players', 'booking_cost_shares', 'player_ratings', 'tournaments', 'tournament_registrations', 'tournament_teams', 'tournament_matches', 'tournament_ranking_points', 'skill_rating_events', 'skill_level_changes', 'reports', 'system_config_audit', 'notifications'];
  const select = sql.join(tables.map(t => sql`(SELECT COUNT(*) FROM ${sql.identifier(t)}) AS ${sql.identifier(t)}`), sql`, `);
  const counts = (await db.execute(sql`SELECT ${select}`)).rows[0] as Record<string, string>;
  console.log('\nSố bản ghi:');
  for (const t of tables) console.log(`  ${t.padEnd(24)} ${counts[t]}`);
}
