import { useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, ChevronRight, Clock3, CloudOff, LayoutGrid, MapPin, Navigation, Phone } from 'lucide-react';
import { EmptyState } from '@/components/common/empty-state';
import { PageContainer } from '@/components/common/page-layout';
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
 * Facility page (plan 20, mock 4): compact gallery beside facility details, section links, courts with their state on the chosen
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
    if (quick.durationMinutes !== 0 || searchParams.has('durationMinutes')) next.set('durationMinutes', String(quick.durationMinutes));
    next.delete('from'); next.delete('to'); next.delete('startTime'); next.delete('courtId');
    navigate({ pathname: location.pathname, search: `?${next}`, hash: location.hash }, { preventScrollReset: true });
  };
  const openBooking = (courtId: number, startTime?: string) => {
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const chosen = quick.chooseCourt(courtId, startTime);
    navigate({ pathname: location.pathname, search: chosen.search, hash: '#dat-san' }, { replace: true, preventScrollReset: true });
    // Repeated selections while already at the anchor should still bring the panel into view.
    if (location.hash === '#dat-san') document.getElementById('dat-san')?.scrollIntoView({ block: 'center' });
  };
  const selectScheduleSlot = (courtId: number, startTime: string, durationMinutes: number) => {
    // Keep desktop users in the schedule; only phone selections need to reveal the sheet.
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const chosen = quick.chooseWindow(courtId, startTime, durationMinutes);
    if (mobile) navigate({ pathname: location.pathname, search: chosen.search, hash: '#dat-san' }, { replace: true, preventScrollReset: true });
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
      <div className="grid gap-6 border-t border-border pt-6 lg:grid-cols-2">
        <Skeleton className="aspect-16/10 rounded-2xl" />
        <div className="flex flex-col gap-3"><Skeleton className="h-6 w-20 rounded-full" /><Skeleton className="h-9 w-3/4" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-2/3" /></div>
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

  return <PageContainer className="max-w-320 gap-5 pb-28 lg:pb-8">
    <MatchBookingContext />
    <nav aria-label="Đường dẫn" className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
      <Link to={forMatch('/courts')} className="rounded-md hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Sân cầu lông</Link>
      <ChevronRight aria-hidden="true" className="size-3" /><span>{facility.city}</span>
      {facility.ward && <><ChevronRight aria-hidden="true" className="size-3" /><span>{facility.ward}</span></>}
    </nav>
    <section aria-labelledby="facility-name" className="grid items-start gap-6 rounded-2xl border border-border bg-card p-5 sm:p-6 lg:grid-cols-2">
      <FacilityGallery name={facility.name} images={facility.images ?? []} />
      <div className="flex min-w-0 flex-col gap-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-primary">Sân cầu lông</p>
        <h1 id="facility-name" className="text-2xl font-bold tracking-tight sm:text-3xl">{facility.name}</h1>
        <p className="flex items-start gap-2 text-sm leading-6 text-muted-foreground"><MapPin aria-hidden="true" className="mt-1 size-4 shrink-0" />{address}</p>
        <div className="flex flex-col gap-4 border-t border-border pt-5">
          <div className="flex items-center gap-3">
            <Clock3 aria-hidden="true" className="size-5 shrink-0 text-primary" />
            <div><p className="text-sm text-muted-foreground">Giờ hoạt động</p><p className="text-lg font-semibold tabular-nums">{formatTimeRange(facility.openingTime, facility.closingTime)}</p></div>
          </div>
          <div className="flex items-center gap-3">
            <Phone aria-hidden="true" className="size-5 shrink-0 text-primary" />
            <div><p className="text-sm text-muted-foreground">Hotline</p>
              {facility.phone ? <a href={`tel:${facility.phone}`} className="rounded-md text-lg font-semibold underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{facility.phone}</a> : <p className="text-sm text-muted-foreground">Đang cập nhật</p>}
            </div>
          </div>
        </div>
        {facility.description && <p className="text-sm leading-6 text-muted-foreground">{facility.description}</p>}
        <div className="flex flex-col gap-2">
          <Button asChild className="h-12 w-full"><a href="#lich-san"><CalendarDays aria-hidden="true" />Xem lịch &amp; đặt sân</a></Button>
          <Button asChild variant="outline" className="h-11 w-full"><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`} target="_blank" rel="noreferrer"><Navigation aria-hidden="true" />Chỉ đường<span className="sr-only"> (mở trong tab mới)</span></a></Button>
        </div>
        {back}
      </div>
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
        <FacilityScheduleStrip key={facility.id} date={date} today={today} now={now} courts={facility.courts} data={schedule.data}
          loading={schedule.isPending} failed={schedule.isError} selectedCourt={quick.courtId} selectedStart={quick.startTime} durationMinutes={quick.durationMinutes}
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
