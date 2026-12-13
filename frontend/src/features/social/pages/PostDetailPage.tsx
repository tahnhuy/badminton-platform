import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import type { PlayerOutletContext } from '@/features/player/nav-tabs';
import { ArrowLeft, FileX2 } from 'lucide-react';
import { PageContainer } from '@/components/common/page-layout';
import { cn } from '@/shared/utils/cn';
import { Button } from '@/components/ui/button';
import { useApiResource } from '../../../shared/hooks/useApiResource';
import { useVisibilityRefresh } from '../../../shared/hooks/useVisibilityRefresh';
import { useAuth } from '../../auth/use-auth';
import { RecruitmentActions } from '../../matchmaking/components/RecruitmentActions';
import { MatchPostCard } from '../../matchmaking/components/MatchPostCard';
import type { SkillLevel } from '../../matchmaking/types/matchmaking';
import type { PostCard } from '../types';
import { SocialPostCard } from '../components/SocialPostCard';
import { PostComments } from '../components/PostComments';
import { Notice } from '../components/SocialUi';
import { PostCardSkeleton } from '../components/PostCardSkeleton';

function postDetailTitle(post: PostCard | undefined, isMatch: boolean) {
  if (isMatch) return post?.title || 'Chi tiết kèo';
  return post ? `Bài viết của ${post.author.displayName}` : 'Bài viết';
}

/**
 * Canonical post link. Presentation and interaction branch by post.type.
 * One column under a compact back bar (no page header): "Quay lại" returns to where the viewer came from
 * inside the app, or to the list when the link was opened directly. The card's "Bình luận" (and an old
 * `#comments` link) scrolls to the comment box and focuses it, without leaving the page.
 */
export function PostDetailPage() {
  const { postId } = useParams(); const navigate = useNavigate(); const location = useLocation(); const { user } = useAuth();
  const valid = /^\d+$/.test(postId ?? '') && Number.isSafeInteger(Number(postId)) && Number(postId) > 0;
  const resource = useApiResource<{ data: PostCard }>(valid ? `/api/v1/posts/${postId}` : null);
  const skills = useApiResource<{ data: SkillLevel[] }>('/api/v1/skill-levels'); useVisibilityRefresh(resource.reload);
  const post = resource.data?.data;
  const { setPostNavigation } = useOutletContext<PlayerOutletContext>();
  useEffect(() => {
    const pathname = location.pathname;
    setPostNavigation({ pathname, type: resource.error ? null : post?.type ?? null });
    return () => setPostNavigation(previous => previous?.pathname === pathname ? null : previous);
  }, [location.pathname, post?.type, resource.error, setPostNavigation]);
  const isMatch = post?.type === 'MATCH_FINDING';
  const backTo = isMatch ? '/matchmaking' : '/feed';
  // "default" is the key of the first history entry of the app: nothing in-app to go back to.
  const goBack = () => { if (location.key !== 'default') navigate(-1); else navigate(backTo); };
  const afterDelete = () => navigate(isMatch ? '/matchmaking/activity?section=created' : '/feed', { replace: true });
  const title = postDetailTitle(post, isMatch);
  const wide = isMatch && !!post?.recruitment;
  // Focus requests for the comment box: a #comments link (old shared links) asks once; "Bình luận" on the card asks again.
  const [focusKey, setFocusKey] = useState(location.hash === '#comments' ? 1 : 0);
  return <PageContainer className={cn('gap-4 pt-5', wide ? 'max-w-6xl' : 'max-w-212')}>
    <div className="flex min-w-0 items-center gap-3 motion-safe:animate-rise">
      <Button type="button" variant="outline" className="h-11 shrink-0 rounded-full bg-card pl-3" onClick={goBack}><ArrowLeft aria-hidden="true" />Quay lại</Button>
      <h1 className="min-w-0 truncate text-sm font-semibold text-muted-foreground">{title}</h1>
    </div>
    {resource.loading && <div role="status"><span className="sr-only">Đang tải bài viết…</span><PostCardSkeleton /></div>}
    {skills.error && <Notice error>Không thể tải danh mục trình độ.<Button type="button" variant="outline" className="h-11" onClick={skills.reload}>Tải lại trình độ</Button></Notice>}
    {(!valid || resource.error) && <section className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
      <span aria-hidden="true" className="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground"><FileX2 className="size-6" /></span>
      <h2 className="text-lg font-bold tracking-tight">Nội dung không khả dụng</h2><p className="max-w-md text-sm leading-6 text-muted-foreground">Bạn có thể tải lại hoặc quay về danh sách để tiếp tục.</p>
      <div className="mt-2 flex flex-wrap justify-center gap-2">{valid && <Button type="button" variant="outline" className="h-11" onClick={resource.reload}>Thử tải lại</Button>}<Button asChild className="h-11"><Link to={isMatch ? backTo : '/feed'}>{isMatch ? 'Về tìm đối thủ' : 'Về bảng tin'}</Link></Button></div>
    </section>}
    {post && !resource.error && (isMatch
      ? post.recruitment
        ? <RecruitmentActions key={post.recruitment.requestId} requestId={post.recruitment.requestId} title={post.title} published={!!post.publishedAt} skills={skills.data?.data ?? []} onChanged={resource.reload}
          overview={<div className="flex min-w-0 flex-col gap-4"><MatchPostCard post={post} skills={skills.data?.data ?? []} detail onChanged={resource.reload} onDeleted={afterDelete} />{!post.publishedAt && <Notice warning>Bài tìm kèo chưa công khai. Chỉ người có quyền mới xem được nội dung này.</Notice>}</div>} />
        : <MatchPostCard post={post} skills={skills.data?.data ?? []} detail onChanged={resource.reload} onDeleted={afterDelete} />
      : <div className="flex min-w-0 flex-col gap-4">
        <SocialPostCard post={post} skills={skills.data?.data ?? []} detail onChanged={resource.reload} onDeleted={() => afterDelete()} onComment={() => setFocusKey(key => key + 1)} />
        <PostComments key={post.id} postId={post.id} viewerId={Number(user?.id)} onCountChanged={resource.reload} focusKey={focusKey} />
      </div>)}
  </PageContainer>;
}
