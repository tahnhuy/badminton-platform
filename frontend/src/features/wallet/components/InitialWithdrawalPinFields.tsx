import { Input } from '@/components/ui/input';
export function InitialWithdrawalPinFields({ pin, confirmation, onPinChange, onConfirmationChange, disabled }: {
  pin: string; confirmation: string; onPinChange: (value: string) => void; onConfirmationChange: (value: string) => void; disabled?: boolean;
}) {
  const digits = (value: string) => value.replace(/\D/g, '').slice(0, 6);
  return <fieldset disabled={disabled} className="flex min-w-0 flex-col gap-3 rounded-xl border border-border bg-muted/40 p-4">
    <legend className="px-1 text-sm font-semibold">Thiết lập mã PIN rút tiền</legend>
    <p className="text-sm text-muted-foreground">Tạo mã PIN 6 chữ số khi thêm tài khoản ngân hàng lần đầu. Bạn sẽ dùng PIN này để xác nhận mỗi lần rút tiền.</p>
    <label className="flex flex-col gap-2 text-sm font-semibold"><span>Mã PIN rút tiền mới</span>
      <Input className="h-11" type="password" inputMode="numeric" autoComplete="new-password" maxLength={6} required value={pin} onChange={event => onPinChange(digits(event.target.value))} />
    </label>
    <label className="flex flex-col gap-2 text-sm font-semibold"><span>Nhập lại mã PIN rút tiền</span>
      <Input className="h-11" type="password" inputMode="numeric" autoComplete="new-password" maxLength={6} required value={confirmation} onChange={event => onConfirmationChange(digits(event.target.value))} />
    </label>
  </fieldset>;
}
