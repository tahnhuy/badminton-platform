import { expect, test, type Page } from '@playwright/test';
import { chooseSelectOption } from './e2e-helpers';
import { mockOwnerUi, ownedFacility, type OwnerHandler } from './owner-ui-mocks';
import type { OwnerBooking, Schedule } from '../src/features/court-owner/types/owner';
const booking: OwnerBooking = { id: 91, bookingCode: 'BK91', courtId: 21, bookingDate: '2030-01-01', startTime: '08:00:00', endTime: '09:00:00', status: 'CONFIRMED', totalAmount: 0, unitPrice: 0, bookingKind: 'PLAYER', refundStatus: 'PENDING', player: { fullName: 'Người đặt', email: 'player@example.test', phone: '0900000000' }, pricingDetails: [{ startTime: '08:00:00', endTime: '09:00:00', price: '0', amount: '0' }] };
const schedule: Schedule = { facilityId: 11, date: '2030-01-01', courts: [
  { courtId: 21, courtName: 'Sân 01', status: 'ACTIVE', slots: [
    { startTime: '06:00', endTime: '07:00', state: 'UNAVAILABLE', unavailableReasons: ['NO_PRICING', 'PAST'] },
    { startTime: '07:00', endTime: '08:00', state: 'FREE', pricePerHour: 0 },
    { startTime: '08:00', endTime: '09:00', state: 'BOOKED', bookingId: 91, bookingStatus: 'CONFIRMED', bookingKind: 'PLAYER', player: booking.player },
    { startTime: '09:00', endTime: '10:00', state: 'BLOCKED', blockId: 71, reason: 'Bảo trì đèn' },
    { startTime: '10:00', endTime: '11:00', state: 'BOOKED', bookingId: 92, bookingStatus: 'CONFIRMED', bookingKind: 'TOURNAMENT', player: { fullName: 'Tournament private player', email: 'private@example.test', phone: '0999999999' } },
  ] }, { courtId: 22, courtName: 'Sân 02', status: 'SUSPENDED', slots: [] },
] };
const tabHeading = { grid: 'Lịch sân & Giám sát', list: 'Các khoảng giờ & thao tác', history: 'Chi tiết lịch đặt' } as const;
async function setup(page: Page, handlers: Record<string, OwnerHandler> = {}, tab: keyof typeof tabHeading = 'list') {
  await mockOwnerUi(page, {
    '/api/v1/owner/facilities/11/schedule': route => route.fulfill({ json: { data: schedule } }),
    '/api/v1/owner/facilities/11/bookings': route => route.fulfill({ json: { data: [booking], meta: { page: 1, limit: 10, total: 1, totalPages: 1 } } }),
    '/api/v1/owner/bookings/91': route => route.fulfill({ json: { data: booking } }),
    '/api/v1/owner/bookings/92': route => route.fulfill({ json: { data: { ...booking, id: 92, bookingKind: 'TOURNAMENT', tournamentId: 3, player: schedule.courts[0].slots[4].player } } }),
    ...handlers,
  }, [ownedFacility(11)]);
  await page.goto(`/owner/schedule?facilityId=11&tab=${tab}`); await expect(page.getByRole('heading', { name: tabHeading[tab], exact: true })).toBeVisible();
}
async function openMaintenance(page: Page) {
  await page.getByRole('button', { name: 'Khóa bảo trì', exact: true }).click();
  const drawer = page.getByRole('dialog', { name: 'Khóa bảo trì' }); await expect(drawer).toBeVisible(); return drawer;
}
const panel = (page: Page, title: string) => page.locator('section').filter({ has: page.getByRole('heading', { name: title, exact: true }) }).first();
for (const width of [390, 1280]) test(`schedule and booking detail fit at ${width}px and retain zero prices/contact`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 }); await setup(page);
  const table = panel(page, 'Các khoảng giờ & thao tác').getByRole('table');
  await expect(table.getByRole('row')).toHaveCount(6); await expect(table.getByRole('row').nth(1)).toContainText('06:00–07:00'); await expect(table.getByRole('row').nth(5)).toContainText('10:00–11:00');
  await expect(page.getByText('0 VNĐ/giờ', { exact: true })).toBeVisible(); await expect(page.getByText('Tournament private player', { exact: true })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  await page.getByRole('button', { name: 'Xem booking', exact: true }).first().click(); const dialog = page.getByRole('dialog', { name: 'Chi tiết booking' });
  await expect(dialog.getByRole('heading', { name: 'BK91', exact: true })).toBeVisible(); await expect(dialog.getByText('0 VNĐ', { exact: true })).toBeVisible();
  await expect(dialog.getByRole('link', { name: 'player@example.test', exact: true })).toHaveAttribute('href', 'mailto:player@example.test'); await expect(dialog.getByRole('link', { name: '0900000000' })).toHaveAttribute('href', 'tel:0900000000');
  expect(await dialog.evaluate(node => node.scrollWidth <= node.clientWidth)).toBeTruthy(); await page.keyboard.press('Escape'); await expect(dialog).toHaveCount(0);
});

