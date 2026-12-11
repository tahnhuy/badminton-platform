import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { AnimatePresence, domAnimation, LazyMotion, m, MotionConfig, useReducedMotion, type Transition } from 'motion/react';
import { ThumbsUp } from 'lucide-react';
import { cn } from '@/shared/utils/cn';
import { REACTIONS, type ReactionType } from './reactions';

const OPEN_DELAY_MS = 250;
const CLOSE_DELAY_MS = 300;
const LONG_PRESS_MS = 500;

/* Label colour of the chosen reaction on the button (Facebook-like: like green, love red, laughs/wow/sad amber, angry orange). */
const TONE: Record<ReactionType, string> = {
  LIKE: 'text-primary', LOVE: 'text-danger', HAHA: 'text-caution', WOW: 'text-caution', SAD: 'text-caution', ANGRY: 'text-caution-hover',
};

/** Springs of the control. `pop` overshoots on purpose: the chosen emoji bounces in. */
const SPRING: Transition = { type: 'spring', stiffness: 520, damping: 26 };
const HOVER: Transition = { type: 'spring', stiffness: 600, damping: 18 };
const POP: Transition = { type: 'spring', stiffness: 520, damping: 12 };
/** Ring colour of the burst, same hue as the label. */
const RING: Record<ReactionType, string> = {
  LIKE: 'border-primary', LOVE: 'border-danger', HAHA: 'border-caution', WOW: 'border-caution', SAD: 'border-caution', ANGRY: 'border-caution-hover',
};

interface ReactionButtonProps {
  value: string | null;
  compact?: boolean;
  label?: string;
  disabled?: boolean;
  onChange: (type: ReactionType | null) => void;
}

/**
 * Facebook-style reaction control.
 * - Click / tap / Enter: like, or remove the current reaction.
 * - Hover (0.25 s) or long-press (0.5 s): a bar of six reactions floats above the button; pick one.
 * - Keyboard: ArrowUp opens the bar, ArrowLeft/Right move, Enter picks, Escape closes.
 * Motion (motion/react, transforms off under reduced motion): the bar springs up and its emojis pop in one
 * after another; the hovered emoji grows while the others shrink; a new reaction bounces in on the button
 * with a fading ring, removing it shrinks the emoji away and brings the outline thumb back.
 */
