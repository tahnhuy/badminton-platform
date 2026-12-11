import { beforeEach, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { db, pool, posts, matchmakingRequests } from '../db';
import { freePost, matchFindingPost, player, setConfig } from './social-fixture';
import { modernSession } from './matchmaking-v2-fixture';
import { applyMatchmakingCleanup, planMatchmakingCleanup } from '../scripts/matchmaking-cleanup';

const target = { host: 'localhost', port: '5433', database: 'badminton_test' };
const cutoff = () => new Date(Date.now() + 1000).toISOString();
describe('Selective legacy recruitment cleanup (MM-42)', () => {
  beforeEach(async () => { await setConfig('MATCHMAKING_ENABLED', 'true'); await setConfig('SOCIAL_ENABLED', 'true'); });
  it('previews without mutations and removes only the approved legacy set, preserving Community and new sessions', async () => {
    const host = await player(); const community = await freePost(host); const old = await matchFindingPost(host); const modern = await modernSession();
    const client = await pool.connect();
    try {
      const plan = await planMatchmakingCleanup(client, target, cutoff());
      expect(plan.eligible.map(r => r.requestId)).toEqual([old.requestId]);
      expect(await db.select().from(matchmakingRequests)).toHaveLength(2);
      await client.query('BEGIN');
      expect(await applyMatchmakingCleanup(client, plan, target)).toBe(1); await client.query('COMMIT');
      expect((await db.select().from(matchmakingRequests)).map(r => r.id)).toEqual([modern.requestId]);
      expect((await db.select().from(posts)).map(p => p.id).sort()).toEqual([community.body.data.id, modern.postId].sort());
      await client.query('BEGIN'); expect(await applyMatchmakingCleanup(client, plan, target)).toBe(0); await client.query('COMMIT');
    } finally { await client.query('ROLLBACK'); client.release(); }
  });
  it('refuses changed data and another database instead of expanding the approved deletion', async () => {
    const old = await matchFindingPost(await player()); const client = await pool.connect();
    try {
      const plan = await planMatchmakingCleanup(client, target, cutoff());
      await db.update(posts).set({ body: 'Edited since preview' }).where(eq(posts.id, old.postId));
      await client.query('BEGIN'); await expect(applyMatchmakingCleanup(client, plan, target)).rejects.toThrow('đã đổi'); await client.query('ROLLBACK');
      await expect(applyMatchmakingCleanup(client, plan, { ...target, database: 'another' })).rejects.toThrow('không thuộc');
      expect(await db.select().from(matchmakingRequests)).toHaveLength(1);
    } finally { await client.query('ROLLBACK'); client.release(); }
  });
});