test('readonly booking drawer retains initial focus, Tab and backdrop behavior', async ({ page }) => {
  await setup(page, {}, 'history'); await page.getByRole('button', { name: 'BK91', exact: true }).click(); const dialog = page.getByRole('dialog');
  await expect(dialog).toBeFocused(); await page.keyboard.press('Tab'); await expect(dialog.getByRole('button', { name: 'Đóng chi tiết', exact: true })).toBeFocused();
  await page.mouse.click(1, 1); await expect(dialog).toBeVisible(); await dialog.getByRole('button', { name: 'Đóng chi tiết', exact: true }).click(); await expect(dialog).toHaveCount(0);
});

test('Tournament detail does not reveal Player contact or add cancellation actions', async ({ page }) => {
  await setup(page); await page.getByRole('button', { name: 'Xem booking', exact: true }).nth(1).click(); const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('Lịch sân của giải đấu #3'); await expect(dialog.getByText('Liên hệ người đặt')).toHaveCount(0); await expect(dialog.getByText('private@example.test')).toHaveCount(0);
  await expect(dialog.getByRole('button')).toHaveCount(1);
});

test('maintenance keeps its original payload and preserves the draft on court changes', async ({ page }) => {
  let body: unknown; let target = ''; await setup(page, { '/api/v1/owner/courts/22/block-slots': route => { body = route.request().postDataJSON(); target = new URL(route.request().url()).pathname; return route.fulfill({ json: { data: {} } }); } });
  const maintenance = await openMaintenance(page); await maintenance.getByLabel('Ngày bảo trì', { exact: true }).fill('2030-01-02'); await maintenance.getByLabel('Giờ bắt đầu bảo trì', { exact: true }).fill('08:00'); await maintenance.getByLabel('Giờ kết thúc bảo trì', { exact: true }).fill('09:00'); await maintenance.getByLabel('Lý do bảo trì', { exact: true }).fill('  Sửa đèn  ');
  await chooseSelectOption(maintenance.getByLabel('Chọn sân bảo trì', { exact: true }), '22'); await expect(maintenance.getByLabel('Lý do bảo trì', { exact: true })).toHaveValue('  Sửa đèn  ');
  await maintenance.getByRole('button', { name: 'Khóa khoảng giờ', exact: true }).click(); await expect(maintenance.getByRole('status')).toContainText('Đã lưu thay đổi.');
  expect(target).toBe('/api/v1/owner/courts/22/block-slots'); expect(body).toEqual({ bookingDate: '2030-01-02', startTime: '08:00', endTime: '09:00', reason: 'Sửa đèn' });
});

test('changing the schedule date starts a fresh maintenance form on that date and ignores an empty date', async ({ page }) => {
  const dates: string[] = []; await setup(page, { '/api/v1/owner/facilities/11/schedule': route => { dates.push(new URL(route.request().url()).searchParams.get('date')!); return route.fulfill({ json: { data: schedule } }); } });
  let maintenance = await openMaintenance(page); await maintenance.getByLabel('Lý do bảo trì', { exact: true }).fill('Nháp cũ'); await page.keyboard.press('Escape'); await expect(maintenance).toHaveCount(0);
  await page.getByLabel('Ngày xem lịch', { exact: true }).fill('2030-01-02');
  maintenance = await openMaintenance(page); await expect(maintenance.getByLabel('Ngày bảo trì', { exact: true })).toHaveValue('2030-01-02'); await expect(maintenance.getByLabel('Lý do bảo trì', { exact: true })).toHaveValue('');
  await page.keyboard.press('Escape'); await page.getByLabel('Ngày xem lịch', { exact: true }).fill(''); await expect(page.getByLabel('Ngày xem lịch', { exact: true })).toHaveValue('2030-01-02'); expect(dates).toContain('2030-01-02');
});
test('previous/next/today buttons move the same schedule date and keep the selected tab', async ({ page }) => {
  const dates: string[] = []; await setup(page, { '/api/v1/owner/facilities/11/schedule': route => { dates.push(new URL(route.request().url()).searchParams.get('date')!); return route.fulfill({ json: { data: schedule } }); } });
  await page.getByLabel('Ngày xem lịch', { exact: true }).fill('2030-01-01');
  await page.getByRole('button', { name: 'Ngày sau', exact: true }).click(); await expect(page.getByLabel('Ngày xem lịch', { exact: true })).toHaveValue('2030-01-02');
  await page.getByRole('button', { name: 'Ngày trước', exact: true }).click(); await page.getByRole('button', { name: 'Ngày trước', exact: true }).click(); await expect(page.getByLabel('Ngày xem lịch', { exact: true })).toHaveValue('2029-12-31');
  await page.getByRole('button', { name: 'Hôm nay', exact: true }).click(); const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date());
  await expect(page.getByLabel('Ngày xem lịch', { exact: true })).toHaveValue(today); expect(dates).toEqual(expect.arrayContaining(['2030-01-02', '2029-12-31', today])); await expect(page).toHaveURL(/tab=list/);
});
test('unblock submits the whole block ID and refreshes without regrouping other slots', async ({ page }) => {
  let unlocked = false; let body: unknown; await setup(page, {
    '/api/v1/owner/courts/21/unblock-slots': route => { body = route.request().postDataJSON(); unlocked = true; return route.fulfill({ json: { data: {} } }); },
    '/api/v1/owner/facilities/11/schedule': route => route.fulfill({ json: { data: { ...schedule, courts: schedule.courts.map(court => ({ ...court, slots: court.slots.filter(slot => !unlocked || slot.blockId !== 71) })) } } }),
  });
  await page.getByRole('button', { name: 'Mở khóa khoảng giờ', exact: true }).click(); await expect(page.getByText('Bảo trì đèn', { exact: true })).toHaveCount(0); expect(body).toEqual({ blockId: 71 });
  await expect(panel(page, 'Các khoảng giờ & thao tác').getByRole('row')).toHaveCount(5);
});

