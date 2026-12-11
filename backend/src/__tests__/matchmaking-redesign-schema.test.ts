import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { eq, ne } from 'drizzle-orm';
import {
  db, administrativeProvinces, administrativeWards, posts, skillLevels,
  matchmakingRequests, matchmakingBills, matchmakingFeeShares, matchmakingFeeOperations,
  matchmakingInvitations, matchmakingBookingLinks, facilities, courts, bookings,
} from '../db';
import { createTestUser } from './test-helpers';
import { walletService } from '../services/payments/WalletService';

async function fixture() {
  const host = await createTestUser();
  const guest = await createTestUser();
  const [province] = await db.select().from(administrativeProvinces).limit(1);
  const [skill] = await db.select().from(skillLevels).limit(1);
  const [post] = await db.insert(posts).values({ authorId: host.id, type: 'MATCH_FINDING' }).returning();
  const [request] = await db.insert(matchmakingRequests).values({
    playerId: host.id, postId: post.id, matchType: 'GROUP', status: 'OPEN',
    minSkillLevelId: skill.id, maxSkillLevelId: skill.id,
    startAt: new Date('2030-01-01T12:00:00Z'), durationMinutes: 120,
    flowVersion: 2, recruitmentCount: 3, recruitmentOpen: true, provinceCode: province.code,
    feeModel: 'FIXED', collectionMethod: 'WALLET', baseFee: '70000', venueSource: 'NONE',
  }).returning();
  const [membership] = await db.insert(matchmakingInvitations).values({
    requestId: request.id, playerId: guest.id, createdBy: guest.id, kind: 'APPLY',
    status: 'ACCEPTED', expiresAt: new Date('2030-01-01T12:00:00Z'),
  }).returning();
  const [bill] = await db.insert(matchmakingBills).values({ requestId: request.id }).returning();
  const [share] = await db.insert(matchmakingFeeShares).values({
    billId: bill.id, subjectKind: 'MEMBER', subjectKey: `member:${membership.id}`,
    membershipId: membership.id, playerId: guest.id, displayLabel: 'Người chơi', quotedAmount: '70000',
  }).returning();
  return { host, guest, request, bill, share, province };
}

function charge(billId: number, shareId: number, overrides: Partial<typeof matchmakingFeeOperations.$inferInsert> = {}) {
  return db.insert(matchmakingFeeOperations).values({
    billId, shareId, operationKind: 'CHARGE', source: 'WALLET', amount: '70000',
    businessKey: randomUUID(), requestHash: 'a'.repeat(64), ...overrides,
  }).returning();
}

const violation = (constraint: string) => ({ cause: { constraint } });

