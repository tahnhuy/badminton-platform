import { VideoGallery } from '@/components/common/PrivateVideo';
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

function recruitmentCardStatus(r: NonNullable<PostCard['recruitment']>) {
  if (r.status === 'CANCELLED') return 'Đã hủy';
  if (r.ended) return 'Đã ngừng tuyển';
  if (r.recruitmentOpen) return r.status === 'MATCHED' ? 'Đang tuyển bổ sung' : 'Đang tìm người';
  return 'Đã chốt danh sách';
}

export function ModernRecruitmentCard({ post, skills, detail = false, onChanged, onDeleted }: { post: PostCard; skills: SkillLevel[]; detail?: boolean; onChanged: (post: PostCard) => void; onDeleted: (id: number) => void }) {
  const r = post.recruitment; if (!r) return null;
  const status = recruitmentCardStatus(r);
  return <article className="group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow duration-200 hover:shadow-md motion-safe:animate-rise" aria-label={`Buổi chơi ${post.title || 'cùng bạn mới'}`}>
    <div className="h-1 bg-primary/80" />
    <div className="flex flex-col gap-5 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex flex-wrap gap-2"><Badge variant={r.recruitmentOpen ? 'success' : 'neutral'}>{status}</Badge>{!post.publishedAt && <Badge>Chưa công khai</Badge>}</div><MatchPostMenu post={post} skills={skills} onChanged={onChanged} onDeleted={onDeleted} /></div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1"><p className="flex items-start gap-2 text-lg font-bold"><CalendarDays aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />{playTime(r.startAt, r.durationMinutes)}</p>
          <h2 className="mt-2 text-base font-semibold wrap-anywhere">{detail ? post.title || 'Buổi chơi cùng bạn mới' : <Link to={`/posts/${post.id}`} className="rounded-md hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{post.title || 'Buổi chơi cùng bạn mới'}</Link>}</h2>
        </div>
        <div className="max-w-full rounded-lg bg-success-bg px-4 py-3 text-right">
          <p className="text-lg font-bold text-primary">{r.fees?.model === 'ACTUAL' ? 'Chia thực tế' : dong(r.fees?.baseFee)}</p>
          <p className="mt-1 text-xs text-muted-foreground">{r.fees?.model === 'ACTUAL' ? r.fees.precollectAmount != null ? `Thu trước ${dong(r.fees.precollectAmount)}/người` : 'Chưa xác định số tiền' : '/ người / buổi'}</p>
        </div>
      </div>
      <ul className="grid gap-3 rounded-lg bg-soft p-4 text-sm sm:grid-cols-2">
        <li className="flex items-start gap-2 sm:col-span-2"><MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" /><div><p className="font-semibold">{r.court?.name || areaLabel(r)}</p><p className="mt-1 text-xs text-muted-foreground">{r.court?.name ? [areaLabel(r), r.court.address].filter(Boolean).join(' · ') : r.court?.address || 'Chưa cập nhật sân; có thể hẹn sân sau.'}</p></div></li>
        <li className="flex items-start gap-2"><Gauge aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" /><span>{r.skillRange.min.name} – {r.skillRange.max.name}</span></li>
        <li className="flex items-start gap-2"><Users aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" /><span><strong>{r.recruitmentOpen ? `Còn tuyển ${r.remainingSlots} người` : 'Đã ngừng nhận thêm'}</strong><span className="mt-1 block text-xs text-muted-foreground">{r.occupiedCount ?? 0}/{r.recruitmentCount} người đã được nhận · không tính chủ</span></span></li>
      </ul>
      <p className="text-xs leading-5 text-muted-foreground">{r.fees?.model === 'ACTUAL' ? 'Quyết toán theo thực chi sau buổi. ' : ''}{r.fees?.collectionMethod === 'WALLET' ? 'Người chơi chủ động thanh toán bằng ví; chốt danh sách không tự trừ tiền.' : 'Chủ tự thu trực tiếp; có thể chủ động trả ví.'}</p>
      {post.body && <p className={detail ? 'whitespace-pre-wrap text-sm leading-7 wrap-anywhere' : 'line-clamp-2 text-sm leading-6 text-muted-foreground'}>{post.body}</p>}
      {detail && <VideoGallery videos={post.videos} />}
      {detail && !!post.images.length && <div className="grid grid-cols-2 gap-2">{[...post.images].sort((a, b) => a.position - b.position).map((image, i) => <div key={image.id} className="overflow-hidden rounded-lg"><AuthorizedImage src={image.url} alt={`Ảnh buổi chơi ${i + 1}`} expandable /></div>)}</div>}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4"><AuthorRow person={post.author} subtitle="Chủ buổi chơi" />{!detail && <Button asChild className="min-h-11"><Link to={r.viewerRelation === 'HOST' ? `/matchmaking/requests/${r.requestId}` : `/posts/${post.id}`}>{r.viewerRelation === 'HOST' ? 'Quản lý buổi chơi' : 'Xem lời hẹn'}<ArrowUpRight aria-hidden="true" /></Link></Button>}</div>
      <span className="sr-only">{feeLabel(r)}</span>
    </div>
  </article>;
}
