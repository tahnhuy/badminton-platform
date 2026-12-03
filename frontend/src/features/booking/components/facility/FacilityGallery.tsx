import { useRef, useState } from 'react';
import { Images } from 'lucide-react';
import { AuthorizedImage } from '@/components/common/AuthorizedImage';
import { ImageLightbox } from '@/components/common/image-lightbox';
import { FacilityCoverFallback } from '../FacilityCard';

const THUMBS = 3;

/**
 * Photos of the facility hero (plan 20, mock 4): the cover large, three thumbnails and a "+N ảnh" tile; any
 * of them opens the lightbox at that photo. Without photos the court-line art stands in.
 */
export function FacilityGallery({ name, images }: { name: string; images: { url: string; thumbUrl: string }[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  if (!images.length) return <div className="aspect-16/10 overflow-hidden rounded-2xl"><FacilityCoverFallback /></div>;

  const show = (index: number, button: HTMLButtonElement) => { opener.current = button; setOpen(index); };
  const tile = 'relative block size-full overflow-hidden rounded-lg outline-none ring-primary-foreground/80 focus-visible:ring-2';
  const thumbs = images.slice(1, 1 + THUMBS);
  const more = images.length - 1 - thumbs.length;
  return <div className="grid min-w-0 gap-2 sm:grid-cols-[minmax(0,1fr)_7rem]">
    <button type="button" aria-label={`Xem ảnh 1 của ${name}`} className={`${tile} aspect-16/10 rounded-2xl`} onClick={event => show(0, event.currentTarget)}>
      <AuthorizedImage src={images[0].thumbUrl} alt={`Ảnh bìa ${name}`} />
    </button>
    {thumbs.length > 0 && <ul aria-label="Ảnh khác" className="grid grid-cols-3 gap-2 sm:grid-cols-1 sm:grid-rows-3">
      {thumbs.map((image, offset) => {
        const index = offset + 1;
        const last = offset === thumbs.length - 1 && more > 0;
        return <li key={image.thumbUrl} className="aspect-4/3 sm:aspect-auto">
          <button type="button" aria-label={last ? `Xem thêm ${more} ảnh của ${name}` : `Xem ảnh ${index + 1} của ${name}`} className={tile} onClick={event => show(index, event.currentTarget)}>
            <AuthorizedImage src={image.thumbUrl} alt="" />
            {last && <span className="absolute inset-0 flex items-center justify-center gap-1.5 bg-foreground/55 text-sm font-semibold text-primary-foreground">
              <Images aria-hidden="true" className="size-4" />+{more} ảnh
            </span>}
          </button>
        </li>;
      })}
    </ul>}
    <ImageLightbox title={`Ảnh ${name}`} images={images.map((image, index) => ({ url: image.url, alt: `Ảnh ${index + 1} của ${name}` }))}
      index={open} onIndexChange={setOpen} onClosed={() => opener.current?.focus()} />
  </div>;
}
