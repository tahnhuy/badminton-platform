import type { Facility } from '../types/facility';
import { formatDate } from '@/shared/utils/formatDate';
import { downloadAdminWorkbook } from './workbookExport';

const statuses = { ACTIVE: 'Đang hoạt động', SUSPENDED: 'Tạm đình chỉ', PENDING_APPROVAL: 'Chờ duyệt', REJECTED: 'Đã từ chối' };
const sources = { OWNER_DECLARED: 'Chủ sân khai báo', ADMIN_ENTERED: 'Quản trị viên nhập', GOOGLE_PLACES_IMPORT: 'Nhập từ Google Places', DEMO_SEED: 'Dữ liệu mẫu' };

export async function exportFacilitiesToExcel(facilities: Facility[], filename = 'danh-sach-co-so-smashpro.xlsx'): Promise<void> {
  await downloadAdminWorkbook({
    title: 'Danh sách cơ sở & cụm sân', sheetName: 'Cơ sở', filename,
    columns: [
      { header: 'Mã cơ sở', width: 20 }, { header: 'Tên cơ sở / Cụm sân', width: 34 },
      { header: 'Địa chỉ', width: 48 }, { header: 'Tỉnh / Thành phố', width: 24 },
      { header: 'Chủ sở hữu', width: 30 }, { header: 'Số điện thoại', width: 20 },
      { header: 'Email', width: 36 }, { header: 'Tổng sân', width: 14 },
      { header: 'Sân đang hoạt động', width: 20 }, { header: 'Nguồn dữ liệu', width: 28 },
      { header: 'Đã xác nhận', width: 22 }, { header: 'Trạng thái', width: 22 }, { header: 'Ngày tạo', width: 20 },
    ],
    rows: facilities.map(facility => [
      facility.facilityCode, facility.name, [facility.address, facility.ward, facility.district].filter(Boolean).join(', '),
      facility.city, facility.owner.name, facility.owner.phone, facility.owner.email,
      facility.courtStats.totalCourts, facility.courtStats.activeCourts,
      facility.dataSource ? sources[facility.dataSource] : 'Chưa xác định',
      facility.confirmedAt ? formatDate(facility.confirmedAt) : 'Chưa xác nhận',
      facility.isDisabled ? 'Đã vô hiệu hóa' : statuses[facility.status], formatDate(facility.createdAt),
    ]),
  });
}
