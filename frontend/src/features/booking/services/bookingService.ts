import { httpClient } from '../../../shared/api/http-client';
import type {
  BookingDetail,
  CancelBookingResult,
  CourtAvailability,
  CourtSearchParams,
  FacilitySearchResponse,
  CreateBookingInput,
  FacilityAvailability,
  FacilityDetail,
  MyBookingsParams,
  MyBookingsResponse,
} from '../types/booking';

function buildQuery(params: CourtSearchParams): string {
  const query = new URLSearchParams();
  if (params.name) query.set('name', params.name);
  if (params.city) query.set('city', params.city);
  if (params.ward) query.set('ward', params.ward);
  if (params.district) query.set('district', params.district);
  if (params.date) query.set('date', params.date);
  if (params.startTime) query.set('startTime', params.startTime);
  if (params.endTime) query.set('endTime', params.endTime);
  if (params.amenities?.length) query.set('amenities', params.amenities.join(','));
  if (params.sort) query.set('sort', params.sort);
  query.set('page', String(params.page ?? 1));
  query.set('limit', String(params.limit ?? 9));
  return query.toString();
}

export const bookingService = {
  /** Court search paged by facility (Tech Design §9.1a). */
  async searchFacilities(params: CourtSearchParams, signal?: AbortSignal): Promise<FacilitySearchResponse> {
    return httpClient<FacilitySearchResponse>(`/api/v1/facilities?${buildQuery(params)}`, { signal });
  },

  async getCourtAvailability(
    courtId: number,
    date: string,
    durationMinutes?: number
  ): Promise<CourtAvailability> {
    const query = new URLSearchParams({ date });
    if (durationMinutes) query.set('durationMinutes', String(durationMinutes));
    const response = await httpClient<{ data: CourtAvailability }>(
      `/api/v1/courts/${courtId}/availability?${query.toString()}`
    );
    return response.data;
  },

  /** Plan 20: every court of the facility on one day (free intervals and busy ranges). */
  async getFacilityAvailability(facilityId: number, date: string, durationMinutes?: number, signal?: AbortSignal): Promise<FacilityAvailability> {
    const query = new URLSearchParams({ date });
    if (durationMinutes) query.set('durationMinutes', String(durationMinutes));
    const response = await httpClient<{ data: FacilityAvailability }>(`/api/v1/facilities/${facilityId}/availability?${query.toString()}`, { signal });
    return response.data;
  },

  async getFacilityDetail(facilityId: number, date?: string, signal?: AbortSignal): Promise<FacilityDetail> {
    const query = new URLSearchParams();
    if (date) query.set('date', date);
    const suffix = query.toString() ? `?${query.toString()}` : '';
    const response = await httpClient<{ data: FacilityDetail }>(`/api/v1/facilities/${facilityId}${suffix}`, { signal });
    return response.data;
  },

  async createBooking(input: CreateBookingInput): Promise<BookingDetail> {
    const response = await httpClient<{ data: BookingDetail }>('/api/v1/bookings', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return response.data;
  },

  async getMyBookings(params: MyBookingsParams): Promise<MyBookingsResponse> {
    const query = new URLSearchParams();
    for (const key of ['q', 'dateFrom', 'dateTo', 'location', 'sort'] as const) {
      if (params[key]) query.set(key, params[key]);
    }
    if (params.status) query.set('status', params.status);
    if (params.timeScope) query.set('timeScope', params.timeScope);
    query.set('page', String(params.page ?? 1));
    query.set('limit', String(params.limit ?? 10));
    return httpClient<MyBookingsResponse>(`/api/v1/bookings/my-bookings?${query.toString()}`);
  },

  async getBookingDetail(bookingId: number): Promise<BookingDetail> {
    const response = await httpClient<{ data: BookingDetail }>(`/api/v1/bookings/${bookingId}`);
    return response.data;
  },

  async cancelBooking(bookingId: number): Promise<CancelBookingResult> {
    const response = await httpClient<{ data: CancelBookingResult }>(
      `/api/v1/bookings/${bookingId}/cancel`,
      { method: 'POST' }
    );
    return response.data;
  },

  async initiatePayment(
    bookingId: number,
    provider?: string
  ): Promise<{
    paymentId: number;
    bookingId: number;
    bookingCode: string;
    amount: string;
    redirectUrl: string;
    isMock: boolean;
  }> {
    const response = await httpClient<{
      data: {
        paymentId: number;
        bookingId: number;
        bookingCode: string;
        amount: string;
        redirectUrl: string;
        isMock: boolean;
      };
    }>(`/api/v1/bookings/${bookingId}/payment`, {
      method: 'POST',
      body: JSON.stringify({ provider }),
    });
    return response.data;
  },

  async confirmMockPayment(input: {
    bookingId: number;
    paymentId: number;
    simulateFailure?: boolean;
  }): Promise<{
    success: boolean;
    bookingStatus: string;
    paymentStatus: string;
    transactionId?: string;
    message?: string;
  }> {
    const response = await httpClient<{
      data: {
        success: boolean;
        bookingStatus: string;
        paymentStatus: string;
        transactionId?: string;
        message?: string;
      };
    }>('/api/v1/payments/mock/confirm', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return response.data;
  },
};

