import { useQuery } from '@tanstack/react-query';
import { httpClient } from '@/shared/api/http-client';
import type { LocationOption } from '@/components/common/location-select';
export interface LocationCatalog {
  version: string;
  provinces: LocationOption[];
  wards: (LocationOption & { provinceCode: string })[];
}
export function useLocationCatalog() {
  return useQuery({ queryKey: ['locations'], queryFn: async () =>
    (await httpClient<{ data: LocationCatalog }>('/api/v1/locations')).data,
  staleTime: Infinity });
}
