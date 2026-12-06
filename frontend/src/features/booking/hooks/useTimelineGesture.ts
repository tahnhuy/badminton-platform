import { useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';

export interface TimelineWindow { courtId: number; start: number; end: number }
type Mode = 'create' | 'move' | 'start' | 'end';
interface Gesture {
  date: string;
  pointerId: number;
  courtId: number;
  anchor: number;
  original: TimelineWindow;
  draft: TimelineWindow;
  mode: Mode;
  x: number;
  moved: boolean;
}

/** Drafts are local while dragging; releasing commits one complete window. */
export function useTimelineGesture({ date, start, end, step, selection, onCommit }: {
  date: string; start: number; end: number; step: number;
  selection: TimelineWindow | null;
  onCommit: (window: TimelineWindow) => void;
}) {
  const [preview, setPreview] = useState<(TimelineWindow & { date: string }) | null>(null);
  const gesture = useRef<Gesture | null>(null);
  const snap = (minute: number) => Math.round(minute / step) * step;
  const minuteAt = (event: PointerEvent<HTMLElement>, nearest = false) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const minute = start + (event.clientX - rect.left) / rect.width * (end - start);
    return Math.max(Math.ceil(start / step) * step, Math.min(Math.floor(end / step) * step, nearest ? snap(minute) : Math.floor(minute / step) * step));
  };
  const show = (window: TimelineWindow) => setPreview(current =>
    current?.date === date && current.courtId === window.courtId && current.start === window.start && current.end === window.end
      ? current : { ...window, date });
  const cancel = () => { gesture.current = null; setPreview(null); };
  const handlers = (courtId: number) => ({
    onPointerDown: (event: PointerEvent<HTMLDivElement>) => {
      if (event.button !== 0 || !event.isPrimary) return;
      const handle = (event.target as HTMLElement).closest<HTMLElement>('[data-timeline-handle]');
      const mode = (handle?.dataset.timelineHandle ?? 'create') as Mode;
      const anchor = minuteAt(event);
      const original = mode !== 'create' && selection?.courtId === courtId ? selection : { courtId, start: anchor, end: anchor + 60 };
      gesture.current = { date, pointerId: event.pointerId, courtId, anchor, original, draft: original, mode, x: event.clientX, moved: false };
      show(original);
      // Empty space on touch devices keeps native horizontal scrolling.
      if (event.pointerType !== 'touch' || mode !== 'create') event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerMove: (event: PointerEvent<HTMLDivElement>) => {
      const active = gesture.current;
      if (!active) return;
      if (active.date !== date || active.pointerId !== event.pointerId || active.courtId !== courtId) return;
      if (event.pointerType === 'touch' && active.mode === 'create') return;
      if (!active.moved && Math.abs(event.clientX - active.x) < 4) return;
      active.moved = true;
      const minute = minuteAt(event, true);
      const original = active.original;
      let next = original;
      if (active.mode === 'create') next = { courtId, start: Math.min(active.anchor, minute), end: minute === active.anchor ? active.anchor + step : Math.max(active.anchor, minute) };
      if (active.mode === 'move') {
        const length = original.end - original.start;
        const from = Math.max(Math.ceil(start / step) * step, Math.min(Math.floor((end - length) / step) * step, original.start + snap(minute - active.anchor)));
        next = { courtId, start: from, end: from + length };
      }
      if (active.mode === 'start') next = { ...original, start: Math.max(Math.ceil(start / step) * step, Math.min(original.end - step, minute)) };
      if (active.mode === 'end') next = { ...original, end: Math.max(original.start + step, Math.min(Math.floor(end / step) * step, minute)) };
      active.draft = next;
      show(next);
    },
    onPointerUp: (event: PointerEvent<HTMLDivElement>) => {
      const active = gesture.current;
      if (!active || active.pointerId !== event.pointerId) return;
      cancel();
      if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
      if (active.date === date && (active.mode === 'create' || active.moved)) onCommit(active.draft);
    },
    onPointerCancel: cancel,
    onLostPointerCapture: cancel,
    onPointerLeave: (event: PointerEvent<HTMLDivElement>) => {
      if (event.pointerType === 'touch' && gesture.current?.mode === 'create') cancel();
    },
    onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => { if (event.key === 'Escape') { event.preventDefault(); cancel(); } },
  });
  return { preview: preview?.date === date ? preview : null, handlers, cancel };
}
