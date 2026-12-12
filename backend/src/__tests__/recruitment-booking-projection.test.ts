import { describe, expect, it } from 'vitest';
import { v2CourtProjection, type RecruitmentV2ProjectionRow } from '../services/matchmaking/recruitment-v2-projection';

const row = (patch: Partial<RecruitmentV2ProjectionRow> = {}) => ({
  venue_source: 'BOOKING', booking_status: 'CONFIRMED', booking_paid_amount: '280000.00',
  booking_court_name: 'Sân 01', booking_facility_name: 'CLB cầu lông', booking_address: '245 Thành Thái',
  ...patch,
} as RecruitmentV2ProjectionRow);

describe('linked booking public court projection', () => {
  it('includes the successful payment amount without exposing booking or payment identifiers', () => {
    expect(v2CourtProjection(row())).toEqual({ kind: 'BOOKING', name: 'CLB cầu lông · Sân 01', address: '245 Thành Thái', paidAmount: '280000.00' });
    expect(v2CourtProjection(row({ booking_paid_amount: '0.00' })).paidAmount).toBe('0.00');
  });
  it('does not invent an amount without a successful payment or retain a cancelled booking', () => {
    expect(v2CourtProjection(row({ booking_paid_amount: null })).paidAmount).toBeNull();
    expect(v2CourtProjection(row({ booking_status: 'CANCELLED' }))).toEqual({ kind: 'NONE', name: null, address: null });
    expect(v2CourtProjection(row({ venue_source: 'NONE' }))).toEqual({ kind: 'NONE', name: null, address: null });
  });
});
