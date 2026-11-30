/** Page surface of the rebuilt Auth screens (Change-password, Access-denied, session loading). */
export const AUTH_SURFACE_CLASS = 'min-h-svh bg-background px-3.5 font-sans text-foreground sm:px-6 xl:px-7.5';

/** Full-bleed light scene of Sign-in, Register and the partnership page; pair it with `<AuthBackdrop />`. */
export const AUTH_SCENE_CLASS = 'relative isolate min-h-svh overflow-x-clip bg-background font-sans text-foreground';

/** Content column inside the Auth scene. */
export const AUTH_CONTAINER_CLASS = 'mx-auto max-w-360 px-4 sm:px-8 xl:px-12';

/** Floating card of the Auth scene (sign-in form, partnership form, register step). */
export const AUTH_CARD_CLASS = 'rounded-panel border border-border/80 bg-card shadow-float';

/** Brand logo linking back to the public landing page `/` (AUTH-34). */
export const BRAND_HOME_LINK_CLASS = 'rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring';
