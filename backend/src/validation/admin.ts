import { tableSortQueryShape } from '../shared/table-sort';
import { provinceFilter } from './location';
import { facilityAmenitiesSchema, facilityRulesSchema } from './owner';
import { z } from 'zod';
import { isIsoDate } from '../shared/validation/iso-date';
import { checkDateRange } from '../shared/date-range';
import { DASHBOARD_RANGES } from './dashboard';

// ==========================================
// Admin User Schemas
// ==========================================

export const listUsersQuerySchema = z.object({
  ...tableSortQueryShape,
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(500).default(20),
  search: z.string().optional(),
  role: z.enum(['PLAYER', 'COURT_OWNER', 'ADMIN']).optional(),
  status: z.enum(['ACTIVE', 'SUSPENDED', 'DEACTIVATED']).optional(),
  sort: z.enum(['newest', 'oldest', 'name_asc', 'name_desc']).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
}).superRefine(checkDateRange);

export const userIdParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const updateStatusBodySchema = z.object({
  status: z.enum(['ACTIVE', 'SUSPENDED', 'DEACTIVATED']),
});

export const bulkStatusBodySchema = z.object({
  ids: z.array(z.number().int().positive()).min(1),
  status: z.enum(['ACTIVE', 'SUSPENDED', 'DEACTIVATED']),
});

export const bulkDeleteBodySchema = z.object({
  ids: z.array(z.number().int().positive()).min(1),
});

export const setPasswordBodySchema = z
  .object({
    reason: z.string().trim().min(1, 'A reason is required').max(500),
  })
  .strict();

/**
 * Admin user creation. Players are created only through self-registration with
 * the skill survey (AUTH-33, decided 2026-11-22), so `PLAYER` is not accepted.
 */
export const createUserBodySchema = z.object({
  email: z.string().email('Email không hợp lệ'),
  password: z.string().min(6, 'Mật khẩu phải từ 6 ký tự trở lên'),
  role: z.enum(['COURT_OWNER', 'ADMIN']),
  status: z.enum(['ACTIVE', 'SUSPENDED', 'DEACTIVATED']).optional().default('ACTIVE'),
  businessName: z.string().optional(),
  phone: z.string().optional(),
});

// ==========================================
// Admin Facility & Court Schemas
// ==========================================

export const listFacilitiesQuerySchema = z.object({
  ...tableSortQueryShape,
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(500).default(10),
  search: z.string().optional(),
  status: z.enum(['ACTIVE', 'SUSPENDED', 'PENDING_APPROVAL', 'REJECTED', 'DISABLED']).optional(),
  city: provinceFilter.optional(),
  condition: z.enum(['NORMAL', 'NEEDS_MAINTENANCE', 'UNDER_MAINTENANCE', 'UNSPECIFIED']).optional(),
  surfaceType: z.enum(['PVC', 'WOOD', 'PU_ACRYLIC', 'OTHER']).optional(),
  sort: z.enum(['courtCount_desc', 'courtCount_asc', 'newest', 'oldest', 'name_asc', 'name_desc']).optional(),
});

export const facilityIdParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const courtParamsSchema = z.object({
  facilityId: z.coerce.number().int().positive(),
  courtId: z.coerce.number().int().positive(),
});

export const updateFacilityStatusBodySchema = z.object({
  status: z.enum(['ACTIVE', 'SUSPENDED']),
  reason: z
    .enum(['PCCC_EXPIRED', 'LIGHTING_STANDARD_FAILED', 'TOS_VIOLATION', 'DISPUTE_INVESTIGATION'])
    .optional(),
  note: z.string().max(500, 'Ghi chú tối đa 500 ký tự').optional(),
});

export const FACILITY_REVIEW_KINDS = ['ONBOARDING', 'ADDRESS_CHANGE', 'IMAGE_CHANGE', 'COURT_DELETION'] as const;

