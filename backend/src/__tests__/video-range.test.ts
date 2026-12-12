import { describe, expect, it } from 'vitest';
import { parseByteRange } from '../shared/video/byte-range';

describe('video single byte ranges', () => {
  it.each([
    ['bytes=0-9', { start: 0, end: 9 }], ['bytes=90-', { start: 90, end: 99 }],
    ['bytes=-10', { start: 90, end: 99 }], ['bytes=90-999', { start: 90, end: 99 }],
    ['bytes=-200', { start: 0, end: 99 }],
  ])('parses %s', (header, expected) => expect(parseByteRange(header as string, 100)).toEqual(expected));
  it.each(['bytes=100-', 'bytes=9-1', 'bytes=-0', 'bytes=-', 'bytes=0-1,4-5', 'items=1-2', 'bytes=9007199254740992-'])('rejects %s', header => {
    expect(parseByteRange(header, 100)).toBeNull();
  });
  it('allows an absent range and rejects every range for an empty file', () => {
    expect(parseByteRange(undefined, 100)).toBeUndefined();
    expect(parseByteRange('bytes=0-', 0)).toBeNull();
  });
});
