import { beforeEach, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import { db, pool, posts, matchmakingRequests, mediaFiles, postVideos, postComments, commentReactions } from '../db';
import { freePost, matchFindingPost, player, setConfig } from './social-fixture';
import { modernSession } from './matchmaking-v2-fixture';
import { applyMatchmakingCleanup, planMatchmakingCleanup } from '../scripts/matchmaking-cleanup';

const target = { host: 'localhost', port: '5433', database: 'badminton_test' };
const cutoff = () => new Date(Date.now() + 1000).toISOString();

async function video(ownerId: number, postId: number, detached = false) {
  const [media] = await db.insert(mediaFiles).values({ ownerId, kind: 'VIDEO', mimeType: 'video/mp4', byteSize: 1, sha256: 'a'.repeat(64), storageKey: `cleanup-test/${randomUUID()}` }).returning();
  await db.insert(postVideos).values({ postId, mediaId: media.id, position: 1, detachedAt: detached ? new Date() : null });
  return media.id;
}

async function reaction(authorId: number, postId: number, variant: 'normal' | 'deleted' | 'reply' = 'normal') {
  const [root] = await db.insert(postComments).values({ authorId, postId, body: 'Bình luận thử', creationHash: 'b'.repeat(64), deletedAt: variant === 'deleted' ? new Date() : null }).returning();
  const comment = variant === 'reply' ? (await db.insert(postComments).values({ authorId, postId, body: 'Trả lời thử', creationHash: 'c'.repeat(64), replyToId: root.id }).returning())[0] : root;
  await db.insert(commentReactions).values({ commentId: comment.id, userId: authorId, type: 'LIKE' });
  return comment.id;
}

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

  it.each([false, true])('blocks video references while preserving media rows and links, detached=%s', async detached => {
    const host = await player(), old = await matchFindingPost(host);
    const mediaId = await video(host, old.postId, detached);
    const client = await pool.connect();
    try {
      const plan = await planMatchmakingCleanup(client, target, cutoff());
      expect(plan.eligible).toEqual([]);
      expect(plan.blocked).toEqual([{ requestId: old.requestId, reasons: ['Có video hoặc liên kết video lịch sử cần giữ'] }]);
      await client.query('BEGIN'); expect(await applyMatchmakingCleanup(client, plan, target)).toBe(0); await client.query('COMMIT');
      expect((await db.select().from(mediaFiles)).map(row => row.id)).toEqual([mediaId]);
      expect(await db.select().from(postVideos)).toHaveLength(1);
      expect(await db.select().from(matchmakingRequests)).toHaveLength(1);
    } finally { await client.query('ROLLBACK'); client.release(); }
  });

  it.each(['normal', 'deleted', 'reply'] as const)('blocks reactions on %s comments, preserving comments and reactions', async variant => {
    const host = await player(), old = await matchFindingPost(host);
    const commentId = await reaction(host, old.postId, variant);
    const client = await pool.connect();
    try {
      const before = await db.select().from(postComments).orderBy(postComments.id);
      const plan = await planMatchmakingCleanup(client, target, cutoff());
      expect(plan.eligible).toEqual([]);
      expect(plan.blocked).toEqual([{ requestId: old.requestId, reasons: ['Có cảm xúc bình luận cần giữ'] }]);
      await client.query('BEGIN'); expect(await applyMatchmakingCleanup(client, plan, target)).toBe(0); await client.query('COMMIT');
      expect(await db.select().from(postComments).orderBy(postComments.id)).toEqual(before);
      expect((await db.select().from(commentReactions)).map(row => row.commentId)).toEqual([commentId]);
      expect(await db.select().from(matchmakingRequests)).toHaveLength(1);
    } finally { await client.query('ROLLBACK'); client.release(); }
  });

  it.each(['video', 'reaction'] as const)('rejects the whole manifest when %s appears after preview, before any deletion', async kind => {
    const host = await player(), old = await matchFindingPost(host), other = await matchFindingPost(await player());
    const client = await pool.connect();
    try {
      const plan = await planMatchmakingCleanup(client, target, cutoff());
      expect(plan.eligible.map(row => row.requestId)).toEqual([old.requestId, other.requestId]);
      if (kind === 'video') await video(host, old.postId); else await reaction(host, old.postId);
      await client.query('BEGIN');
      await expect(applyMatchmakingCleanup(client, plan, target)).rejects.toThrow('Dữ liệu hoặc phụ thuộc đã đổi');
      await client.query('ROLLBACK');
      expect((await db.select().from(matchmakingRequests).orderBy(matchmakingRequests.id)).map(row => row.id)).toEqual([old.requestId, other.requestId]);
      expect(await db.select().from(posts)).toHaveLength(2);
      expect(await db.select().from(postVideos)).toHaveLength(kind === 'video' ? 1 : 0);
      expect(await db.select().from(commentReactions)).toHaveLength(kind === 'reaction' ? 1 : 0);
    } finally { await client.query('ROLLBACK'); client.release(); }
  });

  it('deletes only eligible sessions while retaining blocked sessions and Community media/reactions', async () => {
    const host = await player(), clean = await matchFindingPost(host), community = await freePost(host);
    const videoHost = await player(), withVideo = await matchFindingPost(videoHost);
    const reactionHost = await player(), withReaction = await matchFindingPost(reactionHost);
    await video(videoHost, withVideo.postId); await reaction(reactionHost, withReaction.postId);
    await video(host, community.body.data.id); await reaction(host, community.body.data.id);
    const before = {
      media: await db.select().from(mediaFiles).orderBy(mediaFiles.id), videos: await db.select().from(postVideos).orderBy(postVideos.id),
      comments: await db.select().from(postComments).orderBy(postComments.id), reactions: await db.select().from(commentReactions).orderBy(commentReactions.commentId),
    };
    const client = await pool.connect();
    try {
      const plan = await planMatchmakingCleanup(client, target, cutoff());
      expect(plan.eligible.map(row => row.requestId)).toEqual([clean.requestId]); expect(plan.blocked).toHaveLength(2);
      await client.query('BEGIN'); expect(await applyMatchmakingCleanup(client, plan, target)).toBe(1); await client.query('COMMIT');
      expect((await db.select().from(posts).orderBy(posts.id)).map(row => row.id)).toEqual([community.body.data.id, withVideo.postId, withReaction.postId]);
      expect(await db.select().from(mediaFiles).orderBy(mediaFiles.id)).toEqual(before.media);
      expect(await db.select().from(postVideos).orderBy(postVideos.id)).toEqual(before.videos);
      expect(await db.select().from(postComments).orderBy(postComments.id)).toEqual(before.comments);
      expect(await db.select().from(commentReactions).orderBy(commentReactions.commentId)).toEqual(before.reactions);
    } finally { await client.query('ROLLBACK'); client.release(); }
  });
});
