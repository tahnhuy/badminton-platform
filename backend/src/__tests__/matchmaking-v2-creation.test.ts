import { randomUUID } from 'node:crypto';
import { beforeEach, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import {
  db, posts, matchmakingRequests, matchmakingBills, matchmakingFeeShares,
  matchmakingFeeOperations, walletLedgerEntries, matchmakingBookingLinks,
} from '../db';
import { as, player, setConfig } from './social-fixture';
import { modernDraft as draft, createModernPost as create, paidModernBooking } from './matchmaking-v2-fixture';

describe('Recruitment v2 canonical creation (MM-33)', () => {
  beforeEach(async () => {
    await setConfig('MATCHMAKING_ENABLED', 'true');
    await setConfig('SOCIAL_ENABLED', 'true');
  });

  it('retires the old public creator and rejects fresh v1 posts without changing historical rows', async () => {
    const host = await player(); const input = await draft();
    const oldEndpoint = await as(host, 'post', '/api/v1/matchmaking-requests').send({});
    expect(oldEndpoint.status).toBe(410);
    const oldPost = await create(host, { matchType: 'DOUBLES', startAt: input.startAt, minSkillLevelId: input.minSkillLevelId, maxSkillLevelId: input.maxSkillLevelId });
    expect(oldPost.status).toBe(400);
    expect(oldPost.body.error.code).toBe('VALIDATION_FAILED');
    expect(await db.select().from(matchmakingRequests)).toHaveLength(0);
    expect(await db.select().from(posts)).toHaveLength(0);
  });

  it('creates area-only recruitment and exposes structured fee/slots without charging anyone', async () => {
    const host = await player();
    const response = await create(host, await draft());
    expect(response.status, JSON.stringify(response.body)).toBe(201);
    expect(response.body.data.recruitment).toMatchObject({
      flowVersion: 2, recruitmentCount: 3, occupiedCount: 0, remainingSlots: 3,
      playArea: { provinceCode: '79', wardCode: null }, court: { kind: 'NONE' },
      fees: { model: 'FIXED', baseFee: '70000.00', collectionMethod: 'WALLET' },
    });
    const [row] = await db.select().from(matchmakingRequests);
    expect(row).toMatchObject({ flowVersion: 2, capacity: null, minPlayers: null, recruitmentCount: 3, provinceCode: '79', bookingId: null });
    expect(await db.select().from(matchmakingBills)).toHaveLength(1);
    expect(await db.select().from(matchmakingFeeOperations)).toHaveLength(0);
    expect(await db.select().from(walletLedgerEntries)).toHaveLength(0);
  });

  it('does not treat unknown actual costs as a zero fee or require advance collection', async () => {
    const host = await player();
    const response = await create(host, await draft({ feeModel: 'ACTUAL', baseFee: null, collectionMethod: 'DIRECT' }));
    expect(response.status, JSON.stringify(response.body)).toBe(201);
    expect(response.body.data.recruitment.fees).toMatchObject({ model: 'ACTUAL', baseFee: null, collectionMethod: 'DIRECT' });
    const [bill] = await db.select().from(matchmakingBills);
    expect(bill).toMatchObject({ precollectEnabled: false, estimateCount: null, estimateCourt: null });
    const [hostShare] = await db.select().from(matchmakingFeeShares);
    expect(hostShare).toMatchObject({ subjectKind: 'HOST', playerId: host, quotedAmount: null });
  });

  it('keeps independent estimate headcount and assigns the whole đồng remainder to the host', async () => {
    const host = await player();
    const response = await create(host, await draft({
      recruitmentCount: 5, feeModel: 'ACTUAL', baseFee: null,
      precollect: { court: '100000', shuttle: '0', other: '0', count: 3 },
      court: { kind: 'EXTERNAL', name: 'Sân bạn hẹn', address: null },
    }));
    expect(response.status, JSON.stringify(response.body)).toBe(201);
    expect(response.body.data.recruitment.court).toMatchObject({ kind: 'EXTERNAL', name: 'Sân bạn hẹn', address: null });
    const [bill] = await db.select().from(matchmakingBills);
    expect(bill).toMatchObject({ precollectEnabled: true, estimateCount: 3, estimateCourt: '100000.00' });
    const [hostShare] = await db.select().from(matchmakingFeeShares);
    expect(hostShare.quotedAmount).toBe('33334.00');
    expect(await db.select().from(walletLedgerEntries)).toHaveLength(0);
  });

  it('replays one creation across equivalent input money formats without creating duplicate bills', async () => {
    const host = await player();
    const id = randomUUID();
    const input = await draft({ baseFee: '70000.00' });
    const first = await create(host, input, id);
    const replay = await create(host, { ...input, baseFee: '70000' }, id);
    expect(first.status, JSON.stringify(first.body)).toBe(201);
    expect(replay.status, JSON.stringify(replay.body)).toBe(200);
    expect(replay.body.data.id).toBe(first.body.data.id);
    expect(await db.select().from(matchmakingRequests)).toHaveLength(1);
    expect(await db.select().from(matchmakingBills)).toHaveLength(1);
    const conflict = await create(host, { ...input, baseFee: '80000' }, id);
    expect(conflict.status).toBe(409);
  });

  it('rolls back post creation for invalid modern terms and does not accept legacy capacity in v2', async () => {
    const host = await player();
    const input = await draft();
    for (const invalid of [
      { ...input, provinceCode: undefined }, { ...input, baseFee: '12.50' },
      { ...input, capacity: 4 }, { ...input, surchargeMax: '5000' },
      { ...input, minSkillLevelId: input.maxSkillLevelId + 9999 },
    ]) {
      const result = await create(host, invalid);
      expect(result.status, JSON.stringify(result.body)).toBe(400);
    }
    expect(await db.select().from(posts)).toHaveLength(0);
    expect(await db.select().from(matchmakingRequests)).toHaveLength(0);
    expect(await db.select().from(matchmakingBills)).toHaveLength(0);
  });

  it('links an owned paid booking without charging participation fees or trusting a different schedule', async () => {
    const host = await player();
    const bookingId = await paidModernBooking(host);
    const before = await db.select().from(walletLedgerEntries);
    const wrong = await create(host, await draft({ startAt: '2030-01-01T18:00:00+07:00', court: { kind: 'BOOKING', bookingId } }));
    expect(wrong.status, JSON.stringify(wrong.body)).toBe(409);
    const good = await create(host, await draft({ court: { kind: 'BOOKING', bookingId } }));
    expect(good.status, JSON.stringify(good.body)).toBe(201);
    expect(good.body.data.recruitment.court).toMatchObject({ kind: 'BOOKING', name: 'Sân đặt trước · Sân 1' });
    expect(await db.select().from(matchmakingBookingLinks)).toHaveLength(1);
    expect(await db.select().from(walletLedgerEntries)).toHaveLength(before.length);
    const other = await player();
    const unowned = await create(other, await draft({ court: { kind: 'BOOKING', bookingId } }));
    expect(unowned.status).toBe(409);
    expect(await db.select().from(matchmakingRequests)).toHaveLength(1);
  });

  it('publishes a previously private v2 recruitment without a venue or legacy capacity', async () => {
    const host = await player();
    const result = await create(host, await draft(), randomUUID(), false);
    expect(result.status, JSON.stringify(result.body)).toBe(201);
    const requestId = result.body.data.recruitment.requestId;
    const published = await as(host, 'post', `/api/v1/matchmaking-requests/${requestId}/publish`).send({});
    expect(published.status, JSON.stringify(published.body)).toBe(200);
    const [post] = await db.select().from(posts).where(eq(posts.id, result.body.data.id));
    expect(post.publishedAt).not.toBeNull();
  });
});
