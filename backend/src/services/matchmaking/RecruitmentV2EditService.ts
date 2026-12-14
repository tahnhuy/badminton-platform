import { recruitmentFeeRepository } from '../../repositories/matchmaking/RecruitmentFeeRepository';
import { AppError } from '../../errors/AppError';
import type { matchmakingRequests, matchmakingBills } from '../../db';
import type { RecruitmentV2Patch, NormalizedRecruitmentV2 } from '../../contracts/RecruitmentV2';
import type { TransactionContext } from '../../contracts/TransactionContext';
import { recruitmentV2Repository } from '../../repositories/matchmaking/RecruitmentV2Repository';
import { recruitmentRepository } from '../../repositories/matchmaking/RecruitmentRepository';
import { matchmakingRepository } from '../../repositories/matchmaking/MatchmakingRepository';
import { matchmakingConfig } from '../../shared/config/matchmaking-config';
import { matchModule } from '../match/match.module';
import { runLocked } from './RecruitmentLifecycleService';
import { normalizeV2Draft } from './RecruitmentV2CreationService';
import { parseFeeDong } from './fee-money';
import { addMinutes } from './matchmaking-time.util';

type RequestRow = typeof matchmakingRequests.$inferSelect;
type BillRow = typeof matchmakingBills.$inferSelect;
const conflict = (code: string, message: string) => new AppError(code, 409, message);
const amount = (value: string | null) => value === null ? null : parseFeeDong(value).toString();

function savedDraft(row: RequestRow, bill: BillRow): NormalizedRecruitmentV2 {
  return {
    modelVersion: 2, startAt: row.startAt.toISOString(), durationMinutes: row.durationMinutes,
    recruitmentCount: row.recruitmentCount!, provinceCode: row.provinceCode!, wardCode: row.wardCode,
    minSkillLevelId: row.minSkillLevelId, maxSkillLevelId: row.maxSkillLevelId,
    feeModel: row.feeModel as 'FIXED' | 'ACTUAL', collectionMethod: row.collectionMethod as 'WALLET' | 'DIRECT',
    baseFee: amount(row.baseFee), surchargeMax: amount(row.surchargeMax), surchargeCondition: row.surchargeCondition,
    court: row.venueSource === 'BOOKING' ? { kind: 'BOOKING', bookingId: row.bookingId! }
      : row.venueSource === 'EXTERNAL' ? { kind: 'EXTERNAL', name: row.externalCourtName, address: row.externalCourtAddress } : { kind: 'NONE' },
    precollect: bill.precollectEnabled ? { court: amount(bill.estimateCourt)!, shuttle: amount(bill.estimateShuttle)!, other: amount(bill.estimateOther)!, count: bill.estimateCount! } : null,
  };
}

function lockedTerms(draft: NormalizedRecruitmentV2) {
  return JSON.stringify([draft.startAt, draft.durationMinutes, draft.provinceCode, draft.feeModel,
    draft.collectionMethod, draft.baseFee, draft.surchargeMax, draft.surchargeCondition]);
}

export class RecruitmentV2EditService {
  private async assertEditConstraints(
    request: RequestRow,
    bill: { estimateLockedAt: Date | null },
    before: NormalizedRecruitmentV2,
    next: NormalizedRecruitmentV2,
    acceptedCount: number,
    requestId: number,
    tx: TransactionContext,
  ) {
    if (next.feeModel === 'FIXED' && (next.surchargeMax !== before.surchargeMax || next.surchargeCondition !== before.surchargeCondition)) {
      throw conflict('MATCHMAKING_FIELD_LOCKED', 'Không hỗ trợ thêm hoặc sửa phụ thu; phí cố định dùng mức chung đã công bố');
    }
    const locked = request.termsLockedAt !== null || await recruitmentRepository.hasAcceptanceHistory(requestId, tx);
    const termsChanged = lockedTerms(before) !== lockedTerms(next);
    if (locked && termsChanged) throw conflict('MATCHMAKING_FIELD_LOCKED', 'Lịch, tỉnh/thành và điều khoản phí đã khóa từ lần nhận người đầu tiên');
    const estimateChanged = JSON.stringify(before.precollect) !== JSON.stringify(next.precollect);
    if (estimateChanged && bill.estimateLockedAt) throw conflict('MATCHMAKING_FIELD_LOCKED', 'Khoản thu trước đã chốt, hãy dùng bảng thực chi để quyết toán chênh lệch');
    if (next.recruitmentCount < acceptedCount) throw conflict('MATCHMAKING_INVALID_CAPACITY', 'Số cần tuyển không được thấp hơn số người đang giữ suất');
    const calendarChanged = before.startAt !== next.startAt || before.durationMinutes !== next.durationMinutes;
    if (request.bookingId && (calendarChanged || before.provinceCode !== next.provinceCode || before.wardCode !== next.wardCode)) {
      throw conflict('MATCHMAKING_FIELD_LOCKED', 'Lịch chơi và khu vực phải khớp lịch đặt sân đã gắn');
    }
    return { termsChanged, estimateChanged, calendarChanged };
  }

