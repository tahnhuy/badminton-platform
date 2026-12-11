import { useCallback, useEffect, useState } from 'react';
import type { BookingSummary, MyBookingsResponse } from '@/features/booking/types/booking';
import { recruitmentApi } from '../services/recruitment-api';

type Result = { key: string; query: string; data?: MyBookingsResponse; known: Map<string, BookingSummary>; error?: string };

/** Search the server after typing stops; cancel requests on close/query changes. */
export function useRecruitmentBookings(enabled: boolean) {
  const [search, setSearch] = useState('');
  const [request, setRequest] = useState({ query: '', page: 1, revision: 0 });
  const [result, setResult] = useState<Result>({ key: '', query: '', known: new Map() });
  const query = search.trim(); const { page } = request; const key = JSON.stringify(request);
  useEffect(() => {
    if (query === request.query) return;
    const timeout = window.setTimeout(() => setRequest(previous => ({ query, page: 1, revision: previous.revision + 1 })), 300);
    return () => window.clearTimeout(timeout);
  }, [query, request.query]);
  useEffect(() => {
    if (!enabled || query !== request.query) return;
    const controller = new AbortController(); let active = true;
    void recruitmentApi.ownedBookings(page, request.query, controller.signal).then(data => {
      if (!active) return;
      setResult(previous => {
        const rows = page === 1 || previous.query !== request.query ? data.data : [...(previous.data?.data ?? []), ...data.data];
        return { key, query: request.query, known: new Map([...previous.known, ...data.data.map(item => [String(item.id), item] as const)]),
          data: { ...data, data: [...new Map(rows.map(item => [item.id, item])).values()] } };
      });
    }).catch(() => { if (active) setResult(previous => ({ ...previous, key, query: request.query, data: previous.query === request.query ? previous.data : undefined, error: 'Không tải được lịch đặt sân.' })); });
    return () => { active = false; controller.abort(); };
  }, [enabled, key, page, query, request.query]);
  const current = query === request.query && result.query === query;
  const loading = enabled && (!current || result.key !== key);
  const error = current && result.key === key ? result.error : undefined;
  const data = current ? result.data : undefined;
  const hasMore = !error && !!data && data.meta.page < data.meta.totalPages;
  const reload = useCallback(() => setRequest(previous => ({ ...previous, revision: previous.revision + 1 })), []);
  const loadMore = useCallback(() => {
    if (enabled && !loading && hasMore) setRequest(previous => previous.page === data!.meta.page ? { ...previous, page: previous.page + 1 } : previous);
  }, [enabled, loading, hasMore, data]);
  return { data, known: result.known, loading, error, hasMore, loadMore, reload, search, setSearch };
}
