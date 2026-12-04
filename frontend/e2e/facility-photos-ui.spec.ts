import { readFileSync } from 'fs';
import { expect, test, type Page, type Route } from '@playwright/test';
import { account, mockAuthApi } from './auth-ui-mocks';
import { mockOwnerUi, ownedFacility } from './owner-ui-mocks';
import { multipartParts, pickPhotos, PHOTO_FIXTURE } from './multipart-helpers';
import type { Facility } from '../src/features/court-owner/types/owner';

/** Plan 20 F5: Owner photo panel (change needs Admin review; amenities/rules save at once) and the Admin image-change review. */
const png = readFileSync(PHOTO_FIXTURE);
const shown = [1, 2, 3].map(id => ({ id, position: id, url: `/api/v1/media/${id}0`, thumbUrl: `/api/v1/media/${id}1` }));
const media = (page: Page) => page.route('**/api/v1/media/**', route => route.fulfill({ body: png, contentType: 'image/png' }));

async function ownerPage(page: Page, initial: Partial<Facility> = {}) {
  let facility: Facility = { ...ownedFacility(11), images: shown, amenities: ['PARKING'], rules: 'Mang giày.', pendingImageChange: null, lastImageRejection: null, ...initial };
  const writes: { method: string; path: string; body: unknown; images?: number }[] = [];
  await mockOwnerUi(page, {
    '/api/v1/owner/facilities/11': (route: Route) => {
      const method = route.request().method();
      if (method === 'PUT') { const body = route.request().postDataJSON(); writes.push({ method, path: '', body }); facility = { ...facility, ...body, updatedAt: new Date().toISOString() }; }
      return route.fulfill({ json: { data: facility } });
    },
    '/api/v1/owner/facilities/11/image-changes': (route: Route) => {
      const parts = multipartParts(route.request());
      writes.push({ method: 'POST', path: '/image-changes', body: parts.payload, images: parts.images });
      facility = { ...facility, pendingImageChange: { reviewId: 7, submittedAt: '2026-12-03T05:00:00Z', images: shown.slice(0, 3) } };
      return route.fulfill({ status: 201, json: { data: { reviewId: 7 } } });
    },
    '/api/v1/owner/facilities/11/image-changes/pending': (route: Route) => {
      writes.push({ method: route.request().method(), path: '/image-changes/pending', body: null });
      facility = { ...facility, pendingImageChange: null };
      return route.fulfill({ json: { data: { withdrawn: true } } });
    },
    '/api/v1/owner/facilities/11/reviews': (route: Route) => route.fulfill({ json: { data: [], meta: { page: 1, limit: 10, total: 0, totalPages: 0 } } }),
  }, [facility]);
  await media(page);
  await page.goto('/owner/facilities?facilityId=11');
  return { writes };
}

