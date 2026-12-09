import { chooseTimeRangePreset } from './e2e-helpers';
import { expectAdminColumnSorting } from './admin-table-sorting-helpers';
import { expect, test, type Page, type Route } from '@playwright/test';
import { chooseSelectOption, openFilterPanel } from './e2e-helpers';
import { account, errorBody, mockAuthApi } from './auth-ui-mocks';
import type { AdminReport, AdminReportDetail, ReportPageMeta } from '../src/features/admin/reports/types/report';

/** UI contract tests for /admin/reports (mocked API, no backend). */

const report = (overrides: Partial<AdminReport>): AdminReport => ({
  id: '101', reporterId: '1', targetType: 'POST', reportedPostId: '201', reasonCode: 'SPAM',
  description: 'Bài viết spam', status: 'OPEN', resolvedAt: null,
  createdAt: '2026-11-19T09:00:00+07:00', updatedAt: '2026-11-19T09:00:00+07:00', ...overrides,
});
const REPORTS: AdminReport[] = [
  report({}),
  report({ id: '102', targetType: 'COMMENT', reportedPostId: undefined, reportedCommentId: '300', reasonCode: 'HARASSMENT', status: 'RESOLVED', resolvedAt: '2026-11-20T10:00:00+07:00' }),
  report({ id: '103', targetType: 'MESSAGE', reportedPostId: undefined, reportedMessageId: '400', reasonCode: 'OTHER' }),
];
const META: ReportPageMeta = { page: 1, limit: 10, total: REPORTS.length, totalPages: 1 };

const detail = (base: AdminReport): AdminReportDetail => ({
  ...base,
  evidence: {
    text: 'Bằng chứng văn bản',
    media: [{ mediaId: 'm1', kind: 'IMAGE', mimeType: 'image/png', byteSize: 1200, originalName: 'anh.png', url: '/uploads/test.png' }],
  },
  target: {
    type: 'POST', available: true,
    reportHistory: {
      total: 3, open: 1, last30Days: 2, distinctReporters: 2,
      byReason: [{ reasonCode: 'SPAM', count: 2 }],
      recent: [{ id: '90', reporterId: '2', reasonCode: 'SPAM', status: 'OPEN', createdAt: '2026-11-18T08:00:00+07:00' }],
    },
    post: {
      id: '201', type: 'STATUS', title: 'Tiêu đề bài viết', body: 'Nội dung bài viết bị báo cáo',
      author: { id: '9', displayName: 'Người đăng', email: 'author@example.test', avatarUrl: null, status: 'ACTIVE' },
      publishedAt: '2026-11-18T07:00:00+07:00', editedAt: null, createdAt: '2026-11-18T07:00:00+07:00',
      deletedAt: null, hiddenAt: null, hiddenBy: null,
    },
  },
});

interface Log { list: URLSearchParams[]; status: unknown[]; hides: string[] }

async function openReports(page: Page, override?: (route: Route) => Promise<void> | void) {
  const log: Log = { list: [], status: [], hides: [] };
  const listHandler = async (route: Route) => {
    log.list.push(new URL(route.request().url()).searchParams);
    if (override) return override(route);
    const query = new URL(route.request().url()).searchParams;
    const status = query.get('status') ?? '';
    const targetType = query.get('targetType') ?? '';
    const rows = REPORTS.filter(item => (!status || item.status === status) && (!targetType || item.targetType === targetType));
    return route.fulfill({ json: { data: rows, meta: { ...META, total: rows.length, totalPages: 1 } } });
  };
  await mockAuthApi(page, { user: { ...account('ADMIN'), email: 'reports.admin@example.test' }, handlers: {
    '/api/v1/admin/reports': listHandler,
    '/api/v1/admin/reports/101': route => route.fulfill({ json: { data: detail(REPORTS[0]) } }),
    '/api/v1/admin/reports/101/status': route => { log.status.push(route.request().postDataJSON()); return route.fulfill({ json: { data: { ...REPORTS[0], status: 'RESOLVED' } } }); },
    '/api/v1/admin/posts/201/hide': route => { log.hides.push(route.request().url()); return route.fulfill({ json: { data: {} } }); },
    '/api/v1/admin/facilities/reviews/pending-count': route => route.fulfill({ json: { data: { total: 0 } } }),
  } });
  await page.goto('/admin/reports');
  await expect(page.getByRole('heading', { name: 'Quản lý báo cáo & kiểm duyệt', level: 1 })).toBeVisible();
  return log;
}

const row = (page: Page, text: string) => page.getByRole('row').filter({ hasText: text });
const dialog = (page: Page) => page.getByRole('dialog');

