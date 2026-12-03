import { AuthorizedImage } from './AuthorizedImage';

/** Read-only grid of facility photos (thumbnails, first = cover). */
export function FacilityPhotoGrid({ images, label }: { images: { thumbUrl: string }[]; label: string }) {
  return <ol aria-label={label} className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
    {images.map((image, index) => <li key={image.thumbUrl} className="relative overflow-hidden rounded-lg border border-border bg-muted">
      <div className="aspect-4/3"><AuthorizedImage src={image.thumbUrl} alt={`${label} ${index + 1}`} /></div>
      {index === 0 && <span className="absolute left-2 top-2 rounded-full bg-primary px-2.5 py-1 text-xs font-bold text-primary-foreground shadow-sm">Ảnh bìa</span>}
    </li>)}
  </ol>;
}
