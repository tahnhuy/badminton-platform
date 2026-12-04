import type { FacilityCourt, FacilityCourtSchedule } from '../types/booking';
import { z } from 'zod';
import { bookingStartInstant, findCoveringInterval, minutesToLabel, timeToMinutes } from './booking';

export const QUICK_DURATIONS = [60, 90, 120, 150, 180];
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export const quickBookSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Chọn ngày chơi hợp lệ.'),
  startTime: z.string().regex(TIME, 'Chọn giờ bắt đầu.'),
  durationMinutes: z.number().int().min(1).max(1440),
  courtId: z.number().int().positive('Chọn sân trống.'),
});
export type QuickBookValues = z.infer<typeof quickBookSchema>;

/** Search links carry the original window; arbitrary positive lengths remain bookable as on checkout. */
export function readQuickWindow(params: URLSearchParams) {
  const from = params.get('from') ?? '';
  const to = params.get('to') ?? '';
  const valid = TIME.test(from) && TIME.test(to) && from < to;
  return { startTime: valid ? from : '', durationMinutes: valid ? timeToMinutes(to) - timeToMinutes(from) : 60 };
}

/** Same-day only; reject malformed URL dates before they reach the API or date controls. */
export function facilityDate(value: string | null, today: string) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value < today) return today;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value ? value : today;
}

export function bookableCourt(court: FacilityCourt, schedule: FacilityCourtSchedule | undefined) {
  return court.status === 'ACTIVE' && court.condition !== 'UNDER_MAINTENANCE' && schedule?.condition !== 'UNDER_MAINTENANCE';
}

/** Offer the exact interval start plus five-minute choices, matching the existing time input's step. */
export function quickStarts(court: FacilityCourtSchedule, date: string, duration: number, now: Date) {
  const starts = new Set<string>();
  for (const interval of court.intervals) {
    const first = timeToMinutes(interval.startTime);
    const last = timeToMinutes(interval.endTime) - duration;
    const add = (minute: number) => {
      const time = minutesToLabel(minute);
      if (bookingStartInstant(date, time).getTime() > now.getTime()) starts.add(time);
    };
    if (first <= last) add(first);
    for (let minute = Math.ceil(first / 5) * 5; minute <= last; minute += 5) add(minute);
  }
  return [...starts].sort();
}

export function windowAvailable(court: FacilityCourtSchedule, date: string, start: string, duration: number, now: Date) {
  return TIME.test(start) && bookingStartInstant(date, start).getTime() > now.getTime()
    && findCoveringInterval(court.intervals, start, duration) !== null;
}