describe('Matchmaking redesign database boundaries (MM-32)', () => {
  it('keeps legacy shape while allowing a new recruitment without court, capacity or minimum', async () => {
    const f = await fixture();
    expect([f.request.capacity, f.request.minPlayers, f.request.bookingId]).toEqual([null, null, null]);
    expect(f.share.closedRevision).toBeNull();
    expect(f.share.firstPaidAt).toBeNull();
    await db.update(matchmakingRequests).set({ recruitmentCount: 1 }).where(eq(matchmakingRequests.id, f.request.id));
    await expect(db.update(matchmakingRequests).set({ capacity: 4 }).where(eq(matchmakingRequests.id, f.request.id)))
      .rejects.toMatchObject(violation('chk_matchmaking_requests_v2_shape'));
    const [post] = await db.insert(posts).values({ authorId: f.host.id, type: 'MATCH_FINDING' }).returning();
    const [legacy] = await db.insert(matchmakingRequests).values({
      playerId: f.host.id, postId: post.id, matchType: 'SINGLES', status: 'OPEN',
      minSkillLevelId: f.request.minSkillLevelId, maxSkillLevelId: f.request.maxSkillLevelId,
      startAt: new Date('2030-02-01T12:00:00Z'), durationMinutes: 60, capacity: 2, minPlayers: 2,
    }).returning();
    expect(legacy.flowVersion).toBe(1);
    await expect(db.update(matchmakingRequests).set({ capacity: null }).where(eq(matchmakingRequests.id, legacy.id)))
      .rejects.toMatchObject(violation('chk_matchmaking_requests_type_shape'));
  });

  it('requires province but allows no ward, and rejects a ward belonging to another province', async () => {
    const f = await fixture();
    await expect(db.update(matchmakingRequests).set({ provinceCode: null }).where(eq(matchmakingRequests.id, f.request.id)))
      .rejects.toMatchObject(violation('chk_matchmaking_requests_v2_shape'));
    const [otherWard] = await db.select().from(administrativeWards).where(ne(administrativeWards.provinceCode, f.province.code)).limit(1);
    await expect(db.update(matchmakingRequests).set({ wardCode: otherWard.code }).where(eq(matchmakingRequests.id, f.request.id)))
      .rejects.toMatchObject(violation('matchmaking_requests_desired_ward_fk'));
  });

  it('rejects fractional/negative fees and conditional surcharge without its published condition', async () => {
    const f = await fixture();
    for (const baseFee of ['-1', '70000.50']) {
      await expect(db.update(matchmakingRequests).set({ baseFee }).where(eq(matchmakingRequests.id, f.request.id)))
        .rejects.toMatchObject(violation('chk_matchmaking_requests_v2_fees'));
    }
    await expect(db.update(matchmakingRequests).set({ surchargeMax: '5000' }).where(eq(matchmakingRequests.id, f.request.id)))
      .rejects.toMatchObject(violation('chk_matchmaking_requests_surcharge'));
    await db.update(matchmakingRequests).set({ surchargeMax: '5000', surchargeCondition: 'Nếu hao cầu' }).where(eq(matchmakingRequests.id, f.request.id));
    await expect(db.update(matchmakingBills).set({ precollectEnabled: true }).where(eq(matchmakingBills.id, f.bill.id)))
      .rejects.toMatchObject(violation('chk_mm_bill_precollect'));
    await expect(db.update(matchmakingBills).set({ finalizedAt: new Date(), finalizedBy: f.host.id }).where(eq(matchmakingBills.id, f.bill.id)))
      .rejects.toMatchObject(violation('chk_mm_bill_finalized'));
  });

  it('keeps outsiders distinct from accounts and prevents moving an obligation to another bill', async () => {
    const f = await fixture();
    await db.insert(matchmakingFeeShares).values({ billId: f.bill.id, subjectKind: 'EXTERNAL', subjectKey: 'outside:1', displayLabel: 'Bạn ngoài hệ thống', finalAmount: '33333' });
    await expect(db.insert(matchmakingFeeShares).values({ billId: f.bill.id, subjectKind: 'EXTERNAL', subjectKey: 'outside:2', displayLabel: 'Sai nguồn', playerId: f.guest.id }))
      .rejects.toMatchObject(violation('chk_mm_fee_share_kind'));
    const [post] = await db.insert(posts).values({ authorId: f.host.id, type: 'MATCH_FINDING' }).returning();
    const [other] = await db.insert(matchmakingRequests).values({ ...f.request, id: undefined, postId: post.id }).returning();
    const [bill] = await db.insert(matchmakingBills).values({ requestId: other.id }).returning();
    await expect(charge(bill.id, f.share.id)).rejects.toMatchObject(violation('mm_fee_operation_bill_share_fk'));
  });

  it('cannot record wallet success without a ledger or direct payment as a wallet movement', async () => {
    const f = await fixture();
    await expect(charge(f.bill.id, f.share.id, { status: 'SUCCEEDED', completedAt: new Date() }))
      .rejects.toMatchObject(violation('chk_mm_fee_operation_ledger_source'));
    await walletService.credit({ userId: f.guest.id, amount: '70000', entryType: 'TOP_UP' });
    const { entry } = await walletService.debit({ userId: f.guest.id, amount: '70000', entryType: 'PAYMENT' });
    await expect(charge(f.bill.id, f.share.id, { source: 'DIRECT', status: 'SUCCEEDED', completedAt: new Date(), ledgerEntryId: entry.id }))
      .rejects.toMatchObject(violation('chk_mm_fee_operation_ledger_source'));
    await charge(f.bill.id, f.share.id, { status: 'SUCCEEDED', completedAt: new Date(), ledgerEntryId: entry.id });
    await expect(charge(f.bill.id, f.share.id, { status: 'SUCCEEDED', completedAt: new Date(), ledgerEntryId: entry.id }))
      .rejects.toMatchObject(violation('uq_mm_fee_operation_ledger'));
  });

  it('deduplicates business close charges even with new client IDs and requires valid refund/claim intent', async () => {
    const f = await fixture();
    const [original] = await charge(f.bill.id, f.share.id, { closedRevision: 1 });
    await expect(charge(f.bill.id, f.share.id, { closedRevision: 1, createdBy: f.host.id, clientRequestId: randomUUID() }))
      .rejects.toMatchObject(violation('uq_mm_fee_operation_auto_charge'));
    await expect(charge(f.bill.id, f.share.id, { businessKey: original.businessKey }))
      .rejects.toMatchObject(violation('uq_mm_fee_operation_business'));
    await expect(charge(f.bill.id, f.share.id, { operationKind: 'REFUND' }))
      .rejects.toMatchObject(violation('chk_mm_fee_operation_refund'));
    await expect(charge(f.bill.id, f.share.id, { claimToken: randomUUID() }))
      .rejects.toMatchObject(violation('chk_mm_fee_operation_claim'));
  });

  it('allows venue replacement history but not two active links or deletion of the referenced booking', async () => {
    const f = await fixture();
    const owner = await createTestUser({ role: 'COURT_OWNER' });
    const [facility] = await db.insert(facilities).values({ ownerId: owner.id, name: 'Sân kiểm thử', phone: '0900000000', status: 'ACTIVE', address: '1 Test', city: 'Hà Nội', district: '', openingTime: '06:00', closingTime: '22:00' }).returning();
    const [court] = await db.insert(courts).values({ facilityId: facility.id, name: 'Sân 1', status: 'ACTIVE' }).returning();
    const [booking] = await db.insert(bookings).values({ playerId: f.host.id, courtId: court.id, bookingDate: '2030-01-01', startTime: '19:00', endTime: '21:00', unitPrice: '100000', totalAmount: '200000', status: 'CONFIRMED', bookingCode: randomUUID() }).returning();
    const values = { requestId: f.request.id, bookingId: booking.id, linkedBy: f.host.id };
    const [link] = await db.insert(matchmakingBookingLinks).values(values).returning();
    await expect(db.insert(matchmakingBookingLinks).values(values)).rejects.toMatchObject(violation('uq_mm_booking_link_active_request'));
    await db.update(matchmakingBookingLinks).set({ unlinkedAt: new Date() }).where(eq(matchmakingBookingLinks.id, link.id));
    await db.insert(matchmakingBookingLinks).values(values);
    const history = await db.select().from(matchmakingBookingLinks).where(eq(matchmakingBookingLinks.requestId, f.request.id));
    expect(history).toHaveLength(2);
    await expect(db.delete(bookings).where(eq(bookings.id, booking.id))).rejects.toThrow();
  });
});
