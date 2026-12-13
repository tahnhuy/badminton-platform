import { useEffect, useId, useRef, useState } from 'react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { LocationSelect } from '@/components/common/location-select';
import { TimeField } from '@/components/common/time-field';
import { useLocationCatalog } from '@/shared/hooks/use-location-catalog';
import { useReturnFocus } from '@/shared/hooks/use-return-focus';
import { Notice } from '@/features/social/components/SocialUi';
import { socialError } from '@/features/social/utils';
import type { RecruitmentDetail } from '../types/recruitment';
import type { SkillLevel } from '../types/matchmaking';
import { recruitmentApi } from '../services/recruitment-api';
import { recruitmentDateToIso } from '../utils/recruitment-date';
import { RecruitmentDateField } from './RecruitmentDateField';

export function ModernRecruitmentEdit({ detail, skills, onClose, onSaved }: { detail: RecruitmentDetail; skills: SkillLevel[]; onClose: () => void; onSaved: () => void }) {
  const local = new Date(new Date(detail.startAt).getTime() + 7 * 3600000).toISOString();
  const [data, setData] = useState({ count: String(detail.recruitmentCount), date: local.slice(0, 10).split('-').reverse().join('/'), time: local.slice(11, 16), duration: String(detail.durationMinutes),
    province: detail.playArea?.provinceCode ?? '', ward: detail.playArea?.wardCode ?? '', min: String(detail.minSkillLevelId), max: String(detail.maxSkillLevelId), fee: detail.fees?.baseFee != null ? String(Number(detail.fees.baseFee)) : '', model: detail.fees?.model ?? 'FIXED', collection: detail.fees?.collectionMethod ?? 'WALLET' });
  const hadPrecollect = detail.fees?.model === 'ACTUAL' && detail.fees.precollectAmount != null;
  const [precollect, setPrecollect] = useState(hadPrecollect); const [estimate, setEstimate] = useState({ court: '0', shuttle: '0', other: '0', count: String((detail.occupiedCount ?? 0) + 1) });
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false); const pending = useRef(false); const catalog = useLocationCatalog();
  const id = useId(); const returnFocus = useReturnFocus();
  const estimateLoaded = useRef(false);
  useEffect(() => {
    if (!hadPrecollect || estimateLoaded.current) return;
    let active = true;
    void recruitmentApi.fees(detail.id).then(fees => {
      if (!active) return;
      if (fees.estimate) setEstimate({ ...fees.estimate, count: String(fees.estimate.count) });
      estimateLoaded.current = true;
    }).catch(e => { if (active) setError(socialError(e)); });
    return () => { active = false; };
  }, [hadPrecollect, detail.id]);
  const toggleEstimate = async (checked: boolean) => {
    if (!checked || estimateLoaded.current) { setPrecollect(checked); return; }
    setBusy(true); setError('');
    try { const fees = await recruitmentApi.fees(detail.id); if (fees.estimate) setEstimate({ ...fees.estimate, count: String(fees.estimate.count) }); estimateLoaded.current = true; setPrecollect(true); }
    catch (e) { setError(socialError(e)); } finally { setBusy(false); }
  };

  const edit = (key: keyof typeof data, value: string) => setData(current => ({ ...current, [key]: value }));
  const field = (key: keyof typeof data, title: string, disabled = false) => <div className="flex flex-col gap-2"><Label htmlFor={`${id}-${key}`} className="text-xs">{title}</Label><Input id={`${id}-${key}`} className="h-11" value={data[key]} disabled={disabled || busy} onChange={e => edit(key, e.target.value)} /></div>;
  const unlockedTermsChanges = () => {
    if (!/^\d{2}\/\d{2}\/\d{4}$/.test(data.date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(data.time)) { setError('Nhập ngày dd/mm/yyyy và giờ 24 tiếng.'); return; }
    const isoDate = recruitmentDateToIso(data.date);
    if (!isoDate) { setError('Ngày chơi không hợp lệ.'); return; }
    const date = new Date(`${isoDate}T${data.time}:00+07:00`);
    return { startAt: date.toISOString(), durationMinutes: Number(data.duration), provinceCode: data.province, collectionMethod: data.collection,
      feeModel: data.model, baseFee: data.model === 'FIXED' ? data.fee : null, ...(data.model === 'ACTUAL' ? { surchargeMax: null, surchargeCondition: null } : {}) };
  };
  const save = async () => {
    if (pending.current) return;
    const changes: Record<string, unknown> = { recruitmentCount: Number(data.count), minSkillLevelId: Number(data.min), maxSkillLevelId: Number(data.max), wardCode: data.ward || null };
    if (!detail.termsLocked) {
      const terms = unlockedTermsChanges();
      if (!terms) return;
      Object.assign(changes, terms);
    }
    if (!detail.termsLocked && (data.model === 'FIXED' || (data.model === 'ACTUAL' && !precollect && hadPrecollect))) changes.precollect = null;
    if (precollect && data.model === 'ACTUAL') changes.precollect = { ...estimate, count: Number(estimate.count) };
    pending.current = true; setBusy(true); setError('');
    try { await recruitmentApi.patchV2(detail.id, detail.version!, changes); onSaved(); }
    catch (e) { setError(socialError(e)); }
    finally { pending.current = false; setBusy(false); }
  };
  return <Dialog open onOpenChange={open => { if (!open && !busy) onClose(); }}><DialogContent overlayClassName="z-130" closeDisabled={busy} onCloseAutoFocus={returnFocus} className="z-140 max-h-[92dvh] max-w-xl overflow-y-auto" aria-describedby={`${id}-hint`}><DialogTitle>Sửa buổi tìm người chơi</DialogTitle><p id={`${id}-hint`} className="my-4 text-xs leading-5 text-muted-foreground">{detail.termsLocked ? 'Lịch, tỉnh/thành và điều khoản phí đã khóa từ lần nhận người đầu. Bạn vẫn có thể đổi số tuyển và cập nhật thông tin được phép.' : 'Chưa từng nhận người nên bạn có thể điều chỉnh lịch và phí.'}</p><form className="flex flex-col gap-4" onSubmit={e => { e.preventDefault(); void save(); }}>
    {field('count', 'Số người cần tuyển thêm')}<div className="grid gap-3 sm:grid-cols-2"><div className="flex flex-col gap-2"><Label htmlFor={`${id}-date`} className="text-xs">Ngày chơi</Label><RecruitmentDateField id={`${id}-date`} value={data.date} disabled={detail.termsLocked || busy || !!detail.bookingId} onChange={value => edit('date', value)} /></div><div className="flex min-w-0 flex-col gap-2"><Label htmlFor={`${id}-time`} className="text-xs">Bắt đầu (24 tiếng)</Label><TimeField id={`${id}-time`} label="Bắt đầu (24 tiếng)" value={data.time} disabled={detail.termsLocked || !!detail.bookingId || busy} onChange={value => edit('time', value)} /></div>{field('duration', 'Thời lượng (phút)', detail.termsLocked || !!detail.bookingId)}</div>
    <div className="grid gap-3 sm:grid-cols-2"><LocationSelect label="Tỉnh / thành phố" required value={data.province} options={catalog.data?.provinces ?? []} disabled={detail.termsLocked || busy || !!detail.bookingId} onChange={value => setData(current => ({ ...current, province: value, ward: '' }))} /><LocationSelect label="Phường / xã (tùy chọn)" value={data.ward} options={catalog.data?.wards.filter(w => w.provinceCode === data.province) ?? []} disabled={busy || !!detail.bookingId} onChange={value => edit('ward', value)} /></div>
    <div className="grid gap-3 sm:grid-cols-2">{(['min', 'max'] as const).map(key => <div key={key} className="flex flex-col gap-2"><Label htmlFor={`${id}-${key}`} className="text-xs">{key === 'min' ? 'Từ trình độ' : 'Đến trình độ'}</Label><Select id={`${id}-${key}`} value={data[key]} disabled={busy} onChange={value => edit(key, value)} options={skills.map(s => ({ value: String(s.id), label: s.name }))} /></div>)}</div>
    <div className="flex flex-col gap-2"><Label htmlFor={`${id}-model`} className="text-xs">Cách tính phí</Label><Select id={`${id}-model`} value={data.model} disabled={detail.termsLocked || busy} onChange={value => edit('model', value)} options={[{ value: 'FIXED', label: 'Đã có mức phí mỗi người' }, { value: 'ACTUAL', label: 'Chia theo chi phí thực tế sau buổi' }]} /></div>
    {data.model === 'FIXED' && field('fee', 'Phí chung / người / buổi (đồng)', detail.termsLocked)}
    <div className="flex flex-col gap-2"><Label htmlFor={`${id}-collection`} className="text-xs">Hình thức thu</Label><Select id={`${id}-collection`} value={data.collection} disabled={detail.termsLocked || busy} onChange={value => edit('collection', value)} options={[{ value: 'WALLET', label: 'Thu qua ví (người chơi tự thanh toán)' }, { value: 'DIRECT', label: 'Chủ tự thu trực tiếp' }]} /></div>
    {data.model === 'ACTUAL' && <><label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-primary" checked={precollect} onChange={e => void toggleEstimate(e.target.checked)} disabled={busy} />Thiết lập hoặc điều chỉnh khoản thu trước</label>{precollect && <><div className="grid gap-3 sm:grid-cols-2">{(['court', 'shuttle', 'other', 'count'] as const).map(key => <div key={key} className="flex flex-col gap-2"><Label htmlFor={`${id}-estimate-${key}`} className="text-xs">{{ court: 'Tiền sân (đồng)', shuttle: 'Tiền cầu (đồng)', other: 'Khoản khác (đồng)', count: 'Số người chia, gồm chủ' }[key]}</Label><Input id={`${id}-estimate-${key}`} inputMode="numeric" className="h-11" value={estimate[key]} disabled={busy} onChange={e => setEstimate(current => ({ ...current, [key]: e.target.value }))} /></div>)}</div><Notice>Người đã đăng ký lúc chưa biết khoản này phải chủ động trả; không tự trừ ví họ. Khoản thu trước đã thanh toán sẽ được quyết toán bằng thực chi sau buổi.</Notice></>}</>}
    {error && <Notice error>{error}</Notice>}<div className="flex justify-end gap-2"><Button type="button" variant="outline" className="min-h-11" disabled={busy} onClick={onClose}>Để sau</Button><Button className="min-h-11" disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu thay đổi'}</Button></div>
  </form></DialogContent></Dialog>;
}
