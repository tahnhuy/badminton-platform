import { MediaPicker, MediaPreviewStrip } from '@/components/common/VideoAttachments';
import { ImageLightbox } from '@/components/common/image-lightbox';
import { useVideoPolicy, validateVideoSelection, validateVideoMetadata } from '@/shared/hooks/use-video-policy';
import { Loader2, Plus, Paperclip, Smile, Send, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { buttonVariants } from '@/components/ui/button-variants';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Alert } from '@/components/ui/alert';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { cn } from '@/shared/utils/cn';
import { MessageBubble } from './MessageBubble';
import { MessagingDialog } from './MessagingUi';
import { ConversationHeader } from './ConversationHeader';
import { MessagingImageViewer } from './MessagingImageViewer';
import { formatBytes } from './message-presentation';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../../auth/use-auth';
import { ApiError } from '../../../shared/api/http-client';
import { PlayerProfileModal } from '../../player/profile/PlayerProfileModal';
import { ReportDialog } from '../../../components/common/ReportDialog';
import { emitMessagingUnreadChanged, messagingApi } from '../services/messaging-api';
import { messagingErrorMessage } from '../utils/messages';
import type { WsConnectionState } from '../hooks/useMessagingSocket';
import type {
  ConversationItem,
  MessageItem,
  MessageReactionSummary,
  MessageReactionType,
  MessagingWsEnvelope,
  PendingMessageItem,
  PlayerDisplay,
  PresenceEntry,
  TypingEntry,
} from '../types/messaging.types';
import { type AuthUser } from '@/features/auth/auth-api';

const QUICK_EMOJIS = [
  '🏸',
  '🔥',
  '👏',
  '😂',
  '❤️',
  '👍',
  '🙌',
  '💪',
  '😅',
  '🤝',
  '🎉',
  '🏆',
  '⚡',
  '😉',
  '🤔',
  '😢',
  '😡',
  '🙏',
  '💯',
  '👌',
];

function generateClientUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

interface ConversationRoomPaneProps {
  conversationId: number;
  compact?: boolean;
  connectionState: WsConnectionState;
  lastWsEnvelope: MessagingWsEnvelope | null;
  reconnectTrigger: number;
  onBackToList: () => void;
  onExpandToWorkspace?: (conversationId: number) => void;
  onCloseDock?: () => void;
  onConversationListChanged: () => void;
  onConversationRemoved: (conversationId: number, reasonBanner?: string) => void;
}

