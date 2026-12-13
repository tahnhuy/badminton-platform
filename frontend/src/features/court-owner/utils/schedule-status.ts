import type { Slot } from '../types/owner';
export const scheduleStatusOptions = [
  { value: '', label: 'Mọi trạng thái' },
  { value: 'FREE', label: 'Trống có thể đặt' },
  { value: 'BOOKED', label: 'Có booking' },
  { value: 'PENDING_PAYMENT', label: 'Chờ thanh toán' },
  { value: 'CONFIRMED', label: 'Đã xác nhận' },
  { value: 'IN_PROGRESS', label: 'Đang diễn ra' },
  { value: 'BLOCKED', label: 'Khóa bảo trì' },
  { value: 'UNAVAILABLE', label: 'Không khả dụng' },
];
export function matchesScheduleStatus(slot: Slot, status: string): boolean {
  return !status || slot.state === status || (slot.state === 'BOOKED' && slot.bookingStatus === status);
}
