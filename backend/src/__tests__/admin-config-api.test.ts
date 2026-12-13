import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import request from 'supertest';
import { and, eq, inArray } from 'drizzle-orm';
import { app } from '../app';
import { db, systemConfigs, systemConfigAudit } from '../db';
import { createTestUser } from './test-helpers';
import { clearConfigCache } from '../shared/config/config-registry';

const MANAGED_KEYS = [
  'FACILITY_IMAGE_UPLOAD_ENABLED',
  'FACILITY_IMAGE_MIN_COUNT',
  'FACILITY_IMAGE_MAX_COUNT',
  'BOOKING_ENABLED',
  'BOOKING_ACTIVE_LIMIT_MODE',
  'BOOKING_MAX_ACTIVE_PER_PLAYER',
  'BOOKING_MIN_DURATION_MINUTES',
  'BOOKING_MAX_DURATION_MINUTES',
  'BOOKING_SLOT_STEP_MINUTES',
  'MATCHMAKING_GROUP_MIN_SLOTS',
  'MATCHMAKING_GROUP_MAX_SLOTS',
  'MATCHMAKING_REQUEST_EXPIRATION_MINUTES',
  'PLAYER_SKILL_ADJUSTMENT_MIN_RATINGS',
  'PLAYER_SKILL_ADJUSTMENT_ENABLED',
];

async function resetManagedConfigs(): Promise<void> {
  await db.delete(systemConfigs).where(inArray(systemConfigs.configKey, MANAGED_KEYS));
  clearConfigCache();
}

