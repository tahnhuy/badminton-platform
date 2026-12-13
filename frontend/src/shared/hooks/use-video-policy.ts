import { useQuery } from '@tanstack/react-query';
import { httpClient } from '@/shared/api/http-client';
export interface VideoPolicy { enabled: boolean; maxMb: number; maxCount: number; maxMinutes: number }
export const VIDEO_POLICY_KEY = ['video-policy'] as const;
export function useVideoPolicy() {
  return useQuery({ queryKey: VIDEO_POLICY_KEY,
    queryFn: async () => (await httpClient<{ data: VideoPolicy }>('/api/v1/media/video-settings')).data,
    staleTime: 0, refetchOnWindowFocus: 'always', refetchInterval: 60_000, retry: false,
  });
}
export function validateVideoSelection(files: File[], policy: VideoPolicy | undefined, existingCount = 0): string | null {
  if (!policy?.enabled) return 'Chức năng gửi video đang tắt hoặc chưa tải được cấu hình.';
  if (files.length + existingCount > policy.maxCount) return `Tối đa ${policy.maxCount} video mỗi lần gửi.`;
  if (files.some(file => file.type !== 'video/mp4' || file.size > policy.maxMb * 1024 * 1024 || !file.size)) return `Chọn MP4 H.264, mỗi video tối đa ${policy.maxMb} MB.`;
  return null;
}

interface Mp4Box { size: number; type: string; header: number }
async function readMp4Box(file: File, offset: number, end: number): Promise<Mp4Box | null> {
  const bytes = await file.slice(offset, Math.min(offset + 16, end)).arrayBuffer();
  const view = new DataView(bytes);
  let size = view.getUint32(0);
  const type = String.fromCharCode(...new Uint8Array(bytes, 4, 4));
  let header = 8;
  if (size === 1) {
    if (bytes.byteLength < 16) return null;
    size = Number(view.getBigUint64(8)); header = 16;
  } else if (size === 0) size = end - offset;
  if (!Number.isSafeInteger(size) || size < header || offset + size > end) return null;
  return { size, type, header };
}

async function readMp4TrackCodec(file: File, offset: number, { size, header }: Mp4Box): Promise<string | null> {
  if (size < header + 8) return null;
  const entries = new DataView(await file.slice(offset + header, offset + header + 8).arrayBuffer()).getUint32(4);
  if (entries !== 1 || size < header + 24) return null;
  const entry = new Uint8Array(await file.slice(offset + header + 12, offset + header + 16).arrayBuffer());
  return String.fromCharCode(...entry);
}

// Inspect MP4 sample descriptions without reading the (potentially large) media payload.
async function hasSupportedMp4Tracks(file: File): Promise<boolean> {
  let videoTracks = 0;
  let audioTracks = 0;
  let boxes = 0;
  const containers = new Set(['moov', 'trak', 'mdia', 'minf', 'stbl']);
  const inspectTrack = async (offset: number, box: Mp4Box): Promise<boolean> => {
    const codec = await readMp4TrackCodec(file, offset, box);
    if (codec === 'avc1' || codec === 'avc3') videoTracks++;
    else if (codec === 'mp4a') audioTracks++;
    else return false;
    return true;
  };
  const walk = async (start: number, end: number, depth: number): Promise<boolean> => {
    if (depth > 8) return false;
    let offset = start;
    while (offset < end) {
      if (++boxes > 10_000 || end - offset < 8) return false;
      const box = await readMp4Box(file, offset, end);
      if (!box) return false;
      const { size, type, header } = box;
      if (containers.has(type) && !await walk(offset + header, offset + size, depth + 1)) return false;
      if (type === 'stsd' && !await inspectTrack(offset, box)) return false;
      offset += size;
    }
    return true;
  };
  try { return await walk(0, file.size, 0) && videoTracks === 1 && audioTracks <= 1; }
  catch { return false; }
}

/** Read local metadata before accepting a video; the server remains authoritative. */
export async function validateVideoMetadata(files: File[], policy: VideoPolicy): Promise<string | null> {
  for (const file of files) {
    if (!await hasSupportedMp4Tracks(file)) return `Video “${file.name}” không hợp lệ. Chọn MP4 H.264 với âm thanh AAC hoặc không có âm thanh.`;
    const duration = await new Promise<number | null>(resolve => {
      const video = document.createElement('video');
      const url = URL.createObjectURL(file);
      const finish = (value: number | null) => {
        clearTimeout(timer); video.onloadedmetadata = null; video.onerror = null;
        video.removeAttribute('src'); video.load(); URL.revokeObjectURL(url); resolve(value);
      };
      const timer = window.setTimeout(() => finish(null), 15_000);
      video.preload = 'metadata';
      video.onloadedmetadata = () => finish(video.duration);
      video.onerror = () => finish(null);
      video.src = url;
    });
    if (duration === null || !Number.isFinite(duration) || duration <= 0) return `Không đọc được video “${file.name}”. Hãy chọn video MP4 H.264 hợp lệ.`;
    if (duration > policy.maxMinutes * 60) return `Video “${file.name}” vượt quá ${policy.maxMinutes} phút. Hãy chọn video ngắn hơn.`;
  }
  return null;
}
