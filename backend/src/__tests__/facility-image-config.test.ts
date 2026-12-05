import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { eq, inArray } from 'drizzle-orm';
import { app } from '../app';
import { db, facilities, courtOwnerReviews, systemConfigs, systemConfigAudit } from '../db';
import { clearConfigCache } from '../shared/config/config-registry';
import { createTestUser, testFacilityPhotos } from './test-helpers';

const keys = ['FACILITY_IMAGE_MIN_COUNT', 'FACILITY_IMAGE_MAX_COUNT', 'FACILITY_IMAGE_UPLOAD_ENABLED'];
const body = { name: 'Cơ sở cấu hình ảnh', phone: '0900000000', address: '12 Test', district: '', city: '01', ward: '00004', openingTime: '06:00', closingTime: '23:00' };
async function reset() { await db.delete(systemConfigs).where(inArray(systemConfigs.configKey, keys)); clearConfigCache(); }
async function set(admin: number, key: string, value: number | boolean) {
  return request(app).patch(`/api/v1/admin/configs/${key}`).set('x-user-id', String(admin)).send({ value });
}
async function upload(actor: number, url: string, count: number, payload: unknown = body) {
  let req = request(app).post(url).set('x-user-id', String(actor)).field('payload', JSON.stringify(payload));
  for (const [index, image] of (await testFacilityPhotos(count)).entries()) req = req.attach('images', image.buffer, { filename: `${index}.jpg`, contentType: image.mimetype });
  return req;
}

beforeEach(reset);
afterEach(reset);

describe('Admin facility photo configuration', () => {
  it('exposes only effective photo limits and validates both bounds and the min/max relationship', async () => {
    const initial = await request(app).get('/api/v1/facilities/image-policy');
    expect(initial.status).toBe(200);
    expect(initial.body.data).toEqual({ enabled: true, min: 3, max: 10 });
    expect(initial.headers['cache-control']).toBe('no-store');
    const admin = await createTestUser({ role: 'ADMIN' });
    const player = await createTestUser();
    expect((await set(player.id, keys[0], 2)).status).toBe(403);
    expect((await set(admin.id, keys[0], 0)).status).toBe(400);
    expect((await set(admin.id, keys[1], 11)).status).toBe(400);
    expect((await set(admin.id, keys[1], 2)).status).toBe(400);
    expect((await set(admin.id, keys[0], 2)).status).toBe(200);
    expect((await set(admin.id, keys[1], 4)).status).toBe(200);
    expect((await request(app).get('/api/v1/facilities/image-policy')).body.data).toEqual({ enabled: true, min: 2, max: 4 });
    expect((await set(admin.id, keys[0], 5)).status).toBe(400);
    const audits = await db.select().from(systemConfigAudit).where(inArray(systemConfigAudit.configKey, keys));
    expect(audits.map(row => row.newValue).sort()).toEqual(['2', '4']);
  });

  it('uses changed limits in Owner/Admin creation and in multipart error messages', async () => {
    const admin = await createTestUser({ role: 'ADMIN' });
    const owner = await createTestUser({ role: 'COURT_OWNER' });
    expect((await set(admin.id, keys[0], 2)).status).toBe(200);
    expect((await set(admin.id, keys[1], 4)).status).toBe(200);
    const few = await upload(owner.id, '/api/v1/owner/facilities', 1);
    expect(few.body.error).toMatchObject({ code: 'FACILITY_IMAGES_REQUIRED', message: 'Cần ít nhất 2 ảnh cơ sở.' });
    const many = await upload(owner.id, '/api/v1/owner/facilities', 5);
    expect(many.body.error).toMatchObject({ code: 'FACILITY_IMAGE_LIMIT', message: 'Mỗi cơ sở tối đa 4 ảnh.' });
    const created = await upload(owner.id, '/api/v1/owner/facilities', 2);
    expect(created.status).toBe(201);
    expect(created.body.data.images).toHaveLength(2);
    const adminBody = { name: 'Cơ sở Admin', address: '12 Test', city: '01', ward: '00004', ownerName: 'Chủ Sân', ownerPhone: '0900000001', ownerEmail: 'policy.owner@example.test', courtCount: 1 };
    const badAdmin = await upload(admin.id, '/api/v1/admin/facilities', 1, adminBody);
    expect(badAdmin.body.error.message).toBe('Cần ít nhất 2 ảnh cơ sở.');
    const goodAdmin = await upload(admin.id, '/api/v1/admin/facilities', 4, adminBody);
    expect(goodAdmin.status).toBe(201);
    expect(goodAdmin.body.data.images).toHaveLength(4);
  });

  it('enforces the total kept/new photo count but still approves reviews submitted before a limit change', async () => {
    const admin = await createTestUser({ role: 'ADMIN' });
    const owner = await createTestUser({ role: 'COURT_OWNER' });
    const created = await upload(owner.id, '/api/v1/owner/facilities', 3);
    const facility = created.body.data;
    await db.update(facilities).set({ status: 'ACTIVE' }).where(eq(facilities.id, facility.id));
    const base = `/api/v1/owner/facilities/${facility.id}`;
    const order = facility.images.map((image: { id: number }) => ({ keepImageId: image.id }));
    const proposed = await upload(owner.id, `${base}/image-changes`, 0, { order });
    expect(proposed.status).toBe(201);
    expect((await set(admin.id, keys[0], 1)).status).toBe(200);
    expect((await set(admin.id, keys[1], 2)).status).toBe(200);
    const approved = await request(app).post(`/api/v1/admin/facilities/${facility.id}/image-changes/${proposed.body.data.reviewId}/approve`).set('x-user-id', String(admin.id)).send({});
    expect(approved.status).toBe(200);
    const shown = await request(app).get(base).set('x-user-id', String(owner.id));
    expect(shown.body.data.images).toHaveLength(3);
    const tooManyKept = await upload(owner.id, `${base}/image-changes`, 0, { order: shown.body.data.images.map((image: { id: number }) => ({ keepImageId: image.id })) });
    expect(tooManyKept.body.error.message).toBe('Mỗi cơ sở tối đa 2 ảnh.');
    const changed = await upload(owner.id, `${base}/image-changes`, 1, { order: [{ keepImageId: shown.body.data.images[0].id }, { newIndex: 0 }] });
    expect(changed.status).toBe(201);
  });

  it('revalidates rejected facility resubmission against current limits and accepts replacement photos', async () => {
    const admin = await createTestUser({ role: 'ADMIN' });
    const owner = await createTestUser({ role: 'COURT_OWNER' });
    const created = await upload(owner.id, '/api/v1/owner/facilities', 3);
    const id = created.body.data.id;
    const [review] = await db.select().from(courtOwnerReviews).where(eq(courtOwnerReviews.facilityId, id));
    expect((await request(app).post(`/api/v1/admin/facilities/${id}/reject`).set('x-user-id', String(admin.id)).send({ reviewId: review.id, reason: 'Cần thay ảnh' })).status).toBe(200);
    expect((await set(admin.id, keys[0], 4)).status).toBe(200);
    const resubmit = `/api/v1/owner/facilities/${id}/resubmit`;
    const old = await request(app).post(resubmit).set('x-user-id', String(owner.id)).send({});
    expect(old.body.error.message).toBe('Cần ít nhất 4 ảnh cơ sở.');
    expect((await upload(owner.id, resubmit, 4, {})).status).toBe(200);
  });
});


