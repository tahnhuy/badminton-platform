import type { FacilityCourt, FacilityCourtSchedule } from '../types/booking';
import { z } from 'zod';
import { vnMinutes } from './courtDayStatus';
import { findCoveringInterval, minutesToLabel, priceForWindow, timeToMinutes } from './booking';

export const DEFAULT_SLOT_STEP_MINUTES = 5;

/** Same strict future floor as backend availability, in Vietnam time. */
export function notBeforeMinutesForDate(date: string, now: Date, step: number) {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(now);
  return date < today ? 1440 : date > today ? 0 : Math.min(1440, Math.ceil((vnMinutes(now) + 1) / step) * step);
}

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
  const start = params.get('startTime') ?? '';
  const duration = Number(params.get('durationMinutes'));
  return { startTime: TIME.test(start) ? start : valid ? from : '', durationMinutes: Number.isInteger(duration) && duration > 0 && duration <= 1440 ? duration : valid ? timeToMinutes(to) - timeToMinutes(from) : 60 };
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

/** Offer starts aligned to the backend slot step. */
export function quickStarts(court: FacilityCourtSchedule, date: string, duration: number, now: Date, step = DEFAULT_SLOT_STEP_MINUTES) {
  const starts = new Set<string>();
  const notBefore = notBeforeMinutesForDate(date, now, step);
  for (const interval of court.intervals) {
    const first = timeToMinutes(interval.startTime);
    const last = timeToMinutes(interval.endTime) - duration;
    const add = (minute: number) => {
      const time = minutesToLabel(minute);
      if (minute >= notBefore) starts.add(time);
    };
    for (let minute = Math.ceil(first / step) * step; minute <= last; minute += step) add(minute);
  }
  return [...starts].sort();
}

/** Shared by the timeline and panel; never changes the requested window. */
export function resolveWindow(court: FacilityCourtSchedule | undefined, date: string, start: string, duration: number, now: Date, step = DEFAULT_SLOT_STEP_MINUTES, detail?: FacilityCourt) {
  const invalid = (reason: string) => ({ valid: false, interval: null, price: null, reason });
  if (!court || (detail && !bookableCourt(detail, court))) return invalid('Sân tạm ngưng hoặc đang bảo trì.');
  if (!TIME.test(start) || duration <= 0 || timeToMinutes(start) % step !== 0) return invalid(`Chọn giờ theo bước ${step} phút.`);
  if (timeToMinutes(start) < notBeforeMinutesForDate(date, now, step)) return invalid('Giờ bắt đầu đã qua.');
  const interval = findCoveringInterval(court.intervals, start, duration);
  if (!interval) return invalid('Không đủ thời gian trống, ngoài giờ mở bán hoặc trùng lịch đặt/khóa.');
  const price = priceForWindow(interval, start, duration);
  if (price === null) return invalid('Chưa có giá cho toàn bộ khoảng đã chọn.');
  return { valid: true, interval, price, reason: null };
}

export function windowAvailable(court: FacilityCourtSchedule, date: string, start: string, duration: number, now: Date, step = DEFAULT_SLOT_STEP_MINUTES) {
  return resolveWindow(court, date, start, duration, now, step).valid;
}
