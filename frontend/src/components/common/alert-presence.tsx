import type { ReactNode } from 'react';
import { AnimatePresence, domAnimation, LazyMotion, m, useReducedMotion } from 'motion/react';

const EASE = [0.2, 0.8, 0.2, 1] as const;

/**
 * Animates a form banner in and out: it opens its height, fades and slides down when `children` appear,
 * and collapses when they go away, so the fields below move smoothly instead of jumping. Pass a
 * `presenceKey` (for example the message) to replay the entrance when the content changes. With reduced
 * motion the banner simply appears and disappears.
 */
export function AlertPresence({ children, presenceKey = 'alert' }: { children: ReactNode; presenceKey?: string }) {
  const reduce = useReducedMotion();
  return <LazyMotion features={domAnimation} strict>
    <AnimatePresence initial={false}>
      {children ? <m.div key={presenceKey} className="overflow-hidden"
        initial={reduce ? false : { opacity: 0, height: 0, y: -6 }}
        animate={{ opacity: 1, height: 'auto', y: 0, transition: { duration: reduce ? 0 : 0.26, ease: EASE } }}
        exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, height: 0, y: -4, transition: { duration: 0.18, ease: EASE } }}>
        {children}
      </m.div> : null}
    </AnimatePresence>
  </LazyMotion>;
}
