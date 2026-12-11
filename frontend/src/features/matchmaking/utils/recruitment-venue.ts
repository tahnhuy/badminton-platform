import type { BookingSummary } from '@/features/booking/types/booking';
import type { LocationCatalog } from '@/shared/hooks/use-location-catalog';
import { normalizeSearchText } from '@/shared/utils/search';
import type { ModernRecruitmentDraft } from '../types/recruitment-v2';

type CourtInfo = { kind: string; name: string | null; address: string | null };
export interface LinkedVenueInfo { name: string; address?: string | null; schedule: string; area: string }
export const manualVenueText = (court?: CourtInfo) => court?.kind === 'EXTERNAL' ? [court.name, court.address].filter(Boolean).join(' · ') : '';

export function manualVenueCourt(text: string, original?: CourtInfo): ModernRecruitmentDraft['court'] {
  const address = text.trim();
  if (original?.kind === 'EXTERNAL' && text === manualVenueText(original)) return { kind: 'EXTERNAL', name: original.name, address: original.address };
  return address ? { kind: 'EXTERNAL', name: null, address } : { kind: 'NONE' };
}

export function bookingVenueInfo(booking: BookingSummary): LinkedVenueInfo {
  return { name: [booking.facility.name, booking.court?.name].filter(Boolean).join(' · '), address: booking.facility.address,
    schedule: `${booking.bookingDate.split('-').reverse().join('/')} · ${booking.startTime.slice(0, 5)}–${booking.endTime.slice(0, 5)}`,
    area: [booking.facility.ward, booking.facility.district, booking.facility.city].filter(Boolean).join(', ') };
}

export function bookingPlayArea(booking: BookingSummary, catalog?: LocationCatalog) {
  const clean = (text: string) => normalizeSearchText(text).trim().replace(/^(thanh pho|tinh|tp\.?|phuong|xa|p\.?)\s+/, '');
  const matches = (option: { code: string; name: string; aliases?: string[] }, text: string) => [option.code, option.name, ...(option.aliases ?? [])].some(alias => clean(alias) === clean(text));
  const province = catalog?.provinces.find(item => matches(item, booking.facility.city));
  const ward = province && booking.facility.ward ? catalog?.wards.find(item => item.provinceCode === province.code && matches(item, booking.facility.ward!)) : undefined;
  return { province: province?.code ?? '', ward: ward?.code ?? '' };
}
