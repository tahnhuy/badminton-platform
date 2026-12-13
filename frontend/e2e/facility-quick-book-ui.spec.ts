import { expect, test, type Page } from '@playwright/test';
import { account, mockAuthApi } from './auth-ui-mocks';

const DAY = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date(Date.now() + 86_400_000));
const NEXT = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date(Date.now() + 2 * 86_400_000));
const court = (id: number, condition = 'NORMAL', status = 'ACTIVE') => ({ id, name: `Sân ${id}`, status, condition, description: null, standards: [], priceFrom: 80000 });
const facility = { id: 7, name: 'Cơ sở Đặt nhanh', address: '12 Đường Mẫu', city: 'Hồ Chí Minh', ward: null, district: '', phone: '', description: null, status: 'ACTIVE', openingTime: '17:00', closingTime: '22:00', images: [], amenities: [], rules: null, priceRange: { min: 80000, max: 120000 }, courts: [court(1), court(2), court(3, 'UNDER_MAINTENANCE'), court(4, 'NORMAL', 'INACTIVE')] };
const free = (startTime: string, endTime: string, durationMinutes: number, price: number) => ({ startTime, endTime, durationMinutes, estimatedPrice: null, segments: [{ startTime, endTime, price }] });
const schedule = (date = DAY) => ({ date, slotStepMinutes: 5, minDurationMinutes: 60, maxDurationMinutes: 180, durationMinutes: null, openingTime: '17:00', closingTime: '22:00', courts: [
  { id: 1, name: 'Sân 1', condition: 'NORMAL', intervals: [{ ...free('18:00', '21:00', 180, 80000), segments: [{ startTime: '18:00', endTime: '19:00', price: 80000 }, { startTime: '19:00', endTime: '21:00', price: 120000 }] }], busy: [{ startTime: '17:00', endTime: '18:00', kind: 'BOOKED' }, { startTime: '21:00', endTime: '22:00', kind: 'BLOCKED' }] },
  { id: 2, name: 'Sân 2', condition: 'NORMAL', intervals: [free('19:00', '20:00', 60, 90000)], busy: [{ startTime: '17:00', endTime: '18:20', kind: 'BOOKED' }, { startTime: '18:20', endTime: '19:00', kind: 'BLOCKED' }, { startTime: '20:00', endTime: '22:00', kind: 'BOOKED' }] },
  { id: 3, name: 'Sân 3', condition: 'UNDER_MAINTENANCE', intervals: [free('17:00', '22:00', 300, 80000)], busy: [] },
  { id: 4, name: 'Sân 4', condition: 'NORMAL', intervals: [free('17:00', '22:00', 300, 80000)], busy: [] },
] });

async function setup(page: Page, path = `/facilities/7?date=${DAY}`, opts: { fail?: boolean; empty?: boolean; delay?: number; step?: number; openingTime?: string; minDuration?: number; maxDuration?: number; missingPolicy?: boolean } = {}) {
  let fail = opts.fail ?? false; let empty = opts.empty ?? false;
  const policy = { minDurationMinutes: opts.minDuration ?? 60, maxDurationMinutes: opts.maxDuration ?? 180 };
  const requests: string[] = []; const mutations: string[] = [];
  page.on('request', request => { if (request.method() !== 'GET' && request.url().includes('/api/v1/bookings')) mutations.push(request.url()); });
  await mockAuthApi(page, { user: account(), handlers: {
    '/api/v1/facilities/7': route => route.fulfill({ json: { data: facility } }),
    '/api/v1/facilities/7/availability': async route => {
      const date = new URL(route.request().url()).searchParams.get('date')!; requests.push(date);
      if (opts.delay) await new Promise(resolve => setTimeout(resolve, opts.delay));
      return fail ? route.fulfill({ status: 503, json: { error: { code: 'INTERNAL_ERROR', message: 'Bận' } } })
        : route.fulfill({ json: { data: { ...schedule(date), ...policy, minDurationMinutes: opts.missingPolicy ? undefined : policy.minDurationMinutes, maxDurationMinutes: opts.missingPolicy ? undefined : policy.maxDurationMinutes, courts: empty ? [] : schedule(date).courts, slotStepMinutes: opts.step ?? 5, openingTime: opts.openingTime ?? facility.openingTime } } });
    },
    '/api/v1/courts/1/availability': route => route.fulfill({ json: { data: { ...schedule(), court: court(1), facility, intervals: schedule().courts[0].intervals } } }),
  } });
  await page.goto(path);
  return { requests, mutations, policy, fail: (value: boolean) => { fail = value; }, empty: (value: boolean) => { empty = value; } };
}
const form = (page: Page) => page.getByRole('form', { name: 'Đặt sân nhanh' });
async function select(page: Page, label: string, name: string) {
  await form(page).getByRole('combobox', { name: label, exact: true }).click();
  await page.getByRole('option', { name, exact: true }).click();
}