describe('Admin configuration API', () => {
  let adminId: number;
  let playerId: number;

  beforeEach(async () => {
    await db.delete(systemConfigAudit);
    await resetManagedConfigs();
    adminId = (await createTestUser({ role: 'ADMIN' })).id;
    playerId = (await createTestUser({ role: 'PLAYER' })).id;
  });

  afterEach(async () => {
    await resetManagedConfigs();
  });

  it('requires an Admin session', async () => {
    expect((await request(app).get('/api/v1/admin/configs')).status).toBe(401);
    expect((await request(app).get('/api/v1/admin/configs').set('x-user-id', String(playerId))).status).toBe(403);
  });

  it('lists registry keys with default fallback and pagination meta', async () => {
    const res = await request(app)
      .get('/api/v1/admin/configs?domain=booking&limit=5')
      .set('x-user-id', String(adminId));

    expect(res.status).toBe(200);
    expect(res.body.meta).toMatchObject({ page: 1, limit: 5, total: 16, totalPages: 4 });
    expect(res.body.data).toHaveLength(5);
    const bookingEnabled = res.body.data.find((item: { configKey: string }) => item.configKey === 'BOOKING_ENABLED');
    expect(bookingEnabled).toMatchObject({
      configKey: 'BOOKING_ENABLED',
      configValue: 'true',
      valueType: 'boolean',
      domain: 'booking',
      documentedDefault: 'true',
      usingDefault: true,
      updatedAt: null,
      updatedBy: null,
      editable: true,
    });
  });

  it('gets one key and returns 404 for an unknown key', async () => {
    const found = await request(app)
      .get('/api/v1/admin/configs/BOOKING_ACTIVE_LIMIT_MODE')
      .set('x-user-id', String(adminId));
    expect(found.status).toBe(200);
    expect(found.body.data).toMatchObject({
      configValue: 'LIMITED', valueType: 'enum', allowedValues: ['LIMITED', 'UNLIMITED'], usingDefault: true,
    });

    const missing = await request(app)
      .get('/api/v1/admin/configs/DOES_NOT_EXIST')
      .set('x-user-id', String(adminId));
    expect(missing.status).toBe(404);
    expect(missing.body.error.code).toBe('CONFIG_KEY_NOT_FOUND');
  });

  it('updates a value and writes exactly one audit row on first write', async () => {
    const res = await request(app)
      .patch('/api/v1/admin/configs/BOOKING_ENABLED')
      .set('x-user-id', String(adminId))
      .send({ value: false });

    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({
      configKey: 'BOOKING_ENABLED',
      configValue: 'false',
      usingDefault: false,
      updatedBy: adminId,
    });

    const audits = await db.select().from(systemConfigAudit)
      .where(eq(systemConfigAudit.configKey, 'BOOKING_ENABLED'));
    expect(audits).toHaveLength(1);
    expect(audits[0]).toMatchObject({ oldValue: null, newValue: 'false', changedBy: adminId });
  });

  it('treats a repeated value as a no-op without an audit row', async () => {
    await request(app)
      .patch('/api/v1/admin/configs/BOOKING_MAX_ACTIVE_PER_PLAYER')
      .set('x-user-id', String(adminId))
      .send({ value: 8 });

    const before = await db.select().from(systemConfigAudit)
      .where(eq(systemConfigAudit.configKey, 'BOOKING_MAX_ACTIVE_PER_PLAYER'));
    expect(before).toHaveLength(1);

    const res = await request(app)
      .patch('/api/v1/admin/configs/BOOKING_MAX_ACTIVE_PER_PLAYER')
      .set('x-user-id', String(adminId))
      .send({ value: '8' });

    expect(res.status).toBe(200);
    expect(res.body.data.configValue).toBe('8');
    const after = await db.select().from(systemConfigAudit)
      .where(eq(systemConfigAudit.configKey, 'BOOKING_MAX_ACTIVE_PER_PLAYER'));
    expect(after).toHaveLength(1);
  });

  it('accepts a configured slot step and rejects values outside the allowed enum', async () => {
    const accepted = await request(app)
      .patch('/api/v1/admin/configs/BOOKING_SLOT_STEP_MINUTES')
      .set('x-user-id', String(adminId))
      .send({ value: '10' });

    expect(accepted.status).toBe(200);
    expect(accepted.body.data).toMatchObject({
      configKey: 'BOOKING_SLOT_STEP_MINUTES', configValue: '10', valueType: 'enum',
      allowedValues: ['5', '10', '15', '20', '30', '60'],
    });

    const rejected = await request(app)
      .patch('/api/v1/admin/configs/BOOKING_SLOT_STEP_MINUTES')
      .set('x-user-id', String(adminId))
      .send({ value: '7' });

    expect(rejected.status).toBe(400);
    expect(rejected.body.error.code).toBe('CONFIG_VALUE_INVALID');

    const rows = await db.select().from(systemConfigs)
      .where(eq(systemConfigs.configKey, 'BOOKING_SLOT_STEP_MINUTES'));
    expect(rows).toHaveLength(1);
    expect(rows[0].configValue).toBe('10');
    const audits = await db.select().from(systemConfigAudit)
      .where(eq(systemConfigAudit.configKey, 'BOOKING_SLOT_STEP_MINUTES'));
    expect(audits).toHaveLength(1);
  });

  it('rejects duration bounds and step changes that do not form complete booking blocks', async () => {
    const change = (key: string, value: number | string) => request(app).patch(`/api/v1/admin/configs/${key}`).set('x-user-id', String(adminId)).send({ value });
    expect((await change('BOOKING_SLOT_STEP_MINUTES', '30')).status).toBe(200);
    const auditsBefore = await db.select().from(systemConfigAudit);
    for (const [key, value] of [['BOOKING_MAX_DURATION_MINUTES', 190], ['BOOKING_MIN_DURATION_MINUTES', 65], ['BOOKING_SLOT_STEP_MINUTES', '20']] as const) {
      // 20 divides the defaults 60/180, so first use an aligned-to-30 maximum of 210.
      if (key === 'BOOKING_SLOT_STEP_MINUTES') expect((await change('BOOKING_MAX_DURATION_MINUTES', 210)).status).toBe(200);
      const res = await change(key, value);
      expect(res.status, JSON.stringify(res.body)).toBe(400);
      expect(res.body.error.code).toBe('CONFIG_VALUE_INVALID');
      expect(res.body.error.details[0].code).toBe('CROSS_KEY_RULE');
    }
    expect((await db.select().from(systemConfigAudit)).length).toBe(auditsBefore.length + 1);
    expect((await request(app).get('/api/v1/admin/configs/BOOKING_MAX_DURATION_MINUTES').set('x-user-id', String(adminId))).body.data.configValue).toBe('210');
    expect((await request(app).get('/api/v1/admin/configs/BOOKING_SLOT_STEP_MINUTES').set('x-user-id', String(adminId))).body.data.configValue).toBe('30');
  });

  it('validates enum, range and cross-key rules without writing', async () => {
    const invalidEnum = await request(app)
      .patch('/api/v1/admin/configs/BOOKING_ACTIVE_LIMIT_MODE')
      .set('x-user-id', String(adminId))
      .send({ value: 'SOMETIMES' });
    expect(invalidEnum.status).toBe(400);
    expect(invalidEnum.body.error.code).toBe('CONFIG_VALUE_INVALID');

    const outOfRange = await request(app)
      .patch('/api/v1/admin/configs/BOOKING_MAX_ACTIVE_PER_PLAYER')
      .set('x-user-id', String(adminId))
      .send({ value: 0 });
    expect(outOfRange.status).toBe(400);
    expect(outOfRange.body.error.code).toBe('CONFIG_VALUE_INVALID');

    const crossKey = await request(app)
      .patch('/api/v1/admin/configs/BOOKING_MIN_DURATION_MINUTES')
      .set('x-user-id', String(adminId))
      .send({ value: 200 });
    expect(crossKey.status).toBe(400);
    expect(crossKey.body.error.code).toBe('CONFIG_VALUE_INVALID');
    expect(crossKey.body.error.details[0].code).toBe('CROSS_KEY_RULE');

    const rows = await db.select().from(systemConfigs)
      .where(inArray(systemConfigs.configKey, ['BOOKING_ACTIVE_LIMIT_MODE', 'BOOKING_MAX_ACTIVE_PER_PLAYER', 'BOOKING_MIN_DURATION_MINUTES']));
    expect(rows).toHaveLength(0);
  });

  it('rejects writes to read-only keys and records no audit row', async () => {
    const res = await request(app)
      .patch('/api/v1/admin/configs/MATCHMAKING_REQUEST_EXPIRATION_MINUTES')
      .set('x-user-id', String(adminId))
      .send({ value: 60 });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('CONFIG_KEY_READ_ONLY');
    const audits = await db.select().from(systemConfigAudit)
      .where(and(eq(systemConfigAudit.configKey, 'MATCHMAKING_REQUEST_EXPIRATION_MINUTES')));
    expect(audits).toHaveLength(0);
  });

  it('AUTH-33: refuses to enable rating-based skill adjustment; the value stays false', async () => {
    const list = await request(app).get('/api/v1/admin/configs?domain=player-skill-adjustment&limit=20').set('x-user-id', String(adminId));
    const item = list.body.data.find((c: { configKey: string }) => c.configKey === 'PLAYER_SKILL_ADJUSTMENT_ENABLED');
    expect(item).toMatchObject({ editable: false, configValue: 'false' });

    const res = await request(app)
      .patch('/api/v1/admin/configs/PLAYER_SKILL_ADJUSTMENT_ENABLED')
      .set('x-user-id', String(adminId))
      .send({ value: true });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('CONFIG_KEY_READ_ONLY');
    const rows = await db.select().from(systemConfigs).where(eq(systemConfigs.configKey, 'PLAYER_SKILL_ADJUSTMENT_ENABLED'));
    expect(rows.every(row => row.configValue === 'false')).toBe(true);
    const audits = await db.select().from(systemConfigAudit).where(eq(systemConfigAudit.configKey, 'PLAYER_SKILL_ADJUSTMENT_ENABLED'));
    expect(audits).toHaveLength(0);
  });

  it('keeps last-commit-wins semantics and audits both concurrent changes', async () => {
    const [first, second] = await Promise.all([
      request(app)
        .patch('/api/v1/admin/configs/BOOKING_MAX_ACTIVE_PER_PLAYER')
        .set('x-user-id', String(adminId))
        .send({ value: 6 }),
      request(app)
        .patch('/api/v1/admin/configs/BOOKING_MAX_ACTIVE_PER_PLAYER')
        .set('x-user-id', String(adminId))
        .send({ value: 7 }),
    ]);

    expect([first.status, second.status]).toEqual([200, 200]);
    const [row] = await db.select().from(systemConfigs)
      .where(eq(systemConfigs.configKey, 'BOOKING_MAX_ACTIVE_PER_PLAYER'));
    expect(['6', '7']).toContain(row.configValue);

    const audits = await db.select().from(systemConfigAudit)
      .where(eq(systemConfigAudit.configKey, 'BOOKING_MAX_ACTIVE_PER_PLAYER'));
    expect(audits).toHaveLength(2);
  });

  it('rejects a missing request body', async () => {
    const res = await request(app)
      .patch('/api/v1/admin/configs/BOOKING_ENABLED')
      .set('x-user-id', String(adminId))
      .send({});
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_FAILED');
  });
});

