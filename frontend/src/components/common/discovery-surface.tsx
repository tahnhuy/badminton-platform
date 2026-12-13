import type { ReactNode } from 'react';

/** Continuous, decorative court-green background for public discovery pages. */
export function DiscoverySurface({ children }: { children: ReactNode }) {
  return <div className="relative isolate flex-1 bg-brand-light">
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-1 overflow-hidden">
      <div className="absolute inset-0 bg-linear-to-br from-brand-mint/25 via-accent/50 to-brand-light" />
      <div className="absolute -left-80 top-64 h-96 w-160 -rotate-12 rounded-full border-32 border-brand-mint/15" />
      <div className="absolute -right-80 bottom-0 h-120 w-192 rotate-12 rounded-full border-48 border-brand-mint/10" />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-background to-transparent" />
    </div>
    {children}
  </div>;
}
