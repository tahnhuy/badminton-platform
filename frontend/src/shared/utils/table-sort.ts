export type SortValue = string | number | boolean | Date | null | undefined;
export interface TableSort { key: string; direction: 'asc' | 'desc' }
const collator = new Intl.Collator('vi', { numeric: true, sensitivity: 'base' });
/** Compare raw values, keeping missing values last in either direction. */
export function compareSortValues(a: SortValue, b: SortValue, direction: TableSort['direction']) {
  if (a == null || a === '') return b == null || b === '' ? 0 : 1;
  if (b == null || b === '') return -1;
  const left = a instanceof Date ? a.getTime() : a;
  const right = b instanceof Date ? b.getTime() : b;
  const numeric = (value: unknown) => typeof value === 'number' || typeof value === 'boolean' || /^-?\d+(\.\d+)?$/.test(String(value));
  const result = numeric(left) && numeric(right) ? Number(left) - Number(right) : collator.compare(String(left), String(right));
  return direction === 'asc' ? result : -result;
}
