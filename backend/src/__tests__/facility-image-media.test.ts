import { describe, expect, it, beforeEach } from 'vitest';
import express from 'express';
import request from 'supertest';
import sharp from 'sharp';
import { app } from '../app';
import { db, facilities, facilityImages, courtOwnerReviews } from '../db';
import { privateMediaService } from '../services/media/PrivateMediaService';
import { makeThumbnail, MEDIA_THUMBNAIL_MAX_SIDE } from '../validation/media-images';
import { parsePrivateImages } from '../middleware/private-image-upload.middleware';
import { errorHandler } from '../middleware/error.middleware';
import { createTestUser } from './test-helpers';

/** Plan 20 F2: facility photo pipeline (thumbnails, per-context limits) and the facility-image media resolver. */
const FACILITY = { invalidImageCode: 'FACILITY_IMAGE_INVALID', maxCount: 10, invalidMessage: 'Ảnh cơ sở không hợp lệ.' };

const jpeg = (width: number, height: number, background = '#0a0') =>
  sharp({ create: { width, height, channels: 3, background } }).jpeg().toBuffer();

async function storeWithThumbs(ownerId: number, buffers: Buffer[]) {
  return privateMediaService.transaction(tx => privateMediaService.storeImagesWithThumbnails(
    buffers.map(buffer => ({ buffer, mimetype: 'image/jpeg' })), ownerId, tx, FACILITY));
}

async function facility(ownerId: number, status = 'ACTIVE') {
  const [row] = await db.insert(facilities).values({
    ownerId, name: 'CLB Media Test', phone: '0908123456', status, address: '1 Test', ward: 'W', district: 'D', city: 'C',
    openingTime: '06:00:00', closingTime: '22:00:00',
  }).returning();
  return row.id;
}

describe('facility photo pipeline (plan 20 F2)', () => {
  it('downscales to at most 800 px on the longest side and never enlarges', async () => {
    const big = await makeThumbnail({ bytes: await jpeg(2000, 1000), mimeType: 'image/jpeg' });
    expect(await sharp(big.bytes).metadata()).toMatchObject({ width: MEDIA_THUMBNAIL_MAX_SIDE, height: 400, format: 'jpeg' });
    const small = await makeThumbnail({ bytes: await jpeg(300, 200), mimeType: 'image/jpeg' });
    expect(await sharp(small.bytes).metadata()).toMatchObject({ width: 300, height: 200 });
  });

  it('stores each image with a thumbnail, in input order', async () => {
    const owner = await createTestUser({ role: 'COURT_OWNER' });
    const stored = await storeWithThumbs(owner.id, [await jpeg(1600, 900, '#a00'), await jpeg(900, 1600, '#00a')]);
    expect(stored).toHaveLength(2);
    for (const pair of stored) {
      expect(pair.original.id).not.toBe(pair.thumb.id);
      expect(pair.thumb.byteSize).toBeLessThan(pair.original.byteSize);
    }
  });

  it('accepts up to the facility limit of 10 and rejects 11 with the facility code', async () => {
    const owner = await createTestUser({ role: 'COURT_OWNER' });
    const one = await jpeg(40, 30);
    expect(await storeWithThumbs(owner.id, Array(10).fill(one))).toHaveLength(10);
    await expect(storeWithThumbs(owner.id, Array(11).fill(one))).rejects.toMatchObject({ code: 'FACILITY_IMAGE_INVALID', message: 'Ảnh cơ sở không hợp lệ.' });
  });

  it('keeps the post default of 4 images when no limit is given', async () => {
    const owner = await createTestUser();
    const one = await jpeg(20, 20);
    await expect(privateMediaService.transaction(tx => privateMediaService.storeImages(
      Array(5).fill(0).map(() => ({ buffer: one, mimetype: 'image/jpeg' })), owner.id, tx, { invalidImageCode: 'SOCIAL_IMAGE_INVALID' })))
      .rejects.toMatchObject({ code: 'SOCIAL_IMAGE_INVALID', message: expect.stringContaining('tối đa 4 ảnh') });
  });

  it('multipart parsing honours a per-route limit and message', async () => {
    const route = express();
    route.post('/up', parsePrivateImages('images', 'FACILITY_IMAGE_INVALID', 'payload', 'FACILITY_IMAGE_LIMIT',
      { maxCount: 10, limitMessage: 'Mỗi cơ sở tối đa 10 ảnh.' }), (req, res) => {
      res.json({ count: ((req.files as Record<string, unknown[]>)?.images ?? []).length });
    });
    route.use(errorHandler);
    const one = await jpeg(10, 10);
    const send = (count: number) => {
      let req = request(route).post('/up');
      for (let index = 0; index < count; index++) req = req.attach('images', one, `p${index}.jpg`);
      return req;
    };
    expect((await send(10)).body).toEqual({ count: 10 });
    const tooMany = await send(11);
    expect(tooMany.status).toBe(400);
    expect(JSON.stringify(tooMany.body)).toContain('FACILITY_IMAGE_LIMIT');
    expect(JSON.stringify(tooMany.body)).toContain('Mỗi cơ sở tối đa 10 ảnh.');
  });
});

