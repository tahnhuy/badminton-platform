import { tableOrder, type TableSortQuery } from '../../shared/table-sort';
import { and, count, desc, eq, gte, ilike, inArray, lt, or, sql, type SQL } from 'drizzle-orm';
import { businessDateBounds } from '../../shared/date-range';
import { alias } from 'drizzle-orm/pg-core';
import { db, users } from '../../db';
import { ownerPartnershipRequests as requests } from '../../db/schema/partnership';
import type { TransactionContext } from '../../contracts/TransactionContext';
import type { OwnerRequestStatus } from '../../validation/partnership';

type Executor = typeof db | TransactionContext;

export type OwnerRequestRow = typeof requests.$inferSelect;
export type NewOwnerRequest = typeof requests.$inferInsert;

export interface OwnerRequestView extends Omit<OwnerRequestRow, 'processedBy' | 'createdUserId'> {
  processedBy: { id: number; email: string } | null;
  createdUser: { id: number; email: string } | null;
}

const processor = alias(users, 'processor');
const createdUser = alias(users, 'created_user');

export const OPEN_STATUSES: OwnerRequestStatus[] = ['PENDING', 'CONTACTED'];

export interface OwnerRequestFilter extends TableSortQuery {
  status?: OwnerRequestStatus;
  q?: string;
  /** Province code (already resolved by validation). */
  city?: string;
  /** Inclusive Asia/Ho_Chi_Minh calendar days (YYYY-MM-DD) filtering the submission time. */
  startDate?: string;
  endDate?: string;
}
function listConditions(filter: OwnerRequestFilter, withStatus: boolean): SQL | undefined {
  const filters: SQL[] = [];
  if (withStatus && filter.status) filters.push(eq(requests.status, filter.status));
  if (filter.q) {
    const term = `%${filter.q.replace(/[\\%_]/g, char => `\\${char}`)}%`;
    filters.push(or(ilike(requests.contactName, term), ilike(requests.email, term), ilike(requests.phone, term), ilike(requests.facilityName, term))!);
  }
  if (filter.city) filters.push(eq(requests.provinceCode, filter.city));
  const submitted = businessDateBounds(filter.startDate, filter.endDate);
  if (submitted.from) filters.push(gte(requests.createdAt, submitted.from));
  if (submitted.to) filters.push(lt(requests.createdAt, submitted.to));
  return filters.length > 0 ? and(...filters) : undefined;
}
function viewQuery(executor: Executor) {
  return executor
    .select({
      request: requests,
      processorEmail: processor.email,
      createdUserEmail: createdUser.email,
    })
    .from(requests)
    .leftJoin(processor, eq(processor.id, requests.processedBy))
    .leftJoin(createdUser, eq(createdUser.id, requests.createdUserId));
}

function toView(row: { request: OwnerRequestRow; processorEmail: string | null; createdUserEmail: string | null }): OwnerRequestView {
  const { processedBy, createdUserId, ...rest } = row.request;
  return {
    ...rest,
    processedBy: processedBy !== null && row.processorEmail !== null ? { id: processedBy, email: row.processorEmail } : null,
    createdUser: createdUserId !== null && row.createdUserEmail !== null ? { id: createdUserId, email: row.createdUserEmail } : null,
  };
}

export const partnershipRequestRepository = {
  /** Inserts unless the email already has an open request (partial unique index); returns the id or null. */
  async insertIfNoOpen(tx: TransactionContext, data: NewOwnerRequest): Promise<number | null> {
    const [row] = await tx
      .insert(requests)
      .values(data)
      .onConflictDoNothing({ target: requests.email, where: sql`${requests.status} IN ('PENDING', 'CONTACTED')` })
      .returning({ id: requests.id });
    return row?.id ?? null;
  },

  async findView(executor: Executor, id: number): Promise<OwnerRequestView | null> {
    const [row] = await viewQuery(executor).where(eq(requests.id, id)).limit(1);
    return row ? toView(row) : null;
  },

  async lockById(tx: TransactionContext, id: number): Promise<OwnerRequestRow | null> {
    const [row] = await tx.select().from(requests).where(eq(requests.id, id)).for('update').limit(1);
    return row ?? null;
  },

  /** Conditional update: applies only while the request is in one of `from`; returns whether it applied. */
  async updateIfStatus(tx: TransactionContext, id: number, from: OwnerRequestStatus[], values: Partial<NewOwnerRequest>): Promise<boolean> {
    const updated = await tx
      .update(requests)
      .set({ ...values, updatedAt: new Date() })
      .where(and(eq(requests.id, id), inArray(requests.status, from)))
      .returning({ id: requests.id });
    return updated.length > 0;
  },

  async list(options: OwnerRequestFilter & { page: number; limit: number }) {
    const where = listConditions(options, true);
    const rows = await viewQuery(db).where(where).orderBy(...tableOrder(options, { status: requests.status, contact: requests.contactName, facility: requests.facilityName, city: requests.city, createdAt: requests.createdAt }, [desc(requests.createdAt), desc(requests.id)]))
      .limit(options.limit).offset((options.page - 1) * options.limit);
    const [{ total }] = await db.select({ total: count() }).from(requests).where(where);
    return { rows: rows.map(toView), total: Number(total) };
  },
  /** Per-status counts. Pass the list filters to follow them (the status filter itself is ignored). */
  async countsByStatus(filter: OwnerRequestFilter = {}): Promise<Record<OwnerRequestStatus, number>> {
    const rows = await db.select({ status: requests.status, n: count() }).from(requests).where(listConditions(filter, false)).groupBy(requests.status);
    const counts: Record<OwnerRequestStatus, number> = { PENDING: 0, CONTACTED: 0, APPROVED: 0, REJECTED: 0 };
    for (const row of rows) counts[row.status as OwnerRequestStatus] = Number(row.n);
    return counts;
  },
};