test('maintenance overlap keeps input and blocks controls while the command is pending', async ({ page }) => {
  let calls = 0; let release!: () => void; const gate = new Promise<void>(resolve => { release = resolve; }); await setup(page, { '/api/v1/owner/courts/21/block-slots': async route => { calls++; await gate; return route.fulfill({ status: 409, json: { error: { code: 'SLOT_BLOCK_OVERLAP_ACTIVE_BOOKING', message: 'conflict' } } }); } });
  const maintenance = await openMaintenance(page); await maintenance.getByLabel('Giờ bắt đầu bảo trì', { exact: true }).fill('08:00'); await maintenance.getByLabel('Giờ kết thúc bảo trì', { exact: true }).fill('09:00'); await maintenance.getByLabel('Lý do bảo trì', { exact: true }).fill('Sửa đèn'); await maintenance.getByRole('button', { name: 'Khóa khoảng giờ', exact: true }).click();
  await expect(maintenance.getByRole('button', { name: 'Đang lưu…' })).toBeDisabled(); release(); await expect(maintenance.getByRole('alert')).toContainText('Khoảng này có booking còn hiệu lực.'); await expect(maintenance.getByLabel('Lý do bảo trì', { exact: true })).toHaveValue('Sửa đèn'); expect(calls).toBe(1);
});

test('history keeps ten-row pagination and filtering resets page one', async ({ page }) => {
  const queries: URLSearchParams[] = []; await setup(page, { '/api/v1/owner/facilities/11/bookings': route => { const query = new URL(route.request().url()).searchParams; queries.push(query); const p = Number(query.get('page')); return route.fulfill({ json: { data: [{ ...booking, bookingCode: `BK page ${p}` }], meta: { page: p, limit: 10, total: 11, totalPages: 2 } } }); } }, 'history');
  const history = panel(page, 'Chi tiết lịch đặt'); await history.getByRole('button', { name: 'Trang sau', exact: true }).click(); await expect(history.getByRole('button', { name: 'BK page 2', exact: true })).toBeVisible(); await chooseSelectOption(history.getByLabel('Lọc trạng thái booking', { exact: true }), 'CANCELLED');
  await expect(history.getByRole('button', { name: 'BK page 1', exact: true })).toBeVisible(); expect(queries.at(-1)?.get('status')).toBe('CANCELLED'); expect(queries.at(-1)?.get('limit')).toBe('10');
  await history.getByRole('button', { name: 'Trang sau', exact: true }).click();
  await expect(history.getByRole('button', { name: 'BK page 2', exact: true })).toBeVisible();
  await chooseSelectOption(history.getByLabel('Hiển thị', { exact: true }), '50');
  await expect(history.getByRole('button', { name: 'BK page 1', exact: true })).toBeVisible();
  expect(queries.at(-1)?.get('limit')).toBe('50');
  expect(queries.at(-1)?.get('status')).toBe('CANCELLED');
});

test('polling failure preserves last schedule and retry restores the read', async ({ page }) => {
  await page.clock.install();
  await page.clock.pauseAt(new Date()); let failed = false; await setup(page, { '/api/v1/owner/facilities/11/schedule': route => failed ? route.fulfill({ status: 500, json: { error: { code: 'INTERNAL_ERROR', message: 'unavailable' } } }) : route.fulfill({ json: { data: schedule } }) });
  failed = true; await page.clock.runFor(7500); await expect(page.getByRole('alert')).toContainText('Không thể tải dữ liệu.'); await expect(panel(page, 'Các khoảng giờ & thao tác').getByText('Bảo trì đèn', { exact: true })).toBeVisible();
  failed = false; await page.getByRole('button', { name: 'Thử lại', exact: true }).click(); await expect(page.getByRole('alert')).toHaveCount(0);
});

