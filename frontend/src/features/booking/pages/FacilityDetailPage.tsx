import { useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ChevronRight, Clock3, CloudOff, LayoutGrid, MapPin, Phone } from 'lucide-react';
import { EmptyState } from '@/components/common/empty-state';
import { PageContainer } from '@/components/common/page-layout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { staggerClass } from '@/shared/utils/stagger';
import { useMediaQuery } from '@/shared/hooks/use-media-query';
import { ApiError } from '../../../shared/api/http-client';
import { useBookingMatchContext } from '../hooks/useBookingMatchContext';
import { useFacilityAvailability, useFacilityDetail } from '../hooks/useFacility';
import { useNow } from '../hooks/useNow';
import { useQuickBook } from '../hooks/useQuickBook';
import { MatchBookingContext } from '../components/MatchBookingContext';
import { FacilityGallery } from '../components/facility/FacilityGallery';
import { FacilityAnchorNav } from '../components/facility/FacilityAnchorNav';
import { FacilityCourtCard } from '../components/facility/FacilityCourtCard';
import { FacilityScheduleStrip } from '../components/facility/FacilityScheduleStrip';
import { FacilityQuickBooking } from '../components/facility/FacilityQuickBooking';
import { AmenitiesSection, HoursCard, LocationSection, PriceCard, RulesSection } from '../components/facility/FacilityInfoBlocks';
import { courtDayStatus, vnMinutes } from '../utils/courtDayStatus';
import { formatTimeRange, todayIso } from '../utils/booking';
import { facilityDate } from '../utils/quickBook';

const SECTIONS = [
  { id: 'danh-sach-san', label: 'Sân' },
  { id: 'lich-san', label: 'Lịch sân' },
  { id: 'tien-ich', label: 'Tiện ích' },
  { id: 'quy-dinh', label: 'Quy định' },
  { id: 'vi-tri', label: 'Vị trí' },
];

/**
 * Facility page (plan 20, mock 4): hero with the photos, section links, courts with their state on the chosen
 * day, schedule, amenities, rules and location; quick booking, hours and pricing on the side (sheet on phones).
 */
