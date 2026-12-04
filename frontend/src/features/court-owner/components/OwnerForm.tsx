import { LocationFields } from '@/components/common/location-fields';
import { MoneyPreview } from '@/components/common/money-preview';
import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import type { Field } from './owner-fields';
/**
 * `children`: extra inputs owned by the caller (photos, amenities…), rendered before the submit button.
 * `validate`: caller check run before submitting; return false to stop (the caller shows its own error).
 */
export function OwnerForm({ fields, initial = {}, title, submit, busy, disabled, children, validate }: { fields: Field[]; initial?: Record<string, unknown>; title: string; submit: (values: Record<string, unknown>) => void; busy?: boolean; disabled?: boolean; children?: ReactNode; validate?: () => boolean }) {
  const prefix = useId();
  const [location, setLocation] = useState({ city: String(initial.provinceCode ?? ''), ward: String(initial.wardCode ?? ''), district: '' });
  const [locationError, setLocationError] = useState('');
  const hasLocation = fields.some(field => field.name === 'city');
  const [moneyDrafts, setMoneyDrafts] = useState<Record<string, string>>({});
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (busy || disabled) return;
    const locationMissing = hasLocation && (!location.city || !location.ward);
    if (locationMissing) setLocationError('Chọn tỉnh/thành phố và phường/xã trong danh mục.');
    const callerValid = validate ? validate() : true;
    if (locationMissing || !callerValid) return;
    const form = new FormData(event.currentTarget);
    const values = Object.fromEntries(fields.map(field => {
      const value = String(form.get(field.name) ?? '').trim();
      return [field.name, field.type === 'number' ? Number(value) : value === '' && ['ward', 'validTo'].includes(field.name) ? null : value];
    }));
    submit(values);
  }
  return <form onSubmit={save} className="flex min-w-0 flex-col gap-4"><fieldset className="flex min-w-0 flex-col gap-5 disabled:opacity-75" disabled={busy || disabled}>
    <div className="grid min-w-0 gap-4 sm:grid-cols-2">{hasLocation && <><LocationFields value={location} onChange={value => { setLocation({ ...value, district: '' }); setLocationError(''); }} required names disabled={busy || disabled} errors={{ ward: locationError }} />{initial.district ? <p className="text-xs text-muted-foreground sm:col-span-2">Quận/huyện cũ (tham khảo): {String(initial.district)}</p> : null}</>}{fields.filter(field => !['city', 'district', 'ward'].includes(field.name)).map(field => <div key={field.name} className={field.type === 'textarea' ? 'flex min-w-0 flex-col gap-2 sm:col-span-2' : 'flex min-w-0 flex-col gap-2'}><Label htmlFor={prefix + field.name} className="text-sm font-semibold">{field.label}{field.required && <span aria-hidden="true" className="text-destructive"> *</span>}</Label>
      {field.type === 'textarea' ? <Textarea id={prefix + field.name} name={field.name} aria-label={field.label} required={field.required} defaultValue={String(initial[field.name] ?? '')} maxLength={5000} /> : <Input className="h-11 rounded-lg bg-card px-3 text-sm motion-safe:focus-visible:translate-y-0" id={prefix + field.name} name={field.name} aria-label={field.label} onChange={field.money ? event => setMoneyDrafts(current => ({ ...current, [field.name]: event.target.value })) : undefined} type={field.type ?? 'text'} required={field.required} step={field.type === 'number' ? 'any' : undefined} defaultValue={String(initial[field.name] ?? '').slice(0, field.type === 'time' ? 5 : undefined)} />}
      {field.money && <MoneyPreview value={moneyDrafts[field.name] ?? String(initial[field.name] ?? '')} suffix="/giờ" />}
    </div>)}</div>{children}<Button className="h-11 self-start" type="submit">{busy ? 'Đang lưu…' : title}</Button>
  </fieldset></form>;
}
