export interface ModernRecruitmentDraft {
  modelVersion: 2; startAt: string; durationMinutes: number; recruitmentCount: number;
  provinceCode: string; wardCode: string | null; minSkillLevelId: number; maxSkillLevelId: number;
  feeModel: 'FIXED' | 'ACTUAL'; collectionMethod: 'WALLET' | 'DIRECT'; baseFee: string | null;
  surchargeMax: string | null; surchargeCondition: string | null;
  court: { kind: 'NONE' } | { kind: 'EXTERNAL'; name: string | null; address: string | null } | { kind: 'BOOKING'; bookingId: number };
  precollect: { court: string; shuttle: string; other: string; count: number } | null;
}
export interface ModernRecruitmentContext {
  flowVersion: 2; version: number; termsLocked: boolean; recruitmentCount: number; recruitmentOpen: boolean;
  occupiedCount: number; remainingSlots: number;
  playArea: { provinceCode: string; provinceName: string | null; wardCode: string | null; wardName: string | null };
  fees: { precollectAmount?: string | null; model: 'FIXED' | 'ACTUAL'; collectionMethod: 'WALLET' | 'DIRECT'; baseFee: string | null; surchargeMax: string | null; surchargeCondition: string | null };
  court?: { kind: 'NONE' | 'EXTERNAL' | 'BOOKING'; name: string | null; address: string | null; paidAmount?: string | null };
}
export interface FeeOperation {
  id: number; kind: 'CHARGE' | 'REFUND' | 'PAYOUT'; source: 'WALLET' | 'DIRECT'; amount: string;
  status: 'PENDING' | 'SUCCEEDED' | 'FAILED' | 'CANCELLED'; errorCode: string | null; completedAt: string | null; createdAt: string;
}
export interface FeeView {
  baseFee: string | null; surchargeMax: string | null; surchargeCondition: string | null; canEditBill: boolean; canFinalize: boolean;
  requestId: number; version: number; isOwner: boolean; model: 'FIXED' | 'ACTUAL'; collectionMethod: 'WALLET' | 'DIRECT';
  precollectEnabled: boolean; finalizedAt: string | null;
  estimate: { court: string; shuttle: string; other: string; count: number } | null;
  actual: { court: string; shuttle: string; other: string; count: number } | null;
  shares: { id: number; playerId: number | null; membershipId: number | null; kind: string; label: string;
    quotedAmount: string | null; amount: string | null; paid: string; remaining: string | null; refundPending: string;
    excluded: boolean; firstPaidAt: string | null; canPay: boolean; canRecordReceipt: boolean; operations: FeeOperation[] }[];
  earnings: { collected: string; refunded: string; paidOut: string; refundReserved: string; available: string; canReceive: boolean } | null;
}
