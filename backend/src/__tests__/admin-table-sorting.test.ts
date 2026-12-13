import { it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../app';
import { db, playerProfiles, skillLevels, walletTopUps, reports } from '../db';
import { createTestUser } from './test-helpers';

it('allows only defined sortable columns across admin paginated lists', async () => {
  const admin = await createTestUser({ role: 'ADMIN' });
  const lists: Array<[string, string[]]> = [
    ['/users', ['userInfo', 'role', 'status', 'createdAt']],
    ['/facilities', ['facility', 'owner', 'scale', 'status']],
    ['/facilities/reviews', ['review', 'kind', 'status', 'submittedAt', 'reviewedAt']],
    ['/reports', ['id', 'target', 'reason', 'status', 'createdAt']],
    ['/standards/claims', ['facility', 'standard', 'surface', 'issuer', 'validity', 'status', 'evidence', 'reason']],
    ['/owner-requests', ['status', 'contact', 'facility', 'city', 'createdAt']],
    ['/tournaments', ['name', 'organizer', 'status', 'participants', 'fee', 'start']],
    ['/finance/transactions', ['time', 'source', 'type', 'status', 'user', 'amount', 'ref', 'desc']],
    [`/finance/wallets/${admin.id}/entries`, ['time', 'type', 'amount', 'balance', 'ref', 'desc', 'actor']],
    ['/finance/top-ups', ['id', 'user', 'amount', 'status', 'provider', 'ref', 'created', 'paid']],
    ['/finance/payouts', ['id', 'user', 'type', 'amount', 'status', 'created', 'paid']],
    ['/finance/refunds', ['payment', 'booking', 'user', 'amount', 'status', 'attempts', 'error', 'updated']],
    ['/finance/owner-earnings', ['id', 'owner', 'booking', 'type', 'amount', 'balance', 'desc', 'time']],
    ['/finance/owner-earning-settlements', ['id', 'booking', 'owner', 'amount', 'status', 'mode', 'created']],
    ['/finance/audit', ['time', 'actor', 'action', 'entity', 'metadata']],
  ];
  for (const [path, columns] of lists) {
    for (const sortBy of columns) {
      const result = await request(app).get(`/api/v1/admin${path}`).set('x-user-id', String(admin.id)).query({ sortBy, sortDirection: 'desc', page: 1, limit: 1 });
      expect(result.status, `${path} ${sortBy}: ${JSON.stringify(result.body)}`).toBe(200);
    }
    const invalid = await request(app).get(`/api/v1/admin${path}`).set('x-user-id', String(admin.id)).query({ sortBy: 'passwordHash' });
    expect(invalid.status, path).toBe(400);
  }
}, 30000);

it('sorts numeric amounts and timestamps before pagination, preserving filters and nulls last', async () => {
  const admin = await createTestUser({ role: 'ADMIN' });
  const player = await createTestUser({ role: 'PLAYER' });
  await db.insert(walletTopUps).values([
    { userId: player.id, amount: '900.00', status: 'SUCCESS', provider: 'MOCK', txnRef: 'SORT-1', paidAt: new Date('2026-01-02') },
    { userId: player.id, amount: '10000.00', status: 'SUCCESS', provider: 'MOCK', txnRef: 'SORT-2', paidAt: null },
    { userId: player.id, amount: '2000.00', status: 'SUCCESS', provider: 'MOCK', txnRef: 'SORT-3', paidAt: new Date('2026-01-01') },
    { userId: player.id, amount: '1.00', status: 'FAILED', provider: 'MOCK', txnRef: 'SORT-4' },
  ]);
  const get = (query: Record<string, string | number>) => request(app).get('/api/v1/admin/finance/top-ups').set('x-user-id', String(admin.id)).query({ userId: player.id, status: 'SUCCESS', limit: 1, ...query });
  expect((await get({ sortBy: 'amount', sortDirection: 'asc', page: 1 })).body.data[0].amount).toBe('900.00');
  expect((await get({ sortBy: 'amount', sortDirection: 'asc', page: 2 })).body.data[0].amount).toBe('2000.00');
  expect((await get({ sortBy: 'amount', sortDirection: 'desc', page: 1 })).body.data[0].amount).toBe('10000.00');
  expect((await get({ sortBy: 'paid', sortDirection: 'desc', page: 3 })).body.data[0].paidAt).toBeNull();
  expect((await get({ sortBy: 'paid', sortDirection: 'asc', page: 1 })).body.data[0].txnRef).toBe('SORT-3');
  expect((await get({ sortBy: 'amount', sortDirection: 'sideways' })).status).toBe(400);
  expect((await get({ sortBy: 'amount;DROP TABLE users' })).status).toBe(400);
});

it('sorts displayed names and report reasons across pages with deterministic ties', async () => {
  const admin = await createTestUser({ role: 'ADMIN' });
  const [level] = await db.select().from(skillLevels).limit(1);
  const players: Awaited<ReturnType<typeof createTestUser>>[] = [];
  for (const [index, name] of ['Zeta', 'Alpha', 'Alpha'].entries()) {
    const player = await createTestUser({ role: 'PLAYER', email: `column-sort-${index}@example.test` });
    await db.insert(playerProfiles).values({ userId: player.id, fullName: name, skillLevelId: level.id });
    players.push(player);
  }
  const read = (page: number) => request(app).get('/api/v1/admin/users').set('x-user-id', String(admin.id)).query({ search: 'column-sort-', sortBy: 'userInfo', sortDirection: 'asc', page, limit: 1 });
  expect((await read(1)).body.data[0].id).toBe(players[1].id);
  expect((await read(2)).body.data[0].id).toBe(players[2].id);
  expect((await read(3)).body.data[0].id).toBe(players[0].id);
  await db.insert(reports).values(['SPAM', 'ABUSE', 'OTHER'].map(reasonCode => ({ reporterId: players[0].id, reportedPlayerId: players[1].id, reasonCode, status: 'OPEN' })));
  const result = await request(app).get('/api/v1/admin/reports').set('x-user-id', String(admin.id)).query({ status: 'OPEN', sortBy: 'reason', sortDirection: 'asc', page: 2, limit: 1 });
  expect(result.status).toBe(200);
  expect(result.body.data[0].reasonCode).toBe('OTHER');
});