test('quick booking: filtered window, priced segments, eligible courts and checkout with match context', async ({ page }) => {
  const state = await setup(page, `/facilities/7?date=${DAY}&from=18:30&to=20:00&matchId=12#dat-san`);
  await expect(form(page).getByRole('combobox', { name: 'Giờ bắt đầu' })).toContainText('18:30');
  await expect(form(page).getByRole('combobox', { name: 'Thời lượng' })).toContainText('1.5 giờ');
  await form(page).getByRole('combobox', { name: 'Sân', exact: true }).click();
  await expect(page.getByRole('option')).toHaveText(['Sân 1']);
  await page.getByRole('option', { name: 'Sân 1', exact: true }).click();
  await expect(form(page)).toContainText('160.000đ');
  await form(page).getByRole('button', { name: 'Đặt sân ngay' }).click();
  await expect(page).toHaveURL(`/bookings/new?courtId=1&date=${DAY}&startTime=18%3A30&durationMinutes=90&matchId=12`);
  expect(state.mutations).toEqual([]);
});

for (const width of [390, 1024, 1280, 1440]) test(`schedule ${width}: accurate busy boundaries, free selection and responsive booking`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  const state = await setup(page);
  const region = page.getByRole('region', { name: 'Bảng lịch sân' });
  await expect(region.getByRole('button', { name: /Sân 2, 18:00/ })).toHaveAttribute('aria-disabled', 'true');
  await expect(region.getByRole('button', { name: /Sân 2, 18:20/ })).toHaveAttribute('aria-disabled', 'true');
  await expect(region.getByRole('button', { name: 'Sân 3, 19:00 – 20:00: Bảo trì', exact: true })).toHaveAttribute('aria-disabled', 'true');
  await expect(region.getByRole('button', { name: 'Sân 4, 19:00 – 20:00: Tạm ngưng', exact: true })).toHaveAttribute('aria-disabled', 'true');
  await region.getByRole('button', { name: 'Sân 1, 19:00 – 20:00: Trống', exact: true }).click();
  if (width < 1024) await expect(page.getByRole('dialog', { name: 'Đặt sân nhanh' })).toBeVisible();
  await expect(form(page).getByRole('combobox', { name: 'Sân', exact: true })).toContainText('Sân 1');
  await expect(form(page).getByRole('combobox', { name: 'Giờ bắt đầu' })).toContainText('19:00');
  await expect(form(page)).toContainText('120.000đ');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  expect(state.mutations).toEqual([]);
  if (width < 1024) {
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(region.getByRole('button', { name: 'Sân 1, 19:00 – 20:00: Trống', exact: true })).toBeFocused();
    await page.getByRole('button', { name: 'Đặt sân', exact: true }).click();
    await expect(form(page)).toContainText('120.000đ');
    const submit = form(page).getByRole('button', { name: 'Đặt sân ngay' });
    const bounds = await submit.boundingBox();
    await submit.click({ position: { x: bounds!.width - 10, y: 10 } });
    await expect(page).toHaveURL(new RegExp(`/bookings/new\\?courtId=1&date=${DAY}&startTime=19:00&durationMinutes=60$`));
    expect(state.mutations).toEqual([]);
  }
});

