import { useState, type Dispatch, type SetStateAction } from 'react';
import { ArrowLeft, Info, Maximize2, X, UserRound, ShieldBan, LogOut, Users, LockKeyhole } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import { cn } from '@/shared/utils/cn';
import { MessagingAvatar } from './MessagingUi';
import type { ConversationItem } from '../types/messaging.types';

type Setter<T> = Dispatch<SetStateAction<T>>;
interface Props {
  actionBanner: string | null; onDismissBanner: () => void;
  showHeaderFlyout: boolean; setShowHeaderFlyout: Setter<boolean>; compact: boolean;
  onBackToList: () => void; activeConvDisplayName: string; activeConversation: ConversationItem;
  activeCounterpartOnline: boolean; isGroupOwner: boolean; canManageGroup: boolean;
  setSelectedMemberIds: Setter<number[]>; setPlayerSearchQuery: Setter<string>; setModalError: Setter<string | null>;
  setShowAddMembersModal: Setter<boolean>; isSystemGroup: boolean; handleLeaveGroup: () => Promise<void>;
  setProfileModalPlayerId: Setter<number | null>; handleBlockCounterpart: () => Promise<void>;
  onExpandToWorkspace: ((id: number) => void) | undefined; onCloseDock: (() => void) | undefined;
  renameTitleInput: string; setRenameTitleInput: Setter<string>; updatingGroup: boolean;
  handleUpdateGroupSettings: (patch: { title?: string; isLocked?: boolean }) => Promise<void>;
  handleKickMember: (id: number) => Promise<void>; confirmingDissolve: boolean;
  setConfirmingDissolve: Setter<boolean>; handleDissolveGroup: () => Promise<void>;
}

