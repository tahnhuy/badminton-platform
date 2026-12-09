import { sql, type SQL, type SQLWrapper } from 'drizzle-orm';
import { z } from 'zod';
import { AppError } from '../errors/AppError';
export interface TableSortQuery { sortBy?: string; sortDirection?: 'asc' | 'desc' }
export const tableSortQueryShape = {
  sortBy: z.string().regex(/^[a-zA-Z][a-zA-Z0-9]*$/).max(64).optional(),
  sortDirection: z.enum(['asc', 'desc']).optional(),
};
/** Only server-owned SQL expressions can enter ORDER BY. Always retain a stable tie breaker. */
export function tableOrder(query: TableSortQuery, columns: Record<string, SQLWrapper>, fallback: SQL[]): SQL[] {
  if (!query.sortBy) return fallback;
  const column = Object.prototype.hasOwnProperty.call(columns, query.sortBy) ? columns[query.sortBy] : undefined;
  if (!column) throw new AppError('INVALID_SORT_COLUMN', 400, 'Cột sắp xếp không hợp lệ.');
  return [sql`${column} ${query.sortDirection === 'desc' ? sql`DESC` : sql`ASC`} NULLS LAST`, ...fallback];
}

/** Finance identity matches the label displayed after enrichment, before LIMIT/OFFSET. */
export function userNameOrder(userId: SQLWrapper): SQL {
  return sql`(SELECT COALESCE(NULLIF(BTRIM(p.full_name), ''), NULLIF(BTRIM(o.business_name), ''), u.email) FROM users u LEFT JOIN player_profiles p ON p.user_id = u.id LEFT JOIN court_owner_profiles o ON o.user_id = u.id WHERE u.id = ${userId})`;
}
