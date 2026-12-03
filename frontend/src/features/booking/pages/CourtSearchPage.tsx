import { useRef, useState } from 'react';
import { ArrowDownUp, CircleAlert, LayoutGrid, List, SearchX } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Select } from '@/components/ui/select';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { EmptyState } from '@/components/common/empty-state';
import { PageContainer } from '@/components/common/page-layout';
import { Pagination } from '@/components/common/pagination';
import { amenityOf } from '@/shared/constants/facility-amenities';
import { useMediaQuery } from '@/shared/hooks/use-media-query';
import { cn } from '@/shared/utils/cn';
import { staggerClass } from '@/shared/utils/stagger';
import { MatchBookingContext } from '../components/MatchBookingContext';
import { CourtSearchFilters } from '../components/CourtSearchFilters';
import { FacilityCard } from '../components/FacilityCard';
import { useBookingMatchContext } from '../hooks/useBookingMatchContext';
import { useCourtSearch } from '../hooks/useCourtSearch';
import type { CourtSearchState } from '../utils/courtSearch';

/** Quick filters above the results (plan 20): the amenities players ask for most. */
const QUICK_AMENITIES = ['PARKING', 'AIR_CONDITIONING', 'CHANGING_ROOM', 'SHOWER', 'WIFI', 'CANTEEN'] as const;
const SORT_OPTIONS = [
  { value: '', label: 'Giá thấp đến cao' },
  { value: 'price_desc', label: 'Giá cao đến thấp' },
  { value: 'name', label: 'Tên A–Z' },
];
const VIEW_KEY = 'smashpro:courts:view';
type View = 'grid' | 'list';

/** Per-viewer convenience only: storage may be blocked (private mode), so every access is guarded. */
function readView(): View {
  try { return window.localStorage.getItem(VIEW_KEY) === 'list' ? 'list' : 'grid'; } catch { return 'grid'; }
}
function saveView(view: View) {
  try { window.localStorage.setItem(VIEW_KEY, view); } catch { /* not saved: the choice lasts for this visit */ }
}

function LoadingResults({ view }: { view: View }) {
  return <div className={cn('grid gap-4', view === 'grid' ? 'sm:grid-cols-2 xl:grid-cols-3' : '')}>
    {[0, 1, 2].map(index => <div key={index} className={cn('flex overflow-hidden rounded-2xl border border-border bg-card', view === 'grid' ? 'flex-col' : 'flex-col sm:flex-row')}>
      <Skeleton className={cn('rounded-none', view === 'grid' ? 'aspect-16/10' : 'aspect-16/10 sm:aspect-auto sm:w-64 sm:min-h-44')} />
      <div className="flex flex-1 flex-col gap-3 p-5"><Skeleton className="h-5 w-3/4" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-1/2" />
        <div className="flex gap-2">{[0, 1, 2].map(chip => <Skeleton key={chip} className="h-6 w-20 rounded-full" />)}</div></div>
    </div>)}
  </div>;
}

/** Decorative court lines of the hero, same family as the court page header. */
function HeroArt() {
  return <svg aria-hidden="true" focusable="false" viewBox="0 0 320 200"
    className="pointer-events-none absolute -right-10 -top-6 hidden h-64 w-104 rotate-12 text-primary-foreground/20 md:block">
    <rect x="30" y="20" width="260" height="160" rx="4" fill="currentColor" fillOpacity="0.15" />
    <g fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="30" y="20" width="260" height="160" rx="4" />
      <path d="M46 20v160M274 20v160M30 42h260M30 158h260M30 76h260M30 124h260M160 20v56m0 48v56" />
      <path d="M14 100h292" strokeDasharray="4 4" strokeWidth="2" />
    </g>
  </svg>;
}

