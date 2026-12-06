import { useRef, useState } from 'react';
import { AuthorizedImage } from '@/components/common/AuthorizedImage';
import { ImageLightbox } from '@/components/common/image-lightbox';
import { ImageSlide } from '@/components/common/image-slide';
import { cn } from '@/shared/utils/cn';
import { FacilityCoverFallback } from '../FacilityCard';

type Props = { name: string; images: { url: string; thumbUrl: string }[] };

/** Compact player gallery; owner/admin viewers keep their existing presentation. */
export function FacilityGallery({ name, images }: Props) {
  if (!images.length) return <div className="aspect-16/10 min-w-0 overflow-hidden rounded-2xl"><FacilityCoverFallback /></div>;
  return <GalleryPhotos key={images.map(image => image.url).join('|')} name={name} images={images} />;
}

function GalleryPhotos({ name, images }: Props) {
  const [selected, setSelected] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  return <div className="min-w-0">
    <ImageSlide label={name} className="aspect-16/10 rounded-2xl"
      images={images.map((image, index) => ({ url: image.url, alt: `ảnh ${index + 1} của ${name}` }))}
      index={selected} onIndexChange={setSelected}
      onOpen={(index, button) => { opener.current = button; setOpen(index); }} />
    <div role="group" aria-label="Chọn ảnh cơ sở" className="mt-3 flex gap-2 overflow-x-auto p-1">
      {images.map((image, index) => <button key={`${image.url}-${index}`} type="button" aria-label={`Chọn ảnh ${index + 1}`} aria-pressed={selected === index}
        onClick={() => setSelected(index)}
        className={cn('h-12 w-18 shrink-0 overflow-hidden rounded-lg border-2 p-0.5 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2', selected === index ? 'border-primary' : 'border-transparent opacity-70 hover:opacity-100')}>
        <span className="block size-full overflow-hidden rounded-md"><AuthorizedImage src={image.thumbUrl} alt={`Ảnh thu nhỏ ${index + 1} của ${name}`} /></span>
      </button>)}
    </div>
    <p className="mt-2 text-xs text-muted-foreground">Hình ảnh cơ sở · {images.length} ảnh</p>
    <ImageLightbox title={`Ảnh ${name}`} images={images.map((image, index) => ({ url: image.url, alt: `Ảnh ${index + 1} của ${name}` }))}
      index={open} onIndexChange={setOpen} onClosed={() => opener.current?.focus()} />
  </div>;
}
