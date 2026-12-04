import { eq, or, sql } from 'drizzle-orm';
import { db } from '../../db';
import { courtOwnerReviews, facilities, facilityImages } from '../../db/schema';
import type { MediaAccessResolver } from '../../contracts/PrivateMediaService';

/**
 * Facility-photo branch of the media resolver (plan 20).
 * - A photo shown for an ACTIVE facility: any signed-in user.
 * - A photo of a facility in another state, or one only proposed in a review (IMAGE_CHANGE, pending or
 *   decided): the facility owner and Admins.
 * Covers both the original and its thumbnail.
 */
export const facilityImageAccessResolver: MediaAccessResolver = async (media, viewer) => {
  if (media.kind !== 'IMAGE') return false;
  const [shown] = await db
    .select({ status: facilities.status, ownerId: facilities.ownerId })
    .from(facilityImages)
    .innerJoin(facilities, eq(facilities.id, facilityImages.facilityId))
    .where(or(eq(facilityImages.mediaId, media.id), eq(facilityImages.thumbMediaId, media.id)))
    .limit(1);
  if (shown) return shown.status === 'ACTIVE' || viewer.role === 'ADMIN' || viewer.id === shown.ownerId;

  if (viewer.role !== 'ADMIN' && viewer.role !== 'COURT_OWNER') return false;
  const probe = JSON.stringify([{ mediaId: media.id }]);
  const thumbProbe = JSON.stringify([{ thumbMediaId: media.id }]);
  const [proposed] = await db
    .select({ ownerId: facilities.ownerId })
    .from(courtOwnerReviews)
    .innerJoin(facilities, eq(facilities.id, courtOwnerReviews.facilityId))
    .where(sql`${courtOwnerReviews.kind} = 'IMAGE_CHANGE' AND (
      ${courtOwnerReviews.submittedValues}->'images' @> ${probe}::jsonb
      OR ${courtOwnerReviews.submittedValues}->'images' @> ${thumbProbe}::jsonb)`)
    .limit(1);
  if (!proposed) return false;
  return viewer.role === 'ADMIN' || viewer.id === proposed.ownerId;
};
