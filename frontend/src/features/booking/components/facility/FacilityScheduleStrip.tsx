import { useEffect, useMemo, useRef, useState } from 'react';
import { ScheduleCourtLabel, ScheduleGuides, ScheduleLegend, ScheduleTimeAxis, ScheduleZoom } from '@/components/schedule/ScheduleTimeline';
import { TIMELINE_COURT_WIDTH, TIMELINE_DEFAULT_ZOOM, TIMELINE_TONES, timelinePosition } from '@/components/schedule/timeline';
import { useScheduleViewport } from '@/components/schedule/useScheduleViewport';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { bookingDurationPolicy, resolveWindow } from '../../utils/quickBook';
import { resizeTimelineWindow, useTimelineGesture } from '../../hooks/useTimelineGesture';
import { vnMinutes } from '../../utils/courtDayStatus';
import { cn } from '@/shared/utils/cn';
import type { FacilityAvailability, FacilityCourt } from '../../types/booking';
import { minutesToLabel, timeToMinutes } from '../../utils/booking';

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
  durationMinutes: number;
  onDateChange: (date: string) => void;
  onRetry: () => void;
  onSelect: (courtId: number, startTime: string, durationMinutes: number) => void;
}

/** Fixed minute scale; occupancy and the selected booking window are independent layers. */
export function FacilityScheduleStrip({ date, today, now, courts, data, loading, failed, selectedCourt, selectedStart, durationMinutes, onDateChange, onRetry, onSelect }: Props) {
  const [zoom, setZoom] = useState(TIMELINE_DEFAULT_ZOOM);
  const [message, setMessage] = useState('');
  const selectedRef = useRef<HTMLDivElement>(null);
  const start = timeToMinutes(data?.openingTime ?? '00:00');
  const end = timeToMinutes(data?.closingTime ?? '00:00');
  const nowMinute = vnMinutes(now);
  const availabilityMinute = Math.floor(now.getTime() / 60_000);
  const span = Math.max(1, end - start);
  const step = data?.slotStepMinutes ?? 0;
  const policy = useMemo(() => bookingDurationPolicy(data), [data]);
  const initialDuration = policy?.minDurationMinutes ?? 0;
  const slots = useMemo(() => {
    const minutes: number[] = [];
    if (step <= 0) return minutes;
    for (let minute = Math.ceil(start / step) * step; minute < end; minute += step) minutes.push(minute);
    return minutes;
  }, [start, end, step]);
  // Occupancy is stable during pointer gestures; only the draft window needs revalidation.
  const slotStates = useMemo(() => new Map((data?.courts ?? []).map(schedule => {
    const detail = courts.find(court => court.id === schedule.id);
    return [schedule.id, new Map(slots.map(minute => [minute,
      resolveWindow(schedule, date, minutesToLabel(minute), initialDuration, new Date(availabilityMinute * 60_000), policy, step, detail),
    ]))];
  })), [data, courts, slots, date, availabilityMinute, step, initialDuration, policy]);
  const trackStyle = { width: TIMELINE_COURT_WIDTH + span * zoom };
  const position = (from: number, to: number) => timelinePosition(start, end, from, to);
  const commitWindow = (courtId: number, from: number, to: number) => {
    const schedule = data?.courts.find(court => court.id === courtId);
    const detail = courts.find(court => court.id === courtId);
    const time = minutesToLabel(from);
    const result = resolveWindow(schedule, date, time, to - from, now, policy, step, detail);
    if (result.valid) { setMessage(''); onSelect(courtId, time, to - from); }
    else setMessage(`${schedule?.name ?? 'Sân'}, ${time}–${minutesToLabel(to)}: ${result.reason}`);
  };
  const gesture = useTimelineGesture({ date, start, end, step, policy,
    selection: selectedCourt && selectedStart ? { courtId: selectedCourt, start: timeToMinutes(selectedStart), end: timeToMinutes(selectedStart) + durationMinutes } : null,
    onCommit: window => commitWindow(window.courtId, window.start, window.end),
  });
  const ready = !loading && !failed && Boolean(policy && step > 0 && data?.courts.length);
  const viewport = useScheduleViewport({ date, today, nowMinute, start, end, zoom, ready, scope: 'player' });
  useEffect(() => {
    const overlay = selectedRef.current;
    const region = viewport.current;
    if (!overlay || !region) return;
    const box = overlay.getBoundingClientRect();
    const view = region.getBoundingClientRect();
    if (box.left < view.left + 96 || box.right > view.right) region.scrollLeft += box.left - view.left - 112;
  }, [selectedCourt, selectedStart, durationMinutes, zoom, loading]);
  return <section id="lich-san" aria-labelledby="facility-schedule-title" className="flex min-w-0 scroll-mt-32 flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 id="facility-schedule-title" className="text-lg font-bold">{date === today ? 'Lịch sân hôm nay' : 'Lịch sân theo ngày'}</h2>
      <div className="flex min-w-0 items-center gap-2"><Label htmlFor="schedule-date">Ngày xem lịch</Label><Input id="schedule-date" className="w-40" type="date" min={today} value={date} onChange={event => { if (event.target.value) onDateChange(event.target.value); }} /></div>
    </div>
    <ScheduleLegend />
    {loading ? <div role="status"><span className="sr-only">Đang tải lịch sân…</span><Skeleton className="h-40 w-full" /></div>
      : failed || (data && (!policy || step <= 0)) ? <div role="alert"><p>{failed ? 'Không tải được lịch sân. Thông tin cơ sở vẫn có thể xem bình thường.' : 'Chưa tải được giới hạn đặt sân. Vui lòng tải lại lịch.'}</p><Button variant="outline" onClick={onRetry}>Tải lại lịch</Button></div>
        : !data?.courts.length ? <p>Chưa có lịch sân cho ngày này.</p>
          : <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p id="timeline-help" className="text-xs text-muted-foreground">Click để chọn {initialDuration} phút. Kéo trên lịch để chọn khoảng giờ; kéo khung để di chuyển, kéo hai đầu để đổi thời lượng ({policy?.minDurationMinutes}–{policy?.maxDurationMinutes} phút). Bước {step} phút. Dùng ← → và Enter để chọn bằng bàn phím.</p>
              <ScheduleZoom zoom={zoom} onChange={setZoom} />
            </div>
            <div ref={viewport} role="region" aria-label="Bảng lịch sân" tabIndex={0} className="relative isolate max-w-full overflow-x-auto rounded-2xl border border-border focus-visible:ring-2 focus-visible:ring-ring">
              <div style={trackStyle}>
                <ScheduleTimeAxis start={start} end={end} zoom={zoom} />
                {data.courts.map(schedule => {
                  const detail = courts.find(court => court.id === schedule.id);
                  const paused = !detail || detail.status !== 'ACTIVE';
                  const maintenance = schedule.condition === 'UNDER_MAINTENANCE' || detail?.condition === 'UNDER_MAINTENANCE';
                  const selected = selectedCourt === schedule.id && Boolean(selectedStart);
                  const result = resolveWindow(schedule, date, selectedStart, durationMinutes, now, policy, step, detail);
                  const selectedMinute = timeToMinutes(selectedStart || '00:00');
                  const preview = gesture.preview?.courtId === schedule.id ? gesture.preview : null;
                  const previewResult = preview ? resolveWindow(schedule, date, minutesToLabel(preview.start), preview.end - preview.start, now, policy, step, detail) : null;
                  const resize = (edge: 'start' | 'end', delta: number) => {
                    const next = resizeTimelineWindow({ courtId: schedule.id, start: selectedMinute, end: selectedMinute + durationMinutes }, edge,
                      (edge === 'start' ? selectedMinute : selectedMinute + durationMinutes) + delta, start, end, step, policy);
                    if (next) commitWindow(next.courtId, next.start, next.end);
                  };

                  return <div key={schedule.id} className="flex border-b border-border last:border-b-0">
                    <ScheduleCourtLabel>{schedule.name}</ScheduleCourtLabel>
                    <div role="group" aria-label={schedule.name} aria-describedby="timeline-help" className="relative h-20 flex-1 cursor-crosshair select-none bg-muted" {...gesture.handlers(schedule.id)}>
                      {!paused && !maintenance && schedule.intervals.map(interval => <div key={interval.startTime} className={cn('absolute inset-y-2 overflow-hidden rounded text-center text-xs', TIMELINE_TONES.FREE)} style={position(timeToMinutes(interval.startTime), timeToMinutes(interval.endTime))}><span className="leading-16">Trống</span></div>)}
                      {schedule.busy.map((busy, index) => <div key={index} title={`${busy.startTime}–${busy.endTime}`} className={cn('absolute inset-y-2 overflow-hidden rounded text-center text-xs leading-16', busy.kind === 'BOOKED' ? TIMELINE_TONES.BOOKED : TIMELINE_TONES.BLOCKED)} style={position(timeToMinutes(busy.startTime), timeToMinutes(busy.endTime))}>{busy.kind === 'BOOKED' ? 'Đã đặt' : 'Khóa'}</div>)}
                      {(paused || maintenance) && <div className="absolute inset-0 bg-muted text-center text-xs leading-20 text-muted-foreground">{paused ? 'Tạm ngưng' : 'Bảo trì'}</div>}
                      <ScheduleGuides start={start} end={end} nowMinute={nowMinute} isToday={date === today} />
                      {slots.map((minute, index) => {
                        const time = minutesToLabel(minute);
                        const window = slotStates.get(schedule.id)!.get(minute)!;
                        const label = paused ? 'Tạm ngưng' : maintenance ? 'Bảo trì' : window.valid ? 'Trống' : window.reason;
                        return <button data-timeline-slot key={minute} type="button" tabIndex={index === (selected ? Math.max(0, Math.min(slots.length - 1, Math.round((selectedMinute - slots[0]) / step))) : 0) ? 0 : -1} aria-disabled={!window.valid} aria-pressed={selected && time === selectedStart}
                          aria-label={`${schedule.name}, ${time} – ${minutesToLabel(minute + initialDuration)}: ${label}`}
                          className="absolute inset-y-0 z-20 cursor-crosshair outline-none focus-visible:bg-primary/20 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                          style={position(minute, minute + step)} onClick={event => { if (event.detail === 0) commitWindow(schedule.id, minute, minute + initialDuration); }}
                          onKeyDown={event => { const delta = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0; if (delta) { event.preventDefault(); const buttons = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[data-timeline-slot]'); buttons?.[Math.max(0, Math.min(slots.length - 1, index + delta))]?.focus(); } }} />;
                      })}
                      {selected && <div ref={selectedRef} role="status" className={cn('absolute inset-y-1 z-20 flex touch-none items-center justify-center rounded-md border-2 text-xs font-bold', result.valid ? 'border-primary bg-primary/15 text-primary' : 'border-danger bg-danger/15 text-danger')} style={position(selectedMinute, selectedMinute + durationMinutes)}>
                        <button type="button" data-timeline-handle="move" aria-label={`Di chuyển khung ${schedule.name}, ${selectedStart}–${minutesToLabel(selectedMinute + durationMinutes)}`} className="absolute inset-0 cursor-grab rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
                          onKeyDown={event => { if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); const delta = event.key === 'ArrowRight' ? step : -step; commitWindow(schedule.id, selectedMinute + delta, selectedMinute + durationMinutes + delta); } }} />
                        <span className="pointer-events-none relative overflow-hidden whitespace-nowrap bg-card/90 px-1">{selectedStart}–{minutesToLabel(selectedMinute + durationMinutes)}{!result.valid && ' · Không khả dụng'}</span>
                        {(['start', 'end'] as const).map(edge => <button key={edge} type="button" data-timeline-handle={edge} aria-label={`${edge === 'start' ? 'Điều chỉnh giờ bắt đầu' : 'Điều chỉnh giờ kết thúc'} ${schedule.name}`}
                          className={cn('absolute inset-y-0 z-10 flex w-4 touch-none cursor-ew-resize items-center justify-center rounded-md bg-primary/15 outline-none hover:bg-primary/30 focus-visible:ring-2 focus-visible:ring-ring', edge === 'start' ? '-left-2' : '-right-2')}
                          onKeyDown={event => { if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); resize(edge, event.key === 'ArrowRight' ? step : -step); } }}><span aria-hidden="true" className="h-5 w-1 rounded-full bg-primary" /></button>)}
                      </div>}
                      {preview && <div data-timeline-preview aria-hidden="true" className={cn('pointer-events-none absolute inset-y-1 z-20 flex items-center justify-center rounded-md border-2 border-dashed text-xs font-bold shadow-sm', previewResult?.valid ? 'border-primary bg-primary/20 text-primary' : 'border-danger bg-danger/20 text-danger')} style={position(preview.start, preview.end)}>
                        <span className="whitespace-nowrap rounded-md bg-card/95 px-2 py-1">{minutesToLabel(preview.start)}–{minutesToLabel(preview.end)} · {preview.end - preview.start} phút</span>
                      </div>}

                    </div>
                  </div>;
                })}
              </div>
            </div>
            <p role="status" aria-live="polite" className="text-xs text-danger">{message}</p>
          </>}
  </section>;
}
