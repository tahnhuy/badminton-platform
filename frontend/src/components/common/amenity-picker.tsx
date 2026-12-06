import { useId } from 'react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { FACILITY_AMENITIES } from '@/shared/constants/facility-amenities';

/** Amenities of a facility (plan 20): toggle chips from the fixed catalogue. */
export function AmenityPicker({ value, onChange, disabled, label = 'Tiện ích' }: {
  value: string[]; onChange: (value: string[]) => void; disabled?: boolean; label?: string;
}) {
  const labelId = useId();
  // Keep the catalogue order whatever order the chips were toggled in.
  const ordered = (codes: string[]) => FACILITY_AMENITIES.map(item => item.code).filter(code => codes.includes(code));
  return <div className="flex min-w-0 flex-col gap-2">
    <span id={labelId} className="text-sm font-semibold">{label}</span>
    <ToggleGroup type="multiple" value={value} onValueChange={next => onChange(ordered(next))} disabled={disabled}
      aria-labelledby={labelId} className="flex-wrap justify-start gap-2 bg-transparent p-0">
      {FACILITY_AMENITIES.map(({ code, label: name, Icon }) => <ToggleGroupItem key={code} value={code}
        className="flex-none rounded-full border border-border bg-card px-3.5 data-[state=on]:border-primary/40 data-[state=on]:bg-accent data-[state=on]:text-primary">
        <Icon aria-hidden="true" className="size-4" />{name}
      </ToggleGroupItem>)}
    </ToggleGroup>
  </div>;
}
