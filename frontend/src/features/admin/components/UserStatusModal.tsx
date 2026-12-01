import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { AdminDialog, AdminDialogFooter } from './AdminDialog';
import { Button } from '@/components/ui/button';
import { Alert } from '@/components/ui/alert';
import React, { useState } from 'react';
import type { User, UserStatus } from '../types/user';

interface UserStatusModalProps {
  user: User | null;
  onClose: () => void;
  onConfirm: (userId: number, newStatus: UserStatus) => Promise<void>;
}

export const UserStatusModal: React.FC<UserStatusModalProps> = ({
  user,
  onClose,
  onConfirm,
}) => {
  const [selectedStatus, setSelectedStatus] = useState<UserStatus>(user?.status ?? 'ACTIVE');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    if (user) {
      setSelectedStatus(user.status);
      setError(null);
    }
  }, [user]);

  if (!user) return null;

  const isAdmin = user.role === 'ADMIN';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isAdmin && (selectedStatus === 'SUSPENDED' || selectedStatus === 'DEACTIVATED')) {
      setError('Quy tắc hệ thống: Không thể đình chỉ hoặc vô hiệu hóa tài khoản Quản trị viên (Admin).');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);
      await onConfirm(user.id, selectedStatus);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Lỗi khi cập nhật trạng thái');
    } finally {
      setIsSubmitting(false);
    }
  };


  return <AdminDialog open={Boolean(user)} onClose={onClose} title="Thay đổi trạng thái tài khoản" description={<>Cập nhật trạng thái hoạt động cho tài khoản <strong className="[overflow-wrap:anywhere]">{user.email}</strong>.</>}>
    <form onSubmit={handleSubmit} className="space-y-4">{error && <Alert variant="destructive">{error}</Alert>}
      <RadioGroup className="flex-col gap-3" value={selectedStatus} onValueChange={value => setSelectedStatus(value as UserStatus)} aria-label="Trạng thái tài khoản">
        {[
          { value: 'ACTIVE', label: 'ACTIVE (Hoạt động)', description: 'Tài khoản được phép đăng nhập và sử dụng đầy đủ tính năng nền tảng.' },
          { value: 'SUSPENDED', label: 'SUSPENDED (Tạm đình chỉ)', description: 'Tài khoản bị tạm khóa do vi phạm điều lệ giải đấu hoặc quy tắc cộng đồng.' },
          { value: 'DEACTIVATED', label: 'DEACTIVATED (Vô hiệu hóa)', description: 'Vô hiệu hóa vĩnh viễn quyền truy cập của người dùng trên toàn hệ thống.' },
        ].map(item => <label key={item.value} className="flex min-h-16 min-w-0 items-start gap-2 rounded-lg border border-border p-3 sm:gap-3 sm:p-4 has-data-[state=checked]:border-primary has-data-[state=checked]:bg-accent">
          <RadioGroupItem className="group" value={item.value} disabled={isAdmin && item.value !== 'ACTIVE'}>
            <span aria-hidden="true" className="flex size-5 items-center justify-center rounded-full border border-input group-data-[state=checked]:border-primary">
              <span className="size-2.5 rounded-full bg-primary opacity-0 group-data-[state=checked]:opacity-100" />
            </span>
          </RadioGroupItem>
          <span className="min-w-0 flex-1 break-words">
            <span className="block text-sm font-semibold">{item.label}</span>
            <span className="mt-1 block text-sm text-muted-foreground">{item.description}</span>
          </span>
        </label>)}
      </RadioGroup>
      <AdminDialogFooter className="flex-col-reverse sm:flex-row">
        <Button className="h-11 w-full sm:w-auto" type="button" variant="outline" onClick={onClose}>Hủy</Button>
        <Button className="h-11 w-full sm:w-auto" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Đang lưu...' : 'Lưu thay đổi'}</Button>
      </AdminDialogFooter>
    </form>
  </AdminDialog>;
};