export const facilityReviewQueueQuerySchema = z.object({
  ...tableSortQueryShape,
  sort: z.enum(['newest', 'oldest']).default('newest'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().max(200).optional(),
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED']).optional(),
  target: z.enum(['FACILITY', 'COURT']).optional(),
  kind: z.enum(FACILITY_REVIEW_KINDS).optional(),
  range: z.enum(DASHBOARD_RANGES).default('month'),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
}).superRefine((query, ctx) => {
  if (query.range === 'custom' && (!query.startDate || !query.endDate)) {
    ctx.addIssue({ code: 'custom', path: ['endDate'], message: 'A custom range requires startDate and endDate' });
    return;
  }
  checkDateRange(query, ctx);
});

export const createFacilityBodySchema = z.object({
  name: z.string().min(2, 'Tên cơ sở tối thiểu 2 ký tự'),
  address: z.string().min(5, 'Địa chỉ chi tiết tối thiểu 5 ký tự'),
  city: z.string().min(2, 'Vui lòng chọn hoặc nhập Tỉnh / Thành phố'),
  district: z.string().optional(),
  ward: z.string().trim().min(1, 'Vui lòng chọn phường/xã'),
  phone: z.string().optional(),
  description: z.string().optional(),
  ownerName: z.string().min(2, 'Họ tên chủ sân tối thiểu 2 ký tự'),
  ownerPhone: z.string().min(8, 'Số điện thoại chủ sân tối thiểu 8 chữ số'),
  ownerEmail: z.string().email('Email chủ sân không đúng định dạng'),
  courtCount: z.coerce
    .number()
    .int('Số lượng sân phải là số nguyên')
    .min(1, 'Số lượng sân tối thiểu là 1')
    .max(50, 'Số lượng sân tối đa là 50')
    .default(4),
  openingTime: z.string().optional(),
  closingTime: z.string().optional(),
  amenities: facilityAmenitiesSchema.optional(),
  rules: facilityRulesSchema.optional(),
});

/** Amenities and house rules of a facility (plan 20); at least one field. */
export const facilityExtrasBodySchema = z.object({
  amenities: facilityAmenitiesSchema.optional(),
  rules: facilityRulesSchema.optional(),
}).strict().refine(value => Object.keys(value).length > 0, 'At least one field is required');

// ==========================================
// Admin Report Schemas (Report Management Tech Design §2; RP-01/RP-02)
// ==========================================

export const REPORT_TARGET_TYPES = ['PLAYER', 'FACILITY', 'TOURNAMENT', 'POST', 'COMMENT', 'MESSAGE'] as const;
export const REPORT_STATUSES = ['OPEN', 'RESOLVED'] as const;

const reportIsoDate = z.string().refine(isIsoDate, { message: 'Expected a valid YYYY-MM-DD date' });

export const listReportsQuerySchema = z.object({
  ...tableSortQueryShape,
  sort: z.enum(['newest', 'oldest']).default('newest'),
  page: z.coerce.number().int().min(1).max(Number.MAX_SAFE_INTEGER).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  targetType: z.enum(REPORT_TARGET_TYPES).optional(),
  status: z.enum(REPORT_STATUSES).optional(),
  reasonCode: z.string().trim().regex(/^[A-Z][A-Z0-9_]*$/).max(64).optional(),
  startDate: reportIsoDate.optional(),
  endDate: reportIsoDate.optional(),
}).superRefine(checkDateRange);

export const reportIdParamSchema = z.object({
  id: z.coerce.number().int().positive().max(Number.MAX_SAFE_INTEGER),
});

export const reportEvidenceMediaParamSchema = z.object({
  id: z.coerce.number().int().positive().max(Number.MAX_SAFE_INTEGER),
  mediaId: z.coerce.number().int().positive().max(Number.MAX_SAFE_INTEGER),
});

// The status value itself is checked by the service so that a non-RESOLVED value
// yields ADMIN_REPORT_INVALID_STATUS. No other field (e.g. a note) is accepted.
export const updateReportStatusBodySchema = z.object({
  status: z.string(),
}).strict();


const courtProfileText = (max: number) => z.string().trim().max(max).nullable().optional();
const courtProfileThickness = z.preprocess(
  value => (value === null || value === undefined || value === '' ? null : typeof value === 'string' ? Number(value) : value),
  z.number().finite().positive().max(50).nullable(),
);
export const updateCourtProfileBodySchema = z.object({
  profileVersion: z.number().int().min(0),
  surfaceType: z.enum(['PVC', 'WOOD', 'PU_ACRYLIC', 'OTHER']).nullable().optional(),
  surfaceBrand: courtProfileText(120),
  surfaceModel: courtProfileText(120),
  surfaceThicknessMm: courtProfileThickness.optional(),
  condition: z.enum(['NORMAL', 'NEEDS_MAINTENANCE', 'UNDER_MAINTENANCE']).nullable().optional(),
  conditionNote: courtProfileText(2000),
  reason: z.string().trim().min(1, 'A reason is required').max(1000),
}).strict().refine(value => Object.keys(value).length > 2, 'At least one profile field is required');

export const STANDARD_CLAIM_STATUSES = ['PENDING', 'VERIFIED', 'REJECTED', 'INVALIDATED'] as const;

export const standardClaimQuerySchema = z.object({
  ...tableSortQueryShape,
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(STANDARD_CLAIM_STATUSES).optional(),
  search: z.string().trim().max(100).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
}).superRefine(checkDateRange);

export const standardClaimDecisionBodySchema = z.object({
  reason: z.string().trim().min(1).max(1000).optional(),
}).strict();
