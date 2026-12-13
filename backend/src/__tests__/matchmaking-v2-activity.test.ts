import { beforeEach, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { db, matchmakingRequests } from '../db';
import { as, player, setConfig } from './social-fixture';
import { modernSession } from './matchmaking-v2-fixture';

describe('One server-paginated session per activity group (MM-40)', () => {
  beforeEach(async () => { await setConfig('MATCHMAKING_ENABLED', 'true'); await setConfig('SOCIAL_ENABLED', 'true'); });
  it('groups recruiting, upcoming and history without duplicating a supplement session', async () => {
    const f = await modernSession();
    const list = (group: string) => as(f.host, 'get', `/api/v1/matchmaking-requests?group=${group}`);
    expect((await list('recruiting')).body.data.map((r: {id: number}) => r.id)).toEqual([f.requestId]);
    expect((await list('action_required')).body.data).toHaveLength(1);
    expect((await list('upcoming')).body.data).toHaveLength(0);
    expect((await as(f.host, 'post', `/api/v1/matchmaking-requests/${f.requestId}/close`).send({})).status).toBe(200);
    expect((await list('upcoming')).body.data).toHaveLength(1);
    await as(f.host, 'post', `/api/v1/matchmaking-requests/${f.requestId}/reopen`).send({});
    const recruiting = await list('recruiting'); expect(recruiting.status, JSON.stringify(recruiting.body)).toBe(200);
    expect((await list('upcoming')).body.data).toHaveLength(0);
    expect(recruiting.body.meta.total).toBe(1); expect(recruiting.body.data[0]).toMatchObject({ flowVersion: 2, recruitmentCount: 3, occupiedCount: 0 });
    await db.update(matchmakingRequests).set({ startAt: new Date(Date.now() - 4 * 3600000) }).where(eq(matchmakingRequests.id, f.requestId));
    expect((await list('history')).body.data).toHaveLength(1);
    expect((await list('upcoming')).body.data).toHaveLength(0);
  });
  it('shows pending invitations as a task to their recipient and filters sent invitations by the owning session', async () => {
    const f = await modernSession(); const guest = await player();
    const sent = await as(f.host, 'post', `/api/v1/matchmaking-requests/${f.requestId}/invitations`).send({ inviteeId: guest }); expect(sent.status).toBe(201);
    const mine = await as(guest, 'get', '/api/v1/matchmaking-requests?group=action_required');
    expect(mine.status, JSON.stringify(mine.body)).toBe(200); expect(mine.body.data.map((r: {id: number}) => r.id)).toEqual([f.requestId]);
    const sentList = await as(f.host, 'get', `/api/v1/matchmaking-invitations?direction=SENT&requestId=${f.requestId}`);
    expect(sentList.status).toBe(200); expect(sentList.body.data[0].request.flowVersion).toBe(2);
    expect((await as(await player(), 'get', `/api/v1/matchmaking-invitations?direction=SENT&requestId=${f.requestId}`)).body.data).toHaveLength(0);
  });
  it('keeps an applicant visible while pending and moves a canceled application into history', async () => {
    const f = await modernSession(); const guest = await player();
    const detail = await as(guest, 'get', `/api/v1/matchmaking-requests/${f.requestId}`);
    const apply = await as(guest, 'post', `/api/v1/matchmaking-requests/${f.requestId}/applications`).send({ expectedVersion: detail.body.data.version });
    expect(apply.status).toBe(201);
    const mine = await as(guest, 'get', '/api/v1/matchmaking-requests?group=action_required&role=member');
    expect(mine.body.data[0]).toMatchObject({ id: f.requestId, viewerMembership: { id: apply.body.data.id, kind: 'APPLY', status: 'PENDING' }, canViewFees: false });
    expect((await as(guest, 'get', `/api/v1/matchmaking-requests/${f.requestId}/fees`)).status).toBe(404);
    expect((await as(guest, 'post', `/api/v1/matchmaking-applications/${apply.body.data.id}/cancel`).send({})).status).toBe(200);
    expect((await as(guest, 'get', '/api/v1/matchmaking-requests?group=action_required')).body.data).toHaveLength(0);
    expect((await as(guest, 'get', '/api/v1/matchmaking-requests?group=history')).body.data[0].viewerMembership.status).toBe('CANCELLED');
  });

  it('shows direct collection to the host as a task after closing without debiting anyone', async () => {
    const f = await modernSession({ collectionMethod: 'DIRECT' }); const guest = await player();
    const apply = await as(guest, 'post', `/api/v1/matchmaking-requests/${f.requestId}/applications`).send({ expectedVersion: 1 });
    expect((await as(f.host, 'put', `/api/v1/matchmaking-applications/${apply.body.data.id}`).send({ decision: 'ACCEPTED' })).status).toBe(200);
    expect((await as(f.host, 'post', `/api/v1/matchmaking-requests/${f.requestId}/close`).send({})).status).toBe(200);
    const mine = await as(f.host, 'get', '/api/v1/matchmaking-requests?group=action_required&role=host');
    expect(mine.status, JSON.stringify(mine.body)).toBe(200); expect(mine.body.data.map((r: {id: number}) => r.id)).toEqual([f.requestId]);
  });

});
