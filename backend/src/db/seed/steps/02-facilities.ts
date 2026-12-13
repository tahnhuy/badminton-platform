import { and, eq, inArray, sql } from 'drizzle-orm';
import { db } from '../../index';
import { users } from '../../schema/users';
import { courts, facilities } from '../../schema/facilities';
import { courtOwnerReviews } from '../../schema/court-owner';
import { ownerFacilityService } from '../../../services/owner/OwnerFacilityService';
import { ownerCourtService } from '../../../services/owner/OwnerCourtService';
import { ownerCourtProfileService } from '../../../services/owner/OwnerCourtProfileService';
import { ownerPricingService } from '../../../services/owner/OwnerPricingService';
import { facilityReviewService } from '../../../services/admin/FacilityReviewService';
import { DEMO_FACILITIES, type DemoFacility } from '../data/facilities';
import { seedGooglePlacesFacilities } from '../lib/google-places';
import { seedFacilityAmenities, seedFacilityPhotos, seedFacilityRules, seedImportedFacilityPhotos } from '../lib/facility-photos';
import { privateMediaService } from '../../../services/media/PrivateMediaService';
import { facilityImageService } from '../../../services/facility/FacilityImageService';
import { stampAt, ts } from '../lib/stamp';
import type { SeedContext, SeedFacility } from '../context';

/**
 * Demo venues go through the real owner/admin flow: owner submits facility + courts, Admin
 * reviews, owner sets court profiles and prices. 54 real venues come from Google Places.
 */
export async function seedFacilities(ctx: SeedContext): Promise<void> {
  for (const spec of DEMO_FACILITIES) ctx.facilities.push(await seedFacility(ctx, spec));

  const importedAt = ctx.clock.at(-155, '09:00');
  const report = await seedGooglePlacesFacilities({ ownerPasswordHash: ctx.passwordHash });
  await db.update(facilities).set({ createdAt: importedAt, updatedAt: importedAt }).where(eq(facilities.dataSource, 'GOOGLE_PLACES_IMPORT'));
  await db.execute(sql`UPDATE courts SET created_at = ${ts(importedAt)}, updated_at = ${ts(importedAt)} WHERE data_source = 'GOOGLE_PLACES_IMPORT'`);
  await db.execute(sql`UPDATE court_pricings p SET created_at = ${ts(importedAt)}, updated_at = ${ts(importedAt)} FROM courts c WHERE c.id = p.court_id AND c.data_source = 'GOOGLE_PLACES_IMPORT'`);
  await db.update(users).set({ createdAt: importedAt, updatedAt: importedAt, emailVerifiedAt: importedAt }).where(eq(users.email, 'imported.venues@smashpro.vn'));
  if (report.invalid.length > 0) ctx.log(`  ! Google Places: bỏ qua ${report.invalid.length} địa điểm không hợp lệ`);
  await dressImportedFacilities(importedAt);
  await seedImageChangeReviews(ctx);
  ctx.log(`Sân: ${DEMO_FACILITIES.length} cơ sở demo, ${report.imported} cơ sở Google Places (ảnh theo place ID, ảnh minh họa khi thiếu; xem venue-photos/README.md)`);
}

/** Plan 20: imported venues get photos, amenities and rules as if entered at import time. */
async function dressImportedFacilities(importedAt: Date): Promise<void> {
  const imported = await db.select({ id: facilities.id, ownerId: facilities.ownerId, sourceRef: facilities.sourceRef }).from(facilities)
    .where(eq(facilities.dataSource, 'GOOGLE_PLACES_IMPORT')).orderBy(facilities.id);
  for (const [offset, facility] of imported.entries()) {
    const index = DEMO_FACILITIES.length + offset;
    await stampAt(importedAt, () => privateMediaService.transaction(async tx => {
      const pairs = await facilityImageService.store(seedImportedFacilityPhotos(facility.sourceRef, index), facility.ownerId, tx);
      await facilityImageService.replace(facility.id, pairs, tx);
    }));
    await db.update(facilities).set({ amenities: seedFacilityAmenities(index), rules: seedFacilityRules(index) }).where(eq(facilities.id, facility.id));
  }
}

