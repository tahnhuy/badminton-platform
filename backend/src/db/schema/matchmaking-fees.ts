import { sql } from 'drizzle-orm';
import {
  pgTable, bigint, varchar, integer, decimal, boolean, timestamp, uuid,
  uniqueIndex, unique, index, check, foreignKey, type AnyPgColumn,
} from 'drizzle-orm/pg-core';
import { users } from './users';
import { bookings } from './bookings';
import { matchmakingRequests, matchmakingInvitations } from './matchmaking';
import { walletLedgerEntries } from './wallet';

// database-schema.md §14: membership, closing and payment are independent facts.
const amount = (name: string) => decimal(name, { precision: 14, scale: 2 });
const instant = (name: string) => timestamp(name, { withTimezone: true });
const wholeNonnegative = (column: AnyPgColumn) => sql`${column} IS NULL OR (${column} >= 0 AND ${column} = trunc(${column}))`;

export const matchmakingBills = pgTable('matchmaking_bills', {
  id: bigint('id', { mode: 'number' }).primaryKey().generatedByDefaultAsIdentity(),
  requestId: bigint('request_id', { mode: 'number' }).notNull().references(() => matchmakingRequests.id),
  estimateCourt: amount('estimate_court'),
  estimateShuttle: amount('estimate_shuttle'),
  estimateOther: amount('estimate_other'),
  estimateCount: integer('estimate_count'),
  actualCourt: amount('actual_court'),
  actualShuttle: amount('actual_shuttle'),
  actualOther: amount('actual_other'),
  actualCount: integer('actual_count'),
  precollectEnabled: boolean('precollect_enabled').notNull().default(false),
  version: integer('version').notNull().default(1),
  estimateLockedAt: instant('estimate_locked_at'),
  finalizedAt: instant('finalized_at'),
  finalizedBy: bigint('finalized_by', { mode: 'number' }).references(() => users.id),
  createdAt: instant('created_at').notNull().defaultNow(),
  updatedAt: instant('updated_at').notNull().defaultNow(),
}, t => ({
  request: uniqueIndex('uq_matchmaking_bill_request').on(t.requestId),
  version: check('chk_mm_bill_version', sql`${t.version} > 0`),
  estimateCourt: check('chk_mm_bill_estimate_court', wholeNonnegative(t.estimateCourt)),
  estimateShuttle: check('chk_mm_bill_estimate_shuttle', wholeNonnegative(t.estimateShuttle)),
  estimateOther: check('chk_mm_bill_estimate_other', wholeNonnegative(t.estimateOther)),
  actualCourt: check('chk_mm_bill_actual_court', wholeNonnegative(t.actualCourt)),
  actualShuttle: check('chk_mm_bill_actual_shuttle', wholeNonnegative(t.actualShuttle)),
  actualOther: check('chk_mm_bill_actual_other', wholeNonnegative(t.actualOther)),
  counts: check('chk_mm_bill_counts', sql`(${t.estimateCount} IS NULL OR ${t.estimateCount} > 0) AND (${t.actualCount} IS NULL OR ${t.actualCount} > 0)`),
  precollect: check('chk_mm_bill_precollect', sql`NOT ${t.precollectEnabled} OR (${t.estimateCount} IS NOT NULL AND ${t.estimateCourt} IS NOT NULL AND ${t.estimateShuttle} IS NOT NULL AND ${t.estimateOther} IS NOT NULL)`),
  finalized: check('chk_mm_bill_finalized', sql`(${t.finalizedAt} IS NULL AND ${t.finalizedBy} IS NULL) OR (${t.finalizedAt} IS NOT NULL AND ${t.finalizedBy} IS NOT NULL AND ${t.actualCount} IS NOT NULL AND ${t.actualCourt} IS NOT NULL AND ${t.actualShuttle} IS NOT NULL AND ${t.actualOther} IS NOT NULL)`),
}));

