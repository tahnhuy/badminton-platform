import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { eq } from 'drizzle-orm';
import { app } from '../app';
import { db, facilities, courtOwnerReviews } from '../db';
import { createTestUser, testFacilityPhotos } from './test-helpers';

/** Plan 20 F3: facility photos, amenities and rules through the Owner and Admin APIs. */
const body = { name: 'CLB Ảnh API', phone: '0900000000', address: '1 Test', district: '', city: '01', ward: '00004', openingTime: '06:00', closingTime: '23:00' };

function multipart(userId: number, method: 'post' | 'put', url: string, payload: unknown, photos: { buffer: Buffer; mimetype: string }[]) {
  let req = request(app)[method](url).set('x-user-id', String(userId)).field('payload', JSON.stringify(payload));
  photos.forEach((photo, index) => { req = req.attach('images', photo.buffer, { filename: `p${index}.jpg`, contentType: photo.mimetype }); });
  return req;
}
const api = (userId: number, method: 'get' | 'post' | 'put' | 'delete', url: string) => request(app)[method](url).set('x-user-id', String(userId));

async function ownerWithActiveFacility(photoCount = 3) {
  const owner = await createTestUser({ role: 'COURT_OWNER' });
  const admin = await createTestUser({ role: 'ADMIN' });
  const created = await multipart(owner.id, 'post', '/api/v1/owner/facilities', body, await testFacilityPhotos(photoCount));
  expect(created.status).toBe(201);
  await db.update(facilities).set({ status: 'ACTIVE' }).where(eq(facilities.id, created.body.data.id));
  return { owner, admin, facility: created.body.data as { id: number; images: { id: number; position: number; url: string; thumbUrl: string }[] } };
}

