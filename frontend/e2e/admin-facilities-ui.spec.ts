import ExcelJS from 'exceljs';
import { expectAdminColumnSorting } from './admin-table-sorting-helpers';
import { chooseLocation, HCM_WARD } from './location-helpers';
import { expect, test, type Page } from '@playwright/test';
import { chooseSelectOption } from './e2e-helpers';
import { account, mockAuthApi } from './auth-ui-mocks';
import { multipartParts, pickPhotos } from './multipart-helpers';
const active = { id: 5, facilityCode: '#FAC-005', name: 'Cơ sở Năm', grade: 'Grade 2', address: '1 Đường Mẫu', city: 'Hồ Chí Minh', district: 'Quận 7', ward: null, phone: '0900000000', description: null, openingTime: '06:00', closingTime: '22:00', owner: { id: 2, name: 'Chủ sân Hai', phone: '0900000000', email: 'owner@example.test' }, courtStats: { totalCourts: 2, activeCourts: 1, surfaceSummary: 'PVC', specNote: '', conditionSummary: { NEEDS_MAINTENANCE: 0, UNDER_MAINTENANCE: 0, UNSPECIFIED: 0 } }, status: 'ACTIVE', statusNote: 'Đang nhận đặt sân', imageUrl: null, deletedAt: null, createdAt: '2026-11-01', updatedAt: '2026-11-01', courts: [{ id: 9, name: 'Sân Chín', status: 'PENDING_APPROVAL', deletedAt: null, description: null }] };
const suspended = { ...active, id: 6, name: 'Cơ sở Sáu', status: 'SUSPENDED' };
async function list(page: Page, rows = [active, suspended]) {
  const queries: URLSearchParams[] = [], writes: { method: string; path: string; body: any; images?: number }[] = [];
  await mockAuthApi(page, { user: account('ADMIN'), handlers: {
    '/api/v1/admin/facilities': route => {
      if (route.request().method() !== 'GET') { const parts = multipartParts(route.request()); writes.push({ method: route.request().method(), path: '', body: parts.payload, images: parts.images }); return route.fulfill({ json: { data: active } }); }
      queries.push(new URL(route.request().url()).searchParams); return route.fulfill({ json: { data: { items: rows, meta: { page: 1, limit: 10, total: rows.length, totalPages: 2 }, stats: { totalFacilities: 2, provincesCovered: 1, quarterGrowth: 0, totalBwfCourts: 4, yonexCount: 0, pvcCount: 4, activeFacilities: 1, sellingRate: 50, suspendedFacilities: 1, pendingViolations: 0 } } } });
    },
    ...Object.fromEntries([5, 6].map(id => [`/api/v1/admin/facilities/${id}`, (route: any) => { writes.push({ method: route.request().method(), path: `/${id}`, body: route.request().postData() ? route.request().postDataJSON() : null }); return route.fulfill({ status: route.request().method() === 'DELETE' ? 204 : 200, ...(route.request().method() === 'DELETE' ? {} : { json: { data: active } }) }); }])),
  } }); await page.goto('/admin/courts'); await expect(page.getByRole('heading', { name: 'Quản lý cơ sở & Cụm sân thi đấu', level: 1 })).toBeVisible(); if (rows.length) await expect(page.getByText(active.name, { exact: true })).toBeVisible(); return { queries, writes };
}
for (const width of [390, 1280]) test(`facilities and create modal stay within ${width}`, async ({ page }) => {
  await page.setViewportSize({ width, height: 950 }); await list(page); await expect(page.getByRole('link', { name: 'Hồ sơ duyệt', exact: true })).toHaveCount(2); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0); await page.getByRole('button', { name: 'Thêm cơ sở mới', exact: true }).click(); await expect(page.getByRole('dialog').getByLabel('Số lượng sân')).toHaveValue('4'); await expect(page.getByRole('dialog').getByRole('combobox', { name: /^Tỉnh \/ thành phố/ })).toContainText('Chọn địa phương'); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0); await page.keyboard.press('Escape'); await expect(page.getByRole('dialog')).toHaveCount(0);
});
for (const enabled of [true, false]) test(`facility create keeps validation and payload with photo upload ${enabled}`,  async ({ page }) => {
  const { writes } = await list(page);
  await page.route('**/api/v1/facilities/image-policy', route => route.fulfill({ json: { data: { enabled, min: 3, max: 10 } } }));
  await page.evaluate(() => window.dispatchEvent(new Event('visibilitychange')));
  await page.getByRole('button', { name: 'Thêm cơ sở mới', exact: true }).click(); const d = page.getByRole('dialog'); await d.getByRole('button', { name: 'Tạo cơ sở', exact: true }).click(); await expect(d.getByText('Vui lòng nhập tên cơ sở', { exact: true })).toBeVisible(); expect(writes).toEqual([]);
  for (const [label, value] of [['Tên cụm sân / cơ sở', '  Cơ sở Mới  '], ['Địa chỉ chi tiết', '  123 Đường Mẫu  '], ['Họ & Tên chủ sân', 'Chủ sân Mới'], ['Số điện thoại', '0900000000'], ['Email đăng ký quản lý', 'owner.new@example.test']]) await d.getByLabel(label, { exact: false }).fill(value);
  await chooseLocation(page, 'city', 'Hồ Chí Minh', d); await chooseLocation(page, 'ward', 'Phường Gò Vấp', d);
  if (enabled) {
    await d.getByRole('button', { name: 'Tạo cơ sở', exact: true }).click(); await expect(d.getByRole('alert').filter({ hasText: 'Cần ít nhất 3 ảnh cơ sở.' })).toBeVisible(); expect(writes).toEqual([]);
    await pickPhotos(d, 3);
  } else {
    await expect(d.getByRole('button', { name: 'Chọn ảnh', exact: true })).toBeHidden();
  }
  await d.getByRole('button', { name: 'Tạo cơ sở', exact: true }).click(); await expect(d).toHaveCount(0); expect(writes[0].body).toEqual({ name: '  Cơ sở Mới  ', address: '  123 Đường Mẫu  ', city: '79', ward: HCM_WARD.code, district: '', ownerName: 'Chủ sân Mới', ownerPhone: '0900000000', ownerEmail: 'owner.new@example.test', courtCount: 4, amenities: [], rules: null });
  expect(writes[0].images).toBe(enabled ? 3 : 0);
});
test('suspend/reactivate/delete keep their existing availability and exact requests', async ({ page }) => {
  const { writes } = await list(page); await page.getByRole('button', { name: 'Tạm đình chỉ cơ sở', exact: true }).click(); const d = page.getByRole('dialog'); await page.keyboard.press('Escape'); await expect(d).toBeVisible(); await page.mouse.click(2, 2); await expect(d).toBeVisible(); await expect(d.getByRole('button', { name: 'Đóng', exact: true })).toHaveCount(0); await chooseSelectOption(d.getByLabel('Lý do tạm đình chỉ'), 'TOS_VIOLATION'); await d.getByLabel('Ghi chú nội bộ Admin').fill('Ghi chú giữ hành vi cũ'); await d.getByRole('button', { name: 'Xác nhận đình chỉ', exact: true }).click(); await expect(d).toHaveCount(0); expect(writes[0]).toEqual({ method: 'PATCH', path: '/5', body: { status: 'SUSPENDED', reason: 'TOS_VIOLATION', note: 'Ghi chú giữ hành vi cũ' } });
  await page.getByRole('button', { name: 'Thẩm định lại', exact: true }).click(); await page.getByRole('button', { name: 'Xác nhận mở lại', exact: true }).click(); await expect.poll(() => writes[1]).toEqual({ method: 'PATCH', path: '/6', body: { status: 'ACTIVE' } }); await page.getByRole('button', { name: 'Xóa / Vô hiệu hóa cơ sở', exact: true }).click(); const del = page.getByRole('dialog'); await expect(del).toContainText('Cơ sở Sáu'); await del.getByRole('button', { name: 'Vô hiệu hóa', exact: true }).click(); await expect.poll(() => writes[2]).toEqual({ method: 'DELETE', path: '/6', body: null });
});
test('facility export reads all pages at 100 items and downloads xlsx', async ({ page }) => { const { queries } = await list(page); const download = page.waitForEvent('download'); await page.getByRole('button', { name: 'Xuất Excel', exact: true }).click(); const file = await download; expect(file.suggestedFilename()).toMatch(/\.xlsx$/);
  const workbook = new ExcelJS.Workbook(); await workbook.xlsx.readFile((await file.path())!);
  const sheet = workbook.getWorksheet('Cơ sở')!;
  expect(sheet.getCell('B2').value).toBe(active.name);
  expect(sheet.getCell('F2').value).toBe('0900000000');
  expect(sheet.getCell('H2').value).toBe(2);
  expect(sheet.rowCount).toBe(5);
  expect(sheet.views[0].state).toBe('frozen');
  expect(workbook.getWorksheet('Tổng hợp')!.getCell('B3').value).toBe(4); await expect.poll(() => queries.filter(q => q.get('limit') === '100').map(q => q.get('page'))).toEqual(['1', '2']); });
