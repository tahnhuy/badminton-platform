import type { FacilityCourtSchedule } from '../types/booking';
import { timeToMinutes } from './booking';

/** How a court looks on the chosen day (plan 20), always with a text label (never colour only). */
export type CourtDayTone = 'free' | 'busy' | 'soon' | 'full' | 'maintenance';
export interface CourtDayStatus { tone: CourtDayTone; label: string }

/** Free time left (minutes) below which a court is "almost full". */
const ALMOST_FULL_MINUTES = 120;

/**
 * Today: "Đang có người" while a booking is running, else "Đang trống" / "Sắp kín" by the free time left.
 * Another day: "Còn trống" / "Sắp kín" / "Kín lịch" by the free time of the day.
 * A court under maintenance is "Bảo trì" whatever its schedule.
 */
export function courtDayStatus(schedule: FacilityCourtSchedule | undefined, condition: string | null | undefined, isToday: boolean, nowMinutes: number): CourtDayStatus {
  if (condition === 'UNDER_MAINTENANCE') return { tone: 'maintenance', label: 'Bảo trì' };
  if (!schedule) return { tone: 'free', label: 'Xem lịch' };
  const free = schedule.intervals.reduce((total, interval) => total + interval.durationMinutes, 0);
  if (isToday && schedule.busy.some(range => range.kind === 'BOOKED' && timeToMinutes(range.startTime) <= nowMinutes && nowMinutes < timeToMinutes(range.endTime))) {
    return { tone: 'busy', label: 'Đang có người' };
  }
  if (free === 0) return { tone: 'full', label: isToday ? 'Kín lịch hôm nay' : 'Kín lịch' };
  if (free < ALMOST_FULL_MINUTES) return { tone: 'soon', label: 'Sắp kín' };
  return { tone: 'free', label: isToday ? 'Đang trống' : 'Còn trống' };
}

/** Minutes since midnight in Asia/Ho_Chi_Minh (the app's time zone, never the device's). */
export function vnMinutes(now: Date): number {
  const [hour, minute] = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(now).split(':').map(Number);
  return hour * 60 + minute;
}
