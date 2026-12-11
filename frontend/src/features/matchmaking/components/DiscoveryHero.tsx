import { Link } from 'react-router-dom';
import { CalendarDays, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CourtRallyArt } from '@/components/common/court-rally-art';
import { ShuttlecockIcon } from '@/components/common/shuttlecock-icon';

/** A visual introduction only: the two actions retain the existing destinations and handlers. */
export function DiscoveryHero({ onCreate }: { onCreate: () => void }) {
  return <section aria-labelledby="discovery-title" className="relative isolate overflow-hidden rounded-panel border border-primary/10 bg-linear-to-br from-accent via-card to-brand-light px-5 pb-12 pt-6 sm:px-8 sm:pt-8 lg:px-10">
    <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-32 -z-1 size-96 rounded-full bg-brand-lime/25 blur-3xl" />
    <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 -z-1 hidden w-1/2 overflow-hidden md:block">
      <CourtRallyArt tone="light" rally={false} className="absolute -bottom-20 -right-8 w-120 max-w-none opacity-60 lg:-bottom-24 lg:w-150" />
      <div className="absolute right-12 top-7 flex size-24 rotate-12 items-center justify-center rounded-full border border-primary/10 bg-card/80 text-primary shadow-panel lg:right-24 lg:size-28">
        <ShuttlecockIcon size={64} />
      </div>
    </div>
    <div className="relative max-w-xl motion-safe:animate-rise motion-safe:[animation-duration:220ms] md:max-w-md lg:max-w-xl">
      <p className="flex items-center gap-2 text-2xs font-bold uppercase tracking-[0.2em] text-primary"><span aria-hidden="true" className="h-0.5 w-7 rounded-full bg-brand-leaf" />Ra sân cùng nhau</p>
      <h1 id="discovery-title" className="mt-3 text-3xl font-extrabold tracking-tight text-brand-forest sm:text-4xl">Tìm bạn <span className="bg-linear-to-r from-brand-accent to-brand-leaf bg-clip-text text-transparent">chơi.</span></h1>
      <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">Một lời hẹn hợp lịch, thêm những người bạn cùng đam mê.</p>
      <div className="mt-5 flex flex-wrap items-center gap-2.5">
        <Button type="button" className="min-h-11 shadow-primary" onClick={onCreate}><Plus aria-hidden="true" />Tìm đồng đội</Button>
        <Button asChild variant="outline" className="min-h-11 bg-card/90"><Link to="/matchmaking/activity"><CalendarDays aria-hidden="true" />Kèo của tôi</Link></Button>
      </div>
    </div>
  </section>;
}
