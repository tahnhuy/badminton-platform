import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, Gauge, MapPin, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AuthorizedImage } from '@/components/common/AuthorizedImage';
import { AuthorRow } from '@/features/social/components/SocialUi';
import { playTime } from '@/features/social/utils';
import type { PostCard } from '@/features/social/types';
import type { SkillLevel } from '../types/matchmaking';
import { areaLabel, feeLabel, dong } from '../utils/recruitment-presentation';
import { MatchPostMenu } from './MatchPostMenu';

export function ModernRecruitmentCard({ post, skills, detail = false, onChanged, onDeleted }: { post: PostCard; skills: SkillLevel[]; detail?: boolean; onChanged: (post: PostCard) => void; onDeleted: (id: number) => void }) {
  const r = post.recruitment; if (!r) return null;
  const status = r.status === 'CANCELLED' ? 'Đã hủy' : r.ended ? 'Đã ngừng tuyển' : r.recruitmentOpen ? r.status === 'MATCHED' ? 'Đang tuyển bổ sung' : 'Đang tìm người' : 'Đã chốt danh sách';
  return <article className="group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow duration-200 hover:shadow-md motion-safe:animate-rise" aria-label={`Buổi chơi ${post.title || 'cùng bạn mới'}`}>
    <div className="h-1 bg-primary/80" />
    <div className="flex flex-col gap-5 p-5 sm:p-6"><div className="flex flex-wrap items-center justify-between gap-3"><div className="flex flex-wrap gap-2"><Badge variant={r.recruitmentOpen ? 'success' : 'neutral'}>{status}</Badge>{!post.publishedAt && <Badge>Chưa công khai</Badge>}</div><MatchPostMenu post={post} skills={skills} onChanged={onChanged} onDeleted={onDeleted} /></div>
      <div className="flex flex-wrap items-start justify-between gap-4"><div className="min-w-0 flex-1"><h2 className="text-xl font-bold tracking-tight wrap-anywhere">{detail ? post.title || 'Buổi chơi cùng bạn mới' : <Link to={`/posts/${post.id}`} className="rounded-md hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{post.title || 'Buổi chơi cùng bạn mới'}</Link>}</h2><p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground"><MapPin aria-hidden="true" className="size-4 shrink-0 text-primary" />{areaLabel(r)}</p></div><div className="rounded-lg bg-success-bg px-4 py-3 text-right"><p className="text-lg font-bold text-primary">{r.fees?.model === 'ACTUAL' ? 'Chia thực tế' : dong(r.fees?.baseFee)}</p><p className="mt-1 text-xs text-muted-foreground">{r.fees?.model === 'ACTUAL' ? 'Theo chi phí của buổi' : '/ người / buổi'}</p></div></div>
      <ul className="grid gap-3 rounded-lg bg-soft p-4 text-sm sm:grid-cols-2"><li className="flex items-start gap-2"><CalendarDays aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />{playTime(r.startAt, r.durationMinutes)}</li><li className="flex items-start gap-2"><Gauge aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />{r.skillRange.min.name} – {r.skillRange.max.name}</li><li className="flex items-start gap-2"><Users aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" /><span><strong>{r.occupiedCount ?? 0}/{r.recruitmentCount} người đã được nhận</strong>{r.recruitmentOpen && <span className="mt-1 block text-xs text-muted-foreground">Còn tuyển {r.remainingSlots} người · không tính chủ</span>}</span></li><li className="flex items-start gap-2"><MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" /><span>{r.court?.name || (r.court?.address ? 'Sân tự nhập' : 'Chưa cập nhật sân')}{r.court?.address && <span className="mt-1 block text-xs text-muted-foreground">{r.court.address}</span>}</span></li></ul>
      {r.fees?.model === 'ACTUAL' && r.fees.precollectAmount != null && <p className="rounded-lg bg-soft p-3 text-sm">Thu trước dự kiến <strong>{dong(r.fees.precollectAmount)}/người</strong>; quyết toán theo thực chi sau buổi.</p>}
      <p className="text-xs text-muted-foreground">{r.fees?.collectionMethod === 'WALLET' ? 'Thu qua ví khi chủ chốt, theo mức người chơi đã xác nhận.' : 'Chủ tự thu trực tiếp; người chơi có thể chủ động trả ví.'}</p>
      {r.fees?.surchargeMax && Number(r.fees.surchargeMax) > 0 && <p className="text-xs text-muted-foreground">Có thể phụ thu tối đa {dong(r.fees.surchargeMax)}/người: {r.fees.surchargeCondition}.</p>}
      {post.body && <p className={detail ? 'whitespace-pre-wrap text-sm leading-7 wrap-anywhere' : 'line-clamp-2 text-sm leading-6 text-muted-foreground'}>{post.body}</p>}
      {detail && !!post.images.length && <div className="grid grid-cols-2 gap-2">{[...post.images].sort((a, b) => a.position - b.position).map((image, i) => <div key={image.id} className="overflow-hidden rounded-lg"><AuthorizedImage src={image.url} alt={`Ảnh buổi chơi ${i + 1}`} expandable /></div>)}</div>}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4"><AuthorRow person={post.author} subtitle="Chủ buổi chơi" />{!detail && <Button asChild className="min-h-11"><Link to={r.viewerRelation === 'HOST' ? `/matchmaking/requests/${r.requestId}` : `/posts/${post.id}`}>{r.viewerRelation === 'HOST' ? 'Quản lý buổi chơi' : 'Xem lời hẹn'}<ArrowUpRight aria-hidden="true" /></Link></Button>}</div>
      <span className="sr-only">{feeLabel(r)}</span>
    </div>
  </article>;
}
