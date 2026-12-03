import { Link } from 'react-router-dom';
import { Layers } from 'lucide-react';
import { CourtNumberArt } from '@/components/common/court-number-art';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/shared/utils/cn';
import { formatCurrency } from '../../utils/booking';
import type { CourtDayStatus } from '../../utils/courtDayStatus';
import type { FacilityCourt } from '../../types/booking';

const SURFACE: Record<string, string> = { PVC: 'Thảm PVC', WOOD: 'Sàn gỗ', PU_ACRYLIC: 'PU / Acrylic', OTHER: 'Mặt sân khác' };
const DOT: Record<CourtDayStatus['tone'], string> = {
  free: 'bg-primary', soon: 'bg-caution', busy: 'bg-danger', full: 'bg-muted-foreground', maintenance: 'bg-danger',
};
const CHIP: Record<CourtDayStatus['tone'], string> = {
  free: 'bg-success-bg text-success', soon: 'bg-caution-bg text-caution', busy: 'bg-danger-bg text-danger',
  full: 'bg-muted text-muted-foreground', maintenance: 'bg-danger-bg text-danger',
};

/** "Sân 01" → "01"; any other name keeps its last word or number for the court art. */
function shortLabel(name: string) {
  const match = /(\d+)\s*$/.exec(name);
  return match ? match[1].padStart(2, '0') : name.split(/\s+/).at(-1)?.slice(0, 3) ?? '';
}

/**
 * One court of the facility page (plan 20, mock 4): numbered court art, the state on the chosen day (text
 * + dot), surface, verified standards, price range and actions to view the schedule or select the court in quick booking.
 */
export function FacilityCourtCard({ court, status, scheduleTo, onBook }: { court: FacilityCourt; status: CourtDayStatus | null; scheduleTo: string; onBook: () => void }) {
  const surface = [court.surfaceType ? SURFACE[court.surfaceType] ?? court.surfaceType : null, court.surfaceBrand, court.surfaceThicknessMm ? `${court.surfaceThicknessMm} mm` : null].filter(Boolean).join(' · ');
  // A court that is not taking bookings (paused or under maintenance) keeps a disabled action saying why.
  const blocked = court.status !== 'ACTIVE' ? 'Tạm ngưng đặt sân' : status?.tone === 'maintenance' ? 'Đang bảo trì' : null;
  const shown: CourtDayStatus | null = court.status !== 'ACTIVE' ? { tone: 'maintenance', label: 'Tạm ngưng' } : status;
  const price = court.priceTo && court.priceFrom != null && court.priceTo > court.priceFrom
    ? `${formatCurrency(court.priceFrom)} – ${formatCurrency(court.priceTo)}` : formatCurrency(court.priceFrom);
  return <article aria-label={court.name} className="flex h-full min-w-0 gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm transition-shadow hover:shadow-float">
    <CourtNumberArt label={shortLabel(court.name)} className="w-24 shrink-0 self-stretch sm:w-28" />
    <div className="flex min-w-0 flex-1 flex-col gap-2">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-base font-bold">{court.name}</h3>
        {shown && <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold', CHIP[shown.tone])}>
          <span aria-hidden="true" className={cn('size-1.5 rounded-full', DOT[shown.tone])} />{shown.label}
        </span>}
      </div>
      {surface && <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><Layers aria-hidden="true" className="size-3.5 shrink-0" />{surface}</p>}
      {court.standards.length > 0 && <ul aria-label="Tiêu chuẩn sân" className="flex flex-wrap gap-1.5">
        {court.standards.map(standard => <li key={standard.code}><Badge variant="success">{standard.name}</Badge></li>)}
      </ul>}
      <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-1">
        <p className="text-sm"><span className="font-bold text-primary">{price}</span><span className="text-muted-foreground">/giờ</span></p>
        {blocked
          ? <Button type="button" variant="outline" className="h-11" disabled>{blocked}</Button>
          : <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" className="h-11"><Link to={scheduleTo}>Xem lịch<span className="sr-only"> {court.name}</span></Link></Button>
            <Button type="button" className="h-11" onClick={onBook}>Đặt sân<span className="sr-only"> {court.name}</span></Button>
          </div>}
      </div>
    </div>
  </article>;
}
