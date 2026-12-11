import { useEffect, useId, useRef, type KeyboardEvent } from 'react';
import { Check, ChevronsUpDown, LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

interface AsyncComboboxProps {
  id?: string; label: string; searchLabel?: string; value: string; selectedLabel?: string; placeholder: string;
  options: { value: string; label: string }[]; onChange: (value: string) => void;
  open: boolean; onOpenChange: (open: boolean) => void; search: string; onSearchChange: (search: string) => void;
  loading: boolean; hasMore: boolean; onLoadMore: () => void; error?: string; onRetry: () => void;
  disabled?: boolean; invalid?: boolean; describedBy?: string;
}

function moveFocus(event: KeyboardEvent, root: HTMLDivElement | null) {
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
  const options = Array.from(root?.querySelectorAll<HTMLButtonElement>('[role="option"]') ?? []);
  if (!options.length) return;
  event.preventDefault();
  const index = options.indexOf(event.target as HTMLButtonElement);
  const next = event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1
    : Math.max(0, Math.min(options.length - 1, index + (event.key === 'ArrowDown' ? 1 : -1)));
  options[next].focus();
}

/** Server-filtered choices; the sentinel follows the scroll viewport, never the page. */
export function AsyncCombobox(props: AsyncComboboxProps) {
  const generatedId = useId(); const id = props.id ?? generatedId;
  const viewport = useRef<HTMLDivElement>(null); const sentinel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!props.open || props.loading || !props.hasMore || !sentinel.current) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) props.onLoadMore();
    }, { root: viewport.current, rootMargin: '0px 0px 80px 0px' });
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [props.open, props.loading, props.hasMore, props.onLoadMore, props.options.length]);
  return <Popover open={props.open} onOpenChange={props.onOpenChange}>
    <PopoverTrigger asChild><Button id={id} type="button" variant="outline" role="combobox" aria-label={props.label}
      aria-expanded={props.open} aria-controls={`${id}-options`} aria-invalid={props.invalid} aria-describedby={props.describedBy}
      data-value={props.value} disabled={props.disabled} className="h-11 w-full min-w-0 justify-between text-left font-normal">
      <span className="truncate">{props.selectedLabel ?? props.placeholder}</span><ChevronsUpDown aria-hidden="true" className="size-4 shrink-0" />
    </Button></PopoverTrigger>
    <PopoverContent align="start" className="w-[var(--radix-popover-trigger-width)] overflow-hidden p-2">
      <Input aria-label={props.searchLabel ?? `Tìm ${props.label.toLowerCase()}`} disabled={props.disabled} autoComplete="off" maxLength={120} placeholder="Tìm tên sân, mã đặt sân, ngày hoặc giờ…"
        value={props.search} onChange={event => props.onSearchChange(event.target.value)} className="h-11"
        onKeyDown={event => { if (event.key === 'ArrowDown' || event.key === 'ArrowUp') moveFocus(event, viewport.current); if (event.key === 'Enter') event.preventDefault(); }} />
      <div ref={viewport} className="mt-2 max-h-60 overflow-y-auto overscroll-contain" onKeyDown={event => moveFocus(event, viewport.current)}>
        <div id={`${id}-options`} role="listbox" aria-label={props.label} aria-busy={props.loading}>
          {props.options.map(option => <Button key={option.value} disabled={props.disabled} type="button" variant="ghost" role="option" data-value={option.value} aria-selected={option.value === props.value}
            className="h-auto min-h-11 w-full justify-between gap-2 whitespace-normal text-left" onClick={() => { props.onChange(option.value); props.onOpenChange(false); }}>
            <span>{option.label}</span>{option.value === props.value && <Check aria-hidden="true" className="size-4 shrink-0" />}
          </Button>)}
        </div>
        {props.loading && <p role="status" className="flex items-center gap-2 p-3 text-sm text-muted-foreground"><LoaderCircle aria-hidden="true" className="size-4 animate-spin motion-reduce:animate-none" />Đang tải lịch…</p>}
        {props.error && <div role="alert" className="p-3 text-sm text-destructive">{props.error}<Button type="button" variant="outline" className="mt-2 min-h-11" onClick={props.onRetry}>Thử lại</Button></div>}
        {!props.loading && !props.error && !props.options.length && <p role="status" className="p-3 text-sm text-muted-foreground">{props.search.trim() ? 'Không tìm thấy lịch đặt sân phù hợp.' : 'Bạn chưa có lịch đặt sân sắp tới đã thanh toán.'}</p>}
        <div ref={sentinel} aria-hidden="true" className="h-px" />
      </div>
    </PopoverContent>
  </Popover>;
}