for (const width of [390, 1280]) test(`owner photo panel fits at ${width}px and shows the cover first`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await ownerPage(page);
  const current = page.getByRole('list', { name: 'Ảnh hiện tại' });
  await expect(current.getByRole('listitem')).toHaveCount(3);
  await expect(current.getByRole('listitem').first()).toContainText('Ảnh bìa');
  await expect(page.getByRole('button', { name: 'Đổi ảnh', exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});

test('owner proposes a new photo set, sees it pending and can withdraw it', async ({ page }) => {
  const { writes } = await ownerPage(page);
  await page.getByRole('button', { name: 'Đổi ảnh', exact: true }).click();
  const drawer = page.getByRole('dialog', { name: 'Đổi ảnh cơ sở' });
  await pickPhotos(drawer, 1);
  // The new photo (4th) becomes the cover through its menu.
  await drawer.getByRole('button', { name: 'Thao tác ảnh 4' }).click();
  await page.getByRole('menuitem', { name: 'Đặt làm ảnh bìa' }).click();
  await expect(drawer.getByRole('listitem').first()).toContainText('Ảnh bìa');
  await expect(drawer.getByRole('listitem').first()).toContainText('Mới');
  await drawer.getByRole('button', { name: 'Gửi Admin duyệt' }).click();
  await expect(drawer).toHaveCount(0);
  expect(writes.at(-1)).toEqual({ method: 'POST', path: '/image-changes', body: { order: [{ newIndex: 0 }, { keepImageId: 1 }, { keepImageId: 2 }, { keepImageId: 3 }] }, images: 1 });
  const pending = page.getByRole('region', { name: 'Bộ ảnh chờ duyệt' });
  await expect(pending).toContainText('Bộ ảnh mới đang chờ Admin duyệt');
  await expect(page.getByRole('button', { name: 'Đổi ảnh', exact: true })).toHaveCount(0);
  await pending.getByRole('button', { name: 'Rút đề xuất' }).click();
  await expect(pending).toHaveCount(0);
  expect(writes.at(-1)).toMatchObject({ method: 'DELETE', path: '/image-changes/pending' });
});

test('a proposal below three photos is blocked and a rejection shows its reason', async ({ page }) => {
  const { writes } = await ownerPage(page, { lastImageRejection: { reviewId: 3, reason: 'Ảnh mờ', reviewedAt: '2026-12-02T05:00:00Z' } });
  await expect(page.getByRole('status').filter({ hasText: 'bị từ chối: Ảnh mờ' })).toBeVisible();
  await page.getByRole('button', { name: 'Đổi ảnh', exact: true }).click();
  const drawer = page.getByRole('dialog', { name: 'Đổi ảnh cơ sở' });
  await drawer.getByRole('button', { name: 'Thao tác ảnh 3' }).click();
  await page.getByRole('menuitem', { name: 'Xóa ảnh' }).click();
  await drawer.getByRole('button', { name: 'Gửi Admin duyệt' }).click();
  await expect(drawer.getByRole('alert').filter({ hasText: 'Cần ít nhất 3 ảnh cơ sở.' })).toBeVisible();
  expect(writes).toEqual([]);
});

test('owner saves amenities and rules at once', async ({ page }) => {
  const { writes } = await ownerPage(page);
  await page.getByRole('button', { name: 'Wi-Fi' }).click();
  await page.getByRole('button', { name: 'Chỗ gửi xe' }).click();
  await page.getByLabel('Quy định và lưu ý').fill('  ');
  await page.getByRole('button', { name: 'Lưu tiện ích và quy định' }).click();
  await expect.poll(() => writes.at(-1)).toEqual({ method: 'PUT', path: '', body: { amenities: ['WIFI'], rules: null } });
});

test('admin compares current and proposed photos and approves an image change', async ({ page }) => {
  const commands: { path: string; body: unknown }[] = []; let status = 'PENDING';
  const facility = { id: 5, facilityCode: '#FAC-005', name: 'Cơ sở Năm', address: '1 Đường Mẫu', city: 'Hồ Chí Minh', district: '', ward: null, phone: '0900000000', description: null, openingTime: '06:00', closingTime: '22:00', owner: { id: 2, name: 'Chủ', phone: '0900000001', email: 'o@example.test' }, courtStats: { totalCourts: 0, activeCourts: 0, conditionSummary: {} }, status: 'ACTIVE', isDisabled: false, dataSource: null, sourceRef: null, confirmedAt: null, imageUrl: shown[0].thumbUrl, images: shown, deletedAt: null, createdAt: '', updatedAt: '', courts: [] };
  const entry = () => ({ id: 10, kind: 'IMAGE_CHANGE', status, rejectionReason: null, submittedAt: '2026-12-03T05:00:00Z', reviewedAt: null, submittedValues: { images: [{ mediaId: 90, thumbMediaId: 91 }, { mediaId: 10, thumbMediaId: 11 }, { mediaId: 20, thumbMediaId: 21 }] } });
  await mockAuthApi(page, { user: account('ADMIN') });
  await media(page);
  await page.route('**/api/v1/admin/facilities/5**', route => {
    const path = new URL(route.request().url()).pathname;
    if (route.request().method() === 'POST') { commands.push({ path, body: route.request().postDataJSON() }); status = 'APPROVED'; return route.fulfill({ json: { data: {} } }); }
    return route.fulfill({ json: path.endsWith('/reviews') ? { data: [entry()], meta: { page: 1, totalPages: 1, total: 1, limit: 10 } } : { data: facility } });
  });
  await page.goto('/admin/courts/5/reviews');
  await expect(page.getByRole('heading', { name: 'Đề xuất đổi ảnh cơ sở' })).toBeVisible();
  await expect(page.getByRole('list', { name: 'Ảnh hiện tại' }).getByRole('listitem')).toHaveCount(3);
  const proposed = page.getByRole('list', { name: 'Ảnh đề xuất' });
  await expect(proposed.getByRole('listitem')).toHaveCount(3);
  await expect(proposed.getByRole('img').first()).toHaveAttribute('src', '/api/v1/media/91');
  await page.getByRole('button', { name: 'Duyệt bộ ảnh mới' }).click();
  await expect.poll(() => commands).toEqual([{ path: '/api/v1/admin/facilities/5/image-changes/10/approve', body: {} }]);
});
