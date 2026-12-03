import multer from 'multer';
import type { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/AppError';
import { MEDIA_IMAGE_MAX_BYTES, MEDIA_IMAGE_MAX_COUNT } from '../validation/media-images';

// Multipart parsing for private images (Social Tech Design §7.4): memory storage,
// 5 MB per image, at most 4 images, bounded parts. Mounted by SOC-03 / MSG-04 routes.
export interface PrivateImageUploadOptions {
  /** Most files accepted; defaults to MEDIA_IMAGE_MAX_COUNT (4, posts and messages). */
  maxCount?: number;
  /** Message when there are too many files. */
  limitMessage?: string;
  /** Message for an invalid or oversized file. */
  invalidMessage?: string;
}

export function parsePrivateImages(field: string, invalidImageCode: string, payloadField = 'payload', countLimitCode = invalidImageCode, options: PrivateImageUploadOptions = {}) {
  const maxCount = options.maxCount ?? MEDIA_IMAGE_MAX_COUNT;
  const limitMessage = options.limitMessage ?? 'Tối đa 4 ảnh cho mỗi bài viết.';
  const invalidMessage = options.invalidMessage ?? 'Ảnh phải là JPEG, PNG hoặc WebP, tối đa 5 MB mỗi ảnh và tối đa 4 ảnh.';
  const parse = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: MEDIA_IMAGE_MAX_BYTES,
      files: maxCount,
      fields: 1,
      parts: maxCount + 1,
      fieldNameSize: 100,
      fieldSize: 64 * 1024,
    },
  }).fields([{ name: field, maxCount }]);
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.is('multipart/form-data')) return next();
    parse(req, res, error => {
      if (error) {
        // More than 4 images (Social Tech Design §9: SOCIAL_IMAGE_LIMIT) vs an invalid file.
        const { code, field: errorField } = error as { code?: string; field?: string };
        if (code === 'LIMIT_FILE_COUNT' || (code === 'LIMIT_UNEXPECTED_FILE' && errorField === field)) {
          return next(new AppError(countLimitCode, 400, limitMessage));
        }
        return next(new AppError(invalidImageCode, 400, invalidMessage));
      }
      const body = req.body as Record<string, unknown> | undefined;
      if (body && Object.keys(body).some(key => key !== payloadField)) {
        return next(new AppError('VALIDATION_FAILED', 400, 'Unexpected multipart field'));
      }
      next();
    });
  };
}
