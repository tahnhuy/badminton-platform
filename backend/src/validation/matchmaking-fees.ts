import { z } from 'zod';
import { parseFeeDong } from '../services/matchmaking/fee-money';

export const feeAmountSchema = z.union([z.string(), z.number()]).transform((value, ctx) => {
  try { return parseFeeDong(value).toString(); }
  catch { ctx.addIssue({ code: 'custom', message: 'Nhập số tiền đồng nguyên không âm hợp lệ' }); return z.NEVER; }
});
export const feeCommandSchema = z.object({
  expectedVersion: z.number().int().positive(), clientRequestId: z.string().uuid(), amount: feeAmountSchema,
}).strict();
export const feeShareParamsSchema = z.object({ id: z.coerce.number().int().positive(), shareId: z.coerce.number().int().positive() }).strict();
export const feeRefundParamsSchema = z.object({ id: z.coerce.number().int().positive(), operationId: z.coerce.number().int().positive() }).strict();
export const actualBillSchema = z.object({ expectedVersion: z.number().int().positive(), court: feeAmountSchema, shuttle: feeAmountSchema, other: feeAmountSchema, count: z.number().int().positive().max(2_147_483_647) }).strict();
export const finalizeBillSchema = z.object({ expectedVersion: z.number().int().positive(), surcharge: feeAmountSchema.optional() }).strict();
