import { AuthorizedImage } from '@/components/common/AuthorizedImage';
import { CourtNumberArt } from '@/components/common/court-number-art';
import { ShuttlecockIcon } from '@/components/common/shuttlecock-icon';
import type { PostCard } from '@/features/social/types';

/** The fallback is deliberately an illustration, never an invented photo of the venue. */
export function DiscoveryThumbnail({ post }: { post: PostCard }) {
  const video = post.videos?.[0];
  const image = [...post.images].sort((a, b) => a.position - b.position)[0];
  return <div className="relative h-24 min-w-0 overflow-hidden rounded-lg bg-accent md:row-span-2 md:h-full md:min-h-36 [&_[role=status]]:h-full [&_[role=status]]:min-h-0 [&_[role=status]]:gap-1 [&_[role=status]]:p-2 [&_[role=status]]:text-xs">
    {video?.posterUrl ? <><AuthorizedImage src={video.posterUrl} alt="Video buổi chơi" /><span className="absolute bottom-2 right-2 rounded-md bg-card px-2 py-1 text-xs font-semibold text-foreground">▶ Video</span></> : image ? <AuthorizedImage key={image.url} src={image.url} alt={`Ảnh buổi chơi ${post.title || 'cùng bạn mới'}`} />
      : <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center text-primary-foreground">
        <CourtNumberArt label="" className="absolute inset-0 size-full rounded-none" />
        <span className="relative flex size-16 -rotate-12 items-center justify-center rounded-full border border-primary-foreground/20 bg-primary-foreground/10 backdrop-blur-sm"><ShuttlecockIcon size={44} /></span>
      </div>}
  </div>;
}
