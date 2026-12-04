import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { FacilityAvailability, FacilityCourt } from '../types/booking';
import { findCoveringInterval, priceForWindow } from '../utils/booking';
import { bookableCourt, quickBookSchema, quickStarts, readQuickWindow, windowAvailable, type QuickBookValues } from '../utils/quickBook';

/** Selection is local. Polls revalidate it without silently switching the chosen court or time. */
export function useQuickBook(courts: FacilityCourt[], availability: FacilityAvailability | undefined, date: string, params: URLSearchParams, now: Date) {
  const form = useForm<QuickBookValues>({ resolver: zodResolver(quickBookSchema), defaultValues: { date, courtId: 0, ...readQuickWindow(params) } });
  const watched = useWatch({ control: form.control });
  const stored = { date: watched.date ?? date, courtId: watched.courtId ?? 0, startTime: watched.startTime ?? '', durationMinutes: watched.durationMinutes ?? 60 };
  // Browser Back/Forward can change the day without going through the date input's handler.
  const selection = stored.date === date ? stored : { ...stored, date, courtId: 0, startTime: '' };
  const { courtId, startTime, durationMinutes } = selection;
  const schedules = availability?.date === date ? availability.courts.filter(schedule => {
    const court = courts.find(item => item.id === schedule.id);
    return court && bookableCourt(court, schedule);
  }) ?? [] : [];
  const starts = [...new Set(schedules.flatMap(court => quickStarts(court, date, durationMinutes, now)))].sort();
  const eligible = schedules.filter(court => windowAvailable(court, date, startTime, durationMinutes, now));
  const selected = eligible.find(court => court.id === courtId);
  const interval = selected ? findCoveringInterval(selected.intervals, startTime, durationMinutes) : null;
  const price = interval ? priceForWindow(interval, startTime, durationMinutes) : null;
  const chooseCourt = (id: number, time?: string) => {
    const court = schedules.find(item => item.id === id);
    const start = time ?? (court && windowAvailable(court, date, startTime, durationMinutes, now)
      ? startTime : court ? quickStarts(court, date, durationMinutes, now)[0] ?? '' : '');
    form.reset({ ...selection, courtId: id, startTime: start });
  };
  return {
    ...selection, starts, eligible, price, valid: Boolean(selected && price !== null),
    courtName: courts.find(court => court.id === courtId)?.name,
    chooseCourt,
    submit: form.handleSubmit,
    setStart: (value: string) => form.reset({ ...selection, startTime: value, courtId: 0 }),
    setDuration: (value: number) => form.reset({ ...selection, durationMinutes: value }),
    resetDay: () => form.reset({ ...selection, startTime: '', courtId: 0 }),
  };
}
export type QuickBookState = ReturnType<typeof useQuickBook>;