export function CourtSearchPage() {
  const { forMatch } = useBookingMatchContext();
  const { state, results, hasWindow, apply, reset, goToPage, setAmenities, setSort } = useCourtSearch();
  const { data, isPending, isError, isFetching, isPlaceholderData, refetch } = results;
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [view, setView] = useState<View>(readView);
  const filtered = Boolean(state.name || state.city || state.ward || state.district || hasWindow || state.amenities.length);

  const changePage = (page: number) => {
    goToPage(page);
    // Keep keyboard and screen-reader users at the top of the new results, not on the pager below.
    headingRef.current?.focus({ preventScroll: true });
    headingRef.current?.scrollIntoView({ block: 'start', behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const summary = isPending ? 'Đang tìm sân…'
    : isError ? 'Không tải được danh sách sân'
      : <>Có <span className="text-primary">{data.meta.total}</span> cơ sở phù hợp{hasWindow ? <span className="text-base font-semibold text-muted-foreground"> · trống {state.from}–{state.to}</span> : null}</>;

  return <PageContainer className="gap-5">
    <MatchBookingContext />
    {/* Plan 20 (mock 1): a compact hero with the search bar floating on its lower edge. */}
    <section aria-labelledby="courts-title" className="relative isolate -mb-1 overflow-hidden rounded-panel bg-primary bg-linear-to-br from-primary to-brand-hover px-6 pb-16 pt-8 text-primary-foreground shadow-panel sm:px-10 sm:pb-20 sm:pt-10">
      <HeroArt />
      <div className="relative flex max-w-2xl flex-col gap-3">
        <p className="text-2xs font-bold uppercase tracking-widest text-brand-lime">Khám phá sân cầu lông SmashPro</p>
        <h1 id="courts-title" className="text-2xl font-extrabold tracking-tight sm:text-3xl">Khám phá & Đặt sân cầu lông</h1>
        <p className="text-sm leading-6 text-primary-foreground/85">Tìm theo khu vực, chọn ngày và khung giờ để xem sân còn trống, so sánh tiện ích và giá trước khi đặt.</p>
      </div>
    </section>
    <div className="relative -mt-14 px-2 sm:-mt-16 sm:px-6">
      <CourtSearchFilters applied={state} onApply={apply} onReset={reset} />
    </div>

    <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
      <span id="quick-filters-label" className="text-sm font-semibold text-muted-foreground">Lọc nhanh:</span>
      {/* One scrolling row on phones, wrapping from `sm`. */}
      <ToggleGroup type="multiple" aria-labelledby="quick-filters-label" value={state.amenities}
        onValueChange={next => setAmenities(next)} className="-mx-4 min-w-0 flex-nowrap gap-2 overflow-x-auto bg-transparent px-4 py-0.5 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        {QUICK_AMENITIES.map(code => {
          const amenity = amenityOf(code)!;
          return <ToggleGroupItem key={code} value={code}
            className="flex-none rounded-full border border-border bg-card px-3.5 data-[state=on]:border-primary/40 data-[state=on]:bg-accent data-[state=on]:text-primary">
            <amenity.Icon aria-hidden="true" className="size-4" />{amenity.label}
          </ToggleGroupItem>;
        })}
      </ToggleGroup>
    </div>

    <section aria-labelledby="court-results-heading" aria-busy={isFetching} className="flex scroll-mt-24 flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="court-results-heading" ref={headingRef} tabIndex={-1} className="flex flex-wrap items-baseline gap-x-2 text-xl font-extrabold tracking-tight outline-none sm:text-2xl">
          {summary}
          {isFetching && !isPending && <span className="text-xs font-normal text-muted-foreground">· Đang cập nhật…</span>}
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <Select aria-label="Sắp xếp kết quả" leadingIcon={ArrowDownUp} className="w-52" value={state.sort} options={SORT_OPTIONS}
            onChange={value => setSort(value as CourtSearchState['sort'])} />
          <ToggleGroup type="single" aria-label="Cách hiển thị" value={view} className="bg-card ring-1 ring-border/80"
            onValueChange={value => { if (value) { setView(value as View); saveView(value as View); } }}>
            <ToggleGroupItem value="grid" aria-label="Dạng lưới" className="flex-none px-3"><LayoutGrid aria-hidden="true" className="size-4" /></ToggleGroupItem>
            <ToggleGroupItem value="list" aria-label="Dạng danh sách" className="flex-none px-3"><List aria-hidden="true" className="size-4" /></ToggleGroupItem>
          </ToggleGroup>
        </div>
      </div>

      {isPending && <><span className="sr-only" role="status">Đang tải danh sách sân</span><LoadingResults view={view} /></>}

      {isError && <EmptyState role="alert" icon={CircleAlert} title="Không tải được danh sách sân"
        description="Vui lòng kiểm tra kết nối và thử lại." action={{ label: 'Thử lại', onClick: () => void refetch() }} />}

      {!isError && data && data.data.length === 0 && (data.meta.total > 0
        ? <EmptyState icon={SearchX} title="Trang này không có kết quả" description="Danh sách đã thay đổi hoặc số trang không còn tồn tại."
          action={{ label: 'Về trang đầu', onClick: () => changePage(1) }} />
        : <EmptyState icon={SearchX} title="Không tìm thấy sân phù hợp"
          description={filtered ? 'Thử đổi tên sân, khu vực, bỏ bớt tiện ích, gõ một phần tên có dấu (ví dụ “Gò Vấp”) hoặc bỏ khung giờ.' : 'Hiện chưa có sân nào nhận đặt.'}
          action={filtered ? { label: 'Xóa bộ lọc', onClick: reset } : undefined} />)}

      {!isError && data && data.data.length > 0 && <ul aria-label="Kết quả tìm sân"
        className={cn('grid gap-4 transition-opacity', view === 'grid' ? 'sm:grid-cols-2 xl:grid-cols-3' : '', isPlaceholderData && 'opacity-60')}>
        {data.data.map((item, index) => <li key={item.facility.id} className={staggerClass(index)}>
          <FacilityCard item={item} date={state.date} layout={view} linkTo={forMatch} />
        </li>)}
      </ul>}

      {!isError && data && <Pagination page={state.page} totalPages={data.meta.totalPages} onPageChange={changePage} disabled={isPlaceholderData} />}
    </section>
  </PageContainer>;
}
