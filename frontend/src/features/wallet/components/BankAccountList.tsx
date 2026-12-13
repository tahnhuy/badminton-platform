import { useState } from 'react';
import { MoreVertical, Pencil, Star, Trash2 } from 'lucide-react';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { cn } from '@/shared/utils/cn';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { walletApi } from '../services/wallet-api';
import type { WalletBankAccount } from '../types';

function bankIdentity(code: string) {
  const key = code.replace(/[\s_-]/g, '').toUpperCase();
  if (['VCB', 'VIETCOMBANK'].includes(key)) return { name: 'Vietcombank', mark: 'VCB', color: 'bg-[#e8f5eb] text-[#087b3c]' };
  if (['MB', 'MBBANK'].includes(key)) return { name: 'MB Bank', mark: 'MB', color: 'bg-[#edf0ff] text-[#2145a7]' };
  return { name: code, mark: code.replace(/[^a-zA-Z0-9]/g, '').slice(0, 3).toUpperCase() || 'NH', color: 'bg-muted text-primary' };
}

export function BankAccountList({ accounts, onChange }: { accounts: WalletBankAccount[]; onChange: (accounts: WalletBankAccount[]) => void }) {
  const [editing, setEditing] = useState<WalletBankAccount | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  async function submit(id: number, action: 'edit' | 'delete' | 'default') {
    setBusy(true); setError(''); setNotice('');
    try {
      const next = await walletApi.manageBankAccount(id, action, action === 'edit' ? editing! : undefined);
      onChange(next); setEditing(null); setDeleting(null);
      setNotice(action === 'delete' ? 'Đã xóa tài khoản nhận tiền.' : action === 'default' ? 'Đã đổi tài khoản mặc định.' : 'Đã cập nhật tài khoản nhận tiền.');
    } catch (err) { setError(err instanceof Error ? err.message : 'Không thể cập nhật tài khoản. Vui lòng thử lại.'); }
    finally { setBusy(false); }
  }
  return <div className="flex min-w-0 flex-col gap-4">
    {error && <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
    {notice && <p role="status" className="text-sm text-primary">{notice}</p>}
    {accounts.map(account => {
      const bank = bankIdentity(account.bankCode);
      return <article key={account.id} aria-label={`${bank.name}, tài khoản kết thúc ${account.accountNumber.slice(-4)}`} className={cn('min-w-0 rounded-2xl border p-4 sm:p-5', account.isDefault ? 'border-primary/35 bg-primary/[0.035]' : 'border-border bg-card')}>
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <span aria-hidden="true" className={cn('flex size-12 shrink-0 items-center justify-center rounded-2xl text-base font-bold sm:size-16 sm:text-xl', bank.color)}>{bank.mark}</span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1"><h3 className="break-words text-base font-bold sm:text-xl">{bank.name}</h3>{account.isDefault && <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary sm:text-sm">Mặc định</span>}</div>
          <p className="mt-1 text-sm tracking-wide text-foreground/75 sm:text-base">•••• •••• {account.accountNumber.slice(-4)}</p>
          <p className="mt-1 break-words text-sm text-muted-foreground sm:text-base">{account.accountName}</p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button disabled={busy} variant="ghost" size="icon" type="button" className="size-11 shrink-0" aria-label={`Thao tác tài khoản ${bank.name} ${account.accountNumber.slice(-4)}`}><MoreVertical aria-hidden="true" className="size-5" /></Button></DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {!account.isDefault && <DropdownMenuItem disabled={busy} onSelect={() => void submit(account.id, 'default')}><Star aria-hidden="true" />Đặt mặc định</DropdownMenuItem>}
            <DropdownMenuItem disabled={busy} onSelect={() => { setEditing({ ...account }); setDeleting(null); setError(''); setNotice(''); }}><Pencil aria-hidden="true" />Sửa</DropdownMenuItem>
            <DropdownMenuItem disabled={busy} className="text-destructive focus:text-destructive" onSelect={() => { setDeleting(account.id); setEditing(null); setError(''); setNotice(''); }}><Trash2 aria-hidden="true" />Xóa</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {editing?.id === account.id ? <form className="mt-4 flex flex-col gap-3 border-t border-border pt-4" onSubmit={event => { event.preventDefault(); void submit(account.id, 'edit'); }}>
        <label className="flex flex-col gap-1 text-sm">Ngân hàng<Input required maxLength={50} value={editing.bankCode} disabled={busy} onChange={event => setEditing({ ...editing, bankCode: event.target.value })} /></label>
        <label className="flex flex-col gap-1 text-sm">Số tài khoản<Input required minLength={4} maxLength={50} value={editing.accountNumber} disabled={busy} onChange={event => setEditing({ ...editing, accountNumber: event.target.value })} /></label>
        <label className="flex flex-col gap-1 text-sm">Tên chủ tài khoản<Input required maxLength={120} value={editing.accountName} disabled={busy} onChange={event => setEditing({ ...editing, accountName: event.target.value })} /></label>
        <div className="flex flex-wrap gap-2"><Button disabled={busy} type="submit">{busy ? 'Đang lưu…' : 'Lưu thay đổi'}</Button><Button disabled={busy} type="button" variant="outline" onClick={() => setEditing(null)}>Hủy</Button></div>
      </form> : deleting === account.id ? <div className="mt-4 flex flex-col gap-3 border-t border-border pt-4"><p className="text-sm">Xóa tài khoản nhận tiền này? Lịch sử giao dịch vẫn được lưu.</p><div className="flex flex-wrap gap-2"><Button disabled={busy} type="button" variant="outline" className="text-destructive" onClick={() => void submit(account.id, 'delete')}>Xác nhận xóa</Button><Button disabled={busy} type="button" variant="outline" onClick={() => setDeleting(null)}>Hủy</Button></div></div> : null}
    </article>;
    })}
  </div>;
}
