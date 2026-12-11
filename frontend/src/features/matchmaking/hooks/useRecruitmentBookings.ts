import { useCallback, useEffect, useState } from 'react';
import type { MyBookingsResponse } from '@/features/booking/types/booking';
import { recruitmentApi } from '../services/recruitment-api';

/** Owned upcoming bookings, paged within the booking API's 50-row limit. */
export function useRecruitmentBookings(enabled: boolean) {
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<{ key: string; data?: MyBookingsResponse; error?: string }>({ key: '' });
  const key = `${page}:${revision}`;
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController(); let active = true;
    void recruitmentApi.ownedBookings(page, controller.signal).then(data => {
      if (!active) return;
      setResult(previous => ({ key, data: {
        ...data,
        data: page === 1 ? data.data : [...new Map([...(previous.data?.data ?? []), ...data.data].map(item => [item.id, item])).values()],
      } }));
    }).catch(() => {
      if (active) setResult(previous => ({ ...previous, key, error: 'Không tải được lịch đặt sân.' }));
    });
    return () => { active = false; controller.abort(); };
  }, [enabled, key, page]);
  const loading = enabled && result.key !== key;
  const error = enabled && result.key === key ? result.error : undefined;
  const hasMore = enabled && !error && !!result.data && result.data.meta.page < result.data.meta.totalPages;
  const reload = useCallback(() => setRevision(value => value + 1), []);
  const loadMore = () => { if (!loading && hasMore) setPage(result.data!.meta.page + 1); };
  return { data: enabled ? result.data : undefined, loading, error, hasMore, loadingMore: loading && page > 1, loadMore, reload };
}
