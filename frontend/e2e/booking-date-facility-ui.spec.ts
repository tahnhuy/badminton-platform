import { expect, test, type Page } from '@playwright/test';
import { account, mockAuthApi } from './auth-ui-mocks';

/** UI-wave-2: SelectDatePage (/courts/:id/date) and FacilityDetailPage (/facilities/:id). API mocked. */
const todayVn = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const addDays = (iso: string, days: number) => { const [y, m, d] = iso.split('-').map(Number); const t = new Date(Date.UTC(y, m - 1, d)); t.setUTCDate(t.getUTCDate() + days); return t.toISOString().slice(0, 10); };
const ddmm = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

const facility = { id: 7, name: 'CLB Cầu Lông', address: '12 Đường Mẫu', ward: null, district: 'Quận 7', city: 'Hồ Chí Minh', phone: '0900000000' };
const availability = (date: string, intervals: unknown[]) => ({
  minDurationMinutes: 60, maxDurationMinutes: 180, slotStepMinutes: 5,
  date, durationMinutes: 60, court: { id: 1, name: 'Sân số 1', description: null, status: 'ACTIVE' }, facility,
  openingTime: '06:00:00', closingTime: '22:00:00', intervals,
});
const open = (price: number) => [{ startTime: '06:00:00', endTime: '10:00:00', durationMinutes: 240, estimatedPrice: price, segments: [{ startTime: '06:00:00', endTime: '10:00:00', price }] },
  { startTime: '17:00:00', endTime: '21:00:00', durationMinutes: 240, estimatedPrice: price + 20000, segments: [{ startTime: '17:00:00', endTime: '21:00:00', price: price + 20000 }] }];

/** Day 2 is fully booked, day 3 fails; every other day has two intervals. */
async function openDates(page: Page, { failAll = false, path = '/courts/1/date' } = {}) {
  const today = todayVn(); let reads = 0;
  await mockAuthApi(page, { user: account(), handlers: {
    '/api/v1/courts/1/availability': route => {
      reads++;
      const date = new URL(route.request().url()).searchParams.get('date')!;
      if (failAll || date === addDays(today, 3)) return route.fulfill({ status: 500, json: { error: { code: 'INTERNAL_ERROR', message: 'x' } } });
      return route.fulfill({ json: { data: availability(date, date === addDays(today, 2) ? [] : open(80000)) } });
    },
  } });
  await page.goto(path);
  return { today, reads: () => reads };
}

for (const width of [390, 1280]) test(`select date ${width}: seven day cards tell open, full and failed days apart`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  const { today } = await openDates(page, { path: '/courts/1/date?matchId=12' });
  await expect(page.getByRole('heading', { level: 1, name: 'Chọn ngày chơi' })).toBeVisible();
  await expect(page.getByText('Bước 1/3', { exact: true })).toBeVisible();
  await expect(page.getByText('Sân số 1 · chọn 1 trong 7 ngày tới')).toBeVisible();
  const days = page.getByRole('list', { name: '7 ngày tới' }).getByRole('button');
  await expect(days).toHaveCount(7);
  const first = days.first();
  await expect(first).toHaveAccessibleName(new RegExp(`^Hôm nay, .+ ${ddmm(today)}: 2 khung giờ, từ 80\\.000đ cho 1 giờ$`));
  await expect(days.nth(2)).toBeDisabled(); await expect(days.nth(2)).toContainText('Hết chỗ');
  await expect(days.nth(3)).toBeDisabled(); await expect(days.nth(3)).toContainText('Không tải được');
  await expect(page.getByText('Một số ngày chưa tải được lịch.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Danh sách sân' })).toHaveAttribute('href', '/courts?matchId=12');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  await first.click();
  await expect(page).toHaveURL(`/courts/1?date=${today}&matchId=12`);
});

test('select date: every day failing shows one retry that reads again', async ({ page }) => {
  const state = await openDates(page, { failAll: true });
  await expect(page.getByRole('heading', { name: 'Không tải được lịch sân' })).toBeVisible();
  await expect(page.getByRole('list', { name: '7 ngày tới' })).toHaveCount(0);
  const before = state.reads();
  await page.getByRole('button', { name: 'Thử lại' }).click();
  await expect.poll(state.reads).toBe(before + 7);
});

