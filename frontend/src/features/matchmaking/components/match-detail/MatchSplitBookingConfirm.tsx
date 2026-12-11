import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';

/** Old links remain readable; they cannot initiate a debit from the group. */
export function MatchSplitBookingConfirm({ courtName, onClose }: { courtName: string; onClose: () => void }) {
  return <Dialog open onOpenChange={open => { if (!open) onClose(); }}>
    <DialogContent>
      <DialogTitle>Đặt sân {courtName}</DialogTitle>
      <DialogDescription className="mt-3 text-sm leading-6">Hệ thống đã ngừng trừ ví cả nhóm. Bạn đặt sân bằng tài khoản của mình và tự thỏa thuận thu tiền với nhóm.</DialogDescription>
      <div className="mt-5 flex flex-wrap justify-end gap-3"><Button type="button" variant="outline" onClick={onClose}>Đóng</Button><Button asChild><Link to="/courts">Tìm sân để đặt</Link></Button></div>
    </DialogContent>
  </Dialog>;
}
