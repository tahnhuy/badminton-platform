import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, MapPin, Trophy, UsersRound } from 'lucide-react';
import { useTournamentList } from '@/features/tournaments/queries';
import { feeLabel, formatDay, matchTypeLabel } from '@/features/tournaments/format';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/shared/utils/cn';

/**
 * "Giải đấu sắp diễn ra": tournaments open for registration, from the tournament API (the mock's "events"
 * section, which has no community-event backend). Renders nothing while loading or when none is open.
 */
export function UpcomingTournaments() {
  const list = useTournamentList({ status: 'OPEN_FOR_REGISTRATION', page: 1 });
  const items = (list.data?.data ?? []).slice(0, 2);
  if (list.isPending) return <TournamentStripSkeleton />;
  if (items.length === 0) return null;
  return <section aria-labelledby="upcoming-tournaments-title" className="flex flex-col gap-3">
    <div className="flex items-center justify-between gap-3">
      <h2 id="upcoming-tournaments-title" className="flex items-center gap-2 text-base font-bold"><Trophy aria-hidden="true" className="size-4.5 text-primary" />Giải đấu đang mở đăng ký</h2>
      <Link to="/tournaments" className="inline-flex min-h-11 items-center gap-1 rounded-md text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        Xem tất cả<ArrowRight aria-hidden="true" className="size-4" />
      </Link>
    </div>
    <div className={cn('grid gap-3', items.length > 1 && 'sm:grid-cols-2')}>
      {items.map((t, index) => <Link key={t.id} to={`/tournaments/${t.id}`}
        className={cn('group relative isolate flex min-h-40 flex-col overflow-hidden rounded-2xl p-5 shadow-sm transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:animate-rise',
          index === 0 ? 'bg-linear-135 from-brand-fern to-brand-forest text-primary-foreground' : 'border border-border/80 bg-card text-foreground',
          index === 1 && 'max-sm:hidden motion-safe:[animation-delay:80ms]')}>
        {index === 0 && <span aria-hidden="true" className="absolute -right-10 -top-12 -z-1 size-40 rounded-full bg-brand-lime/25 blur-2xl" />}
        <span className={cn('w-fit rounded-full px-2.5 py-1 text-2xs font-bold uppercase tracking-wider', index === 0 ? 'bg-brand-lime text-brand-forest' : 'bg-accent text-primary')}>
          {matchTypeLabel(t.matchType)} · {feeLabel(t.entryFee)}
        </span>
        <p className="mt-3 line-clamp-2 text-lg font-extrabold leading-snug tracking-tight">{t.name}</p>
        <div className={cn('mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-3 text-xs', index === 0 ? 'text-brand-mint' : 'text-muted-foreground')}>
          <span className="inline-flex items-center gap-1.5"><CalendarDays aria-hidden="true" className="size-3.5" />{formatDay(t.tournamentStart)}</span>
          {t.venueNote && <span className="inline-flex min-w-0 items-center gap-1.5"><MapPin aria-hidden="true" className="size-3.5 shrink-0" /><span className="truncate">{t.venueNote}</span></span>}
          <span className="inline-flex items-center gap-1.5"><UsersRound aria-hidden="true" className="size-3.5" />{t.slotsLeft > 0 ? `Còn ${t.slotsLeft} suất` : 'Đã đủ suất'}</span>
        </div>
        <span className={cn('mt-3 inline-flex items-center gap-1 text-sm font-bold', index === 0 ? 'text-brand-lime' : 'text-primary')}>
          Xem và đăng ký<ArrowRight aria-hidden="true" className="size-4 transition-transform duration-200 motion-safe:group-hover:translate-x-1" />
        </span>
      </Link>)}
    </div>
  </section>;
}

/** Loading shape of the strip: the heading line and two tournament cards (one on phones). */
function TournamentStripSkeleton() {
  return <div role="status" className="flex flex-col gap-3">
    <span className="sr-only">Đang tải giải đấu…</span>
    <Skeleton className="h-5 w-56" />
    <div className="grid gap-3 sm:grid-cols-2">
      {[0, 1].map(i => <div key={i} aria-hidden="true" className={cn('flex min-h-40 flex-col gap-3 rounded-2xl border border-border/80 bg-card p-5 shadow-sm', i === 1 && 'max-sm:hidden')}>
        <Skeleton className="h-5 w-28 rounded-full" /><Skeleton className="h-5 w-4/5" /><div className="mt-auto flex gap-3"><Skeleton className="h-3 w-20" /><Skeleton className="h-3 w-28" /></div>
      </div>)}
    </div>
  </div>;
}

