import { LocationSelect } from './location-select';
import { useLocationCatalog } from '@/shared/hooks/use-location-catalog';
import { normalizeSearchText } from '@/shared/utils/search';
export interface LocationValues { city: string; ward: string; district?: string }
export function LocationFields({ value, onChange, required, disabled, names, errors }: {
  value: LocationValues; onChange: (value: LocationValues) => void; required?: boolean; disabled?: boolean;
  names?: boolean; errors?: { city?: string; ward?: string };
}) {
  const catalog = useLocationCatalog();
  const provinces = catalog.data?.provinces ?? [];
  const provinceKey = normalizeSearchText(value.city).trim().replace(/^(thanh pho|tinh|tp\.?)\s+/, '');
  const province = provinces.find(p => p.code === value.city || [p.name, ...(p.aliases ?? [])].some(alias => normalizeSearchText(alias).trim() === provinceKey));
  const wards = (catalog.data?.wards ?? []).filter(w => w.provinceCode === province?.code);
  const loading = catalog.isPending;
  return <>
    <LocationSelect label="Tỉnh / thành phố" name={names ? 'city' : undefined} value={province?.code ?? value.city} options={provinces}
      required={required} disabled={disabled} loading={loading} error={catalog.isError ? 'Không tải được danh mục địa phương.' : errors?.city}
      onRetry={catalog.isError ? () => void catalog.refetch() : undefined}
      onChange={city => onChange({ city, ward: '', district: '' })} />
    <LocationSelect label="Phường / xã" name={names ? 'ward' : undefined} value={value.ward} options={wards}
      required={required} disabled={disabled || !province} loading={loading} error={errors?.ward}
      onChange={ward => onChange({ city: province?.code ?? '', ward, district: '' })} />
    {names && <input type="hidden" name="district" value="" />}
  </>;
}
