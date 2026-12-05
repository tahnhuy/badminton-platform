import { useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/shared/utils/cn';
import { AuthorizedImage } from './AuthorizedImage';

interface ImageSlideProps {
  images: { url: string; alt: string }[];
  label: string;
  index?: number;
  onIndexChange?: (index: number) => void;
  onOpen?: (index: number, button: HTMLButtonElement) => void;
  className?: string;
  fallback?: ReactNode;
  href?: string;
}

/** Bounded horizontal photo viewer, shared by facility cards, review panels and lightboxes. */
export function ImageSlide({ images, label, index, onIndexChange, onOpen, className, fallback, href }: ImageSlideProps) {
  const [selection, setSelection] = useState({ key: '', index: 0 });
  const identity = images.map(image => image.url).join('|');
  const current = Math.max(0, Math.min(index ?? (selection.key === identity ? selection.index : 0), images.length - 1));
  const root = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const suppressClickUntil = useRef(0);
  const select = (next: number) => {
    const bounded = Math.max(0, Math.min(next, images.length - 1));
    if (onIndexChange) onIndexChange(bounded);
    else setSelection({ key: identity, index: bounded });
  };
  const step = (delta: number) => { root.current?.focus({ preventScroll: true }); select(current + delta); };
  const empty = fallback ?? <p className="flex size-full items-center justify-center text-sm text-muted-foreground">Chưa có ảnh.</p>;
  const trackStyle = { transform: `translateX(-${current * 100}%)` };
  return <div ref={root} role="region" aria-roledescription="trình chiếu ảnh" aria-label={label} tabIndex={images.length > 1 ? 0 : undefined}
    className={cn('relative isolate min-w-0 touch-pan-y overflow-hidden bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring', className)}
    onKeyDown={event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault(); event.stopPropagation(); step(event.key === 'ArrowLeft' ? -1 : 1);
      }
    }}
    onTouchStart={event => { const point = event.touches[0]; touch.current = { x: point.clientX, y: point.clientY }; suppressClickUntil.current = 0; }}
    onTouchEnd={event => {
      const start = touch.current; touch.current = null;
      if (!start) return;
      const point = event.changedTouches[0];
      const dx = point.clientX - start.x;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(point.clientY - start.y)) {
        suppressClickUntil.current = performance.now() + 500; select(current + (dx < 0 ? 1 : -1));
      }
    }}
    onTouchCancel={() => { touch.current = null; }}
    onClickCapture={event => { if (performance.now() < suppressClickUntil.current) { event.preventDefault(); event.stopPropagation(); suppressClickUntil.current = 0; } }}>
    {!images.length ? (href ? <Link to={href} tabIndex={-1} aria-label={label} className="block size-full">{empty}</Link> : empty)
      : <div className="flex size-full motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out" style={trackStyle}>
        {images.map((image, at) => <div key={`${image.url}-${at}`} aria-hidden={at !== current} className="size-full min-w-0 shrink-0">
          {onOpen ? <button type="button" tabIndex={at === current ? 0 : -1} aria-label={`Xem ${image.alt}`} className="block size-full outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
            onClick={event => onOpen(current, event.currentTarget)}><AuthorizedImage src={image.url} alt={image.alt} /></button>
            : href ? <Link to={href} tabIndex={-1} className="block size-full"><AuthorizedImage src={image.url} alt={image.alt} /></Link>
            : <AuthorizedImage src={image.url} alt={image.alt} />}
        </div>)}
      </div>}
    {current > 0 && <Button type="button" variant="outline" size="icon" aria-label="Ảnh trước" className="absolute left-2 top-1/2 z-10 size-11 -translate-y-1/2 rounded-full bg-card/95 shadow-sm" onClick={() => step(-1)}><ChevronLeft aria-hidden="true" /></Button>}
    {current < images.length - 1 && <Button type="button" variant="outline" size="icon" aria-label="Ảnh sau" className="absolute right-2 top-1/2 z-10 size-11 -translate-y-1/2 rounded-full bg-card/95 shadow-sm" onClick={() => step(1)}><ChevronRight aria-hidden="true" /></Button>}
    {images.length > 0 && <p aria-live="polite" aria-atomic="true" className="pointer-events-none absolute bottom-2 right-2 rounded-full bg-card/95 px-2.5 py-1 text-xs font-semibold tabular-nums text-foreground">{current + 1} / {images.length}</p>}
  </div>;
}