  async edit(actorId: number, requestId: number, patch: RecruitmentV2Patch) {
    return runLocked(requestId, [], async (tx, ctx) => {
      const request = ctx.request as RequestRow;
      this.assertEditable(request, actorId, patch.expectedVersion);
      const bill = await recruitmentV2Repository.findBill(requestId, tx);
      if (!bill) throw conflict('MATCHMAKING_BILL_UNAVAILABLE', 'Không tìm thấy bảng phí của kèo');
      const before = savedDraft(request, bill);
      const { expectedVersion: _, ...changes } = patch;
      const next = normalizeV2Draft({ ...before, ...changes }, { preserveHistoricalTerms: true }).modern!;
      const { termsChanged, estimateChanged, calendarChanged } = await this.assertEditConstraints(request, bill, before, next, ctx.accepted.length, requestId, tx);
      await this.assertSkills(next, tx);
      await this.assertSchedule(calendarChanged, next, requestId, [actorId, ...ctx.accepted.map(m => m.playerId)], tx);
      if (calendarChanged && ctx.matchId) {
        await matchModule.lockMatch(ctx.matchId, tx);
        if (!(await matchModule.rescheduleRecruitmentMatch({ matchId: ctx.matchId, scheduledAt: new Date(next.startAt) }, tx))) {
          throw conflict('MATCHMAKING_FIELD_LOCKED', 'Buổi chơi không còn cho phép đổi lịch');
        }
      }
      if (termsChanged || estimateChanged) {
        await recruitmentFeeRepository.lock(requestId, tx);
        await recruitmentFeeRepository.revokeAutomaticConsent(bill.id, tx);
      }
      await recruitmentV2Repository.updateTerms(requestId, next, request.version, tx, request.venueSource === 'EXTERNAL');
      if (estimateChanged || before.feeModel !== next.feeModel) {
        await recruitmentV2Repository.updateEstimate(bill.id, actorId, next, bill.version, tx);
      }
      return { id: requestId, version: request.version + 1 };
    });
  }

  private assertEditable(request: RequestRow, actorId: number, version: number) {
    if (request.playerId !== actorId) throw new AppError('MATCHMAKING_REQUEST_NOT_FOUND', 404, 'Không tìm thấy kèo');
    if (request.flowVersion !== 2) throw conflict('MATCHMAKING_MODEL_VERSION_UNSUPPORTED', 'Kèo lịch sử không dùng biểu mẫu mới');
    if (!['OPEN', 'MATCHED'].includes(request.status) || request.startAt <= new Date()) throw conflict('MATCHMAKING_REQUEST_NOT_OPEN', 'Kèo không còn cho phép sửa thông tin');
    if (request.version !== version) throw conflict('MATCHMAKING_VERSION_CONFLICT', 'Thông tin đã thay đổi, vui lòng tải lại trước khi lưu');
  }

  private async assertSkills(draft: NormalizedRecruitmentV2, tx: TransactionContext) {
    const levels = await recruitmentRepository.findSkillLevels([draft.minSkillLevelId, draft.maxSkillLevelId], tx);
    const min = levels.find(row => row.id === draft.minSkillLevelId);
    const max = levels.find(row => row.id === draft.maxSkillLevelId);
    if (!min || !max || min.rank > max.rank) throw new AppError('MATCHMAKING_INVALID_SKILL_RANGE', 400, 'Khoảng trình độ không hợp lệ');
  }

  private async assertSchedule(changed: boolean, draft: NormalizedRecruitmentV2, requestId: number, players: number[], tx: TransactionContext) {
    if (!changed) return;
    const config = await matchmakingConfig.get();
    const start = new Date(draft.startAt);
    if (start < addMinutes(new Date(), config.minLeadTimeMinutes)) throw new AppError('MATCHMAKING_START_TOO_SOON', 400, 'Giờ bắt đầu chưa đủ thời gian chuẩn bị theo quy định');
    for (const playerId of players) {
      if (await matchmakingRepository.hasOverlappingCommitment(playerId, start, addMinutes(start, draft.durationMinutes), requestId, tx)) {
        throw conflict('MATCHMAKING_SCHEDULE_CONFLICT', 'Lịch mới trùng một buổi chơi đã tham gia');
      }
    }
  }
}
export const recruitmentV2EditService = new RecruitmentV2EditService();