describe('GET /api/v1/media/:id for facility photos (plan 20 F2)', () => {
  let owner: number; let otherOwner: number; let player: number; let admin: number;
  const get = (id: number, userId: number) => request(app).get(`/api/v1/media/${id}`).set('x-user-id', String(userId));

  beforeEach(async () => {
    owner = (await createTestUser({ role: 'COURT_OWNER' })).id;
    otherOwner = (await createTestUser({ role: 'COURT_OWNER' })).id;
    player = (await createTestUser()).id;
    admin = (await createTestUser({ role: 'ADMIN' })).id;
  });

  async function shown(status: string) {
    const facilityId = await facility(owner, status);
    const [pair] = await storeWithThumbs(owner, [await jpeg(1200, 800)]);
    await db.insert(facilityImages).values({ facilityId, mediaId: pair.original.id, thumbMediaId: pair.thumb.id, position: 1 });
    return { facilityId, pair };
  }

  it('serves the photo and thumbnail of an ACTIVE facility to any signed-in user', async () => {
    const { pair } = await shown('ACTIVE');
    for (const id of [pair.original.id, pair.thumb.id]) {
      expect((await get(id, player)).status).toBe(200);
      expect((await get(id, otherOwner)).status).toBe(200);
    }
    expect((await request(app).get(`/api/v1/media/${pair.thumb.id}`)).status).toBe(401);
  });

  it('limits photos of a facility that is not ACTIVE to its owner and Admins', async () => {
    const { pair } = await shown('PENDING_APPROVAL');
    expect((await get(pair.thumb.id, player)).status).toBe(404);
    expect((await get(pair.thumb.id, otherOwner)).status).toBe(404);
    expect((await get(pair.thumb.id, owner)).status).toBe(200);
    expect((await get(pair.thumb.id, admin)).status).toBe(200);
  });

  it('limits photos proposed in an IMAGE_CHANGE review to the owner and Admins', async () => {
    const facilityId = await facility(owner, 'ACTIVE');
    const [pair] = await storeWithThumbs(owner, [await jpeg(1200, 800)]);
    await db.insert(courtOwnerReviews).values({
      facilityId, kind: 'IMAGE_CHANGE', status: 'PENDING', submittedBy: owner,
      submittedValues: { images: [{ mediaId: pair.original.id, thumbMediaId: pair.thumb.id }] },
    });
    for (const id of [pair.original.id, pair.thumb.id]) {
      expect((await get(id, player)).status).toBe(404);
      expect((await get(id, otherOwner)).status).toBe(404);
      expect((await get(id, owner)).status).toBe(200);
      expect((await get(id, admin)).status).toBe(200);
    }
  });
});
