import { FACILITY_IMAGE_MIN } from '@/shared/constants/facility-amenities';
import { imageSetParts, type ImageSetItem } from './image-set';

/** Photos, amenities and rules of a new facility (plan 20), shared by the Owner and Admin create forms. */
export interface FacilityExtrasDraft { images: ImageSetItem[]; amenities: string[]; rules: string }
export const emptyFacilityExtras = (): FacilityExtrasDraft => ({ images: [], amenities: [], rules: '' });

export function photosError(images: ImageSetItem[]): string {
  return images.length < FACILITY_IMAGE_MIN ? `Cần ít nhất ${FACILITY_IMAGE_MIN} ảnh cơ sở.` : '';
}

/** Multipart body: `payload` JSON (form values + amenities + rules) and the photos in display order. */
export function facilityFormData(values: Record<string, unknown>, extras: FacilityExtrasDraft): FormData {
  const body = new FormData();
  body.append('payload', JSON.stringify({ ...values, amenities: extras.amenities, rules: extras.rules.trim() || null }));
  for (const file of imageSetParts(extras.images).files) body.append('images', file);
  return body;
}
