import { CalendarDays, MessagesSquare, UsersRound } from 'lucide-react';
import { CourtRallyArt } from '@/components/common/court-rally-art';

const BENEFITS = [
  { Icon: UsersRound, text: 'Tìm bạn chơi' },
  { Icon: CalendarDays, text: 'Đặt sân' },
  { Icon: MessagesSquare, text: 'Kết nối cộng đồng' },
];

/**
 * Left half of the Sign-in scene. The court art is wider than its column on large screens so it runs
 * under the form card and ties both halves together.
 */
export function SignInHero() {
  return <section aria-label="Giới thiệu SmashPro" data-slot="sign-in-hero" className="pointer-events-none absolute inset-0 min-w-0 opacity-60 lg:pointer-events-auto lg:relative lg:inset-auto lg:opacity-100">
    <div className="relative z-1 hidden motion-safe:animate-rise lg:block">
      <p className="flex items-center gap-3 text-2xs font-bold tracking-[0.24em] text-brand-forest">
        <span aria-hidden="true" className="h-0.5 w-10 rounded-full bg-brand-leaf" />CỘNG ĐỒNG CẦU LÔNG
      </p>
      {/* Decorative slogan, not a heading: the form's h1 stays the page's first heading. */}
      <p data-slot="hero-title" className="mt-4 text-5xl font-extrabold leading-[1.02] tracking-tighter text-brand-forest sm:text-6xl lg:mt-6 xl:text-7xl">
        Hẹn nhau<br />trên <span className="bg-linear-to-r from-brand-accent to-brand-leaf bg-clip-text text-transparent">sân.</span>
      </p>
      <p className="mt-4 max-w-md text-sm leading-6 text-muted-foreground lg:mt-6 lg:text-base lg:leading-7">
        Giúp người chơi kết nối, tìm bạn đánh và đặt sân dễ dàng, nhanh chóng.
      </p>
      <ul aria-label="Tiện ích SmashPro" className="mt-6 hidden flex-wrap gap-2.5 sm:flex">
        {BENEFITS.map(({ Icon, text }) => <li key={text}
          className="inline-flex items-center gap-2 rounded-full border border-border bg-card/75 px-3.5 py-2 text-xs font-medium text-foreground shadow-sm backdrop-blur-sm">
          <Icon aria-hidden="true" className="size-4 text-primary" />{text}
        </li>)}
      </ul>
    </div>
    <CourtRallyArt slot="hero-art" pauseOnFormFocus className="absolute bottom-0 left-1/2 w-225 max-w-none -translate-x-1/2 lg:relative lg:bottom-auto lg:left-auto lg:-mb-6 lg:-mt-2 lg:w-full lg:translate-x-0" />
  </section>;
}
