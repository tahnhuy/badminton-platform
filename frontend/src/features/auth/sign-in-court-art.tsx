import { useMediaQuery } from '@/shared/hooks/use-media-query';
import { cn } from '@/shared/utils/cn';

/*
 * Line-art badminton court for the Sign-in scene (viewBox 1440 × 520). The court is an oblique
 * projection: P(u, v) = ORIGIN + u·WIDTH + v·LENGTH, with u across the court and v along it, both 0–1.
 * Real proportions (6.1 m × 13.4 m) give the singles, service and center lines below.
 */
const ORIGIN = [60, 505] as const;
const LENGTH = [960, -120] as const;
const WIDTH = [300, -250] as const;
const NET_HEIGHT = 105;

const point = (u: number, v: number) => [ORIGIN[0] + u * WIDTH[0] + v * LENGTH[0], ORIGIN[1] + u * WIDTH[1] + v * LENGTH[1]] as const;
const segment = (from: readonly [number, number], to: readonly [number, number]) => `M${from[0]} ${from[1]}L${to[0]} ${to[1]}`;
const across = (v: number, u0 = 0, u1 = 1) => segment(point(u0, v), point(u1, v));
const along = (u: number, v0 = 0, v1 = 1) => segment(point(u, v0), point(u, v1));

const SINGLES = 0.46 / 6.1;
const LONG_SERVICE = 0.76 / 13.4;
const SHORT_SERVICE = (6.7 - 1.98) / 13.4;

const corners = [point(0, 0), point(0, 1), point(1, 1), point(1, 0)];
const COURT_OUTLINE = `M${corners.map(([x, y]) => `${x} ${y}`).join('L')}Z`;
const COURT_LINES = [
  along(SINGLES), along(1 - SINGLES),
  across(LONG_SERVICE), across(1 - LONG_SERVICE), across(SHORT_SERVICE), across(1 - SHORT_SERVICE),
  along(0.5, 0, SHORT_SERVICE), along(0.5, 1 - SHORT_SERVICE, 1),
];

const netBase = (u: number) => point(u, 0.5);
const netTop = (u: number) => [netBase(u)[0], netBase(u)[1] - NET_HEIGHT] as const;
const NET_MESH = [
  ...Array.from({ length: 23 }, (_, i) => segment(netBase((i + 1) / 24), netTop((i + 1) / 24))),
  ...[0.25, 0.5, 0.75].map(h => segment(
    [netBase(0)[0], netBase(0)[1] - NET_HEIGHT * h], [netBase(1)[0], netBase(1)[1] - NET_HEIGHT * h])),
].join('');
const NET_POSTS = segment([netBase(0)[0], netBase(0)[1] + 6], netTop(0)) + segment([netBase(1)[0], netBase(1)[1] + 6], netTop(1));
const NET_TAPE = segment(netTop(0), netTop(1));

/* The shuttle flies from the left, over the net, and hovers above the near half of the court. */
const FLIGHT = 'M110 250Q340 10 600 170';
const FLIGHT_END = 'translate(600 170) rotate(32)';
const FLIGHT_TIMING = { begin: '1.1s', dur: '1.7s', fill: 'freeze', calcMode: 'spline', keyTimes: '0;1', keySplines: '0.3 0 0.35 1' } as const;

const draw = 'motion-safe:[stroke-dasharray:1] motion-safe:animate-draw';

/** Shuttlecock pointing along +x (cork first) so `rotate="auto"` follows the flight. */
function Shuttle() {
  return <g className="stroke-brand-forest/55" strokeWidth={1.4} strokeLinejoin="round">
    <path d="M-4 -8L-50 -23Q-54 0 -50 23L-4 8Z" className="fill-card" />
    <path d="M-4 -4L-50 -12M-4 0L-52 0M-4 4L-50 12M-22 -14Q-24 0 -22 14M-38 -19Q-41 0 -38 19" fill="none" className="stroke-brand-forest/30" />
    <rect x={-7} y={-8.5} width={6} height={17} rx={2} className="fill-brand-leaf stroke-none" />
    <path d="M-1 -9A9 9 0 0 1 -1 9Z" className="fill-card" />
  </g>;
}

