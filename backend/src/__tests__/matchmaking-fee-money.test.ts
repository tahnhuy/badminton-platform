import { describe, expect, it } from 'vitest';
import { equalFeeParts, feeWalletAmount, parseFeeDong } from '../services/matchmaking/fee-money';
import { recruitmentV2CreateSchema, recruitmentV2DraftSchema } from '../validation/matchmaking-redesign';

describe('Whole đồng fee calculations', () => {
  it('assigns the entire division remainder to the host (C42)', () => {
    expect(equalFeeParts(100000n, 3)).toEqual({ memberAmount: 33333n, hostAmount: 33334n, hostRemainder: 1n });
    expect(equalFeeParts(300000n, 4)).toEqual({ memberAmount: 75000n, hostAmount: 75000n, hostRemainder: 0n });
    expect(equalFeeParts(100000n, 1)).toEqual({ memberAmount: 100000n, hostAmount: 100000n, hostRemainder: 0n });
    expect(equalFeeParts(2n, 4)).toEqual({ memberAmount: 0n, hostAmount: 2n, hostRemainder: 2n });
  });
  it('conserves total cost for zero, indivisible and large amounts without floating point', () => {
    for (const total of [0n, 1n, 100000n, 999999999999n]) for (const count of [1, 3, 7, 1000000]) {
      const split = equalFeeParts(total, count);
      expect(split.memberAmount * BigInt(count - 1) + split.hostAmount).toBe(total);
    }
  });
  it('accepts whole stored wallet values but rejects negative, fractional, unsafe or oversized amounts', () => {
    expect(parseFeeDong('70000.00')).toBe(70000n);
    expect(feeWalletAmount(parseFeeDong(0))).toBe('0.00');
    for (const value of [-1, 0.1, Number.MAX_SAFE_INTEGER + 1, '1.01', '1e3', '1000000000000', null]) expect(() => parseFeeDong(value)).toThrow();
    expect(() => equalFeeParts(1n, 0)).toThrow();
    expect(() => equalFeeParts(1n, 1.5)).toThrow();
  });
});

const draft = {
  modelVersion: 2, startAt: '2030-01-01T19:00:00+07:00', durationMinutes: 120,
  recruitmentCount: 3, provinceCode: '79', minSkillLevelId: 1, maxSkillLevelId: 5,
  feeModel: 'FIXED', collectionMethod: 'WALLET', baseFee: '70000',
};

describe('Recruitment v2 request boundary', () => {
  it('allows a fixed price alone, rejects new surcharges and retains historical validation', () => {
    expect(recruitmentV2CreateSchema.parse({ ...draft, collectionMethod: 'DIRECT' })).toMatchObject({ baseFee: '70000', surchargeMax: null, collectionMethod: 'DIRECT' });
    expect(recruitmentV2CreateSchema.safeParse({ ...draft, surchargeMax: '0' }).success).toBe(true);
    const historical = { ...draft, surchargeMax: '5000', surchargeCondition: 'Hao cầu' };
    expect(recruitmentV2CreateSchema.safeParse(historical).success).toBe(false);
    expect(recruitmentV2DraftSchema.parse(historical).surchargeMax).toBe('5000');
    expect(recruitmentV2CreateSchema.safeParse({ ...draft, surchargeCondition: 'Thu thêm sau' }).success).toBe(false);
  });
  it('normalizes fixed fees with area only and no match type, capacity or mandatory ward/court', () => {
    expect(recruitmentV2DraftSchema.parse(draft)).toMatchObject({
      startAt: '2030-01-01T12:00:00.000Z', wardCode: null, court: { kind: 'NONE' }, baseFee: '70000', precollect: null,
    });
  });
  it('supports actual cost with optional advance collection independent of recruitment slots', () => {
    const actual = { ...draft, feeModel: 'ACTUAL', baseFee: undefined, precollect: { court: '240000', shuttle: '80000', other: '0', count: 4 } };
    expect(recruitmentV2DraftSchema.parse(actual).precollect?.count).toBe(4);
    expect(recruitmentV2DraftSchema.parse({ ...actual, precollect: null }).precollect).toBeNull();
  });
  it('rejects hidden legacy capacity, missing province, bad ward and undeclared surcharge terms', () => {
    for (const value of [
      { ...draft, capacity: 4 }, { ...draft, provinceCode: undefined }, { ...draft, wardCode: '00001' },
      { ...draft, baseFee: undefined }, { ...draft, surchargeMax: '5000' }, { ...draft, baseFee: '1.5' },
      { ...draft, precollect: { court: '1', shuttle: '0', other: '0', count: 4 } },
    ]) expect(recruitmentV2DraftSchema.safeParse(value).success).toBe(false);
  });
});
