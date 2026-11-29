import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '@/components/common/brand-logo';
import { cn } from '@/shared/utils/cn';
import { AUTH_CONTAINER_CLASS, AUTH_SCENE_CLASS, BRAND_HOME_LINK_CLASS } from '../auth-theme';
import { AuthBackdrop } from '../auth-backdrop';
import { AuthHomeLink } from '../auth-home-link';

/** Page frame of `/register`, `/register/verify` and `/register/result`: brand bar on the light Auth scene shared with Sign-in. */
export function RegisterShell({ children, signInLink = true, className }:
  { children: ReactNode; signInLink?: boolean; className?: string }) {
  return <div className={cn(AUTH_SCENE_CLASS, className)}>
    <AuthBackdrop />
    <div className={cn(AUTH_CONTAINER_CLASS, 'pb-10 lg:pb-4')}>
      <header className="flex min-h-18 flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3 lg:min-h-20">
        <Link to="/" aria-label="Về trang giới thiệu SmashPro" className={BRAND_HOME_LINK_CLASS}><BrandLogo /></Link>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <AuthHomeLink />
        {signInLink && <Link to="/sign-in" className="inline-flex min-h-11 items-center rounded-md text-sm text-muted-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
          <span className="hidden sm:inline">Đã có tài khoản?&nbsp;</span><strong className="whitespace-nowrap text-primary">Đăng nhập</strong>
        </Link>}
        </div>
      </header>
      {children}
    </div>
  </div>;
}
