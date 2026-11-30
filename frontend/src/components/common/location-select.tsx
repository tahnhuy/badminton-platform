import { useId, useState, type KeyboardEvent } from 'react';
import { Check, ChevronsUpDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { normalizeSearchText } from '@/shared/utils/search';

export interface LocationOption { code: string; name: string; aliases?: string[] }

function moveOptionFocus(event: KeyboardEvent<HTMLDivElement>) {
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
  const choices = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button'));
  if (!choices.length) return;
  event.preventDefault();
  const index = choices.indexOf(event.target as HTMLButtonElement);
  const next = event.key === 'Home' ? 0 : event.key === 'End' ? choices.length - 1
    : (index + (event.key === 'ArrowDown' ? 1 : -1) + choices.length) % choices.length;
  choices[next].focus();
}

/** Search text is local UI state; only selecting a catalog entry changes the value. */
export function LocationSelect({ id: suppliedId, label, value, options, onChange, disabled, required, name, error, loading, onRetry }: {
  id?: string; label: string; value: string; options: LocationOption[]; onChange: (value: string) => void;
  disabled?: boolean; required?: boolean; name?: string; error?: string; loading?: boolean; onRetry?: () => void;
}) {
  const generatedId = useId();
  const id = suppliedId ?? generatedId;
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const selected = options.find(item => item.code === value || item.name === value);
  const query = normalizeSearchText(search).trim();
  const matches = options.filter(item => [item.name, item.code, ...(item.aliases ?? [])]
    .some(text => normalizeSearchText(text).includes(query)));
  const choose = (code: string) => { if (disabled || loading) return; onChange(code); setOpen(false); setSearch(''); };
  return <div className="flex min-w-0 flex-col gap-1.5">
    <Label htmlFor={id} className="text-xs font-semibold text-muted-foreground">{label}{required ? ' *' : ''}</Label>
    {name && <input type="hidden" name={name} value={selected?.code ?? ''} />}
    <Popover open={open} onOpenChange={next => { setOpen(next); setSearch(''); }}>
      <PopoverTrigger asChild><Button id={id} type="button" variant="outline" role="combobox" aria-expanded={open}
        aria-controls={`${id}-options`} aria-required={required} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined}
        disabled={disabled || loading} className="h-11 w-full min-w-0 justify-between rounded-lg text-left font-normal">
        <span className="truncate">{loading ? 'Đang tải…' : selected?.name ?? (value ? 'Chọn lại địa phương' : 'Chọn địa phương')}</span><ChevronsUpDown aria-hidden="true" className="size-4 shrink-0" />
      </Button></PopoverTrigger>
      <PopoverContent align="start" className="w-80 bg-card p-2 text-foreground">
        <Input aria-label={`Tìm ${label.toLowerCase()}`} autoComplete="off" placeholder="Tìm tên, mã hoặc viết tắt…" value={search}
          onChange={event => setSearch(event.target.value)} onKeyDown={event => {
            if (event.key === 'ArrowDown') { event.preventDefault(); document.getElementById(`${id}-options`)?.querySelector<HTMLButtonElement>('button')?.focus(); }
            if (event.key === 'Enter') { event.preventDefault(); if (matches.length === 1) choose(matches[0].code); }
          }} />
        <div id={`${id}-options`} role="listbox" aria-label={label} onKeyDown={moveOptionFocus} className="mt-2 max-h-64 overflow-y-auto">
          {!required && <Button type="button" variant="ghost" className="h-11 w-full justify-start" onClick={() => choose('')}>Tất cả / bỏ chọn</Button>}
          {matches.map(item => <Button key={item.code} type="button" variant="ghost" role="option" aria-selected={item.code === selected?.code}
            className="h-auto min-h-11 w-full justify-between whitespace-normal text-left" onClick={() => choose(item.code)}>
            {item.name}{item.code === selected?.code && <Check aria-hidden="true" className="size-4 shrink-0" />}
          </Button>)}
          {!matches.length && <p className="p-3 text-sm text-muted-foreground">Không có địa phương phù hợp.</p>}
        </div>
      </PopoverContent>
    </Popover>
    {error && <p id={`${id}-error`} role="alert" className="text-xs text-destructive">{error}</p>}
    {onRetry && <Button type="button" variant="ghost" onClick={onRetry}>Tải lại danh mục</Button>}
  </div>;
}
