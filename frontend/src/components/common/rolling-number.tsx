import { useState } from 'react';
import { AnimatePresence, domAnimation, LazyMotion, m, MotionConfig } from 'motion/react';

/**
 * A number that rolls when it changes: up when it grows, down when it shrinks (motion/react, plain swap under
 * reduced motion). Screen readers get the plain value; the rolling digits are hidden from them.
 */
export function RollingNumber({ value }: { value: number }) {
  const [previous, setPrevious] = useState(value);
  const [direction, setDirection] = useState(1);
  if (value !== previous) { setPrevious(value); setDirection(value > previous ? 1 : -1); }

  return <LazyMotion features={domAnimation} strict><MotionConfig reducedMotion="user">
    <span className="relative inline-flex overflow-hidden tabular-nums">
      <span className="sr-only">{value}</span>
      <AnimatePresence mode="popLayout" initial={false} custom={direction}>
        <m.span key={value} aria-hidden="true" custom={direction} className="inline-block"
          variants={{ enter: (d: number) => ({ y: d * 12, opacity: 0 }), center: { y: 0, opacity: 1 }, exit: (d: number) => ({ y: d * -12, opacity: 0 }) }}
          initial="enter" animate="center" exit="exit" transition={{ type: 'spring', stiffness: 500, damping: 32 }}>{value}</m.span>
      </AnimatePresence>
    </span>
  </MotionConfig></LazyMotion>;
}
