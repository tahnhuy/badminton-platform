import { useState } from 'react';
import { AsyncCombobox } from '@/components/common/async-combobox';
import type { BookingSummary } from '@/features/booking/types/booking';
import { useRecruitmentBookings } from '../hooks/useRecruitmentBookings';

const bookingLabel = (booking: BookingSummary) => `${booking.bookingDate.split('-').reverse().join('/')} · ${booking.startTime.slice(0, 5)}–${booking.endTime.slice(0, 5)} · ${booking.facility.name} · ${booking.court?.name ?? ''}`;

export function RecruitmentBookingSelect({ id, label, value, onChange, selectedBooking, fallbackLabel, disabled, invalid, describedBy }: {
  id?: string; label: string; value: string; onChange: (booking: BookingSummary) => void;
  selectedBooking?: BookingSummary; fallbackLabel?: string; disabled?: boolean; invalid?: boolean; describedBy?: string;
}) {
  const [open, setOpen] = useState(false);
  const booked = useRecruitmentBookings(open && !disabled);
  const selected = booked.known.get(value) ?? (String(selectedBooking?.id) === value ? selectedBooking : undefined);
  return <AsyncCombobox id={id} label={label} searchLabel="Tìm lịch đặt sân" value={value} selectedLabel={selected ? bookingLabel(selected) : fallbackLabel}
    placeholder="Chọn lịch đặt sân" options={(booked.data?.data ?? []).map(booking => ({ value: String(booking.id), label: bookingLabel(booking) }))}
    onChange={next => { const booking = booked.known.get(next); if (booking) onChange(booking); }}
    open={open} onOpenChange={setOpen} search={booked.search} onSearchChange={booked.setSearch}
    loading={booked.loading} hasMore={booked.hasMore} onLoadMore={booked.loadMore} error={booked.error} onRetry={booked.reload}
    disabled={disabled} invalid={invalid} describedBy={describedBy} />;
}
