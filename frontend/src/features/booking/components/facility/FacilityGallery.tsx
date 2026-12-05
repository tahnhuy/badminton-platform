import { FacilityPhotoGrid } from '@/components/common/facility-photo-grid';
import { FacilityCoverFallback } from '../FacilityCard';

/** The facility's approved photos, with a bounded horizontal slide and full-size viewer. */
export function FacilityGallery({ name, images }: { name: string; images: { url: string; thumbUrl: string }[] }) {
  if (!images.length) return <div className="aspect-16/10 overflow-hidden rounded-2xl"><FacilityCoverFallback /></div>;
  return <FacilityPhotoGrid label={name} images={images} />;
}
