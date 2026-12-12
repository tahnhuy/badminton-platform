import { expect, test } from '@playwright/test';
import { chooseSelectOption } from './e2e-helpers';
import { account, mockAuthApi } from './auth-ui-mocks';

for (const width of [390, 1280]) test(`booking filters ${width}: combine filters, preserve tabs and reset paging`, async ({ page }) => {
  const reads: URLSearchParams[] = [];
  await page.setViewportSize({ width, height: 900 });
  await mockAuthApi(page, { user: account(), handlers: {
    '/api/v1/bookings/my-bookings': route => {
      const query = new URL(route.request().url()).searchParams;
      reads.push(query);
      return route.fulfill({ json: { data: [], meta: { page: Number(query.get('page')), limit: 10, total: query.get('q') ? 0 : 21, totalPages: query.get('q') ? 0 : 3 } } });
    },
  } });
  await page.clock.setFixedTime(new Date('2030-12-12T18:00:00Z'));
  await page.goto('/bookings');
  await page.getByRole('button', { name: 'Sau', exact: true }).click();
  await expect.poll(() => reads.at(-1)?.get('page')).toBe('2');
  await chooseSelectOption(page.getByRole('combobox', { name: 'Sắp xếp theo' }), 'amount_asc');
  await expect.poll(() => reads.at(-1)?.get('sort')).toBe('amount_asc');
  expect(reads.at(-1)?.get('page')).toBe('1');
  await page.getByLabel('Tìm kiếm', { exact: true }).fill('BK123');
  await page.getByLabel('Địa điểm', { exact: true }).fill('phuc thinh');
  await page.getByLabel('Ngày chơi từ').fill('2030-12-01');
  await page.getByLabel('Đến ngày').fill('2030-12-31');
  await page.getByRole('button', { name: 'Áp dụng', exact: true }).click();
  await expect(page.getByText('Không có đơn phù hợp', { exact: true })).toBeVisible();
  expect(Object.fromEntries(reads.at(-1)!)).toMatchObject({ q: 'BK123', location: 'phuc thinh', dateFrom: '2030-12-01', dateTo: '2030-12-31', page: '1' });
  await page.getByRole('button', { name: 'Sắp diễn ra', exact: true }).click();
  await expect.poll(() => reads.at(-1)?.get('timeScope')).toBe('UPCOMING');
  expect(reads.at(-1)?.get('q')).toBe('BK123');
  await page.getByRole('button', { name: 'Hôm nay', exact: true }).click();
  await expect.poll(() => reads.at(-1)?.get('dateFrom')).toBe('2030-12-13');
  expect(Object.fromEntries(reads.at(-1)!)).toMatchObject({ dateTo: '2030-12-13', q: 'BK123', location: 'phuc thinh', timeScope: 'UPCOMING', sort: 'amount_asc', page: '1' });
  await expect(page.getByLabel('Ngày chơi từ')).toHaveValue('2030-12-13');
  await expect(page.getByLabel('Đến ngày')).toHaveValue('2030-12-13');

  await page.getByRole('button', { name: 'Xóa bộ lọc', exact: true }).first().click();
  await expect.poll(() => reads.at(-1)?.get('q')).toBeNull();
  expect(reads.at(-1)?.get('location')).toBeNull();
  expect(reads.at(-1)?.get('sort')).toBe('amount_asc');
  expect(reads.at(-1)?.get('dateFrom')).toBeNull();
  expect(reads.at(-1)?.get('timeScope')).toBe('UPCOMING');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
