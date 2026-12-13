import { useRef, useState } from 'react';
import { ArrowDownUp, CircleAlert, LayoutGrid, List, SearchX } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Select } from '@/components/ui/select';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { EmptyState } from '@/components/common/empty-state';
import { PageContainer } from '@/components/common/page-layout';
import { DiscoverySurface } from '@/components/common/discovery-surface';
import { Pagination } from '@/components/common/pagination';
import { useMediaQuery } from '@/shared/hooks/use-media-query';
import { cn } from '@/shared/utils/cn';
import { staggerClass } from '@/shared/utils/stagger';
import { MatchBookingContext } from '../components/MatchBookingContext';
import { CourtSearchFilters } from '../components/CourtSearchFilters';
import { CourtDiscoveryHero } from '../components/CourtDiscoveryHero';
import { FacilityCard } from '../components/FacilityCard';
import { useBookingMatchContext } from '../hooks/useBookingMatchContext';
import { useCourtSearch } from '../hooks/useCourtSearch';
import type { CourtSearchState } from '../utils/courtSearch';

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

  return <DiscoverySurface>
    <PageContainer className="pb-0 empty:hidden"><MatchBookingContext /></PageContainer>
    <CourtDiscoveryHero />
    <PageContainer className="gap-5 pt-5 sm:pt-6">
    <CourtSearchFilters applied={state} onApply={apply} onReset={reset} onAmenitiesChange={setAmenities} />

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
          <FacilityCard item={item} date={state.date} from={state.from} to={state.to} layout={view} linkTo={forMatch} />
        </li>)}
      </ul>}

      {!isError && data && <Pagination page={state.page} totalPages={data.meta.totalPages} onPageChange={changePage} disabled={isPlaceholderData} />}
    </section>
    </PageContainer>
  </DiscoverySurface>;
}