export function ReactionButton({ value, disabled, onChange, compact = false, label = "Cảm xúc bài viết" }: ReactionButtonProps) {
  const [open, setOpen] = useState(false);
  const [focusIndex, setFocusIndex] = useState<number | null>(null);
  const openTimer = useRef<number | undefined>(undefined);
  const closeTimer = useRef<number | undefined>(undefined);
  const pressTimer = useRef<number | undefined>(undefined);
  const longPressed = useRef(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const hintId = useId();
  const current = REACTIONS.find(item => item.type === value);
  const reduce = useReducedMotion();
  const [hot, setHot] = useState<number | null>(null);
  // A new reaction (not the first render) plays the ring once; adjusting state during render avoids an effect.
  const [seen, setSeen] = useState(value);
  const [burst, setBurst] = useState(0);
  if (value !== seen) { setSeen(value); if (value) setBurst(count => count + 1); }

  const clearTimers = () => { window.clearTimeout(openTimer.current); window.clearTimeout(closeTimer.current); window.clearTimeout(pressTimer.current); };
  useEffect(() => clearTimers, []);
  useEffect(() => { if (focusIndex !== null) itemRefs.current[focusIndex]?.focus(); }, [focusIndex, open]);

  const show = () => { window.clearTimeout(closeTimer.current); setOpen(true); };
  const hide = (returnFocus = false) => { clearTimers(); setOpen(false); setFocusIndex(null); setHot(null); if (returnFocus) buttonRef.current?.focus(); };
  const pick = (type: ReactionType) => { hide(true); onChange(value === type ? null : type); };

  const onEnter = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || disabled) return;
    window.clearTimeout(closeTimer.current);
    if (!open) openTimer.current = window.setTimeout(show, OPEN_DELAY_MS);
  };
  const onLeave = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    window.clearTimeout(openTimer.current);
    closeTimer.current = window.setTimeout(() => hide(), CLOSE_DELAY_MS);
  };
  const onPressStart = (event: PointerEvent) => {
    if (event.pointerType === 'mouse' || disabled) return;
    longPressed.current = false;
    pressTimer.current = window.setTimeout(() => { longPressed.current = true; show(); }, LONG_PRESS_MS);
  };
  const onPressEnd = () => window.clearTimeout(pressTimer.current);
  const onClick = () => {
    if (longPressed.current) { longPressed.current = false; return; } // the long-press opened the bar
    hide();
    onChange(value ? null : 'LIKE');
  };
  const onButtonKey = (event: KeyboardEvent) => {
    if (event.key !== 'ArrowUp' || disabled) return;
    event.preventDefault(); show();
    setFocusIndex(Math.max(0, REACTIONS.findIndex(item => item.type === value)));
  };
  const onBarKey = (event: KeyboardEvent) => {
    if (event.key === 'Escape') { event.preventDefault(); hide(true); return; }
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    setFocusIndex(index => ((index ?? 0) + step + REACTIONS.length) % REACTIONS.length);
  };

  return <LazyMotion features={domAnimation} strict><MotionConfig reducedMotion="user">
    <div className="relative" onPointerEnter={onEnter} onPointerLeave={onLeave}>
      <AnimatePresence>
        {open && <m.div key="bar" role="group" aria-label={label} onKeyDown={onBarKey} onPointerLeave={() => setHot(null)}
          initial={{ opacity: 0, y: 10, scale: 0.85 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6, scale: 0.92, transition: { duration: 0.15 } }} transition={SPRING}
          className="absolute bottom-full left-0 z-30 mb-2 flex origin-bottom-left gap-0.5 rounded-full border border-border/80 bg-card p-1.5 shadow-float">
          {REACTIONS.map((reaction, index) => <m.button key={reaction.type} ref={node => { itemRefs.current[index] = node; }} type="button"
            aria-label={reaction.label} aria-pressed={value === reaction.type} tabIndex={focusIndex === index ? 0 : -1}
            onClick={() => pick(reaction.type)} onPointerEnter={() => setHot(index)} onFocus={() => setHot(index)}
            initial={{ opacity: 0, y: 14, scale: 0.4 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ ...HOVER, delay: index * 0.03 }}
            className={cn('group/emoji relative flex size-11 items-center justify-center rounded-full text-3xl outline-none focus-visible:ring-2 focus-visible:ring-ring',
              value === reaction.type && 'bg-accent')}>
            <m.span aria-hidden="true" className="block origin-bottom" transition={HOVER}
              animate={hot === null ? { scale: 1, y: 0 } : hot === index ? { scale: 1.4, y: -8 } : { scale: 0.88, y: 0 }}>{reaction.emoji}</m.span>
            <span aria-hidden="true" className="pointer-events-none absolute -top-8 whitespace-nowrap rounded-full bg-foreground/90 px-2 py-0.5 text-2xs font-semibold text-background opacity-0 transition-opacity group-hover/emoji:opacity-100 group-focus-visible/emoji:opacity-100">{reaction.label}</span>
          </m.button>)}
        </m.div>}
      </AnimatePresence>
      <button ref={buttonRef} type="button" disabled={disabled} aria-pressed={!!current} aria-describedby={hintId}
        onClick={onClick} onKeyDown={onButtonKey} onPointerDown={onPressStart} onPointerUp={onPressEnd} onPointerCancel={onPressEnd}
        onContextMenu={event => { if (open || longPressed.current) event.preventDefault(); }}
        className={cn('inline-flex h-11 w-full select-none items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors duration-200 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 motion-safe:transition-[background-color,color,scale] motion-safe:active:scale-97',
          current ? TONE[current.type] : 'text-muted-foreground', compact && 'h-8 gap-1 px-2 text-xs')}>
        <span aria-hidden="true" className="relative flex size-6 items-center justify-center">
          <AnimatePresence mode="popLayout" initial={false}>
            {current
              ? <m.span key={current.type} className="text-lg leading-none" initial={{ scale: 0.2, opacity: 0, rotate: -20 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} exit={{ scale: 0.2, opacity: 0, transition: { duration: 0.14 } }} transition={POP}>{current.emoji}</m.span>
              : <m.span key="none" className="flex" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0, transition: { duration: 0.12 } }} transition={SPRING}><ThumbsUp className="size-5" strokeWidth={1.75} /></m.span>}
          </AnimatePresence>
          {/* Burst ring of a new reaction; keyed so each pick replays it. */}
          {!reduce && current && burst > 0 && <m.span key={burst} className={cn('pointer-events-none absolute inset-0 rounded-full border-2', RING[current.type])}
            initial={{ scale: 0.6, opacity: 0.7 }} animate={{ scale: 2.2, opacity: 0 }} transition={{ duration: 0.5, ease: 'easeOut' }} />}
        </span>
        {current?.label ?? 'Thích'}
      </button>
      <span id={hintId} className="sr-only">Rê chuột, nhấn giữ hoặc nhấn mũi tên lên để chọn cảm xúc khác.</span>
    </div>
  </MotionConfig></LazyMotion>;
}
