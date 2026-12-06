export const TIMELINE_COURT_WIDTH = 96;
export const TIMELINE_DEFAULT_ZOOM = 2;
export const TIMELINE_TONES = {
  FREE: 'bg-success-bg text-success',
  BOOKED: 'bg-danger-bg text-danger',
  BLOCKED: 'bg-caution-bg text-caution',
  UNAVAILABLE: 'bg-muted text-muted-foreground',
};
export const timelineClock = (minute: number) => `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`;
export const timelinePosition = (start: number, end: number, from: number, to: number) => ({
  left: `${(Math.max(start, from) - start) / Math.max(1, end - start) * 100}%`,
  width: `${Math.max(0, Math.min(end, to) - Math.max(start, from)) / Math.max(1, end - start) * 100}%`,
});
