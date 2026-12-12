import type { Locator, Request } from '@playwright/test';

/** Plan 20: reads a multipart request built by the app (`payload` JSON + `images` files). */
export function multipartParts(request: Request): { payload: unknown; images: number; videos: number } {
  const raw = request.postDataBuffer()?.toString('latin1') ?? '';
  const match = /name="payload"\r\n\r\n([\s\S]*?)\r\n--/.exec(raw);
  const payload = match ? JSON.parse(Buffer.from(match[1], 'latin1').toString('utf8')) : undefined;
  return { payload, videos: (raw.match(/name="videos"; filename=/g) ?? []).length, images: (raw.match(/name="images"; filename=/g) ?? []).length };
}

export const PHOTO_FIXTURE = 'e2e/profile-live/fixtures/avatar.png';

/** Picks `count` photos in an ImageSetField (its hidden file input) inside `scope`. */
export async function pickPhotos(scope: Locator, count = 3): Promise<void> {
  await scope.locator('input[type="file"]').setInputFiles(Array.from({ length: count }, () => PHOTO_FIXTURE));
}
