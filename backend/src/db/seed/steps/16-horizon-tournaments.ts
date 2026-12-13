import { tournamentService } from '../../../services/tournaments/TournamentService';
import { EMPTY_WALLET_KEY, FEATURED_PLAYER_KEY, MAIN_PLAYER_KEY } from '../data/people';
import { HORIZON_END_DATE, horizonDays } from '../lib/horizon';
import { createRandom } from '../lib/random';
import { stampAt } from '../lib/stamp';
import type { SeedContext } from '../context';
import { VIEW, createAndOpen, createInput, levelIds, prepareDrawn, registerSingles, registerTeam, type Kind, type Spec } from './10-tournaments';

export interface Plan {
  key: string; name: string; organizer: string; type: Kind; fee: number; limit: number;
  /** Day offsets from today: registration opens/closes, tournament starts/ends. */
  regStart: number; regEnd: number; start: number; end: number;
  /** Entries today: singles players or doubles teams. */
  entries: number;
  /** Players that must be among the entries (by key). */
  include?: string[];
  status: 'OPEN' | 'DRAWN' | 'DRAFT';
  levels?: [string, string];
  venue: string;
}

const PHUC_THINH = 'CLB Cầu Lông Phúc Thịnh, 18D Huỳnh Tấn Phát, Quận 7';
const TAN_BINH = 'Sân Cầu Lông Tân Bình Pro, 102 Cộng Hòa, Tân Bình';
const HOANG_THANH = 'CLB Cầu Lông Hoàng Thành, 245 Thành Thái, Quận 10';

/**
 * Tournaments scheduled until the end of the demo timeline (all created, opened, filled and paid
 * through the real services; registrations happened in the past). Together with step 10 there is
 * a tournament starting about every week and one open for registration on every day until the
 * horizon: a drawn bracket for 18/12, the Christmas and New Year events, January cups, a friends'
 * cup organised by the second featured account and a draft of his.
 */
export const PLANS: Plan[] = [
  { key: 'h1', name: 'Giải đơn cuối năm Hoàng Thành (đã bốc thăm)', organizer: 'player07', type: 'SINGLES', fee: 80_000, limit: 8, regStart: -9, regEnd: -1, start: 12, end: 13, entries: 8, include: [FEATURED_PLAYER_KEY, MAIN_PLAYER_KEY], status: 'DRAWN', venue: HOANG_THANH },
  { key: 'h2', name: 'Giải đôi Giáng sinh 2026', organizer: 'player21', type: 'DOUBLES', fee: 200_000, limit: 8, regStart: -5, regEnd: 14, start: 18, end: 19, entries: 3, include: [FEATURED_PLAYER_KEY], status: 'OPEN', venue: PHUC_THINH },
  { key: 'h3', name: 'Giải đơn tất niên Phúc Thịnh', organizer: 'player22', type: 'SINGLES', fee: 100_000, limit: 16, regStart: -4, regEnd: 20, start: 25, end: 26, entries: 6, include: [MAIN_PLAYER_KEY], status: 'OPEN', venue: PHUC_THINH },
  { key: 'h4', name: 'Giải đơn mở đầu năm 2027 (miễn phí)', organizer: 'player23', type: 'SINGLES', fee: 0, limit: 32, regStart: -3, regEnd: 28, start: 33, end: 34, entries: 5, status: 'OPEN', venue: TAN_BINH },
  { key: 'h5', name: 'Giải đơn bạn bè · Nhật Huy tổ chức', organizer: FEATURED_PLAYER_KEY, type: 'SINGLES', fee: 50_000, limit: 8, regStart: -3, regEnd: 31, start: 36, end: 36, entries: 4, status: 'OPEN', venue: PHUC_THINH },
  { key: 'h6', name: 'Giải đôi giao hữu đầu năm Tân Bình (trình Trung bình – Khá)', organizer: 'player24', type: 'DOUBLES', fee: 300_000, limit: 8, regStart: -2, regEnd: 37, start: 41, end: 42, entries: 2, include: [FEATURED_PLAYER_KEY], status: 'OPEN', levels: ['AVERAGE', 'GOOD'], venue: TAN_BINH },
  { key: 'h7', name: 'Giải đơn cuối tuần tháng 1', organizer: 'player25', type: 'SINGLES', fee: 70_000, limit: 16, regStart: -1, regEnd: 44, start: 48, end: 49, entries: 3, status: 'OPEN', venue: HOANG_THANH },
  { key: 'h8', name: 'Giải đôi chào xuân 2027', organizer: 'player26', type: 'DOUBLES', fee: 250_000, limit: 16, regStart: -1, regEnd: 50, start: 53, end: 56, entries: 3, include: [MAIN_PLAYER_KEY], status: 'OPEN', venue: TAN_BINH },
  { key: 'h9', name: 'Giải đôi cuối tháng 1 (bản nháp)', organizer: FEATURED_PLAYER_KEY, type: 'DOUBLES', fee: 100_000, limit: 16, regStart: -1, regEnd: 45, start: 47, end: 48, entries: 0, status: 'DRAFT', venue: PHUC_THINH },
];

