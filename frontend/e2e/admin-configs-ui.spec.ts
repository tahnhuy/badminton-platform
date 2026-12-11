import { expect, test, type Page, type Route } from '@playwright/test';
import { chooseSelectOption } from './e2e-helpers';
import { account, errorBody, mockAuthApi } from './auth-ui-mocks';
import type { ConfigItem } from '../src/features/admin/configs/types/config';

/** UI contract tests for /admin/configs (mocked API, no backend). */

const config = (overrides: Partial<ConfigItem>): ConfigItem => ({
  configKey: '', configValue: '', valueType: 'integer', domain: 'booking', description: '',
  documentedDefault: '', usingDefault: false, updatedAt: null, updatedBy: null, editable: true,
  allowedValues: null, min: null, max: null, ...overrides,
});

const BASE: ConfigItem[] = [
  config({ configKey: 'BOOKING_ENABLED', configValue: 'true', valueType: 'boolean', description: 'Bật hoặc tắt đặt sân.' }),
  config({ configKey: 'BOOKING_MIN_DURATION_MINUTES', configValue: '60', min: 30, max: 240, description: 'Tối thiểu.' }),
  config({ configKey: 'BOOKING_MAX_DURATION_MINUTES', configValue: '180', min: 30, max: 480, description: 'Tối đa.' }),
  config({ configKey: 'BOOKING_SLOT_STEP_MINUTES', configValue: '5', valueType: 'enum', allowedValues: ['5', '10', '15', '20', '30', '60'], description: 'Bước đặt sân.' }),
  config({ configKey: 'TOURNAMENT_ENABLED', configValue: 'false', valueType: 'boolean', domain: 'tournament', description: 'Bật giải.' }),
  config({ configKey: 'LEGACY_READONLY', configValue: 'a', valueType: 'enum', domain: 'report', editable: false, allowedValues: ['a', 'b'], description: 'Cấu hình cũ.' }),
];

interface Log { list: URLSearchParams[]; updates: Array<{ key: string; body: unknown }> }

function updateHandler(key: string, state: Map<string, ConfigItem>, log: Log) {
  return (route: Route) => {
    const body = route.request().postDataJSON() as { value: string | number | boolean };
    const current = state.get(key)!;
    const updated = { ...current, configValue: String(body.value), updatedAt: '2026-11-20T12:00:00+07:00', updatedBy: 7 };
    state.set(key, updated);
    log.updates.push({ key, body });
    return route.fulfill({ json: { data: updated } });
  };
}

async function openConfigs(page: Page, path = '/admin/configs', override?: (route: Route) => Promise<void> | void, expand = true) {
  const log: Log = { list: [], updates: [] };
  const state = new Map(BASE.map(item => [item.configKey, item]));
  const handlers = Object.fromEntries(['BOOKING_ENABLED', 'BOOKING_MIN_DURATION_MINUTES', 'BOOKING_MAX_DURATION_MINUTES', 'BOOKING_SLOT_STEP_MINUTES']
    .map(key => [`/api/v1/admin/configs/${key}`, updateHandler(key, state, log)]));
  await mockAuthApi(page, { user: { ...account('ADMIN'), email: 'configs.admin@example.test' }, handlers: {
    '/api/v1/admin/configs': route => {
      log.list.push(new URL(route.request().url()).searchParams);
      if (override) return override(route);
      return route.fulfill({ json: { data: [...state.values()], meta: { page: 1, limit: 500, total: state.size, totalPages: 1 } } });
    },
    ...handlers,
    '/api/v1/admin/facilities/reviews/pending-count': route => route.fulfill({ json: { data: { total: 0 } } }),
    '/api/v1/admin/reports': route => route.fulfill({ json: { data: [], meta: { page: 1, limit: 1, total: 0, totalPages: 0 } } }),
  } });
  await page.goto(path);
  await expect(page.getByRole('heading', { name: 'Cấu hình hệ thống', level: 1 })).toBeVisible();
  if (expand) {
    await page.getByRole('button', { name: 'Mở tất cả', exact: true })
      .or(page.getByRole('heading', { name: 'Không có cấu hình phù hợp' }))
      .or(page.getByRole('alert')).first().waitFor();
    const expandButton = page.getByRole('button', { name: 'Mở tất cả', exact: true });
    if (await expandButton.isVisible()) await expandButton.click();
  }
  return log;
}