export const matchmakingFeeShares = pgTable('matchmaking_fee_shares', {
  id: bigint('id', { mode: 'number' }).primaryKey().generatedByDefaultAsIdentity(),
  billId: bigint('bill_id', { mode: 'number' }).notNull().references(() => matchmakingBills.id),
  subjectKind: varchar('subject_kind').notNull(),
  subjectKey: varchar('subject_key', { length: 120 }).notNull(),
  membershipId: bigint('membership_id', { mode: 'number' }).references(() => matchmakingInvitations.id),
  playerId: bigint('player_id', { mode: 'number' }).references(() => users.id),
  displayLabel: varchar('display_label', { length: 120 }).notNull(),
  quotedAmount: amount('quoted_amount'),
  precollectConsentAt: instant('precollect_consent_at'),
  finalAmount: amount('final_amount'),
  closedRevision: integer('closed_revision'),
  excludedAt: instant('excluded_at'),
  firstPaidAt: instant('first_paid_at'),
  createdAt: instant('created_at').notNull().defaultNow(),
  updatedAt: instant('updated_at').notNull().defaultNow(),
}, t => ({
  subject: uniqueIndex('uq_mm_fee_share_subject').on(t.billId, t.subjectKey),
  membership: uniqueIndex('uq_mm_fee_share_membership').on(t.membershipId).where(sql`${t.membershipId} IS NOT NULL`),
  billIdentity: unique('uq_mm_fee_share_bill_identity').on(t.billId, t.id),
  billPlayer: index('mm_fee_share_bill_player_idx').on(t.billId, t.playerId, t.id),
  kind: check('chk_mm_fee_share_kind', sql`(
    (${t.subjectKind} = 'HOST' AND ${t.playerId} IS NOT NULL AND ${t.membershipId} IS NULL)
    OR (${t.subjectKind} = 'MEMBER' AND ${t.playerId} IS NOT NULL AND ${t.membershipId} IS NOT NULL)
    OR (${t.subjectKind} = 'EXTERNAL' AND ${t.playerId} IS NULL AND ${t.membershipId} IS NULL)
  )`),
  key: check('chk_mm_fee_share_key', sql`length(trim(${t.subjectKey})) > 0 AND length(trim(${t.displayLabel})) > 0`),
  quoted: check('chk_mm_fee_share_quoted', wholeNonnegative(t.quotedAmount)),
  final: check('chk_mm_fee_share_final', wholeNonnegative(t.finalAmount)),
  revision: check('chk_mm_fee_share_revision', sql`${t.closedRevision} IS NULL OR ${t.closedRevision} > 0`),
}));

