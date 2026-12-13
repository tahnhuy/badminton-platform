import { eq, sql } from 'drizzle-orm';
import { db } from '../../index';
import { systemConfigs } from '../../schema/config';
import { adminConfigService } from '../../../services/admin/AdminConfigService';
import { ownerSlotBlockService } from '../../../services/owner/OwnerSlotBlockService';
import { EMPTY_WALLET_KEY, FEATURED_PLAYER_KEY, MAIN_PLAYER_KEY } from '../data/people';
import { HORIZON_END_DATE, horizonDays, isWeekend } from '../lib/horizon';
import { createRandom, type Random } from '../lib/random';
import { stampAt } from '../lib/stamp';
import type { SeedContext, SeedFacility, SeedPlayer } from '../context';
import { executePlans, priceOfBooking, runStateSweep, toHhmm, toMin, type Outcome, type Plan } from './04-bookings';

/** Up to 5 active bookings per player (BOOKING_MAX_ACTIVE_PER_PLAYER); one slot stays free for a cancelled plan. */
const PLANNED_PER_PLAYER = 4;
const RESERVED_FOR_CANCELLATIONS = 6;

/**
 * Court bookings from the end of the 7-day window to HORIZON_END_DATE, so every calendar day
 * until then has games on the owners' calendars.
 *
 * - The Admin raised `BOOKING_ADVANCE_WINDOW_DAYS` from 7 to the number of days left until the
 *   horizon (audited config change, 4 days ago). From then on the PUBLIC booking service accepts
 *   these dates: every booking below goes through the real create, wallet-payment, cancel and
 *   refund services. Nothing bypasses the window or the 5-active-bookings limit.
 * - Owners block courts for maintenance and club events across the same period.
 * - The two featured accounts get bookings of their own, plus past games for the second one.
 */
type HorizonPlanInput = {
  player: SeedPlayer;
  dayOffset: number;
  outcome: Outcome;
  facility?: SeedFacility;
  start?: string;
  duration?: number;
  leadHours?: number;
  cancelAfterHours?: number;
};

function resolveHorizonCancelAt(
  clockNowMs: number,
  random: Random,
  outcome: Outcome,
  createdAt: Date,
  startAt: Date,
  cancelAfterHours?: number,
): Date | null | undefined {
  if (outcome !== 'CANCELLED_BY_PLAYER' && outcome !== 'CANCELLED_BY_OWNER') return undefined;
  const paidDay = new Date(createdAt.getTime() + 7 * 3_600_000).toISOString().slice(0, 10);
  const endOfPaidDay = new Date(`${paidDay}T23:59:59.999+07:00`).getTime();
  const latest = Math.min(clockNowMs - 30 * 60_000, startAt.getTime() - 3_600_000, endOfPaidDay);
  const cancelAt = new Date(Math.min(latest, createdAt.getTime() + (cancelAfterHours ?? random.int(2, 30)) * 3_600_000));
  return cancelAt.getTime() <= createdAt.getTime() ? null : cancelAt;
}