const search = (page: Page) => page.getByLabel('Tìm theo chức năng hoặc mô tả...');
const article = (page: Page, text: string) => page.getByRole('article').filter({ hasText: text });

test('booking blocks reject max 190 at step 30 and reject incompatible step changes before saving', async ({ page }) => {
  const log = await openConfigs(page);
  const step = article(page, 'Bước giờ đặt sân');
  await chooseSelectOption(step.getByRole('combobox'), '30');
  await step.getByRole('button', { name: 'Lưu', exact: true }).click();
  await expect.poll(() => log.updates.length).toBe(1);
  const duration = article(page, 'Thời lượng đặt sân');
  await duration.getByLabel('Thời lượng đặt sân tối đa').fill('190');
  await expect(duration.getByRole('alert')).toContainText('bội số của bước đặt sân 30 phút');
  await expect(duration.getByRole('button', { name: 'Lưu', exact: true })).toBeDisabled();
  expect(log.updates.length).toBe(1);
  await duration.getByLabel('Thời lượng đặt sân tối đa').fill('210');
  await duration.getByRole('button', { name: 'Lưu', exact: true }).click();
  await expect.poll(() => log.updates.length).toBe(2);
  await chooseSelectOption(step.getByRole('combobox'), '20');
  await expect(step.getByRole('alert')).toContainText('bội số của bước đặt sân 20 phút');
  await expect(step.getByRole('button', { name: 'Lưu', exact: true })).toBeDisabled();
});

