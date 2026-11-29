import { useContext, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { SendHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ProfileAvatar } from '@/features/player/profile/ProfileAvatar';
import { ProfileContext } from '@/features/player/profile/profile-context';
import { ApiError } from '@/shared/api/http-client';
import { cn } from '@/shared/utils/cn';
import { socialApi } from '../api';
import type { PostComment } from '../types';
import { dateTime, socialError } from '../utils';
import { Notice, PersonAvatar } from './SocialUi';

/** Comments shown under a feed card; the full thread (delete, report, older pages) lives on the post page. */
const PREVIEW = 3;
const MAX_LENGTH = 500;

/**
 * Facebook-style comments inside a feed card: the latest few comments and a one-line box that grows.
 * Enter sends, Shift+Enter adds a line. Opening focuses the box.
 */
export function FeedComments({ id, postId, onCountChanged }: { id: string; postId: number; onCountChanged: (total: number) => void }) {
  // `total` is read after the await: sends are serialised by `busy`, so it is the count the comment was added to.
  const profile = useContext(ProfileContext)?.profile; // optional: the box works without the own-profile provider
  const [comments, setComments] = useState<PostComment[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [revision, setRevision] = useState(0);
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [disabled, setDisabled] = useState(false);
  /** Ids added from this box: they rise in; loaded ones do not. */
  const [fresh, setFresh] = useState<number[]>([]);
  const input = useRef<HTMLTextAreaElement>(null);
  const request = useRef<{ body: string; key: string } | null>(null);

  useEffect(() => { input.current?.focus({ preventScroll: true }); }, []);

  // Comments come oldest first: the latest ones are at the end of the last page.
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setLoadError('');
    (async () => {
      const first = await socialApi.comments(postId, 1, controller.signal);
      const last = first.meta.totalPages > 1 ? await socialApi.comments(postId, first.meta.totalPages, controller.signal) : null;
      const rows = last ? [...first.data, ...last.data] : first.data;
      setComments(rows.slice(-PREVIEW)); setTotal(first.meta.total);
    })().catch(reason => { if (!controller.signal.aborted) setLoadError(socialError(reason)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [postId, revision]);

  const send = async () => {
    const text = body.trim();
    if (!text || busy) return;
    if (request.current?.body !== text) request.current = { body: text, key: crypto.randomUUID() };
    setBusy(true); setError('');
    try {
      const comment = await socialApi.comment(postId, text, request.current.key);
      request.current = null; setBody('');
      setComments(rows => [...rows, comment].slice(-PREVIEW)); setFresh(ids => [...ids, comment.id]);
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
    {total > comments.length && <Link to={`/posts/${postId}#comments`} className="self-start rounded-md text-sm font-semibold text-muted-foreground hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      Xem tất cả {total} bình luận
    </Link>}
    {loading && !comments.length && <div role="status" className="flex flex-col gap-3"><span className="sr-only">Đang tải bình luận…</span>
      {[0, 1].map(row => <div key={row} className="flex gap-2"><Skeleton className="size-8 rounded-full" /><Skeleton className="h-12 w-3/5 rounded-2xl" /></div>)}
    </div>}
    {loadError && <Notice error>{loadError}<Button type="button" variant="outline" className="h-11" onClick={() => setRevision(value => value + 1)}>Thử tải lại bình luận</Button></Notice>}
    {!!comments.length && <ul className="flex flex-col gap-3">{comments.map(comment => <li key={comment.id}
      className={cn('flex min-w-0 gap-2', fresh.includes(comment.id) && 'motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-300')}>
      <PersonAvatar person={comment.author} className="size-8 text-xs" />
      <div className="flex min-w-0 flex-col items-start gap-1">
        <div className="min-w-0 rounded-2xl bg-muted px-3 py-2">
          <p className="text-xs font-bold">{comment.author.displayName ?? 'Người chơi'}</p>
          <p className="whitespace-pre-wrap text-sm leading-5 wrap-anywhere">{comment.body}</p>
        </div>
        <time dateTime={comment.createdAt} className="px-3 text-2xs text-muted-foreground">{dateTime(comment.createdAt)}</time>
      </div>
    </li>)}</ul>}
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
  </section>;
}
