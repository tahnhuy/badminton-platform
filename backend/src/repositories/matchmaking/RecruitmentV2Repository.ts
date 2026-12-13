import { and, eq } from 'drizzle-orm';
import {
  matchmakingRequests, matchmakingBills, matchmakingFeeShares, matchmakingBookingLinks,
} from '../../db';
import type { TransactionContext } from '../../contracts/TransactionContext';
import type { NormalizedRecruitmentV2 } from '../../contracts/RecruitmentV2';
import { findProvince, findWard } from '../../shared/locations/catalog';
import { equalFeeParts, parseFeeDong } from '../../services/matchmaking/fee-money';

function requestFields(draft: NormalizedRecruitmentV2) {
  const venue = draft.court.kind === 'EXTERNAL' ? draft.court : null;
  return {
    flowVersion: 2, matchType: 'GROUP', status: 'OPEN', capacity: null, minPlayers: null,
    companionCount: 0, recruitmentCount: draft.recruitmentCount, recruitmentOpen: true,
    startAt: new Date(draft.startAt), expiresAt: new Date(draft.startAt), durationMinutes: draft.durationMinutes,
    provinceCode: draft.provinceCode, wardCode: draft.wardCode,
    minSkillLevelId: draft.minSkillLevelId, maxSkillLevelId: draft.maxSkillLevelId,
    feeModel: draft.feeModel, collectionMethod: draft.collectionMethod, baseFee: draft.baseFee,
    surchargeMax: draft.surchargeMax, surchargeCondition: draft.surchargeCondition,
    venueSource: draft.court.kind,
    bookingId: draft.court.kind === 'BOOKING' ? draft.court.bookingId : null,
    externalCourtName: venue?.name || null, externalCourtAddress: venue?.address || null,
    externalCourtProvinceCode: venue ? draft.provinceCode : null,
    externalCourtWardCode: venue ? draft.wardCode : null,
    externalCourtCity: venue ? findProvince(draft.provinceCode)!.name : null,
    externalCourtWard: venue && draft.wardCode ? findWard(draft.wardCode, draft.provinceCode)!.name : null,
    externalCourtDistrict: null,
  };
}

export class RecruitmentV2Repository {
  async create(hostId: number, postId: number, draft: NormalizedRecruitmentV2, tx: TransactionContext): Promise<number> {
    const [request] = await tx.insert(matchmakingRequests).values({ ...requestFields(draft), playerId: hostId, postId }).returning({ id: matchmakingRequests.id });
    await this.createBill(hostId, request.id, draft, tx);
    if (draft.court.kind === 'BOOKING') {
      await tx.insert(matchmakingBookingLinks).values({ requestId: request.id, bookingId: draft.court.bookingId, linkedBy: hostId });
    }
    return request.id;
  }

  private async createBill(hostId: number, requestId: number, draft: NormalizedRecruitmentV2, tx: TransactionContext) {
    const estimate = draft.precollect;
    const [bill] = await tx.insert(matchmakingBills).values({
      requestId, precollectEnabled: estimate !== null,
      estimateCourt: estimate?.court ?? null, estimateShuttle: estimate?.shuttle ?? null,
      estimateOther: estimate?.other ?? null, estimateCount: estimate?.count ?? null,
    }).returning({ id: matchmakingBills.id });
    if (draft.feeModel === 'ACTUAL') {
      const total = estimate ? parseFeeDong(estimate.court) + parseFeeDong(estimate.shuttle) + parseFeeDong(estimate.other) : null;
      await tx.insert(matchmakingFeeShares).values({
        billId: bill.id, subjectKind: 'HOST', subjectKey: 'host', playerId: hostId, displayLabel: 'Chủ kèo',
        quotedAmount: total !== null ? equalFeeParts(total, estimate!.count).hostAmount.toString() : null,
      });
    }
  }

  async updateTerms(requestId: number, draft: NormalizedRecruitmentV2, version: number, tx: TransactionContext, syncExternalVenue = false) {
    const externalPatch = syncExternalVenue ? {
      externalCourtProvinceCode: draft.provinceCode,
      externalCourtWardCode: draft.wardCode,
      externalCourtCity: findProvince(draft.provinceCode)?.name ?? null,
      externalCourtWard: draft.wardCode ? (findWard(draft.wardCode, draft.provinceCode)?.name ?? null) : null,
    } : {};
    await tx.update(matchmakingRequests).set({
      recruitmentCount: draft.recruitmentCount, startAt: new Date(draft.startAt), expiresAt: new Date(draft.startAt),
      durationMinutes: draft.durationMinutes, provinceCode: draft.provinceCode, wardCode: draft.wardCode,
      ...externalPatch,
      minSkillLevelId: draft.minSkillLevelId, maxSkillLevelId: draft.maxSkillLevelId,
      feeModel: draft.feeModel, collectionMethod: draft.collectionMethod, baseFee: draft.baseFee,
      surchargeMax: draft.surchargeMax, surchargeCondition: draft.surchargeCondition, version: version + 1, updatedAt: new Date(),
    }).where(eq(matchmakingRequests.id, requestId));
  }

  async updateEstimate(billId: number, hostId: number, draft: NormalizedRecruitmentV2, version: number, tx: TransactionContext) {
    const estimate = draft.precollect;
    await tx.update(matchmakingBills).set({
      precollectEnabled: estimate !== null, estimateCourt: estimate?.court ?? null, estimateShuttle: estimate?.shuttle ?? null,
      estimateOther: estimate?.other ?? null, estimateCount: estimate?.count ?? null, version: version + 1, updatedAt: new Date(),
    }).where(eq(matchmakingBills.id, billId));
    const total = estimate ? parseFeeDong(estimate.court) + parseFeeDong(estimate.shuttle) + parseFeeDong(estimate.other) : null;
    const values = { quotedAmount: total !== null ? equalFeeParts(total, estimate!.count).hostAmount.toString() : null,
      excludedAt: draft.feeModel === 'ACTUAL' ? null : new Date(), updatedAt: new Date() };
    if (draft.feeModel === 'ACTUAL') {
      await tx.insert(matchmakingFeeShares).values({ billId, subjectKind: 'HOST', subjectKey: 'host', playerId: hostId, displayLabel: 'Chủ kèo', ...values })
        .onConflictDoUpdate({ target: [matchmakingFeeShares.billId, matchmakingFeeShares.subjectKey], set: values });
    } else {
      await tx.update(matchmakingFeeShares).set(values).where(and(eq(matchmakingFeeShares.billId, billId), eq(matchmakingFeeShares.subjectKey, 'host')));
    }
  }

  async lockBill(requestId: number, tx: TransactionContext) {
    const [bill] = await tx.select().from(matchmakingBills).where(eq(matchmakingBills.requestId, requestId)).for('update');
    return bill;
  }

  async findBill(requestId: number, tx: TransactionContext) {
    const [bill] = await tx.select().from(matchmakingBills).where(eq(matchmakingBills.requestId, requestId)).limit(1);
    return bill;
  }
}
export const recruitmentV2Repository = new RecruitmentV2Repository();
