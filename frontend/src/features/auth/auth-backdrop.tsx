/** Soft light, swooshes and glows that reach the viewport edges so the Auth scene never sits in an empty frame. */
export function AuthBackdrop() {
  return <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-1 overflow-hidden">
    <div className="absolute -right-48 -top-56 size-176 rounded-full bg-brand-lime/25 blur-3xl" />
    <div className="absolute -bottom-64 -left-40 size-160 rounded-full bg-primary/8 blur-3xl" />
    <svg viewBox="0 0 900 640" fill="none" preserveAspectRatio="xMaxYMin slice" className="absolute right-0 top-0 h-160 w-225 max-w-none">
      <path d="M900 0H330C450 120 600 250 900 330Z" className="fill-card/70" />
      <path d="M900 0H560C640 110 740 180 900 210Z" className="fill-brand-lime/20" />
      <path d="M250 0C400 170 640 330 900 380" className="stroke-primary/8" strokeWidth={1.5} />
    </svg>
    <svg viewBox="0 0 900 400" fill="none" preserveAspectRatio="xMinYMax slice" className="absolute bottom-0 left-0 h-100 w-225 max-w-none">
      <path d="M0 400V120C160 230 380 320 760 400Z" className="fill-card/55" />
    </svg>
  </div>;
}
