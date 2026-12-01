import { useRef, useState, type ChangeEvent } from 'react';
import { domAnimation, LazyMotion, m, useReducedMotion } from 'motion/react';
import { Label } from '@/components/ui/label';
import { cn } from '@/shared/utils/cn';

interface OtpInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  /** Increase it after a rejected code: the boxes shake and turn red until the next keystroke. */
  errorKey?: number;
  /** Alternative to `errorKey` for callers that only hold the error text: a new message shakes the row. */
  error?: string | null;
  autoFocus?: boolean;
}

const LENGTH = 6;

/**
 * Six-box verification code field. One real input (transparent, on top of the boxes) keeps everything
 * native: `one-time-code` autofill, paste, screen readers and form tests. The boxes only display it:
 * digits pop in, the next box shows a caret, a rejected code shakes the row.
 */
export function OtpInput({ id, label, value, onChange, disabled, errorKey = 0, error, autoFocus }: OtpInputProps) {
  const length = LENGTH;
  const reduce = useReducedMotion();
  const inputRef = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [invalid, setInvalid] = useState(false);

  // A new rejection (key bump or new message) marks the boxes invalid and shakes them; adjusting state
  // during render is React's pattern for reacting to a prop change without an effect.
  const signal = `${errorKey}|${error ?? ''}`;
  const [seenSignal, setSeenSignal] = useState(signal);
  if (signal !== seenSignal) {
    setSeenSignal(signal);
    if (errorKey || error) { setInvalid(true); setShaking(true); }
  }

  // Keep the caret at the end: the boxes are filled left to right.
  const caretToEnd = () => {
    const input = inputRef.current;
    if (input) input.setSelectionRange(input.value.length, input.value.length);
  };
  const change = (event: ChangeEvent<HTMLInputElement>) => {
    setInvalid(false);
    onChange(event.target.value.replace(/\D/g, '').slice(0, length));
  };
  const active = Math.min(value.length, length - 1);

  return <LazyMotion features={domAnimation} strict><div className="space-y-2">
    <Label htmlFor={id} className="text-xs font-semibold">{label}</Label>
    <div className={cn('relative', shaking && 'motion-safe:animate-shake')} onAnimationEnd={() => setShaking(false)}>
      <input ref={inputRef} id={id} type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]*" maxLength={length}
        required disabled={disabled} value={value} onChange={change} autoFocus={autoFocus} aria-invalid={invalid || undefined}
        onFocus={() => { setFocused(true); caretToEnd(); }} onBlur={() => setFocused(false)} onSelect={caretToEnd}
        className="peer absolute inset-0 z-1 size-full cursor-text rounded-lg text-transparent caret-transparent opacity-0 disabled:cursor-not-allowed" />
      <div aria-hidden="true" className="grid grid-cols-6 gap-2">
        {Array.from({ length }, (_, index) => {
          const digit = value[index];
          const current = focused && index === active && value.length < length;
          return <span key={index} className={cn('relative flex h-14 items-center justify-center rounded-lg border-[1.5px] bg-soft text-2xl font-extrabold tabular-nums transition-colors duration-150',
            invalid ? 'border-destructive/50 bg-danger-bg' : digit ? 'border-primary/30 bg-card' : 'border-input',
            current && !invalid && 'border-primary/50 bg-card shadow-[0_0_0_3px] shadow-primary/8',
            disabled && 'opacity-60')}>
            {digit && <m.span key={`${index}-${digit}`} initial={reduce ? false : { scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 600, damping: 22 }}>{digit}</m.span>}
            {current && <span className="h-6 w-0.5 rounded-full bg-primary motion-safe:animate-pulse" />}
          </span>;
        })}
      </div>
    </div>
  </div></LazyMotion>;
}
