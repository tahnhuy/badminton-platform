import heroImage from '@/assets/courts-hero-v1.webp';

/** Fictional court illustration only; search and availability stay in the existing filters. */
export function CourtDiscoveryHero() {
  return <section aria-labelledby="court-discovery-title" className="relative isolate overflow-hidden">
    <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 hidden mask-l-from-80% mask-l-to-100% sm:block">
      <img src={heroImage} alt="" width={1920} height={640} fetchPriority="high" className="block h-full w-auto max-w-none select-none mask-b-from-65% mask-b-to-100%" />
    </div>
    <div className="relative mx-auto flex w-full max-w-360 items-center px-4 py-7 sm:min-h-56 sm:px-6 sm:py-9">
      <div className="w-full max-w-xl motion-safe:animate-rise motion-safe:[animation-duration:220ms] sm:max-w-md lg:max-w-xl">
        <p className="text-2xs font-bold uppercase tracking-[0.2em] text-primary">Chọn sân, hẹn giờ</p>
        <h1 id="court-discovery-title" className="mt-3 text-3xl font-extrabold tracking-tight text-brand-forest sm:text-4xl lg:text-5xl">Tìm <span className="text-primary">sân cầu lông</span></h1>
        <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">Chọn khu vực và thời gian bạn muốn chơi.</p>
      </div>
    </div>
    <div aria-hidden="true" className="pointer-events-none mask-t-from-85% mask-t-to-100% sm:hidden">
      <img src={heroImage} alt="" width={1920} height={640} className="block h-28 w-full object-cover object-right select-none mask-b-from-65% mask-b-to-100%" />
    </div>
  </section>;
}
