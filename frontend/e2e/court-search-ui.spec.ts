import { chooseLocation, HCM_WARD } from './location-helpers';
import { expect, test, type Page, type Route } from '@playwright/test';
import { account, errorBody, mockAuthApi } from './auth-ui-mocks';

/** D03 contract UI tests for /courts with an in-memory court search API (no backend). */
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date());
const tomorrow = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date(Date.now() + 86_400_000));

const facility = (id: number, name: string, district: string, city: string) => ({
  id, name, address: `${id} Đường Mẫu, ${district}`, ward: null, district, city, phone: '0900000000', openingTime: '05:30:00', closingTime: '23:00:00',
});
const FACILITIES = [
  { f: facility(1, 'CLB Alpha Quận 7', 'Quận 7', 'Hồ Chí Minh'), courts: 20, price: 80000 },
  { f: facility(2, 'Sân Beta Gò Vấp', 'Quận Gò Vấp', 'Hồ Chí Minh'), courts: 8, price: 90000 },
  { f: facility(3, 'Gamma Arena', 'Cầu Giấy', 'Hà Nội'), courts: 2, price: 100000 },
  ...Array.from({ length: 9 }, (_, i) => ({ f: facility(i + 4, `Sân Phụ ${i + 4}`, 'Bình Thạnh', 'Hồ Chí Minh'), courts: 4, price: 110000 })),
];
const ITEMS = FACILITIES.map(({ f, courts, price }) => ({
  facility: f, priceFrom: price,
  courts: Array.from({ length: courts }, (_, i) => ({ id: f.id * 100 + i + 1, name: `Sân ${String(i + 1).padStart(2, '0')}`, description: null, priceFrom: price })),
  // Plan 20: card data. Alpha has a cover, four amenities and two more than the card shows.
  courtCount: courts, availableCourtCount: null as number | null,
  amenities: f.id === 1 ? ['PARKING', 'AIR_CONDITIONING', 'SHOWER', 'LOCKER', 'WIFI'] : f.id === 2 ? ['PARKING'] : [],
  images: f.id === 1 ? [1, 2, 3].map(id => ({ url: `/api/v1/media/${id}0`, thumbUrl: `/api/v1/media/${id}1` })) : [],
  cover: f.id === 1 ? { url: '/api/v1/media/10', thumbUrl: '/api/v1/media/11' } : null,
}));
const COURT_IDS = ITEMS.flatMap(item => item.courts.map(c => c.id));

