import type { ReactNode } from 'react';
import { m } from 'motion/react';
import { cn } from '@/shared/utils/cn';
import { EASE } from './landing-ui';

/**
 * Accent words of the section headings ("ra sân", "bậc nào?"): a court line draws under them the first
 * time the heading scrolls into view. Static under reduced motion. `tone` follows the surface.
 */
export function Accent({ children, reduce, tone = 'light' }: { children: ReactNode; reduce: boolean; tone?: 'light' | 'dark' }) {
  return <span className={cn('relative inline-block whitespace-nowrap', tone === 'dark' ? 'text-brand-lime' : 'text-primary')}>
    {children}
    <svg aria-hidden="true" viewBox="0 0 100 10" preserveAspectRatio="none" className="pointer-events-none absolute -bottom-[0.14em] left-0 h-[0.2em] w-full overflow-visible">
      <m.path d="M1 7C28 2.5 64 2.5 99 5.5" fill="none" strokeWidth={3} strokeLinecap="round" vectorEffect="non-scaling-stroke"
        className={tone === 'dark' ? 'stroke-brand-lime/60' : 'stroke-brand-lime-deep'}
        {...(reduce ? {} : {
          initial: { pathLength: 0 }, whileInView: { pathLength: 1 },
          viewport: { once: true, amount: 0.8 }, transition: { duration: 0.7, delay: 0.25, ease: EASE },
        })} />
    </svg>
  </span>;
}
