import { useId, useState, type ReactNode } from 'react';
import { Search, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { cn } from '@/shared/utils/cn';
import { sameTimeRange, type TimeRangePreset, type TimeRangeValue } from '@/shared/time-range';
import { TimeRangeFilter } from './TimeRangeFilter';

export interface FilterSelectConfig {
  id: string; value: string; placeholder?: string; options: { value: string; label: string }[];
  onChange: (value: string) => void; ariaLabel?: string;
  /** Visible caption above the control. */
  label?: string;
}
/** Sorting is a view option, not a filter: it never produces a chip and is not counted as an active filter. */
export interface FilterSortConfig {
  value: string; options: { value: string; label: string }[]; onChange: (value: string) => void;
  ariaLabel?: string; label?: string;
}
export interface FilterTimeRangeConfig {
  /** Caption of the control and prefix of its chip, e.g. "Ngày tham gia". */
  label: string;
  value: TimeRangeValue | null;
  /** What the page starts with (`null` = the range filter is off). The chip appears only when `value` differs. */
  defaultValue: TimeRangeValue | null;
  onChange: (value: TimeRangeValue) => void;
  /** Called by the chip's remove button; the page returns to `defaultValue`. */
  onReset: () => void;
  presets?: TimeRangePreset[];
  disabled?: boolean;
}
export interface ActiveFilterChip { id: string; label: string; onRemove: () => void }
export interface FilterToolbarProps {
  search?: { value: string; onChange: (value: string) => void; placeholder?: string };
  filters?: FilterSelectConfig[];
  sort?: FilterSortConfig;
  timeRange?: FilterTimeRangeConfig;
  /** Feature-specific inputs (ids, amounts, pickers) laid out on the same grid as `filters`. */
  extraFields?: ReactNode;
  activeChips?: ActiveFilterChip[]; totalCount?: number;
  totalCountLabel?: string;
  /** Resets every control of the page (search, filters, time range, tabs) to its default; sorting stays. */
  onClearAll?: () => void;
}

export function FilterSelectField({ filter }: { filter: FilterSelectConfig }) {
  return <div className="flex min-w-0 flex-col gap-1.5 @4xl:flex-[1_1_9.25rem]">
    <span className="text-xs font-medium text-muted-foreground">{filter.label || filter.ariaLabel?.replace(/^Lọc theo /, '') || filter.placeholder}</span>
    <Select value={filter.value} onChange={filter.onChange} aria-label={filter.ariaLabel || filter.label || filter.placeholder}
      className={cn('h-11 font-normal @4xl:h-10', filter.value && 'border-primary')}
      placeholder={filter.placeholder} options={[...(filter.placeholder ? [{ value: '', label: 'Tất cả' }] : []), ...filter.options]} />
  </div>;
}

/** Admin filter controls remain visible; narrow layouts stack them without hiding conditions. */
export function FilterToolbar({ search, filters = [], sort, timeRange, extraFields, activeChips = [], totalCount, totalCountLabel = 'kết quả phù hợp', onClearAll }: FilterToolbarProps) {
  const searchId = useId();
  const [resetVersion, setResetVersion] = useState(0);
  const rangeActive = timeRange?.value && !sameTimeRange(timeRange.value, timeRange.defaultValue);
  const activeCount = activeChips.length + (rangeActive ? 1 : 0) + (search?.value.trim() ? 1 : 0);
  const hasControls = search || filters.length > 0 || timeRange || extraFields;
  const clear = () => {
    // Remount draft inputs so a pending debounce cannot reapply a cleared condition.
    setResetVersion(version => version + 1);
    if (onClearAll) { onClearAll(); return; }
    search?.onChange(''); filters.forEach(filter => filter.onChange(''));
    activeChips.forEach(chip => chip.onRemove()); timeRange?.onReset();
  };
  return <section aria-label="Bộ lọc" className="@container flex min-w-0 flex-col gap-3" data-testid="filter-toolbar">
    {hasControls && <div key={resetVersion} className="flex min-w-0 flex-col gap-3 rounded-2xl border border-border bg-card p-3 @4xl:p-3.5" data-testid="filter-controls">
      <div className="grid min-w-0 grid-cols-2 items-end gap-3 @4xl:flex @4xl:flex-wrap">
        {search && <div className="col-span-2 flex min-w-0 flex-col gap-1.5 @4xl:flex-[2_1_16.25rem]">
          <label htmlFor={searchId} className="text-xs font-medium text-muted-foreground">Tìm kiếm</label>
          <div className="relative min-w-0">
            <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 z-1 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input id={searchId} type="text" aria-label={search.placeholder || 'Tìm kiếm'} className={cn('h-11 bg-card pl-9 pr-11 text-base @4xl:h-10 @4xl:text-sm', search.value && 'border-primary')}
              value={search.value} onChange={event => search.onChange(event.target.value)} placeholder={search.placeholder || 'Tìm kiếm...'} />
            {search.value && <Button type="button" variant="ghost" size="icon" className="absolute right-0 top-0 size-11 @4xl:size-10" aria-label="Xóa từ khóa tìm kiếm" onClick={() => search.onChange('')}><X aria-hidden="true" /></Button>}
          </div>
        </div>}
        {filters.map(filter => <FilterSelectField key={filter.id} filter={filter} />)}
        {timeRange && <TimeRangeFilter className="col-span-2 @4xl:flex-[1_1_12rem]" label={timeRange.label} value={timeRange.value}
          onChange={timeRange.onChange} presets={timeRange.presets} disabled={timeRange.disabled} defaultValue={timeRange.defaultValue} onReset={timeRange.onReset} />}
      </div>
      {extraFields && <div className="grid min-w-0 grid-cols-2 items-start gap-3 @4xl:flex @4xl:flex-wrap" data-testid="filter-extra-fields">{extraFields}</div>}
    </div>}
    {(typeof totalCount === 'number' || activeCount > 0 || sort) && <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-2xl border border-border bg-soft px-3 py-2.5" data-testid="filter-summary">
      <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
        {typeof totalCount === 'number' && <p aria-live="polite" className="text-sm text-muted-foreground">Tìm thấy <strong className="font-semibold text-foreground">{totalCount}</strong> {totalCountLabel}</p>}
        {activeCount > 0 && <div className="flex flex-wrap items-center gap-2">
          <span aria-live="polite" className="inline-flex min-h-8 items-center rounded-lg border border-primary/20 bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">{activeCount} bộ lọc đang áp dụng</span>
          <Button type="button" variant="outline" onClick={clear} className="h-11 gap-1.5 border-primary/25 bg-card px-2.5 text-xs font-semibold text-primary @4xl:h-8"><X aria-hidden="true" className="size-3.5" />Xóa bộ lọc</Button>
        </div>}
      </div>
      {sort && <div className="flex w-full min-w-0 items-center gap-2 @xl:w-64">
        <span className="shrink-0 text-xs font-medium text-muted-foreground">{sort.label ?? 'Sắp xếp'}</span>
        <Select value={sort.value} onChange={sort.onChange} className="h-11 bg-card font-normal @4xl:h-9" aria-label={sort.ariaLabel ?? 'Sắp xếp danh sách'} options={sort.options} />
      </div>}
    </div>}
  </section>;
}
