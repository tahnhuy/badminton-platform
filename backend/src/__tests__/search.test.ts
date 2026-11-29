import { describe, expect, it } from 'vitest';
import { sql } from 'drizzle-orm';
import { PgDialect } from 'drizzle-orm/pg-core';
import { accentInsensitiveLike } from '../shared/search';

describe('user-facing accent-insensitive search', () => {
  it('keeps SQL search patterns parameterized, including escaped wildcards', () => {
    const pattern = "%Đà\\_Nẵng' OR true --%";
    const query = new PgDialect().sqlToQuery(accentInsensitiveLike(sql`name`, pattern));
    expect(query.params).toEqual([pattern]);
    expect(query.sql).not.toContain(pattern);
    expect(query.sql).toContain('ILIKE');
  });
});
