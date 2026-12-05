import { useFacilityImagePolicy } from '@/shared/hooks/use-facility-image-policy';
import { FacilityImagePolicyNotice } from './facility-image-policy-notice';
import { useId } from 'react';
import { AmenityPicker } from '@/components/common/amenity-picker';
import { ImageSetField } from '@/components/common/image-set-field';
import type { FacilityExtrasDraft } from './facility-extras';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { FACILITY_RULES_MAX } from '@/shared/constants/facility-amenities';

export function FacilityExtrasFields({ value, onChange, photoError, disabled }: {
  value: FacilityExtrasDraft; onChange: (value: FacilityExtrasDraft) => void; photoError?: string; disabled?: boolean;
}) {
  const rulesId = useId();
  const policy = useFacilityImagePolicy();
  return <div className="flex min-w-0 flex-col gap-5 border-t border-border pt-5">
    <FacilityImagePolicyNotice />
    {policy.data && <div hidden={!policy.data.enabled}><ImageSetField label="Ảnh cơ sở" value={value.images} onChange={images => onChange({ ...value, images })}
      min={policy.data.min} max={policy.data.max} error={photoError} disabled={disabled || policy.isError || !policy.data.enabled}
      description="Ảnh mặt sân, khu vực chờ, lối vào… Người chơi thấy ảnh sau khi Admin duyệt cơ sở." /></div>}
    <AmenityPicker value={value.amenities} onChange={amenities => onChange({ ...value, amenities })} disabled={disabled} />
    <div className="flex min-w-0 flex-col gap-2">
      <Label htmlFor={rulesId} className="text-sm font-semibold">Quy định và lưu ý <span className="font-normal text-muted-foreground">(không bắt buộc)</span></Label>
      <Textarea id={rulesId} value={value.rules} maxLength={FACILITY_RULES_MAX} disabled={disabled} rows={4}
        placeholder="VD: Mang giày thể thao chuyên dụng. Hủy trước 2 giờ để được hoàn tiền."
        onChange={event => onChange({ ...value, rules: event.target.value })} />
    </div>
  </div>;
}
