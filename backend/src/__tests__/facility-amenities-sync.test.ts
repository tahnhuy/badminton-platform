import { readFileSync } from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';
import { FACILITY_AMENITIES } from '../db/schema/facilities';

/** Plan 20: the frontend catalogue (labels/icons) must list exactly the backend amenity codes. */
const frontend = readFileSync(path.resolve(__dirname, '../../../frontend/src/shared/constants/facility-amenities.ts'), 'utf8');

describe('facility amenity catalogue sync', () => {
  it('frontend lists the same amenity codes in the same order', () => {
    const codes = [...frontend.matchAll(/code: '([A-Z_]+)'/g)].map(match => match[1]);
    expect(codes).toEqual([...FACILITY_AMENITIES]);
  });
});
