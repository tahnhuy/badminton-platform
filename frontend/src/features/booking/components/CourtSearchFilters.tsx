import { LocationFields } from '@/components/common/location-fields';
import { useLocationCatalog } from '@/shared/hooks/use-location-catalog';
import { useEffect, useMemo, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CalendarDays, ChevronDown, Clock3, Search, SlidersHorizontal, X, type LucideIcon } from 'lucide-react';
import { AmenityPicker } from '@/components/common/amenity-picker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useMediaQuery } from '@/shared/hooks/use-media-query';
import { cn } from '@/shared/utils/cn';
import { todayIso } from '../utils/booking';
import { courtFilterSchema, type CourtFilterValues, type CourtSearchState } from '../utils/courtSearch';

const FORM_ID = 'court-search-form';
const LIVE_DELAY_MS = 400;
const INPUT_CLASS = 'h-10 rounded-lg border-0 bg-transparent px-3 text-sm hover:bg-soft motion-safe:focus-visible:translate-y-0';
type Form = UseFormReturn<CourtFilterValues>;


interface CourtSearchFiltersProps {
  applied: CourtSearchState;
  onApply: (values: CourtFilterValues, options?: { replace?: boolean }) => void;
  onReset: () => void;
  onAmenitiesChange: (amenities: string[]) => void;
}

interface FieldProps {
  form: Form;
  name: keyof CourtFilterValues;
  label: string;
  icon?: LucideIcon;
  trailing?: ReactNode;
  formId?: string;
}

