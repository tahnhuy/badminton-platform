import { eq, sql } from 'drizzle-orm';
import { db } from '../../index';
import { matchmakingMatches, matchmakingRequests } from '../../schema/matchmaking';
import { recruitmentLifecycleService } from '../../../services/matchmaking/RecruitmentLifecycleService';
import { matchBookingSplitService } from '../../../services/matchmaking/MatchBookingSplitService';
import { messagingService } from '../../../services/messaging/MessagingService';
import { EMPTY_WALLET_KEY, FEATURED_PLAYER_KEY, MAIN_PLAYER_KEY } from '../data/people';
import { ensureFunds } from '../lib/funds';
import { horizonDays, isWeekend, pastAt, shortDate, weekdayOf } from '../lib/horizon';
import { uuidFor } from '../lib/ids';
import { createRandom, type Random } from '../lib/random';
import { at, stampAt } from '../lib/stamp';
import type { SeedContext, SeedPlayer } from '../context';
import {
  CAPACITY, TITLES, VENUES, closeRoster, createRecruitment, join, joinFirst, levelBounds, runPastMatch,
  type MatchType, type Spec,
} from './06-matchmaking';
import { seedRatings } from './07-ratings';


const WEEKDAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const TYPES: MatchType[] = ['DOUBLES', 'SINGLES', 'GROUP', 'DOUBLES', 'SINGLES', 'DOUBLES', 'GROUP'];
const WEEKDAY_STARTS = ['18:30', '19:00', '19:30', '20:00'];
const WEEKEND_STARTS = ['06:00', '07:30', '16:00', '18:30'];
/** What each recruitment looks like today, in rotation: open, one in, one in + one application waiting, full, half full. */
const SCENARIOS = ['OPEN', 'ONE_IN', 'ONE_IN_ONE_WAITING', 'FULL', 'HALF', 'OPEN', 'FULL', 'ONE_IN'] as const;
type Scenario = (typeof SCENARIOS)[number];

/**
 * Matchmaking until the end of the demo timeline, all through the real services:
 * - one finished game on every day of the last 6 weeks that had none (steps 06 only did every other
 *   day), with the second featured account in a few of them, then their post-match ratings;
 * - a recruitment for about every other day from +7 days to the horizon, in different states
 *   (open, partly filled, application waiting, full with roster closed, group chat);
 * - the scenarios of the second featured account: he hosts one game, joins a group game with a
 *   group chat, has an invitation waiting and hosts a court-booking game split between four players.
 */
