export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface CourtFacilitySummary {
  id: number;
  name: string;
  address: string;
  ward: string | null;
  district: string;
  city: string;
  phone: string;
  openingTime: string;
  closingTime: string;
}

/** One facility of `GET /api/v1/facilities` (search paged by facility) with its matching courts. */
export interface FacilitySearchItem {
  facility: CourtFacilitySummary;
  priceFrom: number | null;
  courts: { id: number; name: string; description: string | null; priceFrom: number | null }[];
  /** Plan 20: bookable priced courts of the facility. */
  courtCount: number;
  /** Plan 20: courts free in the requested window; null without a window. */
  availableCourtCount: number | null;
  amenities: string[];
  /** Plan 20: cover photo (thumbnail for cards), null when the facility has none. */
  cover: { url: string; thumbUrl: string } | null;
  images?: { url: string; thumbUrl: string }[];
}

/** Plan 20: order of the facility search. */
export type FacilitySort = 'price_asc' | 'price_desc' | 'name';

export interface FreeSegment {
  startTime: string;
  endTime: string;
  price: number;
}

export interface FreeInterval {
  startTime: string;
  endTime: string;
  durationMinutes: number;
  segments: FreeSegment[];
  estimatedPrice: number | null;
}

export interface BookingDurationPolicy {
  minDurationMinutes: number;
  maxDurationMinutes: number;
  slotStepMinutes: number;
}

export interface CourtAvailability extends BookingDurationPolicy {
  date: string;
  durationMinutes: number | null;
  court: {
    id: number;
    name: string;
    description: string | null;
    status: string;
  };
  facility: {
    id: number;
    name: string;
    address: string;
    ward: string | null;
    district: string;
    city: string;
    phone: string;
  };
  openingTime: string;
  closingTime: string;
  intervals: FreeInterval[];
}

export interface CourtSearchParams {
  name?: string;
  city?: string;
  district?: string;
  ward?: string;
  date?: string;
  startTime?: string;
  endTime?: string;
  /** Plan 20: facilities having every listed amenity. */
  amenities?: string[];
  sort?: FacilitySort;
  page?: number;
  limit?: number;
}

export interface FacilitySearchResponse {
  data: FacilitySearchItem[];
  meta: PageMeta;
}

export type BookingStatus =
  | 'PENDING_PAYMENT'
  | 'CONFIRMED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'EXPIRED';

export type RefundStatus = 'NONE' | 'PENDING' | 'REFUND_PENDING' | 'REFUNDED' | 'REFUND_FAILED';

export interface BookingSummary {
  id: number;
  bookingCode: string;
  status: BookingStatus;
  bookingDate: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  unitPrice: number;
  totalAmount: number;
  expiresAt: string | null;
  refundStatus: RefundStatus;
  court: { id: number; name: string };
  facility: {
    id: number;
    name: string;
    address: string;
    ward: string | null;
    district: string;
    city: string;
  };
  createdAt: string;
}

export interface BookingPricingDetail {
  startTime: string;
  endTime: string;
  price: number;
  amount: number;
}

export interface BookingDetail extends BookingSummary {
  pricingDetails: BookingPricingDetail[];
  payment: { id: number; status: string; amount: number; paidAt: string | null } | null;
}

export interface MyBookingsParams {
  sort?: 'created_desc' | 'created_asc' | 'play_asc' | 'play_desc' | 'amount_asc' | 'amount_desc';
  dateFrom?: string;
  dateTo?: string;
  location?: string;
  q?: string;
  status?: BookingStatus;
  timeScope?: 'UPCOMING' | 'PAST' | 'ALL';
  page?: number;
  limit?: number;
}

export interface MyBookingsResponse {
  data: BookingSummary[];
  meta: PageMeta;
}

export interface CancelBookingResult {
  id: number;
  status: BookingStatus;
  refundStatus: RefundStatus;
}

export interface CreateBookingInput {
  courtId: number;
  bookingDate: string;
  startTime: string;
  durationMinutes: number;
}

export interface FacilityCourt {
  id: number;
  name: string;
  description: string | null;
  status: string;
  priceFrom: number | null;
  standards: { code: string; name: string; reviewedAt: string | null }[];
  /** Plan 20 */
  priceTo?: number | null;
  surfaceType?: string | null;
  surfaceBrand?: string | null;
  surfaceThicknessMm?: number | null;
  condition?: string | null;
}

/** Plan 20: one court of a facility on one day (`GET /facilities/:id/availability`). */
export interface FacilityCourtSchedule {
  id: number;
  name: string;
  condition: string | null;
  intervals: FreeInterval[];
  busy: { startTime: string; endTime: string; kind: 'BOOKED' | 'BLOCKED' }[];
}

export interface FacilityAvailability extends BookingDurationPolicy {
  date: string;
  durationMinutes: number | null;
  openingTime: string;
  closingTime: string;
  courts: FacilityCourtSchedule[];
}

export interface FacilityDetail {
  id: number;
  name: string;
  description: string | null;
  phone: string;
  status: string;
  address: string;
  ward: string | null;
  district: string;
  city: string;
  openingTime: string;
  closingTime: string;
  courts: FacilityCourt[];
  /** Plan 20 */
  amenities?: string[];
  rules?: string | null;
  images?: { id: number; position: number; url: string; thumbUrl: string }[];
  priceRange?: { min: number; max: number } | null;
}