/** Presentation only: commands, permissions and realtime state stay in the room controller. */
export function ConversationHeader(p: Props) {
  const c = p.activeConversation;
  const [confirmAction, setConfirmAction] = useState<'leave' | 'block' | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const group = c.type === 'GROUP';
  const close = () => { p.setShowHeaderFlyout(false); p.setConfirmingDissolve(false); setConfirmAction(null); };
  const confirm = async () => {
    setSubmitting(true);
    try { if (confirmAction === 'leave') await p.handleLeaveGroup(); else await p.handleBlockCounterpart(); close(); }
    finally { setSubmitting(false); }
  };
  const renderGroupDeparture = () => p.isSystemGroup ? <p className="text-sm text-muted-foreground">Nhóm chat của giải đấu do hệ thống quản lý.</p> : p.isGroupOwner ? !p.confirmingDissolve ? <Button type="button" variant="ghost" className="w-full justify-start text-destructive" onClick={() => p.setConfirmingDissolve(true)}>Giải tán nhóm chat</Button> : <div className="space-y-3"><p className="text-sm text-destructive">Xác nhận giải tán nhóm? Nhóm sẽ bị đóng với tất cả thành viên.</p><div className="flex flex-wrap gap-2"><Button type="button" variant="danger" disabled={p.updatingGroup} onClick={p.handleDissolveGroup}>Xác nhận giải tán</Button><Button type="button" variant="outline" onClick={() => p.setConfirmingDissolve(false)}>Hủy</Button></div></div> : <Button type="button" variant="ghost" className="w-full justify-start text-destructive" onClick={() => setConfirmAction('leave')}><LogOut aria-hidden="true" />Rời khỏi nhóm</Button>;
  const subtitle = group ? `${c.members.length} thành viên` : p.activeCounterpartOnline ? 'Đang hoạt động' : 'Ngoại tuyến';
  return <Dialog open={p.showHeaderFlyout} onOpenChange={open => { if (open) p.setShowHeaderFlyout(true); else close(); }}>
    <header className="flex h-18 shrink-0 items-center gap-2 border-b border-border bg-card px-2 sm:px-4">
      <Button type="button" variant="ghost" size="icon" className={cn('shrink-0', !p.compact && 'min-[641px]:hidden')} aria-label="Quay lại danh sách" onClick={p.onBackToList}><ArrowLeft aria-hidden="true" /></Button>
      <span className="relative shrink-0"><MessagingAvatar name={p.activeConvDisplayName} group={group} avatarUrl={c.counterpart?.avatarUrl} />{p.activeCounterpartOnline && <span className="absolute bottom-0 right-0 size-3 rounded-full border-2 border-card bg-success" />}</span>
      <div className="min-w-0 flex-1">
        <button type="button" className="block max-w-full truncate rounded-md text-left text-sm font-bold outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring" aria-label="Cài đặt cuộc trò chuyện" title={p.activeConvDisplayName} aria-haspopup="dialog" aria-expanded={p.showHeaderFlyout} onClick={() => p.setShowHeaderFlyout(true)}>{p.activeConvDisplayName}</button>
        <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground"><span className={cn('truncate', p.activeCounterpartOnline && 'text-success')}>{subtitle}</span>{c.isLocked && <LockKeyhole className="size-3.5 shrink-0" aria-label="Đã khóa" />}</div>
      </div>
      <div className="flex shrink-0 items-center">
        <DialogTrigger asChild><Button type="button" variant="ghost" size="icon" title="Thông tin hội thoại" aria-label="Tùy chọn & Thành viên"><Info aria-hidden="true" /></Button></DialogTrigger>
        {p.compact && p.onExpandToWorkspace && <Button type="button" variant="ghost" size="icon" aria-label="Mở trong trang Tin nhắn đầy đủ" onClick={() => p.onExpandToWorkspace?.(c.id)}><Maximize2 aria-hidden="true" /></Button>}
        {p.compact && p.onCloseDock && <Button type="button" variant="ghost" size="icon" aria-label="Thu gọn khung chat" onClick={p.onCloseDock}><X aria-hidden="true" /></Button>}
      </div>
    </header>
    <DialogContent variant="side" className="z-1000 flex max-w-sm flex-col p-0" overlayClassName="z-1000" closeDisabled={submitting} onEscapeKeyDown={e => { if (submitting) e.preventDefault(); }} onInteractOutside={e => { if (submitting) e.preventDefault(); }}>
      <div className="border-b border-border px-5 py-5"><DialogTitle>Thông tin hội thoại</DialogTitle><DialogDescription className="sr-only">Thành viên và tùy chọn của {p.activeConvDisplayName}</DialogDescription></div>
      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-5">
        {p.showHeaderFlyout && p.actionBanner && <Alert variant="warning" role="status">{p.actionBanner}<Button type="button" variant="ghost" className="h-11 px-3" onClick={p.onDismissBanner}>Đóng thông báo</Button></Alert>}
        <div className="flex flex-col items-center gap-2 text-center"><MessagingAvatar name={p.activeConvDisplayName} group={group} avatarUrl={c.counterpart?.avatarUrl} /><h2 className="max-w-full break-words text-base font-bold">{p.activeConvDisplayName}</h2><p className="text-sm text-muted-foreground">{subtitle}</p>{p.isGroupOwner && <Badge>Chủ nhóm</Badge>}</div>
        {group ? <>
          <section className="space-y-3 border-t border-border pt-4" aria-label="Thành viên nhóm">
            <div className="flex items-center justify-between gap-2"><h3 className="text-sm font-semibold">Thành viên ({c.members.length})</h3>{p.canManageGroup && <Button type="button" variant="ghost" className="h-11 px-3 text-primary" onClick={() => { close(); p.setSelectedMemberIds([]); p.setPlayerSearchQuery(''); p.setModalError(null); p.setShowAddMembersModal(true); }}>+ Thêm</Button>}</div>
            <div className="space-y-1">{c.members.map(m => <div key={m.id} className="flex min-w-0 items-center gap-3 py-2"><MessagingAvatar name={m.fullName} avatarUrl={m.avatarUrl} /><div className="min-w-0 flex-1"><p className="break-words text-sm font-medium">{m.fullName}</p>{m.id === c.createdBy && <p className="text-xs text-muted-foreground">Chủ nhóm</p>}</div>{p.canManageGroup && m.id !== c.createdBy && <Button type="button" variant="ghost" className="h-11 px-3 text-destructive" onClick={() => p.handleKickMember(m.id)}>Xóa</Button>}</div>)}</div>
          </section>
          {p.canManageGroup && <section className="space-y-4 border-t border-border pt-4" aria-label="Quản trị của Chủ nhóm"><h3 className="flex items-center gap-2 text-sm font-semibold"><Users className="size-4" aria-hidden="true" />Quản lý nhóm</h3><label className="block space-y-2 text-sm font-medium">Tên nhóm<Input aria-label="Tên nhóm" maxLength={120} value={p.renameTitleInput} onChange={e => p.setRenameTitleInput(e.target.value)} /></label><Button type="button" variant="outline" className="h-11 w-full" disabled={p.updatingGroup || !p.renameTitleInput.trim() || p.renameTitleInput.trim() === c.title} onClick={() => p.handleUpdateGroupSettings({ title: p.renameTitleInput.trim() })}>Lưu tên</Button><div className="space-y-2"><p className="text-sm text-muted-foreground">{c.isLocked ? 'Nhóm đang khóa gửi tin' : 'Cho phép thành viên gửi tin'}</p><Button type="button" variant="outline" className="h-11 w-full" disabled={p.updatingGroup} onClick={() => p.handleUpdateGroupSettings({ isLocked: !c.isLocked })}><LockKeyhole aria-hidden="true" />{c.isLocked ? 'Mở khóa' : 'Khóa gửi tin'}</Button></div></section>}
          <div className="border-t border-border pt-4">{renderGroupDeparture()}</div>
        </> : <div className="space-y-2 border-t border-border pt-4">{c.counterpart && <Button type="button" variant="ghost" className="w-full justify-start" onClick={() => { close(); p.setProfileModalPlayerId(c.counterpart!.id); }}><UserRound aria-hidden="true" />Xem hồ sơ người chơi</Button>}{c.canSend && c.counterpart && <Button type="button" variant="ghost" className="w-full justify-start text-destructive" onClick={() => setConfirmAction('block')}><ShieldBan aria-hidden="true" />Chặn người chơi này</Button>}</div>}
        {confirmAction && <div role="alert" className="space-y-3 rounded-lg border border-border bg-muted p-4"><p className="text-sm">{confirmAction === 'leave' ? 'Rời nhóm? Bạn sẽ không còn xem được lịch sử và tệp của nhóm cho đến khi được thêm lại.' : 'Chặn người chơi này? Hai bạn sẽ không thể gửi tin nhắn mới cho nhau.'}</p><div className="flex flex-wrap gap-2"><Button type="button" variant="danger" disabled={submitting} onClick={confirm}>{confirmAction === 'leave' ? 'Xác nhận rời nhóm' : 'Xác nhận chặn'}</Button><Button type="button" variant="outline" disabled={submitting} onClick={() => setConfirmAction(null)}>Hủy</Button></div></div>}
      </div>
    </DialogContent>
  </Dialog>;
}
