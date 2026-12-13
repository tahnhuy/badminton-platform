import { RecruitmentDateField } from './RecruitmentDateField';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { CalendarDays, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useMediaQuery } from '@/shared/hooks/use-media-query';
import type { SkillLevel } from '../types/matchmaking';

import { LocationFields } from '@/components/common/location-fields';
import { DiscoverySkillField } from './DiscoverySkillField';
import { recruitmentDateToIso } from '../utils/recruitment-date';

export type DiscoveryFilters = Record<string, string>;

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return <div className="flex min-w-0 flex-col gap-1.5"><Label htmlFor={id} className="pl-3 text-xs font-semibold text-muted-foreground">{label}</Label>{children}</div>;
}

/** Compact filter bar: core location/date/level first, the rest behind "Bộ lọc khác". */
export function MatchDiscoveryFilters({ value, skills, onApply }: { value: DiscoveryFilters; skills: SkillLevel[]; onApply: (value: DiscoveryFilters, options?: { replace?: boolean }) => void }) {
  const [draft, setDraft] = useState(value);
  const [advanced, setAdvanced] = useState(value);
  const [expanded, setExpanded] = useState(false);
  const latest = useRef({ value, onApply, draft });
  // Declared before the effects below so they always read the committed props/draft.
  useEffect(() => { latest.current = { value, onApply, draft }; });
  const appliedKey = JSON.stringify(value);
  useEffect(() => { setDraft(latest.current.value); }, [appliedKey]);
  useEffect(() => {
    const city = (draft.city ?? '').trim();
    const ward = draft.ward ?? '';
    const skillLevelId = draft.skillLevelId ?? '';
    if (city === (latest.current.value.city ?? '')
      && ward === (latest.current.value.ward ?? '')
      && skillLevelId === (latest.current.value.skillLevelId ?? '')) return;
    const timer = window.setTimeout(() => {
      // Calendar edits stay in the dialog until Apply; core changes use committed dates.
      const pending = latest.current.draft;
      if (pending.timeFrom && pending.timeTo && pending.timeFrom >= pending.timeTo) return;
      const next = Object.fromEntries(Object.entries(pending).map(([key, text]) => [key, text.trim()]).filter(([, text]) => text));
      latest.current.onApply(next, { replace: true });
    }, 400);
    return () => window.clearTimeout(timer);
  }, [draft.city, draft.ward, draft.skillLevelId, appliedKey]);
  const id = useId();
  const desktop = useMediaQuery('(min-width: 48rem)');
  const formId = `${id}-form`;
  const [error, setError] = useState('');
  const change = (key: string, text: string) => setDraft(current => ({ ...current, [key]: key === 'hasOpenSlots' ? (text ? 'true' : 'false') : text }));
  const changeAdvanced = (key: string, text: string) => setAdvanced(current => ({ ...current, [key]: key === 'hasOpenSlots' ? (text ? 'true' : 'false') : text }));
  const check = (key: string, label: string) => <label className="flex min-h-8 cursor-pointer items-center gap-2 text-sm font-medium">
    <input type="checkbox" className="size-4.5 shrink-0 accent-primary" checked={advanced[key] === 'true'} onChange={event => changeAdvanced(key, event.target.checked ? 'true' : '')} />{label}
  </label>;
  return <form id={formId} className="flex min-w-0 flex-col gap-3" onSubmit={event => {
    event.preventDefault();
    if (!expanded) return;
    if (advanced.date && !recruitmentDateToIso(advanced.date.split('-').reverse().join('/'))) { setError('Ngày chơi không hợp lệ. Nhập ngày theo dạng dd/mm/yyyy.'); return; }
    if (advanced.timeFrom && advanced.timeTo && advanced.timeFrom >= advanced.timeTo) { setError('Giờ kết thúc phải sau giờ bắt đầu.'); return; }
    setError('');
    setExpanded(false);
    const next = { ...latest.current.draft, ...Object.fromEntries(['date', 'timeFrom', 'timeTo', 'hasOpenSlots', 'includeEnded'].map(key => [key, advanced[key] ?? ''])) };
    const clean = Object.fromEntries(Object.entries(next).filter(([, text]) => text.trim()).map(([key, text]) => [key, text.trim()]));
    setDraft(clean);
    onApply(clean);
  }}>
    <div className="grid min-w-0 grid-cols-2 items-stretch gap-2 rounded-2xl border border-border bg-card p-2 shadow-sm focus-within:border-primary/30 min-[861px]:grid-cols-[1fr_1fr_1fr_1.2fr] min-[861px]:gap-0 min-[861px]:p-3 [&>div]:min-h-16 [&>div]:justify-center [&>div]:min-w-0 [&>div]:rounded-lg [&>div]:bg-soft [&>div]:px-1 [&>div]:py-1.5 min-[420px]:[&>div]:px-2 min-[861px]:[&>div]:px-3 [&_[role=combobox]]:px-2 [&_[role=combobox]]:gap-1 min-[861px]:[&_[role=combobox]]:px-3 min-[861px]:[&_[role=combobox]]:gap-2 min-[861px]:[&>div]:rounded-none min-[861px]:[&>div]:bg-transparent min-[861px]:[&>div]:border-r min-[861px]:[&>div]:border-border">
      <LocationFields value={{ city: draft.city ?? '', ward: draft.ward ?? '' }} onChange={location => setDraft(current => ({ ...current, ...location, district: '' }))} />
      <DiscoverySkillField id={`${id}-skillLevelId`} value={draft.skillLevelId ?? ''} skills={skills} onChange={text => change('skillLevelId', text)} />
      <Dialog open={expanded} onOpenChange={next => { setExpanded(next); setError(''); if (next) setAdvanced(latest.current.value); }}>
        <DialogTrigger asChild><button type="button" className="flex min-w-0 flex-col min-h-16 justify-center gap-1 rounded-lg bg-soft px-2 py-1.5 text-left min-[420px]:px-4 outline-none hover:bg-soft focus-visible:ring-2 focus-visible:ring-ring min-[861px]:rounded-none min-[861px]:bg-transparent"><span className="text-xs font-semibold text-muted-foreground">Ngày giờ</span><span className="flex items-center gap-2 text-sm font-semibold"><CalendarDays aria-hidden="true" className="size-4 shrink-0 text-primary" /><span className="min-w-0 flex-1 truncate">{[value.date ? value.date.split('-').reverse().join('/') : '', value.timeFrom && value.timeTo ? `${value.timeFrom}–${value.timeTo}` : value.timeFrom ? `Từ ${value.timeFrom}` : value.timeTo ? `Đến ${value.timeTo}` : ''].filter(Boolean).join(' · ') || 'Tất cả ngày'}</span><ChevronDown aria-hidden="true" className="size-4 shrink-0" /></span></button></DialogTrigger>
        <DialogContent variant={desktop ? 'center' : 'sheet'} aria-describedby={`${id}-description`}>
          <DialogTitle>Ngày giờ và bộ lọc kèo</DialogTitle>
          <DialogDescription id={`${id}-description`}>Chọn ngày giờ phù hợp với lịch của bạn.</DialogDescription>
          <div className="mt-5 grid gap-4">
            <Field id={`${id}-date`} label="Ngày chơi"><RecruitmentDateField id={`${id}-date`} value={advanced.date && /^\d{4}-\d{2}-\d{2}$/.test(advanced.date) ? advanced.date.split('-').reverse().join('/') : advanced.date ?? ''} onChange={text => changeAdvanced('date', /^\d{2}\/\d{2}\/\d{4}$/.test(text) ? text.split('/').reverse().join('-') : text)} /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field id={`${id}-from`} label="Từ giờ"><Input id={`${id}-from`} type="text" placeholder="19:00" pattern="([01][0-9]|2[0-3]):[0-5][0-9]" form={formId} className="h-11" value={advanced.timeFrom ?? ''} onChange={event => changeAdvanced('timeFrom', event.target.value)} /></Field>
        <Field id={`${id}-to`} label="Đến giờ"><Input id={`${id}-to`} type="text" placeholder="19:00" pattern="([01][0-9]|2[0-3]):[0-5][0-9]" form={formId} className="h-11" min={advanced.timeFrom} value={advanced.timeTo ?? ''} onChange={event => changeAdvanced('timeTo', event.target.value)} /></Field>
      </div>
      <div className="flex flex-col gap-1">{check('hasOpenSlots', 'Chỉ kèo còn chỗ')}{check('includeEnded', 'Bao gồm kèo đã kết thúc')}</div>
          </div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <div className="mt-6 flex gap-2"><Button type="submit" form={formId} variant="brand" className="h-12 flex-1">Áp dụng</Button><Button type="button" variant="ghost" className="h-12" onClick={() => setExpanded(false)}>Hủy</Button></div>
        </DialogContent>
      </Dialog>
    </div>
  </form>;
}