interface SearchLog { requests: URLSearchParams[] }
/** In-memory `GET /api/v1/facilities`: filters like the server and pages by facility. */
function facilitiesApi(log: SearchLog, override?: (route: Route) => Promise<void> | void) {
  return async (route: Route) => {
    const query = new URL(route.request().url()).searchParams;
    log.requests.push(query);
    if (override) return override(route);
    const city = query.get('city') === '79' ? 'Hồ Chí Minh' : query.get('city') === '01' ? 'Hà Nội' : query.get('city') ?? ''; const district = query.get('district') ?? '';
    const ward = query.get('ward');
    const name = (query.get('name') ?? '').toLowerCase();
    const page = Number(query.get('page') ?? 1); const limit = Number(query.get('limit') ?? 10);
    let rows = ITEMS.filter(i => i.facility.city.includes(city) && i.facility.district.includes(district));
    if (ward) rows = rows.filter(i => ward === HCM_WARD.code && i.facility.district.includes('Gò Vấp'));
    if (name) rows = rows.filter(i => i.facility.name.toLowerCase().includes(name) || i.courts.some(c => c.name.toLowerCase().includes(name)));
    if (query.get('startTime')) rows = rows.filter(i => i.facility.id !== 3); // Gamma is busy in any window
    const amenities = (query.get('amenities') ?? '').split(',').filter(Boolean);
    if (amenities.length) rows = rows.filter(i => amenities.every(code => i.amenities.includes(code)));
    if (query.get('sort') === 'name') rows = [...rows].sort((a, b) => a.facility.name.localeCompare(b.facility.name, 'vi'));
    if (query.get('sort') === 'price_desc') rows = [...rows].sort((a, b) => b.priceFrom - a.priceFrom);
    const windowed = Boolean(query.get('startTime'));
    const data = rows.slice((page - 1) * limit, page * limit).map(i => ({ ...i, availableCourtCount: windowed ? Math.max(1, i.courtCount - 1) : null }));
    return route.fulfill({ json: { data, meta: { page, limit, total: rows.length, totalPages: Math.ceil(rows.length / limit) } } });
  };
}
async function openCourts(page: Page, path = '/courts', override?: (route: Route) => Promise<void> | void) {
  const log: SearchLog = { requests: [] };
  await mockAuthApi(page, {
    user: account(),
    handlers: {
      '/api/v1/facilities': facilitiesApi(log, override),
      ...Object.fromEntries([11, 21, 31].map(id => [`/api/v1/media/${id}`, (route: Route) => route.fulfill({ path: 'e2e/profile-live/fixtures/avatar.png', contentType: 'image/png' })])),
      // Opening a card lands on the facility page: give it a minimal facility.
      ...Object.fromEntries(FACILITIES.map(({ f }) => [`/api/v1/facilities/${f.id}`, (route: Route) => route.fulfill({ json: { data: { ...f, description: null, status: 'ACTIVE', courts: [], images: [], amenities: [], rules: null, priceRange: null } } })])),
      ...Object.fromEntries(FACILITIES.map(({ f }) => [`/api/v1/facilities/${f.id}/availability`, (route: Route) => route.fulfill({ json: { data: { date: new URL(route.request().url()).searchParams.get('date'), durationMinutes: null, openingTime: f.openingTime, closingTime: f.closingTime, courts: [] } } })])),
      ...Object.fromEntries(COURT_IDS.map(id => [`/api/v1/courts/${id}/availability`, (route: Route) => route.fulfill({ status: 404, json: errorBody('COURT_NOT_FOUND') })])),
    },
  });
  await page.goto(path);
  return log;
}
const summary = (page: Page) => page.locator('#court-results-heading');
const facilityCard = (page: Page, name: string) => page.getByRole('article', { name });
const field = (page: Page, label: string) => page.getByLabel(label, { exact: true });
const search = (page: Page) => ({ click: async () => {
  const apply = page.getByRole('button', { name: 'Áp dụng', exact: true });
  if (await apply.isVisible()) await apply.click();
  else await field(page, 'Tên sân hoặc cơ sở').press('Enter');
} });

