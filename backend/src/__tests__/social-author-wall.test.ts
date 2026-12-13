import { describe, it, expect, beforeEach } from 'vitest';
import { randomUUID } from 'crypto';
import { db, posts, tournaments } from '../db';
import { createTestUser } from './test-helpers';
import { as, freePost, matchFindingPost, player, setConfig } from './social-fixture';

async function insertTournamentResultPost(authorId: number, body: string): Promise<number> {
  const now = new Date();
  const [tournament] = await db.insert(tournaments).values({
    creatorId: authorId,
    name: `Giải thử nghiệm ${randomUUID().slice(0, 6)}`,
    competitionType: 'PROFESSIONAL',
    matchType: 'SINGLES',
    format: 'SINGLE_ELIMINATION',
    participantLimit: 8,
    registrationStart: new Date(now.getTime() - 10_800_000),
    registrationEnd: new Date(now.getTime() - 7_200_000),
    tournamentStart: new Date(now.getTime() - 3_600_000),
    tournamentEnd: new Date(now.getTime() - 1_800_000),
    entryFee: '0',
    status: 'COMPLETED',
  }).returning({ id: tournaments.id });

  const [row] = await db.insert(posts).values({
    authorId,
    type: 'TOURNAMENT_RESULT',
    body,
    tournamentId: tournament.id,
    publishedAt: new Date(),
    creationHash: 'a'.repeat(64),
    clientRequestId: randomUUID(),
  }).returning({ id: posts.id });

  return row.id;
}

describe('Social author wall (GET /api/v1/posts?authorId=)', () => {
  let alice: number;
  let bob: number;
  let adminId: number;

  beforeEach(async () => {
    await setConfig('SOCIAL_FEED_ENABLED', 'true');
    alice = await player('Alice');
    bob = await player('Bob');
    adminId = (await createTestUser({ role: 'ADMIN' })).id;
  });

  it('returns only the target author’s FREE and TOURNAMENT_RESULT posts and excludes MATCH_FINDING', async () => {
    const aliceFree = (await freePost(alice, 'Bài chia sẻ của Alice')).body.data.id;
    const aliceResult = await insertTournamentResultPost(alice, 'Vô địch giải thử nghiệm');
    const aliceMatch = await matchFindingPost(alice, {}, true);
    const bobFree = (await freePost(bob, 'Bài chia sẻ của Bob')).body.data.id;

    const allMine = await as(alice, 'get', `/api/v1/posts?authorId=${alice}`);
    expect(allMine.status).toBe(200);
    const ids = allMine.body.data.map((p: { id: number }) => p.id);
    expect(ids).toEqual(expect.arrayContaining([aliceFree, aliceResult]));
    expect(ids).not.toContain(aliceMatch.postId);
    expect(ids).not.toContain(bobFree);
    expect(allMine.body.meta.total).toBe(2);

    const onlyFree = await as(alice, 'get', `/api/v1/posts?authorId=${alice}&type=FREE`);
    expect(onlyFree.status).toBe(200);
    expect(onlyFree.body.data.map((p: { id: number }) => p.id)).toEqual([aliceFree]);
    expect(onlyFree.body.meta.total).toBe(1);

    const onlyResult = await as(alice, 'get', `/api/v1/posts?authorId=${alice}&type=TOURNAMENT_RESULT`);
    expect(onlyResult.status).toBe(200);
    expect(onlyResult.body.data.map((p: { id: number }) => p.id)).toEqual([aliceResult]);
    expect(onlyResult.body.meta.total).toBe(1);
  });

  it('excludes soft-deleted and Admin-hidden posts', async () => {
    const kept = (await freePost(alice, 'Bài còn hiển thị')).body.data.id;
    const deleted = (await freePost(alice, 'Bài tự xóa')).body.data.id;
    const hidden = (await freePost(alice, 'Bài bị ẩn')).body.data.id;

    expect((await as(alice, 'delete', `/api/v1/posts/${deleted}?bookingAction=KEEP`)).status).toBe(200);
    expect((await as(adminId, 'post', `/api/v1/admin/posts/${hidden}/hide`)).status).toBe(200);

    const res = await as(alice, 'get', `/api/v1/posts?authorId=${alice}`);
    expect(res.status).toBe(200);
    expect(res.body.data.map((p: { id: number }) => p.id)).toEqual([kept]);
    expect(res.body.meta.total).toBe(1);
  });

  it('keeps pagination stable with asOf when a new post is created between pages', async () => {
    const p1 = (await freePost(alice, 'Bài 1')).body.data.id;
    const p2 = (await freePost(alice, 'Bài 2')).body.data.id;
    const p3 = (await freePost(alice, 'Bài 3')).body.data.id;

    const page1 = await as(alice, 'get', `/api/v1/posts?authorId=${alice}&page=1&limit=2`);
    expect(page1.status).toBe(200);
    expect(page1.body.data).toHaveLength(2);
    expect(page1.body.meta.total).toBe(3);

    // Publish a newer post after page 1 was fetched
    const p4 = (await freePost(alice, 'Bài 4 mới')).body.data.id;
    expect(p4).toBeGreaterThan(p3);

    const page2 = await as(
      alice,
      'get',
      `/api/v1/posts?authorId=${alice}&page=2&limit=2&asOf=${encodeURIComponent(page1.body.meta.asOf)}`,
    );
    expect(page2.status).toBe(200);
    expect(page2.body.data).toHaveLength(1);
    const seen = [...page1.body.data, ...page2.body.data].map((p: { id: number }) => p.id);
    expect(new Set(seen)).toEqual(new Set([p1, p2, p3]));
    expect(seen).not.toContain(p4);
  });

  it('returns an empty page when viewing a blocked author in either direction', async () => {
    await freePost(alice, 'Bài của Alice');
    await freePost(bob, 'Bài của Bob');
    expect((await as(bob, 'post', '/api/v1/blocks').send({ playerId: alice })).status).toBe(204);

    const bobViewsAlice = await as(bob, 'get', `/api/v1/posts?authorId=${alice}`);
    expect(bobViewsAlice.status).toBe(200);
    expect(bobViewsAlice.body.data).toEqual([]);
    expect(bobViewsAlice.body.meta.total).toBe(0);

    const aliceViewsBob = await as(alice, 'get', `/api/v1/posts?authorId=${bob}`);
    expect(aliceViewsBob.status).toBe(200);
    expect(aliceViewsBob.body.data).toEqual([]);
    expect(aliceViewsBob.body.meta.total).toBe(0);
  });

  it('rejects authorId combined with MATCH_FINDING or matchmaking-only filters, and forbids non-PLAYER', async () => {
    expect((await as(alice, 'get', `/api/v1/posts?authorId=${alice}&type=MATCH_FINDING`)).status).toBe(400);
    expect((await as(alice, 'get', `/api/v1/posts?authorId=${alice}&matchType=DOUBLES`)).status).toBe(400);
    expect((await as(alice, 'get', `/api/v1/posts?authorId=${alice}&sort=upcoming`)).status).toBe(400);
    expect((await as(adminId, 'get', `/api/v1/posts?authorId=${alice}`)).status).toBe(403);
  });
});
