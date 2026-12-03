import { Clock3, ExternalLink, MapPin, Tag } from 'lucide-react';
import { amenityOf } from '@/shared/constants/facility-amenities';
import { cn } from '@/shared/utils/cn';
import { formatCurrency, formatTimeRange, timeToMinutes } from '../../utils/booking';

const SECTION = 'flex min-w-0 scroll-mt-32 flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6';

export function AmenitiesSection({ amenities }: { amenities: string[] }) {
  const items = amenities.flatMap(code => amenityOf(code) ?? []);
  return <section id="tien-ich" aria-labelledby="tien-ich-title" className={SECTION}>
    <h2 id="tien-ich-title" className="text-lg font-bold">Tiện ích</h2>
    {items.length
      ? <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">{items.map(({ code, label, Icon }) => <li key={code} className="flex items-center gap-2.5 rounded-lg bg-soft p-3 text-sm ring-1 ring-border">
        <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-success-bg text-primary"><Icon className="size-4.5" /></span>{label}
      </li>)}</ul>
      : <p className="text-sm text-muted-foreground">Cơ sở chưa cập nhật tiện ích.</p>}
  </section>;
}

export function RulesSection({ rules }: { rules: string | null }) {
  return <section id="quy-dinh" aria-labelledby="quy-dinh-title" className={SECTION}>
    <h2 id="quy-dinh-title" className="text-lg font-bold">Quy định và lưu ý</h2>
    {rules ? <p className="whitespace-pre-line text-sm leading-7">{rules}</p> : <p className="text-sm text-muted-foreground">Cơ sở chưa có quy định riêng. Vui lòng liên hệ hotline nếu cần.</p>}
  </section>;
}

export function LocationSection({ address }: { address: string }) {
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  return <section id="vi-tri" aria-labelledby="vi-tri-title" className={SECTION}>
    <h2 id="vi-tri-title" className="text-lg font-bold">Vị trí</h2>
    <p className="flex items-start gap-2 text-sm"><MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />{address}</p>
    <a href={maps} target="_blank" rel="noreferrer" className="inline-flex min-h-11 w-fit items-center gap-1.5 rounded-lg text-sm font-semibold text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring">
      Mở Google Maps<ExternalLink aria-hidden="true" className="size-4" /><span className="sr-only"> (mở trong tab mới)</span>
    </a>
  </section>;
}

export function HoursCard({ openingTime, closingTime, nowMinutes }: { openingTime: string; closingTime: string; nowMinutes: number }) {
  const open = nowMinutes >= timeToMinutes(openingTime) && nowMinutes < timeToMinutes(closingTime);
  return <section aria-labelledby="gio-mo-cua-title" className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
    <div className="flex items-center justify-between gap-2">
      <h2 id="gio-mo-cua-title" className="flex items-center gap-2 text-base font-bold"><Clock3 aria-hidden="true" className="size-4.5 text-primary" />Giờ hoạt động</h2>
      <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold', open ? 'bg-success-bg text-success' : 'bg-muted text-muted-foreground')}>
        <span aria-hidden="true" className={cn('size-1.5 rounded-full', open ? 'bg-primary' : 'bg-muted-foreground')} />{open ? 'Đang mở cửa' : 'Đã đóng cửa'}
      </span>
    </div>
    <p className="flex items-center justify-between text-sm"><span className="text-muted-foreground">Tất cả các ngày</span><strong className="tabular-nums">{formatTimeRange(openingTime, closingTime)}</strong></p>
  </section>;
}

export function PriceCard({ range }: { range: { min: number; max: number } | null }) {
  return <section aria-labelledby="bang-gia-title" className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-5 shadow-sm">
    <h2 id="bang-gia-title" className="flex items-center gap-2 text-base font-bold"><Tag aria-hidden="true" className="size-4.5 text-primary" />Bảng giá tham khảo</h2>
    {range
      ? <p className="text-xl font-extrabold tracking-tight text-primary">{range.min === range.max ? formatCurrency(range.min) : `${formatCurrency(range.min)} – ${formatCurrency(range.max)}`}<span className="text-sm font-medium text-muted-foreground">/giờ</span></p>
      : <p className="text-sm text-muted-foreground">Cơ sở chưa có bảng giá.</p>}
    <p className="text-xs leading-5 text-muted-foreground">Giá thay đổi theo khung giờ và từng sân; giá chính xác hiện khi chọn giờ đặt.</p>
  </section>;
}
