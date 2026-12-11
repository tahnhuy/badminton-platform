import { Link } from 'react-router-dom';
import { CalendarDays, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import heroImage from '@/assets/matchmaking-hero-v2.webp';

/** Decorative court scene; the two actions retain their existing destinations and handlers. */
export function DiscoveryHero({ onCreate }: { onCreate: () => void }) {
  return <section aria-labelledby="discovery-title" className="relative isolate overflow-hidden">
    <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 hidden mask-l-from-80% mask-l-to-100% sm:block">
      <img src={heroImage} alt="" width={1920} height={640} fetchPriority="high" className="block h-full w-auto max-w-none select-none mask-b-from-65% mask-b-to-100%" />
    </div>
    <div className="relative mx-auto flex w-full max-w-360 items-center px-4 py-6 sm:min-h-64 sm:px-6 sm:py-8">
      <div className="w-full max-w-xl motion-safe:animate-rise motion-safe:[animation-duration:220ms] sm:max-w-md lg:max-w-xl">
        <p className="text-2xs font-bold uppercase tracking-[0.2em] text-primary">Ra sân cùng nhau</p>
        <h1 id="discovery-title" className="mt-3 text-3xl font-extrabold tracking-tight text-brand-forest sm:text-4xl lg:text-5xl">Tìm <span className="text-primary">bạn chơi</span></h1>
        <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">Một lời hẹn hợp lịch, thêm những người bạn cùng đam mê.</p>
        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <Button type="button" className="min-h-11 shadow-primary" onClick={onCreate}><Plus aria-hidden="true" />Tìm đồng đội</Button>
          <Button asChild variant="outline" className="min-h-11 bg-card/90"><Link to="/matchmaking/activity"><CalendarDays aria-hidden="true" />Kèo của tôi</Link></Button>
        </div>
      </div>
    </div>
    <div aria-hidden="true" className="pointer-events-none mask-t-from-85% mask-t-to-100% sm:hidden">
      <img src={heroImage} alt="" width={1920} height={640} className="block h-28 w-full object-cover object-right select-none mask-b-from-65% mask-b-to-100%" />
    </div>
  </section>;
}
