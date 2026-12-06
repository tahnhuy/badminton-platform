import { asc, eq, inArray } from 'drizzle-orm';
import { db, facilityImages } from '../../db';
import type { OwnerExecutor, OwnerTransaction } from '../owner/owner-db';

/** A stored original with its thumbnail, in display order (index 0 = cover). */
export interface FacilityImagePair {
  mediaId: number;
  thumbMediaId: number;
}

/** Photos shown for facilities (plan 20). Proposed photos live in IMAGE_CHANGE reviews, not here. */
export const facilityImageRepository = {
  async listByFacilities(facilityIds: number[], executor: OwnerExecutor = db) {
    if (facilityIds.length === 0) return [];
    return executor.select().from(facilityImages)
      .where(inArray(facilityImages.facilityId, facilityIds))
      .orderBy(asc(facilityImages.facilityId), asc(facilityImages.position));
  },

  /** Replaces the whole set; positions follow the array order (1 = cover). Media rows are kept. */
  async replace(facilityId: number, images: FacilityImagePair[], tx: OwnerTransaction) {
    await tx.delete(facilityImages).where(eq(facilityImages.facilityId, facilityId));
    if (images.length === 0) return [];
    return tx.insert(facilityImages)
      .values(images.map((image, index) => ({ facilityId, mediaId: image.mediaId, thumbMediaId: image.thumbMediaId, position: index + 1 })))
      .returning();
  },
};
