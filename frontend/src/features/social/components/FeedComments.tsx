import { useContext, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { SendHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { ProfileAvatar } from '@/features/player/profile/ProfileAvatar';
import { ProfileContext } from '@/features/player/profile/profile-context';
import { ApiError } from '@/shared/api/http-client';
import { cn } from '@/shared/utils/cn';
import { CommentTree } from './CommentTree';
import { loadCommentThread, socialApi } from '../api';
import { useAuth } from '../../auth/use-auth';
import type { PostComment } from '../types';
import { dateTime, socialError } from '../utils';
import { Notice, PersonAvatar } from './SocialUi';
import { CommentActions, CommentReply } from './CommentActions';
import { useCommentSettings } from '../use-comment-settings';
import { PostComments } from './PostComments';

/** Preview the latest root branches, keeping each reply below its parent. */
const MAX_LENGTH = 500;

/**
 * Facebook-style comments inside a feed card: the latest few comments and a one-line box that grows.
 * Enter sends, Shift+Enter adds a line. Opening focuses the box.
 */
export function FeedComments({ id, postId, onCountChanged }: { id: string; postId: number; onCountChanged: (total: number) => void }) {
  const { previewLimit } = useCommentSettings();
  const [focusCommentId, setFocusCommentId] = useState<number | null>(null);
  const { user } = useAuth(); const viewerId = Number(user?.id);
  // `total` is read after the await: sends are serialised by `busy`, so it is the count the comment was added to.
  const profile = useContext(ProfileContext)?.profile; // optional: the box works without the own-profile provider
  const [comments, setComments] = useState<PostComment[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [revision, setRevision] = useState(0);
  const [replying, setReplying] = useState<PostComment | null>(null);
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [disabled, setDisabled] = useState(false);
  /** Ids added from this box: they rise in; loaded ones do not. */
  const [fresh, setFresh] = useState<number[]>([]);
  const input = useRef<HTMLTextAreaElement>(null);
  const request = useRef<{ body: string; key: string } | null>(null);
  /** "Xem tất cả" opens the full thread in a dialog; a change made there re-reads the preview and the count when it closes. */
  const [all, setAll] = useState(false);
  const changedInDialog = useRef(false); const syncCount = useRef(false); const viewAll = useRef<HTMLButtonElement>(null);

  useEffect(() => { input.current?.focus({ preventScroll: true }); }, []);

  // Comments come oldest first: the latest ones are at the end of the last page.
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setLoadError('');
    (async () => {
      const result = await loadCommentThread(postId, controller.signal);
      if (controller.signal.aborted) return;
      setComments(result.data); setTotal(result.meta.total); setFresh([]);
      if (syncCount.current) { syncCount.current = false; onCountChanged(result.meta.total); }
    })().catch(reason => { if (!controller.signal.aborted) setLoadError(socialError(reason)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [postId, revision]);

  const send = async () => {
    const text = body.trim();
    if (!text || busy || disabled) return;
    if (request.current?.body !== text) request.current = { body: text, key: crypto.randomUUID() };
    setBusy(true); setError('');
    try {
      const comment = await socialApi.comment(postId, text, request.current.key, replying?.id);
      if (replying) { setFocusCommentId(replying.id); setAll(true); }
      request.current = null; setBody(''); setReplying(null);
      setComments(rows => [...rows, comment]); setFresh(ids => [...ids, comment.id]);
      setTotal(total + 1); onCountChanged(total + 1);
    } catch (reason) {
      setError(socialError(reason));
      if (reason instanceof ApiError && reason.code === 'SOCIAL_DISABLED') setDisabled(true);
    } finally { setBusy(false); } // the box stays focused: it is read-only, not disabled, while sending
  };
  const onKey = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault(); void send();
  };

  return <section id={id} aria-label="Bình luận" className="flex flex-col gap-3 border-t border-border pt-3 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-1 motion-safe:duration-200">
    {total > 0 && <button ref={viewAll} type="button" aria-haspopup="dialog" onClick={() => { setFocusCommentId(null); setAll(true); }} className="self-start rounded-md text-sm font-semibold text-muted-foreground hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      {comments.filter(comment => !comment.replyToId || !comments.some(parent => parent.id === comment.replyToId)).length > previewLimit ? 'Xem tất cả' : 'Xem'} {total} bình luận
    </button>}
    {loading && !comments.length && <div role="status" className="flex flex-col gap-3"><span className="sr-only">Đang tải bình luận…</span>
      {[0, 1].map(row => <div key={row} className="flex gap-2"><Skeleton className="size-8 rounded-full" /><Skeleton className="h-12 w-3/5 rounded-2xl" /></div>)}
    </div>}
    {loadError && <Notice error>{loadError}<Button type="button" variant="outline" className="h-11" onClick={() => setRevision(value => value + 1)}>Thử tải lại bình luận</Button></Notice>}
    {!!comments.length && <CommentTree comments={comments} rootLimit={previewLimit} preview onOpenReplies={id => { setFocusCommentId(id); setAll(true); }} renderComment={comment => <div
      className={cn('flex min-w-0 gap-2', fresh.includes(comment.id) && 'motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-300')}>
      <PersonAvatar person={comment.author} className="size-8 text-xs" />
      <div className="relative flex min-w-0 flex-col items-start">
        <div className="min-w-0 rounded-2xl bg-muted px-3 py-1.5">
          {!comments.some(parent => parent.id === comment.replyToId) && <CommentReply comment={comment} />}
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 pr-7">
            <p className="text-xs font-bold">{comment.author.displayName ?? 'Người chơi'}</p>
            <time dateTime={comment.createdAt} title={dateTime(comment.createdAt)} className="text-2xs text-muted-foreground">{dateTime(comment.createdAt)}</time>
          </div>
          <p className="whitespace-pre-wrap text-sm leading-5 wrap-anywhere">{comment.body}</p>
        </div>
        <CommentActions comment={comment} viewerId={viewerId} disabled={disabled} onSocialDisabled={() => setDisabled(true)} menuAtTop onReply={() => { setReplying(comment); request.current = null; input.current?.focus(); }} onDeleted={() => { if (replying?.id === comment.id) { setReplying(null); request.current = null; } syncCount.current = true; setRevision(v => v + 1); }} />
      </div>
    </div>} />}
    {replying && <div className="flex items-center justify-between gap-2 pl-10 text-xs text-muted-foreground"><span>Đang trả lời <strong>{replying.author.displayName ?? 'Người chơi'}</strong></span><Button type="button" variant="ghost" className="h-9" onClick={() => { setReplying(null); request.current = null; }}>Hủy trả lời</Button></div>}
    <form className="flex items-end gap-2" onSubmit={event => { event.preventDefault(); void send(); }}>
      {profile ? <ProfileAvatar profile={profile} className="size-8 text-xs" /> : <span aria-hidden="true" className="size-8 shrink-0 rounded-full bg-muted" />}
      <div className="flex min-w-0 flex-1 items-end rounded-2xl bg-muted pr-1 transition-shadow focus-within:ring-2 focus-within:ring-ring/40">
        <textarea ref={input} rows={1} aria-label="Viết bình luận" maxLength={MAX_LENGTH} value={body} readOnly={busy} aria-busy={busy || undefined} disabled={disabled}
          onChange={event => setBody(event.target.value)} onKeyDown={onKey} placeholder="Viết bình luận…"
          className="max-h-32 min-h-10 flex-1 resize-none bg-transparent px-3 py-2.5 text-sm leading-5 [field-sizing:content] placeholder:text-muted-foreground/80 focus-visible:outline-none read-only:opacity-60 disabled:opacity-60" />
        <Button type="submit" variant="ghost" size="icon" className="mb-0.5 size-9 shrink-0 rounded-full text-primary" disabled={busy || disabled || !body.trim()} aria-label="Gửi bình luận">
          <SendHorizontal aria-hidden="true" />
        </Button>
      </div>
    </form>
    <small className="-mt-1 pl-10 text-2xs text-muted-foreground">Enter để gửi · Shift + Enter để xuống dòng</small>
    {error && <Notice error>{error}</Notice>}
    <Dialog open={all} onOpenChange={open => {
      setAll(open);
      if (!open && changedInDialog.current) { changedInDialog.current = false; syncCount.current = true; setRevision(value => value + 1); }
    }}>
      <DialogContent className="flex h-[min(90svh,52rem)] max-h-[90svh] max-w-3xl flex-col gap-0 overflow-hidden p-0" onCloseAutoFocus={event => { event.preventDefault(); (viewAll.current ?? input.current)?.focus(); }}>
        <div className="mx-5 shrink-0 border-b border-border py-5 sm:mx-7">
          <DialogTitle className="text-xl sm:text-2xl">Bình luận <span className="text-lg text-muted-foreground">({total})</span></DialogTitle>
          <DialogDescription className="sr-only">Toàn bộ bình luận của bài viết.</DialogDescription>
        </div>
        <div className="flex min-h-0 flex-1 flex-col">
          <PostComments embedded socialDisabled={disabled} onSocialDisabled={() => setDisabled(true)} focusCommentId={focusCommentId} postId={postId} viewerId={viewerId} onCountChanged={() => { changedInDialog.current = true; }} />
        </div>
      </DialogContent>
    </Dialog>
  </section>;
}
