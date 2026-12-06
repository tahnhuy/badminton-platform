import { useLayoutEffect, useRef } from 'react';

/** Initialize once per facility/day/DOM node; polling and clocks preserve manual scrolling. */
export function useScheduleViewport({ date, today, nowMinute, start, end, zoom, ready, scope, active = true, opening = start }: {
  date: string; today: string; nowMinute: number; start: number; end: number; zoom: number;
  ready: boolean; scope: string; active?: boolean; opening?: number;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const initial = useRef<{ node: HTMLDivElement; date: string; scope: string } | null>(null);
  useLayoutEffect(() => {
    const region = viewport.current;
    if (!ready || !active || !region) return;
    if (initial.current?.node === region && initial.current.date === date && initial.current.scope === scope) return;
    initial.current = { node: region, date, scope };
    const minute = Math.max(start, Math.min(end, date === today ? Math.max(opening, nowMinute) : opening));
    region.scrollLeft = (minute - start) * zoom;
  }, [ready, active, date, today, start, end, opening, nowMinute, zoom, scope]);
  return viewport;
}