describe('Owner facility creation with photos (plan 20)', () => {
  it('creates a facility with 3–10 photos, the first as cover, and carries them in the onboarding review', async () => {
    const owner = await createTestUser({ role: 'COURT_OWNER' });
    const created = await multipart(owner.id, 'post', '/api/v1/owner/facilities', { ...body, amenities: ['PARKING', 'WIFI'], rules: 'Mang giày thể thao.' }, await testFacilityPhotos(4));
    expect(created.status).toBe(201);
    const data = created.body.data;
    expect(data).toMatchObject({ status: 'PENDING_APPROVAL', amenities: ['PARKING', 'WIFI'], rules: 'Mang giày thể thao.' });
    expect(data.images.map((image: { position: number }) => image.position)).toEqual([1, 2, 3, 4]);
    expect(data.images[0].url).toMatch(/^\/api\/v1\/media\/\d+$/);
    expect(data.images[0].thumbUrl).not.toBe(data.images[0].url);
    const [review] = await db.select().from(courtOwnerReviews).where(eq(courtOwnerReviews.facilityId, data.id));
    expect((review.submittedValues as { images: unknown[] }).images).toHaveLength(4);
    // The owner sees the photos of the pending facility; another owner does not.
    expect((await api(owner.id, 'get', data.images[0].thumbUrl)).status).toBe(200);
    const other = await createTestUser({ role: 'COURT_OWNER' });
    expect((await api(other.id, 'get', data.images[0].thumbUrl)).status).toBe(404);
    const detail = await api(owner.id, 'get', `/api/v1/owner/facilities/${data.id}`);
    expect(detail.body.data).toMatchObject({ pendingImageChange: null, lastImageRejection: null });
    expect(detail.body.data.images).toHaveLength(4);
  });

  it('rejects fewer than 3 or more than 10 photos, JSON without photos and an unknown amenity', async () => {
    const owner = await createTestUser({ role: 'COURT_OWNER' });
    const code = (res: request.Response) => JSON.stringify(res.body);
    const two = await multipart(owner.id, 'post', '/api/v1/owner/facilities', body, await testFacilityPhotos(2));
    expect(two.status).toBe(400); expect(code(two)).toContain('FACILITY_IMAGES_REQUIRED');
    const eleven = await multipart(owner.id, 'post', '/api/v1/owner/facilities', body, await testFacilityPhotos(11));
    expect(eleven.status).toBe(400); expect(code(eleven)).toContain('FACILITY_IMAGE_LIMIT');
    const json = await api(owner.id, 'post', '/api/v1/owner/facilities').send(body);
    expect(json.status).toBe(400); expect(code(json)).toContain('FACILITY_IMAGES_REQUIRED');
    const amenity = await multipart(owner.id, 'post', '/api/v1/owner/facilities', { ...body, amenities: ['POOL'] }, await testFacilityPhotos(3));
    expect(amenity.status).toBe(400);
    expect((await db.select().from(facilities).where(eq(facilities.ownerId, owner.id)))).toHaveLength(0);
  });

  it('lets an approved facility change amenities and rules immediately', async () => {
    const { owner, facility } = await ownerWithActiveFacility();
    const updated = await api(owner.id, 'put', `/api/v1/owner/facilities/${facility.id}`).send({ amenities: ['SHOWER', 'LOCKER'], rules: '  ' });
    expect(updated.status).toBe(200);
    expect(updated.body.data).toMatchObject({ amenities: ['SHOWER', 'LOCKER'], rules: null });
    expect((await api(owner.id, 'put', `/api/v1/owner/facilities/${facility.id}`).send({ amenities: ['WIFI', 'WIFI'] })).status).toBe(400);
  });

  it('replaces the photos of a rejected facility on resubmit', async () => {
    const owner = await createTestUser({ role: 'COURT_OWNER' });
    const admin = await createTestUser({ role: 'ADMIN' });
    const created = await multipart(owner.id, 'post', '/api/v1/owner/facilities', body, await testFacilityPhotos(3));
    const [review] = await db.select().from(courtOwnerReviews).where(eq(courtOwnerReviews.facilityId, created.body.data.id));
    await api(admin.id, 'post', `/api/v1/admin/facilities/${created.body.data.id}/reject`).send({ reviewId: review.id, reason: 'Ảnh mờ' });
    const resubmitted = await multipart(owner.id, 'post', `/api/v1/owner/facilities/${created.body.data.id}/resubmit`, {}, await testFacilityPhotos(5));
    expect(resubmitted.status).toBe(200);
    const detail = await api(owner.id, 'get', `/api/v1/owner/facilities/${created.body.data.id}`);
    expect(detail.body.data.images).toHaveLength(5);
    expect(detail.body.data.status).toBe('PENDING_APPROVAL');
  });
});

