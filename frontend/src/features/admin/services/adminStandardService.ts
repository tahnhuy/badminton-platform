import { httpClient } from '../../../shared/api/http-client';

export interface StandardClaimItem {
  id: number;
  courtId: number;
  courtName: string;
  facilityId: number;
  facilityName: string;
  ownerId: number;
  standardCode: string;
  standardName: string;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED' | 'INVALIDATED';
  surfaceBrand: string;
  surfaceModel: string;
  issuer: string;
  referenceNo: string;
  issuedAt: string | null;
  expiresAt: string | null;
  rejectionReason: string | null;
  reviewedAt: string | null;
  createdAt: string;
  evidenceMediaIds: number[];
}

export type StandardClaimStatus = StandardClaimItem['status'];
export interface StandardClaimPage {
  data: StandardClaimItem[];
  /** `counts` follows the search and date filters but not the status filter, so tabs can show every status. */
  meta: { page: number; limit: number; total: number; totalPages: number; counts?: Record<StandardClaimStatus, number> };
}
export interface StandardClaimQuery {
  status?: string;
  search?: string;
  /** Inclusive submission dates (YYYY-MM-DD). */
  startDate?: string;
  endDate?: string;
  page: number;
  limit?: number;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}

export const ADMIN_STANDARD_CLAIMS_CHANGED_EVENT = 'admin-standard-claims-changed';

export const adminStandardService = {
  list(params: StandardClaimQuery) {
    const query = new URLSearchParams({ page: String(params.page), limit: String(params.limit ?? 20) });
    if (params.status) query.set('status', params.status);
    if (params.search) query.set('search', params.search);
    if (params.startDate) query.set('startDate', params.startDate);
    if (params.endDate) query.set('endDate', params.endDate);
    if (params.sortBy) query.set('sortBy', params.sortBy);
    if (params.sortDirection) query.set('sortDirection', params.sortDirection);
    return httpClient<StandardClaimPage>(`/api/v1/admin/standards/claims?${query.toString()}`);
  },
  async decide(id: number, approve: boolean, reason?: string) {
    const result = await httpClient<{ data: unknown }>(`/api/v1/admin/standards/claims/${id}/${approve ? 'approve' : 'reject'}`, {
      method: 'POST',
      body: JSON.stringify(approve ? {} : { reason }),
    });
    window.dispatchEvent(new Event(ADMIN_STANDARD_CLAIMS_CHANGED_EVENT));
    return result;
  },
};
