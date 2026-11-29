import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '@/components/common/brand-logo';
import { BRAND_HOME_LINK_CLASS } from './auth-theme';
import { SignInHero } from './sign-in-hero';
import { AuthHomeLink } from './auth-home-link';

/** Soft light, swooshes and glows that reach the viewport edges so the scene never sits in an empty frame. */
function SignInBackdrop() {
  return <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-1 overflow-hidden">
    <div className="absolute -right-48 -top-56 size-176 rounded-full bg-brand-lime/25 blur-3xl" />
    <div className="absolute -bottom-64 -left-40 size-160 rounded-full bg-primary/8 blur-3xl" />
    <svg viewBox="0 0 900 640" fill="none" preserveAspectRatio="xMaxYMin slice" className="absolute right-0 top-0 h-160 w-225 max-w-none">
      <path d="M900 0H330C450 120 600 250 900 330Z" className="fill-card/70" />
      <path d="M900 0H560C640 110 740 180 900 210Z" className="fill-brand-lime/20" />
      <path d="M250 0C400 170 640 330 900 380" className="stroke-primary/8" strokeWidth={1.5} />
    </svg>
    <svg viewBox="0 0 900 400" fill="none" preserveAspectRatio="xMinYMax slice" className="absolute bottom-0 left-0 h-100 w-225 max-w-none">
      <path d="M0 400V120C160 230 380 320 760 400Z" className="fill-card/55" />
    </svg>
  </div>;
}

/**
 * Sign-in page shell: one full-bleed light scene. The slogan and court art sit on the left, the form
 * floats on a card on the right; the court runs under the card so both halves read as one picture.
 */
export function SignInLayout({ children }: { children: ReactNode }) {
  return <div className="group/auth relative isolate min-h-svh overflow-x-clip bg-background font-sans text-foreground">
    <SignInBackdrop />
    <div className="mx-auto flex min-h-svh max-w-360 flex-col px-4 sm:px-8 xl:px-12">
      <header className="flex h-18 items-center justify-between gap-3 lg:h-24">
        <Link to="/" aria-label="Về trang giới thiệu SmashPro" className={BRAND_HOME_LINK_CLASS}><BrandLogo compactOnMobile /></Link>
        <AuthHomeLink />
      </header>
      <div className="grid flex-1 items-center gap-6 pb-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,28.5rem)] lg:gap-14 lg:pb-10 xl:gap-20">
        <SignInHero />
        <main className="relative z-10 rounded-panel border border-border/80 bg-card px-5 py-8 shadow-float motion-safe:animate-rise motion-safe:[animation-delay:120ms] sm:px-10 sm:py-10">
          {children}
        </main>
      </div>
      <footer className="pb-5 text-xs text-muted-foreground">
        <p>SmashPro <span aria-hidden="true" className="px-2 opacity-50">/</span> Cộng đồng cầu lông</p>
      </footer>
    </div>
  </div>;
}
