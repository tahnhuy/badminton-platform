import { Check, Lightbulb } from 'lucide-react';
import { m, useReducedMotion } from 'motion/react';
import { cn } from '@/shared/utils/cn';
import { ACCOUNT_STEP, stepCopy } from './survey-presentation';
import { missingIds } from './survey-logic';
import type { RegisterWizard } from './use-register-wizard';

function wizardSteps(wizard: RegisterWizard) {
  const { survey, questions, answers } = wizard;
  return [
    ...survey.steps.map((step, index) => ({ title: step.title, hint: stepCopy(step).hint, complete: missingIds(survey, index, questions, answers).length === 0 })),
    { title: ACCOUNT_STEP.title, hint: ACCOUNT_STEP.copy.hint, complete: false },
  ];
}

const ROW_HEIGHT = 'h-14';
const ROW_PX = 56;

/** Desktop step rail, as tall as the step card: steps (the current one on a sliding highlight), a tip, and a shuttle at the foot. */
export function WizardRail({ wizard }: { wizard: RegisterWizard }) {
  const steps = wizardSteps(wizard);
  const reduce = useReducedMotion();
  const highlightStyle = { y: wizard.step * ROW_PX };
  return <aside aria-label="Các bước đăng ký" className="relative hidden flex-col overflow-hidden rounded-panel border border-border/80 bg-card/80 px-5 pb-0 pt-6 shadow-sm backdrop-blur-sm motion-safe:animate-rise lg:flex">
    <p className="flex items-center gap-2.5 text-2xs font-bold uppercase tracking-widest text-primary"><span aria-hidden="true" className="h-0.5 w-6 rounded-full bg-brand-leaf" />Hành trình của bạn</p>
    <p className="mt-3 text-2xl font-extrabold leading-tight tracking-tight">Bắt đầu từ<br />điều làm nên <span className="text-primary">bạn.</span></p>
    <p className="mt-2 text-sm text-muted-foreground [@media(max-height:52rem)]:hidden">Khoảng 3 phút. Câu trả lời giúp xếp bạn vào những trận cầu phù hợp hơn.</p>
    <ol className="relative mt-5 grid">
      <m.span aria-hidden="true" className={cn('absolute inset-x-0 top-0 rounded-lg bg-accent', ROW_HEIGHT)} initial={false} animate={highlightStyle}
        transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 320, damping: 30 }} />
      {steps.map((step, index) => {
        const current = index === wizard.step;
        const status = current ? 'current' : step.complete && index < wizard.accountStep ? 'completed' : 'upcoming';
        const reachable = index <= wizard.maxStep && !current;
        const inner = <>
          <span aria-hidden="true" className={cn('flex size-9 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition-colors duration-200',
            status === 'current' && 'border-primary bg-primary text-primary-foreground',
            status === 'completed' && 'border-primary/40 bg-card text-primary',
            status === 'upcoming' && 'border-border bg-card text-muted-foreground')}>
            {status === 'completed' ? <Check className="size-4" strokeWidth={3} /> : String(index + 1).padStart(2, '0')}
          </span>
          <span className="min-w-0 text-left">
            <strong className={cn('block truncate text-sm', status === 'upcoming' && 'font-semibold text-foreground/80')}>{step.title}</strong>
            {step.hint && <small className="block truncate text-xs text-muted-foreground">{step.hint}</small>}
          </span>
          {status === 'completed' && <span className="sr-only"> — đã hoàn thành</span>}
        </>;
        const rowClass = cn('relative flex w-full items-center gap-3 rounded-lg px-2.5', ROW_HEIGHT);
        return <li key={step.title} aria-current={current ? 'step' : undefined}>
          {reachable
            ? <button type="button" onClick={() => wizard.goToStep(index)} className={cn(rowClass, 'transition-colors hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring')}>{inner}</button>
            : <div className={rowClass}>{inner}</div>}
        </li>;
      })}
    </ol>
    <div className="mt-4 flex gap-3 rounded-2xl bg-linear-135 from-primary to-brand-forest p-3.5 text-sm text-brand-mint shadow-md [@media(max-height:52rem)]:hidden">
      <Lightbulb aria-hidden="true" className="size-5 shrink-0 text-brand-lime" />
      <p><strong className="text-primary-foreground">Không có câu trả lời sai.</strong> Hãy chọn theo những gì bạn thường làm được, không phải lúc chơi hay nhất.</p>
    </div>
    <RailShuttle />
  </aside>;
}

/** Shuttle gliding in on two lime trails at the foot of the rail; fills the space the step card leaves (decorative). */
function RailShuttle() {
  return <svg aria-hidden="true" viewBox="0 0 280 150" fill="none" className="pointer-events-none -mx-5 mt-auto h-auto w-[calc(100%+2.5rem)] min-h-24">
    {/* The trails draw in, then the shuttle arrives and keeps floating (motion-safe only). */}
    <path d="M-10 140C60 120 130 96 186 74" pathLength={1} strokeWidth={6} strokeLinecap="round" className="stroke-brand-lime/35 motion-safe:animate-draw motion-safe:[animation-delay:500ms] motion-safe:[stroke-dasharray:1]" />
    <path d="M10 150C80 136 150 112 196 92" pathLength={1} strokeWidth={3} strokeLinecap="round" className="stroke-brand-lime-deep/40 motion-safe:animate-draw motion-safe:[animation-delay:650ms] motion-safe:[stroke-dasharray:1]" />
    <g className="motion-safe:animate-rise motion-safe:[animation-delay:1.1s]">
    <g className="motion-safe:animate-float" transform="translate(214 64) rotate(-28)">
      <path d="M-4 -10L-58 -28Q-63 0 -58 28L-4 10Z" strokeWidth={1.6} strokeLinejoin="round" className="fill-card stroke-brand-forest/40" />
      <path d="M-4 -5L-58 -15M-4 0L-60 0M-4 5L-58 15M-24 -17Q-27 0 -24 17M-42 -23Q-46 0 -42 23" strokeWidth={1.2} className="stroke-brand-forest/25" />
      <rect x={-8} y={-11} width={7} height={22} rx={2.5} className="fill-brand-leaf" />
      <path d="M-1 -11A11 11 0 0 1 -1 11Z" strokeWidth={1.6} className="fill-card stroke-brand-forest/40" />
    </g>
    </g>
  </svg>;
}

/** Mobile sticky progress (below lg). Decorative; the step chip carries the same text for assistive tech. */
export function MobileProgress({ wizard }: { wizard: RegisterWizard }) {
  const steps = wizardSteps(wizard);
  return <div aria-hidden="true" className="sticky top-0 z-20 -mx-3.5 mb-3 bg-background/95 px-3.5 py-2.5 backdrop-blur-md sm:-mx-6 sm:px-6 lg:hidden">
    <div className="grid auto-cols-fr grid-flow-col gap-1.25">
      {steps.map((step, index) => <span key={step.title} className={cn('h-1.25 rounded-full bg-border transition-colors duration-300',
        (index < wizard.step || (step.complete && index < wizard.accountStep)) && 'bg-primary',
        index === wizard.step && 'bg-linear-to-r from-primary to-brand-lime')} />)}
    </div>
    <p className="mt-1.5 text-xs font-bold text-muted-foreground">Bước {wizard.step + 1}/{steps.length} · {steps[wizard.step]?.title}</p>
  </div>;
}
