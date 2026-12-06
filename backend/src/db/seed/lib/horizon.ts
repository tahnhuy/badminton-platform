import type { Clock } from './clock';

/**
 * The demo timeline ends here: scheduled data (bookings, recruitments, tournaments, blocks) is
 * laid out from today up to this Vietnam calendar date so the app has something to show on
 * every day until then. Events that already "happened" (posts, comments, reactions, messages,
 * ratings) can only exist up to the moment the seed runs.
 */
export const HORIZON_END_DATE = '2027-01-31';

const DAY_MS = 86_400_000;

/** Days from today (Vietnam date) to HORIZON_END_DATE; 0 when the date has passed. */
export function horizonDays(clock: Clock): number {
  const today = Date.parse(`${clock.date(0)}T00:00:00Z`);
  const end = Date.parse(`${HORIZON_END_DATE}T00:00:00Z`);
  return Math.max(0, Math.round((end - today) / DAY_MS));
}

/** 0 = Sunday … 6 = Saturday for the Vietnam date `dayOffset` days from today. */
export function weekdayOf(clock: Clock, dayOffset: number): number {
  return new Date(`${clock.date(dayOffset)}T00:00:00Z`).getUTCDay();
}

export const isWeekend = (clock: Clock, dayOffset: number): boolean => [0, 6].includes(weekdayOf(clock, dayOffset));

/** `dd/MM` of the Vietnam date `dayOffset` days from today. */
export function shortDate(clock: Clock, dayOffset: number): string {
  const [, month, day] = clock.date(dayOffset).split('-');
  return `${day}/${month}`;
}

/** `hhmm` on `dayOffset`, but never later than `marginMinutes` before now (for "already happened" rows). */
export function pastAt(clock: Clock, dayOffset: number, hhmm: string, marginMinutes = 15): Date {
  return new Date(Math.min(clock.at(dayOffset, hhmm).getTime(), clock.now.getTime() - marginMinutes * 60_000));
}
