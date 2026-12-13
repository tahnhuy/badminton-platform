import { Skeleton } from '@/components/ui/skeleton';

/** Reserve the same columns as discovery cards while the first response is pending. */
export function DiscoveryLoading() {
  return <section role="status" aria-label="Đang tải danh sách kèo" className="flex flex-col gap-4">
    <span className="sr-only">Đang tải kèo…</span>
    {[0, 1].map(index => <div key={index} aria-hidden="true" className="grid grid-cols-[5rem_minmax(0,1fr)] gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5 md:grid-cols-[8rem_minmax(0,1fr)_13rem] lg:grid-cols-[9rem_minmax(0,1fr)_14rem]">
      <Skeleton className="h-24 w-full rounded-lg md:h-48" />
      <div className="flex min-w-0 flex-col gap-3"><Skeleton className="h-5 w-24" /><Skeleton className="h-6 w-full" /><Skeleton className="h-5 w-3/4" /><Skeleton className="hidden h-5 w-2/3 md:block" /><Skeleton className="hidden h-5 w-full md:block" /></div>
      <div className="col-span-2 flex flex-col justify-between gap-4 border-t border-border pt-3 md:col-span-1 md:border-l md:border-t-0 md:pl-5 md:pt-0"><Skeleton className="h-7 w-24" /><Skeleton className="h-11 w-full" /></div>
    </div>)}
  </section>;
}
