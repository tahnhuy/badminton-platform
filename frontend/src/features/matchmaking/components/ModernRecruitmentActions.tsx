import { useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CalendarDays, MapPin, MessageCircle, Plus, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Pagination } from '@/components/common/pagination';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { useApiResource } from '@/shared/hooks/useApiResource';
import { Notice } from '@/features/social/components/SocialUi';
import { playTime, socialError } from '@/features/social/utils';
import { PlayerProfileButton } from '@/features/player/profile/PlayerProfileButton';
import { useRecruitmentBookings } from '../hooks/useRecruitmentBookings';
import type { RecruitmentDetail } from '../types/recruitment';
import type { ModernRecruitmentDraft } from '../types/recruitment-v2';
import type { Paginated, Invitation, SkillLevel } from '../types/matchmaking';
import { recruitmentApi } from '../services/recruitment-api';
import { matchmakingService } from '../services/matchmakingService';
import { areaLabel, feeLabel } from '../utils/recruitment-presentation';
import { ApplicationPanel } from './ApplicationPanel';
import { CandidateList } from './CandidateList';
import { ModernRecruitmentEdit } from './ModernRecruitmentEdit';
import { RecruitmentFees } from './RecruitmentFees';

export function ModernRecruitmentActions({ detail: d, published, skills, onChanged, overview }: { detail: RecruitmentDetail; published?: boolean; skills: SkillLevel[]; onChanged: () => void; overview?: ReactNode }) {
  const navigate = useNavigate(); const a = d.actions;
  const [tab, setTab] = useState('members'); const [dialog, setDialog] = useState<'edit' | 'venue' | 'invite' | null>(null);
  const [showFees, setShowFees] = useState(false);
  const [confirmation, setConfirmation] = useState<{ title: string; text: string; work: () => Promise<unknown> } | null>(null);
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false); const pending = useRef(false); const [refresh, setRefresh] = useState(0);
  const updated = () => { setRefresh(n => n + 1); onChanged(); };
  const act = async (work: () => Promise<unknown>) => {
    if (pending.current) return; pending.current = true; setBusy(true); setError('');
    try { await work(); setConfirmation(null); setDialog(null); updated(); }
    catch (e) { setError(socialError(e)); updated(); }
    finally { pending.current = false; setBusy(false); }
  };
  const confirm = (title: string, text: string, work: () => Promise<unknown>) => { setError(''); setConfirmation({ title, text, work }); };
  return <section className="grid min-w-0 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_19rem]" aria-label="Buổi chơi và người tham gia"><div className="flex min-w-0 flex-col gap-5">{overview}
    <section className="flex min-w-0 flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"><div className="flex flex-wrap justify-between gap-3"><h2 className="text-lg font-bold">Bạn chơi trong buổi</h2>{a?.canInvite && <Button type="button" variant="outline" className="min-h-11" disabled={busy} onClick={() => setDialog('invite')}><Plus aria-hidden="true" />Mời bạn chơi</Button>}</div>
      {d.access === 'HOST' && <div className="flex gap-2 border-b border-border pb-3" role="group" aria-label="Quản lý người chơi">{[['members', 'Đã nhận'], ['applications', `Yêu cầu (${d.pendingApplicationCount ?? 0})`], ['invitations', `Mời (${d.pendingInvitationCount ?? 0})`]].map(([key, label]) => <Button key={key} type="button" variant={tab === key ? 'default' : 'ghost'} className="min-h-11" aria-pressed={tab === key} onClick={() => setTab(key)}>{label}</Button>)}</div>}
      {tab === 'members' && <><p className="text-xs text-muted-foreground">Đã nhận {d.occupiedCount ?? 0}/{d.recruitmentCount} người cần tuyển thêm. Chủ không chiếm suất.</p><ul className="divide-y divide-border">{d.members?.map(member => <li key={member.playerId} className="flex flex-wrap items-center justify-between gap-3 py-3"><div><PlayerProfileButton playerId={member.playerId} displayName={member.displayName} showAvatar /><p className="text-xs text-muted-foreground">{member.isOwner ? 'Chủ buổi chơi' : member.skill?.name ?? 'Bạn chơi'}</p></div>{d.access === 'HOST' && a?.canEdit && !member.isOwner && <Button type="button" variant="danger-soft" className="min-h-11" disabled={busy} onClick={() => confirm('Loại người chơi?', 'Suất được trả ngay. Nếu đã thu phí, hệ thống ghi khoản hoàn đúng nguồn; việc tuyển bổ sung do bạn chủ động mở.', () => recruitmentApi.removeMember(d.id, member.playerId))}>Loại</Button>}</li>)}</ul>{!d.members?.length && <p className="text-sm text-muted-foreground">Chưa có người được nhận.</p>}</>}
      {tab === 'applications' && d.access === 'HOST' && <ApplicationPanel key={refresh} host requestId={d.id} canDecide={!!a?.canClose} onChanged={updated} />}
      {tab === 'invitations' && d.access === 'HOST' && <SentInvitations key={refresh} requestId={d.id} busy={busy} act={act} />}
    </section>
    {a?.canViewFees && <section className="flex min-w-0 flex-col gap-4" aria-label="Thu và theo dõi chi phí">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <div className="min-w-0 flex-1"><h2 className="text-base font-bold">Chi phí của buổi</h2><p className="mt-1 text-sm text-muted-foreground">{feeLabel(d)}</p><p className="mt-2 text-xs leading-5 text-muted-foreground">{d.access === 'HOST' ? 'Mở khi cần thu tiền, hoàn hoặc quyết toán; bạn vẫn có thể quản lý người chơi ở trên.' : 'Xem khoản phải trả, thanh toán và lịch sử hoàn tiền của bạn.'}</p></div>
        <Button type="button" variant="outline" className="min-h-11" aria-expanded={showFees} aria-controls={`recruitment-fees-${d.id}`} onClick={() => setShowFees(value => !value)}>{showFees ? 'Thu gọn chi phí' : 'Xem chi phí'}</Button>
      </div>
      <div id={`recruitment-fees-${d.id}`} hidden={!showFees}><RecruitmentFees key={`${d.id}-${refresh}`} requestId={d.id} onChanged={onChanged} /></div>
    </section>}
  </div><aside className="order-first flex min-w-0 flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm lg:order-none lg:sticky lg:top-24" aria-label="Tóm tắt buổi chơi"><Badge variant={d.recruitmentOpen ? 'success' : 'neutral'} className="self-start">{d.status === 'CANCELLED' ? 'Đã hủy' : d.status === 'EXPIRED' ? 'Đã hết hạn' : d.recruitmentOpen ? 'Đang tuyển người' : 'Đã chốt danh sách'}</Badge><h2 className="text-lg font-bold">{d.access === 'HOST' ? 'Buổi chơi của bạn' : 'Cùng nhau ra sân'}</h2><p className="flex gap-2 text-sm"><CalendarDays aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />{playTime(d.startAt, d.durationMinutes)}</p><p className="flex gap-2 text-sm"><MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />{d.court?.name || areaLabel(d)}</p><p className="text-xs text-muted-foreground">{d.court?.address || 'Cập nhật sân trên web là tùy chọn.'}</p><p className="border-t border-border pt-4 text-lg font-bold text-primary">{feeLabel(d)}</p><p className="text-xs text-muted-foreground">{d.fees?.collectionMethod === 'WALLET' ? 'Thu qua ví khi chủ chốt; người chưa xác nhận mức thu phải chủ động trả.' : 'Chủ tự thu trực tiếp; bạn vẫn có thể chủ động trả bằng ví.'}</p><p className="flex gap-2 text-sm"><Users aria-hidden="true" className="size-4 text-primary" />{d.recruitmentOpen ? `Còn tuyển ${d.remainingSlots} người` : 'Đã ngừng nhận thêm'}</p>
    {a?.canClose && <Button type="button" className="min-h-12" disabled={busy} onClick={() => confirm('Chốt danh sách người chơi?', 'Bạn có thể chốt ngay dù chưa đủ người. Yêu cầu đang chờ sẽ đóng; thu ví chỉ xử lý từng người đã đồng ý mức phí.', () => recruitmentApi.action(d.id, 'close'))}>Chốt buổi chơi</Button>}
    {a?.canReopen && <Button type="button" className="min-h-11" disabled={busy} onClick={() => void act(() => recruitmentApi.action(d.id, 'reopen'))}>Mở tuyển bổ sung</Button>}
    {d.access === 'HOST' && published === false && a?.canInvite && <Button type="button" variant="outline" className="min-h-11" disabled={busy} onClick={() => void act(() => recruitmentApi.action(d.id, 'publish'))}>Công khai để tìm người</Button>}
    {a?.canEdit && <><Button type="button" variant="outline" className="min-h-11" disabled={busy} onClick={() => setDialog('edit')}>Sửa thông tin buổi</Button><Button type="button" variant="outline" className="min-h-11" disabled={busy} onClick={() => setDialog('venue')}>Cập nhật sân (tùy chọn)</Button></>}
    {d.access === 'HOST' && d.status === 'MATCHED' && <Button type="button" variant="info-soft" className="min-h-11" disabled={busy} onClick={() => { if (d.conversationId) navigate(`/messages/${d.conversationId}`); else void act(async () => { const result = await recruitmentApi.createGroupChat(d.id); navigate(`/messages/${result.data.conversationId}`); }); }}><MessageCircle aria-hidden="true" />{d.conversationId ? 'Mở nhóm trò chuyện' : 'Tạo nhóm trò chuyện'}</Button>}
    {a?.canWithdraw && <Button type="button" variant="caution-soft" className="min-h-11" disabled={busy} onClick={() => confirm('Rút khỏi buổi chơi?', 'Bạn không còn giữ suất. Buổi chơi và việc tuyển thêm do chủ quyết định.', () => recruitmentApi.action(d.id, 'withdraw'))}>Rút khỏi buổi</Button>}
    {a?.withdrawReason && <Notice>{a.withdrawReason}</Notice>}
    {d.invitationId && ['INVITEE', 'PUBLIC'].includes(d.access) && d.recruitmentOpen && <><p className="text-xs leading-5 text-muted-foreground">Nhận lời đồng nghĩa đồng ý mức phí và hình thức thu đang hiển thị. Lời mời đang chờ không giữ suất.</p><Button type="button" className="min-h-11" disabled={busy} onClick={() => confirm('Nhận lời tham gia?', `Chi phí: ${feeLabel(d)}. Thu ${d.fees?.collectionMethod === 'WALLET' ? 'qua ví khi chủ chốt' : 'trực tiếp với chủ'}.`, () => matchmakingService.respondInvitation(d.invitationId!, 'ACCEPTED', d.version, d.fees?.model === 'ACTUAL' ? d.fees.precollectAmount : undefined))}>Nhận lời</Button><Button type="button" variant="outline" className="min-h-11" disabled={busy} onClick={() => void act(() => matchmakingService.respondInvitation(d.invitationId!, 'DECLINED'))}>Từ chối lời mời</Button></>}
    {d.access === 'PUBLIC' && !d.invitationId && <ApplicationPanel requestId={d.id} expectedVersion={d.version} collectionMethod={d.fees?.collectionMethod} precollectAmount={d.fees?.model === 'ACTUAL' ? d.fees.precollectAmount : undefined} canApply={!!a?.canApply} onChanged={updated} />}
    {a?.canCancel && <Button type="button" variant="ghost" className="min-h-11 text-danger" disabled={busy} onClick={() => confirm('Hủy buổi chơi?', 'Đóng yêu cầu, giữ lịch đặt sân của bạn và hoàn đủ phí tham gia đã thu theo nguồn. Bạn có thể hủy lịch sân riêng theo chính sách của sân.', () => recruitmentApi.action(d.id, 'cancel'))}>Hủy buổi chơi</Button>}
    {d.matchId && <Link className="min-h-11 content-center rounded-md text-center text-xs font-semibold text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring" to={`/matchmaking/matches/${d.matchId}`}>Xem thông tin trận</Link>}
    {error && !confirmation && <Notice error>{error}</Notice>}
  </aside>
    {confirmation && <ConfirmDialog className="z-140" overlayClassName="z-130" title={confirmation.title} description={confirmation.text} busy={busy} error={error} confirmLabel="Xác nhận" onCancel={() => setConfirmation(null)} onConfirm={() => void act(confirmation.work)} />}
    {dialog === 'edit' && <ModernRecruitmentEdit detail={d} skills={skills} onClose={() => setDialog(null)} onSaved={() => { setDialog(null); updated(); }} />}
    {dialog === 'invite' && <Dialog open onOpenChange={open => { if (!open) setDialog(null); }}><DialogContent overlayClassName="z-130" className="z-140" aria-describedby={undefined}><DialogTitle>Mời thêm bạn chơi</DialogTitle><div className="mt-4"><CandidateList requestId={d.id} onInvited={updated} /></div></DialogContent></Dialog>}
    {dialog === 'venue' && <VenueDialog detail={d} busy={busy} error={error} onClose={() => setDialog(null)} onSave={court => void act(() => recruitmentApi.courtV2(d.id, d.version!, court))} />}
  </section>;
}

