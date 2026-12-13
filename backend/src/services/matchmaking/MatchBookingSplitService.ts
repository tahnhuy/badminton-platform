import { AppError, NotFoundError } from '../../errors/AppError';
import { bookingService } from '../booking/booking.service';
import { bookingRepository } from '../../repositories/booking/BookingRepository';
import { matchmakingRepository } from '../../repositories/matchmaking/MatchmakingRepository';
import { walletService } from '../payments/WalletService';
import { matchModule } from '../match/match.module';
import {
  MATCHMAKING_TIMEZONE,
  addMinutes,
  timeToMinutes,
} from './matchmaking-time.util';
import type { TransactionContext } from '../../contracts/TransactionContext';

const matchNotFound = () => new NotFoundError('Không tìm thấy trận đấu', 'MATCH_NOT_FOUND');
const conflict = (code: string, message: string, details: unknown[] = []) => new AppError(code, 409, message, details);

interface LocalDateTime {
  date: string;
  time: string;
}

interface MatchWindow {
  bookingDate: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
}

interface SplitMember {
  playerId: number;
  displayName: string;
  isHost: boolean;
}

interface SplitPreviewMember extends SplitMember {
  amount: number;
  sufficient: boolean;
  shortfall: number;
}

interface SplitContext {
  request: any;
  accepted: { id: number; playerId: number }[];
  matchId: number;
  match: any;
}

function localDateTime(instant: Date): LocalDateTime {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: MATCHMAKING_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(instant);
  const value = (type: string) => parts.find(part => part.type === type)!.value;
  return {
    date: `${value('year')}-${value('month')}-${value('day')}`,
    time: `${value('hour')}:${value('minute')}`,
  };
}

function toCents(value: string | number): bigint {
  const raw = String(value).trim();
  if (!/^\d+(\.\d{1,2})?$/.test(raw)) {
    throw new AppError('MATCH_SPLIT_AMOUNT_INVALID', 500, 'Số tiền sân không hợp lệ');
  }
  const [whole, fraction = ''] = raw.split('.');
  return BigInt(whole) * 100n + BigInt(`${fraction}00`.slice(0, 2));
}

function formatCents(cents: bigint): string {
  const whole = cents / 100n;
  const fraction = (cents % 100n).toString().padStart(2, '0');
  return `${whole}.${fraction}`;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Display-only equal share (floor to cents); actual cent remainders go to the host. */
function equalShare(totalAmount: string, memberCount: number): number | null {
  if (memberCount <= 0) return null;
  return Number(formatCents(toCents(totalAmount) / BigInt(memberCount)));
}

function requestWindow(request: { startAt: Date; durationMinutes: number }): MatchWindow {
  const start = localDateTime(request.startAt);
  const end = localDateTime(addMinutes(request.startAt, request.durationMinutes));
  if (end.date !== start.date) {
    throw conflict('MATCH_SPLIT_WINDOW_INVALID', 'Kèo vượt qua ngày nên không thể đặt sân trong một lượt');
  }
  return {
    bookingDate: start.date,
    startTime: start.time,
    endTime: end.time,
    durationMinutes: request.durationMinutes,
  };
}

function splitAmounts(totalAmount: string, members: SplitMember[]): Map<number, { amount: string; cents: bigint }> {
  const totalCents = toCents(totalAmount);
  if (members.length === 0) throw conflict('MATCH_SPLIT_NO_MEMBERS', 'Kèo không có thành viên để chia tiền');
  const base = totalCents / BigInt(members.length);
  if (base <= 0n) {
    throw conflict('MATCH_SPLIT_AMOUNT_TOO_SMALL', 'Tổng tiền sân quá nhỏ để chia cho các thành viên');
  }
  const remainder = Number(totalCents % BigInt(members.length));
  const ordered = [...members].sort((a, b) => {
    if (a.isHost !== b.isHost) return a.isHost ? -1 : 1;
    return a.playerId - b.playerId;
  });
  const result = new Map<number, { amount: string; cents: bigint }>();
  ordered.forEach((member, index) => {
    const cents = base + (index < remainder ? 1n : 0n);
    result.set(member.playerId, { cents, amount: formatCents(cents) });
  });
  return result;
}

function priceOverWindow(
  interval: { startTime: string; endTime: string; segments: { startTime: string; endTime: string; price: number }[] },
  startMinutes: number,
  durationMinutes: number,
): number {
  const endMinutes = startMinutes + durationMinutes;
  let total = 0;
  for (const segment of interval.segments) {
    const segmentStart = timeToMinutes(segment.startTime);
    const segmentEnd = timeToMinutes(segment.endTime);
    const overlapStart = Math.max(segmentStart, startMinutes);
    const overlapEnd = Math.min(segmentEnd, endMinutes);
    if (overlapEnd <= overlapStart) continue;
    total += segment.price * ((overlapEnd - overlapStart) / 60);
  }
  return round2(total);
}

function intervalCovers(intervals: { startTime: string; endTime: string; segments: { startTime: string; endTime: string; price: number }[] }[],
  startTime: string, endTime: string) {
  const start = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);
  return intervals.find(interval => timeToMinutes(interval.startTime) <= start && timeToMinutes(interval.endTime) >= end) ?? null;
}

