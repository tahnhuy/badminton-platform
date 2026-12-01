import { drizzle } from 'drizzle-orm/node-postgres';
import { defaults as pgDefaults, Pool } from 'pg';
import * as dotenv from 'dotenv';
import * as schema from './schema';

dotenv.config();

const connectionString = process.env.DATABASE_URL || process.env.DIRECT_URL;

/*
 * Time zone policy: every timestamp column stores UTC (`timestamp without time zone`); the UI shows
 * Asia/Ho_Chi_Minh. Drizzle's typed queries already write UTC, but a JavaScript Date passed as a raw `sql`
 * parameter is serialised by `pg` in the host's local offset, and Postgres drops that offset for such
 * columns. On a UTC+7 machine that shifted comparisons by 7 hours (e.g. the OTP cleanup deleted live
 * challenges). Serialise Date parameters as UTC so raw queries behave the same on any host.
 */
pgDefaults.parseInputDatesAsUTC = true;

export const pool = new Pool({
  connectionString,
});

export const db = drizzle(pool, { schema });
export * from './schema';