test('mobile direct hash opens the sheet; day changes clear selection and keep match context', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const state = await setup(page, `/facilities/7?date=${DAY}&from=18:30&to=20:00&matchId=12#dat-san`);
  await expect(page.getByRole('dialog', { name: 'Đặt sân nhanh' })).toBeVisible();
  await select(page, 'Sân', 'Sân 1');
  await form(page).getByLabel('Ngày chơi').fill(NEXT);
  await expect.poll(() => state.requests.at(-1)).toBe(NEXT);
  expect(new URL(page.url()).searchParams.get('date')).toBe(NEXT);
  expect(new URL(page.url()).searchParams.get('matchId')).toBe('12');
  await expect(form(page).getByRole('button', { name: 'Đặt sân ngay' })).toBeDisabled();
  await expect(form(page).getByRole('combobox', { name: 'Giờ bắt đầu' })).toContainText('Chọn giờ bắt đầu');
  await select(page, 'Thời lượng', '1 giờ');
  await select(page, 'Giờ bắt đầu', '19:00'); await select(page, 'Sân', 'Sân 2');
  await expect(form(page)).toContainText('90.000đ');
  await page.goBack();
  await expect(form(page).getByLabel('Ngày chơi')).toHaveValue(NEXT);
  await expect(form(page).getByRole('button', { name: 'Đặt sân ngay' })).toBeDisabled();
});

test('availability errors are independent, retry recovers, polling removes the selected slot', async ({ page }) => {
  test.setTimeout(60000);
  const state = await setup(page, `/facilities/7?date=${DAY}`, { fail: true });
  await expect(page.getByRole('heading', { name: facility.name, exact: true })).toBeVisible();
  await expect(page.getByText('Không tải được lịch sân. Thông tin cơ sở vẫn có thể xem bình thường.')).toBeVisible();
  await expect(form(page).getByRole('button', { name: 'Đặt sân ngay' })).toBeDisabled();
  state.fail(false); await page.getByRole('button', { name: 'Tải lại lịch', exact: true }).click();
  await page.getByRole('region', { name: 'Bảng lịch sân' }).getByRole('button', { name: 'Sân 1, 19:00 – 20:00: Trống', exact: true }).click();
  await expect(form(page).getByRole('button', { name: 'Đặt sân ngay' })).toBeEnabled();
  state.empty(true);
  // A normal background refetch must revalidate the selection, rather than keeping a bookable stale quote.
  await expect(form(page).getByRole('button', { name: 'Đặt sân ngay' })).toBeDisabled({ timeout: 35000 });
  await expect(form(page)).not.toContainText('120.000đ');
});

test('court actions choose their own court; the free filter is client side', async ({ page }) => {
  const state = await setup(page);
  await page.getByRole('article', { name: 'Sân 2', exact: true }).getByRole('button', { name: 'Đặt sân Sân 2' }).click();
  await expect(form(page)).toContainText('90.000đ');
  await expect(form(page).getByRole('combobox', { name: 'Sân', exact: true })).toContainText('Sân 2');
  const before = state.requests.length;
  await page.getByRole('radiogroup', { name: 'Lọc trạng thái sân' }).getByRole('radio', { name: 'Đang trống', exact: true }).click();
  await expect(page.getByRole('article')).toHaveCount(2);
  expect(state.requests.length).toBe(before);
});

test('a chosen start expires in Vietnam time even before the next availability poll', async ({ page }) => {
  await page.clock.install({ time: new Date(`${DAY}T18:29:50+07:00`) });
  await setup(page, `/facilities/7?date=${DAY}&from=18:30&to=20:00`);
  await select(page, 'Sân', 'Sân 1');
  await expect(form(page).getByRole('button', { name: 'Đặt sân ngay' })).toBeEnabled();
  await page.clock.fastForward(15000);
  await expect(form(page).getByRole('button', { name: 'Đặt sân ngay' })).toBeDisabled();
  await expect(form(page)).not.toContainText('160.000đ');
});

test('loading does not offer a quote, and a closed day offers another day or duration', async ({ page }) => {
  const state = await setup(page, `/facilities/7?date=${DAY}&from=18:30&to=20:00`, { delay: 1000, empty: true });
  await expect(form(page).getByText('Đang kiểm tra lịch sân…')).toBeVisible();
  await expect(form(page).getByRole('button', { name: 'Đặt sân ngay' })).toBeDisabled();
  await expect(form(page).getByText('Không còn sân trống với thời lượng này. Hãy chọn ngày hoặc thời lượng khác.')).toBeVisible();
  state.empty(false); await page.getByLabel('Ngày xem lịch').fill(NEXT);
  await select(page, 'Giờ bắt đầu', '19:00'); await select(page, 'Sân', 'Sân 1');
  await expect(form(page)).toContainText('180.000đ');
});

