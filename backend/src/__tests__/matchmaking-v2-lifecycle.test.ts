import { beforeEach, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { db, matchmakingRequests, matchmakingInvitations, matchmakingFeeOperations, matchmakingBookingLinks, matches, matchPlayers } from '../db';
import { as, player, setConfig } from './social-fixture';
import { modernSession, modernDraft, createModernPost, paidModernBooking } from './matchmaking-v2-fixture';
import { recruitmentLifecycleService } from '../services/matchmaking/RecruitmentLifecycleService';
import { matchmakingExpiryService } from '../services/matchmaking/MatchmakingExpiryService';
import { bookingService } from '../services/booking/booking.service';

const getRequest = async (id: number) => (await db.select().from(matchmakingRequests).where(eq(matchmakingRequests.id, id)))[0];
const close = (host: number, id: number) => as(host, 'post', `/api/v1/matchmaking-requests/${id}/close`).send({});
async function due(id: number) {
  await db.update(matchmakingRequests).set({ startAt: new Date(Date.now() - 180000), expiresAt: new Date(Date.now() - 180000) }).where(eq(matchmakingRequests.id, id));
}

describe('V2 session lifecycle independent of venue (MM-35)', () => {
  beforeEach(async () => { await setConfig('MATCHMAKING_ENABLED', 'true'); await setConfig('SOCIAL_ENABLED', 'true'); });

  it('expires a never-closed session without forming a match', async () => {
    const f = await modernSession(); await due(f.requestId);
    expect(await recruitmentLifecycleService.processStart(f.requestId)).toBe('EXPIRE');
    expect(await recruitmentLifecycleService.processStart(f.requestId)).toBe('NOOP');
    expect((await getRequest(f.requestId)).status).toBe('EXPIRED');
    expect(await db.select().from(matches)).toHaveLength(0);
  });

  it('starts a closed zero-guest session without a venue and catches up to completion', async () => {
    const f = await modernSession(); expect((await close(f.host, f.requestId)).status).toBe(200);
    await due(f.requestId);
    expect(await recruitmentLifecycleService.processStart(f.requestId)).toBe('START_MATCHED');
    expect(await recruitmentLifecycleService.processStart(f.requestId)).toBe('NOOP');
    const [match] = await db.select().from(matches);
    expect(match.status).toBe('IN_PROGRESS');
    await db.update(matchmakingRequests).set({ startAt: new Date(Date.now() - 4 * 3600000) }).where(eq(matchmakingRequests.id, f.requestId));
    await matchmakingExpiryService.runOnce();
    expect((await db.select().from(matches))[0].status).toBe('COMPLETED');
  });

  it('keeps accepted supplementary players at start without inventing a new close or charge', async () => {
    const f = await modernSession(); await close(f.host, f.requestId);
    await as(f.host, 'post', `/api/v1/matchmaking-requests/${f.requestId}/reopen`).send({});
    const guest = await player();
    const detail = await as(guest, 'get', `/api/v1/matchmaking-requests/${f.requestId}`);
    const app = await as(guest, 'post', `/api/v1/matchmaking-requests/${f.requestId}/applications`).send({ expectedVersion: detail.body.data.version });
    expect(app.status, JSON.stringify(app.body)).toBe(201);
    expect((await as(f.host, 'put', `/api/v1/matchmaking-applications/${app.body.data.id}`).send({ decision: 'ACCEPTED' })).status).toBe(200);
    await due(f.requestId); await matchmakingExpiryService.runOnce();
    expect(await getRequest(f.requestId)).toMatchObject({ status: 'MATCHED', recruitmentOpen: false, closureRevision: 1 });
    expect((await db.select().from(matchmakingInvitations))[0]).toMatchObject({ status: 'ACCEPTED', closedRevision: null });
    expect(await db.select().from(matchPlayers)).toHaveLength(2);
    expect(await db.select().from(matchmakingFeeOperations)).toHaveLength(0);
    expect((await db.select().from(matches))[0].status).toBe('IN_PROGRESS');
  });

  it('cancelling a paid linked venue keeps the session and its booking history', async () => {
    const host = await player(); const bookingId = await paidModernBooking(host);
    const post = await createModernPost(host, await modernDraft({ court: { kind: 'BOOKING', bookingId } }));
    expect(post.status).toBe(201); const requestId = post.body.data.recruitment.requestId;
    expect((await close(host, requestId)).status).toBe(200);
    const result = await bookingService.cancelBooking(host, bookingId);
    expect(result.status).toBe('CANCELLED');
    expect(await getRequest(requestId)).toMatchObject({ status: 'MATCHED', venueSource: 'NONE', bookingId: null });
    const [history] = await db.select().from(matchmakingBookingLinks);
    expect(history.bookingId).toBe(bookingId); expect(history.bookingCancelledAt).not.toBeNull();
    await matchmakingExpiryService.runOnce();
    expect((await db.select().from(matches))[0].status).toBe('CONFIRMED');
  });

  it('can attach a paid owned venue later, retain history when replaced and reject stale or foreign updates', async () => {
    const f = await modernSession(); const bookingId = await paidModernBooking(f.host);
    const body = { modelVersion: 2, expectedVersion: 1, court: { kind: 'BOOKING', bookingId } };
    expect((await as(await player(), 'put', `/api/v1/matchmaking-requests/${f.requestId}/court`).send(body)).status).toBe(404);
    const linked = await as(f.host, 'put', `/api/v1/matchmaking-requests/${f.requestId}/court`).send(body);
    expect(linked.status, JSON.stringify(linked.body)).toBe(200);
    expect((await getRequest(f.requestId)).bookingId).toBe(bookingId);
    expect((await as(f.host, 'put', `/api/v1/matchmaking-requests/${f.requestId}/court`).send(body)).status).toBe(409);
    const replaced = await as(f.host, 'put', `/api/v1/matchmaking-requests/${f.requestId}/court`).send({ modelVersion: 2, expectedVersion: 2, court: { kind: 'EXTERNAL', name: 'Sân nhóm tự hẹn', address: '1 Đường thử nghiệm' } });
    expect(replaced.status, JSON.stringify(replaced.body)).toBe(200);
    const [history] = await db.select().from(matchmakingBookingLinks);
    expect(history.bookingId).toBe(bookingId); expect(history.unlinkedAt).not.toBeNull();
    expect(await getRequest(f.requestId)).toMatchObject({ venueSource: 'EXTERNAL', bookingId: null, version: 3 });
  });
});
