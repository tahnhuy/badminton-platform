import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, CalendarDays, ImagePlus, Info, MapPin, Users, Wallet, X } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { LocationSelect } from '@/components/common/location-select';
import { useLocationCatalog } from '@/shared/hooks/use-location-catalog';
import { useReturnFocus } from '@/shared/hooks/use-return-focus';
import { useApiResource } from '@/shared/hooks/useApiResource';
import { normalizeSearchText } from '@/shared/utils/search';
import { socialApi } from '@/features/social/api';
import { socialError } from '@/features/social/utils';
import { Notice } from '@/features/social/components/SocialUi';
import type { PostCard } from '@/features/social/types';
import type { MyBookingsResponse } from '@/features/booking/types/booking';
import type { ModernRecruitmentDraft } from '../types/recruitment-v2';
import type { SkillLevel } from '../types/matchmaking';
import { RecruitmentDateField } from './RecruitmentDateField';
import { dong } from '../utils/recruitment-presentation';

const integer = z.string().regex(/^\d{1,12}$/, 'Nhập số nguyên không âm');
const clock = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Nhập giờ theo dạng 19:00');
const schema = z.object({
  date: z.string().regex(/^\d{2}\/\d{2}\/\d{4}$/, 'Nhập ngày theo dạng dd/mm/yyyy'), start: clock, end: z.union([clock, z.literal('24:00')]),
  province: z.string().min(1, 'Chọn tỉnh/thành phố'), ward: z.string(), count: integer,
  min: z.string().min(1, 'Chọn trình độ'), max: z.string().min(1, 'Chọn trình độ'),
  venue: z.enum(['NONE', 'EXTERNAL', 'BOOKING']), bookingId: z.string(), courtName: z.string().max(120), address: z.string().max(200),
  model: z.enum(['FIXED', 'ACTUAL']), collection: z.enum(['WALLET', 'DIRECT']), fee: z.string(), surcharge: z.string(), condition: z.string().max(200),
  precollect: z.boolean(), courtCost: integer, shuttleCost: integer, otherCost: integer, splitCount: integer,
  title: z.string().max(120), body: z.string().max(2000),
}).superRefine((v, ctx) => {
  const add = (path: keyof typeof v, message: string) => ctx.addIssue({ code: 'custom', path: [path], message });
  if (Number(v.count) < 1 || Number(v.count) > 2147483647) add('count', 'Nhập số người cần tuyển thêm lớn hơn 0');
  const [d, m, y] = v.date.split('/'); const date = new Date(`${y}-${m}-${d}T${v.start}:00+07:00`);
  if (!Number.isFinite(date.getTime()) || new Date(date.getTime() + 7 * 3600000).toISOString().slice(0, 10) !== `${y}-${m}-${d}`) add('date', 'Ngày chơi không hợp lệ');
  if (v.start === v.end) add('end', 'Giờ kết thúc phải khác giờ bắt đầu');
  if (v.model === 'FIXED' && !/^\d{1,12}$/.test(v.fee)) add('fee', 'Nhập mức phí chung, bằng 0 nếu miễn phí');
  if (v.model === 'FIXED' && v.surcharge && !/^\d{1,12}$/.test(v.surcharge)) add('surcharge', 'Nhập mức phụ thu tối đa hợp lệ');
  if (v.model === 'FIXED' && Number(v.surcharge) > 0 && !v.condition.trim()) add('condition', 'Ghi rõ khi nào phát sinh phụ thu');
  if (v.model === 'ACTUAL' && v.precollect && Number(v.splitCount) < 1) add('splitCount', 'Số người chia phải gồm cả chủ kèo');
  if (v.venue === 'BOOKING' && !v.bookingId) add('bookingId', 'Chọn lịch đặt sân của bạn');
});
type Values = z.infer<typeof schema>;