for (const width of [1024, 1440]) for (const hash of ['', '#dat-san']) test(`schedule selection preserves scroll and focus at ${width}px with ${hash || 'no anchor'}`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const state = await setup(page, `/facilities/7?date=${DAY}${hash}`);
  const region = page.getByRole('region', { name: 'Bảng lịch sân' });
  const first = region.getByRole('button', { name: 'Sân 1, 19:00 – 20:00: Trống', exact: true });
  await expect(first).toBeEnabled();
  await page.locator('#lich-san').evaluate(element => window.scrollTo(0, element.getBoundingClientRect().top + window.scrollY - 150));
  await first.scrollIntoViewIfNeeded();
  const initialHash = new URL(page.url()).hash;
  const before = await page.evaluate(() => ({ y: scrollY, x: document.querySelector('[aria-label="Bảng lịch sân"]')!.scrollLeft }));
  for (const courtId of [1, 2, 1]) {
    const slot = region.getByRole('button', { name: `Sân ${courtId}, 19:00 – 20:00: Trống`, exact: true });
    await slot.click();
    await expect(slot).toHaveAttribute('aria-pressed', 'true');
    await expect(slot).toBeFocused();
    await expect(form(page).getByRole('combobox', { name: 'Sân', exact: true })).toContainText(`Sân ${courtId}`);
    await expect(form(page)).toContainText(courtId === 1 ? '120.000đ' : '90.000đ');
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(before.y);
    expect(await region.evaluate(element => element.scrollLeft)).toBe(before.x);
    expect(new URL(page.url()).hash).toBe(initialHash);
    expect(new URL(page.url()).searchParams.get('courtId')).toBe(String(courtId));
  }
  expect(state.mutations).toEqual([]);
});

for (const width of [390, 1280]) test(`minute window ${width}: odd start, price boundary, duration conflict and URL restore`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await setup(page, `/facilities/7?date=${DAY}&courtId=1&startTime=18:35&durationMinutes=60`);
  const region = page.getByRole('region', { name: 'Bảng lịch sân' });
  await expect(region.getByRole('status')).toContainText('18:35–19:35');
  const overlay = await region.getByRole('status').boundingBox();
  const slot = await region.getByRole('button', { name: 'Sân 1, 18:35 – 19:35: Trống', exact: true }).boundingBox();
  expect(overlay!.width / slot!.width).toBeCloseTo(12, 1);
  if (width < 1024) await page.getByRole('button', { name: 'Đặt sân', exact: true }).click();
  await expect(form(page)).toContainText('103.333');
  await select(page, 'Thời lượng', '3 giờ');
  await expect(form(page).getByRole('button', { name: 'Đặt sân ngay' })).toBeDisabled();
  if (width < 1024) await page.keyboard.press('Escape');
  await expect(region.getByRole('status')).toContainText('18:35–21:35 · Không khả dụng');
  await page.reload();
  await expect(region.getByRole('status')).toContainText('18:35–21:35 · Không khả dụng');
  await page.goBack();
  if (width < 1024) await page.keyboard.press('Escape');
  await expect(region.getByRole('status')).toContainText('18:35–19:35');
});

test('timeline keyboard moves one configured step and rejects insufficient duration', async ({ page }) => {
  await setup(page, `/facilities/7?date=${DAY}&courtId=1&startTime=19:00&durationMinutes=60`);
  const region = page.getByRole('region', { name: 'Bảng lịch sân' });
  const slot = region.getByRole('button', { name: 'Sân 1, 19:00 – 20:00: Trống', exact: true });
  await slot.focus(); await page.keyboard.press('ArrowRight'); await page.keyboard.press('Enter');
  await expect(region.getByRole('status')).toContainText('19:05–20:05');
  const invalid = region.getByRole('button', { name: /Sân 1, 20:05 – 21:05:/ });
  await expect(invalid).toHaveAttribute('aria-disabled', 'true');
  await invalid.focus(); await page.keyboard.press('Enter');
  expect(new URL(page.url()).searchParams.get('startTime')).toBe('19:05');
});

