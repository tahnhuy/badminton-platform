import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { ClipboardList, Plus, RefreshCw, RotateCcw, SearchX } from 'lucide-react';
import { PageContainer, PageHeader } from '@/components/common/page-layout';
import { EmptyState } from '@/components/common/empty-state';
import { Pagination } from '@/components/common/pagination';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useApiResource } from '../../../shared/hooks/useApiResource';
import type { PageResult, PostCard } from '../../social/types';
import type { SkillLevel } from '../types/matchmaking';
import { PostComposer } from '../../social/components/PostComposer';
import { Notice } from '../../social/components/SocialUi';
import { MatchDiscoveryCard } from '../components/MatchDiscoveryCard';
import { MatchDiscoveryFilters, type DiscoveryFilters } from '../components/MatchDiscoveryFilters';

const FILTER_KEYS = ['date', 'timeFrom', 'timeTo', 'city', 'ward', 'district', 'skillLevelId', 'hasOpenSlots', 'includeEnded', 'sort'];
const FILTER_DEFAULTS: DiscoveryFilters = { hasOpenSlots: 'true', includeEnded: 'false' };
const PAGE_SIZE = 10;

function LegacyRedirect({ params }: { params: URLSearchParams }) {
  const tab = params.get('tab');
  if (tab === 'requests') return <Navigate to="/matchmaking/activity?section=created" replace />;
  if (tab === 'applications') return <Navigate to="/matchmaking/activity?section=joined#applications" replace />;
  if (tab === 'invitations') return <Navigate to={`/matchmaking/activity?section=${params.get('direction') === 'SENT' ? 'created' : 'joined'}#invitations`} replace />;
  return null;
}

export function MatchmakingPage() {
  const [params] = useSearchParams();
  if (params.get('tab')) return <LegacyRedirect params={params} />;
  return <MatchDiscovery />;
}

