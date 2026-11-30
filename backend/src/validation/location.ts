import { z } from 'zod';
import { findProvince, findWard } from '../shared/locations/catalog';

/** Write boundary: two current administrative levels, no free-form district. */
export const currentLocationSchema = z.object({
  city: z.string().trim().min(1),
  ward: z.string().trim().min(1),
  district: z.string().trim().max(0, 'Địa chỉ mới sử dụng tỉnh/thành và phường/xã').optional().default(''),
}).transform((value, ctx) => {
  const province = findProvince(value.city);
  const ward = province && findWard(value.ward, province.code);
  if (!province) ctx.addIssue({ code: 'custom', path: ['city'], message: 'Chọn tỉnh/thành phố trong danh mục' });
  if (!ward) ctx.addIssue({ code: 'custom', path: ['ward'], message: 'Chọn phường/xã thuộc tỉnh/thành phố đã chọn' });
  if (!province || !ward) return z.NEVER;
  return { city: province.name, ward: ward.name, district: '', provinceCode: province.code, wardCode: ward.code };
});
export const provinceFilter = z.string().trim().max(100).transform((value, ctx) => {
  const province = findProvince(value);
  if (province) return province.code;
  ctx.addIssue({ code: 'custom', message: 'Tỉnh/thành phố không hợp lệ' });
  return z.NEVER;
});
export const wardFilter = z.string().regex(/^\d{5}$/, 'Mã phường/xã không hợp lệ');
export function checkLocationFilter(value: { city?: string; ward?: string }, ctx: z.RefinementCtx) {
  if (value.ward && (!value.city || !findWard(value.ward, value.city))) {
    ctx.addIssue({ code: 'custom', path: ['ward'], message: 'Phường/xã phải thuộc tỉnh/thành phố đã chọn' });
  }
}
