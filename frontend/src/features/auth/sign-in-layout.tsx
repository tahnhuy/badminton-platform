import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '@/components/common/brand-logo';
import { cn } from '@/shared/utils/cn';
import { AUTH_CARD_CLASS, AUTH_CONTAINER_CLASS, AUTH_SCENE_CLASS, BRAND_HOME_LINK_CLASS } from './auth-theme';
import { AuthBackdrop } from './auth-backdrop';
import { SignInHero } from './sign-in-hero';
import { AuthHomeLink } from './auth-home-link';

/**
 * Sign-in page shell: one full-bleed light scene. The slogan and the court rally sit on the left, the
 * form floats on a card on the right. Below desktop, the form comes first over the court backdrop.
 */
export function SignInLayout({ children }: { children: ReactNode }) {
  return <div className={AUTH_SCENE_CLASS}>
    <AuthBackdrop />
    <div className={cn(AUTH_CONTAINER_CLASS, 'flex min-h-svh flex-col')}>
      <header className="flex h-18 items-center justify-between gap-3 lg:h-24">
        <Link to="/" aria-label="Về trang giới thiệu SmashPro" className={BRAND_HOME_LINK_CLASS}><BrandLogo compactOnMobile /></Link>
        <AuthHomeLink />
      </header>
      <div className="relative isolate grid flex-1 items-start gap-6 pb-32 pt-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,28.5rem)] lg:items-center lg:gap-14 lg:pb-10 lg:pt-0 xl:gap-20">
        <SignInHero />
        <main className={cn(AUTH_CARD_CLASS, 'relative z-10 mx-auto w-full max-w-lg bg-card/95 px-5 py-8 backdrop-blur-sm motion-safe:animate-rise motion-safe:[animation-delay:120ms] sm:px-10 sm:py-10 lg:max-w-none lg:bg-card lg:backdrop-blur-none')}>
          {children}
        </main>
      </div>
    </div>
  </div>;
}
