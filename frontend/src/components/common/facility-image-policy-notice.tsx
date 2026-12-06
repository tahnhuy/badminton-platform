import { useFacilityImagePolicy } from '@/shared/hooks/use-facility-image-policy';
import { Button } from '@/components/ui/button';

/** Never present fallback photo limits as though they were the Admin's current settings. */
export function FacilityImagePolicyNotice() {
  const policy = useFacilityImagePolicy();
  if (policy.isPending) return <p role="status" className="text-sm text-muted-foreground">Đang tải giới hạn ảnh cơ sở…</p>;
  if (policy.isError) return <div role="alert" className="flex flex-wrap items-center gap-2 text-sm text-danger">
    Không tải được giới hạn ảnh cơ sở.
    <Button type="button" variant="outline" className="h-11" disabled={policy.isFetching} onClick={() => void policy.refetch()}>Thử lại giới hạn ảnh</Button>
  </div>;
  if (policy.data && !policy.data.enabled) return <p role="status" className="rounded-lg bg-caution-bg p-4 text-sm text-foreground">Admin đang tạm tắt thêm và thay đổi ảnh cơ sở. Bạn vẫn có thể tạo cơ sở không ảnh; ảnh hiện tại và hồ sơ đã gửi được giữ nguyên.</p>;
  return null;
}
