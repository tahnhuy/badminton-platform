import { httpClient } from '../../shared/api/http-client';
import type { ReactionType } from '../../components/common/reactions';
import type { FeedFilters, PostBackground, PageResult, PostCard, PostComment, PostPayload } from './types';
const posts = '/api/v1/posts';
function multipart(payload: unknown, images: File[], videos: File[] = []) {
  const form = new FormData(); form.append('payload', JSON.stringify(payload));
  videos.forEach(file => form.append('videos', file));
  images.forEach(file => form.append('images', file)); return form;
}
// Load every page before grouping so replies cannot lose a parent at a page boundary.
export async function loadCommentThread(id: number, signal?: AbortSignal) {
  const first = await socialApi.comments(id, 1, signal);
  const rows = [...first.data];
  // At most three requests in flight; keep page order even when responses arrive out of order.
  for (let page = 2; page <= first.meta.totalPages; page += 3) {
    const pages = await Promise.all(Array.from({ length: Math.min(3, first.meta.totalPages - page + 1) }, (_, offset) =>
      socialApi.comments(id, page + offset, signal)));
    pages.forEach(result => rows.push(...result.data));
  }
  return { data: [...new Map(rows.map(row => [row.id, row])).values()], meta: { ...first.meta, page: first.meta.totalPages } };
}

export const socialApi = {
  commentSettings: async () => (await httpClient<{ data: { previewLimit: number; repliesExpanded: boolean } }>(`${posts}/comment-settings`)).data,
  feed: (filters: FeedFilters, page: number, asOf?: string, signal?: AbortSignal) => httpClient<PageResult<PostCard>>(`${posts}?${new URLSearchParams({ ...filters, page: String(page), limit: '10', ...(asOf ? { asOf } : {}) })}`, { signal }),
  post: async (id: number) => (await httpClient<{ data: PostCard }>(`${posts}/${id}`)).data,
  create: async (payload: PostPayload, images: File[], videos: File[] = []) => (await httpClient<{ data: PostCard }>(posts, { method: 'POST', body: multipart(payload, images, videos) })).data,
  edit: async (id: number, payload: { background?: PostBackground | null; body: string; title?: string; keepImageIds: number[]; keepVideoIds?: number[] }, images: File[], videos: File[] = []) => (await httpClient<{ data: PostCard }>(`${posts}/${id}`, { method: 'PATCH', body: multipart(payload, images, videos) })).data,
  delete: (id: number) => httpClient(`${posts}/${id}?bookingAction=KEEP`, { method: 'DELETE' }),
  reaction: (id: number, type: ReactionType | null) => httpClient(`${posts}/${id}/reaction`, { method: type ? 'PUT' : 'DELETE', ...(type ? { body: JSON.stringify({ type }) } : {}) }),
  comments: (id: number, page = 1, signal?: AbortSignal) => httpClient<PageResult<PostComment>>(`${posts}/${id}/comments?page=${page}&limit=50`, { signal }),
  comment: async (id: number, body: string, clientRequestId: string, replyToId?: number) => (await httpClient<{ data: PostComment }>(`${posts}/${id}/comments`, { method: 'POST', body: JSON.stringify({ body, clientRequestId, replyToId }) })).data,
  commentReaction: async (id: number, type: ReactionType | null) => (await httpClient<{ data: PostCard['reactions'] }>(`/api/v1/comments/${id}/reaction`, { method: type ? 'PUT' : 'DELETE', ...(type ? { body: JSON.stringify({ type }) } : {}) })).data,
  deleteComment: (id: number) => httpClient(`/api/v1/comments/${id}`, { method: 'DELETE' }),
};
