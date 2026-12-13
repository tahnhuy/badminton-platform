import { z } from 'zod';
import { FACILITY_AMENITIES, FACILITY_IMAGE_MAX } from '../db/schema/facilities';
const name = z.string().trim().min(1).max(255);
const clock = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d(:00)?$/).transform(v => v.slice(0, 5));
const date = z.iso.date();
export const ownerIdParams = z.object({ id: z.coerce.number().int().positive().max(Number.MAX_SAFE_INTEGER) });
export const ownerPage = z.object({ page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(100).default(20), status: z.enum(['ACTIVE', 'SUSPENDED', 'PENDING_APPROVAL', 'REJECTED']).optional() });
export const ownerCourtBody = z.object({ name, description: z.string().trim().max(5000).optional() }).strict();
export const ownerLocationBody = z.object({ address: name, ward: name.nullable().optional(), district: z.string().trim().max(255).optional(), city: name, }).strict();
/** Amenities from the fixed catalogue, each at most once (plan 20). */
export const facilityAmenitiesSchema = z.array(z.enum(FACILITY_AMENITIES)).max(FACILITY_AMENITIES.length)
  .refine(list => new Set(list).size === list.length, 'Duplicate amenity');
/** House rules shown to players; empty text clears them. */
export const facilityRulesSchema = z.string().trim().max(2000).transform(value => value || null).nullable();
const facilityFields = ownerLocationBody.extend({ name, description: z.string().trim().max(5000).optional(), phone: z.string().trim().min(1).max(40), openingTime: clock, closingTime: clock, amenities: facilityAmenitiesSchema.optional(), rules: facilityRulesSchema.optional() });
export const ownerFacilityBody = facilityFields.refine(v => v.openingTime < v.closingTime, { path: ['closingTime'], message: 'Closing time must be after opening time' });
export const ownerFacilityUpdate = facilityFields.partial().strict().refine(v => Object.keys(v).length > 0, 'At least one field is required');
export const ownerCourtDeletionBody = z.object({ reason: z.string().trim().min(1).max(1000) }).strict();
export const ownerEmptyBody = z.object({}).strict();
export const ownerPricingQuery = z.object({ validOn: date.optional() });
export const ownerPricingBody = z.object({ pricingId: z.number().int().positive().optional(), startTime: clock, endTime: clock, pricePerHour: z.number().finite().positive(), validFrom: date, validTo: date.nullable().optional() }).strict()
  .refine(v => v.startTime < v.endTime, { path: ['endTime'], message: 'End time must be after start time' })
  .refine(v => !v.validTo || v.validFrom <= v.validTo, { path: ['validTo'], message: 'Invalid validity range' });

export const ownerScheduleQuery = z.object({ date: z.iso.date() });
export const ownerBlockBody = z.object({ bookingDate: z.iso.date(), startTime: clock, endTime: clock, reason: z.string().trim().min(1).max(2000) }).strict();
export const ownerUnblockBody = z.object({ blockId: z.number().int().positive() }).strict();
export const ownerCancelBookingBody = z.object({ reason: z.string().trim().min(1).max(2000) }).strict();
export const ownerHistoryQuery = z.object({ q: z.string().trim().max(120).optional(), page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(100).default(20), status: z.enum(['PENDING_PAYMENT','CONFIRMED','IN_PROGRESS','COMPLETED','CANCELLED','EXPIRED']).optional(), dateFrom: z.iso.date().optional(), dateTo: z.iso.date().optional() }).refine(v => !v.dateFrom || !v.dateTo || v.dateFrom <= v.dateTo, 'Invalid date range');

const nullableText = (max: number) => z.string().trim().max(max).nullable().optional();
const thickness = z.preprocess(
  value => (value === null || value === undefined || value === '' ? null : typeof value === 'string' ? Number(value) : value),
  z.number().finite().positive().max(50).nullable(),
);
export const ownerCourtProfileBody = z.object({
  profileVersion: z.number().int().min(0),
  surfaceType: z.enum(['PVC', 'WOOD', 'PU_ACRYLIC', 'OTHER']).nullable().optional(),
  surfaceBrand: nullableText(120),
  surfaceModel: nullableText(120),
  surfaceThicknessMm: thickness.optional(),
  condition: z.enum(['NORMAL', 'NEEDS_MAINTENANCE', 'UNDER_MAINTENANCE']).nullable().optional(),
  conditionNote: nullableText(2000),
}).strict().refine(value => Object.keys(value).length > 1, 'At least one profile field is required');

export const adminCourtProfileBody = ownerCourtProfileBody.and(z.object({ reason: z.string().trim().min(1).max(1000) }));

export const ownerStandardClaimPayload = z.object({
  standardCode: z.string().trim().min(1).max(64),
  issuer: z.string().trim().min(1).max(200),
  referenceNo: z.string().trim().min(1).max(200),
  issuedAt: z.iso.date().nullable().optional(),
  expiresAt: z.iso.date().nullable().optional(),
}).strict();

export const ownerStandardQuery = z.object({ page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(100).default(20) });
/** Owner contact phone: same normalisation as the Player contact (7–15 digits, optional +), but required because the column is NOT NULL. */
export const ownerProfileBody = z.object({
  phone: z.string().trim().max(40).regex(/^[+\d ()-]+$/)
    .transform(value => value.replace(/[ ()-]/g, ''))
    .pipe(z.string().regex(/^\+?\d{7,15}$/, 'Enter 7–15 digits, optionally prefixed with +')),
}).strict();

/** Proposed photo set: kept photos by id and new uploads by index, in display order (first = cover). */
export const ownerImageChangePayload = z.object({
  order: z.array(z.union([
    z.object({ keepImageId: z.number().int().positive() }).strict(),
    z.object({ newIndex: z.number().int().min(0).max(FACILITY_IMAGE_MAX - 1) }).strict(),
  ])).min(1).max(FACILITY_IMAGE_MAX),
}).strict();

const ownerBookingFields = {
  bookingDate: date,
  startTime: clock,
  durationMinutes: z.number().int().positive().max(1440),
};
export const ownerCreateBookingBody = z.discriminatedUnion('customerType', [
  z.object({ ...ownerBookingFields, customerType: z.literal('REGISTERED'), customerEmail: z.email().trim().toLowerCase() }).strict(),
  z.object({ ...ownerBookingFields, customerType: z.literal('GUEST'), guestName: z.string().trim().min(1).max(120), guestPhone: z.string().trim().max(20).regex(/^\+?[0-9][0-9 ()-]{7,19}$/, 'Số điện thoại không hợp lệ') }).strict(),
]);
