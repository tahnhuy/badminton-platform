import { expect, test, type Page } from '@playwright/test';
import { account, mockAuthApi } from './auth-ui-mocks';
const results = {
  users: [{ id: 2, fullName: 'Người dùng Alpha', email: 'alpha@example.test', phone: null, role: 'PLAYER', status: 'ACTIVE', avatarUrl: null }],
  facilities: [{ id: 3, name: 'Cơ sở Alpha', address: '1 Đường Mẫu', city: 'Hồ Chí Minh', phone: '0900000000', status: 'ACTIVE' }],
  tournaments: [{ id: 4, name: 'Giải Alpha', format: 'SINGLES', status: 'DRAFT' }],
  reports: [{ id: 5, reasonCode: 'ALPHA_REASON', description: null, status: 'PENDING' }],
};
async function setup(page: Page, data = results) {
  const queries: string[] = [];
  await mockAuthApi(page, { user: { ...account('ADMIN'), email: 'current.admin@example.test' }, handlers: {
    '/api/v1/admin/global-search': route => { queries.push(new URL(route.request().url()).searchParams.get('q')!); return route.fulfill({ json: { data } }); },
  } }); await page.goto('/admin/dashboard'); await expect(page.getByRole('main').getByRole('heading', { name: 'Bảng điều khiển', level: 1, exact: true })).toBeVisible(); return queries;
}
const placeholder = 'Tìm kiếm toàn sàn (User, Sân, Giải...)';

test('desktop shell retains all destinations and the collapsed dimensions', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 }); await setup(page);
  const aside = page.getByRole('complementary', { name: 'Thanh điều hướng quản trị' }); const nav = page.getByRole('navigation', { name: 'Điều hướng quản trị' });
  await expect(nav.getByRole('link')).toHaveCount(10); await expect(aside).toHaveCSS('width', '240px');
  await expect(aside.getByText('current.admin@example.test', { exact: true })).toBeVisible(); await expect(aside.getByText('admin@smashpro.vn', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Thu gọn thanh điều hướng', exact: true }).click(); await expect(aside).toHaveCSS('width', '68px'); await expect(page.getByRole('banner')).toHaveCSS('left', '68px');
  await expect(nav.getByRole('link')).toHaveCount(10); await page.getByRole('button', { name: 'Mở rộng thanh điều hướng', exact: true }).click(); await expect(aside).toHaveCSS('width', '240px');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});

test('menu filtering remains local, case-insensitive and retained through collapse', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 }); const queries = await setup(page);
  await page.getByPlaceholder('Tìm nhanh tab chức năng...').fill('  NGƯỜI  '); const nav = page.getByRole('navigation', { name: 'Điều hướng quản trị' });
  await expect(nav.getByRole('link')).toHaveCount(1); await expect(nav.getByRole('link')).toHaveAttribute('href', '/admin/users');
  await page.getByRole('button', { name: 'Thu gọn thanh điều hướng', exact: true }).click(); await expect(nav.getByRole('link')).toHaveCount(1);
  await page.getByRole('button', { name: 'Mở rộng thanh điều hướng', exact: true }).click(); await page.getByRole('button', { name: 'Xóa tìm kiếm', exact: true }).click(); await expect(nav.getByRole('link')).toHaveCount(10); expect(queries).toEqual([]);
});

test('mobile navigation opens/closes via its existing controls and keeps all routes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 }); await setup(page);
  await expect(page.getByRole('navigation', { name: 'Điều hướng quản trị' })).toHaveCount(0); await page.getByRole('button', { name: 'Mở thanh điều hướng', exact: true }).click();
  const nav = page.getByRole('navigation', { name: 'Điều hướng quản trị' }); await expect(nav.getByRole('link')).toHaveCount(10);
  await page.locator('div[aria-label="Đóng thanh điều hướng"]').click({ position: { x: 350, y: 300 } }); await expect(nav).toHaveCount(0);
  await page.getByRole('button', { name: 'Mở thanh điều hướng', exact: true }).click(); await page.getByRole('navigation', { name: 'Điều hướng quản trị' }).getByRole('link', { name: 'Quản lý giải đấu', exact: true }).click();
  await expect(page).toHaveURL('/admin/tournaments'); await expect(page.getByRole('navigation', { name: 'Điều hướng quản trị' })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});