test('backend 15-minute step controls both timeline and panel', async ({ page }) => {
  await setup(page, `/facilities/7?date=${DAY}&courtId=1&startTime=19:00&durationMinutes=60`, { step: 15 });
  const region = page.getByRole('region', { name: 'Bảng lịch sân' });
  await expect(region.getByRole('button', { name: /Sân 1, 19:05/ })).toHaveCount(0);
  const slot = region.getByRole('button', { name: 'Sân 1, 19:00 – 20:00: Trống', exact: true });
  await slot.focus(); await page.keyboard.press('ArrowRight'); await page.keyboard.press('Enter');
  await expect(region.getByRole('status')).toContainText('19:15–20:15');
  await form(page).getByRole('combobox', { name: 'Giờ bắt đầu' }).click();
  await expect(page.getByRole('option', { name: '19:05', exact: true })).toHaveCount(0);
  await expect(page.getByRole('option', { name: '19:15', exact: true })).toBeVisible();
});

async function pointAt(page: Page, time: string, courtId = 1) {
  const row = page.getByRole('region', { name: 'Bảng lịch sân' }).getByRole('group', { name: `Sân ${courtId}`, exact: true });
  // Bounds are independent of occupancy and of the selected overlay above the slot.
  const target = row.locator(`[data-timeline-slot][aria-label^="Sân ${courtId}, ${time} "]`);
  await target.scrollIntoViewIfNeeded();
  const box = (await target.boundingBox())!;
  return { x: box.x + 1, y: box.y + box.height / 2 };
}

for (const duration of [55, 185]) test(`URL duration ${duration} is rejected before quoting or checkout`, async ({ page }) => {
  const state = await setup(page, `/facilities/7?date=${DAY}&courtId=1&startTime=18:00&durationMinutes=${duration}`);
  await expect(form(page)).toContainText('Thời lượng đặt sân phải từ 60 đến 180 phút.');
  await expect(form(page).getByRole('button', { name: 'Đặt sân ngay' })).toBeDisabled();
  await expect(form(page).locator('[aria-live="polite"]')).toContainText('—');
  expect(new URL(page.url()).searchParams.get('durationMinutes')).toBe(String(duration));
  expect(state.mutations).toEqual([]);
});

test('an Admin policy change invalidates a selected window after refresh, without changing the URL', async ({ page }) => {
  const state = await setup(page, `/facilities/7?date=${DAY}&courtId=1&startTime=18:00&durationMinutes=60`);
  await expect(form(page).getByRole('button', { name: 'Đặt sân ngay' })).toBeEnabled();
  state.policy.minDurationMinutes = 90; state.policy.maxDurationMinutes = 120;
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange', { bubbles: true })));
  await expect(form(page)).toContainText('Thời lượng đặt sân phải từ 90 đến 120 phút.');
  await expect(form(page).getByRole('button', { name: 'Đặt sân ngay' })).toBeDisabled();
  expect(new URL(page.url()).searchParams.get('durationMinutes')).toBe('60');
  await select(page, 'Thời lượng', '1.5 giờ');
  await expect(form(page).getByRole('button', { name: 'Đặt sân ngay' })).toBeEnabled();
  await expect(form(page)).toContainText('140.000đ');
});

test('missing policy fails closed instead of using hardcoded booking limits', async ({ page }) => {
  await setup(page, `/facilities/7?date=${DAY}&courtId=1&startTime=18:00&durationMinutes=60`, { missingPolicy: true });
  await expect(form(page)).toContainText('Chưa tải được giới hạn thời lượng đặt sân.');
  await expect(form(page).getByRole('button', { name: 'Đặt sân ngay' })).toBeDisabled();
  await expect(form(page).getByRole('combobox', { name: 'Thời lượng' })).toBeDisabled();
});

for (const [min, max] of [[60, 180], [90, 120]]) test(`timeline pointer and keyboard resizing stop at configured bounds ${min}–${max}`, async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await setup(page, `/facilities/7?date=${DAY}&courtId=1&startTime=18:00`, { minDuration: min, maxDuration: max });
  const minimumEnd = min === 60 ? '19:00' : '19:30';
  const maximumEnd = max === 180 ? '21:00' : '20:00';
  const region = page.getByRole('region', { name: 'Bảng lịch sân' });
  const right = region.getByRole('button', { name: 'Điều chỉnh giờ kết thúc Sân 1', exact: true });
  await expect(region.getByRole('status')).toContainText(`18:00–${minimumEnd}`);
  await right.focus(); await page.keyboard.press('ArrowLeft');
  await expect(region.getByRole('status')).toContainText(`18:00–${minimumEnd}`);
  const dragTo = async (time: string) => {
    await right.scrollIntoViewIfNeeded();
    const box = (await right.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down();
    const target = await pointAt(page, time);
    await page.mouse.move(target.x, target.y, { steps: 10 }); await page.mouse.up();
  };
  await dragTo('18:55');
  await expect(region.getByRole('status')).toContainText(`18:00–${minimumEnd}`);
  await dragTo('21:30');
  await expect(region.getByRole('status')).toContainText(`18:00–${maximumEnd}`);
  expect(new URL(page.url()).searchParams.get('durationMinutes')).toBe(String(max));
  await right.focus(); await page.keyboard.press('ArrowRight');
  expect(new URL(page.url()).searchParams.get('durationMinutes')).toBe(String(max));
});

