import { useEffect, useRef } from 'react';

/** Keep the chat composer inside the visible viewport when a mobile keyboard opens. */
export function useMessagingViewport(enabled: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const viewport = window.visualViewport;
    const element = ref.current;
    if (!enabled || !viewport || !element) return;
    const resize = () => {
      // Pinch zoom must keep its native scroll/pan behavior.
      if (viewport.scale === 1) element.style.setProperty('--messaging-viewport-height', `${viewport.height}px`);
    };
    resize();
    viewport.addEventListener('resize', resize);
    return () => {
      viewport.removeEventListener('resize', resize);
      element.style.removeProperty('--messaging-viewport-height');
    };
  }, [enabled]);
  return ref;
}
