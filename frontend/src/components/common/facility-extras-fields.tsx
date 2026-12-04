import { useId } from 'react';
import { AmenityPicker } from '@/components/common/amenity-picker';
import { ImageSetField } from '@/components/common/image-set-field';
import type { FacilityExtrasDraft } from './facility-extras';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { FACILITY_IMAGE_MAX, FACILITY_IMAGE_MIN, FACILITY_RULES_MAX } from '@/shared/constants/facility-amenities';

export function FacilityExtrasFields({ value, onChange, photoError, disabled }: {
  value: FacilityExtrasDraft; onChange: (value: FacilityExtrasDraft) => void; photoError?: string; disabled?: boolean;
}) {
  const rulesId = useId();
  return <div className="flex min-w-0 flex-col gap-5 border-t border-border pt-5">
    <ImageSetField label="Ảnh cơ sở" value={value.images} onChange={images => onChange({ ...value, images })}
      min={FACILITY_IMAGE_MIN} max={FACILITY_IMAGE_MAX} error={photoError} disabled={disabled}
      description="Ảnh mặt sân, khu vực chờ, lối vào… Người chơi thấy ảnh sau khi Admin duyệt cơ sở." />
    <AmenityPicker value={value.amenities} onChange={amenities => onChange({ ...value, amenities })} disabled={disabled} />
    <div className="flex min-w-0 flex-col gap-2">
      <Label htmlFor={rulesId} className="text-sm font-semibold">Quy định và lưu ý <span className="font-normal text-muted-foreground">(không bắt buộc)</span></Label>
      <Textarea id={rulesId} value={value.rules} maxLength={FACILITY_RULES_MAX} disabled={disabled} rows={4}
        placeholder="VD: Mang giày thể thao chuyên dụng. Hủy trước 2 giờ để được hoàn tiền."
        onChange={event => onChange({ ...value, rules: event.target.value })} />
    </div>
  </div>;
}
