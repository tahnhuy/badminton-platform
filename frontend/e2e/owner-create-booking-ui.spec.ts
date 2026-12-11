import { expect, test, type Page } from '@playwright/test';
import { chooseSelectOption } from './e2e-helpers';
import { mockOwnerUi, ownedFacility } from './owner-ui-mocks';
const date = '2030-01-01';
const schedule = { facilityId: 11, date, bookingRules: { minDurationMinutes: 60, maxDurationMinutes: 240, slotStepMinutes: 30, advanceWindowDays: 30, bookingEnabled: true }, courts: [
  { courtId: 21, courtName: 'Sân 01', status: 'ACTIVE', slots: [
    { startTime: '08:00', endTime: '10:00', state: 'FREE', pricePerHour: 100000 },
    { startTime: '10:00', endTime: '12:00', state: 'FREE', pricePerHour: 150000 },
    { startTime: '12:00', endTime: '13:00', state: 'BOOKED', bookingId: 90 },
  ] },
] };
async function setup(page: Page, reject = false) {
  const writes: any[] = [];
  await mockOwnerUi(page, {
    '/api/v1/owner/facilities/11/schedule': route => route.fulfill({ json: { data: schedule } }),
    '/api/v1/owner/facilities/11/bookings': route => route.fulfill({ json: { data: [], meta: { page: 1, totalPages: 1, total: 0 } } }),
    '/api/v1/owner/courts/21/bookings': route => {
      const body = route.request().postDataJSON(); writes.push(body);
      if (reject) return route.fulfill({ status: 409, json: { error: { code: 'BOOKING_SLOT_UNAVAILABLE', message: 'Khoảng giờ vừa được đặt.' } } });
      return route.fulfill({ status: 201, json: { data: { id: 91, bookingDate: body.bookingDate } } });
    },
    '/api/v1/owner/bookings/91': route => route.fulfill({ json: { data: { id: 91, bookingCode: 'BK91', courtId: 21, facilityId: 11, bookingDate: date, startTime: '09:00', endTime: '10:00', status: 'CONFIRMED', totalAmount: 100000, unitPrice: 100000, bookingKind: 'GUEST', refundStatus: 'NONE', player: { fullName: 'Khách thử', phone: '0901234567', email: null } } } }),
  }, [ownedFacility(11)]);
  await page.goto(`/owner/schedule?facilityId=11&date=${date}`);
  await expect(page.getByRole('button', { name: 'Tạo booking', exact: true })).toBeVisible();
  return writes;
}
for (const width of [390, 1280]) test(`create guest and registered bookings at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 950 });
  const writes = await setup(page);
  for (const guest of [true, false]) {
    await page.getByRole('button', { name: 'Tạo booking', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: 'Tạo booking hộ khách', exact: true });
    await dialog.getByLabel('Giờ bắt đầu', { exact: true }).fill('09:00');
    await expect(dialog).toContainText('100.000');
    if (guest) {
      await expect(dialog.getByLabel('Loại khách', { exact: true })).toContainText('Khách vãng lai');
      await dialog.getByLabel('Tên khách', { exact: true }).fill('Khách thử');
      await dialog.getByLabel('Số điện thoại khách', { exact: true }).fill('0901234567');
    } else {
      await chooseSelectOption(dialog.getByLabel('Loại khách', { exact: true }), 'REGISTERED');
      await dialog.getByLabel('Email tài khoản khách', { exact: true }).fill('player@example.test');
    }
    await dialog.getByRole('button', { name: 'Tạo booking', exact: true }).click();
    await expect(page.getByRole('dialog', { name: 'Chi tiết booking', exact: true })).toContainText('BK91');
    expect(writes.at(-1)).toEqual({ bookingDate: date, startTime: '09:00', durationMinutes: 60, customerType: guest ? 'GUEST' : 'REGISTERED', ...(guest ? { guestName: 'Khách thử', guestPhone: '0901234567' } : { customerEmail: 'player@example.test' }) });
    await page.keyboard.press('Escape');
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});
test('drag selects across prices and occupied ranges disable submission', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 950 }); await setup(page);
  const region = page.getByRole('region', { name: 'Lịch sân 24 giờ' });
  const first = region.getByRole('button', { name: /08:00–10:00.*tạo booking/ });
  const second = region.getByRole('button', { name: /10:00–12:00.*tạo booking/ });
  await first.scrollIntoViewIfNeeded();
  const a = (await first.boundingBox())!, b = (await second.boundingBox())!;
  await page.mouse.move(a.x + a.width * 0.76, a.y + a.height / 2); await page.mouse.down();
  await page.mouse.move(b.x + b.width * 0.24, b.y + b.height / 2, { steps: 12 }); await page.mouse.up();
  const dialog = page.getByRole('dialog', { name: 'Tạo booking hộ khách', exact: true });
  await expect(dialog.getByLabel('Giờ bắt đầu', { exact: true })).toHaveValue('09:30');
  await expect(dialog.getByLabel('Thời lượng (phút)', { exact: true })).toHaveValue('60');
  await expect(dialog).toContainText('125.000');
  await dialog.getByLabel('Giờ bắt đầu', { exact: true }).fill('11:30');
  await expect(dialog.getByRole('button', { name: 'Tạo booking', exact: true })).toBeDisabled();
});
test('slot click opens form and conflict preserves draft', async ({ page }) => {
  const writes = await setup(page, true);
  await page.getByRole('region', { name: 'Lịch sân 24 giờ' }).getByRole('button', { name: /08:00–10:00.*tạo booking/ }).click({ position: { x: 2, y: 10 } });
  const dialog = page.getByRole('dialog', { name: 'Tạo booking hộ khách', exact: true });
  await expect(dialog.getByLabel('Giờ bắt đầu', { exact: true })).toHaveValue('08:00');
  await chooseSelectOption(dialog.getByLabel('Loại khách', { exact: true }), 'REGISTERED');
  await dialog.getByLabel('Email tài khoản khách', { exact: true }).fill('player@example.test');
  await dialog.getByRole('button', { name: 'Tạo booking', exact: true }).click();
  await expect(dialog.getByRole('alert')).toContainText('Khoảng giờ vừa được đặt.');
  await expect(dialog.getByLabel('Email tài khoản khách', { exact: true })).toHaveValue('player@example.test'); expect(writes).toHaveLength(1);
});

test('slot activation uses the clicked time and keeps keyboard activation at the start', async ({ page }) => {
  await setup(page);
  const slot = page.getByRole('region', { name: 'Lịch sân 24 giờ' }).getByRole('button', { name: /08:00–10:00.*tạo booking/ });
  await slot.scrollIntoViewIfNeeded();
  const box = (await slot.boundingBox())!;
  await slot.click({ position: { x: box.width * 0.76, y: box.height / 2 } });
  const dialog = page.getByRole('dialog', { name: 'Tạo booking hộ khách', exact: true });
  await expect(dialog.getByLabel('Giờ bắt đầu', { exact: true })).toHaveValue('09:30');
  await page.keyboard.press('Escape');
  await slot.focus();
  await page.keyboard.press('Enter');
  await expect(dialog.getByLabel('Giờ bắt đầu', { exact: true })).toHaveValue('08:00');
});
