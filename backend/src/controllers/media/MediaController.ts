import { parseByteRange } from '../../shared/video/byte-range';
import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { NotFoundError, UnauthorizedError } from '../../errors/AppError';
import { privateMediaService, PrivateMediaServiceImpl } from '../../services/media/PrivateMediaService';

export const mediaIdParamSchema = z.object({
  id: z.coerce.number().int().positive().max(Number.MAX_SAFE_INTEGER),
});

function contentDisposition(kind: string, originalName: string | null): string {
  if (kind === 'IMAGE' || kind === 'VIDEO') return 'inline';
  const safe = (originalName ?? 'file').replace(/[^\w.\- ]+/g, '_').slice(0, 255) || 'file';
  return `attachment; filename="${safe}"; filename*=UTF-8''${encodeURIComponent(originalName ?? 'file')}`;
}

export class MediaController {
  constructor(private readonly service: PrivateMediaServiceImpl = privateMediaService) {}

  private async resolvePoster(
    file: NonNullable<Awaited<ReturnType<PrivateMediaServiceImpl['openForDownload']>>>,
    isPoster: boolean,
  ) {
    if (!isPoster) return file;
    file.stream.destroy();
    if (!file.media.posterStorageKey) throw new NotFoundError('Media not found', 'MEDIA_NOT_FOUND');
    const poster = await this.service.storage.openRead(file.media.posterStorageKey);
    if (!poster) throw new NotFoundError('Media not found', 'MEDIA_NOT_FOUND');
    return { ...poster, media: { ...file.media, kind: 'IMAGE' as const, mimeType: 'image/jpeg' } };
  }

  private async openRangeStream(
    file: NonNullable<Awaited<ReturnType<PrivateMediaServiceImpl['openForDownload']>>>,
    range: { start: number; end: number } | undefined,
    res: Response,
  ) {
    if (!range) return file.stream;
    file.stream.destroy();
    const portion = await this.service.storage.openRead(file.media.storageKey, range);
    if (!portion) throw new NotFoundError('Media not found', 'MEDIA_NOT_FOUND');
    res.setHeader('Content-Range', `bytes ${range.start}-${range.end}/${file.size}`);
    return portion.stream;
  }

  // GET /api/v1/media/:id (Social Tech Design §7.4). Missing or unauthorized: 404 MEDIA_NOT_FOUND.
  download = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) throw new UnauthorizedError('Authentication required', 'AUTH_SESSION_INVALID');
      const { id } = req.params as unknown as z.infer<typeof mediaIdParamSchema>;
      const opened = await this.service.openForDownload(id, { id: req.user.id, role: req.user.role });
      if (!opened) throw new NotFoundError('Media not found', 'MEDIA_NOT_FOUND');
      const file = await this.resolvePoster(opened, req.path.endsWith('/poster'));
      const isVideo = file.media.kind === 'VIDEO';
      const range = isVideo && req.method !== 'HEAD' ? parseByteRange(req.headers.range, file.size) : undefined;
      if (isVideo) res.setHeader('Accept-Ranges', 'bytes');
      if (range === null) {
        file.stream.destroy();
        res.setHeader('Content-Range', `bytes */${file.size}`);
        res.setHeader('Cache-Control', 'private, no-store');
        res.status(416).end();
        return;
      }
      const stream = await this.openRangeStream(file, range, res);
      res.status(range ? 206 : 200);
      res.setHeader('Content-Type', file.media.mimeType);
      res.setHeader('Content-Length', String(range ? range.end - range.start + 1 : file.size));
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Content-Disposition', contentDisposition(file.media.kind, file.media.originalName));
      res.setHeader('Cache-Control', 'private, no-store');
      stream.on('error', streamError => {
        stream.destroy();
        if (!res.headersSent) next(streamError);
        else res.destroy(streamError);
      });
      res.once('close', () => stream.destroy());
      if (req.method === 'HEAD') { stream.destroy(); res.end(); } else stream.pipe(res);
    } catch (err) {
      next(err);
    }
  };
}

export const mediaController = new MediaController();