test('desktop search retains trim/debounce, grouping, clear and outside behavior', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 }); await page.clock.install(); const queries = await setup(page);
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
  const input = page.getByPlaceholder(placeholder); await input.fill('  Alpha  '); await expect(page.getByRole('status')).toContainText('Đang tìm kiếm trên toàn hệ thống');
  await page.clock.runFor(279); expect(queries).toEqual([]); await page.clock.runFor(1); await expect(page.getByText('Người dùng (1)', { exact: true })).toBeVisible();
  expect(queries).toEqual(['Alpha']); for (const label of ['Cơ sở & Sân (1)', 'Giải đấu (1)', 'Báo cáo & Khiếu nại (1)']) await expect(page.getByText(label, { exact: true })).toBeVisible();
  await page.getByRole('main').getByRole('heading', { name: 'Bảng điều khiển', level: 1, exact: true }).click(); await expect(page.getByText('Người dùng (1)', { exact: true })).toHaveCount(0);
  await input.focus(); await expect(page.getByText('Người dùng (1)', { exact: true })).toBeVisible(); expect(queries).toEqual(['Alpha']);
  await page.getByRole('button', { name: 'Xóa tìm kiếm', exact: true }).click(); await expect(input).toHaveValue(''); await expect(page.getByText('Người dùng (1)', { exact: true })).toHaveCount(0);
});

for (const [label, path] of [['Người dùng Alpha', '/admin/users'], ['Cơ sở Alpha', '/admin/courts'], ['Giải Alpha', '/admin/tournaments?tournamentId=4'], ['ALPHA_REASON', '/admin/reports']]) test(`global result ${label} keeps destination ${path}`, async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 }); await setup(page); await page.getByPlaceholder(placeholder).fill('Alpha'); await page.getByRole('button', { name: new RegExp(label) }).click(); await expect(page).toHaveURL(path);
});

test('mobile search auto-focuses and closing resets the same query state', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 }); await setup(page); await page.getByRole('button', { name: 'Mở tìm kiếm', exact: true }).click(); const input = page.getByPlaceholder(placeholder); await expect(input).toBeFocused();
  await input.fill('Alpha'); await expect(page.getByText('Người dùng (1)', { exact: true })).toBeVisible(); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  await page.getByRole('button', { name: 'Xóa từ khóa', exact: true }).click(); await expect(input).toHaveValue(''); await input.fill('Alpha'); await page.getByRole('button', { name: 'Đóng', exact: true }).click();
  await page.getByRole('button', { name: 'Mở tìm kiếm', exact: true }).click(); await expect(page.getByPlaceholder(placeholder)).toHaveValue('');
});

test('empty global results retain query feedback', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 }); await setup(page, { users: [], facilities: [], tournaments: [], reports: [] }); await page.getByPlaceholder(placeholder).fill('Không có'); await expect(page.getByText('Không tìm thấy kết quả nào cho', { exact: false })).toBeVisible();
});