export const ConversationRoomPane: React.FC<ConversationRoomPaneProps> = ({
  conversationId,
  compact = false,
  connectionState,
  lastWsEnvelope,
  reconnectTrigger,
  onBackToList,
  onExpandToWorkspace,
  onCloseDock,
  onConversationListChanged,
  onConversationRemoved,
}) => {
  const { user } = useAuth();

  const [activeConversation, setActiveConversation] = useState<ConversationItem | null>(null);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const roomLoadRef = useRef(0);
  const [nextBeforeSeq, setNextBeforeSeq] = useState<number | null>(null);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [presenceMap, setPresenceMap] = useState<Record<number, PresenceEntry>>({});
  const [typingEntries, setTypingEntries] = useState<TypingEntry[]>([]);
  const [featureDisabled, setFeatureDisabled] = useState(false);
  const [actionBanner, setActionBanner] = useState<string | null>(null);

  // Composer state & reply/edit mode
  const [draftText, setDraftText] = useState('');
  const [replyingTo, setReplyingTo] = useState<MessageItem | null>(null);
  const [editingMessage, setEditingMessage] = useState<MessageItem | null>(null);
  const [selectedVideos, setSelectedVideos] = useState<File[]>([]);
  const videoPolicy = useVideoPolicy();
  const validatingDropRef = useRef(false);
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [pendingItems, setPendingItems] = useState<PendingMessageItem[]>([]);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const lastTypingSentAtRef = useRef<number>(0);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Message action menu & highlight state
  const [openMenuMsgId, setOpenMenuMsgId] = useState<number | null>(null);
  const [dismissedHoverMsgId, setDismissedHoverMsgId] = useState<number | null>(null);
  const [highlightedMsgId, setHighlightedMsgId] = useState<number | null>(null);
  const [reportingMessage, setReportingMessage] = useState<MessageItem | null>(null);

  // Header flyout & Group Owner settings state
  const [showHeaderFlyout, setShowHeaderFlyout] = useState(false);
  const [renameTitleInput, setRenameTitleInput] = useState('');
  const [confirmingDissolve, setConfirmingDissolve] = useState(false);
  const [updatingGroup, setUpdatingGroup] = useState(false);

  // Modals inside room pane
  const [showAddMembersModal, setShowAddMembersModal] = useState(false);
  const [playerSearchQuery, setPlayerSearchQuery] = useState('');
  const [playerSearchResults, setPlayerSearchResults] = useState<PlayerDisplay[]>([]);
  const [selectedMemberIds, setSelectedMemberIds] = useState<number[]>([]);
  const [modalError, setModalError] = useState<string | null>(null);
  const [modalSubmitting, setModalSubmitting] = useState(false);
  const [lightboxImageUrl, setLightboxImageUrl] = useState<string | null>(null);
  const [lightboxZoom, setLightboxZoom] = useState<number>(1);
  const [profileModalPlayerId, setProfileModalPlayerId] = useState<number | null>(null);

  useEffect(() => {
    if (!lightboxImageUrl) return;
    setLightboxZoom(1);
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxImageUrl(null);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [lightboxImageUrl]);

  // Sync cursors & callback refs (prevents parent re-renders from re-triggering room load)
  const afterSeqRef = useRef<number>(0);
  const sinceVersionRef = useRef<number>(0);
  const minLoadedSeqRef = useRef<number>(1);
  const lastMarkedReadSeqRef = useRef<number>(0);
  const onConversationListChangedRef = useRef(onConversationListChanged);
  const onConversationRemovedRef = useRef(onConversationRemoved);

  useEffect(() => {
    onConversationListChangedRef.current = onConversationListChanged;
    onConversationRemovedRef.current = onConversationRemoved;
  }, [onConversationListChanged, onConversationRemoved]);

  // Scroll preservation when prepending older messages
  const historyContainerRef = useRef<HTMLDivElement | null>(null);
  const pendingScrollRestoreRef = useRef<{ prevScrollHeight: number; prevScrollTop: number } | null>(
    null
  );

  // Object URLs for image previews in composer
  const imagePreviewUrls = useMemo(
    () => selectedImages.map((file) => URL.createObjectURL(file)),
    [selectedImages]
  );

  useEffect(() => {
    return () => {
      for (const url of imagePreviewUrls) {
        URL.revokeObjectURL(url);
      }
    };
  }, [imagePreviewUrls]);

  // Close popovers on outside click
  useEffect(() => {
    const handleDocClick = () => {
      setOpenMenuMsgId(null);
    };
    document.addEventListener('mousedown', handleDocClick);
    return () => document.removeEventListener('mousedown', handleDocClick);
  }, []);

  const maybeMarkRead = useCallback(async (convId: number, renderedMessages: MessageItem[]) => {
    if (renderedMessages.length === 0) return;
    const highestRenderedSeq = renderedMessages[renderedMessages.length - 1].seq;
    if (highestRenderedSeq <= lastMarkedReadSeqRef.current) return;
    lastMarkedReadSeqRef.current = highestRenderedSeq;

    try {
      await messagingApi.markConversationRead(convId, highestRenderedSeq);
      onConversationListChangedRef.current();
      emitMessagingUnreadChanged();
    } catch {
      // ignore read error
    }
  }, []);

  const loadConversationRoom = useCallback(
    async (convId: number) => {
      const loadId = ++roomLoadRef.current;
      setLoadingMessages(true);
      setActionBanner(null);
      setReplyingTo(null);
      setEditingMessage(null);
      setShowHeaderFlyout(false);
      lastMarkedReadSeqRef.current = 0;

      try {
        const [detail, historyRes] = await Promise.all([
          messagingApi.getConversationDetail(convId),
          messagingApi.listMessagesHistory(convId, undefined, 30),
        ]);
        if (loadId !== roomLoadRef.current) return;

        setActiveConversation(detail);
        setRenameTitleInput(detail.title || '');
        const ascending = [...historyRes.data].reverse();
        // History may have been read before a message delivered by the socket.
        setMessages(prev => mergeRoomMessages(ascending, prev));
        setNextBeforeSeq(historyRes.meta.nextBeforeSeq);

        const maxSeq = ascending.length > 0 ? ascending[ascending.length - 1].seq : 0;
        const minSeq = ascending.length > 0 ? ascending[0].seq : 1;
        afterSeqRef.current = Math.max(afterSeqRef.current, maxSeq);
        minLoadedSeqRef.current = minSeq;
        sinceVersionRef.current = detail.activityVersion;

        const syncSnap = await messagingApi.syncConversation(
          convId,
          maxSeq,
          detail.activityVersion,
          minSeq
        );
        if (loadId !== roomLoadRef.current) return;
        setMessages(prev => mergeRoomMessages(prev, syncSnap.messages));
        afterSeqRef.current = Math.max(afterSeqRef.current, syncSnap.nextAfterSeq);
        sinceVersionRef.current = Math.max(sinceVersionRef.current, syncSnap.nextSinceVersion);
        if (syncSnap.presence) {
          const pMap: Record<number, PresenceEntry> = {};
          for (const p of syncSnap.presence) pMap[p.userId] = p;
          setPresenceMap(pMap);
        }
        if (syncSnap.typing) {
          setTypingEntries(syncSnap.typing);
        }

        const loaded = mergeRoomMessages(ascending, syncSnap.messages);
        if (detail.unreadCount > 0 || syncSnap.messages.length > 0) {
          await maybeMarkRead(convId, loaded);
        } else {
          lastMarkedReadSeqRef.current = Math.max(lastMarkedReadSeqRef.current, maxSeq);
        }

        requestAnimationFrame(() => {
          if (historyContainerRef.current) {
            historyContainerRef.current.scrollTop = historyContainerRef.current.scrollHeight;
          }
        });
      } catch (err) {
        if (err instanceof ApiError && err.code === 'MESSAGING_CONVERSATION_NOT_FOUND') {
          onConversationRemovedRef.current(convId);
        }
      } finally {
        if (loadId === roomLoadRef.current) setLoadingMessages(false);
      }
    },
    [maybeMarkRead]
  );

  useEffect(() => {
    if (conversationId > 0) {
      loadConversationRoom(conversationId);
    }
    return () => { roomLoadRef.current += 1; };
  }, [conversationId, loadConversationRoom]);

  const runCatchUpSync = useCallback(async () => {
    if (!conversationId) return;
    try {
      const detail = await messagingApi.getConversationDetail(conversationId);
      setActiveConversation(detail);
      setRenameTitleInput(detail.title || '');

      const snap = await messagingApi.syncConversation(
        conversationId,
        afterSeqRef.current,
        sinceVersionRef.current,
        minLoadedSeqRef.current
      );

      if (snap.messages.length > 0) {
        setMessages((prev) => {
          const existingSeqs = new Set(prev.map((m) => m.seq));
          const merged = [...prev];
          for (const m of snap.messages) {
            if (!existingSeqs.has(m.seq)) {
              merged.push(m);
            }
          }
          merged.sort((a, b) => a.seq - b.seq);
          return merged;
        });
      }

      if (snap.changedReactions.length > 0) {
        const reactMap = new Map(snap.changedReactions.map((r) => [r.messageId, r]));
        setMessages((prev) =>
          prev.map((m) => {
            const changed = reactMap.get(m.id);
            return changed
              ? { ...m, reactionVersion: changed.reactionVersion, reactions: changed.reactions }
              : m;
          })
        );
      }

      afterSeqRef.current = snap.nextAfterSeq;
      sinceVersionRef.current = snap.nextSinceVersion;

      if (snap.presence) {
        const pMap: Record<number, PresenceEntry> = {};
        for (const p of snap.presence) pMap[p.userId] = p;
        setPresenceMap(pMap);
      }
      if (snap.typing) {
        setTypingEntries(snap.typing);
      }
    } catch (err) {
      if (err instanceof ApiError && err.code === 'MESSAGING_CONVERSATION_NOT_FOUND') {
        onConversationRemovedRef.current(conversationId);
      }
    }
  }, [conversationId]);

  useEffect(() => {
    if (reconnectTrigger > 0) {
      runCatchUpSync();
    }
  }, [reconnectTrigger, runCatchUpSync]);

  // Process incoming WebSocket envelopes for this conversation
  useEffect(() => {
    if (!lastWsEnvelope) return;
    const envelope = lastWsEnvelope;

    if (envelope.type === 'message.created') {
      processIncomingMessage(envelope, conversationId, setMessages, afterSeqRef, maybeMarkRead, setTypingEntries, historyContainerRef);
    } else if (envelope.type === 'message.updated' || envelope.type === 'message.recalled') {
      applyUpdatedMessage(envelope, conversationId, setMessages);
    } else if (envelope.type === 'message.reaction_updated') {
      syncReactionUpdates(envelope, conversationId, afterSeqRef, sinceVersionRef, minLoadedSeqRef, setMessages);
    } else if (envelope.type === 'typing.updated') {
      const payload = envelope.data as {
        conversationId: number;
        userId: number;
        expiresAt: string;
      };
      if (payload.conversationId === conversationId && payload.userId !== user?.id) {
        setTypingEntries((prev) => {
          const rest = prev.filter((t) => t.userId !== payload.userId);
          return [...rest, { userId: payload.userId, expiresAt: payload.expiresAt }];
        });
      }
    } else if (envelope.type === 'presence.updated') {
      const payload = envelope.data as PresenceEntry;
      setPresenceMap((prev) => ({ ...prev, [payload.userId]: payload }));
    } else if (
      envelope.type === 'conversation.member_changed' ||
      envelope.type === 'conversation.updated'
    ) {
      const payload = envelope.data as { conversationId: number };
      if (payload.conversationId === conversationId) {
        messagingApi
          .getConversationDetail(conversationId)
          .then((detail) => {
            setActiveConversation(detail);
            setRenameTitleInput(detail.title || '');
          })
          .catch(() => {
            onConversationRemovedRef.current(
              conversationId,
              'Bạn không còn là thành viên của nhóm này.'
            );
          });
      }
    } else if (envelope.type === 'conversation.dissolved') {
      const payload = envelope.data as { conversationId: number };
      if (payload.conversationId === conversationId) {
        onConversationRemovedRef.current(
          conversationId,
          'Nhóm chat đã được chủ nhóm giải tán.'
        );
      }
    }
  }, [lastWsEnvelope, conversationId, maybeMarkRead, user?.id]);

  // Expire stale typing entries locally every second
  useEffect(() => {
    if (typingEntries.length === 0) return;
    const timer = window.setInterval(() => {
      const now = Date.now();
      setTypingEntries((prev) => prev.filter((t) => new Date(t.expiresAt).getTime() > now));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [typingEntries.length]);

  // Preserve scroll offset after prepending older messages
  useLayoutEffect(() => {
    const restore = pendingScrollRestoreRef.current;
    const container = historyContainerRef.current;
    if (restore && container) {
      const delta = container.scrollHeight - restore.prevScrollHeight;
      container.scrollTop = restore.prevScrollTop + delta;
      pendingScrollRestoreRef.current = null;
    }
  }, [messages]);

  const handleLoadOlderMessages = async () => {
    if (!conversationId || !nextBeforeSeq || loadingOlder) return;
    const container = historyContainerRef.current;
    if (container) {
      pendingScrollRestoreRef.current = {
        prevScrollHeight: container.scrollHeight,
        prevScrollTop: container.scrollTop,
      };
    }

    setLoadingOlder(true);
    try {
      const res = await messagingApi.listMessagesHistory(conversationId, nextBeforeSeq, 30);
      const olderAscending = [...res.data].reverse();
      setMessages((prev) => {
        const existingSeqs = new Set(prev.map((m) => m.seq));
        const prepended = [...olderAscending.filter((m) => !existingSeqs.has(m.seq)), ...prev];
        if (prepended.length > 0) {
          minLoadedSeqRef.current = prepended[0].seq;
          sinceVersionRef.current = 0;
        }
        return prepended;
      });
      setNextBeforeSeq(res.meta.nextBeforeSeq);
    } catch {
      pendingScrollRestoreRef.current = null;
    } finally {
      setLoadingOlder(false);
    }
  };

  const notifyTypingDebounced = () => {
    if (!conversationId || !activeConversation?.canSend) return;
    const now = Date.now();
    if (now - lastTypingSentAtRef.current < 3000) return;
    lastTypingSentAtRef.current = now;
    messagingApi.recordTyping(conversationId).catch(() => {});
  };

  const scrollToMessageAndPulse = (targetMsgId: number) => {
    const el = document.getElementById(`msg-item-${targetMsgId}`);
    if (el) {
      el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'center' });
      setHighlightedMsgId(targetMsgId);
      window.setTimeout(() => {
        setHighlightedMsgId((cur) => (cur === targetMsgId ? null : cur));
      }, 1500);
    }
  };

  // Execute send or retry with a preserved clientMessageId
  const executeSendItem = async (item: PendingMessageItem) => {
    setPendingItems((prev) =>
      prev.map((p) =>
        p.clientMessageId === item.clientMessageId
          ? { ...p, status: 'SENDING', errorMessage: null }
          : p
      )
    );

    try {
      const sent = await messagingApi.sendMessage(item.conversationId, {
        text: item.text || null,
        parentId: item.parentId ?? null,
        clientMessageId: item.clientMessageId,
        images: item.images,
        videos: item.videos,
        file: item.file,
      });

      setPendingItems((prev) =>
        prev.filter((p) => p.clientMessageId !== item.clientMessageId)
      );

      setMessages((prev) => {
        if (prev.some((m) => m.seq === sent.seq)) return prev;
        const next = [...prev, sent].sort((a, b) => a.seq - b.seq);
        afterSeqRef.current = Math.max(afterSeqRef.current, sent.seq);
        return next;
      });

      onConversationListChanged();
      requestAnimationFrame(() => {
        if (historyContainerRef.current) {
          historyContainerRef.current.scrollTop = historyContainerRef.current.scrollHeight;
        }
      });
    } catch (err) {
      if (err instanceof ApiError && err.code === 'MESSAGING_DISABLED') {
        setFeatureDisabled(true);
      }
      const msg = messagingErrorMessage(err, 'Không thể gửi tin nhắn trong cuộc trò chuyện này.');
      setPendingItems((prev) =>
        prev.map((p) =>
          p.clientMessageId === item.clientMessageId
            ? { ...p, status: 'FAILED', errorMessage: msg }
            : p
        )
      );
    }
  };

  const handleSendOrEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!conversationId || !activeConversation?.canSend) return;

    const trimmed = draftText.trim();
    if (trimmed.length > 2000) return;

    // Handle inline Edit submit
    if (editingMessage) {
      if (!trimmed) return;
      await updateEditedMessage(editingMessage, trimmed, setMessages, setEditingMessage, setDraftText, onConversationListChanged, setActionBanner);
      return;
    }

    if (!trimmed && selectedImages.length === 0 && selectedVideos.length === 0 && !selectedFile) return;

    const newItem: PendingMessageItem = {
      clientMessageId: generateClientUuid(),
      conversationId,
      text: trimmed,
      parentId: replyingTo ? replyingTo.id : null,
      parentMessage: replyingTo
        ? {
            id: replyingTo.id,
            seq: replyingTo.seq,
            senderId: replyingTo.senderId,
            senderName: replyingTo.senderName,
            body: replyingTo.body ? replyingTo.body.slice(0, 140) : null,
            hasAttachments: replyingTo.attachments.length > 0,
            ...(replyingTo.attachments.some(a => a.kind === 'VIDEO') ? { attachmentKind: 'VIDEO' as const } : {}),
            isRecalled: false,
          }
        : null,
      images: [...selectedImages],
      videos: [...selectedVideos],
      file: selectedFile,
      status: 'SENDING',
      errorMessage: null,
      createdAt: new Date().toISOString(),
    };

    setPendingItems((prev) => [...prev, newItem]);
    setDraftText('');
    setReplyingTo(null);
    setSelectedVideos([]);
    setSelectedImages([]);
    setSelectedFile(null);
    setShowEmojiPicker(false);

    await executeSendItem(newItem);
  };

  const handleToggleReaction = async (msg: MessageItem, type: MessageReactionType) => {
    const existing = msg.reactions.find((r) => r.type === type && r.reactedByMe);
    try {
      const updated = existing
        ? await messagingApi.removeMessageReaction(msg.id)
        : await messagingApi.setMessageReaction(msg.id, type);

      setMessages((prev) =>
        prev.map((m) =>
          m.id === msg.id
            ? { ...m, reactionVersion: updated.reactionVersion, reactions: updated.reactions }
            : m
        )
      );
    } catch (err) {
      setActionBanner(messagingErrorMessage(err, 'Không thể thả cảm xúc vào tin nhắn này.'));
    }
  };

  const handleStartEditMessage = (msg: MessageItem) => {
    setReplyingTo(null);
    setSelectedVideos([]);
    setSelectedImages([]);
    setSelectedFile(null);
    setEditingMessage(msg);
    setDraftText(msg.body || '');
    setOpenMenuMsgId(null);
    requestAnimationFrame(() => textareaRef.current?.focus());
  };

  const handleRecallMessage = async (msg: MessageItem) => {
    setOpenMenuMsgId(null);
    try {
      const recalled = await messagingApi.recallMessage(msg.id);
      setMessages((prev) => prev.map((m) => (m.id === recalled.id ? recalled : m)));
      onConversationListChanged();
    } catch (err) {
      setActionBanner(messagingErrorMessage(err, 'Không thể thu hồi tin nhắn này.'));
    }
  };

  const handleHideMessageForMe = async (msg: MessageItem) => {
    setOpenMenuMsgId(null);
    try {
      await messagingApi.hideMessageForMe(msg.id);
      setMessages((prev) => prev.filter((m) => m.id !== msg.id));
      onConversationListChanged();
    } catch (err) {
      setActionBanner(messagingErrorMessage(err, 'Không thể ẩn tin nhắn này.'));
    }
  };

  // Drag & Drop + Clipboard Paste handlers
  const attachIncomingVideos = async (incomingVideos: File[]) => {
    const error = validateVideoSelection([...selectedVideos, ...incomingVideos], videoPolicy.data);
    if (error) { setActionBanner(error); return; }
    if (!videoPolicy.data) return;
    const roomVersion = roomLoadRef.current;
    validatingDropRef.current = true;
    let metadataError: string | null;
    try { metadataError = await validateVideoMetadata(incomingVideos, videoPolicy.data); }
    finally { validatingDropRef.current = false; }
    if (roomVersion !== roomLoadRef.current) return;
    if (metadataError) { setActionBanner(metadataError); return; }
    setSelectedFile(null);
    setSelectedVideos(prev => [...prev, ...incomingVideos]);
  };

  const attachIncomingFiles = async (fileList: File[]) => {
    if (!activeConversation?.canSend || editingMessage || validatingDropRef.current) return;
    const incomingVideos = fileList.filter(file => file.type === 'video/mp4' || file.name.toLowerCase().endsWith('.mp4'));
    const imgFiles = fileList.filter((f) => ['image/jpeg', 'image/png', 'image/webp'].includes(f.type));
    const docFiles = fileList.filter((f) => !incomingVideos.includes(f) && !imgFiles.includes(f));
    const hasMedia = incomingVideos.length > 0 || imgFiles.length > 0;
    if (hasMedia && docFiles.length > 0) {
      setActionBanner('Không thể gửi đồng thời ảnh/video và tệp tài liệu trong một tin nhắn.');
      return;
    }
    if (hasMedia && selectedImages.length + selectedVideos.length + imgFiles.length + incomingVideos.length > 4) {
      setActionBanner('Mỗi tin nhắn chỉ được đính kèm tối đa 4 ảnh/video.');
      return;
    }
    if (imgFiles.length > 0) {
      setSelectedFile(null);
      setSelectedImages((prev) => [...prev, ...imgFiles].slice(0, 4));
    }
    if (incomingVideos.length > 0) await attachIncomingVideos(incomingVideos);
    if (!hasMedia && docFiles.length > 0) {
      setSelectedVideos([]);
      setSelectedImages([]);
      setSelectedFile(docFiles[0]);
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const items = Array.from(e.clipboardData?.items || []);
    const imageFiles: File[] = [];
    for (const item of items) {
      if (item.kind === 'file' && item.type.startsWith('image/')) {
        const f = item.getAsFile();
        if (f) imageFiles.push(f);
      }
    }
    if (imageFiles.length > 0) {
      e.preventDefault();
      attachIncomingFiles(imageFiles);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = Array.from(e.dataTransfer?.files || []);
    if (files.length > 0) {
      attachIncomingFiles(files);
    }
  };

  // Group Owner & Member actions
  const isGroupOwner =
    activeConversation?.type === 'GROUP' && activeConversation.createdBy === user?.id;
  // System groups (tournament chat) are managed by the tournament, not by their creator.
  const isSystemGroup = Boolean(activeConversation?.systemKind);
  const canManageGroup = isGroupOwner && !isSystemGroup;

  const handleUpdateGroupSettings = async (patch: { title?: string; isLocked?: boolean }) => {
    if (!activeConversation) return;
    setUpdatingGroup(true);
    try {
      const updated = await messagingApi.updateGroupConversation(activeConversation.id, patch);
      setActiveConversation(updated);
      setRenameTitleInput(updated.title || '');
      onConversationListChanged();
    } catch (err) {
      setActionBanner(messagingErrorMessage(err, 'Không thể cập nhật cài đặt nhóm.'));
    } finally {
      setUpdatingGroup(false);
    }
  };

  const handleKickMember = async (targetUserId: number) => {
    if (!activeConversation) return;
    try {
      const updated = await messagingApi.removeGroupMember(activeConversation.id, targetUserId);
      setActiveConversation(updated);
      onConversationListChanged();
    } catch (err) {
      setActionBanner(messagingErrorMessage(err, 'Không thể xóa thành viên khỏi nhóm.'));
    }
  };

  const handleDissolveGroup = async () => {
    if (!activeConversation) return;
    setUpdatingGroup(true);
    try {
      await messagingApi.dissolveGroupConversation(activeConversation.id);
      onConversationRemoved(activeConversation.id, 'Đã giải tán nhóm chat.');
    } catch (err) {
      setActionBanner(messagingErrorMessage(err, 'Không thể giải tán nhóm.'));
    } finally {
      setUpdatingGroup(false);
    }
  };

  const handleLeaveGroup = async () => {
    if (!activeConversation || activeConversation.type !== 'GROUP') return;
    try {
      await messagingApi.leaveGroupConversation(activeConversation.id);
      onConversationRemoved(activeConversation.id);
    } catch (err) {
      setActionBanner(messagingErrorMessage(err, 'Không thể rời nhóm.'));
    }
  };

  const handleBlockCounterpart = async () => {
    if (!activeConversation?.counterpart) return;
    try {
      await messagingApi.blockPlayer(activeConversation.counterpart.id);
      const refreshed = await messagingApi.getConversationDetail(activeConversation.id);
      setActiveConversation(refreshed);
      onConversationListChanged();
      setShowHeaderFlyout(false);
      setActionBanner('Đã chặn người chơi này. Lịch sử trò chuyện vẫn được giữ lại.');
    } catch (err) {
      setActionBanner(messagingErrorMessage(err, 'Không thể chặn người chơi này.'));
    }
  };

  // Add members modal search
  useEffect(() => {
    if (!showAddMembersModal) return;
    messagingApi
      .searchPlayers(playerSearchQuery, 20)
      .then((list) => setPlayerSearchResults(list))
      .catch(() => setPlayerSearchResults([]));
  }, [showAddMembersModal, playerSearchQuery]);

  const handleAddGroupMembersSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConversation || selectedMemberIds.length === 0) return;
    setModalSubmitting(true);
    setModalError(null);
    try {
      const updated = await messagingApi.addGroupMembers(
        activeConversation.id,
        selectedMemberIds
      );
      setActiveConversation(updated);
      setShowAddMembersModal(false);
      setSelectedMemberIds([]);
      onConversationListChanged();
    } catch (err) {
      setModalError(messagingErrorMessage(err, 'Không thể thêm thành viên'));
    } finally {
      setModalSubmitting(false);
    }
  };

  const activeConvDisplayName = useMemo(() => {
    if (!activeConversation) return '';
    if (activeConversation.type === 'GROUP') {
      return activeConversation.title || 'Nhóm cầu lông';
    }
    return activeConversation.counterpart?.fullName || 'Người chơi';
  }, [activeConversation]);

  const activeCounterpartOnline = useMemo(() => {
    if (!activeConversation || activeConversation.type !== 'DIRECT') return false;
    const cpId = activeConversation.counterpart?.id;
    if (!cpId) return false;
    if (presenceMap[cpId] !== undefined) return presenceMap[cpId].isOnline;
    return Boolean(activeConversation.counterpart?.isOnline);
  }, [activeConversation, presenceMap]);

  const activeTypingNames = useMemo(() => {
    if (!activeConversation || typingEntries.length === 0) return [];
    const memberMap = new Map(activeConversation.members.map((m) => [m.id, m.fullName]));
    return typingEntries
      .filter((t) => t.userId !== user?.id)
      .map((t) => memberMap.get(t.userId) || 'Người chơi');
  }, [activeConversation, typingEntries, user?.id]);

  const activePendingItems = useMemo(
    () => pendingItems.filter((p) => p.conversationId === conversationId),
    [pendingItems, conversationId]
  );

  if (!activeConversation && loadingMessages) return <div role="status" className="flex flex-1 items-center justify-center p-6 text-sm text-muted-foreground">Đang tải cuộc trò chuyện...</div>;
  if (!activeConversation) return null;
  return <div className="relative flex h-0 min-h-0 min-w-0 flex-1 flex-col" onDragOver={e => { e.preventDefault(); if (activeConversation.canSend && !editingMessage) setIsDragOver(true); }} onDragLeave={e => { if (e.currentTarget === e.target) setIsDragOver(false); }} onDrop={handleDrop}>
    {isDragOver && <div className="pointer-events-none absolute inset-2 z-40 flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-primary bg-accent/95 p-6 text-center font-semibold text-primary">
      <Download aria-hidden="true" className="size-8" />Thả ảnh (tối đa 4) hoặc tệp vào đây để đính kèm</div>}
    <ConversationHeader
  actionBanner={actionBanner}
  onDismissBanner={() => setActionBanner(null)}
  showHeaderFlyout={showHeaderFlyout}
  setShowHeaderFlyout={setShowHeaderFlyout}
  compact={compact}
  onBackToList={onBackToList}
  activeConvDisplayName={activeConvDisplayName}
  activeConversation={activeConversation}
  activeCounterpartOnline={activeCounterpartOnline}
  isGroupOwner={isGroupOwner}
  canManageGroup={canManageGroup}
  setSelectedMemberIds={setSelectedMemberIds}
  setPlayerSearchQuery={setPlayerSearchQuery}
  setModalError={setModalError}
  setShowAddMembersModal={setShowAddMembersModal}
  isSystemGroup={isSystemGroup}
  handleLeaveGroup={handleLeaveGroup}
  setProfileModalPlayerId={setProfileModalPlayerId}
  handleBlockCounterpart={handleBlockCounterpart}
  onExpandToWorkspace={onExpandToWorkspace}
  onCloseDock={onCloseDock}
  renameTitleInput={renameTitleInput}
  setRenameTitleInput={setRenameTitleInput}
  updatingGroup={updatingGroup}
  handleUpdateGroupSettings={handleUpdateGroupSettings}
  handleKickMember={handleKickMember}
  confirmingDissolve={confirmingDissolve}
  setConfirmingDissolve={setConfirmingDissolve}
  handleDissolveGroup={handleDissolveGroup}
/>
    {connectionState === 'DISCONNECTED' && !featureDisabled && <Alert variant="warning" role="status">Mất kết nối thời gian thực — đang tự động kết nối lại...<Button type="button" variant="outline" className="ml-2 h-11 px-3" onClick={runCatchUpSync}>Đồng bộ ngay</Button>
    </Alert>}
    {featureDisabled && <Alert variant="destructive">Tính năng nhắn tin hiện đang tạm khóa bảo trì. Bạn vẫn có thể xem lại lịch sử.</Alert>}
    {actionBanner && !showHeaderFlyout && <Alert variant="warning" role="status">{actionBanner}<Button type="button" variant="ghost" onClick={() => setActionBanner(null)}>Đóng</Button>
    </Alert>}
    <ConversationHistory
  historyContainerRef={historyContainerRef}
  nextBeforeSeq={nextBeforeSeq}
  loadingOlder={loadingOlder}
  handleLoadOlderMessages={handleLoadOlderMessages}
  loadingMessages={loadingMessages}
  messages={messages}
  activePendingItems={activePendingItems}
  user={user}
  activeConversation={activeConversation}
  isGroupOwner={isGroupOwner}
  featureDisabled={featureDisabled}
  highlightedMsgId={highlightedMsgId}
  openMenuMsgId={openMenuMsgId}
  dismissedHoverMsgId={dismissedHoverMsgId}
  setOpenMenuMsgId={setOpenMenuMsgId}
  setDismissedHoverMsgId={setDismissedHoverMsgId}
  setEditingMessage={setEditingMessage}
  setReplyingTo={setReplyingTo}
  textareaRef={textareaRef}
  handleStartEditMessage={handleStartEditMessage}
  handleRecallMessage={handleRecallMessage}
  handleHideMessageForMe={handleHideMessageForMe}
  handleToggleReaction={handleToggleReaction}
  scrollToMessageAndPulse={scrollToMessageAndPulse}
  setLightboxImageUrl={setLightboxImageUrl}
  setReportingMessage={setReportingMessage}
  executeSendItem={executeSendItem}
  setPendingItems={setPendingItems}
/>
    {activeTypingNames.length > 0 && <p className="px-4 py-2 text-xs text-muted-foreground">{activeTypingNames.join(', ')} đang nhập tin nhắn...</p>}
    {!activeConversation.canSend || featureDisabled ? <div className="shrink-0 border-t border-border bg-muted/50 p-4 text-center text-sm text-muted-foreground">{activeConversation.sendDisabledReason === 'MESSAGING_GROUP_LOCKED' ? '🔒 Nhóm đang khóa gửi tin — chỉ Chủ nhóm mới có thể gửi tin nhắn.' : 'Không thể gửi tin nhắn mới cho cuộc trò chuyện này. Lịch sử tin nhắn vẫn được giữ nguyên.'}</div> : <MessageComposer
  handleSendOrEditSubmit={handleSendOrEditSubmit}
  replyingTo={replyingTo}
  editingMessage={editingMessage}
  setReplyingTo={setReplyingTo}
  setEditingMessage={setEditingMessage}
  setDraftText={setDraftText}
  selectedVideos={selectedVideos}
  setSelectedVideos={setSelectedVideos}
  selectedImages={selectedImages}
  selectedFile={selectedFile}
  imagePreviewUrls={imagePreviewUrls}
  setSelectedImages={setSelectedImages}
  setSelectedFile={setSelectedFile}
  showEmojiPicker={showEmojiPicker}
  setShowEmojiPicker={setShowEmojiPicker}
  textareaRef={textareaRef}
  draftText={draftText}
  handlePaste={handlePaste}
  notifyTypingDebounced={notifyTypingDebounced}
/>}
    <MessagingDialog open={showAddMembersModal} onClose={() => setShowAddMembersModal(false)} title="Thêm thành viên vào nhóm">
      <form className="space-y-4" onSubmit={handleAddGroupMembersSubmit}>{modalError && <Alert variant="destructive">{modalError}</Alert>}<Input aria-label="Tìm người chơi cần thêm" placeholder="Tìm người chơi cần thêm..." value={playerSearchQuery} onChange={e => setPlayerSearchQuery(e.target.value)} />
        <div className="space-y-2">{playerSearchResults.filter(p => !activeConversation.members.some(m => m.id === p.id)).map(p => {
const checked = selectedMemberIds.includes(p.id); return <label key={p.id} className="flex min-h-14 items-center justify-between gap-3 rounded-lg border border-border p-3 text-sm font-semibold has-checked:border-primary has-checked:bg-accent">
            <span>{p.fullName}</span>
            <input type="checkbox" className="size-5 shrink-0 accent-primary" checked={checked} onChange={() => setSelectedMemberIds(prev => checked ? prev.filter(id => id !== p.id) : [...prev, p.id])} />
          </label>;
})}</div>
        <Button type="submit" disabled={modalSubmitting}>Thêm đã chọn ({selectedMemberIds.length})</Button>
      </form>
    </MessagingDialog>
    {(() => {
      if (!lightboxImageUrl || typeof document === 'undefined') return null;
      const gallery = messages.find(m => m.attachments.some(a => a.kind === 'IMAGE' && a.url === lightboxImageUrl))
        ?.attachments.filter(a => a.kind === 'IMAGE') ?? [];
      if (gallery.length > 1) {
        const currentIndex = Math.max(0, gallery.findIndex(a => a.url === lightboxImageUrl));
        return <ImageLightbox
          title="Ảnh trong cuộc trò chuyện"
          images={gallery.map((a, idx) => ({ url: a.url, alt: a.originalName || `Ảnh ${idx + 1}` }))}
          index={currentIndex}
          onIndexChange={next => setLightboxImageUrl(next === null ? null : (gallery[next]?.url ?? null))}
        />;
      }
      return <MessagingImageViewer url={lightboxImageUrl} zoom={lightboxZoom} onZoom={setLightboxZoom} onClose={() => setLightboxImageUrl(null)} />;
    })()}
    {reportingMessage && <ReportDialog targetType="MESSAGE" targetId={reportingMessage.id} onClose={() => setReportingMessage(null)} />}
    {profileModalPlayerId !== null && typeof document !== 'undefined' && createPortal(<PlayerProfileModal playerId={profileModalPlayerId} onClose={() => setProfileModalPlayerId(null)} />, document.body)}
  </div>;
};

