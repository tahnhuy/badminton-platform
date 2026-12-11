import { httpClient } from '../../../shared/api/http-client';
import type { ExternalCourt, RecruitmentDetail, RecruitmentDraft } from '../types/recruitment';
import type { ModernRecruitmentDraft, FeeView, FeeOperation } from '../types/recruitment-v2';
import type { MyBookingsResponse } from '@/features/booking/types/booking';
export const recruitmentApi = {
  ownedBookings: (page: number, query: string, signal: AbortSignal) => httpClient<MyBookingsResponse>(`/api/v1/bookings/my-bookings?${new URLSearchParams({ status: 'CONFIRMED', timeScope: 'UPCOMING', limit: '20', page: String(page), ...(query ? { q: query } : {}) })}`, { signal }),
  patchV2: (id: number, expectedVersion: number, changes: Record<string, unknown>) => httpClient(`/api/v1/matchmaking-requests/${id}`, { method: 'PATCH', body: JSON.stringify({ modelVersion: 2, expectedVersion, ...changes }) }),
  fees: async (id: number) => (await httpClient<{ data: FeeView }>(`/api/v1/matchmaking-requests/${id}/fees`)).data,
  feeAction: (id: number, path: string, body: { expectedVersion: number; clientRequestId: string; amount: string }) => httpClient<{ data: FeeOperation }>(`/api/v1/matchmaking-requests/${id}/${path}`, { method: 'POST', body: JSON.stringify(body) }),
  saveBill: (id: number, body: { expectedVersion: number; court: string; shuttle: string; other: string; count: number }) => httpClient<{ data: { version: number; memberAmount: string; hostAmount: string; hostRemainder: string; total: string } }>(`/api/v1/matchmaking-requests/${id}/bill`, { method: 'PUT', body: JSON.stringify(body) }),
  finalizeBill: (id: number, body: { expectedVersion: number }) => httpClient(`/api/v1/matchmaking-requests/${id}/bill/finalize`, { method: 'POST', body: JSON.stringify(body) }),
  editV2: (id: number, expectedVersion: number, draft: ModernRecruitmentDraft) => {
    const { court: _, ...changes } = draft;
    return httpClient(`/api/v1/matchmaking-requests/${id}`, { method: 'PATCH', body: JSON.stringify({ ...changes, expectedVersion }) });
  },
  courtV2: (id: number, expectedVersion: number, court: ModernRecruitmentDraft['court']) => httpClient(`/api/v1/matchmaking-requests/${id}/court`, { method: 'PUT', body: JSON.stringify({ modelVersion: 2, expectedVersion, court }) }),
  createGroupChat: (id: number) => httpClient<{ data: { conversationId: number; created: boolean } }>(`/api/v1/matchmaking-requests/${id}/chat`, { method: 'POST' }),
  removeMember: (id: number, playerId: number) => httpClient(`/api/v1/matchmaking-requests/${id}/members/${playerId}`, { method: 'DELETE' }),
  detail: async (id: number) => (await httpClient<{ data: RecruitmentDetail }>(`/api/v1/matchmaking-requests/${id}`)).data,
  action: (id: number, action: 'publish' | 'close' | 'withdraw' | 'cancel' | 'reopen') => httpClient(`/api/v1/matchmaking-requests/${id}/${action}`, { method: 'POST', ...(action === 'cancel' ? { body: JSON.stringify({ bookingAction: 'KEEP' }) } : {}) }),
  court: (id: number, court: ExternalCourt) => httpClient(`/api/v1/matchmaking-requests/${id}/court`, { method: 'PUT', body: JSON.stringify({ ...court, kind: 'EXTERNAL' }) }),
  edit: (id: number, changes: Partial<Omit<RecruitmentDraft, 'court'>>) => httpClient(`/api/v1/matchmaking-requests/${id}`, { method: 'PATCH', body: JSON.stringify(changes) }),
};
