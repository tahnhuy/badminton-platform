import { useEffect, useRef } from 'react';
import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

/** Native disabling can blur a keyboard user; return focus only if they did not move elsewhere. */
export function DiscoveryReload({ busy, onReload }: { busy: boolean; onReload: () => void }) {
  const button = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);
  useEffect(() => {
    if (busy || !returnFocus.current) return;
    returnFocus.current = false;
    if (document.activeElement === document.body) button.current?.focus({ preventScroll: true });
  }, [busy]);
  return <Button ref={button} type="button" variant="ghost" className="h-11 text-primary" aria-label="Tải lại danh sách" aria-busy={busy} disabled={busy} onClick={() => {
    returnFocus.current = document.activeElement === button.current;
    onReload();
  }}><RefreshCw aria-hidden="true" className={busy ? 'motion-safe:animate-spin' : undefined} />{busy ? 'Đang tải…' : 'Tải lại'}</Button>;
}
