import type { z } from 'zod';
import { isIsoDate } from './validation/iso-date';

/** Longest span (inclusive, in days) that an Admin date-range filter may cover. */
export const MAX_RANGE_DAYS = 366;
const DAY_MS = 86_400_000;

export function inclusiveDays(startDate: string, endDate: string): number {
  return Math.round((Date.parse(`${endDate}T00:00:00Z`) - Date.parse(`${startDate}T00:00:00Z`)) / DAY_MS) + 1;
}

/**
 * Why a startDate/endDate pair is not a valid inclusive range, or null when it is valid.
 * A single bound is allowed (open-ended); startDate === endDate selects exactly one day.
 */
export function dateRangeProblem(startDate?: string, endDate?: string): string | null {
  if (startDate !== undefined && !isIsoDate(startDate)) return 'startDate must be a valid YYYY-MM-DD date';
  if (endDate !== undefined && !isIsoDate(endDate)) return 'endDate must be a valid YYYY-MM-DD date';
  if (startDate === undefined || endDate === undefined) return null;
  if (endDate < startDate) return 'endDate must be on or after startDate';
  if (inclusiveDays(startDate, endDate) > MAX_RANGE_DAYS) return `The date range cannot exceed ${MAX_RANGE_DAYS} days`;
  return null;
}

/** `.superRefine` callback for list queries that accept `startDate` / `endDate`. */
export function checkDateRange(query: { startDate?: string; endDate?: string }, ctx: z.RefinementCtx): void {
  const problem = dateRangeProblem(query.startDate, query.endDate);
  if (problem) ctx.addIssue({ code: 'custom', path: ['endDate'], message: problem });
}

/**
 * Half-open UTC bounds `[from, to)` of whole Asia/Ho_Chi_Minh calendar days.
 * The business time zone is UTC+7 all year (no daylight saving).
 */
export function businessDateBounds(startDate?: string, endDate?: string): { from?: Date; to?: Date } {
  let to: Date | undefined;
  if (endDate) {
    const next = new Date(`${endDate}T00:00:00Z`);
    next.setUTCDate(next.getUTCDate() + 1);
    to = new Date(`${next.toISOString().slice(0, 10)}T00:00:00+07:00`);
  }
  return { from: startDate ? new Date(`${startDate}T00:00:00+07:00`) : undefined, to };
}
