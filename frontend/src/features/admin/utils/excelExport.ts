import type { User } from '../types/user';
import { formatDate } from '@/shared/utils/formatDate';
import { downloadAdminWorkbook } from './workbookExport';

const roles = { PLAYER: 'VĐV (Player)', COURT_OWNER: 'Chủ sân (Court Owner)', ADMIN: 'Quản trị viên (Admin)' };
const statuses = { ACTIVE: 'Đang hoạt động', SUSPENDED: 'Tạm đình chỉ', DEACTIVATED: 'Vô hiệu hóa' };

export async function exportUsersToExcel(users: User[], filename = 'danh-sach-nguoi-dung-smashpro.xlsx'): Promise<void> {
  await downloadAdminWorkbook({
    title: 'Danh sách người dùng', sheetName: 'Người dùng', filename,
    columns: [
      { header: 'STT', width: 8 }, { header: 'Mã định danh (UID)', width: 22 },
      { header: 'Họ và tên / Cơ sở', width: 32 }, { header: 'Email', width: 36 },
      { header: 'Số điện thoại', width: 20 }, { header: 'Vai trò', width: 26 },
      { header: 'Trạng thái', width: 22 }, { header: 'Ngày gia nhập', width: 20 },
    ],
    rows: users.map((user, index) => [
      index + 1, `#UID-${user.id + 10000}`,
      user.profile && 'fullName' in user.profile ? user.profile.fullName : user.profile && 'businessName' in user.profile ? user.profile.businessName : user.email.split('@')[0],
      user.email, user.profile && 'phone' in user.profile ? user.profile.phone : '',
      roles[user.role], statuses[user.status], formatDate(user.createdAt),
    ]),
  });
}
