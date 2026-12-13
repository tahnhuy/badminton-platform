import { useRef, useState, type ReactNode } from 'react';
import { MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { ReportDialog } from '@/components/common/ReportDialog';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { ReactionButton } from '@/components/common/ReactionButton';
import { REACTIONS, type ReactionType } from '@/components/common/reactions';
import { ApiError } from '@/shared/api/http-client';
import { socialApi } from '../api';
import type { PostComment } from '../types';
import { socialError } from '../utils';

export function CommentReply({ comment }: { comment: PostComment }) {
  if (!comment.replyToId) return null;
  return <div className="mb-2 border-l-2 border-primary/40 pl-2 text-xs text-muted-foreground">
    {comment.replyTo ? <><p className="font-semibold">Trả lời {comment.replyTo.authorName ?? 'Người chơi'}</p><p className="line-clamp-2 whitespace-pre-wrap wrap-anywhere">{comment.replyTo.body}</p></> : 'Bình luận được trả lời không còn hiển thị.'}
  </div>;
}

export function CommentActions({ comment, viewerId, onReply, onDeleted, timestamp, menuAtTop = false, disabled = false, onSocialDisabled }: { comment: PostComment; viewerId: number; onReply: () => void; onDeleted: () => void; timestamp?: ReactNode; menuAtTop?: boolean; disabled?: boolean; onSocialDisabled: () => void }) {
  const [reporting, setReporting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [reactions, setReactions] = useState(comment.reactions);
  const [seen, setSeen] = useState(comment.reactions);
  if (seen !== comment.reactions) { setSeen(comment.reactions); setReactions(comment.reactions); }
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const [error, setError] = useState('');
  const react = async (type: ReactionType | null) => {
    if (pending.current || disabled) return;
    pending.current = true; setBusy(true); setError('');
    try { setReactions(await socialApi.commentReaction(comment.id, type)); }
    catch (reason) {
      setError(socialError(reason));
      if (reason instanceof ApiError && reason.code === 'SOCIAL_DISABLED') onSocialDisabled();
    }
    finally { pending.current = false; setBusy(false); }
  };
  const remove = async () => {
    if (pending.current) return;
    pending.current = true; setBusy(true); setError('');
    try { await socialApi.deleteComment(comment.id); setDeleting(false); onDeleted(); }
    catch (reason) {
      setError(socialError(reason));
      if (reason instanceof ApiError && reason.code === 'SOCIAL_DISABLED') onSocialDisabled();
    }
    finally { pending.current = false; setBusy(false); }
  };
  return <>
    <div className="flex flex-wrap items-center gap-1">
      {timestamp}
      <ReactionButton value={reactions?.viewerReaction ?? null} disabled={busy || disabled} onChange={type => void react(type)} compact label="Cảm xúc bình luận" />
      <Button type="button" variant="ghost" className="h-8 px-2 text-xs" disabled={busy || disabled} onClick={onReply}>Trả lời</Button>
      {!!reactions?.total && <span className="text-xs text-muted-foreground" aria-label={`${reactions.total} cảm xúc`} title={REACTIONS.filter(r => reactions.counts[r.type]).map(r => `${r.label}: ${reactions.counts[r.type]}`).join(', ')}>{REACTIONS.filter(r => reactions.counts[r.type]).map(r => r.emoji).join('')} {reactions.total}</span>}
      {(comment.canDelete || comment.author.id !== viewerId) && <DropdownMenu><DropdownMenuTrigger asChild><Button type="button" variant="ghost" size="icon" className={menuAtTop ? "absolute right-1 top-0.5 size-8" : "size-8"} aria-label="Thao tác bình luận"><MoreHorizontal /></Button></DropdownMenuTrigger><DropdownMenuContent align="end">
        {comment.author.id !== viewerId && <DropdownMenuItem onSelect={() => setReporting(true)}>Báo cáo bình luận</DropdownMenuItem>}
        {comment.canDelete && <DropdownMenuItem onSelect={() => { setError(''); setDeleting(true); }}>Xóa bình luận</DropdownMenuItem>}
      </DropdownMenuContent></DropdownMenu>}
    </div>
    {error && !deleting && <p role="alert" className="text-xs text-destructive">{error}</p>}
    {reporting && <ReportDialog targetType="COMMENT" targetId={comment.id} onClose={() => setReporting(false)} />}
    {deleting && <ConfirmDialog title="Xóa bình luận?" description="Bình luận sẽ không còn hiển thị dưới bài viết." error={error} busy={busy} tone="danger" cancelLabel="Giữ bình luận" confirmLabel="Xác nhận xóa bình luận" onCancel={() => setDeleting(false)} onConfirm={() => void remove()} />}
  </>;
}
