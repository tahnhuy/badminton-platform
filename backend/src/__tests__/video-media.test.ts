import { beforeAll, beforeEach, afterAll, describe, expect, it } from 'vitest';
import { execFileSync } from 'child_process';
import { mkdtempSync, readFileSync, rmSync, readdirSync } from 'fs';
import { tmpdir } from 'os';
import path from 'path';
import { randomUUID } from 'crypto';
import request from 'supertest';
import { eq } from 'drizzle-orm';
import { app } from '../app';
import { db, mediaFiles } from '../db';
import { createTestUser } from './test-helpers';
import { as, player, png, setConfig } from './social-fixture';
import { modernDraft } from './matchmaking-v2-fixture';
import { privateMediaService } from '../services/media/PrivateMediaService';

const fixture = mkdtempSync(path.join(tmpdir(), 'video-fixture-'));
const file = path.join(fixture, 'clip.mp4');
const post = (owner: number, count = 1, payload: Record<string, unknown> = {}) => {
  let req = as(owner, 'post', '/api/v1/posts').field('payload', JSON.stringify({ type: 'FREE', body: '', clientRequestId: randomUUID(), ...payload }));
  for (let i = 0; i < count; i++) req = req.attach('videos', file, { contentType: 'video/mp4' });
  return req;
};
beforeAll(() => {
  execFileSync(process.env.FFMPEG_PATH || 'ffmpeg', ['-nostdin', '-v', 'error', '-f', 'lavfi', '-i', 'color=c=green:s=64x48:r=2', '-t', '1', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-threads', '1', '-y', file]);
});
afterAll(() => rmSync(fixture, { recursive: true, force: true }));
beforeEach(async () => {
  for (const [key, value] of Object.entries({ SOCIAL_FEED_ENABLED: 'true', MATCHMAKING_ENABLED: 'true', MESSAGING_ENABLED: 'true', MEDIA_VIDEO_UPLOAD_ENABLED: 'true', MEDIA_VIDEO_MAX_MB: '100', MEDIA_VIDEO_MAX_COUNT: '2', MEDIA_VIDEO_MAX_MINUTES: '5' })) await setConfig(key, value);
});

describe('private video uploads and shared Admin policy', () => {
  it('publishes two identical clips as separate media, supports range/HEAD/poster and preserves video on text edit while disabled', async () => {
    const owner = await player();
    const created = await post(owner, 2);
    expect(created.status, JSON.stringify(created.body)).toBe(201);
    const data = created.body.data;
    expect(data.images).toEqual([]); expect(data.videos).toHaveLength(2);
    expect(new Set(data.videos.map((v: {id: number}) => v.id)).size).toBe(2);
    const video = data.videos[0];
    expect(video).toMatchObject({ durationSeconds: 1, width: 64, height: 48 });
    const range = await as(owner, 'get', video.url).set('Range', 'bytes=0-15');
    expect(range.status).toBe(206); expect(range.headers['content-length']).toBe('16');
    expect(range.headers['content-range']).toMatch(/^bytes 0-15\/\d+$/);
    const head = await request(app).head(video.url).set('x-user-id', String(owner));
    expect(head.status).toBe(200); expect(head.headers['accept-ranges']).toBe('bytes');
    const poster = await as(owner, 'get', video.posterUrl);
    expect(poster.status).toBe(200); expect(poster.headers['content-type']).toContain('image/jpeg');
    expect((await as(owner, 'get', video.url).set('Range', 'bytes=999999999-')).status).toBe(416);
    expect((await request(app).get(video.url)).status).toBe(401);
    await setConfig('MEDIA_VIDEO_UPLOAD_ENABLED', 'false');
    const retained = await as(owner, 'patch', `/api/v1/posts/${data.id}`).send({ body: '', keepVideoIds: data.videos.map((v: {id: number}) => v.id).reverse() });
    expect(retained.status, JSON.stringify(retained.body)).toBe(200);
    expect(retained.body.data.videos.map((v: {id: number}) => v.id)).toEqual(data.videos.map((v: {id: number}) => v.id).reverse());
    const emptied = await as(owner, 'patch', `/api/v1/posts/${data.id}`).send({ body: '', keepVideoIds: [] });
    expect(emptied.status).toBe(400);
    expect((await as(owner, 'get', video.url)).status).toBe(200);
    expect((await post(owner)).body.error.code).toBe('MEDIA_VIDEO_DISABLED');
    const edited = await as(owner, 'patch', `/api/v1/posts/${data.id}`).send({ body: 'Đã sửa', keepVideoIds: data.videos.map((v: {id: number}) => v.id) });
    expect(edited.status, JSON.stringify(edited.body)).toBe(200); expect(edited.body.data.videos).toHaveLength(2);
    await as(owner, 'delete', `/api/v1/posts/${data.id}`);
    expect((await as(owner, 'get', video.url)).status).toBe(404);
    expect((await as(owner, 'get', video.posterUrl)).status).toBe(404);
  });

  it('applies count changes, allows mixed image+video posts, rejects fake uploads, and leaves images usable while disabled', async () => {
    const owner = await player();
    const policy = await as(owner, 'get', '/api/v1/media/video-settings');
    expect(policy.status).toBe(200); expect(policy.body.data).toEqual({ enabled: true, maxMb: 100, maxCount: 2, maxMinutes: 5 });
    await setConfig('MEDIA_VIDEO_MAX_COUNT', '1');
    expect((await post(owner, 2)).body.error.code).toBe('MEDIA_VIDEO_LIMIT');
    const mixed = await post(owner).attach('images', await png(), { filename: 'image.png', contentType: 'image/png' });
    expect(mixed.status, JSON.stringify(mixed.body)).toBe(201);
    expect(mixed.body.data.images).toHaveLength(1);
    expect(mixed.body.data.videos).toHaveLength(1);
    const fake = await as(owner, 'post', '/api/v1/posts').field('payload', JSON.stringify({ type: 'FREE', clientRequestId: randomUUID() })).attach('videos', Buffer.from('not a movie'), { filename: 'fake.mp4', contentType: 'video/mp4' });
    expect(fake.body.error.code).toBe('MEDIA_VIDEO_INVALID');
    const background = await post(owner, 1, { body: 'Nền', background: 'forest' });
    expect(background.status).toBe(400);
    await setConfig('MEDIA_VIDEO_UPLOAD_ENABLED', 'false');
    const image = await as(owner, 'post', '/api/v1/posts').field('payload', JSON.stringify({ type: 'FREE', clientRequestId: randomUUID() })).attach('images', await png(), { filename: 'image.png', contentType: 'image/png' });
    expect(image.status).toBe(201);
  });

  it('supports recruitment video and protects private drafts', async () => {
    const owner = await player(); const other = await player();
    const created = await post(owner, 1, { type: 'MATCH_FINDING', recruitment: await modernDraft(), publish: false });
    expect(created.status, JSON.stringify(created.body)).toBe(201);
    const video = created.body.data.videos[0];
    expect((await as(other, 'get', video.url)).status).toBe(404);
    expect((await as(owner, 'get', video.url)).status).toBe(200);
    await setConfig('MEDIA_VIDEO_UPLOAD_ENABLED', 'false');
    expect((await post(owner, 1, { type: 'MATCH_FINDING', recruitment: await modernDraft(), publish: true })).body.error.code).toBe('MEDIA_VIDEO_DISABLED');
  });

  it('sends video-only chat, replays once, streams privately and denies playback after recall', async () => {
    const sender = await player(); const recipient = await player(); const outsider = await player();
    const conversation = await as(sender, 'post', '/api/v1/conversations/direct').send({ playerId: recipient });
    expect(conversation.status, JSON.stringify(conversation.body)).toBeLessThan(300);
    const id = conversation.body.data.id;
    const payload = { text: null, clientMessageId: randomUUID() };
    const send = () => as(sender, 'post', `/api/v1/conversations/${id}/messages`).field('payload', JSON.stringify(payload)).attach('videos', file, { contentType: 'video/mp4' });
    const created = await send(); expect(created.status, JSON.stringify(created.body)).toBe(201);
    const video = created.body.data.attachments[0]; expect(video.kind).toBe('VIDEO');
    const reply = await as(recipient, 'post', `/api/v1/conversations/${id}/messages`).send({ text: 'Video đẹp', parentId: created.body.data.id, clientMessageId: randomUUID() });
    expect(reply.body.data.parentMessage.attachmentKind).toBe('VIDEO');
    const replay = await send(); expect(replay.status).toBe(200); expect(replay.body.data.id).toBe(created.body.data.id);
    expect((await as(recipient, 'get', video.url).set('Range', 'bytes=-10')).status).toBe(206);
    expect((await as(outsider, 'get', video.url)).status).toBe(404);
    expect((await as(recipient, 'get', video.posterUrl)).status).toBe(200);
    await setConfig('MEDIA_VIDEO_UPLOAD_ENABLED', 'false');
    expect((await send()).body.error.code).toBe('MEDIA_VIDEO_DISABLED');
    expect((await as(recipient, 'get', video.url)).status).toBe(200);
    const recall = await as(sender, 'delete', `/api/v1/messages/${created.body.data.id}`);
    expect(recall.status, JSON.stringify(recall.body)).toBeLessThan(300);
    expect((await as(recipient, 'get', video.url)).status).toBe(404);
    expect((await as(recipient, 'get', video.posterUrl)).status).toBe(404);
  });

  it('keeps poster files referenced by media during garbage collection', async () => {
    const owner = await player(); const created = await post(owner);
    const [media] = await db.select().from(mediaFiles).where(eq(mediaFiles.id, created.body.data.videos[0].id));
    expect(readFileSync(privateMediaService.storage.pathFor(media.posterStorageKey!)).length).toBeGreaterThan(0);
    await privateMediaService.sweep(Date.now() + 2 * 3600000);
    expect(readdirSync(path.join(privateMediaService.storage.root, 'media'))).toContain(media.posterStorageKey);
  });
});


it('Admin changes all shared limits and non-Admin cannot change the video toggle', async () => {
  const admin = await createTestUser({ role: 'ADMIN' }); const owner = await player();
  for (const [key, value] of Object.entries({ MEDIA_VIDEO_MAX_MB: 150, MEDIA_VIDEO_MAX_COUNT: 3, MEDIA_VIDEO_MAX_MINUTES: 10, MEDIA_VIDEO_UPLOAD_ENABLED: false })) {
    const updated = await as(admin.id, 'patch', `/api/v1/admin/configs/${key}`).send({ value });
    expect(updated.status, JSON.stringify(updated.body)).toBe(200);
  }
  expect((await as(owner, 'get', '/api/v1/media/video-settings')).body.data).toEqual({ enabled: false, maxMb: 150, maxCount: 3, maxMinutes: 10 });
  expect((await as(owner, 'patch', '/api/v1/admin/configs/MEDIA_VIDEO_UPLOAD_ENABLED').send({ value: true })).status).toBe(403);
});

it('rejects oversized, overlong and unsupported-codec videos and cleans staged files', async () => {
  const owner = await player();
  await setConfig('MEDIA_VIDEO_MAX_MB', '1');
  const large = await as(owner, 'post', '/api/v1/posts').field('payload', JSON.stringify({ type: 'FREE', clientRequestId: randomUUID() }))
    .attach('videos', Buffer.alloc(1024 * 1024 + 1), { filename: 'large.mp4', contentType: 'video/mp4' });
  expect(large.status).toBe(400); expect(large.body.error.code).toBe('MEDIA_VIDEO_INVALID');
  const long = path.join(fixture, 'long.mp4');
  execFileSync(process.env.FFMPEG_PATH || 'ffmpeg', ['-nostdin', '-v', 'error', '-f', 'lavfi', '-i', 'color=s=64x48:r=1', '-t', '61', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-threads', '1', '-y', long]);
  await setConfig('MEDIA_VIDEO_MAX_MINUTES', '1');
  const tooLong = await as(owner, 'post', '/api/v1/posts').field('payload', JSON.stringify({ type: 'FREE', clientRequestId: randomUUID() })).attach('videos', long, { contentType: 'video/mp4' });
  expect(tooLong.body.error.code).toBe('MEDIA_VIDEO_INVALID');
  const wrong = path.join(fixture, 'mpeg4.mp4');
  execFileSync(process.env.FFMPEG_PATH || 'ffmpeg', ['-nostdin', '-v', 'error', '-i', file, '-c:v', 'mpeg4', '-threads', '1', '-y', wrong]);
  const codec = await as(owner, 'post', '/api/v1/posts').field('payload', JSON.stringify({ type: 'FREE', clientRequestId: randomUUID() })).attach('videos', wrong, { contentType: 'video/mp4' });
  expect(codec.body.error.code).toBe('MEDIA_VIDEO_INVALID');
});

it('removes video and poster files when recruitment creation rolls back', async () => {
  const owner = await player();
  const before = readdirSync(path.join(privateMediaService.storage.root, 'media')).sort();
  const created = await post(owner, 1, { type: 'MATCH_FINDING', recruitment: await modernDraft({ startAt: '2020-01-01T12:00:00+07:00' }), publish: true });
  expect(created.status).toBe(400);
  expect(readdirSync(path.join(privateMediaService.storage.root, 'media')).sort()).toEqual(before);
});


it('retains reported video/poster for Admin evidence after the post is deleted', async () => {
  const owner = await player(); const reporter = await player(); const admin = await createTestUser({ role: 'ADMIN' });
  const created = await post(owner); const video = created.body.data.videos[0];
  const report = await as(reporter, 'post', '/api/v1/reports').send({ targetType: 'POST', targetId: created.body.data.id, reasonCode: 'SPAM' });
  expect(report.status, JSON.stringify(report.body)).toBe(201);
  const detail = await as(admin.id, 'get', `/api/v1/admin/reports/${report.body.data.id}`);
  expect(detail.status, JSON.stringify(detail.body)).toBe(200);
  expect(detail.body.data.evidence.media).toEqual(expect.arrayContaining([expect.objectContaining({ kind: 'VIDEO', mediaId: String(video.id) })]));
  await as(owner, 'delete', `/api/v1/posts/${created.body.data.id}`);
  expect((await as(reporter, 'get', video.url)).status).toBe(404);
  expect((await as(admin.id, 'get', video.url).set('Range', 'bytes=0-15')).status).toBe(206);
  expect((await as(admin.id, 'get', video.posterUrl)).status).toBe(200);
});

it('revokes group video and poster access when the recipient is removed', async () => {
  const owner = await player(); const recipient = await player(); const third = await player();
  const group = await as(owner, 'post', '/api/v1/conversations/group').send({ title: 'Nhóm video', memberIds: [recipient, third] });
  expect(group.status, JSON.stringify(group.body)).toBeLessThan(300);
  const id = group.body.data.id;
  const created = await as(owner, 'post', `/api/v1/conversations/${id}/messages`).field('payload', JSON.stringify({ clientMessageId: randomUUID() })).attach('videos', file, { contentType: 'video/mp4' });
  expect(created.status, JSON.stringify(created.body)).toBe(201);
  const video = created.body.data.attachments[0];
  expect((await as(recipient, 'get', video.url)).status).toBe(200);
  const removed = await as(owner, 'delete', `/api/v1/conversations/${id}/members/${recipient}`);
  expect(removed.status, JSON.stringify(removed.body)).toBeLessThan(300);
  expect((await as(recipient, 'get', video.url).set('Range', 'bytes=0-15')).status).toBe(404);
  expect((await as(recipient, 'get', video.posterUrl)).status).toBe(404);
});
