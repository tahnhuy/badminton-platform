import { useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import type { FacilityAvailability, FacilityCourt } from '../types/booking';
import { bookableCourt, bookingDurationError, bookingDurationOptions, bookingDurationPolicy, quickBookSchema, quickStarts, readQuickWindow, resolveWindow, type QuickBookValues } from '../utils/quickBook';

/** URL owns the shared window, including browser Back/Forward and refresh. */
export function useQuickBook(courts: FacilityCourt[], availability: FacilityAvailability | undefined, date: string, params: URLSearchParams, now: Date) {
  const navigate = useNavigate();
  const location = useLocation();
  const parsedCourt = Number(params.get('courtId'));
  const policy = bookingDurationPolicy(availability);
  const selection = { date, courtId: Number.isSafeInteger(parsedCourt) && parsedCourt > 0 ? parsedCourt : 0, ...readQuickWindow(params, policy?.minDurationMinutes ?? 0) };
  const { courtId, startTime, durationMinutes } = selection;
  const form = useForm<QuickBookValues>({ resolver: zodResolver(quickBookSchema), values: selection });
  const step = availability?.slotStepMinutes ?? 0;
  const durationError = bookingDurationError(durationMinutes, policy);
  const schedules = availability?.date === date ? availability.courts.filter(schedule => {
    const court = courts.find(item => item.id === schedule.id);
    return court && bookableCourt(court, schedule);
  }) : [];
  const resolve = (id: number, time = startTime) => resolveWindow(schedules.find(court => court.id === id), date, time, durationMinutes, now, policy, step, courts.find(court => court.id === id));
  const starts = durationError || step <= 0 ? [] : [...new Set(schedules.flatMap(court => quickStarts(court, date, durationMinutes, now, step)))].sort((left, right) => left.localeCompare(right));
  const eligible = schedules.filter(court => resolve(court.id).valid);
  const result = resolve(courtId);
  const update = (patch: Partial<QuickBookValues>) => {
    const next = { ...selection, ...patch };
    const query = new URLSearchParams(params);
    query.set('date', next.date);
    if (next.durationMinutes !== 0 || params.has('durationMinutes')) query.set('durationMinutes', String(next.durationMinutes));
    else query.delete('durationMinutes');
    if (next.courtId) query.set('courtId', String(next.courtId)); else query.delete('courtId');
    if (next.startTime) query.set('startTime', next.startTime); else query.delete('startTime');
    query.delete('from'); query.delete('to');
    navigate({ pathname: location.pathname, search: `?${query}`, hash: location.hash }, { preventScrollReset: true });
    // Returned search lets the page combine a mobile sheet anchor in the same navigation.
    return { search: `?${query}` };
  };
  return {
    ...selection, starts, eligible, policy, durationError, durations: bookingDurationOptions(policy), price: result.price, valid: result.valid, reason: result.reason,
    courtName: courts.find(court => court.id === courtId)?.name,
    chooseCourt: (id: number, time?: string) => update({ courtId: id, startTime: time ?? (startTime || (!durationError && step > 0 ? quickStarts(schedules.find(court => court.id === id) ?? { id, name: '', condition: null, intervals: [], busy: [] }, date, durationMinutes, now, step)[0] : '') || '') }),
    chooseWindow: (id: number, time: string, duration: number) => update({ courtId: id, startTime: time, durationMinutes: duration }),
    submit: form.handleSubmit,
    setStart: (value: string) => { update({ startTime: value }); },
    setDuration: (value: number) => { update({ durationMinutes: value }); },
  };
}
export type QuickBookState = ReturnType<typeof useQuickBook>;
