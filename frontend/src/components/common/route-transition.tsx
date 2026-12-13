import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';

const KEYFRAMES: Keyframe[] = [{ opacity: 0, translate: '0 8px' }, { opacity: 1, translate: '0 0' }];
const TIMING: KeyframeAnimationOptions = { duration: 280, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' };

/**
 * Page transition of the app shells. When the page key changes inside the app, the content fades and rises
 * in (Web Animations API, skipped under reduced motion) and the window scrolls back to the top.
 * - The page is never remounted: state kept by a page across its own sub-paths (filters, drafts) survives.
 * - The first render (a load or a typed URL) does not animate; pages bring their own entrance.
 * - Search-parameter changes (filters, tabs kept in the URL) do not replay it.
 * - A stable transitionKey groups sub-routes of one workspace (for example, chat rooms).
 * - animated=false preserves scroll handling without fading shell navigation or content.
 * The animation leaves no `translate` behind, so fixed children stay fixed.
 */
export function RouteTransition({ children, slide = true, animated = true, transitionKey }: { children: ReactNode; slide?: boolean; animated?: boolean; transitionKey?: string }) {
  const { pathname, hash } = useLocation();
  const pageKey = transitionKey ?? pathname;
  const ref = useRef<HTMLDivElement>(null);
  const previous = useRef(pageKey);

  useLayoutEffect(() => {
    if (previous.current === pageKey) return;
    previous.current = pageKey;
    if (!animated) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Shells containing fixed navigation must keep their viewport containing block.
    const keyframes = slide ? KEYFRAMES : [{ opacity: 0 }, { opacity: 1 }];
    const animation = !reduce ? ref.current?.animate?.(keyframes, TIMING) : undefined;
    return () => animation?.cancel();
  }, [pageKey, slide, animated]);

  useEffect(() => {
    if (hash) return; // in-page anchors scroll themselves
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pageKey, hash]);

  return <div ref={ref} className="flex min-w-0 flex-1 flex-col">{children}</div>;
}