test('facility empty state retains all filter controls', async ({ page }) => { await list(page, []); await expect(page.getByRole('heading', { name: 'Không tìm thấy cơ sở nào' })).toBeVisible(); await expect(page.getByLabel('Lọc theo tỉnh thành')).toBeVisible(); });
async function review(page: Page, kind = 'REGISTRATION') {
  const commands: { path: string; body: any }[] = [], reads: string[] = []; let status = 'PENDING';
  const entry = () => ({ id: 10, kind, status, rejectionReason: null, submittedAt: '', reviewedAt: null, submittedValues: { name: 'Tên đề xuất', address: 'Địa chỉ đề xuất', ...(kind === 'COURT_DELETION' ? { reason: 'Ngừng khai thác để cải tạo' } : {}), ignoredSecret: 'KHÔNG HIỆN' } });
  await mockAuthApi(page, { user: account('ADMIN') }); await page.route('**/api/v1/admin/facilities/5**', route => {
    const path = new URL(route.request().url()).pathname; if (route.request().method() === 'POST') { commands.push({ path, body: route.request().postDataJSON() }); status = path.endsWith('/approve') ? 'APPROVED' : 'REJECTED'; return route.fulfill({ json: { data: active } }); }
    reads.push(route.request().url()); return route.fulfill({ json: path.endsWith('/reviews') ? { data: [entry()], meta: { page: 1, totalPages: 2, total: 2, limit: 10 } } : { data: active } });
  }); await page.goto('/admin/courts/5/reviews'); await expect(page.getByRole('heading', { name: 'Duyệt hồ sơ cơ sở', level: 1 })).toBeVisible(); await expect(page.getByText('Tên đề xuất', { exact: true })).toBeVisible(); return { commands, reads };
}
for (const width of [390, 1280]) test(`review ${width} preserves fields, required rejection and registration decision`, async ({ page }) => {
  await page.setViewportSize({ width, height: 950 }); const { commands } = await review(page); await expect(page.getByText('KHÔNG HIỆN')).toHaveCount(0); await expect(page.getByRole('button', { name: 'Từ chối hồ sơ', exact: true })).toBeDisabled(); await page.getByLabel('Lý do từ chối').fill('   '); await expect(page.getByRole('button', { name: 'Từ chối hồ sơ', exact: true })).toBeDisabled(); await page.getByLabel('Lý do từ chối').fill('  Bổ sung hồ sơ  '); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0); await page.getByRole('button', { name: 'Từ chối hồ sơ', exact: true }).click(); await expect.poll(() => commands).toEqual([{ path: '/api/v1/admin/facilities/5/reject', body: { reviewId: 10, reason: 'Bổ sung hồ sơ' } }]);
});
test('address review retains its dedicated endpoint without reviewId', async ({ page }) => { const { commands } = await review(page, 'ADDRESS_CHANGE'); await page.getByRole('button', { name: 'Duyệt hồ sơ', exact: true }).click(); await expect.poll(() => commands).toEqual([{ path: '/api/v1/admin/facilities/5/address-change-requests/10/approve', body: {} }]); });
test('court review navigates to the shared profile and keeps decisions scoped to the court', async ({ page }) => {
  const { reads, commands } = await review(page);
  await expect(page.getByRole('heading', { name: 'Lịch sử xét duyệt sân', exact: true })).toHaveCount(0);
  await page.getByRole('link', { name: 'Xem hồ sơ', exact: true }).click();
  await expect(page).toHaveURL(/courtId=9&from=courts/);
  await expect(page.getByRole('heading', { name: 'Hồ sơ sân · Sân Chín', level: 1 })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Phân trang hồ sơ cơ sở', exact: true })).toHaveCount(0);
  await page.getByRole('navigation', { name: 'Phân trang hồ sơ sân', exact: true }).getByRole('button', { name: 'Trang sau', exact: true }).click();
  await expect.poll(() => reads.some(url => url.includes('/courts/9/reviews?page=2&limit=10'))).toBe(true);
  await page.getByRole('button', { name: 'Duyệt hồ sơ', exact: true }).click();
  await expect.poll(() => commands[0]).toEqual({ path: '/api/v1/admin/facilities/5/courts/9/approve', body: { reviewId: 10 } });
  await page.getByRole('link', { name: 'Danh sách sân của cơ sở', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Phân trang hồ sơ cơ sở', exact: true })).toContainText('Trang 1');
});

for (const width of [390, 1280]) test(`court review table scrolls both ways and shows real summary fields at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await review(page);
  const courts = Array.from({ length: 30 }, (_, index) => ({ ...active.courts[0], id: index + 1, name: `Sân ${index + 1}`, latestReview: { id: index + 1, status: index === 0 ? 'PENDING' : 'APPROVED', submittedAt: '2026-11-27T09:00:00+07:00' }, standardClaims: [{ id: index + 1, standardCode: 'BWF_GRADE_1', standardName: 'BWF Grade 1', status: 'VERIFIED', expiresAt: '2020-01-01' }] }));
  await page.route('**/api/v1/admin/facilities/5', route => route.fulfill({ json: { data: { ...active, courts } } }));
  await page.reload();
  const table = page.getByRole('region', { name: 'Bảng dữ liệu', exact: true });
  await expect(table.locator('tbody tr')).toHaveCount(30);
  await expect(table.locator('tbody tr').first()).toContainText('Sân 1');
  await expect(table.locator('tbody tr').first()).toContainText('Chờ duyệt');
  await expect(table.locator('tbody tr').first()).toContainText('Hết hiệu lực');
  const dimensions = await table.evaluate(element => ({ x: element.scrollWidth > element.clientWidth, y: element.scrollHeight > element.clientHeight }));
  expect(dimensions).toEqual({ x: true, y: true });
  await table.evaluate(element => { element.scrollLeft = 200; element.scrollTop = 200; });
  expect(await table.evaluate(element => element.scrollLeft > 0 && element.scrollTop > 0)).toBe(true);
  await expect(table.locator('thead')).toHaveCSS('position', 'sticky');
  await expect(page.getByRole('heading', { name: 'Hồ sơ sân', exact: true })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});
test('shared court profile returns to approvals and rejects a court outside the facility', async ({ page }) => {
  await review(page);
  await page.goto('/admin/courts/5/reviews?courtId=9&from=approvals');
  await expect(page.getByRole('link', { name: 'Danh sách chờ duyệt', exact: true })).toHaveAttribute('href', '/admin/approvals');
  await expect(page.getByRole('heading', { name: 'Hồ sơ sân · Sân Chín', level: 1 })).toBeVisible();
  await page.goto('/admin/courts/5/reviews?courtId=999&from=approvals');
  await expect(page.getByText('Không tìm thấy sân trong cơ sở này.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Duyệt hồ sơ', exact: true })).toHaveCount(0);
});

test('Admin reads the deletion reason and approves through the court deletion endpoint', async ({ page }) => {
  const { commands } = await review(page, 'COURT_DELETION');
  await page.getByRole('link', { name: 'Xem hồ sơ', exact: true }).click();
  await expect(page.getByText('Ngừng khai thác để cải tạo', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Từ chối hồ sơ', exact: true })).toBeDisabled();
  await page.getByRole('button', { name: 'Duyệt xóa sân', exact: true }).click();
  await expect.poll(() => commands[0]).toEqual({ path: '/api/v1/admin/facilities/5/courts/9/deletion-requests/approve', body: { reviewId: 10 } });
});

test('Admin facility form uses configured photo limits, including changes while open', async ({ page }) => {
  const { writes } = await list(page);
  const limits = { enabled: true, min: 2, max: 4 };
  await page.route('**/api/v1/facilities/image-policy', route => route.fulfill({ json: { data: limits } }));
  await page.evaluate(() => window.dispatchEvent(new Event('visibilitychange')));
  await page.getByRole('button', { name: 'Thêm cơ sở mới', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('0/4 ảnh · cần tối thiểu 2 ảnh');
  await pickPhotos(dialog, 1);
  await dialog.getByRole('button', { name: 'Tạo cơ sở', exact: true }).click();
  await expect(dialog.getByRole('alert').filter({ hasText: 'Cần ít nhất 2 ảnh cơ sở.' })).toBeVisible();
  expect(writes).toHaveLength(0);
  limits.min = 5; limits.max = 6;
  await page.evaluate(() => window.dispatchEvent(new Event('visibilitychange')));
  await expect(dialog).toContainText('1/6 ảnh · cần tối thiểu 5 ảnh');
  await expect(dialog.getByRole('alert').filter({ hasText: 'Cần ít nhất 5 ảnh cơ sở.' })).toBeVisible();
});

for (const width of [390, 1280]) test(`admin column sorting keeps query and layout at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 950 });
  const { queries } = await list(page);
  await expectAdminColumnSorting(page, ['facility', 'owner', 'scale', 'status'], () => queries.at(-1));
});
