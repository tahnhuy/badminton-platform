import { cn } from '@/shared/utils/cn';

export interface FilterTabOption { value: string; label: string; count?: number }

/** Status tabs above a list. The tab filters the list and shows how many rows each status holds. */
export function FilterTabs({ label, options, value, onChange }: {
  label: string; options: FilterTabOption[]; value: string; onChange: (value: string) => void;
}) {
  return <div role="group" aria-label={label} className="flex flex-wrap gap-2">
    {options.map(option => {
      const active = value === option.value;
      return <button key={option.value || 'ALL'} type="button" aria-pressed={active} onClick={() => onChange(option.value)}
        className={cn('inline-flex min-h-11 items-center gap-2 rounded-lg border px-3.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring max-sm:flex-1 max-sm:basis-2/5 max-sm:justify-center',
          active ? 'border-primary bg-accent text-primary' : 'border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground')}>
        {option.label}
        {option.count !== undefined && <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-foreground">{option.count}</span>}
      </button>;
    })}
  </div>;
}
