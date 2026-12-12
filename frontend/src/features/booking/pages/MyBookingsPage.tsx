import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { bookingService } from '../services/bookingService';
import { ApiError } from '../../../shared/api/http-client';
import { BookingListCard } from '../components/BookingListCard';
import { StateBlock } from '../components/StateBlocks';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { PageContainer, PageHeader } from '@/components/common/page-layout';
import { Select } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import type { BookingSummary, MyBookingsParams, PageMeta } from '../types/booking';

interface TabConfig {
  key: string;
  label: string;
  params: MyBookingsParams;
}

const TABS: TabConfig[] = [
  { key: 'ALL', label: 'Tất cả', params: {} },
  { key: 'UPCOMING', label: 'Sắp diễn ra', params: { timeScope: 'UPCOMING' } },
  { key: 'PENDING_PAYMENT', label: 'Chờ thanh toán', params: { status: 'PENDING_PAYMENT' } },
  { key: 'COMPLETED', label: 'Đã hoàn thành', params: { status: 'COMPLETED' } },
  { key: 'CANCELLED', label: 'Đã hủy / Hoàn tiền', params: { status: 'CANCELLED' } },
];

const PAGE_SIZE = 10;
const EMPTY_FILTERS = { q: '', dateFrom: '', dateTo: '', location: '' };

