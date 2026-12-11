import { useEffect, useRef, useState } from 'react';
import { RefreshCw, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { useApiResource } from '@/shared/hooks/useApiResource';
import { useVisibilityRefresh } from '@/shared/hooks/useVisibilityRefresh';
import { Notice } from '@/features/social/components/SocialUi';
import { socialError } from '@/features/social/utils';
import type { FeeView } from '../types/recruitment-v2';
import { recruitmentApi } from '../services/recruitment-api';
import { dong } from '../utils/recruitment-presentation';

type Intent = { title: string; description: string; path: string; amount: string; version: number; key: string };
export function RecruitmentFees({ requestId, onChanged }: { requestId: number; onChanged?: () => void }) {
  const resource = useApiResource<{ data: FeeView }>(`/api/v1/matchmaking-requests/${requestId}/fees`);
  useVisibilityRefresh(resource.reload);
  const [intent, setIntent] = useState<Intent | null>(null); const [busy, setBusy] = useState(false); const pending = useRef(false);
  const [error, setError] = useState(''); const [notice, setNotice] = useState('');
  const fees = resource.error ? undefined : resource.data?.data;
  const processing = !!fees?.shares.some(s => s.operations.some(op => op.source === 'WALLET' && op.status === 'PENDING'));
  useEffect(() => {
    if (!processing) return;
    const timer = window.setInterval(() => { if (document.visibilityState === 'visible') resource.reload(); }, 5000);
    return () => window.clearInterval(timer);
  }, [processing, resource.reload]);
  const confirm = async () => {
    if (!intent || pending.current) return; pending.current = true; setBusy(true); setError('');
    try { const result = await recruitmentApi.feeAction(requestId, intent.path, { amount: intent.amount, expectedVersion: intent.version, clientRequestId: intent.key });
      setNotice(result.data.status === 'FAILED' ? 'Ví chưa đủ tiền. Suất vẫn được giữ; bạn có thể nạp tiền rồi chủ động thử lại hoặc trao đổi để trả trực tiếp.' : 'Đã ghi nhận thao tác.'); setIntent(null); resource.reload(); onChanged?.(); }
    catch (e) { setError(socialError(e)); resource.reload(); }
    finally { pending.current = false; setBusy(false); }
  };
  const open = (path: string, amount: string, title: string, description: string) => { if (!fees) return; setError(''); setIntent({ path, amount, title, description, version: fees.version, key: crypto.randomUUID() }); };
  return <section className="flex min-w-0 flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6" aria-label="Chi phí buổi chơi">
    <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="flex items-center gap-2 text-lg font-bold"><Wallet aria-hidden="true" className="size-5 text-primary" />Chi phí buổi chơi</h2><Button type="button" variant="ghost" className="min-h-11" disabled={resource.loading || busy} onClick={resource.reload}><RefreshCw aria-hidden="true" />Làm mới</Button></div>
    {resource.loading && <p role="status" className="text-sm text-muted-foreground">Đang tải bảng phí…</p>}{resource.error && <Notice error>Không tải được bảng phí.<Button type="button" variant="outline" onClick={resource.reload}>Thử lại</Button></Notice>}
    {fees && <><p className="text-xs leading-5 text-muted-foreground">{fees.model === 'ACTUAL' ? 'Chia theo thực chi. Khoản thu trước sẽ được đối chiếu sau buổi chơi.' : 'Một mức phí chung mỗi người, mỗi buổi.'} Thu trực tiếp do chủ xác nhận; tiền ví được giữ đến khi đủ điều kiện nhận.</p>
      {!fees.shares.length && <Notice>Chưa có người được nhận. Chưa phát sinh khoản phải thu.</Notice>}
      <ul className="flex flex-col divide-y divide-border">{fees.shares.map(share => <li key={share.id} className="flex flex-col gap-3 py-4 first:pt-0">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="text-sm font-bold">{share.label}</h3><div className="mt-1 flex flex-wrap gap-2">{share.excluded && <Badge>Đã rời buổi</Badge>}{Number(share.refundPending) > 0 && <Badge>Chờ hoàn {dong(share.refundPending)}</Badge>}{share.amount === null && <Badge>Chưa xác định phí</Badge>}{share.remaining === '0' && !share.excluded && share.kind === 'MEMBER' && <Badge variant="success">Đã đủ phí</Badge>}</div></div><div className="text-right text-sm"><strong>{dong(share.amount)}</strong><p className="mt-1 text-xs text-muted-foreground">{share.kind === 'HOST' ? 'Phần chủ tự chịu' : share.kind === 'EXTERNAL' ? 'Chủ tự thu/hoàn ngoài hệ thống' : `Đã trả ${dong(share.paid)}`}</p></div></div>
        {(share.canPay || share.canRecordReceipt) && <div className="flex flex-wrap items-center gap-2"><span className="mr-auto text-sm">Còn phải trả <strong>{dong(share.remaining)}</strong></span>{share.canPay && <Button type="button" className="min-h-11" disabled={busy} onClick={() => open(`fees/${share.id}/payments`, share.remaining!, 'Thanh toán phí tham gia?', `Trừ ${dong(share.remaining)} từ ví của bạn. Thanh toán thành công sẽ khóa tự rút; chủ kèo có thể hỗ trợ loại và hoàn tiền.`)}>Thanh toán bằng ví</Button>}{share.canRecordReceipt && <Button type="button" variant="outline" className="min-h-11" disabled={busy} onClick={() => open(`fees/${share.id}/receipts`, share.remaining!, 'Xác nhận đã thu trực tiếp?', `Bạn xác nhận đã nhận ${dong(share.remaining)} từ ${share.label} bằng tiền mặt hoặc chuyển khoản. Thao tác này không chuyển tiền trong ví.`)}>Xác nhận đã thu trực tiếp</Button>}</div>}
        {share.operations.length > 0 && <details className="rounded-lg bg-soft p-3"><summary className="cursor-pointer text-xs font-semibold">Lịch sử thu và hoàn ({share.operations.length})</summary><ul className="mt-3 flex flex-col gap-2 text-xs">{share.operations.map(op => <li key={op.id} className="flex flex-wrap justify-between gap-2"><span>{{ CHARGE: 'Thu phí', REFUND: 'Hoàn phí', PAYOUT: 'Nhận tiền' }[op.kind]} · {op.source === 'WALLET' ? 'Ví' : 'Trực tiếp'} · {dong(op.amount)}</span><span>{{ PENDING: 'Đang chờ', SUCCEEDED: 'Đã hoàn tất', FAILED: op.errorCode === 'WALLET_INSUFFICIENT_BALANCE' ? 'Ví chưa đủ tiền' : 'Cần xử lý lại', CANCELLED: 'Đã ngừng xử lý' }[op.status]}</span>{fees.isOwner && op.kind === 'REFUND' && op.source === 'DIRECT' && ['PENDING', 'FAILED'].includes(op.status) && <Button type="button" variant="outline" className="min-h-11" disabled={busy} onClick={() => open(`refunds/${op.id}/confirm`, op.amount, 'Xác nhận đã hoàn trực tiếp?', `Bạn xác nhận đã trả lại ${dong(op.amount)} cho ${share.label}.`)}>Xác nhận đã hoàn</Button>}{fees.isOwner && op.kind === 'REFUND' && op.source === 'WALLET' && op.status === 'FAILED' && <Button type="button" variant="outline" className="min-h-11" disabled={busy} onClick={() => open(`refunds/${op.id}/retry`, op.amount, 'Thử hoàn ví lại?', `Tiếp tục hoàn ${dong(op.amount)} về đúng ví đã thanh toán, theo giao dịch hoàn cũ.`)}>Thử hoàn lại</Button>}</li>)}</ul></details>}
      </li>)}</ul>
      {fees.isOwner && fees.model === 'ACTUAL' && fees.canEditBill && <ActualBill key={requestId} requestId={requestId} fees={fees} onSaved={resource.reload} />}
      {fees.isOwner && fees.model === 'FIXED' && fees.canFinalize && !fees.finalizedAt && Number(fees.surchargeMax) > 0 && <FixedSurcharge requestId={requestId} fees={fees} onSaved={resource.reload} />}
      {fees.finalizedAt && <Notice>Bảng chi phí đã được quyết toán. Các khoản còn thiếu cần người chơi chủ động trả; khoản thừa được hoàn theo nguồn đã thu.</Notice>}
      {fees.earnings && <div className="flex flex-col gap-3 rounded-lg bg-soft p-4"><h3 className="text-base font-bold">Tiền thu qua ví</h3><div className="grid grid-cols-2 gap-3 text-sm"><p>Đã thu<strong className="mt-1 block">{dong(fees.earnings.collected)}</strong></p><p>Đã nhận<strong className="mt-1 block">{dong(fees.earnings.paidOut)}</strong></p><p>Dành để hoàn<strong className="mt-1 block">{dong(fees.earnings.refundReserved)}</strong></p><p>Còn có thể nhận<strong className="mt-1 block text-primary">{dong(fees.earnings.available)}</strong></p></div><Button type="button" className="min-h-11 self-start" disabled={busy || !fees.earnings.canReceive} onClick={() => open('earnings', fees.earnings!.available, 'Nhận tiền buổi chơi?', `Cộng ${dong(fees.earnings!.available)} vào ví của bạn. Phần cần hoàn và khoản đã nhận được loại khỏi số này.`)}>Nhận tiền về ví</Button>{!fees.earnings.canReceive && <p className="text-xs leading-5 text-muted-foreground">Chỉ nhận sau giờ kết thúc, khi buổi không bị hủy và còn tiền đủ điều kiện. Buổi chia thực tế cần quyết toán trước.</p>}</div>}
    </>}{notice && <Notice>{notice}</Notice>}{error && !intent && <Notice error>{error}</Notice>}
    {intent && <ConfirmDialog className="z-140" overlayClassName="z-130" title={intent.title} description={intent.description} busy={busy} error={error} confirmLabel="Xác nhận" onCancel={() => setIntent(null)} onConfirm={() => void confirm()} />}
  </section>;
}

function ActualBill({ requestId, fees, onSaved }: { requestId: number; fees: FeeView; onSaved: () => void }) {
  const [cost, setCost] = useState({ court: fees.actual?.court ?? '', shuttle: fees.actual?.shuttle ?? '', other: fees.actual?.other ?? '0', count: String(fees.actual?.count ?? fees.estimate?.count ?? fees.shares.filter(s => !s.excluded && s.kind !== 'EXTERNAL').length) });
  const [preview, setPreview] = useState<{ version: number; memberAmount: string; hostAmount: string; hostRemainder: string; total: string } | null>(null);
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false); const pending = useRef(false);
  const [savedVersion, setSavedVersion] = useState(fees.version);
  const save = async (finalize: boolean) => {
    if (pending.current) return;
    if (!finalize && (!Object.values(cost).every(v => /^\d{1,12}$/.test(v)) || Number(cost.count) < 1)) { setError('Nhập các khoản tiền nguyên không âm và số người chia lớn hơn 0.'); return; }
    pending.current = true; setBusy(true); setError('');
    try { if (finalize && preview) { await recruitmentApi.finalizeBill(requestId, { expectedVersion: preview.version }); onSaved(); }
      else { const result = await recruitmentApi.saveBill(requestId, { ...cost, count: Number(cost.count), expectedVersion: Math.max(savedVersion, fees.version) }); setPreview(result.data); setSavedVersion(result.data.version); } }
    catch (e) { setError(socialError(e)); }
    finally { pending.current = false; setBusy(false); }
  };
  return <section className="flex flex-col gap-4 border-t border-border pt-4"><h3 className="text-base font-bold">Bảng chi phí thực tế</h3><p className="text-xs leading-5 text-muted-foreground">Nhập cả khoản sân đặt ngoài. Số người chia gồm chủ và người ngoài hệ thống; khoản bạn bè ứng hộ tự đối trừ bên ngoài.</p><div className="grid gap-3 sm:grid-cols-2">{(['court', 'shuttle', 'other', 'count'] as const).map(key => <div key={key} className="flex flex-col gap-2"><Label htmlFor={`actual-${requestId}-${key}`} className="text-xs">{{ court: 'Tiền sân (đồng)', shuttle: 'Tiền cầu (đồng)', other: 'Khoản khác (đồng)', count: 'Số người chia, gồm chủ' }[key]}</Label><Input id={`actual-${requestId}-${key}`} inputMode="numeric" className="h-11" value={cost[key]} disabled={busy} onChange={e => { setCost(current => ({ ...current, [key]: e.target.value })); setPreview(null); }} /></div>)}</div>
    <Button type="button" variant="outline" className="min-h-11 self-start" disabled={busy} onClick={() => void save(false)}>Lưu và xem bảng chia</Button>
    {preview && <Notice>Tổng {dong(preview.total)} · mỗi người {dong(preview.memberAmount)} · chủ {dong(preview.hostAmount)} (chịu phần lẻ {dong(preview.hostRemainder)}).<Button type="button" className="mt-3 min-h-11 self-start" disabled={busy} onClick={() => void save(true)}>Xác nhận quyết toán sau buổi</Button></Notice>}
    {error && <Notice error>{error}</Notice>}
  </section>;
}