describe('Social comment display configuration', () => {
  it('uses defaults, validates changes and exposes only display settings to players', async () => {
    const admin = (await createTestUser({ role: 'ADMIN' })).id;
    const player = (await createTestUser({ role: 'PLAYER' })).id;
    await db.delete(systemConfigs).where(inArray(systemConfigs.configKey, ['SOCIAL_COMMENT_PREVIEW_LIMIT', 'SOCIAL_COMMENT_REPLIES_EXPANDED']));
    clearConfigCache();
    const read = () => request(app).get('/api/v1/posts/comment-settings').set('x-user-id', String(player));
    expect((await read()).body.data).toEqual({ previewLimit: 3, repliesExpanded: false });
    const patch = (key: string, value: number | boolean) => request(app).patch(`/api/v1/admin/configs/${key}`).set('x-user-id', String(admin)).send({ value });
    expect((await patch('SOCIAL_COMMENT_PREVIEW_LIMIT', 0)).status).toBe(400);
    expect((await patch('SOCIAL_COMMENT_PREVIEW_LIMIT', 21)).status).toBe(400);
    expect((await patch('SOCIAL_COMMENT_PREVIEW_LIMIT', 5)).status).toBe(200);
    expect((await patch('SOCIAL_COMMENT_REPLIES_EXPANDED', true)).status).toBe(200);
    expect((await read()).body.data).toEqual({ previewLimit: 5, repliesExpanded: true });
    const list = await request(app).get('/api/v1/admin/configs?domain=social').set('x-user-id', String(admin));
    expect(list.body.data.find((item: { configKey: string }) => item.configKey === 'SOCIAL_COMMENT_REPLIES_EXPANDED')).toMatchObject({ valueType: 'boolean', configValue: 'true', editable: true });
  });
});
