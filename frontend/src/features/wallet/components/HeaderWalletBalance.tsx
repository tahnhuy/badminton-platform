import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ChevronRight, History, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger, PopoverClose } from '@/components/ui/popover';
import { useAuth } from '@/features/auth/use-auth';
import { formatVnd, walletApi } from '../services/wallet-api';

export function HeaderWalletBalance() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const { data, isError, refetch } = useQuery({
    queryKey: ['wallet', 'header', user?.id],
    queryFn: () => walletApi.getWallet(),
    enabled: Boolean(user),
    refetchInterval: 30_000,
    staleTime: 0,
    retry: 1,
  });
  const amount = data ? formatVnd(data.available) : isError ? 'Chưa tải được' : 'Đang tải…';
  return <Popover open={open} onOpenChange={value => { setOpen(value); if (value) void refetch(); }}>
    <PopoverTrigger asChild>
      <Button type="button" variant="ghost" aria-label="Mở ví của tôi" title="Ví của tôi — số dư khả dụng"
        className="shrink-0 gap-2 rounded-full bg-primary/5 px-3 text-primary hover:bg-primary/10">
        <Wallet aria-hidden="true" className="size-5 shrink-0" />
        <span className="hidden whitespace-nowrap text-sm font-semibold tabular-nums sm:inline">{amount}</span>
      </Button>
    </PopoverTrigger>
    <PopoverContent align="end" aria-label="Ví của tôi" className="w-96 bg-card p-3">
      <div className="rounded-2xl bg-primary/5 p-4 sm:p-5">
        <p className="text-sm text-muted-foreground">Số dư khả dụng</p>
        <p className="mt-2 break-words text-3xl font-bold tabular-nums text-primary" role="status">{amount}</p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <PopoverClose asChild><Button asChild className="w-full rounded-xl"><Link to="/wallet?tab=TOP_UP">+ Nạp tiền</Link></Button></PopoverClose>
          <PopoverClose asChild><Button asChild variant="outline" className="w-full rounded-xl bg-transparent"><Link to="/wallet?tab=WITHDRAW">Rút tiền</Link></Button></PopoverClose>
        </div>
        <div className="mt-4 border-t border-border pt-2">
          <PopoverClose asChild><Link to="/wallet" className="flex min-h-11 items-center gap-3 rounded-lg px-1 text-base outline-none hover:bg-primary/5 focus-visible:ring-2 focus-visible:ring-ring">
            <Wallet aria-hidden="true" className="size-5" /><span className="flex-1">Quản lý ví</span><ChevronRight aria-hidden="true" className="size-4" />
          </Link></PopoverClose>
          <PopoverClose asChild><Link to="/wallet?tab=HISTORY" className="flex min-h-11 items-center gap-3 rounded-lg px-1 text-base outline-none hover:bg-primary/5 focus-visible:ring-2 focus-visible:ring-ring">
            <History aria-hidden="true" className="size-5" /><span className="flex-1">Lịch sử giao dịch</span><ChevronRight aria-hidden="true" className="size-4" />
          </Link></PopoverClose>
        </div>
      </div>
    </PopoverContent>
  </Popover>;
}
