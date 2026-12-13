import { useEffect, useState } from 'react';
import { ImagePlus, Play, Video, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useVideoPolicy, validateVideoSelection, validateVideoMetadata, type VideoPolicy } from '@/shared/hooks/use-video-policy';
import { cn } from '@/shared/utils/cn';
import { PrivateVideo, type VideoMedia } from './PrivateVideo';

const IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const isVideoFile = (file: File) => file.type === 'video/mp4' || file.name.toLowerCase().endsWith('.mp4');

function partitionIncomingMedia(incoming: File[], videoEnabled: boolean): { images: File[]; videos: File[]; error?: string } {
  const images: File[] = [];
  const videos: File[] = [];
  for (const file of incoming) {
    if (IMAGE_MIME_TYPES.has(file.type)) images.push(file);
    else if (isVideoFile(file)) videos.push(file);
    else {
      return {
        images,
        videos,
        error: videoEnabled
          ? 'Chỉ hỗ trợ ảnh JPEG, PNG, WebP (tối đa 5MB) hoặc video MP4.'
          : 'Chọn ảnh JPEG, PNG hoặc WebP, mỗi ảnh tối đa 5MB.',
      };
    }
  }
  return { images, videos };
}

function validateIncomingImages(incoming: File[], currentCount: number, keptCount: number, maxLabel: string): string | null {
  if (!incoming.length) return null;
  if (keptCount + currentCount + incoming.length > 4) return maxLabel;
  if (incoming.some(file => file.size > 5 * 1024 * 1024)) return 'Chọn ảnh JPEG, PNG hoặc WebP, mỗi ảnh tối đa 5MB.';
  return null;
}

function mixedMediaError(
  allowMixed: boolean,
  incomingImagesCount: number,
  incomingVideosCount: number,
  existingImagesCount: number,
  existingVideosCount: number,
): string | null {
  if (allowMixed) return null;
  if (incomingImagesCount > 0 && incomingVideosCount > 0) return 'Mỗi tin nhắn chỉ đính kèm ảnh hoặc video, không gửi kết hợp.';
  if (incomingImagesCount > 0 && existingVideosCount > 0) return 'Bỏ video đang chọn trước khi thêm ảnh.';
  if (incomingVideosCount > 0 && existingImagesCount > 0) return 'Bỏ ảnh đang chọn trước khi thêm video.';
  return null;
}

function mediaHintText(policy: VideoPolicy | undefined, allowMixed: boolean): string {
  if (!policy) return 'Tối đa 4 ảnh JPEG/PNG/WebP, mỗi ảnh ≤ 5 MB.';
  if (!policy.enabled) return 'Tối đa 4 ảnh JPEG/PNG/WebP (≤ 5 MB/ảnh). Admin đang tạm tắt gửi video.';
  const joiner = allowMixed ? 'và' : 'hoặc';
  return `Tối đa 4 ảnh (≤ 5 MB/ảnh) ${joiner} ${policy.maxCount} video MP4 H.264 (≤ ${policy.maxMb} MB, ${policy.maxMinutes} phút/video).`;
}

function MediaFileInput({ label, videoEnabled, disabled, onSelect }: {
  label: string; videoEnabled: boolean; disabled: boolean; onSelect: (files: File[]) => void;
}) {
  return <input
    aria-label={label}
    type="file"
    accept={videoEnabled ? 'image/jpeg,image/png,image/webp,video/mp4,.mp4' : 'image/jpeg,image/png,image/webp'}
    multiple
    disabled={disabled}
    className="absolute inset-0 cursor-pointer opacity-0 disabled:cursor-not-allowed"
    onChange={event => {
      const selected = Array.from(event.target.files ?? []);
      event.target.value = '';
      onSelect(selected);
    }}
  />;
}

