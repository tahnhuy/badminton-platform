import { readFileSync, readdirSync } from 'fs';
import path from 'path';
import venueSources from '../data/facility-photo-sources.json';
import { FACILITY_AMENITIES, type FacilityAmenity } from '../../schema/facilities';

/**
 * Photos, amenities and house rules of seeded facilities (plan 20 F6). Deterministic: the same facility
 * index always gets the same values, so a re-seed produces the same demo.
 *
 * Photos are the licensed Pexels set in `assets/facility-photos` (see its ATTRIBUTION.md). Landscape photos
 * come first in the rotation so a cover is never a tall portrait.
 */
const PHOTO_DIR = path.join(__dirname, '..', 'assets', 'facility-photos');

interface SeedPhoto { name: string; buffer: Buffer; landscape: boolean }
let pool: SeedPhoto[] | null = null;

function photoPool(): SeedPhoto[] {
  if (pool) return pool;
  pool = readdirSync(PHOTO_DIR).filter(name => name.endsWith('.jpg')).sort((a, b) => a.localeCompare(b)).map(name => {
    const buffer = readFileSync(path.join(PHOTO_DIR, name));
    return { name, buffer, landscape: isLandscapeJpeg(buffer) };
  });
  if (pool.length < 5) throw new Error(`Seed needs at least 5 facility photos in ${PHOTO_DIR}`);
  return pool;
}

/** Width > height from the JPEG SOF marker (no image library needed for a flag). */
function isLandscapeJpeg(buffer: Buffer): boolean {
  for (let offset = 2; offset < buffer.length - 9;) {
    if (buffer[offset] !== 0xff) { offset++; continue; }
    const marker = buffer[offset + 1];
    const length = buffer.readUInt16BE(offset + 2);
    if (marker >= 0xc0 && marker <= 0xc3) return buffer.readUInt16BE(offset + 7) > buffer.readUInt16BE(offset + 5);
    offset += 2 + length;
  }
  return true;
}

/** 3–5 photos for the facility at `index`: a landscape cover, then the next photos of the pool. */
export function seedFacilityPhotos(index: number, count = 3 + (index % 3)): { buffer: Buffer; mimetype: string }[] {
  const photos = photoPool();
  const covers = photos.filter(photo => photo.landscape);
  const cover = covers[index % covers.length];
  const rest = photos.filter(photo => photo !== cover);
  const start = (index * 3) % rest.length;
  const picked = [cover, ...Array.from({ length: count - 1 }, (_, offset) => rest[(start + offset) % rest.length])];
  return picked.map(photo => ({ buffer: photo.buffer, mimetype: 'image/jpeg' }));
}

/** Match real venue photos by stable Google place ID, never by import/database order.
 * Where fewer than three source photos are available, retain licensed demo illustrations
 * as supplementary photos to satisfy the existing upload policy. See venue-photos/README.md.
 */
export function seedImportedFacilityPhotos(placeId: string | null, index: number): { buffer: Buffer; mimetype: string }[] {
  const source = venueSources.find(venue => venue.placeId === placeId);
  if (!source?.photos.length) return seedFacilityPhotos(index);
  const photos = source.photos.map(photo => ({
    buffer: readFileSync(path.join(PHOTO_DIR, '..', 'venue-photos', photo.file)),
    mimetype: 'image/jpeg',
  }));
  return [...photos, ...seedFacilityPhotos(index, 3).slice(0, Math.max(0, 3 - photos.length))];
}

/** 3–7 amenities from the catalogue, in catalogue order; most venues have parking and restrooms. */
export function seedFacilityAmenities(index: number): FacilityAmenity[] {
  const always: FacilityAmenity[] = ['PARKING', 'RESTROOM'];
  const optional = FACILITY_AMENITIES.filter(code => !always.includes(code));
  const extra = optional.filter((_, at) => ((index + 1) * (at + 3)) % 4 !== 0).slice(0, 1 + (index % 5));
  return FACILITY_AMENITIES.filter(code => always.includes(code) || extra.includes(code));
}

const RULES = [
  'Mang giày thể thao đế mềm, không mang giày đế đen vào sân.\nVui lòng có mặt trước giờ đặt 10 phút để nhận sân.',
  'Hủy trước 2 giờ để được hoàn tiền theo chính sách của SmashPro.\nKhông hút thuốc và không mang đồ ăn vào khu vực sân.',
  'Giữ vệ sinh chung, bỏ rác đúng nơi quy định.\nTrẻ em dưới 12 tuổi cần có người lớn đi kèm.',
];

/** House rules for two venues out of three; the third keeps none (rules are optional). */
export function seedFacilityRules(index: number): string | null {
  return index % 3 === 2 ? null : RULES[index % RULES.length];
}
