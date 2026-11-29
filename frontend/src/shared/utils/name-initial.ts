/**
 * Default avatar letter for a display name: the first character of the given name
 * (the last word, as used in Vietnamese), e.g. "Nguyen Nhat Huy" → "H".
 */
export function nameInitial(name: string | null | undefined): string {
  const words = (name ?? '').trim().split(/\s+/).filter(Boolean);
  const givenName = words.at(-1);
  const initial = givenName ? Array.from(givenName)[0] : undefined;
  return initial ? initial.toLocaleUpperCase('vi-VN') : '?';
}
