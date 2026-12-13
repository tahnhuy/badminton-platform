import { and, asc, eq, inArray, sql } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import { db, matchmakingBills, matchmakingFeeShares, matchmakingFeeOperations, matchmakingInvitations, matchmakingRequests } from '../../db';
import type { TransactionContext } from '../../contracts/TransactionContext';

export type FeeBill = typeof matchmakingBills.$inferSelect;
export type FeeShare = typeof matchmakingFeeShares.$inferSelect;
export type FeeOperation = typeof matchmakingFeeOperations.$inferSelect;
export type NewFeeOperation = typeof matchmakingFeeOperations.$inferInsert;

export class RecruitmentFeeRepository {
  async findClientOperation(actorId: number, clientRequestId: string, tx: TransactionContext) {
    const [row] = await tx.select().from(matchmakingFeeOperations).where(and(eq(matchmakingFeeOperations.createdBy, actorId), eq(matchmakingFeeOperations.clientRequestId, clientRequestId))).limit(1);
    return row ?? null;
  }
  async snapshot(requestId: number) {
    const [bill] = await db.select().from(matchmakingBills).where(eq(matchmakingBills.requestId, requestId));
    if (!bill) return null;
    const shares = await db.select().from(matchmakingFeeShares).where(eq(matchmakingFeeShares.billId, bill.id)).orderBy(asc(matchmakingFeeShares.id));
    return { bill, shares };
  }
  async readContext(requestId: number) {
    const [[request], [bill], accepted] = await Promise.all([
      db.select().from(matchmakingRequests).where(eq(matchmakingRequests.id, requestId)),
      db.select().from(matchmakingBills).where(eq(matchmakingBills.requestId, requestId)),
      db.select({ id: matchmakingInvitations.id, playerId: matchmakingInvitations.playerId })
        .from(matchmakingInvitations)
        .where(and(eq(matchmakingInvitations.requestId, requestId), eq(matchmakingInvitations.status, 'ACCEPTED'))),
    ]);
    if (!request || !bill) return null;
    const [shares, operations] = await Promise.all([
      db.select().from(matchmakingFeeShares).where(eq(matchmakingFeeShares.billId, bill.id)).orderBy(asc(matchmakingFeeShares.id)),
      db.select().from(matchmakingFeeOperations).where(eq(matchmakingFeeOperations.billId, bill.id)).orderBy(asc(matchmakingFeeOperations.id)),
    ]);
    return { request, accepted, fees: { bill, shares, operations } };
  }
  async lock(requestId: number, tx: TransactionContext) {
    const [bill] = await tx.select().from(matchmakingBills).where(eq(matchmakingBills.requestId, requestId)).for('update');
    if (!bill) return null;
    const shares = await tx.select().from(matchmakingFeeShares).where(eq(matchmakingFeeShares.billId, bill.id)).orderBy(asc(matchmakingFeeShares.id)).for('update');
    const operations = await tx.select().from(matchmakingFeeOperations).where(eq(matchmakingFeeOperations.billId, bill.id)).orderBy(asc(matchmakingFeeOperations.id)).for('update');
    return { bill, shares, operations };
  }
  async insertOperation(input: NewFeeOperation, tx: TransactionContext) {
    const [row] = await tx.insert(matchmakingFeeOperations).values(input).returning(); return row;
  }
  async updateOperation(id: number, patch: Partial<NewFeeOperation>, tx: TransactionContext) {
    const [row] = await tx.update(matchmakingFeeOperations).set({ ...patch, updatedAt: new Date() }).where(eq(matchmakingFeeOperations.id, id)).returning(); return row;
  }
  async updateShare(id: number, patch: Partial<typeof matchmakingFeeShares.$inferInsert>, tx: TransactionContext) {
    await tx.update(matchmakingFeeShares).set({ ...patch, updatedAt: new Date() }).where(eq(matchmakingFeeShares.id, id));
  }
  async updateBill(id: number, patch: Partial<typeof matchmakingBills.$inferInsert>, tx: TransactionContext) {
    await tx.update(matchmakingBills).set({ ...patch, version: sql`${matchmakingBills.version} + 1`, updatedAt: new Date() }).where(eq(matchmakingBills.id, id));
  }
  async revokeAutomaticConsent(billId: number, tx: TransactionContext) {
    await tx.update(matchmakingFeeShares).set({ precollectConsentAt: null, updatedAt: new Date() }).where(eq(matchmakingFeeShares.billId, billId));
  }
  async cancelCharges(shareIds: number[], tx: TransactionContext) {
    if (!shareIds.length) return;
    await tx.update(matchmakingFeeOperations).set({ status: 'CANCELLED', claimToken: null, claimedUntil: null, updatedAt: new Date() })
      .where(and(inArray(matchmakingFeeOperations.shareId, shareIds), eq(matchmakingFeeOperations.operationKind, 'CHARGE'), inArray(matchmakingFeeOperations.status, ['PENDING', 'FAILED'])));
  }
  async claim(limit: number) {
    const token = randomUUID();
    const result = await db.execute(sql`
      UPDATE ${matchmakingFeeOperations} SET claim_token = ${token}::uuid,
        claimed_until = now() + interval '2 minutes', attempts = attempts + 1, updated_at = now()
      WHERE id IN (
        SELECT id FROM ${matchmakingFeeOperations}
        WHERE status = 'PENDING' AND source = 'WALLET' AND operation_kind IN ('CHARGE', 'REFUND')
          AND (next_attempt_at IS NULL OR next_attempt_at <= now())
          AND (claimed_until IS NULL OR claimed_until <= now())
        ORDER BY id LIMIT ${limit} FOR UPDATE SKIP LOCKED
      ) RETURNING id, bill_id
    `);
    return result.rows.map(row => ({ id: Number(row.id), billId: Number(row.bill_id), token }));
  }
  async requestIdForBill(billId: number) {
    const [row] = await db.select({ requestId: matchmakingBills.requestId }).from(matchmakingBills).where(eq(matchmakingBills.id, billId));
    return row?.requestId;
  }
}
export const recruitmentFeeRepository = new RecruitmentFeeRepository();
