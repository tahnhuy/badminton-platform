import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ChevronRight, Clock3, CloudOff, LayoutGrid, MapPin, Phone } from 'lucide-react';
import { EmptyState } from '@/components/common/empty-state';
import { PageContainer } from '@/components/common/page-layout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { staggerClass } from '@/shared/utils/stagger';
import { ApiError } from '../../../shared/api/http-client';
import { useBookingMatchContext } from '../hooks/useBookingMatchContext';
import { MatchBookingContext } from '../components/MatchBookingContext';
import { bookingService } from '../services/bookingService';
import { formatCurrency, formatTimeRange, todayIso } from '../utils/booking';
import type { FacilityCourt, FacilityDetail } from '../types/booking';

/** Facility page: who runs the courts, where and when, and a card per court leading to its schedule. */
export function FacilityDetailPage() {
  const { forMatch } = useBookingMatchContext();
  const { facilityId: facilityIdParam } = useParams();
  const [searchParams] = useSearchParams();
  const facilityId = Number(facilityIdParam);
  const date = searchParams.get('date') || todayIso();

  const [facility, setFacility] = useState<FacilityDetail | null>(null);
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!Number.isFinite(facilityId)) { setStatus('error'); setError('Đường dẫn không hợp lệ.'); return; }
    setStatus('loading');
    try {
      setFacility(await bookingService.getFacilityDetail(facilityId, date));
      setStatus('success');
    } catch (err) {
      setStatus('error');
      setError(err instanceof ApiError ? err.message : 'Không thể tải cơ sở.');
    }
  }, [facilityId, date]);

  useEffect(() => { void load(); }, [load]);

  const back = <Button asChild variant="outline" className="h-11 w-fit bg-card">
    <Link to={forMatch('/courts')}><ArrowLeft aria-hidden="true" />Quay lại danh sách sân</Link>
  </Button>;

  if (status === 'loading') return <PageContainer>
    {back}
    <div role="status" className="flex flex-col gap-6">
      <span className="sr-only">Đang tải thông tin cơ sở…</span>
      <Skeleton className="h-52 rounded-panel" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map(index => <Skeleton key={index} className="h-44 rounded-2xl" />)}</div>
    </div>
  </PageContainer>;

  if (status === 'error' || !facility) return <PageContainer>
    {back}
    <EmptyState icon={CloudOff} title="Không tải được cơ sở" description={error ?? 'Cơ sở không tồn tại.'}
      action={Number.isFinite(facilityId) ? { label: 'Thử lại', onClick: () => void load() } : undefined} />
  </PageContainer>;

  const address = [facility.address, facility.ward, facility.district, facility.city].filter(Boolean).join(', ');

  return <PageContainer>
    <MatchBookingContext />
    <section aria-labelledby="facility-name" className="relative isolate flex flex-col gap-5 overflow-hidden rounded-panel border border-primary bg-primary bg-linear-to-br from-primary to-brand-hover p-6 text-primary-foreground shadow-panel motion-safe:animate-rise sm:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-col gap-3">
          <Badge className="w-fit border border-primary-foreground/20 bg-primary-foreground/10 text-primary-foreground">CƠ SỞ</Badge>
          <h1 id="facility-name" className="text-2xl font-extrabold tracking-tight sm:text-3xl">{facility.name}</h1>
        </div>
        <Button asChild variant="outline" className="h-11 w-fit shrink-0 bg-card/95 text-foreground">
          <Link to={forMatch('/courts')}><ArrowLeft aria-hidden="true" />Quay lại danh sách sân</Link>
        </Button>
      </div>
      {facility.description && <p className="max-w-2xl text-sm leading-6 text-primary-foreground/90">{facility.description}</p>}
      <div className="flex max-w-2xl flex-col gap-3 text-sm">
        <p className="flex items-start gap-2 text-primary-foreground/85"><MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0" />{address}</p>
        <div className="flex flex-wrap gap-2">
          <p className="flex w-fit items-center gap-2 rounded-lg border border-primary-foreground/20 bg-primary-foreground/10 px-3 py-2 text-xs font-medium">
            <Clock3 aria-hidden="true" className="size-4" />Giờ mở cửa: {formatTimeRange(facility.openingTime, facility.closingTime)}
          </p>
          <p className="flex w-fit items-center gap-2 rounded-lg border border-primary-foreground/20 bg-primary-foreground/10 px-3 py-2 text-xs font-medium">
            <Phone aria-hidden="true" className="size-4" />Hotline:{' '}
            {facility.phone ? <a href={`tel:${facility.phone}`} className="rounded-md font-semibold underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground">{facility.phone}</a> : 'Đang cập nhật'}
          </p>
        </div>
      </div>
    </section>

    <section aria-labelledby="facility-courts" className="flex flex-col gap-4">
      <h2 id="facility-courts" className="text-lg font-bold">Danh sách sân ({facility.courts.length})</h2>
      {facility.courts.length === 0
        ? <EmptyState icon={LayoutGrid} title="Chưa có sân" description="Cơ sở này chưa có sân khả dụng." />
        : <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {facility.courts.map((court, index) => <li key={court.id} className={staggerClass(index)}>
            <CourtCard court={court} to={forMatch(`/courts/${court.id}?date=${date}`)} />
          </li>)}
        </ul>}
    </section>
  </PageContainer>;
}

function CourtCard({ court, to }: { court: FacilityCourt; to: string }) {
  const bookable = court.status === 'ACTIVE';
  return <article aria-label={court.name} className="flex h-full flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm transition-shadow hover:shadow-float">
    <div className="flex items-start gap-3">
      <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-success-bg text-primary"><LayoutGrid className="size-5" /></span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <h3 className="truncate text-base font-bold">{court.name}</h3>
        <p className="text-sm text-muted-foreground">Giá từ <span className="font-semibold text-foreground">{formatCurrency(court.priceFrom)}</span>/giờ</p>
      </div>
      {!bookable && <Badge variant="caution" className="shrink-0">Tạm ngưng</Badge>}
    </div>
    {court.standards?.length > 0 && <ul aria-label="Tiêu chuẩn sân" className="flex flex-wrap gap-1.5">
      {court.standards.map(standard => <li key={standard.code}><Badge variant="success">{standard.name}</Badge></li>)}
    </ul>}
    <div className="mt-auto">
      {bookable
        ? <Button asChild className="h-11 w-full"><Link to={to}>Xem lịch trống<ChevronRight aria-hidden="true" /></Link></Button>
        : <Button type="button" variant="outline" className="h-11 w-full" disabled>Tạm ngưng đặt sân</Button>}
    </div>
  </article>;
}
