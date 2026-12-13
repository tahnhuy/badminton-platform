import { PrivateVideo } from '@/components/common/PrivateVideo';
import { useMediaQuery } from '@/shared/hooks/use-media-query';
import { Popover, PopoverTrigger, PopoverContent, PopoverClose } from '@/components/ui/popover';
import type { Dispatch, SetStateAction } from 'react';
import { MoreHorizontal, Reply, Pencil, Trash2, EyeOff, Download, Paperclip, SmilePlus, Flag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { cn } from '@/shared/utils/cn';
import type { ConversationItem, MessageAttachment, MessageItem, MessageReactionType } from '../types/messaging.types';
import { REACTION_META, formatBytes } from './message-presentation';
interface Props {
  message: MessageItem; previous: MessageItem | null; meId?: number; conversation: ConversationItem;
  isGroupOwner: boolean; featureDisabled: boolean; highlighted: boolean; openMenuMsgId: number | null; dismissedHoverMsgId: number | null;
  setOpenMenuMsgId: Dispatch<SetStateAction<number | null>>; setDismissedHoverMsgId: Dispatch<SetStateAction<number | null>>;
  onReply: (message: MessageItem) => void; onEdit: (message: MessageItem) => void; onRecall: (message: MessageItem) => void; onHide: (message: MessageItem) => void;
  onReact: (message: MessageItem, type: MessageReactionType) => void; onQuote: (id: number) => void; onImage: (url: string) => void; onReport: (message: MessageItem) => void;
}
export function MessageBubble({ message: msg, previous: prevMsg, meId, conversation, isGroupOwner, featureDisabled, highlighted, openMenuMsgId, dismissedHoverMsgId, setOpenMenuMsgId, setDismissedHoverMsgId, onReply, onEdit, onRecall, onHide, onReact, onQuote, onImage, onReport }: Props) {
  const mobile = useMediaQuery('(max-width: 640px)');
  const isMine = msg.senderId === meId;
  const isGroupedWithPrev = prevMsg !== null && prevMsg.senderId === msg.senderId && new Date(msg.createdAt).getTime() - new Date(prevMsg.createdAt).getTime() < 5 * 60 * 1000;
  const isRecalled = Boolean(msg.deletedAt);
  const recalledByGroupOwner = isRecalled && msg.deletedByUserId !== null && msg.deletedByUserId !== msg.senderId;
  const imageAttachments = msg.attachments.filter(a => a.kind === 'IMAGE');
  const fileAttachments = msg.attachments.filter(a => a.kind === 'FILE');
  const senderIsOwner = conversation.type === 'GROUP' && msg.senderId === conversation.createdBy;
  const canEditMsg = isMine && !isRecalled && Boolean(msg.body) && conversation.canSend;
  const canRecallMsg = (isMine || isGroupOwner) && !isRecalled;
  return <div id={`msg-item-${msg.id}`} className={cn('group relative flex min-w-0 flex-col gap-1 rounded-lg', isMine ? 'items-end' : 'items-start', isGroupedWithPrev ? 'mt-1' : 'mt-4', highlighted && 'ring-2 ring-ring')} onMouseLeave={() => setDismissedHoverMsgId(cur => cur === msg.id ? null : cur)}>
    {!isMine && !isGroupedWithPrev && <span className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">{msg.senderName}{senderIsOwner && <Badge>Chủ nhóm</Badge>}</span>}
    <div className={cn('relative flex w-full min-w-0 items-center gap-1 min-[641px]:flex-wrap', isMine && 'flex-row-reverse')}>
    {renderMessageContent(isMine, isRecalled, msg, onQuote, recalledByGroupOwner, imageAttachments, onImage, fileAttachments)}
    {!featureDisabled && renderMessageActions(isMine, openMenuMsgId, msg, dismissedHoverMsgId, isRecalled, conversation, setDismissedHoverMsgId, onReact, onReply, setOpenMenuMsgId, canEditMsg, onEdit, canRecallMsg, onRecall, onHide, onReport, mobile)}
    </div>
    {!isRecalled && msg.reactions.length > 0 && <div className="flex flex-wrap gap-1">{msg.reactions.map(r => {
      const meta = REACTION_META.find(m => m.type === r.type); return <Button type="button" key={r.type} size="icon" variant="ghost" className="h-11 w-auto rounded-full px-1" onClick={() => onReact(msg, r.type)}>
        <span className={cn('inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs', r.reactedByMe ? 'border-primary/20 bg-accent text-primary' : 'border-border bg-muted text-foreground')}><span>{meta?.emoji || r.type}</span><span>{r.count}</span></span>
      </Button>;
    })}</div>}
  </div>;
}

function renderMessageMedia(
  imageAttachments: MessageAttachment[],
  videoAttachments: MessageAttachment[],
  onImage: (url: string) => void,
  isMine: boolean,
) {
  if (imageAttachments.length === 0 && videoAttachments.length === 0) return null;
  return <div className={cn('flex w-full flex-col gap-1.5', isMine ? 'items-end' : 'items-start')}>
    {imageAttachments.length > 0 && <div className={cn('grid w-full gap-1.5', imageAttachments.length === 1 ? 'grid-cols-1' : 'grid-cols-2')}>
      {imageAttachments.map((att, idx) => <button type="button" key={att.id} className={cn('min-w-0 overflow-hidden rounded-2xl border border-border/60 bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring', imageAttachments.length === 3 && idx === 0 && 'col-span-2')} aria-label="Xem ảnh đính kèm" onClick={() => onImage(att.url)}>
        <img src={att.url} alt="Ảnh đính kèm" className={cn('w-full object-cover', imageAttachments.length === 1 ? 'max-h-64' : 'h-36')} />
      </button>)}
    </div>}
    {videoAttachments.map(att => <div key={att.id} className={cn('w-fit max-w-full overflow-hidden rounded-2xl', isMine && 'ml-auto')}>
      <PrivateVideo fitContent src={att.url} poster={att.posterUrl} />
    </div>)}
  </div>;
}

function renderReplyQuote(parentMessage: MessageItem['parentMessage'], onQuote: (id: number) => void) {
  if (!parentMessage) return null;
  let preview = '';
  if (parentMessage.isRecalled) preview = 'Tin nhắn đã được thu hồi';
  else if (parentMessage.body) preview = parentMessage.body;
  else if (parentMessage.attachmentKind === 'VIDEO') preview = '[Video]';
  else if (parentMessage.hasAttachments) preview = '[Đính kèm tệp / ảnh]';
  return <div role="button" tabIndex={0} className="mb-2 cursor-pointer rounded-lg border-l-2 border-current bg-card/15 px-3 py-2 outline-none focus-visible:ring-2 focus-visible:ring-ring" onClick={() => onQuote(parentMessage.id)} onKeyDown={e => { if (e.key === 'Enter') onQuote(parentMessage.id); }}>
    <span className="block text-xs font-bold">↩ {parentMessage.senderName}</span>
    <span className="block text-xs">{preview}</span>
  </div>;
}

function renderMessageContent(
  isMine: boolean,
  isRecalled: boolean,
  msg: MessageItem,
  onQuote: (id: number) => void,
  recalledByGroupOwner: boolean,
  imageAttachments: MessageAttachment[],
  onImage: (url: string) => void,
  fileAttachments: MessageAttachment[],
) {
  const videoAttachments = msg.attachments.filter(a => a.kind === 'VIDEO');
  const hasMedia = !isRecalled && (imageAttachments.length > 0 || videoAttachments.length > 0);
  const hasBubbleContent = isRecalled || Boolean(msg.parentMessage) || Boolean(msg.body) || fileAttachments.length > 0;
  const timeStr = new Date(msg.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

  if (!hasBubbleContent && hasMedia) {
    return <div className={cn('flex max-w-[85%] flex-col gap-1 sm:max-w-sm', isMine ? 'items-end' : 'items-start')}>
      {renderMessageMedia(imageAttachments, videoAttachments, onImage, isMine)}
      <div className="flex items-center gap-2 px-1 text-xs text-muted-foreground">
        {msg.editedAt && <span>(đã chỉnh sửa)</span>}
        <span>{timeStr}</span>
      </div>
    </div>;
  }

  return <div className={cn('flex max-w-[85%] flex-col gap-1.5', isMine ? 'items-end' : 'items-start')}>
    <div className={cn('w-full rounded-2xl px-3 py-2 text-sm leading-6 [overflow-wrap:anywhere]', isMine ? 'rounded-br-md bg-primary text-primary-foreground' : 'rounded-bl-md bg-muted/70', isRecalled && 'bg-muted text-muted-foreground italic')}>
      {!isRecalled && renderReplyQuote(msg.parentMessage, onQuote)}
      {isRecalled ? <p>{recalledByGroupOwner ? 'Tin nhắn đã bị chủ nhóm thu hồi' : 'Tin nhắn đã được thu hồi'}</p> : <>
        {msg.body && <div className="whitespace-pre-wrap">{msg.body}</div>}
        {fileAttachments.map(att => <a key={att.id} href={att.url} download={att.originalName || `attachment-${att.mediaId}`} className="mt-2 flex min-h-11 items-center gap-3 rounded-lg border border-current/20 bg-card/10 p-3 outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Paperclip aria-hidden="true" className="size-5 shrink-0" />
          <span className="min-w-0 flex-1">
            <span className="block break-words font-semibold">{att.originalName || `Tệp #${att.mediaId}`}</span>
            <span className="block text-xs">{formatBytes(att.byteSize)} • Bấm để tải xuống</span>
          </span>
          <Download aria-label="Tải về" className="size-4 shrink-0" />
        </a>)}
        {!hasMedia && <div className="mt-1 flex justify-end gap-2 text-xs opacity-80">{msg.editedAt && <span>(đã chỉnh sửa)</span>}<span>{timeStr}</span></div>}
      </>}
    </div>
    {hasMedia && <div className="w-full sm:max-w-sm">
      {renderMessageMedia(imageAttachments, videoAttachments, onImage, isMine)}
      <div className={cn('mt-1 flex gap-2 px-1 text-xs text-muted-foreground', isMine ? 'justify-end' : 'justify-start')}>
        {msg.editedAt && <span>(đã chỉnh sửa)</span>}
        <span>{timeStr}</span>
      </div>
    </div>}
  </div>;
}


function renderMessageActions(
  isMine: boolean,
  openMenuMsgId: number | null,
  msg: MessageItem,
  dismissedHoverMsgId: number | null,
  isRecalled: boolean,
  conversation: ConversationItem,
  setDismissedHoverMsgId: Dispatch<SetStateAction<number | null>>,
  onReact: (message: MessageItem, type: MessageReactionType) => void,
  onReply: (message: MessageItem) => void,
  setOpenMenuMsgId: Dispatch<SetStateAction<number | null>>,
  canEditMsg: boolean,
  onEdit: (message: MessageItem) => void,
  canRecallMsg: boolean,
  onRecall: (message: MessageItem) => void,
  onHide: (message: MessageItem) => void,
  onReport: (message: MessageItem) => void,
  mobile: boolean,


): import("react").ReactNode {
  if (mobile) {
    const act = (action: () => void) => { setOpenMenuMsgId(null); action(); };
    return <Popover open={openMenuMsgId === msg.id} onOpenChange={open => setOpenMenuMsgId(open ? msg.id : null)}>
      <PopoverTrigger asChild><Button type="button" variant="ghost" size="icon" className="shrink-0 rounded-full" aria-label="Tùy chọn tin nhắn"><MoreHorizontal aria-hidden="true" /></Button></PopoverTrigger>
      <PopoverContent side="top" align={isMine ? 'end' : 'start'} aria-label="Thao tác tin nhắn" className="w-72 space-y-1 p-2" onMouseDown={e => e.stopPropagation()}>
        {!isRecalled && conversation.canSend && <>
          <div className="grid grid-cols-6 gap-0.5 border-b border-border pb-2">{REACTION_META.map(meta => <Button type="button" key={meta.type} variant="ghost" size="icon" className="w-full rounded-full" aria-label={meta.label} onClick={() => act(() => onReact(msg, meta.type))}>{meta.emoji}</Button>)}</div>
          <Button type="button" variant="ghost" className="h-11 w-full justify-start" onClick={() => act(() => onReply(msg))}><Reply aria-hidden="true" />Trả lời tin nhắn</Button>
        </>}
        {canEditMsg && <Button type="button" variant="ghost" className="h-11 w-full justify-start" onClick={() => act(() => onEdit(msg))}><Pencil aria-hidden="true" />Chỉnh sửa</Button>}
        {canRecallMsg && <Button type="button" variant="ghost" className="h-11 w-full justify-start text-destructive" onClick={() => act(() => onRecall(msg))}><Trash2 aria-hidden="true" />Thu hồi</Button>}
        <Button type="button" variant="ghost" className="h-11 w-full justify-start" onClick={() => act(() => onHide(msg))}><EyeOff aria-hidden="true" />Ẩn ở phía tôi</Button>
        {!isMine && !isRecalled && <Button type="button" variant="ghost" className="h-11 w-full justify-start" onClick={() => act(() => onReport(msg))}><Flag aria-hidden="true" />Báo cáo tin nhắn</Button>}
      </PopoverContent>
    </Popover>;
  }
  return <div className={cn('flex max-w-full shrink-0 items-center gap-1 rounded-full border border-border bg-card p-1 opacity-0 shadow-sm transition-opacity group-hover:opacity-100 group-focus-within:opacity-100', openMenuMsgId === msg.id && 'opacity-100', dismissedHoverMsgId === msg.id && 'invisible')}>
    {!isRecalled && conversation.canSend && <div className="flex items-center gap-1 max-[640px]:hidden">
      <Popover>
        <PopoverTrigger asChild>
          <Button type="button" variant="ghost" size="icon" title="Bày tỏ cảm xúc" aria-label="Bày tỏ cảm xúc">
            <SmilePlus aria-hidden="true" />
          </Button>
        </PopoverTrigger>
        <PopoverContent side="top" aria-label="Bày tỏ cảm xúc" onCloseAutoFocus={e => e.preventDefault()} className="grid w-auto grid-cols-3 gap-1 p-2">{REACTION_META.map(meta => <PopoverClose key={meta.type} asChild>
          <Button type="button" variant="ghost" size="icon" title={meta.label} aria-label={meta.label} onMouseDown={e => e.preventDefault()} onClick={e => { e.currentTarget.blur(); setDismissedHoverMsgId(msg.id); onReact(msg, meta.type); }}>{meta.emoji}</Button>
        </PopoverClose>)}</PopoverContent>
      </Popover>
      <Button type="button" variant="ghost" size="icon" title="Trả lời tin nhắn" aria-label="Trả lời tin nhắn" onMouseDown={e => e.preventDefault()} onClick={e => { e.currentTarget.blur(); setDismissedHoverMsgId(msg.id); onReply(msg); }}>
        <Reply aria-hidden="true" />
      </Button>
    </div>}
    <div onMouseDown={e => e.stopPropagation()}>
      <DropdownMenu open={openMenuMsgId === msg.id} onOpenChange={open => setOpenMenuMsgId(open ? msg.id : null)}>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="ghost" size="icon" title="Tùy chọn tin nhắn" aria-label="Tùy chọn tin nhắn">
            <MoreHorizontal aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align={isMine ? 'end' : 'start'} className="z-1000" onMouseDown={e => e.stopPropagation()}>
          {canEditMsg && <DropdownMenuItem onSelect={() => onEdit(msg)}>
          <Pencil aria-hidden="true" />Chỉnh sửa</DropdownMenuItem>}{canRecallMsg && <DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={() => onRecall(msg)}>
            <Trash2 aria-hidden="true" />Thu hồi</DropdownMenuItem>}<DropdownMenuItem onSelect={() => onHide(msg)}>
            <EyeOff aria-hidden="true" />Ẩn ở phía tôi</DropdownMenuItem>{!isMine && !isRecalled && <DropdownMenuItem onSelect={() => onReport(msg)}>
              <Flag aria-hidden="true" />Báo cáo tin nhắn</DropdownMenuItem>}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  </div>;
}
