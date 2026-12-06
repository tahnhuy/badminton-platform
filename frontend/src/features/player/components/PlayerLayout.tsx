import { useMessagingViewport } from '../../messaging/hooks/useMessagingViewport';
import { cn } from '@/shared/utils/cn';
import type { ReactNode } from 'react';
import { RouteTransition } from '@/components/common/route-transition';
import { Outlet, useLocation } from 'react-router-dom';
import { SkipLink } from '@/components/common/skip-link';
import { GlobalChatDock } from '../../messaging/components/GlobalChatDock';
import { NotificationsProvider } from '../../notifications/notifications-context';
import { useUnreadMessages } from '../../messaging/hooks/use-unread-messages';
import { PlayerBottomNav } from './PlayerBottomNav';
import { PlayerFooter } from './PlayerFooter';
import { PlayerHeader } from './PlayerHeader';

/** Player shell (SH01): header, main content, shared footer, mobile bottom navigation and the chat dock. */
export function PlayerLayout({ children }: { children?: ReactNode }) {
  const unreadMessages = useUnreadMessages();
  const { pathname } = useLocation();
  const messaging = pathname === '/messages' || pathname.startsWith('/messages/');
  const room = /^\/messages\/[^/]+\/?$/.test(pathname);
  const viewportRef = useMessagingViewport(messaging);
  return <NotificationsProvider>
    <div ref={viewportRef} className={cn('flex min-h-svh flex-col bg-background pb-[calc(4rem+env(safe-area-inset-bottom))] font-sans text-foreground lg:pb-0', messaging && 'h-[var(--messaging-viewport-height,100dvh)] min-h-0 overflow-hidden', room && 'max-[640px]:pb-[env(safe-area-inset-bottom)]')}>
      <SkipLink />
      <PlayerHeader unreadMessages={unreadMessages} />
      <main id="main-content" tabIndex={-1} className={cn("flex flex-1 flex-col outline-none", messaging && 'min-h-0 overflow-hidden [&>div]:min-h-0')}>{children ?? <RouteTransition transitionKey={messaging ? '/messages' : pathname}><Outlet /></RouteTransition>}</main>
      {!messaging && pathname !== '/feed' && <PlayerFooter />}
      <PlayerBottomNav unreadMessages={unreadMessages} hideOnPhone={room} />
      <GlobalChatDock />
    </div>
  </NotificationsProvider>;
}