test.describe('admin configs desktop', () => {
  test.use({ viewport: { width: 1280, height: 900 } });

  test('hides retired settings and peer-rating adjustment while keeping tournament skill rating', async ({ page }) => {
    const skill = (configKey: string, valueType: ConfigItem['valueType'], configValue: string, editable = true) => config({
      configKey, valueType, configValue, editable, domain: 'player-skill-adjustment', min: valueType === 'integer' ? 0 : null, max: valueType === 'integer' ? 365 : null,
    });
    const items = [
      skill('PLAYER_SKILL_ADJUSTMENT_ENABLED', 'boolean', 'false', false),
      skill('PLAYER_SKILL_ADJUSTMENT_MIN_RATINGS', 'integer', '5', false),
      skill('PLAYER_SKILL_ADJUSTMENT_MIN_MATCHES', 'integer', '5'),
      skill('PLAYER_SKILL_ADJUSTMENT_THRESHOLD', 'integer', '1'),
      skill('PLAYER_SKILL_ADJUSTMENT_COOLDOWN_DAYS', 'integer', '14'),
      skill('SKILL_RATING_ENABLED', 'boolean', 'true'),
      ...['K', 'K_TENTATIVE', 'TENTATIVE_MATCHES', 'SCALE_D', 'HYSTERESIS', 'DOUBLES_FACTOR_PERCENT']
        .map(suffix => skill(`SKILL_RATING_${suffix}`, 'integer', '6')),
      ...['TOURNAMENT_REGISTRATION_PAYMENT_TIMEOUT_MINUTES', 'TOURNAMENT_RATING_ENABLED',
        'TOURNAMENT_NO_SHOW_GRACE_PERIOD_MINUTES', 'MATCHMAKING_REQUEST_EXPIRATION_MINUTES']
        .map(configKey => config({ configKey, configValue: '10', editable: false,
          domain: configKey.startsWith('TOURNAMENT') ? 'tournament' : 'matchmaking' })),
    ];
    await openConfigs(page, '/admin/configs', route => route.fulfill({ json: { data: items, meta: { page: 1, limit: 500, total: items.length, totalPages: 1 } } }));
    const card = article(page, 'Tự động điều chỉnh trình độ');
    await expect(card).toHaveCount(0);
    await expect(page.getByText('Tìm thấy 7 cấu hình')).toBeVisible();
    await expect(page.getByRole('article')).toHaveCount(7);
    await expect(page.getByRole('radio')).toHaveCount(2);
    await expect(page.getByRole('radio').first()).toBeEnabled();
    for (const label of [
      'Cập nhật trình độ từ kết quả giải', 'Hệ số thay đổi điểm sau xác nhận',
      'Hệ số thay đổi điểm khi còn tạm thời', 'Số trận để xác nhận trình độ',
      'Thang chênh lệch điểm dự đoán', 'Khoảng đệm lên và xuống cấp', 'Hệ số thay đổi điểm đánh đôi',
    ]) {
      await expect(page.getByRole('heading', { name: label, exact: true })).toBeVisible();
    }
    await search(page).fill('PLAYER_SKILL_ADJUSTMENT_MIN_MATCHES');
    await expect(page.getByRole('article')).toHaveCount(0);
    await search(page).fill('');
    await expect(page.getByText('Bật tự động điều chỉnh', { exact: true })).toHaveCount(0);
    await expect(page.getByText('Tắt tự động điều chỉnh', { exact: true })).toHaveCount(0);
  });

  test('renders domain sections, grouped cards and standalone cards', async ({ page }) => {
    const log = await openConfigs(page);
    await expect(page.getByText('Tìm thấy 6 cấu hình')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Đặt sân', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Giải đấu', exact: true })).toBeVisible();
    await expect(article(page, 'Thời lượng đặt sân')).toBeVisible();
    await expect(article(page, 'Cho phép đặt sân')).toBeVisible();
    await expect(article(page, 'Bật giải đấu')).toBeVisible();
    await expect(article(page, 'legacy readonly')).toContainText('Chỉ đọc');
    const searchBox = (await search(page).boundingBox())!;
    const countBox = (await page.getByText('Tìm thấy 6 cấu hình').boundingBox())!;
    // The result count sits in the filter bar, below the search box.
    expect(countBox.y).toBeGreaterThanOrEqual(searchBox.y + searchBox.height);
    expect(log.list[0].get('limit')).toBe('500');
  });

  test('filters by domain, search and clears back to the full list', async ({ page }) => {
    await openConfigs(page);
    await chooseSelectOption(page.getByLabel('Lọc theo nhóm cấu hình'), 'tournament');
    await expect(page.getByText('Tìm thấy 1 cấu hình')).toBeVisible();
    await expect(article(page, 'Bật giải đấu')).toBeVisible();
    await expect(article(page, 'Cho phép đặt sân')).toHaveCount(0);
    await expect(page.getByTestId('filter-summary')).toContainText('1 bộ lọc đang áp dụng');

    await chooseSelectOption(page.getByLabel('Lọc theo nhóm cấu hình'), '');
    await search(page).fill('thời lượng');
    await expect(article(page, 'Thời lượng đặt sân')).toBeVisible();
    await expect(article(page, 'Cho phép đặt sân')).toHaveCount(0);

    await page.getByRole('button', { name: 'Xóa bộ lọc' }).click();
    await expect(search(page)).toHaveValue('');
    await expect(page.getByText('Tìm thấy 6 cấu hình')).toBeVisible();
  });

  test('prefills the search from ?key=', async ({ page }) => {
    await openConfigs(page, '/admin/configs?key=BOOKING_ENABLED');
    await expect(search(page)).toHaveValue('BOOKING_ENABLED');
    await expect(article(page, 'Cho phép đặt sân')).toBeVisible();
    await expect(article(page, 'Thời lượng đặt sân')).toHaveCount(0);
  });

  test('saves a standalone boolean with the existing payload', async ({ page }) => {
    const log = await openConfigs(page);
    const card = article(page, 'Cho phép đặt sân');
    await card.getByLabel('Tạm tắt đặt sân').check();
    await card.getByRole('button', { name: 'Lưu' }).click();
    await expect.poll(() => log.updates.length).toBe(1);
    expect(log.updates[0]).toEqual({ key: 'BOOKING_ENABLED', body: { value: false } });
    await expect(page.getByText('Đã lưu "Cho phép đặt sân". Giá trị mới áp dụng trong tối đa 60 giây.')).toBeVisible();
    await expect(card).toContainText('Quản trị viên #7');
  });

  test('validates a pair and persists the upper bound first when the new lower exceeds it', async ({ page }) => {
    const log = await openConfigs(page);
    const group = article(page, 'Thời lượng đặt sân');
    const min = group.getByLabel('Thời lượng đặt sân tối thiểu');
    const max = group.getByLabel('Thời lượng đặt sân tối đa');

    await min.fill('200'); await max.fill('190');
    await expect(group.getByText('Thời lượng đặt sân tối thiểu không được lớn hơn thời lượng đặt sân tối đa.')).toBeVisible();
    await expect(group.getByRole('button', { name: 'Lưu' })).toBeDisabled();

    await max.fill('220');
    await group.getByRole('button', { name: 'Lưu' }).click();
    await expect.poll(() => log.updates.length).toBe(2);
    expect(log.updates.map(update => update.key)).toEqual(['BOOKING_MAX_DURATION_MINUTES', 'BOOKING_MIN_DURATION_MINUTES']);
    expect(log.updates.map(update => update.body)).toEqual([{ value: 220 }, { value: 200 }]);
    await expect(page.getByText('Đã lưu "Thời lượng đặt sân". Giá trị mới áp dụng trong tối đa 60 giây.')).toBeVisible();
  });

  test('warns on out-of-range integers and disables saving', async ({ page }) => {
    await openConfigs(page);
    const group = article(page, 'Thời lượng đặt sân');
    await group.getByLabel('Thời lượng đặt sân tối thiểu').fill('10');
    await expect(group.getByText('Thời lượng đặt sân tối thiểu phải từ 30 đến 240 phút.')).toBeVisible();
    await expect(group.getByRole('button', { name: 'Lưu' })).toBeDisabled();
  });

  test('announces loading before rendering cards', async ({ page }) => {
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    await openConfigs(page, '/admin/configs', async route => {
      await gate;
      return route.fulfill({ json: { data: BASE, meta: { page: 1, limit: 500, total: BASE.length, totalPages: 1 } } });
    }, false);
    await expect(page.getByRole('status').filter({ hasText: 'Đang tải cấu hình' })).toBeAttached();
    release();
    await page.getByRole('button', { name: 'Mở tất cả', exact: true }).click();
    await expect(article(page, 'Cho phép đặt sân')).toBeVisible();
  });

  test('recovers from list errors with retry', async ({ page }) => {
    let fail = true;
    await openConfigs(page, '/admin/configs', route => fail
      ? route.fulfill({ status: 500, json: errorBody('INTERNAL_ERROR') })
      : route.fulfill({ json: { data: BASE, meta: { page: 1, limit: 500, total: BASE.length, totalPages: 1 } } }));
    await expect(page.getByRole('alert')).toContainText('Không tải được danh sách cấu hình');
    fail = false;
    await page.getByRole('button', { name: 'Thử lại' }).click();
    await page.getByRole('button', { name: 'Mở tất cả', exact: true }).click();
    await expect(article(page, 'Cho phép đặt sân')).toBeVisible();
  });

  test('shows the empty state when there is no configuration', async ({ page }) => {
    await openConfigs(page, '/admin/configs', route => route.fulfill({ json: { data: [], meta: { page: 1, limit: 500, total: 0, totalPages: 0 } } }));
    await expect(page.getByText('Không có cấu hình phù hợp')).toBeVisible();
  });

  test('has no horizontal overflow', async ({ page }) => {
    await openConfigs(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  });
});

