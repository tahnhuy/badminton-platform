import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { useMediaQuery } from '@/shared/hooks/use-media-query';
import { formatCurrency } from '../../utils/booking';
import { QuickBookPanel } from './QuickBookPanel';
import type { ComponentProps, RefObject } from 'react';

interface Props extends ComponentProps<typeof QuickBookPanel> {
  priceFrom: number | null;
  opener: RefObject<HTMLElement | null>;
}

/** The hash is shared by search cards, court buttons and the phone bar, including on direct entry. */
export function FacilityQuickBooking({ priceFrom, opener, ...props }: Props) {
  const mobile = useMediaQuery('(max-width: 1023px)');
  const location = useLocation();
  const navigate = useNavigate();
  const panel = useRef<HTMLElement>(null);
  const barButton = useRef<HTMLButtonElement>(null);
  const open = location.hash === '#dat-san';
  useEffect(() => {
    if (open && !mobile) {
      panel.current?.scrollIntoView({ block: 'center', behavior: 'instant' });
      panel.current?.focus({ preventScroll: true });
    }
  }, [open, mobile]);
  const setOpen = (value: boolean) => navigate({ pathname: location.pathname, search: location.search, hash: value ? '#dat-san' : '' }, { replace: true, preventScrollReset: true });
  if (!mobile) return <section id="dat-san" ref={panel} tabIndex={-1} aria-labelledby="quick-book-title" className="flex scroll-mt-32 flex-col gap-4 rounded-2xl border border-border border-t-primary bg-card p-5 shadow-panel outline-none focus-visible:ring-2 focus-visible:ring-ring">
    <h2 id="quick-book-title" className="text-lg font-bold">Đặt sân nhanh</h2><QuickBookPanel {...props} />
  </section>;
  return <div id="dat-san" className="scroll-mt-32">
    {/* Keep viewport positioning even while the route transition translates its content. */}
    {createPortal(<div data-mobile-booking-bar aria-label="Đặt sân trên điện thoại" className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 flex min-w-0 items-center justify-between gap-3 border-t border-border bg-card px-4 py-3 shadow-float">
      <p className="flex min-w-0 flex-col text-xs text-muted-foreground">Giá từ<strong className="flex flex-wrap items-baseline gap-x-1 text-lg text-primary">{formatCurrency(priceFrom)}<span className="text-xs font-normal text-muted-foreground">/giờ</span></strong></p>
      <Button ref={barButton} type="button" className="h-12 shrink-0 px-4 sm:px-6" onClick={event => { opener.current = event.currentTarget; setOpen(true); }}>Đặt sân</Button>
    </div>, document.body)}
    <Dialog open={open} onOpenChange={setOpen}>
      {/* Keep the floating chat bubble below this modal and its backdrop. */}
      <DialogContent variant="sheet" className="z-140" overlayClassName="z-130" onCloseAutoFocus={event => {
        event.preventDefault();
        const target = opener.current?.isConnected && !opener.current.matches(':disabled') ? opener.current : barButton.current;
        target?.focus();
      }}>
        <DialogTitle>Đặt sân nhanh</DialogTitle><DialogDescription>Chọn ngày, giờ và sân còn trống.</DialogDescription>
        <div className="mt-5"><QuickBookPanel {...props} /></div>
      </DialogContent>
    </Dialog>
  </div>;
}