test('legacy max 190 cannot appear as an enabled choice or create a partial 30-minute block', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await setup(page, `/facilities/7?date=${DAY}&courtId=1&startTime=18:00&durationMinutes=180`, { maxDuration: 190, step: 30 });
  await form(page).getByRole('combobox', { name: 'Thời lượng' }).click();
  await expect(page.getByRole('option', { name: '190 phút', exact: true })).toHaveCount(0);
  await page.keyboard.press('Escape');
  const region = page.getByRole('region', { name: 'Bảng lịch sân' });
  const right = region.getByRole('button', { name: 'Điều chỉnh giờ kết thúc Sân 1', exact: true });
  await right.focus(); await page.keyboard.press('ArrowRight');
  await expect(region.getByRole('status')).toContainText('18:00–21:00');
  expect(new URL(page.url()).searchParams.get('durationMinutes')).toBe('180');
  await page.goto(`/facilities/7?date=${DAY}&courtId=1&startTime=18:00&durationMinutes=190`);
  await expect(form(page)).toContainText('Thời lượng đặt sân phải là bội số của 30 phút.');
  await expect(form(page).getByRole('button', { name: 'Đặt sân ngay' })).toBeDisabled();
});

test('duration choices contain complete blocks and reject off-grid URL lengths', async ({ page }) => {
  await setup(page, `/facilities/7?date=${DAY}&courtId=1&startTime=19:00`, { minDuration: 30, maxDuration: 90, step: 15 });
  await expect(form(page).getByRole('combobox', { name: 'Thời lượng' })).toContainText('0.5 giờ');
  await expect(form(page)).toContainText('60.000đ');
  await expect(form(page).getByRole('button', { name: 'Đặt sân ngay' })).toBeEnabled();
  await form(page).getByRole('combobox', { name: 'Thời lượng' }).click();
  await expect(page.getByRole('option', { name: '1.5 giờ', exact: true })).toBeVisible();
  await expect(page.getByRole('option', { name: '2 giờ', exact: true })).toHaveCount(0);
  await page.keyboard.press('Escape');
  await page.goto(`/facilities/7?date=${DAY}&courtId=1&startTime=19:00&durationMinutes=65`);
  await expect(form(page)).toContainText('Thời lượng đặt sân phải là bội số của 15 phút.');
  await expect(form(page).getByRole('button', { name: 'Đặt sân ngay' })).toBeDisabled();
});

test('hover leaves the schedule unchanged; pointer down shows an hour and dragging commits a priced window', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await setup(page);
  const region = page.getByRole('region', { name: 'Bảng lịch sân' });
  const from = await pointAt(page, '18:30');
  await page.mouse.move(from.x, from.y);
  await expect(region.locator('[data-timeline-preview]')).toHaveCount(0);
  expect(new URL(page.url()).searchParams.get('startTime')).toBeNull();
  const unchanged = await region.innerHTML();
  await page.mouse.move(from.x + 60, from.y, { steps: 20 });
  expect(await region.innerHTML()).toBe(unchanged);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await expect(region.locator('[data-timeline-preview]')).toContainText('18:30–19:30 · 60 phút');
  const to = await pointAt(page, '20:00');
  await page.mouse.move(to.x, to.y, { steps: 12 });
  await expect(region.locator('[data-timeline-preview]')).toContainText('18:30–20:00 · 90 phút');
  expect(new URL(page.url()).searchParams.get('startTime')).toBeNull();
  await page.mouse.up();
  await expect(region.getByRole('status')).toContainText('18:30–20:00');
  await expect(form(page)).toContainText('160.000đ');
  expect(new URL(page.url()).searchParams.get('durationMinutes')).toBe('90');
});