/**
 * Plan 20 demo of the photo review: the first approved demo venue has a new photo set waiting for the
 * Admin; the second had one rejected (its approved photos stay live).
 */
async function seedImageChangeReviews(ctx: SeedContext): Promise<void> {
  const [waiting, refused] = ctx.facilities.filter(facility => facility.status === 'ACTIVE');
  if (!waiting || !refused) return;
  const propose = async (facility: SeedFacility, photoIndex: number) => {
    const shown = await facilityImageService.listOne(facility.id);
    // New cover from the pool, then the current photos without the old cover.
    const order = [{ newIndex: 0 }, ...shown.slice(1).map(image => ({ keepImageId: image.id }))];
    return facilityImageService.propose(facility.ownerId, facility.id, order, seedFacilityPhotos(photoIndex, 1));
  };
  await stampAt(ctx.clock.at(-1, '20:15'), () => propose(waiting, 40));
  const rejected = await stampAt(ctx.clock.at(-4, '09:30'), () => propose(refused, 41));
  const decidedAt = ctx.clock.at(-3, '10:00');
  await stampAt(decidedAt, () => facilityReviewService.decide(ctx.adminId, refused.id, rejected.reviewId, false, 'IMAGE_CHANGE', 'Ảnh bìa mới không phải ảnh của cơ sở. Vui lòng chụp lại mặt sân thật.'));
  await db.update(courtOwnerReviews).set({ reviewedAt: decidedAt }).where(eq(courtOwnerReviews.id, rejected.reviewId));
}

type SeedCourtRow = { spec: DemoFacility['courts'][number]; row: { id: number } };

async function applyFacilityReview(
  ctx: SeedContext,
  spec: DemoFacility,
  facilityId: number,
  courtRows: SeedCourtRow[],
  reviewedAt: Date,
): Promise<void> {
  if (spec.review === 'PENDING') return;
  const approve = spec.review === 'APPROVED';
  await stampAt(reviewedAt, async () => {
    const reviewId = await pendingReview({ facilityId });
    await facilityReviewService.decide(ctx.adminId, facilityId, reviewId, approve, 'ONBOARDING', spec.rejectionReason);
    for (const { row } of courtRows) {
      const courtReviewId = await pendingReview({ courtId: row.id });
      await facilityReviewService.decide(ctx.adminId, facilityId, courtReviewId, approve, 'ONBOARDING', spec.rejectionReason, row.id);
    }
  });
  const courtIdsSql = courtRows.length ? sql`(${sql.join(courtRows.map(c => sql`${c.row.id}`), sql`, `)})` : sql`(NULL)`;
  await db.update(courtOwnerReviews).set({ reviewedAt }).where(sql`${courtOwnerReviews.facilityId} = ${facilityId} OR ${courtOwnerReviews.courtId} IN ${courtIdsSql}`);
  await db.update(facilities).set({ updatedAt: reviewedAt }).where(eq(facilities.id, facilityId));
  if (courtRows.length) await db.update(courts).set({ updatedAt: reviewedAt }).where(inArray(courts.id, courtRows.map(c => c.row.id)));
}

