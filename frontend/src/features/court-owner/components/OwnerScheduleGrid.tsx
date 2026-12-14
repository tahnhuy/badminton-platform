import { LockedSlotPopover } from './LockedSlotPopover';
import { minuteClock, selectionPrice, type OwnerBookingSelection } from '../utils/booking-selection';
import { useRef, useState } from 'react';
import { ScheduleCourtLabel, ScheduleGuides, ScheduleLegend, ScheduleTimeAxis, ScheduleZoom } from '@/components/schedule/ScheduleTimeline';
import { TIMELINE_COURT_WIDTH, TIMELINE_DEFAULT_ZOOM, TIMELINE_TONES, timelinePosition } from '@/components/schedule/timeline';
import { useScheduleViewport } from '@/components/schedule/useScheduleViewport';
import { cn } from '@/shared/utils/cn';
import { useNow } from '../../booking/hooks/useNow';
import { todayIso } from '../../booking/utils/booking';
import { vnMinutes } from '../../booking/utils/courtDayStatus';
import { labels } from '../types/labels';
import type { Schedule } from '../types/owner';

const minutes = (time: string) => { const [h, m] = time.split(':').map(Number); return h * 60 + m; };
const stateLabels: Record<string, string> = { FREE: 'Trống', BOOKED: 'Đã đặt', BLOCKED: 'Khóa', UNAVAILABLE: 'Không mở bán' };

