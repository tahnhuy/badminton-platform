import { createHash } from 'node:crypto';
import type { TransactionContext } from '../../contracts/TransactionContext';
import { AppError } from '../../errors/AppError';
import { recruitmentFeeRepository as repo, type FeeBill, type FeeShare, type FeeOperation } from '../../repositories/matchmaking/RecruitmentFeeRepository';
import { runLocked, type LockedRecruitment } from './RecruitmentLifecycleService';
import { dueForShare, netPaid, refundReserved } from './recruitment-fee-state';
import { feeWalletAmount, parseFeeDong } from './fee-money';
import { walletService } from '../payments/WalletService';
import { notificationService } from '../notifications/NotificationService';
import { logger } from '../../shared/logging/logger';

export interface FeeContext { bill: FeeBill; shares: FeeShare[]; operations: FeeOperation[] }
export interface FeeCommand { expectedVersion: number; clientRequestId: string; amount: string }
const error = (message: string, code = 'MATCHMAKING_FEE_ACTION_UNAVAILABLE') => new AppError(code, 409, message);
const hidden = () => new AppError('MATCHMAKING_REQUEST_NOT_FOUND', 404, 'Không tìm thấy bảng chi phí');
const hash = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
class FeeLockRetry extends Error {}

export class RecruitmentFeeService {
  async withFees<T>(requestId: number, actorIds: number[], work: (tx: TransactionContext, ctx: LockedRecruitment, fees: FeeContext) => Promise<T>) {
    for (;;) {
    const snapshot = await repo.snapshot(requestId);
    if (!snapshot) throw hidden();
    const players = snapshot.shares.flatMap(share => share.playerId ? [share.playerId] : []);
    try { return await runLocked(requestId, [...actorIds, ...players], async (tx, ctx) => {
      if (ctx.request.flowVersion !== 2) throw hidden();
      const fees = await repo.lock(requestId, tx);
      if (!fees) throw hidden();
      const lockedUsers = new Set([...players, ...actorIds, ctx.request.playerId, ...ctx.accepted.map(m => m.playerId), ...ctx.pending.map(m => m.playerId)]);
      if (fees.shares.some(s => s.playerId && !lockedUsers.has(s.playerId))) throw new FeeLockRetry();
      return work(tx, ctx, fees);
    }); } catch (e) { if (e instanceof FeeLockRetry) continue; throw e; }
    }
  }

  private checkVersion(fees: FeeContext, expectedVersion: number) {
    if (fees.bill.version !== expectedVersion) throw error('Bảng phí đã thay đổi, vui lòng tải lại trước khi xác nhận', 'MATCHMAKING_VERSION_CONFLICT');
  }
  private active(ctx: LockedRecruitment, share: FeeShare) {
    return share.subjectKind === 'MEMBER' && !share.excludedAt && ctx.accepted.some(m => m.id === share.membershipId && m.playerId === share.playerId);
  }
  private canCharge(ctx: LockedRecruitment, share: FeeShare) {
    if (ctx.request.status !== 'MATCHED' || !this.active(ctx, share)) throw error('Khoản này chưa đến hạn hoặc người chơi không còn trong buổi');
  }
  private async replay(tx: TransactionContext, fees: FeeContext, actorId: number, command: FeeCommand, payload: unknown) {
    const existing = await repo.findClientOperation(actorId, command.clientRequestId, tx);
    if (!existing) return null;
    if (existing.billId !== fees.bill.id || existing.requestHash !== hash(payload)) throw error('Mã thao tác đã dùng cho nội dung khác', 'MATCHMAKING_IDEMPOTENCY_CONFLICT');
    return existing;
  }

