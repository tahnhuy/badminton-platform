import type { ReactNode } from 'react';
import { CircleAlert, Check, Medal, Zap } from 'lucide-react';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { ShuttlecockIcon } from '@/components/common/shuttlecock-icon';
import { cn } from '@/shared/utils/cn';
import type { SkillSurvey, SkillSurveyQuestion, SurveyAnswerValue } from '../auth-api';
import {
  BOOLEAN_ICONS, COACHING_ICONS, FREQUENCY_BARS, MEDAL_TIERS, questionVisual, RALLY_ATTACKING, RALLY_COUNTS, TIMELINE_SHORT,
  type QuestionVisual,
} from './survey-presentation';
import { fromRadioValue, toRadioValue } from './survey-logic';
import { questionHeadingId } from './use-register-wizard';

type Option = NonNullable<SkillSurveyQuestion['options']>[number];

const LAYOUT: Record<QuestionVisual, string> = {
  timeline: 'grid-cols-2 sm:grid-cols-3 xl:grid-cols-6',
  dots: 'grid-cols-2 sm:grid-cols-4',
  cards: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
  toggle: 'grid-cols-2',
  rally: 'grid-cols-2 sm:grid-cols-3 xl:grid-cols-6',
  energy: 'grid-cols-2 sm:grid-cols-3 xl:grid-cols-5',
  medals: 'grid-cols-2 items-end sm:grid-cols-3 xl:grid-cols-5',
  list: 'grid-cols-1 sm:grid-cols-2',
};

/*
 * Light selection (approved survey mock, 2026-11-29): white option with a thin border and an empty radio
 * ring; the chosen one gets a pale green fill, a green 2 px edge (1 px border + 1 px inset, no layout
 * shift) and a filled check. Rounded-lg boxes throughout, no icons beside questions, no dividers.
 */
const BOX = 'rounded-lg px-3.5 py-2';
const ITEM: Record<QuestionVisual, string> = {
  timeline: `${BOX} min-h-14 flex-col justify-center gap-0 px-2 text-center`,
  dots: `${BOX} min-h-12`,
  cards: `${BOX} min-h-12 pl-2.5`,
  toggle: `${BOX} min-h-12 pl-2.5`,
  rally: `${BOX} min-h-20 flex-col items-start py-3`,
  energy: `${BOX} min-h-20 flex-col items-start py-3`,
  medals: `${BOX} min-h-32 flex-col justify-end py-3 text-center`,
  list: `${BOX} min-h-12`,
};

const MEDAL_HEIGHT = ['xl:min-h-34', 'xl:min-h-37', 'xl:min-h-40', 'xl:min-h-43', 'xl:min-h-46'];
const MEDAL_TONE = ['border-2 border-dashed border-border', 'bg-brand-mint', 'bg-medal-bronze', 'bg-medal-silver', 'bg-medal-gold shadow-md'];
const ON = 'bg-primary/35 group-data-[state=checked]:bg-primary';
const ICON_TILE = 'flex shrink-0 items-center justify-center rounded-full bg-muted text-primary transition-colors duration-200 group-data-[state=checked]:bg-card';

function OptionVisual({ visual, option, index }: { visual: QuestionVisual; option: Option; index: number }) {
  const code = String(option.code);
  switch (visual) {
    case 'dots': {
      const filled = FREQUENCY_BARS[code] ?? index;
      return <span aria-hidden="true" className="flex gap-1">{[0, 1, 2, 3].map(dot => <i key={dot} className={cn('h-4.5 w-1.5 rounded-md', dot < filled ? ON : 'bg-muted')} />)}</span>;
    }
    case 'cards': {
      const Icon = COACHING_ICONS[code];
      return <span aria-hidden="true" className={cn(ICON_TILE, 'size-8.5')}>
        {Icon === 'shuttlecock' ? <ShuttlecockIcon size={16} /> : Icon ? <Icon className="size-4" /> : <Check className="size-4" />}
      </span>;
    }
    case 'toggle': {
      const Icon = BOOLEAN_ICONS[code] ?? Check;
      return <span aria-hidden="true" className={cn(ICON_TILE, 'size-7.5')}><Icon className="size-3.75" /></span>;
    }
    case 'rally': {
      const count = RALLY_COUNTS[code] ?? index + 1;
      return <span aria-hidden="true" className="flex h-5.5 items-center gap-0.75">
        {Array.from({ length: 6 }, (_, n) => <i key={n} className={cn('size-2.25 rounded-full', n < count ? ON : 'bg-muted')} />)}
        {RALLY_ATTACKING.has(code) && <Zap className="ml-1 size-4 text-caution" />}
      </span>;
    }
    case 'energy':
      return <span aria-hidden="true" className="relative flex gap-0.75 rounded-md border-2 border-border p-0.75 after:absolute after:-right-1.5 after:top-1.5 after:h-2 after:w-0.75 after:rounded-r-md after:bg-border">
        {[0, 1, 2, 3, 4].map(n => <i key={n} className={cn('h-3.5 w-1.75 rounded-md', n <= index ? ON : 'bg-muted')} />)}
      </span>;
    case 'medals': {
      const tier = MEDAL_TIERS[code] ?? Math.min(index, 4);
      return <span aria-hidden="true" className={cn('flex size-12 items-center justify-center rounded-full text-primary-foreground transition-transform duration-300 motion-safe:group-data-[state=checked]:-translate-y-1 motion-safe:group-data-[state=checked]:-rotate-6 motion-safe:group-data-[state=checked]:scale-110', MEDAL_TONE[tier])}>
        {tier > 0 && <Medal className="size-6" />}
      </span>;
    }
    default:
      return null;
  }
}

