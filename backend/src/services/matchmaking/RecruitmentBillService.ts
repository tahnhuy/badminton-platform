import { createHash } from 'node:crypto';
import { and, eq } from 'drizzle-orm';
import { matchmakingFeeShares } from '../../db';
import { AppError } from '../../errors/AppError';
import { recruitmentFeeRepository as repo } from '../../repositories/matchmaking/RecruitmentFeeRepository';
import { recruitmentFeeService } from './RecruitmentFeeService';
import { equalFeeParts, parseFeeDong } from './fee-money';
import { netPaid } from './recruitment-fee-state';
import { notificationService } from '../notifications/NotificationService';

export interface ActualBillInput { expectedVersion: number; court: string; shuttle: string; other: string; count: number }
const invalid = (message: string) => new AppError('MATCHMAKING_BILL_INVALID', 409, message);

export class RecruitmentBillService {
  async save(actorId: number, requestId: number, input: ActualBillInput) {
    return recruitmentFeeService.withFees(requestId, [actorId], async (tx, ctx, fees) => {
      if (ctx.request.playerId !== actorId || ctx.request.feeModel !== 'ACTUAL' || ctx.request.status !== 'MATCHED') throw invalid('Chỉ chủ buổi đã chốt dùng cách chia thực tế được lập bảng chi phí');
      if (fees.bill.version !== input.expectedVersion) throw invalid('Bảng phí đã thay đổi, vui lòng tải lại');
      if (fees.bill.finalizedAt) throw invalid('Bảng chi phí đã quyết toán, không thể ghi đè lịch sử');
      const total = parseFeeDong(input.court) + parseFeeDong(input.shuttle) + parseFeeDong(input.other);
      parseFeeDong(total.toString());
      if (input.count < ctx.accepted.length + 1) throw invalid('Số người chia phải gồm chủ và tất cả thành viên còn trong buổi');
      await repo.updateBill(fees.bill.id, { actualCourt: input.court, actualShuttle: input.shuttle, actualOther: input.other, actualCount: input.count }, tx);
      const parts = equalFeeParts(total, input.count);
      return { version: fees.bill.version + 1, total: total.toString(), memberAmount: parts.memberAmount.toString(), hostAmount: parts.hostAmount.toString(), hostRemainder: parts.hostRemainder.toString(), externalCount: input.count - ctx.accepted.length - 1 };
    });
  }

