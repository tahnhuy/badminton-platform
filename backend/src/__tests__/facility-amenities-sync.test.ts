import { readFileSync } from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';
import { FACILITY_AMENITIES, FACILITY_IMAGE_MAX, FACILITY_IMAGE_MIN } from '../db/schema/facilities';

/** Plan 20: the frontend catalogue (labels/icons) must list exactly the backend amenity codes and photo limits. */
const frontend = readFileSync(path.resolve(__dirname, '../../../frontend/src/shared/constants/facility-amenities.ts'), 'utf8');

describe('facility amenity catalogue sync', () => {
  it('frontend lists the same amenity codes in the same order', () => {
    const codes = [...frontend.matchAll(/code: '([A-Z_]+)'/g)].map(match => match[1]);
    expect(codes).toEqual([...FACILITY_AMENITIES]);
  });
  it('frontend uses the same photo limits', () => {
    expect(frontend).toContain(`FACILITY_IMAGE_MIN = ${FACILITY_IMAGE_MIN};`);
    expect(frontend).toContain(`FACILITY_IMAGE_MAX = ${FACILITY_IMAGE_MAX};`);
  });
});