export class MatchBookingSplitService {
  private async loadContext(matchId: number): Promise<SplitContext> {
    const link = await matchmakingRepository.findMatchLinkByMatchId(matchId);
    if (!link) throw matchNotFound();
    const request = await matchmakingRepository.findRequestById(link.requestId);
    if (!request) throw matchNotFound();
    if (request.flowVersion === 2) throw conflict('MATCHMAKING_LEGACY_SPLIT_UNAVAILABLE', 'Hãy đặt sân bằng tài khoản của bạn rồi dùng bảng chi phí của buổi chơi');
    const accepted = await matchmakingRepository.findAcceptedInvitees(link.requestId);
    const match = await matchModule.getMatchRow(matchId);
    if (!match) throw matchNotFound();
    return { request, accepted, matchId, match };
  }

  private assertHost(actorId: number, ctx: SplitContext): void {
    if (ctx.request.playerId !== actorId) throw matchNotFound();
  }

  private assertReady(ctx: SplitContext): void {
    if (ctx.request.status !== 'MATCHED' || ctx.match.status !== 'PENDING_COURT' || !ctx.matchId) {
      throw conflict('MATCH_SPLIT_NOT_READY', 'Kèo chưa sẵn sàng để đặt sân');
    }
    if (ctx.request.bookingId || ctx.match.bookingId) {
      throw conflict('MATCH_SPLIT_ALREADY_BOOKED', 'Kèo đã có booking sân');
    }
    if (ctx.request.startAt.getTime() <= Date.now()) {
      throw conflict('MATCH_SPLIT_DEADLINE_PASSED', 'Đã quá giờ chơi, không thể đặt sân');
    }
  }

  private async memberList(ctx: SplitContext): Promise<SplitMember[]> {
    const hostId = Number(ctx.request.playerId);
    const ids = [hostId, ...ctx.accepted.map(row => Number(row.playerId))];
    const unique = [...new Set(ids)].sort((a, b) => a - b);
    const profiles = await matchmakingRepository.findPlayerProfileSummaries(unique);
    const names = new Map<number, string | null>(
      (profiles as { playerId: number; displayName: string | null }[]).map(row => [Number(row.playerId), row.displayName]),
    );
    return unique.map(playerId => ({
      playerId,
      displayName: names.get(playerId) ?? `Người chơi #${playerId}`,
      isHost: playerId === hostId,
    }));
  }

