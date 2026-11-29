import { useEffect, useRef } from 'react';
import { useMediaQuery } from '@/shared/hooks/use-media-query';
import { cn } from '@/shared/utils/cn';

/*
 * Line-art badminton court for the Sign-in scene (viewBox 900 × 540, fits its column). The court is an
 * oblique projection: P(u, v) = ORIGIN + u·WIDTH + v·LENGTH, with u across the court and v along it,
 * both 0–1. Real proportions (6.1 m × 13.4 m) give the singles, service and center lines below.
 */
const ORIGIN = [40, 470] as const;
const LENGTH = [640, -90] as const;
const WIDTH = [200, -170] as const;
const NET_HEIGHT = 100;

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
  ...Array.from({ length: 19 }, (_, i) => segment(netBase((i + 1) / 20), netTop((i + 1) / 20))),
  ...[0.25, 0.5, 0.75].map(h => segment(
    [netBase(0)[0], netBase(0)[1] - NET_HEIGHT * h], [netBase(1)[0], netBase(1)[1] - NET_HEIGHT * h])),
].join('');
const NET_POSTS = segment([netBase(0)[0], netBase(0)[1] + 6], netTop(0)) + segment([netBase(1)[0], netBase(1)[1] + 6], netTop(1));
const NET_TAPE = segment(netTop(0), netTop(1));

/*
 * Rally: the near player (left) hits at HIT_LEFT, the far player (right) returns from HIT_RIGHT.
 * One 6 s cycle = two flights; the left racket strikes at 0 s, the right one at 3 s.
 * TO_RIGHT is 50.64 % of the whole rally path, so keyPoint 0.5064 is the right-hand contact.
 */
const HIT_LEFT = [215, 250] as const;
const HIT_RIGHT = [700, 150] as const;
const TO_RIGHT = `M${HIT_LEFT.join(' ')}Q462 -40 ${HIT_RIGHT.join(' ')}`;
const TO_LEFT = `M${HIT_RIGHT.join(' ')}Q455 -10 ${HIT_LEFT.join(' ')}`;
const RALLY = `${TO_RIGHT}${TO_LEFT.replace(/^M[\d.]+ [\d.]+/, '')}`;
const RALLY_SPLIT = 0.5064;
const CYCLE = { dur: '6s', begin: '1.3s', repeatCount: 'indefinite' } as const;
/* The racket head sits 92 units from the grip; at the +20° contact angle it lands on the hit point. */
const GRIP_LEFT = [HIT_LEFT[0] - 31.5, HIT_LEFT[1] + 86.5] as const;
const GRIP_RIGHT = [HIT_RIGHT[0] + 31.5, HIT_RIGHT[1] + 86.5] as const;
const STILL_SHUTTLE = 'translate(458 82) rotate(4)';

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

/** Racket drawn upright with the grip end at the origin, so a rotation swings it around the hand. */
function Racket() {
  return <g strokeLinecap="round" strokeLinejoin="round">
    <path d="M0 0V-48" strokeWidth={6} className="stroke-brand-forest/70" />
    <path d="M0 -46L-9 -64M0 -46L9 -64" strokeWidth={2} className="stroke-brand-forest/55" />
    <ellipse cx={0} cy={-92} rx={22} ry={30} strokeWidth={3} className="fill-card/80 stroke-brand-forest/65" />
    <path d="M-14 -115V-69M-7 -120V-64M0 -122V-62M7 -120V-64M14 -115V-69M-20 -106H20M-21 -96H21M-21 -86H21M-20 -76H20"
      strokeWidth={0.8} className="stroke-brand-forest/30" />
  </g>;
}

/** Contact flash: a ring that grows and fades when a racket meets the shuttle. */
function Contact({ at, keyTimes, animate }: { at: readonly [number, number]; keyTimes: string; animate: boolean }) {
  if (!animate) return null;
  return <circle cx={at[0]} cy={at[1]} r={8} opacity={0} strokeWidth={2} className="stroke-brand-leaf">
    <animate attributeName="opacity" values="0;0.9;0;0" keyTimes={keyTimes} {...CYCLE} />
    <animate attributeName="r" values="8;8;26;26" keyTimes={keyTimes} {...CYCLE} />
  </circle>;
}

/**
 * Decorative scene: court lines draw in once, then two rackets keep a rally going (6 s loop). The rally
 * pauses while a form control has focus; with reduced motion everything is still.
 */