const photos = [1, 2, 3, 4, 5].map(n => ({ id: n, position: n, url: `/api/v1/media/${n}0`, thumbUrl: `/api/v1/media/${n}1` }));
const detail = (overrides: Record<string, unknown> = {}) => ({
  id: 7, name: 'CLB Cầu Lông', description: 'Sân thảm, có chỗ để xe.', phone: '0900000000', status: 'ACTIVE',
  address: '12 Đường Mẫu', ward: 'Phường Tân Phong', district: 'Quận 7', city: 'Hồ Chí Minh', openingTime: '00:00:00', closingTime: '23:59:00',
  amenities: ['PARKING', 'WIFI', 'SHOWER'], rules: 'Mang giày thể thao.\nHủy trước 2 giờ.', images: photos, priceRange: { min: 80000, max: 140000 },
  courts: [
    { id: 1, name: 'Sân số 1', description: null, status: 'ACTIVE', priceFrom: 80000, priceTo: 120000, surfaceType: 'PVC', surfaceBrand: 'Enlio', surfaceThicknessMm: 4.5, condition: 'NORMAL', standards: [{ code: 'BWF', name: 'Chuẩn BWF', reviewedAt: null }] },
    { id: 2, name: 'Sân số 2', description: null, status: 'INACTIVE', priceFrom: 90000, standards: [] },
    { id: 3, name: 'Sân số 3', description: null, status: 'ACTIVE', priceFrom: 80000, priceTo: 80000, condition: 'UNDER_MAINTENANCE', standards: [] },
    { id: 4, name: 'Sân số 4', description: null, status: 'ACTIVE', priceFrom: 80000, priceTo: 80000, condition: 'NORMAL', standards: [] },
  ],
  ...overrides,
});
const interval = (start: string, end: string, minutes: number) => ({ startTime: start, endTime: end, durationMinutes: minutes, segments: [], estimatedPrice: null });
/** Court 1 free all day; court 4 booked around now (status "Đang có người"). */
const schedule = (date: string) => ({
  minDurationMinutes: 60, maxDurationMinutes: 180, slotStepMinutes: 5,
  date, durationMinutes: null, openingTime: '00:00:00', closingTime: '23:59:00',
  courts: [
    { id: 1, name: 'Sân số 1', condition: 'NORMAL', intervals: [interval('00:00', '23:59', 1439)], busy: [] },
    { id: 3, name: 'Sân số 3', condition: 'UNDER_MAINTENANCE', intervals: [], busy: [] },
    { id: 4, name: 'Sân số 4', condition: 'NORMAL', intervals: [interval('00:00', '00:30', 30)], busy: [{ startTime: '00:30:00', endTime: '23:59:00', kind: 'BOOKED' }] },
  ],
});
async function openFacility(page: import('@playwright/test').Page, path: string, data = detail()) {
  const dates: string[] = [];
  await mockAuthApi(page, { user: account(), handlers: {
    '/api/v1/facilities/7': route => { dates.push(new URL(route.request().url()).searchParams.get('date')!); return route.fulfill({ json: { data } }); },
    '/api/v1/facilities/7/availability': route => route.fulfill({ json: { data: schedule(new URL(route.request().url()).searchParams.get('date')!) } }),
  } });
  await page.route('**/api/v1/media/**', route => route.fulfill({ path: 'e2e/profile-live/fixtures/avatar.png', contentType: 'image/png' }));
  await page.goto(path);
  return dates;
}