/** Radio ring on the right: empty when unselected, filled check when chosen. Timeline boxes show only the check, in the corner. */
function OptionCheck({ visual }: { visual: QuestionVisual }) {
  const corner = ['rally', 'energy', 'medals'].includes(visual);
  if (visual === 'timeline') {
    return <span aria-hidden="true" className="absolute -right-1 -top-1.5 hidden size-5 items-center justify-center rounded-full bg-primary text-primary-foreground ring-2 ring-card group-data-[state=checked]:flex">
      <Check className="size-3" strokeWidth={3} />
    </span>;
  }
  return <span aria-hidden="true" className={cn('flex size-5 shrink-0 items-center justify-center rounded-full border-[1.5px] border-border text-transparent transition-colors duration-200 group-data-[state=checked]:border-primary group-data-[state=checked]:bg-primary group-data-[state=checked]:text-primary-foreground',
    corner && 'absolute right-3 top-3')}>
    <Check className="size-3" strokeWidth={3} />
  </span>;
}

interface ChoiceQuestionProps {
  survey: SkillSurvey;
  question: SkillSurveyQuestion;
  number: number;
  value: SurveyAnswerValue | undefined;
  missing: boolean;
  shake: boolean;
  onAnswer: (value: SurveyAnswerValue) => void;
}

/** One CHOICE/BOOLEAN item as a Radix radio group with the prototype's visual style for its id. */
export function ChoiceQuestion({ survey, question, number, value, missing, shake, onAnswer }: ChoiceQuestionProps) {
  const visual = questionVisual(question.id, question.type);
  const options = question.options ?? [];
  const headingId = questionHeadingId(question.id);
  const descriptionId = `${headingId}-description`;
  const missingId = `${headingId}-missing`;
  return <section data-question={question.id} data-missing={missing || undefined}
    className={cn('min-w-0 rounded-2xl', shake && 'motion-safe:animate-shake')}>
    <h2 id={headingId} tabIndex={-1} className="flex items-start gap-2.5 text-base font-bold leading-snug tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-card">
      <span className="mt-px shrink-0 rounded-md bg-accent px-2 py-0.5 text-xs font-bold text-primary">Câu {number}</span><span>{question.text}</span>
    </h2>
    {question.description && <p id={descriptionId} className="mt-1 text-sm text-muted-foreground">{question.description}</p>}
    <RadioGroup value={toRadioValue(value)} onValueChange={next => { const answer = fromRadioValue(survey, question, next); if (answer !== undefined) onAnswer(answer); }}
      aria-labelledby={headingId} aria-required="true" aria-invalid={missing || undefined}
      aria-describedby={[question.description ? descriptionId : '', missing ? missingId : ''].filter(Boolean).join(' ') || undefined}
      className={cn('mt-2.5 grid gap-2.5', LAYOUT[visual])}>
      {options.map((option, index) => <RadioGroupItem key={String(option.code)} value={String(option.code)}
        className={cn('group relative size-auto w-full justify-start gap-2.5 border border-border bg-card text-left text-sm transition-[border-color,background-color,box-shadow] duration-200',
          'hover:border-primary/40 hover:bg-card focus-visible:ring-offset-2',
          'data-[state=checked]:border-primary/80 data-[state=checked]:bg-accent data-[state=checked]:shadow-[inset_0_0_0_1px] data-[state=checked]:shadow-primary/80',
          missing && 'border-destructive/50', visual === 'medals' && MEDAL_HEIGHT[index], ITEM[visual])}>
        <OptionVisual visual={visual} option={option} index={index} />
        {visual === 'timeline'
          ? <><span aria-hidden="true" className="whitespace-nowrap font-bold tracking-tight">{TIMELINE_SHORT[String(option.code)] ?? option.label}</span>
            <span className="text-xs font-medium text-muted-foreground max-sm:sr-only">{option.label}</span></>
          : <span className="flex-1 font-semibold leading-snug">{option.label}</span>}
        <OptionCheck visual={visual} />
      </RadioGroupItem>)}
    </RadioGroup>
    {missing && <p id={missingId} className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-destructive">
      <CircleAlert aria-hidden="true" className="size-4" />Bạn chưa chọn câu này
    </p>}
  </section>;
}

/** Collapsible wrapper for an item with `hiddenWhen` (item 4): smooth height change, none under reduced motion. */
export function RevealQuestion({ open, children }: { open: boolean; children: ReactNode }) {
  const reduce = useReducedMotion();
  return <AnimatePresence initial={false}>
    {open && <m.div key="reveal" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
      transition={{ duration: reduce ? 0 : 0.3, ease: [0.2, 0.8, 0.2, 1] }} className="overflow-hidden">
      {children}
    </m.div>}
  </AnimatePresence>;
}
