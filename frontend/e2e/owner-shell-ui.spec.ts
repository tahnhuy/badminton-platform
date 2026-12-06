import { expect, test } from '@playwright/test';
import { chooseSelectOption } from './e2e-helpers';
import { mockOwnerUi, ownerFacilities } from './owner-ui-mocks';

for (const width of [390, 768, 1024, 1280]) test(`Owner shell keeps five destinations and facility context at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 }); await mockOwnerUi(page);
  await page.goto('/owner/account?facilityId=22');
  await expect(page.getByRole('heading', { name: 'Tài khoản Chủ sân' })).toBeVisible();
  const nav = page.getByRole('navigation', { name: 'Kênh Chủ sân' });
  await expect(nav.getByRole('link')).toHaveCount(5);
  const targets = ['', '/facilities', '/pricing', '/schedule', '/wallet'];
  for (const [index, path] of targets.entries()) await expect(nav.getByRole('link').nth(index)).toHaveAttribute('href', `/owner${path}?facilityId=22`);
  await expect(nav.getByRole('link', { name: 'Tài khoản', exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Mở menu tài khoản' }).click();
  await expect(page.getByRole('menuitem', { name: 'Thông tin tài khoản' })).toHaveAttribute('href', '/owner/account?facilityId=22');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Thông báo', exact: true }).click();
  await expect(page.getByText('Chưa có thông báo nào.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Xem tất cả' })).toHaveAttribute('href', '/owner/notifications');
  await page.keyboard.press('Escape');
  await expect(page.getByLabel('Chọn cơ sở', { exact: true })).toHaveAttribute('data-value', '22');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  if (width === 390) {
    const banner = page.getByRole('banner'); const logout = banner.getByRole('button', { name: 'Mở menu tài khoản' });
    const bounds = await logout.boundingBox(); expect(bounds?.height).toBeGreaterThanOrEqual(44);
    expect(await page.getByRole('main').evaluate(node => node.getBoundingClientRect().bottom <= document.documentElement.scrollHeight)).toBeTruthy();
  }
});

test('facility selection preserves query replacement and remounts the scoped draft', async ({ page }) => {
  await mockOwnerUi(page); await page.goto('/owner/facilities?facilityId=22&other=old');
  const name = page.getByLabel('Tên cơ sở', { exact: true }).last();
  await expect(name).toHaveValue(ownerFacilities[1].name); await name.fill('Bản nháp chưa lưu');
  await chooseSelectOption(page.getByLabel('Chọn cơ sở', { exact: true }), '11');
  await expect(page).toHaveURL('/owner/facilities?facilityId=11');
  await expect(page.getByLabel('Tên cơ sở', { exact: true }).last()).toHaveValue(ownerFacilities[0].name);
  await page.reload(); await expect(page.getByLabel('Chọn cơ sở', { exact: true })).toHaveAttribute('data-value', '11');
});

test('invalid facility ID uses the first owned row without rewriting the original URL', async ({ page }) => {
  await mockOwnerUi(page); await page.goto('/owner/account?facilityId=999');
  await expect(page.getByLabel('Chọn cơ sở', { exact: true })).toHaveAttribute('data-value', '11');
  await expect(page).toHaveURL('/owner/account?facilityId=999');
  await expect(page.getByRole('navigation', { name: 'Kênh Chủ sân' }).getByRole('link', { name: 'Bảng giá sân' })).toHaveAttribute('href', '/owner/pricing?facilityId=11');
});

test('facility loading and failed read keep retry and then restore the workspace', async ({ page }) => {
  let failed = true; let release!: () => void; const gate = new Promise<void>(resolve => { release = resolve; });
  await mockOwnerUi(page, { '/api/v1/owner/facilities': async route => { await gate; return failed ? route.fulfill({ status: 500, json: { error: { code: 'INTERNAL_ERROR', message: 'unavailable' } } }) : route.fulfill({ json: { data: ownerFacilities, meta: { page: 1, totalPages: 1, limit: 100, total: 2 } } }); } });
  await page.goto('/owner/account'); await expect(page.getByText('Đang tải…', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Tài khoản Chủ sân' })).toHaveCount(0);
  release(); await expect(page.getByRole('alert')).toContainText('Không thể tải danh sách cơ sở.');
  failed = false; await page.getByRole('button', { name: 'Thử lại', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Tài khoản Chủ sân' })).toBeVisible();
});

test('facility list still reads all server pages before selecting a deep-linked facility', async ({ page }) => {
  const pages: number[] = [];
  await mockOwnerUi(page, { '/api/v1/owner/facilities': route => { const query = new URL(route.request().url()).searchParams; const pageNo = Number(query.get('page')); pages.push(pageNo); expect(query.get('limit')).toBe('100'); return route.fulfill({ json: { data: [ownerFacilities[pageNo - 1]], meta: { page: pageNo, totalPages: 2, total: 2, limit: 100 } } }); } });
  await page.goto('/owner/account?facilityId=22'); await expect(page.getByLabel('Chọn cơ sở', { exact: true })).toHaveAttribute('data-value', '22'); expect(pages.filter((page, index) => index === 0 || page !== pages[index - 1])).toEqual([1, 2]); await page.getByLabel('Chọn cơ sở', { exact: true }).click(); await expect(page.getByRole('option')).toHaveCount(2); await page.keyboard.press('Escape');
});

test('empty Owner workspace keeps existing onboarding and sign-out flow', async ({ page }) => {
  const state = await mockOwnerUi(page, {}, []); await page.goto('/owner');
  await expect(page.getByText('Bạn chưa có cơ sở.', { exact: false }).first()).toBeVisible();
  await expect(page.getByLabel('Chọn cơ sở', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Gửi cơ sở để duyệt', exact: true })).toBeVisible();
  await page.getByRole('banner').getByRole('button', { name: 'Mở menu tài khoản' }).click();
  await page.getByRole('menuitem', { name: 'Đăng xuất', exact: true }).click();
  await expect(page).toHaveURL('/sign-in'); expect(state.logoutCalls).toBe(1);
});

test('Owner footer links keep the selected facility and show the current year', async ({ page }) => {
  await mockOwnerUi(page); await page.goto('/owner/account?facilityId=22');
  const footer = page.locator('footer');
  await expect(footer).toContainText(`© ${new Date().getFullYear()}`);
  const links = footer.getByRole('navigation', { name: 'Liên kết chân trang chủ sân' }).getByRole('link');
  await expect(links).not.toHaveCount(0);
  for (const href of await links.evaluateAll(anchors => anchors.map(anchor => anchor.getAttribute('href')))) expect(href).toMatch(/^\/owner(\/[a-z-]+)?\?facilityId=22$/);
});

test('Owner skip link takes keyboard focus into the main content', async ({ page }) => {
  await mockOwnerUi(page); await page.goto('/owner/account'); await expect(page.getByRole('heading', { name: 'Tài khoản Chủ sân' })).toBeVisible(); await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Bỏ qua tới nội dung chính' })).toBeFocused();
  await page.keyboard.press('Enter'); await expect(page.getByRole('main')).toBeFocused();
});

for (const width of [390, 1280]) test(`branded Owner footer ${width}: role content, facility links and mobile navigation clearance`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await mockOwnerUi(page); await page.goto('/owner/account?facilityId=22');
  const footer = page.locator('footer');
  await expect(footer.getByRole('heading', { level: 2 })).toContainText('Quản lý sân hiệu quả.');
  await expect(footer).toContainText(ownerFacilities[1].name);
  const cards = footer.locator('a.group');
  await expect(cards).toHaveCount(4);
  const paths = ['/facilities', '/schedule', '/pricing', '/wallet'];
  for (const [index, path] of paths.entries()) await expect(cards.nth(index)).toHaveAttribute('href', `/owner${path}?facilityId=22`);
  await expect(footer.getByRole('link', { name: 'Về trang đầu SmashPro' })).toHaveAttribute('href', '/owner?facilityId=22');
  await expect(footer.getByRole('link', { name: 'Quản lý cơ sở đang chọn' })).toHaveAttribute('href', '/owner/facilities?facilityId=22');
  await expect(footer.getByRole('link', { name: 'Hợp tác chủ sân', exact: true })).toHaveCount(0);
  await expect(footer.locator('a[href="#"],a[href^="tel:"],a[href^="mailto:"]')).toHaveCount(0);
  if (width < 640) {
    const summary = footer.locator('summary').filter({ hasText: 'Quản lý sân' });
    await expect(footer.getByRole('navigation').getByRole('link')).toHaveCount(0);
    await summary.focus(); await page.keyboard.press('Enter');
    await expect(footer.getByRole('navigation').getByRole('link', { name: 'Quản lý cơ sở', exact: true })).toBeVisible();
    const finance = footer.locator('summary').filter({ hasText: 'Tài chính' });
    await finance.focus(); await page.keyboard.press('Enter');
  }
  await expect(footer.getByRole('navigation').getByRole('link')).toHaveCount(5);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  await footer.screenshot({ path: `/tmp/smashpro-owner-footer-${width}.png` });
  if (width < 1024) {
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    const bounds = (await footer.boundingBox())!;
    const bottomNav = page.getByRole('navigation', { name: 'Kênh Chủ sân' });
    const navBounds = (await bottomNav.boundingBox())!;
    expect(bounds.y + bounds.height).toBeLessThanOrEqual(navBounds.y + 1);
  }
});

test('Owner footer updates every link when the selected facility changes', async ({ page }) => {
  await mockOwnerUi(page); await page.goto('/owner/account?facilityId=22');
  await chooseSelectOption(page.getByLabel('Chọn cơ sở', { exact: true }), '11');
  const footer = page.locator('footer');
  await expect(footer).toContainText(`tiện ích của ${ownerFacilities[0].name}`);
  for (const href of await footer.locator('a').evaluateAll(anchors => anchors.map(anchor => anchor.getAttribute('href')))) expect(href).toMatch(/^\/owner(\/[a-z-]+)?\?facilityId=11$/);
  await footer.getByRole('link', { name: 'Quản lý cơ sở đang chọn' }).click();
  await expect(page).toHaveURL('/owner/facilities?facilityId=11');
  await expect(page.getByLabel('Tên cơ sở', { exact: true }).last()).toHaveValue(ownerFacilities[0].name);
});

test('Owner footer without a facility offers the existing facility setup route', async ({ page }) => {
  await mockOwnerUi(page, {}, []); await page.goto('/owner');
  const footer = page.locator('footer');
  await expect(footer.getByRole('link', { name: 'Thêm cơ sở', exact: true })).toHaveAttribute('href', '/owner/facilities');
  for (const href of await footer.locator('a').evaluateAll(anchors => anchors.map(anchor => anchor.getAttribute('href')))) expect(href).not.toMatch(/undefined|null|facilityId=/);
});
