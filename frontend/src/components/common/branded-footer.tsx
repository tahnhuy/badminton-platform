import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, type LucideIcon } from 'lucide-react';
import { BrandLogo } from './brand-logo';
import { CommunityFooterBackdrop, FooterShuttlecock } from './community-footer-art';
import { cn } from '@/shared/utils/cn';
import type { SiteFooterLink } from './site-footer';

export interface BrandedFooterLink extends SiteFooterLink { Icon?: LucideIcon }
interface Props {
  homePath: string;
  heading: ReactNode;
  description: string;
  badge: { label: string; Icon: LucideIcon };
  highlights: { to: string; title: string; description: string; Icon: LucideIcon }[];
  groups: { title: string; links: BrandedFooterLink[] }[];
  linksLabel: string;
  aside: { title: string; description: string; to: string; label: string; Icon: LucideIcon };
  art: ReactNode;
  artCaption: string;
  slogan: string;
  compact?: boolean;
  reserveChatSpace?: boolean;
}

const LINK = 'flex min-h-11 min-w-0 items-center gap-3 rounded-md text-sm text-muted-foreground outline-none transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-ring';

/** Shared SmashPro footer composition; each role supplies its destinations and copy. */
export function BrandedFooter({ homePath, heading, description, badge, highlights, groups, linksLabel, aside, art, artCaption, slogan, compact = false, reserveChatSpace = false }: Props) {
  const BadgeIcon = badge.Icon;
  const AsideIcon = aside.Icon;
  return <footer className="relative isolate mt-auto overflow-hidden bg-card text-foreground">
    <CommunityFooterBackdrop />
    <FooterShuttlecock />
    <div className={cn('mx-auto w-full max-w-360 px-4 pb-6 sm:px-6 lg:px-8', compact ? 'pt-16 lg:pt-20' : 'pt-20 lg:pt-24')}>
      <div className="grid items-center gap-7 lg:grid-cols-[18.5rem_minmax(0,1fr)] lg:gap-8">
        <div className="max-w-sm">
          <Link to={homePath} aria-label="Về trang đầu SmashPro" className="inline-flex rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"><BrandLogo /></Link>
          <h2 className="mt-5 text-2xl font-extrabold leading-tight tracking-tight">{heading}</h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">{description}</p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-accent px-3 py-2 text-xs font-semibold text-primary"><BadgeIcon aria-hidden="true" className="size-4" />{badge.label}</p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {highlights.map(({ to, title, description, Icon }) => <Link key={to} to={to} aria-label={title} className="group flex min-w-0 flex-col items-start rounded-2xl border border-border/70 bg-card/95 p-4 shadow-sm outline-none transition-[border-color,box-shadow,transform] hover:border-primary/30 hover:shadow-panel focus-visible:ring-2 focus-visible:ring-ring motion-safe:hover:-translate-y-1 sm:p-5">
            <span className="flex size-11 items-center justify-center rounded-lg bg-accent text-primary"><Icon aria-hidden="true" className="size-6" /></span>
            <h3 className="mt-4 text-base font-bold leading-6 tracking-tight">{title}</h3>
            <p className={cn('mt-2 text-xs leading-5 text-muted-foreground sm:text-sm sm:leading-6', compact ? 'mb-2' : 'mb-4')}>{description}</p>
            <span aria-hidden="true" className="mt-auto inline-flex h-8 w-11 self-end items-center justify-center rounded-full bg-accent text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground"><ArrowRight className="size-4" /></span>
          </Link>)}
        </div>
      </div>
      <div className={cn('grid gap-7 border-t border-border/80 lg:grid-cols-[12rem_minmax(0,1fr)_17rem] lg:gap-10', compact ? 'mt-6 pt-6' : 'mt-8 pt-7 sm:mt-9 lg:pt-8')}>
        <div aria-hidden="true" className={cn('relative hidden items-center lg:flex', compact ? 'min-h-36' : 'min-h-44')}>{art}<span className="absolute bottom-0 left-2 text-xs font-semibold tracking-wide text-primary/60">{artCaption}</span></div>
        <nav aria-label={linksLabel} className={cn('min-w-0', reserveChatSpace && 'max-sm:pr-20')}>
          <div className="hidden gap-8 sm:grid sm:grid-cols-2">
            {groups.map(group => <section key={group.title}><h3 className="mb-3 text-base font-bold">{group.title}</h3><FooterLinks links={group.links} /></section>)}
          </div>
          <div className="divide-y divide-border sm:hidden">{groups.map(group => <details key={group.title} className="group">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-md text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">{group.title}<ChevronDown aria-hidden="true" className="size-4 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none" /></summary>
            <div className="pb-3"><FooterLinks links={group.links} /></div>
          </details>)}</div>
        </nav>
        <section className="min-w-0 break-words border-t border-border pt-5 sm:border-t-0 sm:pt-0 lg:border-l lg:pl-7">
          <h3 className="text-base font-bold">{aside.title}</h3>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">{aside.description}</p>
          <Link to={aside.to} className={cn(LINK, 'mt-3 w-fit font-semibold text-primary', reserveChatSpace && 'max-w-[calc(100%-5rem)] sm:max-w-full')}><AsideIcon aria-hidden="true" className="size-5 shrink-0" />{aside.label}<ArrowRight aria-hidden="true" className="size-4 shrink-0" /></Link>
        </section>
      </div>
      <div className={cn('mt-7 flex flex-wrap items-center justify-between gap-x-5 gap-y-2 rounded-2xl bg-accent/70 py-4 pl-4 text-xs leading-6 sm:mt-8 sm:rounded-full sm:pl-6', reserveChatSpace ? 'pr-24 sm:pr-28' : 'pr-4 sm:pr-6')}>
        <p>© {new Date().getFullYear()} SmashPro. Mọi quyền được bảo lưu.</p><p className="text-muted-foreground">{slogan}</p>
      </div>
    </div>
  </footer>;
}

function FooterLinks({ links }: { links: BrandedFooterLink[] }) {
  return <ul>{links.map(link => { const Icon = link.Icon ?? ArrowRight; return <li key={link.to}><Link to={link.to} className={LINK}><Icon aria-hidden="true" className="size-4 shrink-0 text-primary" /><span className="min-w-0 break-words">{link.label}</span></Link></li>; })}</ul>;
}
