import { CourtRallyArt } from '@/components/common/court-rally-art';

/**
 * Compact greeting band of the community feed (inspired by the approved mock, without stock photos): the
 * visitor's first name, one line of purpose and the line-art court shared with Sign-in and the landing page.
 */
export function FeedHero({ fullName }: { fullName: string | null | undefined }) {
  const firstName = fullName?.trim().split(/\s+/).at(-1);
  return <section aria-labelledby="feed-hero-title"
    className="relative isolate overflow-hidden rounded-panel border border-border/80 bg-linear-120 from-accent via-card to-card px-5 py-6 shadow-sm motion-safe:animate-rise sm:px-8 sm:py-7">
    <div aria-hidden="true" className="absolute -right-24 -top-28 -z-1 size-80 rounded-full bg-brand-lime/25 blur-3xl" />
    <CourtRallyArt tone="light" rally={false} className="absolute -bottom-10 right-0 -z-1 hidden w-96 opacity-70 md:block lg:w-md" />
    <p className="flex items-center gap-2.5 text-2xs font-bold uppercase tracking-[0.2em] text-primary">
      <span aria-hidden="true" className="h-0.5 w-7 rounded-full bg-brand-leaf" />Cộng đồng SmashPro
    </p>
    <h1 id="feed-hero-title" className="mt-2.5 max-w-xl text-2xl font-extrabold leading-tight tracking-tight text-brand-forest sm:text-3xl">
      {firstName ? <>Chào {firstName}, </> : null}hẹn nhau <span className="bg-linear-to-r from-brand-accent to-brand-leaf bg-clip-text text-transparent">trên sân</span> nhé!
    </h1>
    <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">Chia sẻ câu chuyện, khoảnh khắc và kinh nghiệm trên sân với những người cùng đam mê.</p>
  </section>;
}