export const matchmakingFeeOperations = pgTable('matchmaking_fee_operations', {
  id: bigint('id', { mode: 'number' }).primaryKey().generatedByDefaultAsIdentity(),
  billId: bigint('bill_id', { mode: 'number' }).notNull().references(() => matchmakingBills.id),
  shareId: bigint('share_id', { mode: 'number' }),
  operationKind: varchar('operation_kind').notNull(),
  source: varchar('source').notNull(),
  amount: amount('amount').notNull(),
  status: varchar('status').notNull().default('PENDING'),
  parentOperationId: bigint('parent_operation_id', { mode: 'number' }).references((): AnyPgColumn => matchmakingFeeOperations.id),
  closedRevision: integer('closed_revision'),
  ledgerEntryId: bigint('ledger_entry_id', { mode: 'number' }).references(() => walletLedgerEntries.id),
  businessKey: varchar('business_key', { length: 120 }).notNull(),
  clientRequestId: varchar('client_request_id', { length: 120 }),
  requestHash: varchar('request_hash', { length: 64 }).notNull(),
  createdBy: bigint('created_by', { mode: 'number' }).references(() => users.id),
  confirmedBy: bigint('confirmed_by', { mode: 'number' }).references(() => users.id),
  claimToken: uuid('claim_token'),
  claimedUntil: instant('claimed_until'),
  attempts: integer('attempts').notNull().default(0),
  nextAttemptAt: instant('next_attempt_at'),
  lastErrorCode: varchar('last_error_code'),
  completedAt: instant('completed_at'),
  createdAt: instant('created_at').notNull().defaultNow(),
  updatedAt: instant('updated_at').notNull().defaultNow(),
}, t => ({
  billShare: foreignKey({ columns: [t.billId, t.shareId], foreignColumns: [matchmakingFeeShares.billId, matchmakingFeeShares.id], name: 'mm_fee_operation_bill_share_fk' }),
  business: uniqueIndex('uq_mm_fee_operation_business').on(t.businessKey),
  ledger: uniqueIndex('uq_mm_fee_operation_ledger').on(t.ledgerEntryId).where(sql`${t.ledgerEntryId} IS NOT NULL`),
  client: uniqueIndex('uq_mm_fee_operation_client').on(t.createdBy, t.clientRequestId).where(sql`${t.clientRequestId} IS NOT NULL`),
  automaticCharge: uniqueIndex('uq_mm_fee_operation_auto_charge').on(t.shareId, t.closedRevision).where(sql`${t.operationKind} = 'CHARGE' AND ${t.closedRevision} IS NOT NULL`),
  bill: index('mm_fee_operation_bill_idx').on(t.billId, t.id),
  share: index('mm_fee_operation_share_idx').on(t.shareId, t.id),
  pending: index('mm_fee_operation_pending_idx').on(t.status, t.nextAttemptAt, t.id),
  parent: index('mm_fee_operation_parent_idx').on(t.parentOperationId),
  amount: check('chk_mm_fee_operation_amount', sql`${t.amount} > 0 AND ${t.amount} = trunc(${t.amount})`),
  status: check('chk_mm_fee_operation_status', sql`${t.status} IN ('PENDING', 'SUCCEEDED', 'FAILED', 'CANCELLED')`),
  kind: check('chk_mm_fee_operation_kind', sql`${t.operationKind} IN ('CHARGE', 'REFUND', 'PAYOUT') AND ${t.source} IN ('WALLET', 'DIRECT')`),
  target: check('chk_mm_fee_operation_target', sql`(${t.operationKind} = 'PAYOUT' AND ${t.shareId} IS NULL AND ${t.source} = 'WALLET') OR (${t.operationKind} <> 'PAYOUT' AND ${t.shareId} IS NOT NULL)`),
  refund: check('chk_mm_fee_operation_refund', sql`(${t.operationKind} = 'REFUND') = (${t.parentOperationId} IS NOT NULL)`),
  ledgerSource: check('chk_mm_fee_operation_ledger_source', sql`(${t.source} = 'DIRECT' AND ${t.ledgerEntryId} IS NULL) OR (${t.source} = 'WALLET' AND ((${t.status} = 'SUCCEEDED' AND ${t.ledgerEntryId} IS NOT NULL) OR (${t.status} <> 'SUCCEEDED' AND ${t.ledgerEntryId} IS NULL)))`),
  attempts: check('chk_mm_fee_operation_attempts', sql`${t.attempts} >= 0 AND (${t.closedRevision} IS NULL OR ${t.closedRevision} > 0)`),
  clientActor: check('chk_mm_fee_operation_client_actor', sql`${t.clientRequestId} IS NULL OR ${t.createdBy} IS NOT NULL`),
  claimPair: check('chk_mm_fee_operation_claim', sql`(${t.claimToken} IS NULL) = (${t.claimedUntil} IS NULL)`),
  completed: check('chk_mm_fee_operation_completed', sql`${t.status} <> 'SUCCEEDED' OR ${t.completedAt} IS NOT NULL`),
}));

// A new row per link preserves prior bookings even when the host replaces a venue.
export const matchmakingBookingLinks = pgTable('matchmaking_booking_links', {
  id: bigint('id', { mode: 'number' }).primaryKey().generatedByDefaultAsIdentity(),
  requestId: bigint('request_id', { mode: 'number' }).notNull().references(() => matchmakingRequests.id),
  bookingId: bigint('booking_id', { mode: 'number' }).notNull().references(() => bookings.id),
  linkedBy: bigint('linked_by', { mode: 'number' }).notNull().references(() => users.id),
  linkedAt: instant('linked_at').notNull().defaultNow(),
  unlinkedAt: instant('unlinked_at'),
  bookingCancelledAt: instant('booking_cancelled_at'),
}, t => ({
  activeRequest: uniqueIndex('uq_mm_booking_link_active_request').on(t.requestId).where(sql`${t.unlinkedAt} IS NULL AND ${t.bookingCancelledAt} IS NULL`),
  activeBooking: uniqueIndex('uq_mm_booking_link_active_booking').on(t.bookingId).where(sql`${t.unlinkedAt} IS NULL AND ${t.bookingCancelledAt} IS NULL`),
  booking: index('mm_booking_link_booking_idx').on(t.bookingId, t.id),
  history: index('mm_booking_link_history_idx').on(t.requestId, t.linkedAt, t.id),
}));