function MatchDiscovery() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const [composer, setComposer] = useState(false);
  const skills = useApiResource<{ data: SkillLevel[] }>('/api/v1/skill-levels');

  // Keep defaults explicit in the URL; the result label identifies the open-slot scope.
  useEffect(() => {
    const next = new URLSearchParams(params);
    let changed = false;
    for (const [key, value] of [...next.entries()]) {
      if (!FILTER_KEYS.includes(key) && key !== 'page') { next.delete(key); changed = true; }
      if (!value) { next.delete(key); changed = true; }
    }
    if (!next.has('hasOpenSlots')) { next.set('hasOpenSlots', 'true'); changed = true; }
    if (!next.has('sort')) { next.set('sort', 'upcoming'); changed = true; }
    if (changed) setParams(next, { replace: true });
  }, [params, setParams]);

  const filters: DiscoveryFilters = { hasOpenSlots: 'true', sort: 'upcoming', ...Object.fromEntries([...params.entries()].filter(([key, value]) => key !== 'page' && FILTER_KEYS.includes(key) && value)) };
  const parsedPage = Number(params.get('page') || 1);
  const page = Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const query = new URLSearchParams({ type: 'MATCH_FINDING', page: String(page), limit: String(PAGE_SIZE), ...filters });
  const feed = useApiResource<PageResult<PostCard>>(`/api/v1/posts?${query}`);
  const posts = (feed.data?.data ?? []).filter(post => post.type === 'MATCH_FINDING' && post.recruitment);
  const meta = feed.data?.meta;
  const totalPages = meta?.totalPages || 1;

  const apply = (value: DiscoveryFilters, options?: { replace?: boolean }) => {
    const next = new URLSearchParams({ ...value, sort: value.sort ?? filters.sort ?? 'upcoming' });
    setParams(next, options);
  };
  const hasFilters = Object.entries(filters).some(([key, value]) => key !== 'sort' && value && value !== FILTER_DEFAULTS[key]);
  const reloading = feed.loading || feed.refreshing;

  return <PageContainer className="max-w-275">
    <PageHeader title="Tìm bạn chơi" description="Một lời hẹn hợp lịch, thêm những người bạn cùng đam mê." actions={<>
      <Button asChild variant="outline" className="h-11"><Link to="/matchmaking/activity">Kèo của tôi</Link></Button>
      <Button type="button" className="h-11" onClick={() => setComposer(true)}><Plus aria-hidden="true" />Hẹn một buổi chơi</Button>
    </>} />
    <div className="flex flex-col gap-4">
      <section aria-label="Bộ lọc kèo"><MatchDiscoveryFilters value={filters} skills={skills.data?.data ?? []} onApply={apply} /></section>
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2"><p className="text-sm text-muted-foreground" aria-live="polite">{feed.error ? 'Chưa tải được danh sách' : meta ? `${meta.total} ${filters.hasOpenSlots === 'true' ? 'buổi còn tuyển' : 'buổi phù hợp'}` : 'Đang tải kèo…'}</p>
            {hasFilters && <Button type="button" variant="ghost" className="min-h-11 text-xs text-muted-foreground" onClick={() => apply({ hasOpenSlots: 'true', sort: filters.sort ?? 'upcoming' })}><RotateCcw aria-hidden="true" />Xóa bộ lọc</Button>}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">Sắp xếp
              <Select className="h-11 w-auto" value={filters.sort ?? 'upcoming'} onChange={value => { const next = new URLSearchParams(filters); next.set('sort', value); setParams(next); }} options={[
                { value: 'upcoming', label: 'Sắp diễn ra' },
                { value: 'newest', label: 'Mới đăng' },
              ]} />
            </label>
            <Button type="button" variant="ghost" className="h-11 text-primary" aria-label="Tải lại danh sách" aria-busy={reloading} disabled={reloading} onClick={feed.reload}><RefreshCw aria-hidden="true" className={reloading ? 'motion-safe:animate-spin' : undefined} />{reloading ? 'Đang tải…' : 'Tải lại'}</Button>
          </div>
        </div>
        {skills.error && <Notice error>Không thể tải danh mục trình độ.<Button type="button" variant="outline" className="h-11" onClick={skills.reload}>Tải lại trình độ</Button></Notice>}
        {feed.error && <Notice error>Không thể tải danh sách kèo. Bấm Tải lại để thử lại.</Notice>}
        {feed.loading && <section role="status" className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-6 shadow-sm"><span className="text-sm text-muted-foreground">Đang tải kèo…</span><Skeleton className="h-7 w-1/2" /><Skeleton className="h-44" /></section>}
        {!feed.loading && !feed.error && posts.map(post => <MatchDiscoveryCard key={post.id} post={post} skills={skills.data?.data ?? []} onChanged={feed.reload} onDeleted={feed.reload} />)}
        {!feed.loading && !feed.error && !posts.length && <EmptyState icon={SearchX} title="Chưa có kèo phù hợp" description="Thử đổi khu vực, ngày chơi hoặc trình độ, hoặc đăng kèo mới để tìm người chơi." action={{ label: 'Đăng kèo', onClick: () => setComposer(true) }} />}
        {!feed.loading && !feed.error && posts.length > 0 && <p className="flex items-center gap-2 text-xs text-muted-foreground"><ClipboardList aria-hidden="true" className="size-4" />Chỉ hiển thị kèo công khai mà bạn có quyền xem.</p>}
        <Pagination page={page} totalPages={totalPages} disabled={feed.loading} onPageChange={next => { const changed = new URLSearchParams(params); if (next <= 1) changed.delete('page'); else changed.set('page', String(next)); setParams(changed); }} />
      </div>
    </div>
    {composer && <PostComposer type="MATCH_FINDING" skills={skills.data?.data ?? []} onClose={() => setComposer(false)} onSaved={post => { setComposer(false); navigate(`/posts/${post.id}`); }} />}
  </PageContainer>;
}