export function SignInCourtArt({ className }: { className?: string }) {
  const animate = !useMediaQuery('(prefers-reduced-motion: reduce)');
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || !animate) return;
    const sync = () => {
      const typing = document.activeElement instanceof HTMLElement && document.activeElement.closest('form') !== null;
      if (typing) svg.pauseAnimations(); else svg.unpauseAnimations();
    };
    // focusout fires before the next element is focused; re-check once focus has settled.
    const syncAfterBlur = () => queueMicrotask(sync);
    document.addEventListener('focusin', sync);
    document.addEventListener('focusout', syncAfterBlur);
    sync();
    return () => {
      document.removeEventListener('focusin', sync);
      document.removeEventListener('focusout', syncAfterBlur);
    };
  }, [animate]);

  return <svg ref={svgRef} viewBox="0 0 900 540" fill="none" aria-hidden="true" focusable="false" data-slot="hero-art"
    className={cn('pointer-events-none h-auto select-none', className)}>
    <ellipse cx={460} cy={330} rx={440} ry={150} transform="rotate(-9 460 330)" className="stroke-primary/8" strokeWidth={1.5} />
    <path d={COURT_OUTLINE} className="fill-primary/4 stroke-none" />
    <path d={COURT_OUTLINE} pathLength={1} strokeWidth={2.2} strokeLinejoin="round" className={cn('stroke-primary/45', draw)} />
    {COURT_LINES.map(d => <path key={d} d={d} pathLength={1} strokeWidth={1.5} className={cn('stroke-primary/35 [animation-delay:250ms]', draw)} />)}

    <g className="motion-safe:animate-rise [animation-delay:700ms]">
      <path d={NET_MESH} strokeWidth={0.8} className="stroke-primary/20" />
      <path d={NET_POSTS} strokeWidth={3} strokeLinecap="round" className="stroke-brand-forest/60" />
      <path d={NET_TAPE} strokeWidth={3} strokeLinecap="round" className="stroke-primary/55" />
    </g>

    <g strokeWidth={1.6} strokeDasharray="2 9" strokeLinecap="round" className="stroke-brand-leaf/45 motion-safe:animate-rise [animation-delay:900ms]">
      <path d={TO_RIGHT} /><path d={TO_LEFT} />
    </g>

    <g className="motion-safe:animate-rise [animation-delay:900ms]">
      {/* Floor shadows under the two players' rackets keep them grounded on the court. */}
      <ellipse cx={205} cy={402} rx={28} ry={7} className="fill-primary/10" />
      <ellipse cx={738} cy={284} rx={24} ry={6} className="fill-primary/10" />
      <g transform={`translate(${GRIP_LEFT.join(' ')})`}>
        <g transform="rotate(-10)">
          {animate && <animateTransform attributeName="transform" type="rotate" values="20;-10;-10;-40;20" keyTimes="0;0.1;0.8;0.95;1"
            calcMode="spline" keySplines="0.2 0.8 0.3 1;0 0 1 1;0.4 0 0.6 1;0.6 0 0.9 0.6" {...CYCLE} />}
          <Racket />
        </g>
      </g>
      <g transform={`translate(${GRIP_RIGHT.join(' ')}) scale(-1 1)`}>
        <g transform="rotate(-10)">
          {animate && <animateTransform attributeName="transform" type="rotate" values="-10;-10;-40;20;-10;-10" keyTimes="0;0.3;0.45;0.5;0.6;1"
            calcMode="spline" keySplines="0 0 1 1;0.4 0 0.6 1;0.6 0 0.9 0.6;0.2 0.8 0.3 1;0 0 1 1" {...CYCLE} />}
          <Racket />
        </g>
      </g>
    </g>

    <Contact at={HIT_LEFT} keyTimes="0;0.01;0.09;1" animate={animate} />
    <Contact at={HIT_RIGHT} keyTimes="0;0.5;0.58;1" animate={animate} />

    {animate
      ? <g opacity={0}>
        <set attributeName="opacity" to="1" begin={CYCLE.begin} fill="freeze" />
        <animateMotion path={RALLY} rotate="auto" keyPoints={`0;${RALLY_SPLIT};1`} keyTimes="0;0.5;1"
          calcMode="spline" keySplines="0.15 0.5 0.45 1;0.15 0.5 0.45 1" {...CYCLE} />
        <g transform="scale(1.2)"><Shuttle /></g>
      </g>
      : <g transform={`${STILL_SHUTTLE} scale(1.2)`}><Shuttle /></g>}

    <g className="fill-brand-leaf/50">
      <circle cx={120} cy={150} r={3} /><circle cx={820} cy={70} r={2.5} /><circle cx={90} cy={400} r={2} />
    </g>
    <path d="M330 40v14M323 47h14M840 300v12M834 306h12" strokeWidth={1.5} strokeLinecap="round" className="stroke-primary/30" />
  </svg>;
}
