import { useAdminSidebar } from '@/features/admin/hooks/use-admin-sidebar';
import { compareSortValues, type TableSort, type SortValue } from '@/shared/utils/table-sort';
import { toast } from 'sonner';
import React, { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { CircleAlert, RefreshCw } from 'lucide-react';
import { AdminHeader } from '../components/AdminHeader';
import { AdminSidebar } from '../components/AdminSidebar';
import { TablePagination } from '@/components/common/table-pagination';
import { AdminMain } from '../components/AdminMain';
import { PageHeader } from '@/components/common/page-layout';
import { EmptyState } from '@/components/common/empty-state';
import type { ColumnDef } from '@/features/admin/components/AdminDataTable';
import { DetailRow, ContentPanel } from '@/components/common/content-panel';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { TableCell } from '@/components/ui/table';
import { ToastContainer, type ToastMessage } from '../components/Toast';
import { ApiError } from '../../../shared/api/http-client';
import { financeLabel, financeText, financeDate, discrepancyMessage } from './finance-labels';
import { WalletUserSearch } from './wallet-user-search';
import { FinanceTable } from './finance-table';
import { FinanceUser } from './finance-user';
import { FinanceValue } from './finance-value';
import { FinanceFilterBar, type FinanceListFilters } from './finance-filter-bar';
import { FINANCE_DEFAULT_PERIOD, financeListDates, financePeriodParams, financeQueryFilters } from './finance-range';
import type { TimeRangeValue } from '@/shared/time-range';
import { ManualMatchDialog, WalletAdjustmentDialog, type ManualMatchPayload, type WalletAdjustmentPayload } from './finance-action-dialogs';
import { PromptDialog } from '../components/PromptDialog';
import { adminFinanceService } from './services/adminFinanceService';
import type { FinanceExportType } from './services/adminFinanceService';
import type {
  FinanceAudit,
  FinanceOwnerEarning,
  FinanceOwnerEarningSettlement,
  FinanceOverview,
  FinancePageMeta,
  FinancePayout,
  FinanceReconciliation,
  FinanceRefund,
  FinanceReport,
  FinanceTopUp,
  FinanceTransaction,
  FinanceWallet,
  FinanceWalletEntry,
} from './types';

const SECTIONS = [
  { key: 'overview', path: '/admin/finance/overview', label: 'Tổng quan' },
  { key: 'transactions', path: '/admin/finance/transactions', label: 'Giao dịch' },
  { key: 'wallets', path: '/admin/finance/wallets', label: 'Ví' },
  { key: 'top-ups', path: '/admin/finance/top-ups', label: 'Nạp tiền' },
  { key: 'payouts', path: '/admin/finance/payouts', label: 'Chi trả' },
  { key: 'refunds', path: '/admin/finance/refunds', label: 'Hoàn tiền' },
  { key: 'owner-earnings', path: '/admin/finance/owner-earnings', label: 'Thu nhập chủ sân' },
  { key: 'reconciliation', path: '/admin/finance/reconciliation', label: 'Đối soát' },
  { key: 'reports', path: '/admin/finance/reports', label: 'Báo cáo' },
  { key: 'audit', path: '/admin/finance/audit', label: 'Nhật ký thao tác' },
] as const;

type FinanceSection = (typeof SECTIONS)[number]['key'];
type WalletEntry = FinanceWalletEntry;

type FinancePrompt =
  | { kind: 'payout'; payout: FinancePayout; action: 'approve' | 'reject' | 'paid' }
  | { kind: 'refund'; refund: FinanceRefund }
  | { kind: 'settlement'; settlement: FinanceOwnerEarningSettlement; action: 'approve' | 'reject' }
  | { kind: 'reversal'; bookingId: number }
  | { kind: 'discrepancy'; key: string };

interface FinancePromptConfig {
  title: string;
  description: string;
  label: string;
  required?: boolean;
  requiredMessage?: string;
  confirmLabel: string;
  tone?: 'default' | 'brand' | 'danger';
  multiline?: boolean;
}

const EMPTY_FILTERS: FinanceListFilters = {};
/** Date, picked-user and field filters of a paged list; reset when the section changes. */
interface ListFilterState { section: string; values: FinanceListFilters; labels: Record<string, string>; range: TimeRangeValue | null }

function sortQuery(sort?: TableSort) { return sort ? { sortBy: sort.key, sortDirection: sort.direction } : {}; }

function financePage<T>(data: T[], page: number, limit: number, sorting?: TableSort, value?: (row: T, key: string) => SortValue) {
  if (sorting) data = [...data].sort((a, b) => compareSortValues(value ? value(a, sorting.key) : (a as Record<string, SortValue>)[sorting.key], value ? value(b, sorting.key) : (b as Record<string, SortValue>)[sorting.key], sorting.direction));
  const totalPages = Math.ceil(data.length / limit);
  const currentPage = Math.max(1, Math.min(page, totalPages || 1));
  return { rows: data.slice((currentPage - 1) * limit, currentPage * limit),
    meta: { page: currentPage, limit, total: data.length, totalPages } };
}

const EMPTY_META: FinancePageMeta = { page: 1, limit: 20, total: 0, totalPages: 0 };

function money(value: string | number | null | undefined): string {
  const amount = Number(value ?? 0);
  return Number.isFinite(amount) ? `${amount.toLocaleString('vi-VN')}đ` : String(value ?? '—');
}

function dateTime(value: string | null | undefined): string {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof ApiError && error.statusCode >= 400 && error.statusCode < 500 ? error.message : fallback;
}

function financePromptConfig(target: FinancePrompt): FinancePromptConfig {
  if (target.kind === 'reversal') return { title: 'Thu hồi thu nhập chủ sân', description: `Booking #${target.bookingId}. Chỉ thu hồi khi ví chủ sân đủ số dư.`, label: 'Lý do thu hồi', required: true, confirmLabel: 'Thử lại thu hồi', tone: 'danger' };
  if (target.kind === 'payout') {
    const description = `#${target.payout.id} · User #${target.payout.userId} · ${money(target.payout.amount)}`;
    if (target.action === 'approve') return { title: 'Duyệt yêu cầu chi trả', description, label: 'Ghi chú duyệt (không bắt buộc)', confirmLabel: 'Duyệt' };
    if (target.action === 'reject') return { title: 'Từ chối yêu cầu chi trả', description, label: 'Lý do từ chối', required: true, requiredMessage: 'Nhập lý do từ chối.', confirmLabel: 'Từ chối', tone: 'danger' };
    return { title: 'Đánh dấu đã chi', description, label: 'Mã giao dịch chuyển khoản', required: true, requiredMessage: 'Nhập mã giao dịch chuyển khoản.', confirmLabel: 'Đã chi' };
  }
  if (target.kind === 'refund') return {
    title: 'Ghi chú xử lý hoàn tiền',
    description: `Thanh toán #${target.refund.paymentId} · ${money(target.refund.amount)}`,
    label: 'Ghi chú xử lý', required: true, requiredMessage: 'Nhập ghi chú xử lý.', confirmLabel: 'Lưu ghi chú', multiline: true,
  };
  if (target.kind === 'settlement') {
    const description = `#${target.settlement.id} · Booking #${target.settlement.bookingId} · ${money(target.settlement.amount)}`;
    if (target.action === 'approve') return { title: 'Duyệt thu nhập chủ sân', description, label: 'Ghi chú duyệt (không bắt buộc)', confirmLabel: 'Duyệt & cộng ví', tone: 'brand' };
    return { title: 'Từ chối thu nhập chủ sân', description, label: 'Lý do từ chối', required: true, requiredMessage: 'Nhập lý do từ chối.', confirmLabel: 'Từ chối', tone: 'danger' };
  }
  return {
    title: 'Xử lý chênh lệch đối soát', description: target.key,
    label: 'Ghi chú xử lý lệch', required: true, requiredMessage: 'Nhập ghi chú xử lý lệch.', confirmLabel: 'Xác nhận xử lý', multiline: true,
  };
}

function statusTone(value: string): string {
  if (['FAILED', 'REJECTED', 'EXPIRED'].includes(value)) return 'bg-danger-bg text-danger';
  if (['PAID', 'SUCCESS', 'REFUNDED', 'POSTED', 'CREDITED'].includes(value)) return 'bg-success-bg text-success';
  return 'bg-caution-bg text-caution';
}

function StatusBadge({ value }: { value: string }) {
  return <Badge className={statusTone(value)}>{financeLabel(value)}</Badge>;
}

function KpiCard({ label, value, sub }: { label: string; value: ReactNode; sub?: ReactNode }) {
  return <div className="flex flex-col gap-1 rounded-2xl border border-border bg-card p-4 shadow-sm">
    <p className="text-xs font-semibold text-muted-foreground">{label}</p>
    <p className="text-xl font-extrabold tracking-tight tabular-nums">{value}</p>
    {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
  </div>;
}

function FilterControl({ label, children }: { label: string; children: ReactNode }) {
  return <label className="flex min-w-0 flex-col gap-1 text-xs font-semibold text-muted-foreground">
    <span>{label}</span>
    {children}
  </label>;
}

function TableEmpty({ children }: { children: ReactNode }) {
  return <p className="text-sm text-muted-foreground">{children}</p>;
}

export const AdminFinancePage: React.FC = () => {
  const params = useParams<{ section?: string }>();
  const [searchParams] = useSearchParams();
  const section = (SECTIONS.some(item => item.key === params.section) ? params.section : 'overview') as FinanceSection;
  const activeSection = SECTIONS.find(item => item.key === section)!;

  const [isCollapsed, setIsCollapsed] = useAdminSidebar();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [discrepancyType, setDiscrepancyType] = useState('');
  const [period, setPeriod] = useState<TimeRangeValue>(FINANCE_DEFAULT_PERIOD);
  const [statusFilter, setStatusFilter] = useState('');
  const [sourceFilter, setSourceFilter] = useState('');
  const [groupBy, setGroupBy] = useState('day');
  const [walletId, setWalletId] = useState('');
  const walletSelectionRef = useRef('');
  const [filterState, setFilterState] = useState<ListFilterState>({ section, values: EMPTY_FILTERS, labels: EMPTY_FILTERS, range: null });
  const sectionFilters = filterState.section === section ? filterState : null;
  const extraFilters = sectionFilters?.values ?? EMPTY_FILTERS;
  const extraLabels = sectionFilters?.labels ?? EMPTY_FILTERS;
  const listRange = sectionFilters?.range ?? null;
  const updateSectionFilters = (change: (current: ListFilterState) => ListFilterState) => {
    setFilterState(current => change(current.section === section ? current : { section, values: EMPTY_FILTERS, labels: EMPTY_FILTERS, range: null }));
    setPage(1);
  };
  const [page, setPage] = useState(1);
  const [columnSorts, setColumnSorts] = useState<Record<string, TableSort>>({});
  const [localColumnSorts, setLocalColumnSorts] = useState<Record<string, TableSort>>({});
  const sortProps = (key: string, local = false) => ({
    sorting: (local ? localColumnSorts : columnSorts)[key] ?? null,
    onSortChange: (next: TableSort | null) => {
      (local ? setLocalColumnSorts : setColumnSorts)(current => {
        const updated = { ...current };
        if (next) updated[key] = next; else delete updated[key];
        return updated;
      });
      setPage(1);
    },
  });
  const [limit, setLimit] = useState(10);
  const serverPaged = !['overview', 'reports', 'reconciliation'].includes(section);
  const requestPage = serverPaged ? page : 1;
  const requestLimit = serverPaged ? limit : 10;
  const loadRequestRef = useRef(0);
  const detailRequestRef = useRef(0);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [errorScope, setErrorScope] = useState('');
  const [loadedSections, setLoadedSections] = useState<ReadonlySet<string>>(() => new Set());
  const contentScope = section === 'wallets' ? `wallets:${walletId}` : section;
  const currentError = errorScope === contentScope ? error : '';


  const [overview, setOverview] = useState<FinanceOverview | null>(null);
  const [transactions, setTransactions] = useState<FinanceTransaction[]>([]);
  const [transactionMeta, setTransactionMeta] = useState<FinancePageMeta>(EMPTY_META);
  const [detail, setDetail] = useState<unknown>(null);
  const [wallet, setWallet] = useState<FinanceWallet | null>(null);
  const [walletEntries, setWalletEntries] = useState<WalletEntry[]>([]);
  const [walletMeta, setWalletMeta] = useState<FinancePageMeta>(EMPTY_META);
  const [topUps, setTopUps] = useState<FinanceTopUp[]>([]);
  const [topUpMeta, setTopUpMeta] = useState<FinancePageMeta>(EMPTY_META);
  const [payouts, setPayouts] = useState<FinancePayout[]>([]);
  const [payoutMeta, setPayoutMeta] = useState<FinancePageMeta>(EMPTY_META);
  const [refunds, setRefunds] = useState<FinanceRefund[]>([]);
  const [refundMeta, setRefundMeta] = useState<FinancePageMeta>(EMPTY_META);
  const [ownerEarnings, setOwnerEarnings] = useState<FinanceOwnerEarning[]>([]);
  const [ownerEarningMeta, setOwnerEarningMeta] = useState<FinancePageMeta>(EMPTY_META);
  const [ownerSettlements, setOwnerSettlements] = useState<FinanceOwnerEarningSettlement[]>([]);
  const [ownerSettlementMeta, setOwnerSettlementMeta] = useState<FinancePageMeta>(EMPTY_META);
  const [ownerEarningView, setOwnerEarningView] = useState<'PENDING' | 'LEDGER'>('PENDING');
  const [reconciliation, setReconciliation] = useState<FinanceReconciliation | null>(null);
  const [report, setReport] = useState<FinanceReport | null>(null);
  const [audits, setAudits] = useState<FinanceAudit[]>([]);
  const [auditMeta, setAuditMeta] = useState<FinancePageMeta>(EMPTY_META);
  const hasContent = section === 'wallets'
    ? !walletId || wallet?.user.id === Number(walletId)
    : loadedSections.has(contentScope);


  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const toastIdRef = useRef(0);
  const [walletDialogKind, setWalletDialogKind] = useState<'credit' | 'debit' | null>(null);
  const [manualMatchOpen, setManualMatchOpen] = useState(false);
  const [matchTopUp, setMatchTopUp] = useState<FinanceTopUp | null>(null);
  const [prompt, setPrompt] = useState<FinancePrompt | null>(null);

  const payoutIdParam = Number(searchParams.get('payoutId'));
  const paymentIdParam = Number(searchParams.get('paymentId'));
  const settlementIdParam = Number(searchParams.get('settlementId'));

  const notify = useCallback((message: string) => {
    const id = `${Date.now()}-${toastIdRef.current++}`;
    setToasts(current => [...current, { id, type: 'success', message }]);
    window.setTimeout(() => setToasts(current => current.filter(toast => toast.id !== id)), 4000);
  }, []);

  const load = useCallback(async (announceReconciliation = false) => {
    const requestId = ++loadRequestRef.current;
    const isCurrent = () => requestId === loadRequestRef.current;
    // Fields and dates of the paged lists; contradictory amount bounds are held back.
    const listFilters = { ...financeQueryFilters(extraFilters), ...financeListDates(listRange) };
    async function loadOverview() {
      const response = await adminFinanceService.overview(financePeriodParams(period));
      if (!isCurrent()) return;
      setOverview(response);

    }

    async function loadTransactions() {
      const response = await adminFinanceService.transactions({ ...sortQuery(columnSorts['transactions']),
        ...listFilters,
        source: sourceFilter || undefined,
        status: statusFilter || undefined,
        page: requestPage,
        limit: requestLimit,
      });
      if (!isCurrent()) return;
      setTransactions(response.data);
      setTransactionMeta(response.meta);

    }

    async function loadWallets() {
      if (!walletId) {
        setWallet(null);
        setWalletEntries([]);
        setWalletMeta(EMPTY_META);
      } else {
        const id = Number(walletId);
        const [snapshot, entries] = await Promise.all([
          adminFinanceService.wallet(id),
          adminFinanceService.walletEntries(id, { ...sortQuery(columnSorts['wallets']), page: requestPage, limit: requestLimit }),
        ]);
        if (!isCurrent() || walletSelectionRef.current !== walletId) return;
        setWallet(snapshot);
        setWalletEntries(entries.data);
        setWalletMeta(entries.meta);
      }

    }

    async function loadTopUps() {
      const response = await adminFinanceService.topUps({ ...sortQuery(columnSorts['top-ups']), ...listFilters, status: statusFilter || undefined, page: requestPage, limit: requestLimit });
      if (!isCurrent()) return;
      setTopUps(response.data);
      setTopUpMeta(response.meta);

    }

    async function loadPayouts() {
      const response = await adminFinanceService.payouts({ ...sortQuery(columnSorts['payouts']), ...listFilters, status: statusFilter || undefined, page: requestPage, limit: requestLimit });
      if (!isCurrent()) return;
      setPayouts(response.data);
      setPayoutMeta(response.meta);

    }

    async function loadRefunds() {
      const response = await adminFinanceService.refunds({ ...sortQuery(columnSorts['refunds']), ...listFilters, status: statusFilter || undefined, page: requestPage, limit: requestLimit });
      if (!isCurrent()) return;
      setRefunds(response.data);
      setRefundMeta(response.meta);

    }

    async function loadOwnerEarnings() {
      const [history, settlements] = await Promise.all([
        adminFinanceService.ownerEarnings({ ...sortQuery(columnSorts['owner-ledger']), ...listFilters, page: requestPage, limit: requestLimit }),
        adminFinanceService.ownerEarningSettlements({ ...sortQuery(columnSorts['owner-settlements']), ...listFilters, status: 'PENDING', page: requestPage, limit: requestLimit }),
      ]);
      if (!isCurrent()) return;
      setOwnerEarnings(history.data);
      setOwnerEarningMeta(history.meta);
      setOwnerSettlements(settlements.data);
      setOwnerSettlementMeta(settlements.meta);

    }

    async function loadReconciliation() {
      const response = await adminFinanceService.reconciliation(financePeriodParams(period));
      if (!isCurrent()) return;
      setReconciliation(response);
      if (announceReconciliation) notify('Đã chạy đối soát thành công.');

    }

    async function loadReports() {
      const response = await adminFinanceService.revenue({ ...financePeriodParams(period), groupBy });
      if (!isCurrent()) return;
      setReport(response);

    }

    async function loadAudit() {
      const response = await adminFinanceService.audit({ ...sortQuery(columnSorts['audit']), ...listFilters, page: requestPage, limit: requestLimit, action: statusFilter || undefined });
      if (!isCurrent()) return;
      setAudits(response.data);
      setAuditMeta(response.meta);

    }

    setLoading(true);
    setError('');
    try {
      if (section === 'overview') {
        await loadOverview();
      } else if (section === 'transactions') {
        await loadTransactions();
      } else if (section === 'wallets') {
        await loadWallets();
      } else if (section === 'top-ups') {
        await loadTopUps();
      } else if (section === 'payouts') {
        await loadPayouts();
      } else if (section === 'refunds') {
        await loadRefunds();
      } else if (section === 'owner-earnings') {
        await loadOwnerEarnings();
      } else if (section === 'reconciliation') {
        await loadReconciliation();
      } else if (section === 'reports') {
        await loadReports();
      } else if (section === 'audit') {
        await loadAudit();
      }
      if (isCurrent()) setLoadedSections(current => current.has(contentScope) ? current : new Set([...current, contentScope]));
    } catch (err) {
      if (!isCurrent() || (section === 'wallets' && walletSelectionRef.current !== walletId)) return;
      setErrorScope(contentScope);
      setError(errorMessage(err, 'Không thể tải dữ liệu tài chính.'));
    } finally {
      if (isCurrent()) setLoading(false);
    }
  }, [section, period, statusFilter, sourceFilter, groupBy, requestPage, requestLimit, walletId, extraFilters, listRange, notify, columnSorts, contentScope]);

  const reloadCurrentRef = useRef(load);
  const invalidateRequests = useCallback(() => {
    loadRequestRef.current++; detailRequestRef.current++;
    reloadCurrentRef.current = () => Promise.resolve();
  }, []);
  useEffect(() => {
    reloadCurrentRef.current = load;
    void load();
    setDetail(null); setDetailError(''); setDetailLoading(false);
    return invalidateRequests;
  }, [load, invalidateRequests]);
  useEffect(() => { setPage(1); setDetail(null); setStatusFilter(''); setSourceFilter(''); setToasts([]); }, [section]);
  useEffect(() => {
    if (section === 'owner-earnings' && settlementIdParam) setOwnerEarningView('PENDING');
  }, [section, settlementIdParam]);

  const closeDetail = () => {
    detailRequestRef.current++; setDetail(null); setDetailError(''); setDetailLoading(false);
  };
  const openTransactionDetail = async (transaction: FinanceTransaction) => {
    const requestId = ++detailRequestRef.current;
    setDetail(null); setDetailError(''); setDetailLoading(true);
    try {
      const response = await adminFinanceService.transactionDetail(transaction.source, transaction.sourceId);
      if (requestId === detailRequestRef.current) setDetail(response);
    } catch (err) {
      if (requestId === detailRequestRef.current) setDetailError(errorMessage(err, 'Không thể tải chi tiết giao dịch.'));
    } finally {
      if (requestId === detailRequestRef.current) setDetailLoading(false);
    }
  };

  const submitWalletAdjustment = async (kind: 'credit' | 'debit', payload: WalletAdjustmentPayload) => {
    const id = Number(walletId);
    if (!id) throw new Error('Chọn người dùng trước.');
    if (kind === 'credit') await adminFinanceService.creditWallet(id, payload);
    else await adminFinanceService.debitWallet(id, payload);
    notify(kind === 'credit' ? 'Đã cộng ví.' : 'Đã trừ ví.');
    await reloadCurrentRef.current();
  };

  const submitManualMatch = async (payload: ManualMatchPayload) => {
    await adminFinanceService.manualMatchTopUp(payload);
    notify('Đã ghép giao dịch nạp tiền.');
    await reloadCurrentRef.current();
  };

  const submitPrompt = async (target: FinancePrompt, value: string) => {
    if (target.kind === 'reversal') {
      await adminFinanceService.reverseOwnerEarning(target.bookingId, value);
      notify('Đã thu hồi thu nhập chủ sân.');
    } else if (target.kind === 'payout') {
      if (target.action === 'approve') await adminFinanceService.approvePayout(target.payout.id, value || undefined);
      else if (target.action === 'reject') await adminFinanceService.rejectPayout(target.payout.id, value);
      else await adminFinanceService.markPayoutPaid(target.payout.id, value);
      notify(`Đã cập nhật yêu cầu chi trả #${target.payout.id}.`);
    } else if (target.kind === 'refund') {
      await adminFinanceService.resolveRefund(target.refund.paymentId, value);
      notify('Đã ghi chú xử lý hoàn tiền.');
    } else if (target.kind === 'settlement') {
      if (target.action === 'approve') {
        await adminFinanceService.approveOwnerEarningSettlement(target.settlement.id, value || undefined);
        notify(`Đã duyệt và cộng ví chủ sân cho quyết toán #${target.settlement.id}.`);
      } else {
        await adminFinanceService.rejectOwnerEarningSettlement(target.settlement.id, value);
        notify(`Đã từ chối quyết toán #${target.settlement.id}.`);
      }
    } else {
      await adminFinanceService.resolveReconciliation(target.key, value);
      notify('Đã ghi nhận xử lý lệch.');
    }
    await reloadCurrentRef.current();
  };

  const retryRefund = async (refund: FinanceRefund) => {
    try {
      await adminFinanceService.retryRefund(refund.paymentId);
      notify(`Đã thử lại hoàn tiền #${refund.paymentId}.`);
      await reloadCurrentRef.current();
    } catch (err) {
      toast.error(errorMessage(err, 'Không thể thử lại hoàn tiền.'));
    }
  };

  const runOwnerSweep = async (dryRun: boolean) => {
    try {
      const today = new Date();
      const start = new Date(today);
      start.setDate(start.getDate() - 30);
      const formatDate = (value: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(value);
      const from = formatDate(start);
      const to = formatDate(today);
      const response = await adminFinanceService.sweepOwnerEarnings({ dryRun, limit: 200, from, to });
      const result = response.data;
      notify(`Thu nhập chủ sân: đã kiểm tra ${result.scanned}, đã cộng ví ${result.credited}, chờ duyệt ${result.pending}, bỏ qua ${result.skipped}, thất bại ${result.failed}.`);
      await reloadCurrentRef.current();
    } catch (err) {
      toast.error(errorMessage(err, 'Không thể rà soát thu nhập chủ sân.'));
    }
  };

  const exportData = async (type: FinanceExportType) => {
    try {
      const periodExport = ['revenue', 'cash-flow', 'reconciliation'].includes(type);
      await adminFinanceService.downloadExport(type, {
        ...(periodExport ? financePeriodParams(period) : { ...financeQueryFilters(extraFilters), ...financeListDates(listRange) }),
        groupBy: type === 'revenue' ? groupBy : undefined,
        source: type === 'transactions' ? sourceFilter || undefined : undefined,
        status: ['transactions', 'top-ups', 'payouts', 'refunds'].includes(type) ? statusFilter || undefined : undefined,
      });
      notify('Đã xuất Excel.');
    } catch (err) {
      toast.error(errorMessage(err, 'Không thể xuất Excel.'));
    }
  };
  const pager = (meta: FinancePageMeta, totalLabel = 'giao dịch') => <TablePagination
    page={meta.page} limit={limit} total={meta.total} totalPages={meta.totalPages} totalLabel={totalLabel}
    onPageChange={setPage} onLimitChange={value => { setLimit(value); setPage(1); }} />;

  const walletTools = <div className="flex min-w-0 flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm">
    <WalletTools
  walletId={walletId}
  load={load}
  walletSelectionRef={walletSelectionRef}
  setWalletId={setWalletId}
  setPage={setPage}
  setWallet={setWallet}
  setWalletEntries={setWalletEntries}
  setError={setError}
  wallet={wallet}
  loading={loading}
  setWalletDialogKind={setWalletDialogKind}
/>
  </div>;

  const filterBar = (
    <FinanceFilterBar
      section={section}
      loading={loading}
      period={period}
      onPeriodChange={value => { setPeriod(value); setPage(1); }}
      listRange={listRange}
      onListRangeChange={value => updateSectionFilters(current => ({ ...current, range: value }))}
      statusFilter={statusFilter}
      onStatusChange={value => { setStatusFilter(value); setPage(1); }}
      sourceFilter={sourceFilter}
      onSourceChange={value => { setSourceFilter(value); setPage(1); }}
      groupBy={groupBy}
      onGroupByChange={value => { setGroupBy(value); setPage(1); }}
      extra={extraFilters}
      extraLabels={extraLabels}
      onExtraChange={(key, value, label) => updateSectionFilters(current => {
        const values = { ...current.values }; const labels = { ...current.labels };
        if (value) values[key] = value; else delete values[key];
        if (value && label) labels[key] = label; else delete labels[key];
        return { ...current, values, labels };
      })}
      onClearAll={() => {
        setStatusFilter(''); setSourceFilter(''); setPeriod(FINANCE_DEFAULT_PERIOD);
        updateSectionFilters(current => ({ ...current, values: EMPTY_FILTERS, labels: EMPTY_FILTERS, range: null }));
      }}
    />
  );
  function renderLoading(): ReactNode {
    return <div role="status" className="flex min-h-64 items-center justify-center rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">
      Đang tải dữ liệu…
    </div>;
  }

  function renderError(): ReactNode {
    return <EmptyState role="alert" icon={CircleAlert} title="Không tải được dữ liệu tài chính" description={currentError} />;

  }

  function renderOverview(): ReactNode {
    const today = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit',
    }).format(new Date());
    const trendEnd = overview?.range === 'this_month' && overview.endDate > today ? today : overview?.endDate;
    const trendRows = (overview?.trend.cashIn ?? [])
      .filter(row => !trendEnd || row.day <= trendEnd)
      .map(row => ({
        day: row.day, cashIn: row.amount,
        cashOut: overview?.trend.cashOut.find(item => item.day === row.day)?.amount,
        revenue: overview?.trend.revenue.find(item => item.day === row.day)?.amount,
      }))
      .sort((a, b) => b.day.localeCompare(a.day));
    const trend = financePage(trendRows, page, limit, localColumnSorts['overview']);
    const trendTotals = trendRows.reduce((total, row) => ({
      cashIn: total.cashIn + Number(row.cashIn ?? 0),
      cashOut: total.cashOut + Number(row.cashOut ?? 0),
      revenue: total.revenue + Number(row.revenue ?? 0),
    }), { cashIn: 0, cashOut: 0, revenue: 0 });
    return overview ? (
      <div className="flex flex-col gap-4">
        <section aria-label="Chỉ số tài chính chính" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard label="Tổng số dư ví" value={money(overview.walletLiability)} sub={<>
            <span className="block">Khả dụng: {money(overview.available)}</span>
            <span className="block">Đang tạm giữ: {money(overview.held)}</span>
          </>} />
          <KpiCard label="Tiền vào" value={money(overview.cashIn)} sub="Trong kỳ đã chọn" />
          <KpiCard label="Tiền ra" value={money(overview.cashOut)} sub="Trong kỳ đã chọn" />
          <KpiCard label="Doanh thu ròng ước tính" value={money(overview.netEstimated)} sub="Trong kỳ đã chọn" />
        </section>

        <ContentPanel title="Cần xử lý">
          <ul className="divide-y divide-border">
            {[
              { label: 'Chi trả chờ duyệt', ...overview.pendingPayouts, path: '/admin/finance/payouts' },
              { label: 'Thu nhập chủ sân chờ duyệt', count: overview.pendingOwnerEarnings?.count ?? 0, amount: overview.pendingOwnerEarnings?.amount, path: '/admin/finance/owner-earnings' },
              { label: 'Hoàn tiền thất bại', ...overview.failedRefunds, path: '/admin/finance/refunds' },
            ].map(item => <li key={item.path}>
              <Link to={item.path} className="flex flex-wrap items-center justify-between gap-2 rounded-lg px-2 py-3 text-sm hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <span className={item.count > 0 ? 'font-semibold' : 'text-muted-foreground'}>{item.label}</span>
                <span className="flex flex-wrap items-center gap-3 tabular-nums">
                  <span className="text-muted-foreground">{money(item.amount)}</span>
                  <Badge className={item.count > 0 ? 'bg-caution-bg text-caution' : 'bg-muted text-muted-foreground'}>{item.count} mục</Badge>
                  <span className="text-primary">Xem →</span>
                </span>
              </Link>
            </li>)}
          </ul>
        </ContentPanel>

        <details className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <summary className="cursor-pointer rounded-lg text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Chi tiết doanh thu trong kỳ</summary>
          <dl className="mt-3">
            {[
              { label: 'Tổng doanh thu', value: overview.grossRevenue },
              { label: 'Hoàn tiền', value: overview.refunds },
              { label: 'Thu nhập chủ sân', value: overview.ownerEarnings },
            ].map(item => <div key={item.label} className="flex flex-wrap justify-between gap-2 border-b border-border py-3 text-sm last:border-b-0">
              <dt className="text-muted-foreground">{item.label}</dt>
              <dd className="font-semibold tabular-nums">{money(item.value)}</dd>
            </div>)}
          </dl>
        </details>

        {overview.tournament && <details className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <summary className="cursor-pointer rounded-lg text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <span className="font-semibold">Lệ phí giải đấu</span>
            <span className="ml-2 inline-block text-muted-foreground">Lệ phí ròng: <strong className="text-foreground tabular-nums">{money(overview.tournament.netFees)}</strong></span>
          </summary>
          <div className="mt-3">
            <DetailRow label="Lệ phí thu (gộp)" value={money(overview.tournament.grossFees)} />
            <DetailRow label="Lệ phí đã hoàn" value={money(overview.tournament.refunds)} />
            <DetailRow label="Lệ phí ròng" value={money(overview.tournament.netFees)} />
            <DetailRow label="Đã trả Organizer trong kỳ" value={money(overview.tournament.organizerEarnings)} />
            <DetailRow label="Đang giữ cho giải chưa kết thúc" value={money(overview.tournament.feesHeld)} />
            <p className="mt-2 text-xs text-muted-foreground">Tiền đang giữ là nợ phải trả hiện tại.</p>
          </div>
        </details>}

        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg font-bold tracking-tight">Xu hướng theo ngày</h2>
            <p className="text-sm text-muted-foreground">{financeDate(overview.startDate)} – {financeDate(trendEnd ?? overview.endDate)} · Giờ Việt Nam</p>
          </div>
          <p className="text-xs text-muted-foreground">Theo ngày thanh toán, mới nhất trước. Doanh thu gộp chưa trừ hoàn tiền.</p>
          <FinanceTable
            {...sortProps('overview', true)} data={trend.rows}
            columns={[
              { key: 'day', header: 'NGÀY', width: '25%', render: row => financeDate(row.day) },
              { key: 'cashIn', header: 'TIỀN VÀO', width: '25%', headerClassName: 'text-right', className: 'text-right tabular-nums', render: row => money(row.cashIn) },
              { key: 'cashOut', header: 'TIỀN RA', width: '25%', headerClassName: 'text-right', className: 'text-right tabular-nums', render: row => money(row.cashOut) },
              { key: 'revenue', header: 'DOANH THU GỘP', width: '25%', headerClassName: 'text-right', className: 'text-right tabular-nums', render: row => money(row.revenue) },
            ]}
            keyExtractor={row => row.day}
            emptyState={<TableEmpty>Không có dữ liệu xu hướng.</TableEmpty>}
            footer={<tr className="font-semibold">
              <th scope="row" className="sticky bottom-0 z-10 border-t border-border bg-card whitespace-nowrap px-4 py-4 text-left text-sm">Tổng toàn kỳ</th>
              <TableCell className="sticky bottom-0 z-10 border-t border-border bg-card whitespace-nowrap text-right tabular-nums">{money(trendTotals.cashIn)}</TableCell>
              <TableCell className="sticky bottom-0 z-10 border-t border-border bg-card whitespace-nowrap text-right tabular-nums">{money(trendTotals.cashOut)}</TableCell>
              <TableCell className="sticky bottom-0 z-10 border-t border-border bg-card whitespace-nowrap text-right tabular-nums">{money(trendTotals.revenue)}</TableCell>
            </tr>}
          />
          {pager(trend.meta, 'ngày')}
        </div>

        <div>
          <Button type="button" variant="outline" onClick={() => void exportData('transactions')}>Xuất giao dịch Excel</Button>
        </div>
      </div>
    ) : <TableEmpty>Không có dữ liệu.</TableEmpty>;

  }

  function renderTransactions(): ReactNode {
    const columns: ColumnDef<FinanceTransaction>[] = [
      { key: 'time', header: 'THỜI GIAN', minWidth: 160, render: row => dateTime(row.occurredAt) },
      { key: 'source', header: 'NGUỒN', render: row => financeLabel(row.source) },
      { key: 'type', header: 'LOẠI', render: row => financeLabel(row.type) },
      { key: 'status', header: 'TRẠNG THÁI', render: row => <StatusBadge value={row.status} /> },
      { key: 'user', header: 'NGƯỜI DÙNG', minWidth: 200, className: 'max-w-xs whitespace-normal', render: row => <FinanceUser id={row.userId} name={row.userName} email={row.userEmail} /> },
      { key: 'amount', header: 'SỐ TIỀN', render: row => <strong>{money(row.amount)}</strong> },
      { key: 'ref', header: 'THAM CHIẾU', render: row => row.referenceType ? `${financeLabel(row.referenceType)}${row.referenceId != null ? ` #${row.referenceId}` : ''}` : '—' },
      { key: 'desc', header: 'DIỄN GIẢI', minWidth: 220, className: 'max-w-xs whitespace-normal', render: row => financeText(row.description, false) },
      {
        key: 'action', header: 'THAO TÁC', render: row => <Button type="button" variant="outline" className="h-9 px-3"
          onClick={() => void openTransactionDetail(row)}>Chi tiết</Button>,
      },
    ];
    return <div className="flex flex-col gap-4">
      <div>
        <Button type="button" variant="outline" onClick={() => void exportData('transactions')}>Xuất Excel</Button>
      </div>
      <FinanceTable {...sortProps('transactions')} data={transactions} columns={columns} keyExtractor={row => `${row.source}:${row.sourceId}`}
        emptyState={<TableEmpty>Không có giao dịch.</TableEmpty>} />
      {pager(transactionMeta)}
      {(detail !== null || detailLoading || detailError) && <ContentPanel title="Chi tiết giao dịch">
        <div className="flex justify-end">
          <Button type="button" variant="ghost" className="h-9 px-3" onClick={closeDetail}>Đóng</Button>
        </div>
        {detailLoading && <p role="status" className="text-sm text-muted-foreground">Đang tải chi tiết giao dịch…</p>}
        {detailError && <p role="alert" className="text-sm text-danger">{detailError}</p>}
        {detail !== null && <div className="max-h-80 overflow-auto rounded-lg bg-muted/40 p-3"><FinanceValue value={detail} /></div>}
      </ContentPanel>}
    </div>;

  }

  function renderWallets(): ReactNode {
    const columns: ColumnDef<WalletEntry>[] = [
      { key: 'time', header: 'THỜI GIAN', minWidth: 160, render: entry => dateTime(entry.createdAt) },
      { key: 'type', header: 'LOẠI', render: entry => financeLabel(entry.entryType) },
      { key: 'amount', header: 'SỐ TIỀN', render: entry => <strong>{money(entry.amount)}</strong> },
      { key: 'balance', header: 'SỐ DƯ SAU', render: entry => money(entry.balanceAfter) },
      { key: 'ref', header: 'THAM CHIẾU', render: entry => entry.referenceType ? `${financeLabel(entry.referenceType)}:${entry.referenceId ?? ''}` : '—' },
      { key: 'desc', header: 'DIỄN GIẢI', minWidth: 200, render: entry => financeText(entry.description, false) },
      { key: 'actor', header: 'NGƯỜI THỰC HIỆN', minWidth: 200, className: 'max-w-xs whitespace-normal', render: entry => <FinanceUser id={entry.createdBy} name={entry.actorName} email={entry.actorEmail} empty="Hệ thống" /> },
    ];
    return <div className="flex flex-col gap-4">
      {!wallet ? <TableEmpty>Tìm và chọn người dùng để xem ví.</TableEmpty> : <div className="flex flex-col gap-4">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard label="Người dùng" value={wallet.user.userName || wallet.user.email} sub={wallet.user.userName ? wallet.user.email : undefined} />
          <KpiCard label="Số dư" value={money(wallet.balance)} />
          <KpiCard label="Đang tạm giữ" value={money(wallet.held)} />
          <KpiCard label="Khả dụng" value={money(wallet.available)} />
        </div>
        <FinanceTable {...sortProps('wallets')} data={walletEntries} columns={columns} keyExtractor={entry => entry.id}
          emptyState={<TableEmpty>Chưa có bút toán.</TableEmpty>} />
        {pager(walletMeta, 'bút toán')}
      </div>}
    </div>;

  }

  function renderTopUps(): ReactNode {
    const columns: ColumnDef<FinanceTopUp>[] = [
      { key: 'id', header: 'MÃ', render: row => `#${row.id}` },
      { key: 'user', header: 'NGƯỜI DÙNG', minWidth: 200, className: 'max-w-xs whitespace-normal', render: row => <FinanceUser id={row.userId} name={row.userName} email={row.userEmail} /> },
      { key: 'amount', header: 'SỐ TIỀN', render: row => <strong>{money(row.amount)}</strong> },
      { key: 'status', header: 'TRẠNG THÁI', render: row => <StatusBadge value={row.status} /> },
      { key: 'provider', header: 'NHÀ CUNG CẤP', render: row => financeLabel(row.provider) },
      { key: 'ref', header: 'MÃ GIAO DỊCH', render: row => row.txnRef },
      { key: 'created', header: 'TẠO LÚC', minWidth: 160, render: row => dateTime(row.createdAt) },
      { key: 'paid', header: 'THANH TOÁN LÚC', minWidth: 160, render: row => dateTime(row.paidAt) },
      { key: 'match', header: 'THAO TÁC', render: row => row.status === 'PENDING' ? <Button type="button" variant="outline" onClick={() => { setMatchTopUp(row); setManualMatchOpen(true); }}>Ghép giao dịch</Button> : null },
    ];
    return <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={() => { setMatchTopUp(null); setManualMatchOpen(true); }}>Ghép giao dịch nạp tiền</Button>
        <Button type="button" variant="outline" onClick={() => void exportData('top-ups')}>Xuất Excel</Button>
      </div>
      <FinanceTable {...sortProps('top-ups')} data={topUps} columns={columns} keyExtractor={row => row.id}
        emptyState={<TableEmpty>Không có giao dịch nạp tiền.</TableEmpty>} />
      {pager(topUpMeta, 'giao dịch nạp tiền')}
    </div>;

  }

  function renderPayouts(): ReactNode {
    const columns: ColumnDef<FinancePayout>[] = [
      { key: 'id', header: 'MÃ', render: row => `#${row.id}` },
      { key: 'user', header: 'NGƯỜI DÙNG', minWidth: 200, className: 'max-w-xs whitespace-normal', render: row => <FinanceUser id={row.userId} name={row.userName} email={row.userEmail} /> },
      { key: 'type', header: 'LOẠI', render: row => financeLabel(row.requestType) },
      { key: 'amount', header: 'SỐ TIỀN', render: row => <strong>{money(row.amount)}</strong> },
      { key: 'status', header: 'TRẠNG THÁI', render: row => <StatusBadge value={row.status} /> },
      { key: 'created', header: 'TẠO LÚC', minWidth: 160, render: row => dateTime(row.createdAt) },
      { key: 'paid', header: 'ĐÃ CHI', minWidth: 160, render: row => dateTime(row.paidAt) },
      {
        key: 'actions', header: 'THAO TÁC', minWidth: 180, render: row => <div className="flex flex-wrap gap-2">
          {row.status === 'PENDING' && <Button type="button" variant="outline" className="h-9 px-3" onClick={() => setPrompt({ kind: 'payout', payout: row, action: 'approve' })}>Duyệt</Button>}
          {row.status === 'PENDING' && <Button type="button" variant="danger-soft" className="h-9 px-3" onClick={() => setPrompt({ kind: 'payout', payout: row, action: 'reject' })}>Từ chối</Button>}
          {row.status === 'APPROVED' && <Button type="button" variant="outline" className="h-9 px-3" onClick={() => setPrompt({ kind: 'payout', payout: row, action: 'paid' })}>Đã chi</Button>}
        </div>,
      },
    ];
    return <div className="flex flex-col gap-4">
      <div>
        <Button type="button" variant="outline" onClick={() => void exportData('payouts')}>Xuất Excel</Button>
      </div>
      <FinanceTable {...sortProps('payouts')} data={payouts} columns={columns} keyExtractor={row => row.id}
        rowClassName={row => row.id === payoutIdParam ? 'bg-accent/40' : undefined}
        emptyState={<TableEmpty>Không có yêu cầu chi trả.</TableEmpty>} />
      {pager(payoutMeta, 'yêu cầu chi trả')}
    </div>;

  }

  function renderRefunds(): ReactNode {
    const columns: ColumnDef<FinanceRefund>[] = [
      { key: 'payment', header: 'THANH TOÁN', render: row => `#${row.paymentId}` },
      { key: 'booking', header: 'ĐẶT SÂN', render: row => row.bookingId ? `#${row.bookingId}` : '—' },
      { key: 'user', header: 'NGƯỜI DÙNG', minWidth: 200, className: 'max-w-xs whitespace-normal', render: row => <FinanceUser id={row.userId} name={row.userName} email={row.userEmail} /> },
      { key: 'amount', header: 'SỐ TIỀN', render: row => <strong>{money(row.amount)}</strong> },
      { key: 'status', header: 'TRẠNG THÁI', render: row => <StatusBadge value={row.status} /> },
      { key: 'attempts', header: 'LẦN THỬ', render: row => row.attempts },
      { key: 'error', header: 'LỖI GẦN NHẤT', minWidth: 220, className: 'max-w-xs whitespace-normal', render: row => row.lastError || '—' },
      { key: 'updated', header: 'CẬP NHẬT', minWidth: 160, render: row => dateTime(row.updatedAt) },
      {
        key: 'actions', header: 'THAO TÁC', minWidth: 180, render: row => <div className="flex flex-wrap gap-2">
          {row.status === 'FAILED' && <Button type="button" variant="outline" className="h-9 px-3" onClick={() => void retryRefund(row)}>Thử lại</Button>}
          <Button type="button" variant="outline" className="h-9 px-3" onClick={() => setPrompt({ kind: 'refund', refund: row })}>Ghi chú</Button>
        </div>,
      },
    ];
    return <div className="flex flex-col gap-4">
      <div>
        <Button type="button" variant="outline" onClick={() => void exportData('refunds')}>Xuất Excel</Button>
      </div>
      <FinanceTable {...sortProps('refunds')} data={refunds} columns={columns} keyExtractor={row => row.paymentId}
        rowClassName={row => row.paymentId === paymentIdParam ? 'bg-accent/40' : undefined}
        emptyState={<TableEmpty>Không có yêu cầu hoàn tiền.</TableEmpty>} />
      {pager(refundMeta, 'yêu cầu hoàn tiền')}
    </div>;

  }

  function renderOwnerEarnings(): ReactNode {
    const settlementColumns: ColumnDef<FinanceOwnerEarningSettlement>[] = [
      { key: 'id', header: 'MÃ', render: row => `#${row.id}` },
      { key: 'booking', header: 'ĐẶT SÂN', minWidth: 180, render: row => row.bookingCode ? `${row.bookingCode} · #${row.bookingId}` : `#${row.bookingId}` },
      { key: 'owner', header: 'CHỦ SÂN', minWidth: 200, className: 'max-w-xs whitespace-normal', render: row => <FinanceUser id={row.ownerId} name={row.ownerName} email={row.ownerEmail} /> },
      { key: 'amount', header: 'SỐ TIỀN', render: row => <strong>{money(row.amount)}</strong> },
      { key: 'status', header: 'TRẠNG THÁI', render: row => <StatusBadge value={row.status} /> },
      { key: 'mode', header: 'CHẾ ĐỘ', render: row => financeLabel(row.mode) },
      { key: 'created', header: 'TẠO LÚC', minWidth: 160, render: row => dateTime(row.createdAt) },
      {
        key: 'actions', header: 'THAO TÁC', minWidth: 210, render: row => <div className="flex flex-wrap items-center gap-2">
          {row.status === 'PENDING' && <Button type="button" variant="brand" className="h-9 px-3" onClick={() => setPrompt({ kind: 'settlement', settlement: row, action: 'approve' })}>Duyệt &amp; cộng ví</Button>}
          {row.status === 'PENDING' && <Button type="button" variant="danger-soft" className="h-9 px-3" onClick={() => setPrompt({ kind: 'settlement', settlement: row, action: 'reject' })}>Từ chối</Button>}
          {row.status !== 'PENDING' && <span className="text-xs text-muted-foreground">{row.note || '—'}</span>}
        </div>,
      },
    ];
    const earningColumns: ColumnDef<FinanceOwnerEarning>[] = [
      { key: 'id', header: 'MÃ', render: row => `#${row.id}` },
      { key: 'owner', header: 'CHỦ SÂN', minWidth: 200, className: 'max-w-xs whitespace-normal', render: row => <FinanceUser id={row.ownerId} name={row.ownerName} email={row.ownerEmail} /> },
      { key: 'booking', header: 'ĐẶT SÂN', minWidth: 160, render: row => row.bookingId ? `#${row.bookingId}${row.bookingCode ? ` · ${row.bookingCode}` : ''}` : '—' },
      { key: 'type', header: 'LOẠI', render: row => financeLabel(row.entryType) },
      { key: 'amount', header: 'SỐ TIỀN', render: row => <strong>{money(row.amount)}</strong> },
      { key: 'balance', header: 'SỐ DƯ SAU', render: row => money(row.balanceAfter) },
      { key: 'desc', header: 'DIỄN GIẢI', minWidth: 200, render: row => financeText(row.description, false) },
      { key: 'time', header: 'THỜI GIAN', minWidth: 160, render: row => dateTime(row.createdAt) },
    ];
    return <div className="flex flex-col gap-4">
      <p className="rounded-lg bg-muted/40 p-3 text-sm leading-6 text-muted-foreground">
        Khi cấu hình “Tự động cộng ví chủ sân” đang tắt, đặt sân hoàn tất sẽ nằm ở tab Chờ duyệt.
        Quản trị viên duyệt thì hệ thống cộng ví chủ sân; từ chối thì không cộng.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={() => void runOwnerSweep(true)}>Chạy thử rà soát</Button>
        <Button type="button" variant="outline" onClick={() => void runOwnerSweep(false)}>Rà soát và cộng thu nhập</Button>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant={ownerEarningView === 'PENDING' ? 'brand' : 'outline'} className="h-9 px-3"
          onClick={() => { setOwnerEarningView('PENDING'); setPage(1); }}>Chờ duyệt ({ownerSettlementMeta.total})</Button>
        <Button type="button" variant={ownerEarningView === 'LEDGER' ? 'brand' : 'outline'} className="h-9 px-3"
          onClick={() => { setOwnerEarningView('LEDGER'); setPage(1); }}>Đã cộng</Button>
      </div>
      {ownerEarningView === 'PENDING' ? <div className="flex flex-col gap-4">
        <FinanceTable {...sortProps('owner-settlements')} data={ownerSettlements} columns={settlementColumns} keyExtractor={row => row.id}
          rowClassName={row => row.id === settlementIdParam ? 'bg-accent/40' : undefined}
          emptyState={<TableEmpty>Chưa có quyết toán.</TableEmpty>} />
        {pager(ownerSettlementMeta, 'quyết toán')}
      </div> : <div className="flex flex-col gap-4">
        <FinanceTable {...sortProps('owner-ledger')} data={ownerEarnings} columns={earningColumns} keyExtractor={row => row.id}
          emptyState={<TableEmpty>Chưa có thu nhập chủ sân.</TableEmpty>} />
        {pager(ownerEarningMeta, 'bút toán thu nhập')}
      </div>}
    </div>;

  }

  function renderReconciliation(): ReactNode {
    const activeDiscrepancyType = reconciliation?.discrepancies.some(row => row.type === discrepancyType) ? discrepancyType : '';
    const discrepancies = financePage((reconciliation?.discrepancies ?? []).filter(row => !activeDiscrepancyType || row.type === activeDiscrepancyType), page, limit, localColumnSorts['reconciliation'], (row, key) => key === 'entity' ? row.userName || row.userEmail || `${row.entityType}:${row.entityId}` : key === 'message' ? discrepancyMessage(row) : (row as unknown as Record<string, SortValue>)[key]);
    const columns: ColumnDef<FinanceReconciliation['discrepancies'][number]>[] = [
      { key: 'key', header: 'MÃ ĐỐI SOÁT', minWidth: 180, render: row => financeDate(financeLabel(row.key)) },
      { key: 'type', header: 'LOẠI', render: row => financeLabel(row.type) },
      { key: 'entity', header: 'ĐỐI TƯỢNG', minWidth: 160, className: 'max-w-xs whitespace-normal', render: row => row.entityType.toUpperCase() === 'WALLET' ? <FinanceUser id={row.entityId} name={row.userName} email={row.userEmail} /> : `${financeLabel(row.entityType)}${row.entityId ? `:${row.entityId}` : ''}` },
      { key: 'expected', header: 'DỰ KIẾN', render: row => financeText(row.expected) },
      { key: 'actual', header: 'THỰC TẾ', render: row => financeText(row.actual) },
      { key: 'delta', header: 'CHÊNH LỆCH', render: row => row.delta },
      { key: 'message', header: 'THÔNG ĐIỆP', minWidth: 240, className: 'max-w-sm whitespace-normal', render: row => discrepancyMessage(row) },
      {
        key: 'actions', header: 'THAO TÁC', render: row => <Button type="button" variant="outline" className="h-9 px-3"
          onClick={() => setPrompt(row.type === 'OWNER_EARNING_REVERSAL_PENDING' ? { kind: 'reversal', bookingId: Number(row.entityId) } : { kind: 'discrepancy', key: row.key })}>{row.type === 'OWNER_EARNING_REVERSAL_PENDING' ? 'Thử lại thu hồi' : 'Xử lý'}</Button>,
      },
    ];
    return <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={() => void load(true)}>Chạy đối soát</Button>
        <Button type="button" variant="outline" onClick={() => void exportData('reconciliation')}>Xuất Excel</Button>
      </div>
      {!reconciliation ? <TableEmpty>Chưa chạy đối soát.</TableEmpty> : <div className="flex flex-col gap-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <KpiCard label="Số mục kiểm tra" value={reconciliation.summary.checks} />
          <KpiCard label="Lệch" value={reconciliation.summary.failed} />
          <KpiCard label="Đã giới hạn kết quả" value={reconciliation.summary.truncated ? 'Có' : 'Không'} />
        </div>
        <FilterControl label="Loại chênh lệch">
          <Select value={activeDiscrepancyType} onChange={value => { setDiscrepancyType(value); setPage(1); }} options={[
            { value: '', label: 'Tất cả loại chênh lệch' },
            ...[...new Set(reconciliation.discrepancies.map(row => row.type))].map(value => ({ value, label: financeLabel(value) })),
          ]} />
        </FilterControl>
        <FinanceTable {...sortProps('reconciliation', true)} data={discrepancies.rows} columns={columns} keyExtractor={row => row.key}
          emptyState={<TableEmpty>Không phát hiện lệch.</TableEmpty>} />
        {pager(discrepancies.meta, 'chênh lệch')}
      </div>}
    </div>;

  }

  function renderReports(): ReactNode {
    const reportRows = report?.groupBy === 'day'
      ? [...report.rows].sort((a, b) => b.key.localeCompare(a.key))
      : report?.rows ?? [];
    const reportPage = financePage(reportRows, page, limit, localColumnSorts['reports'], (row, key) => key === 'key' && report?.groupBy === 'owner' ? row.ownerName || row.ownerEmail || row.label : key === 'owner' ? row.ownerEarnings : (row as unknown as Record<string, SortValue>)[key]);
    const columns: ColumnDef<FinanceReport['rows'][number]>[] = [
      { key: 'key', header: report?.groupBy === 'owner' ? 'CHỦ SÂN' : 'NHÓM', minWidth: 200, className: 'max-w-xs whitespace-normal', render: row => report?.groupBy === 'owner' ? <FinanceUser id={row.key} name={row.ownerName} email={row.ownerEmail || row.label} /> : financeDate(financeLabel(row.key)) },
      ...(report?.groupBy === 'owner' ? [] : [{ key: 'label', header: 'NHÃN', minWidth: 180, render: (row: FinanceReport['rows'][number]) => financeDate(financeLabel(row.label)) }]),
      { key: 'gross', header: 'TỔNG DOANH THU', render: row => money(row.gross) },
      { key: 'refunds', header: 'HOÀN TIỀN', render: row => money(row.refunds) },
      { key: 'net', header: 'DOANH THU RÒNG ƯỚC TÍNH', render: row => money(row.net) },
      { key: 'owner', header: 'THU NHẬP CHỦ SÂN', render: row => money(row.ownerEarnings) },
    ];
    return <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={() => void exportData('revenue')}>Xuất doanh thu</Button>
        <Button type="button" variant="outline" onClick={() => void exportData('cash-flow')}>Xuất dòng tiền</Button>
      </div>
      {!report ? <TableEmpty>Không có báo cáo.</TableEmpty> : <div className="flex flex-col gap-4">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <KpiCard label="Tổng doanh thu" value={money(report.totals.grossRevenue)} />
          <KpiCard label="Hoàn tiền" value={money(report.totals.refunds)} />
          <KpiCard label="Doanh thu ròng ước tính" value={money(report.totals.netEstimated)} />
          <KpiCard label="Thu nhập chủ sân" value={money(report.totals.ownerEarnings)} />
          <KpiCard label="Tiền vào" value={money(report.totals.cashIn)} />
          <KpiCard label="Tiền ra" value={money(report.totals.cashOut)} />
        </div>
        <FinanceTable {...sortProps('reports', true)} data={reportPage.rows} columns={columns} keyExtractor={row => row.key}
          emptyState={<TableEmpty>Không có dữ liệu trong kỳ.</TableEmpty>} />
        {pager(reportPage.meta, 'nhóm báo cáo')}
        <p className="text-xs text-muted-foreground">Doanh thu là số ước tính vận hành, không phải số kế toán/quyết toán.</p>
      </div>}
    </div>;

  }

  function renderAudit(): ReactNode {
    const columns: ColumnDef<FinanceAudit>[] = [
      { key: 'time', header: 'THỜI GIAN', width: '16%', minWidth: 160, className: 'whitespace-normal tabular-nums', render: row => dateTime(row.createdAt) },
      { key: 'actor', header: 'NGƯỜI THỰC HIỆN', width: '20%', minWidth: 180, className: 'max-w-xs whitespace-normal', render: row => <FinanceUser id={row.actorId} name={row.actorName} email={row.actorEmail} /> },
      { key: 'action', sortable: true, header: 'HÀNH ĐỘNG', width: '15%', minWidth: 140, className: 'whitespace-normal', render: row => financeLabel(row.action) },
      { key: 'entity', header: 'ĐỐI TƯỢNG', width: '18%', minWidth: 160, className: 'whitespace-normal [overflow-wrap:anywhere]', render: row => `${financeLabel(row.entityType)}${row.entityId ? `:${row.entityId}` : ''}` },
      { key: 'metadata', header: 'THÔNG TIN BỔ SUNG', width: '31%', minWidth: 320, className: 'whitespace-normal text-xs', render: row => <FinanceValue value={row.metadata} compact /> },
    ];
    return <div className="flex flex-col gap-4">
      <FinanceTable {...sortProps('audit')} data={audits} columns={columns} keyExtractor={row => row.id}
        emptyState={<TableEmpty>Chưa có nhật ký thao tác.</TableEmpty>} />
      {pager(auditMeta, 'bản ghi')}
    </div>;

  }

  const sectionViews: Partial<Record<FinanceSection, () => ReactNode>> = {
    'overview': renderOverview,
    'transactions': renderTransactions,
    'wallets': renderWallets,
    'top-ups': renderTopUps,
    'payouts': renderPayouts,
    'refunds': renderRefunds,
    'owner-earnings': renderOwnerEarnings,
    'reconciliation': renderReconciliation,
    'reports': renderReports,
  };
  const body: ReactNode = !hasContent ? currentError ? renderError() : renderLoading() : (sectionViews[section] ?? renderAudit)();

  const promptConfig = prompt ? financePromptConfig(prompt) : null;

  return (
    <div className="flex min-h-svh bg-background font-sans text-foreground">
      <AdminSidebar
        isCollapsed={isCollapsed}
        onToggleCollapse={() => setIsCollapsed(value => !value)}
        isMobileOpen={isMobileOpen}
        onMobileClose={() => setIsMobileOpen(false)}
      />
      <AdminMain isCollapsed={isCollapsed}>
        <AdminHeader isCollapsed={isCollapsed} onToggleMobileSidebar={() => setIsMobileOpen(true)} />
        <main id="admin-main-content" tabIndex={-1}
          className="mx-auto flex w-full min-w-0 max-w-360 flex-col gap-6 px-4 pb-16 pt-24 sm:px-6">
          <PageHeader
            title="Quản lý tài chính"
            description="Vận hành ví, nạp tiền, chi trả, hoàn tiền, thu nhập chủ sân, đối soát và báo cáo."
            actions={<Button type="button" variant="outline" disabled={loading} onClick={() => void load()}>
              <RefreshCw aria-hidden="true" />
              Làm mới
            </Button>}
          />
          <nav aria-label="Mục quản lý tài chính" className="flex flex-wrap gap-2">
            {SECTIONS.map(item => (
              <Button key={item.key} asChild variant={item.key === activeSection.key ? 'brand' : 'outline'} className="h-9 px-3">
                <Link to={item.path} aria-current={item.key === activeSection.key ? 'page' : undefined}>{item.label}</Link>
              </Button>
            ))}
          </nav>
          {section === 'wallets' ? walletTools : filterBar}
          <div className="min-h-5 text-sm text-muted-foreground">
            {loading && hasContent && <p role="status" aria-live="polite">Đang tải dữ liệu… Nội dung bên dưới sẽ cập nhật khi tải xong.</p>}
          </div>
          {currentError && hasContent && <div role="alert" className="rounded-lg border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">Không thể cập nhật dữ liệu tài chính. {currentError} Dữ liệu bên dưới là lần tải trước; vui lòng bấm Làm mới để thử lại.</div>}
          <div aria-busy={loading || (!hasContent && !currentError)} className="min-w-0">
            <fieldset disabled={loading || Boolean(currentError)} className="contents">
              {body}
            </fieldset>
          </div>
        </main>
      </AdminMain>
      <WalletAdjustmentDialog
        open={walletDialogKind !== null}
        kind={walletDialogKind ?? 'credit'}
        userId={walletId}
        onClose={() => setWalletDialogKind(null)}
        onSubmit={payload => submitWalletAdjustment(walletDialogKind ?? 'credit', payload)}
      />
      <ManualMatchDialog
        initialTopUp={matchTopUp}
        open={manualMatchOpen}
        onClose={() => setManualMatchOpen(false)}
        onSubmit={submitManualMatch}
      />
      {prompt && promptConfig && <PromptDialog
        title={promptConfig.title}
        description={promptConfig.description}
        label={promptConfig.label}
        required={promptConfig.required}
        requiredMessage={promptConfig.requiredMessage}
        confirmLabel={promptConfig.confirmLabel}
        tone={promptConfig.tone}
        multiline={promptConfig.multiline}
        maxLength={prompt.kind === 'payout' ? (prompt.action === 'paid' ? 120 : 200) : prompt.kind === 'reversal' ? 200 : 500}
        onClose={() => setPrompt(null)}
        onSubmit={value => submitPrompt(prompt, value)}
      />}
      <ToastContainer toasts={toasts} onRemove={id => setToasts(current => current.filter(toast => toast.id !== id))} />
    </div>
  );
};

type WalletToolsProps = {
  walletId: string;
  load: () => Promise<void>;
  walletSelectionRef: React.RefObject<string>;
  setWalletId: React.Dispatch<React.SetStateAction<string>>;
  setPage: React.Dispatch<React.SetStateAction<number>>;
  setWallet: React.Dispatch<React.SetStateAction<FinanceWallet | null>>;
  setWalletEntries: React.Dispatch<React.SetStateAction<FinanceWalletEntry[]>>;
  setError: React.Dispatch<React.SetStateAction<string>>;
  wallet: FinanceWallet | null;
  loading: boolean;
  setWalletDialogKind: React.Dispatch<React.SetStateAction<"credit" | "debit" | null>>;
};

function WalletTools({
  walletId,
  load,
  walletSelectionRef,
  setWalletId,
  setPage,
  setWallet,
  setWalletEntries,
  setError,
  wallet,
  loading,
  setWalletDialogKind,
}: WalletToolsProps) {
  return <WalletUserSearch selectedId={walletId} onRefresh={() => void load()}
    onSelect={id => { walletSelectionRef.current = id; setWalletId(id); setPage(1); setWallet(null); setWalletEntries([]); }}
    onClear={() => { walletSelectionRef.current = ''; setWalletId(''); setWallet(null); setWalletEntries([]); setError(''); }}
    actions={<>
      <Button type="button" variant="outline" disabled={!walletId || !wallet || loading} onClick={() => setWalletDialogKind('credit')}>Cộng ví</Button>
      <Button type="button" variant="outline" disabled={!walletId || !wallet || loading} onClick={() => setWalletDialogKind('debit')}>Trừ ví</Button>
    </>} />;
}
