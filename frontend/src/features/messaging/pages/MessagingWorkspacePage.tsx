import { normalizeSearchText } from '@/shared/utils/search';
import { MessageCircle, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert } from '@/components/ui/alert';
import { EmptyState } from '@/components/common/empty-state';
import { cn } from '@/shared/utils/cn';
import { ConversationFilters, ConversationListItem, ConversationStartMenu } from '../components/MessagingUi';
import { StartDirectDialog, StartGroupDialog } from '../components/StartConversationDialogs';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { emitMessagingUnreadChanged, messagingApi } from '../services/messaging-api';
import { messagingErrorMessage } from '../utils/messages';
import { useMessagingSocket } from '../hooks/useMessagingSocket';
import { ConversationRoomPane } from '../components/ConversationRoomPane';
import type {
  ConversationItem,
  MessagingWsEnvelope,
  PlayerDisplay,
  PresenceEntry,
} from '../types/messaging.types';

export const MessagingWorkspacePage: React.FC = () => {
  const navigate = useNavigate();
  const { conversationId: paramConvId } = useParams<{ conversationId?: string }>();
  const activeConvId = paramConvId ? Number(paramConvId) : null;

  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [filterTab, setFilterTab] = useState<'ALL' | 'UNREAD' | 'GROUP'>('ALL');
  const [listFilterQuery, setListFilterQuery] = useState('');
  const [presenceMap, setPresenceMap] = useState<Record<number, PresenceEntry>>({});
  const [workspaceNotice, setWorkspaceNotice] = useState<string | null>(null);

  const [lastWsEnvelope, setLastWsEnvelope] = useState<MessagingWsEnvelope | null>(null);
  const [reconnectTrigger, setReconnectTrigger] = useState(0);

  // Modals for starting 1-1 or creating a group
  const [showDirectModal, setShowDirectModal] = useState(false);
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [playerSearchQuery, setPlayerSearchQuery] = useState('');
  const [playerSearchResults, setPlayerSearchResults] = useState<PlayerDisplay[]>([]);
  const [groupTitleInput, setGroupTitleInput] = useState('');
  const [selectedMemberIds, setSelectedMemberIds] = useState<number[]>([]);
  const [modalError, setModalError] = useState<string | null>(null);
  const [modalSubmitting, setModalSubmitting] = useState(false);

  const loadConversationList = useCallback(async () => {
    try {
      const res = await messagingApi.listConversations(1, 50);
      setConversations(res.data);
    } catch {
      // ignore background error
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    loadConversationList();
  }, [loadConversationList]);

  const handleWsEvent = useCallback(
    (envelope: MessagingWsEnvelope) => {
      if (envelope.type === 'conversation.read_updated') {
        return;
      }
      setLastWsEnvelope(envelope);

      if (
        envelope.type === 'message.created' ||
        envelope.type === 'message.updated' ||
        envelope.type === 'message.recalled' ||
        envelope.type === 'conversation.member_changed' ||
        envelope.type === 'conversation.updated' ||
        envelope.type === 'conversation.dissolved'
      ) {
        loadConversationList();
        emitMessagingUnreadChanged();
      } else if (envelope.type === 'presence.updated') {
        const payload = envelope.data as PresenceEntry;
        setPresenceMap((prev) => ({ ...prev, [payload.userId]: payload }));
      }
    },
    [loadConversationList]
  );

  const handleReconnect = useCallback(() => {
    loadConversationList();
    emitMessagingUnreadChanged();
    setReconnectTrigger((n) => n + 1);
  }, [loadConversationList]);

  const { connectionState } = useMessagingSocket({
    enabled: true,
    onEvent: handleWsEvent,
    onReconnect: handleReconnect,
  });

  // Player search in modals
  const runModalPlayerSearch = useCallback(async (q: string) => {
    try {
      const list = await messagingApi.searchPlayers(q, 20);
      setPlayerSearchResults(list);
    } catch {
      setPlayerSearchResults([]);
    }
  }, []);

  useEffect(() => {
    if (showDirectModal || showGroupModal) {
      runModalPlayerSearch(playerSearchQuery);
    }
  }, [showDirectModal, showGroupModal, playerSearchQuery, runModalPlayerSearch]);

  const handleStartDirectChat = async (playerId: number) => {
    setModalSubmitting(true);
    setModalError(null);
    try {
      const conv = await messagingApi.openOrCreateDirectConversation(playerId);
      setShowDirectModal(false);
      await loadConversationList();
      navigate(`/messages/${conv.id}`);
    } catch (err) {
      setModalError(messagingErrorMessage(err, 'Không thể mở cuộc trò chuyện'));
    } finally {
      setModalSubmitting(false);
    }
  };

  const handleCreateGroupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupTitleInput.trim() || selectedMemberIds.length === 0) {
      setModalError('Vui lòng nhập tên nhóm và chọn ít nhất 1 thành viên');
      return;
    }
    setModalSubmitting(true);
    setModalError(null);
    try {
      const conv = await messagingApi.createGroupConversation(
        groupTitleInput.trim(),
        selectedMemberIds
      );
      setShowGroupModal(false);
      setGroupTitleInput('');
      setSelectedMemberIds([]);
      await loadConversationList();
      navigate(`/messages/${conv.id}`);
    } catch (err) {
      setModalError(messagingErrorMessage(err, 'Không thể tạo nhóm chat'));
    } finally {
      setModalSubmitting(false);
    }
  };

  const filteredConversations = useMemo(() => {
    return conversations.filter((c) => {
      if (filterTab === 'UNREAD' && c.unreadCount <= 0) return false;
      if (filterTab === 'GROUP' && c.type !== 'GROUP') return false;
      if (listFilterQuery.trim()) {
        const displayTitle =
          c.type === 'GROUP'
            ? c.title || 'Nhóm chat'
            : c.counterpart?.fullName || 'Người chơi';
        if (!normalizeSearchText(displayTitle).includes(normalizeSearchText(listFilterQuery.trim()))) {
          return false;
        }
      }
      return true;
    });
  }, [conversations, filterTab, listFilterQuery]);

  return <div className="mx-auto grid min-h-0 flex-1 w-full min-w-0 max-w-360 grid-rows-[minmax(0,1fr)] grid-cols-[300px_minmax(0,1fr)] overflow-hidden bg-card min-[1440px]:border-x min-[1440px]:border-border max-[960px]:grid-cols-[270px_minmax(0,1fr)] max-[640px]:grid-cols-1">
    <aside aria-label="Danh sách cuộc trò chuyện" className={cn('flex min-h-0 min-w-0 flex-col overflow-hidden border-r border-border', activeConvId && 'max-[640px]:hidden')}>
      <div className="space-y-2 border-b border-border px-4 py-3">
        <div className="flex items-center justify-between gap-2"><h1 className="text-2xl font-bold tracking-tight">Tin nhắn</h1>
          <ConversationStartMenu showBlocks onDirect={() => { setPlayerSearchQuery(''); setModalError(null); setShowDirectModal(true); }} onGroup={() => { setGroupTitleInput(''); setSelectedMemberIds([]); setPlayerSearchQuery(''); setModalError(null); setShowGroupModal(true); }} />
        </div>
        <div className="relative"><Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="h-11 rounded-full border-transparent bg-muted/60 pl-10" aria-label="Tìm cuộc trò chuyện" placeholder="Tìm cuộc trò chuyện..." value={listFilterQuery} onChange={e => setListFilterQuery(e.target.value)} /></div>
        <ConversationFilters value={filterTab} onChange={setFilterTab} />
      </div>
      {workspaceNotice && <Alert variant="warning" className="m-3">{workspaceNotice}<Button variant="ghost" onClick={() => setWorkspaceNotice(null)}>Đóng</Button>
      </Alert>}
      <div className="min-h-0 flex-1 space-y-1 overflow-y-auto p-2">{loadingList ? <p role="status" className="p-4 text-sm text-muted-foreground">Đang tải cuộc trò chuyện...</p> : filteredConversations.length === 0 ? <div className="p-4 text-center text-sm leading-6 text-muted-foreground">{conversations.length > 0 ? 'Không có cuộc trò chuyện phù hợp với bộ lọc.' : 'Chưa có cuộc trò chuyện nào. Chọn Soạn tin nhắn để bắt đầu trò chuyện hoặc tạo nhóm.'}</div> : filteredConversations.map(conv => <ConversationListItem key={conv.id} conversation={conv} selected={conv.id === activeConvId} online={conv.type === 'DIRECT' && !!conv.counterpart && (presenceMap[conv.counterpart.id]?.isOnline ?? conv.counterpart.isOnline)} onClick={() => navigate(`/messages/${conv.id}`)} />)}</div>
    </aside>
    <section aria-label="Nội dung cuộc trò chuyện" className={cn('relative flex min-h-0 min-w-0 flex-col overflow-hidden bg-card', !activeConvId && 'max-[640px]:hidden')}>
      {!activeConvId ? <div className="flex h-full items-center justify-center p-6">
        <EmptyState icon={MessageCircle} title="Chọn một cuộc trò chuyện để bắt đầu" description="Nhắn tin thời gian thực 1-1 hoặc tạo nhóm chat cầu lông lâu dài để hẹn lịch sân, chia sẻ hình ảnh và tài liệu." />
      </div> : <ConversationRoomPane key={activeConvId} conversationId={activeConvId} compact={false} connectionState={connectionState} lastWsEnvelope={lastWsEnvelope} reconnectTrigger={reconnectTrigger} onBackToList={() => navigate('/messages')} onConversationListChanged={loadConversationList} onConversationRemoved={(_removedId, reasonBanner) => { if (reasonBanner) setWorkspaceNotice(reasonBanner); loadConversationList(); emitMessagingUnreadChanged(); navigate('/messages', { replace: true }); }} />}
    </section>
    <StartDirectDialog open={showDirectModal} onClose={() => setShowDirectModal(false)} query={playerSearchQuery} onQueryChange={setPlayerSearchQuery} players={playerSearchResults} error={modalError} submitting={modalSubmitting} onStart={handleStartDirectChat} />
    <StartGroupDialog open={showGroupModal} onClose={() => setShowGroupModal(false)} query={playerSearchQuery} onQueryChange={setPlayerSearchQuery} players={playerSearchResults} error={modalError} submitting={modalSubmitting} title={groupTitleInput} onTitleChange={setGroupTitleInput} selectedIds={selectedMemberIds} onToggleMember={(id, checked) => setSelectedMemberIds(prev => checked ? prev.filter(value => value !== id) : [...prev, id])} onSubmit={handleCreateGroupSubmit} />
  </div>;
};
