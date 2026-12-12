import { useId, type ReactNode } from 'react';
import { CalendarDays, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { BookingSummary } from '@/features/booking/types/booking';
import { RecruitmentBookingSelect } from './RecruitmentBookingSelect';
import { dong } from '../utils/recruitment-presentation';
import { bookingVenueInfo, type LinkedVenueInfo } from '../utils/recruitment-venue';

export function RecruitmentVenueField({ bookingId, selectedBooking, linkedInfo, text, onTextChange, onSelectBooking, onRemoveBooking, disabled, error, children }: {
  bookingId: string; selectedBooking?: BookingSummary; linkedInfo?: LinkedVenueInfo; text: string; onTextChange: (text: string) => void;
  onSelectBooking: (booking: BookingSummary) => void; onRemoveBooking: () => void; disabled?: boolean; error?: string; children?: ReactNode;
}) {
  const id = useId(); const linked = !!bookingId;
  const info = selectedBooking ? bookingVenueInfo(selectedBooking) : linkedInfo;
  const select = <RecruitmentBookingSelect label={linked ? 'Đổi lịch đặt sân trên hệ thống' : 'Chọn sân đã đặt trên hệ thống'} triggerLabel={linked ? 'Đổi lịch' : 'Chọn sân đã đặt trên hệ thống'}
    value={bookingId} disabled={disabled} onChange={onSelectBooking} />;
  return <div className="flex min-w-0 flex-col gap-4">
    {linked ? <section aria-label="Sân đã liên kết" className="flex min-w-0 flex-col gap-3 rounded-lg border border-primary/20 bg-soft p-4">
      <p className="text-xs font-semibold text-primary">Sân đã đặt trên hệ thống</p><p className="font-semibold wrap-anywhere">{info?.name || 'Lịch sân đang gắn'}</p>
      <p className="flex gap-2 text-sm"><MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" /><span className="wrap-anywhere">{[info?.address, info?.area].filter(Boolean).join(' · ') || 'Chưa có địa chỉ chi tiết'}</span></p>
      {info?.schedule && <p className="flex gap-2 text-sm"><CalendarDays aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />{info.schedule}</p>}
      {selectedBooking?.totalAmount != null && <p className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-primary/20 bg-card px-3 py-2 text-sm"><span>Tiền sân đã thanh toán</span><strong className="text-base text-primary">{dong(selectedBooking.totalAmount)}</strong></p>}
      <div className="flex min-w-0 flex-wrap gap-2"><div className="min-w-0 flex-1">{select}</div><Button type="button" variant="outline" className="min-h-11" disabled={disabled} onClick={onRemoveBooking}>Bỏ liên kết</Button></div>
      <p className="text-xs text-muted-foreground">Tiền đặt sân và phí tham gia được theo dõi riêng.</p>
    </section> : select}
    {!linked && <>{children}<div className="flex min-w-0 flex-col gap-2"><Label htmlFor={id} className="text-xs font-semibold">Tên sân hoặc địa chỉ (nếu có)</Label>
      <Input id={id} className="h-11" maxLength={200} value={text} disabled={disabled} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined}
        placeholder="Ví dụ: Sân An Bình, 123 Nguyễn Văn…" onChange={event => onTextChange(event.target.value)} />
      {error && <p id={`${id}-error`} role="alert" className="text-xs text-destructive">{error}</p>}
    </div></>}
  </div>;
}
