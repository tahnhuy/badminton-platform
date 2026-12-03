import { useEffect, useState } from 'react';
import { cn } from '@/shared/utils/cn';

/**
 * Section links of the facility page (plan 20): plain `#anchors` (sections use `scroll-mt-*`), sticky under the
 * app header; the section in view is marked with `aria-current`.
 */
export function FacilityAnchorNav({ sections }: { sections: { id: string; label: string }[] }) {
  const [active, setActive] = useState(sections[0]?.id ?? '');
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (visible) setActive(visible.target.id);
    }, { rootMargin: '-96px 0px -60% 0px' });
    for (const { id } of sections) { const element = document.getElementById(id); if (element) observer.observe(element); }
    return () => observer.disconnect();
  }, [sections]);
  return <nav aria-label="Mục trong trang" className="sticky top-16 z-20 -mx-4 border-b border-border bg-background/95 px-4 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border sm:bg-card/95 sm:px-2">
    <ul className="flex gap-1 overflow-x-auto py-1.5 [scrollbar-width:none]">
      {sections.map(section => <li key={section.id} className="shrink-0">
        <a href={`#${section.id}`} aria-current={active === section.id ? 'location' : undefined}
          className={cn('inline-flex min-h-11 items-center rounded-lg px-3.5 text-sm font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring',
            active === section.id ? 'bg-accent text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground')}>{section.label}</a>
      </li>)}
    </ul>
  </nav>;
}
