import { PlayerMiniFooter } from '@/features/player/components/PlayerFooter';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ImagePlus, Newspaper, Palette, PenLine, RefreshCw, Trophy } from 'lucide-react';
import { EmptyState } from '@/components/common/empty-state';
import { Button } from '@/components/ui/button';
import { staggerClass } from '@/shared/utils/stagger';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useApiResource } from '../../../shared/hooks/useApiResource';
import { nameInitial } from '@/shared/utils/name-initial';
import { ProfileAvatar } from '../../player/profile/ProfileAvatar';
import { useOwnPlayerProfile } from '../../player/profile/profile-context';
import type { SkillLevel } from '../../matchmaking/types/matchmaking';
import type { PostCard } from '../types';
import { useFeed } from '../hooks/useFeed';
import { PostComposer } from '../components/PostComposer';
import { SocialPostCard } from '../components/SocialPostCard';
import { Notice } from '../components/SocialUi';
import { PostCardSkeleton } from '../components/PostCardSkeleton';
import { FeedHero } from '../components/home/feed-hero';
import { FeedProfileRail } from '../components/home/feed-profile-rail';
import { OpenMatchesWidget, TopRankingWidget } from '../components/home/feed-side-widgets';
import { UpcomingTournaments } from '../components/home/upcoming-tournaments';

/**
 * Community home (approved mock as reference, 2026-11-29): real data only. Community stays share-only:
 * the feed shows shared posts or tournament results; match-finding posts live in /matchmaking (the right
 * rail only links there).
 */
type FeedTab = 'FREE' | 'TOURNAMENT_RESULT';
/** Page size of the feed API (socialApi.feed). */
const FEED_PAGE_SIZE = 10;
const TABS: { value: FeedTab; label: string; Icon: typeof Newspaper }[] = [
  { value: 'FREE', label: 'Bài chia sẻ', Icon: Newspaper },
  { value: 'TOURNAMENT_RESULT', label: 'Kết quả giải', Icon: Trophy },
];