/** The owner retains the full day for supervision; its minute scale matches the player timeline. */
export function OwnerScheduleGrid({ schedule, detail, opening, active = true, onCreate, onUnlocked }: { onUnlocked?: () => void; onCreate?: (selection: OwnerBookingSelection) => void; schedule: Schedule; detail: (id: number) => void; opening?: string; active?: boolean }) {
  const [zoom, setZoom] = useState(TIMELINE_DEFAULT_ZOOM);
  const [selection, setSelection] = useState<{ courtId: number; from: number; to: number } | null>(null);
  const drag = useRef<{ courtId: number; anchor: number; x: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const step = schedule.bookingRules?.slotStepMinutes ?? 30;
  const minimum = schedule.bookingRules?.minDurationMinutes ?? 60;
  const maximum = schedule.bookingRules?.maxDurationMinutes ?? 240;
  const now = useNow();
  const nowMinute = vnMinutes(now);
  const today = todayIso();
  const start = 0;
  const end = 1440;
  const region = useScheduleViewport({ date: schedule.date, today, nowMinute, start, end, zoom, ready: true, active, scope: String(schedule.facilityId), opening: minutes(opening ?? '00:00') });
  const trackStyle = { width: TIMELINE_COURT_WIDTH + (end - start) * zoom };
  return <div className="flex min-w-0 flex-col gap-4">
    <ScheduleLegend />
    <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs text-muted-foreground">Toàn bộ 24 giờ trong ngày. Cuộn ngang để xem giờ, cuộn dọc để xem sân. Bấm giờ trống để tạo booking hoặc kéo ngang để chọn khoảng giờ trên máy tính. Chọn lịch đã đặt để xem chi tiết. Bấm khoảng đã khóa để xem lý do và mở khóa.</p><ScheduleZoom zoom={zoom} onChange={setZoom} /></div>
    <div ref={region} role="region" aria-label="Lịch sân 24 giờ" tabIndex={0} className="relative isolate max-h-[min(60svh,36rem)] max-w-full overflow-auto overscroll-contain rounded-2xl border border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <div style={trackStyle}>
        <ScheduleTimeAxis start={start} end={end} zoom={zoom} />
        {schedule.courts.map(court => <div key={court.courtId} className="flex border-b border-border last:border-b-0">
          <ScheduleCourtLabel><span>{court.courtName}</span><span className="text-xs font-normal text-muted-foreground">{labels[court.status] ?? court.status}</span></ScheduleCourtLabel>
          <div role="group" aria-label={court.courtName} className="relative h-20 flex-1 bg-muted"
            onPointerDown={event => {
              suppressClick.current = false;
              if (!onCreate || event.pointerType === 'touch' || event.button !== 0 || !(event.target as HTMLElement).closest('[data-free-slot]')) return;
              const point = Math.floor((event.clientX - event.currentTarget.getBoundingClientRect().left) / zoom / step) * step;
              drag.current = { courtId: court.courtId, anchor: point, x: event.clientX, moved: false };
            }}
            onPointerMove={event => {
              const current = drag.current;
              if (!current || current.courtId !== court.courtId) return;
              if (Math.abs(event.clientX - current.x) < 4 && !current.moved) return;
              current.moved = true;
              event.currentTarget.setPointerCapture(event.pointerId);
              const point = Math.max(0, Math.min(1440 - step, Math.floor((event.clientX - event.currentTarget.getBoundingClientRect().left) / zoom / step) * step));
              setSelection({ courtId: court.courtId, from: Math.min(point, current.anchor), to: Math.max(point, current.anchor) + step });
            }}
            onPointerCancel={() => { drag.current = null; setSelection(null); }}
            onPointerUp={event => {
              const current = drag.current;
              drag.current = null;
              if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
              if (current?.moved) {
                suppressClick.current = true;
                if (selection && selection.courtId === court.courtId && selection.to - selection.from >= minimum && selection.to - selection.from <= maximum && selectionPrice(court.slots, selection.from, selection.to) !== null) {
                  onCreate?.({ courtId: court.courtId, startTime: minuteClock(selection.from), durationMinutes: selection.to - selection.from });
                }
              }
              setSelection(null);
            }}>

            {court.slots.map((slot, index) => {
              const from = minutes(slot.startTime);
              const to = minutes(slot.endTime);
              const state = slot.state in TIMELINE_TONES ? slot.state as keyof typeof TIMELINE_TONES : 'UNAVAILABLE';
              const label = `${court.courtName}, ${slot.startTime.slice(0, 5)}–${slot.endTime.slice(0, 5)}, ${labels[state]}`;
              const info = slot.state === 'UNAVAILABLE' ? slot.unavailableReasons?.map(reason => labels[reason] ?? reason).join(' · ') : slot.reason;
              const blockStyle = timelinePosition(start, end, from, to);
              const classes = cn('absolute inset-y-2 flex items-center justify-center overflow-hidden rounded text-xs', TIMELINE_TONES[state]);
              if (slot.bookingId) return <button key={index} type="button" onClick={() => detail(slot.bookingId!)} aria-label={`${label}, xem chi tiết lịch đặt`} title={`${label}${info ? ` · ${info}` : ''}`}
                className={cn(classes, 'outline-none hover:ring-2 hover:ring-primary/40 focus-visible:ring-2 focus-visible:ring-ring')} style={blockStyle}>{slot.bookingKind === 'TOURNAMENT' ? 'Giải đấu' : stateLabels[state]}</button>
                ;
              if (slot.state === 'FREE' && onCreate) return <button key={index} type="button" data-free-slot aria-label={`${label}, tạo booking`} title={`${label}, tạo booking`}
                  className={cn(classes, 'select-none outline-none hover:ring-2 hover:ring-primary/40 focus-visible:ring-2 focus-visible:ring-ring')} style={blockStyle}
                  onClick={event => {
                    if (suppressClick.current) { suppressClick.current = false; return; }
                    const first = Math.ceil(from / step) * step;
                    const clickedMinute = from + (event.clientX - event.currentTarget.getBoundingClientRect().left) / zoom;
                    const selectedMinute = event.detail === 0 ? first : Math.max(first, Math.min(Math.floor(clickedMinute / step) * step, Math.ceil(to / step) * step - step));
                    onCreate?.({ courtId: court.courtId, startTime: minuteClock(selectedMinute), durationMinutes: minimum });
                  }}>{stateLabels[state]}</button>
               ;
              if (slot.state === 'BLOCKED' && slot.blockId) return <LockedSlotPopover key={index} courtId={court.courtId} courtName={court.courtName} date={schedule.date} slot={slot}
                    segments={court.slots.filter(item => item.blockId === slot.blockId)} onUnlocked={onUnlocked}>
                    <button type="button" aria-label={`${label}, xem thông tin khóa sân`} title={`${label}${info ? ` · ${info}` : ''}`}
                      className={cn(classes, 'outline-none hover:ring-2 hover:ring-primary/40 focus-visible:ring-2 focus-visible:ring-ring')} style={blockStyle}>{stateLabels[state]}</button>
                  </LockedSlotPopover>
               ;
              return <div key={index} role="img" aria-label={label} title={`${label}${info ? ` · ${info}` : ''}`} className={classes} style={blockStyle}>{stateLabels[state]}</div>;
            })}
            {selection?.courtId === court.courtId && <div aria-live="polite" className={cn('pointer-events-none absolute inset-y-1 z-20 flex items-center justify-center rounded border-2 text-xs font-semibold', selectionPrice(court.slots, selection.from, selection.to) === null || selection.to - selection.from < minimum || selection.to - selection.from > maximum ? 'border-destructive bg-destructive/20' : 'border-primary bg-primary/20')}
              style={timelinePosition(start, end, selection.from, selection.to)}>{minuteClock(selection.from)}–{minuteClock(selection.to)}</div>}
            <ScheduleGuides start={start} end={end} nowMinute={nowMinute} isToday={schedule.date === today} />
          </div>
        </div>)}
        {!schedule.courts.length && <p className="p-6 text-sm text-muted-foreground">Chưa có sân để hiển thị.</p>}
      </div>
    </div>
  </div>;
}
