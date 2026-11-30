import type { ComponentProps } from 'react';
import { Accordion as Primitive } from 'radix-ui';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/shared/utils/cn';

export const Accordion = Primitive.Root;

export function AccordionItem({ className, ...props }: ComponentProps<typeof Primitive.Item>) {
  return <Primitive.Item className={cn('min-w-0 overflow-hidden rounded-2xl border border-border bg-card', className)} {...props} />;
}

export function AccordionTrigger({ className, children, ...props }: ComponentProps<typeof Primitive.Trigger>) {
  return <Primitive.Header className="flex">
    <Primitive.Trigger className={cn('group flex min-h-12 w-full min-w-0 items-center gap-3 p-4 text-left outline-none transition-colors hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:p-5', className)} {...props}>
      {children}
      <ChevronDown aria-hidden="true" className="ml-auto size-5 shrink-0 text-muted-foreground transition-transform motion-reduce:transition-none group-data-[state=open]:rotate-180" />
    </Primitive.Trigger>
  </Primitive.Header>;
}

export function AccordionContent({ className, ...props }: ComponentProps<typeof Primitive.Content>) {
  return <Primitive.Content className={cn('min-w-0 border-t border-border p-4 data-[state=closed]:hidden sm:p-5', className)} {...props} />;
}