describe('Owner photo changes need Admin review (plan 20)', () => {
  it('keeps the approved photos live until approval; rejection keeps them and shows the reason', async () => {
    const { owner, admin, facility } = await ownerWithActiveFacility(3);
    const base = `/api/v1/owner/facilities/${facility.id}`;
    const [first, second, third] = facility.images;
    const order = [{ newIndex: 0 }, { keepImageId: second.id }, { keepImageId: first.id }, { newIndex: 1 }];

    const proposed = await multipart(owner.id, 'post', `${base}/image-changes`, { order }, await testFacilityPhotos(2));
    expect(proposed.status).toBe(201);
    expect(proposed.body.data.images).toHaveLength(4);
    const again = await multipart(owner.id, 'post', `${base}/image-changes`, { order }, await testFacilityPhotos(2));
    expect(again.status).toBe(409); expect(JSON.stringify(again.body)).toContain('REVIEW_ALREADY_PENDING');

    let detail = (await api(owner.id, 'get', base)).body.data;
    expect(detail.images.map((image: { id: number }) => image.id)).toEqual([first.id, second.id, third.id]);
    expect(detail.pendingImageChange.images).toHaveLength(4);
    // Players never see proposed photos.
    const player = await createTestUser();
    expect((await api(player.id, 'get', detail.pendingImageChange.images[0].thumbUrl)).status).toBe(404);
    expect((await api(player.id, 'get', first.thumbUrl)).status).toBe(200);

    // Withdraw, propose again, reject.
    expect((await api(owner.id, 'delete', `${base}/image-changes/pending`)).status).toBe(200);
    expect((await api(owner.id, 'get', base)).body.data.pendingImageChange).toBeNull();
    const retry = await multipart(owner.id, 'post', `${base}/image-changes`, { order }, await testFacilityPhotos(2));
    const adminBase = `/api/v1/admin/facilities/${facility.id}/image-changes/${retry.body.data.reviewId}`;
    expect((await api(admin.id, 'post', `${adminBase}/reject`).send({})).status).toBe(400);
    expect((await api(admin.id, 'post', `${adminBase}/reject`).send({ reason: 'Ảnh không phải sân' })).status).toBe(200);
    detail = (await api(owner.id, 'get', base)).body.data;
    expect(detail.images.map((image: { id: number }) => image.id)).toEqual([first.id, second.id, third.id]);
    expect(detail.lastImageRejection).toMatchObject({ reason: 'Ảnh không phải sân' });
  });

  it('approval replaces the whole set in the proposed order, first photo as cover', async () => {
    const { owner, admin, facility } = await ownerWithActiveFacility(3);
    const base = `/api/v1/owner/facilities/${facility.id}`;
    const [first, second] = facility.images;
    const proposed = await multipart(owner.id, 'post', `${base}/image-changes`, { order: [{ newIndex: 0 }, { keepImageId: second.id }, { keepImageId: first.id }] }, await testFacilityPhotos(1));
    const queue = await api(admin.id, 'get', '/api/v1/admin/facilities/reviews?status=PENDING&range=year');
    const item = queue.body.data.find((row: { id: number }) => row.id === proposed.body.data.reviewId);
    expect(item).toMatchObject({ kind: 'IMAGE_CHANGE' });
    expect(item.currentImages).toHaveLength(3);
    expect(item.proposedImages).toHaveLength(3);
    expect((await api(admin.id, 'post', `/api/v1/admin/facilities/${facility.id}/image-changes/${proposed.body.data.reviewId}/approve`).send({})).status).toBe(200);
    const detail = (await api(owner.id, 'get', base)).body.data;
    expect(detail.images).toHaveLength(3);
    expect(detail.images[0].url).toBe(proposed.body.data.images[0].url);
    expect(detail.images[1].url).toBe(second.url);
    expect(detail.images[2].url).toBe(first.url);
    expect(detail.pendingImageChange).toBeNull();
  });

  it('rejects an invalid order, a facility still in onboarding and another owner', async () => {
    const { owner, facility } = await ownerWithActiveFacility(3);
    const base = `/api/v1/owner/facilities/${facility.id}/image-changes`;
    const [first, second, third] = facility.images;
    const send = async (order: unknown[], files = 0, userId = owner.id) => multipart(userId, 'post', base.replace(String(facility.id), String(facility.id)), { order }, await testFacilityPhotos(files));
    expect((await send([{ keepImageId: first.id }, { keepImageId: second.id }])).status).toBe(400); // below 3
    expect(JSON.stringify((await send([{ keepImageId: first.id }, { keepImageId: second.id }, { keepImageId: 999999 }])).body)).toContain('FACILITY_IMAGE_ORDER_INVALID');
    expect(JSON.stringify((await send([{ keepImageId: first.id }, { keepImageId: second.id }, { keepImageId: third.id }], 1)).body)).toContain('FACILITY_IMAGE_ORDER_INVALID'); // unused upload
    expect(JSON.stringify((await send([{ keepImageId: first.id }, { keepImageId: first.id }, { keepImageId: third.id }])).body)).toContain('FACILITY_IMAGE_ORDER_INVALID');
    const other = await createTestUser({ role: 'COURT_OWNER' });
    expect((await send([{ keepImageId: first.id }, { keepImageId: second.id }, { keepImageId: third.id }], 0, other.id)).status).toBe(404);
    const pendingOwner = await createTestUser({ role: 'COURT_OWNER' });
    const pending = await multipart(pendingOwner.id, 'post', '/api/v1/owner/facilities', body, await testFacilityPhotos(3));
    const ids = pending.body.data.images.map((image: { id: number }) => ({ keepImageId: image.id }));
    const blocked = await multipart(pendingOwner.id, 'post', `/api/v1/owner/facilities/${pending.body.data.id}/image-changes`, { order: ids }, []);
    expect(blocked.status).toBe(409);
  });
});