function VenueDialog({ detail, busy, error, onClose, onSave }: { detail: RecruitmentDetail; busy: boolean; error: string; onClose: () => void; onSave: (court: ModernRecruitmentDraft['court']) => void }) {
  const [kind, setKind] = useState(detail.court?.kind ?? 'NONE'); const [name, setName] = useState(detail.court?.kind === 'EXTERNAL' ? detail.court.name ?? '' : ''); const [address, setAddress] = useState(detail.court?.kind === 'EXTERNAL' ? detail.court.address ?? '' : ''); const [booking, setBooking] = useState(String(detail.bookingId ?? ''));
  const booked = useRecruitmentBookings(kind === 'BOOKING');
  return <Dialog open onOpenChange={open => { if (!open && !busy) onClose(); }}><DialogContent overlayClassName="z-130" className="z-140" closeDisabled={busy} aria-describedby={undefined}><DialogTitle>Cập nhật sân chơi</DialogTitle><form className="mt-4 flex flex-col gap-4" onSubmit={e => { e.preventDefault(); onSave(kind === 'BOOKING' ? { kind, bookingId: Number(booking) } : kind === 'EXTERNAL' ? { kind, name: name.trim() || null, address: address.trim() || null } : { kind: 'NONE' }); }}><Select aria-label="Nguồn sân" value={kind} disabled={busy} onChange={value => setKind(value as typeof kind)} options={[{ value: 'NONE', label: 'Chưa cập nhật sân' }, { value: 'EXTERNAL', label: 'Tự nhập sân' }, { value: 'BOOKING', label: 'Lịch đặt sân của tôi' }]} />{kind === 'EXTERNAL' && <><Label htmlFor="venue-name">Tên sân (tùy chọn)</Label><Input id="venue-name" maxLength={120} value={name} disabled={busy} onChange={e => setName(e.target.value)} /><Label htmlFor="venue-address">Địa chỉ (tùy chọn)</Label><Input id="venue-address" maxLength={200} value={address} disabled={busy} onChange={e => setAddress(e.target.value)} /></>}{kind === 'BOOKING' && <><Select aria-label="Lịch đặt sân" value={booking} disabled={busy || booked.loading} onChange={setBooking} options={[{ value: '', label: 'Chọn lịch đã thanh toán' }, ...(detail.bookingId && !booked.data?.data.some(b => b.id === detail.bookingId) ? [{ value: String(detail.bookingId), label: `Lịch sân đang gắn · ${detail.court?.name || 'Sân đã đặt'}` }] : []), ...(booked.data?.data ?? []).map(b => ({ value: String(b.id), label: `${b.facility.name} · ${b.bookingDate.split('-').reverse().join('/')} ${b.startTime.slice(0, 5)}–${b.endTime.slice(0, 5)}` }))]} /><p className="text-xs leading-5 text-muted-foreground">Lịch phải thuộc bạn và khớp ngày giờ, thời lượng, tỉnh/thành của buổi chơi.</p>{booked.hasMore && <Button type="button" variant="outline" className="min-h-11 self-start" disabled={busy || booked.loading} onClick={booked.loadMore}>{booked.loadingMore ? 'Đang tải thêm…' : 'Tải thêm lịch đặt sân'}</Button>}{booked.error && <Notice error>Không tải được lịch sân.<Button type="button" onClick={booked.reload}>Tải lại</Button></Notice>}</>}<p className="text-xs leading-5 text-muted-foreground">Khu vực chơi: {areaLabel(detail)}. Đổi sân sẽ thông báo cho người đã được nhận; lịch và phí giữ nguyên. Bạn cũng có thể trao đổi và hẹn sân ngoài hệ thống.</p>{error && <Notice error>{error}</Notice>}<Button className="min-h-11" disabled={busy || kind === 'BOOKING' && !booking}>{busy ? 'Đang lưu…' : 'Lưu thông tin sân'}</Button></form></DialogContent></Dialog>;
}

