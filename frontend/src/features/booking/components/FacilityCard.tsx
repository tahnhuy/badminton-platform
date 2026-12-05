import { Link } from 'react-router-dom';
import { CalendarCheck, Clock, MapPin } from 'lucide-react';
import { ImageSlide } from '@/components/common/image-slide';
import { Button } from '@/components/ui/button';
import { amenityOf } from '@/shared/constants/facility-amenities';
import { cn } from '@/shared/utils/cn';
import { formatCurrency, formatTimeRange } from '../utils/booking';
import type { FacilitySearchItem } from '../types/booking';

/** Court-line art shown when a facility has no photo yet (plan 20); decorative. */
export function FacilityCoverFallback({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn('relative flex size-full items-center justify-center overflow-hidden bg-linear-to-br from-primary to-brand-hover', className)}>
    <svg viewBox="0 0 320 200" className="h-3/4 w-auto text-primary-foreground/35">
      <g fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="30" y="20" width="260" height="160" rx="4" />
        <path d="M46 20v160M274 20v160M30 42h260M30 158h260M30 76h260M30 124h260M160 20v56m0 48v56" />
        <path d="M14 100h292" strokeDasharray="5 5" strokeWidth="3" />
      </g>
    </svg>
  </div>;
}

const MAX_CHIPS = 3;

interface FacilityCardProps {
  item: FacilitySearchItem;
  /** Search date: kept on the links so the facility page opens on the same day. */
  date: string;
  from?: string;
  to?: string;
  layout: 'grid' | 'list';
  linkTo: (path: string) => string;
}

/**
 * One facility of the search (plan 20, mock 1): cover photo, address, hours, a few amenities and price; the
 * whole card opens the facility page and "Đặt sân" opens it at the quick booking panel. With a time window the card says how many courts are free in it.
 */
export function FacilityCard({ item, date, from, to, layout, linkTo }: FacilityCardProps) {
  const { facility, priceFrom, cover, amenities, availableCourtCount, courtCount } = item;
  const headingId = `facility-${facility.id}`;
  const address = facility.address.includes(facility.city) ? facility.address : [facility.address, facility.ward, facility.district, facility.city].filter(Boolean).join(', ');
  const chips = amenities.flatMap(code => amenityOf(code) ?? []);
  const window = from && to ? `&from=${from}&to=${to}` : '';
  const detail = linkTo(`/facilities/${facility.id}?date=${date}${window}`);
  const list = layout === 'list';

  // The title link stretches over the card; the photo link preserves clicks on its slide.
  // Slide controls and the booking action sit above that link without nesting interactive elements.
  return <article aria-labelledby={headingId}
    className={cn('group relative flex min-w-0 overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow hover:shadow-float focus-within:ring-2 focus-within:ring-ring',
      list ? 'flex-col sm:flex-row' : 'h-full flex-col')}>
    <div className={cn('relative shrink-0 overflow-hidden bg-muted', list ? 'aspect-16/10 sm:aspect-auto sm:w-64' : 'aspect-16/10')}>
      <ImageSlide key={facility.id} href={detail} label={`Ảnh ${facility.name}`} className="relative z-1 h-full min-h-48"
        images={(item.images ?? (cover ? [cover] : [])).map((image, index) => ({ url: image.thumbUrl, alt: `Ảnh ${index + 1} của ${facility.name}` }))}
        fallback={<FacilityCoverFallback />} />
      {availableCourtCount !== null && <span className="pointer-events-none absolute left-3 top-3 z-2 inline-flex items-center gap-1 rounded-full bg-card/95 px-2.5 py-1 text-xs font-semibold text-primary shadow-sm">
        <CalendarCheck aria-hidden="true" className="size-3.5" />Còn trống {availableCourtCount}/{courtCount} sân
      </span>}
    </div>
    <div className="flex min-w-0 flex-1 flex-col gap-3 p-4 sm:p-5">
      <h3 id={headingId} className="line-clamp-2 text-base font-bold leading-snug tracking-tight">
        <Link to={detail} className="outline-none after:absolute after:inset-0 after:content-[''] group-hover:text-primary">{facility.name}</Link>
      </h3>
      <dl className="grid gap-1.5 text-sm text-muted-foreground">
        <div className="flex gap-2"><MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0" /><dt className="sr-only">Địa chỉ</dt><dd className="line-clamp-2">{address}</dd></div>
        <div className="flex gap-2"><Clock aria-hidden="true" className="mt-0.5 size-4 shrink-0" /><dt className="sr-only">Giờ mở cửa</dt><dd>{formatTimeRange(facility.openingTime, facility.closingTime)}</dd></div>
      </dl>
      {chips.length > 0 && <ul aria-label="Tiện ích" className="flex flex-wrap gap-1.5">
        {chips.slice(0, MAX_CHIPS).map(({ code, label, Icon }) => <li key={code} className="inline-flex items-center gap-1 rounded-full bg-soft px-2.5 py-1 text-xs text-foreground ring-1 ring-border">
          <Icon aria-hidden="true" className="size-3.5 text-primary" />{label}
        </li>)}
        {chips.length > MAX_CHIPS && <li className="inline-flex items-center rounded-full bg-soft px-2.5 py-1 text-xs font-semibold text-muted-foreground ring-1 ring-border">
          +{chips.length - MAX_CHIPS}<span className="sr-only"> tiện ích khác</span>
        </li>}
      </ul>}
      <div className="mt-auto flex flex-wrap items-end justify-between gap-3 border-t border-border pt-3">
        <p className="flex flex-col text-xs text-muted-foreground">Giá từ<span><span className="text-xl font-extrabold tracking-tight text-primary">{formatCurrency(priceFrom)}</span>/giờ</span></p>
        <Button asChild className="relative z-1 h-11"><Link to={`${detail}#dat-san`}>Đặt sân<span className="sr-only"> tại {facility.name}</span></Link></Button>
      </div>
    </div>
  </article>;
}
