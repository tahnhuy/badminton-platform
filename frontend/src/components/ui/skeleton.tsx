import type { ComponentProps } from 'react';
import { cn } from '@/shared/utils/cn';

/**
 * Loading placeholder. A soft light band sweeps across it (`animate-shimmer`, motion-safe only); under
 * reduced motion it is a still muted block. Compose them into the shape of the real content.
 */
export function Skeleton({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="skeleton" aria-hidden="true"
    className={cn('relative overflow-hidden rounded-md bg-muted after:absolute after:inset-0 after:-translate-x-full after:bg-linear-90 after:from-transparent after:via-card/70 after:to-transparent motion-safe:after:animate-shimmer', className)}
    {...props} />;
}
