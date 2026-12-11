import { useState, type ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useOwnerAction } from '../hooks/useOwnerAction';
import { ownerApi } from '../services/owner-api';
import type { Slot } from '../types/owner';

export function LockedSlotPopover({ courtId, courtName, date, slot, segments, onUnlocked, children }: {
  courtId: number; courtName: string; date: string; slot: Slot; segments: Slot[]; onUnlocked?: () => void; children: ReactElement;
}) {
  const [open, setOpen] = useState(false);
  return <Popover open={open} onOpenChange={setOpen}>
    <PopoverTrigger asChild>{children}</PopoverTrigger>
    <PopoverContent side="top" aria-label="Thông tin khóa sân" className="space-y-4">
      {open && <LockedSlotDetails courtId={courtId} courtName={courtName} date={date} slot={slot} segments={segments} onUnlocked={() => { setOpen(false); onUnlocked?.(); }} />}
    </PopoverContent>
  </Popover>;
}
function LockedSlotDetails({ courtId, courtName, date, slot, segments, onUnlocked }: {
  courtId: number; courtName: string; date: string; slot: Slot; segments: Slot[]; onUnlocked: () => void;
}) {
  const action = useOwnerAction();
  const start = segments.reduce((value, item) => item.startTime < value ? item.startTime : value, slot.startTime);
  const end = segments.reduce((value, item) => item.endTime > value ? item.endTime : value, slot.endTime);
  return <>
    <h3 className="font-semibold">Khoảng giờ đã khóa</h3>
    <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm">
      <dt className="text-muted-foreground">Sân</dt><dd className="break-words font-medium">{courtName}</dd>
      <dt className="text-muted-foreground">Ngày</dt><dd>{date.split('-').reverse().join('/')}</dd>
      <dt className="text-muted-foreground">Thời gian</dt><dd>{start.slice(0, 5)}–{end.slice(0, 5)}</dd>
      <dt className="text-muted-foreground">Lý do</dt><dd className="whitespace-pre-wrap break-words">{slot.reason || 'Không có mô tả.'}</dd>
    </dl>
    <p className="text-xs text-muted-foreground">Mở khóa áp dụng cho toàn bộ khoảng giờ này.</p>
    {action.error && <p role="alert" className="text-sm text-destructive">{action.error}</p>}
    <Button type="button" className="w-full" disabled={action.busy} onClick={() => void action.run(() => ownerApi.write(`/courts/${courtId}/unblock-slots`, { blockId: slot.blockId }), onUnlocked)}>
      {action.busy ? 'Đang mở khóa…' : 'Mở khóa khoảng giờ'}
    </Button>
  </>;
}