for (const width of [390, 1280]) test(`admin navigation keeps the screen visible at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await setup(page);
  await page.evaluate(() => {
    const original = Element.prototype.animate;
    (window as any).adminScreenFades = [];
    Element.prototype.animate = function (frames, options) {
      if (this.querySelector('header') && JSON.stringify(frames).includes('opacity')) (window as any).adminScreenFades.push(frames);
      return original.call(this, frames, options);
    };
    (window as any).adminHiddenFrames = 0;
    (window as any).watchAdminFrames = true;
    const sample = () => {
      if (!(window as any).watchAdminFrames) return;
      const header = document.querySelector('header');
      if (!header || !header.getBoundingClientRect().height) (window as any).adminHiddenFrames++;
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });
  // Exercise a cold lazy import as well as a return to an already loaded page.
  await page.route('**/UserManagementPage.tsx*', async route => {
    await new Promise(resolve => setTimeout(resolve, 500));
    await route.continue();
  });
  for (const [label, path] of [['Quản lý người dùng', '/admin/users'], ['Bảng điều khiển', '/admin/dashboard']]) {
    if (width < 1024) await page.getByRole('button', { name: 'Mở thanh điều hướng', exact: true }).click();
    await page.getByRole('navigation', { name: 'Điều hướng quản trị' }).getByRole('link', { name: label, exact: true }).click();
    await expect(page).toHaveURL(path);
    await expect(page.getByRole('banner')).toBeVisible();
    await expect(page.getByRole('main').getByRole('heading', { name: path === '/admin/users' ? 'Quản lý người dùng hệ thống' : label, exact: true, level: 1 })).toBeVisible();
  }
  const result = await page.evaluate(() => {
    (window as any).watchAdminFrames = false;
    return { fades: (window as any).adminScreenFades, hiddenFrames: (window as any).adminHiddenFrames };
  });
  expect(result.fades).toEqual([]);
  expect(result.hiddenFrames).toBe(0);
});

for (const width of [390, 1280]) test(`admin menu groups collapse, search and persist at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 }); await setup(page);
  if (width < 1024) await page.getByRole('button', { name: 'Mở thanh điều hướng', exact: true }).click();
  const nav = page.getByRole('navigation', { name: 'Điều hướng quản trị' });
  await expect(nav.getByRole('heading')).toHaveText(['Tổng quan', 'Hàng đợi duyệt', 'Vận hành', 'Tài chính', 'Hệ thống']);
  await expect(nav.locator('#admin-nav-queues').getByRole('link')).toHaveCount(4);
  await nav.getByRole('button', { name: 'Thu gọn nhóm Hàng đợi duyệt', exact: true }).click();
  await expect(nav.getByRole('link')).toHaveCount(6);
  await expect(nav.getByRole('button', { name: 'Mở rộng nhóm Hàng đợi duyệt', exact: true })).toHaveAttribute('aria-expanded', 'false');
  await page.getByPlaceholder('Tìm nhanh tab chức năng...').fill('duyet');
  await expect(nav.getByRole('link')).toHaveCount(4);
  await page.getByPlaceholder('Tìm nhanh tab chức năng...').fill('');
  await expect(nav.getByRole('link')).toHaveCount(6);
  await page.reload();
  if (width < 1024) await page.getByRole('button', { name: 'Mở thanh điều hướng', exact: true }).click();
  await expect(nav.getByRole('link')).toHaveCount(6);
  if (width >= 1024) {
    await page.getByRole('button', { name: 'Thu gọn thanh điều hướng', exact: true }).click();
    await expect(nav.getByRole('link')).toHaveCount(10);
    await page.getByRole('button', { name: 'Mở rộng thanh điều hướng', exact: true }).click();
    await expect(nav.getByRole('link')).toHaveCount(6);
  }
  await nav.getByRole('button', { name: 'Mở rộng nhóm Hàng đợi duyệt', exact: true }).click();
  await expect(nav.getByRole('link')).toHaveCount(10);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});

test('collapsed admin rail keeps queue dots, group dividers and top burger control', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 }); await setup(page);
  await page.route('**/api/v1/admin/owner-requests/pending-count', route => route.fulfill({ json: { data: { count: 3 } } }));
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  const nav = page.getByRole('navigation', { name: 'Điều hướng quản trị' });
  const queue = nav.getByRole('link', { name: 'Yêu cầu hợp tác', exact: true });
  await expect(queue).toContainText('3');
  await page.getByRole('button', { name: 'Thu gọn thanh điều hướng', exact: true }).click();
  await expect(queue.getByRole('img', { name: '3 đang chờ', exact: true })).toBeVisible();
  await expect(queue).not.toContainText('3');
  await expect(nav.getByRole('link', { name: 'Bảng điều khiển', exact: true })).toHaveAttribute('aria-current', 'page');
  await expect(nav.locator(':scope > div')).toHaveCount(5);
  const expand = page.getByRole('button', { name: 'Mở rộng thanh điều hướng', exact: true });
  expect(await expand.evaluate(element => element.getBoundingClientRect().top)).toBeLessThan(72);
  await expand.click();
  await expect(queue).toContainText('3');
});

test('collapsed sidebar stays collapsed across admin destinations and reload', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 }); await setup(page);
  await page.route('**/api/v1/admin/finance/overview*', route => route.fulfill({ status: 500, json: { error: { message: 'Fixture: no finance data' } } }));
  await page.getByRole('button', { name: 'Thu gọn thanh điều hướng', exact: true }).click();
  const aside = page.getByRole('complementary', { name: 'Thanh điều hướng quản trị' });
  for (const [label, path] of [['Quản lý người dùng', '/admin/users'], ['Quản lý giải đấu', '/admin/tournaments'], ['Quản lý tài chính', '/admin/finance/overview'], ['Bảng điều khiển', '/admin/dashboard']]) {
    await page.getByRole('navigation', { name: 'Điều hướng quản trị' }).getByRole('link', { name: label, exact: true }).click();
    await expect(page).toHaveURL(path);
    await expect(aside).toHaveCSS('width', '68px');
    expect(await page.getByRole('button', { name: 'Mở rộng thanh điều hướng', exact: true }).evaluate(element => element.getBoundingClientRect().top)).toBeLessThan(72);
  }
  await page.reload(); await expect(aside).toHaveCSS('width', '68px');
  await page.getByRole('button', { name: 'Mở rộng thanh điều hướng', exact: true }).click();
  await expect(aside).toHaveCSS('width', '240px');
});
