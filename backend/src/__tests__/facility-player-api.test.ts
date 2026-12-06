import { randomBytes } from 'crypto';
import { eq } from 'drizzle-orm';
import { describe, expect, it, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../app';
import { db, facilities, courts, courtPricings, courtSlotBlocks, facilityImages } from '../db';
import { privateMediaService } from '../services/media/PrivateMediaService';
import { addDaysToDateString, todayInAppTimezone } from '../services/booking/availability.service';
import { createTestUser, testFacilityPhotos } from './test-helpers';
import { bookingConfig } from '../shared/config/booking-config';

/** Plan 20 F4: player-facing facility search, detail and the per-facility schedule. */
const TOKEN = `P20${randomBytes(3).toString('hex')}`;
const DAY = addDaysToDateString(todayInAppTimezone(), 3);

interface Seeded { id: number; courtIds: number[]; imageUrls: string[] }
let alpha: Seeded; let beta: Seeded; let ownerId: number;

async function seedFacility(name: string, amenities: string[], prices: number[], photoCount: number, rules: string | null = null): Promise<Seeded> {
  const [facility] = await db.insert(facilities).values({
    ownerId, name, phone: '0909000000', status: 'ACTIVE', address: '9 Test', ward: 'W', district: '', city: 'C',
    openingTime: '06:00:00', closingTime: '22:00:00', amenities, rules,
  }).returning();
  const courtIds: number[] = [];
  for (const [index, price] of prices.entries()) {
    const [court] = await db.insert(courts).values({
      facilityId: facility.id, name: `Sân ${index + 1}`, status: 'ACTIVE', surfaceType: 'PVC', surfaceBrand: 'Enlio', surfaceThicknessMm: '4.5', condition: 'NORMAL',
    }).returning();
    courtIds.push(court.id);
    await db.insert(courtPricings).values([
      { courtId: court.id, startTime: '06:00:00', endTime: '17:00:00', price: String(price), validFrom: '2020-01-01' },
      { courtId: court.id, startTime: '17:00:00', endTime: '22:00:00', price: String(price + 40000), validFrom: '2020-01-01' },
    ]);
  }
  const imageUrls: string[] = [];
  if (photoCount) {
    const stored = await privateMediaService.transaction(tx => privateMediaService.storeImagesWithThumbnails(
      testPhotos, ownerId, tx, { invalidImageCode: 'X', maxCount: 10 }));
    for (const [index, pair] of stored.slice(0, photoCount).entries()) {
      await db.insert(facilityImages).values({ facilityId: facility.id, mediaId: pair.original.id, thumbMediaId: pair.thumb.id, position: index + 1 });
      imageUrls.push(`/api/v1/media/${pair.thumb.id}`);
    }
  }
  return { id: facility.id, courtIds, imageUrls };
}
let testPhotos: { buffer: Buffer; mimetype: string }[];

// setup.ts cleans the database after every test, so each test seeds its own facilities.
beforeEach(async () => {
  ownerId = (await createTestUser({ role: 'COURT_OWNER' })).id;
  testPhotos = await testFacilityPhotos(3);
  alpha = await seedFacility(`Alpha ${TOKEN}`, ['PARKING', 'WIFI', 'SHOWER'], [80000, 100000], 3, 'Mang giày thể thao.');
  beta = await seedFacility(`Beta ${TOKEN}`, ['PARKING'], [60000], 0);
});

const search = (query: Record<string, string>) => request(app).get('/api/v1/facilities').query({ name: TOKEN, ...query });

describe('facility search for players (plan 20)', () => {
  it('keeps an empty amenity list empty instead of inferring features for a venue', async () => {
    await db.update(facilities).set({ amenities: [] }).where(eq(facilities.id, beta.id));
    const res = await search({});
    expect(res.status).toBe(200);
    const item = res.body.data.find((row: { facility: { id: number } }) => row.facility.id === beta.id);
    expect(item.amenities).toEqual([]);
    const detail = await request(app).get(`/api/v1/facilities/${beta.id}`).query({ date: DAY });
    expect(detail.body.data.amenities).toEqual([]);
    const filtered = await search({ amenities: 'PARKING' });
    expect(filtered.body.data.map((row: { facility: { id: number } }) => row.facility.id)).toEqual([alpha.id]);
  });

  it('returns cover, amenities and court counts; cover is null without photos', async () => {
    const res = await search({});
    expect(res.status).toBe(200);
    const byId = new Map(res.body.data.map((item: { facility: { id: number } }) => [item.facility.id, item]));
    expect(byId.get(alpha.id)).toMatchObject({ courtCount: 2, availableCourtCount: null, amenities: ['PARKING', 'WIFI', 'SHOWER'] });
    expect((byId.get(alpha.id) as { cover: { thumbUrl: string } }).cover.thumbUrl).toBe(alpha.imageUrls[0]);
    expect((byId.get(alpha.id) as { images: { thumbUrl: string }[] }).images.map(image => image.thumbUrl)).toEqual(alpha.imageUrls);
    expect(byId.get(beta.id)).toMatchObject({ courtCount: 1, cover: null, images: [] });
  });

  it('keeps only facilities with every requested amenity and rejects unknown codes', async () => {
    const both = await search({ amenities: 'PARKING' });
    expect(both.body.data.map((item: { facility: { id: number } }) => item.facility.id).sort()).toEqual([alpha.id, beta.id].sort());
    const wifi = await search({ amenities: 'PARKING,WIFI' });
    expect(wifi.body.data.map((item: { facility: { id: number } }) => item.facility.id)).toEqual([alpha.id]);
    expect((await search({ amenities: 'POOL' })).status).toBe(400);
  });

  it('sorts by price (default ascending), price descending and name', async () => {
    const ids = async (sort?: string) => (await search(sort ? { sort } : {})).body.data.map((item: { facility: { id: number } }) => item.facility.id);
    expect(await ids()).toEqual([beta.id, alpha.id]);
    expect(await ids('price_desc')).toEqual([alpha.id, beta.id]);
    expect(await ids('name')).toEqual([alpha.id, beta.id]);
    expect((await search({ sort: 'rating' })).status).toBe(400);
  });

  it('counts courts free in the requested window', async () => {
    await db.insert(courtSlotBlocks).values({ courtId: alpha.courtIds[0], bookingDate: DAY, startTime: '18:00:00', endTime: '19:00:00', reason: 'Bảo trì', status: 'ACTIVE', createdBy: ownerId });
    const res = await search({ date: DAY, startTime: '18:00', endTime: '19:00' });
    const item = res.body.data.find((row: { facility: { id: number } }) => row.facility.id === alpha.id);
    expect(item).toMatchObject({ courtCount: 2, availableCourtCount: 1 });
  });
});

describe('facility detail and schedule for players (plan 20)', () => {
  it('detail carries photos, amenities, rules, court surface and the price range', async () => {
    const res = await request(app).get(`/api/v1/facilities/${alpha.id}`).query({ date: DAY });
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({
      amenities: ['PARKING', 'WIFI', 'SHOWER'], rules: 'Mang giày thể thao.', priceRange: { min: 80000, max: 140000 },
    });
    expect(res.body.data.images.map((image: { thumbUrl: string }) => image.thumbUrl)).toEqual(alpha.imageUrls);
    expect(res.body.data.courts[0]).toMatchObject({ surfaceType: 'PVC', surfaceBrand: 'Enlio', surfaceThicknessMm: 4.5, condition: 'NORMAL', priceFrom: 80000, priceTo: 120000 });
    const plain = await request(app).get(`/api/v1/facilities/${beta.id}`);
    expect(plain.body.data).toMatchObject({ images: [], rules: null, priceRange: { min: 60000, max: 100000 } });
  });

  it('schedule lists every court with free intervals and busy ranges, without booker identity', async () => {
    await db.insert(courtSlotBlocks).values({ courtId: alpha.courtIds[0], bookingDate: DAY, startTime: '18:00:00', endTime: '19:00:00', reason: 'Bảo trì', status: 'ACTIVE', createdBy: ownerId });
    const res = await request(app).get(`/api/v1/facilities/${alpha.id}/availability`).query({ date: DAY });
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ date: DAY, openingTime: '06:00:00', closingTime: '22:00:00' });
    expect(res.body.data.courts.map((court: { id: number }) => court.id)).toEqual(alpha.courtIds);
    const blocked = res.body.data.courts[0];
    expect(blocked.busy).toEqual([{ startTime: '18:00:00', endTime: '19:00:00', kind: 'BLOCKED' }]);
    expect(blocked.intervals.map((interval: { startTime: string; endTime: string }) => `${interval.startTime}-${interval.endTime}`))
      .toEqual(['06:00-18:00', '19:00-22:00']);
    expect(res.body.data.courts[1].busy).toEqual([]);
    expect(JSON.stringify(res.body)).not.toMatch(/playerId|email|fullName/);
    expect((await request(app).get(`/api/v1/facilities/${alpha.id}/availability`)).status).toBe(400);
    expect((await request(app).get('/api/v1/facilities/999999999/availability').query({ date: DAY })).status).toBe(404);
  });

  it('exposes current Admin duration limits on both availability APIs and enforces them on holds', async () => {
    const admin = await createTestUser({ role: 'ADMIN' });
    const player = await createTestUser({ role: 'PLAYER' });
    const read = async () => {
      const facility = await request(app).get(`/api/v1/facilities/${alpha.id}/availability`).query({ date: DAY });
      const court = await request(app).get(`/api/v1/courts/${alpha.courtIds[0]}/availability`).query({ date: DAY });
      expect(facility.status).toBe(200); expect(court.status).toBe(200);
      return [facility.body.data, court.body.data];
    };
    const change = async (key: string, value: number | string) => {
      const res = await request(app).patch(`/api/v1/admin/configs/${key}`).set('x-user-id', String(admin.id)).send({ value });
      expect(res.status, JSON.stringify(res.body)).toBe(200);
    };
    const hold = (durationMinutes: number, startTime = '06:00') => request(app).post('/api/v1/bookings').set('x-user-id', String(player.id))
      .send({ courtId: alpha.courtIds[0], bookingDate: DAY, startTime, durationMinutes });
    try {
      // Warm the config cache first: an Admin update must invalidate it immediately.
      for (const data of await read()) expect(data).toMatchObject({ minDurationMinutes: 60, maxDurationMinutes: 180 });
      await change('BOOKING_MAX_DURATION_MINUTES', 240);
      await change('BOOKING_MIN_DURATION_MINUTES', 90);
      await change('BOOKING_SLOT_STEP_MINUTES', '15');
      for (const data of await read()) expect(data).toMatchObject({ minDurationMinutes: 90, maxDurationMinutes: 240, slotStepMinutes: 15 });
      for (const duration of [60, 245]) {
        const res = await hold(duration);
        expect(res.status).toBe(400);
        expect(res.body.error.code).toBe('BOOKING_DURATION_OUT_OF_RANGE');
      }
      expect((await hold(210)).status).toBe(201);
      await change('BOOKING_MIN_DURATION_MINUTES', 30);
      for (const data of await read()) expect(data).toMatchObject({ minDurationMinutes: 30, maxDurationMinutes: 240, slotStepMinutes: 15 });
      expect((await hold(35, '12:00')).body.error.code).toBe('BOOKING_DURATION_OUT_OF_RANGE');
      expect((await hold(45, '12:00')).status).toBe(201);
      await change('BOOKING_SLOT_STEP_MINUTES', '30');
      const partialBlock = await hold(190, '16:00');
      expect(partialBlock.status).toBe(400);
      expect(partialBlock.body.error.code).toBe('BOOKING_DURATION_OUT_OF_RANGE');
    } finally { bookingConfig.clearCache(); }
  });
});
