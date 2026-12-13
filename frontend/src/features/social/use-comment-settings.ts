import { useQuery } from '@tanstack/react-query';
import { socialApi } from './api';

export function useCommentSettings() {
  const { data } = useQuery({ queryKey: ['social-comment-settings'], queryFn: socialApi.commentSettings, staleTime: 30_000, retry: false });
  return data ?? { previewLimit: 3, repliesExpanded: false };
}
