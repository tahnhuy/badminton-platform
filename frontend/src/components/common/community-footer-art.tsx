import { useId } from 'react';

/** Decorative vector art; colors follow the SmashPro tokens and contain no product data. */
export function CommunityFooterBackdrop() {
  return <svg aria-hidden="true" focusable="false" viewBox="0 0 1440 520" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-130 w-full">
    <path d="M0 0H1440V112C1180 5 1060 37 830 79S340 9 0 73Z" className="fill-background" />
    <path d="M0 73C340 9 590 122 830 79S1180 5 1440 112V340C1090 180 890 205 630 164S210 99 0 155Z" className="fill-primary/4" />
    <path d="M694 164C962 165 1124 3 1440 112V271C1190 141 1053 130 694 164Z" className="fill-brand-lime/25" />
    <path d="M958 193C1166 100 1303 83 1440 124V244C1264 167 1120 164 958 193Z" className="fill-primary/8" />
    <g fill="none" className="stroke-card/80" strokeWidth="2"><path d="M1100 191L1370 92L1537 150L1279 261ZM1171 165L1346 225M1250 137L1424 197M1307 117L1480 176M1188 225L1452 122" /></g>
    <path d="M0 325C145 462 306 430 468 492C270 470 116 497 0 391Z" className="fill-brand-lime/20" />
    <path d="M0 373C130 474 262 468 412 504C217 491 90 489 0 418" fill="none" className="stroke-primary/8" strokeWidth="2" />
  </svg>;
}

export function FooterShuttlecock() {
  const id = useId();
  return <svg aria-hidden="true" focusable="false" viewBox="0 0 220 200" className="pointer-events-none absolute -top-1 right-6 hidden h-40 w-44 rotate-12 sm:block lg:right-16 lg:h-44 lg:w-52">
    <defs>
      <linearGradient id={`${id}-feather`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="var(--card)" /><stop offset=".55" stopColor="var(--card)" /><stop offset="1" stopColor="var(--color-brand-mint)" /></linearGradient>
      <linearGradient id={`${id}-cork`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="var(--card)" /><stop offset="1" stopColor="var(--color-brand-mint)" /></linearGradient>
      <linearGradient id={`${id}-band`}><stop stopColor="var(--color-brand-forest)" /><stop offset=".5" stopColor="var(--color-brand)" /><stop offset="1" stopColor="var(--color-brand-hover)" /></linearGradient>
    </defs>
    <ellipse cx="122" cy="177" rx="53" ry="8" className="fill-primary/8" />
    <g transform="translate(38 12) rotate(27 90 95)">
      {[-3, -2, -1, 0, 1, 2, 3].map((feather, index) => <g key={feather} transform={`rotate(${feather * 9} 90 137)`}>
        <path d="M85 132L74 34Q75 17 91 9Q107 19 106 37L96 132Z" fill={`url(#${id}-feather)`} className="stroke-brand-mint/65" strokeWidth=".8" />
        <path d="M91 16L90 133M80 45L90 54L102 43M81 64L90 72L100 61M83 84L90 91L98 82" fill="none" className="stroke-brand-forest/10" strokeWidth={index === 3 ? 1.3 : .8} />
      </g>)}
      <path d="M71 115Q91 106 110 115L105 134Q91 143 76 134Z" fill={`url(#${id}-band)`} />
      <path d="M76 132Q91 138 105 132L104 145C104 168 77 170 76 146Z" fill={`url(#${id}-cork)`} />
      <path d="M76 133Q91 141 105 133" fill="none" className="stroke-card/70" strokeWidth="2" />
    </g>
  </svg>;
}

export function FooterPlayerArt() {
  return <svg aria-hidden="true" focusable="false" viewBox="0 0 230 220" className="pointer-events-none h-auto w-full select-none">
    <path d="M0 192Q90 224 230 178M0 202Q94 232 230 187" fill="none" className="stroke-brand-lime/45" strokeWidth="2" />
    <ellipse cx="110" cy="197" rx="70" ry="7" className="fill-primary/5" />
    <g className="stroke-primary/20" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M100 89L77 67L66 41M123 91L152 83L183 65" strokeWidth="11" />
      <path d="M100 128L76 158L40 179M117 132L135 158L170 175" strokeWidth="15" />
      <path d="M63 36L70 53" strokeWidth="3" />
      <ellipse cx="57" cy="23" rx="11" ry="18" transform="rotate(-24 57 23)" strokeWidth="2.5" className="fill-brand-lime/30" />
      <path d="M48 19L67 19M48 25L67 25M52 9L52 37M58 7L58 39M64 10L64 35" strokeWidth=".7" />
    </g>
    <g className="fill-primary/20"><circle cx="107" cy="67" r="12" /><path d="M96 82Q105 77 117 83L136 119L117 139L89 122Z" /><path d="M30 179L50 172L55 180L30 187Q23 185 30 179M163 172L178 177L188 185Q190 191 181 189L160 181Z" /></g>
  </svg>;
}

/** Court illustration for the Owner footer, using the same brand palette as Player art. */
export function FooterCourtArt() {
  return <svg aria-hidden="true" focusable="false" viewBox="0 0 230 180" className="pointer-events-none h-auto w-full select-none">
    <ellipse cx="115" cy="153" rx="100" ry="12" className="fill-primary/5" />
    <path d="M18 120L102 36L216 91L134 163Z" className="fill-brand-lime/25 stroke-primary/30" strokeWidth="2" strokeLinejoin="round" />
    <g fill="none" className="stroke-primary/40" strokeWidth="1.5" strokeLinejoin="round">
      <path d="M30 116L104 46L204 94L132 153ZM43 104L147 155M91 49L191 105M67 81L171 132M105 67L73 101M155 91L124 126" />
      <path d="M62 84V62L177 117V137M62 62L177 117M62 69L177 124M77 69V91M95 78V100M113 87V109M131 96V118M149 105V127M167 113V135" />
    </g>
    <circle cx="184" cy="35" r="19" className="fill-primary/8" />
    <path d="M176 35L182 41L193 29" fill="none" className="stroke-primary/60" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}