test.describe('desktop', () => {
  test.use({ viewport: { width: 1280, height: 900 } });

  test('pages by facility; the whole card opens the facility and one action books', async ({ page }) => {
    const log = await openCourts(page);
    await expect(summary(page)).toContainText('Có 12 cơ sở phù hợp');
    await expect(page.locator('main').getByRole('heading', { level: 3 })).toHaveCount(10);
    const alpha = facilityCard(page, 'CLB Alpha Quận 7');
    await expect(alpha.getByRole('img', { name: 'Ảnh 1 của CLB Alpha Quận 7' })).toHaveAttribute('src', '/api/v1/media/11');
    await expect(alpha.getByRole('list', { name: 'Tiện ích' }).getByRole('listitem')).toHaveText(['Chỗ gửi xe', 'Máy lạnh', 'Phòng tắm', '+2 tiện ích khác']);
    await expect(alpha).toContainText('80.000đ');
    await expect(alpha.getByRole('link', { name: 'CLB Alpha Quận 7', exact: true })).toHaveAttribute('href', `/facilities/1?date=${today}`);
    await expect(alpha.getByRole('link')).toHaveCount(3); // photo, stretched title and booking links
    await alpha.click({ position: { x: 60, y: 60 } }); // anywhere on the card (here the photo) opens the facility
    await expect(page).toHaveURL(`/facilities/1?date=${today}`);
    await expect(page.getByRole('heading', { level: 1, name: 'CLB Alpha Quận 7', exact: true })).toBeVisible();
    await page.goBack();
    await expect(alpha.getByRole('link', { name: 'Đặt sân tại CLB Alpha Quận 7' })).toHaveAttribute('href', `/facilities/1?date=${today}#dat-san`);
    await expect(facilityCard(page, 'Gamma Arena').getByRole('img')).toHaveCount(0); // court-line art, decorative
    expect(log.requests[0].get('limit')).toBe('10');
    await expect(page.getByText(/^Còn trống/)).toHaveCount(0); // no window: no free-court badge
  });

  test('searching by area alone works with the default date', async ({ page }) => {
    const log = await openCourts(page);
    await expect(summary(page)).toContainText('12 cơ sở');
    await chooseLocation(page, 'city', 'Hà Nội'); await search(page).click();
    await expect(summary(page)).toContainText('Có 1 cơ sở phù hợp');
    const last = log.requests.at(-1)!;
    expect(last.get('city')).toBe('01'); expect(last.get('date')).toBe(today); expect(last.has('startTime')).toBe(false);
    await expect(page).toHaveURL(/city=01/);
    await expect(page.getByRole('alert')).toHaveCount(0);
  });

  test('searches by court or facility name', async ({ page }) => {
    const log = await openCourts(page);
    await expect(summary(page)).toContainText('12 cơ sở');
    await field(page, 'Tên sân hoặc cơ sở').fill('Beta'); await search(page).click();
    await expect(summary(page)).toContainText('Có 1 cơ sở phù hợp');
    await expect(facilityCard(page, 'Sân Beta Gò Vấp')).toBeVisible();
    expect(log.requests.at(-1)!.get('name')).toBe('Beta');
    await expect(page).toHaveURL(/name=Beta/);
    await field(page, 'Tên sân hoặc cơ sở').fill('Gamma'); await search(page).click();
    await expect(summary(page)).toContainText('Có 1 cơ sở phù hợp');
    await expect(facilityCard(page, 'Gamma Arena')).toBeVisible();
    await page.getByRole('button', { name: 'Xóa tất cả' }).click();
    await expect(page).toHaveURL('/courts'); await expect(summary(page)).toContainText('12 cơ sở');
  });

  test('text filters search live without submitting', async ({ page }) => {
    const log = await openCourts(page);
    await expect(summary(page)).toContainText('12 cơ sở');
    await field(page, 'Tên sân hoặc cơ sở').fill('Beta');
    await expect(summary(page)).toContainText('Có 1 cơ sở phù hợp');
    expect(log.requests.at(-1)!.get('name')).toBe('Beta');
    await expect(page).toHaveURL(/name=Beta/);
    await page.getByRole('button', { name: 'Xóa tên sân đang tìm' }).click();
    await expect(summary(page)).toContainText('Có 12 cơ sở phù hợp');
    await chooseLocation(page, 'city', 'Hồ Chí Minh');
    await chooseLocation(page, 'ward', 'Phường Gò Vấp');
    await expect(summary(page)).toContainText('Có 1 cơ sở phù hợp');
    expect(log.requests.at(-1)!.get('ward')).toBe(HCM_WARD.code);
  });

  test('area search only applies a selection, supports aliases and resets the ward with its province', async ({ page }) => {
    const log = await openCourts(page);
    await expect(summary(page)).toContainText('12 cơ sở');
    const city = field(page, 'Tỉnh / thành phố');
    await city.click();
    await page.getByRole('textbox', { name: 'Tìm tỉnh / thành phố' }).fill('HN');
    await expect(page.getByRole('option', { name: 'Hà Nội', exact: true })).toBeVisible();
    expect(log.requests.at(-1)!.has('city')).toBe(false);
    await page.getByRole('option', { name: 'Hà Nội', exact: true }).click();
    await expect(summary(page)).toContainText('Có 1 cơ sở phù hợp');
    await chooseLocation(page, 'ward', 'Phường Ba Đình');
    await expect(page).toHaveURL(/ward=00004/);
    await chooseLocation(page, 'city', 'Hồ Chí Minh');
    await expect(page).not.toHaveURL(/ward=/);
    await expect(field(page, 'Phường / xã')).toContainText('Chọn địa phương');
  });

  test('desktop dialog confirms time and removable chips retain match context', async ({ page }) => {
    const log = await openCourts(page, '/courts?matchId=12&name=Alpha&district=Quận+7');
    await expect(summary(page)).toContainText('1 cơ sở');
    await expect(field(page, 'Ngày chơi')).toHaveCount(0);
    const before = log.requests.length;
    const trigger = page.getByRole('button', { name: 'Ngày & giờ', exact: true });
    await trigger.click();
    await field(page, 'Từ giờ').fill('18:00');
    await field(page, 'Đến giờ').fill('20:00');
    await page.getByRole('button', { name: 'Hủy', exact: true }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(trigger).toBeFocused();
    expect(log.requests.length).toBe(before);
    await expect(page).not.toHaveURL(/from=/);
    await trigger.click();
    await search(page).click();
    await expect(trigger).toContainText('18:00–20:00');
    await page.getByRole('button', { name: 'Bỏ lọc Alpha', exact: true }).click();
    await expect(page).not.toHaveURL(/name=/);
    await expect(field(page, 'Tên sân hoặc cơ sở')).toHaveValue('');
    await page.getByRole('button', { name: 'Bỏ lọc Quận 7', exact: true }).click();
    await expect(page).not.toHaveURL(/district=/);
    await page.getByRole('button', { name: 'Xóa tất cả', exact: true }).click();
    await expect(page).toHaveURL('/courts?matchId=12');
    await expect(summary(page)).toContainText('12 cơ sở');
    expect(log.requests.at(-1)!.get('limit')).toBe('10');
    expect(log.requests.at(-1)!.has('startTime')).toBe(false);
  });

  test('time window needs both ends in order and sends nothing until valid', async ({ page }) => {
    const log = await openCourts(page); await expect(summary(page)).toContainText('12 cơ sở');
    const sent = log.requests.length;
    await page.getByRole('button', { name: 'Ngày & giờ', exact: true }).click();
    await field(page, 'Từ giờ').fill('18:00'); await search(page).click();
    await expect(page.getByText('Chọn cả giờ kết thúc.')).toBeVisible();
    await field(page, 'Đến giờ').fill('17:00'); await search(page).click();
    await expect(page.getByText('Giờ kết thúc phải sau giờ bắt đầu.')).toBeVisible();
    await expect(field(page, 'Đến giờ')).toHaveAttribute('aria-invalid', 'true');
    expect(log.requests.length).toBe(sent);
  });

  test('window search shows the free badge and keeps state in the URL', async ({ page }) => {
    const log = await openCourts(page); await expect(summary(page)).toContainText('12 cơ sở');
    await page.getByRole('button', { name: 'Ngày & giờ', exact: true }).click();
    await field(page, 'Ngày chơi').fill(tomorrow); await field(page, 'Từ giờ').fill('18:00'); await field(page, 'Đến giờ').fill('20:00');
    await search(page).click();
    await expect(summary(page)).toContainText('Có 11 cơ sở phù hợp · trống 18:00–20:00');
    await expect(facilityCard(page, 'CLB Alpha Quận 7').getByText('Còn trống 19/20 sân')).toBeVisible();
    await expect(facilityCard(page, 'CLB Alpha Quận 7').getByRole('link', { name: 'Đặt sân tại CLB Alpha Quận 7' }))
      .toHaveAttribute('href', `/facilities/1?date=${tomorrow}&from=18:00&to=20:00#dat-san`);
    const last = log.requests.at(-1)!;
    expect([last.get('date'), last.get('startTime'), last.get('endTime')]).toEqual([tomorrow, '18:00', '20:00']);
    await expect(page).toHaveURL(new RegExp(`date=${tomorrow}.*from=18%3A00.*to=20%3A00`));
  });

  test('back and reload restore filters and page', async ({ page }) => {
    const log = await openCourts(page, `/courts?district=G%C3%B2+V%E1%BA%A5p&date=${tomorrow}`);
    await expect(page.getByRole('button', { name: 'Bỏ lọc Gò Vấp', exact: true })).toBeVisible();
    await expect(summary(page)).toContainText('Có 1 cơ sở phù hợp');
    await facilityCard(page, 'Sân Beta Gò Vấp').getByRole('link', { name: 'Sân Beta Gò Vấp', exact: true }).click();
    await expect(page).toHaveURL(`/facilities/2?date=${tomorrow}`);
    await page.goBack();
    await expect(page.getByRole('button', { name: 'Bỏ lọc Gò Vấp', exact: true })).toBeVisible(); await expect(page.getByRole('button', { name: 'Ngày & giờ', exact: true })).toContainText(tomorrow.split('-').reverse().join('/'));
    await expect(summary(page)).toContainText('Có 1 cơ sở phù hợp');
    await page.reload();
    await expect(page.getByRole('button', { name: 'Bỏ lọc Gò Vấp', exact: true })).toBeVisible(); await expect(summary(page)).toContainText('Có 1 cơ sở phù hợp');
    expect(log.requests.every(r => r.get('limit') === '10')).toBe(true);
  });

  test('paging moves focus to the results', async ({ page }) => {
    await openCourts(page); await expect(summary(page)).toContainText('12 cơ sở');
    await page.getByRole('button', { name: 'Sau', exact: true }).click();
    await expect(page).toHaveURL(/page=2/);
    await expect(summary(page)).toBeFocused();
    await expect(page.locator('main').getByRole('heading', { level: 3 })).toHaveText(['Sân Phụ 11', 'Sân Phụ 12']);
    await expect(page.getByRole('button', { name: 'Sau', exact: true })).toBeDisabled();
  });

  test('empty results offer to clear filters', async ({ page }) => {
    await openCourts(page, '/courts?district=Kh%C3%B4ng+c%C3%B3');
    await expect(page.getByRole('heading', { name: 'Không tìm thấy sân phù hợp' })).toBeVisible();
    await page.getByRole('button', { name: 'Xóa bộ lọc' }).click();
    await expect(page).toHaveURL('/courts'); await expect(summary(page)).toContainText('12 cơ sở');
  });

  test('errors are generic and retryable', async ({ page }) => {
    let fail = true;
    const log = await openCourts(page, '/courts', async route => {
      if (fail) return route.fulfill({ status: 400, json: errorBody('VALIDATION_FAILED') });
      await facilitiesApi({ requests: [] })(route);
    });
    await expect(page.getByRole('alert')).toContainText('Không tải được danh sách sân');
    await expect(page.getByText('Internal message must not be displayed')).toHaveCount(0);
    fail = false; await page.getByRole('button', { name: 'Thử lại' }).click();
    await expect(summary(page)).toContainText('12 cơ sở'); expect(log.requests.length).toBeGreaterThan(1);
  });

  test('loading is announced', async ({ page }) => {
    let release!: () => void; const gate = new Promise<void>(resolve => { release = resolve; });
    await openCourts(page, '/courts', async route => { await gate; await facilitiesApi({ requests: [] })(route); });
    await expect(page.getByRole('status').filter({ hasText: 'Đang tải danh sách sân' })).toBeAttached();
    await expect(page.locator('section[aria-busy="true"]')).toBeAttached();
    release(); await expect(summary(page)).toContainText('12 cơ sở');
  });

  test('match booking context survives searching and facility links', async ({ page }) => {
    await openCourts(page, '/courts?matchId=12');
    await expect(page.getByRole('complementary', { name: 'Ngữ cảnh đặt sân cho trận' })).toBeVisible();
    await chooseLocation(page, 'city', 'Hồ Chí Minh'); await search(page).click();
    await expect(page).toHaveURL(/matchId=12/);
    await expect(facilityCard(page, 'CLB Alpha Quận 7').getByRole('link', { name: /^Đặt sân/ })).toHaveAttribute('href', new RegExp(`/facilities/1\\?date=${today}&matchId=12#dat-san`));
  });

  test('invalid URL values fall back to safe defaults', async ({ page }) => {
    const log = await openCourts(page, '/courts?date=2000-01-01&from=20:00&to=18:00&page=-3');
    await expect(summary(page)).toContainText('12 cơ sở');
    const first = log.requests[0];
    expect([first.get('date'), first.get('startTime'), first.get('page')]).toEqual([today, null, '1']);
  });

  test('filter fields show keyboard focus', async ({ page }) => {
    await openCourts(page); await expect(summary(page)).toContainText('12 cơ sở');
    await field(page, 'Tỉnh / thành phố').focus();
    await expect(field(page, 'Tỉnh / thành phố')).toBeFocused(); await page.waitForTimeout(300);
    expect(await field(page, 'Tỉnh / thành phố').evaluate(el => getComputedStyle(el).boxShadow)).not.toBe('none');
  });
});

test.describe('mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('date and time live in a sheet with removable chips', async ({ page }) => {
    const log = await openCourts(page); await expect(summary(page)).toContainText('12 cơ sở');
    await expect(field(page, 'Từ giờ')).toHaveCount(0);
    const trigger = page.getByRole('button', { name: 'Ngày & giờ' });
    await trigger.click();
    const sheet = page.getByRole('dialog', { name: 'Ngày và giờ chơi' });
    await field(page, 'Từ giờ').fill('18:00'); await field(page, 'Đến giờ').fill('20:00');
    await sheet.getByRole('button', { name: 'Áp dụng' }).click();
    await expect(sheet).toHaveCount(0);
    await expect(page).toHaveURL(/from=18%3A00/); expect(log.requests.at(-1)!.get('startTime')).toBe('18:00');
    await expect(page.getByRole('list', { name: 'Ngày và giờ đang áp dụng' })).toContainText('18:00–20:00');
    await page.getByRole('button', { name: 'Bỏ khung giờ 18:00–20:00' }).click();
    await expect(page).not.toHaveURL(/from=/);
    await trigger.click(); await page.keyboard.press('Escape');
    await expect(sheet).toHaveCount(0); await expect(trigger).toBeFocused();
  });
});