function Field({ id, title, children, error }: { id: string; title: string; children: ReactNode; error?: string }) {
  return <div className="flex min-w-0 flex-col gap-2"><Label htmlFor={id} className="text-xs font-semibold">{title}</Label>{children}{error && <span id={`${id}-error`} className="text-xs text-danger">{error}</span>}</div>;
}
function Section({ number, title, children }: { number: number; title: string; children: ReactNode }) {
  return <section className="flex flex-col gap-4 border-b border-border pb-6 last:border-0"><h3 className="flex items-center gap-2 text-base font-bold"><span className="flex size-6 items-center justify-center rounded-md bg-success-bg text-xs text-success">{number}</span>{title}</h3>{children}</section>;
}

export function RecruitmentComposer({ skills, onClose, onSaved }: { skills: SkillLevel[]; onClose: () => void; onSaved: (post: PostCard) => void }) {
  const id = useId(); const returnFocus = useReturnFocus(); const catalog = useLocationCatalog();
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { date: '', start: '', end: '', province: '', ward: '', count: '3', min: String(skills[0]?.id ?? ''), max: String(skills.at(-1)?.id ?? ''), venue: 'NONE', bookingId: '', courtName: '', address: '', model: 'FIXED', collection: 'WALLET', fee: '', surcharge: '', condition: '', precollect: false, courtCost: '0', shuttleCost: '0', otherCost: '0', splitCount: '4', title: '', body: '' } });
  const v = useWatch({ control: form.control }) as Values;
  useEffect(() => { if (!form.getValues('min') && skills.length) { form.setValue('min', String(skills[0].id)); form.setValue('max', String(skills.at(-1)!.id)); } }, [form, skills]);
  const booked = useApiResource<MyBookingsResponse>(v.venue === 'BOOKING' ? '/api/v1/bookings/my-bookings?status=CONFIRMED&timeScope=UPCOMING&limit=100' : null);
  const [files, setFiles] = useState<File[]>([]); const [previews, setPreviews] = useState<string[]>([]);
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false); const pending = useRef(false);
  const request = useRef<{ signature: string; files: File[]; key: string } | null>(null);
  useEffect(() => { const urls = files.map(file => URL.createObjectURL(file)); setPreviews(urls); return () => urls.forEach(url => URL.revokeObjectURL(url)); }, [files]);
  const set = (key: keyof Values, value: string | boolean) => form.setValue(key, value, { shouldDirty: true, shouldValidate: form.formState.isSubmitted });
  const bind = (key: keyof Values) => ({ ...form.register(key), 'aria-invalid': !!form.formState.errors[key], 'aria-describedby': form.formState.errors[key] ? `${id}-${key}-error` : undefined, className: 'h-11' });
  const field = (key: keyof Values, title: string, options: { readOnly?: boolean; placeholder?: string; inputMode?: 'numeric'; type?: string } = {}) => <Field id={`${id}-${key}`} title={title} error={form.formState.errors[key]?.message}><Input id={`${id}-${key}`} {...bind(key)} {...options} /></Field>;
  const addFiles = (incoming: File[]) => {
    if (files.length + incoming.length > 4) { setError('Mỗi bài có tối đa 4 ảnh.'); return; }
    if (incoming.some(f => !['image/jpeg', 'image/png', 'image/webp'].includes(f.type) || f.size > 5 * 1024 * 1024)) { setError('Chọn ảnh JPEG, PNG hoặc WebP, mỗi ảnh tối đa 5MB.'); return; }
    setFiles(current => [...current, ...incoming]); setError('');
  };
  const selectBooking = (key: string) => {
    set('bookingId', key); const b = booked.data?.data.find(row => String(row.id) === key); if (!b) return;
    set('date', b.bookingDate.split('-').reverse().join('/')); set('start', b.startTime.slice(0, 5)); set('end', b.endTime.slice(0, 5));
    const clean = (value: string) => normalizeSearchText(value).replace(/^(thanh pho|tinh|tp\.?)[\s]+/, '').trim();
    const province = catalog.data?.provinces.find(p => [p.code, p.name, ...(p.aliases ?? [])].some(alias => clean(alias) === clean(b.facility.city)));
    set('province', province?.code ?? ''); set('ward', '');
  };
  const submit = (publish: boolean) => form.handleSubmit(async value => {
    if (pending.current) return;
    const min = skills.find(s => s.id === Number(value.min)); const max = skills.find(s => s.id === Number(value.max));
    if (!min || !max || min.rank > max.rank) { form.setError('max', { message: 'Khoảng trình độ không hợp lệ' }); return; }
    const [day, month, year] = value.date.split('/');
    const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
    const difference = minutes(value.end) - minutes(value.start);
    const recruitment: ModernRecruitmentDraft = { modelVersion: 2, startAt: new Date(`${year}-${month}-${day}T${value.start}:00+07:00`).toISOString(), durationMinutes: difference > 0 ? difference : difference + 1440, recruitmentCount: Number(value.count), provinceCode: value.province, wardCode: value.ward || null, minSkillLevelId: Number(value.min), maxSkillLevelId: Number(value.max), feeModel: value.model, collectionMethod: value.collection,
      baseFee: value.model === 'FIXED' ? value.fee : null, surchargeMax: value.model === 'FIXED' && value.surcharge ? value.surcharge : null, surchargeCondition: value.model === 'FIXED' && value.surcharge ? value.condition.trim() || null : null,
      court: value.venue === 'BOOKING' ? { kind: 'BOOKING', bookingId: Number(value.bookingId) } : value.venue === 'EXTERNAL' ? { kind: 'EXTERNAL', name: value.courtName.trim() || null, address: value.address.trim() || null } : { kind: 'NONE' },
      precollect: value.model === 'ACTUAL' && value.precollect ? { court: value.courtCost, shuttle: value.shuttleCost, other: value.otherCost, count: Number(value.splitCount) } : null };
    const payload = { type: 'MATCH_FINDING' as const, title: value.title.trim(), body: value.body.trim(), publish, recruitment };
    const signature = JSON.stringify(payload);
    if (!request.current || request.current.signature !== signature || files.some((f, i) => request.current!.files[i] !== f) || files.length !== request.current.files.length) request.current = { signature, files: [...files], key: crypto.randomUUID() };
    pending.current = true; setBusy(true); setError('');
    try { onSaved(await socialApi.create({ ...payload, clientRequestId: request.current.key }, files)); }
    catch (e) { setError(socialError(e)); }
    finally { pending.current = false; setBusy(false); }
  })();
  const chosen = booked.data?.data.find(b => String(b.id) === v.bookingId);
  const area = [catalog.data?.wards.find(w => w.code === v.ward)?.name, catalog.data?.provinces.find(p => p.code === v.province)?.name].filter(Boolean).join(', ');
  return <Dialog open onOpenChange={open => { if (!open && !busy) onClose(); }}><DialogContent overlayClassName="z-130" closeDisabled={busy} onCloseAutoFocus={returnFocus} aria-describedby={`${id}-intro`} className="z-140 flex max-h-[92dvh] max-w-5xl flex-col overflow-hidden p-0">
    <header className="shrink-0 border-b border-border px-5 py-5 sm:px-6"><DialogTitle>Hẹn một buổi chơi</DialogTitle><p id={`${id}-intro`} className="mt-2 text-xs text-muted-foreground">Điền thông tin chính trước, lời nhắn và ảnh để sau.</p></header>
    <form className="flex min-h-0 flex-1 flex-col" onSubmit={e => { e.preventDefault(); void submit(true); }} noValidate>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6"><fieldset disabled={busy} className="grid min-w-0 items-start gap-6 disabled:opacity-70 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="flex min-w-0 flex-col gap-6">
          <Section number={1} title="Lịch chơi & khu vực"><div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Field id={`${id}-date`} title="Ngày chơi" error={form.formState.errors.date?.message}><RecruitmentDateField id={`${id}-date`} value={v.date} disabled={v.venue === 'BOOKING'} invalid={!!form.formState.errors.date} onChange={value => set('date', value)} /></Field>
            {field('start', 'Bắt đầu', { placeholder: '19:00', readOnly: v.venue === 'BOOKING' })}{field('end', 'Kết thúc', { placeholder: '21:00', readOnly: v.venue === 'BOOKING' })}
          </div><p className="text-xs text-muted-foreground">Giờ Việt Nam · giờ 24 tiếng. Kết thúc sớm hơn giờ bắt đầu được hiểu là ngày kế tiếp.</p>
          <Field id={`${id}-venue`} title="Thông tin sân"><Select id={`${id}-venue`} value={v.venue} onChange={value => set('venue', value)} options={[{ value: 'NONE', label: 'Chưa cập nhật sân' }, { value: 'EXTERNAL', label: 'Tự nhập sân' }, { value: 'BOOKING', label: 'Lịch đặt sân của tôi' }]} /></Field>
          {v.venue === 'BOOKING' && <><Field id={`${id}-bookingId`} title="Chọn lịch đã đặt" error={form.formState.errors.bookingId?.message}><Select id={`${id}-bookingId`} value={v.bookingId} onChange={selectBooking} options={[{ value: '', label: booked.loading ? 'Đang tải lịch đã đặt…' : 'Chọn lịch đặt sân' }, ...(booked.data?.data ?? []).map(b => ({ value: String(b.id), label: `${b.bookingDate.split('-').reverse().join('/')} · ${b.startTime.slice(0, 5)}–${b.endTime.slice(0, 5)} · ${b.facility.name}` }))]} /></Field>{booked.error && <Notice error>Không tải được lịch đặt sân.<Button type="button" variant="outline" onClick={booked.reload}>Tải lại</Button></Notice>}{!booked.loading && booked.data && !booked.data.data.length && <Notice>Bạn chưa có lịch đặt sân sắp tới đã thanh toán. Có thể chọn tự nhập sân hoặc chưa cập nhật sân.</Notice>}<Notice>Lịch, khu vực và địa chỉ được điền từ lịch đã đặt. Tiền sân và phí tham gia được theo dõi riêng.</Notice></>}
          <div className="grid gap-3 sm:grid-cols-2"><LocationSelect id={`${id}-province`} label="Tỉnh / thành phố" value={v.province} required disabled={v.venue === 'BOOKING'} loading={catalog.isPending} options={catalog.data?.provinces ?? []} error={catalog.isError ? 'Không tải được khu vực' : form.formState.errors.province?.message} onRetry={() => void catalog.refetch()} onChange={value => { set('province', value); set('ward', ''); }} />
            <LocationSelect label="Phường / xã (tùy chọn)" value={v.ward} disabled={!v.province || v.venue === 'BOOKING'} options={catalog.data?.wards.filter(w => w.provinceCode === v.province) ?? []} onChange={value => set('ward', value)} /></div>
          {v.venue === 'EXTERNAL' && <div className="grid gap-3 sm:grid-cols-2">{field('courtName', 'Tên sân (tùy chọn)')}{field('address', 'Địa chỉ (tùy chọn)')}</div>}
          <p className="text-xs leading-5 text-muted-foreground">Bạn có thể đặt sân ngoài và tự hẹn nhau; cập nhật sân trên web là tùy chọn.</p></Section>
          <Section number={2} title="Tìm thêm bạn chơi">{field('count', 'Số người cần tuyển thêm', { inputMode: 'numeric' })}<p className="text-xs text-muted-foreground">Không tính bạn và những người đã có sẵn trong nhóm.</p><div className="grid gap-3 sm:grid-cols-2">{(['min', 'max'] as const).map(key => <Field key={key} id={`${id}-${key}`} title={key === 'min' ? 'Từ trình độ' : 'Đến trình độ'} error={form.formState.errors[key]?.message}><Select id={`${id}-${key}`} value={v[key]} onChange={value => set(key, value)} options={[{ value: '', label: 'Chọn trình độ' }, ...skills.map(s => ({ value: String(s.id), label: s.name }))]} /></Field>)}</div></Section>
          <Section number={3} title="Chi phí tham gia"><Field id={`${id}-model`} title="Cách tính phí"><Select id={`${id}-model`} value={v.model} onChange={value => set('model', value)} options={[{ value: 'FIXED', label: 'Một mức phí chung / người / buổi' }, { value: 'ACTUAL', label: 'Chia theo chi phí thực tế' }]} /></Field>
          {v.model === 'FIXED' ? <>{field('fee', 'Mức phí chung (đồng)', { inputMode: 'numeric', placeholder: 'Ví dụ: 70000' })}<details className="rounded-lg bg-soft p-3"><summary className="cursor-pointer text-sm font-semibold">Có thể phát sinh phụ thu?</summary><div className="mt-3 flex flex-col gap-3">{field('surcharge', 'Phụ thu tối đa mỗi người (đồng)', { inputMode: 'numeric', placeholder: 'Ví dụ: 5000' })}{field('condition', 'Điều kiện phụ thu', { placeholder: 'Ví dụ: hao cầu hơn dự kiến' })}<p className="text-xs text-muted-foreground">Công bố để người chơi biết; không tự thu trước mức phụ thu này.</p></div></details></> : <><Notice>Chưa biết chi phí vẫn có thể tìm người. Chủ nhập thực chi và số người chia sau buổi chơi.</Notice><label className="flex min-h-11 items-center gap-2 text-sm font-semibold"><input type="checkbox" className="size-4 accent-primary" {...form.register('precollect')} />Tính khoản thu trước (tùy chọn)</label>{v.precollect && <div className="grid gap-3 rounded-lg bg-soft p-4 sm:grid-cols-2">{field('courtCost', 'Tiền sân dự kiến (đồng)', { inputMode: 'numeric' })}{field('shuttleCost', 'Tiền cầu dự kiến (đồng)', { inputMode: 'numeric' })}{field('otherCost', 'Khoản khác (đồng)', { inputMode: 'numeric' })}{field('splitCount', 'Số người chia, gồm cả chủ', { inputMode: 'numeric' })}</div>}</>}
          <Field id={`${id}-collection`} title="Hình thức thu"><Select id={`${id}-collection`} value={v.collection} onChange={value => set('collection', value)} options={[{ value: 'DIRECT', label: 'Chủ kèo tự thu trực tiếp' }, { value: 'WALLET', label: 'Thu qua ví khi chốt' }]} /></Field><p className="text-xs leading-5 text-muted-foreground">{v.collection === 'WALLET' ? 'Thu riêng từng người khi chủ chốt. Nếu ví chưa đủ, người chơi vẫn giữ suất; chủ có thể xác nhận đã thu trực tiếp.' : 'Bạn tự thu tiền mặt hoặc chuyển khoản rồi xác nhận từng người trên bảng phí. Người chơi cũng có thể chủ động trả bằng ví; bài này không tự trừ ví khi chốt.'}</p></Section>
          <Section number={4} title="Lời nhắn & hình ảnh">{field('title', 'Tên buổi chơi (tùy chọn)', { placeholder: 'Ví dụ: Giao lưu tối thứ sáu' })}<Field id={`${id}-body`} title="Lời nhắn (tùy chọn)"><Textarea id={`${id}-body`} rows={4} maxLength={2000} placeholder="Giới thiệu nhóm, cách liên hệ, lưu ý khi tham gia…" {...form.register('body')} onPaste={e => { const incoming = Array.from(e.clipboardData.files).filter(f => f.type.startsWith('image/')); if (incoming.length) { e.preventDefault(); addFiles(incoming); } }} /></Field>
          <label className="relative inline-flex min-h-11 cursor-pointer items-center gap-2 self-start rounded-lg border border-border px-4 text-sm font-semibold hover:bg-accent has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"><ImagePlus aria-hidden="true" className="size-4" />Thêm ảnh<input className="absolute inset-0 cursor-pointer opacity-0" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={e => { addFiles(Array.from(e.target.files ?? [])); e.target.value = ''; }} /></label>
          <p className="text-xs text-muted-foreground">Tối đa 4 ảnh, mỗi ảnh 5MB.</p><div className="flex flex-wrap gap-2">{previews.map((url, i) => <div className="relative size-20" key={url}><img src={url} alt={`Ảnh buổi chơi ${i + 1}`} className="size-full rounded-lg object-cover" /><Button type="button" variant="outline" className="absolute right-0 top-0 size-7 rounded-full p-0" aria-label={`Bỏ ảnh ${i + 1}`} onClick={() => setFiles(current => current.filter((_, n) => n !== i))}><X aria-hidden="true" /></Button></div>)}</div></Section>
        </div>
        <aside className="flex min-w-0 flex-col gap-4 rounded-2xl border border-border bg-soft p-5 lg:sticky lg:top-0" aria-label="Xem trước lời hẹn"><p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Xem trước lời hẹn</p><Badge variant="success" className="self-start">Tuyển thêm {v.count || '…'} người</Badge><h3 className="text-lg font-bold wrap-anywhere">{v.title || 'Buổi chơi cùng bạn mới'}</h3><p className="flex gap-2 text-xs"><CalendarDays aria-hidden="true" className="size-4 shrink-0 text-primary" />{v.date || 'Chọn ngày'} · {v.start || '…'}–{v.end || '…'}{v.end && v.start && v.end <= v.start && v.end !== v.start ? ' (ngày kế tiếp)' : ''}</p><p className="flex gap-2 text-xs"><MapPin aria-hidden="true" className="size-4 shrink-0 text-primary" />{chosen?.facility.name || v.courtName || area || 'Chọn khu vực chơi'}</p><p className="flex gap-2 text-xs"><Users aria-hidden="true" className="size-4 shrink-0 text-primary" />{skills.find(s => String(s.id) === v.min)?.name ?? 'Chọn trình độ'} – {skills.find(s => String(s.id) === v.max)?.name ?? '…'}</p>
          <div className="border-t border-border pt-4"><p className="flex items-center gap-2 text-2xl font-bold"><Wallet aria-hidden="true" className="size-5 text-primary" />{v.model === 'FIXED' ? v.fee ? dong(v.fee) : 'Nhập mức phí' : 'Chia thực tế'}</p><p className="mt-1 text-xs text-muted-foreground">{v.model === 'FIXED' ? '/ người / buổi' : v.precollect ? `Thu trước dự kiến ${dong(Math.floor((Number(v.courtCost) + Number(v.shuttleCost) + Number(v.otherCost)) / Math.max(1, Number(v.splitCount))))} / người` : 'Chưa xác định số tiền'}</p>{v.model === 'FIXED' && Number(v.surcharge) > 0 && <p className="mt-2 text-xs">Có thể phụ thu tối đa {dong(v.surcharge)}: {v.condition || 'bổ sung điều kiện'}.</p>}<p className="mt-3 text-xs text-muted-foreground">{v.collection === 'WALLET' ? 'Thu qua ví khi chốt' : 'Chủ kèo tự thu trực tiếp'}</p></div>
          <p className="flex gap-2 text-xs leading-5 text-muted-foreground"><Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />Bạn có thể mời bạn chơi trước khi công khai. Yêu cầu và lời mời đang chờ không giữ suất.</p>
        </aside>
      </fieldset>{error && <div className="mt-4"><Notice error>{error}</Notice></div>}{Object.keys(form.formState.errors).length > 0 && <p role="alert" className="mt-4 text-sm text-danger">Kiểm tra các mục đang báo lỗi trước khi đăng.</p>}</div>
      <footer className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-border bg-card p-4 sm:px-6"><span className="mr-auto text-xs text-muted-foreground" role="status">{busy ? 'Đang lưu lời hẹn…' : 'Đăng xong bạn vẫn có thể mời và quản lý người chơi.'}</span><Button type="button" variant="outline" className="min-h-11" disabled={busy} onClick={() => void submit(false)}>Tạo chưa công khai</Button><Button className="min-h-11" disabled={busy} type="submit">{busy ? 'Đang đăng…' : 'Đăng tìm người'}<ArrowRight aria-hidden="true" /></Button></footer>
    </form>
  </DialogContent></Dialog>;
}
