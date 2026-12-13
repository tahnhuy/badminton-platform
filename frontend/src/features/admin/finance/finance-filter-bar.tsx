import { useEffect, useRef, useState } from 'react';
import { FilterToolbar, FilterSelectField, type ActiveFilterChip, type FilterSelectConfig } from '@/components/common/filter-toolbar';
import { MoneyPreview } from '@/components/common/money-preview';
import { Input } from '@/components/ui/input';
import type { TimeRangeValue } from '@/shared/time-range';
import { financeLabel } from './finance-labels';
import { FINANCE_DEFAULT_PERIOD, FINANCE_LIST_SECTIONS, FINANCE_PERIOD_SECTIONS, financeAmountProblem } from './finance-range';
import { FinanceUserPicker } from './wallet-user-search';

export type FinanceListFilters = Record<string, string>;

const STATUS_OPTIONS: Record<string, { caption: string; ariaLabel: string; values: string[] }> = {
  transactions: { caption: 'Trạng thái', ariaLabel: 'Lọc theo trạng thái', values: ['PENDING', 'PROCESSING', 'SUCCESS', 'FAILED', 'EXPIRED', 'APPROVED', 'REJECTED', 'PAID', 'REFUNDED', 'POSTED'] },
  'top-ups': { caption: 'Trạng thái', ariaLabel: 'Lọc theo trạng thái', values: ['PENDING', 'SUCCESS', 'FAILED', 'EXPIRED'] },
  payouts: { caption: 'Trạng thái', ariaLabel: 'Lọc theo trạng thái', values: ['PENDING', 'APPROVED', 'REJECTED', 'PAID', 'FAILED'] },
  refunds: { caption: 'Trạng thái', ariaLabel: 'Lọc theo trạng thái', values: ['PENDING', 'PROCESSING', 'REFUNDED', 'FAILED'] },
  audit: { caption: 'Hành động', ariaLabel: 'Lọc theo hành động', values: ['EXPORT', 'WALLET_CREDIT', 'WALLET_DEBIT', 'PAYOUT_APPROVE', 'PAYOUT_REJECT', 'PAYOUT_MARK_PAID', 'REFUND_RETRY', 'REFUND_RESOLVE', 'OWNER_EARNING_SWEEP', 'OWNER_EARNING_APPROVE', 'OWNER_EARNING_REJECT', 'OWNER_EARNING_REVERSAL', 'TOP_UP_MANUAL_MATCH', 'RECONCILIATION_RESOLVE'] },
};
const SOURCE_VALUES = ['ledger', 'top-up', 'payout', 'refund'];
const GROUP_BY_OPTIONS = [
  { value: 'day', label: 'Theo ngày' },
  { value: 'source', label: 'Theo nguồn' },
  { value: 'owner', label: 'Theo chủ sân' },
];

interface SelectField { key: string; label: string; values: string[] }
interface InputField { key: string; label: string; type: 'number' | 'text'; maxLength?: number }
interface UserField { key: string; label: string }
interface SectionFields { selects: SelectField[]; inputs: InputField[]; user: UserField | null; amount: boolean }

function fieldsFor(section: string): SectionFields {
  const fields: SectionFields = { selects: [], inputs: [], user: { key: 'userId', label: 'Người dùng' }, amount: false };
  if (section === 'owner-earnings') fields.user = { key: 'ownerId', label: 'Chủ sân' };
  if (section === 'audit') {
    fields.user = { key: 'actorId', label: 'Người thực hiện' };
    fields.selects.push({ key: 'entityType', label: 'Loại đối tượng', values: ['WALLET', 'TOP_UP', 'PAYOUT', 'REFUND', 'BOOKING', 'EXPORT', 'RECONCILIATION'] });
    fields.inputs.push({ key: 'entityId', label: 'Mã đối tượng', type: 'text', maxLength: 64 });
  }
  if (section === 'transactions') {
    fields.selects.push({ key: 'referenceType', label: 'Loại tham chiếu', values: ['TOP_UP', 'BOOKING', 'PAYMENT', 'REFUND', 'WITHDRAWAL', 'OWNER_PAYOUT'] });
    fields.inputs.push({ key: 'referenceId', label: 'Mã tham chiếu', type: 'number' });
    fields.amount = true;
  }
  if (section === 'top-ups') fields.selects.push({ key: 'provider', label: 'Nhà cung cấp', values: ['SEPAY', 'VNPAY', 'MOCK'] });
  if (section === 'payouts') fields.selects.push({ key: 'requestType', label: 'Loại yêu cầu', values: ['WITHDRAWAL', 'OWNER_PAYOUT'] });
  if (section === 'refunds') fields.inputs.push({ key: 'paymentId', label: 'Mã thanh toán', type: 'number' });
  return fields;
}

