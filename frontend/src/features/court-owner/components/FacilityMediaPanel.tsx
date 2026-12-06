import { useFacilityImagePolicy } from '@/shared/hooks/use-facility-image-policy';
import { FacilityImagePolicyNotice } from '@/components/common/facility-image-policy-notice';
import { photosError } from '@/components/common/facility-extras';
import { useId, useState } from 'react';
import { Images, ListChecks } from 'lucide-react';
import { FacilityPhotoGrid } from '@/components/common/facility-photo-grid';
import { AmenityPicker } from '@/components/common/amenity-picker';
import { ContentPanel } from '@/components/common/content-panel';
import { ImageSetField } from '@/components/common/image-set-field';
import { existingImageItems, imageSetParts, type ImageSetItem } from '@/components/common/image-set';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { FACILITY_RULES_MAX } from '@/shared/constants/facility-amenities';
import { useOwnerAction } from '../hooks/useOwnerAction';
import { ownerApi } from '../services/owner-api';
import type { Facility } from '../types/owner';
import { Feedback } from './OwnerUi';

const dateTime = (value: string | null) => value ? new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date(value)) : '';

/**
 * Plan 20 on the Owner facility page: the photos shown to players and their change proposal (needs Admin
 * review; the approved photos stay live meanwhile), plus amenities and house rules (saved at once).
 */
