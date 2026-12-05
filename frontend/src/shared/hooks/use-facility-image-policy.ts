import { useQuery } from '@tanstack/react-query';
import { httpClient } from '@/shared/api/http-client';

export interface FacilityImagePolicy { enabled: boolean; min: number; max: number }
export const FACILITY_IMAGE_POLICY_KEY = ['facility-image-policy'] as const;

/** Fetch on entry/focus and refresh open forms within the system config propagation window. */
export function useFacilityImagePolicy(enabled = true) {
  return useQuery({
    enabled,
    queryKey: FACILITY_IMAGE_POLICY_KEY,
    queryFn: async () => (await httpClient<{ data: FacilityImagePolicy }>('/api/v1/facilities/image-policy')).data,
    staleTime: 0,
    retry: false,
    refetchInterval: 60_000,
    refetchOnWindowFocus: 'always',
  });
}
