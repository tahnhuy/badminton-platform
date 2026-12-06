import { db, FACILITY_IMAGE_MAX } from '../../db';
import { facilityImageConfig, type FacilityImagePolicy } from '../../shared/config/facility-image-config';
import { AppError } from '../../errors/AppError';
import type { UploadedImage } from '../../contracts/PrivateMediaService';
import type { TransactionContext } from '../../contracts/TransactionContext';
import { privateMediaService } from '../media/PrivateMediaService';
import { facilityImageRepository as images, type FacilityImagePair } from '../../repositories/facility/FacilityImageRepository';
import { ownerFacilityRepository } from '../../repositories/owner/OwnerFacilityRepository';
import { ownerReviewRepository as reviews } from '../../repositories/owner/OwnerReviewRepository';
import { ownerConflict, ownerMissing } from '../owner/owner-errors';
import { notifyAdmins } from '../notifications/admin-notifications';

/**
 * Facility photos (plan 20): configurable count per facility, the first one is the cover; each photo is stored with a
 * ~800 px thumbnail. Owners change photos through an IMAGE_CHANGE review: the approved set stays live
 * until an Admin approves the proposal.
 */

export const FACILITY_IMAGE_UPLOAD = {
  invalidImageCode: 'FACILITY_IMAGE_INVALID',
  maxCount: FACILITY_IMAGE_MAX,
  invalidMessage: 'Ảnh cơ sở phải là JPEG, PNG hoặc WebP, tối đa 5 MB mỗi ảnh.',
} as const;

const mediaUrl = (id: number) => `/api/v1/media/${id}`;

/** A photo currently shown for a facility. `id` is what an owner sends back to keep it in a new set. */
export interface FacilityImageDto {
  id: number;
  position: number;
  url: string;
  thumbUrl: string;
}

/** A photo inside a review proposal (not shown to players). */
export interface ProposedImageDto {
  url: string;
  thumbUrl: string;
}

/** One slot of a proposed set: keep a shown photo, or use the n-th uploaded file. */
export type ImageOrderEntry = { keepImageId: number } | { newIndex: number };

function imageDto(row: { id: number; position: number; mediaId: number; thumbMediaId: number }): FacilityImageDto {
  return { id: row.id, position: row.position, url: mediaUrl(row.mediaId), thumbUrl: mediaUrl(row.thumbMediaId) };
}

export function assertImageCount(count: number, policy: Pick<FacilityImagePolicy, 'min' | 'max'>): void {
  if (count < policy.min) {
    throw new AppError('FACILITY_IMAGES_REQUIRED', 400, `Cần ít nhất ${policy.min} ảnh cơ sở.`);
  }
  if (count > policy.max) {
    throw new AppError('FACILITY_IMAGE_LIMIT', 400, `Mỗi cơ sở tối đa ${policy.max} ảnh.`);
  }
}

function orderInvalid(message: string): never {
  throw new AppError('FACILITY_IMAGE_ORDER_INVALID', 400, message);
}

export function proposedImagesOf(values: Record<string, unknown>): FacilityImagePair[] {
  const list = Array.isArray(values.images) ? values.images : [];
  return list.flatMap(item => {
    const pair = item as Partial<FacilityImagePair>;
    return typeof pair.mediaId === 'number' && typeof pair.thumbMediaId === 'number' ? [{ mediaId: pair.mediaId, thumbMediaId: pair.thumbMediaId }] : [];
  });
}

