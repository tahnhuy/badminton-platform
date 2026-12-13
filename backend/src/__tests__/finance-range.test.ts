import { describe, expect, it } from 'vitest';
import { resolveFinanceRange } from '../services/finance/finance-range';

// Thursday 2026-11-19 12:30 in Asia/Ho_Chi_Minh.
const now = new Date('2026-11-19T05:30:00.000Z');

describe('resolveFinanceRange week and year presets', () => {
  it('resolves week to Monday through today', () => {
    const bounds = resolveFinanceRange({ range: 'week' }, now);
    expect(bounds).toMatchObject({ startDate: '2026-11-16', endDate: '2026-11-19', days: 4 });
    expect(bounds.start.toISOString()).toBe('2026-11-15T17:00:00.000Z');
    expect(bounds.end.toISOString()).toBe('2026-11-19T17:00:00.000Z');
  });

  it('resolves week on a Monday and on a Sunday', () => {
    expect(resolveFinanceRange({ range: 'week' }, new Date('2026-11-16T05:00:00.000Z')).days).toBe(1);
    const sunday = resolveFinanceRange({ range: 'week' }, new Date('2026-11-22T05:00:00.000Z'));
    expect(sunday).toMatchObject({ startDate: '2026-11-16', endDate: '2026-11-22', days: 7 });
  });

  it('uses the business day, not the UTC day, at the week boundary', () => {
    // 2026-11-22 18:00 UTC is already Monday 2026-11-23 in UTC+7.
    const bounds = resolveFinanceRange({ range: 'week' }, new Date('2026-11-22T18:00:00.000Z'));
    expect(bounds).toMatchObject({ startDate: '2026-11-23', endDate: '2026-11-23', days: 1 });
  });

  it('resolves year to January 1st through today', () => {
    const bounds = resolveFinanceRange({ range: 'year' }, now);
    expect(bounds).toMatchObject({ startDate: '2026-01-01', endDate: '2026-11-19', days: 323 });
    expect(bounds.start.toISOString()).toBe('2025-12-31T17:00:00.000Z');
  });

  it('keeps single-day custom ranges and rejects reversed or over-long ones', () => {
    expect(resolveFinanceRange({ range: 'custom', startDate: '2026-11-10', endDate: '2026-11-10' }, now).days).toBe(1);
    expect(() => resolveFinanceRange({ range: 'custom', startDate: '2026-11-10', endDate: '2026-11-09' }, now)).toThrowError(/on or after/);
    expect(() => resolveFinanceRange({ range: 'custom', startDate: '2025-11-01', endDate: '2026-11-10' }, now)).toThrowError(/366/);
  });
});
