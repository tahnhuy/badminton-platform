import { useQuery } from '@tanstack/react-query';
import { bookingService } from '../services/bookingService';

/** Public facility data (plan 20): keys are not scoped by account. */
export const facilityDetailKey = (id: number, date: string) => ['facilities', 'detail', id, date] as const;
export const facilityAvailabilityKey = (id: number, date: string) => ['facilities', 'availability', id, date] as const;

/** Facility page data for one day; `id` null (invalid URL) disables the query. */
export function useFacilityDetail(id: number | null, date: string) {
  return useQuery({
    queryKey: facilityDetailKey(id ?? 0, date),
    queryFn: ({ signal }) => bookingService.getFacilityDetail(id!, date, signal),
    enabled: id !== null,
    placeholderData: (previous, query) => query?.queryKey[2] === id ? previous : undefined,
  });
}

/** Every court's schedule on one day. Refreshed every 30 s so the "today" states stay current. */
export function useFacilityAvailability(id: number | null, date: string) {
  return useQuery({
    queryKey: facilityAvailabilityKey(id ?? 0, date),
    queryFn: ({ signal }) => bookingService.getFacilityAvailability(id!, date, undefined, signal),
    enabled: id !== null,
    refetchInterval: 30_000,
    refetchOnWindowFocus: 'always',
  });
}