export async function seedHorizonMatchmaking(ctx: SeedContext): Promise<void> {
  const { clock } = ctx;
  const days = horizonDays(clock);
  const random = createRandom(20270201);
  const featured = ctx.players.get(FEATURED_PLAYER_KEY)!;
  const blocker = ctx.players.get('player36')!;
  const community = [...ctx.players.values()].filter(p => p.active && ![MAIN_PLAYER_KEY, EMPTY_WALLET_KEY, FEATURED_PLAYER_KEY].includes(p.key) && p.id !== blocker.id);
  const [lowest, highest] = await levelBounds();

  // ---------------------------------------------------------------- finished games on the odd days
  const finishedBefore = ctx.completedMatches.length;
  const shadow = clock.at(1, '01:00');
  const withFeatured = new Set([-17, -9, -3, -1]);
  for (let day = -41; day <= -1; day += 2) {
    const type = random.pick<MatchType>(['SINGLES', 'DOUBLES', 'DOUBLES', 'GROUP']);
    const start = clock.at(day, random.pick(['06:00', '18:00', '19:30', '20:00']));
    const postedAt = new Date(start.getTime() - random.int(2, 5) * 86_400_000);
    const pool = community.filter(p => p.joinedAt.getTime() < postedAt.getTime() - 3_600_000);
    const featuredIn = withFeatured.has(day) && featured.joinedAt.getTime() < postedAt.getTime() - 3_600_000;
    const people = random.sample(pool, CAPACITY[type] - (featuredIn ? 1 : 0));
    const everyone = featuredIn ? [featured, ...people] : people;
    if (everyone.length < CAPACITY[type]) continue;
    const [host, ...members] = random.chance(0.5) ? everyone : [everyone[1], everyone[0], ...everyone.slice(2)];
    await runPastMatch(ctx, { key: `past-odd-${day}`, host, type, start, postedAt, members, title: random.pick(TITLES[type]), venue: random.pick(VENUES) }, shadow, lowest, highest);
  }
  const finished = ctx.completedMatches.length - finishedBefore;
  await seedRatings(ctx, finishedBefore, random);

  // ---------------------------------------------------------------- recruitments until the horizon
  const hosts = new Map<number, number>();
  const taken = (player: SeedPlayer) => hosts.get(player.id) ?? 0;
  const take = (player: SeedPlayer) => hosts.set(player.id, taken(player) + 1);
  const latest = clock.now.getTime() - 5 * 60_000;
  const summary: Record<Scenario, number> = { OPEN: 0, ONE_IN: 0, ONE_IN_ONE_WAITING: 0, FULL: 0, HALF: 0 };
  let created = 0;
  for (let day = 7, n = 0; day <= days; day += 2, n += 1) {
    const type = TYPES[n % TYPES.length];
    const scenario = SCENARIOS[n % SCENARIOS.length];
    const host = random.pick(community.filter(p => taken(p) < 1 && p.joinedAt.getTime() < clock.at(-6, '08:00').getTime()));
    const startHhmm = random.pick(isWeekend(clock, day) ? WEEKEND_STARTS : WEEKDAY_STARTS);
    const spec: Spec = {
      key: `up-${day}`, host, type, start: clock.at(day, startHhmm), members: [],
      postedAt: pastAt(clock, -random.int(0, 5), `${String(random.int(8, 21)).padStart(2, '0')}:${random.pick(['05', '20', '40'])}`, 30),
      title: `${random.pick(TITLES[type])} · ${WEEKDAYS[weekdayOf(clock, day)]} ${shortDate(clock, day)}`,
      venue: random.pick(VENUES),
    };
    take(host);
    const ids = await createRecruitment(ctx, spec, spec.start, lowest, highest);
    const filled = await fill(ctx, random, spec, ids.requestId, community, scenario, latest);
    if (filled.closed && type === 'GROUP') await groupChat(ctx, random, spec, ids.requestId, filled.members, latest);
    summary[scenario] += 1;
    created += 1;
  }

  // ---------------------------------------------------------------- the second featured account
  const scenarios: string[] = [];
  {
    // 1. He hosts a doubles game: one player in, one application waiting.
    const spec: Spec = { key: 'nhathuy-host', host: featured, type: 'DOUBLES', start: clock.at(5, '19:30'), postedAt: clock.at(-2, '20:30'), members: [], title: `Đôi tối ${WEEKDAYS[weekdayOf(clock, 5)]} ${shortDate(clock, 5)} · còn 2 suất`, venue: VENUES[1] };
    take(featured);
    const ids = await createRecruitment(ctx, spec, spec.start, lowest, highest);
    await fill(ctx, random, spec, ids.requestId, community, 'ONE_IN_ONE_WAITING', latest);
    scenarios.push('kèo đôi do anh ấy tổ chức (1 đã vào, 1 đơn chờ duyệt)');
  }
  {
    // 2. A group game he joined: roster closed, group chat running.
    const host = random.pick(community.filter(p => taken(p) < 1 && p.joinedAt.getTime() < clock.at(-6, '08:00').getTime()));
    take(host);
    const spec: Spec = { key: 'nhathuy-group', host, type: 'GROUP', start: clock.at(9, '07:30'), postedAt: clock.at(-4, '09:00'), members: [], title: `Giao lưu nhóm sáng ${WEEKDAYS[weekdayOf(clock, 9)]} ${shortDate(clock, 9)} · Quận 10`, venue: VENUES[2] };
    const ids = await createRecruitment(ctx, spec, spec.start, lowest, highest);
    await join(ctx, spec, ids.requestId, featured, clock.at(-4, '10:20'), 'APPLY', true);
    const members = [featured];
    for (let i = 0; i < 3; i += 1) members.push(await joinFirst(ctx, spec, ids.requestId, community.filter(p => p !== host && !members.includes(p)), clock.at(-3, `1${i}:10`), i % 2 ? 'APPLY' : 'INVITE', true));
    await closeRoster(host.id, ids.requestId, clock.at(-1, '09:30'));
    await groupChat(ctx, random, spec, ids.requestId, members, latest, true);
    scenarios.push('kèo nhóm đã chốt có nhóm chat (anh ấy là thành viên)');
  }
  {
    // 3. An invitation to him is waiting.
    const host = random.pick(community.filter(p => taken(p) < 1 && p.joinedAt.getTime() < clock.at(-6, '08:00').getTime()));
    take(host);
    const spec: Spec = { key: 'nhathuy-invite', host, type: 'DOUBLES', start: clock.at(8, '20:00'), postedAt: clock.at(-1, '18:00'), members: [], title: `Đôi cần thêm người · ${WEEKDAYS[weekdayOf(clock, 8)]} ${shortDate(clock, 8)}`, venue: VENUES[0] };
    const ids = await createRecruitment(ctx, spec, spec.start, lowest, highest);
    await joinFirst(ctx, spec, ids.requestId, community.filter(p => p !== host), clock.at(-1, '18:40'), 'INVITE', true);
    await join(ctx, spec, ids.requestId, featured, clock.minutesFromNow(-90), 'INVITE', false);
    scenarios.push('lời mời tham gia kèo đôi đang chờ anh ấy trả lời');
  }
  {
    // 4. He hosts a game with a court booked and the price split between four players.
    const day = Math.min(33, days);
    const spec: Spec = { key: 'nhathuy-split', host: featured, type: 'DOUBLES', start: clock.at(day, '19:00'), postedAt: clock.at(-2, '21:00'), members: [], title: `Đôi chia tiền sân · ${WEEKDAYS[weekdayOf(clock, day)]} ${shortDate(clock, day)}`, venue: null };
    take(featured);
    const ids = await createRecruitment(ctx, spec, spec.start, lowest, highest);
    const joined: SeedPlayer[] = [];
    for (let i = 0; i < 3; i += 1) joined.push(await joinFirst(ctx, spec, ids.requestId, community.filter(p => !joined.includes(p)), clock.at(-2, `2${i + 1}:15`), 'INVITE', true));
    await closeRoster(featured.id, ids.requestId, clock.at(-1, '08:30'));
    const [link] = await db.select({ matchId: matchmakingMatches.matchId }).from(matchmakingMatches).where(eq(matchmakingMatches.matchmakingRequestId, ids.requestId));
    const bookAt = clock.at(-1, '09:00');
    for (const p of [featured, ...joined]) await ensureFunds(p.id, 150_000, bookAt, p.joinedAt);
    let booked = false;
    for (const courtId of ctx.facilities[0].courtIds) {
      try {
        await stampAt(bookAt, () => matchBookingSplitService.placeBooking(featured.id, link.matchId, courtId));
        booked = true;
        break;
      } catch (error) {
        if (!['MATCH_SPLIT_COURT_UNAVAILABLE', 'BOOKING_SLOT_UNAVAILABLE'].includes((error as { code?: string }).code ?? '')) throw error;
      }
    }
    if (!booked) throw new Error('Split booking of the second featured account: no free court at the planned time');
    await db.execute(sql`UPDATE matches SET updated_at = ${await at('matches', 'updated_at', bookAt)} WHERE id = ${link.matchId}`);
    await db.execute(sql`UPDATE matchmaking_requests SET updated_at = ${await at('matchmaking_requests', 'updated_at', bookAt)} WHERE id = ${ids.requestId}`);
    scenarios.push('kèo đặt sân chia tiền (4 người trả phần của mình)');
  }
  ctx.log(`Ghép trận tương lai: ${finished} trận đã đấu thêm (đủ mọi ngày trong 6 tuần qua), ${created} kèo rải đến ${days} ngày tới (${Object.entries(summary).map(([k, v]) => `${k} ${v}`).join(', ')}); tài khoản thứ hai: ${scenarios.join('; ')}`);
}

