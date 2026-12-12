import { useEffect, useState } from 'react';
import { Video, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useVideoPolicy, validateVideoSelection, validateVideoMetadata } from '@/shared/hooks/use-video-policy';
import { PrivateVideo, type VideoMedia } from './PrivateVideo';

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