  async finalize(actorId: number, requestId: number, input: { expectedVersion: number; surcharge?: string }) {
    return recruitmentFeeService.withFees(requestId, [actorId], async (tx, ctx, fees) => {
      if (ctx.request.playerId !== actorId || ctx.request.status !== 'MATCHED') throw invalid('Chỉ chủ buổi chơi đã chốt được quyết toán');
      if (fees.bill.finalizedAt) {
        if (ctx.request.feeModel === 'ACTUAL' && input.surcharge !== undefined) throw invalid('Bảng chia thực tế không dùng phụ thu riêng');
        if (ctx.request.feeModel === 'FIXED') {
          const surcharge = parseFeeDong(input.surcharge ?? '0');
          if (surcharge > parseFeeDong(ctx.request.surchargeMax ?? '0') || (parseFeeDong(ctx.request.baseFee) + surcharge) * BigInt(Math.max(0, (fees.bill.actualCount ?? 1) - 1)) !== parseFeeDong(fees.bill.actualOther ?? '0')) throw invalid('Phụ thu đã quyết toán, không thể thay đổi');
        }
        return { finalizedAt: fees.bill.finalizedAt, version: fees.bill.version };
      }
      if (fees.bill.version !== input.expectedVersion) throw invalid('Bảng phí đã thay đổi, vui lòng tải lại');
      if (new Date(ctx.request.startAt.getTime() + ctx.request.durationMinutes * 60000) > new Date()) throw invalid('Hãy xác nhận thực chi sau khi buổi chơi kết thúc');
      const active = fees.shares.filter(s => !s.excludedAt && s.subjectKind === 'MEMBER' && ctx.accepted.some(m => m.id === s.membershipId));
      let memberAmount: bigint; let hostAmount = 0n; let total = 0n; let count: number;
      if (ctx.request.feeModel === 'ACTUAL') {
        if (input.surcharge !== undefined || fees.bill.actualCount === null || fees.bill.actualCourt === null || fees.bill.actualShuttle === null || fees.bill.actualOther === null) throw invalid('Vui lòng lưu bảng thực chi và số người chia trước khi xác nhận');
        count = fees.bill.actualCount;
        if (count < active.length + 1) throw invalid('Danh sách người chơi đã thay đổi, hãy kiểm tra lại số người chia');
        total = parseFeeDong(fees.bill.actualCourt) + parseFeeDong(fees.bill.actualShuttle) + parseFeeDong(fees.bill.actualOther);
        const parts = equalFeeParts(total, count); memberAmount = parts.memberAmount; hostAmount = parts.hostAmount;
      } else {
        const surcharge = parseFeeDong(input.surcharge ?? '0');
        if (surcharge > parseFeeDong(ctx.request.surchargeMax ?? '0')) throw invalid('Phụ thu vượt mức tối đa đã công bố');
        memberAmount = parseFeeDong(ctx.request.baseFee) + surcharge; parseFeeDong(memberAmount.toString());
        count = active.length + 1; total = memberAmount * BigInt(active.length); parseFeeDong(total.toString());
      }
      await repo.cancelCharges(active.map(s => s.id), tx);
      for (const share of active) {
        await repo.updateShare(share.id, { finalAmount: memberAmount.toString() }, tx);
        const surplus = netPaid(fees.operations, share.id) - memberAmount;
        if (surplus > 0n) await recruitmentFeeService.reserveRefunds(tx, ctx, fees, share, surplus);
        if (surplus < 0n) await notificationService.notify(tx, [...new Set([actorId, share.playerId!])].map(recipientId => ({ recipientId,
          type: 'MM_FEE_ADDITIONAL_PAYMENT', title: 'Chi phí buổi chơi đã được quyết toán',
          content: `Còn cần thanh toán ${(-surplus).toLocaleString('vi-VN')}đ cho phần chi phí của ${share.displayLabel}. Khoản này không tự trừ ví.`,
          resource: { type: 'MATCHMAKING_FEE', id: requestId }, dedupKey: `mm-bill:${fees.bill.id}:${fees.bill.version}:${share.id}:${recipientId}` })));
      }
      if (ctx.request.feeModel === 'ACTUAL') {
        await tx.update(matchmakingFeeShares).set({ finalAmount: hostAmount.toString(), updatedAt: new Date() })
          .where(and(eq(matchmakingFeeShares.billId, fees.bill.id), eq(matchmakingFeeShares.subjectKey, 'host')));
        const externalCount = count - active.length - 1;
        if (externalCount > 0) await tx.insert(matchmakingFeeShares).values({ billId: fees.bill.id, subjectKind: 'EXTERNAL', subjectKey: 'external:group',
          displayLabel: `Ngoài hệ thống (${externalCount} người)`, finalAmount: (memberAmount * BigInt(externalCount)).toString() });
      }
      const now = new Date();
      await repo.updateBill(fees.bill.id, { finalizedAt: now, finalizedBy: actorId,
        ...(ctx.request.feeModel === 'FIXED' ? { actualCourt: '0', actualShuttle: '0', actualOther: total.toString(), actualCount: count } : {}) }, tx);
      return { finalizedAt: now, version: fees.bill.version + 1, memberAmount: memberAmount.toString(), hostAmount: hostAmount.toString(),
        confirmationHash: createHash('sha256').update(`${fees.bill.id}:${fees.bill.version}:${total}`).digest('hex') };
    });
  }
}
export const recruitmentBillService = new RecruitmentBillService();
