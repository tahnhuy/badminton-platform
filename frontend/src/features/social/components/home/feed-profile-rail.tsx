import { Link } from 'react-router-dom';
import { CalendarDays, ChevronRight, FileText, MessagesSquare, Swords, Trophy, Medal, type LucideIcon } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { ProfileAvatar } from '@/features/player/profile/ProfileAvatar';
import type { PlayerProfile } from '@/features/player/profile/profile-api';

const SHORTCUTS: { to: string; label: string; hint: string; Icon: LucideIcon }[] = [
  { to: '/matchmaking', label: 'Tìm kèo', hint: 'Ghép trận đúng trình độ', Icon: Swords },
  { to: '/courts', label: 'Đặt sân', hint: 'Sân và khung giờ còn trống', Icon: CalendarDays },
  { to: '/tournaments', label: 'Giải đấu', hint: 'Đăng ký và theo dõi giải', Icon: Trophy },
  { to: '/tournaments/rankings', label: 'Bảng xếp hạng', hint: 'Điểm từ giải đấu chính thức', Icon: Medal },
  { to: '/messages', label: 'Tin nhắn', hint: 'Trò chuyện với bạn chơi', Icon: MessagesSquare },
];

const CARD = 'rounded-2xl border border-border/80 bg-card shadow-sm';

/** Left rail: the visitor's own card (real profile data only) and shortcuts to existing pages. */
export function FeedProfileRail({ profile, loading }: { profile: PlayerProfile | null; loading: boolean }) {
  return <aside aria-label="Hồ sơ và lối tắt" className="flex flex-col gap-4">
    <section aria-label="Hồ sơ của bạn" className={`${CARD} p-5`}>
      {profile
        ? <>
          <div className="flex items-center gap-3">
            <ProfileAvatar profile={profile} className="size-12 border-2 text-lg shadow-sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{profile.fullName}</p>
              <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                <span className="rounded-full bg-accent px-2 py-0.5 font-semibold text-primary">{profile.skillLevel.name}</span>
                {profile.isSkillTentative && <span>tạm thời</span>}
              </p>
            </div>
          </div>
          {profile.stats?.resultsAvailable && <dl className="mt-4 grid grid-cols-2 gap-2 text-center">
            <div className="rounded-lg bg-soft px-2 py-2"><dt className="text-2xs font-semibold uppercase tracking-wider text-muted-foreground">Trận</dt><dd className="text-lg font-extrabold tabular-nums">{profile.stats.matchesPlayed}</dd></div>
            <div className="rounded-lg bg-soft px-2 py-2"><dt className="text-2xs font-semibold uppercase tracking-wider text-muted-foreground">Thắng</dt><dd className="text-lg font-extrabold tabular-nums">{profile.stats.wins}</dd></div>
          </dl>}
          <div className="mt-4 flex flex-col border-t border-border/70 pt-2">
            <Link to="/posts/mine" className="flex min-h-11 items-center justify-between rounded-lg px-1 text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <span className="inline-flex items-center gap-2"><FileText aria-hidden="true" className="size-4" />Bài viết của tôi</span><ChevronRight aria-hidden="true" className="size-4" />
            </Link>
            <Link to="/profile" className="flex min-h-11 items-center justify-between rounded-lg px-1 text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              Xem hồ sơ<ChevronRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </>
        : loading
          ? <div role="status" className="flex items-center gap-3"><Skeleton className="size-12 rounded-full" /><div className="flex-1 space-y-2"><Skeleton className="h-4 w-2/3" /><Skeleton className="h-3 w-1/3" /></div><span className="sr-only">Đang tải hồ sơ…</span></div>
          : <p className="text-sm text-muted-foreground">Chưa tải được hồ sơ.</p>}
    </section>
    <nav aria-label="Lối tắt" className={`${CARD} p-2`}>
      <p className="px-3 pb-1 pt-2 text-2xs font-bold uppercase tracking-widest text-muted-foreground">Lối tắt</p>
      {SHORTCUTS.map(({ to, label, hint, Icon }) => <Link key={to} to={to}
        className="group flex min-h-12 items-center gap-3 rounded-lg px-3 py-2 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent text-primary transition-colors group-hover:bg-card"><Icon className="size-4" /></span>
        <span className="min-w-0"><span className="block text-sm font-semibold">{label}</span><span className="block truncate text-xs text-muted-foreground">{hint}</span></span>
      </Link>)}
    </nav>
  </aside>;
}
