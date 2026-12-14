import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { compareSortValues, type SortValue, type TableSort } from '@/shared/utils/table-sort';
import { Fragment, useState, useMemo, type CSSProperties, type ReactNode } from 'react';
import { Table, TableHead, TableCell } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/shared/utils/cn';

export interface ColumnDef<T> {
  sortValue?: (item: T) => SortValue; sortable?: boolean;
  key: string; header: ReactNode; width?: string | number; minWidth?: string | number;
  className?: string; headerClassName?: string; render: (item: T, index: number) => ReactNode;
}
export interface DataTableProps<T> {
  /** onSortChange delegates sorting to the caller, before server/client pagination. */
  sortable?: boolean; sorting?: TableSort | null; onSortChange?: (sort: TableSort | null) => void;
  /** Opt into a bounded scroll region with an opaque, sticky column header. */
  scrollable?: boolean;
  data: T[]; columns: ColumnDef<T>[]; keyExtractor: (item: T) => string | number;
  isLoading?: boolean; selectable?: boolean; selectedIds?: (string | number)[];
  onSelectAll?: (selected: boolean) => void; onSelectItem?: (id: string | number) => void;
  /** Rows rendered in a semantic table footer, outside paginated data. */
  footer?: ReactNode;
  emptyState?: ReactNode; skeletonRows?: number; onRowClick?: (item: T) => void;
  rowClassName?: (item: T, index: number) => string | undefined;
  /** Optional inline detail row rendered directly below an item; null/undefined keeps the row collapsed. */
  renderExpandedRow?: (item: T, index: number) => ReactNode;
}
/** Column widths are runtime inputs owned by each caller; layout and presentation are shared. */
function columnStyle<T>(column: ColumnDef<T>): CSSProperties { return { width: column.width, minWidth: column.minWidth }; }
function columnSortPresentation(sort: TableSort | null | undefined, key: string, canSort: boolean) {
  const selected = sort?.key === key;
  const ascending = selected && sort.direction === 'asc';
  return {
    selected,
    Icon: selected ? (ascending ? ArrowUp : ArrowDown) : ArrowUpDown,
    ariaSort: canSort ? (selected ? (ascending ? 'ascending' : 'descending') : 'none') : undefined,
    title: selected ? (sort.direction === 'desc' ? 'Bỏ sắp xếp' : 'Sắp xếp giảm dần') : 'Sắp xếp tăng dần',
  } as const;
}
export function DataTable<T>({ data, columns, keyExtractor, isLoading = false, selectable = false, selectedIds = [], onSelectAll, onSelectItem, emptyState, skeletonRows = 6, onRowClick, rowClassName, renderExpandedRow, footer, scrollable = false, sortable = false, sorting, onSortChange }: DataTableProps<T>) {
  const [localSort, setLocalSort] = useState<TableSort | null>(null);
  const activeSort = onSortChange ? sorting : localSort;
  const rows = useMemo(() => {
    if (!sortable || onSortChange || !activeSort) return data;
    const column = columns.find(col => col.key === activeSort.key);
    if (!column) return data;
    const value = column.sortValue ?? ((item: T) => (item as Record<string, SortValue>)[column.key]);
    return [...data].sort((a, b) => compareSortValues(value(a), value(b), activeSort.direction));
  }, [data, columns, sortable, onSortChange, activeSort]);
  const sortColumn = (key: string) => {
    const next: TableSort | null = activeSort?.key === key && activeSort.direction === 'desc'
      ? null
      : { key, direction: activeSort?.key === key ? 'desc' : 'asc' };
    if (onSortChange) onSortChange(next); else setLocalSort(next);
  };
  const isAllSelected = data.length > 0 && data.every(item => selectedIds.includes(keyExtractor(item)));
  const isSomeSelected = data.some(item => selectedIds.includes(keyExtractor(item))) && !isAllSelected;
  return <div className="min-w-0 overflow-hidden rounded-2xl border border-border bg-card">
    <p className="border-b border-border bg-muted/30 px-4 py-2 text-xs text-muted-foreground md:hidden">Cuộn ngang để xem đầy đủ các cột.</p>
    <div tabIndex={0} role="region" aria-label="Bảng dữ liệu" className={cn('max-w-full overflow-x-auto overscroll-x-contain focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring', scrollable && 'max-h-[min(60svh,36rem)] overflow-y-auto')}>
      <Table>
        <thead className={scrollable ? 'sticky top-0 z-10 bg-card' : undefined}>
          <tr>{selectable && <TableHead className="w-12 min-w-12 text-center">
            <input type="checkbox" className="size-4 accent-primary" aria-label="Chọn tất cả hàng" checked={isAllSelected} ref={el => { if (el) el.indeterminate = isSomeSelected; }} onChange={e => onSelectAll?.(e.target.checked)} />
          </TableHead>}{columns.map(col => {
            const canSort = sortable && (col.sortable ?? !['actions', 'action', 'open', 'match'].includes(col.key));
            const { selected, Icon, ariaSort, title } = columnSortPresentation(activeSort, col.key, canSort);
            return <TableHead key={col.key} aria-sort={ariaSort} className={col.headerClassName || col.className} style={columnStyle(col)}>
              {canSort ? <button type="button" className="inline-flex min-h-11 max-w-full items-center gap-2 rounded-md text-left outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring" onClick={() => sortColumn(col.key)} title={title} aria-label={`Sắp xếp theo ${typeof col.header === 'string' ? col.header : col.key}`}>
                <span>{col.header}</span><Icon aria-hidden="true" className={cn('size-4 shrink-0', selected ? 'text-primary' : 'text-muted-foreground')} />
              </button> : col.header}
            </TableHead>;
          })}</tr>
        </thead>
        <tbody>{isLoading ? Array.from({ length: skeletonRows }).map((_, index) => <tr key={`skeleton-${index}`}>{selectable && <TableCell className="text-center">
          <Skeleton className="mx-auto size-4 rounded-md" />
        </TableCell>}{columns.map(col => <TableCell key={`skeleton-col-${col.key}`} style={columnStyle(col)}>
          <Skeleton className="h-4 w-3/4 rounded-md" />
        </TableCell>)}</tr>) : data.length === 0 ? <tr>
          <TableCell colSpan={columns.length + (selectable ? 1 : 0)} className="py-12 text-center">{emptyState || <div className="flex flex-col items-center gap-2 text-muted-foreground">
            <span className="text-sm font-semibold">Không tìm thấy dữ liệu phù hợp</span>
            <span className="text-sm">Vui lòng điều chỉnh hoặc xóa các bộ lọc để xem kết quả.</span>
          </div>}</TableCell>
        </tr> : rows.map((item, index) => {
          const id = keyExtractor(item), isSelected = selectedIds.includes(id);
          const expandedRow = renderExpandedRow?.(item, index);
          const isExpanded = expandedRow !== null && expandedRow !== undefined;
          return <Fragment key={id}>
            <tr className={cn('transition-colors hover:bg-muted/40', isSelected && 'bg-accent', isExpanded && 'bg-accent/40', onRowClick ? 'cursor-pointer' : 'cursor-default', rowClassName?.(item, index))} onClick={() => onRowClick?.(item)}>{selectable && <TableCell className="text-center" onClick={e => e.stopPropagation()}>
              <input type="checkbox" className="size-4 accent-primary" aria-label={`Chọn hàng ${id}`} checked={isSelected} onChange={() => onSelectItem?.(id)} />
            </TableCell>}{columns.map(col => <TableCell key={col.key} className={col.className} style={columnStyle(col)}>{col.render(item, index)}</TableCell>)}</tr>
            {isExpanded && <tr className="bg-muted/30">
              <TableCell colSpan={columns.length + (selectable ? 1 : 0)} className="p-0">{expandedRow}</TableCell>
            </tr>}
          </Fragment>;
        })}</tbody>
        {footer && <tfoot>{footer}</tfoot>}
      </Table>
    </div>
  </div>;
}
