import { cn } from '@/shared/utils/cn';

/** Top view of a badminton court with its number (plan 20): stands in for a court photo; decorative. */
export function CourtNumberArt({ label, className }: { label: string; className?: string }) {
  return <div aria-hidden="true" className={cn('relative flex items-center justify-center overflow-hidden rounded-lg bg-linear-to-br from-primary to-brand-hover', className)}>
    <svg viewBox="0 0 120 80" className="absolute inset-0 size-full text-primary-foreground/30" preserveAspectRatio="xMidYMid meet">
      <g fill="none" stroke="currentColor" strokeWidth="1.2">
        <rect x="10" y="8" width="100" height="64" rx="1.5" />
        <path d="M16 8v64M104 8v64M10 16h100M10 64h100M10 30h100M10 50h100M60 8v22m0 20v22" />
        <path d="M4 40h112" strokeDasharray="2.5 2.5" strokeWidth="1.6" />
      </g>
    </svg>
    <span className="relative text-3xl font-extrabold tabular-nums text-primary-foreground drop-shadow-sm">{label}</span>
  </div>;
}
