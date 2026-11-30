import { useEffect, useRef } from 'react';
import { CircleAlert } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { cn } from '@/shared/utils/cn';
import { AlertPresence } from './alert-presence';

/**
 * Error banner that takes focus when a message appears, so keyboard and screen-reader users notice it.
 * It slides open and closed through `AlertPresence`; focus is set here, so a repeated message is focused again.
 */
export function FocusAlert({ message, className }: { message: string | null; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (message) ref.current?.focus(); }, [message]);
  return <AlertPresence presenceKey={message ?? undefined}>
    {message && <Alert ref={ref} tabIndex={-1} variant="destructive" className={cn('flex items-start gap-3', className)}>
      <CircleAlert aria-hidden="true" className="mt-1 size-4 shrink-0" /><span>{message}</span>
    </Alert>}
  </AlertPresence>;
}
