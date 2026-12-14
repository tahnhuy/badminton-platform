import { useEffect, useState } from 'react';
import { ArrowDownUp, CalendarDays, ChevronDown, SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useMediaQuery } from '@/shared/hooks/use-media-query';
import { addDaysToIsoDate, formatIsoDate, isIsoDate, todayIsoDate } from '@/shared/time-range';

const roles = [{ value: '', label: 'Mọi vai trò' }, { value: 'host', label: 'Tôi là chủ kèo' }, { value: 'member', label: 'Tôi tham gia' }];
const statuses = [{ value: '', label: 'Mọi trạng thái' }, { value: 'OPEN', label: 'Đang mở' }, { value: 'MATCHED', label: 'Đã chốt' }, { value: 'CANCELLED', label: 'Đã hủy' }, { value: 'EXPIRED', label: 'Đã hết hạn' }];
const sorts = [ { value: 'play_asc', label: 'Ngày chơi: tăng dần' }, { value: 'play_desc', label: 'Ngày chơi: giảm dần' }, { value: 'created_desc', label: 'Ngày tạo: mới nhất' }, { value: 'created_asc', label: 'Ngày tạo: cũ nhất' }];
type Values = { role: string; status: string; dateFrom: string; dateTo: string; sort: string };
function activityRangeLabel(value: Pick<Values, 'dateFrom' | 'dateTo'>) {
  return value.dateFrom || value.dateTo ? [value.dateFrom ? formatIsoDate(value.dateFrom) : 'Từ trước', value.dateTo ? formatIsoDate(value.dateTo) : 'Về sau'].join(' – ') : 'Tất cả';
}
export function ActivityFilterToolbar({ value, onChange }: { value: Values; onChange: (patch: Partial<Values>) => void }) {
  const desktop = useMediaQuery('(min-width: 768px)');
  const [sheet, setSheet] = useState<'filters' | 'sort' | null>(null);
  const [rangeOpen, setRangeOpen] = useState(false);
  const [dates, setDates] = useState({ dateFrom: value.dateFrom, dateTo: value.dateTo });
  useEffect(() => { setDates({ dateFrom: value.dateFrom, dateTo: value.dateTo }); }, [value.dateFrom, value.dateTo]);
  useEffect(() => { if (desktop) setSheet(null); else setRangeOpen(false); }, [desktop]);
  const invalid = (dates.dateFrom && !isIsoDate(dates.dateFrom)) || (dates.dateTo && !isIsoDate(dates.dateTo)) || (dates.dateFrom && dates.dateTo && dates.dateFrom > dates.dateTo);
  const changeDate = (key: 'dateFrom' | 'dateTo', text: string) => {
    const next = { ...dates, [key]: text }; setDates(next);
    if ((!next.dateFrom || isIsoDate(next.dateFrom)) && (!next.dateTo || isIsoDate(next.dateTo)) && (!next.dateFrom || !next.dateTo || next.dateFrom <= next.dateTo)) onChange(next);
  };
  const preset = (from: string, to: string) => { const next = { dateFrom: from, dateTo: to }; setDates(next); onChange(next); setRangeOpen(false); };
  const rangeLabel = activityRangeLabel(value);
  const chips = [
    ...(value.role ? [{ key: 'role', label: roles.find(item => item.value === value.role)?.label ?? value.role, clear: () => onChange({ role: '' }) }] : []),
    ...(value.status ? [{ key: 'status', label: statuses.find(item => item.value === value.status)?.label ?? value.status, clear: () => onChange({ status: '' }) }] : []),
    ...(value.dateFrom || value.dateTo ? [{ key: 'dates', label: rangeLabel, clear: () => preset('', '') }] : []),
  ];
  const roleControl = <Select aria-label="Vai trò của bạn" value={value.role} onChange={role => onChange({ role })} options={roles} />;
  const statusControl = <Select aria-label="Trạng thái" value={value.status} onChange={status => onChange({ status })} options={statuses} />;
  const sortControl = <Select aria-label="Sắp xếp theo" value={value.sort} onChange={sort => onChange({ sort })} options={sorts} />;
  const dateControls = <div className="flex min-w-0 flex-col gap-3">
    <div className="flex flex-wrap gap-2"><Button type="button" variant="outline" onClick={() => preset('', '')}>Tất cả</Button><Button type="button" variant="outline" onClick={() => preset(todayIsoDate(), todayIsoDate())}>Hôm nay</Button><Button type="button" variant="outline" onClick={() => preset(todayIsoDate(), addDaysToIsoDate(todayIsoDate(), 6))}>7 ngày tới</Button><Button type="button" variant="outline" onClick={() => { const today = todayIsoDate(); const last = new Date(`${today.slice(0, 7)}-01T00:00:00Z`); last.setUTCMonth(last.getUTCMonth() + 1); last.setUTCDate(0); preset(`${today.slice(0, 7)}-01`, last.toISOString().slice(0, 10)); }}>Tháng này</Button></div>
    <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2"><div className="flex min-w-0 flex-col gap-2"><Label htmlFor="activity-range-from">Từ ngày</Label><Input id="activity-range-from" type="date" value={dates.dateFrom} max="9999-12-31" onChange={event => changeDate('dateFrom', event.target.value)} /></div><div className="flex min-w-0 flex-col gap-2"><Label htmlFor="activity-range-to">Đến ngày</Label><Input id="activity-range-to" type="date" value={dates.dateTo} max="9999-12-31" onChange={event => changeDate('dateTo', event.target.value)} /></div></div>
    {invalid && <p role="alert" className="text-sm text-danger">Ngày kết thúc phải từ ngày bắt đầu trở đi.</p>}
    {(dates.dateFrom || dates.dateTo) && <Button type="button" variant="ghost" className="self-start" onClick={() => preset('', '')}>Bỏ lọc ngày</Button>}
  </div>;
  return <section aria-label="Lọc và sắp xếp buổi chơi" className="flex min-w-0 flex-col gap-3 rounded-2xl border border-border bg-card p-3">
    {desktop ? <div className="flex min-w-0 items-center gap-2"><SlidersHorizontal aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" /><div className="w-40 min-w-0 shrink">{roleControl}</div><div className="w-36 min-w-0 shrink">{statusControl}</div>
      <Popover open={rangeOpen} onOpenChange={setRangeOpen}><PopoverTrigger asChild><Button type="button" variant="outline" className="min-w-0 max-w-64 justify-start px-3 font-normal" aria-label={`Ngày chơi: ${rangeLabel}`}><CalendarDays aria-hidden="true" className="shrink-0" /><span className="truncate">{rangeLabel}</span><ChevronDown aria-hidden="true" className="shrink-0" /></Button></PopoverTrigger><PopoverContent align="start" collisionPadding={16} className="w-96 max-w-[calc(100vw-2rem)]" aria-label="Chọn khoảng ngày chơi">{dateControls}</PopoverContent></Popover>
      <div className="ml-auto w-52 min-w-0 shrink border-l border-border pl-3">{sortControl}</div>
    </div> : <div className="grid grid-cols-2 gap-2"><Button type="button" variant="outline" onClick={() => setSheet('filters')}><SlidersHorizontal aria-hidden="true" />Bộ lọc{chips.length > 0 ? ` (${chips.length})` : ''}</Button><Button type="button" variant="outline" onClick={() => setSheet('sort')}><ArrowDownUp aria-hidden="true" />Sắp xếp</Button></div>}
    {chips.length > 0 && <div className="flex min-w-0 flex-wrap items-center gap-2 border-t border-border pt-3">{chips.map(chip => <Button key={chip.key} type="button" variant="ghost" className="h-auto min-h-8 max-w-full gap-1 rounded-lg bg-soft px-2.5 py-1 text-xs font-normal" aria-label={`Bỏ lọc ${chip.label}`} onClick={chip.clear}><span className="min-w-0 wrap-anywhere text-left">{chip.label}</span><X aria-hidden="true" className="size-3.5 shrink-0" /></Button>)}<Button type="button" variant="ghost" className="ml-auto min-h-8 px-2 text-xs" onClick={() => { setDates({ dateFrom: '', dateTo: '' }); onChange({ role: '', status: '', dateFrom: '', dateTo: '' }); }}>Xóa bộ lọc ({chips.length})</Button></div>}
    {!desktop && <Dialog open={sheet !== null} onOpenChange={open => { if (!open) setSheet(null); }}><DialogContent variant="sheet" aria-describedby={undefined}><DialogTitle>{sheet === 'sort' ? 'Sắp xếp' : 'Bộ lọc buổi chơi'}</DialogTitle><div className="mt-5 flex min-w-0 flex-col gap-4">{sheet === 'sort' ? sortControl : <>{roleControl}{statusControl}<h3 className="text-sm font-semibold">Ngày chơi</h3>{dateControls}</>}</div></DialogContent></Dialog>}
  </section>;
}
