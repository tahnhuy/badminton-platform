import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { join } from 'node:path';
import { Client } from 'pg';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { DEMO_FACILITIES } from '../db/seed/data/facilities';

// The demo seed (docs/plans/demo-seed-plan.md) runs end to end on its own scratch database:
// any schema or service change that breaks it fails here instead of on demo day. The seed's
// own verification (ledger, reconciliation, timestamps, sign-in) must pass, then a few counts.
const run = promisify(execFile);

function urlFor(database: string): string {
  const url = new URL(process.env.DATABASE_URL!);
  url.pathname = `/${database}`;
  return url.toString();
}

describe('demo seed', { timeout: 300_000 }, () => {
  const name = `demo_seed_${process.pid}`;
  let admin: Client;

  beforeAll(async () => {
    admin = new Client({ connectionString: urlFor('badminton_db') });
    await admin.connect();
    await admin.query(`DROP DATABASE IF EXISTS "${name}"`);
    await admin.query(`CREATE DATABASE "${name}"`);
  }, 60_000);

  afterAll(async () => {
    await admin.query(`DROP DATABASE IF EXISTS "${name}" WITH (FORCE)`);
    await admin.end();
  }, 60_000);

  it('resets, seeds every module and passes its own verification', async () => {
    const backend = join(__dirname, '..', '..');
    const url = urlFor(name);
    const { stdout } = await run('npx', ['tsx', 'src/db/seed/index.ts', '--reset', '--yes', '--no-backup'], {
      cwd: backend,
      env: { ...process.env, DATABASE_URL: url, DIRECT_URL: url, NODE_ENV: 'development' },
      maxBuffer: 16 * 1024 * 1024,
    });
    expect(stdout).toContain('Kiểm tra:');
    expect(stdout).toContain('đối soát Tài chính 0 chỗ lệch');
    // The seed's own check that scheduled data is continuous from today to the end of the demo timeline.
    expect(stdout).toContain('lịch đặt sân liên tục đến 2027-01-31');

    const db = new Client({ connectionString: url });
    await db.connect();
    try {
      const count = async (query: string) => Number((await db.query(query)).rows[0].n);
      // 40 demo players plus the second featured account (ng.nhathuy1025@gmail.com).
      expect(await count(`SELECT COUNT(*) AS n FROM users WHERE role = 'PLAYER'`)).toBe(41);
      expect(await count(`SELECT COUNT(*) AS n FROM users WHERE role = 'PLAYER' AND email = 'ng.nhathuy1025@gmail.com'`)).toBe(1);
      expect(await count(`SELECT COUNT(*) AS n FROM users WHERE email = 'chatok111111@gmail.com'`)).toBe(1);
      expect(await count(`SELECT COUNT(*) AS n FROM bookings`)).toBeGreaterThan(100);
      expect(await count(`SELECT COUNT(*) AS n FROM tournament_matches WHERE match_id IS NOT NULL`)).toBeGreaterThan(0);
      expect(await count(`SELECT COUNT(*) AS n FROM matchmaking_requests`)).toBe(0);
      expect(await count(`SELECT COUNT(*) AS n FROM posts WHERE type = 'MATCH_FINDING'`)).toBe(0);
      expect(await count(`SELECT COUNT(DISTINCT status) AS n FROM tournaments`)).toBe(7);
      expect(await count(`SELECT COUNT(DISTINCT status) AS n FROM owner_partnership_requests`)).toBe(4);
      expect(await count(`SELECT COUNT(*) AS n FROM email_outbox`)).toBe(0);
      // Refunds must cancel their demo earnings within the same Vietnam day,
      // including payments just before midnight at a month/year boundary.
      expect(await count(`
        SELECT COUNT(*) AS n FROM wallet_ledger_entries reversal
        JOIN wallet_ledger_entries earning
          ON earning.reference_type = reversal.reference_type
          AND earning.reference_id = reversal.reference_id
          AND earning.entry_type = 'OWNER_EARNING'
        WHERE reversal.entry_type = 'OWNER_EARNING_REVERSAL'
          AND (earning.created_at + interval '7 hours')::date
            <> (reversal.created_at + interval '7 hours')::date
      `)).toBe(0);
      const demoFacilities = await db.query(
        `SELECT province_code, ward_code, district FROM facilities WHERE name = ANY($1::text[])`,
        [DEMO_FACILITIES.map(facility => facility.name)],
      );
      expect(demoFacilities.rows).toHaveLength(DEMO_FACILITIES.length);
      for (const facility of demoFacilities.rows) {
        expect(facility.province_code).toBe('79');
        expect(facility.ward_code).toMatch(/^\d{5}$/);
        expect(facility.district).toBe('');
      }
      expect(await count(`SELECT COUNT(*) AS n FROM pg_trigger WHERE tgname = 'trg_player_ratings_immutable' AND tgenabled = 'O'`)).toBe(1);
    } finally {
      await db.end();
    }
  });
});
