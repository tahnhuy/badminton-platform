import { CupSoda, Lightbulb, Lock, Shirt, ShoppingBag, ShowerHead, Snowflake, SquareParking, Toilet, Wifi, type LucideIcon } from 'lucide-react';

/**
 * Fixed amenity catalogue of a facility (plan 20). Same codes as the backend `FACILITY_AMENITIES`
 * (backend test `facility-amenities-sync.test.ts` keeps both lists equal). Owners and Admins tick them,
 * players filter by them.
 */
export const FACILITY_AMENITIES = [
  { code: 'PARKING', label: 'Chỗ gửi xe', Icon: SquareParking },
  { code: 'AIR_CONDITIONING', label: 'Máy lạnh', Icon: Snowflake },
  { code: 'CHANGING_ROOM', label: 'Phòng thay đồ', Icon: Shirt },
  { code: 'SHOWER', label: 'Phòng tắm', Icon: ShowerHead },
  { code: 'RESTROOM', label: 'Nhà vệ sinh', Icon: Toilet },
  { code: 'LOCKER', label: 'Tủ giữ đồ', Icon: Lock },
  { code: 'WIFI', label: 'Wi-Fi', Icon: Wifi },
  { code: 'CANTEEN', label: 'Căng tin, nước uống', Icon: CupSoda },
  { code: 'EQUIPMENT_RENTAL', label: 'Thuê vợt, mua cầu', Icon: ShoppingBag },
  { code: 'LIGHTING', label: 'Đèn chuẩn thi đấu', Icon: Lightbulb },
] as const satisfies readonly { code: string; label: string; Icon: LucideIcon }[];

export type FacilityAmenityCode = (typeof FACILITY_AMENITIES)[number]['code'];

const BY_CODE = new Map<string, (typeof FACILITY_AMENITIES)[number]>(FACILITY_AMENITIES.map(item => [item.code, item]));

/** Catalogue entry of a code, or undefined for an unknown code (never shown). */
export function amenityOf(code: string) {
  return BY_CODE.get(code);
}

/** House rules limit, same as the backend. */
export const FACILITY_RULES_MAX = 2000;
/** Photos per facility, same as the backend (`FACILITY_IMAGE_MIN`/`MAX`). */
export const FACILITY_IMAGE_MIN = 3;
export const FACILITY_IMAGE_MAX = 10;