/**
 * Fills a recruitment the way `scenario` says. A singles game has one open seat: it is either
 * empty, waiting for an application, or full (roster closed).
 */
async function fill(ctx: SeedContext, random: Random, spec: Spec, requestId: number, community: SeedPlayer[], scenario: Scenario, latest: number): Promise<{ members: SeedPlayer[]; closed: boolean }> {
  const singles = spec.type === 'SINGLES';
  const need = CAPACITY[spec.type] - 1;
  const full = scenario === 'FULL' || (singles && (scenario === 'ONE_IN' || scenario === 'HALF'));
  const count = full ? (spec.type === 'GROUP' ? 3 : need)
    : scenario === 'OPEN' || (singles && scenario === 'ONE_IN_ONE_WAITING') ? 0
      : scenario === 'HALF' ? Math.max(1, Math.floor(need / 2))
        : 1;
  const members: SeedPlayer[] = [];
  const base = spec.postedAt.getTime();
  let lastJoin = base;
  for (let i = 0; i < count; i += 1) {
    const when = new Date(Math.min(latest - 60_000, base + (i + 1) * random.int(20, 240) * 60_000));
    if (when.getTime() <= base) break;
    members.push(await joinFirst(ctx, spec, requestId, community.filter(p => p.id !== spec.host.id && !members.includes(p)), when, i % 2 ? 'APPLY' : 'INVITE', true));
    lastJoin = when.getTime();
  }
  if (scenario === 'ONE_IN_ONE_WAITING') {
    // An application sent a couple of hours ago, not decided yet (it keeps its 24 h timeout).
    const waitingAt = new Date(Math.min(latest, Math.max(ctx.clock.minutesFromNow(-random.int(60, 180)).getTime(), base + 15 * 60_000)));
    await joinFirst(ctx, spec, requestId, community.filter(p => p.id !== spec.host.id && !members.includes(p)), waitingAt, 'APPLY', false);
  }
  if (full && members.length === count) {
    await closeRoster(spec.host.id, requestId, new Date(Math.min(latest, lastJoin + 30 * 60_000)));
    return { members, closed: true };
  }
  return { members, closed: false };
}

