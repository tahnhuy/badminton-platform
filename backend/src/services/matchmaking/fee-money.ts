import { AppError } from '../../errors/AppError';

// Whole đồng for new recruitment fees; existing wallet history retains its decimals.
const MAX_FEE_DONG = 999_999_999_999n;

export function parseFeeDong(value: unknown): bigint {
  if (typeof value === 'number' && (!Number.isSafeInteger(value) || value < 0)) {
    throw new AppError('MATCHMAKING_INVALID_AMOUNT', 400, 'Số tiền phải là số đồng nguyên không âm');
  }
  if (typeof value !== 'number' && typeof value !== 'string') {
    throw new AppError('MATCHMAKING_INVALID_AMOUNT', 400, 'Vui lòng nhập số tiền hợp lệ');
  }
  const text = String(value).trim();
  if (!/^\d{1,12}(?:\.0{1,2})?$/.test(text)) {
    throw new AppError('MATCHMAKING_INVALID_AMOUNT', 400, 'Số tiền phải là số đồng nguyên và không vượt giới hạn lưu trữ');
  }
  const result = BigInt(text.split('.')[0]);
  if (result > MAX_FEE_DONG) throw new AppError('MATCHMAKING_INVALID_AMOUNT', 400, 'Số tiền vượt giới hạn lưu trữ');
  return result;
}

export function feeWalletAmount(value: bigint): string {
  if (value < 0n || value > MAX_FEE_DONG) {
    throw new AppError('MATCHMAKING_INVALID_AMOUNT', 400, 'Số tiền vượt giới hạn lưu trữ');
  }
  return `${value}.00`;
}

export function equalFeeParts(total: bigint, count: number) {
  if (!Number.isSafeInteger(count) || count < 1 || total < 0n || total > MAX_FEE_DONG) {
    throw new AppError('MATCHMAKING_INVALID_BILL', 400, 'Tổng tiền và số người chia không hợp lệ');
  }
  const participants = BigInt(count);
  const memberAmount = total / participants;
  const hostRemainder = total % participants;
  return { memberAmount, hostAmount: memberAmount + hostRemainder, hostRemainder };
}