async function configureFacilityCourts(
  ctx: SeedContext,
  ownerId: number,
  spec: DemoFacility,
  courtRows: SeedCourtRow[],
  submittedAt: Date,
  setupAt: Date,
): Promise<void> {
  const validFrom = ctx.clock.date(-spec.createdDaysAgo);
  if (spec.review === 'APPROVED') {
    await stampAt(setupAt, async () => {
      for (const { spec: court, row } of courtRows) {
        await ownerCourtProfileService.update(ownerId, row.id, {
          profileVersion: 0,
          surfaceType: court.surfaceType,
          ...(court.surfaceBrand ? { surfaceBrand: court.surfaceBrand } : {}),
          ...(court.surfaceThicknessMm !== undefined ? { surfaceThicknessMm: court.surfaceThicknessMm } : {}),
          condition: court.condition ?? 'NORMAL',
          ...(court.conditionNote ? { conditionNote: court.conditionNote } : {}),
        });
        for (const price of spec.prices) {
          await ownerPricingService.save(ownerId, row.id, { startTime: price.start, endTime: price.end, pricePerHour: price.price, validFrom, validTo: null });
        }
      }
    });
    if (courtRows.length) await db.update(courts).set({ updatedAt: setupAt }).where(inArray(courts.id, courtRows.map(c => c.row.id)));
  } else if (spec.review === 'PENDING') {
    await stampAt(submittedAt, async () => {
      for (const { row } of courtRows) {
        for (const price of spec.prices) {
          await ownerPricingService.save(ownerId, row.id, { startTime: price.start, endTime: price.end, pricePerHour: price.price, validFrom, validTo: null });
        }
      }
    });
  }
}

async function seedFacility(ctx: SeedContext, spec: DemoFacility): Promise<SeedFacility> {
  const ownerId = ctx.owners.get(spec.ownerKey);
  if (!ownerId) throw new Error(`Unknown owner ${spec.ownerKey}`);
  const submittedAt = ctx.clock.at(-spec.createdDaysAgo, '10:00');
  const reviewedAt = ctx.clock.at(-spec.createdDaysAgo + 1, '15:00');
  const setupAt = ctx.clock.at(-spec.createdDaysAgo + 1, '17:00');

  // Plan 20: photos (3–5), amenities and rules go with the owner's submission.
  const index = DEMO_FACILITIES.indexOf(spec);
  const facility = await stampAt(submittedAt, () => ownerFacilityService.create(ownerId, {
    name: spec.name, description: spec.description, phone: spec.phone,
    address: spec.address, ward: spec.ward, city: spec.city,
    openingTime: spec.openingTime, closingTime: spec.closingTime,
    amenities: seedFacilityAmenities(index), rules: seedFacilityRules(index),
  }, seedFacilityPhotos(index)));
  const courtRows: SeedCourtRow[] = [];
  for (const court of spec.courts) {
    courtRows.push({ spec: court, row: await stampAt(submittedAt, () => ownerCourtService.create(ownerId, facility.id, { name: court.name })) });
  }

  await applyFacilityReview(ctx, spec, facility.id, courtRows, reviewedAt);
  await configureFacilityCourts(ctx, ownerId, spec, courtRows, submittedAt, setupAt);

  const [stored] = await db.select({ status: facilities.status }).from(facilities).where(eq(facilities.id, facility.id));
  const expected = spec.review === 'APPROVED' ? 'ACTIVE' : spec.review === 'PENDING' ? 'PENDING_APPROVAL' : 'REJECTED';
  if (stored.status !== expected) throw new Error(`${spec.name}: status ${stored.status}, expected ${expected}`);
  const bookable = courtRows.filter(c => (c.spec.condition ?? 'NORMAL') !== 'UNDER_MAINTENANCE').map(c => c.row.id);
  return {
    id: facility.id, name: spec.name, ownerId, status: expected,
    openingTime: spec.openingTime, closingTime: spec.closingTime,
    courtIds: expected === 'ACTIVE' ? bookable : [], allCourtIds: courtRows.map(c => c.row.id),
  };
}

async function pendingReview(target: { facilityId: number } | { courtId: number }): Promise<number> {
  const condition = 'facilityId' in target ? eq(courtOwnerReviews.facilityId, target.facilityId) : eq(courtOwnerReviews.courtId, target.courtId);
  const [review] = await db.select({ id: courtOwnerReviews.id }).from(courtOwnerReviews)
    .where(and(condition, eq(courtOwnerReviews.status, 'PENDING'), eq(courtOwnerReviews.kind, 'ONBOARDING')));
  if (!review) throw new Error(`No pending onboarding review for ${JSON.stringify(target)}`);
  return review.id;
}