describe('Admin facility photos, amenities and rules (plan 20)', () => {
  const adminBody = { name: 'CLB Admin Ảnh', address: '12 Đường Mẫu', city: '01', ward: '00004', ownerName: 'Chủ Sân', ownerPhone: '0900000001', ownerEmail: `owner_${Date.now()}@example.com`, courtCount: 2 };

  it('creates an Admin-entered facility only with 3–10 photos and edits amenities and rules', async () => {
    const admin = await createTestUser({ role: 'ADMIN' });
    const without = await multipart(admin.id, 'post', '/api/v1/admin/facilities', adminBody, []);
    expect(without.status).toBe(400); expect(JSON.stringify(without.body)).toContain('FACILITY_IMAGES_REQUIRED');
    const created = await multipart(admin.id, 'post', '/api/v1/admin/facilities', { ...adminBody, ownerEmail: `owner2_${Date.now()}@example.com`, amenities: ['PARKING'] }, await testFacilityPhotos(3));
    expect(created.status).toBe(201);
    expect(created.body.data.images).toHaveLength(3);
    expect(created.body.data.imageUrl).toBe(created.body.data.images[0].thumbUrl);
    const id = created.body.data.id;
    const edited = await api(admin.id, 'put', `/api/v1/admin/facilities/${id}/amenities`).send({ amenities: ['WIFI', 'CANTEEN'], rules: 'Không hút thuốc.' });
    expect(edited.status).toBe(200);
    expect(edited.body.data).toMatchObject({ amenities: ['WIFI', 'CANTEEN'], rules: 'Không hút thuốc.' });
    expect(edited.body.data.images).toHaveLength(3);
    expect((await api(admin.id, 'put', `/api/v1/admin/facilities/${id}/amenities`).send({})).status).toBe(400);
    // An ACTIVE Admin-entered facility shows its photos to players.
    const player = await createTestUser();
    expect((await api(player.id, 'get', created.body.data.imageUrl)).status).toBe(200);
  });
});

describe('Admin review queue filters', () => {
  it('filters by review kind and accepts the week range and a single custom day', async () => {
    const { owner, admin, facility } = await ownerWithActiveFacility(3);
    const proposed = await multipart(owner.id, 'post', `/api/v1/owner/facilities/${facility.id}/image-changes`, { order: [{ newIndex: 0 }, ...facility.images.map(image => ({ keepImageId: image.id }))] }, await testFacilityPhotos(1));
    expect(proposed.status).toBe(201);
    const imageReviewId = proposed.body.data.reviewId as number;
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' });
    const queue = async (query: string) => {
      const res = await api(admin.id, 'get', `/api/v1/admin/facilities/reviews?${query}`);
      expect(res.status, query).toBe(200);
      return res.body.data as { id: number; kind: string }[];
    };

    expect((await queue('kind=IMAGE_CHANGE&range=week')).map(row => row.id)).toEqual([imageReviewId]);
    const onboarding = await queue('kind=ONBOARDING&range=week');
    expect(onboarding.length).toBeGreaterThan(0);
    expect(onboarding.every(row => row.kind === 'ONBOARDING')).toBe(true);
    expect(await queue('kind=COURT_DELETION&range=week')).toEqual([]);
    expect((await queue(`kind=IMAGE_CHANGE&range=custom&startDate=${today}&endDate=${today}`)).map(row => row.id)).toEqual([imageReviewId]);
    expect(await queue('kind=IMAGE_CHANGE&range=custom&startDate=2020-01-01&endDate=2020-01-01')).toEqual([]);

    for (const query of ['kind=NOPE', 'range=custom&startDate=2026-03-02&endDate=2026-03-01', 'range=custom&startDate=2025-01-01&endDate=2026-03-01', 'range=custom']) {
      expect((await api(admin.id, 'get', `/api/v1/admin/facilities/reviews?${query}`)).status, query).toBe(400);
    }
  });
});
