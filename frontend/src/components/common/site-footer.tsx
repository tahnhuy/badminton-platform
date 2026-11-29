import { Link } from 'react-router-dom';
import { BrandLogo } from './brand-logo';

export interface SiteFooterLink {
  to: string;
  label: string;
}

interface SiteFooterProps {
  homePath: string;
  tagline: string;
  links: SiteFooterLink[];
  linksLabel: string;
  roleLabel: string;
}

/** Shared footer for the player and owner shells, using their existing routes. */
export function SiteFooter({ homePath, tagline, links, linksLabel, roleLabel }: SiteFooterProps) {
  return <footer className="relative isolate mt-auto overflow-hidden bg-brand-forest text-white">
    <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 -z-10 h-96 w-72 rotate-25 rounded-md border border-brand-lime/10 sm:right-16">
      <div className="absolute inset-5 border border-brand-lime/10" />
      <div className="absolute inset-x-0 top-1/2 border-t border-brand-lime/10" />
      <div className="absolute inset-y-0 left-1/2 border-l border-brand-lime/10" />
    </div>
    <div className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
      <div className="grid gap-10 py-10 sm:py-12 lg:grid-cols-[1.1fr_1fr] lg:gap-20 lg:py-14">
        <div className="max-w-md">
          <Link to={homePath} aria-label="Về trang đầu SmashPro"
            className="inline-flex rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-brand-lime focus-visible:ring-offset-4 focus-visible:ring-offset-brand-forest">
            <BrandLogo size="sm" tone="dark" />
          </Link>
          <p className="mt-6 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">Chung đam mê.<br /><span className="text-brand-lime">Cùng ra sân.</span></p>
          <p className="mt-4 max-w-sm text-sm leading-7 text-white/75">{tagline}</p>
        </div>
        <nav aria-label={linksLabel} className="self-center border-t border-white/15 pt-7 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-semibold">Liên kết nhanh</h2>
            <span className="rounded-full border border-brand-lime/25 bg-brand-lime/10 px-3 py-1 text-xs font-medium text-brand-lime">{roleLabel}</span>
          </div>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-1 sm:gap-x-8">
            {links.map(link => <li key={link.to} className="min-w-0">
              <Link to={link.to} className="group flex min-h-11 items-center gap-2 rounded-md py-2 text-sm font-medium text-white/80 outline-none transition-colors hover:text-brand-lime focus-visible:ring-2 focus-visible:ring-brand-lime">
                <span aria-hidden="true" className="h-px w-3 shrink-0 bg-brand-lime/40 transition-colors group-hover:bg-brand-lime" />
                <span className="min-w-0 break-words">{link.label}</span>
              </Link>
            </li>)}
          </ul>
        </nav>
      </div>
      <div className="flex flex-col gap-2 border-t border-white/15 py-5 text-xs leading-6 text-white/65 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <p>© {new Date().getFullYear()} SmashPro. Mọi quyền được bảo lưu.</p>
        <p>Kết nối đam mê cầu lông.</p>
      </div>
    </div>
  </footer>;
}
