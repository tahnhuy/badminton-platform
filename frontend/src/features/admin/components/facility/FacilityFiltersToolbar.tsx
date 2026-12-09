import { useLocationCatalog } from '@/shared/hooks/use-location-catalog';
import React from 'react';
import { FilterToolbar } from '@/components/common/filter-toolbar';
import type { FilterSelectConfig, ActiveFilterChip } from '@/components/common/filter-toolbar';
import type { FacilityStatusFilter, FacilitySortOption } from '../../types/facility';

interface FacilityFiltersToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  status: FacilityStatusFilter | '';
  onStatusChange: (value: FacilityStatusFilter | '') => void;
  city: string;
  onCityChange: (value: string) => void;
  condition: string;
  onConditionChange: (value: string) => void;
  surfaceType: string;
  onSurfaceTypeChange: (value: string) => void;
  sort: FacilitySortOption | '';
  onSortChange: (value: FacilitySortOption | '') => void;
  onReset: () => void;
  totalCount?: number;
}

/** Review states ("Chờ duyệt", "Bị từ chối") live in the approvals queue, so they are not offered here. */
const STATUS_LABELS: Partial<Record<FacilityStatusFilter, string>> = {
  ACTIVE: 'Đang hoạt động',
  SUSPENDED: 'Tạm đình chỉ',
  DISABLED: 'Đã vô hiệu hóa',
};

const CONDITION_LABELS: Record<string, string> = {
  NORMAL: 'Bình thường',
  NEEDS_MAINTENANCE: 'Cần bảo trì',
  UNDER_MAINTENANCE: 'Đang bảo trì',
  UNSPECIFIED: 'Chưa khai báo',
};

const SURFACE_LABELS: Record<string, string> = {
  PVC: 'PVC',
  WOOD: 'Gỗ',
  PU_ACRYLIC: 'PU / Acrylic',
  OTHER: 'Khác',
};

const SORT_OPTIONS: Array<{ value: FacilitySortOption; label: string }> = [
  { value: 'courtCount_desc', label: 'Số sân giảm dần' },
  { value: 'courtCount_asc', label: 'Số sân tăng dần' },
  { value: 'newest', label: 'Mới nhất' },
  { value: 'oldest', label: 'Cũ nhất' },
  { value: 'name_asc', label: 'Tên cơ sở A → Z' },
];

const toOptions = (labels: Record<string, string | undefined>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label: label ?? value }));

export const FacilityFiltersToolbar: React.FC<FacilityFiltersToolbarProps> = ({
  search,
  onSearchChange,
  status,
  onStatusChange,
  city,
  onCityChange,
  condition,
  onConditionChange,
  surfaceType,
  onSurfaceTypeChange,
  sort,
  onSortChange,
  onReset,
  totalCount,
}) => {
  const catalog = useLocationCatalog();

  const filters: FilterSelectConfig[] = [
    {
      id: 'city',
      label: 'Tỉnh / thành',
      value: city,
      placeholder: 'Tất cả tỉnh / thành',
      ariaLabel: 'Lọc theo tỉnh thành',
      options: (catalog.data?.provinces ?? []).map(p => ({ value: p.code, label: p.name })),
      onChange: onCityChange,
    },
    {
      id: 'status',
      label: 'Trạng thái',
      value: status,
      placeholder: 'Tất cả trạng thái',
      ariaLabel: 'Lọc theo trạng thái',
      options: toOptions(STATUS_LABELS),
      onChange: (val) => onStatusChange(val as FacilityStatusFilter | ''),
    },
    {
      id: 'condition',
      label: 'Tình trạng sân',
      value: condition,
      placeholder: 'Tất cả tình trạng sân',
      ariaLabel: 'Lọc theo tình trạng sân',
      options: toOptions(CONDITION_LABELS),
      onChange: onConditionChange,
    },
    {
      id: 'surfaceType',
      label: 'Mặt sân',
      value: surfaceType,
      placeholder: 'Tất cả mặt sân',
      ariaLabel: 'Lọc theo vật liệu mặt sân',
      options: toOptions(SURFACE_LABELS),
      onChange: onSurfaceTypeChange,
    },
  ];

  const activeChips: ActiveFilterChip[] = [];
  if (city) {
    activeChips.push({
      id: 'city',
      label: `Tỉnh / thành: ${catalog.data?.provinces.find(p => p.code === city)?.name ?? city}`,
      onRemove: () => onCityChange(''),
    });
  }
  if (status) {
    activeChips.push({ id: 'status', label: `Trạng thái: ${STATUS_LABELS[status] ?? status}`, onRemove: () => onStatusChange('') });
  }
  if (condition) {
    activeChips.push({ id: 'condition', label: `Tình trạng sân: ${CONDITION_LABELS[condition] ?? condition}`, onRemove: () => onConditionChange('') });
  }
  if (surfaceType) {
    activeChips.push({ id: 'surfaceType', label: `Mặt sân: ${SURFACE_LABELS[surfaceType] ?? surfaceType}`, onRemove: () => onSurfaceTypeChange('') });
  }

  return (
    <FilterToolbar
      search={{
        value: search,
        onChange: onSearchChange,
        placeholder: 'Tìm tên CLB, người đại diện, địa chỉ, mã (FAC-)...',
      }}
      filters={filters}
      sort={{
        value: sort || 'courtCount_desc',
        ariaLabel: 'Sắp xếp danh sách',
        options: SORT_OPTIONS,
        onChange: (val) => onSortChange(val as FacilitySortOption | ''),
      }}
      activeChips={activeChips}
      totalCount={totalCount}
      totalCountLabel="cơ sở phù hợp"
      onClearAll={onReset}
    />
  );
};