export function MediaPicker({
  images, onImagesChange, keptImageCount = 0,
  videos, onVideosChange, keptVideoCount = 0,
  onError, onSelected, compact = false, iconOnly = false, allowMixed = true, maxTotalMedia,
}: {
  images: File[]; onImagesChange: (files: File[]) => void; keptImageCount?: number;
  videos: File[]; onVideosChange: (files: File[]) => void; keptVideoCount?: number;
  onError: (message: string) => void; onSelected?: () => void; compact?: boolean; iconOnly?: boolean; allowMixed?: boolean; maxTotalMedia?: number;
}) {
  const policy = useVideoPolicy();
  const [checking, setChecking] = useState(false);
  const videoEnabled = Boolean(policy.data?.enabled);

  const validateVideos = async (incomingVideos: File[]): Promise<string | null> => {
    if (!incomingVideos.length) return null;
    if (!videoEnabled || !policy.data) return 'Admin đang tạm tắt gửi video.';
    const selectionError = validateVideoSelection([...videos, ...incomingVideos], policy.data, keptVideoCount);
    if (selectionError) return selectionError;
    setChecking(true);
    try {
      return await validateVideoMetadata(incomingVideos, policy.data);
    } finally {
      setChecking(false);
    }
  };

  const handleSelect = async (incoming: File[]) => {
    if (!incoming.length) return;
    const { images: incomingImages, videos: incomingVideos, error: kindError } = partitionIncomingMedia(incoming, videoEnabled);
    if (kindError) { onError(kindError); return; }

    const mixError = mixedMediaError(allowMixed, incomingImages.length, incomingVideos.length, keptImageCount + images.length, keptVideoCount + videos.length);
    if (mixError) { onError(mixError); return; }

    const nextTotal = keptImageCount + images.length + keptVideoCount + videos.length + incomingImages.length + incomingVideos.length;
    if (maxTotalMedia !== undefined && nextTotal > maxTotalMedia) {
      onError(`Mỗi tin nhắn chỉ được đính kèm tối đa ${maxTotalMedia} ảnh/video.`);
      return;
    }

    const imgLimitMsg = allowMixed ? 'Mỗi bài viết có tối đa 4 ảnh.' : 'Mỗi tin nhắn có tối đa 4 ảnh.';
    const imgError = validateIncomingImages(incomingImages, images.length, keptImageCount, imgLimitMsg);
    if (imgError) { onError(imgError); return; }

    const vidError = await validateVideos(incomingVideos);
    if (vidError) { onError(vidError); return; }

    if (incomingImages.length) onImagesChange([...images, ...incomingImages]);
    if (incomingVideos.length) onVideosChange([...videos, ...incomingVideos]);
    onError('');
    onSelected?.();
  };

  const triggerSelect = (selected: File[]) => { void handleSelect(selected); };

  if (iconOnly) {
    const label = videoEnabled ? 'Gửi ảnh hoặc video' : 'Gửi ảnh';
    return <label
      title={label}
      className="relative inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-foreground hover:bg-accent has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50"
    >
      <ImagePlus aria-hidden="true" className="size-5" />
      <MediaFileInput label={label} videoEnabled={videoEnabled} disabled={checking} onSelect={triggerSelect} />
    </label>;
  }

  const labelClass = compact
    ? 'relative flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-md px-3 text-sm font-medium hover:bg-accent has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50'
    : 'relative inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-semibold hover:bg-accent has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50';
  const buttonText = compact ? (videoEnabled ? 'Ảnh / Video' : 'Ảnh') : (videoEnabled ? 'Thêm ảnh / video' : 'Thêm ảnh');

  return <div className={compact ? 'flex w-full flex-col gap-1' : 'flex flex-col items-start gap-1.5'}>
    <label className={labelClass}>
      <ImagePlus aria-hidden="true" className={compact ? 'size-4' : 'size-4 text-primary'} />
      {buttonText}
      <MediaFileInput label={videoEnabled ? 'Chọn ảnh hoặc video' : 'Chọn ảnh'} videoEnabled={videoEnabled} disabled={checking} onSelect={triggerSelect} />
    </label>
    {checking && <p role="status" className={compact ? 'px-3 text-xs text-muted-foreground' : 'text-xs text-muted-foreground'}>Đang kiểm tra video…</p>}
    {!compact && <p className="text-xs leading-5 text-muted-foreground">{mediaHintText(policy.data, allowMixed)}</p>}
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

type PreviewItem = { kind: 'IMAGE' | 'VIDEO'; url: string; poster?: string; title: string };

const tileRemoveClass = 'absolute right-1 top-1 flex size-6 items-center justify-center rounded-full bg-card/95 text-foreground shadow-sm hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

function MediaThumbnailTile({
  kind, url, poster, alt, removeLabel, tileClassName, onOpen, onRemove,
}: {
  kind: 'IMAGE' | 'VIDEO'; url: string; poster?: string; alt: string; removeLabel: string;
  tileClassName: string; onOpen: () => void; onRemove: () => void;
}) {
  return <div className={cn('relative shrink-0 overflow-hidden rounded-lg border border-border bg-muted', tileClassName)}>
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Xem trước ${alt}`}
      className="group relative block size-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {kind === 'IMAGE'
        ? <img src={url} alt={alt} className="size-full object-cover transition-transform group-hover:scale-105" />
        : poster
          ? <img src={poster} alt={alt} className="size-full object-cover transition-transform group-hover:scale-105" />
          : <video src={url} muted playsInline preload="metadata" className="size-full object-cover" />}
      {kind === 'VIDEO' && <>
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-foreground/25 transition-colors group-hover:bg-foreground/35">
          <span className="flex size-8 items-center justify-center rounded-full bg-card/90 text-foreground shadow-sm">
            <Play aria-hidden="true" className="ml-0.5 size-4 fill-current" />
          </span>
        </span>
        <span className="pointer-events-none absolute bottom-1 left-1 rounded bg-foreground/70 px-1.5 py-0.5 text-2xs font-semibold leading-none text-background">Video</span>
      </>}
    </button>
    <button type="button" className={tileRemoveClass} aria-label={removeLabel} title={removeLabel} onClick={onRemove}>
      <X aria-hidden="true" className="size-3.5" />
    </button>
  </div>;
}

export function MediaPreviewStrip({
  keptImages = [], onRemoveKeptImage,
  images = [], imagePreviewUrls, onRemoveImage,
  keptVideos = [], onRemoveKeptVideo,
  videos = [], onRemoveVideo,
  tileClassName = 'size-24',
  footerText,
}: {
  keptImages?: { id: number; url: string }[]; onRemoveKeptImage?: (id: number) => void;
  images?: File[]; imagePreviewUrls?: string[]; onRemoveImage?: (index: number) => void;
  keptVideos?: VideoMedia[]; onRemoveKeptVideo?: (id: number) => void;
  videos?: File[]; onRemoveVideo?: (index: number) => void;
  tileClassName?: string;
  footerText?: string;
}) {
  const [ownImageUrls, setOwnImageUrls] = useState<string[]>([]);
  const [videoUrls, setVideoUrls] = useState<string[]>([]);
  const [activePreview, setActivePreview] = useState<PreviewItem | null>(null);

  useEffect(() => {
    if (imagePreviewUrls) return;
    const next = images.map(file => URL.createObjectURL(file));
    setOwnImageUrls(next);
    return () => next.forEach(url => URL.revokeObjectURL(url));
  }, [images, imagePreviewUrls]);

  useEffect(() => {
    const next = videos.map(file => URL.createObjectURL(file));
    setVideoUrls(next);
    return () => next.forEach(url => URL.revokeObjectURL(url));
  }, [videos]);

  const resolvedImageUrls = imagePreviewUrls ?? ownImageUrls;
  const hasAny = keptImages.length > 0 || images.length > 0 || keptVideos.length > 0 || videos.length > 0;
  if (!hasAny) return null;

  return <>
    <div className="flex flex-wrap items-center gap-2">
      {keptImages.map((image, index) => <MediaThumbnailTile
        key={`kept-img-${image.id}`}
        kind="IMAGE"
        url={image.url}
        alt={`Ảnh đã đăng ${index + 1}`}
        removeLabel="Bỏ ảnh đã đăng"
        tileClassName={tileClassName}
        onOpen={() => setActivePreview({ kind: 'IMAGE', url: image.url, title: `Ảnh đã đăng ${index + 1}` })}
        onRemove={() => onRemoveKeptImage?.(image.id)}
      />)}
      {resolvedImageUrls.map((url, index) => <MediaThumbnailTile
        key={`img-${url}`}
        kind="IMAGE"
        url={url}
        alt={images[index]?.name ?? `Ảnh ${index + 1}`}
        removeLabel={`Bỏ ảnh ${images[index]?.name ?? index + 1}`}
        tileClassName={tileClassName}
        onOpen={() => setActivePreview({ kind: 'IMAGE', url, title: images[index]?.name ?? `Ảnh ${index + 1}` })}
        onRemove={() => onRemoveImage?.(index)}
      />)}
      {keptVideos.map((video, index) => <MediaThumbnailTile
        key={`kept-vid-${video.id}`}
        kind="VIDEO"
        url={video.url}
        poster={video.posterUrl}
        alt={`Video đã đăng ${index + 1}`}
        removeLabel={`Bỏ video đã đăng ${index + 1}`}
        tileClassName={tileClassName}
        onOpen={() => setActivePreview({ kind: 'VIDEO', url: video.url, poster: video.posterUrl, title: `Video đã đăng ${index + 1}` })}
        onRemove={() => onRemoveKeptVideo?.(video.id)}
      />)}
      {videoUrls.map((url, index) => <MediaThumbnailTile
        key={`vid-${url}`}
        kind="VIDEO"
        url={url}
        alt={videos[index]?.name ?? `Video ${index + 1}`}
        removeLabel={`Bỏ video ${index + 1}`}
        tileClassName={tileClassName}
        onOpen={() => setActivePreview({ kind: 'VIDEO', url, title: videos[index]?.name ?? `Video ${index + 1}` })}
        onRemove={() => onRemoveVideo?.(index)}
      />)}
      {footerText && <p className="text-xs text-muted-foreground">{footerText}</p>}
    </div>
    {activePreview && <Dialog open onOpenChange={open => { if (!open) setActivePreview(null); }}>
      <DialogContent overlayClassName="z-150" className="z-150 max-w-2xl p-4 sm:p-5" aria-describedby={undefined}>
        <DialogTitle className="truncate pr-8 text-base">{activePreview.title}</DialogTitle>
        <div className="mt-2 flex items-center justify-center overflow-hidden rounded-lg bg-muted">
          {activePreview.kind === 'IMAGE'
            ? <img src={activePreview.url} alt={activePreview.title} className="max-h-[75dvh] w-full object-contain" />
            : <PrivateVideo src={activePreview.url} poster={activePreview.poster} label={activePreview.title} />}
        </div>
      </DialogContent>
    </Dialog>}
  </>;
}
