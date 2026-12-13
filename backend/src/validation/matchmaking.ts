import { z } from 'zod';
import { feeAmountSchema } from './matchmaking-fees';
import { recruitmentV2PatchSchema, recruitmentV2CourtSchema } from './matchmaking-redesign';

const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isRealCalendarDate(value: string): boolean {
  if (!DATE_REGEX.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export const matchmakingTimeStringSchema = z
  .string()
  .regex(TIME_REGEX, 'Giờ không hợp lệ, phải theo định dạng HH:mm (00:00–23:59)');

export const matchmakingDateStringSchema = z
  .string()
  .refine(isRealCalendarDate, 'Ngày không hợp lệ, phải theo định dạng YYYY-MM-DD');

export const matchmakingRequestIdParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const matchmakingInvitationIdParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const matchIdParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const linkMatchBookingBodySchema = z.object({
  bookingId: z.coerce.number().int().positive(),
}).strict();

export const createMatchmakingRequestBodySchema = z.object({
  matchType: z.enum(['SINGLES', 'DOUBLES'], { message: 'Loại trận không hợp lệ (chỉ nhận SINGLES hoặc DOUBLES)' }),
  preferredDate: matchmakingDateStringSchema,
  preferredStartTime: matchmakingTimeStringSchema,
  preferredEndTime: matchmakingTimeStringSchema,
  minSkillLevelId: z.coerce.number({ message: 'Trình độ tối thiểu không hợp lệ' }).int().positive(),
  maxSkillLevelId: z.coerce.number({ message: 'Trình độ tối đa không hợp lệ' }).int().positive(),
  area: z
    .string({ message: 'Vui lòng nhập khu vực' })
    .trim()
    .min(1, 'Vui lòng nhập khu vực (tỉnh/quận)')
    .max(200, 'Khu vực quá dài (tối đa 200 ký tự)'),
});

export const listRequestsQuerySchema = z.object({
  dateFrom: z.string().refine(isRealCalendarDate, 'Ngày không hợp lệ').optional(),
  dateTo: z.string().refine(isRealCalendarDate, 'Ngày không hợp lệ').optional(),
  sort: z.enum(['default', 'play_asc', 'play_desc', 'created_desc', 'created_asc']).default('default'),
  group: z.enum(['action_required', 'recruiting', 'upcoming', 'history']).optional(),
  status: z.enum(['OPEN', 'MATCHED', 'CANCELLED', 'EXPIRED']).optional(),
  /** host = own recruitments; member = accepted memberships; omitted = both (legacy). */
  role: z.enum(['host', 'member']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
}).refine(value => !value.dateFrom || !value.dateTo || value.dateFrom <= value.dateTo, { path: ['dateTo'], message: 'Ngày kết thúc phải từ ngày bắt đầu trở đi' });

export const candidatesQuerySchema = z.object({
  search: z.string().trim().min(1).optional(),
  includeOutOfRange: z
    .union([z.boolean(), z.enum(['true', 'false'])])
    .transform((value) => value === true || value === 'true')
    .default(false),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const sendInvitationBodySchema = z.object({
  inviteeId: z.coerce.number().int().positive(),
});

export const listInvitationsQuerySchema = z.object({
  requestId: z.coerce.number().int().positive().optional(),
  direction: z.enum(['RECEIVED', 'SENT']).default('RECEIVED'),
  status: z.enum(['PENDING', 'ACCEPTED', 'DECLINED', 'CANCELLED', 'EXPIRED', 'WITHDRAWN']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const respondInvitationBodySchema = z.object({
  acceptedPrecollectAmount: feeAmountSchema.nullable().optional(),
  expectedVersion: z.number().int().positive().optional(),
  decision: z.enum(['ACCEPTED', 'DECLINED']),
});

export const listMatchesQuerySchema = z.object({
  status: z.enum(['PENDING_COURT', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']).optional(),
  timeScope: z.enum(['UPCOMING', 'PAST', 'ALL']).default('ALL'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export type CreateMatchmakingRequestBody = z.infer<typeof createMatchmakingRequestBodySchema>;
export type ListRequestsQuery = z.infer<typeof listRequestsQuerySchema>;
export type CandidatesQuery = z.infer<typeof candidatesQuerySchema>;
export type SendInvitationBody = z.infer<typeof sendInvitationBodySchema>;
export type ListInvitationsQuery = z.infer<typeof listInvitationsQuerySchema>;
export type RespondInvitationBody = z.infer<typeof respondInvitationBodySchema>;
export type ListMatchesQuery = z.infer<typeof listMatchesQuerySchema>;

// MM-23: PATCH /matchmaking-requests/:id (Tech Design §24.9). Business ranges are
// enforced by RecruitmentService with the approved MATCHMAKING_* codes.
const legacyEditRecruitmentBodySchema = z.object({
  matchType: z.enum(['SINGLES', 'DOUBLES', 'GROUP']).optional(),
  startAt: z.string().datetime({ offset: true }).optional(),
  durationMinutes: z.number().int().optional(),
  capacity: z.number().int().optional(),
  minPlayers: z.number().int().optional(),
  companionCount: z.number().int().optional(),
  minSkillLevelId: z.number().int().positive().optional(),
  maxSkillLevelId: z.number().int().positive().optional(),
  costNote: z.string().max(1000).nullable().optional(),
}).strict().refine(body => Object.keys(body).length > 0, { message: 'Cần ít nhất một trường cần sửa' });
export const editRecruitmentBodySchema = z.union([recruitmentV2PatchSchema, legacyEditRecruitmentBodySchema]);
export type EditRecruitmentBody = z.infer<typeof editRecruitmentBodySchema>;

// MM-25: POST /matchmaking-requests/:id/cancel. An empty body means KEEP (the current
// frontend sends none); CANCEL also cancels the linked booking via MM-20.
export const cancelRecruitmentBodySchema = z.object({
  bookingAction: z.enum(['KEEP', 'CANCEL']).optional(),
}).strict().optional().transform(body => ({ bookingAction: body?.bookingAction ?? 'KEEP' as const }));
export type CancelRecruitmentBody = z.infer<typeof cancelRecruitmentBodySchema>;

// MM-28: PUT /matchmaking-requests/:id/court (§24.9). Field rules are applied by the service
// with MATCHMAKING_INVALID_COURT; BOOKING is accepted here and rejected as unavailable.
const legacySetCourtBodySchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('EXTERNAL'),
    name: z.string().max(1000),
    city: z.string().max(1000),
    district: z.string().max(1000).optional().default(''),
    ward: z.string().max(100),
    address: z.string().max(1000),
    sameVenueConfirmed: z.boolean().optional(),
  }).strict(),
  z.object({
    kind: z.literal('BOOKING'),
    bookingId: z.number().int().positive(),
    sameVenueConfirmed: z.boolean().optional(),
  }).strict(),
]);
export const setCourtBodySchema = z.union([recruitmentV2CourtSchema, legacySetCourtBodySchema]);
export type SetCourtBody = z.infer<typeof setCourtBodySchema>;

const applicationStatus = z.enum(['PENDING', 'ACCEPTED', 'DECLINED', 'CANCELLED', 'EXPIRED', 'WITHDRAWN']);
export const applicationsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  status: applicationStatus.optional(),
  requestId: z.coerce.number().int().positive().optional(),
}).strict();
export const hostApplicationsQuerySchema = applicationsQuerySchema.omit({ requestId: true });
export type ApplicationsQuery = z.infer<typeof applicationsQuerySchema>;
export const applicationIdParamSchema = z.object({ id: z.coerce.number().int().positive().max(Number.MAX_SAFE_INTEGER) });
export const applicationDecisionSchema = z.object({ decision: z.enum(['ACCEPTED', 'DECLINED']) }).strict();
export const createApplicationBodySchema = z.object({ expectedVersion: z.number().int().positive().optional(), acceptedPrecollectAmount: feeAmountSchema.nullable().optional() }).strict().optional();

export const removeRecruitmentMemberParamSchema = z.object({
  id: z.coerce.number().int().positive(),
  playerId: z.coerce.number().int().positive(),
});

// Split booking for a Match: date/time/duration come from the recruitment, so only
// the court (and an optional reminder recipient list) is client input.
export const matchBookingPreviewQuerySchema = z.object({
  courtId: z.coerce.number().int().positive(),
}).strict();
export type MatchBookingPreviewQuery = z.infer<typeof matchBookingPreviewQuerySchema>;

export const createMatchSplitBookingBodySchema = z.object({
  courtId: z.coerce.number().int().positive(),
}).strict();
export type CreateMatchSplitBookingBody = z.infer<typeof createMatchSplitBookingBodySchema>;

export const remindTopupBodySchema = z.object({
  courtId: z.coerce.number().int().positive(),
  playerIds: z.array(z.coerce.number().int().positive()).max(50).optional(),
}).strict();
export type RemindTopupBody = z.infer<typeof remindTopupBodySchema>;
