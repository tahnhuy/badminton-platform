import { Skeleton } from '@/components/ui/skeleton';

/** Placeholder in the shape of a post card (author, text, image, actions). Announce loading on the region. */
export function PostCardSkeleton({ image = true }: { image?: boolean }) {
  return <div aria-hidden="true" className="flex flex-col gap-4 rounded-2xl border border-border/80 bg-card p-5 shadow-sm sm:p-6">
    <div className="flex items-center gap-3">
      <Skeleton className="size-10 rounded-full" />
      <div className="flex-1 space-y-2"><Skeleton className="h-3.5 w-40" /><Skeleton className="h-3 w-28" /></div>
    </div>
    <div className="space-y-2.5"><Skeleton className="h-3.5" /><Skeleton className="h-3.5 w-11/12" /><Skeleton className="h-3.5 w-2/3" /></div>
    {image && <Skeleton className="h-56 rounded-2xl" />}
    <div className="flex justify-between border-t border-border pt-3"><Skeleton className="h-3 w-24" /><Skeleton className="h-3 w-20" /></div>
    <div className="grid grid-cols-2 gap-2"><Skeleton className="h-11 rounded-lg" /><Skeleton className="h-11 rounded-lg" /></div>
  </div>;
}
