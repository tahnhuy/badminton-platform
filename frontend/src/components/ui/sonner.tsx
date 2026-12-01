import { CircleAlert, CircleCheck, Info, LoaderCircle, TriangleAlert } from 'lucide-react';
import { Toaster as SonnerToaster, type ToasterProps } from 'sonner';

/*
 * App toasts (Sonner) in the design system: white card with the floating shadow, a tinted icon per type
 * and a quiet close button on the right. Replaces Sonner's default look and `richColors`.
 */
const ICON = 'size-5';

export function Toaster(props: ToasterProps) {
  return <SonnerToaster
    position="bottom-right"
    closeButton
    gap={10}
    icons={{
      success: <CircleCheck className={`${ICON} text-primary`} />,
      error: <CircleAlert className={`${ICON} text-destructive`} />,
      warning: <TriangleAlert className={`${ICON} text-caution`} />,
      info: <Info className={`${ICON} text-info`} />,
      loading: <LoaderCircle className={`${ICON} animate-spin text-muted-foreground`} />,
    }}
    toastOptions={{
      unstyled: true,
      classNames: {
        toast: 'group pointer-events-auto relative flex w-full items-start gap-3 rounded-2xl border border-border/80 bg-card py-3.5 pl-4 pr-10 font-sans text-foreground shadow-float',
        icon: 'mt-px flex shrink-0 items-center',
        content: 'flex min-w-0 flex-1 flex-col gap-0.5',
        title: 'text-sm font-semibold leading-snug',
        description: 'text-xs leading-5 text-muted-foreground',
        closeButton: 'absolute right-2.5 top-2.5 flex size-6 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
        actionButton: 'shrink-0 self-center rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-brand-hover',
        cancelButton: 'shrink-0 self-center rounded-lg bg-muted px-3 py-1.5 text-xs font-semibold text-foreground',
        success: 'border-primary/20',
        error: 'border-destructive/25',
        warning: 'border-caution/30',
        info: 'border-info/25',
      },
    }}
    {...props} />;
}
