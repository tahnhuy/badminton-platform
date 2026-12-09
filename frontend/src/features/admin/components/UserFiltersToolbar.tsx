import React from 'react';
import { FilterToolbar } from '@/components/common/filter-toolbar';
import type { FilterSelectConfig, ActiveFilterChip } from '@/components/common/filter-toolbar';
import type { TimeRangeValue } from '@/shared/time-range';
import type { UserRole, UserStatus, UserSortOption } from '../types/user';

interface UserFiltersToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  role: UserRole | '';
  onRoleChange: (value: UserRole | '') => void;
  status: UserStatus | '';
  onStatusChange: (value: UserStatus | '') => void;
  sort: UserSortOption | '';
  onSortChange: (value: UserSortOption | '') => void;
  /** Joined-date filter; `null` means every user. */
  joinedRange: TimeRangeValue | null;
  onJoinedRangeChange: (value: TimeRangeValue | null) => void;
  totalCount: number;
  onClearFilters: () => void;
}

const ROLE_LABELS: Record<UserRole, string> = {
  PLAYER: 'Người chơi',
  COURT_OWNER: 'Chủ sân',
  ADMIN: 'Quản trị viên',
};

const STATUS_LABELS: Record<UserStatus, string> = {
  ACTIVE: 'Hoạt động',
  SUSPENDED: 'Tạm đình chỉ',
  DEACTIVATED: 'Đã vô hiệu hóa',
};

const SORT_OPTIONS: Array<{ value: UserSortOption; label: string }> = [
  { value: 'newest', label: 'Mới tham gia nhất' },
  { value: 'oldest', label: 'Tham gia sớm nhất' },
  { value: 'name_asc', label: 'Tên A → Z' },
  { value: 'name_desc', label: 'Tên Z → A' },
];

export const UserFiltersToolbar: React.FC<UserFiltersToolbarProps> = ({
  search,
  onSearchChange,
  role,
  onRoleChange,
  status,
  onStatusChange,
  sort,
  onSortChange,
  joinedRange,
  onJoinedRangeChange,
  totalCount,
  onClearFilters,
}) => {
  const filters: FilterSelectConfig[] = [
    {
      id: 'role',
      label: 'Vai trò',
      value: role,
      placeholder: 'Tất cả vai trò',
      ariaLabel: 'Lọc theo vai trò',
      options: (Object.keys(ROLE_LABELS) as UserRole[]).map(value => ({ value, label: ROLE_LABELS[value] })),
      onChange: (val) => onRoleChange(val as UserRole | ''),
    },
    {
      id: 'status',
      label: 'Trạng thái',
      value: status,
      placeholder: 'Tất cả trạng thái',
      ariaLabel: 'Lọc theo trạng thái',
      options: (Object.keys(STATUS_LABELS) as UserStatus[]).map(value => ({ value, label: STATUS_LABELS[value] })),
      onChange: (val) => onStatusChange(val as UserStatus | ''),
    },
  ];

  const activeChips: ActiveFilterChip[] = [];
  if (role) {
    activeChips.push({ id: 'role', label: `Vai trò: ${ROLE_LABELS[role]}`, onRemove: () => onRoleChange('') });
  }
  if (status) {
    activeChips.push({ id: 'status', label: `Trạng thái: ${STATUS_LABELS[status]}`, onRemove: () => onStatusChange('') });
  }

  return (
    <FilterToolbar
      search={{
        value: search,
        onChange: onSearchChange,
        placeholder: 'Tìm theo họ tên, tên doanh nghiệp hoặc email…',
      }}
      filters={filters}
      sort={{
        value: sort || 'newest',
        ariaLabel: 'Sắp xếp danh sách',
        options: SORT_OPTIONS,
        onChange: (val) => onSortChange(val as UserSortOption | ''),
      }}
      timeRange={{
        label: 'Ngày tham gia',
        value: joinedRange,
        defaultValue: null,
        onChange: onJoinedRangeChange,
        onReset: () => onJoinedRangeChange(null),
      }}
      activeChips={activeChips}
      totalCount={totalCount}
      totalCountLabel="người dùng"
      onClearAll={activeChips.length > 0 || search || joinedRange ? onClearFilters : undefined}
    />
  );
};
