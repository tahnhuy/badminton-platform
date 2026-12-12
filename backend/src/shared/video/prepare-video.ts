import type { PreparedVideo } from '../../contracts/PrivateMediaService';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { createHash } from 'crypto';
import { createReadStream } from 'fs';
import { open, stat } from 'fs/promises';
import { AppError } from '../../errors/AppError';
import type { VideoPolicy } from '../config/video-config';

const run = promisify(execFile);

export async function hashFile(path: string): Promise<string> {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(path)) hash.update(chunk);
  return hash.digest('hex');
}

// CPU admission only, not persistent business state. One process per app instance;
// requests beyond the bounded queue fail instead of spawning unlimited ffmpeg processes.
let queued = 0;
let tail = Promise.resolve();
async function serial<T>(work: () => Promise<T>): Promise<T> {
  if (queued >= 4) throw new AppError('MEDIA_VIDEO_BUSY', 503, 'Hệ thống đang xử lý video, vui lòng thử lại.');
  queued++;
  const previous = tail;
  let release!: () => void;
  tail = new Promise<void>(resolve => { release = resolve; });
  try { await previous; return await work(); } finally { queued--; release(); }
}
export async function prepareVideo(path: string, mime: string, policy: VideoPolicy): Promise<PreparedVideo> {
  return serial(async () => {
    const invalid = () => new AppError('MEDIA_VIDEO_INVALID', 400, `Chọn MP4 H.264 (âm thanh AAC), tối đa ${policy.maxMb} MB và ${policy.maxMinutes} phút/video.`);
    const size = (await stat(path)).size;
    if (mime !== 'video/mp4' || !size || size > policy.maxMb * 1024 * 1024) throw invalid();
    const handle = await open(path, 'r');
    const header = Buffer.alloc(12);
    try { await handle.read(header, 0, 12, 0); } finally { await handle.close(); }
    if (header.toString('ascii', 4, 8) !== 'ftyp' || header.toString('ascii', 8, 12) === 'qt  ') throw invalid();
    try {
      const { stdout } = await run(process.env.FFPROBE_PATH || 'ffprobe', [
        '-v', 'error', '-protocol_whitelist', 'file,pipe', '-f', 'mov', '-show_streams', '-show_format', '-of', 'json', path,
      ], { timeout: 30000, maxBuffer: 256 * 1024 });
      const probe = JSON.parse(stdout);
      const streams = probe.streams as { codec_type: string; codec_name: string; width?: number; height?: number; duration?: string; pix_fmt?: string }[];
      const video = streams.filter(s => s.codec_type === 'video');
      const audio = streams.filter(s => s.codec_type === 'audio');
      const duration = Math.max(Number(probe.format?.duration), ...streams.map(s => Number(s.duration) || 0));
      const width = video[0]?.width ?? 0; const height = video[0]?.height ?? 0;
      if (video.length !== 1 || video[0].codec_name !== 'h264' || !['yuv420p', 'yuvj420p'].includes(video[0].pix_fmt ?? '')
        || audio.length > 1 || audio.some(s => s.codec_name !== 'aac')
        || streams.some(s => !['audio', 'video'].includes(s.codec_type))
        || !Number.isFinite(duration) || duration <= 0 || duration > policy.maxMinutes * 60
        || width <= 0 || height <= 0 || width * height > 16_000_000) throw invalid();
      const output = `${path}.mp4`; const poster = `${path}.jpg`;
      // Stream-copy strips metadata and places moov first without re-encoding video.
      await run(process.env.FFMPEG_PATH || 'ffmpeg', [
        '-nostdin', '-v', 'error', '-xerror', '-threads', '1', '-protocol_whitelist', 'file,pipe', '-f', 'mov', '-i', path,
        '-map', '0:v:0', '-map', '0:a:0?', '-c', 'copy', '-map_metadata', '-1', '-map_metadata:s', '-1', '-map_chapters', '-1', '-movflags', '+faststart', '-y', output,
      ], { timeout: 90000, maxBuffer: 256 * 1024 });
      await run(process.env.FFMPEG_PATH || 'ffmpeg', [
        '-nostdin', '-v', 'error', '-threads', '1', '-filter_threads', '1', '-protocol_whitelist', 'file,pipe', '-f', 'mov', '-i', output,
        '-frames:v', '1', '-vf', 'scale=640:640:force_original_aspect_ratio=decrease', '-threads', '1', '-map_metadata', '-1', '-y', poster,
      ], { timeout: 30000, maxBuffer: 256 * 1024 });
      const finalSize = (await stat(output)).size;
      if (!finalSize || finalSize > policy.maxMb * 1024 * 1024) throw invalid();
      return { path: output, posterPath: poster, byteSize: finalSize, sha256: await hashFile(output), sourceHash: await hashFile(path), durationSeconds: Math.ceil(duration), width, height };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') throw new AppError('MEDIA_VIDEO_UNAVAILABLE', 503, 'Chức năng video chưa sẵn sàng trên máy chủ.');
      if (error instanceof AppError) throw error;
      throw invalid();
    }
  });
}