function Field({ form, name, label, icon: Icon, trailing, className, ...props }: FieldProps & Omit<ComponentProps<typeof Input>, 'name' | 'form'>) {
  const error = form.formState.errors[name]?.message;
  const errorId = `court-${name}-error`;
  const { formId, 'aria-describedby': describedBy, ...inputProps } = props;
  return <div className={cn('flex min-w-0 flex-col gap-1', className)}>
    <Label htmlFor={`court-${name}`} className="text-xs font-semibold text-muted-foreground">{label}</Label>
    <div className="relative">
      {Icon && <Icon aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 z-10 size-4 -translate-y-1/2 text-muted-foreground" />}
      <Input id={`court-${name}`} form={formId} className={cn(INPUT_CLASS, Icon && 'pl-9', trailing && 'pr-11')}
        {...inputProps} {...form.register(name)} aria-invalid={error ? true : undefined}
        aria-describedby={[describedBy, error ? errorId : undefined].filter(Boolean).join(' ') || undefined} />
      {trailing}
    </div>
    {error && <p id={errorId} className="text-xs text-destructive">{error}</p>}
  </div>;
}

const formatDay = (iso: string, today: string) => (iso === today ? 'Hôm nay' : iso.split('-').reverse().join('/'));

function WhenFields({ form, today, formId }: { form: Form; today: string; formId?: string }) {
  return <>
    <Field form={form} name="date" label="Ngày chơi" type="date" min={today} required formId={formId} />
    <Field form={form} name="from" label="Từ giờ" type="time" formId={formId} />
    <Field form={form} name="to" label="Đến giờ" type="time" formId={formId} />
  </>;
}

/** Text filters apply live; date/time confirm through the responsive dialog. */
export function CourtSearchFilters({ applied, onApply, onReset, onAmenitiesChange }: CourtSearchFiltersProps) {
  const today = todayIso();
  const catalog = useLocationCatalog();
  const schema = useMemo(() => courtFilterSchema(today), [today]);
  const { name, city, district, ward, date, from, to } = applied;
  const form = useForm<CourtFilterValues>({ resolver: zodResolver(schema), defaultValues: { name, city, district, ward, date, from, to } });
  const isDesktop = useMediaQuery('(min-width: 48rem)');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [amenitiesOpen, setAmenitiesOpen] = useState(false);
  const watchedName = form.watch('name');
  const watchedCity = form.watch('city');
  const watchedDistrict = form.watch('district');
  const watchedWard = form.watch('ward');
  const appliedRef = useRef(applied);
  const onApplyRef = useRef(onApply);
  appliedRef.current = applied;
  onApplyRef.current = onApply;

  // Back/forward and links change the URL: show what is actually applied (keep in-progress spacing while typing).
  useEffect(() => {
    const current = form.getValues();
    const sameText = current.name.trim() === name && current.city.trim() === city && current.district.trim() === district && current.ward === ward;
    if (sameText && current.date === date && current.from === from && current.to === to) return;
    form.reset({ name, city, district, ward, date, from, to });
  }, [form, name, city, district, ward, date, from, to]);

  // Live search for the free-text filters; date/time still submit explicitly so a half-typed window is never sent.
  useEffect(() => {
    const text = (value: string) => value.trim();
    const unchanged = text(watchedName) === text(appliedRef.current.name)
      && text(watchedCity) === text(appliedRef.current.city)
      && text(watchedDistrict) === text(appliedRef.current.district) && watchedWard === appliedRef.current.ward;
    if (unchanged) return;
    const timer = window.setTimeout(() => {
      const parsed = schema.safeParse(form.getValues());
      if (parsed.success) onApplyRef.current(parsed.data, { replace: true });
    }, LIVE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [watchedName, watchedCity, watchedDistrict, watchedWard, form, schema]);

  const submit = form.handleSubmit(values => { setSheetOpen(false); onApply(values); });
  const nameField = <Field form={form} name="name" label="Tên sân hoặc cơ sở" className="[&>label]:pl-3" placeholder="VD: Phúc Thịnh" autoComplete="off" icon={Search}
    trailing={watchedName && <Button type="button" variant="ghost" size="icon" className="absolute right-0 top-0 size-10" aria-label="Xóa tên sân đang tìm"
      onClick={() => { form.setValue('name', '', { shouldDirty: true }); form.setFocus('name'); }}><X aria-hidden="true" /></Button>} />;
  const area = <LocationFields value={{ city: watchedCity, ward: watchedWard }} onChange={value => {
    form.setValue('city', value.city); form.setValue('ward', value.ward); form.setValue('district', '');
    // Catalog selections are complete values. Apply them before a pending city
    // debounce can reset a ward selected while that request is in flight.
    const parsed = schema.safeParse(form.getValues());
    if (parsed.success) onApply(parsed.data, { replace: true });
  }} />;
  const removeFilter = (key: 'name' | 'city' | 'district' | 'ward' | 'date' | 'window') => {
    const next = { name, city, district, ward, date, from, to };
    if (key === 'window') { next.from = ''; next.to = ''; }
    else next[key] = key === 'date' ? today : '';
    if (key === 'city') { next.ward = ''; next.district = ''; }
    onApply(next);
  };
  const chips = [
    ...(date !== today ? [{ key: 'date' as const, label: formatDay(date, today), removable: true }] : []),
    ...(from && to ? [{ key: 'window' as const, label: `${from}–${to}`, removable: true }] : []),
    ...(['name', 'city', 'district', 'ward'] as const).filter(key => applied[key]).map(key => ({ key, label: (key === 'city' ? catalog.data?.provinces : key === 'ward' ? catalog.data?.wards : [])?.find(item => item.code === applied[key])?.name ?? applied[key], removable: true })),
  ];

  return <form id={FORM_ID} role="search" aria-label="Tìm sân" noValidate onSubmit={submit} className="flex min-w-0 flex-col gap-3 rounded-2xl border border-border bg-card p-3 shadow-sm sm:p-4">
    <div className="grid min-w-0 grid-cols-2 items-center gap-3 min-[861px]:grid-cols-[1.2fr_1.7fr_1fr_auto]">
      <div className="col-span-2 min-w-0 min-[861px]:col-span-1">
        {nameField}
      </div>
      <div className="col-span-2 min-w-0 min-[861px]:col-span-1 min-[861px]:border-l min-[861px]:border-border min-[861px]:pl-4">
        <p className="sr-only">Khu vực</p>
        <div className="grid min-w-0 grid-cols-2 gap-2">{area}</div>
      </div>
      <Dialog open={sheetOpen} onOpenChange={setSheetOpen}>
        <DialogTrigger asChild>
          <button type="button" aria-label="Ngày & giờ" className="flex min-h-13 min-w-0 flex-col justify-center gap-1 rounded-lg px-3 py-2 text-left outline-none hover:bg-soft focus-visible:ring-2 focus-visible:ring-ring">
            <span className="text-xs font-semibold text-muted-foreground">Ngày & giờ</span>
            <span className="flex w-full min-w-0 items-center gap-2 text-sm font-semibold">
              <CalendarDays aria-hidden="true" className="size-4 shrink-0 text-primary" />
              <span className="min-w-0 flex-1">{formatDay(date, today)}{from && to ? ` · ${from}–${to}` : ''}</span>
              <ChevronDown aria-hidden="true" className="size-4 shrink-0" />
            </span>
          </button>
        </DialogTrigger>
        <DialogContent variant={isDesktop ? 'center' : 'sheet'}>
          <DialogTitle>Ngày và giờ chơi</DialogTitle>
          <DialogDescription>Chọn khung giờ để chỉ hiện sân còn trống trong khoảng đó.</DialogDescription>
          <div className="mt-5 grid grid-cols-2 gap-3 [&>*:first-child]:col-span-2">
            <WhenFields form={form} today={today} formId={FORM_ID} />
          </div>
          <div className="mt-6 flex gap-2">
            <Button type="submit" form={FORM_ID} variant="brand" className="h-12 flex-1">Áp dụng</Button>
            <Button type="button" variant="ghost" className="h-12" onClick={() => setSheetOpen(false)}>Hủy</Button>
          </div>
        </DialogContent>
      </Dialog>
      <Popover open={amenitiesOpen} onOpenChange={setAmenitiesOpen}>
        <PopoverTrigger asChild>
          <Button type="button" variant="outline" className="h-11 min-w-0 gap-2">
            <SlidersHorizontal aria-hidden="true" />Tiện ích{applied.amenities.length > 0 && <span className="rounded-full bg-accent px-2 text-xs text-primary">{applied.amenities.length}</span>}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" aria-label="Lọc tiện ích" className="w-88">
          <AmenityPicker value={applied.amenities} onChange={onAmenitiesChange} label="Lọc theo tiện ích" />
          <p className="mt-3 text-xs leading-5 text-muted-foreground">Chỉ hiện cơ sở có đủ các tiện ích bạn chọn.</p>
          {applied.amenities.length > 0 && <Button type="button" variant="ghost" className="mt-2 h-11 w-full" onClick={() => onAmenitiesChange([])}>Bỏ lọc tiện ích</Button>}
        </PopoverContent>
      </Popover>
    </div>
    {chips.length > 0 && <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3" aria-label="Bộ lọc đang áp dụng">
      <ul aria-label="Ngày và giờ đang áp dụng" className="flex min-w-0 flex-wrap gap-2">
        {chips.map(chip => <li key={chip.key} className="inline-flex min-h-9 max-w-full items-center gap-1 rounded-full border border-border bg-card pl-3 pr-2 text-xs font-medium">
          {chip.key === 'window' && <Clock3 aria-hidden="true" className="size-3.5 shrink-0" />}
          <span className="break-words [overflow-wrap:anywhere]">{chip.label}</span>
          {chip.removable && <button type="button" aria-label={chip.key === 'window' ? `Bỏ khung giờ ${chip.label}` : `Bỏ lọc ${chip.label}`}
            onClick={() => removeFilter(chip.key)} className="flex size-9 shrink-0 items-center justify-center rounded-full outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring">
            <X aria-hidden="true" className="size-3.5" />
          </button>}
        </li>)}
      </ul>
      <Button type="button" variant="ghost" className="h-11 text-xs text-muted-foreground" onClick={() => { setSheetOpen(false); setAmenitiesOpen(false); onReset(); }}>Xóa tất cả</Button>
    </div>}
  </form>;
}
