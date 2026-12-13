import { equalFeeParts, parseFeeDong } from './fee-money';
import { findProvince, findWard } from '../../shared/locations/catalog';

export const V2_CONTEXT_FIELDS = [
  'flowVersion', 'recruitmentCount', 'recruitmentOpen', 'occupiedCount', 'remainingSlots', 'playArea', 'fees', 'version', 'termsLocked',
] as const;

export interface RecruitmentV2ProjectionRow {
  recruitment_count: number | string;
  version: number;
  terms_locked_at: Date | string | null;
  effective_open: boolean;
  recruitment_open: boolean;
  province_code: string;
  ward_code: string | null;
  fee_model: string;
  collection_method: string;
  base_fee: string | null;
  surcharge_max: string | null;
  surcharge_condition: string | null;
  precollect_enabled: boolean | null;
  estimate_court: string | null; estimate_shuttle: string | null; estimate_other: string | null; estimate_count: number | null;
  venue_source: string;
  external_court_name: string | null;
  external_court_address: string | null;
  booking_status: string | null;
  booking_paid_amount?: string | null;
  booking_court_name: string | null;
  booking_facility_name: string | null;
  booking_address: string | null;
}

export function v2ResponseContext(row: RecruitmentV2ProjectionRow, accepted: number) {
  const precollectAmount = row.fee_model === 'ACTUAL' && row.precollect_enabled && row.estimate_count
    ? equalFeeParts(parseFeeDong(row.estimate_court) + parseFeeDong(row.estimate_shuttle) + parseFeeDong(row.estimate_other), row.estimate_count).memberAmount.toString() : null;
  return {
    flowVersion: 2 as const,
    recruitmentCount: Number(row.recruitment_count), recruitmentOpen: Boolean(row.effective_open), version: row.version, termsLocked: row.terms_locked_at !== null,
    occupiedCount: accepted, remainingSlots: Math.max(0, Number(row.recruitment_count) - accepted),
    playArea: {
      provinceCode: row.province_code, provinceName: findProvince(row.province_code)?.name ?? null,
      wardCode: row.ward_code, wardName: row.ward_code ? findWard(row.ward_code, row.province_code)?.name ?? null : null,
    },
    fees: { precollectAmount, model: row.fee_model, collectionMethod: row.collection_method, baseFee: row.base_fee,
      surchargeMax: row.surcharge_max, surchargeCondition: row.surcharge_condition },
  };
}

export function v2CourtProjection(row: RecruitmentV2ProjectionRow) {
  if (row.venue_source === 'BOOKING' && ['CONFIRMED', 'IN_PROGRESS', 'COMPLETED'].includes(row.booking_status ?? '')) {
    return { kind: 'BOOKING', name: [row.booking_facility_name, row.booking_court_name].filter(Boolean).join(' · '), address: row.booking_address, paidAmount: row.booking_paid_amount ?? null };
  }
  if (row.venue_source === 'EXTERNAL' && (row.external_court_name || row.external_court_address)) {
    return { kind: 'EXTERNAL', name: row.external_court_name, address: row.external_court_address };
  }
  return { kind: 'NONE', name: null, address: null };
}
