import type { BookingDurationPolicy, FacilityCourt, FacilityCourtSchedule } from '../types/booking';
import { z } from 'zod';
import { vnMinutes } from './courtDayStatus';
import { findCoveringInterval, minutesToLabel, priceForWindow, timeToMinutes } from './booking';

/** Same strict future floor as backend availability, in Vietnam time. */
export function notBeforeMinutesForDate(date: string, now: Date, step: number) {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(now);
  return date < today ? 1440 : date > today ? 0 : Math.min(1440, Math.ceil((vnMinutes(now) + 1) / step) * step);
}

/** Missing/invalid server policy must never enable booking through client defaults. */
export function bookingDurationPolicy(data: BookingDurationPolicy | null | undefined): BookingDurationPolicy | null {
  return data && Number.isInteger(data.minDurationMinutes) && data.minDurationMinutes > 0
    && Number.isInteger(data.maxDurationMinutes) && data.maxDurationMinutes >= data.minDurationMinutes
    && Number.isInteger(data.slotStepMinutes) && data.slotStepMinutes > 0
    ? { minDurationMinutes: data.minDurationMinutes, maxDurationMinutes: data.maxDurationMinutes, slotStepMinutes: data.slotStepMinutes } : null;
}

export function bookingDurationError(duration: number, policy: BookingDurationPolicy | null | undefined): string | null {
  const validPolicy = bookingDurationPolicy(policy);
  if (!validPolicy) return 'Chưa tải được giới hạn thời lượng đặt sân. Vui lòng tải lại lịch.';
  if (!Number.isInteger(duration) || duration < validPolicy.minDurationMinutes || duration > validPolicy.maxDurationMinutes) {
    return `Thời lượng đặt sân phải từ ${validPolicy.minDurationMinutes} đến ${validPolicy.maxDurationMinutes} phút.`;
  }
  if (duration % validPolicy.slotStepMinutes !== 0) return `Thời lượng đặt sân phải là bội số của ${validPolicy.slotStepMinutes} phút.`;
  return null;
}

/** Only complete blocks within the server's duration limits are selectable. */
export function bookingDurationOptions(policy: BookingDurationPolicy | null) {
  if (!policy) return [];
  const step = policy.slotStepMinutes;
  const values: number[] = [];
  for (let value = Math.ceil(policy.minDurationMinutes / step) * step; value <= policy.maxDurationMinutes; value += step) values.push(value);
  return values;
}
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export const quickBookSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Chọn ngày chơi hợp lệ.'),
  startTime: z.string().regex(TIME, 'Chọn giờ bắt đầu.'),
  durationMinutes: z.number().int().min(1).max(1440),
  courtId: z.number().int().positive('Chọn sân trống.'),
});
export type QuickBookValues = z.infer<typeof quickBookSchema>;

/** Preserve explicit URL windows for validation; only an absent selection uses the server minimum. */
export function readQuickWindow(params: URLSearchParams, defaultDuration: number) {
  const from = params.get('from') ?? '';
  const to = params.get('to') ?? '';
  const valid = TIME.test(from) && TIME.test(to) && from < to;
  const start = params.get('startTime') ?? '';
  const duration = Number(params.get('durationMinutes'));
  return { startTime: TIME.test(start) ? start : valid ? from : '', durationMinutes: params.has('durationMinutes') ? duration : valid ? timeToMinutes(to) - timeToMinutes(from) : defaultDuration };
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
export function quickStarts(court: FacilityCourtSchedule, date: string, duration: number, now: Date, step: number) {
  const starts = new Set<string>();
  if (step <= 0 || !Number.isInteger(duration) || duration <= 0) return [];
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
  return [...starts].sort((left, right) => left.localeCompare(right));
}

/** Shared by the timeline and panel; never changes the requested window. */
export function resolveWindow(court: FacilityCourtSchedule | undefined, date: string, start: string, duration: number, now: Date, policy: BookingDurationPolicy | null, step: number, detail?: FacilityCourt) {
  const invalid = (reason: string) => ({ valid: false, interval: null, price: null, reason });
  const durationError = bookingDurationError(duration, policy);
  if (durationError) return invalid(durationError);
  if (!court || (detail && !bookableCourt(detail, court))) return invalid('Sân tạm ngưng hoặc đang bảo trì.');
  if (!TIME.test(start) || duration <= 0 || timeToMinutes(start) % step !== 0) return invalid(`Chọn giờ theo bước ${step} phút.`);
  if (timeToMinutes(start) < notBeforeMinutesForDate(date, now, step)) return invalid('Giờ bắt đầu đã qua.');
  const interval = findCoveringInterval(court.intervals, start, duration);
  if (!interval) return invalid('Không đủ thời gian trống, ngoài giờ mở bán hoặc trùng lịch đặt/khóa.');
  const price = priceForWindow(interval, start, duration);
  if (price === null) return invalid('Chưa có giá cho toàn bộ khoảng đã chọn.');
  return { valid: true, interval, price, reason: null };
}