for (const width of [390, 1280]) test(`facility ${width}: hero, photos, courts with today's state and side info`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  const today = todayVn();
  const dates = await openFacility(page, '/facilities/7?matchId=12');
  await expect(page.getByRole('heading', { level: 1, name: 'CLB Cầu Lông' })).toBeVisible();
  expect(dates[0]).toBe(today);
  await expect(page.getByText('12 Đường Mẫu, Phường Tân Phong, Quận 7, Hồ Chí Minh').first()).toBeVisible();
  await expect(page.getByRole('link', { name: '0900000000' })).toHaveAttribute('href', 'tel:0900000000');
  await expect(page.getByRole('img', { name: 'ảnh 1 của CLB Cầu Lông' })).toHaveAttribute('src', '/api/v1/media/10');
  await expect(page.locator('[aria-roledescription="trình chiếu ảnh"][aria-label="CLB Cầu Lông"]')).toContainText('1 / 5');
  await expect(page.getByRole('heading', { level: 2, name: 'Danh sách sân (4)' })).toBeVisible();
  const first = page.getByRole('article', { name: 'Sân số 1' });
  await expect(first).toContainText('Đang trống');
  await expect(first).toContainText('Thảm PVC · Enlio · 4.5 mm');
  await expect(first).toContainText('80.000đ – 120.000đ');
  await expect(first.getByRole('list', { name: 'Tiêu chuẩn sân' })).toContainText('Chuẩn BWF');
  await expect(first.getByRole('link', { name: 'Xem lịch Sân số 1' })).toHaveAttribute('href', `/courts/1?date=${today}&matchId=12`);
  const paused = page.getByRole('article', { name: 'Sân số 2' });
  await expect(paused).toContainText('Tạm ngưng'); await expect(paused.getByRole('button', { name: 'Tạm ngưng đặt sân' })).toBeDisabled();
  const maintenance = page.getByRole('article', { name: 'Sân số 3' });
  await expect(maintenance).toContainText('Bảo trì'); await expect(maintenance.getByRole('button', { name: 'Đang bảo trì' })).toBeDisabled();
  await expect(page.getByRole('article', { name: 'Sân số 4' })).toContainText(/Đang có người|Kín lịch hôm nay|Sắp kín/);
  await expect(page.getByRole('region', { name: 'Tiện ích' })).toContainText('Chỗ gửi xe');
  await expect(page.getByRole('region', { name: 'Quy định và lưu ý' })).toContainText('Hủy trước 2 giờ.');
  await expect(page.getByRole('link', { name: /Mở Google Maps/ })).toHaveAttribute('href', /google\.com\/maps\/search\/\?api=1&query=12%20%C4%90%C6%B0%E1%BB%9Dng/);
  await expect(page.getByRole('complementary', { name: 'Thông tin nhanh' })).toContainText('Đang mở cửa');
  await expect(page.getByRole('complementary', { name: 'Thông tin nhanh' })).toContainText('80.000đ – 140.000đ');
  await expect(page.getByRole('link', { name: 'Quay lại danh sách sân' })).toHaveAttribute('href', '/courts?matchId=12');
  await expect(page.getByRole('navigation', { name: 'Mục trong trang' }).getByRole('link')).toHaveText(['Sân', 'Lịch sân', 'Tiện ích', 'Quy định', 'Vị trí']);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});

test('facility photos open a lightbox with arrows, a counter and focus return', async ({ page }) => {
  await openFacility(page, '/facilities/7');
  const gallery = page.locator('[aria-roledescription="trình chiếu ảnh"][aria-label="CLB Cầu Lông"]');
  await expect(gallery.getByRole('button', { name: 'Ảnh trước' })).toHaveCount(0);
  await gallery.getByRole('button', { name: 'Ảnh sau' }).click();
  const second = page.getByRole('button', { name: 'Xem ảnh 2 của CLB Cầu Lông' });
  await second.click();
  const box = page.getByRole('dialog', { name: 'Ảnh CLB Cầu Lông' });
  await expect(box.getByText('2 / 5')).toBeVisible();
  await expect(box.getByRole('img')).toHaveAttribute('src', '/api/v1/media/20'); // the original, not the thumbnail
  await page.keyboard.press('ArrowRight'); await expect(box.getByText('3 / 5')).toBeVisible();
  await box.getByRole('button', { name: 'Ảnh trước' }).click(); await box.getByRole('button', { name: 'Ảnh trước' }).click();
  await expect(box.getByText('1 / 5')).toBeVisible();
  await expect(box.getByRole('button', { name: 'Ảnh trước' })).toHaveCount(0);
  await page.keyboard.press('ArrowLeft'); await expect(box.getByText('1 / 5')).toBeVisible();
  for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowRight');
  await expect(box.getByText('5 / 5')).toBeVisible();
  await expect(box.getByRole('button', { name: 'Ảnh sau' })).toHaveCount(0);
  await page.keyboard.press('ArrowRight'); await expect(box.getByText('5 / 5')).toBeVisible();
  await page.keyboard.press('Escape'); await expect(box).toHaveCount(0); await expect(second).toBeFocused();
});

