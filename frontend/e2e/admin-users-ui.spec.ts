import { chooseTimeRangePreset, resetTimeRange } from './e2e-helpers';
import ExcelJS from 'exceljs';
import { expectAdminColumnSorting } from './admin-table-sorting-helpers';
import { expect, test, type Page } from '@playwright/test';
import { chooseSelectOption } from './e2e-helpers';
import { account, mockAuthApi } from './auth-ui-mocks';
const player = { id: 2, email: 'two@example.test', role: 'PLAYER', status: 'ACTIVE', deletedAt: null, createdAt: '2026-11-01T00:00:00Z', updatedAt: '2026-11-01T00:00:00Z', profile: { fullName: 'Người chơi Hai', skillLevelId: 2, avatarUrl: null } };
const admin = { ...player, id: 3, email: 'three@example.test', role: 'ADMIN', profile: null };
async function setup(page: Page, rows = [player, admin], fail = false) {
  const reads: URLSearchParams[] = [], writes: { path: string; method: string; body: any }[] = [];
  const handlers = Object.fromEntries(['', '/2/status', '/2/password', '/2', '/bulk/status', '/bulk/delete'].map(suffix => [`/api/v1/admin/users${suffix}`, (route: any) => {
    if (route.request().method() === 'GET') { reads.push(new URL(route.request().url()).searchParams); return fail ? route.fulfill({ status: 500, json: { error: { message: 'Không thể tải danh sách' } } }) : route.fulfill({ json: { data: rows, pagination: { page: 1, limit: 10, total: rows.length, totalPages: 2 }, stats: { total: 20, active: 15, suspended: 3, deactivated: 2 } } }); }
    writes.push({ path: suffix, method: route.request().method(), body: route.request().postData() ? route.request().postDataJSON() : null }); return route.fulfill({ status: suffix === '/2' ? 204 : 200, ...(suffix === '/2' ? {} : { json: suffix === '/2/password' ? { data: player, temporaryPassword: 'TempPass-ABCDEFGH1234' } : { data: player, affectedCount: 1 } }) });
  }]));
  handlers['/api/v1/skill-levels'] = (route: any) => route.fulfill({ json: { data: [{ id: 2, code: 'Y', name: 'Yếu', rank: 2, description: 'Đã nắm kỹ thuật cơ bản.' }] } });
  await mockAuthApi(page, { user: account('ADMIN'), handlers }); await page.goto('/admin/users'); await expect(page.getByRole('heading', { name: 'Quản lý người dùng hệ thống', level: 1 })).toBeVisible();
  if (!fail && rows.length) await expect(page.getByText(rows[0].email, { exact: true })).toBeVisible(); return { reads, writes };
}
async function menu(page: Page, email = player.email) { await page.getByRole('button', { name: `Thao tác với ${email}`, exact: true }).click(); }
for (const width of [390, 1280]) test(`real fields, table scroll and explicit dialog dismissal at ${width}`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 }); await setup(page); await expect(page.getByText('+12.4%')).toHaveCount(0); await expect(page.getByText('98/100', { exact: false })).toHaveCount(0);
  const table = page.getByRole('region', { name: 'Bảng dữ liệu' }); await expect(table.getByRole('columnheader')).toHaveCount(6); await table.getByRole('button', { name: 'Xem chi tiết', exact: true }).first().click(); const dialog = page.getByRole('dialog'); await expect(dialog).toContainText('#UID-10002'); await expect(dialog.getByText('Yếu', { exact: true })).toBeVisible(); await expect(dialog.getByText('Người chơi', { exact: true })).toBeVisible(); await expect(dialog.getByText('PLAYER', { exact: true })).toHaveCount(0); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  await page.mouse.click(4, 4); await expect(dialog).toBeVisible(); await page.keyboard.press('Escape'); await expect(dialog).toHaveCount(0);
});
test('filters, sorting, page and page size keep the server contract', async ({ page }) => {
  const { reads } = await setup(page); await chooseSelectOption(page.getByLabel('Lọc theo vai trò', { exact: true }), 'PLAYER'); await chooseSelectOption(page.getByLabel('Lọc theo trạng thái', { exact: true }), 'SUSPENDED'); await chooseSelectOption(page.getByLabel('Sắp xếp danh sách', { exact: true }), 'name_desc'); await page.getByRole('button', { name: 'Trang 2', exact: true }).click(); await expect.poll(() => reads.at(-1)?.get('page')).toBe('2'); await chooseSelectOption(page.getByLabel('Hiển thị', { exact: true }), '20'); await expect.poll(() => Object.fromEntries(reads.at(-1)!)).toEqual({ page: '1', limit: '20', role: 'PLAYER', status: 'SUSPENDED', sort: 'name_desc' });
  await page.getByPlaceholder('Tìm theo họ tên, tên doanh nghiệp hoặc email…').fill('Hai'); await expect.poll(() => reads.at(-1)?.get('search')).toBe('Hai');
  // Sorting is not a filter: "Xóa bộ lọc" keeps it and does not show a chip for it.
  await expect(page.getByRole('button', { name: /^Bỏ lọc Sắp xếp/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'Xóa bộ lọc', exact: true }).click(); await expect.poll(() => Object.fromEntries(reads.at(-1)!)).toEqual({ page: '1', limit: '20', sort: 'name_desc' });
});
test('joined date filter sends inclusive dates, shows the active summary and clears with the other filters', async ({ page }) => {
  const { reads } = await setup(page); const range = page.getByTestId('time-range-filter');
  await expect(range.locator('[aria-pressed="true"]')).toHaveCount(0);
  await chooseTimeRangePreset(page, 'Tuần này');
  await expect.poll(() => reads.at(-1)?.get('startDate')).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  const week = reads.at(-1)!; expect(new Date(`${week.get('startDate')}T00:00:00Z`).getUTCDay()).toBe(1); expect(week.get('endDate')! >= week.get('startDate')!).toBe(true);
  await expect(page.getByTestId('filter-summary')).toContainText('bộ lọc đang áp dụng');
  await range.locator('[data-range="custom"]').click(); const dialog = page.getByRole('dialog', { name: 'Chọn khoảng ngày' });
  await dialog.getByLabel('Từ ngày').fill('2026-11-05'); await dialog.getByLabel('Đến ngày').fill('2026-11-05'); await dialog.getByRole('button', { name: 'Áp dụng', exact: true }).click();
  await expect.poll(() => [reads.at(-1)?.get('startDate'), reads.at(-1)?.get('endDate')]).toEqual(['2026-11-05', '2026-11-05']);
  await resetTimeRange(page); await expect.poll(() => reads.at(-1)?.has('startDate')).toBe(false);
  await chooseTimeRangePreset(page, 'Năm này'); await expect.poll(() => reads.at(-1)?.has('startDate')).toBe(true);
  await page.getByRole('button', { name: 'Xóa bộ lọc', exact: true }).click(); await expect.poll(() => reads.at(-1)?.has('startDate')).toBe(false);
});
test('bulk status keeps selected IDs and clears selection after success', async ({ page }) => {
  const { writes } = await setup(page); await page.getByRole('row').filter({ hasText: player.email }).getByRole('checkbox').check(); await page.getByRole('button', { name: 'Tác vụ hàng loạt (1)', exact: true }).click(); await page.getByRole('menuitem', { name: 'Tạm đình chỉ (SUSPENDED)', exact: true }).click(); await expect.poll(() => writes).toEqual([{ path: '/bulk/status', method: 'PATCH', body: { ids: [2], status: 'SUSPENDED' } }]); await expect(page.getByRole('row').filter({ hasText: player.email }).getByRole('checkbox')).not.toBeChecked();
});
test('bulk delete uses the confirmation dialog', async ({ page }) => {
  const { writes } = await setup(page); await page.getByRole('row').filter({ hasText: player.email }).getByRole('checkbox').check();
  const open = async () => { await page.getByRole('button', { name: 'Tác vụ hàng loạt (1)', exact: true }).click(); await page.getByRole('menuitem', { name: 'Xóa mềm hàng loạt', exact: true }).click(); };
  await open(); const dialog = page.getByRole('dialog'); await expect(dialog).toContainText('1 tài khoản'); await dialog.getByRole('button', { name: 'Quay lại', exact: true }).click(); await expect(dialog).toHaveCount(0); expect(writes).toEqual([]);
  await open(); await page.getByRole('dialog').getByRole('button', { name: 'Xóa mềm', exact: true }).click(); await expect.poll(() => writes).toEqual([{ path: '/bulk/delete', method: 'POST', body: { ids: [2] } }]);
});
test('create offers only Court Owner and Admin (AUTH-33), validates, trims and resets on reopen', async ({ page }) => {
  const { writes } = await setup(page); await page.getByRole('button', { name: 'Thêm người dùng', exact: true }).click(); const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('button', { name: 'VĐV (Player)' })).toHaveCount(0); await expect(dialog.getByLabel('Trình độ kỹ năng')).toHaveCount(0); await expect(dialog.getByRole('button', { name: 'Chủ sân (Owner)', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await dialog.getByRole('button', { name: 'Quản trị viên', exact: true }).click(); await dialog.getByLabel('Email đăng nhập').fill('NEW@Example.test'); await dialog.getByLabel('Mật khẩu khởi tạo').fill('123'); await dialog.getByRole('button', { name: '+ Tạo người dùng', exact: true }).click(); await expect(dialog.getByRole('alert')).toContainText('Mật khẩu tối thiểu 6 ký tự'); expect(writes).toEqual([]);
  await dialog.getByLabel('Mật khẩu khởi tạo').fill('ValidPassword123!'); await dialog.getByRole('button', { name: '+ Tạo người dùng', exact: true }).click(); await expect(dialog).toHaveCount(0); expect(writes[0].body).toEqual({ email: 'new@example.test', password: 'ValidPassword123!', role: 'ADMIN', status: 'ACTIVE' });
  await page.getByRole('button', { name: 'Thêm người dùng', exact: true }).click(); await expect(page.getByRole('dialog').getByLabel('Email đăng nhập')).toHaveValue('');
});
test('status and delete preserve Admin restrictions', async ({ page }) => {
  const { writes } = await setup(page); await menu(page); await page.getByRole('menuitem', { name: 'Đổi trạng thái', exact: true }).click(); await page.getByRole('radio', { name: /SUSPENDED/ }).check(); await page.getByRole('button', { name: 'Lưu thay đổi', exact: true }).click(); await expect.poll(() => writes).toEqual([{ path: '/2/status', method: 'PATCH', body: { status: 'SUSPENDED' } }]); await menu(page, admin.email); await page.getByRole('menuitem', { name: 'Đổi trạng thái', exact: true }).click(); await expect(page.getByRole('radio', { name: /SUSPENDED/ })).toBeDisabled(); await expect(page.getByRole('radio', { name: /DEACTIVATED/ })).toBeDisabled(); await page.keyboard.press('Escape'); await menu(page, admin.email); await page.getByRole('menuitem', { name: 'Xóa tài khoản', exact: true }).click(); await expect(page.getByRole('dialog').getByRole('button', { name: 'Xóa tài khoản', exact: true })).toBeDisabled();
});
test('password reset requires a reason and shows the temporary password once; individual delete preserves payloads', async ({ page }) => {
  const { writes } = await setup(page); await menu(page); await page.getByRole('menuitem', { name: 'Đặt lại mật khẩu', exact: true }).click(); const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Cấp lại mật khẩu', exact: true }).click(); expect(await dialog.getByLabel('Lý do cấp lại mật khẩu', { exact: true }).evaluate((input: HTMLInputElement) => input.validity.valueMissing)).toBe(true); expect(writes).toEqual([]);
  await dialog.getByLabel('Lý do cấp lại mật khẩu', { exact: true }).fill('Chủ tài khoản yêu cầu'); await dialog.getByRole('button', { name: 'Cấp lại mật khẩu', exact: true }).click();
  await expect(dialog.getByLabel('Mật khẩu tạm', { exact: true })).toHaveValue('TempPass-ABCDEFGH1234');
  expect(writes[0]).toEqual({ path: '/2/password', method: 'POST', body: { reason: 'Chủ tài khoản yêu cầu' } });
  await dialog.getByRole('button', { name: 'Đã bàn giao, đóng', exact: true }).click(); await expect(dialog).toHaveCount(0);
  // The success toast can overlap the row menu at this viewport. Wait for its
  // normal dismissal before starting the next action so the click reaches it.
  await expect(page.getByText('Đã cấp lại mật khẩu tạm cho người dùng.', { exact: true })).toHaveCount(0);
  await menu(page); await page.getByRole('menuitem', { name: 'Xóa tài khoản', exact: true }).click(); await page.getByRole('dialog').getByRole('button', { name: 'Xóa tài khoản', exact: true }).click(); await expect.poll(() => writes.at(-1)).toEqual({ path: '/2', method: 'DELETE', body: null });
});
test('Excel export reads all pages at limit 500 and downloads xlsx', async ({ page }) => {
  const { reads } = await setup(page); const download = page.waitForEvent('download'); await page.getByRole('button', { name: 'Xuất Excel (.xlsx)', exact: true }).click(); const file = await download; expect(file.suggestedFilename()).toMatch(/\.xlsx$/);
  const workbook = new ExcelJS.Workbook(); await workbook.xlsx.readFile((await file.path())!);
  const sheet = workbook.getWorksheet('Người dùng')!;
  expect(sheet.getCell('C2').value).toBe(player.profile.fullName);
  expect(sheet.getCell('D2').value).toBe(player.email);
  expect(sheet.rowCount).toBe(5);
  expect(sheet.views[0].state).toBe('frozen');
  expect(workbook.getWorksheet('Tổng hợp')!.getCell('B3').value).toBe(4); await expect.poll(() => reads.filter(q => q.get('limit') === '500').map(q => q.get('page'))).toEqual(['1', '2']);
});
test('empty and failed reads remain usable', async ({ page }) => { await setup(page, []); await expect(page.getByRole('heading', { name: 'Không tìm thấy người dùng' })).toBeVisible(); await setup(page, [], true); await expect(page.getByText('Lỗi khi tải dữ liệu người dùng: Không thể tải danh sách', { exact: true })).toBeVisible(); });

test('shared filter and pager preserve the pending Court page query contract', async ({ page }) => {
  const queries: URLSearchParams[] = [];
  await mockAuthApi(page, { user: account('ADMIN'), handlers: { '/api/v1/admin/facilities/handovers': route => route.fulfill({ json: { data: { data: [], hasMore: false, page: 1 } } }), '/api/v1/admin/facilities': route => {
    queries.push(new URL(route.request().url()).searchParams);
    return route.fulfill({ json: { data: { items: [], meta: { page: 1, total: 12, totalPages: 2, limit: 10 }, stats: {} } } });
  } } });
  await page.goto('/admin/courts');
  await chooseSelectOption(page.getByLabel('Lọc theo tỉnh thành', { exact: true }), '01');
  await chooseSelectOption(page.getByLabel('Lọc theo tình trạng sân', { exact: true }), 'NORMAL');
  await page.getByRole('button', { name: 'Trang 2', exact: true }).click();
  await expect.poll(() => queries.at(-1)?.get('page')).toBe('2');
  await chooseSelectOption(page.getByLabel('Hiển thị', { exact: true }), '20');
  await expect.poll(() => Object.fromEntries(queries.at(-1)!)).toEqual({ page: '2', limit: '20', city: '01', condition: 'NORMAL', sort: 'courtCount_desc' });
  await page.getByRole('button', { name: 'Xóa bộ lọc', exact: true }).click();
  await expect.poll(() => Object.fromEntries(queries.at(-1)!)).toEqual({ page: '1', limit: '20', sort: 'courtCount_desc' });
});

test('shared Sonner presentation keeps the Court page four-second toast timer', async ({ page }) => {
  await page.clock.install();
  await mockAuthApi(page, { user: account('ADMIN'), handlers: { '/api/v1/admin/facilities/handovers': route => route.fulfill({ json: { data: { data: [], hasMore: false, page: 1 } } }), '/api/v1/admin/facilities': route => route.fulfill({ json: { data: { items: [], meta: { page: 1, total: 0, totalPages: 1, limit: 10 }, stats: {} } } }) } });
  await page.goto('/admin/courts'); await page.getByRole('button', { name: 'Xuất Excel', exact: true }).click();
  const message = page.getByText('Không có dữ liệu cơ sở nào để xuất', { exact: true });
  await expect(message).toBeVisible(); await page.clock.runFor(3999); await expect(message).toBeVisible(); await page.clock.runFor(501); await expect(message).toHaveCount(0);
});


test('malformed handover data shows an error while Court page controls remain usable', async ({ page }) => {
  await mockAuthApi(page, { user: account('ADMIN'), handlers: {
    '/api/v1/admin/facilities/handovers': route => route.fulfill({ json: { data: [] } }),
    '/api/v1/admin/facilities': route => route.fulfill({ json: { data: { items: [], meta: { page: 1, total: 0, totalPages: 1, limit: 10 }, stats: {} } } }),
  } });
  await page.goto('/admin/courts');
  await expect(page.getByRole('alert')).toContainText('Không tải được danh sách yêu cầu tiếp nhận cơ sở.');
  await chooseSelectOption(page.getByLabel('Lọc theo tỉnh thành', { exact: true }), '01');
  await page.getByRole('button', { name: 'Xuất Excel', exact: true }).click();
  await expect(page.getByText('Không có dữ liệu cơ sở nào để xuất', { exact: true })).toBeVisible();
});

for (const viewport of [{ width: 320, height: 568 }, { width: 390, height: 600 }, { width: 1280, height: 900 }]) {
  test(`status popup wraps long emails and keeps actions reachable at ${viewport.width}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const email = `${'long-account-name'.repeat(5)}@example.test`;
    const { writes } = await setup(page, [{ ...player, email }]);
    await menu(page, email);
    await page.getByRole('menuitem', { name: 'Đổi trạng thái', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: 'Thay đổi trạng thái tài khoản' });
    await expect(dialog.getByText(email, { exact: true })).toBeVisible();
    expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    const bounds = await dialog.boundingBox();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(viewport.width);
    const choices = await dialog.getByRole('radio').evaluateAll(radios => radios.map(radio => {
      const rect = radio.closest('label')!.getBoundingClientRect();
      return { top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right };
    }));
    expect(choices).toHaveLength(3);
    expect(choices[1].top).toBeGreaterThanOrEqual(choices[0].bottom);
    expect(choices[2].top).toBeGreaterThanOrEqual(choices[1].bottom);
    await dialog.getByRole('radio', { name: /SUSPENDED/ }).click();
    const save = dialog.getByRole('button', { name: 'Lưu thay đổi', exact: true });
    await save.scrollIntoViewIfNeeded();
    await expect(save).toBeInViewport();
    await save.click();
    await expect.poll(() => writes).toEqual([{ path: '/2/status', method: 'PATCH', body: { status: 'SUSPENDED' } }]);
    await expect(dialog).toHaveCount(0);
  });
}

for (const width of [390, 1280]) test(`admin column sorting keeps query and layout at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 950 });
  const { reads } = await setup(page); await page.getByRole('button', { name: 'Trang 2', exact: true }).click();
  await expectAdminColumnSorting(page, ['userInfo', 'role', 'status', 'createdAt'], () => reads.at(-1));
});

for (const width of [320, 390, 768, 1440]) test(`compact user filters stay visible and preserve sort at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 1000 }); const { reads } = await setup(page);
  const filters = page.getByTestId('filter-toolbar');
  await expect(filters.getByRole('button', { name: /^Bộ lọc/ })).toHaveCount(0);
  const role = filters.getByLabel('Lọc theo vai trò', { exact: true });
  const status = filters.getByLabel('Lọc theo trạng thái', { exact: true });
  await expect(role).toBeVisible(); await expect(status).toBeVisible();
  await expect(filters.getByTestId('time-range-filter')).toBeVisible();
  const before = await role.boundingBox();
  await chooseSelectOption(role, 'COURT_OWNER'); await chooseSelectOption(status, 'SUSPENDED');
  await expect(filters.getByTestId('filter-summary')).toContainText('2 bộ lọc đang áp dụng');
  await chooseSelectOption(filters.getByLabel('Sắp xếp danh sách', { exact: true }), 'name_desc');
  const after = await role.boundingBox(); expect(after!.width).toBeCloseTo(before!.width, 0);
  await filters.getByRole('button', { name: 'Xóa bộ lọc', exact: true }).click();
  await expect.poll(() => reads.at(-1)?.get('sort')).toBe('name_desc');
  await expect.poll(() => reads.at(-1)?.has('role')).toBe(false);
  await expect(filters.getByRole('button', { name: 'Xóa bộ lọc', exact: true })).toHaveCount(0);
  await filters.getByTestId('time-range-filter').locator('[data-range="custom"]').click();
  const popup = page.getByRole('dialog', { name: 'Chọn khoảng ngày', exact: true });
  await popup.getByLabel('Từ ngày', { exact: true }).fill('2026-11-01');
  await popup.getByRole('button', { name: 'Hủy', exact: true }).click();
  await expect(filters.getByTestId('time-range-filter')).toContainText('Tất cả');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  if (width === 1440 || width === 390) await page.screenshot({ path: `/tmp/admin-users-compact-${width}.png`, fullPage: true });
});
