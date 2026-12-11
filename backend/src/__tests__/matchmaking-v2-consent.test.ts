import { randomUUID } from 'node:crypto';
import { beforeEach, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { db, bookings, facilities, matchmakingBookingLinks, matchmakingFeeOperations, matchmakingFeeShares, matchmakingInvitations, matchmakingRequests, notifications } from '../db';
import { as, player, setConfig } from './social-fixture';
import { createModernPost, modernDraft, modernSession, paidModernBooking } from './matchmaking-v2-fixture';
import { recruitmentFeeService } from '../services/matchmaking/RecruitmentFeeService';
import { walletService } from '../services/payments/WalletService';

const estimate = { feeModel: 'ACTUAL' as const, baseFee: null, precollect: { court: '140000', shuttle: '0', other: '0', count: 2 } };
const close = (host: number, id: number) => as(host, 'post', `/api/v1/matchmaking-requests/${id}/close`).send({});
async function apply(host: number, id: number, amount?: string | null) {
  const guest = await player();
  const detail = await as(guest, 'get', `/api/v1/matchmaking-requests/${id}`);
  const result = await as(guest, 'post', `/api/v1/matchmaking-requests/${id}/applications`).send({ expectedVersion: detail.body.data.version, acceptedPrecollectAmount: amount });
  expect(result.status, JSON.stringify(result.body)).toBe(201);
  expect((await as(host, 'put', `/api/v1/matchmaking-applications/${result.body.data.id}`).send({ decision: 'ACCEPTED' })).status).toBe(200);
  return guest;
}

describe('R01 explicit precollection consent and C46 venue changes', () => {
  beforeEach(async () => { await setConfig('MATCHMAKING_ENABLED', 'true'); await setConfig('SOCIAL_ENABLED', 'true'); });

  it('publishes the estimate without financial rosters and keeps an accepted quote without authorizing automatic payment', async () => {
    const f = await modernSession(estimate); const reader = await player();
    const detail = await as(reader, 'get', `/api/v1/matchmaking-requests/${f.requestId}`);
    expect(detail.body.data.fees).toMatchObject({ model: 'ACTUAL', precollectAmount: '70000' });
    expect(Object.keys(detail.body.data.fees).sort()).toEqual(['model', 'collectionMethod', 'baseFee', 'surchargeMax', 'surchargeCondition', 'precollectAmount'].sort());
    expect((await as(reader, 'get', `/api/v1/matchmaking-requests/${f.requestId}/fees`)).status).toBe(404);
    const guest = await apply(f.host, f.requestId, '70000');
    const [share] = (await db.select().from(matchmakingFeeShares)).filter(s => s.subjectKind === 'MEMBER');
    expect(share.precollectConsentAt).toBeNull(); expect(share.quotedAmount).toBe('70000.00');
    await walletService.credit({ userId: guest, amount: '100000', entryType: 'TOP_UP' }); await close(f.host, f.requestId); await recruitmentFeeService.processPending();
    expect((await walletService.getWallet(guest)).balance).toBe('100000.00');
    expect(await db.select().from(matchmakingFeeOperations)).toHaveLength(0);
  });

  it('allows registration without explicit consent but requires a later active payment', async () => {
    const f = await modernSession(estimate); const guest = await apply(f.host, f.requestId);
    const [share] = (await db.select().from(matchmakingFeeShares)).filter(s => s.subjectKind === 'MEMBER');
    expect(share.quotedAmount).toBeNull(); expect(share.precollectConsentAt).toBeNull();
    await walletService.credit({ userId: guest, amount: '100000', entryType: 'TOP_UP' }); await close(f.host, f.requestId); await recruitmentFeeService.processPending();
    expect(await db.select().from(matchmakingFeeOperations)).toHaveLength(0);
    expect((await walletService.getWallet(guest)).balance).toBe('100000.00');
    const fees = await as(guest, 'get', `/api/v1/matchmaking-requests/${f.requestId}/fees`);
    expect((await as(guest, 'post', `/api/v1/matchmaking-requests/${f.requestId}/fees/${share.id}/payments`).send({ expectedVersion: fees.body.data.version, amount: '70000', clientRequestId: randomUUID() })).status).toBe(200);
    expect((await walletService.getWallet(guest)).balance).toBe('30000.00');
  });

  it('rejects an amount not actually offered even with the current version and keeps no partial membership', async () => {
    const f = await modernSession(estimate); const guest = await player();
    const wrong = await as(guest, 'post', `/api/v1/matchmaking-requests/${f.requestId}/applications`).send({ expectedVersion: 1, acceptedPrecollectAmount: '69999' });
    expect(wrong.status).toBe(409); expect(wrong.body.error.code).toBe('MATCHMAKING_VERSION_CONFLICT');
    expect(await db.select().from(matchmakingInvitations)).toHaveLength(0);
    expect((await db.select().from(matchmakingFeeShares)).filter(s => s.subjectKind === 'MEMBER')).toHaveLength(0);
  });

  it('preserves an apply quote when the host changes the estimate before approving', async () => {
    const f = await modernSession(estimate); const guest = await player();
    const pending = await as(guest, 'post', `/api/v1/matchmaking-requests/${f.requestId}/applications`).send({ expectedVersion: 1, acceptedPrecollectAmount: '70000' });
    expect(pending.status).toBe(201);
    expect((await as(f.host, 'patch', `/api/v1/matchmaking-requests/${f.requestId}`).send({ modelVersion: 2, expectedVersion: 1, precollect: { court: '160000', shuttle: '0', other: '0', count: 2 } })).status).toBe(200);
    expect((await as(f.host, 'put', `/api/v1/matchmaking-applications/${pending.body.data.id}`).send({ decision: 'ACCEPTED' })).status).toBe(200);
    const [share] = (await db.select().from(matchmakingFeeShares)).filter(s => s.subjectKind === 'MEMBER');
    expect(share.quotedAmount).toBe('70000.00'); expect(share.precollectConsentAt).toBeNull();
    await walletService.credit({ userId: guest, amount: '100000', entryType: 'TOP_UP' }); await close(f.host, f.requestId); await recruitmentFeeService.processPending();
    expect((await walletService.getWallet(guest)).balance).toBe('100000.00');
  });

  it.each([undefined, '70000'])('takes invitation consent from the invitee: %s', async amount => {
    const f = await modernSession(estimate); const guest = await player();
    const invite = await as(f.host, 'post', `/api/v1/matchmaking-requests/${f.requestId}/invitations`).send({ inviteeId: guest });
    expect(invite.status).toBe(201);
    const response = await as(guest, 'put', `/api/v1/matchmaking-invitations/${invite.body.data.id}`).send({ decision: 'ACCEPTED', expectedVersion: 1, acceptedPrecollectAmount: amount });
    expect(response.status, JSON.stringify(response.body)).toBe(200);
    await walletService.credit({ userId: guest, amount: '100000', entryType: 'TOP_UP' }); await close(f.host, f.requestId); await recruitmentFeeService.processPending();
    expect((await walletService.getWallet(guest)).balance).toBe('100000.00');
  });

  it.each([false, true])('does not debit an old inferred quote without consent, including queued work: %s', async queued => {
    const f = await modernSession(estimate); const guest = await apply(f.host, f.requestId, '70000');
    await walletService.credit({ userId: guest, amount: '100000', entryType: 'TOP_UP' });
    if (queued) await close(f.host, f.requestId);
    const [share] = (await db.select().from(matchmakingFeeShares)).filter(s => s.subjectKind === 'MEMBER');
    await db.update(matchmakingFeeShares).set({ precollectConsentAt: null }).where(eq(matchmakingFeeShares.id, share.id));
    if (!queued) await close(f.host, f.requestId);
    if (queued) await db.insert(matchmakingFeeOperations).values({ billId: share.billId, shareId: share.id, operationKind: 'CHARGE', source: 'WALLET', amount: '70000', businessKey: `mm:auto:${share.id}:1`, requestHash: 'legacy', createdBy: f.host });
    await recruitmentFeeService.processPending();
    expect((await walletService.getWallet(guest)).balance).toBe('100000.00');
    if (queued) expect((await db.select().from(matchmakingFeeOperations))[0].status).toBe('CANCELLED');
  });

  it('lets the host change venue after acceptance, preserves terms and notifies the accepted player', async () => {
    const f = await modernSession({ court: { kind: 'EXTERNAL', name: 'Sân A', address: 'Địa chỉ A' } }); const guest = await apply(f.host, f.requestId);
    const update = await as(f.host, 'put', `/api/v1/matchmaking-requests/${f.requestId}/court`).send({ modelVersion: 2, expectedVersion: 1, court: { kind: 'EXTERNAL', name: 'Sân B', address: 'Địa chỉ B' } });
    expect(update.status).toBe(200);
    const [request] = await db.select().from(matchmakingRequests);
    expect(request).toMatchObject({ externalCourtName: 'Sân B', provinceCode: '79', baseFee: '70000.00', version: 2 });
    expect(request.startAt.toISOString()).toBe(new Date(f.input.startAt).toISOString());
    const events = (await db.select().from(notifications)).filter(n => n.type === 'MM_COURT_UPDATED' && n.userId === guest);
    expect(events).toHaveLength(1); expect(events[0].content).toContain('Sân B');
    expect((await as(guest, 'put', `/api/v1/matchmaking-requests/${f.requestId}/court`).send({ modelVersion: 2, expectedVersion: 2, court: { kind: 'NONE' } })).status).toBe(404);
    expect((await as(f.host, 'put', `/api/v1/matchmaking-requests/${f.requestId}/court`).send({ modelVersion: 2, expectedVersion: 1, court: { kind: 'NONE' } })).status).toBe(409);
    await db.update(matchmakingRequests).set({ startAt: new Date(Date.now() - 1000) }).where(eq(matchmakingRequests.id, f.requestId));
    expect((await as(f.host, 'put', `/api/v1/matchmaking-requests/${f.requestId}/court`).send({ modelVersion: 2, expectedVersion: 2, court: { kind: 'NONE' } })).status).toBe(409);
  });

  it('retains the paid booking and its link history when switching to an external venue', async () => {
    const host = await player(); const bookingId = await paidModernBooking(host);
    const post = await createModernPost(host, await modernDraft({ court: { kind: 'BOOKING', bookingId } }));
    expect(post.status).toBe(201); const id = post.body.data.recruitment.requestId;
    await apply(host, id);
    expect((await as(host, 'put', `/api/v1/matchmaking-requests/${id}/court`).send({ modelVersion: 2, expectedVersion: 1, court: { kind: 'EXTERNAL', name: 'Sân ngoài', address: null } })).status).toBe(200);
    expect((await db.select().from(bookings).where(eq(bookings.id, bookingId)))[0].status).toBe('CONFIRMED');
    expect((await db.select().from(matchmakingBookingLinks))[0].unlinkedAt).toBeInstanceOf(Date);
    expect((await db.select().from(matchmakingRequests))[0].bookingId).toBeNull();
    // A booking in a different province still cannot change the locked play area.
    await db.update(facilities).set({ city: 'Hà Nội' });
    expect((await as(host, 'put', `/api/v1/matchmaking-requests/${id}/court`).send({ modelVersion: 2, expectedVersion: 2, court: { kind: 'BOOKING', bookingId } })).status).toBe(409);
  });
  it.each(['FIXED', 'ACTUAL'] as const)('does not convert a pending direct agreement into automatic wallet debit: %s', async model => {
    const f = await modernSession(model === 'ACTUAL' ? { ...estimate, collectionMethod: 'DIRECT' } : { collectionMethod: 'DIRECT' });
    const guest = await player();
    const pending = await as(guest, 'post', `/api/v1/matchmaking-requests/${f.requestId}/applications`).send({ expectedVersion: 1, acceptedPrecollectAmount: model === 'ACTUAL' ? '70000' : undefined });
    expect(pending.status).toBe(201);
    expect((await as(f.host, 'patch', `/api/v1/matchmaking-requests/${f.requestId}`).send({ modelVersion: 2, expectedVersion: 1, collectionMethod: 'WALLET' })).status).toBe(200);
    expect((await as(f.host, 'put', `/api/v1/matchmaking-applications/${pending.body.data.id}`).send({ decision: 'ACCEPTED' })).status).toBe(200);
    await walletService.credit({ userId: guest, amount: '100000', entryType: 'TOP_UP' }); await close(f.host, f.requestId); await recruitmentFeeService.processPending();
    expect((await walletService.getWallet(guest)).balance).toBe('100000.00');
  });

  it('invalidates auto-collection when the host changes the calendar before approving an apply', async () => {
    const f = await modernSession(); const guest = await player();
    const pending = await as(guest, 'post', `/api/v1/matchmaking-requests/${f.requestId}/applications`).send({ expectedVersion: 1 });
    expect(pending.status).toBe(201);
    expect((await as(f.host, 'patch', `/api/v1/matchmaking-requests/${f.requestId}`).send({ modelVersion: 2, expectedVersion: 1, startAt: '2030-01-02T19:00:00+07:00' })).status).toBe(200);
    expect((await as(f.host, 'put', `/api/v1/matchmaking-applications/${pending.body.data.id}`).send({ decision: 'ACCEPTED' })).status).toBe(200);
    await walletService.credit({ userId: guest, amount: '100000', entryType: 'TOP_UP' }); await close(f.host, f.requestId); await recruitmentFeeService.processPending();
    expect((await walletService.getWallet(guest)).balance).toBe('100000.00');
  });

});