export function MyBookingsPage() {
  const navigate = useNavigate();
  const [sort, setSort] = useState<NonNullable<MyBookingsParams['sort']>>('created_desc');
  const [draft, setDraft] = useState(EMPTY_FILTERS);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const latestRequest = useRef(0);
  const hasFilters = Object.values(filters).some(Boolean);
  const [activeTab, setActiveTab] = useState(TABS[0].key);
  const [page, setPage] = useState(1);
  const [bookings, setBookings] = useState<BookingSummary[]>([]);
  const [meta, setMeta] = useState<PageMeta | null>(null);
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (tabKey: string, currentPage: number) => {
    const requestId = ++latestRequest.current;
    const tab = TABS.find((item) => item.key === tabKey) ?? TABS[0];
    setStatus('loading');
    setMeta(null);
    setError(null);
    try {
      const response = await bookingService.getMyBookings({ ...tab.params, ...filters, sort, page: currentPage, limit: PAGE_SIZE });
      if (requestId !== latestRequest.current) return;
      setBookings(response.data);
      setMeta(response.meta);
      setStatus('success');
    } catch (err) {
      if (requestId !== latestRequest.current) return;
      setStatus('error');
      setError(err instanceof ApiError ? err.message : 'Không thể tải danh sách đặt sân.');
    }
  }, [filters, sort]);

  useEffect(() => {
    void load(activeTab, page);
    return () => { latestRequest.current++; };
  }, [activeTab, page, load]);

  const filterToday = () => {
    const parts = new Intl.DateTimeFormat('en', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
    const part = (type: string) => parts.find(item => item.type === type)!.value;
    const today = `${part('year')}-${part('month')}-${part('day')}`;
    const next = { ...draft, q: draft.q.trim(), location: draft.location.trim(), dateFrom: today, dateTo: today };
    setDraft(next);
    setFilters(next);
    setPage(1);
  };

  const changeTab = (key: string) => {
    setActiveTab(key);
    setPage(1);
  };

  return <PageContainer>
    <PageHeader title="Lịch sử đặt sân" description="Theo dõi các đơn sắp diễn ra, đã hoàn thành, đã hủy và tình trạng hoàn tiền."
      actions={<Button asChild variant="brand"><Link to="/courts"><Plus aria-hidden="true" />Đặt sân mới</Link></Button>} />
    <div role="group" aria-label="Lọc đơn đặt sân" className="flex flex-wrap gap-2 rounded-2xl border border-border bg-card p-3 shadow-sm">
      {TABS.map(tab => <Button key={tab.key} type="button" variant={tab.key === activeTab ? 'default' : 'ghost'}
        aria-pressed={tab.key === activeTab} onClick={() => changeTab(tab.key)} className="h-11 rounded-lg px-4">{tab.label}</Button>)}
    </div>
    <form aria-label="Tìm và lọc lịch đặt sân" className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm" onSubmit={event => {
      event.preventDefault();
      setFilters({ ...draft, q: draft.q.trim(), location: draft.location.trim() });
      setPage(1);
    }}>
      <div className="grid min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-[repeat(4,minmax(0,1fr))_auto]">
        <div className="flex min-w-0 flex-col gap-2"><Label htmlFor="booking-search">Tìm kiếm</Label><Input id="booking-search" type="search" maxLength={120} placeholder="Mã đặt sân, tên sân…" value={draft.q} onChange={event => setDraft(current => ({ ...current, q: event.target.value }))} /></div>
        <div className="flex min-w-0 flex-col gap-2"><Label htmlFor="booking-location">Địa điểm</Label><Input id="booking-location" maxLength={120} placeholder="Tên sân, địa chỉ, tỉnh/thành…" value={draft.location} onChange={event => setDraft(current => ({ ...current, location: event.target.value }))} /></div>
        <div className="flex min-w-0 flex-col gap-2"><Label htmlFor="booking-date-from">Ngày chơi từ</Label><Input id="booking-date-from" type="date" max={draft.dateTo || '9999-12-31'} value={draft.dateFrom} onChange={event => setDraft(current => ({ ...current, dateFrom: event.target.value }))} /></div>
        <div className="flex min-w-0 flex-col gap-2"><Label htmlFor="booking-date-to">Đến ngày</Label><Input id="booking-date-to" type="date" min={draft.dateFrom || '0001-01-01'} max="9999-12-31" value={draft.dateTo} onChange={event => setDraft(current => ({ ...current, dateTo: event.target.value }))} /></div>
        <Button type="button" variant="outline" className="self-end" onClick={filterToday}>Hôm nay</Button>
      </div>
      <div className="flex flex-wrap items-center gap-3"><Button type="submit">Áp dụng</Button><Button type="button" variant="outline" onClick={() => { setDraft(EMPTY_FILTERS); setFilters(EMPTY_FILTERS); setPage(1); }}>Xóa bộ lọc</Button>{status === 'success' && meta && <p role="status" className="text-sm text-muted-foreground">{meta.total} đơn đặt sân</p>}</div>
    </form>
    <div className="flex flex-col gap-2 sm:ml-auto sm:w-72"><Label htmlFor="booking-sort">Sắp xếp theo</Label><Select id="booking-sort" value={sort} onChange={value => { setSort(value as NonNullable<MyBookingsParams['sort']>); setPage(1); }} options={[
      { value: 'created_desc', label: 'Ngày tạo: mới nhất' },
      { value: 'created_asc', label: 'Ngày tạo: cũ nhất' },
      { value: 'play_asc', label: 'Ngày chơi: tăng dần' },
      { value: 'play_desc', label: 'Ngày chơi: giảm dần' },
      { value: 'amount_asc', label: 'Tổng tiền: thấp đến cao' },
      { value: 'amount_desc', label: 'Tổng tiền: cao đến thấp' },
    ]} /></div>
    {status === 'loading' && <StateBlock title="Đang tải..." description="Vui lòng chờ trong giây lát." />}
    {status === 'error' && error && <StateBlock title="Không tải được danh sách" description={error} actionLabel="Thử lại" onAction={() => void load(activeTab, page)} />}
    {status === 'success' && bookings.length === 0 && <StateBlock title={hasFilters ? 'Không có đơn phù hợp' : 'Chưa có đơn đặt sân'} description={hasFilters ? 'Thử đổi từ khóa, địa điểm hoặc khoảng ngày chơi.' : 'Bạn chưa có đơn nào trong mục này. Hãy khám phá và đặt sân ngay.'} actionLabel={hasFilters ? 'Xóa bộ lọc' : 'Khám phá sân'} onAction={() => { if (hasFilters) { setDraft(EMPTY_FILTERS); setFilters(EMPTY_FILTERS); setPage(1); } else navigate('/courts'); }} />}
    {status === 'success' && bookings.length > 0 && <section aria-label="Các đơn đặt sân" className="flex flex-col gap-4">
      {bookings.map(booking => <BookingListCard key={booking.id} booking={booking} onView={id => navigate(`/bookings/${id}`)} />)}
    </section>}
    {meta && meta.totalPages > 1 && <nav aria-label="Phân trang lịch sử đặt sân" className="flex items-center justify-center gap-3">
      <Button type="button" variant="outline" onClick={() => setPage(prev => Math.max(1, prev - 1))} disabled={meta.page <= 1}><ChevronLeft aria-hidden="true" />Trước</Button>
      <span className="text-sm text-muted-foreground">Trang {meta.page} / {meta.totalPages}</span>
      <Button type="button" variant="outline" onClick={() => setPage(prev => Math.min(meta.totalPages, prev + 1))} disabled={meta.page >= meta.totalPages}>Sau<ChevronRight aria-hidden="true" /></Button>
    </nav>}
  </PageContainer>;
}
