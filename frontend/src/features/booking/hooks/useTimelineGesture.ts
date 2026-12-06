import { useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import type { BookingDurationPolicy } from '../types/booking';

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
  policyKey: string;
}

/** Keep the fixed edge while respecting both server bounds and the start-time grid. */
export function resizeTimelineWindow(window: TimelineWindow, edge: 'start' | 'end', minute: number, start: number, end: number, step: number, policy: BookingDurationPolicy | null): TimelineWindow | null {
  if (!policy || step <= 0) return null;
  if (edge === 'end') {
    const min = window.start + Math.ceil(policy.minDurationMinutes / step) * step;
    const max = window.start + Math.floor(Math.min(end - window.start, policy.maxDurationMinutes) / step) * step;
    const snapped = window.start + Math.round((minute - window.start) / step) * step;
    return min <= max ? { ...window, end: Math.max(min, Math.min(max, snapped)) } : null;
  }
  const min = Math.ceil(Math.max(start, window.end - policy.maxDurationMinutes) / step) * step;
  const max = Math.floor((window.end - policy.minDurationMinutes) / step) * step;
  return min <= max ? { ...window, start: Math.max(min, Math.min(max, minute)) } : null;
}

function createTimelineWindow(courtId: number, anchor: number, minute: number, start: number, end: number, step: number, policy: BookingDurationPolicy): TimelineWindow | null {
  if (minute < anchor) return resizeTimelineWindow({ courtId, start: minute, end: anchor }, 'start', minute, start, end, step, policy);
  return resizeTimelineWindow({ courtId, start: anchor, end: minute }, 'end', minute, start, end, step, policy);
}

/** Drafts are local while dragging; releasing commits one complete window. */
export function useTimelineGesture({ date, start, end, step, policy, selection, onCommit }: {
  date: string; start: number; end: number; step: number;
  policy: BookingDurationPolicy | null;
  selection: TimelineWindow | null;
  onCommit: (window: TimelineWindow) => void;
}) {
  const [preview, setPreview] = useState<(TimelineWindow & { date: string }) | null>(null);
  const gesture = useRef<Gesture | null>(null);
  const policyKey = `${step}:${policy?.minDurationMinutes}:${policy?.maxDurationMinutes}`;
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
      if (event.button !== 0 || !event.isPrimary || !policy || step <= 0) return;
      const handle = (event.target as HTMLElement).closest<HTMLElement>('[data-timeline-handle]');
      const mode = (handle?.dataset.timelineHandle ?? 'create') as Mode;
      const anchor = minuteAt(event);
      const original = mode !== 'create' && selection?.courtId === courtId ? selection : createTimelineWindow(courtId, anchor, anchor, start, end, step, policy);
      if (!original) return;
      gesture.current = { date, pointerId: event.pointerId, courtId, anchor, original, draft: original, mode, x: event.clientX, moved: false, policyKey };
      show(original);
      // Empty space on touch devices keeps native horizontal scrolling.
      if (event.pointerType !== 'touch' || mode !== 'create') event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerMove: (event: PointerEvent<HTMLDivElement>) => {
      const active = gesture.current;
      if (!active) return;
      if (active.date !== date || active.policyKey !== policyKey || !policy || active.pointerId !== event.pointerId || active.courtId !== courtId) return;
      if (event.pointerType === 'touch' && active.mode === 'create') return;
      if (!active.moved && Math.abs(event.clientX - active.x) < 4) return;
      active.moved = true;
      const minute = minuteAt(event, true);
      const original = active.original;
      let next: TimelineWindow | null = original;
      if (active.mode === 'create') next = createTimelineWindow(courtId, active.anchor, minute, start, end, step, policy);
      if (active.mode === 'move') {
        const length = original.end - original.start;
        const from = Math.max(Math.ceil(start / step) * step, Math.min(Math.floor((end - length) / step) * step, original.start + snap(minute - active.anchor)));
        next = { courtId, start: from, end: from + length };
      }
      if (active.mode === 'start' || active.mode === 'end') next = resizeTimelineWindow(original, active.mode, minute, start, end, step, policy);
      if (!next) return;
      active.draft = next;
      show(next);
    },
    onPointerUp: (event: PointerEvent<HTMLDivElement>) => {
      const active = gesture.current;
      if (!active || active.pointerId !== event.pointerId) return;
      cancel();
      if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
      if (active.date === date && active.policyKey === policyKey && (active.mode === 'create' || active.moved)) onCommit(active.draft);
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
