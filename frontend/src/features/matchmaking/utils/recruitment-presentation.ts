import type { ModernRecruitmentContext } from '../types/recruitment-v2';
export const dong = (value: string | number | null | undefined) => value === null || value === undefined ? 'Chưa xác định' : `${Number(value).toLocaleString('vi-VN')}đ`;
export const areaLabel = (value: Partial<ModernRecruitmentContext>) => [value.playArea?.wardName, value.playArea?.provinceName].filter(Boolean).join(', ') || 'Chưa cập nhật khu vực';
export const feeLabel = (value: Partial<ModernRecruitmentContext>) => value.fees?.model === 'ACTUAL' ? value.fees.precollectAmount != null ? `Thu trước dự kiến ${dong(value.fees.precollectAmount)} / người, quyết toán sau buổi` : 'Chia chi phí thực tế, chưa xác định khoản thu trước' : `${dong(value.fees?.baseFee)} / người / buổi`;
