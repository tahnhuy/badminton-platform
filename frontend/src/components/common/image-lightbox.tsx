import type { KeyboardEvent } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { AuthorizedImage } from './AuthorizedImage';

interface ImageLightboxProps {
  title: string;
  images: { url: string; alt: string }[];
  /** Index of the open photo, or null when closed. */
  index: number | null;
  onIndexChange: (index: number | null) => void;
  /** Called after closing; the opener restores focus itself (the dialog is opened from state, not a trigger). */
  onClosed?: () => void;
}

/**
 * Full-size photo viewer (plan 20): Radix dialog (focus trap, Escape, focus return), previous/next buttons
 * and arrow keys, a "3 / 8" counter. Photos are private media, loaded with the session like every image.
 */
export function ImageLightbox({ title, images, index, onIndexChange, onClosed }: ImageLightboxProps) {
  const count = images.length;
  const current = index === null ? null : images[index];
  const step = (delta: number) => { if (index !== null && count > 1) onIndexChange((index + delta + count) % count); };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); step(-1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); step(1); }
  };
  return <Dialog open={index !== null} onOpenChange={open => { if (!open) onIndexChange(null); }}>
    <DialogContent className="flex max-w-270 flex-col gap-4" onKeyDown={onKeyDown}
      onCloseAutoFocus={event => { if (onClosed) { event.preventDefault(); onClosed(); } }}>
      <DialogTitle>{title}</DialogTitle>
      <DialogDescription className="sr-only">Dùng phím mũi tên trái, phải để xem ảnh trước, sau.</DialogDescription>
      {current && <div className="flex max-h-[70dvh] min-h-60 items-center justify-center overflow-hidden rounded-lg bg-foreground/90 [&_img]:max-h-[70dvh] [&_img]:object-contain">
        <AuthorizedImage key={current.url} src={current.url} alt={current.alt} />
      </div>}
      {count > 1 && index !== null && <div className="flex items-center justify-between gap-3">
        <Button type="button" variant="outline" className="h-11" onClick={() => step(-1)}><ChevronLeft aria-hidden="true" />Ảnh trước</Button>
        <p aria-live="polite" className="text-sm font-semibold tabular-nums">{index + 1} / {count}</p>
        <Button type="button" variant="outline" className="h-11" onClick={() => step(1)}>Ảnh sau<ChevronRight aria-hidden="true" /></Button>
      </div>}
    </DialogContent>
  </Dialog>;
}