  private async buildPreview(
    actorId: number,
    ctx: SplitContext,
    courtId: number,
    executor: TransactionContext | undefined,
  ) {
    this.assertHost(actorId, ctx);
    this.assertReady(ctx);
    const window = requestWindow(ctx.request);
    const availability = await bookingService.getCourtAvailability(courtId, window.bookingDate, window.durationMinutes);
    const interval = intervalCovers(availability.intervals, window.startTime, window.endTime);
    if (!interval) {
      throw conflict('MATCH_SPLIT_COURT_UNAVAILABLE', 'Sân không còn trống đúng khung giờ của kèo');
    }

    const startMinutes = timeToMinutes(window.startTime);
    const totalAmount = priceOverWindow(interval, startMinutes, window.durationMinutes);
    if (totalAmount <= 0) {
      throw conflict('MATCH_SPLIT_COURT_UNAVAILABLE', 'Khung giờ này chưa có bảng giá');
    }

    const members = await this.memberList(ctx);
    const amounts = splitAmounts(totalAmount.toFixed(2), members);
    const previewMembers: SplitPreviewMember[] = [];
    for (const member of members) {
      const share = amounts.get(member.playerId)!;
      const wallet = await walletService.getWallet(member.playerId, executor);
      const availableCents = toCents(wallet.available);
      const shortfallCents = share.cents > availableCents ? share.cents - availableCents : 0n;
      previewMembers.push({
        ...member,
        amount: Number(share.amount),
        sufficient: shortfallCents === 0n,
        shortfall: Number(formatCents(shortfallCents)),
      });
    }
    const blockedMembers = previewMembers
      .filter(member => !member.sufficient)
      .map(member => ({
        playerId: member.playerId,
        displayName: member.displayName,
        isHost: member.isHost,
        amount: member.amount,
        shortfall: member.shortfall,
      }));

    return {
      court: { id: availability.court.id, name: availability.court.name },
      facility: { id: availability.facility.id, name: availability.facility.name },
      bookingWindow: {
        date: window.bookingDate,
        startTime: window.startTime,
        endTime: window.endTime,
        durationMinutes: window.durationMinutes,
      },
      totalAmount,
      memberCount: members.length,
      shareAmount: equalShare(totalAmount.toFixed(2), members.length),
      members: previewMembers,
      blockedMembers,
      canBook: false,
    };
  }

  async previewBooking(actorId: number, matchId: number, courtId: number) {
    const ctx = await this.loadContext(matchId);
    return this.buildPreview(actorId, ctx, courtId, undefined);
  }

  private async replayResult(ctx: SplitContext) {
    if (!ctx.request.bookingId) throw conflict('MATCH_SPLIT_NOT_READY', 'Kèo chưa có booking sân');
    const detail = await bookingRepository.findBookingById(ctx.request.bookingId);
    if (!detail) throw matchNotFound();
    const shares = await bookingRepository.findCostSharesByBookingId(ctx.request.bookingId);
    return {
      matchId: ctx.matchId,
      status: ctx.match.status,
      bookingId: ctx.request.bookingId,
      courtId: detail.booking.courtId,
      scheduledAt: ctx.request.startAt,
      totalAmount: Number(detail.booking.totalAmount),
      shareAmount: equalShare(detail.booking.totalAmount, shares.length),
      shares: (shares as any[]).map(row => ({
        playerId: Number(row.playerId),
        amount: Number(row.amount),
        isHost: Boolean(row.isHost),
      })),
    };
  }

  async placeBooking(actorId: number, matchId: number, _courtId: number) {
    const ctx = await this.loadContext(matchId);
    this.assertHost(actorId, ctx);
    if (ctx.match.status === 'CONFIRMED' && ctx.request.bookingId) return this.replayResult(ctx);
    throw conflict('MATCHMAKING_LEGACY_SPLIT_UNAVAILABLE',
      'Không còn hỗ trợ trừ ví cả nhóm. Hãy đặt sân bằng tài khoản của bạn và tự thỏa thuận thu tiền với nhóm.');
  }

  async remindTopup(actorId: number, matchId: number, _courtId: number, _playerIds?: number[]): Promise<never> {
    const ctx = await this.loadContext(matchId);
    this.assertHost(actorId, ctx);
    throw conflict('MATCHMAKING_LEGACY_SPLIT_UNAVAILABLE', 'Không còn thu ví cả nhóm. Hãy đặt sân và tự thỏa thuận thu tiền với nhóm.');
  }
}

export const matchBookingSplitService = new MatchBookingSplitService();
