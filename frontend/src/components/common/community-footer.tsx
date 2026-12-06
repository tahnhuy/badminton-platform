import { Building2, CalendarCheck, MessageCircle, Star, Swords, Trophy, UsersRound, type LucideIcon } from 'lucide-react';
import { FooterPlayerArt } from './community-footer-art';
import { BrandedFooter } from './branded-footer';
import type { SiteFooterLink } from './site-footer';

const HIGHLIGHTS: { to: string; title: string; description: string; Icon: LucideIcon }[] = [
  { to: '/feed', title: 'Khám phá cộng đồng', description: 'Chia sẻ khoảnh khắc và kết nối với những người cùng đam mê.', Icon: UsersRound },
  { to: '/courts', title: 'Đặt sân nhanh', description: 'Tìm sân gần bạn, xem giờ trống và đặt lịch phù hợp.', Icon: CalendarCheck },
  { to: '/tournaments', title: 'Theo dõi giải đấu', description: 'Xem lịch thi đấu, kết quả và bảng xếp hạng thành tích.', Icon: Trophy },
  { to: '/matchmaking', title: 'Kết nối bạn chơi', description: 'Tìm kèo theo khu vực, thời gian và trình độ của bạn.', Icon: Swords },
];
const ICONS: Record<string, LucideIcon> = { '/feed': UsersRound, '/matchmaking': Swords, '/courts': CalendarCheck, '/tournaments': Trophy, '/messages': MessageCircle, '/ratings/given': Star, '/bookings': CalendarCheck };

/** Branded footer for finite Player pages; the infinite feed retains its mini footer. */
export function CommunityFooter({ links }: { links: SiteFooterLink[] }) {
  const withIcons = links.map(link => ({ ...link, Icon: ICONS[link.to] }));
  const groups = [
    { title: 'Liên kết nhanh', links: withIcons.filter(link => ['/feed', '/matchmaking', '/courts', '/tournaments'].includes(link.to)) },
    { title: 'Hoạt động của bạn', links: withIcons.filter(link => !['/feed', '/matchmaking', '/courts', '/tournaments'].includes(link.to)) },
  ];
  return <BrandedFooter homePath="/feed"
    heading={<>Cộng đồng cầu lông<br />dành cho <span className="text-primary">người đam mê.</span></>}
    description="Kết nối người chơi, tìm đối thủ, đặt sân và theo dõi giải đấu. Cùng ra sân, cùng chia sẻ đam mê."
    badge={{ label: 'Chung đam mê. Cùng ra sân.', Icon: UsersRound }} highlights={HIGHLIGHTS}
    groups={groups} linksLabel="Liên kết chân trang người chơi"
    aside={{ title: 'Đồng hành cùng SmashPro', description: 'Bạn quản lý cơ sở cầu lông? Kết nối với cộng đồng người chơi và giới thiệu sân của bạn trên SmashPro.', to: '/hop-tac', label: 'Hợp tác chủ sân', Icon: Building2 }}
    art={<FooterPlayerArt />} artCaption="HẸN NHAU TRÊN SÂN." slogan="Chung đam mê. Cùng ra sân." reserveChatSpace />;
}