function mergeRoomMessages(existing: MessageItem[], incoming: MessageItem[]): MessageItem[] {
  const bySeq = new Map(existing.map(message => [message.seq, message]));
  for (const message of incoming) bySeq.set(message.seq, message);
  return [...bySeq.values()].sort((a, b) => a.seq - b.seq);
}

function processIncomingMessage(
  envelope: MessagingWsEnvelope<unknown>,
  conversationId: number,
  setMessages: React.Dispatch<React.SetStateAction<MessageItem[]>>,
  afterSeqRef: React.RefObject<number>,
  maybeMarkRead: (convId: number, renderedMessages: MessageItem[]) => Promise<void>,
  setTypingEntries: React.Dispatch<React.SetStateAction<TypingEntry[]>>,
  historyContainerRef: React.RefObject<HTMLDivElement | null>,


) {
  const incoming = envelope.data as MessageItem;
  if (incoming.conversationId === conversationId) {
    setMessages((prev) => {
      if (prev.some((m) => m.seq === incoming.seq)) return prev;
      const next = [...prev, incoming].sort((a, b) => a.seq - b.seq);
      afterSeqRef.current = Math.max(afterSeqRef.current, incoming.seq);
      maybeMarkRead(incoming.conversationId, next);
      return next;
    });
    setTypingEntries((prev) => prev.filter((t) => t.userId !== incoming.senderId));
    requestAnimationFrame(() => {
      if (historyContainerRef.current) {
        historyContainerRef.current.scrollTop = historyContainerRef.current.scrollHeight;
      }
    });
  }
}

