import { randomUUID } from 'node:crypto';
import { db, bookings, facilities, courts } from '../db';
import type { RecruitmentV2Draft } from '../contracts/RecruitmentV2';
import { as, player, skillIds } from './social-fixture';
import { createTestUser } from './test-helpers';
import { walletService } from '../services/payments/WalletService';
import { paymentService } from '../services/payments/payment.service';

export async function modernDraft(overrides: Partial<RecruitmentV2Draft> = {}): Promise<RecruitmentV2Draft> {
  const skills = await skillIds();
  return {
    modelVersion: 2, startAt: '2030-01-01T19:00:00+07:00', durationMinutes: 120,
    recruitmentCount: 3, provinceCode: '79', minSkillLevelId: skills.min, maxSkillLevelId: skills.max,
    feeModel: 'FIXED', collectionMethod: 'WALLET', baseFee: '70000', ...overrides,
  };
}

export const createModernPost = (host: number, recruitment: unknown, clientRequestId = randomUUID(), publish = true) =>
  as(host, 'post', '/api/v1/posts').send({ type: 'MATCH_FINDING', title: 'Buổi chơi kiểm thử', recruitment, clientRequestId, publish });

export async function modernSession(overrides: Partial<RecruitmentV2Draft> = {}) {
  const host = await player();
  const input = await modernDraft(overrides);
  const result = await createModernPost(host, input);
  if (result.status !== 201) throw new Error(JSON.stringify(result.body));
  return { host, requestId: result.body.data.recruitment.requestId as number, postId: result.body.data.id as number, input };
}

export async function paidModernBooking(host: number) {
  const owner = await createTestUser({ role: 'COURT_OWNER' });
  const [facility] = await db.insert(facilities).values({
    ownerId: owner.id, name: 'Sân đặt trước', phone: '0900000000', status: 'ACTIVE', address: '1 Test',
    district: '', city: 'TP. Hồ Chí Minh', openingTime: '06:00', closingTime: '22:00',
  }).returning();
  const [court] = await db.insert(courts).values({ facilityId: facility.id, name: 'Sân 1', status: 'ACTIVE' }).returning();
  const [booking] = await db.insert(bookings).values({
    playerId: host, courtId: court.id, bookingDate: '2030-01-01', startTime: '19:00', endTime: '21:00',
    unitPrice: '100000', totalAmount: '200000', status: 'PENDING_PAYMENT', bookingCode: randomUUID(),
    expiresAt: new Date(Date.now() + 10 * 60000),
  }).returning();
  await walletService.credit({ userId: host, amount: '200000', entryType: 'TOP_UP' });
  await paymentService.createBookingPayment({ bookingId: booking.id, actorId: host, provider: 'WALLET' });
  return booking.id;
}
