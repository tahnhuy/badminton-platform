import { useEffect, useState } from 'react';
import { ImagePlus, Video, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useVideoPolicy, validateVideoSelection, validateVideoMetadata } from '@/shared/hooks/use-video-policy';
import { PrivateVideo, type VideoMedia } from './PrivateVideo';

const IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const isVideoFile = (file: File) => file.type === 'video/mp4' || file.name.toLowerCase().endsWith('.mp4');

export function MediaPicker({
  images, onImagesChange, keptImageCount = 0,
  videos, onVideosChange, keptVideoCount = 0,
  onError, onSelected,
}: {
  images: File[]; onImagesChange: (files: File[]) => void; keptImageCount?: number;
  videos: File[]; onVideosChange: (files: File[]) => void; keptVideoCount?: number;
  onError: (message: string) => void; onSelected?: () => void;
}) {
  const policy = useVideoPolicy();
  const [checking, setChecking] = useState(false);
  const videoEnabled = Boolean(policy.data?.enabled);

  const handleSelect = async (incoming: File[]) => {
    if (!incoming.length) return;
    const incomingImages: File[] = [];
    const incomingVideos: File[] = [];
    for (const file of incoming) {
      if (IMAGE_MIME_TYPES.has(file.type)) incomingImages.push(file);
      else if (isVideoFile(file)) incomingVideos.push(file);
      else {
        onError(videoEnabled
          ? 'Chỉ hỗ trợ ảnh JPEG, PNG, WebP (tối đa 5MB) hoặc video MP4.'
          : 'Chọn ảnh JPEG, PNG hoặc WebP, mỗi ảnh tối đa 5MB.');
        return;
      }
    }

    if (incomingImages.length) {
      if (keptImageCount + images.length + incomingImages.length > 4) {
        onError('Mỗi bài viết có tối đa 4 ảnh.');
        return;
      }
      if (incomingImages.some(file => file.size > 5 * 1024 * 1024)) {
        onError('Chọn ảnh JPEG, PNG hoặc WebP, mỗi ảnh tối đa 5MB.');
        return;
      }
    }

    if (incomingVideos.length) {
      if (!videoEnabled || !policy.data) {
        onError('Admin đang tạm tắt gửi video.');
        return;
      }
      const message = validateVideoSelection([...videos, ...incomingVideos], policy.data, keptVideoCount);
      if (message) { onError(message); return; }
      setChecking(true);
      try {
        const metaError = await validateVideoMetadata(incomingVideos, policy.data);
        if (metaError) { onError(metaError); return; }
      } finally {
        setChecking(false);
      }
    }

    if (incomingImages.length) onImagesChange([...images, ...incomingImages]);
    if (incomingVideos.length) onVideosChange([...videos, ...incomingVideos]);
    onError('');
    onSelected?.();
  };

  return <div className="flex flex-col items-start gap-1.5">
    <label className="relative inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-semibold hover:bg-accent has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50">
      <ImagePlus aria-hidden="true" className="size-4 text-primary" />
      {videoEnabled ? 'Thêm ảnh / video' : 'Thêm ảnh'}
      <input
        aria-label={videoEnabled ? 'Chọn ảnh hoặc video' : 'Chọn ảnh'}
        type="file"
        accept={videoEnabled ? 'image/jpeg,image/png,image/webp,video/mp4,.mp4' : 'image/jpeg,image/png,image/webp'}
        multiple
        disabled={checking}
        className="absolute inset-0 cursor-pointer opacity-0 disabled:cursor-not-allowed"
        onChange={event => {
          const selected = Array.from(event.target.files ?? []);
          event.target.value = '';
          void handleSelect(selected);
        }}
      />
    </label>
    {checking && <p role="status" className="text-xs text-muted-foreground">Đang kiểm tra video…</p>}
    <p className="text-xs leading-5 text-muted-foreground">
      {policy.data
        ? policy.data.enabled
          ? `Tối đa 4 ảnh (≤ 5 MB/ảnh) và ${policy.data.maxCount} video MP4 H.264 (≤ ${policy.data.maxMb} MB, ${policy.data.maxMinutes} phút/video).`
          : 'Tối đa 4 ảnh JPEG/PNG/WebP (≤ 5 MB/ảnh). Admin đang tạm tắt gửi video.'
        : 'Tối đa 4 ảnh JPEG/PNG/WebP, mỗi ảnh ≤ 5 MB.'}
    </p>
  </div>;
}

