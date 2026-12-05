import { useRef, useState } from 'react';
import { ImageSlide } from './image-slide';
import { ImageLightbox } from './image-lightbox';

/** Facility photo viewer; retained export name for existing owner/admin consumers. */
export function FacilityPhotoGrid({ images, label }: { images: { thumbUrl: string; url?: string }[]; label: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  return <div className="min-w-0">
    <ImageSlide key={images.map(image => image.thumbUrl).join('|')} label={label} className="aspect-16/10 rounded-2xl"
      images={images.map((image, index) => ({ url: image.thumbUrl, alt: `ảnh ${index + 1} của ${label}` }))}
      onOpen={(index, button) => { opener.current = button; setOpen(index); }} />
    <ImageLightbox title={`Ảnh ${label}`} images={images.map((image, index) => ({ url: image.url ?? image.thumbUrl, alt: `Ảnh ${index + 1} của ${label}` }))}
      index={open} onIndexChange={setOpen} onClosed={() => opener.current?.focus()} />
  </div>;
}
