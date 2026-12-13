import { bookingService } from '../services/booking/booking.service';
import { bookingRepository } from '../repositories/booking/BookingRepository';
import { paymentRepository } from '../repositories/payment/PaymentRepository';
import { matchmakingRepository } from '../repositories/matchmaking/MatchmakingRepository';
import { ownerEarningService } from '../services/finance/OwnerEarningService';
import { matchModule } from '../services/match/match.module';
import { describe, it, expect, beforeEach } from 'vitest';
import { eq } from 'drizzle-orm';
import {
  db, facilities, courts, courtPricings, bookings, bookingCostShares, payments, paymentRefunds,
  notifications, matches, matchPlayers, matchmakingRequests, matchmakingMatches, matchmakingInvitations,
  matchBookingCancellationJobs,
} from '../db';
import { createTestUser, recruitmentFixtureColumns } from './test-helpers';
import { skillIds } from './social-fixture';
import { matchBookingSplitService } from '../services/matchmaking/MatchBookingSplitService';
import { matchBookingCancellationService } from '../services/matchmaking/MatchBookingCancellationService';
import { refundService } from '../services/payments/RefundService';
import { recruitmentLifecycleService } from '../services/matchmaking/RecruitmentLifecycleService';
import { walletService } from '../services/payments/WalletService';
import { bookingConfig } from '../shared/config/booking-config';
import { refundConfig } from '../shared/config/refund-config';
import { ownerConfig } from '../shared/config/owner-config';
import { addDaysToDateString, todayInAppTimezone } from '../services/booking/availability.service';

const BOOKING_DATE = addDaysToDateString(todayInAppTimezone(), 2);
const START = new Date(`${BOOKING_DATE}T18:00:00+07:00`);

interface Fixture {
  host: number;
  member: number;
  matchId: number;
  requestId: number;
  courtId: number;
}

async function fixture(price = '100000.00'): Promise<Fixture> {
  const host = (await createTestUser({ role: 'PLAYER' })).id;
  const member = (await createTestUser({ role: 'PLAYER' })).id;
  const owner = await createTestUser({ role: 'COURT_OWNER' });
  const [facility] = await db.insert(facilities).values({
    ownerId: owner.id, name: 'Split Court', phone: '0900000000', status: 'ACTIVE', address: '1 Test',
    district: 'Quận 1', city: 'TP. Hồ Chí Minh', openingTime: '06:00:00', closingTime: '22:00:00',
  }).returning();
  const [court] = await db.insert(courts).values({ facilityId: facility.id, name: 'Sân 1', status: 'ACTIVE' }).returning();
  await db.insert(courtPricings).values({
    courtId: court.id, startTime: '06:00:00', endTime: '22:00:00', price, validFrom: '2020-01-01',
  });

  const recruitment = await recruitmentFixtureColumns(host, 'SINGLES', START, 60);
  const skills = await skillIds();
  const [request] = await db.insert(matchmakingRequests).values({
    playerId: host, matchType: 'SINGLES', minSkillLevelId: skills.min, maxSkillLevelId: skills.max,
    status: 'MATCHED', ...recruitment,
  }).returning();
  const [match] = await db.insert(matches).values({
    matchType: 'SINGLES', scheduledAt: START, bookingDeadlineAt: START, status: 'PENDING_COURT',
  }).returning();
  await db.insert(matchmakingMatches).values({
    matchmakingRequestId: request.id, matchId: match.id, status: 'MATCHED', matchedAt: new Date(),
  });
  await db.insert(matchPlayers).values([
    { matchId: match.id, playerId: host, teamNo: 1, status: 'ACTIVE', joinedAt: new Date() },
    { matchId: match.id, playerId: member, teamNo: 2, status: 'ACTIVE', joinedAt: new Date() },
  ]);
  await db.insert(matchmakingInvitations).values({
    requestId: request.id, createdBy: host, playerId: member, kind: 'INVITE',
    decidedBy: member, status: 'ACCEPTED', expiresAt: new Date(Date.now() + 86_400_000), respondedAt: new Date(),
  });

  return { host, member, matchId: match.id, requestId: request.id, courtId: court.id };
}

async function fund(userId: number, amount: string) {
  await walletService.credit({ userId, amount, entryType: 'TOP_UP' });
}

beforeEach(async () => {
  bookingConfig.clearCache();
  refundConfig.clearCache();
  ownerConfig.clearCache();
});

