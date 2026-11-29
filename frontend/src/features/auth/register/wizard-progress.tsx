import { Check, ShieldCheck } from 'lucide-react';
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

/** Desktop step rail: completed steps can be reopened. */
export function WizardRail({ wizard }: { wizard: RegisterWizard }) {
  const steps = wizardSteps(wizard);
  const reduce = useReducedMotion();
  // The connector fills down to the current step; spring so moving back and forth feels physical.
  const fill = steps.length > 1 ? wizard.step / (steps.length - 1) : 0;
  const spring = reduce ? { duration: 0 } : { type: 'spring' as const, stiffness: 180, damping: 24 };
  return <aside aria-label="Các bước đăng ký" className="sticky top-5 hidden rounded-panel border border-border/80 bg-card/70 px-6 py-5 shadow-sm backdrop-blur-sm lg:block">
    <p className="text-2xs font-bold uppercase tracking-widest text-primary">Hành trình của bạn</p>
    <p className="mt-2 text-xl font-extrabold leading-tight tracking-tight">Bắt đầu từ<br />điều làm nên bạn<span className="text-primary">.</span></p>
    <p className="mt-2 text-sm text-muted-foreground [@media(max-height:52rem)]:hidden">Khoảng 3 phút. Câu trả lời giúp xếp bạn vào những trận cầu phù hợp hơn.</p>
    <ol className="relative mt-4 grid gap-0.5 before:absolute before:bottom-5.5 before:left-5.25 before:top-5.5 before:w-0.5 before:bg-border">
      <span aria-hidden="true" className="absolute bottom-5.5 left-5.25 top-5.5 w-0.5">
        <m.span className="block h-full origin-top rounded-full bg-linear-to-b from-primary to-brand-lime-deep" initial={false} animate={{ scaleY: fill }} transition={spring} />
      </span>
      {steps.map((step, index) => {
        const current = index === wizard.step;
        const status = current ? 'current' : step.complete && index < wizard.accountStep ? 'completed' : 'upcoming';
        const reachable = index <= wizard.maxStep && !current;
        const inner = <>
          <m.span key={status} aria-hidden="true" className={cn('relative ml-1.5 flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-border bg-soft text-xs font-bold text-muted-foreground transition-colors duration-200',
            status === 'current' && 'border-primary bg-primary text-primary-foreground ring-5 ring-primary/12',
            status === 'completed' && 'border-primary bg-accent text-primary')}
            initial={reduce || status === 'upcoming' ? false : { scale: 0.6 }} animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 520, damping: 18 }}>
            {status === 'completed' ? <Check className="size-3.75" strokeWidth={3} /> : String(index + 1).padStart(2, '0')}
          </m.span>
          <span className={cn('text-left', status === 'upcoming' && 'opacity-70')}>
            <strong className="block text-sm">{step.title}</strong>
            {step.hint && <small className="block text-xs text-muted-foreground">{step.hint}</small>}
          </span>
          {status === 'completed' && <span className="sr-only"> — đã hoàn thành</span>}
        </>;
        const rowClass = 'relative flex min-h-11 w-full items-center gap-3.5 rounded-lg px-1.5 py-1.5';
        return <li key={step.title} aria-current={current ? 'step' : undefined}>
          {reachable
            ? <button type="button" onClick={() => wizard.goToStep(index)} className={cn(rowClass, 'transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring')}>{inner}</button>
            : <div className={rowClass}>{inner}</div>}
        </li>;
      })}
    </ol>
    <div className="mt-4 flex gap-3 rounded-2xl bg-brand-forest p-3.5 text-sm text-brand-mint [@media(max-height:52rem)]:hidden">
      <ShieldCheck aria-hidden="true" className="size-5 shrink-0 text-brand-lime" />
      <p><strong className="text-primary-foreground">Không có câu trả lời sai.</strong> Hãy chọn theo những gì bạn thường làm được, không phải lúc chơi hay nhất.</p>
    </div>
  </aside>;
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
