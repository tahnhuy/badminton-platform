/** Technical codes are internal. All display labels are Vietnamese. */
export type RecruitmentV2Court =
  | { kind: 'NONE' }
  | { kind: 'EXTERNAL'; name?: string | null; address?: string | null }
  | { kind: 'BOOKING'; bookingId: number };

export interface RecruitmentV2Estimate {
  court: string;
  shuttle: string;
  other: string;
  count: number;
}

export interface RecruitmentV2Draft {
  modelVersion: 2;
  startAt: string;
  durationMinutes: number;
  recruitmentCount: number;
  provinceCode: string;
  wardCode?: string | null;
  minSkillLevelId: number;
  maxSkillLevelId: number;
  feeModel: 'FIXED' | 'ACTUAL';
  collectionMethod: 'WALLET' | 'DIRECT';
  baseFee?: string | number | null;
  surchargeMax?: string | number | null;
  surchargeCondition?: string | null;
  court?: RecruitmentV2Court | null;
  precollect?: RecruitmentV2Estimate | null;
}

export interface NormalizedRecruitmentV2 extends Omit<RecruitmentV2Draft,
  'wardCode' | 'baseFee' | 'surchargeMax' | 'surchargeCondition' | 'court' | 'precollect'> {
  wardCode: string | null;
  baseFee: string | null;
  surchargeMax: string | null;
  surchargeCondition: string | null;
  court: RecruitmentV2Court;
  precollect: RecruitmentV2Estimate | null;
}

export interface RecruitmentV2CardContext {
  flowVersion: 2;
  recruitmentCount: number;
  recruitmentOpen: boolean;
  occupiedCount: number;
  remainingSlots: number;
  version: number;
  termsLocked: boolean;
  playArea: { provinceCode: string; provinceName: string | null; wardCode: string | null; wardName: string | null };
  fees: { precollectAmount: string | null; model: string; collectionMethod: string; baseFee: string | null; surchargeMax: string | null; surchargeCondition: string | null };
}

export type RecruitmentV2Patch = Partial<Omit<RecruitmentV2Draft, 'modelVersion' | 'court'>> & {
  modelVersion: 2;
  expectedVersion: number;
};
