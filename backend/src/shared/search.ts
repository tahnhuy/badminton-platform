import { sql, type SQL, type SQLWrapper } from 'drizzle-orm';

/** Fold Vietnamese accents on both operands without requiring a database extension.
 * PostgreSQL normalize handles composed and decomposed Unicode; đ needs an explicit mapping.
 * Keep the caller's LIKE pattern and parameter binding intact.
 */
export function accentInsensitiveLike(value: SQLWrapper, pattern: string): SQL {
  const fold = (operand: SQLWrapper | string) =>
    sql`regexp_replace(translate(normalize(${operand}, NFD), 'đĐ', 'dD'), '[̀-ͯ]', '', 'g')`;
  return sql`${fold(value)} ILIKE ${fold(pattern)}`;
}
