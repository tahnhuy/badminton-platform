export type TimeRangePreset = 'day' | 'week' | 'month' | 'year' | 'custom';

export interface TimeRangeValue {
  preset: TimeRangePreset;
  startDate?: string;
  endDate?: string;
}

export const TIME_RANGE_OPTIONS: Array<{ value: TimeRangePreset; label: string }> = [
  { value: 'day', label: 'Ngày này' },
  { value: 'week', label: 'Tuần này' },
  { value: 'month', label: 'Tháng này' },
  { value: 'year', label: 'Năm này' },
  { value: 'custom', label: 'Tùy chọn' },
];

/** Longest custom range (inclusive, in days). The Admin API enforces the same limit. */
export const MAX_TIME_RANGE_DAYS = 366;

export function isIsoDate(value: string | undefined): value is string {
  if (!value) return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

/** Current calendar date (YYYY-MM-DD) in the given IANA timezone. */
export function todayIsoDate(timeZone = 'Asia/Ho_Chi_Minh'): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export function addDaysToIsoDate(value: string, days: number): string {
  const date = new Date(`${value}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** Number of calendar days from `startDate` through `endDate`, both included. */
export function inclusiveDays(startDate: string, endDate: string): number {
  return Math.round((Date.parse(`${endDate}T00:00:00Z`) - Date.parse(`${startDate}T00:00:00Z`)) / 86_400_000) + 1;
}

/** `2026-12-09` → `09/12/2026`. */
export function formatIsoDate(value: string): string {
  return value.split('-').reverse().join('/');
}

/**
 * Why a custom range cannot be applied, or an empty string when it can.
 * A single day (start = end) is valid; the range may not end in the future.
 */
export function timeRangeProblem(startDate: string | undefined, endDate: string | undefined, today = todayIsoDate()): string {
  if (!isIsoDate(startDate) || !isIsoDate(endDate)) return 'Chọn đủ ngày bắt đầu và ngày kết thúc.';
  if (endDate < startDate) return 'Ngày kết thúc không được trước ngày bắt đầu.';
  if (endDate > today) return 'Không thể chọn ngày trong tương lai.';
  const days = inclusiveDays(startDate, endDate);
  if (days > MAX_TIME_RANGE_DAYS) return `Khoảng ngày tối đa ${MAX_TIME_RANGE_DAYS} ngày (đang chọn ${days} ngày).`;
  return '';
}

export function isValidTimeRange(value: TimeRangeValue): boolean {
  if (value.preset !== 'custom') return true;
  return isIsoDate(value.startDate) && isIsoDate(value.endDate) && value.endDate >= value.startDate;
}

/** Inclusive dates of a range. `week` runs Monday through today, like the Admin API. */
export function resolveTimeRangeDates(value: TimeRangeValue, today = todayIsoDate()): { startDate: string; endDate: string } {
  switch (value.preset) {
    case 'day':
      return { startDate: today, endDate: today };
    case 'week': {
      const sinceMonday = (new Date(`${today}T00:00:00Z`).getUTCDay() + 6) % 7;
      return { startDate: addDaysToIsoDate(today, -sinceMonday), endDate: today };
    }
    case 'month':
      return { startDate: `${today.slice(0, 7)}-01`, endDate: today };
    case 'year':
      return { startDate: `${today.slice(0, 4)}-01-01`, endDate: today };
    default:
      return { startDate: value.startDate ?? today, endDate: value.endDate ?? today };
  }
}

/** Human label of a range: the preset name, or `dd/mm/yyyy – dd/mm/yyyy` for a custom range. */
export function describeTimeRange(value: TimeRangeValue): string {
  if (value.preset === 'custom') {
    const { startDate, endDate } = resolveTimeRangeDates(value);
    return `${formatIsoDate(startDate)} – ${formatIsoDate(endDate)}`;
  }
  return TIME_RANGE_OPTIONS.find(option => option.value === value.preset)?.label ?? value.preset;
}

export function sameTimeRange(a: TimeRangeValue | null, b: TimeRangeValue | null): boolean {
  if (!a || !b) return a === b;
  return a.preset === b.preset && (a.preset !== 'custom' || (a.startDate === b.startDate && a.endDate === b.endDate));
}
