import { todayIsoDate } from '@/shared/time-range';
import { useNow } from '@/features/booking/hooks/useNow';
import { Input } from '@/components/ui/input';
import { TablePagination } from '@/components/common/table-pagination';
import { useEffect, useState } from 'react';
import { DataTable } from '@/components/common/data-table';
import { History, RefreshCw, Search } from 'lucide-react';
import { ContentPanel } from '@/components/common/content-panel';
import { Select } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useOwnerResource } from '../hooks/useOwnerResource';
import { ResourceState, Status } from './OwnerUi';
import { labels } from '../types/labels';
import type { OwnerBooking, Meta } from '../types/owner';
function historyDateRange(timePreset: string, today: string, customFrom: string, customTo: string) {
  const year = today.slice(0, 4);
  const month = today.slice(0, 7);
  const monthEnd = new Date(Date.UTC(Number(year), Number(today.slice(5, 7)), 0)).toISOString().slice(0, 10);
  switch (timePreset) {
    case 'day': return { dateFrom: today, dateTo: today };
    case 'month': return { dateFrom: `${month}-01`, dateTo: monthEnd };
    case 'year': return { dateFrom: `${year}-01-01`, dateTo: `${year}-12-31` };
    default: return { dateFrom: customFrom, dateTo: customTo };
  }
}
export function OwnerHistory({ facilityId, detail, revision = 0 }: { revision?: number; facilityId: number; detail: (id: number) => void }) {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [status, setStatus] = useState('');
  const [searchDraft, setSearchDraft] = useState('');
  const [query, setQuery] = useState('');
  const [timePreset, setTimePreset] = useState('day');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  useNow(60_000);
  const today = todayIsoDate();
  const { dateFrom, dateTo } = historyDateRange(timePreset, today, customFrom, customTo);
  const resource = useOwnerResource<{ data: OwnerBooking[]; meta: Meta }>(`/facilities/${facilityId}/bookings?page=${page}&limit=${limit}${query ? `&q=${encodeURIComponent(query)}` : ''}${status ? `&status=${status}` : ''}${dateFrom ? `&dateFrom=${dateFrom}` : ''}${dateTo ? `&dateTo=${dateTo}` : ''}`, true);
  useEffect(() => { if (revision > 0) resource.reload(); }, [revision, resource.reload]);
  return <ContentPanel title="Chi tiết lịch đặt" icon={History}>
    <form role="search" aria-label="Tìm kiếm lịch sử booking" className="flex min-w-0 flex-col gap-2" onSubmit={event => { event.preventDefault(); setQuery(searchDraft.trim()); setPage(1); resource.reload(); }}>
      <Label htmlFor="history-search" className="text-sm font-semibold">Tìm kiếm booking</Label>
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <Input id="history-search" type="search" className="h-11 min-w-0 flex-1 basis-48" placeholder="Mã booking, sân hoặc thông tin khách" maxLength={120} value={searchDraft} onChange={event => { const value = event.target.value; setSearchDraft(value); if (!value.trim()) { setQuery(''); setPage(1); } }} />
        <Button type="submit" className="h-11"><Search aria-hidden="true" />Tìm kiếm</Button>
        {(searchDraft || query) && <Button type="button" variant="ghost" className="h-11" onClick={() => { setSearchDraft(''); setQuery(''); setPage(1); }}>Xóa tìm kiếm</Button>}
      </div>
    </form>
    <div className={`grid min-w-0 grid-cols-1 items-end gap-3 min-[360px]:grid-cols-2 ${timePreset === 'custom' ? 'xl:grid-cols-[minmax(12rem,1.2fr)_minmax(10rem,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto]' : 'xl:grid-cols-[minmax(12rem,18rem)_minmax(12rem,16rem)_auto]'}`}><div className="relative flex min-w-0 flex-col gap-2 min-[360px]:col-span-2 xl:col-span-1"><Label htmlFor="history-status" className="text-sm font-semibold">Lọc trạng thái booking</Label><Select id="history-status" aria-label="Lọc trạng thái booking" value={status} onChange={value => { setStatus(value); setPage(1); }} options={[{ value: '', label: 'Mọi trạng thái' }, ...['PENDING_PAYMENT', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'EXPIRED'].map(value => ({ value, label: labels[value] }))]} /></div>
      <div className="relative flex min-w-0 flex-col gap-2 min-[360px]:col-span-2 xl:col-span-1"><Label htmlFor="history-time-preset" className="text-sm font-semibold">Thời gian đặt sân</Label>
        <Select id="history-time-preset" value={timePreset} onChange={value => { setTimePreset(value); setPage(1); }} options={[
          { value: 'day', label: 'Hôm nay' }, { value: 'month', label: 'Tháng này' }, { value: 'year', label: 'Năm nay' }, { value: 'custom', label: 'Khoảng thời gian' },
        ]} />
      </div>
      {timePreset === 'custom' && <>
        <div className="flex min-w-0 flex-col gap-2"><Label htmlFor="history-date-from">Từ ngày</Label><Input className="h-11 min-w-0 w-full" id="history-date-from" type="date" value={customFrom} max={customTo || undefined} onChange={event => { const value = event.target.value; setCustomFrom(value); if (value && customTo && value > customTo) setCustomTo(value); setPage(1); }} /></div>
        <div className="flex min-w-0 flex-col gap-2"><Label htmlFor="history-date-to">Đến ngày</Label><Input className="h-11 min-w-0 w-full" id="history-date-to" type="date" value={customTo} min={customFrom || undefined} onChange={event => { const value = event.target.value; setCustomTo(value); if (value && customFrom && value < customFrom) setCustomFrom(value); setPage(1); }} /></div>
      </>}
      <Button type="button" variant="outline" className="h-11 min-[360px]:col-span-2 xl:col-span-1 xl:justify-self-end" onClick={resource.reload}><RefreshCw aria-hidden="true" />Làm mới lịch sử</Button>
    </div>
    <ResourceState {...resource} retry={resource.reload}><DataTable scrollable data={resource.data?.data ?? []} keyExtractor={row => row.id} emptyState={<p>Chưa có booking phù hợp.</p>} columns={[
      { key: 'code', header: 'Booking', minWidth: 160, render: row => <Button type="button" variant="ghost" className="h-11 px-2 text-primary" onClick={() => detail(row.id)}>{row.bookingCode}</Button> }, { key: 'date', header: 'Ngày / Giờ', minWidth: 240, render: row => `${row.bookingDate} · ${row.startTime.slice(0, 5)}–${row.endTime.slice(0, 5)}` }, { key: 'customer', header: 'Khách hàng', minWidth: 220, render: row => <><p>{row.bookingKind === 'TOURNAMENT' ? 'Lịch sân giải đấu' : row.player?.fullName || '—'}</p><p className="text-xs text-muted-foreground">{row.bookingKind !== 'TOURNAMENT' && (row.player?.phone || row.player?.email)}</p></> }, { key: 'amount', header: 'Thành tiền', minWidth: 160, render: row => `${row.totalAmount.toLocaleString('vi-VN')} ₫` }, { key: 'status', header: 'Trạng thái', minWidth: 160, render: row => <Status value={row.status} /> }, { key: 'refund', header: 'Hoàn tiền', minWidth: 180, render: row => row.refundStatus === 'PENDING' ? 'Đang hoàn tiền' : labels[row.refundStatus] },
    ]} />{resource.data && <fieldset disabled={resource.loading} className="mt-4 min-w-0"><TablePagination page={page} limit={limit} total={resource.data.meta.total} totalPages={Math.max(1, resource.data.meta.totalPages)} totalLabel="booking" onPageChange={setPage} onLimitChange={value => { setLimit(value); setPage(1); }} /></fieldset>}</ResourceState>
  </ContentPanel>;
}
