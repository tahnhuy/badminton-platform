import { z } from 'zod';
import { findProvince, findWard } from '../shared/locations/catalog';
import { parseFeeDong } from '../services/matchmaking/fee-money';
import type { NormalizedRecruitmentV2 } from '../contracts/RecruitmentV2';

const amount = z.union([z.string(), z.number()]).transform((value, ctx) => {
  try { return parseFeeDong(value).toString(); }
  catch { ctx.addIssue({ code: 'custom', message: 'Số tiền phải là số đồng nguyên không âm và trong giới hạn lưu trữ' }); return z.NEVER; }
});
const optionalAmount = amount.nullable().optional().default(null);
const optionalText = (length: number) => z.string().trim().max(length).nullable().optional().default(null);
const court = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('NONE') }).strict(),
  z.object({ kind: z.literal('EXTERNAL'), name: optionalText(120), address: optionalText(200) }).strict(),
  z.object({ kind: z.literal('BOOKING'), bookingId: z.number().int().positive() }).strict(),
]);
export const recruitmentV2CourtSchema = z.object({ modelVersion: z.literal(2), expectedVersion: z.number().int().positive(), court }).strict();
const estimate = z.object({
  court: amount, shuttle: amount, other: amount, count: z.number().int().positive().max(2_147_483_647),
}).strict();

export const recruitmentV2DraftSchema = z.object({
  modelVersion: z.literal(2),
  startAt: z.string().datetime({ offset: true }).transform(value => new Date(value).toISOString()),
  durationMinutes: z.number().int().min(1).max(1440),
  recruitmentCount: z.number().int().positive().max(2_147_483_647),
  provinceCode: z.string().regex(/^\d{2}$/),
  wardCode: z.string().regex(/^\d{5}$/).nullable().optional().default(null),
  minSkillLevelId: z.number().int().positive(),
  maxSkillLevelId: z.number().int().positive(),
  feeModel: z.enum(['FIXED', 'ACTUAL']),
  collectionMethod: z.enum(['WALLET', 'DIRECT']),
  baseFee: optionalAmount,
  surchargeMax: optionalAmount,
  surchargeCondition: optionalText(200),
  court: court.nullable().optional().transform(value => value ?? { kind: 'NONE' as const }),
  precollect: estimate.nullable().optional().default(null),
}).strict().superRefine((value, ctx) => {
  refineDraftLocation(value, ctx);
  refineDraftFees(value, ctx);
});

function refineDraftLocation(value: { provinceCode: string; wardCode: string | null }, ctx: z.RefinementCtx) {
  if (!findProvince(value.provinceCode)) ctx.addIssue({ code: 'custom', path: ['provinceCode'], message: 'Chọn tỉnh/thành hợp lệ' });
  if (value.wardCode && !findWard(value.wardCode, value.provinceCode)) ctx.addIssue({ code: 'custom', path: ['wardCode'], message: 'Phường/xã không thuộc tỉnh/thành đã chọn' });
}

type DraftFeeInput = {
  feeModel: 'FIXED' | 'ACTUAL';
  baseFee: string | null;
  surchargeMax: string | null;
  surchargeCondition: string | null;
  precollect: { court: string; shuttle: string; other: string } | null;
};

function refineFixedFee(value: DraftFeeInput, ctx: z.RefinementCtx) {
  if (value.baseFee === null) ctx.addIssue({ code: 'custom', path: ['baseFee'], message: 'Vui lòng nhập mức phí chung' });
  else if (BigInt(value.baseFee) + BigInt(value.surchargeMax ?? '0') > 999_999_999_999n) {
    ctx.addIssue({ code: 'custom', path: ['surchargeMax'], message: 'Phí và phụ thu vượt giới hạn lưu trữ' });
  }
  if (value.precollect) ctx.addIssue({ code: 'custom', path: ['precollect'], message: 'Công cụ thu trước dành cho cách chia chi phí thực tế' });
}

function refineActualFee(value: DraftFeeInput, ctx: z.RefinementCtx) {
  if (value.baseFee !== null || value.surchargeMax !== null || value.surchargeCondition !== null) {
    ctx.addIssue({ code: 'custom', path: ['baseFee'], message: 'Chia thực tế không dùng mức phí chung hoặc phụ thu cố định' });
  }
  if (!value.precollect) return;
  const total = BigInt(value.precollect.court) + BigInt(value.precollect.shuttle) + BigInt(value.precollect.other);
  if (total > 999_999_999_999n) ctx.addIssue({ code: 'custom', path: ['precollect'], message: 'Tổng chi phí vượt giới hạn lưu trữ' });
}

function refineDraftFees(value: DraftFeeInput, ctx: z.RefinementCtx) {
  if (value.feeModel === 'FIXED') refineFixedFee(value, ctx);
  else refineActualFee(value, ctx);
  if (value.surchargeMax !== null && BigInt(value.surchargeMax) > 0n && !value.surchargeCondition) {
    ctx.addIssue({ code: 'custom', path: ['surchargeCondition'], message: 'Vui lòng ghi điều kiện phát sinh phụ thu' });
  }
}

export function parseRecruitmentV2(value: unknown): NormalizedRecruitmentV2 {
  return recruitmentV2CreateSchema.parse(value);
}

/** The shared draft still validates historical surcharge terms when editing old rows. */
export const recruitmentV2CreateSchema = recruitmentV2DraftSchema.superRefine((value, ctx) => {
  if (BigInt(value.surchargeMax ?? '0') > 0n || value.surchargeCondition) {
    ctx.addIssue({ code: 'custom', path: ['surchargeMax'], message: 'Phí cố định chỉ dùng mức chung đã công bố, không hỗ trợ phụ thu' });
  }
});

export const recruitmentV2PatchSchema = z.object({
  modelVersion: z.literal(2), expectedVersion: z.number().int().positive(),
  startAt: z.string().datetime({ offset: true }).optional(),
  durationMinutes: z.number().int().min(1).max(1440).optional(),
  recruitmentCount: z.number().int().positive().max(2_147_483_647).optional(),
  provinceCode: z.string().regex(/^\d{2}$/).optional(),
  wardCode: z.string().regex(/^\d{5}$/).nullable().optional(),
  minSkillLevelId: z.number().int().positive().optional(), maxSkillLevelId: z.number().int().positive().optional(),
  feeModel: z.enum(['FIXED', 'ACTUAL']).optional(), collectionMethod: z.enum(['WALLET', 'DIRECT']).optional(),
  baseFee: amount.nullable().optional(), surchargeMax: amount.nullable().optional(),
  surchargeCondition: z.string().trim().max(200).nullable().optional(),
  precollect: estimate.nullable().optional(),
}).strict().refine(value => Object.keys(value).some(key => !['modelVersion', 'expectedVersion'].includes(key)), { message: 'Cần ít nhất một thông tin muốn sửa' });