  async read(actorId: number, requestId: number) {
    return this.withFees(requestId, [actorId], async (_tx, ctx, fees) => {
      const owner = ctx.request.playerId === actorId;
      const ownShares = fees.shares.filter(s => s.playerId === actorId && s.subjectKind === 'MEMBER');
      if (!owner && !ownShares.some(s => s.firstPaidAt || this.active(ctx, s))) throw hidden();
      const shares = fees.shares.filter(s => (owner || s.playerId === actorId) && (s.subjectKind !== 'MEMBER' || this.active(ctx, s) || s.excludedAt || s.firstPaidAt));
      return {
        requestId, version: fees.bill.version, isOwner: owner, model: ctx.request.feeModel, collectionMethod: ctx.request.collectionMethod,
        baseFee: ctx.request.baseFee, surchargeMax: ctx.request.surchargeMax, surchargeCondition: ctx.request.surchargeCondition,
        canEditBill: owner && ctx.request.status === 'MATCHED' && !fees.bill.finalizedAt,
        canFinalize: owner && ctx.request.feeModel === 'ACTUAL' && ctx.request.status === 'MATCHED' && !fees.bill.finalizedAt && new Date(ctx.request.startAt.getTime() + ctx.request.durationMinutes * 60000) <= new Date(),
        precollectEnabled: fees.bill.precollectEnabled, finalizedAt: fees.bill.finalizedAt,
        estimate: fees.bill.precollectEnabled ? { court: fees.bill.estimateCourt, shuttle: fees.bill.estimateShuttle, other: fees.bill.estimateOther, count: fees.bill.estimateCount } : null,
        actual: fees.bill.actualCount !== null ? { court: fees.bill.actualCourt, shuttle: fees.bill.actualShuttle, other: fees.bill.actualOther, count: fees.bill.actualCount } : null,
        shares: shares.map(share => {
          const due = dueForShare(ctx.request, fees.bill, share);
          const paid = netPaid(fees.operations, share.id);
          const remaining = due === null ? null : due > paid ? due - paid : 0n;
          const refund = fees.operations.filter(op => op.shareId === share.id && op.operationKind === 'REFUND' && ['PENDING', 'FAILED'].includes(op.status)).reduce((sum, op) => sum + parseFeeDong(op.amount), 0n);
          return { id: share.id, playerId: share.playerId, membershipId: share.membershipId, kind: share.subjectKind, label: share.displayLabel,
            quotedAmount: share.quotedAmount, amount: due?.toString() ?? null, paid: paid.toString(), remaining: remaining?.toString() ?? null,
            refundPending: refund.toString(), excluded: !!share.excludedAt, firstPaidAt: share.firstPaidAt,
            canPay: share.playerId === actorId && this.active(ctx, share) && ctx.request.status === 'MATCHED' && remaining !== null && remaining > 0n,
            canRecordReceipt: owner && this.active(ctx, share) && ctx.request.status === 'MATCHED' && remaining !== null && remaining > 0n,
            operations: fees.operations.filter(op => op.shareId === share.id).map(this.publicOperation),
          };
        }),
        earnings: owner ? this.earnings(ctx, fees) : null,
      };
    });
  }

  publicOperation = (op: FeeOperation) => ({ id: op.id, kind: op.operationKind, source: op.source, amount: op.amount, status: op.status, errorCode: op.lastErrorCode, completedAt: op.completedAt, createdAt: op.createdAt });

  /** Called inside close, after all membership and Match writes. No wallet changes here. */
  async queueClose(tx: TransactionContext, ctx: LockedRecruitment, membershipIds: number[], revision: number) {
    if (ctx.request.flowVersion !== 2 || !membershipIds.length) return;
    const fees = await repo.lock(ctx.request.id, tx); if (!fees) throw hidden();
    for (const share of fees.shares.filter(s => s.membershipId && membershipIds.includes(s.membershipId))) {
      const due = dueForShare(ctx.request, fees.bill, share);
      if (!share.precollectConsentAt || ctx.request.collectionMethod !== 'WALLET' || due === null || due <= 0n || share.quotedAmount === null || parseFeeDong(share.quotedAmount) !== due) continue;
      const outstanding = due - netPaid(fees.operations, share.id); if (outstanding <= 0n) continue;
      await repo.insertOperation({ billId: fees.bill.id, shareId: share.id, operationKind: 'CHARGE', source: 'WALLET', amount: outstanding.toString(),
        closedRevision: revision, businessKey: `mm:auto:${share.id}:${revision}`, requestHash: hash(['AUTO', share.id, revision, outstanding.toString()]), createdBy: ctx.request.playerId }, tx);
    }
  }