function applyUpdatedMessage(envelope: MessagingWsEnvelope<unknown>, conversationId: number, setMessages: React.Dispatch<React.SetStateAction<MessageItem[]>>) {
  const updated = envelope.data as MessageItem;
  if (updated.conversationId === conversationId) {
    setMessages((prev) => prev.map((m) => {
      if (m.id === updated.id) return updated;
      if (m.parentId === updated.id) {
        return {
          ...m,
          parentMessage: m.parentMessage
            ? {
              ...m.parentMessage,
              body: updated.deletedAt ? null : updated.body ? updated.body.slice(0, 140) : null,
              hasAttachments: updated.deletedAt ? false : updated.attachments.length > 0,
              isRecalled: Boolean(updated.deletedAt),
            }
            : null,
        };
      }
      return m;
    })
    );
  }
}

function syncReactionUpdates(
  envelope: MessagingWsEnvelope<unknown>,
  conversationId: number,
  afterSeqRef: React.RefObject<number>,
  sinceVersionRef: React.RefObject<number>,
  minLoadedSeqRef: React.RefObject<number>,
  setMessages: React.Dispatch<React.SetStateAction<MessageItem[]>>,


) {
  const payload = envelope.data as {
    messageId: number;
    conversationId: number;
    seq: number;
    reactionVersion: number;
    reactions: MessageReactionSummary[];
  };
  if (payload.conversationId === conversationId) {
    messagingApi
      .syncConversation(
        conversationId,
        afterSeqRef.current,
        sinceVersionRef.current,
        minLoadedSeqRef.current
      )
      .then((snap) => {
        sinceVersionRef.current = snap.nextSinceVersion;
        if (snap.changedReactions.length > 0) {
          const reactMap = new Map(snap.changedReactions.map((r) => [r.messageId, r]));
          setMessages((prev) => prev.map((m) => {
            const changed = reactMap.get(m.id);
            return changed
              ? {
                ...m,
                reactionVersion: changed.reactionVersion,
                reactions: changed.reactions,
              }
              : m;
          })
          );
        }
      })
      .catch(() => { });
  }
}