export const facilityImageService = {
  /** Validates the count, then stores every photo with its thumbnail in `tx` (opened by privateMediaService). */
  async store(files: readonly UploadedImage[], uploaderId: number, tx: TransactionContext): Promise<FacilityImagePair[]> {
    const policy = await facilityImageConfig.get();
    if (!policy.enabled) {
      if (files.length) throw new AppError('FACILITY_IMAGE_UPLOAD_DISABLED', 403, 'Admin đang tạm tắt thêm và thay đổi ảnh cơ sở.');
      return [];
    }
    assertImageCount(files.length, policy);
    const stored = await privateMediaService.storeImagesWithThumbnails(files, uploaderId, tx, FACILITY_IMAGE_UPLOAD);
    return stored.map(pair => ({ mediaId: pair.original.id, thumbMediaId: pair.thumb.id }));
  },

  /** Replaces the shown set and returns it as DTOs (usable before the transaction commits). */
  async replace(facilityId: number, pairs: FacilityImagePair[], tx: TransactionContext): Promise<FacilityImageDto[]> {
    // Approval keeps the limits accepted when the review was submitted; retain the storage hard cap.
    assertImageCount(pairs.length, { min: 0, max: FACILITY_IMAGE_MAX });
    return (await images.replace(facilityId, pairs, tx)).map(imageDto);
  },

  /** Shown photos per facility, in order. Facilities without photos map to an empty list. */
  async listFor(facilityIds: number[]): Promise<Map<number, FacilityImageDto[]>> {
    const rows = await images.listByFacilities(facilityIds);
    const result = new Map<number, FacilityImageDto[]>(facilityIds.map(id => [id, []]));
    for (const row of rows) result.get(row.facilityId)?.push(imageDto(row));
    return result;
  },

  async listOne(facilityId: number): Promise<FacilityImageDto[]> {
    return (await this.listFor([facilityId])).get(facilityId) ?? [];
  },

  proposalDto(values: Record<string, unknown>): ProposedImageDto[] {
    return proposedImagesOf(values).map(pair => ({ url: mediaUrl(pair.mediaId), thumbUrl: mediaUrl(pair.thumbMediaId) }));
  },

  /**
   * Owner proposes a new photo set for an approved facility. `order` lists the final set: kept photos by
   * their id and new files by their upload index; every new file must be used exactly once.
   */
  async propose(ownerId: number, facilityId: number, order: ImageOrderEntry[], files: readonly UploadedImage[]) {
    const policy = await facilityImageConfig.get();
    if (!policy.enabled) throw new AppError('FACILITY_IMAGE_UPLOAD_DISABLED', 403, 'Admin đang tạm tắt thêm và thay đổi ảnh cơ sở.');
    assertImageCount(order.length, policy);
    const newIndexes = order.flatMap(entry => 'newIndex' in entry ? [entry.newIndex] : []);
    const keepIds = order.flatMap(entry => 'keepImageId' in entry ? [entry.keepImageId] : []);
    if (new Set(newIndexes).size !== newIndexes.length || new Set(keepIds).size !== keepIds.length) orderInvalid('Mỗi ảnh chỉ được dùng một lần.');
    if (newIndexes.length !== files.length || newIndexes.some(index => index < 0 || index >= files.length)) orderInvalid('Thứ tự ảnh không khớp với các ảnh tải lên.');

    return privateMediaService.transaction(async tx => {
      const facility = await ownerFacilityRepository.lock(ownerId, facilityId, tx);
      if (!facility) ownerMissing('FACILITY');
      if (!['ACTIVE', 'SUSPENDED'].includes(facility.status)) ownerConflict('IMAGE_CHANGE_REQUIRES_REVIEW', 'Facility must have completed onboarding');
      if (await reviews.pending({ facilityId }, 'IMAGE_CHANGE', tx)) ownerConflict('REVIEW_ALREADY_PENDING', 'An image change is already pending');
      const shown = new Map((await images.listByFacilities([facilityId], tx)).map(row => [row.id, row]));
      if (keepIds.some(id => !shown.has(id))) orderInvalid('Ảnh giữ lại không thuộc cơ sở này.');
      const uploaded = files.length
        ? (await privateMediaService.storeImagesWithThumbnails(files, ownerId, tx, FACILITY_IMAGE_UPLOAD)).map(pair => ({ mediaId: pair.original.id, thumbMediaId: pair.thumb.id }))
        : [];
      const proposal: FacilityImagePair[] = order.map(entry => {
        if ('newIndex' in entry) return uploaded[entry.newIndex];
        const row = shown.get(entry.keepImageId)!;
        return { mediaId: row.mediaId, thumbMediaId: row.thumbMediaId };
      });
      const review = await reviews.create({ facilityId, kind: 'IMAGE_CHANGE', submittedValues: { images: proposal }, status: 'PENDING', submittedBy: ownerId }, tx);
      await notifyAdmins(tx, {
        type: 'ADMIN_FACILITY_SUBMITTED',
        title: 'Yêu cầu đổi ảnh cơ sở chờ duyệt',
        content: `Cơ sở "${facility.name}" vừa gửi bộ ảnh mới để chờ Admin duyệt.`,
        resource: { type: 'ADMIN_FACILITY', id: facilityId },
        dedupKey: `admin-facility:${facilityId}:${review.id}`,
      });
      return { reviewId: review.id, status: review.status, images: this.proposalDto(review.submittedValues) };
    });
  },

  /** Owner withdraws a pending proposal (never decided, so removing it keeps the decided history intact). */
  async withdraw(ownerId: number, facilityId: number) {
    return db.transaction(async tx => {
      const facility = await ownerFacilityRepository.lock(ownerId, facilityId, tx);
      if (!facility) ownerMissing('FACILITY');
      const pending = await reviews.pending({ facilityId }, 'IMAGE_CHANGE', tx);
      if (!pending) ownerMissing('REVIEW');
      await reviews.removePending(pending.id, tx);
      return { reviewId: pending.id, withdrawn: true };
    });
  },
};
