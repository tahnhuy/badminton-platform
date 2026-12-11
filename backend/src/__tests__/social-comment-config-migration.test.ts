import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Client } from 'pg';
import { describe, expect, it } from 'vitest';

const migration = readFileSync(join(__dirname, '../db/migrations/0053_comment_display_config_indexes.sql'), 'utf8');
const seed = migration.slice(migration.indexOf('INSERT INTO'));

describe('Comment display configuration follow-up migration', () => {
  it('seeds defaults, preserves Admin values on repeated seeding, and creates both indexes', async () => {
    const client = new Client({ connectionString: process.env.DATABASE_URL });
    await client.connect();
    try {
      await client.query('BEGIN');
      await client.query('DROP INDEX IF EXISTS comment_reactions_user_idx');
      await client.query('DROP INDEX IF EXISTS post_comments_reply_to_idx');
      await client.query("DELETE FROM system_configs WHERE config_key IN ('SOCIAL_COMMENT_PREVIEW_LIMIT','SOCIAL_COMMENT_REPLIES_EXPANDED')");
      await client.query(migration);
      const values = async () => (await client.query("SELECT config_key, config_value FROM system_configs WHERE config_key IN ('SOCIAL_COMMENT_PREVIEW_LIMIT','SOCIAL_COMMENT_REPLIES_EXPANDED') ORDER BY config_key")).rows;
      expect(await values()).toEqual([
        { config_key: 'SOCIAL_COMMENT_PREVIEW_LIMIT', config_value: '3' },
        { config_key: 'SOCIAL_COMMENT_REPLIES_EXPANDED', config_value: 'false' },
      ]);
      await client.query("UPDATE system_configs SET config_value = CASE config_key WHEN 'SOCIAL_COMMENT_PREVIEW_LIMIT' THEN '5' ELSE 'true' END WHERE config_key IN ('SOCIAL_COMMENT_PREVIEW_LIMIT','SOCIAL_COMMENT_REPLIES_EXPANDED')");
      await client.query(seed);
      expect(await values()).toEqual([
        { config_key: 'SOCIAL_COMMENT_PREVIEW_LIMIT', config_value: '5' },
        { config_key: 'SOCIAL_COMMENT_REPLIES_EXPANDED', config_value: 'true' },
      ]);
      const indexes = (await client.query("SELECT indexname, indexdef FROM pg_indexes WHERE schemaname = 'public' AND indexname IN ('comment_reactions_user_idx','post_comments_reply_to_idx') ORDER BY indexname")).rows;
      expect(indexes).toHaveLength(2);
      expect(indexes[0].indexdef).toContain('(user_id)');
      expect(indexes[1].indexdef).toContain('(reply_to_id)');
    } finally {
      await client.query('ROLLBACK');
      await client.end();
    }
  });
});