for (const width of [390, 768, 1280]) {
  test(`responsive ${width}px fits the viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await openCourts(page, `/courts?date=${tomorrow}&from=18:00&to=20:00`);
    await expect(summary(page)).toContainText('11 cơ sở');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.screenshot({ path: `/tmp/smashpro-d03/courts-${width}.png`, fullPage: true });
  });
}

test('catalog failures offer retry and never unlock arbitrary text entry', async ({ page }) => {
  let fails = true;
  await openCourts(page);
  await page.route('**/api/v1/locations', async route => {
    if (fails) return route.fulfill({ status: 503, json: errorBody('UNAVAILABLE') });
    const { LOCATION_CATALOG } = await import('./location-helpers');
    return route.fulfill({ json: { data: LOCATION_CATALOG } });
  });
  await page.reload();
  await expect(page.getByText('Không tải được danh mục địa phương.')).toBeVisible({ timeout: 15000 });
  expect(await page.getByRole('textbox', { name: 'Tỉnh / thành phố', exact: true }).count()).toBe(0);
  fails = false;
  await page.getByRole('button', { name: 'Tải lại danh mục' }).click();
  await chooseLocation(page, 'city', 'Hà Nội');
  await expect(page).toHaveURL(/city=01/);
});

test('catalog choices support keyboard selection and restore focus', async ({ page }) => {
  await openCourts(page);
  const trigger = field(page, 'Tỉnh / thành phố');
  await expect(trigger).toBeEnabled();
  await trigger.click();
  const input = page.getByRole('textbox', { name: 'Tìm tỉnh / thành phố' });
  await input.fill('HN');
  await input.press('ArrowDown');
  // The optional clear action precedes the matching province.
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(trigger).toContainText('Hà Nội');
  await expect(trigger).toBeFocused();
  await expect(page).toHaveURL(/city=01/);
});

test.describe('plan 20 compact filters, sort and layout', () => {
  test.use({ viewport: { width: 1280, height: 900 } });

  test('amenity popover and sort are sent, kept in the URL and survive other filters', async ({ page }) => {
    const log = await openCourts(page); await expect(summary(page)).toContainText('12 cơ sở');
    const trigger = page.getByRole('button', { name: /^Tiện ích/ });
    await trigger.click();
    const popup = page.getByRole('dialog', { name: 'Lọc tiện ích' });
    const parking = popup.getByRole('button', { name: 'Chỗ gửi xe', exact: true });
    await parking.click(); await expect(parking).toHaveAttribute('aria-pressed', 'true');
    await expect(summary(page)).toContainText('Có 2 cơ sở phù hợp');
    await popup.getByRole('button', { name: 'Wi-Fi', exact: true }).click();
    await expect(summary(page)).toContainText('Có 1 cơ sở phù hợp');
    expect(log.requests.at(-1)!.get('amenities')).toBe('PARKING,WIFI');
    await expect(page).toHaveURL(/amenities=PARKING%2CWIFI/);
    await page.keyboard.press('Escape');
    await expect(trigger).toContainText('2');
    await expect(trigger).toBeFocused();
    await page.getByRole('combobox', { name: 'Sắp xếp kết quả' }).click();
    await page.getByRole('option', { name: 'Tên A–Z' }).click();
    await expect(page).toHaveURL(/sort=name/);
    await expect.poll(() => log.requests.at(-1)?.get('sort')).toBe('name');
    // A text search keeps the quick filters and the order.
    await field(page, 'Tên sân hoặc cơ sở').fill('Alpha'); await search(page).click();
    await expect.poll(() => log.requests.at(-1)?.get('name')).toBe('Alpha');
    expect([log.requests.at(-1)!.get('amenities'), log.requests.at(-1)!.get('sort')]).toEqual(['PARKING,WIFI', 'name']);
    await page.reload(); await trigger.click(); await expect(parking).toHaveAttribute('aria-pressed', 'true');
    await popup.getByRole('button', { name: 'Bỏ lọc tiện ích', exact: true }).click();
    await expect.poll(() => log.requests.at(-1)?.has('amenities')).toBe(false);
    expect(log.requests.at(-1)?.get('sort')).toBe('name');
  });

  test('grid and list layouts are remembered for the viewer', async ({ page }) => {
    await openCourts(page); await expect(summary(page)).toContainText('12 cơ sở');
    const list = page.getByRole('radio', { name: 'Dạng danh sách' });
    await list.click(); await expect(list).toHaveAttribute('aria-checked', 'true');
    await page.reload(); await expect(page.getByRole('radio', { name: 'Dạng danh sách' })).toHaveAttribute('aria-checked', 'true');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  });
});

for (const width of [390, 1024, 1280, 1440]) test(`compact search ${width}: one filter area, amenities on demand and no default chips`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await openCourts(page);
  await expect(page.getByRole('heading', { level: 1, name: 'Tìm sân cầu lông', exact: true })).toBeVisible();
  await expect(summary(page)).toContainText('12 cơ sở');
  await expect(page.getByRole('toolbar', { name: 'Lọc nhanh:' })).toHaveCount(0);
  await expect(page.getByLabel('Bộ lọc đang áp dụng', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('dialog', { name: 'Lọc tiện ích' })).toHaveCount(0);
  const trigger = page.getByRole('button', { name: /^Tiện ích/ });
  await trigger.click();
  const popup = page.getByRole('dialog', { name: 'Lọc tiện ích' });
  await expect(popup.getByRole('toolbar', { name: 'Lọc theo tiện ích' }).getByRole('button')).toHaveCount(10);
  await popup.getByRole('button', { name: 'Máy lạnh', exact: true }).click();
  await expect(summary(page)).toContainText('1 cơ sở');
  await expect(trigger).toContainText('1');
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});

for (const width of [390, 1280]) test(`facility card slide stays within bounds without navigating at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await openCourts(page);
  const slide = facilityCard(page, 'CLB Alpha Quận 7').getByRole('region', { name: 'Ảnh CLB Alpha Quận 7' });
  await expect(slide).toContainText('1 / 3');
  await page.screenshot({ path: `/tmp/facility-slide-${width}.png` });
  await expect(slide.getByRole('button', { name: 'Ảnh trước' })).toHaveCount(0);
  await slide.getByRole('button', { name: 'Ảnh sau' }).click();
  await expect(slide).toContainText('2 / 3');
  await expect(page).toHaveURL('/courts');
  await slide.focus(); await page.keyboard.press('ArrowRight');
  await expect(slide).toContainText('3 / 3');
  await expect(slide.getByRole('button', { name: 'Ảnh sau' })).toHaveCount(0);
  await page.keyboard.press('ArrowRight'); await expect(slide).toContainText('3 / 3');
  await slide.evaluate(element => {
    const start = new Touch({ identifier: 0, target: element, clientX: 50, clientY: 100 });
    const end = new Touch({ identifier: 0, target: element, clientX: 150, clientY: 100 });
    element.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [start] }));
    element.dispatchEvent(new TouchEvent('touchend', { bubbles: true, changedTouches: [end] }));
  });
  await expect(slide).toContainText('2 / 3');
  await expect(page).toHaveURL('/courts');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});

