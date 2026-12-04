import { Link } from 'react-router-dom';
import { ArrowRight, Building2, CalendarCheck, ChevronDown, MessageCircle, Star, Swords, Trophy, UsersRound, type LucideIcon } from 'lucide-react';
import { BrandLogo } from './brand-logo';
import { CommunityFooterBackdrop, FooterShuttlecock, FooterPlayerArt } from './community-footer-art';
import { cn } from '@/shared/utils/cn';
import type { SiteFooterLink } from './site-footer';

const HIGHLIGHTS: { to: string; title: string; description: string; Icon: LucideIcon }[] = [
  { to: '/feed', title: 'Khám phá cộng đồng', description: 'Chia sẻ khoảnh khắc và kết nối với những người cùng đam mê.', Icon: UsersRound },
  { to: '/courts', title: 'Đặt sân nhanh', description: 'Tìm sân gần bạn, xem giờ trống và đặt lịch phù hợp.', Icon: CalendarCheck },
  { to: '/tournaments', title: 'Theo dõi giải đấu', description: 'Xem lịch thi đấu, kết quả và bảng xếp hạng thành tích.', Icon: Trophy },
  { to: '/matchmaking', title: 'Kết nối bạn chơi', description: 'Tìm kèo theo khu vực, thời gian và trình độ của bạn.', Icon: Swords },
];
const ICONS: Record<string, LucideIcon> = { '/feed': UsersRound, '/matchmaking': Swords, '/courts': CalendarCheck, '/tournaments': Trophy, '/messages': MessageCircle, '/ratings/given': Star, '/bookings': CalendarCheck };
const LINK = 'flex min-h-11 min-w-0 items-center gap-3 rounded-md text-sm text-muted-foreground outline-none transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-ring';

/** Branded footer for finite Player pages; the infinite feed retains its mini footer. */
export function CommunityFooter({ links }: { links: SiteFooterLink[] }) {
  const groups = [
    { title: 'Liên kết nhanh', links: links.filter(link => ['/feed', '/matchmaking', '/courts', '/tournaments'].includes(link.to)) },
    { title: 'Hoạt động của bạn', links: links.filter(link => !['/feed', '/matchmaking', '/courts', '/tournaments'].includes(link.to)) },
  ];
  return <footer className="relative isolate mt-auto overflow-hidden bg-card text-foreground">
    <CommunityFooterBackdrop />
    <FooterShuttlecock />
    <div className="mx-auto w-full max-w-360 px-4 pb-6 pt-20 sm:px-6 lg:px-8 lg:pt-24">
      <div className="grid items-center gap-7 lg:grid-cols-[18.5rem_minmax(0,1fr)] lg:gap-8">
        <div className="max-w-sm">
          <Link to="/feed" aria-label="Về trang đầu SmashPro" className="inline-flex rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"><BrandLogo /></Link>
          <h2 className="mt-5 text-2xl font-extrabold leading-tight tracking-tight">Cộng đồng cầu lông<br />dành cho <span className="text-primary">người đam mê.</span></h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">Kết nối người chơi, tìm đối thủ, đặt sân và theo dõi giải đấu. Cùng ra sân, cùng chia sẻ đam mê.</p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-accent px-3 py-2 text-xs font-semibold text-primary"><UsersRound aria-hidden="true" className="size-4" />Chung đam mê. Cùng ra sân.</p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {HIGHLIGHTS.map(({ to, title, description, Icon }) => <Link key={to} to={to} aria-label={title} className="group flex min-w-0 flex-col items-start rounded-2xl border border-border/70 bg-card/95 p-4 shadow-sm outline-none transition-[border-color,box-shadow,transform] hover:border-primary/30 hover:shadow-panel focus-visible:ring-2 focus-visible:ring-ring motion-safe:hover:-translate-y-1 sm:p-5">
            <span className="flex size-11 items-center justify-center rounded-lg bg-accent text-primary"><Icon aria-hidden="true" className="size-6" /></span>
            <h3 className="mt-4 text-base font-bold leading-6 tracking-tight">{title}</h3>
            <p className="mb-4 mt-2 text-xs leading-5 text-muted-foreground sm:text-sm sm:leading-6">{description}</p>
            <span aria-hidden="true" className="mt-auto inline-flex h-8 w-11 self-end items-center justify-center rounded-full bg-accent text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground"><ArrowRight className="size-4" /></span>
          </Link>)}
        </div>
      </div>
      <div className="mt-8 grid gap-7 border-t border-border/80 pt-7 sm:mt-9 lg:grid-cols-[12rem_minmax(0,1fr)_17rem] lg:gap-10 lg:pt-8">
        <div aria-hidden="true" className="relative hidden min-h-44 items-center lg:flex"><FooterPlayerArt /><span className="absolute bottom-0 left-2 text-xs font-semibold tracking-wide text-primary/60">HẸN NHAU TRÊN SÂN.</span></div>
        <nav aria-label="Liên kết chân trang người chơi" className="min-w-0 max-sm:pr-20">
          <div className="hidden gap-8 sm:grid sm:grid-cols-2">
            {groups.map(group => <section key={group.title}><h3 className="mb-3 text-base font-bold">{group.title}</h3><FooterLinks links={group.links} /></section>)}
          </div>
          <div className="divide-y divide-border sm:hidden">{groups.map(group => <details key={group.title} className="group">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-md text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">{group.title}<ChevronDown aria-hidden="true" className="size-4 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none" /></summary>
            <div className="pb-3"><FooterLinks links={group.links} /></div>
          </details>)}</div>
        </nav>
        <section className="border-t border-border pt-5 sm:border-t-0 sm:pt-0 lg:border-l lg:pl-7">
          <h3 className="text-base font-bold">Đồng hành cùng SmashPro</h3>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">Bạn quản lý cơ sở cầu lông? Kết nối với cộng đồng người chơi và giới thiệu sân của bạn trên SmashPro.</p>
          <Link to="/hop-tac" className={cn(LINK, 'mt-3 w-fit max-w-[calc(100%-5rem)] font-semibold text-primary sm:max-w-full')}><Building2 aria-hidden="true" className="size-5 shrink-0" />Hợp tác chủ sân<ArrowRight aria-hidden="true" className="size-4 shrink-0" /></Link>
        </section>
      </div>
      <div className="mt-7 flex flex-wrap items-center justify-between gap-x-5 gap-y-2 rounded-2xl bg-accent/70 py-4 pl-4 pr-24 text-xs leading-6 sm:mt-8 sm:rounded-full sm:pl-6 sm:pr-28">
        <p>© {new Date().getFullYear()} SmashPro. Mọi quyền được bảo lưu.</p><p className="text-muted-foreground">Chung đam mê. Cùng ra sân.</p>
      </div>
    </div>
  </footer>;
}

function FooterLinks({ links }: { links: SiteFooterLink[] }) {
  return <ul>{links.map(link => { const Icon = ICONS[link.to] ?? ArrowRight; return <li key={link.to}><Link to={link.to} className={LINK}><Icon aria-hidden="true" className="size-4 shrink-0 text-primary" /><span className="min-w-0 break-words">{link.label}</span></Link></li>; })}</ul>;
}
