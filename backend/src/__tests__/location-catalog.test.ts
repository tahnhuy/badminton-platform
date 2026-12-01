import { describe, it, expect } from 'vitest';
import { findProvince, findWard, locationCatalog } from '../shared/locations/catalog';
import { currentLocationSchema } from '../validation/location';
import { courtSearchQuerySchema } from '../validation/booking';
import { feedQuerySchema } from '../validation/social';
import { ownerFacilityUpdate } from '../validation/owner';

describe('Current administrative catalog and boundaries', () => {
  it('contains unique codes and valid province parents', () => {
    expect(locationCatalog.provinces).toHaveLength(34);
    expect(locationCatalog.wards).toHaveLength(3321);
    expect(new Set(locationCatalog.wards.map(w => w.code)).size).toBe(3321);
    for (const ward of locationCatalog.wards) expect(findProvince(ward.provinceCode)).toBeDefined();
  });
  it.each(['HN', 'Ha Noi', 'Hà Nội', 'Thành phố Hà Nội', '01'])('resolves %s to the same province', value => {
    expect(findProvince(value)?.code).toBe('01');
    expect(currentLocationSchema.parse({ city: value, ward: '00004' })).toEqual({
      city: 'Hà Nội', ward: 'Phường Ba Đình', district: '', provinceCode: '01', wardCode: '00004',
    });
  });
  it('supports known former province names without guessing a ward', () => {
    expect(findProvince('Bình Dương')?.code).toBe('79');
    expect(findProvince('Tỉnh không tồn tại')).toBeUndefined();
    expect(findWard('Phường Ba Đình', '79')).toBeUndefined();
  });
  it('rejects unknown, missing or cross-province wards and new district input', () => {
    for (const input of [
      { city: '01', ward: '99999' }, { city: '79', ward: '00004' }, { city: '01' },
      { city: '01', ward: '00004', district: 'Ba Đình' }, { city: 'unknown', ward: '00004' },
    ]) expect(currentLocationSchema.safeParse(input).success).toBe(false);
  });
  it('validates the same province/ward relation in booking and recruitment filters', () => {
    for (const schema of [courtSearchQuerySchema, feedQuerySchema]) {
      expect(schema.safeParse({ city: 'HN', ward: '00004' }).success).toBe(true);
      expect(schema.safeParse({ city: '79', ward: '00004' }).success).toBe(false);
      expect(schema.safeParse({ ward: '00004' }).success).toBe(false);
      expect(schema.safeParse({ city: 'unknown' }).success).toBe(false);
    }
  });
  it('does not insert location defaults into metadata-only owner updates', () => {
    expect(ownerFacilityUpdate.parse({ description: 'Updated' })).toEqual({ description: 'Updated' });
  });
});
