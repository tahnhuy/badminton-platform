import { useLayoutEffect, useRef } from 'react';

/** Keep the chat shell inside the visible viewport across resize and mobile keyboard changes. */
export function useMessagingViewport(enabled: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const viewport = window.visualViewport;
    const element = ref.current;
    if (!enabled || !element) return;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = 'hidden';
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    const resize = () => {
      // A zoomed/rescaled responsive viewport must not retain an old pixel height.
      // Use layout viewport dimensions while zoomed; use the visual viewport at
      // normal scale so the on-screen keyboard can reduce the available height.
      if (viewport && viewport.scale !== 1) {
        element.style.removeProperty('--messaging-viewport-height');
        element.style.removeProperty('--messaging-viewport-top');
      } else {
        element.style.setProperty('--messaging-viewport-height', `${viewport?.height ?? window.innerHeight}px`);
        element.style.setProperty('--messaging-viewport-top', `${viewport?.offsetTop ?? 0}px`);
      }
    };
    resize();
    viewport?.addEventListener('resize', resize);
    viewport?.addEventListener('scroll', resize);
    window.addEventListener('resize', resize);
    return () => {
      viewport?.removeEventListener('resize', resize);
      viewport?.removeEventListener('scroll', resize);
      window.removeEventListener('resize', resize);
      root.style.overflow = previousOverflow;
      element.style.removeProperty('--messaging-viewport-height');
      element.style.removeProperty('--messaging-viewport-top');
    };
  }, [enabled]);
  return ref;
}
