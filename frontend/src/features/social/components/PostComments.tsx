import { useContext, useEffect, useRef, useState } from 'react';
import { MessageCircle, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { ProfileContext } from '@/features/player/profile/profile-context';
import { ProfileAvatar } from '@/features/player/profile/ProfileAvatar';
import { PlayerProfileButton } from '@/features/player/profile/PlayerProfileButton';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/shared/utils/cn';
import { CommentActions, CommentReply } from './CommentActions';
import { useCommentSettings } from '../use-comment-settings';
import { CommentTree } from './CommentTree';
import { loadCommentThread, socialApi } from '../api';
import type { PageMeta, PostComment } from '../types';
import { dateTime, socialError } from '../utils';
import { Notice, PersonAvatar } from './SocialUi';
import { useVisibilityRefresh } from '../../../shared/hooks/useVisibilityRefresh';
import { ApiError } from '../../../shared/api/http-client';

/**
 * `focusKey`: each new non-zero value brings the comment box into view and focuses it, once the first page of
 * comments is in (so the box does not slide down under them).
 * `embedded`: inside a dialog that brings its own title and scrolling: no card frame or heading, the box sticks to the bottom.
 */
export function PostComments({ postId, viewerId, onCountChanged, focusKey = 0, embedded = false, focusCommentId, socialDisabled = false, onSocialDisabled }: { postId: number; viewerId: number; onCountChanged: () => void; focusKey?: number; embedded?: boolean; focusCommentId?: number | null; socialDisabled?: boolean; onSocialDisabled?: () => void }) {
  const { repliesExpanded } = useCommentSettings();
  const profile = useContext(ProfileContext)?.profile;
  const [sort, setSort] = useState('newest');
  const [comments, setComments] = useState<PostComment[]>([]); const [meta, setMeta] = useState<PageMeta | null>(null);
  const [revision, setRevision] = useState(0); const [loading, setLoading] = useState(true); const [loadError, setLoadError] = useState('');
  const [body, setBody] = useState(''); const [busy, setBusy] = useState(false); const [error, setError] = useState(''); const [locallyDisabled, setDisabled] = useState(false);
  const disabled = socialDisabled || locallyDisabled;
  const disableSocial = () => { setDisabled(true); onSocialDisabled?.(); };
  const [replying, setReplying] = useState<PostComment | null>(null); const pending = useRef(false); const generation = useRef(0);
  const request = useRef<{ body: string; key: string } | null>(null);
  const input = useRef<HTMLTextAreaElement>(null); const focusedKey = useRef(0);
  const reload = () => setRevision(value => value + 1);
  useVisibilityRefresh(reload);
  useEffect(() => {
    const current = ++generation.current; const controller = new AbortController(); setLoading(true); setLoadError('');
    void loadCommentThread(postId, controller.signal).then(result => { if (current === generation.current) { setComments(result.data); setMeta(result.meta); } })
      .catch(reason => { if (!controller.signal.aborted && current === generation.current) setLoadError(socialError(reason)); })
      .finally(() => { if (current === generation.current) { setLoading(false); } });
    return () => { generation.current = current + 1; controller.abort(); };
  }, [postId, revision]);
  useEffect(() => {
    if (!focusKey || focusKey === focusedKey.current || loading || !input.current) return;
    focusedKey.current = focusKey;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    input.current.focus({ preventScroll: true });
    input.current.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
  }, [focusKey, loading]);
  useEffect(() => {
    if (embedded || loading || !/^#comment-\d+$/.test(window.location.hash)) return;
    const target = document.getElementById(window.location.hash.slice(1));
    target?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [embedded, loading, comments]);
  const act = async (command: () => Promise<unknown>, sending = false) => {
    if (pending.current || (sending && disabled)) return; pending.current = true; setBusy(true); setError('');
    try { await command(); if (sending) { setBody(''); setReplying(null); request.current = null; } reload(); onCountChanged(); }
    catch (reason) { setError(socialError(reason)); if (reason instanceof ApiError && reason.code === 'SOCIAL_DISABLED') disableSocial(); }
    finally { pending.current = false; setBusy(false); }
  };
  return <section id={embedded ? undefined : 'comments'} aria-label="Bình luận" className={cn('flex min-w-0 flex-col gap-4', embedded && 'min-h-0 flex-1 gap-0 overflow-hidden', !embedded && 'scroll-mt-24 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6')}>
    {!embedded && <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight"><MessageCircle aria-hidden="true" className="size-5 text-primary" />Bình luận{meta ? ` · ${meta.total}` : ''}</h2>}
    {embedded && <div className="flex shrink-0 items-center justify-between gap-3 px-5 py-3 sm:px-7"><span className="text-sm text-muted-foreground">{meta?.total ?? comments.length} bình luận</span><Select aria-label="Sắp xếp bình luận" value={sort} onChange={setSort} options={[{ value: 'newest', label: 'Mới nhất' }, { value: 'oldest', label: 'Cũ nhất' }]} className="w-32" /></div>}
    <div className={embedded ? 'min-h-0 flex-1 overflow-y-auto px-5 pb-5 pt-2 sm:px-7' : 'contents'} data-comment-scroll={embedded || undefined}>
    {!!comments.length && <CommentTree comments={comments} defaultExpanded={repliesExpanded} focusCommentId={focusCommentId ?? (!embedded && /^#comment-\d+$/.test(window.location.hash) ? Number(window.location.hash.slice(9)) : null)} newestFirst={embedded && sort === 'newest'} renderComment={comment => <div className="flex min-w-0 items-start gap-2">
      <PersonAvatar person={comment.author} className="size-8 text-xs" />
      <div className="relative min-w-0 flex-1">
        <div className="rounded-2xl bg-muted px-3 py-1.5">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 pr-7 [&_button]:min-h-6 [&_button]:py-0 [&_button]:text-xs">
            <PlayerProfileButton playerId={comment.author.id} displayName={comment.author.displayName} />
            <time dateTime={comment.createdAt} title={dateTime(comment.createdAt)} className="text-2xs text-muted-foreground">{dateTime(comment.createdAt)}</time>
          </div>
          {!comments.some(parent => parent.id === comment.replyToId) && <CommentReply comment={comment} />}
          <p className="whitespace-pre-wrap text-sm leading-5 wrap-anywhere">{comment.body}</p>
        </div>
        <CommentActions comment={comment} viewerId={viewerId} disabled={disabled} onSocialDisabled={disableSocial} menuAtTop onReply={() => { setReplying(comment); request.current = null; input.current?.focus(); }} onDeleted={() => { if (replying?.id === comment.id) { setReplying(null); request.current = null; } reload(); onCountChanged(); }} />
      </div>
    </div>} />}
    {loading && <p role="status" className="text-sm text-muted-foreground">Đang tải bình luận…</p>}
    {!loading && !comments.length && !loadError && <p className="rounded-lg bg-muted/60 p-4 text-sm text-muted-foreground">Chưa có bình luận. Hãy bắt đầu cuộc trò chuyện.</p>}
    {loadError && <Notice error>{loadError}<Button type="button" variant="outline" className="h-11" onClick={reload}>Thử tải lại bình luận</Button></Notice>}
    </div>
    <form className={cn('flex flex-col gap-2 border-t border-border pt-4', embedded && 'shrink-0 bg-card px-5 py-4 sm:px-7')} onSubmit={e => { e.preventDefault(); const text = body.trim(); if (!text) return; if (request.current?.body !== text) request.current = { body: text, key: crypto.randomUUID() }; void act(() => socialApi.comment(postId, text, request.current!.key, replying?.id), true); }}>
      {replying && <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground"><span>Đang trả lời <strong>{replying.author.displayName ?? 'Người chơi'}</strong></span><Button type="button" variant="ghost" onClick={() => { setReplying(null); request.current = null; }}>Hủy trả lời</Button></div>}
      {embedded ? <div className="flex items-end gap-3">
        {profile ? <ProfileAvatar profile={profile} className="mb-1 size-10 shrink-0" /> : <PersonAvatar person={{ id: viewerId, displayName: 'Bạn', avatarUrl: null }} className="mb-1 size-10" />}
        <Textarea ref={input} id={`comment-input-${postId}`} aria-label="Viết bình luận" maxLength={500} rows={1} value={body} disabled={busy || disabled} onChange={e => setBody(e.target.value)} placeholder="Viết bình luận…" className="max-h-32 min-h-12 flex-1 resize-none rounded-2xl px-4 py-3 [field-sizing:content]" required />
        <Button className="size-12 shrink-0 rounded-2xl" aria-label="Gửi bình luận" disabled={busy || disabled || !body.trim()} type="submit"><Send aria-hidden="true" /></Button>
      </div> : <>
      <Label htmlFor={`comment-input-${postId}`} className="text-xs font-semibold text-muted-foreground">Viết bình luận</Label>
      <Textarea ref={input} id={`comment-input-${postId}`} maxLength={500} rows={3} value={body} disabled={busy || disabled} onChange={e => setBody(e.target.value)} placeholder="Chia sẻ ý kiến của bạn…" required />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <small className="text-xs leading-5 text-muted-foreground">{[...body].length}/500 ký tự · Bình luận không giữ chỗ tham gia kèo.</small>
        <Button className="h-11" disabled={busy || disabled || !body.trim()} type="submit"><Send aria-hidden="true" />{busy ? 'Đang xử lý…' : 'Gửi bình luận'}</Button>
      </div>
      </>}
      {embedded && error && <Notice error>{error}</Notice>}
    </form>{!embedded && error && <Notice error>{error}</Notice>}
  </section>;
}
