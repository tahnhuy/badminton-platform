import { Link } from 'react-router-dom';
import { SiteFooter } from '@/components/common/site-footer';
import { PLAYER_NAV_TABS } from '../nav-tabs';

const LINKS = [
  ...PLAYER_NAV_TABS.map(tab => ({ to: tab.path, label: tab.label })),
  { to: '/bookings', label: 'Lịch đặt sân của tôi' },
];

/** Player shell footer built on the shared footer; links reuse the nav-tab source. */
export function PlayerFooter() {
  return <SiteFooter
    reserveChatSpace
    homePath="/feed"
    tagline="Cộng đồng cầu lông — tìm sân, ghép trận và kết nối người chơi."
    links={LINKS}
    linksLabel="Liên kết chân trang người chơi"
  />;
}


/** Feed utilities stay reachable alongside the infinite stream, rather than below it. */
export function PlayerMiniFooter() {
  return <div aria-label="Thông tin SmashPro" className="px-2 text-xs text-muted-foreground">
    <nav aria-label="Liên kết phụ cộng đồng" className="flex flex-wrap gap-x-4">
      <Link to="/bookings" className="inline-flex min-h-11 items-center rounded-md hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Lịch đặt sân</Link>
      <Link to="/ratings/given" className="inline-flex min-h-11 items-center rounded-md hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Đánh giá đã gửi</Link>
      <Link to="/tournaments/rankings" className="inline-flex min-h-11 items-center rounded-md hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Bảng xếp hạng</Link>
    </nav>
    <p className="mt-1 leading-6">© {new Date().getFullYear()} SmashPro · Cộng đồng cầu lông</p>
  </div>;
}
