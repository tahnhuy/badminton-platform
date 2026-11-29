import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { ThumbsUp } from 'lucide-react';
import { cn } from '@/shared/utils/cn';
import { REACTIONS, type ReactionType } from './reactions';

const OPEN_DELAY_MS = 400;
const CLOSE_DELAY_MS = 300;
const LONG_PRESS_MS = 500;

/* Label colour of the chosen reaction on the button (Facebook-like: like green, love red, laughs/wow/sad amber, angry orange). */
const TONE: Record<ReactionType, string> = {
  LIKE: 'text-primary', LOVE: 'text-danger', HAHA: 'text-caution', WOW: 'text-caution', SAD: 'text-caution', ANGRY: 'text-caution-hover',
};

interface ReactionButtonProps {
  value: string | null;
  disabled?: boolean;
  onChange: (type: ReactionType | null) => void;
}

/**
 * Facebook-style reaction control.
 * - Click / tap / Enter: like, or remove the current reaction.
 * - Hover (0.4 s) or long-press (0.5 s): a bar of six reactions floats above the button; pick one.
 * - Keyboard: ArrowUp opens the bar, ArrowLeft/Right move, Enter picks, Escape closes.
 */
export function ReactionButton({ value, disabled, onChange }: ReactionButtonProps) {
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

  const clearTimers = () => { window.clearTimeout(openTimer.current); window.clearTimeout(closeTimer.current); window.clearTimeout(pressTimer.current); };
  useEffect(() => clearTimers, []);
  useEffect(() => { if (focusIndex !== null) itemRefs.current[focusIndex]?.focus(); }, [focusIndex, open]);

  const show = () => { window.clearTimeout(closeTimer.current); setOpen(true); };
  const hide = (returnFocus = false) => { clearTimers(); setOpen(false); setFocusIndex(null); if (returnFocus) buttonRef.current?.focus(); };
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

  return <div className="relative" onPointerEnter={onEnter} onPointerLeave={onLeave}>
    {open && <div role="group" aria-label="Cảm xúc bài viết" onKeyDown={onBarKey}
      className="absolute bottom-full left-0 z-30 mb-2 flex gap-0.5 rounded-full border border-border/80 bg-card p-1.5 shadow-float motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-90 motion-safe:slide-in-from-bottom-2 origin-bottom-left">
      {REACTIONS.map((reaction, index) => <button key={reaction.type} ref={node => { itemRefs.current[index] = node; }} type="button"
        aria-label={reaction.label} aria-pressed={value === reaction.type} tabIndex={focusIndex === index ? 0 : -1}
        onClick={() => pick(reaction.type)}
        className={cn('group/emoji relative flex size-11 items-center justify-center rounded-full text-3xl outline-none transition-transform duration-150 focus-visible:ring-2 focus-visible:ring-ring motion-safe:hover:-translate-y-1.5 motion-safe:hover:scale-125 motion-safe:focus-visible:scale-125',
          value === reaction.type && 'bg-accent')}>
        <span aria-hidden="true">{reaction.emoji}</span>
        <span aria-hidden="true" className="pointer-events-none absolute -top-8 whitespace-nowrap rounded-full bg-foreground/90 px-2 py-0.5 text-2xs font-semibold text-background opacity-0 transition-opacity group-hover/emoji:opacity-100 group-focus-visible/emoji:opacity-100">{reaction.label}</span>
      </button>)}
    </div>}
    <button ref={buttonRef} type="button" disabled={disabled} aria-pressed={!!current} aria-describedby={hintId}
      onClick={onClick} onKeyDown={onButtonKey} onPointerDown={onPressStart} onPointerUp={onPressEnd} onPointerCancel={onPressEnd}
      onContextMenu={event => { if (open || longPressed.current) event.preventDefault(); }}
      className={cn('inline-flex h-11 w-full select-none items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 motion-safe:transition-[background-color,scale] motion-safe:active:scale-97',
        current ? TONE[current.type] : 'text-muted-foreground')}>
      {/* Not reacted yet: plain outline thumb (lucide); reacted: the coloured emoji pops in. */}
      {current
        ? <span key={current.type} aria-hidden="true" className="text-lg leading-none motion-safe:animate-in motion-safe:zoom-in-50 motion-safe:duration-300">{current.emoji}</span>
        : <ThumbsUp aria-hidden="true" className="size-5" strokeWidth={1.75} />}
      {current?.label ?? 'Thích'}
    </button>
    <span id={hintId} className="sr-only">Rê chuột, nhấn giữ hoặc nhấn mũi tên lên để chọn cảm xúc khác.</span>
  </div>;
}