/** Group chat of a closed group game, with a few lines from the host and the members. */
async function groupChat(ctx: SeedContext, random: Random, spec: Spec, requestId: number, members: SeedPlayer[], latest: number, unreadForMembers = false): Promise<void> {
  const createdAt = new Date(Math.min(latest - 10 * 60_000, Math.max(spec.postedAt.getTime() + 20 * 60_000, ctx.clock.minutesFromNow(-26 * 60).getTime())));
  const chat = await stampAt(createdAt, () => recruitmentLifecycleService.createGroupChat(spec.host.id, requestId)) as { conversationId?: number; id?: number };
  const conversationId = chat.conversationId ?? chat.id!;
  const talk: Array<[SeedPlayer, string]> = [
    [spec.host, 'Chào cả nhóm! Mình đã chốt danh sách, nhớ có mặt trước giờ đánh 15 phút nhé.'],
    [random.pick(members), 'Ok bạn, mình sẽ mang cầu và băng cổ tay.'],
    [spec.host, 'Tiền sân chia đều, mình gửi số tài khoản sau buổi chơi nha.'],
  ];
  let lastAt = createdAt;
  for (const [n, [from, text]] of talk.entries()) {
    lastAt = new Date(Math.min(latest, createdAt.getTime() + (n + 1) * 25 * 60_000));
    await stampAt(lastAt, () => messagingService.sendMessage(from.id, conversationId, { text, parentId: null, clientMessageId: uuidFor(`hz-chat-${requestId}-${n}`), images: [], files: [] }));
  }
  await db.execute(sql`UPDATE conversations c SET created_at = ${await at('conversations', 'created_at', createdAt)},
    last_message_at = (SELECT MAX(created_at) FROM messages m WHERE m.conversation_id = c.id) WHERE c.id = ${conversationId}`);
  const unreadIds = unreadForMembers ? members.filter(m => m.key === FEATURED_PLAYER_KEY).map(m => m.id) : [];
  const unread = unreadIds.length > 0 ? sql`cm.user_id IN (${sql.join(unreadIds.map(id => sql`${id}`), sql`, `)})` : sql`FALSE`;
  await db.execute(sql`UPDATE conversation_members cm SET joined_at = ${await at('conversation_members', 'joined_at', createdAt)},
    updated_at = ${await at('conversation_members', 'updated_at', lastAt)},
    first_sent_at = (SELECT MIN(created_at) FROM messages m WHERE m.conversation_id = cm.conversation_id AND m.sender_id = cm.user_id),
    last_read_seq = (SELECT last_seq FROM conversations c WHERE c.id = cm.conversation_id) - CASE WHEN ${unread} THEN 1 ELSE 0 END
    WHERE cm.conversation_id = ${conversationId}`);
}
