import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { PostComment } from '../types';

export function CommentTree({ comments, renderComment, rootLimit, newestFirst = false, preview = false, defaultExpanded = false, focusCommentId, onOpenReplies }: {
  comments: PostComment[]; renderComment: (comment: PostComment) => ReactNode; rootLimit?: number; newestFirst?: boolean;
  preview?: boolean; defaultExpanded?: boolean; focusCommentId?: number | null; onOpenReplies?: (id: number) => void;
}) {
  const [overrides, setOverrides] = useState<Record<number, boolean>>({});
  const tree = useRef<HTMLDivElement>(null);
  const ids = new Set(comments.map(comment => comment.id));
  const children = new Map<number, PostComment[]>();
  const roots: PostComment[] = [];
  for (const comment of comments) {
    if (comment.replyToId && comment.replyToId !== comment.id && ids.has(comment.replyToId)) {
      const siblings = children.get(comment.replyToId) ?? [];
      siblings.push(comment); children.set(comment.replyToId, siblings);
    } else roots.push(comment);
  }
  const descendants = (id: number): number => (children.get(id) ?? []).reduce((total, child) => total + 1 + descendants(child.id), 0);
  const focusPath = new Set<number>();
  let target = comments.find(comment => comment.id === focusCommentId);
  while (target && !focusPath.has(target.id)) {
    focusPath.add(target.id);
    target = comments.find(comment => comment.id === target?.replyToId);
  }
  const focusedRoot = roots.find(comment => focusPath.has(comment.id))?.id;
  useEffect(() => {
    if (preview || !focusCommentId) return;
    const element = tree.current?.querySelector<HTMLElement>(`[data-comment-id="${focusCommentId}"]`);
    (element?.firstElementChild ?? element)?.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    const root = tree.current?.querySelector<HTMLElement>(`[data-comment-id="${focusedRoot}"]`);
    const animation = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? null : root?.animate([
      { transform: 'scale(1)', offset: 0 },
      { transform: 'scale(1.018)', offset: 0.18 },
      { transform: 'scale(1)', offset: 0.34 },
      { transform: 'scale(1.01)', offset: 0.48 },
      { transform: 'scale(1)', offset: 0.7 },
      { transform: 'scale(1)', offset: 1 },
    ], { duration: 950, delay: 350, iterations: 2, easing: 'ease-in-out' });
    return () => animation?.cancel();
  }, [focusCommentId, focusedRoot, preview]);
  const branch = (rows: PostComment[], depth: number, inFocusedBranch = false): ReactNode => <ul className={depth ? 'mt-1 flex min-w-0 flex-col gap-2 border-l-2 border-border pl-2 sm:pl-3' : 'flex min-w-0 flex-col gap-2'} aria-label={depth ? 'Các câu trả lời' : 'Danh sách bình luận'}>
    {rows.map(comment => {
      const focused = inFocusedBranch || focusPath.has(comment.id);
      const expanded = overrides[comment.id] ?? (defaultExpanded || focused);
      const count = descendants(comment.id);
      return <li key={comment.id} id={preview ? undefined : `comment-${comment.id}`} data-comment-id={comment.id} data-highlighted={(!preview && comment.id === focusedRoot) || undefined} className="min-w-0 origin-top rounded-lg">
        {renderComment(comment)}
        {count > 0 && <button type="button" aria-expanded={!preview && expanded} onClick={() => preview ? onOpenReplies?.(comment.id) : setOverrides(current => ({ ...current, [comment.id]: !expanded }))} className="ml-10 inline-flex min-h-8 items-center gap-1.5 rounded-md px-2 text-xs font-semibold text-primary hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {!preview && expanded ? <ChevronUp className="size-4" aria-hidden="true" /> : <ChevronDown className="size-4" aria-hidden="true" />}
          {!preview && expanded ? 'Ẩn phản hồi' : `Xem ${count} phản hồi`}
        </button>}
        {!preview && expanded && !!children.get(comment.id)?.length && <div className={depth < 4 ? 'ml-2 sm:ml-3' : ''}>{branch(children.get(comment.id)!, depth + 1, focused)}</div>}
      </li>;
    })}
  </ul>;
  const visibleRoots = rootLimit ? roots.slice(-rootLimit) : roots;
  return <div ref={tree}>{branch(newestFirst ? [...visibleRoots].reverse() : visibleRoots, 0)}</div>;
}