/** Draft value that is applied 400 ms after the last keystroke instead of on every key. */
function useDebouncedField(value: string, onCommit: (value: string) => void) {
  const [draft, setDraft] = useState(value);
  const [known, setKnown] = useState(value);
  const timer = useRef<number | undefined>(undefined);
  // Follow changes made outside the input (chip removed, "Xóa tất cả").
  if (value !== known) { setKnown(value); setDraft(value); }
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const change = (next: string) => {
    setDraft(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => { setKnown(next); onCommit(next); }, 400);
  };
  return [draft, change] as const;
}

function FilterInput({ label, value, onCommit, type, maxLength }: { label: string; value: string; onCommit: (value: string) => void; type: 'number' | 'text'; maxLength?: number }) {
  const [draft, change] = useDebouncedField(value, onCommit);
  return <label className="flex min-w-0 flex-col gap-1.5 text-xs font-medium text-muted-foreground @4xl:flex-[1_1_9.25rem]">
    <span>{label}</span>
    <Input type={type} inputMode={type === 'number' ? 'numeric' : undefined} className={`h-11 bg-card text-base @4xl:h-10 @4xl:text-sm ${draft ? 'border-primary' : ''}`} value={draft} maxLength={maxLength}
      min={type === 'number' ? 1 : undefined} max={type === 'number' ? Number.MAX_SAFE_INTEGER : undefined}
      onChange={event => change(event.target.value)} />
  </label>;
}

function AmountField({ min, max, onCommit }: { min: string; max: string; onCommit: (key: 'minAmount' | 'maxAmount', value: string) => void }) {
  const [draftMin, changeMin] = useDebouncedField(min, value => onCommit('minAmount', value));
  const [draftMax, changeMax] = useDebouncedField(max, value => onCommit('maxAmount', value));
  const problem = financeAmountProblem({ minAmount: draftMin, maxAmount: draftMax });
  const inputClass = 'h-full rounded-none border-0 bg-transparent text-base focus-visible:ring-0 motion-safe:focus-visible:translate-y-0 @4xl:text-sm';
  return <div className="col-span-2 flex min-w-0 flex-col gap-1.5 @4xl:flex-[2_1_16.25rem]">
    <span id="finance-amount-label" className="text-xs font-medium text-muted-foreground">Số tiền (đ)</span>
    <div role="group" aria-labelledby="finance-amount-label" className={`grid h-11 grid-cols-[1fr_auto_1fr] items-center overflow-hidden rounded-lg border bg-card focus-within:border-primary focus-within:ring-2 focus-within:ring-ring/10 @4xl:h-10 ${draftMin || draftMax ? 'border-primary' : 'border-input'}`}>
      <Input type="number" aria-label="Số tiền từ (đ)" placeholder="Từ" className={inputClass} min={0} step="0.01" inputMode="decimal" value={draftMin} onChange={event => changeMin(event.target.value)} />
      <span aria-hidden="true" className="text-xs text-muted-foreground">–</span>
      <Input type="number" aria-label="Số tiền đến (đ)" placeholder="Đến" className={`${inputClass} text-right`} min={0} step="0.01" inputMode="decimal" value={draftMax} onChange={event => changeMax(event.target.value)} />
    </div>
    {(draftMin || draftMax) && <div className="grid grid-cols-2 gap-2">
      <MoneyPreview value={draftMin} className="text-xs" /><MoneyPreview value={draftMax} className="text-right text-xs" />
    </div>}
    {problem && <p role="alert" className="text-xs font-semibold text-danger">{problem}</p>}
  </div>;
}

interface FinanceFilterBarProps {
  section: string;
  loading: boolean;
  /** Period of the overview, revenue report and reconciliation. */
  period: TimeRangeValue;
  onPeriodChange: (value: TimeRangeValue) => void;
  /** Optional date filter of the paged lists (`null` = all dates). */
  listRange: TimeRangeValue | null;
  onListRangeChange: (value: TimeRangeValue | null) => void;
  statusFilter: string;
  onStatusChange: (value: string) => void;
  sourceFilter: string;
  onSourceChange: (value: string) => void;
  groupBy: string;
  onGroupByChange: (value: string) => void;
  extra: FinanceListFilters;
  /** Display labels of picked users, keyed like `extra`. */
  extraLabels: Record<string, string>;
  onExtraChange: (key: string, value: string, label?: string) => void;
  onClearAll: () => void;
}

