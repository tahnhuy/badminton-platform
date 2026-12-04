import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import type { ReactNode } from 'react';
import { LockKeyhole, Users, SquarePen, MessageCircle, ShieldBan } from 'lucide-react';
import { cn } from '@/shared/utils/cn';
import { nameInitial } from '@/shared/utils/name-initial';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import type { ConversationItem } from '../types/messaging.types';
export function MessagingAvatar({ name, group, avatarUrl }: { name: string; group?: boolean; avatarUrl?: string | null }) {
  return avatarUrl ? <img src={avatarUrl} alt={name} className="size-11 shrink-0 rounded-full object-cover" /> : <span aria-hidden="true" className={cn('flex size-11 shrink-0 items-center justify-center rounded-full text-base font-bold', group ? 'bg-success-bg text-primary' : 'bg-primary text-primary-foreground')}>{group ? <Users className="size-5" /> : nameInitial(name)}</span>;
}
export function MessagingDialog({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  return <Dialog open={open} onOpenChange={value => { if (!value) onClose(); }}>
    <DialogContent className="z-1000 max-h-[85svh] overflow-y-auto" overlayClassName="z-1000">
      <DialogTitle>{title}</DialogTitle>
      <DialogDescription className="sr-only">{title}</DialogDescription>
      <div className="mt-5 space-y-4">{children}</div>
    </DialogContent>
  </Dialog>;
}
export type ConversationFilter = 'ALL' | 'UNREAD' | 'GROUP';
export function ConversationFilters({ value, onChange, groupLabel = 'Nhóm chat' }: { value: ConversationFilter; onChange: (value: ConversationFilter) => void; groupLabel?: string }) {
  return <ToggleGroup type="single" value={value} aria-label="Lọc cuộc trò chuyện" className="gap-1 rounded-none bg-transparent p-0" onValueChange={next => { if (next) onChange(next as ConversationFilter); }}>
    <ToggleGroupItem className="flex-none whitespace-nowrap rounded-full px-3 text-xs data-[state=on]:bg-accent data-[state=on]:shadow-none" value="ALL">Tất cả</ToggleGroupItem>
    <ToggleGroupItem className="flex-none whitespace-nowrap rounded-full px-3 text-xs data-[state=on]:bg-accent data-[state=on]:shadow-none" value="UNREAD">Chưa đọc</ToggleGroupItem>
    <ToggleGroupItem className="flex-none whitespace-nowrap rounded-full px-3 text-xs data-[state=on]:bg-accent data-[state=on]:shadow-none" value="GROUP">{groupLabel}</ToggleGroupItem>
  </ToggleGroup>;
}
export function ConversationListItem({ conversation: conv, selected, online, onClick }: { conversation: ConversationItem; selected?: boolean; online?: boolean | null; onClick: () => void }) {
  const name = conv.type === 'GROUP' ? conv.title || 'Nhóm cầu lông' : conv.counterpart?.fullName || 'Người chơi';
  const previewText = conv.lastMessage ? conv.lastMessage.deletedAt ? 'Tin nhắn đã được thu hồi' : conv.lastMessage.body || '[Đính kèm tệp / hình ảnh]' : 'Chưa có tin nhắn';
  return <button type="button" title={name} aria-current={selected ? 'true' : undefined} onClick={onClick} className={cn('flex w-full min-w-0 items-center gap-3 rounded-lg p-3 text-left outline-none transition-colors hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring', selected && 'bg-accent')}>
    <span className="relative shrink-0">
      <MessagingAvatar name={name} group={conv.type === 'GROUP'} avatarUrl={conv.counterpart?.avatarUrl} />{online && <span className="absolute -bottom-0.5 -right-0.5 size-3.5 rounded-full border-2 border-card bg-success" title="Đang hoạt động (gần thời gian thực)" />}</span>
    <span className="flex min-w-0 flex-1 flex-col gap-1">
      <span className="flex items-center justify-between gap-2">
        <span className={cn('flex min-w-0 items-center gap-1.5 text-sm', conv.unreadCount > 0 ? 'font-bold' : 'font-medium')}>{conv.isLocked && <LockKeyhole aria-label="Đã khóa" className="size-3.5 shrink-0" />}<span className="truncate">{name}</span>
        </span>{conv.lastMessageAt && <span className="shrink-0 text-xs text-muted-foreground">{conversationTime(conv.lastMessageAt)}</span>}</span>
      <span className="flex items-center gap-2">
        <span className={cn('min-w-0 flex-1 truncate text-sm text-muted-foreground', conv.unreadCount > 0 && 'font-semibold text-foreground')}>{previewText}</span>{conv.unreadCount > 0 && <Badge variant="success">{conv.unreadCount}</Badge>}</span>
    </span>
  </button>;
}

/** One entry point for starting conversations, shared by workspace and compact dock. */
export function ConversationStartMenu({ onDirect, onGroup, showBlocks = false }: { onDirect: () => void; onGroup: () => void; showBlocks?: boolean }) {
  return <DropdownMenu>
    <DropdownMenuTrigger asChild><Button type="button" variant="ghost" size="icon" className="rounded-full" aria-label="Soạn tin nhắn" title="Soạn tin nhắn"><SquarePen aria-hidden="true" /></Button></DropdownMenuTrigger>
    <DropdownMenuContent align="end" className="z-1000">
      <DropdownMenuItem onSelect={onDirect}><MessageCircle aria-hidden="true" />Chat 1-1</DropdownMenuItem>
      <DropdownMenuItem onSelect={onGroup}><Users aria-hidden="true" />Tạo nhóm</DropdownMenuItem>
      {showBlocks && <><DropdownMenuSeparator /><DropdownMenuItem asChild><Link to="/settings/blocks"><ShieldBan aria-hidden="true" />Danh sách chặn</Link></DropdownMenuItem></>}
    </DropdownMenuContent>
  </DropdownMenu>;
}

function conversationTime(value: string): string {
  const date = new Date(value), now = new Date();
  if (date.toDateString() === now.toDateString()) return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  const yesterday = new Date(now); yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return 'Hôm qua';
  return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', ...(date.getFullYear() !== now.getFullYear() ? { year: 'numeric' as const } : {}) });
}