describe('facility photo upload toggle', () => {
  it('allows photo-free creation for both roles while blocking uploads and permits photo-free resubmission', async () => {
    const admin = await createTestUser({ role: 'ADMIN' });
    const owner = await createTestUser({ role: 'COURT_OWNER' });
    expect((await set(admin.id, 'FACILITY_IMAGE_UPLOAD_ENABLED', false)).status).toBe(200);
    expect((await request(app).get('/api/v1/facilities/image-policy')).body.data).toEqual({ enabled: false, min: 3, max: 10 });
    const blocked = await upload(owner.id, '/api/v1/owner/facilities', 3);
    expect(blocked.status).toBe(403);
    expect(blocked.body.error.code).toBe('FACILITY_IMAGE_UPLOAD_DISABLED');
    const created = await upload(owner.id, '/api/v1/owner/facilities', 0);
    expect(created.status).toBe(201);
    expect(created.body.data.images).toEqual([]);
    const adminBody = { name: 'Cơ sở không ảnh', address: '12 Test', city: '01', ward: '00004', ownerName: 'Chủ Sân', ownerPhone: '0900000001', ownerEmail: 'toggle.owner@example.test', courtCount: 1 };
    expect((await upload(admin.id, '/api/v1/admin/facilities', 3, adminBody)).status).toBe(403);
    const adminCreated = await upload(admin.id, '/api/v1/admin/facilities', 0, adminBody);
    expect(adminCreated.status).toBe(201);
    expect(adminCreated.body.data.images).toEqual([]);
    const id = created.body.data.id;
    const [review] = await db.select().from(courtOwnerReviews).where(eq(courtOwnerReviews.facilityId, id));
    expect((await request(app).post(`/api/v1/admin/facilities/${id}/reject`).set('x-user-id', String(admin.id)).send({ reviewId: review.id, reason: 'Sửa thông tin' })).status).toBe(200);
    expect((await upload(owner.id, `/api/v1/owner/facilities/${id}/resubmit`, 0, {})).status).toBe(200);
    expect((await set(admin.id, 'FACILITY_IMAGE_UPLOAD_ENABLED', true)).status).toBe(200);
    const few = await upload(owner.id, '/api/v1/owner/facilities', 0);
    expect(few.body.error.code).toBe('FACILITY_IMAGES_REQUIRED');
  });

  it('keeps photos readable and pending reviews decidable while rejecting new photo changes', async () => {
    const admin = await createTestUser({ role: 'ADMIN' });
    const owner = await createTestUser({ role: 'COURT_OWNER' });
    const player = await createTestUser();
    const created = await upload(owner.id, '/api/v1/owner/facilities', 3);
    const facility = created.body.data;
    await db.update(facilities).set({ status: 'ACTIVE' }).where(eq(facilities.id, facility.id));
    const base = `/api/v1/owner/facilities/${facility.id}`;
    const order = facility.images.map((image: { id: number }) => ({ keepImageId: image.id }));
    const proposed = await upload(owner.id, `${base}/image-changes`, 0, { order });
    expect(proposed.status).toBe(201);
    await set(admin.id, 'FACILITY_IMAGE_UPLOAD_ENABLED', false);
    expect((await upload(owner.id, `${base}/image-changes`, 0, { order })).body.error.code).toBe('FACILITY_IMAGE_UPLOAD_DISABLED');
    expect((await request(app).get(facility.images[0].thumbUrl).set('x-user-id', String(player.id))).status).toBe(200);
    expect((await request(app).post(`/api/v1/admin/facilities/${facility.id}/image-changes/${proposed.body.data.reviewId}/approve`).set('x-user-id', String(admin.id)).send({})).status).toBe(200);
    expect((await request(app).get(base).set('x-user-id', String(owner.id))).body.data.images).toHaveLength(3);
  });
});
