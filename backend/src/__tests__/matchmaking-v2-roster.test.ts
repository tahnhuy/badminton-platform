import { beforeEach, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import {
  db, matchmakingRequests, matchmakingInvitations, matchmakingMatches, matches, matchPlayers,
  matchmakingFeeShares, matchmakingFeeOperations, playerProfiles,
} from '../db';
import { as, player, setConfig } from './social-fixture';
import { modernSession } from './matchmaking-v2-fixture';

async function apply(guest: number, requestId: number) {
  const detail = await as(guest, 'get', `/api/v1/matchmaking-requests/${requestId}`);
  expect(detail.status, JSON.stringify(detail.body)).toBe(200);
  const result = await as(guest, 'post', `/api/v1/matchmaking-requests/${requestId}/applications`).send({ expectedVersion: detail.body.data.version });
  expect(result.status, JSON.stringify(result.body)).toBe(201);
  return result.body.data.id as number;
}
const decide = (host: number, id: number) => as(host, 'put', `/api/v1/matchmaking-applications/${id}`).send({ decision: 'ACCEPTED' });
const close = (host: number, id: number) => as(host, 'post', `/api/v1/matchmaking-requests/${id}/close`).send({});
const reopen = (host: number, id: number) => as(host, 'post', `/api/v1/matchmaking-requests/${id}/reopen`).send({});
const row = async (id: number) => (await db.select().from(matchmakingRequests).where(eq(matchmakingRequests.id, id)))[0];

async function join(host: number, requestId: number) {
  const guest = await player();
  const id = await apply(guest, requestId);
  const result = await decide(host, id);
  expect(result.status, JSON.stringify(result.body)).toBe(200);
  return { guest, id };
}

describe('Recruitment v2 membership and host-controlled close (MM-34)', () => {
  beforeEach(async () => { await setConfig('MATCHMAKING_ENABLED', 'true'); await setConfig('SOCIAL_ENABLED', 'true'); });

  it('returns the same current profile avatars for the author, roster and invitation candidates without widening access', async () => {
    const f = await modernSession(); const guest = await player(); const reader = await player();
    const hostAvatar = '/uploads/avatars/host.webp'; const guestAvatar = '/uploads/avatars/guest.webp';
    await db.update(playerProfiles).set({ avatarUrl: hostAvatar }).where(eq(playerProfiles.userId, f.host));
    await db.update(playerProfiles).set({ avatarUrl: guestAvatar }).where(eq(playerProfiles.userId, guest));
    const candidates = await as(f.host, 'get', `/api/v1/matchmaking-requests/${f.requestId}/candidates`);
    expect(candidates.status).toBe(200);
    expect(candidates.body.data.find((p: {playerId: number}) => p.playerId === guest)?.avatarUrl).toBe(guestAvatar);
    expect(candidates.body.data.find((p: {playerId: number}) => p.playerId === reader)?.avatarUrl).toBeNull();
    expect((await as(reader, 'get', `/api/v1/matchmaking-requests/${f.requestId}/candidates`)).status).toBe(404);
    const membership = await apply(guest, f.requestId); expect((await decide(f.host, membership)).status).toBe(200);
    for (const viewer of [f.host, guest]) {
      const detail = await as(viewer, 'get', `/api/v1/matchmaking-requests/${f.requestId}`);
      expect(detail.status).toBe(200);
      expect(detail.body.data.members.find((p: {playerId: number}) => p.playerId === f.host)?.avatarUrl).toBe(hostAvatar);
      expect(detail.body.data.members.find((p: {playerId: number}) => p.playerId === guest)?.avatarUrl).toBe(guestAvatar);
    }
    const detail = await as(reader, 'get', `/api/v1/matchmaking-requests/${f.requestId}`);
    expect(detail.status).toBe(200);
    expect(detail.body.data.members).toEqual([expect.objectContaining({ playerId: guest, avatarUrl: guestAvatar })]);
    const post = await as(reader, 'get', `/api/v1/posts/${f.postId}`);
    expect(post.status).toBe(200); expect(post.body.data.author.avatarUrl).toBe(hostAvatar);
    expect(post.body.data.recruitment.members[0].avatarUrl).toBe(guestAvatar);
    await db.update(playerProfiles).set({ avatarUrl: '/uploads/avatars/guest-new.webp' }).where(eq(playerProfiles.userId, guest));
    const updated = await as(f.host, 'get', `/api/v1/matchmaking-requests/${f.requestId}`);
    expect(updated.body.data.members.find((p: {playerId: number}) => p.playerId === guest)?.avatarUrl).toBe('/uploads/avatars/guest-new.webp');
  });

  it('pending applications reserve no seat and two approvals cannot win the same last seat', async () => {
    const f = await modernSession({ recruitmentCount: 1, collectionMethod: 'DIRECT' });
    const ids = [await apply(await player(), f.requestId), await apply(await player(), f.requestId)];
    const before = await as(f.host, 'get', `/api/v1/posts/${f.postId}`);
    expect(before.body.data.recruitment).toMatchObject({ occupiedCount: 0, remainingSlots: 1 });
    const outcomes = await Promise.all(ids.map(id => decide(f.host, id)));
    expect(outcomes.map(r => r.status).sort()).toEqual([200, 409]);
    const members = await db.select().from(matchmakingInvitations).where(eq(matchmakingInvitations.requestId, f.requestId));
    expect(members.filter(m => m.status === 'ACCEPTED')).toHaveLength(1);
    expect((await row(f.requestId)).termsLockedAt).not.toBeNull();
    expect(await db.select().from(matchmakingFeeOperations)).toHaveLength(0);
  });

  it('closes with zero guests without a court and replay does not create another match or close revision', async () => {
    const f = await modernSession();
    const result = await close(f.host, f.requestId);
    expect(result.status, JSON.stringify(result.body)).toBe(200);
    expect(await row(f.requestId)).toMatchObject({ status: 'MATCHED', recruitmentOpen: false, closureRevision: 1 });
    const [match] = await db.select().from(matches);
    expect(match).toMatchObject({ status: 'CONFIRMED', courtId: null, bookingId: null, bookingDeadlineAt: null });
    expect(await db.select().from(matchPlayers)).toHaveLength(1);
    const replay = await close(f.host, f.requestId);
    expect(replay.status).toBe(200);
    expect(replay.body.data.matchId).toBe(match.id);
    expect((await row(f.requestId)).closureRevision).toBe(1);
    expect(await db.select().from(matchmakingFeeOperations)).toHaveLength(0);
  });

  it('retains the same match and prior commitment while closing only newcomers in a supplement round', async () => {
    const f = await modernSession({ collectionMethod: 'DIRECT' });
    const first = await join(f.host, f.requestId);
    const closed = await close(f.host, f.requestId);
    expect(closed.status, JSON.stringify(closed.body)).toBe(200);
    const firstRevision = (await db.select().from(matchmakingInvitations).where(eq(matchmakingInvitations.id, first.id)))[0].closedRevision;
    expect(firstRevision).toBe(1);
    expect((await reopen(f.host, f.requestId)).status).toBe(200);
    expect((await reopen(f.host, f.requestId)).status).toBe(200);
    const second = await join(f.host, f.requestId);
    const before = await db.select().from(matchmakingInvitations).where(eq(matchmakingInvitations.id, second.id));
    expect(before[0].closedRevision).toBeNull();
    const next = await close(f.host, f.requestId);
    expect(next.status, JSON.stringify(next.body)).toBe(200);
    expect(next.body.data.matchId).toBe(closed.body.data.matchId);
    const memberships = await db.select().from(matchmakingInvitations).where(eq(matchmakingInvitations.requestId, f.requestId));
    expect(memberships.find(m => m.id === first.id)?.closedRevision).toBe(1);
    expect(memberships.find(m => m.id === second.id)?.closedRevision).toBe(2);
    expect(await db.select().from(matchmakingMatches)).toHaveLength(1);
    expect(await db.select().from(matchPlayers)).toHaveLength(3);
    const shares = await db.select().from(matchmakingFeeShares);
    expect(shares.find(s => s.membershipId === first.id)?.closedRevision).toBe(1);
    expect(shares.find(s => s.membershipId === second.id)?.closedRevision).toBe(2);
  });

  it('preserves the applicant quote if the host changes a fee before approving the application', async () => {
    const f = await modernSession({ collectionMethod: 'DIRECT' });
    const appId = await apply(await player(), f.requestId);
    const edited = await as(f.host, 'patch', `/api/v1/matchmaking-requests/${f.requestId}`).send({ modelVersion: 2, expectedVersion: 1, baseFee: '80000' });
    expect(edited.status, JSON.stringify(edited.body)).toBe(200);
    expect((await decide(f.host, appId)).status).toBe(200);
    const [share] = await db.select().from(matchmakingFeeShares).where(eq(matchmakingFeeShares.membershipId, appId));
    expect(share.quotedAmount).toBe('70000.00');
    expect((await row(f.requestId)).baseFee).toBe('80000.00');
  });

  it('requires the current displayed terms before applying and before accepting an invitation', async () => {
    const f = await modernSession({ collectionMethod: 'DIRECT' });
    const guest = await player();
    const missing = await as(guest, 'post', `/api/v1/matchmaking-requests/${f.requestId}/applications`).send({});
    expect(missing.status).toBe(409);
    const invited = await as(f.host, 'post', `/api/v1/matchmaking-requests/${f.requestId}/invitations`).send({ inviteeId: guest });
    expect(invited.status, JSON.stringify(invited.body)).toBe(201);
    const edited = await as(f.host, 'patch', `/api/v1/matchmaking-requests/${f.requestId}`).send({ modelVersion: 2, expectedVersion: 1, baseFee: '80000' });
    expect(edited.status).toBe(200);
    const stale = await as(guest, 'put', `/api/v1/matchmaking-invitations/${invited.body.data.id}`).send({ decision: 'ACCEPTED', expectedVersion: 1 });
    expect(stale.status).toBe(409);
    const accepted = await as(guest, 'put', `/api/v1/matchmaking-invitations/${invited.body.data.id}`).send({ decision: 'ACCEPTED', expectedVersion: 2 });
    expect(accepted.status, JSON.stringify(accepted.body)).toBe(200);
    const [share] = await db.select().from(matchmakingFeeShares);
    expect(share.quotedAmount).toBe('80000.00');
  });
});
