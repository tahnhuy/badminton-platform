import type { Slot } from '../types/owner';
export const clockMinutes = (time: string) => { const [h, m] = time.split(':').map(Number); return h * 60 + m; };
export const minuteClock = (minute: number) => `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`;
export interface OwnerBookingSelection { courtId: number; startTime: string; durationMinutes: number }
/** Require uninterrupted free, priced coverage, including across pricing boundaries. */
export function selectionPrice(slots: Slot[], from: number, to: number): number | null {
  if (to <= from || from < 0 || to > 1440) return null;
  let cursor = from, total = 0;
  for (const slot of slots) {
    const start = clockMinutes(slot.startTime), end = clockMinutes(slot.endTime);
    if (end <= cursor || start >= to) continue;
    if (start > cursor || slot.state !== 'FREE' || slot.pricePerHour === undefined) return null;
    const until = Math.min(to, end);
    total += (until - cursor) * slot.pricePerHour / 60;
    cursor = until;
    if (cursor === to) return Math.round(total * 100) / 100;
  }
  return null;
}

