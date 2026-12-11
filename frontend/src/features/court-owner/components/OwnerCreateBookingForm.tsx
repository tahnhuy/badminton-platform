import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { ApiError } from '@/shared/api/http-client';
import { formatVnd } from '@/features/wallet/services/wallet-api';
import { ownerApi } from '../services/owner-api';
import { useOwnerResource } from '../hooks/useOwnerResource';
import { clockMinutes, minuteClock, selectionPrice, type OwnerBookingSelection } from '../utils/booking-selection';
import type { OwnerBooking, Schedule } from '../types/owner';

export function OwnerCreateBookingForm({ facilityId, date: initialDate, selection, onCreated }: {
  facilityId: number; date: string; selection?: OwnerBookingSelection; onCreated: (booking: OwnerBooking) => void;
}) {
  const [date, setDate] = useState(initialDate);
  const resource = useOwnerResource<{ data: Schedule }>(`/facilities/${facilityId}/schedule?date=${date}`, true);
  const schedule = resource.data?.data;
  const [selectedCourt, setSelectedCourt] = useState(selection?.courtId);
  const court = schedule?.courts.find(row => row.courtId === selectedCourt) ?? schedule?.courts.find(row => row.status === 'ACTIVE');
  const rules = schedule?.bookingRules;
  const [startTime, setStartTime] = useState(selection?.startTime ?? '');
  const [duration, setDuration] = useState(selection?.durationMinutes ?? 60);
  const [customerType, setCustomerType] = useState('GUEST');
  const [customerEmail, setCustomerEmail] = useState('');
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const from = startTime ? clockMinutes(startTime) : NaN;
  const price = court && Number.isFinite(from) ? selectionPrice(court.slots, from, from + duration) : null;
  const validDuration = rules && duration >= rules.minDurationMinutes && duration <= rules.maxDurationMinutes && duration % rules.slotStepMinutes === 0;
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!court || busy || price === null || !validDuration || !rules?.bookingEnabled) return;
    setBusy(true); setError(null);
    try {
      const result = await ownerApi.write<OwnerBooking>(`/courts/${court.courtId}/bookings`, {
        bookingDate: date, startTime, durationMinutes: duration, customerType,
        ...(customerType === 'REGISTERED' ? { customerEmail: customerEmail.trim() } : { guestName: guestName.trim(), guestPhone: guestPhone.trim() }),
      });
      onCreated(result.data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Không thể tạo booking. Vui lòng thử lại.');
      void resource.reload();
    } finally { setBusy(false); }
  };
  return <form onSubmit={submit} className="flex min-w-0 flex-col gap-4">
    <p className="text-sm text-muted-foreground">Chọn sân và khoảng giờ trống. Giá được tính theo bảng giá của sân.</p>
    <fieldset disabled={busy} className="flex min-w-0 flex-col gap-4">
      <div className="space-y-2"><Label htmlFor="create-booking-date">Ngày đặt sân</Label><Input id="create-booking-date" type="date" required value={date} onChange={event => setDate(event.target.value || initialDate)} /></div>
      {resource.loading && <p role="status">Đang tải lịch sân…</p>}
      {resource.error && <p role="alert" className="text-sm text-destructive">Không tải được lịch sân. <Button type="button" variant="ghost" onClick={resource.reload}>Thử lại</Button></p>}
      <div className="space-y-2"><Label htmlFor="create-booking-court">Sân đặt</Label><Select id="create-booking-court" aria-label="Sân đặt" value={String(court?.courtId ?? '')} onChange={value => setSelectedCourt(Number(value))} options={(schedule?.courts ?? []).filter(row => row.status === 'ACTIVE').map(row => ({ value: String(row.courtId), label: row.courtName }))} /></div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2"><Label htmlFor="create-booking-start">Giờ bắt đầu</Label><Input id="create-booking-start" type="time" required value={startTime} onChange={event => setStartTime(event.target.value)} /></div>
        <div className="space-y-2"><Label htmlFor="create-booking-duration">Thời lượng (phút)</Label><Input id="create-booking-duration" type="number" required min={rules?.minDurationMinutes ?? 1} max={rules?.maxDurationMinutes ?? 1440} step={rules?.slotStepMinutes ?? 1} value={duration} onChange={event => setDuration(Number(event.target.value))} /></div>
      </div>
      {rules && <p className="text-xs text-muted-foreground">Từ {rules.minDurationMinutes} đến {rules.maxDurationMinutes} phút, theo bước {rules.slotStepMinutes} phút.</p>}
      {startTime && <p className="text-sm">Kết thúc: {from + duration < 1440 ? minuteClock(from + duration) : '—'}</p>}
      <div className="rounded-xl bg-primary/5 p-3 text-sm">Tạm tính: <strong className="text-primary">{price === null ? 'Khoảng giờ không khả dụng' : formatVnd(price)}</strong><p className="mt-1 text-xs text-muted-foreground">Giá và tình trạng trống sẽ được kiểm tra lại khi tạo booking.</p></div>
      <div className="space-y-2"><Label htmlFor="create-booking-customer">Loại khách</Label><Select id="create-booking-customer" aria-label="Loại khách" value={customerType} onChange={setCustomerType} options={[{ value: 'REGISTERED', label: 'Khách có tài khoản' }, { value: 'GUEST', label: 'Khách vãng lai' }]} /></div>
      {customerType === 'REGISTERED' ? <>
        <div className="space-y-2"><Label htmlFor="create-booking-email">Email tài khoản khách</Label><Input id="create-booking-email" type="email" required maxLength={255} value={customerEmail} onChange={event => setCustomerEmail(event.target.value)} /></div>
        <p className="text-sm text-muted-foreground">Khách sẽ nhận thông báo và thanh toán trong ứng dụng. Lịch tự hết hạn nếu chưa thanh toán đúng hạn.</p>
      </> : <>
        <div className="space-y-2"><Label htmlFor="create-booking-name">Tên khách</Label><Input id="create-booking-name" required maxLength={120} value={guestName} onChange={event => setGuestName(event.target.value)} /></div>
        <div className="space-y-2"><Label htmlFor="create-booking-phone">Số điện thoại khách</Label><Input id="create-booking-phone" type="tel" required maxLength={20} value={guestPhone} onChange={event => setGuestPhone(event.target.value)} /></div>
        <p className="text-sm text-muted-foreground">Lịch được xác nhận ngay. Chủ sân thu tiền trực tiếp; hệ thống không trừ ví hoặc ghi nhận tiền đã thu. Khi hủy, chủ sân tự xử lý khoản tiền đã thu với khách.</p>
      </>}
    </fieldset>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    <Button type="submit" disabled={busy || resource.loading || Boolean(resource.error) || price === null || !validDuration || !rules?.bookingEnabled}>{busy ? 'Đang tạo booking…' : 'Tạo booking'}</Button>
  </form>;
}