export function FacilityMediaPanel({ facility, reload }: { facility: Facility; reload: () => void }) {
  const policy = useFacilityImagePolicy();
  const images = facility.images ?? [];
  const pending = facility.pendingImageChange ?? null;
  const rejection = !pending ? facility.lastImageRejection ?? null : null;
  const rejected = facility.status === 'REJECTED';
  const approved = ['ACTIVE', 'SUSPENDED'].includes(facility.status);
  const action = useOwnerAction();
  const extrasAction = useOwnerAction();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<ImageSetItem[]>([]);
  const [draftError, setDraftError] = useState('');
  const [amenities, setAmenities] = useState(facility.amenities ?? []);
  const [rules, setRules] = useState(facility.rules ?? '');
  const rulesId = useId();

  const openEditor = () => { setDraft(rejected ? [] : existingImageItems(images)); setDraftError(''); setEditing(true); };
  const submitChange = () => {
    if (!policy.data?.enabled || policy.isError) return;
    const message = photosError(draft, policy.data);
    if (message) { setDraftError(message); return; }
    const { files, order } = imageSetParts(draft);
    const body = new FormData();
    body.append('payload', JSON.stringify(rejected ? {} : { order }));
    files.forEach(file => body.append('images', file));
    void action.run(() => ownerApi.upload(`/facilities/${facility.id}/${rejected ? 'resubmit' : 'image-changes'}`, body), () => { setEditing(false); reload(); });
  };

  return <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
    <ContentPanel title="Ảnh cơ sở" icon={Images}>
      <p className="text-sm leading-6 text-muted-foreground">Người chơi thấy các ảnh này ở trang tìm sân và trang cơ sở. Đổi ảnh cần Admin duyệt; ảnh hiện tại vẫn hiển thị trong lúc chờ.</p>
      <FacilityImagePolicyNotice />
      {images.length ? <FacilityPhotoGrid images={images} label="Ảnh hiện tại" />
        : <p className="rounded-lg bg-caution-bg p-4 text-sm leading-6">Cơ sở chưa có ảnh.{policy.data?.enabled && <> Hãy bổ sung ít nhất {policy.data.min} ảnh để người chơi dễ chọn sân.</>}</p>}
      {pending && <section aria-label="Bộ ảnh chờ duyệt" className="flex flex-col gap-3 rounded-lg border border-border bg-soft p-4">
        <p className="text-sm"><strong>Bộ ảnh mới đang chờ Admin duyệt</strong> <span className="text-muted-foreground">· gửi lúc {dateTime(pending.submittedAt)}</span></p>
        <FacilityPhotoGrid images={pending.images} label="Ảnh đề xuất" />
        <Button type="button" variant="outline" className="h-11 self-start" disabled={action.busy}
          onClick={() => void action.run(() => ownerApi.remove(`/facilities/${facility.id}/image-changes/pending`), reload)}>Rút đề xuất</Button>
      </section>}
      {rejection && <p role="status" className="rounded-lg bg-danger-bg p-4 text-sm leading-6 text-danger">Đề xuất đổi ảnh gần nhất bị từ chối{rejection.reason ? `: ${rejection.reason}` : '.'}</p>}
      {(approved || rejected) && !pending && <Button type="button" className="h-11 self-start" disabled={!policy.data?.enabled || policy.isError} onClick={openEditor}>{rejected ? 'Cập nhật ảnh và gửi lại hồ sơ' : images.length ? 'Đổi ảnh' : 'Bổ sung ảnh'}</Button>}
      {!approved && !rejected && <p className="text-sm text-muted-foreground">Ảnh gửi kèm hồ sơ cơ sở được Admin xem khi duyệt.</p>}
      {!editing && <Feedback {...action} />}
    </ContentPanel>

    <ContentPanel title="Tiện ích và quy định" icon={ListChecks}>
      <form className="flex min-w-0 flex-col gap-5" onSubmit={event => {
        event.preventDefault();
        void extrasAction.run(() => ownerApi.write(`/facilities/${facility.id}`, { amenities, rules: rules.trim() || null }, 'PUT'), reload);
      }}>
        <fieldset className="flex min-w-0 flex-col gap-5 disabled:opacity-75" disabled={extrasAction.busy || facility.status === 'PENDING_APPROVAL'}>
          <AmenityPicker value={amenities} onChange={setAmenities} />
          <div className="flex min-w-0 flex-col gap-2">
            <Label htmlFor={rulesId} className="text-sm font-semibold">Quy định và lưu ý</Label>
            <Textarea id={rulesId} rows={5} maxLength={FACILITY_RULES_MAX} value={rules} onChange={event => setRules(event.target.value)}
              placeholder="VD: Mang giày thể thao chuyên dụng. Hủy trước 2 giờ để được hoàn tiền." />
          </div>
          <Button type="submit" className="h-11 self-start">{extrasAction.busy ? 'Đang lưu…' : 'Lưu tiện ích và quy định'}</Button>
        </fieldset>
        {facility.status === 'PENDING_APPROVAL' && <p className="text-sm text-muted-foreground">Hồ sơ đang chờ duyệt nên chưa sửa được.</p>}
        <Feedback {...extrasAction} />
      </form>
    </ContentPanel>

    <Dialog open={editing} onOpenChange={open => { if (!open && !action.busy) setEditing(false); }}>
      <DialogContent variant="side" className="flex flex-col gap-5" onInteractOutside={event => event.preventDefault()}>
        <DialogTitle>{rejected ? 'Cập nhật ảnh và gửi lại hồ sơ' : 'Đổi ảnh cơ sở'}</DialogTitle>
        <DialogDescription>{rejected ? 'Chọn lại toàn bộ bộ ảnh theo giới hạn hiện tại để gửi lại hồ sơ cơ sở. Ảnh đầu tiên là ảnh bìa.' : 'Giữ, thêm, sắp xếp ảnh rồi gửi Admin duyệt. Ảnh đầu tiên là ảnh bìa.'}</DialogDescription>
        <FacilityImagePolicyNotice />
        {policy.data && <div hidden={!policy.data.enabled}><ImageSetField label="Bộ ảnh mới" value={draft} onChange={next => { setDraft(next); if (draftError) setDraftError(photosError(next, policy.data!)); }}
          min={policy.data.min} max={policy.data.max} error={draftError ? photosError(draft, policy.data) : undefined} disabled={action.busy || policy.isError || !policy.data.enabled} /></div>}
        <div className="flex flex-wrap gap-2">
          <Button type="button" className="h-11" disabled={action.busy || !policy.data?.enabled || policy.isError} onClick={submitChange}>{action.busy ? 'Đang gửi…' : 'Gửi Admin duyệt'}</Button>
          <Button type="button" variant="outline" className="h-11" disabled={action.busy} onClick={() => setEditing(false)}>Hủy</Button>
        </div>
        <Feedback {...action} />
      </DialogContent>
    </Dialog>
  </div>;
}