const HORIZON_TEAM_NAMES = ['Đội Sấm Sét', 'Đội Gió Lốc', 'Đội Mây Trắng', 'Đội Bình Minh', 'Đội Cầu Vồng', 'Đội Sao Băng'];

async function seedOpenHorizonEntrants(
  ctx: SeedContext,
  plan: (typeof PLANS)[number],
  spec: Spec,
  id: number,
  picked: Array<ReturnType<SeedContext['players']['get']> & object>,
): Promise<void> {
  const { clock } = ctx;
  const joinedAt = (index: number, count: number) => {
    const from = spec.regStart.getTime();
    const to = Math.min(spec.regEnd.getTime(), clock.now.getTime() - 4 * 3_600_000);
    return new Date(from + ((index + 1) * (to - from)) / (count + 1));
  };
  if (plan.type === 'SINGLES') {
    for (const [index, player] of picked.entries()) await registerSingles(ctx, spec, id, player, joinedAt(index, picked.length));
    return;
  }
  const teams = Math.floor(picked.length / 2);
  for (let team = 0; team < teams; team += 1) {
    const register = !(teams >= 3 && team === teams - 1);
    await registerTeam(ctx, spec, id, picked[team * 2], picked[team * 2 + 1], HORIZON_TEAM_NAMES[(team + Number(plan.key.slice(1))) % HORIZON_TEAM_NAMES.length], joinedAt(team, teams), register);
  }
}

async function seedSingleHorizonTournament(
  ctx: SeedContext,
  plan: (typeof PLANS)[number],
  days: number,
  random: ReturnType<typeof createRandom>,
  community: Array<ReturnType<SeedContext['players']['get']> & object>,
): Promise<string> {
  if (plan.status !== 'DRAFT' && plan.end > days) return `${plan.key} bỏ qua (quá ${HORIZON_END_DATE})`;
  const { clock } = ctx;
  const organizer = ctx.players.get(plan.organizer)!;
  const levelBounds = plan.levels ? await levelIds(plan.levels) : null;
  const spec: Spec = {
    key: plan.key, name: plan.name, organizer, type: plan.type, fee: plan.fee, limit: plan.limit,
    description: 'Thể thức loại trực tiếp. Mỗi trận 3 set, set 21 điểm. Có giải thưởng cho Vô địch và Á quân. Vui lòng có mặt trước giờ thi đấu 15 phút.',
    venue: plan.venue,
    createdAt: clock.at(plan.regStart - 1, '20:00'),
    regStart: clock.at(plan.regStart, '08:00'), regEnd: clock.at(plan.regEnd, '20:00'),
    start: clock.at(plan.start, '08:00'), end: clock.at(plan.end, '18:00'),
    minLevelId: levelBounds?.[0] ?? null, maxLevelId: levelBounds?.[1] ?? null,
  };
  if (plan.status === 'DRAFT') {
    await stampAt(spec.createdAt, () => tournamentService.create(VIEW(organizer), createInput(spec)));
    return `${plan.key} bản nháp`;
  }
  const pool = (plan.levels ? community.filter(p => ['AVERAGE', 'AVERAGE_PLUS', 'GOOD'].includes(p.level)) : community)
    .filter(p => p.id !== organizer.id && p.joinedAt.getTime() < spec.regStart.getTime());
  const required = (plan.include ?? []).map(key => ctx.players.get(key)!).filter(p => p.id !== organizer.id && p.joinedAt.getTime() < spec.regStart.getTime());
  const entrants = plan.type === 'SINGLES' ? plan.entries : plan.entries * 2;
  const picked = [...required, ...random.sample(pool.filter(p => !required.includes(p)), Math.max(0, entrants - required.length))];

  if (plan.status === 'DRAWN') {
    await prepareDrawn(ctx, spec, picked.map(p => [p]));
    return `${plan.key} đã bốc thăm`;
  }
  const id = await createAndOpen(ctx, spec);
  await seedOpenHorizonEntrants(ctx, plan, spec, id, picked);
  return `${plan.key} mở đăng ký (${plan.type === 'SINGLES' ? `${picked.length} người` : `${Math.floor(picked.length / 2)} đội`})`;
}

export async function seedHorizonTournaments(ctx: SeedContext): Promise<void> {
  const days = horizonDays(ctx.clock);
  const random = createRandom(20270203);
  const blocker = ctx.players.get('player36')!;
  const community = [...ctx.players.values()].filter(p => p.active && ![MAIN_PLAYER_KEY, EMPTY_WALLET_KEY, FEATURED_PLAYER_KEY].includes(p.key) && p.id !== blocker.id);
  const summary: string[] = [];

  for (const plan of PLANS) {
    summary.push(await seedSingleHorizonTournament(ctx, plan, days, random, community));
  }
  ctx.log(`Giải đấu tương lai: ${summary.join('; ')}`);
}