export function FacilityDetailPage() {
  const { forMatch } = useBookingMatchContext();
  const { facilityId: facilityIdParam } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const opener = useRef<HTMLElement | null>(null);
  const mobile = useMediaQuery('(max-width: 1023px)');
  const [courtFilter, setCourtFilter] = useState('all');
  const parsed = Number(facilityIdParam);
  const facilityId = Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
  const today = todayIso();
  const date = facilityDate(searchParams.get('date'), today);
  const detail = useFacilityDetail(facilityId, date);
  const schedule = useFacilityAvailability(facilityId, date);
  const now = useNow();
  const quick = useQuickBook(detail.data?.courts ?? [], schedule.data, date, searchParams, now);
  const changeDate = (value: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('date', facilityDate(value, today));
    next.delete('from'); next.delete('to');
    quick.resetDay();
    navigate({ pathname: location.pathname, search: `?${next}`, hash: location.hash }, { preventScrollReset: true });
  };
  const openBooking = (courtId: number, startTime?: string) => {
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    quick.chooseCourt(courtId, startTime);
    navigate({ pathname: location.pathname, search: location.search, hash: '#dat-san' }, { replace: true, preventScrollReset: true });
    // Repeated selections while already at the anchor should still bring the panel into view.
    if (location.hash === '#dat-san') document.getElementById('dat-san')?.scrollIntoView({ block: 'center' });
  };
  const selectScheduleSlot = (courtId: number, startTime: string) => {
    // Keep desktop users in the schedule; only phone selections need to reveal the sheet.
    if (mobile) openBooking(courtId, startTime);
    else quick.chooseCourt(courtId, startTime);
  };
  const continueBooking = () => {
    if (!quick.valid || schedule.isPending || schedule.isError) return;
    navigate(forMatch(`/bookings/new?courtId=${quick.courtId}&date=${date}&startTime=${quick.startTime}&durationMinutes=${quick.durationMinutes}`));
  };

  const back = <Button asChild variant="outline" className="h-11 w-fit bg-card">
    <Link to={forMatch('/courts')}><ArrowLeft aria-hidden="true" />Quay lại danh sách sân</Link>
  </Button>;

  if (facilityId === null || detail.isError) {
    const message = facilityId === null ? 'Đường dẫn không hợp lệ.' : detail.error instanceof ApiError ? detail.error.message : 'Không thể tải cơ sở.';
    return <PageContainer>
      {back}
      <EmptyState icon={CloudOff} title="Không tải được cơ sở" description={message}
        action={facilityId !== null ? { label: 'Thử lại', onClick: () => void detail.refetch() } : undefined} />
    </PageContainer>;
  }

  if (detail.isPending) return <PageContainer>
    {back}
    <div role="status" className="flex flex-col gap-6">
      <span className="sr-only">Đang tải thông tin cơ sở…</span>
      <div className="grid gap-6 rounded-panel bg-muted/60 p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="flex flex-col gap-3"><Skeleton className="h-6 w-20 rounded-full" /><Skeleton className="h-9 w-3/4" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-2/3" /></div>
        <Skeleton className="aspect-16/10 rounded-2xl" />
      </div>
      <div className="grid gap-4 md:grid-cols-2">{[0, 1, 2, 3].map(index => <Skeleton key={index} className="h-36 rounded-2xl" />)}</div>
    </div>
  </PageContainer>;

  const facility = detail.data;
  const address = [facility.address, facility.ward, facility.district, facility.city].filter(Boolean).join(', ');
  const isToday = date === today;
  const nowMinutes = vnMinutes(now);
  const schedules = new Map((schedule.data?.courts ?? []).map(court => [court.id, court]));
  const shownCourts = facility.courts.filter(court => courtFilter === 'all' || (court.status === 'ACTIVE'
    && ['free', 'soon'].includes(courtDayStatus(schedules.get(court.id), court.condition, isToday, nowMinutes).tone)
    && (schedules.get(court.id)?.intervals.length ?? 0) > 0));

  return <PageContainer className="gap-5 pb-28 lg:pb-8">
    <MatchBookingContext />
    <section aria-labelledby="facility-name" className="relative isolate grid gap-6 overflow-hidden rounded-panel bg-primary bg-linear-to-br from-primary to-brand-hover p-5 text-primary-foreground shadow-panel motion-safe:animate-rise sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="flex min-w-0 flex-col gap-4">
        <nav aria-label="Đường dẫn" className="flex flex-wrap items-center gap-1 text-xs text-primary-foreground/80">
          <Link to={forMatch('/courts')} className="rounded-md outline-none hover:text-primary-foreground hover:underline focus-visible:ring-2 focus-visible:ring-primary-foreground">Sân cầu lông</Link>
          <ChevronRight aria-hidden="true" className="size-3" /><span>{facility.city}</span>
          {facility.ward && <><ChevronRight aria-hidden="true" className="size-3" /><span>{facility.ward}</span></>}
        </nav>
        <Badge className="w-fit border border-primary-foreground/20 bg-primary-foreground/10 text-primary-foreground">CƠ SỞ</Badge>
        <h1 id="facility-name" className="text-2xl font-extrabold tracking-tight sm:text-3xl">{facility.name}</h1>
        {facility.description && <p className="max-w-2xl text-sm leading-6 text-primary-foreground/90">{facility.description}</p>}
        <p className="flex items-start gap-2 text-sm text-primary-foreground/85"><MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0" />{address}</p>
        <div className="flex flex-wrap gap-2">
          <p className="flex w-fit items-center gap-2 rounded-lg border border-primary-foreground/20 bg-primary-foreground/10 px-3 py-2 text-xs font-medium">
            <Clock3 aria-hidden="true" className="size-4" />Giờ mở cửa: {formatTimeRange(facility.openingTime, facility.closingTime)}
          </p>
          <p className="flex w-fit items-center gap-2 rounded-lg border border-primary-foreground/20 bg-primary-foreground/10 px-3 py-2 text-xs font-medium">
            <Phone aria-hidden="true" className="size-4" />Hotline:{' '}
            {facility.phone ? <a href={`tel:${facility.phone}`} className="rounded-md font-semibold underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground">{facility.phone}</a> : 'Đang cập nhật'}
          </p>
        </div>
        <Button asChild variant="outline" className="mt-auto h-11 w-fit bg-card/95 text-foreground">
          <Link to={forMatch('/courts')}><ArrowLeft aria-hidden="true" />Quay lại danh sách sân</Link>
        </Button>
      </div>
      {/* Photos first on phones (mock 4), on the right from `lg`. */}
      <div className="order-first min-w-0 lg:order-none"><FacilityGallery name={facility.name} images={facility.images ?? []} /></div>
    </section>

    <FacilityAnchorNav sections={SECTIONS} />

    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex min-w-0 flex-col gap-6">
        <section id="danh-sach-san" aria-labelledby="facility-courts" className="flex scroll-mt-32 flex-col gap-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="facility-courts" className="text-lg font-bold">Danh sách sân ({facility.courts.length})</h2>
            <p className="text-xs text-muted-foreground">{isToday ? 'Trạng thái hôm nay' : `Trạng thái ngày ${date.split('-').reverse().join('/')}`}{schedule.isError ? ' · chưa tải được lịch' : ''}</p>
          </div>
          <ToggleGroup type="single" value={courtFilter} onValueChange={value => { if (value) setCourtFilter(value); }} aria-label="Lọc trạng thái sân" className="w-fit">
            <ToggleGroupItem value="all">Tất cả</ToggleGroupItem><ToggleGroupItem value="free">Đang trống</ToggleGroupItem>
          </ToggleGroup>
          {facility.courts.length === 0
            ? <EmptyState icon={LayoutGrid} title="Chưa có sân" description="Cơ sở này chưa có sân khả dụng." />
            : <ul className="grid gap-4 md:grid-cols-2">
              {shownCourts.map((court, index) => <li key={court.id} className={staggerClass(index)}>
                <FacilityCourtCard court={court} scheduleTo={forMatch(`/courts/${court.id}?date=${date}`)}
                  onBook={() => openBooking(court.id)}
                  status={schedule.data || court.condition === 'UNDER_MAINTENANCE' ? courtDayStatus(schedules.get(court.id), court.condition, isToday, nowMinutes) : null} />
              </li>)}
            </ul>}
          {facility.courts.length > 0 && shownCourts.length === 0 && <p className="text-sm text-muted-foreground">Không có sân đang trống trong bộ lọc này.</p>}
        </section>
        <FacilityScheduleStrip date={date} today={today} now={now} courts={facility.courts} data={schedule.data}
          loading={schedule.isPending} failed={schedule.isError} selectedCourt={quick.courtId} selectedStart={quick.startTime}
          onDateChange={changeDate} onRetry={() => void schedule.refetch()} onSelect={selectScheduleSlot} />
        <AmenitiesSection amenities={facility.amenities ?? []} />
        <RulesSection rules={facility.rules ?? null} />
        <LocationSection address={address} />
      </div>
      <aside aria-label="Thông tin nhanh" className="flex flex-col gap-4 lg:sticky lg:top-32">
        <FacilityQuickBooking date={date} today={today} state={quick} loading={schedule.isPending} failed={schedule.isError}
          onDateChange={changeDate} onRetry={() => void schedule.refetch()} onContinue={continueBooking}
          priceFrom={facility.priceRange?.min ?? null} opener={opener} />
        <HoursCard openingTime={facility.openingTime} closingTime={facility.closingTime} nowMinutes={nowMinutes} />
        <PriceCard range={facility.priceRange ?? null} />
      </aside>
    </div>
  </PageContainer>;
}