async function updateEditedMessage(
  editingMessage: MessageItem,
  trimmed: string,
  setMessages: React.Dispatch<React.SetStateAction<MessageItem[]>>,
  setEditingMessage: React.Dispatch<React.SetStateAction<MessageItem | null>>,
  setDraftText: React.Dispatch<React.SetStateAction<string>>,
  onConversationListChanged: () => void,
  setActionBanner: React.Dispatch<React.SetStateAction<string | null>>,


) {
  try {
    const updated = await messagingApi.editMessage(editingMessage.id, trimmed);
    setMessages((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
    setEditingMessage(null);
    setDraftText('');
    onConversationListChanged();
  } catch (err) {
    setActionBanner(messagingErrorMessage(err, 'Không thể chỉnh sửa tin nhắn này.'));
  }
}

type ConversationHistoryProps = {
  historyContainerRef: React.RefObject<HTMLDivElement | null>;
  nextBeforeSeq: number | null;
  loadingOlder: boolean;
  handleLoadOlderMessages: () => Promise<void>;
  loadingMessages: boolean;
  messages: MessageItem[];
  activePendingItems: PendingMessageItem[];
  user: AuthUser | null;
  activeConversation: ConversationItem;
  isGroupOwner: boolean;
  featureDisabled: boolean;
  highlightedMsgId: number | null;
  openMenuMsgId: number | null;
  dismissedHoverMsgId: number | null;
  setOpenMenuMsgId: React.Dispatch<React.SetStateAction<number | null>>;
  setDismissedHoverMsgId: React.Dispatch<React.SetStateAction<number | null>>;
  setEditingMessage: React.Dispatch<React.SetStateAction<MessageItem | null>>;
  setReplyingTo: React.Dispatch<React.SetStateAction<MessageItem | null>>;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  handleStartEditMessage: (msg: MessageItem) => void;
  handleRecallMessage: (msg: MessageItem) => Promise<void>;
  handleHideMessageForMe: (msg: MessageItem) => Promise<void>;
  handleToggleReaction: (msg: MessageItem, type: MessageReactionType) => Promise<void>;
  scrollToMessageAndPulse: (targetMsgId: number) => void;
  setLightboxImageUrl: React.Dispatch<React.SetStateAction<string | null>>;
  setReportingMessage: React.Dispatch<React.SetStateAction<MessageItem | null>>;
  executeSendItem: (item: PendingMessageItem) => Promise<void>;
  setPendingItems: React.Dispatch<React.SetStateAction<PendingMessageItem[]>>;
};

function ConversationHistory({
  historyContainerRef,
  nextBeforeSeq,
  loadingOlder,
  handleLoadOlderMessages,
  loadingMessages,
  messages,
  activePendingItems,
  user,
  activeConversation,
  isGroupOwner,
  featureDisabled,
  highlightedMsgId,
  openMenuMsgId,
  dismissedHoverMsgId,
  setOpenMenuMsgId,
  setDismissedHoverMsgId,
  setEditingMessage,
  setReplyingTo,
  textareaRef,
  handleStartEditMessage,
  handleRecallMessage,
  handleHideMessageForMe,
  handleToggleReaction,
  scrollToMessageAndPulse,
  setLightboxImageUrl,
  setReportingMessage,
  executeSendItem,
  setPendingItems,
}: ConversationHistoryProps) {
  return <div ref={historyContainerRef} className="h-0 min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain bg-card p-3 sm:p-6">
    {nextBeforeSeq && <div className="mb-3 text-center">
      <Button type="button" variant="outline" disabled={loadingOlder} onClick={handleLoadOlderMessages}>{loadingOlder ? 'Đang tải...' : 'Tải tin nhắn cũ hơn'}</Button>
    </div>}
    {loadingMessages ? <p role="status" className="text-center text-sm text-muted-foreground">Đang tải lịch sử tin nhắn...</p> : messages.length === 0 && activePendingItems.length === 0 ? <p className="py-6 text-center text-sm text-muted-foreground">Hãy gửi lời chào đầu tiên trong cuộc trò chuyện này!</p> : messages.map((msg, idx) => <MessageBubble key={msg.id} message={msg} previous={idx > 0 ? messages[idx - 1] : null} meId={user?.id} conversation={activeConversation} isGroupOwner={isGroupOwner} featureDisabled={featureDisabled} highlighted={highlightedMsgId === msg.id} openMenuMsgId={openMenuMsgId} dismissedHoverMsgId={dismissedHoverMsgId} setOpenMenuMsgId={setOpenMenuMsgId} setDismissedHoverMsgId={setDismissedHoverMsgId} onReply={message => { setEditingMessage(null); setReplyingTo(message); requestAnimationFrame(() => textareaRef.current?.focus()); }} onEdit={handleStartEditMessage} onRecall={handleRecallMessage} onHide={handleHideMessageForMe} onReact={handleToggleReaction} onQuote={scrollToMessageAndPulse} onImage={setLightboxImageUrl} onReport={setReportingMessage} />)}
    {activePendingItems.map(item => <div key={item.clientMessageId} className="mt-4 flex min-w-0 flex-col items-end gap-1.5">
      <div className="max-w-[90%] rounded-2xl rounded-br-md bg-primary/80 px-4 py-3 text-sm text-primary-foreground [overflow-wrap:anywhere]">{item.text && <div className="whitespace-pre-wrap">{item.text}</div>}{item.images.length > 0 && <p className="mt-1 text-xs">🖼️ Đính kèm {item.images.length} ảnh</p>}{!!item.videos?.length && <p className="mt-1 text-xs">🎬 Đính kèm {item.videos.length} video</p>}{item.file && <p className="mt-1 text-xs">📎 {item.file.name}</p>}</div>{item.status === 'SENDING' ? <span role="status" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"><Loader2 aria-hidden="true" className="size-3.5 animate-spin" />{item.videos?.length ? 'Đang tải video lên…' : item.images.length > 0 ? 'Đang tải ảnh lên…' : 'Đang gửi…'}</span> : <div className="flex flex-wrap items-center justify-end gap-2">
        <span className="text-xs font-semibold text-destructive">{item.errorMessage || 'Gửi thất bại'}</span>
        <Button type="button" onClick={() => executeSendItem(item)}>Thử lại</Button>
        <Button type="button" variant="outline" onClick={() => setPendingItems(prev => prev.filter(p => p.clientMessageId !== item.clientMessageId))}>Hủy</Button>
      </div>}</div>)}
  </div>;
}

type MessageComposerProps = {
  selectedVideos: File[];
  setSelectedVideos: React.Dispatch<React.SetStateAction<File[]>>;
  handleSendOrEditSubmit: (e: React.FormEvent) => Promise<void>;
  replyingTo: MessageItem | null;
  editingMessage: MessageItem | null;
  setReplyingTo: React.Dispatch<React.SetStateAction<MessageItem | null>>;
  setEditingMessage: React.Dispatch<React.SetStateAction<MessageItem | null>>;
  setDraftText: React.Dispatch<React.SetStateAction<string>>;
  selectedImages: File[];
  selectedFile: File | null;
  imagePreviewUrls: string[];
  setSelectedImages: React.Dispatch<React.SetStateAction<File[]>>;
  setSelectedFile: React.Dispatch<React.SetStateAction<File | null>>;
  showEmojiPicker: boolean;
  setShowEmojiPicker: React.Dispatch<React.SetStateAction<boolean>>;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  draftText: string;
  handlePaste: (e: React.ClipboardEvent<HTMLTextAreaElement>) => void;
  notifyTypingDebounced: () => void;
};

function replyAttachmentSummary(attachments: { kind: string }[]): string {
  const hasVideo = attachments.some(a => a.kind === 'VIDEO');
  const hasImage = attachments.some(a => a.kind === 'IMAGE');
  if (hasVideo && hasImage) return '[Ảnh & Video]';
  if (hasVideo) return '[Video]';
  if (hasImage) return '[Hình ảnh]';
  return '[Đính kèm tệp]';
}

function MessageComposer({
  selectedVideos,
  setSelectedVideos,
  handleSendOrEditSubmit,
  replyingTo,
  editingMessage,
  setReplyingTo,
  setEditingMessage,
  setDraftText,
  selectedImages,
  selectedFile,
  imagePreviewUrls,
  setSelectedImages,
  setSelectedFile,
  showEmojiPicker,
  setShowEmojiPicker,
  textareaRef,
  draftText,
  handlePaste,
  notifyTypingDebounced,
}: MessageComposerProps): React.ReactNode {
  const [showAttachmentPicker, setShowAttachmentPicker] = useState(false);
  const [attachmentError, setAttachmentError] = useState('');
  return <form onSubmit={e => { setAttachmentError(''); handleSendOrEditSubmit(e); }} className="relative shrink-0 space-y-3 border-t border-border bg-card p-2 sm:p-3">
    {attachmentError && <div role="alert" className="flex items-center justify-between gap-2 rounded-lg border border-warning/40 bg-warning/10 px-3 py-2 text-xs font-medium text-foreground">
      <span>{attachmentError}</span>
      <button type="button" className="shrink-0 underline" onClick={() => setAttachmentError('')}>Đóng</button>
    </div>}
    {(replyingTo || editingMessage) && <div className="flex min-w-0 items-center justify-between gap-2 rounded-lg border-l-2 border-primary bg-accent p-3 text-sm">
      <div className="min-w-0 truncate">{editingMessage ? <b>✏️ Đang chỉnh sửa tin nhắn</b> : <>↩ Đang trả lời <b>{replyingTo?.senderName}</b>: {replyingTo?.body ? replyingTo.body.slice(0, 80) : replyAttachmentSummary(replyingTo?.attachments ?? [])}</>}</div>
      <Button type="button" variant="ghost" onClick={() => { setReplyingTo(null); if (editingMessage) { setEditingMessage(null); setDraftText(''); } }}>Hủy ✕</Button>
    </div>}
    {!editingMessage && (selectedImages.length > 0 || selectedVideos.length > 0) && <MediaPreviewStrip
      images={selectedImages}
      imagePreviewUrls={imagePreviewUrls}
      onRemoveImage={index => setSelectedImages(prev => prev.filter((_, idx) => idx !== index))}
      videos={selectedVideos}
      onRemoveVideo={index => setSelectedVideos(prev => prev.filter((_, idx) => idx !== index))}
      tileClassName="size-20"
      footerText={`Đã chọn ${selectedImages.length + selectedVideos.length}/4 ảnh/video`}
    />}
    {!editingMessage && selectedFile && <div className="flex min-w-0 flex-wrap items-center gap-2 text-sm">
      <span className="break-all">📎 Đã chọn tệp: <b>{selectedFile.name}</b> ({formatBytes(selectedFile.size || 0)})</span>
      <Button type="button" variant="outline" onClick={() => setSelectedFile(null)}>Xóa đính kèm</Button>
    </div>}
    <div className="flex min-w-0 items-end gap-1 sm:gap-2">
      {!editingMessage && <>
        <Popover open={showAttachmentPicker} onOpenChange={setShowAttachmentPicker}>
          <PopoverTrigger asChild><Button type="button" variant="ghost" size="icon" className="rounded-full" aria-label="Thêm ảnh, video hoặc tệp"><Plus aria-hidden="true" /></Button></PopoverTrigger>
          <PopoverContent side="top" align="start" aria-label="Đính kèm" className="w-60 space-y-1 p-2">
            <MediaPicker
              compact
              allowMixed
              maxTotalMedia={4}
              images={selectedImages}
              onImagesChange={next => { setSelectedFile(null); setAttachmentError(''); setSelectedImages(next); }}
              videos={selectedVideos}
              onVideosChange={next => { setSelectedFile(null); setAttachmentError(''); setSelectedVideos(next); }}
              onError={message => {
                setAttachmentError(message);
                if (message) setShowAttachmentPicker(false);
              }}
              onSelected={() => { setAttachmentError(''); setShowAttachmentPicker(false); }}
            />
            <label role="button" tabIndex={0} aria-label="Đính kèm tệp" className={buttonVariants({ variant: 'ghost', size: 'icon', className: 'w-full justify-start gap-3 px-3 cursor-pointer' })} title="Đính kèm 1 tệp (PDF/DOCX/XLSX/TXT ≤ 10MB)" onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.querySelector('input')?.click(); } }}>
              <Paperclip aria-hidden="true" />Tệp
              <input className="hidden" type="file" accept=".pdf,.docx,.xlsx,.txt" onChange={e => { const f = e.target.files?.[0] || null; if (f) { setSelectedVideos([]); setSelectedImages([]); setSelectedFile(f); } e.target.value = ''; setShowAttachmentPicker(false); }} />
            </label>
            <p className="px-3 py-2 text-xs text-muted-foreground">Chọn ảnh (tối đa 4), video MP4 hoặc 1 tệp. Có thể dán ảnh hoặc kéo thả vào hội thoại.</p>
          </PopoverContent>
        </Popover>
        <MediaPicker
          iconOnly
          allowMixed
          maxTotalMedia={4}
          images={selectedImages}
          onImagesChange={next => { setSelectedFile(null); setAttachmentError(''); setSelectedImages(next); }}
          videos={selectedVideos}
          onVideosChange={next => { setSelectedFile(null); setAttachmentError(''); setSelectedVideos(next); }}
          onError={message => setAttachmentError(message)}
          onSelected={() => setAttachmentError('')}
        />
      </>}
      <Textarea ref={textareaRef} className="min-h-11 max-h-32 field-sizing-content min-w-0 flex-1 resize-none rounded-2xl border-transparent bg-muted/60 px-3 py-2.5 text-base sm:text-sm" aria-label="Nội dung tin nhắn" placeholder={editingMessage ? 'Nhập nội dung chỉnh sửa...' : 'Nhập tin nhắn...'} rows={1} value={draftText} onPaste={handlePaste} onChange={e => { setDraftText(e.target.value); if (e.target.value.trim()) notifyTypingDebounced(); }} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendOrEditSubmit(e); } else if (e.key === 'Escape' && (replyingTo || editingMessage)) { setReplyingTo(null); setEditingMessage(null); setDraftText(''); } }} />
        <Popover open={showEmojiPicker} onOpenChange={setShowEmojiPicker}>
          <PopoverTrigger asChild>
            <Button type="button" variant="ghost" size="icon" title="Chèn biểu tượng cảm xúc" aria-label="Chèn biểu tượng cảm xúc">
              <Smile aria-hidden="true" />
            </Button>
          </PopoverTrigger>
          <PopoverContent side="top" aria-label="Chọn biểu tượng cảm xúc" className="grid w-72 grid-cols-5 gap-1 p-2">{QUICK_EMOJIS.map(em => <Button type="button" key={em} variant="ghost" size="icon" onClick={() => { setDraftText(prev => `${prev}${em}`); setShowEmojiPicker(false); requestAnimationFrame(() => textareaRef.current?.focus()); }}>{em}</Button>)}</PopoverContent>
        </Popover>
      <Button type="submit" size="icon" className="rounded-full" aria-label={editingMessage ? 'Lưu' : 'Gửi'} disabled={draftText.trim().length > 2000}>
        <span className="sr-only">{editingMessage ? 'Lưu' : 'Gửi'}</span>
        <Send aria-hidden="true" />
      </Button>
    </div>
    {draftText.length >= 1500 && <p className={cn('text-right text-xs', draftText.length > 2000 ? 'text-destructive' : 'text-muted-foreground')}>{draftText.length}/2000 ký tự</p>}
  </form>;
}
