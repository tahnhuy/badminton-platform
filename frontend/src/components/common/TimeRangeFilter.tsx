import { useId, useRef, useState } from 'react';
import { CalendarDays, ChevronDown } from 'lucide-react';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { cn } from '@/shared/utils/cn';
import {
  TIME_RANGE_OPTIONS,
  addDaysToIsoDate,
  describeTimeRange,
  isIsoDate,
  resolveTimeRangeDates,
  timeRangeProblem,
  todayIsoDate,
  type TimeRangePreset,
  type TimeRangeValue,
} from '../../shared/time-range';

interface TimeRangeFilterProps {
  /** `null` means no range is applied (optional filter): no preset is pressed. */
  value: TimeRangeValue | null;
  onChange: (value: TimeRangeValue) => void;
  /** Presets to offer, in the standard order. Defaults to all of them. */
  presets?: TimeRangePreset[];
  disabled?: boolean;
  className?: string;
  label?: string;
  defaultValue?: TimeRangeValue | null;
  onReset?: () => void;
}

function RangeDateInput({ label, value, max, onChange }: { label: string; value: string; max: string; onChange: (value: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const openCalendar = () => {
    const input = inputRef.current;
    if (!input) return;
    input.focus();
    try { input.showPicker?.(); } catch { /* Keep native date entry available on browsers without picker support. */ }
  };
  return <div className="relative min-w-0">
    <Input ref={inputRef} type="date" aria-label={label} className="h-11 pr-12 text-sm [&::-webkit-calendar-picker-indicator]:hidden"
      value={value} max={max} onClick={openCalendar} onChange={event => onChange(event.target.value)} />
    <Button type="button" variant="ghost" size="icon" aria-label={label === 'Từ ngày' ? 'Mở lịch bắt đầu' : 'Mở lịch kết thúc'} onClick={openCalendar}
      className="absolute right-0 top-0 z-1 size-11 text-muted-foreground">
      <CalendarDays aria-hidden="true" />
    </Button>
  </div>;
}

/**
 * Compact Admin date filter: presets and a draft custom range share one popover.
 * A custom range may be a single day (start = end).
 */
export function TimeRangeFilter({ value, onChange, presets, disabled = false, className, label = 'Khoảng thời gian', defaultValue = null, onReset }: TimeRangeFilterProps) {
  const labelId = useId();
  const [open, setOpen] = useState(false);
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [note, setNote] = useState('');
  const today = todayIsoDate();
  const options = TIME_RANGE_OPTIONS.filter(option => !presets || presets.includes(option.value));
  const problem = timeRangeProblem(start, end, today);

  const openChanged = (next: boolean) => {
    setOpen(next);
    if (!next) return;
    const initial = value ? resolveTimeRangeDates(value, today) : { startDate: addDaysToIsoDate(today, -6), endDate: today };
    setStart(initial.startDate);
    setEnd(initial.endDate);
    setNote('');
  };

  // Keep the pair valid while editing: moving one date past the other drags the other along.
  const changeStart = (next: string) => {
    setStart(next);
    if (isIsoDate(next) && isIsoDate(end) && end < next) {
      setEnd(next);
      setNote('Ngày kết thúc được đặt bằng ngày bắt đầu.');
    } else setNote('');
  };
  const changeEnd = (next: string) => {
    setEnd(next);
    if (isIsoDate(next) && isIsoDate(start) && next < start) {
      setStart(next);
      setNote('Ngày bắt đầu được đặt bằng ngày kết thúc.');
    } else setNote('');
  };

  const apply = () => {
    if (problem) return;
    onChange({ preset: 'custom', startDate: start, endDate: end });
    setOpen(false);
  };

  const active = value !== null && (value.preset !== defaultValue?.preset || value.startDate !== defaultValue?.startDate || value.endDate !== defaultValue?.endDate);
  return <div className={cn('flex min-w-0 flex-col gap-1.5', className)} data-testid="time-range-filter">
    <span id={labelId} className="text-xs font-medium text-muted-foreground">{label}</span>
    <Popover open={open} onOpenChange={openChanged}>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" aria-labelledby={labelId + ' ' + labelId + '-value'} aria-pressed={value?.preset === 'custom'}
          data-range="custom" disabled={disabled} className={cn('h-11 w-full justify-start gap-2 bg-card px-3 text-sm font-normal @4xl:h-10', active && 'border-primary')}>
          <CalendarDays aria-hidden="true" className="shrink-0 text-muted-foreground" />
          <span id={labelId + '-value'} className="min-w-0 flex-1 truncate text-left">{value ? describeTimeRange(value) : 'Tất cả'}</span>
          <ChevronDown aria-hidden="true" className="shrink-0 text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" collisionPadding={16} aria-label="Chọn khoảng ngày" className="flex max-h-[calc(100svh-2rem)] w-96 flex-col gap-3">
        <p className="text-sm font-semibold">{label}</p>
        <div role="group" aria-label="Chọn nhanh khoảng thời gian" className="grid grid-cols-2 gap-2">
          {options.filter(option => option.value !== 'custom').map(option => <Button key={option.value} type="button" variant="outline"
            className={cn('h-11 px-3 text-sm font-normal', value?.preset === option.value && 'border-primary bg-primary/5 text-primary')}
            data-range={option.value} aria-pressed={value?.preset === option.value}
            onClick={() => { onChange({ preset: option.value }); setOpen(false); }}>{option.label}</Button>)}
        </div>
        <p className="text-xs font-medium text-muted-foreground">Khoảng ngày tùy chọn</p>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9.5rem),1fr))] gap-3">
          <div className="flex min-w-0 flex-col gap-1.5 text-xs font-medium text-muted-foreground">
            <span>Từ ngày</span><RangeDateInput label="Từ ngày" value={start} max={today} onChange={changeStart} />
          </div>
          <div className="flex min-w-0 flex-col gap-1.5 text-xs font-medium text-muted-foreground">
            <span>Đến ngày</span><RangeDateInput label="Đến ngày" value={end} max={today} onChange={changeEnd} />
          </div>
        </div>
        <p className="text-xs text-muted-foreground">Có thể chọn cùng một ngày để xem đúng ngày đó. Tối đa 366 ngày.</p>
        {note && <p role="status" className="text-xs text-info">{note}</p>}
        {(start || end) && problem && <p role="alert" className="text-xs font-semibold text-danger">{problem}</p>}
        <div className="flex flex-wrap items-center justify-end gap-2">
          {onReset && <Button type="button" variant="ghost" className="mr-auto h-11 px-2 text-xs text-primary" onClick={() => { onReset(); setOpen(false); }}>{defaultValue ? 'Về mặc định' : 'Bỏ lọc ngày'}</Button>}
          <Button type="button" variant="outline" className="h-11 px-4" onClick={() => setOpen(false)}>Hủy</Button>
          <Button type="button" variant="brand" className="h-11 px-4" disabled={Boolean(problem)} onClick={apply}>Áp dụng</Button>
        </div>
      </PopoverContent>
    </Popover>
  </div>;
}
