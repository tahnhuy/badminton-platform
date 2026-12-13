import { beforeEach, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { db, matchmakingRequests, matchmakingBills, matchmakingInvitations, matches, matchmakingMatches } from '../db';
import { as, player, setConfig } from './social-fixture';
import { modernSession } from './matchmaking-v2-fixture';

const row = async (id: number) => (await db.select().from(matchmakingRequests).where(eq(matchmakingRequests.id, id)))[0];
const patch = (actor: number, id: number, changes: object, version = 1) => as(actor, 'patch', `/api/v1/matchmaking-requests/${id}`).send({ modelVersion: 2, expectedVersion: version, ...changes });

async function accepted(requestId: number) {
  const guest = await player();
  const [member] = await db.insert(matchmakingInvitations).values({ requestId, playerId: guest, createdBy: guest, kind: 'APPLY', status: 'ACCEPTED', expiresAt: new Date('2030-01-01T12:00:00Z') }).returning();
  return member;
}

describe('Recruitment v2 edit contract (MM-33)', () => {
  beforeEach(async () => { await setConfig('MATCHMAKING_ENABLED', 'true'); await setConfig('SOCIAL_ENABLED', 'true'); });

  it('changes recruitment count without changing the independent estimate count and rejects stale updates', async () => {
    const f = await modernSession({ feeModel: 'ACTUAL', baseFee: null, precollect: { court: '240000', shuttle: '80000', other: '0', count: 4 } });
    const result = await patch(f.host, f.requestId, { recruitmentCount: 6 });
    expect(result.status, JSON.stringify(result.body)).toBe(200);
    expect(await row(f.requestId)).toMatchObject({ recruitmentCount: 6, version: 2 });
    const [bill] = await db.select().from(matchmakingBills);
    expect(bill.estimateCount).toBe(4);
    expect((await patch(f.host, f.requestId, { recruitmentCount: 5 })).status).toBe(409);
  });

  it('locks calendar/province/fees after acceptance history but allows changing count down to occupied slots', async () => {
    const f = await modernSession();
    const member = await accepted(f.requestId);
    for (const changes of [{ baseFee: '80000' }, { collectionMethod: 'DIRECT' }, { provinceCode: '01' }, { startAt: '2030-01-02T19:00:00+07:00' }]) {
      const result = await patch(f.host, f.requestId, changes);
      expect(result.status, JSON.stringify(result.body)).toBe(409);
      expect(result.body.error.code).toBe('MATCHMAKING_FIELD_LOCKED');
    }
    expect((await patch(f.host, f.requestId, { recruitmentCount: 1 })).status).toBe(200);
    await db.update(matchmakingInvitations).set({ status: 'WITHDRAWN' }).where(eq(matchmakingInvitations.id, member.id));
    const stillLocked = await patch(f.host, f.requestId, { baseFee: '80000' }, 2);
    expect(stillLocked.status).toBe(409);
    expect((await row(f.requestId)).baseFee).toBe('70000.00');
  });

  it('cannot reduce recruitment count below the accepted roster or edit another hosts recruitment', async () => {
    const f = await modernSession();
    await accepted(f.requestId); await accepted(f.requestId);
    const tooSmall = await patch(f.host, f.requestId, { recruitmentCount: 1 });
    expect(tooSmall.status, JSON.stringify(tooSmall.body)).toBe(409);
    expect((await row(f.requestId)).recruitmentCount).toBe(3);
    expect((await patch(await player(), f.requestId, { recruitmentCount: 5 })).status).toBe(404);
  });

  it('keeps a formed zero-guest match schedule synchronized while terms remain unlocked', async () => {
    const f = await modernSession();
    const [match] = await db.insert(matches).values({ matchType: 'GROUP', scheduledAt: new Date(f.input.startAt), status: 'CONFIRMED' }).returning();
    await db.insert(matchmakingMatches).values({ matchmakingRequestId: f.requestId, matchId: match.id, status: 'MATCHED', matchedAt: new Date() });
    await db.update(matchmakingRequests).set({ status: 'MATCHED', recruitmentOpen: false, closureRevision: 1 }).where(eq(matchmakingRequests.id, f.requestId));
    const result = await patch(f.host, f.requestId, { startAt: '2030-01-02T19:00:00+07:00' });
    expect(result.status, JSON.stringify(result.body)).toBe(200);
    const [updatedMatch] = await db.select().from(matches).where(eq(matches.id, match.id));
    expect(updatedMatch.scheduledAt.toISOString()).toBe('2030-01-02T12:00:00.000Z');
    expect((await row(f.requestId)).startAt.getTime()).toBe(updatedMatch.scheduledAt.getTime());
  });
});
