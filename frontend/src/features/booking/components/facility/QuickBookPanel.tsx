import { CalendarCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, type SelectOption } from '@/components/ui/select';
import type { QuickBookState } from '../../hooks/useQuickBook';
import { addMinutesToTime, formatCurrency, formatDuration } from '../../utils/booking';

interface Props {
  date: string;
  today: string;
  state: QuickBookState;
  loading: boolean;
  failed: boolean;
  onDateChange: (date: string) => void;
  onRetry: () => void;
  onContinue: () => void;
}

function QuickBookAvailabilityStatus({ state, loading, failed, onRetry }: Pick<Props, 'state' | 'loading' | 'failed' | 'onRetry'>) {
  if (loading) return <p role="status" className="text-sm text-muted-foreground">Đang kiểm tra lịch sân…</p>;
  if (failed) return <div role="alert" className="rounded-lg bg-danger-bg p-3 text-sm text-danger"><p>Chưa tải được lịch sân.</p><Button variant="outline" type="button" className="mt-2 h-11" onClick={onRetry}>Thử lại lịch sân</Button></div>;
  if (state.durationError) return <p role="alert" className="text-sm text-danger">{state.durationError}</p>;
  if (!state.starts.length) return <p role="status" className="text-sm text-muted-foreground">Không còn sân trống với thời lượng này. Hãy chọn ngày hoặc thời lượng khác.</p>;
  if (state.startTime && !state.valid) return <p role="status" className="text-sm text-muted-foreground">{state.courtId ? state.reason : 'Chọn sân trống để xem tạm tính.'}</p>;
  return null;
}

/** One form shared by the desktop sidebar and the mobile sheet; it never creates a hold. */
export function QuickBookPanel({ date, today, state, loading, failed, onDateChange, onRetry, onContinue }: Props) {
  const { startTime, durationMinutes, courtId, eligible, starts, price } = state;
  const disabled = loading || failed || !state.policy;
  const durationOptions: SelectOption[] = state.durations.map(value => ({ value: String(value), label: formatDuration(value) }));
  if (Number.isFinite(durationMinutes) && durationMinutes > 0 && !state.durations.includes(durationMinutes)) {
    durationOptions.unshift({ value: String(durationMinutes), label: `${formatDuration(durationMinutes)} · không hợp lệ`, disabled: true });
  }
  const timeOptions = starts.map(time => ({ value: time, label: time }));
  if (startTime && !starts.includes(startTime)) timeOptions.unshift({ value: startTime, label: `${startTime} · không còn trống` });
  const courtOptions = eligible.map(court => ({ value: String(court.id), label: court.name }));
  if (courtId && !eligible.some(court => court.id === courtId)) courtOptions.unshift({ value: String(courtId), label: `${state.courtName ?? 'Sân đã chọn'} · không còn trống` });
  return <form aria-label="Đặt sân nhanh" className="flex flex-col gap-4" onSubmit={state.submit(() => { if (!disabled && state.valid) onContinue(); })}>
    <div className="flex items-center gap-2 text-primary"><CalendarCheck aria-hidden="true" className="size-5" /><p className="text-sm font-semibold">Chọn giờ chơi của bạn</p></div>
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-2"><Label htmlFor="quick-date">Ngày chơi</Label>
        <Input id="quick-date" className="max-w-full appearance-none [&::-webkit-date-and-time-value]:min-w-0 [&::-webkit-date-and-time-value]:text-left" type="date" min={today} value={date} onChange={event => { if (event.target.value) onDateChange(event.target.value); }} /></div>
      <div className="flex min-w-0 flex-col gap-2"><Label htmlFor="quick-duration">Thời lượng</Label>
        <Select id="quick-duration" value={String(durationMinutes)} disabled={disabled} placeholder="Chọn thời lượng" onChange={value => state.setDuration(Number(value))}
          options={durationOptions} /></div>
    </div>
    <div className="flex flex-col gap-2"><Label htmlFor="quick-start">Giờ bắt đầu</Label>
      <Select id="quick-start" value={startTime} disabled={disabled || !starts.length} placeholder="Chọn giờ bắt đầu" onChange={state.setStart}
        options={timeOptions.map(item => ({ ...item, disabled: !starts.includes(item.value) }))} /></div>
    <div className="flex flex-col gap-2"><Label htmlFor="quick-court">Sân</Label>
      <Select id="quick-court" value={courtId ? String(courtId) : ''} disabled={disabled || !eligible.length} placeholder="Chọn sân trống" onChange={value => state.chooseCourt(Number(value))}
        options={courtOptions.map(item => ({ ...item, disabled: !eligible.some(court => String(court.id) === item.value) }))} /></div>
    <QuickBookAvailabilityStatus state={state} loading={loading} failed={failed} onRetry={onRetry} />
    <div aria-live="polite" className="rounded-2xl bg-accent p-4">
      <p className="text-xs font-semibold text-muted-foreground">Tạm tính</p>
      <p className="mt-1 text-2xl font-extrabold text-primary">{formatCurrency(disabled ? null : price)}</p>
      {startTime && <p className="mt-1 text-xs text-muted-foreground">{startTime} – {addMinutesToTime(startTime, durationMinutes)} · {formatDuration(durationMinutes)}</p>}
    </div>
    <Button type="submit" className="h-12 w-full" disabled={disabled || !state.valid}>Đặt sân ngay</Button>
    <p className="text-xs leading-5 text-muted-foreground">Giá và chỗ trống sẽ được kiểm tra lại ở bước xác nhận.</p>
  </form>;
}
