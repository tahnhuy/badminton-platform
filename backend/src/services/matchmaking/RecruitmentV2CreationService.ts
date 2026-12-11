import { eq } from 'drizzle-orm';
import { matchmakingRequests } from '../../db';
import { AppError, ValidationError } from '../../errors/AppError';
import type { TransactionContext } from '../../contracts/TransactionContext';
import type { NormalizedRecruitmentDraft } from '../../contracts/RecruitmentPort';
import type { NormalizedRecruitmentV2 } from '../../contracts/RecruitmentV2';
import { recruitmentV2CreateSchema, recruitmentV2DraftSchema } from '../../validation/matchmaking-redesign';
import { recruitmentV2Repository } from '../../repositories/matchmaking/RecruitmentV2Repository';
import { bookingRepository } from '../../repositories/booking/BookingRepository';
import { matchmakingRepository } from '../../repositories/matchmaking/MatchmakingRepository';
import { findProvince } from '../../shared/locations/catalog';
import { dateTimeToInstant } from './matchmaking-time.util';

export function normalizeV2Draft(input: unknown, options: { preserveHistoricalTerms?: boolean } = {}): NormalizedRecruitmentDraft {
  const parsed = (options.preserveHistoricalTerms ? recruitmentV2DraftSchema : recruitmentV2CreateSchema).safeParse(input);
  if (!parsed.success) throw new ValidationError('Thông tin kèo không hợp lệ', parsed.error.issues.map(issue => ({
    field: issue.path.join('.'), code: issue.code,
    message: issue.code === 'custom' ? issue.message : 'Thông tin nhập chưa hợp lệ',
  })));
  const modern = parsed.data;
  // Compatibility fields for old read consumers only; never persisted as v2 capacity/minimum.
  return {
    matchType: 'GROUP', startAt: modern.startAt, durationMinutes: modern.durationMinutes,
    capacity: modern.recruitmentCount + 1, minPlayers: 1, companionCount: 0,
    minSkillLevelId: modern.minSkillLevelId, maxSkillLevelId: modern.maxSkillLevelId,
    costNote: null, externalCourt: null, modern,
  };
}

const invalidBooking = () => new AppError('MATCH_BOOKING_INVALID', 409, 'Lịch đặt sân không phù hợp với chủ kèo, thời gian hoặc khu vực đã chọn');

export class RecruitmentV2CreationService {
  async create(hostId: number, postId: number, draft: NormalizedRecruitmentV2, tx: TransactionContext) {
    if (draft.court.kind === 'BOOKING') await this.assertBooking(hostId, draft, tx);
    return recruitmentV2Repository.create(hostId, postId, draft, tx);
  }

  async assertBooking(hostId: number, draft: Pick<NormalizedRecruitmentV2, 'court' | 'startAt' | 'durationMinutes' | 'provinceCode'>, tx: TransactionContext, currentRequestId?: number) {
    if (draft.court.kind !== 'BOOKING') return;
    const booking = await bookingRepository.lockBookingById(draft.court.bookingId, tx);
    if (!booking || booking.playerId !== hostId || booking.status !== 'CONFIRMED') throw invalidBooking();
    const detail = await bookingRepository.findBookingById(booking.id, tx);
    if (!detail || detail.payment?.status !== 'SUCCESS') throw invalidBooking();
    const start = dateTimeToInstant(booking.bookingDate, booking.startTime);
    const end = dateTimeToInstant(booking.bookingDate, booking.endTime);
    const province = findProvince(detail.booking.facilityCity);
    if (start.getTime() !== new Date(draft.startAt).getTime() || (end.getTime() - start.getTime()) / 60000 !== draft.durationMinutes || province?.code !== draft.provinceCode) throw invalidBooking();
    if (await bookingRepository.findTournamentContextByBookingId(booking.id, tx)) throw invalidBooking();
    if (await matchmakingRepository.findBookingsLinkedToOtherMatch(booking.id, tx)) throw invalidBooking();
    const [linked] = await tx.select({ id: matchmakingRequests.id }).from(matchmakingRequests).where(eq(matchmakingRequests.bookingId, booking.id)).limit(1);
    if (linked && linked.id !== currentRequestId) throw new AppError('MATCH_BOOKING_ALREADY_LINKED', 409, 'Lịch đặt sân đã được gắn với kèo khác');
  }
}
export const recruitmentV2CreationService = new RecruitmentV2CreationService();
