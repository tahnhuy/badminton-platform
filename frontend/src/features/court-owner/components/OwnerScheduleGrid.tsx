import { useState } from 'react';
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
export function OwnerScheduleGrid({ schedule, detail, opening, active = true }: { schedule: Schedule; detail: (id: number) => void; opening?: string; active?: boolean }) {
  const [zoom, setZoom] = useState(TIMELINE_DEFAULT_ZOOM);
  const now = useNow();
  const nowMinute = vnMinutes(now);
  const today = todayIso();
  const start = 0;
  const end = 1440;
  const region = useScheduleViewport({ date: schedule.date, today, nowMinute, start, end, zoom, ready: true, active, scope: String(schedule.facilityId), opening: minutes(opening ?? '00:00') });
  const trackStyle = { width: TIMELINE_COURT_WIDTH + (end - start) * zoom };
  return <div className="flex min-w-0 flex-col gap-4">
    <ScheduleLegend />
    <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs text-muted-foreground">Toàn bộ 24 giờ trong ngày. Cuộn ngang để xem giờ, cuộn dọc để xem sân. Chọn lịch đã đặt để xem chi tiết.</p><ScheduleZoom zoom={zoom} onChange={setZoom} /></div>
    <div ref={region} role="region" aria-label="Lịch sân 24 giờ" tabIndex={0} className="max-h-[min(60svh,36rem)] max-w-full overflow-auto overscroll-contain rounded-2xl border border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <div style={trackStyle}>
        <ScheduleTimeAxis start={start} end={end} zoom={zoom} />
        {schedule.courts.map(court => <div key={court.courtId} className="flex border-b border-border last:border-b-0">
          <ScheduleCourtLabel><span>{court.courtName}</span><span className="text-xs font-normal text-muted-foreground">{labels[court.status] ?? court.status}</span></ScheduleCourtLabel>
          <div role="group" aria-label={court.courtName} className="relative h-20 flex-1 bg-muted">
            {court.slots.map((slot, index) => {
              const from = minutes(slot.startTime);
              const to = minutes(slot.endTime);
              const state = slot.state in TIMELINE_TONES ? slot.state as keyof typeof TIMELINE_TONES : 'UNAVAILABLE';
              const label = `${court.courtName}, ${slot.startTime.slice(0, 5)}–${slot.endTime.slice(0, 5)}, ${labels[state]}`;
              const info = slot.state === 'UNAVAILABLE' ? slot.unavailableReasons?.map(reason => labels[reason] ?? reason).join(' · ') : slot.reason;
              const blockStyle = timelinePosition(start, end, from, to);
              const classes = cn('absolute inset-y-2 flex items-center justify-center overflow-hidden rounded text-xs', TIMELINE_TONES[state]);
              return slot.bookingId ? <button key={index} type="button" onClick={() => detail(slot.bookingId!)} aria-label={`${label}, xem chi tiết lịch đặt`} title={`${label}${info ? ` · ${info}` : ''}`}
                className={cn(classes, 'outline-none hover:ring-2 hover:ring-primary/40 focus-visible:ring-2 focus-visible:ring-ring')} style={blockStyle}>{slot.bookingKind === 'TOURNAMENT' ? 'Giải đấu' : stateLabels[state]}</button>
                : <div key={index} role="img" aria-label={label} title={`${label}${info ? ` · ${info}` : ''}`} className={classes} style={blockStyle}>{stateLabels[state]}</div>;
            })}
            <ScheduleGuides start={start} end={end} nowMinute={nowMinute} isToday={schedule.date === today} />
          </div>
        </div>)}
        {!schedule.courts.length && <p className="p-6 text-sm text-muted-foreground">Chưa có sân để hiển thị.</p>}
      </div>
    </div>
  </div>;
}