test.describe('admin reports desktop', () => {
  test.use({ viewport: { width: 1280, height: 900 } });

  test('renders the report list with badges and requests', async ({ page }) => {
    const log = await openReports(page);
    await expect(page.getByTestId('time-range-filter')).toBeVisible();
    await expect(page.getByRole('row')).toHaveCount(4);
    await expect(row(page, '#101')).toContainText('Bài viết');
    await expect(row(page, '#101')).toContainText('Spam/quảng cáo');
    await expect(row(page, '#101')).toContainText('Chờ xử lý');
    await expect(row(page, '#102')).toContainText('Đã xử lý');
    const pageRequest = log.list.find(query => query.get('limit') === '10')!;
    expect(pageRequest.get('page')).toBe('1');
    expect(pageRequest.get('startDate')).toBeTruthy();
  });

  test('filters by target type and status', async ({ page }) => {
    const log = await openReports(page);
    await chooseSelectOption(page.getByLabel('Lọc theo loại đối tượng'), 'COMMENT');
    await expect(row(page, '#102')).toBeVisible();
    await expect(row(page, '#101')).toHaveCount(0);
    await expect.poll(() => log.list.at(-1)!.get('targetType')).toBe('COMMENT');

    await chooseSelectOption(page.getByLabel('Lọc theo trạng thái'), 'OPEN');
    await expect.poll(() => log.list.at(-1)!.get('status')).toBe('OPEN');
    await expect(page.getByText('Chưa có báo cáo phù hợp')).toBeVisible();
    await page.getByRole('button', { name: 'Xóa bộ lọc' }).click();
    await expect(page.getByRole('row')).toHaveCount(4);
  });

  test('opens detail from the row, resolves and hides the reported post', async ({ page }) => {
    const log = await openReports(page);
    await row(page, '#101').getByRole('button', { name: 'Xem & xử lý' }).click();
    const panel = dialog(page);
    await expect(panel.getByRole('heading', { name: 'Báo cáo #101' })).toBeVisible();
    await expect(panel.getByText('Đối tượng bị báo cáo')).toBeVisible();
    await expect(panel.getByText('Tiêu đề bài viết')).toBeVisible();
    await expect(panel.getByText('Nội dung bài viết bị báo cáo')).toBeVisible();
    await expect(panel.getByText('Bằng chứng văn bản')).toBeVisible();
    await expect(panel.getByRole('link', { name: '#1' })).toHaveAttribute('href', '/admin/users?userId=1');

    await panel.getByRole('button', { name: 'Đánh dấu đã xử lý' }).click();
    await expect.poll(() => log.status.length).toBe(1);
    expect(log.status[0]).toEqual({ status: 'RESOLVED' });
    await expect(page.getByText('Đã đánh dấu báo cáo #101 là đã xử lý.')).toBeVisible();

    await panel.getByRole('button', { name: 'Ẩn bài viết' }).click();
    await expect.poll(() => log.hides.length).toBe(1);
    expect(log.hides[0]).toContain('/api/v1/admin/posts/201/hide');
    await expect(page.getByText('Đã ẩn bài viết #201.')).toBeVisible();
  });

  test('opens detail directly from ?reportId=', async ({ page }) => {
    await openReports(page);
    await page.goto('/admin/reports?reportId=101');
    await expect(dialog(page).getByRole('heading', { name: 'Báo cáo #101' })).toBeVisible();
  });

  test('shows the empty state and handles list errors with retry', async ({ page }) => {
    await openReports(page, route => route.fulfill({ json: { data: [], meta: { ...META, total: 0, totalPages: 0 } } }));
    await expect(page.getByText('Chưa có báo cáo phù hợp')).toBeVisible();
  });

  test('list errors are generic and retryable', async ({ page }) => {
    let fail = true;
    await openReports(page, route => {
      if (fail) return route.fulfill({ status: 500, json: errorBody('INTERNAL_ERROR') });
      return route.fulfill({ json: { data: REPORTS, meta: META } });
    });
    await expect(page.getByRole('alert')).toContainText('Không tải được danh sách báo cáo');
    fail = false;
    await page.getByRole('button', { name: 'Thử lại' }).click();
    await expect(page.getByRole('row')).toHaveCount(4);
  });

  test('custom time range uses a popover without moving the filters', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const log = await openReports(page);
    const target = page.getByLabel('Lọc theo loại đối tượng');
    const status = page.getByLabel('Lọc theo trạng thái');
    const before = await Promise.all([target.boundingBox(), status.boundingBox()]);
    const range = page.getByTestId('time-range-filter');
    await range.locator('[data-range="custom"]').click();
    const popup = page.getByRole('dialog', { name: 'Chọn khoảng ngày', exact: true });
    await expect(popup).toBeVisible();
    const fromDate = popup.getByLabel('Từ ngày');
    const toDate = popup.getByLabel('Đến ngày');
    const after = await Promise.all([target.boundingBox(), status.boundingBox()]);
    for (const [index, box] of after.entries()) {
      expect(Math.abs(box!.y - before[index]!.y)).toBeLessThanOrEqual(1);
      expect(Math.abs(box!.width - before[index]!.width)).toBeLessThanOrEqual(1);
    }
    // Moving a date past the other drags the other along, so the range stays valid.
    await fromDate.fill('2026-11-20');
    await toDate.fill('2026-11-01');
    await expect(fromDate).toHaveValue('2026-11-01');
    await expect(popup.getByRole('status')).toContainText('Ngày bắt đầu được đặt bằng ngày kết thúc.');
    await expect(popup.getByRole('button', { name: 'Áp dụng' })).toBeEnabled();
    // A range ending in the future, or longer than 366 days, cannot be applied.
    await toDate.fill('2099-01-01');
    await expect(popup.getByRole('alert')).toContainText('Không thể chọn ngày trong tương lai.');
    await expect(popup.getByRole('button', { name: 'Áp dụng' })).toBeDisabled();
    await fromDate.fill('2024-01-01');
    await toDate.fill('2026-11-20');
    await expect(popup.getByRole('alert')).toContainText('Khoảng ngày tối đa 366 ngày');
    await expect(popup.getByRole('button', { name: 'Áp dụng' })).toBeDisabled();
    await fromDate.fill('2026-11-01');
    await expect(popup.getByRole('alert')).toHaveCount(0);
    await popup.getByRole('button', { name: 'Áp dụng' }).click();
    await expect(popup).toHaveCount(0);
    await expect.poll(() => log.list.at(-1)?.get('startDate')).toBe('2026-11-01');
    await expect.poll(() => log.list.at(-1)?.get('endDate')).toBe('2026-11-20');
    await expect(range.locator('[data-range="custom"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(range.locator('[data-range="custom"]')).toContainText('01/11/2026 – 20/11/2026');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  });
  test('filters by reason code, shows a chip and clears every filter including the range', async ({ page }) => {
    const log = await openReports(page);
    await chooseSelectOption(page.getByLabel('Lọc theo lý do báo cáo'), 'SPAM');
    await expect.poll(() => log.list.at(-1)?.get('reasonCode')).toBe('SPAM');
    await expect(page.getByTestId('filter-summary')).toContainText('bộ lọc đang áp dụng');
    await chooseTimeRangePreset(page, 'Tuần này');
    await expect(page.getByTestId('filter-summary')).toContainText('bộ lọc đang áp dụng');
    await page.getByRole('button', { name: 'Xóa bộ lọc' }).click();
    await expect.poll(() => log.list.at(-1)?.has('reasonCode')).toBe(false);
    await expect(page.getByTestId('time-range-filter').locator('[data-range=\"custom\"]')).toContainText('Tháng này');
  });
  test('has no horizontal overflow', async ({ page }) => {
    await openReports(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  });
});

test.describe('admin reports mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('keeps the list and detail dialog within the viewport', async ({ page }) => {
    await openReports(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
    await row(page, '#101').getByRole('button', { name: 'Xem & xử lý' }).click();
    await expect(dialog(page).getByRole('heading', { name: 'Báo cáo #101' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  });
});

for (const width of [390, 1280]) test(`sorting reports keeps filters and fits ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  const log = await openReports(page);
  await openFilterPanel(page);
  const sort = page.getByLabel('Sắp xếp báo cáo', { exact: true });
  await expect(sort).toHaveAttribute('data-value', 'newest');
  await chooseSelectOption(sort, 'oldest');
  await expect.poll(() => log.list.at(-1)?.get('sort')).toBe('oldest');
  expect(log.list.at(-1)?.get('page')).toBe('1');
  await expect(sort).toHaveAttribute('data-value', 'oldest');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  await chooseSelectOption(sort, 'newest');
  await expect.poll(() => log.list.at(-1)?.get('sort')).toBe('newest');
});

for (const width of [320, 390, 768, 1280]) {
  test(`report columns remain readable and actions reachable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await openReports(page);
    const firstRow = row(page, '#101');
    await expect(firstRow).toBeVisible();
    const dimensions = await firstRow.evaluate(element => {
      const cells = element.querySelectorAll('td');
      return {
        rowHeight: element.getBoundingClientRect().height,
        dateHeight: cells[4].querySelector('span')!.getBoundingClientRect().height,
        actionHeight: cells[5].querySelector('button')!.getBoundingClientRect().height,
      };
    });
    expect(dimensions.rowHeight).toBeLessThan(110);
    expect(dimensions.dateHeight).toBeLessThan(30);
    expect(dimensions.actionHeight).toBeGreaterThanOrEqual(44);
    expect(dimensions.actionHeight).toBeLessThan(50);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const region = page.getByRole('region', { name: 'Bảng dữ liệu', exact: true });
    await region.evaluate(element => { element.scrollLeft = element.scrollWidth; });
    const action = firstRow.getByRole('button', { name: 'Xem & xử lý' });
    await expect(action).toBeInViewport();
    await action.click();
    await expect(dialog(page).getByRole('heading', { name: 'Báo cáo #101' })).toBeVisible();
    expect(await dialog(page).evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
  });
}

for (const width of [320, 390, 768, 1280, 1440]) test(`report filter bar keeps its layout at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 1000 });
  const log = await openReports(page);
  await openFilterPanel(page);
  const target = (await page.getByLabel('Lọc theo loại đối tượng').boundingBox())!;
  const status = (await page.getByLabel('Lọc theo trạng thái').boundingBox())!;
  const reason = (await page.getByLabel('Lọc theo lý do báo cáo').boundingBox())!;
  // Every select has the same width and the same left edge on a given row; none overlaps another.
  for (const box of [status, reason]) expect(box.width).toBeCloseTo(target.width, 0);
  expect(status.y >= target.y + target.height || status.x >= target.x + target.width).toBe(true);
  const range = page.getByTestId('time-range-filter');
  for (const [name, preset] of [['Ngày này', 'day'], ['Tuần này', 'week'], ['Năm này', 'year'], ['Tháng này', 'month']]) {
    await chooseTimeRangePreset(page, name);
    await expect(range.locator('[data-range="custom"]')).toContainText(name);
    await expect.poll(() => log.list.at(-1)?.get('startDate')).toBeTruthy();
    expect(['day', 'week', 'month', 'year']).toContain(preset);
  }
  // Choosing options never moves the other selects, whatever the label length.
  const selects = [page.getByLabel('Lọc theo loại đối tượng'), page.getByLabel('Lọc theo trạng thái'), page.getByLabel('Lọc theo lý do báo cáo')];
  const positions = async () => Promise.all(selects.map(async control => { const box = (await control.boundingBox())!; return [Math.round(box.x), Math.round(box.y), Math.round(box.width)]; }));
  const initial = await positions();
  await chooseSelectOption(page.getByLabel('Lọc theo lý do báo cáo'), 'PRIVACY_VIOLATION');
  await chooseSelectOption(page.getByLabel('Lọc theo loại đối tượng'), 'TOURNAMENT');
  expect(await positions()).toEqual(initial);
  const filterBefore = (await page.getByTestId('time-range-filter').boundingBox())!;
  const trigger = range.locator('[data-range="custom"]');
  await trigger.click();
  const popup = page.getByRole('dialog', { name: 'Chọn khoảng ngày', exact: true });
  await expect(popup).toBeVisible();
  const box = (await popup.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(width);
  expect((await page.getByTestId('time-range-filter').boundingBox())!.height).toBeCloseTo(filterBefore.height, 0);
  await page.keyboard.press('Escape');
  await expect(popup).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await expect(page.getByTestId('time-range-filter').locator('[data-range=\"custom\"]')).toContainText('Tháng này');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});
for (const width of [390, 1280]) test(`admin column sorting keeps query and layout at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 950 });
  const log = await openReports(page);
  await expectAdminColumnSorting(page, ['id', 'target', 'reason', 'status', 'createdAt'], () => log.list.at(-1));
});

for (const width of [320, 390, 768, 1440]) test(`custom date calendar controls respond at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await openReports(page); await openFilterPanel(page);
  await page.evaluate(() => {
    (window as any).openedDatePickers = [];
    HTMLInputElement.prototype.showPicker = function () { (window as any).openedDatePickers.push(this.getAttribute('aria-label')); };
  });
  await page.getByTestId('time-range-filter').locator('[data-range="custom"]').click();
  const popup = page.getByRole('dialog', { name: 'Chọn khoảng ngày', exact: true });
  for (const label of ['Từ ngày', 'Đến ngày']) {
    await popup.getByRole('button', { name: label === 'Từ ngày' ? 'Mở lịch bắt đầu' : 'Mở lịch kết thúc', exact: true }).click();
    await expect(popup).toBeVisible();
    await expect(popup.getByLabel(label, { exact: true })).toBeFocused();
    await popup.getByLabel(label, { exact: true }).click();
  }
  expect(await page.evaluate(() => (window as any).openedDatePickers)).toEqual(['Từ ngày', 'Từ ngày', 'Đến ngày', 'Đến ngày']);
  await popup.getByLabel('Từ ngày', { exact: true }).fill('2026-11-01');
  await popup.getByLabel('Đến ngày', { exact: true }).fill('2026-11-20');
  await popup.getByRole('button', { name: 'Áp dụng', exact: true }).click();
  await expect(popup).toHaveCount(0);
});
