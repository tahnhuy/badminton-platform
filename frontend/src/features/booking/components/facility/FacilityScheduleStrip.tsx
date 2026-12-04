import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableCell, TableHead } from '@/components/ui/table';
import { cn } from '@/shared/utils/cn';
import type { FacilityAvailability, FacilityCourt } from '../../types/booking';
import { bookingStartInstant, findCoveringInterval, formatTime, minutesToLabel, timeToMinutes } from '../../utils/booking';

interface Props {
  date: string;
  today: string;
  now: Date;
  courts: FacilityCourt[];
  data: FacilityAvailability | undefined;
  loading: boolean;
  failed: boolean;
  selectedCourt: number;
  selectedStart: string;
  onDateChange: (date: string) => void;
  onRetry: () => void;
  onSelect: (courtId: number, startTime: string) => void;
}

/** Shared column boundaries preserve partial-hour bookings and locks without painting them as free. */
export function FacilityScheduleStrip({ date, today, now, courts, data, loading, failed, selectedCourt, selectedStart, onDateChange, onRetry, onSelect }: Props) {
  const start = timeToMinutes(data?.openingTime ?? '00:00');
  const end = timeToMinutes(data?.closingTime ?? '00:00');
  const boundaries = new Set([start, end]);
  for (let time = Math.ceil(start / 60) * 60; time < end; time += 60) boundaries.add(time);
  for (const court of data?.courts ?? []) {
    for (const range of [...court.intervals, ...court.busy]) {
      for (const time of [range.startTime, range.endTime]) {
        const minute = timeToMinutes(time);
        if (minute > start && minute < end) boundaries.add(minute);
      }
    }
  }
  const points = [...boundaries].sort((a, b) => a - b);
  const columns = points.slice(0, -1).map((minute, index) => ({ start: minute, end: points[index + 1] }));
  const tableStyle = { minWidth: 140 + columns.length * 100 };
  return <section id="lich-san" aria-labelledby="facility-schedule-title" className="flex min-w-0 scroll-mt-32 flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 id="facility-schedule-title" className="text-lg font-bold">{date === today ? 'Lịch sân hôm nay' : 'Lịch sân theo ngày'}</h2>
      <div className="flex min-w-0 items-center gap-2"><Label htmlFor="schedule-date">Ngày xem lịch</Label>
        <Input id="schedule-date" className="w-40" type="date" min={today} value={date} onChange={event => { if (event.target.value) onDateChange(event.target.value); }} /></div>
    </div>
    <ul aria-label="Chú thích lịch sân" className="flex flex-wrap gap-3 text-xs text-muted-foreground">
      {[['Trống', 'bg-success-bg ring-primary/30'], ['Đã đặt', 'bg-danger-bg ring-danger/30'], ['Khóa', 'bg-caution-bg ring-caution/30']].map(([label, style]) => <li key={label} className="flex items-center gap-1.5"><span aria-hidden="true" className={cn('size-3 rounded-md ring-1', style)} />{label}</li>)}
    </ul>
    {loading ? <div role="status"><span className="sr-only">Đang tải lịch sân…</span><Skeleton className="h-40 w-full rounded-2xl" /></div>
      : failed ? <div role="alert" className="rounded-lg bg-danger-bg p-4 text-sm text-danger"><p>Không tải được lịch sân. Thông tin cơ sở vẫn có thể xem bình thường.</p><Button type="button" variant="outline" className="mt-2 h-11" onClick={onRetry}>Tải lại lịch</Button></div>
        : !data?.courts.length ? <p className="text-sm text-muted-foreground">Chưa có lịch sân cho ngày này.</p>
          : <>
            <p className="text-xs text-muted-foreground">Bấm ô Trống để chọn sân và giờ bắt đầu. Cuộn ngang để xem hết lịch.</p>
            <div role="region" aria-label="Bảng lịch sân" tabIndex={0} className="max-w-full overflow-x-auto rounded-2xl border border-border outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <Table className="table-fixed" style={tableStyle}>
                <caption className="sr-only">Lịch các sân ngày {date}, từ {formatTime(data.openingTime)} đến {formatTime(data.closingTime)}</caption>
                <thead><tr><TableHead scope="col" className="sticky left-0 z-10 w-35 bg-card">Sân</TableHead>
                  {columns.map(column => <TableHead key={column.start} scope="col" className="px-2 text-center text-xs tabular-nums">{minutesToLabel(column.start)}<br />{minutesToLabel(column.end)}</TableHead>)}
                </tr></thead>
                <tbody>{data.courts.map(schedule => {
                  const court = courts.find(item => item.id === schedule.id);
                  const paused = !court || court.status !== 'ACTIVE';
                  const maintenance = schedule.condition === 'UNDER_MAINTENANCE' || court?.condition === 'UNDER_MAINTENANCE';
                  return <tr key={schedule.id}>
                    <TableHead scope="row" className="sticky left-0 z-10 bg-card text-foreground">{schedule.name}</TableHead>
                    {columns.map(column => {
                      const time = minutesToLabel(column.start);
                      const busy = schedule.busy.find(range => timeToMinutes(range.startTime) < column.end && timeToMinutes(range.endTime) > column.start);
                      const past = bookingStartInstant(date, time).getTime() <= now.getTime();
                      const free = findCoveringInterval(schedule.intervals, time, column.end - column.start);
                      const label = paused ? 'Tạm ngưng' : maintenance ? 'Bảo trì' : busy?.kind === 'BOOKED' ? 'Đã đặt' : busy ? 'Khóa' : past ? 'Đã qua' : free ? 'Trống' : 'Không mở bán';
                      const available = label === 'Trống';
                      return <TableCell key={column.start} className="p-1.5 align-middle">
                        <button type="button" disabled={!available} onClick={() => onSelect(schedule.id, time)}
                          aria-label={`${schedule.name}, ${time} – ${minutesToLabel(column.end)}: ${label}`}
                          aria-pressed={available ? selectedCourt === schedule.id && selectedStart === time : undefined}
                          className={cn('min-h-11 w-full rounded-lg px-1 text-xs font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default',
                            available ? 'bg-success-bg text-success hover:ring-2 hover:ring-primary/40 aria-pressed:ring-2 aria-pressed:ring-primary' : label === 'Đã đặt' ? 'bg-danger-bg text-danger' : label === 'Khóa' || maintenance ? 'bg-caution-bg text-caution' : 'bg-muted text-muted-foreground')}>
                          {label}
                        </button>
                      </TableCell>;
                    })}
                  </tr>;
                })}</tbody>
              </Table>
            </div>
          </>}
  </section>;
}
