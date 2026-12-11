import { useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/shared/utils/cn';

export function RecruitmentDateField({ id, value, onChange, disabled, invalid }: { id: string; value: string; onChange: (value: string) => void; disabled?: boolean; invalid?: boolean }) {
  const now = new Date();
  const [month, setMonth] = useState(() => new Date(Date.UTC(now.getFullYear(), now.getMonth(), 1)));
  const [open, setOpen] = useState(false);
  const year = month.getUTCFullYear(); const m = month.getUTCMonth();
  const offset = (month.getUTCDay() + 6) % 7;
  const length = new Date(Date.UTC(year, m + 1, 0)).getUTCDate();
  const heading = new Intl.DateTimeFormat('vi-VN', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(month);
  return <div className="flex min-w-0 gap-1">
    <Input id={id} value={value} onChange={e => onChange(e.target.value)} disabled={disabled} aria-invalid={invalid} inputMode="numeric" placeholder="dd/mm/yyyy" autoComplete="off" className="h-11" />
    <Popover open={open} onOpenChange={next => { if (next && /^\d{2}\/\d{2}\/\d{4}$/.test(value)) { const [, m, y] = value.split('/').map(Number); if (m >= 1 && m <= 12) setMonth(new Date(Date.UTC(y, m - 1, 1))); } setOpen(next); }}><PopoverTrigger asChild><Button type="button" variant="outline" className="size-11 shrink-0 p-0" disabled={disabled} aria-label="Chọn ngày chơi"><CalendarDays aria-hidden="true" /></Button></PopoverTrigger>
      <PopoverContent align="start" className="w-80 p-3"><div className="flex items-center justify-between gap-2">
        <Button type="button" variant="ghost" className="size-9 p-0" aria-label="Tháng trước" onClick={() => setMonth(new Date(Date.UTC(year, m - 1, 1)))}><ChevronLeft aria-hidden="true" /></Button>
        <p aria-live="polite" className="text-sm font-semibold capitalize">{heading}</p>
        <Button type="button" variant="ghost" className="size-9 p-0" aria-label="Tháng sau" onClick={() => setMonth(new Date(Date.UTC(year, m + 1, 1)))}><ChevronRight aria-hidden="true" /></Button>
      </div><div className="mt-2 grid grid-cols-7 gap-1">{['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(day => <span key={day} className="py-2 text-center text-xs text-muted-foreground">{day}</span>)}
        {Array.from({ length: offset }, (_, i) => <span key={`empty-${i}`} />)}
        {Array.from({ length }, (_, i) => { const day = i + 1; const label = `${String(day).padStart(2, '0')}/${String(m + 1).padStart(2, '0')}/${year}`;
          return <Button key={day} type="button" variant={value === label ? 'default' : 'ghost'} className={cn('h-9 p-0 text-sm')} aria-label={label} aria-pressed={value === label}
            onClick={() => { onChange(label); setOpen(false); }}>{day}</Button>;
        })}</div></PopoverContent>
    </Popover>
  </div>;
}
