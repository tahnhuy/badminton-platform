import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ImagePlus, LayoutGrid, Newspaper, Palette, PenLine, RefreshCw, Trophy, UserRound } from 'lucide-react';
import { EmptyState } from '@/components/common/empty-state';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { staggerClass } from '@/shared/utils/stagger';
import { ProfileAvatar } from '../../player/profile/ProfileAvatar';
import { useOwnPlayerProfile } from '../../player/profile/profile-context';
import type { PostCard } from '../types';
import { useFeed } from '../hooks/useFeed';
import { PostComposer } from '../components/PostComposer';
import { SocialPostCard } from '../components/SocialPostCard';
import { Notice } from '../components/SocialUi';
import { PostCardSkeleton } from '../components/PostCardSkeleton';

type MyPostsTab = 'ALL' | 'FREE' | 'TOURNAMENT_RESULT';

const FEED_PAGE_SIZE = 10;
const TABS: { value: MyPostsTab; label: string; Icon: typeof Newspaper }[] = [
  { value: 'ALL', label: 'Tất cả', Icon: LayoutGrid },
  { value: 'FREE', label: 'Bài chia sẻ', Icon: Newspaper },
  { value: 'TOURNAMENT_RESULT', label: 'Kết quả giải', Icon: Trophy },
];

