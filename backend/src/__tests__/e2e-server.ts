import './e2e-env';

import { seedRatingFixture } from './rating-fixture';
import { ensureTestDatabase, cleanTestDatabase } from './test-db';
import { createTestUser } from './test-helpers';
import { resetRateLimitStores } from '../middleware/rate-limit.middleware';
import { app } from '../app';
import { refundService } from '../services/payments/RefundService';
import { matchmakingExpiryService } from '../services/matchmaking/MatchmakingExpiryService';
import { bookingStateService } from '../services/booking/booking-state.service';
import { db, pool, facilities, courts, courtPricings } from '../db';
import { emailOutbox } from '../db/schema/email';
import { systemConfigs } from '../db/schema/config';
import { matchmakingRequests, matchmakingMatches, matches } from '../db/schema/matchmaking';
import { emailOutboxService } from '../services/email/EmailOutboxService';
import { messagingWsHub } from '../services/messaging/MessagingWsHub';
import { clearConfigCache } from '../shared/config/config-registry';
import { logger } from '../shared/logging/logger';
import { desc, eq, sql } from 'drizzle-orm';
import { registerBlockPort } from '../services/matchmaking/block-port.registry';
import { testBlockPort } from './test-block-port';

async function main() {
  const current = await pool.query('SELECT current_database() AS name');
  if (current.rows[0].name !== new URL(process.env.DATABASE_URL!).pathname.slice(1) || !/^badminton_test(?:_[a-z0-9_]+)?$/.test(current.rows[0].name)) throw new Error('E2E server requires an isolated badminton_test database');
  // TEST-ONLY BlockPort double until the Messaging MSG-08 provider is merged (never in index.ts).
  registerBlockPort(testBlockPort);
  await ensureTestDatabase();

  // Test-only routes registered only in this test runner (never in app.ts or index.ts)
  app.post('/api/v1/test/reset', async (_req, res) => {
    resetRateLimitStores();
    await cleanTestDatabase();
    res.status(200).json({ status: 'ok' });
  });

  app.get('/api/v1/test/latest-otp', async (req, res) => {
    try {
      await emailOutboxService.processPending(1000);
      const email = String(req.query.email ?? '').trim().toLowerCase();
      const template = String(req.query.template ?? 'REGISTER_OTP');
      const [row] = await db
        .select()
        .from(emailOutbox)
        .where(sql`lower(${emailOutbox.toEmail}) = ${email} AND ${emailOutbox.template} = ${template}`)
        .orderBy(desc(emailOutbox.id))
        .limit(1);
      const otp = (row?.payload as { otp?: string } | null)?.otp ?? null;
      res.status(otp ? 200 : 404).json({ otp });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.post('/api/v1/test/create-user', async (req, res) => {
    try {
      const user = await createTestUser(req.body);
      res.status(201).json({
        id: user.id,
        email: user.email,
        plainPassword: user.plainPassword,
        role: user.role,
        mustChangePassword: user.mustChangePassword,
      });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  // Test-only booking fixture: one active facility + court with pricing.
  app.post('/api/v1/test/seed-court', async (_req, res) => {
    try {
      const owner = await createTestUser({ role: 'COURT_OWNER' });
      const [facility] = await db
        .insert(facilities)
        .values({
          ownerId: owner.id,
          name: 'E2E Badminton Club',
          phone: '0900000000',
          status: 'ACTIVE',
          address: '1 Đường E2E',
          ward: 'Tân Thuận Đông',
          district: 'Quận 7',
          city: 'Hồ Chí Minh',
          openingTime: '06:00:00',
          closingTime: '22:00:00',
        })
        .returning();

      const [court] = await db
        .insert(courts)
        .values({ facilityId: facility.id, name: 'Sân E2E', status: 'ACTIVE' })
        .returning();

      await db.insert(courtPricings).values([
        { courtId: court.id, startTime: '06:00:00', endTime: '17:00:00', price: '80000', validFrom: '2025-01-01' },
        { courtId: court.id, startTime: '17:00:00', endTime: '22:00:00', price: '120000', validFrom: '2025-01-01' },
      ]);

      res.status(201).json({ facilityId: facility.id, courtId: court.id, ownerId: owner.id, ownerEmail: owner.email, ownerPassword: owner.plainPassword });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  // Real background workers are interval-driven in production. The E2E runner is
  // short-lived, so expose a deterministic trigger (no API interception or money mock).
  app.post('/api/v1/test/run-jobs', async (_req, res, next) => {
    try {
      const matchmaking = await matchmakingExpiryService.runOnce();
      const refunds = await refundService.processPending();
      const booking = await bookingStateService.runOnce();
      res.json({ refunds, matchmaking, booking });
    } catch (error) { next(error); }
  });

  app.post('/api/v1/test/seed-ratings', async (_req, res, next) => {
    try { res.json(await seedRatingFixture()); } catch (error) { next(error); }
  });

  // Test-only config reset: `system_configs` survives `/test/reset` by design, so a spec that
  // changes a config value must be able to restore registry defaults deterministically.
  app.post('/api/v1/test/reset-configs', async (_req, res, next) => {
    try {
      await db.delete(systemConfigs);
      clearConfigCache();
      res.json({ status: 'ok' });
    } catch (error) { next(error); }
  });

  // Test-only deterministic time fixture: move a recruitment (and its linked Match) into the
  // past so `/test/run-jobs` exercises the real start-time expiry without a clock abstraction.
  app.post('/api/v1/test/expire-recruitment', async (req, res, next) => {
    try {
      const requestId = Number((req.body as { requestId?: number } | undefined)?.requestId);
      if (!Number.isInteger(requestId) || requestId <= 0) {
        res.status(400).json({ error: 'requestId is required' });
        return;
      }
      const past = new Date(Date.now() - 3 * 60 * 60 * 1000);
      await db.update(matchmakingRequests)
        .set({ startAt: past, updatedAt: new Date() })
        .where(eq(matchmakingRequests.id, requestId));
      const links = await db
        .select({ matchId: matchmakingMatches.matchId })
        .from(matchmakingMatches)
        .where(eq(matchmakingMatches.matchmakingRequestId, requestId));
      for (const link of links) {
        await db.update(matches)
          .set({ scheduledAt: past, updatedAt: new Date() })
          .where(eq(matches.id, link.matchId));
      }
      res.json({ requestId, matchIds: links.map((row) => row.matchId) });
    } catch (error) { next(error); }
  });

  const port = Number(process.env.PORT) || 3000;
  const server = app.listen(port, () => {
    logger.info(`E2E test backend server running on port ${port}`);
  });
  // The production entrypoint attaches the Messaging WS hub; the E2E runner must do the same
  // so real-time chat is exercised against the real hub instead of being mocked.
  messagingWsHub.attach(server);

  const shutdown = () => {
    server.close(() => {
      process.exit(0);
    });
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

main().catch((err) => {
  console.error('Failed to start E2E test backend:', err);
  process.exit(1);
});