function FixedSurcharge({ requestId, fees, onSaved }: { requestId: number; fees: FeeView; onSaved: () => void }) {
  const [amount, setAmount] = useState('0'); const [confirm, setConfirm] = useState(false); const [busy, setBusy] = useState(false); const [error, setError] = useState(''); const pending = useRef(false);
  const save = async () => {
    if (pending.current) return;
    pending.current = true; setBusy(true); setError('');
    try { await recruitmentApi.finalizeBill(requestId, { expectedVersion: fees.version, surcharge: amount }); setConfirm(false); onSaved(); }
    catch (e) { setError(socialError(e)); }
    finally { pending.current = false; setBusy(false); }
  };
  return <section className="flex flex-col gap-3 border-t border-border pt-4"><h3 className="text-base font-bold">Phụ thu thực tế sau buổi</h3><p className="text-xs text-muted-foreground">Mức đã công bố tối đa {dong(fees.surchargeMax)}/người: {fees.surchargeCondition}. Người chơi chủ động thanh toán phần phát sinh, không tự trừ ví.</p><Label htmlFor={`surcharge-${requestId}`} className="text-xs">Phụ thu mỗi người (đồng)</Label><Input id={`surcharge-${requestId}`} className="h-11" inputMode="numeric" disabled={busy} value={amount} onChange={e => setAmount(e.target.value)} /><Button type="button" className="min-h-11 self-start" disabled={busy || !/^\d{1,12}$/.test(amount) || Number(amount) > Number(fees.surchargeMax)} onClick={() => setConfirm(true)}>Xác nhận phụ thu</Button>{confirm && <ConfirmDialog className="z-140" overlayClassName="z-130" title="Chốt khoản phụ thu?" description={`Phụ thu ${dong(amount)}/người. Khoản đã trả trước được giữ nguyên trong lịch sử; không tự trừ thêm tiền ví.`} busy={busy} error={error} confirmLabel="Xác nhận" onCancel={() => setConfirm(false)} onConfirm={() => void save()} />}</section>;
}