export function MyPostsPage() {
  const navigate = useNavigate();
  const { profile, loading: profileLoading, error: profileError, retry } = useOwnPlayerProfile();
  const [tab, setTab] = useState<MyPostsTab>('ALL');
  const [cachedAllTotal, setCachedAllTotal] = useState<number | null>(null);
  const [composer, setComposer] = useState(false);
  const [withBackground, setWithBackground] = useState(false);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const userId = profile?.userId;
  const filters = useMemo<Record<string, string>>(() => {
    const next: Record<string, string> = {};
    if (userId) {
      next.authorId = String(userId);
      if (tab !== 'ALL') next.type = tab;
    }
    return next;
  }, [userId, tab]);

  const feed = useFeed(filters, Boolean(userId));
  const hasMore = Boolean(feed.meta && feed.meta.page < feed.meta.totalPages);
  const { loading, error, more } = feed;

  useEffect(() => {
    const sentinel = loadMoreRef.current;
    if (!sentinel || !hasMore || loading || error) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) void more();
    }, { rootMargin: '0px 0px 400px 0px' });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loading, error, more, feed.meta]);

  const displayTotal = tab === 'ALL' && feed.meta ? feed.meta.total : cachedAllTotal;
  const firstName = profile?.fullName?.split(' ').at(-1);

  const changeTab = (next: MyPostsTab) => {
    if (next === tab) return;
    if (tab === 'ALL' && feed.meta) setCachedAllTotal(feed.meta.total);
    setTab(next);
  };

  const openComposer = (background = false) => {
    setWithBackground(background);
    setComposer(true);
  };

  const handleSaved = (post: PostCard) => {
    setComposer(false);
    setWithBackground(false);
    if (!post.publishedAt) {
      navigate(`/posts/${post.id}`);
      return;
    }
    setCachedAllTotal(prev => (prev !== null ? prev + 1 : null));
    if (tab === 'TOURNAMENT_RESULT') setTab('ALL');
    else feed.refresh();
  };

  const handleDeleted = (id: number) => {
    feed.remove(id);
    setCachedAllTotal(prev => {
      const current = tab === 'ALL' && feed.meta ? feed.meta.total : prev;
      return current !== null ? Math.max(0, current - 1) : null;
    });
  };

  return <div className="mx-auto w-full max-w-280 px-4 pb-16 pt-6 sm:px-6">
    <section aria-label="Thông tin tường cá nhân" className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm">
      <div className="relative h-28 bg-linear-135 from-brand-mint/45 via-accent to-brand-light sm:h-36">
        <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-12 size-48 rounded-full bg-primary/10 blur-2xl" />
      </div>
      <div className="relative z-10 flex flex-col gap-4 px-5 pb-5 sm:flex-row sm:items-end sm:justify-between sm:px-6">
        {profile ? <div className="-mt-10 flex min-w-0 flex-col gap-3 sm:-mt-12 sm:flex-row sm:items-end sm:gap-4">
          <ProfileAvatar profile={profile} className="size-20 border-4 border-card text-2xl shadow-md sm:size-24" />
          <div className="min-w-0 pb-0.5">
            <h1 className="truncate text-2xl font-extrabold tracking-tight">{profile.fullName}</h1>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span className="rounded-full bg-accent px-2.5 py-0.5 font-semibold text-primary">{profile.skillLevel.name}</span>
              {profile.isSkillTentative && <span>tạm thời</span>}
              {displayTotal !== null && <span className="font-medium text-foreground">· {displayTotal} bài viết</span>}
            </div>
          </div>
        </div>
          : profileLoading ? <div role="status" className="-mt-10 flex items-end gap-4">
            <Skeleton className="size-20 rounded-full border-4 border-card sm:size-24" />
            <div className="space-y-2 pb-1"><Skeleton className="h-6 w-44" /><Skeleton className="h-4 w-28" /></div>
            <span className="sr-only">Đang tải hồ sơ…</span>
          </div>
            : <div className="pt-4"><Notice error>{profileError || 'Không thể tải thông tin hồ sơ.'}<Button type="button" variant="outline" className="h-11" onClick={retry}>Thử lại</Button></Notice></div>}

        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="outline" className="h-11">
            <Link to="/feed"><ArrowLeft aria-hidden="true" />Bảng tin cộng đồng</Link>
          </Button>
          <Button asChild variant="brand" className="h-11">
            <Link to="/profile"><UserRound aria-hidden="true" />Hồ sơ cá nhân</Link>
          </Button>
        </div>
      </div>
    </section>

    <div className="mt-6 grid items-start gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
      <aside aria-label="Tóm tắt cá nhân" className="flex flex-col gap-4 lg:sticky lg:top-22">
        <section className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm">
          <h2 className="text-sm font-bold">Giới thiệu</h2>
          {profile ? <>
            <dl className="mt-3 grid grid-cols-2 gap-2 text-center">
              <div className="rounded-lg bg-soft px-3 py-2.5">
                <dt className="text-2xs font-semibold uppercase tracking-wider text-muted-foreground">Bài viết</dt>
                <dd className="mt-0.5 text-lg font-extrabold tabular-nums text-primary">{displayTotal ?? '—'}</dd>
              </div>
              <div className="rounded-lg bg-soft px-3 py-2.5">
                <dt className="text-2xs font-semibold uppercase tracking-wider text-muted-foreground">Trình độ</dt>
                <dd className="mt-0.5 truncate text-sm font-bold leading-7">{profile.skillLevel.name}</dd>
              </div>
              {profile.stats?.resultsAvailable && <>
                <div className="rounded-lg bg-soft px-3 py-2.5">
                  <dt className="text-2xs font-semibold uppercase tracking-wider text-muted-foreground">Số trận</dt>
                  <dd className="mt-0.5 text-lg font-extrabold tabular-nums">{profile.stats.matchesPlayed}</dd>
                </div>
                <div className="rounded-lg bg-soft px-3 py-2.5">
                  <dt className="text-2xs font-semibold uppercase tracking-wider text-muted-foreground">Trận thắng</dt>
                  <dd className="mt-0.5 text-lg font-extrabold tabular-nums">{profile.stats.wins}</dd>
                </div>
              </>}
            </dl>
            <p className="mt-3 text-xs leading-5 text-muted-foreground">
              Hiển thị các bài chia sẻ và kết quả giải đấu công khai của bạn trong cộng đồng SmashPro.
            </p>
          </>
            : <div className="mt-3 space-y-2"><Skeleton className="h-14 w-full rounded-lg" /><Skeleton className="h-4 w-3/4" /></div>}
        </section>
      </aside>

      <main className="flex min-w-0 flex-col gap-5">
        <section aria-label="Đăng bài mới" className="flex flex-col gap-3 rounded-2xl border border-border/80 bg-card p-4 shadow-sm sm:p-5">
          <div className="flex min-w-0 items-center gap-3">
            {profile
              ? <ProfileAvatar profile={profile} className="size-10 shrink-0 text-sm" />
              : <Skeleton className="size-10 shrink-0 rounded-full" />}
            <button type="button" disabled={!profile}
              className="min-h-11 flex-1 rounded-full border border-input bg-soft px-4 text-left text-sm text-muted-foreground transition-colors hover:border-ring/40 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
              onClick={() => openComposer()}>
              {firstName ?? 'Bạn'} muốn chia sẻ điều gì hôm nay?
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 border-t border-border pt-2">
            <Button type="button" variant="ghost" className="h-11" disabled={!profile} onClick={() => openComposer()}><ImagePlus aria-hidden="true" className="text-primary" />Ảnh</Button>
            <Button type="button" variant="ghost" className="h-11" disabled={!profile} onClick={() => openComposer(true)}><Palette aria-hidden="true" className="text-primary" />Bài viết có nền</Button>
          </div>
        </section>

        <section aria-labelledby="my-posts-title" className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="my-posts-title" className="text-lg font-bold">Bài viết của tôi</h2>
            <div className="flex flex-wrap items-center gap-2">
              <ToggleGroup type="single" value={tab} onValueChange={value => { if (value) changeTab(value as MyPostsTab); }} aria-label="Lọc loại bài viết của tôi" className="bg-card ring-1 ring-border/80">
                {TABS.map(({ value, label, Icon }) => <ToggleGroupItem key={value} value={value} className="flex-none px-3.5">
                  <Icon aria-hidden="true" className="size-4" />{label}
                </ToggleGroupItem>)}
              </ToggleGroup>
              <Button type="button" variant="ghost" size="icon" className="size-11 text-primary" disabled={!profile || feed.loading} onClick={feed.refresh} aria-label="Làm mới bài viết" title="Làm mới bài viết"><RefreshCw aria-hidden="true" /></Button>
            </div>
          </div>

          {feed.posts.map((post, index) => <div key={post.id} className={staggerClass(index % FEED_PAGE_SIZE)}>
            <SocialPostCard post={post} skills={[]} onChanged={feed.replace} onDeleted={handleDeleted} />
          </div>)}

          {Boolean(profile) && feed.loading && <div role="status" className="flex flex-col gap-4">
            <span className="sr-only">Đang tải bài viết của bạn…</span>
            <PostCardSkeleton />{!feed.posts.length && <PostCardSkeleton image={false} />}
          </div>}

          {feed.error && <Notice error>{feed.error}<Button type="button" variant="outline" className="h-11" onClick={() => feed.meta ? void feed.more() : feed.refresh()}>Thử tải lại</Button></Notice>}

          {Boolean(profile) && !feed.loading && !feed.error && !feed.posts.length && (tab === 'TOURNAMENT_RESULT'
            ? <EmptyState icon={Trophy} title="Bạn chưa chia sẻ kết quả giải nào" description="Sau khi hoàn tất giải đấu, bạn có thể chia sẻ thành tích lên cộng đồng để lưu dấu tại đây." />
            : <EmptyState icon={PenLine} title="Bạn chưa có bài viết nào" description="Chia sẻ buổi tập, khoảnh khắc trên sân hoặc kinh nghiệm chơi cầu lông của bạn." action={{ label: 'Viết bài đầu tiên', onClick: () => openComposer() }} />)}

          {hasMore && <div ref={loadMoreRef} aria-hidden="true" className="h-px" />}
        </section>
      </main>
    </div>

    {composer && <PostComposer type="FREE" initialBackground={withBackground ? 'forest' : null} skills={[]} onClose={() => { setComposer(false); setWithBackground(false); }} onSaved={handleSaved} />}
  </div>;
}
