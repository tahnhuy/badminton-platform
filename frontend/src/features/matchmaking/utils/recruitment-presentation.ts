import type { ModernRecruitmentContext } from '../types/recruitment-v2';
export const dong = (value: string | number | null | undefined) => value === null || value === undefined ? 'Chưa xác định' : `${Number(value).toLocaleString('vi-VN')}đ`;
export const areaLabel = (value: Partial<ModernRecruitmentContext>) => [value.playArea?.wardName, value.playArea?.provinceName].filter(Boolean).join(', ') || 'Chưa cập nhật khu vực';
export const feeLabel = (value: Partial<ModernRecruitmentContext>) => value.fees?.model === 'ACTUAL' ? 'Chia chi phí thực tế' : `${dong(value.fees?.baseFee)} / người / buổi`;