describe('retired automatic group booking payments', () => {
  it('retains the quote but rejects a new split booking even when every wallet has enough money', async () => {
    const fx = await fixture('100000.01');
    await fund(fx.host, '500000'); await fund(fx.member, '500000');
    const preview = await matchBookingSplitService.previewBooking(fx.host, fx.matchId, fx.courtId);
    expect(preview.canBook).toBe(false);
    expect(preview.members.find(m => m.playerId === fx.host)?.amount).toBe(50000.01);
    expect(preview.members.find(m => m.playerId === fx.member)?.amount).toBe(50000);
    await expect(matchBookingSplitService.placeBooking(fx.host, fx.matchId, fx.courtId)).rejects.toMatchObject({ code: 'MATCHMAKING_LEGACY_SPLIT_UNAVAILABLE' });
    expect(await db.select().from(bookings)).toHaveLength(0);
    expect(await db.select().from(payments)).toHaveLength(0);
    expect(await db.select().from(bookingCostShares)).toHaveLength(0);
    expect((await walletService.getWallet(fx.host)).balance).toBe('500000.00');
    expect((await walletService.getWallet(fx.member)).balance).toBe('500000.00');
  });

  it('rejects repeated old payment calls without creating holds or asking participants to top up', async () => {
    const fx = await fixture(); await fund(fx.host, '500000');
    for (let i = 0; i < 2; i++) await expect(matchBookingSplitService.placeBooking(fx.host, fx.matchId, fx.courtId)).rejects.toMatchObject({ code: 'MATCHMAKING_LEGACY_SPLIT_UNAVAILABLE' });
    await expect(matchBookingSplitService.remindTopup(fx.host, fx.matchId, fx.courtId)).rejects.toMatchObject({ code: 'MATCHMAKING_LEGACY_SPLIT_UNAVAILABLE' });
    await expect(matchBookingSplitService.placeBooking(fx.member, fx.matchId, fx.courtId)).rejects.toMatchObject({ code: 'MATCH_NOT_FOUND' });
    expect(await db.select().from(bookings)).toHaveLength(0);
    expect(await db.select().from(notifications)).toHaveLength(0);
    expect((await walletService.getWallet(fx.host)).balance).toBe('500000.00');
  });

  it('keeps historical split booking replay and refunds every original share when cancelled', async () => {
    const fx = await fixture();
    await fund(fx.host, '500000'); await fund(fx.member, '500000');
    const bookingId = await historicalSplitBooking(fx);
    const replay = await matchBookingSplitService.placeBooking(fx.host, fx.matchId, fx.courtId);
    expect(replay.bookingId).toBe(bookingId);
    expect((await walletService.getWallet(fx.member)).balance).toBe('450000.00');
    const cancelled = await recruitmentLifecycleService.cancel(fx.host, fx.requestId, 'KEEP');
    expect(cancelled.status).toBe('CANCELLED');
    expect(await db.select().from(matchBookingCancellationJobs).where(eq(matchBookingCancellationJobs.bookingId, bookingId))).toHaveLength(1);
    await matchBookingCancellationService.processPending(); await refundService.processPending();
    expect((await db.select().from(bookings).where(eq(bookings.id, bookingId)))[0].status).toBe('CANCELLED');
    expect((await db.select().from(bookingCostShares)).every(share => share.status === 'REFUNDED')).toBe(true);
    expect((await walletService.getWallet(fx.host)).balance).toBe('500000.00');
    expect((await walletService.getWallet(fx.member)).balance).toBe('500000.00');
    expect(await db.select().from(paymentRefunds)).toHaveLength(1);
    expect(await db.select().from(notifications).where(eq(notifications.type, 'BOOKING_REFUNDED'))).toHaveLength(2);
  });
});

// Historical fixture only: reproduce a transaction completed by the retired implementation.
async function historicalSplitBooking(fx: Fixture) {
  const { bookingId } = await bookingService.createMatchHold({ ownerPlayerId: fx.host, courtId: fx.courtId, bookingDate: BOOKING_DATE, startTime: '18:00', endTime: '19:00' });
  await db.transaction(async tx => {
    for (const userId of [fx.host, fx.member]) await walletService.debit({ userId, amount: '50000', entryType: 'PAYMENT', referenceType: 'BOOKING', referenceId: bookingId, idempotencyKey: `historical:${bookingId}:${userId}` }, tx);
    const payment = await paymentRepository.create({ bookingId, amount: '100000', provider: 'WALLET_SPLIT', paymentMethod: 'WALLET', status: 'SUCCESS', transactionId: `SPLIT-${bookingId}`, paidAt: new Date() }, tx);
    await bookingRepository.insertCostShares([fx.host, fx.member].map(playerId => ({ bookingId, paymentId: payment.id, playerId, amount: '50000', isHost: playerId === fx.host, status: 'PAID' as const, paidAt: new Date() })), tx);
    await bookingService.confirmBookingInTransaction({ bookingId, paymentId: payment.id }, tx);
    await ownerEarningService.settleBooking(bookingId, tx);
    await matchModule.linkBooking({ matchId: fx.matchId, bookingId, courtId: fx.courtId, scheduledAt: START }, tx);
    await matchmakingRepository.linkRecruitmentBooking(fx.requestId, bookingId, fx.host, tx);
  });
  return bookingId;
}