/** Decorative scene: court lines draw in once, then the shuttle flies in and floats (motion-safe only). */
export function SignInCourtArt({ className }: { className?: string }) {
  const animate = !useMediaQuery('(prefers-reduced-motion: reduce)');
  return <svg viewBox="0 0 1440 520" fill="none" aria-hidden="true" focusable="false" data-slot="hero-art"
    className={cn('pointer-events-none h-auto select-none', className)}>
    <defs>
      <mask id="sign-in-flight-reveal" maskUnits="userSpaceOnUse">
        <path d={FLIGHT} pathLength={1} stroke="white" strokeWidth={14} strokeDasharray="1" strokeDashoffset={animate ? 1 : 0}>
          {animate && <animate attributeName="stroke-dashoffset" values="1;0" {...FLIGHT_TIMING} />}
        </path>
      </mask>
    </defs>

    <ellipse cx={700} cy={330} rx={640} ry={185} transform="rotate(-10 700 330)" className="stroke-primary/8" strokeWidth={1.5} />
    <path d={COURT_OUTLINE} className="fill-primary/4 stroke-none" />
    <path d={COURT_OUTLINE} pathLength={1} strokeWidth={2.2} strokeLinejoin="round" className={cn('stroke-primary/45', draw)} />
    {COURT_LINES.map(d => <path key={d} d={d} pathLength={1} strokeWidth={1.5} className={cn('stroke-primary/35 [animation-delay:250ms]', draw)} />)}

    <g className="motion-safe:animate-rise [animation-delay:700ms]">
      <path d={NET_MESH} strokeWidth={0.8} className="stroke-primary/20" />
      <path d={NET_POSTS} strokeWidth={3} strokeLinecap="round" className="stroke-brand-forest/60" />
      <path d={NET_TAPE} strokeWidth={3} strokeLinecap="round" className="stroke-primary/55" />
    </g>

    <path d={FLIGHT} mask="url(#sign-in-flight-reveal)" strokeWidth={2} strokeDasharray="2 9" strokeLinecap="round" className="stroke-brand-leaf/70" />
    {animate && <path d={FLIGHT} pathLength={1} strokeWidth={3.5} strokeLinecap="round" strokeDasharray="0.2 1.4" strokeDashoffset={0.2} opacity={0}
      className="stroke-brand-leaf/45">
      <set attributeName="opacity" to="1" begin={FLIGHT_TIMING.begin} fill="freeze" />
      <animate attributeName="stroke-dashoffset" values="0.2;-0.8" {...FLIGHT_TIMING} />
      <animate attributeName="opacity" values="1;0" begin="2.6s" dur="0.5s" fill="freeze" />
    </path>}

    {/* Outer group floats (CSS `translate`), inner group follows the flight path (SMIL). */}
    <g className="motion-safe:animate-float [animation-delay:3.2s] group-has-[form:focus-within]/auth:[animation-play-state:paused]">
      {animate
        ? <g opacity={0}>
          <set attributeName="opacity" to="1" begin={FLIGHT_TIMING.begin} fill="freeze" />
          <animateMotion path={FLIGHT} rotate="auto" keyPoints="0;1" {...FLIGHT_TIMING} />
          <g transform="scale(1.35)"><Shuttle /></g>
        </g>
        : <g transform={`${FLIGHT_END} scale(1.35)`}><Shuttle /></g>}
    </g>

    <g className="fill-brand-leaf/50">
      <circle cx={300} cy={160} r={3} /><circle cx={960} cy={60} r={2.5} /><circle cx={180} cy={380} r={2} />
    </g>
    <path d="M470 70v14M463 77h14M1000 330v12M994 336h12" strokeWidth={1.5} strokeLinecap="round" className="stroke-primary/30" />
  </svg>;
}