test('missing facility keeps the existing setup message and no maintenance command', async ({ page }) => {
  await mockOwnerUi(page, {}, []); await page.goto('/owner/schedule'); await expect(page.getByText('Hãy tạo cơ sở và thêm sân trước.')).toBeVisible(); await expect(page.getByRole('button', { name: 'Khóa khoảng giờ', exact: true })).toHaveCount(0);
});

test('cancelling a booking refreshes history immediately before the polling timer', async ({ page }) => {
  let cancelled = false;
  let historyReads = 0;
  await setup(page, {
    '/api/v1/owner/facilities/11/bookings': route => { historyReads++; return route.fulfill({ json: { data: [{ ...booking, status: cancelled ? 'CANCELLED' : 'CONFIRMED' }], meta: { page: 1, limit: 10, total: 1, totalPages: 1 } } }); },
    '/api/v1/owner/bookings/91': route => route.fulfill({ json: { data: { ...booking, status: cancelled ? 'CANCELLED' : 'CONFIRMED' } } }),
    '/api/v1/owner/bookings/91/cancel': route => { cancelled = true; return route.fulfill({ json: { data: { refundStatus: 'PENDING' } } }); },
  }, 'history');
  await page.clock.install();
  await page.clock.pauseAt(new Date());
  await page.getByRole('button', { name: 'BK91', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Chi tiết booking' });
  await dialog.getByLabel('Lý do hủy (bắt buộc)').fill('Sân gặp sự cố');
  const before = historyReads;
  await dialog.getByRole('button', { name: 'Xác nhận hủy booking' }).click();
  await expect.poll(() => historyReads, { timeout: 2000 }).toBeGreaterThan(before);
  await dialog.getByRole('button', { name: 'Đóng chi tiết', exact: true }).click();
  await expect(panel(page, 'Chi tiết lịch đặt').getByRole('row').filter({ hasText: 'BK91' })).toContainText('Đã hủy');
});

for (const width of [390, 1280]) test(`full-day timeline scrolls independently at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await setup(page, {}, 'grid');
  const timeline = page.getByRole('region', { name: 'Lịch sân 24 giờ', exact: true });
  await expect.poll(() => timeline.evaluate(node => node.scrollLeft)).toBeGreaterThan(0);
  await expect(timeline.locator('[data-timeline-tick="0"]')).toHaveText('00:00');
  await expect(timeline.locator('[data-timeline-tick="1440"]')).toHaveText('24:00');
  expect(await timeline.evaluate(node => node.scrollWidth > node.clientWidth)).toBeTruthy();
  await timeline.evaluate(node => { node.scrollLeft = node.scrollWidth; });
  expect(await timeline.evaluate(node => node.scrollLeft)).toBeGreaterThan(0);
  await timeline.evaluate(node => { node.scrollLeft = 0; });
  await timeline.getByRole('button', { name: /Sân 01, 08:00–09:00/ }).click();
  await expect(page.getByRole('dialog', { name: 'Chi tiết booking' })).toBeVisible();
});

test('booking history scrolls in both directions and timeline preserves partial-hour boundaries', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await setup(page, {
    '/api/v1/owner/facilities/11/bookings': route => route.fulfill({ json: { data: Array.from({ length: 10 }, (_, i) => ({ ...booking, id: 91 + i, bookingCode: `BK${91 + i}` })), meta: { page: 1, limit: 10, total: 10, totalPages: 1 } } }),
    '/api/v1/owner/facilities/11/schedule': route => route.fulfill({ json: { data: { ...schedule, courts: [{ ...schedule.courts[0], slots: [{ ...schedule.courts[0].slots[2], startTime: '08:15', endTime: '09:45' }] }] } } }),
  }, 'history');
  const region = panel(page, 'Chi tiết lịch đặt').getByRole('region', { name: 'Bảng dữ liệu' });
  expect(await region.evaluate(node => node.scrollWidth > node.clientWidth && node.scrollHeight > node.clientHeight)).toBeTruthy();
  await region.evaluate(node => { node.scrollLeft = 200; node.scrollTop = 200; });
  expect(await region.evaluate(node => node.scrollLeft > 0 && node.scrollTop > 0)).toBeTruthy();
  await page.getByRole('tab', { name: 'Lưới sân', exact: true }).click();
  const timeline = page.getByRole('region', { name: 'Lịch sân 24 giờ', exact: true });
  await expect(timeline.locator('[data-timeline-tick="495"]')).toHaveCount(0);
  const bookingBlock = timeline.getByRole('button', { name: /08:15–09:45/ });
  await expect(bookingBlock).toHaveCount(1);
  expect((await bookingBlock.boundingBox())!.width).toBeCloseTo(180, 0);
  await expect(timeline.getByRole('button', { name: /08:00–08:15/ })).toHaveCount(0);
});

test('timeline shares player status colors and shows readable state labels', async ({ page }) => {
  await setup(page, {}, 'grid');
  const timeline = page.getByRole('region', { name: 'Lịch sân 24 giờ', exact: true });
  await expect(timeline.getByRole('button', { name: /Sân 01, 08:00–09:00/ })).toHaveClass(/bg-danger-bg/);
  await expect(timeline.getByRole('button', { name: /Sân 01, 07:00–08:00/ })).toHaveClass(/bg-success-bg/);
  await expect(timeline.getByRole('button', { name: /Sân 01, 09:00–10:00/ })).toHaveClass(/bg-caution-bg/);
  await expect(timeline.getByRole('button', { name: /Sân 01, 08:00–09:00/ })).toContainText('Đã đặt');
  await expect(timeline.getByRole('button', { name: /Sân 01, 10:00–11:00/ })).toContainText('Giải đấu');
});

for (const width of [390, 1280]) test(`owner minute timeline ${width}: proportional ranges, zoom and keyboard booking details`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await setup(page, { '/api/v1/owner/facilities/11/schedule': route => route.fulfill({ json: { data: { ...schedule, courts: [{ ...schedule.courts[0], slots: [
    { ...schedule.courts[0].slots[2], startTime: '08:05', endTime: '09:05' },
    { ...schedule.courts[0].slots[3], startTime: '09:05', endTime: '09:35' },
  ] }] } } }) }, 'grid');
  const timeline = page.getByRole('region', { name: 'Lịch sân 24 giờ', exact: true });
  const booked = timeline.getByRole('button', { name: /08:05–09:05/ });
  const blocked = timeline.getByRole('button', { name: /09:05–09:35/ });
  const first = (await booked.boundingBox())!;
  expect(first.width / (await blocked.boundingBox())!.width).toBeCloseTo(2, 1);
  expect(first.width).toBeCloseTo(120, 0);
  if (width === 1280) await page.screenshot({ path: '/tmp/badminton-owner-timeline.png' });
  await page.getByRole('button', { name: 'Phóng to', exact: true }).click();
  expect((await booked.boundingBox())!.width).toBeCloseTo(180, 0);
  await expect(timeline.locator('[data-timeline-tick="510"]')).toHaveText('08:30');
  await expect(timeline.locator('[data-timeline-tick="485"]')).toHaveCount(0);
  await booked.focus(); await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog', { name: 'Chi tiết booking' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(booked).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});

for (const width of [390, 1280]) test(`owner today viewport ${width}: starts at now and preserves scrolling across polls and tabs`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await page.clock.install({ time: new Date('2030-01-01T15:35:00+07:00') });
  await setup(page, { '/api/v1/owner/facilities/11/schedule': route => route.fulfill({ json: { data: { ...schedule, date: new URL(route.request().url()).searchParams.get('date') } } }) }, 'grid');
  const timeline = page.getByRole('region', { name: 'Lịch sân 24 giờ', exact: true });
  const expected = await timeline.evaluate(node => Math.min(1870, node.scrollWidth - node.clientWidth));
  await expect.poll(() => timeline.evaluate(node => node.scrollLeft)).toBe(expected);
  await expect(timeline.locator('[title="Bây giờ"]').first()).toBeAttached();
  await timeline.evaluate(node => { node.scrollLeft = 600; });
  await page.clock.fastForward(10000);
  await expect.poll(() => timeline.evaluate(node => node.scrollLeft)).toBe(600);
  await page.getByRole('tab', { name: 'Danh sách khoảng giờ', exact: true }).click();
  await page.getByRole('tab', { name: 'Lưới sân', exact: true }).click();
  await expect(page.getByRole('tab', { name: 'Lưới sân', exact: true })).toHaveAttribute('aria-selected', 'true');
  await expect(timeline).toBeVisible();
  await expect.poll(() => timeline.evaluate(node => node.scrollLeft)).toBe(600);
  await page.getByLabel('Ngày xem lịch', { exact: true }).fill('2030-01-02');
  await expect.poll(() => timeline.evaluate(node => node.scrollLeft)).toBe(720);
});


for (const width of [390, 1280]) test(`grid locked slot opens a popup and unlocks at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 950 });
  const writes: unknown[] = [];
  let unlocked = false;
  await setup(page, {
    '/api/v1/owner/facilities/11/schedule': route => route.fulfill({ json: { data: unlocked ? { ...schedule, courts: schedule.courts.map(court => ({ ...court, slots: court.slots.map(slot => slot.blockId === 71 ? { startTime: slot.startTime, endTime: slot.endTime, state: 'FREE', pricePerHour: 100000 } : slot) })) } : schedule } }),
    '/api/v1/owner/courts/21/unblock-slots': route => { writes.push(route.request().postDataJSON()); unlocked = true; return route.fulfill({ json: { data: {} } }); },
  }, 'grid');
  await expect(page.getByRole('button', { name: 'Khóa sân trên lưới', exact: true })).toHaveCount(0);
  const timeline = page.getByRole('region', { name: 'Lịch sân 24 giờ' });
  const locked = timeline.getByRole('button', { name: /09:00–10:00.*xem thông tin khóa sân/ });
  await locked.click();
  const popup = page.getByRole('dialog', { name: 'Thông tin khóa sân' });
  await expect(popup).toContainText('Sân 01');
  await expect(popup).toContainText('09:00–10:00');
  await expect(popup).toContainText('Bảo trì đèn');
  expect(writes).toHaveLength(0);
  await popup.getByRole('button', { name: 'Mở khóa khoảng giờ', exact: true }).click();
  await expect(popup).toBeHidden();
  expect(writes).toEqual([{ blockId: 71 }]);
  await expect(timeline.getByRole('button', { name: /09:00–10:00.*tạo booking/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});

test('locked popup shows the whole block and keeps errors available for retry', async ({ page }) => {
  let attempts = 0;
  const data = { ...schedule, courts: [{ ...schedule.courts[0], slots: [
    { startTime: '09:00', endTime: '09:30', state: 'BLOCKED', blockId: 71, reason: 'Sửa đèn' },
    { startTime: '09:30', endTime: '10:00', state: 'BLOCKED', blockId: 71, reason: 'Sửa đèn' },
  ] }] };
  await setup(page, {
    '/api/v1/owner/facilities/11/schedule': route => route.fulfill({ json: { data } }),
    '/api/v1/owner/courts/21/unblock-slots': route => {
      attempts += 1;
      return attempts === 1 ? route.fulfill({ status: 500, json: { error: { code: 'INTERNAL_ERROR', message: 'Failed' } } }) : route.fulfill({ json: { data: {} } });
    },
  }, 'grid');
  const slot = page.getByRole('region', { name: 'Lịch sân 24 giờ' }).getByRole('button', { name: /09:30–10:00.*xem thông tin khóa sân/ });
  await slot.focus(); await slot.press('Enter');
  const popup = page.getByRole('dialog', { name: 'Thông tin khóa sân' });
  await expect(popup).toContainText('09:00–10:00');
  await popup.getByRole('button', { name: 'Mở khóa khoảng giờ', exact: true }).click();
  await expect(popup.getByRole('alert')).toBeVisible();
  await popup.getByRole('button', { name: 'Mở khóa khoảng giờ', exact: true }).click();
  await expect(popup).toBeHidden(); expect(attempts).toBe(2);
});

for (const width of [390, 1280]) test(`timeline remains below navigation when the page scrolls at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await setup(page, {}, 'grid');
  const timeline = page.getByRole('region', { name: 'Lịch sân 24 giờ', exact: true });
  await timeline.evaluate(node => {
    node.scrollLeft = 900;
    window.scrollBy({ top: node.getBoundingClientRect().top - 20, behavior: 'instant' });
  });
  await expect.poll(() => timeline.evaluate(node => Math.round(node.getBoundingClientRect().top))).toBe(20);
  const banner = page.getByRole('banner');
  const headerReceivesPointer = () => banner.evaluate(node => {
    const rect = node.getBoundingClientRect();
    return [0.2, 0.5, 0.8].every(ratio => node.contains(document.elementFromPoint(rect.left + rect.width * ratio, rect.top + 32)));
  });
  await expect.poll(headerReceivesPointer).toBe(true);
  await banner.getByRole('button', { name: 'Mở menu tài khoản', exact: true }).click();
  await expect(page.getByRole('menu')).toBeVisible();
});

test('each schedule tab preserves independent filters', async ({ page }) => {
  const queries: URLSearchParams[] = [];
  await setup(page, { '/api/v1/owner/facilities/11/bookings': route => {
    queries.push(new URL(route.request().url()).searchParams);
    return route.fulfill({ json: { data: [booking], meta: { page: 1, limit: 10, total: 1, totalPages: 1 } } });
  } }, 'grid');
  await page.getByLabel('Ngày xem lịch', { exact: true }).fill('2030-01-02');
  await page.getByRole('tab', { name: 'Danh sách khoảng giờ', exact: true }).click();
  await expect(page.getByLabel('Ngày xem lịch', { exact: true })).not.toHaveValue('2030-01-02');
  await page.getByLabel('Ngày xem lịch', { exact: true }).fill('2030-01-03');
  await page.getByRole('tab', { name: 'Lịch sử booking', exact: true }).click();
  await expect(page.getByLabel('Ngày xem lịch', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Khóa bảo trì', exact: true })).toHaveCount(0);
  await chooseSelectOption(page.getByLabel('Lọc trạng thái booking', { exact: true }), 'CANCELLED');
  await chooseSelectOption(page.getByLabel('Thời gian đặt sân', { exact: true }), 'custom');
  await page.getByLabel('Từ ngày', { exact: true }).fill('2030-01-04');
  await page.getByLabel('Đến ngày', { exact: true }).fill('2030-01-05');
  await expect.poll(() => queries.at(-1)?.get('dateTo')).toBe('2030-01-05');
  expect(queries.at(-1)?.get('dateFrom')).toBe('2030-01-04');
  expect(queries.at(-1)?.get('status')).toBe('CANCELLED');
  await page.getByRole('tab', { name: 'Lưới sân', exact: true }).click();
  await expect(page.getByLabel('Ngày xem lịch', { exact: true })).toHaveValue('2030-01-02');
  await page.getByRole('tab', { name: 'Danh sách khoảng giờ', exact: true }).click();
  await expect(page.getByLabel('Ngày xem lịch', { exact: true })).toHaveValue('2030-01-03');
  await page.getByRole('tab', { name: 'Lịch sử booking', exact: true }).click();
  await expect(page.getByLabel('Từ ngày', { exact: true })).toHaveValue('2030-01-04');
  await expect(page.getByLabel('Đến ngày', { exact: true })).toHaveValue('2030-01-05');
});

for (const width of [390, 1280]) test(`only the list tab has a slot status filter at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 950 });
  await setup(page, {}, 'grid');
  await expect(page.getByLabel('Lọc trạng thái khoảng giờ', { exact: true })).toHaveCount(0);
  await expect(page.getByLabel('Ngày xem lịch', { exact: true })).toBeVisible();
  await page.getByRole('tab', { name: 'Danh sách khoảng giờ', exact: true }).click();
  await chooseSelectOption(page.getByLabel('Lọc trạng thái khoảng giờ', { exact: true }), 'BLOCKED');
  const list = panel(page, 'Các khoảng giờ & thao tác');
  await expect(list.getByRole('row')).toHaveCount(2);
  await page.getByRole('tab', { name: 'Lưới sân', exact: true }).click();
  await expect(page.getByLabel('Lọc trạng thái khoảng giờ', { exact: true })).toHaveCount(0);
  const timeline = page.getByRole('region', { name: 'Lịch sân 24 giờ' });
  await expect(timeline.getByRole('button', { name: /07:00–08:00.*tạo booking/ })).toHaveCount(1);
  await expect(timeline.getByRole('button', { name: /08:00–09:00.*xem chi tiết/ })).toHaveCount(1);
  await page.getByRole('tab', { name: 'Danh sách khoảng giờ', exact: true }).click();
  await expect(page.getByLabel('Lọc trạng thái khoảng giờ', { exact: true })).toContainText('Khóa bảo trì');
  await expect(list.getByRole('row')).toHaveCount(2);
  await page.getByRole('tab', { name: 'Lịch sử booking', exact: true }).click();
  await expect(page.getByRole('tabpanel', { name: 'Lịch sử booking', exact: true })).toBeVisible();
  await expect(page.getByLabel('Lọc trạng thái booking', { exact: true })).toContainText('Mọi trạng thái');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});

