import snapshot from './catalog.json';

export const locationCatalog = snapshot;
export const locationKey = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd')
  .toLowerCase().replace(/^(thanh pho|tinh|tp\.?)[\s]+/, '').replace(/\s+/g, ' ').trim();
export function findProvince(value: string) {
  const key = locationKey(value.trim());
  return snapshot.provinces.find(p => p.code === value || [p.name, ...p.aliases].some(alias => locationKey(alias) === key));
}
export function findWard(value: string, provinceCode: string) {
  const key = locationKey(value.trim());
  const matches = snapshot.wards.filter(w => w.provinceCode === provinceCode && (w.code === value || locationKey(w.name) === key));
  return matches.length === 1 ? matches[0] : undefined;
}
