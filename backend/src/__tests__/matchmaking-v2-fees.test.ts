import { randomUUID } from 'node:crypto';
import { beforeEach, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { db, matchmakingFeeOperations, matchmakingFeeShares, matchmakingRequests, matchmakingInvitations, matchmakingBills, notifications } from '../db';
import { as, player, setConfig } from './social-fixture';
import { modernSession, createModernPost, modernDraft } from './matchmaking-v2-fixture';
import { recruitmentFeeService } from '../services/matchmaking/RecruitmentFeeService';
import { walletService } from '../services/payments/WalletService';
import { financeReportRepository } from '../repositories/finance/FinanceReportRepository';
import { notificationResourceResolver } from '../services/notifications/NotificationResourceResolver';
import { recruitmentFeeRepository } from '../repositories/matchmaking/RecruitmentFeeRepository';

async function join(host: number, requestId: number) {
  const guest = await player(); const detail = await as(guest, 'get', `/api/v1/matchmaking-requests/${requestId}`);
  const app = await as(guest, 'post', `/api/v1/matchmaking-requests/${requestId}/applications`).send({ expectedVersion: detail.body.data.version, acceptedPrecollectAmount: detail.body.data.fees?.precollectAmount });
  expect(app.status, JSON.stringify(app.body)).toBe(201);
  expect((await as(host, 'put', `/api/v1/matchmaking-applications/${app.body.data.id}`).send({ decision: 'ACCEPTED' })).status).toBe(200);
  const [share] = await db.select().from(matchmakingFeeShares).where(eq(matchmakingFeeShares.membershipId, app.body.data.id));
  return { guest, membershipId: app.body.data.id as number, shareId: share.id };
}
const close = (host: number, id: number) => as(host, 'post', `/api/v1/matchmaking-requests/${id}/close`).send({});
const fees = async (actor: number, id: number) => {
  const result = await as(actor, 'get', `/api/v1/matchmaking-requests/${id}/fees`);
  expect(result.status, JSON.stringify(result.body)).toBe(200); return result.body.data;
};
const command = (expectedVersion: number, amount = '70000') => ({ expectedVersion, amount, clientRequestId: randomUUID() });

async function pay(guest: number, requestId: number, shareId: number, amount = '70000') {
  const state = await fees(guest, requestId);
  const response = await as(guest, 'post', `/api/v1/matchmaking-requests/${requestId}/fees/${shareId}/payments`).send(command(state.version, amount));
  expect(response.status, JSON.stringify(response.body)).toBe(200);
  return response;
}

describe('V2 independent collection, consent and refunds (MM-36/37)', () => {
  beforeEach(async () => { await setConfig('MATCHMAKING_ENABLED', 'true'); await setConfig('SOCIAL_ENABLED', 'true'); });

  it('closes without charging and requires each participant to pay explicitly, including retries', async () => {
    const f = await modernSession(); const a = await join(f.host, f.requestId); const b = await join(f.host, f.requestId);
    const pendingGuest = await player();
    expect((await as(pendingGuest, 'post', `/api/v1/matchmaking-requests/${f.requestId}/applications`).send({ expectedVersion: 1 })).status).toBe(201);
    await walletService.credit({ userId: a.guest, amount: '100000', entryType: 'TOP_UP' });
    expect((await close(f.host, f.requestId)).status).toBe(200);
    expect((await close(f.host, f.requestId)).status).toBe(200);
    await recruitmentFeeService.processPending();
    expect(await db.select().from(matchmakingFeeOperations)).toHaveLength(0);
    expect((await walletService.getWallet(a.guest)).balance).toBe('100000.00');
    const closed = (await db.select().from(notifications)).filter(n => n.type === 'MM_POST_CLOSED');
    expect(closed).toHaveLength(3);
    expect(closed.find(n => n.userId === a.guest)?.content).toContain('không tự trừ ví');
    expect(closed.find(n => n.userId === pendingGuest)?.content).toContain('chưa được nhận');
    expect(closed.find(n => n.userId === pendingGuest)?.content).not.toContain('chủ động thanh toán');
    expect((await pay(a.guest, f.requestId, a.shareId)).body.data.status).toBe('SUCCEEDED');
    expect((await pay(b.guest, f.requestId, b.shareId)).body.data.status).toBe('FAILED');
    expect((await walletService.getWallet(a.guest)).balance).toBe('30000.00');
    expect((await walletService.getWallet(f.host)).balance).toBe('0.00');
    await walletService.credit({ userId: b.guest, amount: '100000', entryType: 'TOP_UP' });
    await recruitmentFeeService.processPending();
    expect((await walletService.getWallet(b.guest)).balance).toBe('100000.00');
    expect((await fees(f.host, f.requestId)).shares).toHaveLength(2);
  });

  it('serializes wallet payment against direct receipt, deduplicates replay and hides other members financial data', async () => {
    const f = await modernSession({ collectionMethod: 'DIRECT' }); const a = await join(f.host, f.requestId);
    await walletService.credit({ userId: a.guest, amount: '100000', entryType: 'TOP_UP' }); await close(f.host, f.requestId);
    const state = await fees(a.guest, f.requestId); const body = command(state.version);
    const outcomes = await Promise.all([
      as(a.guest, 'post', `/api/v1/matchmaking-requests/${f.requestId}/fees/${a.shareId}/payments`).send(body),
      as(f.host, 'post', `/api/v1/matchmaking-requests/${f.requestId}/fees/${a.shareId}/receipts`).send(command(state.version)),
    ]);
    expect(outcomes.map(o => o.status).sort()).toEqual([200, 409]);
    expect((await db.select().from(matchmakingFeeOperations)).filter(o => o.status === 'SUCCEEDED')).toHaveLength(1);
    expect((await fees(a.guest, f.requestId)).earnings).toBeNull();
    expect((await as(await player(), 'get', `/api/v1/matchmaking-requests/${f.requestId}/fees`)).status).toBe(404);
    const winner = outcomes[0].status === 200 ? { actor: a.guest, path: 'payments', payload: body } : null;
    if (winner) {
      const replay = await as(winner.actor, 'post', `/api/v1/matchmaking-requests/${f.requestId}/fees/${a.shareId}/${winner.path}`).send(winner.payload);
      expect(replay.status).toBe(200); expect(replay.body.data.id).toBe(outcomes[0].body.data.id);
    }
  });

  it('only lets the participant authorize their wallet, deduplicates parallel confirmation and rejects stale or changed totals', async () => {
    const f = await modernSession(); const a = await join(f.host, f.requestId); await close(f.host, f.requestId);
    await walletService.credit({ userId: a.guest, amount: '100000', entryType: 'TOP_UP' });
    const state = await fees(a.guest, f.requestId); const body = command(state.version);
    const path = `/api/v1/matchmaking-requests/${f.requestId}/fees/${a.shareId}/payments`;
    expect((await as(f.host, 'post', path).send(body)).status).toBe(404);
    expect((await as(await player(), 'post', path).send(body)).status).toBe(404);
    expect((await as(a.guest, 'post', path).send(command(state.version + 1))).status).toBe(409);
    expect((await as(a.guest, 'post', path).send(command(state.version, '70001'))).status).toBe(409);
    expect(await db.select().from(matchmakingFeeOperations)).toHaveLength(0);
    const responses = await Promise.all([as(a.guest, 'post', path).send(body), as(a.guest, 'post', path).send(body)]);
    expect(responses.map(r => r.status)).toEqual([200, 200]);
    expect(responses[0].body.data.id).toBe(responses[1].body.data.id);
    await recruitmentFeeService.processPending();
    expect((await walletService.getWallet(a.guest)).balance).toBe('30000.00');
    expect(await db.select().from(matchmakingFeeOperations)).toHaveLength(1);
    expect(await financeReportRepository.matchmakingReconciliation()).toEqual([]);
  });

  it('supplementary closing never charges either old or new participants', async () => {
    const f = await modernSession(); const a = await join(f.host, f.requestId);
    await walletService.credit({ userId: a.guest, amount: '100000', entryType: 'TOP_UP' }); await close(f.host, f.requestId);
    await pay(a.guest, f.requestId, a.shareId);
    expect((await as(f.host, 'post', `/api/v1/matchmaking-requests/${f.requestId}/reopen`).send({})).status).toBe(200);
    const b = await join(f.host, f.requestId); await walletService.credit({ userId: b.guest, amount: '100000', entryType: 'TOP_UP' });
    expect((await close(f.host, f.requestId)).status).toBe(200);
    await recruitmentFeeService.processPending();
    expect((await walletService.getWallet(a.guest)).balance).toBe('30000.00');
    expect((await walletService.getWallet(b.guest)).balance).toBe('100000.00');
    expect(await db.select().from(matchmakingFeeOperations)).toHaveLength(1);
    const events = (await db.select().from(notifications)).filter(n => n.type === 'MM_POST_CLOSED' && n.userId === b.guest);
    expect(events).toHaveLength(1); expect(events[0].content).toContain('không tự trừ ví');
  });

  it('prevents self-withdrawal after payment, releases a kicked seat immediately and refunds the original wallet exactly once', async () => {
    const f = await modernSession(); const a = await join(f.host, f.requestId);
    await walletService.credit({ userId: a.guest, amount: '100000', entryType: 'TOP_UP' }); await close(f.host, f.requestId);
    await pay(a.guest, f.requestId, a.shareId);
    expect((await as(a.guest, 'post', `/api/v1/matchmaking-requests/${f.requestId}/withdraw`).send({})).status).toBe(409);
    const kick = await as(f.host, 'delete', `/api/v1/matchmaking-requests/${f.requestId}/members/${a.guest}`);
    expect(kick.status, JSON.stringify(kick.body)).toBe(200);
    expect((await db.select().from(matchmakingInvitations))[0].status).toBe('WITHDRAWN');
    expect((await db.select().from(matchmakingRequests))[0]).toMatchObject({ status: 'MATCHED', recruitmentOpen: false });
    const pending = await fees(a.guest, f.requestId);
    expect(pending.shares[0]).toMatchObject({ excluded: true, refundPending: '70000' });
    expect(pending.shares[0].canPay).toBe(false);
    await recruitmentFeeService.processPending(); await recruitmentFeeService.processPending();
    expect((await walletService.getWallet(a.guest)).balance).toBe('100000.00');
    expect((await db.select().from(matchmakingFeeOperations)).filter(o => o.operationKind === 'REFUND')).toHaveLength(1);
  });

  it('records and refunds direct receipts without inventing a wallet transaction', async () => {
    const f = await modernSession({ collectionMethod: 'DIRECT' }); const a = await join(f.host, f.requestId); await close(f.host, f.requestId);
    let state = await fees(f.host, f.requestId); const body = command(state.version);
    const receipt = await as(f.host, 'post', `/api/v1/matchmaking-requests/${f.requestId}/fees/${a.shareId}/receipts`).send(body);
    expect(receipt.status).toBe(200);
    expect((await as(f.host, 'post', `/api/v1/matchmaking-requests/${f.requestId}/fees/${a.shareId}/receipts`).send(body)).status).toBe(200);
    expect((await as(a.guest, 'post', `/api/v1/matchmaking-requests/${f.requestId}/withdraw`).send({})).status).toBe(409);
    expect((await as(f.host, 'post', `/api/v1/matchmaking-requests/${f.requestId}/cancel`).send({ bookingAction: 'KEEP' })).status).toBe(200);
    state = await fees(f.host, f.requestId);
    const refund = state.shares[0].operations.find((op: {kind: string}) => op.kind === 'REFUND');
    expect(refund).toMatchObject({ source: 'DIRECT', status: 'PENDING' });
    expect((await as(f.host, 'post', `/api/v1/matchmaking-requests/${f.requestId}/refunds/${refund.id}/confirm`).send(command(state.version))).status).toBe(200);
    expect((await db.select().from(matchmakingFeeOperations)).every(o => o.ledgerEntryId === null)).toBe(true);
  });

  it('enables late precollection but cannot automatically debit earlier unknown quotes', async () => {
    const f = await modernSession({ feeModel: 'ACTUAL', baseFee: null }); const a = await join(f.host, f.requestId);
    const edit = await as(f.host, 'patch', `/api/v1/matchmaking-requests/${f.requestId}`).send({ modelVersion: 2, expectedVersion: 1, precollect: { court: '140000', shuttle: '0', other: '0', count: 2 } });
    expect(edit.status, JSON.stringify(edit.body)).toBe(200);
    expect((await db.select().from(matchmakingFeeShares).where(eq(matchmakingFeeShares.id, a.shareId)))[0].quotedAmount).toBeNull();
    await walletService.credit({ userId: a.guest, amount: '100000', entryType: 'TOP_UP' }); await close(f.host, f.requestId);
    await recruitmentFeeService.processPending();
    expect((await walletService.getWallet(a.guest)).balance).toBe('100000.00');
    const state = await fees(a.guest, f.requestId);
    expect(state.shares[0].remaining).toBe('70000');
    const paid = await as(a.guest, 'post', `/api/v1/matchmaking-requests/${f.requestId}/fees/${a.shareId}/payments`).send(command(state.version));
    expect(paid.status, JSON.stringify(paid.body)).toBe(200);
    expect((await walletService.getWallet(a.guest)).balance).toBe('30000.00');
  });

  it('finalizes actual costs, refunds surplus before payout and assigns all remainder to the host', async () => {
    const f = await modernSession({ feeModel: 'ACTUAL', baseFee: null, precollect: { court: '200000', shuttle: '0', other: '0', count: 2 } });
    const a = await join(f.host, f.requestId);
    await walletService.credit({ userId: a.guest, amount: '100000', entryType: 'TOP_UP' }); await close(f.host, f.requestId); await pay(a.guest, f.requestId, a.shareId, '100000');
    let state = await fees(f.host, f.requestId);
    expect((await as(f.host, 'post', `/api/v1/matchmaking-requests/${f.requestId}/earnings`).send(command(state.version, '100000'))).status).toBe(409);
    await db.update(matchmakingRequests).set({ startAt: new Date(Date.now() - 4 * 3600000) }).where(eq(matchmakingRequests.id, f.requestId));
    const saved = await as(f.host, 'put', `/api/v1/matchmaking-requests/${f.requestId}/bill`).send({ expectedVersion: state.version, court: '100000', shuttle: '0', other: '0', count: 3 });
    expect(saved.status, JSON.stringify(saved.body)).toBe(200);
    expect(saved.body.data).toMatchObject({ memberAmount: '33333', hostAmount: '33334', hostRemainder: '1', externalCount: 1 });
    const final = await as(f.host, 'post', `/api/v1/matchmaking-requests/${f.requestId}/bill/finalize`).send({ expectedVersion: saved.body.data.version });
    expect(final.status, JSON.stringify(final.body)).toBe(200);
    state = await fees(f.host, f.requestId);
    expect(state.earnings).toMatchObject({ available: '33333', refundReserved: '66667', canReceive: true });
    const payoutBody = command(state.version, '33333');
    const payout = await as(f.host, 'post', `/api/v1/matchmaking-requests/${f.requestId}/earnings`).send(payoutBody);
    expect(payout.status, JSON.stringify(payout.body)).toBe(200);
    expect((await as(f.host, 'post', `/api/v1/matchmaking-requests/${f.requestId}/earnings`).send(payoutBody)).status).toBe(200);
    expect((await walletService.getWallet(f.host)).balance).toBe('33333.00');
    await recruitmentFeeService.processPending();
    expect((await walletService.getWallet(a.guest)).balance).toBe('66667.00');
    const after = await fees(f.host, f.requestId);
    expect(after.earnings).toMatchObject({ available: '0', paidOut: '33333', canReceive: false });
    expect(await financeReportRepository.matchmakingReconciliation()).toEqual([]);
    expect((await as(f.host, 'put', `/api/v1/matchmaking-requests/${f.requestId}/bill`).send({ expectedVersion: after.version, court: '200000', shuttle: '0', other: '0', count: 3 })).status).toBe(409);
  });

  it('never auto-debits a shortage created by actual finalization and accepts only the current outstanding amount', async () => {
    const f = await modernSession({ feeModel: 'ACTUAL', baseFee: null }); const a = await join(f.host, f.requestId); await close(f.host, f.requestId);
    await walletService.credit({ userId: a.guest, amount: '100000', entryType: 'TOP_UP' });
    await db.update(matchmakingRequests).set({ startAt: new Date(Date.now() - 4 * 3600000) }).where(eq(matchmakingRequests.id, f.requestId));
    let state = await fees(f.host, f.requestId);
    const saved = await as(f.host, 'put', `/api/v1/matchmaking-requests/${f.requestId}/bill`).send({ expectedVersion: state.version, court: '140000', shuttle: '0', other: '0', count: 2 });
    expect(saved.status).toBe(200);
    expect((await as(f.host, 'post', `/api/v1/matchmaking-requests/${f.requestId}/bill/finalize`).send({ expectedVersion: saved.body.data.version })).status).toBe(200);
    await recruitmentFeeService.processPending();
    expect((await walletService.getWallet(a.guest)).balance).toBe('100000.00');
    state = await fees(a.guest, f.requestId);
    expect((await as(a.guest, 'post', `/api/v1/matchmaking-requests/${f.requestId}/fees/${a.shareId}/payments`).send(command(state.version, '69999'))).status).toBe(409);
    expect((await as(a.guest, 'post', `/api/v1/matchmaking-requests/${f.requestId}/fees/${a.shareId}/payments`).send(command(state.version))).status).toBe(200);
    expect((await walletService.getWallet(a.guest)).balance).toBe('30000.00');
  });

  it('rejects new surcharge terms and edits while preserving an old declaration on unrelated edits', async () => {
    const host = await player();
    const draft = await modernDraft({ surchargeMax: '5000', surchargeCondition: 'Hao cầu' });
    expect((await createModernPost(host, draft)).status).toBe(400);
    const f = await modernSession({ collectionMethod: 'DIRECT' });
    const edit = (body: object) => as(f.host, 'patch', `/api/v1/matchmaking-requests/${f.requestId}`).send({ modelVersion: 2, expectedVersion: 1, ...body });
    expect((await edit({ surchargeMax: '5000', surchargeCondition: 'Hao cầu' })).status).toBe(409);
    // An existing historical declaration is retained, not rewritten or reactivated.
    await db.update(matchmakingRequests).set({ surchargeMax: '5000', surchargeCondition: 'Hao cầu' }).where(eq(matchmakingRequests.id, f.requestId));
    expect((await edit({ surchargeMax: '6000' })).status).toBe(409);
    expect((await edit({ recruitmentCount: 4 })).status).toBe(200);
    const [saved] = await db.select().from(matchmakingRequests).where(eq(matchmakingRequests.id, f.requestId));
    expect(saved.surchargeMax).toBe('5000.00'); expect(saved.surchargeCondition).toBe('Hao cầu');
    expect(await db.select().from(matchmakingFeeOperations)).toHaveLength(0);
  });

  it('disables unconfirmed fixed surcharges including old posts, without changing existing receipts', async () => {
    const f = await modernSession({ collectionMethod: 'DIRECT' });
    await db.update(matchmakingRequests).set({ surchargeMax: '5000', surchargeCondition: 'Hao cầu' }).where(eq(matchmakingRequests.id, f.requestId));
    const a = await join(f.host, f.requestId); await close(f.host, f.requestId);
    let state = await fees(f.host, f.requestId);
    await as(f.host, 'post', `/api/v1/matchmaking-requests/${f.requestId}/fees/${a.shareId}/receipts`).send(command(state.version));
    await db.update(matchmakingRequests).set({ startAt: new Date(Date.now() - 4 * 3600000) }).where(eq(matchmakingRequests.id, f.requestId));
    state = await fees(f.host, f.requestId);
    expect(state.canFinalize).toBe(false);
    for (const surcharge of ['5000', '0']) {
      expect((await as(f.host, 'post', `/api/v1/matchmaking-requests/${f.requestId}/bill/finalize`).send({ expectedVersion: state.version, surcharge })).status).toBe(409);
    }
    state = await fees(a.guest, f.requestId);
    expect(state.shares[0]).toMatchObject({ amount: '70000', paid: '70000', remaining: '0' });
    expect(state.shares[0].operations).toHaveLength(1);
    expect(state.shares[0].operations[0].amount).toBe('70000.00');
  });

  it('preserves already-finalized surcharge history, replay and its outstanding payment', async () => {
    const f = await modernSession({ collectionMethod: 'DIRECT' }); const a = await join(f.host, f.requestId); await close(f.host, f.requestId);
    let state = await fees(f.host, f.requestId);
    await as(f.host, 'post', `/api/v1/matchmaking-requests/${f.requestId}/fees/${a.shareId}/receipts`).send(command(state.version));
    // Fixture for a bill finalized by the previous version, without inventing wallet entries.
    await db.update(matchmakingRequests).set({ surchargeMax: '5000', surchargeCondition: 'Hao cầu' }).where(eq(matchmakingRequests.id, f.requestId));
    await db.update(matchmakingFeeShares).set({ finalAmount: '75000' }).where(eq(matchmakingFeeShares.id, a.shareId));
    await db.update(matchmakingBills).set({ actualCourt: '0', actualShuttle: '0', actualOther: '75000', actualCount: 2, finalizedAt: new Date(), finalizedBy: f.host }).where(eq(matchmakingBills.requestId, f.requestId));
    state = await fees(a.guest, f.requestId);
    expect(state.shares[0]).toMatchObject({ amount: '75000', paid: '70000', remaining: '5000' });
    const before = await db.select().from(matchmakingFeeOperations);
    const replay = () => as(f.host, 'post', `/api/v1/matchmaking-requests/${f.requestId}/bill/finalize`).send({ expectedVersion: state.version, surcharge: '5000' });
    expect((await replay()).status).toBe(200); expect((await replay()).status).toBe(200);
    expect(await db.select().from(matchmakingFeeOperations)).toEqual(before);
    expect((await as(f.host, 'post', `/api/v1/matchmaking-requests/${f.requestId}/bill/finalize`).send({ expectedVersion: state.version, surcharge: '0' })).status).toBe(409);
    expect((await as(f.host, 'post', `/api/v1/matchmaking-requests/${f.requestId}/fees/${a.shareId}/receipts`).send(command(state.version, '5000'))).status).toBe(200);
    expect((await fees(a.guest, f.requestId)).shares[0]).toMatchObject({ amount: '75000', paid: '75000', remaining: '0' });
  });

  it('revokes private roster and match access after removal but preserves the personal refund link', async () => {
    const host = await player(); const guest = await player();
    const post = await createModernPost(host, await modernDraft(), undefined, false); expect(post.status).toBe(201);
    const id = post.body.data.recruitment.requestId;
    const invited = await as(host, 'post', `/api/v1/matchmaking-requests/${id}/invitations`).send({ inviteeId: guest });
    expect((await as(guest, 'put', `/api/v1/matchmaking-invitations/${invited.body.data.id}`).send({ decision: 'ACCEPTED', expectedVersion: 1 })).status).toBe(200);
    await walletService.credit({ userId: guest, amount: '100000', entryType: 'TOP_UP' });
    const closed = await close(host, id);
    const share = (await db.select().from(matchmakingFeeShares)).find(s => s.playerId === guest)!;
    await pay(guest, id, share.id);
    expect((await as(host, 'delete', `/api/v1/matchmaking-requests/${id}/members/${guest}`)).status).toBe(200);
    expect((await as(guest, 'get', `/api/v1/matchmaking-requests/${id}`)).status).toBe(404);
    expect((await as(guest, 'get', `/api/v1/matches/${closed.body.data.matchId}`)).status).toBe(404);
    expect((await fees(guest, id)).shares[0].refundPending).toBe('70000');
    expect(await notificationResourceResolver.resolve({ id: guest, role: 'PLAYER' }, 'MATCHMAKING_FEE', id)).toBe(`/matchmaking/requests/${id}/fees`);
  });

  it('cancels an old queued charge despite historical consent and an expired lease; parallel workers never debit', async () => {
    const f = await modernSession(); const a = await join(f.host, f.requestId);
    await walletService.credit({ userId: a.guest, amount: '100000', entryType: 'TOP_UP' }); await close(f.host, f.requestId);
    const [bill] = await db.select().from(matchmakingBills);
    await db.update(matchmakingFeeShares).set({ precollectConsentAt: new Date() }).where(eq(matchmakingFeeShares.id, a.shareId));
    await db.insert(matchmakingFeeOperations).values({ billId: bill.id, shareId: a.shareId, operationKind: 'CHARGE', source: 'WALLET', amount: '70000', closedRevision: 1,
      businessKey: `mm:auto:${a.shareId}:1`, requestHash: 'legacy', createdBy: f.host });
    const [claim] = await recruitmentFeeRepository.claim(1); expect(claim).toBeTruthy();
    await db.update(matchmakingFeeOperations).set({ claimedUntil: new Date(Date.now() - 1000) }).where(eq(matchmakingFeeOperations.id, claim.id));
    await Promise.all([recruitmentFeeService.processPending(), recruitmentFeeService.processPending()]);
    expect((await walletService.getWallet(a.guest)).balance).toBe('100000.00');
    expect((await db.select().from(matchmakingFeeOperations))[0]).toMatchObject({ status: 'CANCELLED', claimToken: null, claimedUntil: null, attempts: 2 });
    expect(await financeReportRepository.matchmakingReconciliation()).toEqual([]);
    await pay(a.guest, f.requestId, a.shareId);
    expect((await walletService.getWallet(a.guest)).balance).toBe('30000.00');
  });

  it('serializes removal against collection, refunds any successful debit and never charges the freed slot again', async () => {
    const f = await modernSession(); const a = await join(f.host, f.requestId);
    await walletService.credit({ userId: a.guest, amount: '100000', entryType: 'TOP_UP' }); await close(f.host, f.requestId);
    const state = await fees(a.guest, f.requestId);
    const [payment, kick] = await Promise.all([as(a.guest, 'post', `/api/v1/matchmaking-requests/${f.requestId}/fees/${a.shareId}/payments`).send(command(state.version)), as(f.host, 'delete', `/api/v1/matchmaking-requests/${f.requestId}/members/${a.guest}`)]);
    expect([200, 409]).toContain(payment.status);
    expect(kick.status, JSON.stringify(kick.body)).toBe(200);
    await recruitmentFeeService.processPending(); await recruitmentFeeService.processPending();
    expect((await walletService.getWallet(a.guest)).balance).toBe('100000.00');
    expect((await db.select().from(matchmakingInvitations))[0].status).toBe('WITHDRAWN');
    expect(await financeReportRepository.matchmakingReconciliation()).toEqual([]);
  });
  it('never auto-debits a direct-collection session but permits explicit wallet payment (C45)', async () => {
    const f = await modernSession({ collectionMethod: 'DIRECT' }); const a = await join(f.host, f.requestId);
    await walletService.credit({ userId: a.guest, amount: '100000', entryType: 'TOP_UP' }); await close(f.host, f.requestId);
    await recruitmentFeeService.processPending(); expect(await db.select().from(matchmakingFeeOperations)).toHaveLength(0);
    const state = await fees(a.guest, f.requestId); expect(state.shares[0].canPay).toBe(true);
    const paid = await as(a.guest, 'post', `/api/v1/matchmaking-requests/${f.requestId}/fees/${a.shareId}/payments`).send(command(state.version));
    expect(paid.status, JSON.stringify(paid.body)).toBe(200); expect(paid.body.data.source).toBe('WALLET');
    expect((await walletService.getWallet(a.guest)).balance).toBe('30000.00');
    expect((await walletService.getWallet(f.host)).balance).toBe('0.00');
  });

  it('retries an exhausted wallet refund on the same operation and prevents duplicated credit', async () => {
    const f = await modernSession(); const a = await join(f.host, f.requestId);
    await walletService.credit({ userId: a.guest, amount: '100000', entryType: 'TOP_UP' }); await close(f.host, f.requestId); await pay(a.guest, f.requestId, a.shareId);
    expect((await as(f.host, 'delete', `/api/v1/matchmaking-requests/${f.requestId}/members/${a.guest}`)).status).toBe(200);
    const refund = (await db.select().from(matchmakingFeeOperations)).find(op => op.operationKind === 'REFUND')!;
    await db.update(matchmakingFeeOperations).set({ status: 'FAILED', attempts: 5, lastErrorCode: 'SIMULATED_TECHNICAL_FAILURE' }).where(eq(matchmakingFeeOperations.id, refund.id));
    const state = await fees(f.host, f.requestId); const body = command(state.version);
    const retry = () => as(f.host, 'post', `/api/v1/matchmaking-requests/${f.requestId}/refunds/${refund.id}/retry`).send(body);
    const result = await retry(); expect(result.status, JSON.stringify(result.body)).toBe(200); expect(result.body.data.id).toBe(refund.id);
    expect((await retry()).status).toBe(200);
    await recruitmentFeeService.processPending(); expect((await retry()).status).toBe(200); await recruitmentFeeService.processPending();
    expect((await walletService.getWallet(a.guest)).balance).toBe('100000.00');
    expect((await db.select().from(matchmakingFeeOperations)).filter(op => op.operationKind === 'REFUND')).toHaveLength(1);
    expect(await financeReportRepository.matchmakingReconciliation()).toEqual([]);
  });

});
