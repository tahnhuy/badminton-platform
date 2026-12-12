import { CircleCheck, Clock3, ReceiptText } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { FeeView } from '../types/recruitment-v2';
import { dong } from '../utils/recruitment-presentation';

type Share = FeeView['shares'][number];
type Status = { label: string; description: string; variant: 'success' | 'caution' | 'neutral' };

function paymentStatus(fees: FeeView, share: Share): Status {
  if (Number(share.refundPending) > 0) return { label: 'Chờ hoàn tiền', description: 'Khoản hoàn chưa hoàn tất. Bạn có thể theo dõi bên dưới trong lịch sử thu và hoàn.', variant: 'caution' };
  if (share.excluded) return share.operations.some(op => op.kind === 'REFUND' && op.status === 'SUCCEEDED')
    ? { label: 'Đã hoàn tiền', description: 'Khoản hoàn đã được ghi nhận theo nguồn thanh toán ban đầu.', variant: 'success' }
    : { label: 'Đã rời buổi', description: 'Bạn không còn trong danh sách tham gia buổi này.', variant: 'neutral' };
  if (share.amount === null) return { label: 'Chưa xác định phí', description: 'Chủ buổi chưa công bố số tiền cần thu. Bạn chưa có khoản để thanh toán.', variant: 'neutral' };
  if (Number(share.remaining) > 0) return share.canPay
    ? { label: Number(share.paid) > 0 ? 'Còn cần thanh toán' : 'Chưa thanh toán', description: 'Bạn chủ động thanh toán số còn lại. Chỉ trừ ví sau khi bạn xác nhận.', variant: 'caution' }
    : { label: 'Chờ chủ chốt danh sách', description: 'Mức phí đã được công bố. Bạn có thể thanh toán sau khi chủ chốt buổi chơi.', variant: 'neutral' };
  if (Number(share.amount) === 0) return { label: 'Không cần thanh toán', description: 'Hiện bạn không có khoản phí cần đóng cho buổi này.', variant: 'success' };
  if (fees.model === 'ACTUAL' && !fees.finalizedAt) return { label: 'Đã thanh toán khoản thu trước', description: 'Khoản đã đóng sẽ được đối chiếu với chi phí thực tế sau buổi.', variant: 'success' };
  return { label: 'Đã thanh toán', description: 'Bạn đã đóng đủ mức phí hiện tại. Chi tiết được lưu trong lịch sử bên dưới.', variant: 'success' };
}

export function ParticipantPaymentSummary({ fees, share }: { fees: FeeView; share: Share }) {
  const status = paymentStatus(fees, share);
  const refunded = share.operations.filter(op => op.kind === 'REFUND' && op.status === 'SUCCEEDED').reduce((sum, op) => sum + Number(op.amount), 0);
  const Icon = status.variant === 'success' ? CircleCheck : status.variant === 'caution' ? Clock3 : ReceiptText;
  return <div className="flex min-w-0 flex-col gap-4 rounded-lg border border-border bg-soft p-4 sm:p-5" aria-label="Khoản thanh toán của bạn">
    <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="flex items-center gap-2 text-sm font-semibold"><Icon aria-hidden="true" className="size-5 shrink-0 text-primary" />Phí tham gia buổi chơi</h3><Badge variant={status.variant} className="whitespace-normal">{status.label}</Badge></div>
    <p className="text-sm leading-6 text-muted-foreground">{status.description}</p>
    <dl className="grid grid-cols-2 gap-4 border-t border-border pt-4 sm:grid-cols-3">
      <div><dt className="text-xs text-muted-foreground">{fees.model === 'ACTUAL' && fees.precollectEnabled && !fees.finalizedAt ? 'Khoản thu trước dự kiến' : 'Mức phí của bạn'}</dt><dd className="mt-1 text-base font-bold">{share.amount === null ? 'Chưa xác định' : dong(share.amount)}</dd></div>
      <div><dt className="text-xs text-muted-foreground">Đã đóng</dt><dd className="mt-1 text-base font-semibold">{dong(Number(share.paid) + refunded)}</dd></div>
      <div><dt className="text-xs text-muted-foreground">Còn phải đóng</dt><dd className="mt-1 text-xl font-bold text-primary">{share.remaining === null ? 'Chưa xác định' : dong(share.remaining)}</dd></div>
      {refunded > 0 && <div><dt className="text-xs text-muted-foreground">Đã hoàn</dt><dd className="mt-1 text-base font-semibold">{dong(refunded)}</dd></div>}
      {Number(share.refundPending) > 0 && <div><dt className="text-xs text-muted-foreground">Chờ hoàn</dt><dd className="mt-1 text-base font-semibold">{dong(share.refundPending)}</dd></div>}
    </dl>
    {!share.excluded && Number(share.remaining) > 0 && <p className="text-xs leading-5 text-muted-foreground">Nếu đã trả tiền mặt hoặc chuyển khoản, hãy nhờ chủ kèo xác nhận đã thu trực tiếp.</p>}
  </div>;
}
