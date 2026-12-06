/** Facility photo set helpers (plan 20), used with `ImageSetField`. */
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/** A photo of the set: one already stored (kept by id) or a file picked in this form. */
export type ImageSetItem =
  | { key: string; kind: 'existing'; id: number; url: string; thumbUrl: string }
  | { key: string; kind: 'new'; file: File; previewUrl: string };

/** Stored photos as items of the field (first = cover). */
export function existingImageItems(images: { id: number; url: string; thumbUrl: string }[]): ImageSetItem[] {
  return images.map(image => ({ key: `existing-${image.id}`, kind: 'existing', ...image }));
}

/**
 * Multipart parts of a set: the new files in upload order and the final order (kept photos by id, new ones
 * by their upload index). The first entry is the cover.
 */
export function imageSetParts(items: ImageSetItem[]) {
  const files: File[] = [];
  const order = items.map(item => {
    if (item.kind === 'existing') return { keepImageId: item.id };
    files.push(item.file);
    return { newIndex: files.length - 1 };
  });
  return { files, order };
}
