import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/shared/utils/cn';

import { TIMELINE_TONES, timelineClock, timelinePosition } from './timeline';

const ticksFor = (start: number, end: number) => {
  const ticks: number[] = [];
  for (let minute = Math.ceil(start / 30) * 30; minute <= end; minute += 30) ticks.push(minute);
  return ticks;
};

export function ScheduleLegend() {
  return <ul aria-label="Chú thích lịch sân" className="flex flex-wrap gap-3 text-xs text-muted-foreground">
    {([['Trống', 'FREE'], ['Đã đặt', 'BOOKED'], ['Khóa', 'BLOCKED'], ['Đã qua / ngoài giờ mở bán', 'UNAVAILABLE']] as const).map(([label, state]) => <li key={state} className="flex items-center gap-1.5"><span aria-hidden="true" className={cn('size-3 rounded-md border', TIMELINE_TONES[state])} />{label}</li>)}
  </ul>;
}

export function ScheduleZoom({ zoom, onChange }: { zoom: number; onChange: (zoom: number) => void }) {
  return <div className="flex gap-2" aria-label="Thu phóng lịch"><Button type="button" variant="outline" disabled={zoom <= 1} onClick={() => onChange(zoom - 1)}>Thu nhỏ</Button><Button type="button" variant="outline" disabled={zoom >= 4} onClick={() => onChange(zoom + 1)}>Phóng to</Button></div>;
}

export function ScheduleCourtLabel({ children }: { children: ReactNode }) {
  return <div className="sticky left-0 z-30 flex w-24 shrink-0 flex-col justify-center break-words bg-card p-2 text-sm font-semibold">{children}</div>;
}

export function ScheduleTimeAxis({ start, end, zoom }: { start: number; end: number; zoom: number }) {
  return <div className="sticky top-0 z-40 flex h-10 border-b border-border bg-card"><ScheduleCourtLabel>Sân</ScheduleCourtLabel><div className="relative flex-1">
    {ticksFor(start, end).map(minute => {
      const style = { left: `${(minute - start) / Math.max(1, end - start) * 100}%` };
      return <div key={minute} data-timeline-tick={minute} className="absolute inset-y-0 border-l border-border" style={style}>{(minute % 60 === 0 || zoom >= 3) && <span className={cn('absolute top-1/2 z-10 -translate-y-1/2 whitespace-nowrap bg-card px-2 text-xs tabular-nums', minute === start ? 'left-0' : minute === end ? 'right-0' : '-translate-x-1/2')}>{timelineClock(minute)}</span>}</div>;
    })}
  </div></div>;
}

/** Decoration never intercepts booking, selection or drag targets. */
export function ScheduleGuides({ start, end, nowMinute, isToday }: { start: number; end: number; nowMinute: number; isToday: boolean }) {
  const nowStyle = { left: `${(nowMinute - start) / Math.max(1, end - start) * 100}%` };
  return <>
    {isToday && <><div className="pointer-events-none absolute inset-y-0 bg-muted/80" style={timelinePosition(start, end, start, nowMinute)} />{nowMinute >= start && nowMinute <= end && <div className="pointer-events-none absolute inset-y-0 z-10 border-l-2 border-danger" style={nowStyle} title="Bây giờ" />}</>}
    {ticksFor(start, end).map(minute => {
      const style = { left: `${(minute - start) / Math.max(1, end - start) * 100}%` };
      return <div key={minute} className="pointer-events-none absolute inset-y-0 border-l border-border/50" style={style} />;
    })}
  </>;
}

