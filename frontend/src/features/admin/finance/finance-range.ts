import { resolveTimeRangeDates, type TimeRangeValue } from '@/shared/time-range';

/** Sections whose data covers a period (overview, revenue report, reconciliation); the others are paged lists. */
export const FINANCE_PERIOD_SECTIONS: readonly string[] = ['overview', 'reports', 'reconciliation'];
export const FINANCE_LIST_SECTIONS: readonly string[] = ['transactions', 'top-ups', 'payouts', 'refunds', 'owner-earnings', 'audit'];

/** Period sections start on the current month; list sections start with no date filter. */
export const FINANCE_DEFAULT_PERIOD: TimeRangeValue = { preset: 'month' };

const PERIOD_RANGE: Record<Exclude<TimeRangeValue['preset'], 'custom'>, string> = {
  day: 'today',
  week: 'week',
  month: 'this_month',
  year: 'year',
};

/** Query of the period endpoints (overview, revenue report, reconciliation) and their exports. */
export function financePeriodParams(value: TimeRangeValue): { range: string; startDate?: string; endDate?: string } {
  return value.preset === 'custom'
    ? { range: 'custom', startDate: value.startDate, endDate: value.endDate }
    : { range: PERIOD_RANGE[value.preset] };
}

/** `from` / `to` of the list endpoints; empty while the date filter is off. */
export function financeListDates(value: TimeRangeValue | null): { from?: string; to?: string } {
  if (!value) return {};
  const { startDate, endDate } = resolveTimeRangeDates(value);
  return { from: startDate, to: endDate };
}

/** Message when the amount bounds contradict each other, else an empty string. */
export function financeAmountProblem(filters: Record<string, string>): string {
  const { minAmount, maxAmount } = filters;
  return minAmount && maxAmount && Number(minAmount) > Number(maxAmount) ? 'Số tiền “đến” phải lớn hơn hoặc bằng số tiền “từ”.' : '';
}

/** The extra list filters that are safe to send: contradictory amount bounds are held back until fixed. */
export function financeQueryFilters(filters: Record<string, string>): Record<string, string> {
  if (!financeAmountProblem(filters)) return filters;
  return Object.fromEntries(Object.entries(filters).filter(([key]) => key !== 'minAmount' && key !== 'maxAmount'));
}