test('resize both edges, move a window, reject a collision and cancel a draft', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await setup(page, `/facilities/7?date=${DAY}&courtId=1&startTime=18:30&durationMinutes=60`);
  const region = page.getByRole('region', { name: 'Bảng lịch sân' });
  const right = region.getByRole('button', { name: 'Điều chỉnh giờ kết thúc Sân 1', exact: true });
  await right.scrollIntoViewIfNeeded();
  let box = (await right.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down();
  let target = await pointAt(page, '20:00');
  await page.mouse.move(target.x, target.y, { steps: 10 }); await page.mouse.up();
  await expect(region.getByRole('status')).toContainText('18:30–20:00');
  const left = region.getByRole('button', { name: 'Điều chỉnh giờ bắt đầu Sân 1', exact: true });
  box = (await left.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down();
  target = await pointAt(page, '19:00');
  await page.mouse.move(target.x, target.y, { steps: 10 }); await page.mouse.up();
  await expect(region.getByRole('status')).toContainText('19:00–20:00');
  const move = region.getByRole('button', { name: /Di chuyển khung Sân 1/ });
  box = (await move.boundingBox())!;
  await page.mouse.move(box.x + 20, box.y + box.height / 2); await page.mouse.down();
  await page.mouse.move(box.x + 80, box.y + box.height / 2, { steps: 10 }); await page.mouse.up();
  await expect(region.getByRole('status')).toContainText('19:30–20:30');
  await expect(form(page)).toContainText('120.000đ');
  box = (await right.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down();
  target = await pointAt(page, '21:30');
  await page.mouse.move(target.x, target.y, { steps: 12 });
  await expect(region.locator('[data-timeline-preview]')).toHaveClass(/border-danger/);
  await page.mouse.up();
  await expect(region.getByRole('status')).toContainText('19:30–20:30');
  await expect(page.locator('#lich-san')).toContainText('Không đủ thời gian trống');
  box = (await right.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down();
  await page.mouse.move(box.x + 20, box.y + box.height / 2);
  await page.keyboard.press('Escape'); await page.mouse.up();
  await expect(region.getByRole('status')).toContainText('19:30–20:30');
  await right.focus(); await page.keyboard.press('ArrowLeft');
  await expect(region.getByRole('status')).toContainText('19:30–20:30');
  await expect(form(page).getByRole('combobox', { name: 'Thời lượng' })).toContainText('1 giờ');
});

test('drag backwards selects the exact range', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await setup(page);
  const from = await pointAt(page, '20:00');
  await page.mouse.move(from.x, from.y); await page.mouse.down();
  const to = await pointAt(page, '19:00');
  await page.mouse.move(to.x, to.y, { steps: 10 }); await page.mouse.up();
  await expect(page.getByRole('region', { name: 'Bảng lịch sân' }).getByRole('status')).toContainText('19:00–20:00');
});

test.describe('touch timeline', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 900 } });
  test('tap chooses the server minimum and touch resize cannot shrink below it', async ({ page }) => {
    await setup(page);
    const from = await pointAt(page, '19:00');
    await page.touchscreen.tap(from.x + 3, from.y);
    await expect(page.getByRole('dialog', { name: 'Đặt sân nhanh' })).toBeVisible();
    await expect(form(page)).toContainText('19:00 – 20:00');
    await page.keyboard.press('Escape');
    const region = page.getByRole('region', { name: 'Bảng lịch sân' });
    const right = region.getByRole('button', { name: 'Điều chỉnh giờ kết thúc Sân 1', exact: true });
    await right.scrollIntoViewIfNeeded();
    const box = (await right.boundingBox())!;
    const cdp = await page.context().newCDPSession(page);
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (let offset = 5; offset <= 30; offset += 5) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x - offset, y }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect(page.getByRole('dialog', { name: 'Đặt sân nhanh' })).toBeVisible();
    await expect(form(page)).toContainText('19:00 – 20:00');
    await expect(form(page).getByRole('combobox', { name: 'Thời lượng' })).toContainText('1 giờ');
    await cdp.detach();
  });
});