  async charge(actorId: number, requestId: number, shareId: number, source: 'WALLET' | 'DIRECT', command: FeeCommand) {
    return this.withFees(requestId, [actorId], async (tx, ctx, fees) => {
      const share = fees.shares.find(s => s.id === shareId); if (!share) throw hidden();
      if ((source === 'DIRECT' && ctx.request.playerId !== actorId) || (source === 'WALLET' && share.playerId !== actorId)) throw hidden();
      const payload = [source, requestId, shareId, command.amount, command.expectedVersion];
      const replay = await this.replay(tx, fees, actorId, command, payload); if (replay) return this.publicOperation(replay);
      this.checkVersion(fees, command.expectedVersion); this.canCharge(ctx, share);
      const due = dueForShare(ctx.request, fees.bill, share);
      const amount = parseFeeDong(command.amount);
      if (due === null || amount <= 0n || amount !== due - netPaid(fees.operations, share.id)) throw error('Số còn phải trả đã thay đổi, vui lòng tải lại bảng phí');
      await repo.cancelCharges([share.id], tx);
      const op = await repo.insertOperation({ billId: fees.bill.id, shareId, operationKind: 'CHARGE', source, amount: amount.toString(),
        businessKey: `mm:manual:${actorId}:${command.clientRequestId}`, clientRequestId: command.clientRequestId,
        requestHash: hash(payload), createdBy: actorId }, tx);
      return this.publicOperation(await this.executeCharge(tx, ctx, fees, share, op));
    });
  }

  private async executeCharge(tx: TransactionContext, ctx: LockedRecruitment, fees: FeeContext, share: FeeShare, op: FeeOperation) {
    let ledgerEntryId: number | null = null;
    if (op.source === 'WALLET') {
      try {
        const result = await walletService.debit({ userId: share.playerId!, amount: feeWalletAmount(parseFeeDong(op.amount)), entryType: 'PAYMENT',
          referenceType: 'MATCHMAKING_FEE', referenceId: ctx.request.id, idempotencyKey: `mm-fee:${op.id}`, createdBy: op.createdBy,
          description: `Phí tham gia buổi chơi #${ctx.request.id}` }, tx);
        ledgerEntryId = result.entry.id;
      } catch (e) {
        if (!(e instanceof AppError) || e.code !== 'WALLET_INSUFFICIENT_BALANCE') throw e;
        const failed = await repo.updateOperation(op.id, { status: 'FAILED', lastErrorCode: e.code, claimToken: null, claimedUntil: null }, tx);
        await repo.updateBill(fees.bill.id, {}, tx);
        await this.notify(tx, ctx, share.playerId!, failed, 'Thu phí chưa thành công', 'Ví chưa đủ tiền. Người chơi vẫn giữ suất và có thể thanh toán lại hoặc trả trực tiếp cho chủ kèo.');
        return failed;
      }
    }
    const now = new Date();
    const result = await repo.updateOperation(op.id, { status: 'SUCCEEDED', ledgerEntryId, confirmedBy: op.source === 'DIRECT' ? ctx.request.playerId : null,
      completedAt: now, claimToken: null, claimedUntil: null, lastErrorCode: null }, tx);
    await repo.updateShare(share.id, { firstPaidAt: share.firstPaidAt ?? now }, tx);
    await repo.updateBill(fees.bill.id, { estimateLockedAt: ctx.request.feeModel === 'ACTUAL' && fees.bill.precollectEnabled ? fees.bill.estimateLockedAt ?? now : fees.bill.estimateLockedAt }, tx);
    await this.notify(tx, ctx, share.playerId!, result, 'Đã ghi nhận phí tham gia', op.source === 'WALLET' ? 'Ví đã thanh toán thành công. Tiền được giữ tới khi buổi chơi kết thúc và đủ điều kiện cho chủ nhận.' : 'Chủ kèo đã xác nhận thu trực tiếp. Khoản này không trừ tiền trong ví.');
    return result;
  }

  async exclude(tx: TransactionContext, ctx: LockedRecruitment, membershipIds: number[]) {
    if (ctx.request.flowVersion !== 2) return;
    const fees = await repo.lock(ctx.request.id, tx); if (!fees) throw hidden();
    const targets = fees.shares.filter(s => s.membershipId && membershipIds.includes(s.membershipId));
    await repo.cancelCharges(targets.map(s => s.id), tx);
    for (const share of targets) {
      await repo.updateShare(share.id, { excludedAt: new Date() }, tx);
      await this.reserveRefunds(tx, ctx, fees, share, netPaid(fees.operations, share.id));
    }
    await repo.updateBill(fees.bill.id, {}, tx);
  }

