import { createWriteStream } from 'fs';
import { pipeline, Transform } from 'stream';
import multer from 'multer';
import { randomUUID } from 'crypto';
import path from 'path';
import { mkdir, readFile, unlink } from 'fs/promises';
import type { Request, Response, NextFunction } from 'express';
import { env } from '../shared/config/env';
import { AppError } from '../errors/AppError';
import { videoConfig } from '../shared/config/video-config';
import { prepareVideo } from '../shared/video/prepare-video';
import type { PreparedVideo } from '../contracts/PrivateMediaService';

const prepared = new WeakMap<Request, PreparedVideo[]>();
export const uploadedVideos = (req: Request): PreparedVideo[] => prepared.get(req) ?? [];

type MediaKind = 'social' | 'messaging';
type VideoPolicy = Awaited<ReturnType<typeof videoConfig.get>>;

function maxBytesForField(fieldname: string, policyMaxMb: number): number {
  const mb = fieldname === 'videos' ? policyMaxMb : fieldname === 'images' ? 5 : 10;
  return mb * 1024 * 1024;
}

function createBoundedStorage(tmp: string, tempFiles: string[], policyMaxMb: number): multer.StorageEngine {
  return {
    _handleFile: (_request, file, cb) => {
      const filename = randomUUID();
      const filePath = path.join(tmp, filename);
      tempFiles.push(filePath);
      const maxBytes = maxBytesForField(file.fieldname, policyMaxMb);
      let received = 0;
      const limit = new Transform({
        transform(chunk: Buffer, _encoding, callback) {
          received += chunk.length;
          callback(received > maxBytes ? new multer.MulterError('LIMIT_FILE_SIZE', file.fieldname) : null, chunk);
        },
      });
      pipeline(file.stream, limit, createWriteStream(filePath, { flags: 'wx', mode: 0o600 }), error => {
        cb(error ?? null, { destination: tmp, filename, path: filePath, size: received });
      });
    },
    _removeFile: (_request, file, cb) => {
      unlink(file.path).then(() => cb(null), error => cb(error.code === 'ENOENT' ? null : error));
    },
  };
}

function createContentMediaParser(kind: MediaKind, tmp: string, tempFiles: string[], policy: VideoPolicy) {
  let selectedGroup: string | undefined;
  let videoCount = 0;
  const fieldsSpec = [
    { name: 'images', maxCount: 4 },
    { name: 'videos', maxCount: 4 },
    ...(kind === 'messaging' ? [{ name: 'file', maxCount: 1 }] : []),
  ];
  return multer({
    storage: createBoundedStorage(tmp, tempFiles, policy.maxMb),
    limits: { fileSize: Math.max(10, policy.maxMb) * 1024 * 1024, files: 9, fields: 1, parts: 10, fieldSize: 64 * 1024, fieldNameSize: 100 },
    fileFilter: (_req, file, cb) => {
      if (file.fieldname === 'videos' && !policy.enabled) {
        return cb(new AppError('MEDIA_VIDEO_DISABLED', 403, 'Admin đang tạm tắt gửi video.'));
      }
      const group = file.fieldname === 'file' ? 'file' : 'media';
      if (kind === 'messaging' && selectedGroup && selectedGroup !== group) {
        return cb(new AppError('MESSAGING_ATTACHMENT_MIXED', 400, 'Không thể gửi đồng thời ảnh/video và tệp tài liệu.'));
      }
      selectedGroup = group;
      if (file.fieldname === 'videos' && ++videoCount > policy.maxCount) {
        return cb(new AppError('MEDIA_VIDEO_LIMIT', 400, `Tối đa ${policy.maxCount} video mỗi lần gửi.`));
      }
      cb(null, true);
    },
  }).fields(fieldsSpec);
}

function sizeErrorCode(kind: MediaKind, fieldname: string): string {
  if (kind === 'social') return 'SOCIAL_IMAGE_INVALID';
  return fieldname === 'images' ? 'MESSAGING_IMAGE_INVALID' : 'MESSAGING_FILE_INVALID';
}

function mapMulterErrorCode(kind: MediaKind, error: multer.MulterError): string {
  const isSize = error.code === 'LIMIT_FILE_SIZE';
  if (error.field === 'videos') return isSize ? 'MEDIA_VIDEO_INVALID' : 'MEDIA_VIDEO_LIMIT';
  if (kind === 'social') return isSize ? 'SOCIAL_IMAGE_INVALID' : 'SOCIAL_IMAGE_LIMIT';
  if (!isSize) return 'MESSAGING_ATTACHMENT_LIMIT';
  return error.field === 'images' ? 'MESSAGING_IMAGE_INVALID' : 'MESSAGING_FILE_INVALID';
}

async function loadUploadedBuffers(kind: MediaKind, files: Express.Multer.File[]): Promise<void> {
  for (const file of files) {
    const max = file.fieldname === 'images' ? 5 : 10;
    if (file.size > max * 1024 * 1024) {
      throw new AppError(sizeErrorCode(kind, file.fieldname), 400, `Tệp vượt giới hạn ${max} MB.`);
    }
    file.buffer = await readFile(file.path);
  }
}

/** Videos stream to a private tmp file; small legacy attachments retain buffer contracts. */
export function parseContentMedia(kind: MediaKind) {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.is('multipart/form-data')) return next();
    const tempFiles: string[] = [];
    const clean = async () => {
      await Promise.all(tempFiles.flatMap(file => [file, `${file}.mp4`, `${file}.jpg`]).map(file => unlink(file).catch(() => {})));
    };
    try {
      const policy = await videoConfig.get();
      const tmp = path.join(env.PRIVATE_UPLOADS_DIR, 'tmp');
      await mkdir(tmp, { recursive: true, mode: 0o700 });
      const parser = createContentMediaParser(kind, tmp, tempFiles, policy);
      // finish/close handles success, service error and client disconnect. The finally
      // path handles a disconnect that happens while multer/probe is still running.
      let closed = false;
      res.once('close', () => { closed = true; clean().catch(() => {}); });
      await new Promise<void>((resolve, reject) => parser(req, res, err => (err ? reject(err) : resolve())));

      const fields = (req.files ?? {}) as Record<string, Express.Multer.File[]>;
      const videos = fields.videos ?? [];
      const images = fields.images ?? [];
      const files = fields.file ?? [];
      if (kind === 'messaging' && (videos.length > 0 || images.length > 0) && files.length > 0) {
        throw new AppError('MESSAGING_ATTACHMENT_MIXED', 400, 'Không thể gửi đồng thời ảnh/video và tệp tài liệu trong một tin nhắn.');
      }
      if (Object.keys(req.body ?? {}).some(key => key !== 'payload')) {
        throw new AppError('VALIDATION_FAILED', 400, 'Dữ liệu tải lên không hợp lệ.');
      }
      await loadUploadedBuffers(kind, [...images, ...files]);
      if (videos.length) {
        await videoConfig.assertAllowed(videos.length);
        const results: PreparedVideo[] = [];
        for (const file of videos) results.push(await prepareVideo(file.path, file.mimetype, policy));
        prepared.set(req, results);
      }
      if (closed || req.aborted) { await clean(); return; }
      next();
    } catch (error) {
      await clean();
      if (error instanceof multer.MulterError) {
        return next(new AppError(mapMulterErrorCode(kind, error), 400, 'Tệp tải lên vượt dung lượng hoặc số lượng cho phép.'));
      }
      next(error);
    }
  };
}
