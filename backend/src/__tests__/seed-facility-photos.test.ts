import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import sources from '../db/seed/data/facility-photo-sources.json';
import places from '../db/seed/data/badminton-places.json';
import { seedFacilityPhotos, seedImportedFacilityPhotos } from '../db/seed/lib/facility-photos';

const assetDir = path.join(__dirname, '../db/seed/assets/venue-photos');
const digest = (buffer: Buffer) => createHash('sha256').update(buffer).digest('hex');

describe('venue seed photos', () => {
  it('covers every importable place with explicit photo provenance or a missing-photo note', () => {
    const importable = places.filter(place => place.openingHours.length > 0);
    expect(sources.map(source => source.placeId).sort()).toEqual(importable.map(place => place.placeId).sort());
    expect(new Set(sources.map(source => source.placeId)).size).toBe(sources.length);
    for (const source of sources) {
      expect(source.photos.length > 0 || ('note' in source && Boolean(source.note))).toBe(true);
      for (const photo of source.photos) {
        expect(photo.file).toMatch(/^[A-Za-z0-9_-]+\.jpg$/);
        expect(new URL(photo.sourcePage).protocol).toBe('https:');
        expect(new URL(photo.sourceImage).protocol).toBe('https:');
      }
    }
    expect(readdirSync(assetDir).filter(file => file.endsWith('.jpg')).sort())
      .toEqual(sources.flatMap(source => source.photos.map(photo => photo.file)).sort());
  });

  it('decodes every asset and keeps a venue cover stable when import order changes', async () => {
    for (const source of sources) {
      const first = seedImportedFacilityPhotos(source.placeId, 0);
      const reordered = seedImportedFacilityPhotos(source.placeId, 123);
      expect(first.length).toBeGreaterThanOrEqual(3);
      expect(first.length).toBeLessThanOrEqual(5);
      if (!source.photos.length) continue;
      expect(digest(first[0].buffer)).toBe(digest(reordered[0].buffer));
      expect(first.slice(0, source.photos.length).map(photo => digest(photo.buffer)))
        .toEqual(source.photos.map(photo => digest(readFileSync(path.join(assetDir, photo.file)))));
      for (const photo of source.photos) {
        const metadata = await sharp(path.join(assetDir, photo.file)).metadata();
        expect(metadata.format).toBe('jpeg');
        expect(metadata.width).toBeGreaterThanOrEqual(300);
        expect(metadata.height).toBeGreaterThanOrEqual(180);
        expect(Math.max(metadata.width!, metadata.height!)).toBeLessThanOrEqual(1200);
      }
    }
  });

  it('retains the licensed fallback for fictional or unknown venues', () => {
    expect(seedImportedFacilityPhotos(null, 4)).toEqual(seedFacilityPhotos(4));
    expect(seedImportedFacilityPhotos('unknown-place', 2)).toEqual(seedFacilityPhotos(2));
  });
});