function createHorizonPlanner(params: {
  clock: SeedContext['clock'];
  random: Random;
  venues: SeedFacility[];
  days: number;
  reserve: (courtId: number, date: string, start: number, end: number) => boolean;
  room: (player: SeedPlayer) => number;
  planned: Map<number, number>;
  plans: Plan[];
}) {
  const { clock, random, venues, days, reserve, room, planned, plans } = params;
  return (input: HorizonPlanInput): boolean => {
    const future = input.dayOffset > 0;
    if (input.dayOffset > days || (future && room(input.player) <= 0)) return false;
    const facility = input.facility ?? random.pick(venues);
    const duration = input.duration ?? random.pick([60, 60, 90, 90, 120]);
    const open = toMin(facility.openingTime);
    const close = toMin(facility.closingTime);
    const start = input.start ? toMin(input.start) : pickStart(random, isWeekend(clock, input.dayOffset), open, close, duration);
    if (start === null || start < open || start + duration > close) return false;
    const end = start + duration;
    const date = clock.date(input.dayOffset);
    const startAt = clock.at(input.dayOffset, toHhmm(start));
    let createdAt = new Date(startAt.getTime() - (input.leadHours ?? random.int(3, 72)) * 3_600_000);
    if (future) createdAt = new Date(Math.min(createdAt.getTime(), clock.now.getTime() - random.int(1, 72) * 3_600_000));
    if (createdAt.getTime() <= input.player.joinedAt.getTime() + 2 * 3_600_000) return false;
    const court = random.shuffle(facility.courtIds).find(courtId => reserve(courtId, date, start, end));
    if (court === undefined) return false;
    const cancelAt = resolveHorizonCancelAt(clock.now.getTime(), random, input.outcome, createdAt, startAt, input.cancelAfterHours);
    if (cancelAt === null) return false;
    if (future) planned.set(input.player.id, (planned.get(input.player.id) ?? 0) + 1);
    plans.push({
      player: input.player, facility, courtId: court, dayOffset: input.dayOffset, date, start: toHhmm(start), duration,
      amount: priceOfBooking(facility, start, end), createdAt, outcome: input.outcome, cancelAt,
    });
    return true;
  };
}

export async function seedHorizonBookings(ctx: SeedContext): Promise<void> {
  const { clock } = ctx;
  const days = horizonDays(clock);
  if (days < 8) {
    ctx.log(`Đặt sân tương lai: bỏ qua, mốc ${HORIZON_END_DATE} chỉ còn ${days} ngày`);
    return;
  }
  const random = createRandom(20270131);
  const venues = ctx.facilities.filter(f => f.status === 'ACTIVE');
  const main = ctx.players.get(MAIN_PLAYER_KEY)!;
  const featured = ctx.players.get(FEATURED_PLAYER_KEY)!;

  const changedAt = clock.at(-4, '09:00');
  await stampAt(changedAt, () => adminConfigService.updateConfig('BOOKING_ADVANCE_WINDOW_DAYS', days, ctx.adminId));
  await db.update(systemConfigs).set({ updatedAt: changedAt }).where(eq(systemConfigs.configKey, 'BOOKING_ADVANCE_WINDOW_DAYS'));

  const blocks = await seedFarBlocks(ctx, venues, days);

  const busy = await loadBusyIntervals(clock.date(0));
  const reserve = (courtId: number, date: string, start: number, end: number) => {
    const key = `${courtId}|${date}`;
    const list = busy.get(key) ?? [];
    if (list.some(([s, e]) => start < e && s < end)) return false;
    list.push([start, end]);
    busy.set(key, list);
    return true;
  };
  const active = await loadActiveCounts();
  const planned = new Map<number, number>();
  const room = (player: SeedPlayer) => PLANNED_PER_PLAYER - (active.get(player.id) ?? 0) - (planned.get(player.id) ?? 0);
  const plans: Plan[] = [];
  const tryPlan = createHorizonPlanner({ clock, random, venues, days, reserve, room, planned, plans });

  // The second featured account: three finished games, upcoming games spread over the period, one cancellation.
  const [f1, f2, f3] = venues;
  for (const [day, venue, start] of [[-20, f1, '19:00'], [-9, f2, '18:30'], [-4, f1, '20:00']] as const) {
    tryPlan({ player: featured, dayOffset: day, outcome: 'PLAYED', facility: venue, start, duration: 90, leadHours: 30 });
  }
  // The cancellation is planned first: it needs a free slot of the 5-active-bookings limit while it exists.
  tryPlan({ player: featured, dayOffset: 18, outcome: 'CANCELLED_BY_PLAYER', facility: f3, start: '20:00', duration: 60, cancelAfterHours: 20 });
  for (const [day, venue, start, duration] of [[3, f1, '19:00', 120], [12, f2, '18:30', 90], [Math.min(50, days - 1), f1, '19:00', 120]] as const) {
    tryPlan({ player: featured, dayOffset: day, outcome: 'UPCOMING', facility: venue, start, duration });
  }
  // The first featured account keeps two more games in the long run (when its limit allows).
  tryPlan({ player: main, dayOffset: 20, outcome: 'UPCOMING', facility: f1, start: '19:00', duration: 120 });
  tryPlan({ player: main, dayOffset: Math.min(40, days - 1), outcome: 'UPCOMING', facility: f2, start: '18:00', duration: 90 });

  // Everyone else: a daily quota that follows what the 5-active-bookings limit still allows.
  const community = [...ctx.players.values()].filter(p => p.active && ![MAIN_PLAYER_KEY, EMPTY_WALLET_KEY, FEATURED_PLAYER_KEY].includes(p.key));
  planCommunityHorizonDays(clock, random, community, days, room, tryPlan);
  planCommunityHorizonCancellations(random, community, days, room, tryPlan);

  await executePlans(plans, { manualFrom: Infinity });
  const swept = await runStateSweep();
  const counts = plans.reduce<Record<string, number>>((acc, p) => ({ ...acc, [p.outcome]: (acc[p.outcome] ?? 0) + 1 }), {});
  ctx.log(`Đặt sân tương lai: cửa sổ đặt sân ${days} ngày (đến ${HORIZON_END_DATE}), ${plans.length} lượt (${Object.entries(counts).map(([k, v]) => `${k} ${v}`).join(', ')}), ${blocks} khoá sân; chuyển trạng thái ${swept}`);
}

