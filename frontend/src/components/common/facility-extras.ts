import type { FacilityImagePolicy } from '@/shared/hooks/use-facility-image-policy';
import { imageSetParts, type ImageSetItem } from './image-set';

/** Photos, amenities and rules of a new facility (plan 20), shared by the Owner and Admin create forms. */
export interface FacilityExtrasDraft { images: ImageSetItem[]; amenities: string[]; rules: string }
export const emptyFacilityExtras = (): FacilityExtrasDraft => ({ images: [], amenities: [], rules: '' });

export function photosError(images: ImageSetItem[], policy: FacilityImagePolicy): string {
  if (!policy.enabled) return '';
  if (images.length < policy.min) return `Cần ít nhất ${policy.min} ảnh cơ sở.`;
  if (images.length > policy.max) return `Mỗi cơ sở tối đa ${policy.max} ảnh.`;
  return '';
}

/** Multipart body: `payload` JSON (form values + amenities + rules) and the photos in display order. */
export function facilityFormData(values: Record<string, unknown>, extras: FacilityExtrasDraft, includeImages = true): FormData {
  const body = new FormData();
  body.append('payload', JSON.stringify({ ...values, amenities: extras.amenities, rules: extras.rules.trim() || null }));
  for (const file of includeImages ? imageSetParts(extras.images).files : []) body.append('images', file);
  return body;
}
