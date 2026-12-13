import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Search, TriangleAlert, UserRoundX } from 'lucide-react';
import { EmptyState } from '@/components/common/empty-state';
import { Pagination } from '@/components/common/pagination';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { PlayerProfileButton } from '../../player/profile/PlayerProfileButton';
import { ApiError } from '../../../shared/api/http-client';
import { matchmakingService } from '../services/matchmakingService';
import type { Candidate } from '../types/matchmaking';
import { errorMessage } from '../utils/status';

interface CandidateListProps {
  showHeading?: boolean;
  requestId: number;
  onInvited: () => void;
}

const PAGE_SIZE = 9;

export function CandidateList({ requestId, onInvited, showHeading = true }: CandidateListProps) {
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const latestRequest = useRef(0);
  useEffect(() => {
    const timer = window.setTimeout(() => { setQuery(search.trim()); setPage(1); }, 300);
    return () => window.clearTimeout(timer);
  }, [search]);
  const [includeOutOfRange, setIncludeOutOfRange] = useState(false);
  const [page, setPage] = useState(1);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [error, setError] = useState<string | null>(null);
  const [invited, setInvited] = useState<Record<number, 'pending' | 'sent' | 'error'>>({});
  const [feedback, setFeedback] = useState<string | null>(null);
  const searchId = useId();

  const load = useCallback(async () => {
    const request = ++latestRequest.current;
    setStatus('loading');
    setError(null);
    try {
      const response = await matchmakingService.browseCandidates(requestId, {
        search: query || undefined,
        includeOutOfRange,
        page,
        limit: PAGE_SIZE,
      });
      if (request !== latestRequest.current) return;
      setCandidates(response.data);
      setTotalPages(response.meta.totalPages || 1);
      setStatus('success');
    } catch (err) {
      if (request !== latestRequest.current) return;
      setStatus('error');
      setError(err instanceof ApiError ? err.message : 'Không thể tải danh sách người chơi.');
    }
  }, [requestId, query, includeOutOfRange, page]);

  useEffect(() => {
    void load();
    return () => { latestRequest.current++; };
  }, [load]);

  const pendingInvitations = useRef(new Set<number>());
  const invite = async (candidate: Candidate) => {
    if (pendingInvitations.current.has(candidate.playerId) || invited[candidate.playerId] === 'sent') return;
    pendingInvitations.current.add(candidate.playerId);
    setInvited(prev => ({ ...prev, [candidate.playerId]: 'pending' }));
    setFeedback(null);
    try {
      await matchmakingService.sendInvitation(requestId, candidate.playerId);
      setInvited((prev) => ({ ...prev, [candidate.playerId]: 'sent' }));
      onInvited();
    } catch (err) {
      setInvited((prev) => ({ ...prev, [candidate.playerId]: 'error' }));
      setFeedback(err instanceof ApiError ? errorMessage(err.code, err.message) : 'Không thể gửi lời mời.');
    } finally {
      pendingInvitations.current.delete(candidate.playerId);
    }
  };

  return <div className="flex min-w-0 flex-col gap-4 [&>nav]:flex-wrap">
    {showHeading && <h3 className="text-base font-bold tracking-tight">Mời người chơi</h3>}
    <div className="flex flex-col gap-3">
      <div className="flex min-w-0 flex-col gap-1.5"><Label htmlFor={searchId} className="sr-only">Tìm theo tên người chơi</Label>
        <div className="relative"><Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input id={searchId} type="search" className="h-11 bg-card pl-9 text-sm motion-safe:focus-visible:translate-y-0" value={search} onChange={e => setSearch(e.target.value)} placeholder="Tìm theo tên người chơi" /></div></div>
      <label className="flex min-h-11 cursor-pointer items-start gap-2 py-2 text-sm text-muted-foreground"><input type="checkbox" className="mt-0.5 size-4.5 shrink-0 accent-primary" checked={includeOutOfRange} onChange={e => { setIncludeOutOfRange(e.target.checked); setPage(1); }} />Hiện cả người ngoài khoảng trình độ</label>
    </div>
    {feedback && <p role="alert" className="rounded-lg bg-danger-bg px-3 py-2 text-sm text-danger">{feedback}</p>}
    <p role="status" className="min-h-5 text-sm text-muted-foreground">{status === 'loading' || search.trim() !== query ? 'Đang tìm người chơi phù hợp…' : ''}</p>
    {status === 'loading' && candidates.length === 0 && <Skeleton className="h-24 rounded-2xl" />}
    {status === 'error' && error && <EmptyState role="alert" icon={UserRoundX} title="Không tải được danh sách" description={error} action={{ label: 'Thử lại', onClick: () => void load() }} />}
    {status === 'success' && candidates.length === 0 && <EmptyState icon={UserRoundX} title="Không có người chơi phù hợp" description="Thử đổi từ khoá tìm kiếm hoặc bật hiển thị ngoài khoảng trình độ." />}
    {status !== 'error' && candidates.length > 0 && <ul aria-busy={status === 'loading'} className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
      {candidates.map(candidate => {
        const inviteState = invited[candidate.playerId];
        return <li key={candidate.playerId} className="flex min-w-0 flex-col gap-2 rounded-2xl border border-border bg-card p-4">
          <div className="min-w-0 [&_button]:w-full [&_button>span:last-child]:min-w-0 [&_button>span:last-child]:[overflow-wrap:anywhere]"><PlayerProfileButton playerId={candidate.playerId} displayName={candidate.displayName} avatarUrl={candidate.avatarUrl} showAvatar /></div>
          <span className="-mt-1 wrap-anywhere pl-13 text-xs text-muted-foreground">{candidate.skill?.name ?? 'Chưa xác định trình độ'}</span>
          {candidate.skillMismatch && <span className="flex items-center gap-1.5 text-xs font-semibold text-caution"><TriangleAlert aria-hidden="true" className="size-3.5" />Ngoài khoảng trình độ mong muốn</span>}
          <Button type="button" variant={inviteState === 'sent' ? 'outline' : 'default'} className="mt-auto min-h-11 w-full whitespace-normal" onClick={() => void invite(candidate)} disabled={inviteState === 'pending' || inviteState === 'sent' || status !== 'success' || search.trim() !== query}>{inviteState === 'pending' ? 'Đang gửi…' : inviteState === 'sent' ? 'Đã gửi lời mời' : 'Gửi lời mời'}</Button>
        </li>;
      })}
    </ul>}
    <Pagination disabled={status !== 'success' || search.trim() !== query} page={page} totalPages={totalPages} onPageChange={next => setPage(p => (next > p ? Math.min(totalPages, p + 1) : Math.max(1, p - 1)))} />
  </div>;
}
