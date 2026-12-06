import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarX, CloudOff } from 'lucide-react';
import { EmptyState } from '@/components/common/empty-state';
import { PageContainer, PageHeader } from '@/components/common/page-layout';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/shared/utils/cn';
import { staggerClass } from '@/shared/utils/stagger';
import { useBookingMatchContext } from '../hooks/useBookingMatchContext';
import { MatchBookingContext } from '../components/MatchBookingContext';
import { bookingService } from '../services/bookingService';
import { addDaysIso, formatCurrency, formatDuration, priceForWindow, timeToMinutes, todayIso } from '../utils/booking';
import { bookingDurationPolicy } from '../utils/quickBook';
import type { CourtAvailability } from '../types/booking';

const DAYS = 7;

interface DayInfo {
  date: string;
  availability: CourtAvailability | null;
  failed: boolean;
}

function weekdayLabel(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number);
  return new Intl.DateTimeFormat('vi-VN', { weekday: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(year, month - 1, day)));
}
const dayMonth = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

/**
 * Booking step 1/3: pick one of the next seven days. Each day reads the court's availability on its own, so
 * a day whose request failed says so (and can be retried) instead of looking fully booked.
 */
export function SelectDatePage() {
  const { forMatch } = useBookingMatchContext();
  const { courtId: courtIdParam } = useParams();
  const courtId = Number(courtIdParam);
  const navigate = useNavigate();
  const [days, setDays] = useState<DayInfo[]>([]);
  const [status, setStatus] = useState<'loading' | 'success'>('loading');

  const load = useCallback(async () => {
    if (!Number.isFinite(courtId)) return;
    setStatus('loading');
    const start = todayIso();
    const dates = Array.from({ length: DAYS }, (_, index) => addDaysIso(start, index));
    const results = await Promise.allSettled(dates.map(date => bookingService.getCourtAvailability(courtId, date)));
    setDays(results.map((result, index) => ({
      date: dates[index],
      availability: result.status === 'fulfilled' ? result.value : null,
      failed: result.status === 'rejected' || !bookingDurationPolicy(result.value),
    })));
    setStatus('success');
  }, [courtId]);

  useEffect(() => { void load(); }, [load]);

  const back = <Button asChild variant="outline" className="h-11">
    <Link to={forMatch('/courts')}><ArrowLeft aria-hidden="true" />Danh sách sân</Link>
  </Button>;

  if (!Number.isFinite(courtId)) return <PageContainer className="max-w-5xl">
    <PageHeader title="Chọn ngày chơi" actions={back} />
    <EmptyState icon={CalendarX} title="Sân không hợp lệ" description="Đường dẫn không hợp lệ." />
  </PageContainer>;

  const courtName = days.find(day => day.availability)?.availability?.court.name;
  const allFailed = status === 'success' && days.every(day => day.failed);
  const today = todayIso();

  return <PageContainer className="max-w-5xl">
    <MatchBookingContext />
    <div className="flex flex-col gap-2">
      <p className="text-xs font-bold uppercase tracking-widest text-primary">Bước 1/3</p>
      <PageHeader title="Chọn ngày chơi" actions={back}
        description={status === 'loading' ? 'Đang kiểm tra lịch 7 ngày tới…' : `${courtName ?? 'Sân'} · chọn 1 trong 7 ngày tới`} />
    </div>

    {status === 'loading' && <div role="status" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      <span className="sr-only">Đang tải lịch…</span>
      {Array.from({ length: DAYS }, (_, index) => <div key={index} className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-4 shadow-sm">
        <Skeleton className="h-3 w-10" /><Skeleton className="h-6 w-16" /><Skeleton className="h-3 w-20" /><Skeleton className="h-3 w-24" />
      </div>)}
    </div>}

    {allFailed && <EmptyState icon={CloudOff} title="Không tải được lịch sân" description="Kiểm tra kết nối rồi thử lại."
      action={{ label: 'Thử lại', onClick: () => void load() }} />}

    {status === 'success' && !allFailed && <ul aria-label="7 ngày tới" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {days.map((day, index) => {
        const policy = bookingDurationPolicy(day.availability);
        const duration = policy?.minDurationMinutes ?? 0;
        const intervals = policy ? (day.availability?.intervals ?? []).filter(interval => timeToMinutes(interval.endTime) - timeToMinutes(interval.startTime) >= duration) : [];
        const cheapest = intervals.reduce<number | null>((min, interval) => {
          const price = priceForWindow(interval, interval.startTime, duration);
          return price !== null && (min === null || price < min) ? price : min;
        }, null);
        const full = !day.failed && intervals.length === 0;
        const disabled = day.failed || full || !policy;
        const isToday = day.date === today;
        const state = day.failed || !policy ? 'Không tải được' : full ? 'Hết chỗ' : `${intervals.length} khung giờ`;
        return <li key={day.date} className={staggerClass(index)}>
          <button type="button" disabled={disabled} onClick={() => navigate(forMatch(`/courts/${courtId}?date=${day.date}`))}
            aria-label={`${isToday ? 'Hôm nay, ' : ''}${weekdayLabel(day.date)} ${dayMonth(day.date)}: ${state}${!disabled ? `, từ ${formatCurrency(cheapest)} cho ${formatDuration(duration)}` : ''}`}
            className={cn('flex size-full min-h-32 flex-col items-start gap-1 rounded-2xl border p-4 text-left shadow-sm outline-none transition-[border-color,box-shadow,background-color] focus-visible:ring-2 focus-visible:ring-ring motion-safe:transition-[border-color,box-shadow,background-color,scale] motion-safe:active:scale-98',
              disabled ? 'cursor-not-allowed border-border bg-muted/60 text-muted-foreground shadow-none' : 'border-border bg-card hover:border-primary/40 hover:shadow-float')}>
            <span className="flex w-full items-center justify-between gap-2 text-xs font-bold uppercase text-muted-foreground">
              {weekdayLabel(day.date)}
              {isToday && <span className="rounded-full bg-accent px-2 py-0.5 text-2xs normal-case text-primary">Hôm nay</span>}
            </span>
            <span className={cn('text-xl font-extrabold tabular-nums', !disabled && 'text-foreground')}>{dayMonth(day.date)}</span>
            <span className={cn('mt-auto text-xs font-semibold', day.failed ? 'text-danger' : disabled ? 'text-muted-foreground' : 'text-primary')}>{state}</span>
            {!disabled && <span className="text-xs text-muted-foreground">Từ {formatCurrency(cheapest)}/{formatDuration(duration)}</span>}
          </button>
        </li>;
      })}
    </ul>}

    {status === 'success' && !allFailed && days.some(day => day.failed) && <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-caution-bg p-4 text-sm">
      <span>Một số ngày chưa tải được lịch.</span>
      <Button type="button" variant="outline" className="h-11" onClick={() => void load()}>Tải lại lịch</Button>
    </div>}
  </PageContainer>;
}