for (const count of [0, 1, 2, 10]) test(`facility slide handles ${count} photos with reduced motion`, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openCourts(page, '/courts', route => route.fulfill({ json: {
    data: [{ ...ITEMS[0], images: Array.from({ length: count }, () => ({ url: '/api/v1/media/10', thumbUrl: '/api/v1/media/11' })), cover: null }],
    meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
  } }));
  const slide = facilityCard(page, 'CLB Alpha Quận 7').getByRole('region', { name: 'Ảnh CLB Alpha Quận 7' });
  await expect(slide.getByRole('button', { name: 'Ảnh trước' })).toHaveCount(0);
  await expect(slide.getByRole('button', { name: 'Ảnh sau' })).toHaveCount(count > 1 ? 1 : 0);
  if (!count) await expect(slide.getByRole('img')).toHaveCount(0);
  else {
    await expect(slide).toContainText(`1 / ${count}`);
    const bounds = (await slide.boundingBox())!;
    expect(bounds.height).toBeGreaterThan(150);
    for (let i = 1; i < count; i++) await slide.getByRole('button', { name: 'Ảnh sau' }).click();
    await expect(slide).toContainText(`${count} / ${count}`);
    await expect(slide.getByRole('button', { name: 'Ảnh sau' })).toHaveCount(0);
  }
});