function SentInvitations({ requestId, busy, act }: { requestId: number; busy: boolean; act: (work: () => Promise<unknown>) => Promise<void> }) {
  const [page, setPage] = useState(1);
  const resource = useApiResource<Paginated<Invitation>>(`/api/v1/matchmaking-invitations?direction=SENT&status=PENDING&requestId=${requestId}&page=${page}&limit=10`);
  return <div className="flex flex-col gap-3">{resource.loading && <p role="status" className="text-sm">Đang tải lời mời…</p>}{resource.error && <Notice error>Không tải được lời mời.<Button type="button" onClick={resource.reload}>Tải lại</Button></Notice>}{!resource.error && resource.data?.data.map(row => <div key={row.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-border py-2"><PlayerProfileButton playerId={row.counterpart.playerId} displayName={row.counterpart.displayName} /><Button type="button" variant="outline" className="min-h-11" disabled={busy} onClick={() => void act(() => matchmakingService.cancelInvitation(row.id))}>Thu hồi lời mời</Button></div>)}{!resource.loading && !resource.error && !resource.data?.data.length && <p className="text-sm text-muted-foreground">Chưa có lời mời đang chờ.</p>}{resource.data && <Pagination page={page} totalPages={resource.data.meta.totalPages || 1} disabled={resource.loading} onPageChange={setPage} />}</div>;
}