  async assertSelfWithdrawal(tx: TransactionContext, requestId: number, membershipId: number) {
    const fees = await repo.lock(requestId, tx); if (!fees) throw hidden();
    if (fees.shares.some(s => s.membershipId === membershipId && s.firstPaidAt !== null)) {
      throw error('Bạn đã thanh toán phí tham gia. Hãy liên hệ chủ kèo để được loại và hoàn tiền.', 'MATCHMAKING_INVITATION_NOT_WITHDRAWABLE');
    }
  }

  async reserveRefunds(tx: TransactionContext, ctx: LockedRecruitment, fees: FeeContext, share: FeeShare, requested: bigint) {
    // Subtract all previously reserved debts: retries cannot create another refund.
    const pending = fees.operations.filter(op => op.shareId === share.id && op.operationKind === 'REFUND' && ['PENDING', 'FAILED'].includes(op.status))
      .reduce((sum, op) => sum + parseFeeDong(op.amount), 0n);
    let remaining = requested - pending;
    for (const receipt of fees.operations.filter(op => op.shareId === share.id && op.operationKind === 'CHARGE' && op.status === 'SUCCEEDED')) {
      if (remaining <= 0n) break;
      const available = parseFeeDong(receipt.amount) - refundReserved(fees.operations, receipt.id);
      const amount = available < remaining ? available : remaining; if (amount <= 0n) continue;
      const op = await repo.insertOperation({ billId: fees.bill.id, shareId: share.id, operationKind: 'REFUND', source: receipt.source, amount: amount.toString(),
        parentOperationId: receipt.id, businessKey: `mm:refund:${receipt.id}:${fees.bill.version}`, requestHash: hash(['REFUND', receipt.id, amount.toString(), fees.bill.version]), createdBy: ctx.request.playerId }, tx);
      fees.operations.push(op); remaining -= amount;
      if (share.playerId) await this.notify(tx, ctx, share.playerId, op, 'Khoản hoàn đang chờ xử lý', receipt.source === 'WALLET' ? 'Phí sẽ được hoàn về đúng ví đã thanh toán.' : 'Chủ kèo cần hoàn trực tiếp và xác nhận trên bảng phí.');
    }
    if (remaining > 0n) throw error('Không đủ khoản thu gốc để tạo nghĩa vụ hoàn');
  }

  private async executeRefund(tx: TransactionContext, ctx: LockedRecruitment, fees: FeeContext, share: FeeShare, op: FeeOperation) {
    const receipt = fees.operations.find(item => item.id === op.parentOperationId && item.shareId === share.id && item.status === 'SUCCEEDED' && item.operationKind === 'CHARGE' && item.source === op.source);
    if (!receipt || refundReserved(fees.operations, receipt.id) > parseFeeDong(receipt.amount)) throw error('Khoản hoàn không khớp giao dịch thu gốc');
    const result = op.source === 'WALLET' ? await walletService.credit({ userId: share.playerId!, amount: feeWalletAmount(parseFeeDong(op.amount)), entryType: 'REFUND',
      referenceType: 'MATCHMAKING_FEE', referenceId: ctx.request.id, idempotencyKey: `mm-fee:${op.id}`, createdBy: ctx.request.playerId, description: `Hoàn phí buổi chơi #${ctx.request.id}` }, tx) : null;
    const done = await repo.updateOperation(op.id, { status: 'SUCCEEDED', ledgerEntryId: result?.entry.id ?? null, completedAt: new Date(), claimToken: null, claimedUntil: null,
      confirmedBy: op.source === 'DIRECT' ? ctx.request.playerId : null, lastErrorCode: null }, tx);
    await repo.updateBill(fees.bill.id, {}, tx);
    if (share.playerId) await this.notify(tx, ctx, share.playerId, done, 'Đã hoàn phí tham gia', op.source === 'WALLET' ? 'Tiền đã được hoàn về ví của bạn.' : 'Chủ kèo đã xác nhận hoàn trực tiếp.');
    return done;
  }