for (const width of [390, 768, 1280, 1800]) test(`court banner ${width}: artwork loads without covering search and preserves match context`, async ({ page }) => {
  await page.setViewportSize({ width, height: 1000 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openCourts(page, '/courts?matchId=12');
  const hero = page.getByRole('region', { name: 'Tìm sân cầu lông', exact: true });
  const image = hero.locator('img:visible');
  await expect(image).toHaveCount(1);
  await expect.poll(() => image.evaluate(img => (img as HTMLImageElement).complete && (img as HTMLImageElement).naturalWidth > 0)).toBe(true);
  await expect(page.getByRole('complementary', { name: 'Ngữ cảnh đặt sân cho trận' })).toBeVisible();
  await expect(field(page, 'Tên sân hoặc cơ sở')).toBeVisible();
  const top = (await hero.boundingBox())!;
  expect((await field(page, 'Tên sân hoặc cơ sở').boundingBox())!.y).toBeGreaterThanOrEqual(top.y + top.height);
  await expect(facilityCard(page, 'CLB Alpha Quận 7').getByRole('link', { name: /^Đặt sân/ })).toHaveAttribute('href', new RegExp('matchId=12#dat-san$'));
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: `/tmp/courts-hero-context-${width}.png`, animations: 'disabled' });
});
