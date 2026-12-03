/** Photo pairs as stored in a review (`submittedValues.images`), as displayable URLs (plan 20). */
export function reviewPhotos(values: Record<string, unknown>): { url: string; thumbUrl: string }[] {
  const list = Array.isArray(values.images) ? values.images : [];
  return list.flatMap(item => {
    const pair = item as { mediaId?: unknown; thumbMediaId?: unknown };
    return typeof pair.mediaId === 'number' && typeof pair.thumbMediaId === 'number'
      ? [{ url: `/api/v1/media/${pair.mediaId}`, thumbUrl: `/api/v1/media/${pair.thumbMediaId}` }] : [];
  });
}
