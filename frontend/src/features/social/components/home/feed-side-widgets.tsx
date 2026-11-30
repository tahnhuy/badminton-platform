import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, CalendarClock, Medal, Swords, UsersRound } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { staggerClass } from '@/shared/utils/stagger';
import { tournamentApi } from '@/features/tournaments/tournament-api';
import { formatDateTime } from '@/features/tournaments/format';
import { socialApi } from '../../api';
import type { PostCard } from '../../types';

const CARD = 'rounded-2xl border border-border/80 bg-card p-5 shadow-sm';
const MATCH_TYPE: Record<string, string> = { SINGLES: 'Đánh đơn', DOUBLES: 'Đánh đôi', GROUP: 'Nhóm' };
const TOP = 5;

function WidgetHeader({ title, Icon, to, linkLabel }: { title: string; Icon: typeof Medal; to: string; linkLabel: string }) {
  return <div className="flex items-center justify-between gap-2">
    <h2 className="flex items-center gap-2 text-sm font-bold"><Icon aria-hidden="true" className="size-4 text-primary" />{title}</h2>
    <Link to={to} className="inline-flex min-h-11 items-center gap-1 rounded-md text-xs font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      {linkLabel}<ArrowRight aria-hidden="true" className="size-3.5" />
    </Link>
  </div>;
}

/** Loading rows in the shape of the widget items: a leading mark and two text lines. */
function WidgetSkeleton({ rows = 3 }: { rows?: number }) {
  return <div role="status" className="mt-3 flex flex-col gap-3">
    <span className="sr-only">Đang tải…</span>
    {Array.from({ length: rows }, (_, i) => <div key={i} aria-hidden="true" className="flex items-center gap-3">
      <Skeleton className="size-7 shrink-0 rounded-full" />
      <div className="flex-1 space-y-1.5"><Skeleton className="h-3.5 w-3/4" /><Skeleton className="h-3 w-1/2" /></div>
    </div>)}
  </div>;
}

/**
 * Open match requests with free slots, soonest first. Community stays share-only: this is a short link list
 * into /matchmaking, never match-finding posts in the feed. Hidden when there is nothing open.
 */
export function OpenMatchesWidget() {
  const open = useQuery({
    queryKey: ['feed-home', 'open-matches'],
    queryFn: ({ signal }) => socialApi.feed({ type: 'MATCH_FINDING', hasOpenSlots: 'true', sort: 'upcoming' }, 1, undefined, signal),
    staleTime: 60_000,
  });
  const rows = (open.data?.data ?? []).filter((post): post is PostCard & { recruitment: NonNullable<PostCard['recruitment']> } => Boolean(post.recruitment)).slice(0, 3);
  if (!open.isPending && rows.length === 0) return null;
  return <section aria-label="Kèo đang tìm người" className={CARD}>
    <WidgetHeader title="Kèo đang tìm người" Icon={Swords} to="/matchmaking" linkLabel="Xem tất cả" />
    {open.isPending ? <WidgetSkeleton /> : <ul className="mt-2 flex flex-col gap-2">
      {rows.map((post, index) => {
        const r = post.recruitment;
        const left = Math.max(0, r.capacity - r.filledSlots);
        return <li key={post.id} className={staggerClass(index)}>
          <Link to={`/matchmaking/requests/${r.requestId}`} className="block rounded-lg border border-border/80 px-3 py-2.5 transition-colors hover:border-primary/30 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <p className="line-clamp-1 text-sm font-semibold">{post.title ?? MATCH_TYPE[r.matchType] ?? 'Kèo cầu lông'}</p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground"><CalendarClock aria-hidden="true" className="size-3.5" />{formatDateTime(r.startAt)}</p>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1 font-semibold text-primary"><UsersRound aria-hidden="true" className="size-3.5" />Còn {left} chỗ</span>
              <span>{MATCH_TYPE[r.matchType] ?? r.matchType}</span>
              {r.skillRange.min.name && <span>{r.skillRange.min.name === r.skillRange.max.name ? r.skillRange.min.name : `${r.skillRange.min.name} – ${r.skillRange.max.name}`}</span>}
            </p>
          </Link>
        </li>;
      })}
    </ul>}
  </section>;
}

/** Top of the official singles leaderboard (tournament points). Hidden when nobody has points yet. */
export function TopRankingWidget() {
  const ranking = useQuery({ queryKey: ['feed-home', 'ranking', 'SINGLES'], queryFn: () => tournamentApi.rankings('SINGLES', null, 1), staleTime: 5 * 60_000 });
  const rows = (ranking.data?.data ?? []).slice(0, TOP);
  if (!ranking.isPending && rows.length === 0) return null;
  return <section aria-label="Bảng xếp hạng đơn" className={CARD}>
    <WidgetHeader title="Xếp hạng đánh đơn" Icon={Medal} to="/tournaments/rankings" linkLabel="Xem bảng" />
    {ranking.isPending ? <WidgetSkeleton rows={5} /> : <ol className="mt-2 flex flex-col">
      {rows.map((row, index) => <li key={row.player.id} className={`${staggerClass(index)} flex min-h-11 items-center gap-3 border-b border-border/70 py-1.5 last:border-b-0`}>
        <span className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold tabular-nums ${row.position <= 3 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>{row.position}</span>
        <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{row.player.fullName}</span>
          {row.player.level && <span className="block text-xs text-muted-foreground">{row.player.level.name}</span>}</span>
        <span className="text-right text-sm font-bold tabular-nums text-primary">{row.totalPoints}<span className="ml-1 text-xs font-medium text-muted-foreground">điểm</span></span>
      </li>)}
    </ol>}
  </section>;
}
