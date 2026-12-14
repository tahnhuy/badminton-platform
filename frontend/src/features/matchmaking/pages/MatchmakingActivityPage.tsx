import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, ClipboardList, Plus, RefreshCw } from 'lucide-react';
import { PageContainer, PageHeader } from '@/components/common/page-layout';
import { Pagination } from '@/components/common/pagination';
import { EmptyState } from '@/components/common/empty-state';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ActivityFilterToolbar } from '../components/ActivityFilterToolbar';
import { Skeleton } from '@/components/ui/skeleton';
import { useApiResource } from '@/shared/hooks/useApiResource';
import { useVisibilityRefresh } from '@/shared/hooks/useVisibilityRefresh';
import { Notice } from '@/features/social/components/SocialUi';
import { playTime } from '@/features/social/utils';
import { PostComposer } from '@/features/social/components/PostComposer';
import type { PageResult } from '@/features/social/types';
import type { MatchmakingRequestSummary, SkillLevel } from '../types/matchmaking';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { applicationApi } from '../services/application-api';
import { areaLabel, feeLabel } from '../utils/recruitment-presentation';

function membershipLabel(r: MatchmakingRequestSummary) {
  const m = r.viewerMembership;
  if (!r.isOwner && m?.status === 'PENDING') return m.kind === 'APPLY' ? 'Đang chờ chủ duyệt' : 'Lời mời cần phản hồi';
  if (!r.isOwner && m && ['WITHDRAWN', 'DECLINED', 'CANCELLED', 'EXPIRED'].includes(m.status)) return ({ WITHDRAWN: 'Bạn đã rời buổi', DECLINED: 'Đã từ chối', CANCELLED: 'Đã hủy yêu cầu hoặc lời mời', EXPIRED: 'Yêu cầu hoặc lời mời hết hạn' } as Record<string, string>)[m.status];
  return null;
}
function activityStatus(r: MatchmakingRequestSummary, started: boolean, ended: boolean) {
  const membership = membershipLabel(r);
  if (membership) return membership;
  if (r.status === 'CANCELLED') return 'Đã hủy';
  if (r.status === 'EXPIRED') return 'Đã hết hạn';
  if (ended) return 'Đã kết thúc';
  if (started) return 'Đang chơi';
  return r.recruitmentOpen || r.status === 'OPEN' ? 'Đang tuyển' : 'Đã chốt';
}
const groups = [{ key: 'action_required', name: 'Cần xử lý', hint: 'Lời mời, yêu cầu và những khoản cần bạn xác nhận.' }, { key: 'recruiting', name: 'Đang tuyển', hint: 'Các buổi vẫn đang nhận thêm bạn chơi.' }, { key: 'upcoming', name: 'Sắp chơi', hint: 'Buổi đã chốt và đang diễn ra.' }, { key: 'history', name: 'Lịch sử', hint: 'Buổi đã kết thúc, đã hủy, hết hạn hoặc bạn đã rời.' }];
export function MatchmakingActivityPage() {
  const [params, setParams] = useSearchParams();
  const pendingParams = useRef(params);
  useEffect(() => { pendingParams.current = params; }, [params]);
  const navigate = useNavigate(); const [composer, setComposer] = useState(false);
  const [cancelApplication, setCancelApplication] = useState<number | null>(null); const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  const cancel = async () => { if (!cancelApplication || busy) return; setBusy(true); setError(''); try { await applicationApi.cancel(cancelApplication); setCancelApplication(null); resource.reload(); } catch { setError('Chưa hủy được yêu cầu. Vui lòng thử lại.'); } finally { setBusy(false); } };
  const group = groups.find(g => g.key === params.get('group')) ?? groups[0];
  const role = params.get('role') || (params.get('section') === 'created' ? 'host' : params.get('section') === 'joined' ? 'member' : '');
  const rawPage = Number(params.get('page') || 1); const page = Number.isSafeInteger(rawPage) && rawPage > 0 ? rawPage : 1;
  const query = new URLSearchParams({ group: group.key, page: String(page), limit: '10', ...(['host', 'member'].includes(role) ? { role } : {}) });
  const statusFilter = params.get('status') ?? '';
  const sort = !params.get('sort') || params.get('sort') === 'default' ? 'created_desc' : params.get('sort')!;
  const dateFrom = params.get('dateFrom') ?? ''; const dateTo = params.get('dateTo') ?? '';
  for (const key of ['status', 'sort', 'dateFrom', 'dateTo']) { const value = params.get(key); if (value) query.set(key, value); }
  query.set('sort', sort);
  const resource = useApiResource<PageResult<MatchmakingRequestSummary>>(`/api/v1/matchmaking-requests?${query}`); useVisibilityRefresh(resource.reload);
  const skills = useApiResource<{ data: SkillLevel[] }>('/api/v1/skill-levels');
  const updateFilters = (patch: Record<string, string>) => {
    const next = new URLSearchParams(pendingParams.current); next.delete('page');
    if (!next.get('role') && next.get('section') === 'created') next.set('role', 'host');
    next.delete('section');
    for (const [key, value] of Object.entries(patch)) { if (value && value !== 'default') next.set(key, value); else next.delete(key); }
    pendingParams.current = next; setParams(next);
  };
  return <PageContainer className="max-w-275 gap-3"><Link to="/matchmaking" className="inline-flex min-h-11 items-center gap-2 self-start rounded-md text-sm font-semibold text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring"><ArrowLeft aria-hidden="true" className="size-4" />Tìm bạn chơi</Link><PageHeader title="Kèo của tôi" description="Lời hẹn, bạn chơi và chi phí — cùng một nơi để theo dõi." actions={<Button type="button" className="min-h-11" onClick={() => setComposer(true)}><Plus aria-hidden="true" />Hẹn buổi mới</Button>} />
    <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex max-w-full flex-wrap gap-1 rounded-lg bg-muted p-1" role="group" aria-label="Nhóm buổi chơi">{groups.map(g => <Button type="button" key={g.key} className="min-h-11" variant={group.key === g.key ? 'default' : 'ghost'} aria-pressed={group.key === g.key} onClick={() => updateFilters({ group: g.key })}>{g.name}</Button>)}</div></div>
    <ActivityFilterToolbar value={{ role, status: statusFilter, dateFrom, dateTo, sort }} onChange={updateFilters} />
    <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm text-muted-foreground">{group.hint}</p><Button type="button" variant="ghost" className="min-h-11" disabled={resource.loading} onClick={resource.reload}><RefreshCw aria-hidden="true" />Làm mới</Button></div>
    {resource.loading && <div role="status" className="flex flex-col gap-3"><span className="text-sm text-muted-foreground">Đang tải các buổi chơi…</span><Skeleton className="h-44 rounded-2xl" /></div>}{resource.error && <Notice error>Không tải được danh sách.<Button type="button" variant="outline" onClick={resource.reload}>Thử lại</Button></Notice>}
    {!resource.loading && !resource.error && !resource.data?.data.length && <EmptyState icon={ClipboardList} title={group.key === 'action_required' ? 'Hiện không có việc cần xử lý' : 'Chưa có buổi chơi trong mục này'} description="Bạn có thể tìm lời hẹn phù hợp hoặc tạo buổi chơi của mình." action={{ label: 'Tìm bạn chơi', onClick: () => navigate('/matchmaking') }} />}
    <div className="flex flex-col gap-4">{!resource.error && !resource.loading && resource.data?.data.map(r => {
      const startMs = r.startAt ? new Date(r.startAt).getTime() : null;
      const durationMin = r.durationMinutes ?? r.matchDurationMinutes ?? 0;
      const nowMs = new Date().getTime();
      const started = startMs !== null && startMs <= nowMs;
      const ended = startMs !== null && startMs + durationMin * 60_000 <= nowMs;
      return <article key={r.id} className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-bold">{r.isOwner ? 'Buổi chơi của bạn' : `Buổi chơi cùng ${r.hostName || 'bạn mới'}`}</h2><Badge variant={r.recruitmentOpen ? 'success' : 'neutral'}>{activityStatus(r, started, ended)}</Badge></div><p className="flex items-start gap-2 text-sm text-muted-foreground"><CalendarDays aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />{r.startAt ? playTime(r.startAt, r.durationMinutes ?? r.matchDurationMinutes) : 'Xem lịch trong chi tiết'}</p><p className="text-sm">{r.flowVersion === 2 ? areaLabel(r) : r.area || 'Chưa cập nhật khu vực'}</p>{r.flowVersion === 2 && r.recruitmentCount !== undefined && <div className="flex flex-wrap justify-between gap-2 rounded-lg bg-soft p-3 text-sm"><span>{r.occupiedCount}/{r.recruitmentCount} người được nhận thêm</span><strong>{feeLabel(r)}</strong></div>}<div className="flex flex-wrap gap-2"><Button asChild className="min-h-11"><Link to={`/matchmaking/requests/${r.id}`}>{r.isOwner ? 'Quản lý buổi chơi' : 'Xem buổi chơi'}</Link></Button>{!r.isOwner && r.viewerMembership?.kind === 'APPLY' && r.viewerMembership.status === 'PENDING' && <Button type="button" variant="outline" className="min-h-11" onClick={() => { setError(''); setCancelApplication(r.viewerMembership!.id); }}>Hủy yêu cầu tham gia</Button>}{r.flowVersion === 2 && r.canViewFees && <Button asChild variant="outline" className="min-h-11"><Link to={`/matchmaking/requests/${r.id}/fees`}>Xem chi phí</Link></Button>}</div></article>;
    })}</div>
    {resource.data && !resource.error && <Pagination page={page} totalPages={resource.data.meta.totalPages || 1} disabled={resource.loading} onPageChange={next => { const changed = new URLSearchParams(params); changed.set('page', String(next)); setParams(changed); }} />}
    {cancelApplication && <ConfirmDialog title="Hủy yêu cầu tham gia?" description="Chủ buổi chơi sẽ không còn thấy yêu cầu đang chờ của bạn." busy={busy} error={error} confirmLabel="Xác nhận" onCancel={() => setCancelApplication(null)} onConfirm={cancel} />}
    {composer && <PostComposer type="MATCH_FINDING" skills={skills.data?.data ?? []} onClose={() => setComposer(false)} onSaved={post => { setComposer(false); navigate(`/posts/${post.id}`); }} />}
  </PageContainer>;
}
