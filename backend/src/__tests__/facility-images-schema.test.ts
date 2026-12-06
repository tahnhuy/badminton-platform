import { randomBytes } from 'crypto';
import { describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { db, facilities, facilityImages, mediaFiles, courtOwnerReviews, FACILITY_AMENITIES } from '../db';
import { createTestUser } from './test-helpers';

/** Plan 20 F1: facility amenities/rules, facility_images and the IMAGE_CHANGE review kind are enforced by the DB. */

async function facilityOf(ownerId: number, amenities: string[] = []) {
  const [row] = await db.insert(facilities).values({
    ownerId, name: 'CLB Ảnh Test', phone: '0908123456', status: 'ACTIVE', address: '1 Test', ward: 'W', district: 'D', city: 'C',
    openingTime: '06:00:00', closingTime: '22:00:00', amenities,
  }).returning();
  return row;
}

async function media(ownerId: number) {
  const [row] = await db.insert(mediaFiles).values({
    ownerId, kind: 'IMAGE', mimeType: 'image/jpeg', byteSize: 10, sha256: randomBytes(32).toString('hex'), storageKey: `test/${randomBytes(12).toString('hex')}`,
  }).returning();
  return row.id;
}

/** Postgres error code of a rejected statement (drizzle wraps it in `cause`). */
async function pgCode(run: () => Promise<unknown>): Promise<string | undefined> {
  try { await run(); return undefined; } catch (error) {
    const cause = (error as { cause?: { code?: string }; code?: string });
    return cause.cause?.code ?? cause.code;
  }
}

describe('facility images and amenities schema (plan 20 F1)', () => {
  it('defaults amenities to an empty list, keeps known codes and rejects unknown ones', async () => {
    const owner = await createTestUser({ role: 'COURT_OWNER' });
    const plain = await facilityOf(owner.id);
    expect(plain.amenities).toEqual([]);
    expect(plain.rules).toBeNull();
    const equipped = await facilityOf(owner.id, ['PARKING', 'WIFI']);
    expect(equipped.amenities).toEqual(['PARKING', 'WIFI']);
    expect(await pgCode(() => facilityOf(owner.id, ['PARKING', 'SWIMMING_POOL']))).toBe('23514');
  });

  it('lists exactly the ten catalogue amenities', () => {
    expect(FACILITY_AMENITIES).toHaveLength(10);
    expect(new Set(FACILITY_AMENITIES).size).toBe(10);
  });

  it('stores images by position 1..10 with one image per position and media used once', async () => {
    const owner = await createTestUser({ role: 'COURT_OWNER' });
    const facility = await facilityOf(owner.id);
    const add = async (position: number, mediaId?: number) => db.insert(facilityImages).values({
      facilityId: facility.id, mediaId: mediaId ?? await media(owner.id), thumbMediaId: await media(owner.id), position,
    });
    await add(1); await add(10);
    expect(await pgCode(() => add(0))).toBe('23514');
    expect(await pgCode(() => add(11))).toBe('23514');
    expect(await pgCode(() => add(1))).toBe('23505');
    const shared = await media(owner.id); await add(2, shared);
    expect(await pgCode(() => add(3, shared))).toBe('23505');
    const rows = await db.select().from(facilityImages).where(eq(facilityImages.facilityId, facility.id));
    expect(rows.map(row => row.position).sort((a, b) => a - b)).toEqual([1, 2, 10]);
  });

  it('accepts IMAGE_CHANGE only for a facility and allows one pending proposal per facility', async () => {
    const owner = await createTestUser({ role: 'COURT_OWNER' });
    const facility = await facilityOf(owner.id);
    const propose = () => db.insert(courtOwnerReviews).values({
      facilityId: facility.id, kind: 'IMAGE_CHANGE', submittedValues: { images: [] }, status: 'PENDING', submittedBy: owner.id,
    });
    await propose();
    expect(await pgCode(propose)).toBe('23505');
    expect(await pgCode(() => db.insert(courtOwnerReviews).values({
      facilityId: null, courtId: null, kind: 'IMAGE_CHANGE', submittedValues: {}, status: 'PENDING', submittedBy: owner.id,
    }))).toBe('23514');
  });
});