function planCommunityHorizonDays(
  clock: SeedContext['clock'],
  random: Random,
  community: SeedPlayer[],
  days: number,
  room: (player: SeedPlayer) => number,
  tryPlan: (input: HorizonPlanInput) => boolean,
): void {
  const capacity = community.reduce((sum, p) => sum + Math.max(0, room(p)), 0);
  const farDays = Array.from({ length: days - 7 }, (_, i) => i + 8);
  const weight = (day: number) => (isWeekend(clock, day) ? 1.7 : 1);
  const totalWeight = farDays.reduce((sum, day) => sum + weight(day), 0);
  const budget = Math.max(0, capacity - RESERVED_FOR_CANCELLATIONS);
  for (const day of farDays) {
    const quota = Math.max(2, Math.round((budget * weight(day)) / totalWeight));
    for (let made = 0, attempts = 0; made < quota && attempts < quota * 25; attempts += 1) {
      const candidates = community.filter(p => room(p) > 0);
      if (candidates.length === 0) break;
      if (tryPlan({ player: random.pick(candidates), dayOffset: day, outcome: 'UPCOMING' })) made += 1;
    }
  }
}

function planCommunityHorizonCancellations(
  random: Random,
  community: SeedPlayer[],
  days: number,
  room: (player: SeedPlayer) => number,
  tryPlan: (input: HorizonPlanInput) => boolean,
): void {
  for (const [outcome, count] of [['CANCELLED_BY_PLAYER', 4], ['CANCELLED_BY_OWNER', 2]] as const) {
    for (let made = 0, attempts = 0; made < count && attempts < 60; attempts += 1) {
      const candidates = community.filter(p => room(p) > 0);
      if (candidates.length === 0) break;
      if (tryPlan({ player: random.pick(candidates), dayOffset: random.int(9, days - 1), outcome })) made += 1;
    }
  }
}

/** Start time on the 30-minute grid: evenings for most games, mornings and afternoons for the rest. */
function pickStart(random: Random, weekend: boolean, open: number, close: number, duration: number): number | null {
  const evening = random.chance(weekend ? 0.45 : 0.7);
  const from = evening ? Math.max(open, 17 * 60) : open;
  const to = evening ? Math.min(close, 21 * 60) - duration : Math.min(close, 17 * 60) - duration;
  if (to < from) return null;
  return from + random.int(0, Math.floor((to - from) / 30)) * 30;
}

