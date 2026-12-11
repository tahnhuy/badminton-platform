import { and, eq, inArray, isNull } from 'drizzle-orm';
import { matchmakingFeeShares, matchmakingRequests, matchmakingInvitations } from '../../db';
import type { TransactionContext } from '../../contracts/TransactionContext';
import type { matchmakingRequests as requestTable } from '../../db';
import { AppError } from '../../errors/AppError';
import { matchmakingRepository } from '../../repositories/matchmaking/MatchmakingRepository';
import { recruitmentV2Repository } from '../../repositories/matchmaking/RecruitmentV2Repository';
import { equalFeeParts, parseFeeDong } from './fee-money';

type Request = typeof requestTable.$inferSelect;

export function assertRecruitmentTermsVersion(request: Pick<Request, 'flowVersion' | 'version'>, expectedVersion?: number) {
  if (request.flowVersion === 2 && request.version !== expectedVersion) {
    throw new AppError('MATCHMAKING_VERSION_CONFLICT', 409, 'Thông tin hoặc mức phí đã thay đổi, vui lòng tải lại trước khi đăng ký');
  }
}

export class RecruitmentFeeMembershipService {
  /** Snapshot the player's accepted offer. Host approval must not replace an earlier apply quote. */
  async quote(request: Request, membershipId: number, playerId: number, tx: TransactionContext, acceptedPrecollectAmount?: string | null) {
    if (request.flowVersion !== 2) return;
    const bill = await recruitmentV2Repository.lockBill(request.id, tx);
    if (!bill) throw new AppError('MATCHMAKING_BILL_UNAVAILABLE', 409, 'Không tìm thấy bảng phí của kèo');
    let precollectConsentAt: Date | null = request.feeModel === 'FIXED' && request.collectionMethod === 'WALLET' ? new Date() : null;
    let quotedAmount = request.feeModel === 'FIXED' ? request.baseFee : null;
    if (request.feeModel === 'ACTUAL') {
      const current = bill.precollectEnabled ? equalFeeParts(parseFeeDong(bill.estimateCourt) + parseFeeDong(bill.estimateShuttle) + parseFeeDong(bill.estimateOther), bill.estimateCount!).memberAmount : null;
      if (acceptedPrecollectAmount != null) {
        if (current === null || parseFeeDong(acceptedPrecollectAmount) !== current) throw new AppError('MATCHMAKING_VERSION_CONFLICT', 409, 'Khoản thu trước đã thay đổi, vui lòng xem và xác nhận lại');
        quotedAmount = current.toString();
        precollectConsentAt = request.collectionMethod === 'WALLET' ? new Date() : null;
      }
      // A missing explicit amount is never treated as consent to automatic precollection.
    }
    const [profile] = await matchmakingRepository.findPlayerProfileSummaries([playerId], tx);
    const label = [...(profile?.displayName || "Người chơi")].slice(0, 120).join('');
    await tx.insert(matchmakingFeeShares).values({
      billId: bill.id, subjectKind: 'MEMBER', subjectKey: `member:${membershipId}`,
      membershipId, playerId, displayLabel: label, quotedAmount, precollectConsentAt,
    }).onConflictDoNothing();
  }

  async markClosedMemberships(requestId: number, revision: number, tx: TransactionContext) {
    return tx.update(matchmakingInvitations).set({ closedRevision: revision, updatedAt: new Date() })
      .where(and(eq(matchmakingInvitations.requestId, requestId), eq(matchmakingInvitations.status, 'ACCEPTED'), isNull(matchmakingInvitations.closedRevision)))
      .returning({ id: matchmakingInvitations.id });
  }

  async markClosedShares(requestId: number, membershipIds: number[], revision: number, tx: TransactionContext) {
    if (!membershipIds.length) return;
    const bill = await recruitmentV2Repository.lockBill(requestId, tx);
    if (!bill) throw new AppError('MATCHMAKING_BILL_UNAVAILABLE', 409, 'Không tìm thấy bảng phí của kèo');
    const shares = await tx.select().from(matchmakingFeeShares).where(inArray(matchmakingFeeShares.membershipId, membershipIds)).orderBy(matchmakingFeeShares.id).for('update');
    if (shares.length !== membershipIds.length || shares.some(share => share.billId !== bill.id)) throw new AppError('MATCHMAKING_BILL_UNAVAILABLE', 409, 'Thiếu thông tin phí của người được chốt');
    await tx.update(matchmakingFeeShares).set({ closedRevision: revision, updatedAt: new Date() }).where(inArray(matchmakingFeeShares.id, shares.map(share => share.id)));
  }

  async accepted(request: Request, membershipId: number, playerId: number, tx: TransactionContext, acceptedPrecollectAmount?: string | null) {
    if (request.flowVersion !== 2) return;
    await this.quote(request, membershipId, playerId, tx, acceptedPrecollectAmount);
    if (request.termsLockedAt === null) await tx.update(matchmakingRequests).set({ termsLockedAt: new Date(), updatedAt: new Date() }).where(eq(matchmakingRequests.id, request.id));
  }
}
export const recruitmentFeeMembershipService = new RecruitmentFeeMembershipService();