for (const width of [390, 1280]) test(`today viewport ${width}: opens at now and preserves manual scrolling`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await page.clock.install({ time: new Date(`${DAY}T15:35:00+07:00`) });
  await setup(page, `/facilities/7?date=${DAY}`, { openingTime: '00:00' });
  const region = page.getByRole('region', { name: 'Bảng lịch sân' });
  await expect(region).toBeVisible();
  await expect.poll(() => region.evaluate(element => element.scrollLeft)).toBe(1870);
  // 15:35 sits directly to the right of the sticky court labels.
  const nowLine = region.locator('[title="Bây giờ"]').first();
  const lineBox = (await nowLine.boundingBox())!;
  const regionBox = (await region.boundingBox())!;
  expect(lineBox.x - regionBox.x).toBeCloseTo(97, 0);
  await region.evaluate(element => { element.scrollLeft = 600; });
  await page.clock.fastForward(35000);
  await expect.poll(() => region.evaluate(element => element.scrollLeft)).toBe(600);
  // Future dates start at opening time; returning to today resets to the current time.
  await page.getByLabel('Ngày xem lịch').fill(NEXT);
  await expect.poll(() => region.evaluate(element => element.scrollLeft)).toBe(0);
  await page.getByLabel('Ngày xem lịch').fill(DAY);
  await expect.poll(() => region.evaluate(element => element.scrollLeft)).toBe(1870);
});

test('today viewport prioritizes a linked booking window over now', async ({ page }) => {
  await page.clock.install({ time: new Date(`${DAY}T15:35:00+07:00`) });
  await setup(page, `/facilities/7?date=${DAY}&courtId=1&startTime=19:00&durationMinutes=60`, { openingTime: '00:00' });
  const region = page.getByRole('region', { name: 'Bảng lịch sân' });
  const selected = region.getByRole('status');
  await expect(selected).toContainText('19:00–20:00');
  const box = (await selected.boundingBox())!;
  const view = (await region.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(view.x + 96);
  expect(box.x + box.width).toBeLessThanOrEqual(view.x + view.width);
});

for (const width of [320, 390, 768]) test(`mobile booking layout ${width}: bar stays above navigation and date fits its column`, async ({ page }) => {
  await page.setViewportSize({ width, height: 844 });
  const state = await setup(page);
  const bar = page.getByLabel('Đặt sân trên điện thoại', { exact: true });
  const nav = page.locator('[data-app-bottom-nav]');
  await expect(bar).toBeVisible();
  const assertBar = async () => {
    const bounds = (await bar.boundingBox())!;
    const navBounds = (await nav.boundingBox())!;
    expect(Math.abs(bounds.y + bounds.height - navBounds.y)).toBeLessThanOrEqual(1);
    expect(bounds.x).toBe(0);
    expect(bounds.width).toBe(width);
    const button = bar.getByRole('button', { name: 'Đặt sân', exact: true });
    await expect(button).toBeInViewport();
    const buttonBounds = (await button.boundingBox())!;
    expect(Math.abs(width - buttonBounds.x - buttonBounds.width - 16)).toBeLessThanOrEqual(1);
    const bubble = page.getByRole('button', { name: 'Mở khung tin nhắn nhanh', exact: true });
    await expect.poll(async () => {
      const bubbleBounds = (await bubble.boundingBox())!;
      return bubbleBounds.y + bubbleBounds.height <= bounds.y;
    }).toBe(true);
  };
  await assertBar();
  // Route transitions temporarily establish a containing block for fixed descendants.
  await page.locator('#dat-san').evaluate(element => { element.style.transform = 'translateY(8px)'; });
  await assertBar();
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await assertBar();
  await bar.getByRole('button', { name: 'Đặt sân', exact: true }).click();
  const date = form(page).getByLabel('Ngày chơi');
  await expect(date).toBeVisible();
  await expect.poll(() => form(page).evaluate(element => {
    const dateBounds = element.querySelector('#quick-date')!.getBoundingClientRect();
    const durationBounds = element.querySelector('#quick-duration')!.getBoundingClientRect();
    return dateBounds.right <= durationBounds.left || dateBounds.bottom <= durationBounds.top;
  })).toBe(true);
  expect(await date.evaluate(element => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  await date.fill(NEXT);
  await expect.poll(() => state.requests.at(-1)).toBe(NEXT);
  await page.keyboard.press('Escape');
  await expect(bar.getByRole('button', { name: 'Đặt sân', exact: true })).toBeFocused();
  expect(state.mutations).toEqual([]);
});