/** Maintenance and club-event blocks over the period, created by the owners through the real service. */
async function seedFarBlocks(ctx: SeedContext, venues: SeedFacility[], days: number): Promise<number> {
  const [f1, f2, f3] = venues;
  const allDay = (facility: SeedFacility) => ({ start: facility.openingTime, end: facility.closingTime });
  const specs: Array<{ facility: SeedFacility; court: number; day: number; start: string; end: string; reason: string }> = [
    { facility: f1, court: 1, day: 10, start: '08:00', end: '10:00', reason: 'Vệ sinh và căng lại lưới' },
    { facility: f1, court: 0, day: 23, ...allDay(f1), reason: 'Bảo dưỡng hệ thống đèn' },
    { facility: f1, court: 1, day: 23, ...allDay(f1), reason: 'Bảo dưỡng hệ thống đèn' },
    { facility: f1, court: 2, day: 38, start: '07:00', end: '09:00', reason: 'Dán lại vạch kẻ sân' },
    { facility: f2, court: 0, day: 15, start: '12:00', end: '14:00', reason: 'Đánh bóng sàn gỗ định kỳ' },
    { facility: f2, court: 0, day: 29, start: '08:00', end: '18:00', reason: 'Giải nội bộ câu lạc bộ' },
    { facility: f2, court: 1, day: 29, start: '08:00', end: '18:00', reason: 'Giải nội bộ câu lạc bộ' },
    { facility: f2, court: 2, day: 29, start: '08:00', end: '18:00', reason: 'Giải nội bộ câu lạc bộ' },
    { facility: f2, court: 3, day: 47, start: '12:00', end: '14:00', reason: 'Đánh bóng sàn gỗ định kỳ' },
    { facility: f3, court: 0, day: 12, start: '06:00', end: '09:00', reason: 'Sơn lại vạch kẻ sân' },
    { facility: f3, court: 0, day: 31, ...allDay(f3), reason: 'Thay lưới và cột mới' },
    { facility: f3, court: 1, day: 51, start: '14:00', end: '16:00', reason: 'Vệ sinh sàn' },
  ];
  let created = 0;
  for (const spec of specs) {
    if (spec.day > days) continue;
    const courtId = spec.facility.courtIds[spec.court];
    await stampAt(ctx.clock.at(-1, '08:00'), () => ownerSlotBlockService.create(spec.facility.ownerId, courtId, {
      bookingDate: ctx.clock.date(spec.day), startTime: spec.start, endTime: spec.end, reason: spec.reason,
    }));
    created += 1;
  }
  return created;
}

/** Court/date intervals (minutes) already taken by active bookings or maintenance blocks from `fromDate`. */
async function loadBusyIntervals(fromDate: string): Promise<Map<string, Array<[number, number]>>> {
  const rows = await db.execute(sql`
    SELECT court_id, booking_date::text AS d, start_time::text AS s, end_time::text AS e FROM bookings
      WHERE status IN ('PENDING_PAYMENT', 'CONFIRMED', 'IN_PROGRESS') AND booking_date >= ${fromDate}::date
    UNION ALL
    SELECT court_id, booking_date::text, start_time::text, end_time::text FROM court_slot_blocks
      WHERE status = 'ACTIVE' AND booking_date >= ${fromDate}::date`);
  const busy = new Map<string, Array<[number, number]>>();
  for (const row of rows.rows as Array<{ court_id: string; d: string; s: string; e: string }>) {
    const key = `${row.court_id}|${row.d}`;
    busy.set(key, [...(busy.get(key) ?? []), [toMin(row.s), toMin(row.e)]]);
  }
  return busy;
}

/** Bookings that count against BOOKING_MAX_ACTIVE_PER_PLAYER right now, per player. */
async function loadActiveCounts(): Promise<Map<number, number>> {
  const rows = await db.execute(sql`
    SELECT player_id, COUNT(*)::int AS n FROM bookings WHERE status IN ('PENDING_PAYMENT', 'CONFIRMED', 'IN_PROGRESS') GROUP BY player_id`);
  return new Map((rows.rows as Array<{ player_id: string; n: number }>).map(row => [Number(row.player_id), row.n]));
}
