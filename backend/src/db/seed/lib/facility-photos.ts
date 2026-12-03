import sharp from 'sharp';

/**
 * Photos for seeded facilities (plan 20). Temporary until F6 ships the licensed photo set: three solid
 * court-green images per facility so owner creation (3–10 photos required) keeps working.
 */
export async function seedFacilityPhotos(index: number, count = 3): Promise<{ buffer: Buffer; mimetype: string }[]> {
  return Promise.all(Array.from({ length: count }, (_, photo) => sharp({
    create: { width: 1200, height: 800, channels: 3, background: { r: 20 + ((index + photo) * 17) % 40, g: 110 + ((index * 7 + photo * 29) % 60), b: 60 } },
  }).jpeg({ quality: 70 }).toBuffer().then(buffer => ({ buffer, mimetype: 'image/jpeg' }))));
}