  async confirmRefund(actorId: number, requestId: number, operationId: number, command: FeeCommand) {
    return this.withFees(requestId, [actorId], async (tx, ctx, fees) => {
      if (ctx.request.playerId !== actorId) throw hidden();
      const op = fees.operations.find(o => o.id === operationId && o.operationKind === 'REFUND' && o.source === 'DIRECT'); if (!op) throw hidden();
      const share = fees.shares.find(s => s.id === op.shareId)!;
      if (parseFeeDong(command.amount) !== parseFeeDong(op.amount)) throw error('Số tiền hoàn không khớp');
      if (op.status === 'SUCCEEDED') return this.publicOperation(op);
      this.checkVersion(fees, command.expectedVersion);
      const payload = ['CONFIRM_REFUND', requestId, operationId, command.amount, command.expectedVersion];
      const replay = await this.replay(tx, fees, actorId, command, payload); if (replay) return this.publicOperation(replay);
      await repo.updateOperation(op.id, { clientRequestId: command.clientRequestId, requestHash: hash(payload) }, tx);
      return this.publicOperation(await this.executeRefund(tx, ctx, fees, share, op));
    });
  }

  async retryRefund(actorId: number, requestId: number, operationId: number, command: FeeCommand) {
    return this.withFees(requestId, [actorId], async (tx, ctx, fees) => {
      if (ctx.request.playerId !== actorId) throw hidden();
      const op = fees.operations.find(o => o.id === operationId && o.operationKind === 'REFUND' && o.source === 'WALLET'); if (!op) throw hidden();
      if (parseFeeDong(command.amount) !== parseFeeDong(op.amount)) throw error('Số tiền hoàn không khớp');
      const payload = ['RETRY_REFUND', requestId, operationId, command.amount, command.expectedVersion];
      const replay = await this.replay(tx, fees, actorId, command, payload); if (replay) return this.publicOperation(replay);
      if (['PENDING', 'SUCCEEDED'].includes(op.status)) return this.publicOperation(op);
      this.checkVersion(fees, command.expectedVersion);
      if (op.status !== 'FAILED') throw error('Khoản này không còn được thử lại');
      const done = await repo.updateOperation(op.id, { status: 'PENDING', clientRequestId: command.clientRequestId, requestHash: hash(payload), attempts: 0, claimToken: null, claimedUntil: null, nextAttemptAt: null, lastErrorCode: null }, tx);
      await repo.updateBill(fees.bill.id, {}, tx);
      return this.publicOperation(done);
    });
  }

  async processPending(limit = 50) {
    const claims = await repo.claim(limit); let processed = 0;
    for (const claim of claims) {
      const requestId = await repo.requestIdForBill(claim.billId); if (!requestId) continue;
      try {
        await this.withFees(requestId, [], async (tx, ctx, fees) => {
          const op = fees.operations.find(o => o.id === claim.id);
          if (!op || op.status !== 'PENDING' || op.claimToken !== claim.token || !op.claimedUntil || op.claimedUntil <= new Date()) return;
          const share = fees.shares.find(s => s.id === op.shareId); if (!share) throw hidden();
          if (op.operationKind === 'REFUND') { await this.executeRefund(tx, ctx, fees, share, op); return; }
          const due = dueForShare(ctx.request, fees.bill, share);
          if (!share.precollectConsentAt || ctx.request.status !== 'MATCHED' || !this.active(ctx, share) || due === null || due - netPaid(fees.operations, share.id) !== parseFeeDong(op.amount) || share.quotedAmount === null || parseFeeDong(share.quotedAmount) !== due) {
            await repo.updateOperation(op.id, { status: 'CANCELLED', claimToken: null, claimedUntil: null }, tx); return;
          }
          await this.executeCharge(tx, ctx, fees, share, op);
        });
        processed++;
      } catch (e) {
        logger.error('Matchmaking fee operation failed', { operationId: claim.id, error: e });
        await this.withFees(requestId, [], async (tx, ctx, fees) => {
          const op = fees.operations.find(o => o.id === claim.id);
          if (!op || op.status !== 'PENDING' || op.claimToken !== claim.token) return;
          const failed = await repo.updateOperation(op.id, { status: op.attempts >= 5 ? 'FAILED' : 'PENDING', claimToken: null, claimedUntil: null,
            nextAttemptAt: new Date(Date.now() + op.attempts * 60000), lastErrorCode: 'MATCHMAKING_FEE_RETRY_REQUIRED' }, tx);
          if (failed.status === 'FAILED') {
            await repo.updateBill(fees.bill.id, {}, tx);
            const share = fees.shares.find(s => s.id === op.shareId);
            if (share?.playerId) await this.notify(tx, ctx, share.playerId, failed, 'Khoản phí cần xử lý lại', op.operationKind === 'REFUND' ? 'Hoàn ví chưa thành công. Nghĩa vụ hoàn vẫn được giữ; chủ kèo có thể thử hoàn lại trên bảng phí.' : 'Chưa thu được phí do lỗi xử lý. Người chơi có thể chủ động thanh toán lại hoặc trao đổi để trả trực tiếp.');
          }
        });
      }
    }
    return processed;
  }

