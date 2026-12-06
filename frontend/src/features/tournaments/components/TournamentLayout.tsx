import { RouteTransition } from '@/components/common/route-transition';
import { Link, Outlet } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { BrandLogo } from '@/components/common/brand-logo';
import { useAuth } from '@/features/auth/auth-context';
import { PlayerProfileLayout } from '@/features/player/components/PlayerProfileLayout';

/**
 * Session-guarded tournament pages: Players keep their shell; other signed-in roles
 * use a light tournament shell. The router's RequireAuth handles session redirects.
 */
export function TournamentLayout() {
  const { user } = useAuth();
  if (user?.role === 'PLAYER') return <PlayerProfileLayout />;
  return <div className="flex min-h-svh flex-col bg-background font-sans text-foreground">
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-360 items-center justify-between gap-3 px-4 sm:px-6">
        <Link to="/" aria-label="SmashPro — trang chủ" className="rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"><BrandLogo size="sm" compactOnMobile /></Link>
        <nav aria-label="Giải đấu" className="flex items-center gap-1 sm:gap-2">
          <Button asChild variant="ghost" className="h-10 px-3"><Link to="/tournaments">Giải đấu</Link></Button>
          <Button asChild variant="ghost" className="hidden h-10 px-3 sm:inline-flex"><Link to="/tournaments/rankings">Bảng xếp hạng</Link></Button>
        </nav>
      </div>
    </header>
    <main id="main-content" className="flex flex-1 flex-col pt-6"><RouteTransition><Outlet /></RouteTransition></main>
  </div>;
}
