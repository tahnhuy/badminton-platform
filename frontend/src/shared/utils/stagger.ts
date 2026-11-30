/**
 * Staggered reveal of a list that just arrived: each item rises in 60 ms after the previous one
 * (`motion-safe:animate-rise` + a delay class), capped so a long page does not wait. Pass the index within
 * the batch that arrived (e.g. `index % pageSize`), so "load more" staggers only the new items.
 */
const DELAYS = ['', '[animation-delay:60ms]', '[animation-delay:120ms]', '[animation-delay:180ms]', '[animation-delay:240ms]', '[animation-delay:300ms]'];

export function staggerClass(index: number): string {
  return `motion-safe:animate-rise ${DELAYS[Math.min(Math.max(index, 0), DELAYS.length - 1)]}`.trim();
}
