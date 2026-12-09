import { useMemo, useState } from 'react';
import type { TableSort } from '@/shared/utils/table-sort';

export function useAdminTableSort(resetPage: (page: number) => void) {
  const [sorting, setSorting] = useState<TableSort | null>(null);
  const query = useMemo(() => sorting ? { sortBy: sorting.key, sortDirection: sorting.direction } : {}, [sorting]);
  const onSortChange = (next: TableSort | null) => { setSorting(next); resetPage(1); };
  return { sorting, onSortChange, query, clearSort: () => setSorting(null) };
}
