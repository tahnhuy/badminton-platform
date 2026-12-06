import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { ImageSlide } from './image-slide';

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
  return <Dialog open={index !== null} onOpenChange={open => { if (!open) onIndexChange(null); }}>
    <DialogContent className="flex max-w-270 flex-col gap-4"
      onCloseAutoFocus={event => { if (onClosed) { event.preventDefault(); onClosed(); } }}>
      <DialogTitle>{title}</DialogTitle>
      <DialogDescription className="sr-only">Dùng phím mũi tên trái, phải để xem ảnh trước, sau.</DialogDescription>
      <ImageSlide label={title} images={images} index={index ?? 0} onIndexChange={onIndexChange}
        className="h-[65dvh] min-h-60 rounded-lg bg-foreground/90 [&_img]:object-contain" />
    </DialogContent>
  </Dialog>;
}
