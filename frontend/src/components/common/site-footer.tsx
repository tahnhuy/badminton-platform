import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { BrandLogo } from './brand-logo';
import { cn } from '@/shared/utils/cn';

export interface SiteFooterLink {
  to: string;
  label: string;
}

interface SiteFooterProps {
  homePath: string;
  tagline: string;
  links: SiteFooterLink[];
  linksLabel: string;
  reserveChatSpace?: boolean;
}

/** Compact application footer; the landing page owns its separate marketing footer. */
export function SiteFooter({ homePath, tagline, links, linksLabel, reserveChatSpace = false }: SiteFooterProps) {
  return <footer className="mt-auto border-t border-border bg-card text-foreground">
    <div className="mx-auto flex w-full max-w-360 flex-col gap-3 px-4 py-5 sm:flex-row sm:items-start sm:justify-between sm:gap-8 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between gap-3 sm:block sm:shrink-0">
        <Link to={homePath} aria-label="Về trang đầu SmashPro" className="inline-flex rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"><BrandLogo size="sm" /></Link>
        <p className="text-xs text-muted-foreground sm:mt-1">© {new Date().getFullYear()} SmashPro</p>
      </div>
      <div className="min-w-0 sm:max-w-3xl">
        <p className="text-sm leading-6 text-muted-foreground">{tagline}</p>
        <FooterNavigation links={links} label={linksLabel} className={cn('hidden sm:flex', reserveChatSpace && 'pr-20')} />
        <details className="group mt-2 border-t border-border sm:hidden">
          <summary className={cn('flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-md text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden', reserveChatSpace && 'pr-20')}>Liên kết nhanh<ChevronDown aria-hidden="true" className="size-4 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none" /></summary>
          <FooterNavigation links={links} label={linksLabel} className={cn('grid grid-cols-2 gap-x-4 pb-2', reserveChatSpace && 'pr-20')} />
        </details>
      </div>
    </div>
  </footer>;
}

function FooterNavigation({ links, label, className }: { links: SiteFooterLink[]; label: string; className?: string }) {
  return <nav aria-label={label} className={cn('flex-wrap gap-x-5', className)}>
    {links.map(link => <Link key={link.to} to={link.to} className="inline-flex min-h-11 min-w-0 items-center rounded-md py-2 text-sm text-muted-foreground outline-none transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-ring"><span className="break-words">{link.label}</span></Link>)}
  </nav>;
}