  earnings(ctx: LockedRecruitment, fees: FeeContext) {
    const wallet = fees.operations.filter(op => op.source === 'WALLET' && op.status === 'SUCCEEDED');
    const collected = wallet.filter(op => op.operationKind === 'CHARGE').reduce((s, o) => s + parseFeeDong(o.amount), 0n);
    const refunded = wallet.filter(op => op.operationKind === 'REFUND').reduce((s, o) => s + parseFeeDong(o.amount), 0n);
    const paidOut = wallet.filter(op => op.operationKind === 'PAYOUT').reduce((s, o) => s + parseFeeDong(o.amount), 0n);
    const owed = fees.operations.filter(op => op.operationKind === 'REFUND' && op.source === 'WALLET' && ['PENDING', 'FAILED'].includes(op.status)).reduce((s, o) => s + parseFeeDong(o.amount), 0n);
    const available = collected - refunded - paidOut - owed;
    const ended = new Date(ctx.request.startAt.getTime() + ctx.request.durationMinutes * 60000) <= new Date();
    const canReceive = ctx.request.status === 'MATCHED' && ended && (ctx.request.feeModel !== 'ACTUAL' || !!fees.bill.finalizedAt) && available > 0n;
    return { collected: collected.toString(), refunded: refunded.toString(), paidOut: paidOut.toString(), refundReserved: owed.toString(), available: available > 0n ? available.toString() : '0', canReceive };
  }

  async receiveEarnings(actorId: number, requestId: number, command: FeeCommand) {
    return this.withFees(requestId, [actorId], async (tx, ctx, fees) => {
      if (ctx.request.playerId !== actorId) throw hidden();
      const payload = ['PAYOUT', requestId, command.amount, command.expectedVersion];
      const replay = await this.replay(tx, fees, actorId, command, payload); if (replay) return this.publicOperation(replay);
      this.checkVersion(fees, command.expectedVersion);
      const earnings = this.earnings(ctx, fees);
      if (!ctx.matchId || !earnings.canReceive || parseFeeDong(command.amount) !== BigInt(earnings.available)) throw error('Chưa thể nhận tiền hoặc số có thể nhận đã thay đổi');
      const op = await repo.insertOperation({ billId: fees.bill.id, shareId: null, operationKind: 'PAYOUT', source: 'WALLET', amount: command.amount,
        businessKey: `mm:payout:${actorId}:${command.clientRequestId}`, clientRequestId: command.clientRequestId, requestHash: hash(payload), createdBy: actorId }, tx);
      const credited = await walletService.credit({ userId: actorId, amount: feeWalletAmount(parseFeeDong(command.amount)), entryType: 'MATCHMAKING_EARNING',
        referenceType: 'MATCHMAKING_FEE', referenceId: requestId, idempotencyKey: `mm-fee:${op.id}`, createdBy: actorId, description: `Nhận phí buổi chơi #${requestId}` }, tx);
      const done = await repo.updateOperation(op.id, { status: 'SUCCEEDED', ledgerEntryId: credited.entry.id, completedAt: new Date() }, tx);
      await repo.updateBill(fees.bill.id, {}, tx);
      await this.notify(tx, ctx, actorId, done, 'Đã nhận tiền buổi chơi', 'Phần tiền đủ điều kiện đã được cộng vào ví của bạn.');
      return this.publicOperation(done);
    });
  }

  private notify(tx: TransactionContext, ctx: LockedRecruitment, playerId: number, op: FeeOperation, title: string, content: string) {
    return notificationService.notify(tx, [...new Set([ctx.request.playerId, playerId])].map(recipientId => ({ recipientId, type: `MM_FEE_${op.operationKind}_${op.status}`, title, content,
      resource: { type: 'MATCHMAKING_FEE', id: ctx.request.id }, dedupKey: `mm-fee:${op.id}:${op.status}:${recipientId}` })));
  }
}
export const recruitmentFeeService = new RecruitmentFeeService();
