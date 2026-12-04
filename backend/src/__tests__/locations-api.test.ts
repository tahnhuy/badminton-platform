import { matchFindingPost, player } from './social-fixture';
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { eq } from 'drizzle-orm';
import { app } from '../app';
import { db, pool, facilities, courts, courtPricings, courtOwnerReviews } from '../db';
import { createTestUser, testFacilityPhotos } from './test-helpers';
import { ownerFacilityService } from '../services/owner/OwnerFacilityService';
import { normalizeExternalCourt } from '../services/matchmaking/RecruitmentService';

const location = { city: '01', ward: '00004', district: '' };
const ownerBody = { name: 'Location Club', phone: '0900000000', address: '12 Test Street', openingTime: '06:00', closingTime: '23:00', ...location };

describe('Location catalog across persistence and APIs', () => {
  it('serves a public, cacheable catalog with no authentication', async () => {
    const response = await request(app).get('/api/v1/locations');
    expect(response.status).toBe(200);
    expect(response.headers['cache-control']).toContain('max-age');
    expect(response.body.data.provinces).toHaveLength(34);
    expect(response.body.data.wards).toHaveLength(3321);
  });
  it('stores canonical names and reference codes for owner creation and an address proposal', async () => {
    const owner = await createTestUser({ role: 'COURT_OWNER' });
    const facility = await ownerFacilityService.create(owner.id, ownerBody, await testFacilityPhotos());
    expect(facility).toMatchObject({ city: 'Hà Nội', ward: 'Phường Ba Đình', provinceCode: '01', wardCode: '00004', district: '' });
    await db.update(facilities).set({ status: 'ACTIVE' }).where(eq(facilities.id, facility.id));
    const admin = await createTestUser({ role: 'ADMIN' });
    const proposal = await ownerFacilityService.addressChange(owner.id, facility.id, { address: '20 Test Street', city: '01', ward: '00008', district: '' });
    const decision = await request(app).post(`/api/v1/admin/facilities/${facility.id}/address-change-requests/${proposal.reviewId}/approve`).set('x-user-id', String(admin.id)).send({});
    expect(decision.status).toBe(200);
    const [updated] = await db.select().from(facilities).where(eq(facilities.id, facility.id));
    expect(updated).toMatchObject({ address: '20 Test Street', ward: 'Phường Ngọc Hà', wardCode: '00008' });
  });
  it('rejects invalid location writes before a facility or review can be stored', async () => {
    const owner = await createTestUser({ role: 'COURT_OWNER' });
    const response = await request(app).post('/api/v1/owner/facilities').set('x-user-id', String(owner.id)).send({ ...ownerBody, city: '79' });
    expect(response.status).toBe(400);
    expect(await db.select().from(facilities)).toHaveLength(0);
    expect(await db.select().from(courtOwnerReviews)).toHaveLength(0);
  });
  it('keeps historical pending proposals reviewable without treating old wards as current codes', async () => {
    const owner = await createTestUser({ role: 'COURT_OWNER' });
    const admin = await createTestUser({ role: 'ADMIN' });
    const [facility] = await db.insert(facilities).values({ ...ownerBody, ward: null, district: 'Ba Đình', city: 'HN', ownerId: owner.id, status: 'ACTIVE' }).returning();
    const [review] = await db.insert(courtOwnerReviews).values({ facilityId: facility.id, kind: 'ADDRESS_CHANGE', status: 'PENDING', submittedBy: owner.id,
      submittedValues: { address: 'Old address', city: 'HN', district: 'Quận Ba Đình', ward: 'Phường cũ' } }).returning();
    const result = await request(app).post(`/api/v1/admin/facilities/${facility.id}/address-change-requests/${review.id}/approve`).set('x-user-id', String(admin.id)).send({});
    expect(result.status).toBe(200);
    const [stored] = await db.select().from(facilities).where(eq(facilities.id, facility.id));
    expect(stored).toMatchObject({ city: 'HN', district: 'Quận Ba Đình', ward: 'Phường cũ', provinceCode: '01', wardCode: null });
  });
  it('filters bookable facilities by reference codes and supports old province aliases', async () => {
    const owner = await createTestUser({ role: 'COURT_OWNER' });
    const facility = await ownerFacilityService.create(owner.id, ownerBody, await testFacilityPhotos());
    await db.update(facilities).set({ status: 'ACTIVE' }).where(eq(facilities.id, facility.id));
    const [court] = await db.insert(courts).values({ facilityId: facility.id, name: 'Court 1', status: 'ACTIVE' }).returning();
    await db.insert(courtPricings).values({ courtId: court.id, startTime: '06:00', endTime: '23:00', validFrom: '2020-01-01', price: '100000' });
    for (const city of ['HN', '01']) {
      const response = await request(app).get('/api/v1/facilities').query({ city, ward: '00004' });
      expect(response.status).toBe(200);
      expect(response.body.data.map((item: any) => item.facility.id)).toEqual([facility.id]);
    }
    const empty = await request(app).get('/api/v1/facilities').query({ city: '01', ward: '00008' });
    expect(empty.body.data).toHaveLength(0);
    expect((await request(app).get('/api/v1/facilities').query({ city: '79', ward: '00004' })).status).toBe(400);
  });
  it('enforces province/ward foreign keys and maps legacy province aliases exactly', async () => {
    const owner = await createTestUser({ role: 'COURT_OWNER' });
    const facility = await ownerFacilityService.create(owner.id, ownerBody, await testFacilityPhotos());
    await expect(pool.query('UPDATE facilities SET province_code=$1 WHERE id=$2', ['79', facility.id])).rejects.toThrow();
    const result = await pool.query("SELECT location_province_code('HN') AS hn, location_province_code('TP. Hồ Chí Minh') AS hcm, location_province_code('Bình Dương') AS bd, location_province_code('unknown') AS unknown");
    expect(result.rows[0]).toEqual({ hn: '01', hcm: '79', bd: '79', unknown: null });
  });
  it('filters published recruitments by province/ward codes and returns canonical display names', async () => {
    const host = await player();
    const created = await matchFindingPost(host, { court: { kind: 'EXTERNAL', name: 'Catalog Court', address: '12 Test Street', ...location } }, true);
    const found = await request(app).get('/api/v1/posts').set('x-user-id', String(host)).query({ type: 'MATCH_FINDING', city: 'HN', ward: '00004' });
    expect(found.status).toBe(200);
    expect(found.body.data.map((post: any) => post.id)).toEqual([created.postId]);
    expect(found.body.data[0].recruitment.externalCourt).toMatchObject({ city: 'Hà Nội', ward: 'Phường Ba Đình', provinceCode: '01', wardCode: '00004' });
    const empty = await request(app).get('/api/v1/posts').set('x-user-id', String(host)).query({ type: 'MATCH_FINDING', city: '01', ward: '00008' });
    expect(empty.status).toBe(200);
    expect(empty.body.data).toHaveLength(0);
  });
  it('normalizes the same codes for external courts and rejects a mismatched ward', () => {
    expect(normalizeExternalCourt({ name: 'External Court', address: '12 Test', ...location })).toMatchObject({ provinceCode: '01', wardCode: '00004', city: 'Hà Nội', ward: 'Phường Ba Đình', district: '' });
    expect(() => normalizeExternalCourt({ name: 'External Court', address: '12 Test', ...location, city: '79' })).toThrow();
  });
});