test.describe('admin configs mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('stacks cards and stays within the viewport', async ({ page }) => {
    await openConfigs(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
    await expect(article(page, 'Thời lượng đặt sân')).toBeVisible();
    await expect(page.getByText('Tìm thấy 6 cấu hình')).toBeVisible();
  });
});

for (const width of [390, 1280]) {
  test(`localizes ranking and partnership settings at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const items = [
      config({ configKey: 'TOURNAMENT_RANKING_BEST_N', configValue: '4', domain: 'tournament', description: 'Best results counted for the ranking' }),
      config({ configKey: 'TOURNAMENT_RANKING_WINDOW_MONTHS', configValue: '12', domain: 'tournament', description: 'Ranking window in months' }),
      config({ configKey: 'OWNER_PARTNERSHIP_ENABLED', configValue: 'true', domain: 'auth', valueType: 'boolean', description: 'The public Court Owner partnership form accepts new requests' }),
    ];
    await openConfigs(page, '/admin/configs', route => route.fulfill({ json: { data: items, meta: { page: 1, limit: 500, total: items.length, totalPages: 1 } } }));
    await expect(page.getByRole('spinbutton', { name: 'Số kết quả tốt nhất để tính xếp hạng', exact: true })).toHaveValue('4');
    await expect(page.getByRole('spinbutton', { name: 'Khoảng thời gian tính xếp hạng', exact: true })).toHaveValue('12');
    await expect(article(page, 'Số kết quả tốt nhất để tính xếp hạng')).toContainText('4 kết quả tốt nhất');
    await expect(page.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Khoảng thời gian tính xếp hạng', exact: true }) })).toContainText('12 tháng gần nhất');
    await expect(page.getByRole('radiogroup', { name: 'Tiếp nhận đăng ký hợp tác chủ sân' })).toContainText('Tạm ngừng nhận đăng ký');
    await expect(page.getByText('Ranking window in months', { exact: true })).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

for (const width of [390, 1280]) {
  test(`accordion keeps unsaved drafts and reveals search matches at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await openConfigs(page);
    const booking = page.getByRole('button', { name: /^Đặt sân/ });
    const field = page.getByRole('spinbutton', { name: 'Thời lượng đặt sân tối thiểu', exact: true });
    await field.fill('90');
    await booking.click();
    await expect(booking).toHaveAttribute('aria-expanded', 'false');
    await expect(field).toBeHidden();
    await booking.focus();
    await page.keyboard.press('Enter');
    await expect(field).toHaveValue('90');
    await page.getByRole('button', { name: 'Thu gọn tất cả', exact: true }).click();
    await expect(field).toBeHidden();
    await search(page).fill('Thời lượng');
    await expect(field).toBeVisible();
    await expect(field).toHaveValue('90');
    await search(page).fill('');
    await page.getByRole('button', { name: 'Mở tất cả', exact: true }).click();
    await expect(page.getByRole('button', { name: /^Giải đấu/ })).toHaveAttribute('aria-expanded', 'true');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

test('configuration groups are collapsed by default', async ({ page }) => {
  await openConfigs(page, '/admin/configs', undefined, false);
  const booking = page.getByRole('button', { name: 'Đặt sân', exact: true });
  await expect(booking).toHaveAttribute('aria-expanded', 'false');
  await expect(article(page, 'Cho phép đặt sân')).toBeHidden();
  await booking.click();
  await expect(article(page, 'Cho phép đặt sân')).toBeVisible();
});

for (const width of [390, 1280]) test(`Admin changes facility photo bounds at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  const items = [
    config({ configKey: 'FACILITY_IMAGE_UPLOAD_ENABLED', configValue: 'true', valueType: 'boolean' }),
    config({ configKey: 'FACILITY_IMAGE_MIN_COUNT', configValue: '3', min: 1, max: 10, usingDefault: true }),
    config({ configKey: 'FACILITY_IMAGE_MAX_COUNT', configValue: '10', min: 1, max: 10, usingDefault: true }),
  ];
  const log = await openConfigs(page, '/admin/configs', route => route.fulfill({ json: { data: items, meta: { page: 1, limit: 500, total: 3, totalPages: 1 } } }));
  for (const item of items) await page.route(`**/api/v1/admin/configs/${item.configKey}`, updateHandler(item.configKey, new Map(items.map(value => [value.configKey, value])), log));
  const group = article(page, 'Số ảnh cơ sở');
  const min = group.getByLabel('Số ảnh cơ sở tối thiểu');
  const max = group.getByLabel('Số ảnh cơ sở tối đa');
  const minBox = (await min.boundingBox())!;
  const maxBox = (await max.boundingBox())!;
  expect(Math.abs(minBox.y - maxBox.y)).toBeLessThanOrEqual(1);
  await min.fill('5'); await max.fill('4');
  await expect(group.getByRole('button', { name: 'Lưu', exact: true })).toBeDisabled();
  await min.fill('2'); await max.fill('11');
  await expect(group.getByRole('alert')).toContainText('từ 1 đến 10 ảnh');
  await expect(group.getByRole('button', { name: 'Lưu', exact: true })).toBeDisabled();
  await max.fill('4');
  await group.getByRole('button', { name: 'Lưu', exact: true }).click();
  await expect.poll(() => log.updates.map(update => ({ key: update.key, body: update.body }))).toEqual([
    { key: 'FACILITY_IMAGE_MIN_COUNT', body: { value: 2 } },
    { key: 'FACILITY_IMAGE_MAX_COUNT', body: { value: 4 } },
  ]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});

for (const width of [390, 1280]) test(`Admin can disable facility photo uploads at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  const item = config({ configKey: 'FACILITY_IMAGE_UPLOAD_ENABLED', configValue: 'true', valueType: 'boolean', documentedDefault: 'true' });
  const items = [item, config({ configKey: 'FACILITY_IMAGE_MIN_COUNT', configValue: '3', min: 1, max: 10, usingDefault: true }), config({ configKey: 'FACILITY_IMAGE_MAX_COUNT', configValue: '10', min: 1, max: 10, usingDefault: true })];
  const log = await openConfigs(page, '/admin/configs', route => route.fulfill({ json: { data: items, meta: { page: 1, limit: 500, total: 3, totalPages: 1 } } }));
  await page.route('**/api/v1/admin/configs/FACILITY_IMAGE_UPLOAD_ENABLED', updateHandler(item.configKey, new Map([[item.configKey, item]]), log));
  const card = article(page, 'Cho phép thêm và thay đổi ảnh cơ sở');
  await expect(page.getByRole('article')).toHaveCount(1);
  const min = card.getByLabel('Số ảnh cơ sở tối thiểu', { exact: true });
  const max = card.getByLabel('Số ảnh cơ sở tối đa', { exact: true });
  const left = (await min.boundingBox())!;
  const right = (await max.boundingBox())!;
  expect(Math.abs(left.y - right.y)).toBeLessThanOrEqual(1);
  expect(left.x + left.width).toBeLessThanOrEqual(right.x);
  await min.fill('0');
  await expect(card.getByRole('button', { name: 'Lưu', exact: true })).toBeDisabled();
  await card.getByLabel('Tạm tắt thêm ảnh', { exact: true }).check();
  await expect(min).toHaveCount(0);
  await expect(max).toHaveCount(0);
  await card.getByRole('button', { name: 'Lưu', exact: true }).click();
  await expect.poll(() => log.updates).toEqual([{ key: item.configKey, body: { value: false } }]);
  await expect(card.getByLabel('Tạm tắt thêm ảnh', { exact: true })).toBeChecked();
});

test('enabling photo uploads saves valid paired limits before enabling', async ({ page }) => {
  const items = [
    config({ configKey: 'FACILITY_IMAGE_UPLOAD_ENABLED', configValue: 'false', valueType: 'boolean' }),
    config({ configKey: 'FACILITY_IMAGE_MIN_COUNT', configValue: '3', min: 1, max: 10 }),
    config({ configKey: 'FACILITY_IMAGE_MAX_COUNT', configValue: '4', min: 1, max: 10 }),
  ];
  const log = await openConfigs(page, '/admin/configs', route => route.fulfill({ json: { data: items, meta: { page: 1, limit: 500, total: 3, totalPages: 1 } } }));
  const state = new Map(items.map(item => [item.configKey, item]));
  for (const item of items) await page.route(`**/api/v1/admin/configs/${item.configKey}`, updateHandler(item.configKey, state, log));
  const card = article(page, 'Cho phép thêm và thay đổi ảnh cơ sở');
  await expect(page.getByRole('article')).toHaveCount(1);
  await expect(card.getByRole('spinbutton')).toHaveCount(0);
  await card.getByLabel('Cho phép thêm ảnh', { exact: true }).check();
  await card.getByLabel('Số ảnh cơ sở tối thiểu').fill('5');
  await card.getByLabel('Số ảnh cơ sở tối đa').fill('6');
  await card.getByRole('button', { name: 'Lưu', exact: true }).click();
  await expect.poll(() => log.updates).toEqual([
    { key: 'FACILITY_IMAGE_MAX_COUNT', body: { value: 6 } },
    { key: 'FACILITY_IMAGE_MIN_COUNT', body: { value: 5 } },
    { key: 'FACILITY_IMAGE_UPLOAD_ENABLED', body: { value: true } },
  ]);
});