export function VideoAttachments({ files, onChange, kept = [], onKeepChange, blocked = false, onError, previewOnly = false }: {
  files: File[]; onChange: (files: File[]) => void; kept?: VideoMedia[]; onKeepChange?: (items: VideoMedia[]) => void;
  blocked?: boolean; onError: (message: string) => void; previewOnly?: boolean;
}) {
  const policy = useVideoPolicy();
  const [checking, setChecking] = useState(false);

  const [urls, setUrls] = useState<string[]>([]);
  useEffect(() => { const next = files.map(file => URL.createObjectURL(file)); setUrls(next); return () => next.forEach(url => URL.revokeObjectURL(url)); }, [files]);
  return <div className="flex max-h-64 min-w-0 flex-col gap-3 overflow-y-auto [&_video]:max-h-40">
    {kept.map((video, index) => <div key={video.id} className="flex min-w-0 flex-col gap-1"><PrivateVideo src={video.url} poster={video.posterUrl} label={`Video đã đăng ${index + 1}`} /><Button type="button" variant="outline" disabled={checking} onClick={() => onKeepChange?.(kept.filter(v => v.id !== video.id))}><X aria-hidden="true" />Bỏ video đã đăng {index + 1}</Button></div>)}
    {urls.map((url, index) => <div key={url} className="flex min-w-0 flex-col gap-1"><PrivateVideo src={url} label={`Xem trước ${files[index]?.name}`} /><Button type="button" variant="outline" disabled={checking} onClick={() => onChange(files.filter((_, i) => i !== index))}><X aria-hidden="true" />Bỏ video {index + 1}</Button></div>)}
    {!previewOnly && <VideoPicker files={files} onChange={onChange} keptCount={kept.length} onCheckingChange={setChecking} blocked={blocked} onError={onError} />}
    {!previewOnly && <p className="text-xs text-muted-foreground">{policy.data ? policy.data.enabled ? `MP4 H.264 · tối đa ${policy.data.maxCount} video, ${policy.data.maxMb} MB và ${policy.data.maxMinutes} phút/video. Chọn ảnh hoặc video.` : 'Admin đang tạm tắt gửi video. Video đã gửi vẫn xem được.' : 'Chưa tải được cấu hình video.'}</p>}
  </div>;
}

export function VideoPicker({ files, onChange, keptCount = 0, blocked = false, onError, compact = false, onSelected, onCheckingChange }: {
  files: File[]; onChange: (files: File[]) => void; keptCount?: number; blocked?: boolean;
  onError: (message: string) => void; compact?: boolean; onSelected?: () => void; onCheckingChange?: (checking: boolean) => void;
}) {
  const policy = useVideoPolicy();
  const [checking, setChecking] = useState(false);
  return <>
    {policy.data?.enabled && <label className={compact ? "relative flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-md px-3 text-sm hover:bg-accent has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring" : "relative inline-flex min-h-11 cursor-pointer items-center gap-2 self-start rounded-lg border border-border px-4 text-sm font-semibold hover:bg-accent has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"}><Video aria-hidden="true" className="size-4" />{compact ? 'Video' : 'Thêm video'}<input aria-label="Chọn video" type="file" accept="video/mp4,.mp4" multiple disabled={blocked || checking} className="absolute inset-0 cursor-pointer opacity-0 disabled:cursor-not-allowed" onChange={async event => {
      const incoming = Array.from(event.target.files ?? []); event.target.value = '';
      const message = validateVideoSelection([...files, ...incoming], policy.data, keptCount);
      if (message) { onError(message); return; }
      if (!incoming.length || !policy.data) return;
      setChecking(true); onCheckingChange?.(true);
      try {
        const error = await validateVideoMetadata(incoming, policy.data);
        if (error) { onError(error); return; }
        onChange([...files, ...incoming]); onSelected?.();
      } finally { setChecking(false); onCheckingChange?.(false); }
    }} /></label>}
    {compact && policy.data?.enabled && <p className="px-3 pb-2 text-xs text-muted-foreground">Tối đa {policy.data.maxCount} video/lần · {policy.data.maxMinutes} phút/video · {policy.data.maxMb} MB/video.</p>}
    {checking && <p role="status" className="text-xs text-muted-foreground">Đang kiểm tra video…</p>}
  </>;
}
