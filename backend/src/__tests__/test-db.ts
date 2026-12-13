import { Client } from 'pg';
import { runMigrations } from '../db/migrate';
import { pool } from '../db';
import { SKILL_SURVEY_DEFINITION_V1 } from '../services/auth/skill-survey/definition-v1';

const ADMIN_DB_URL = 'postgres://badminton_user:badminton_password@localhost:5433/badminton_db';
export const TEST_DB_URL = process.env.TEST_DATABASE_URL || 'postgres://badminton_user:badminton_password@localhost:5433/badminton_test';
const TEST_DB_NAME = new URL(TEST_DB_URL).pathname.slice(1);
if (!/^badminton_test(?:_[a-z0-9_]+)?$/.test(TEST_DB_NAME)) throw new Error('Test DB must use a badminton_test name');


export async function ensureTestDatabase(): Promise<void> {
  const adminClient = new Client({ connectionString: ADMIN_DB_URL });
  try {
    await adminClient.connect();
    const res = await adminClient.query(
      'SELECT 1 FROM pg_database WHERE datname = $1', [TEST_DB_NAME]
    );

    if (res.rowCount === 0) {
      console.log('Test database badminton_test does not exist. Creating...');
      await adminClient.query(`CREATE DATABASE "${TEST_DB_NAME}"`);
      console.log('Database badminton_test created successfully.');
    }
  } catch (err) {
    console.error('Error ensuring test database exists:', err);
    throw err;
  } finally {
    await adminClient.end();
  }

  // Run migrations on test database
  await runMigrations(TEST_DB_URL);
}

export async function cleanTestDatabase(): Promise<void> {

  try {
    const current = await pool.query('SELECT current_database() AS name');
    if (current.rows[0].name !== TEST_DB_NAME) {
      throw new Error('Refusing test cleanup outside badminton_test');
    }
    // Truncate tables with cascade, excluding system_configs and skill_levels to preserve seed data
    await pool.query(`
      TRUNCATE TABLE 
        auth_sessions, 
        auth_login_lockouts,
        auth_reset_tokens,
        auth_challenges,
        pending_registrations,
        withdrawal_pins,
        email_outbox,
        admin_action_audits,
        player_profiles, 
        court_owner_profiles, 
        conversations,
        media_files,
        users 
      RESTART IDENTITY CASCADE;
    `);
    // TRUNCATE users CASCADE also empties skill_survey_versions (created_by FK);
    // restore the ACTIVE version 1 that migration 0032 inserts.
    await pool.query(
      `INSERT INTO skill_survey_versions (version, status, definition, note, published_at)
       VALUES (1, 'ACTIVE', $1::jsonb, 'Version 1 — matrix §1.2 (2026-11-15)', now())
       ON CONFLICT (version) DO NOTHING`,
      [JSON.stringify(SKILL_SURVEY_DEFINITION_V1)],
    );
  } catch (err) {
    console.error('Error cleaning test database:', err);
    throw err;
  }
}