test('facility: no photos, no amenities, no rules, no phone, no courts, and a failed read with retry', async ({ page }) => {
  let fail = true;
  await mockAuthApi(page, { user: account(), handlers: {
    '/api/v1/facilities/7': route => fail
      ? route.fulfill({ status: 500, json: { error: { code: 'INTERNAL_ERROR', message: 'Máy chủ bận' } } })
      : route.fulfill({ json: { data: detail({ phone: '', courts: [], images: [], amenities: [], rules: null, priceRange: null }) } }),
    '/api/v1/facilities/7/availability': route => route.fulfill({ json: { data: { ...schedule(todayVn()), courts: [] } } }),
  } });
  await page.goto('/facilities/7');
  await expect(page.getByRole('heading', { name: 'Không tải được cơ sở' })).toBeVisible();
  fail = false; await page.getByRole('button', { name: 'Thử lại' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'CLB Cầu Lông' })).toBeVisible();
  await expect(page.getByText('Đang cập nhật', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Chưa có sân' })).toBeVisible();
  await expect(page.getByText('Cơ sở chưa cập nhật tiện ích.')).toBeVisible();
  await expect(page.getByText('Cơ sở chưa có quy định riêng.', { exact: false })).toBeVisible();
  await expect(page.getByText('Cơ sở chưa có bảng giá.')).toBeVisible();
  await expect(page.getByRole('region', { name: 'CLB Cầu Lông' }).getByRole('img')).toHaveCount(0); // court-line art only, decorative
});

for (const width of [390, 1280]) test(`compact facility gallery ${width}: originals, thumbnails, lightbox and schedule preserve context`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  const date = addDays(todayVn(), 1);
  const writes: string[] = [];
  page.on('request', request => { if (request.method() !== 'GET' && /\/api\/v1\/bookings/.test(request.url())) writes.push(request.url()); });
  await openFacility(page, `/facilities/7?date=${date}&matchId=12`);
  const slide = page.locator('[aria-roledescription="trình chiếu ảnh"][aria-label="CLB Cầu Lông"]');
  await expect(page.getByText('Hình ảnh cơ sở · 5 ảnh')).toBeVisible();
  const thumbs = page.getByRole('group', { name: 'Chọn ảnh cơ sở' });
  await expect(thumbs.getByRole('button')).toHaveCount(5);
  await expect(thumbs.getByRole('img').first()).toHaveAttribute('src', '/api/v1/media/11');
  await thumbs.getByRole('button', { name: 'Chọn ảnh 2', exact: true }).click();
  await expect(thumbs.getByRole('button', { name: 'Chọn ảnh 2', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(slide).toContainText('2 / 5');
  const imageButton = slide.getByRole('button', { name: 'Xem ảnh 2 của CLB Cầu Lông' });
  await imageButton.click();
  const lightbox = page.getByRole('dialog', { name: 'Ảnh CLB Cầu Lông' });
  await expect(lightbox).toBeVisible();
  await expect(lightbox.getByRole('img', { name: 'Ảnh 2 của CLB Cầu Lông', exact: true })).toHaveAttribute('src', '/api/v1/media/20');
  await lightbox.getByRole('button', { name: 'Ảnh sau' }).click();
  await expect(lightbox).toContainText('3 / 5');
  await page.keyboard.press('Escape');
  await expect(lightbox).toHaveCount(0);
  await expect(imageButton).toBeFocused();
  await page.getByRole('link', { name: 'Xem lịch & đặt sân' }).click();
  await expect(page).toHaveURL(`/facilities/7?date=${date}&matchId=12#lich-san`);
  await expect(page.getByRole('dialog', { name: 'Đặt sân nhanh' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: /Chỉ đường/ })).toHaveAttribute('href', await page.getByRole('link', { name: /Mở Google Maps/ }).getAttribute('href') ?? '');
  await expect(page.getByRole('link', { name: 'Quay lại danh sách sân' })).toHaveAttribute('href', '/courts?matchId=12');
  expect(writes).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
  if (width === 1280) {
    const bounds = await slide.boundingBox();
    expect(bounds!.width).toBeLessThan(630);
    expect(bounds!.width / bounds!.height).toBeCloseTo(1.6, 1);
  }
});