export function FeedPage() {
  const [params, setParams] = useSearchParams(); const navigate = useNavigate();
  // Kept in state, not in the URL: old feed URLs could carry match-finding filters and are cleared below.
  const [tab, setTab] = useState<FeedTab>('FREE');
  const filters = useMemo(() => ({ type: tab }), [tab]);
  const feed = useFeed(filters); const { profile, error: profileError } = useOwnPlayerProfile();
  const skills = useApiResource<{ data: SkillLevel[] }>('/api/v1/skill-levels');
  const [composer, setComposer] = useState(false);
  const [withBackground, setWithBackground] = useState(false);
  const loadMoreRef = useRef<HTMLDivElement>(null);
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

  // Old feed URLs could carry match-finding filters/type. Drop them so a link never
  // brings MATCH_FINDING back into Community.
  useEffect(() => {
    if ([...params.keys()].length > 0) setParams({}, { replace: true });
  }, [params, setParams]);

  const openComposer = (background = false) => { setWithBackground(background); setComposer(true); };
  const saved = (post: PostCard) => {
    setComposer(false); setWithBackground(false);
    if (!post.publishedAt) navigate(`/posts/${post.id}`);
    else if (tab === 'FREE') feed.refresh(); else setTab('FREE');
  };
  const firstName = profile?.fullName?.split(' ').at(-1);

  return <div className="mx-auto w-full max-w-360 px-4 pb-16 pt-6 sm:px-6">
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_19rem] xl:grid-cols-[16.5rem_minmax(0,1fr)_19rem]">
      <div className="hidden xl:sticky xl:top-22 xl:block"><FeedProfileRail profile={profile} loading={!profile && !profileError} /></div>

      <main className="flex min-w-0 flex-col gap-5">
        <FeedHero fullName={profile?.fullName} />

        <section aria-label="Đăng bài" className="flex flex-col gap-3 rounded-2xl border border-border/80 bg-card p-4 shadow-sm motion-safe:animate-rise motion-safe:[animation-delay:80ms] sm:p-5">
          <div className="flex min-w-0 items-center gap-3">
            {profile
              ? <ProfileAvatar profile={profile} className="size-10 shrink-0 text-sm" />
              : <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">{nameInitial(undefined)}</span>}
            <button type="button" className="min-h-11 flex-1 rounded-full border border-input bg-soft px-4 text-left text-sm text-muted-foreground transition-colors hover:border-ring/40 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" onClick={() => openComposer()}>
              {firstName ?? 'Bạn'} muốn chia sẻ điều gì hôm nay?
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 border-t border-border pt-2">
            <Button type="button" variant="ghost" className="h-11" onClick={() => openComposer()}><ImagePlus aria-hidden="true" className="text-primary" />Ảnh/Video</Button>
            <Button type="button" variant="ghost" className="h-11" onClick={() => openComposer(true)}><Palette aria-hidden="true" className="text-primary" />Bài viết có nền</Button>
          </div>
        </section>

        <UpcomingTournaments />

        <section aria-labelledby="feed-title" className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="feed-title" className="text-lg font-bold">Bảng tin cộng đồng</h2>
            <div className="flex flex-wrap items-center gap-2">
              <ToggleGroup type="single" value={tab} onValueChange={value => { if (value) setTab(value as FeedTab); }} aria-label="Loại bài viết" className="bg-card ring-1 ring-border/80">
                {TABS.map(({ value, label, Icon }) => <ToggleGroupItem key={value} value={value} className="flex-none px-3.5">
                  <Icon aria-hidden="true" className="size-4" />{label}
                </ToggleGroupItem>)}
              </ToggleGroup>
              <Button type="button" variant="ghost" size="icon" className="size-11 text-primary" disabled={feed.loading} onClick={feed.refresh} aria-label="Làm mới bảng tin" title="Làm mới bảng tin"><RefreshCw aria-hidden="true" /></Button>
            </div>
          </div>
          {skills.error && <Notice error>Không thể tải danh mục trình độ.<Button type="button" variant="outline" className="h-11" onClick={skills.reload}>Tải lại trình độ</Button></Notice>}
          {/* Posts rise in one after another when a page arrives; "load more" staggers only the new batch. */}
          {feed.posts.map((post, index) => <div key={post.id} className={staggerClass(index % FEED_PAGE_SIZE)}>
            <SocialPostCard post={post} skills={skills.data?.data ?? []} onChanged={feed.replace} onDeleted={feed.remove} />
          </div>)}
          {feed.loading && <div role="status" className="flex flex-col gap-4">
            <span className="sr-only">Đang tải bài viết…</span>
            <PostCardSkeleton />{!feed.posts.length && <PostCardSkeleton image={false} />}
          </div>}
          {feed.error && <Notice error>{feed.error}<Button type="button" variant="outline" className="h-11" onClick={() => feed.meta ? void feed.more() : feed.refresh()}>Thử tải lại bảng tin</Button></Notice>}
          {!feed.loading && !feed.error && !feed.posts.length && (tab === 'FREE'
            ? <EmptyState icon={PenLine} title="Cộng đồng đang chờ câu chuyện của bạn" description="Chia sẻ buổi tập, khoảnh khắc hoặc kinh nghiệm chơi cầu lông." action={{ label: 'Viết bài đầu tiên', onClick: () => openComposer() }} />
            : <EmptyState icon={Trophy} title="Chưa có kết quả giải nào" description="Kết quả được chia sẻ sau khi các giải đấu kết thúc." />)}
          {hasMore && <div ref={loadMoreRef} aria-hidden="true" className="h-px" />}
        </section>
      </main>

      <aside aria-label="Hoạt động nổi bật" className="hidden flex-col gap-4 lg:sticky lg:top-22 lg:flex">
        <OpenMatchesWidget />
        <TopRankingWidget />
        <PlayerMiniFooter />
      </aside>
    </div>
    {composer && <PostComposer type="FREE" initialBackground={withBackground ? 'forest' : null} skills={skills.data?.data ?? []} onClose={() => { setComposer(false); setWithBackground(false); }} onSaved={saved} />}
  </div>;
}
