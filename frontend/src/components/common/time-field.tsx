import { useState, type ChangeEvent, type FocusEventHandler, type Ref } from 'react';
import { Clock3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

const pad = (value: number) => String(value).padStart(2, '0');
const validTime = (value: string, allowMidnight: boolean) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value) || (allowMidnight && value === '24:00');

/** Keep partial input editable; never clamp or reinterpret an invalid hour/minute. */
function formatTime(value: string) {
  const cleaned = value.replace(/[^\d:]/g, '');
  if (cleaned.includes(':')) {
    const [hours, ...minutes] = cleaned.split(':');
    return `${hours ? hours.slice(0, 2).padStart(2, '0') : ''}:${minutes.join('').slice(0, 2)}`;
  }
  const digits = cleaned.slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}:${digits.slice(2)}` : digits;
}

function TimeChoices({ id, value, allowMidnight, onChoose }: { id: string; value: string; allowMidnight: boolean; onChoose: (time: string) => void }) {
  const valid = validTime(value, allowMidnight);
  const [hour, setHour] = useState(valid ? value.slice(0, 2) : '');
  const [minute, setMinute] = useState(valid ? value.slice(3) : '00');
  return <div className="flex flex-col gap-4">
    <p className="text-sm font-semibold">Chọn giờ và phút</p>
    <div className="grid grid-cols-2 gap-3">
      <div className="flex flex-col gap-2"><Label htmlFor={`${id}-hour`}>Giờ</Label><Select id={`${id}-hour`} value={hour} placeholder="Chọn giờ"
        onChange={next => { setHour(next); if (next === '24') setMinute('00'); }} options={Array.from({ length: allowMidnight ? 25 : 24 }, (_, index) => ({ value: pad(index), label: pad(index) }))} /></div>
      <div className="flex flex-col gap-2"><Label htmlFor={`${id}-minute`}>Phút</Label><Select id={`${id}-minute`} value={minute} disabled={hour === '24'} onChange={setMinute}
        options={Array.from({ length: 60 }, (_, index) => ({ value: pad(index), label: pad(index) }))} /></div>
    </div>
    {hour === '24' && <p className="text-xs text-muted-foreground">24:00 là nửa đêm ngày kế tiếp.</p>}
    <Button type="button" className="min-h-11" disabled={!hour} onClick={() => onChoose(`${hour}:${minute}`)}>Chọn giờ</Button>
  </div>;
}

export function TimeField({ id, label, name, inputRef, value, onChange, onBlur, disabled, readOnly, invalid, describedBy, allowMidnight = false }: {
  id: string; label: string; value: string; onChange: (time: string) => void; disabled?: boolean; readOnly?: boolean;
  invalid?: boolean; describedBy?: string; allowMidnight?: boolean; name?: string; inputRef?: Ref<HTMLInputElement>; onBlur?: FocusEventHandler<HTMLInputElement>;
}) {
  const [open, setOpen] = useState(false); const [blurred, setBlurred] = useState(false);
  const problem = !invalid && value && !validTime(value, allowMidnight) && (blurred || value.length === 5) ? 'Nhập giờ hợp lệ theo dạng HH:mm, ví dụ 19:00.' : '';
  const edit = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget; const raw = input.value; const caret = input.selectionStart ?? raw.length;
    const formatted = formatTime(raw); const digitsBefore = raw.slice(0, caret).replace(/\D/g, '').length;
    let position = 0; let seen = 0;
    while (position < formatted.length && seen < digitsBefore) { if (/\d/.test(formatted[position])) seen++; position++; }
    onChange(formatted);
    requestAnimationFrame(() => { if (document.activeElement === input) input.setSelectionRange(caret === raw.length ? formatted.length : position, caret === raw.length ? formatted.length : position); });
  };
  return <div className="flex min-w-0 flex-col gap-1.5"><div className="flex min-w-0 gap-1">
    <Input ref={inputRef} id={id} name={name} aria-label={label} value={value} onChange={edit} onBlur={event => { setBlurred(true); onBlur?.(event); }} disabled={disabled} readOnly={readOnly}
      aria-invalid={invalid || !!problem} aria-describedby={[describedBy, problem ? `${id}-format-error` : ''].filter(Boolean).join(' ') || undefined}
      inputMode="numeric" autoComplete="off" placeholder="HH:mm" className="h-11" />
    <Popover open={open} onOpenChange={setOpen}><PopoverTrigger asChild><Button type="button" variant="outline" className="size-11 shrink-0 p-0" disabled={disabled || readOnly}
      aria-label={`Chọn giờ ${label.toLowerCase()}`}><Clock3 aria-hidden="true" /></Button></PopoverTrigger>
      <PopoverContent align="end" collisionPadding={16} aria-label={`Chọn giờ ${label.toLowerCase()}`} className="w-64 p-4">
        {open && <TimeChoices id={id} value={value} allowMidnight={allowMidnight} onChoose={next => { onChange(next); setOpen(false); }} />}
      </PopoverContent>
    </Popover>
  </div>{problem && <p id={`${id}-format-error`} role="alert" className="text-xs text-destructive">{problem}</p>}</div>;
}
