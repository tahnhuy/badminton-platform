import type { FeeBill, FeeShare, FeeOperation } from '../../repositories/matchmaking/RecruitmentFeeRepository';
import { equalFeeParts, parseFeeDong } from './fee-money';

export function dueForShare(request: { feeModel: string | null; baseFee: string | null }, bill: FeeBill, share: FeeShare): bigint | null {
  if (share.excludedAt) return 0n;
  if (share.finalAmount !== null) return parseFeeDong(share.finalAmount);
  if (request.feeModel === 'FIXED') return parseFeeDong(request.baseFee);
  if (!bill.precollectEnabled) return null;
  const total = parseFeeDong(bill.estimateCourt) + parseFeeDong(bill.estimateShuttle) + parseFeeDong(bill.estimateOther);
  const parts = equalFeeParts(total, bill.estimateCount!);
  return share.subjectKind === 'HOST' ? parts.hostAmount : parts.memberAmount;
}
export function succeeded(operations: FeeOperation[], shareId: number, kind: string) {
  return operations.filter(op => op.shareId === shareId && op.operationKind === kind && op.status === 'SUCCEEDED')
    .reduce((sum, op) => sum + parseFeeDong(op.amount), 0n);
}
export function netPaid(operations: FeeOperation[], shareId: number) {
  return succeeded(operations, shareId, 'CHARGE') - succeeded(operations, shareId, 'REFUND');
}
export function refundReserved(operations: FeeOperation[], parentId: number) {
  return operations.filter(op => op.parentOperationId === parentId && op.status !== 'CANCELLED')
    .reduce((sum, op) => sum + parseFeeDong(op.amount), 0n);
}
