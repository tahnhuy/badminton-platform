import { useEffect, useRef, useState } from 'react';

export interface VideoMedia { id: number; url: string; posterUrl?: string; durationSeconds?: number | null; position?: number }
/** Native same-origin requests carry the session cookie, including seek and poster reads. */
export function PrivateVideo({ src, poster, label = 'Video đính kèm', fitContent = false }: { src: string; poster?: string; label?: string; fitContent?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const video = ref.current;
    // Restore src after StrictMode's setup/cleanup/setup cycle and after src changes.
    if (video && video.getAttribute('src') !== src) video.src = src;
    return () => { if (video) { video.pause(); video.removeAttribute('src'); video.load(); } };
  }, [src]);
  if (failed) return <p role="status" className="rounded-lg bg-muted p-4 text-sm text-muted-foreground">Video không khả dụng. Hãy tải lại nội dung để thử lại.</p>;
  return <video ref={ref} src={src} poster={poster} controls playsInline preload="metadata" aria-label={label}
    className={fitContent ? 'block max-h-96 max-w-full rounded-2xl object-contain' : 'block max-h-112 w-full min-w-0 rounded-lg bg-muted object-contain'} onError={() => setFailed(true)} />;
}
export function VideoGallery({ videos }: { videos?: VideoMedia[] }) {
  if (!videos?.length) return null;
  return <div className="flex min-w-0 flex-col gap-3">{[...videos].sort((a, b) => (a.position ?? 0) - (b.position ?? 0)).map((video, index) =>
    <PrivateVideo key={video.id} src={video.url} poster={video.posterUrl} label={`Video ${index + 1}`} />)}</div>;
}