for (const width of [1280, 1920]) test(`list date and status controls align on desktop at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 950 });
  await setup(page);
  const date = (await page.getByLabel('Ngày xem lịch', { exact: true }).boundingBox())!;
  const status = (await page.getByLabel('Lọc trạng thái khoảng giờ', { exact: true }).boundingBox())!;
  expect(Math.abs(date.y - status.y)).toBeLessThanOrEqual(1);
  expect(Math.abs(date.height - status.height)).toBeLessThanOrEqual(1);
  for (const name of ['Làm mới lịch', 'Khóa bảo trì', 'Tạo booking']) {
    const action = (await page.getByRole('button', { name, exact: true }).boundingBox())!;
    expect(Math.abs(action.y - date.y)).toBeLessThanOrEqual(1);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  const dateLabel = (await page.locator('label').filter({ hasText: /^Ngày xem lịch$/ }).boundingBox())!;
  const statusLabel = (await page.locator('label').filter({ hasText: /^Lọc trạng thái khoảng giờ$/ }).boundingBox())!;
  expect(Math.abs(dateLabel.y - statusLabel.y)).toBeLessThanOrEqual(1);
  await page.getByRole('tab', { name: 'Lưới sân', exact: true }).click();
  await expect(page.getByRole('tabpanel', { name: 'Lưới sân', exact: true })).toBeVisible();
  await expect(page.getByLabel('Ngày xem lịch', { exact: true })).toBeVisible();
  const gridDate = (await page.getByLabel('Ngày xem lịch', { exact: true }).boundingBox())!;
  for (const name of ['Làm mới lịch', 'Khóa bảo trì', 'Tạo booking']) {
    const action = (await page.getByRole('button', { name, exact: true }).boundingBox())!;
    expect(Math.abs(action.y - gridDate.y)).toBeLessThanOrEqual(1);
  }
  await page.getByRole('tab', { name: 'Lịch sử booking', exact: true }).click();
  await expect(page.getByRole('tabpanel', { name: 'Lịch sử booking', exact: true })).toBeVisible();
  await expect(page.getByLabel('Lọc trạng thái booking', { exact: true })).toBeVisible();
  await chooseSelectOption(page.getByLabel('Thời gian đặt sân', { exact: true }), 'custom');
  const historyStatus = (await page.getByLabel('Lọc trạng thái booking', { exact: true }).boundingBox())!;
  for (const label of ['Từ ngày', 'Đến ngày']) {
    const input = (await page.getByLabel(label, { exact: true }).boundingBox())!;
    expect(Math.abs(input.y - historyStatus.y)).toBeLessThanOrEqual(1);
    expect(Math.abs(input.height - historyStatus.height)).toBeLessThanOrEqual(1);
  }
  const refresh = (await page.getByRole('button', { name: 'Làm mới lịch sử', exact: true }).boundingBox())!;
  expect(Math.abs(refresh.y - historyStatus.y)).toBeLessThanOrEqual(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});

test('booking history presets use Vietnam dates and inclusive calendar ranges', async ({ page }) => {
  await page.clock.install({ time: new Date('2028-02-15T18:30:00Z') });
  const queries: URLSearchParams[] = [];
  await setup(page, { '/api/v1/owner/facilities/11/bookings': route => {
    const query = new URL(route.request().url()).searchParams; queries.push(query);
    return route.fulfill({ json: { data: [booking], meta: { page: Number(query.get('page')), limit: 10, total: 11, totalPages: 2 } } });
  } }, 'history');
  await expect.poll(() => queries.at(-1)?.get('dateFrom')).toBe('2028-02-16');
  expect(queries.at(-1)?.get('dateTo')).toBe('2028-02-16');
  const preset = page.getByLabel('Thời gian đặt sân', { exact: true });
  await page.getByRole('button', { name: 'Trang sau', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Trang 2', exact: true })).toHaveAttribute('aria-current', 'page');
  await chooseSelectOption(preset, 'month');
  await expect.poll(() => queries.at(-1)?.get('dateTo')).toBe('2028-02-29');
  expect(queries.at(-1)?.get('dateFrom')).toBe('2028-02-01');
  expect(queries.at(-1)?.get('page')).toBe('1');
  await chooseSelectOption(preset, 'year');
  await expect.poll(() => queries.at(-1)?.get('dateTo')).toBe('2028-12-31');
  expect(queries.at(-1)?.get('dateFrom')).toBe('2028-01-01');
  await chooseSelectOption(preset, 'custom');
  await page.getByLabel('Từ ngày', { exact: true }).fill('2028-02-03');
  await page.getByLabel('Đến ngày', { exact: true }).fill('2028-02-03');
  await expect.poll(() => queries.at(-1)?.get('dateTo')).toBe('2028-02-03');
  expect(queries.at(-1)?.get('dateFrom')).toBe('2028-02-03');
  await chooseSelectOption(preset, 'day');
  await expect(page.getByLabel('Từ ngày', { exact: true })).toHaveCount(0);
  await chooseSelectOption(preset, 'custom');
  await expect(page.getByLabel('Từ ngày', { exact: true })).toHaveValue('2028-02-03');
});

for (const width of [390, 1280]) test(`booking history search keeps filters and resets pagination at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 950 });
  const queries: URLSearchParams[] = [];
  await setup(page, { '/api/v1/owner/facilities/11/bookings': route => {
    const q = new URL(route.request().url()).searchParams; queries.push(q);
    return route.fulfill({ json: { data: [{ ...booking, bookingCode: q.get('q') ? 'BK search result' : 'BK91' }], meta: { page: Number(q.get('page')), limit: 10, total: 11, totalPages: 2 } } });
  } }, 'history');
  await chooseSelectOption(page.getByLabel('Lọc trạng thái booking', { exact: true }), 'CANCELLED');
  await page.getByRole('button', { name: 'Trang sau', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Trang 2', exact: true })).toHaveAttribute('aria-current', 'page');
  const input = page.getByRole('searchbox', { name: 'Tìm kiếm booking', exact: true });
  await input.fill('  Khách & A  '); await input.press('Enter');
  await expect(page.getByRole('button', { name: 'BK search result', exact: true })).toBeVisible();
  expect(queries.at(-1)?.get('q')).toBe('Khách & A');
  expect(queries.at(-1)?.get('page')).toBe('1');
  expect(queries.at(-1)?.get('status')).toBe('CANCELLED');
  expect(queries.at(-1)?.get('dateFrom')).toBeTruthy();
  await page.getByRole('button', { name: 'Xóa tìm kiếm', exact: true }).click();
  await expect(page.getByRole('button', { name: 'BK91', exact: true })).toBeVisible();
  expect(queries.at(-1)?.has('q')).toBe(false);
  await expect(input).toHaveValue('');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});
