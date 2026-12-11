import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, Gauge, MapPin, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AuthorRow } from '@/features/social/components/SocialUi';
import { playTime } from '@/features/social/utils';
import type { PostCard } from '@/features/social/types';
import type { SkillLevel } from '../types/matchmaking';
import { areaLabel, dong, feeLabel } from '../utils/recruitment-presentation';
import { MatchPostMenu } from './MatchPostMenu';
import { DiscoveryThumbnail } from './DiscoveryThumbnail';

interface CardProps { post: PostCard; skills: SkillLevel[]; onChanged: (post: PostCard) => void; onDeleted: (id: number) => void }

function CardAside({ post, skills, onChanged, onDeleted }: CardProps) {
  const r = post.recruitment!;
  return <aside className="col-span-2 flex min-w-0 flex-col justify-between gap-3 border-t border-border pt-3 md:col-span-1 md:col-start-3 md:row-span-2 md:row-start-1 md:border-l md:border-t-0 md:pl-5 md:pt-0">
    <div className="flex items-start justify-between gap-2"><div className="min-w-0">
      <p className="text-lg font-bold text-primary wrap-anywhere">{r.fees?.model === 'ACTUAL' ? 'Chia thực tế' : dong(r.fees?.baseFee)}</p>
      <p className="mt-0.5 text-xs leading-5 text-muted-foreground">{r.fees?.model === 'ACTUAL' ? r.fees.precollectAmount != null ? `Thu trước ${dong(r.fees.precollectAmount)}/người` : 'Chưa xác định số tiền' : '/ người / buổi'}</p>
      <p className="mt-0.5 text-xs text-muted-foreground">{r.fees?.collectionMethod === 'WALLET' ? 'Thu qua ví' : 'Thu trực tiếp'}</p>
    </div><MatchPostMenu post={post} skills={skills} onChanged={onChanged} onDeleted={onDeleted} /></div>
    <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-2 md:flex-col md:items-stretch">
      <div className="min-w-0 flex-1 [&_button_span]:wrap-anywhere"><AuthorRow person={post.author} subtitle="Chủ buổi chơi" /></div>
      <Button asChild className="min-h-11 shrink-0 md:w-full"><Link to={r.viewerRelation === 'HOST' ? `/matchmaking/requests/${r.requestId}` : `/posts/${post.id}`}>{r.viewerRelation === 'HOST' ? 'Quản lý buổi chơi' : 'Xem lời hẹn'}<ArrowUpRight aria-hidden="true" /></Link></Button>
    </div>
  </aside>;
}

/** Discovery-only presentation. Detail/management retain ModernRecruitmentCard and their existing flow. */
export function DiscoverySessionCard(props: CardProps) {
  const { post } = props; const r = post.recruitment; if (!r) return null;
  const status = r.status === 'CANCELLED' ? 'Đã hủy' : r.ended ? 'Đã ngừng tuyển' : r.recruitmentOpen ? r.status === 'MATCHED' ? 'Đang tuyển bổ sung' : 'Đang tìm người' : 'Đã chốt danh sách';
  return <article aria-label={`Buổi chơi ${post.title || 'cùng bạn mới'}`} className="grid min-w-0 grid-cols-[5rem_minmax(0,1fr)] gap-x-4 gap-y-3 rounded-2xl border border-border bg-card p-4 shadow-sm transition-[border-color,box-shadow] duration-200 hover:border-primary/30 hover:shadow-md motion-reduce:transition-none sm:p-5 md:grid-cols-[8rem_minmax(0,1fr)_13rem] lg:grid-cols-[9rem_minmax(0,1fr)_14rem]">
    <DiscoveryThumbnail post={post} />
    <div className="flex min-w-0 flex-col items-start gap-2">
      <div className="flex flex-wrap gap-1.5"><Badge variant={r.recruitmentOpen ? 'success' : 'neutral'}>{status}</Badge>{!post.publishedAt && <Badge>Chưa công khai</Badge>}</div>
      <h2 className="text-base font-bold leading-6 text-foreground wrap-anywhere lg:text-lg"><Link to={`/posts/${post.id}`} className="rounded-md hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{post.title || 'Buổi chơi cùng bạn mới'}</Link></h2>
      <p className="flex items-start gap-2 text-sm font-medium"><CalendarDays aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" /><span>{playTime(r.startAt, r.durationMinutes)}</span></p>
    </div>
    <div className="col-span-2 flex min-w-0 flex-col gap-2 md:col-span-1 md:col-start-2 md:row-start-2">
      <div className="flex items-start gap-2 text-sm"><MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" /><div className="min-w-0"><p className="font-semibold wrap-anywhere">{r.court?.name || areaLabel(r)}</p><p className="mt-0.5 text-xs leading-5 text-muted-foreground wrap-anywhere">{r.court?.name ? [areaLabel(r), r.court.address].filter(Boolean).join(' · ') : r.court?.address || 'Chưa cập nhật sân; có thể hẹn sân sau.'}</p></div></div>
      <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm"><p className="flex items-start gap-2"><Gauge aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />{r.skillRange.min.name} – {r.skillRange.max.name}</p>
        <p className="flex items-start gap-2 font-semibold text-primary"><Users aria-hidden="true" className="mt-0.5 size-4 shrink-0" />{r.recruitmentOpen ? `Còn tuyển ${r.remainingSlots} người` : 'Đã ngừng nhận thêm'}</p></div>
      {post.body && <p className="line-clamp-1 text-sm leading-6 text-muted-foreground wrap-anywhere">{post.body}</p>}
      <span className="sr-only">{r.occupiedCount ?? 0}/{r.recruitmentCount} người đã được nhận · không tính chủ. {feeLabel(r)}</span>
    </div>
    <CardAside {...props} />
  </article>;
}