/** One filter bar for every Admin finance section, built on the shared FilterToolbar. */
export function FinanceFilterBar({
  section, loading, period, onPeriodChange, listRange, onListRangeChange, statusFilter, onStatusChange, sourceFilter, onSourceChange,
  groupBy, onGroupByChange, extra, extraLabels, onExtraChange, onClearAll,
}: FinanceFilterBarProps) {
  const isPeriod = FINANCE_PERIOD_SECTIONS.includes(section);
  const isList = FINANCE_LIST_SECTIONS.includes(section);
  const fields = fieldsFor(section);
  const status = STATUS_OPTIONS[section];
  const toOptions = (values: string[]) => values.map(value => ({ value, label: financeLabel(value) }));

  const filters: FilterSelectConfig[] = [];
  const chips: ActiveFilterChip[] = [];
  const addSelect = (id: string, caption: string, ariaLabel: string, value: string, values: string[], onChange: (value: string) => void) => {
    filters.push({ id, label: caption, ariaLabel, value, placeholder: `Tất cả ${caption.toLowerCase()}`, options: toOptions(values), onChange });
    if (value) chips.push({ id, label: `${caption}: ${financeLabel(value)}`, onRemove: () => onChange('') });
  };
  if (status) addSelect('status', status.caption, status.ariaLabel, statusFilter, status.values, onStatusChange);
  if (section === 'transactions') addSelect('source', 'Nguồn', 'Lọc theo nguồn', sourceFilter, SOURCE_VALUES, onSourceChange);
  for (const field of fields.selects) {
    addSelect(field.key, field.label, `Lọc theo ${field.label.toLowerCase()}`, extra[field.key] ?? '', field.values, value => onExtraChange(field.key, value));
  }
  const addInputChips = () => {
    for (const field of fields.inputs) {
      const value = extra[field.key] ?? '';
      if (value) chips.push({ id: field.key, label: `${field.label}: ${field.type === 'number' ? `#${value}` : value}`, onRemove: () => onExtraChange(field.key, '') });
    }
  };
  addInputChips();
  const addAmountChip = () => {
    if (fields.amount) {
      const min = extra.minAmount ?? '';
      const max = extra.maxAmount ?? '';
      if ((min || max) && !financeAmountProblem(extra)) {
        const money = (value: string) => `${Number(value).toLocaleString('vi-VN')} đ`;
        chips.push({
          id: 'amount',
          label: `Số tiền: ${min && max ? `${money(min)} – ${money(max)}` : min ? `từ ${money(min)}` : `đến ${money(max)}`}`,
          onRemove: () => { onExtraChange('minAmount', ''); onExtraChange('maxAmount', ''); },
        });
      }
    }
  };
  addAmountChip();
  const userId = fields.user ? extra[fields.user.key] ?? '' : '';
  const addUserChip = () => {
    if (fields.user && userId) {
      const userField = fields.user;
      chips.push({ id: userField.key, label: `${userField.label}: ${extraLabels[userField.key] ?? `#${userId}`}`, onRemove: () => onExtraChange(userField.key, '') });
    }
  };
  addUserChip();

  const referenceFilter = fields.amount ? filters.find(filter => filter.id === 'referenceType') : undefined;
  const extraFields = isList ? <>
    {fields.user && <FinanceUserPicker key={`${section}:${userId}`} label={fields.user.label} selectedId={userId} selectedLabel={extraLabels[fields.user.key]}
      onSelect={(id, label) => onExtraChange(fields.user!.key, id, label)} onClear={() => onExtraChange(fields.user!.key, '')} />}
    {referenceFilter && <FilterSelectField filter={referenceFilter} />}
    {fields.inputs.map(field => <FilterInput key={`${section}:${field.key}`} label={field.label} type={field.type} maxLength={field.maxLength}
      value={extra[field.key] ?? ''} onCommit={value => onExtraChange(field.key, value)} />)}
    {fields.amount && <AmountField key={`${section}:amount`} min={extra.minAmount ?? ''} max={extra.maxAmount ?? ''} onCommit={(key, value) => onExtraChange(key, value)} />}
  </> : undefined;

  return <FilterToolbar
    filters={filters.filter(filter => filter !== referenceFilter)}
    extraFields={extraFields}
    sort={section === 'reports' ? { value: groupBy, label: 'Nhóm báo cáo', ariaLabel: 'Nhóm báo cáo', options: GROUP_BY_OPTIONS, onChange: onGroupByChange } : undefined}
    timeRange={isPeriod ? {
      label: 'Khoảng thời gian', value: period, defaultValue: FINANCE_DEFAULT_PERIOD,
      onChange: onPeriodChange, onReset: () => onPeriodChange(FINANCE_DEFAULT_PERIOD), disabled: loading,
    } : isList ? {
      label: 'Khoảng thời gian', value: listRange, defaultValue: null,
      onChange: onListRangeChange, onReset: () => onListRangeChange(null), disabled: loading,
    } : undefined}
    activeChips={chips}
    onClearAll={onClearAll}
  />;
}
