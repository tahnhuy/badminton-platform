import { and, eq, isNull } from 'drizzle-orm';
import { matchmakingRequests, matchmakingBookingLinks } from '../../db';
import { AppError } from '../../errors/AppError';
import type { RecruitmentV2Court } from '../../contracts/RecruitmentV2';
import { recruitmentV2CreationService } from './RecruitmentV2CreationService';
import { runLocked } from './RecruitmentLifecycleService';
import { matchmakingNotifications } from './matchmaking-notifications';
import { findProvince, findWard } from '../../shared/locations/catalog';

export class RecruitmentVenueService {
  async update(actorId: number, requestId: number, input: { expectedVersion: number; court: RecruitmentV2Court }) {
    return runLocked(requestId, [actorId], async (tx, ctx) => {
      const r = ctx.request;
      if (r.playerId !== actorId || r.flowVersion !== 2) throw new AppError('MATCHMAKING_REQUEST_NOT_FOUND', 404, 'Không tìm thấy kèo');
      if (r.version !== input.expectedVersion) throw new AppError('MATCHMAKING_VERSION_CONFLICT', 409, 'Thông tin đã thay đổi, vui lòng tải lại');
      if (!['OPEN', 'MATCHED'].includes(r.status) || r.startAt <= new Date()) throw new AppError('MATCHMAKING_COURT_CHANGE_NOT_ALLOWED', 409, 'Buổi chơi không còn cho phép cập nhật sân');
      if (input.court.kind === 'BOOKING') await recruitmentV2CreationService.assertBooking(actorId, { court: input.court, startAt: r.startAt.toISOString(), durationMinutes: r.durationMinutes, provinceCode: r.provinceCode }, tx, r.id);
      const external = input.court.kind === 'EXTERNAL' ? input.court : null;
      await tx.update(matchmakingRequests).set({ venueSource: input.court.kind, bookingId: input.court.kind === 'BOOKING' ? input.court.bookingId : null,
        externalCourtName: external?.name || null, externalCourtAddress: external?.address || null,
        externalCourtCity: external ? findProvince(r.provinceCode)?.name : null, externalCourtProvinceCode: external ? r.provinceCode : null,
        externalCourtWard: external && r.wardCode ? findWard(r.wardCode, r.provinceCode)?.name : null, externalCourtWardCode: external ? r.wardCode : null,
        externalCourtDistrict: null, version: r.version + 1, updatedAt: new Date() }).where(eq(matchmakingRequests.id, r.id));
      await tx.update(matchmakingBookingLinks).set({ unlinkedAt: new Date() }).where(and(eq(matchmakingBookingLinks.requestId, r.id), isNull(matchmakingBookingLinks.unlinkedAt), isNull(matchmakingBookingLinks.bookingCancelledAt)));
      if (input.court.kind === 'BOOKING') await tx.insert(matchmakingBookingLinks).values({ requestId: r.id, bookingId: input.court.bookingId, linkedBy: actorId });
      const location = input.court.kind === 'NONE' ? 'Chủ chưa cập nhật sân, hãy trao đổi địa điểm trong nhóm' : external ? [external.name, external.address].filter(Boolean).join(' · ') || 'Chủ đã cập nhật thông tin sân ngoài' : 'Chủ đã cập nhật lịch đặt sân trên hệ thống';
      await matchmakingNotifications.venueUpdated(tx, r.id, r.version + 1, ctx.accepted.map(m => m.playerId), actorId, location);
      return { id: r.id, version: r.version + 1 };
    });
  }
}
export const recruitmentVenueService = new RecruitmentVenueService();
