import { DataTable, type DataTableProps } from '@/components/common/data-table';
export type { ColumnDef, DataTableProps } from '@/components/common/data-table';
/** Admin tables opt into sorting; other roles retain their existing presentation. */
export function AdminDataTable<T>(props: DataTableProps<T>) { return <DataTable {...props} sortable />; }

