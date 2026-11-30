import { expect, test, type Page } from '@playwright/test';
import { account, mockAuthApi } from './auth-ui-mocks';

/** UI-wave-2: SelectDatePage (/courts/:id/date) and FacilityDetailPage (/facilities/:id). API mocked. */
const todayVn = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const addDays = (iso: string, days: number) => { const [y, m, d] = iso.split('-').map(Number); const t = new Date(Date.UTC(y, m - 1, d)); t.setUTCDate(t.getUTCDate() + days); return t.toISOString().slice(0, 10); };
const ddmm = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

const facility = { id: 7, name: 'CLB Cầu Lông', address: '12 Đường Mẫu', ward: null, district: 'Quận 7', city: 'Hồ Chí Minh', phone: '0900000000' };
const availability = (date: string, intervals: unknown[]) => ({
  date, durationMinutes: 60, court: { id: 1, name: 'Sân số 1', description: null, status: 'ACTIVE' }, facility,
  openingTime: '06:00:00', closingTime: '22:00:00', intervals,
});
const open = (price: number) => [{ startTime: '06:00:00', endTime: '10:00:00', durationMinutes: 240, estimatedPrice: price, segments: [] },
  { startTime: '17:00:00', endTime: '21:00:00', durationMinutes: 240, estimatedPrice: price + 20000, segments: [] }];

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
  await expect(first).toHaveAccessibleName(new RegExp(`^Hôm nay, .+ ${ddmm(today)}: 2 khung giờ, từ 80\\.000đ mỗi giờ$`));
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

const detail = (overrides: Record<string, unknown> = {}) => ({
  id: 7, name: 'CLB Cầu Lông', description: 'Sân thảm, có chỗ để xe.', phone: '0900000000', status: 'ACTIVE',
  address: '12 Đường Mẫu', ward: 'Phường Tân Phong', district: 'Quận 7', city: 'Hồ Chí Minh', openingTime: '06:00:00', closingTime: '22:00:00',
  courts: [
    { id: 1, name: 'Sân số 1', description: null, status: 'ACTIVE', priceFrom: 80000, standards: [{ code: 'BWF', name: 'Chuẩn BWF', reviewedAt: null }] },
    { id: 2, name: 'Sân số 2', description: null, status: 'INACTIVE', priceFrom: 90000, standards: [] },
  ],
  ...overrides,
});

for (const width of [390, 1280]) test(`facility ${width}: hero, hotline and court cards with their actions`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  const dates: string[] = [];
  await mockAuthApi(page, { user: account(), handlers: {
    '/api/v1/facilities/7': route => { dates.push(new URL(route.request().url()).searchParams.get('date')!); return route.fulfill({ json: { data: detail() } }); },
  } });
  await page.goto('/facilities/7?date=2026-12-05&matchId=12');
  await expect(page.getByRole('heading', { level: 1, name: 'CLB Cầu Lông' })).toBeVisible();
  expect(dates[0]).toBe('2026-12-05');
  await expect(page.getByText('12 Đường Mẫu, Phường Tân Phong, Quận 7, Hồ Chí Minh')).toBeVisible();
  await expect(page.getByRole('link', { name: '0900000000' })).toHaveAttribute('href', 'tel:0900000000');
  await expect(page.getByRole('heading', { level: 2, name: 'Danh sách sân (2)' })).toBeVisible();
  const active = page.getByRole('article', { name: 'Sân số 1' });
  await expect(active.getByRole('link', { name: 'Xem lịch trống' })).toHaveAttribute('href', '/courts/1?date=2026-12-05&matchId=12');
  await expect(active.getByRole('list', { name: 'Tiêu chuẩn sân' })).toContainText('Chuẩn BWF');
  const paused = page.getByRole('article', { name: 'Sân số 2' });
  await expect(paused).toContainText('Tạm ngưng');
  await expect(paused.getByRole('button', { name: 'Tạm ngưng đặt sân' })).toBeDisabled();
  await expect(page.getByRole('link', { name: 'Quay lại danh sách sân' })).toHaveAttribute('href', '/courts?matchId=12');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});

test('facility: no phone, no courts, and a failed read with retry', async ({ page }) => {
  let fail = true;
  await mockAuthApi(page, { user: account(), handlers: {
    '/api/v1/facilities/7': route => fail
      ? route.fulfill({ status: 500, json: { error: { code: 'INTERNAL_ERROR', message: 'Máy chủ bận' } } })
      : route.fulfill({ json: { data: detail({ phone: '', courts: [] }) } }),
  } });
  await page.goto('/facilities/7');
  await expect(page.getByRole('heading', { name: 'Không tải được cơ sở' })).toBeVisible();
  fail = false; await page.getByRole('button', { name: 'Thử lại' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'CLB Cầu Lông' })).toBeVisible();
  await expect(page.getByText('Hotline: Đang cập nhật')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Chưa có sân' })).toBeVisible();
});
