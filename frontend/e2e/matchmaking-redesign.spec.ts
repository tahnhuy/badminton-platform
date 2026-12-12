import { expect, test, type Page, type Route, type Locator } from '@playwright/test';
import { account, mockAuthApi } from './auth-ui-mocks';
import { chooseLocation, HCM_WARD, LOCATION_CATALOG } from './location-helpers';
import { chooseSelectOption, registerAccount, apiRequest, resetDatabase, resetSystemConfigs, topUpWallet } from './e2e-helpers';
import { multipartParts } from './multipart-helpers';

const bookingControl = (dialog: Locator) => dialog.getByRole('combobox', { name: /^(Chọn sân đã đặt trên hệ thống|Đổi lịch đặt sân trên hệ thống)$/ });
const skills = [{ id: 1, code: 'BEGINNER', name: 'Mới chơi', rank: 1 }, { id: 2, code: 'AVERAGE', name: 'Trung bình', rank: 2 }];
const empty = { data: [], meta: { page: 1, limit: 10, total: 0, totalPages: 1 } };
async function fillSession(page: Page) {
  const dialog = page.getByRole('dialog', { name: 'Hẹn một buổi chơi' });
  await dialog.getByLabel('Ngày chơi', { exact: true }).fill('13/12/2030');
  await dialog.getByLabel('Bắt đầu', { exact: true }).fill('19:00');
  await dialog.getByLabel('Kết thúc', { exact: true }).fill('21:00');
  await chooseLocation(page, 'city', 'Hồ Chí Minh', dialog);
  await dialog.getByLabel('Mức phí chung (đồng)').fill('70000');
  return dialog;
}

for (const width of [390, 1280]) test(`new composer ${width}: Vietnamese, no capacity/type, valid payload and stable retry`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 }); let submissions: any[] = [];
  await mockAuthApi(page, { user: account(), handlers: {
    '/api/v1/skill-levels': route => route.fulfill({ json: { data: skills } }),
    '/api/v1/posts': route => {
      if (route.request().method() === 'GET') return route.fulfill({ json: empty });
      submissions.push(multipartParts(route.request()).payload);
      return route.abort();
    },
  } });
  await page.goto('/matchmaking'); await page.getByRole('button', { name: 'Tìm đồng đội' }).first().click();
  const dialog = await fillSession(page);
  await expect(dialog.getByText('Loại kèo & sức chứa')).toHaveCount(0);
  await expect(dialog.getByRole('button', { name: /^Đơn|^Đôi|^Giao lưu/ })).toHaveCount(0);
  await expect(dialog).not.toContainText(/booking|split bill|slot/i);
  await expect(dialog.getByText('Tuyển thêm 3 người')).toBeVisible();
  await expect(dialog.getByLabel('Hình thức thu')).toContainText('Chủ kèo tự thu trực tiếp');
  await expect(dialog.getByLabel(/Phụ thu|Điều kiện phụ thu/)).toHaveCount(0);
  await expect(dialog.getByLabel('Hình thức thu')).toBeVisible();
  await dialog.getByRole('button', { name: 'Đăng tìm người' }).click();
  await expect(dialog.getByRole('alert')).toBeVisible();
  await dialog.getByRole('button', { name: 'Đăng tìm người' }).click();
  await expect.poll(() => submissions.length).toBe(2);
  expect(submissions[0].clientRequestId).toBe(submissions[1].clientRequestId);
  expect(submissions[0].recruitment).toMatchObject({ modelVersion: 2, recruitmentCount: 3, provinceCode: '79', wardCode: null, durationMinutes: 120, baseFee: '70000', surchargeMax: null, surchargeCondition: null, collectionMethod: 'DIRECT', court: { kind: 'NONE' } });
  expect(submissions[0].recruitment).not.toHaveProperty('capacity');
  await expect(dialog.getByLabel('Mức phí chung (đồng)')).toHaveValue('70000');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  const submitButton = dialog.getByRole('button', { name: 'Đăng tìm người' });
  const point = await submitButton.boundingBox();
  expect(await submitButton.evaluate((el, point) => document.elementFromPoint(point!.x + point!.width / 2, point!.y + point!.height / 2)?.closest('button') === el, point)).toBe(true);
  await dialog.locator('form > div').first().evaluate(el => { el.scrollTop = 0; });
  await page.screenshot({ path: `/tmp/matchmaking-form-${width}.png`, fullPage: true });
});

for (const width of [390, 1280]) test(`venue form ${width}: manual location, direct booking choice and unlink preserve the draft`, async ({ page }) => {
  const writes: any[] = []; let reads = 0;
  const booking = { id: 90, totalAmount: 280000, bookingDate: '2030-12-14', startTime: '07:00:00', endTime: '09:00:00', court: { name: 'Sân số 2' }, facility: { name: 'Sân đã đặt', address: '99 Đường sân thật', ward: HCM_WARD.name, city: 'Hồ Chí Minh' } };
  const otherBooking = { ...booking, id: 91, totalAmount: 450000, court: { name: 'Sân số 3' } };
  await page.setViewportSize({ width, height: 850 });
  await mockAuthApi(page, { user: account(), handlers: {
    '/api/v1/skill-levels': route => route.fulfill({ json: { data: skills } }),
    '/api/v1/posts': route => { if (route.request().method() === 'POST') { writes.push(multipartParts(route.request()).payload); return route.abort(); } return route.fulfill({ json: empty }); },
    '/api/v1/bookings/my-bookings': route => { reads++; return route.fulfill({ json: { data: [booking, otherBooking], meta: { page: 1, limit: 20, total: 2, totalPages: 1 } } }); },
  } });
  await page.goto('/matchmaking'); await page.getByRole('button', { name: 'Tìm đồng đội' }).first().click();
  const dialog = await fillSession(page); const manual = dialog.getByLabel('Tên sân hoặc địa chỉ (nếu có)', { exact: true });
  await expect(dialog.getByLabel('Thông tin sân', { exact: true })).toHaveCount(0);
  await manual.fill('Sân ngoài, 123 Đường nhóm hẹn'); expect(reads).toBe(0);
  await bookingControl(dialog).click(); await page.getByRole('textbox', { name: 'Tìm lịch đặt sân' }).press('Escape');
  await expect(dialog.getByLabel('Ngày chơi', { exact: true })).toBeEnabled();
  await expect(dialog.getByLabel('Bắt đầu', { exact: true })).not.toHaveAttribute('readonly');
  await dialog.getByRole('button', { name: 'Đăng tìm người' }).click();
  await expect.poll(() => writes[0]?.recruitment.court).toEqual({ kind: 'EXTERNAL', name: null, address: 'Sân ngoài, 123 Đường nhóm hẹn' });
  const fee = dialog.getByLabel('Mức phí chung (đồng)');
  await fee.fill('');
  await chooseSelectOption(bookingControl(dialog), '90');
  const card = dialog.getByRole('region', { name: 'Sân đã liên kết' });
  await expect(card).toContainText('Tiền sân đã thanh toán');
  await expect(card).toContainText('280.000đ');
  await expect(card).toContainText('Sân đã đặt · Sân số 2'); await expect(card).toContainText('99 Đường sân thật');
  await expect(card).toContainText(HCM_WARD.name); await expect(card).not.toContainText('123 Đường nhóm hẹn');
  await expect(manual).toHaveCount(0);
  await expect(fee).toHaveValue('');
  await expect(dialog.getByText(/Gợi ý từ tiền đặt sân/)).toHaveCount(0);
  await dialog.getByRole('button', { name: 'Đăng tìm người' }).click();
  await expect(dialog.getByText('Nhập mức phí chung, bằng 0 nếu miễn phí')).toBeVisible();
  expect(writes).toHaveLength(1);
  await fee.fill('80000');
  await dialog.getByLabel('Số người cần tuyển thêm', { exact: true }).fill('5');
  await expect(fee).toHaveValue('80000');
  await fee.fill('0');
  await dialog.getByLabel('Tên buổi chơi (tùy chọn)').fill('Giao lưu');
  await expect(fee).toHaveValue('0');
  await dialog.getByLabel('Số người cần tuyển thêm', { exact: true }).fill('3');
  await expect(fee).toHaveValue('0');
  await chooseSelectOption(dialog.getByLabel('Cách tính phí'), 'ACTUAL');
  await chooseSelectOption(dialog.getByLabel('Cách tính phí'), 'FIXED');
  await expect(fee).toHaveValue('0');
  await fee.fill('75000');
  await chooseSelectOption(bookingControl(dialog), '91');
  await expect(fee).toHaveValue('75000');
  await expect(card).toContainText('450.000đ');
  await chooseSelectOption(bookingControl(dialog), '90');
  await expect(fee).toHaveValue('75000');

  await expect(dialog.getByLabel('Ngày chơi', { exact: true })).toHaveValue('14/12/2030');
  await expect(dialog.getByLabel('Ngày chơi', { exact: true })).toBeDisabled();
  await expect(dialog.getByLabel('Bắt đầu', { exact: true })).toHaveValue('07:00');
  await expect(dialog.getByLabel('Kết thúc', { exact: true })).toHaveValue('09:00');
  await expect(dialog.getByLabel('Bắt đầu', { exact: true })).toBeDisabled();
  await expect(dialog.getByLabel('Kết thúc', { exact: true })).toBeDisabled();
  await expect(dialog.getByRole('combobox', { name: /^Tỉnh/ })).toBeDisabled();
  await expect(dialog.getByRole('combobox', { name: /^Phường/ })).toBeDisabled();
  await dialog.getByRole('button', { name: 'Đăng tìm người' }).click();
  await expect.poll(() => writes[1]?.recruitment.court).toEqual({ kind: 'BOOKING', bookingId: 90 });
  expect(writes[1].recruitment).toMatchObject({ provinceCode: '79', wardCode: HCM_WARD.code, durationMinutes: 120, baseFee: '75000' });
  await dialog.getByRole('button', { name: 'Bỏ liên kết', exact: true }).click();
  await expect(manual).toHaveValue('Sân ngoài, 123 Đường nhóm hẹn'); await expect(card).toHaveCount(0);
  await expect(dialog.getByLabel('Ngày chơi', { exact: true })).toHaveValue('14/12/2030');
  await expect(dialog.getByLabel('Ngày chơi', { exact: true })).toBeEnabled();
  await expect(dialog.getByLabel('Bắt đầu', { exact: true })).not.toHaveAttribute('readonly');
  await expect(dialog.getByRole('combobox', { name: /^Phường/ })).toContainText(HCM_WARD.name);
  await dialog.getByRole('button', { name: 'Đăng tìm người' }).click();
  await expect.poll(() => writes[2]?.recruitment.court.kind).toBe('EXTERNAL'); expect(writes[2].recruitment.court).not.toHaveProperty('bookingId');
  await manual.fill(''); await dialog.getByRole('button', { name: 'Đăng tìm người' }).click();
  await expect.poll(() => writes[3]?.recruitment.court).toEqual({ kind: 'NONE' });
  await expect(dialog.getByLabel('Mức phí chung (đồng)')).toHaveValue('75000');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('booking fills the official area when the catalog arrives after selection', async ({ page }) => {
  let releaseCatalog!: () => void; const ready = new Promise<void>(resolve => { releaseCatalog = resolve; }); let submitted: any;
  await mockAuthApi(page, { user: account(), handlers: {
    '/api/v1/locations': async route => { await ready; await route.fulfill({ json: { data: LOCATION_CATALOG } }); },
    '/api/v1/skill-levels': route => route.fulfill({ json: { data: skills } }),
    '/api/v1/posts': route => { if (route.request().method() === 'POST') { submitted = multipartParts(route.request()).payload; return route.abort(); } return route.fulfill({ json: empty }); },
    '/api/v1/bookings/my-bookings': route => route.fulfill({ json: { data: [{ id: 90, bookingDate: '2030-12-13', startTime: '19:00:00', endTime: '21:00:00', facility: { name: 'Sân sau danh mục', city: 'TP. Hồ Chí Minh', ward: HCM_WARD.name } }], meta: { page: 1, limit: 20, total: 1, totalPages: 1 } } }),
  } });
  await page.goto('/matchmaking'); await page.getByRole('button', { name: 'Tìm đồng đội' }).first().click();
  const dialog = page.getByRole('dialog', { name: 'Hẹn một buổi chơi' });
  await chooseSelectOption(bookingControl(dialog), '90');
  await expect(dialog.getByText('Đang cập nhật khu vực từ sân…')).toBeVisible();
  releaseCatalog(); await expect(dialog.getByText('Đang cập nhật khu vực từ sân…')).toHaveCount(0);
  await dialog.getByLabel('Mức phí chung (đồng)').fill('70000');
  await dialog.getByRole('button', { name: 'Đăng tìm người' }).click();
  await expect.poll(() => submitted?.recruitment.wardCode).toBe(HCM_WARD.code);
  expect(submitted.recruitment.provinceCode).toBe('79');
});

for (const width of [390, 1280]) test(`time controls ${width}: type formatted hours, choose every minute, cancel and select midnight`, async ({ page }) => {
  let submitted: any;
  await page.setViewportSize({ width, height: 850 });
  await mockAuthApi(page, { user: account(), handlers: {
    '/api/v1/skill-levels': route => route.fulfill({ json: { data: skills } }),
    '/api/v1/posts': route => { if (route.request().method() === 'POST') { submitted = multipartParts(route.request()).payload; return route.abort(); } return route.fulfill({ json: empty }); },
  } });
  await page.goto('/matchmaking'); await page.getByRole('button', { name: 'Tìm đồng đội' }).first().click();
  const dialog = await fillSession(page); const start = dialog.getByLabel('Bắt đầu', { exact: true });
  await start.clear(); await start.pressSequentially('1900'); await expect(start).toHaveValue('19:00');
  await start.evaluate((input: HTMLInputElement) => input.setSelectionRange(1, 2)); await start.press('8');
  await expect(start).toHaveValue('18:00');
  await start.fill('9:30'); await expect(start).toHaveValue('09:30');
  await dialog.getByLabel('Kết thúc', { exact: true }).fill('2137');
  await expect(dialog.getByLabel('Kết thúc', { exact: true })).toHaveValue('21:37');
  await dialog.getByRole('button', { name: 'Chọn giờ bắt đầu', exact: true }).click();
  let picker = page.getByRole('dialog', { name: 'Chọn giờ bắt đầu', exact: true });
  const bounds = await picker.boundingBox();
  expect(bounds?.x).toBeGreaterThanOrEqual(15);
  expect((bounds?.x ?? 0) + (bounds?.width ?? 0)).toBeLessThanOrEqual(width - 15);
  await chooseSelectOption(picker.getByLabel('Giờ', { exact: true }), '20');
  await chooseSelectOption(picker.getByLabel('Phút', { exact: true }), '07');
  await picker.getByRole('button', { name: 'Chọn giờ', exact: true }).click();
  await expect(start).toHaveValue('20:07');
  await dialog.getByRole('button', { name: 'Chọn giờ bắt đầu', exact: true }).click();
  picker = page.getByRole('dialog', { name: 'Chọn giờ bắt đầu', exact: true });
  await chooseSelectOption(picker.getByLabel('Giờ', { exact: true }), '02');
  await picker.press('Escape'); await expect(start).toHaveValue('20:07');
  await expect(dialog.getByRole('button', { name: 'Chọn giờ bắt đầu', exact: true })).toBeFocused();
  await dialog.getByRole('button', { name: 'Chọn giờ kết thúc', exact: true }).click();
  picker = page.getByRole('dialog', { name: 'Chọn giờ kết thúc', exact: true });
  await chooseSelectOption(picker.getByLabel('Giờ', { exact: true }), '24');
  await expect(picker.getByLabel('Phút', { exact: true })).toBeDisabled();
  await expect(picker.getByLabel('Phút', { exact: true })).toContainText('00');
  await picker.getByRole('button', { name: 'Chọn giờ', exact: true }).click();
  await expect(dialog.getByLabel('Kết thúc', { exact: true })).toHaveValue('24:00');
  await dialog.getByRole('button', { name: 'Đăng tìm người', exact: true }).click();
  await expect.poll(() => submitted?.recruitment.durationMinutes).toBe(233);
  expect(submitted.recruitment.startAt).toBe('2030-12-13T13:07:00.000Z');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('invalid and incomplete time text cannot submit or silently turn into a different valid hour', async ({ page }) => {
  const writes: any[] = [];
  await mockAuthApi(page, { user: account(), handlers: {
    '/api/v1/skill-levels': route => route.fulfill({ json: { data: skills } }),
    '/api/v1/posts': route => { if (route.request().method() === 'POST') { writes.push(multipartParts(route.request()).payload); return route.abort(); } return route.fulfill({ json: empty }); },
  } });
  await page.goto('/matchmaking'); await page.getByRole('button', { name: 'Tìm đồng đội' }).first().click();
  const dialog = await fillSession(page); const start = dialog.getByLabel('Bắt đầu', { exact: true }); const end = dialog.getByLabel('Kết thúc', { exact: true });
  await start.focus(); await start.evaluate((input: HTMLInputElement) => input.setSelectionRange(0, 2)); await start.press('Backspace');
  await expect(start).toHaveValue(':00');
  await dialog.getByRole('button', { name: 'Đăng tìm người' }).click();
  expect(writes).toHaveLength(0); await expect(start).toBeFocused();
  for (const [begin, finish] of [['2500', '2100'], ['1900', '2167'], ['19:', '2100'], ['2400', '2400'], ['1900', '2401'], ['1900', '1900']]) {
    await start.fill(begin); await end.fill(finish); await dialog.getByRole('button', { name: 'Đăng tìm người' }).click();
    expect(writes).toHaveLength(0);
    if (begin === '2500') await expect(start).toHaveValue('25:00');
    if (finish === '2167') await expect(end).toHaveValue('21:67');
  }
  await start.fill('1900'); await end.fill('2137'); await dialog.getByRole('button', { name: 'Đăng tìm người' }).click();
  await expect.poll(() => writes.length).toBe(1); expect(writes[0].recruitment.durationMinutes).toBe(157);
});

test('overnight times remain valid and booking source fills the actual schedule and area', async ({ page }) => {
  let submitted: any; const bookingReads: URLSearchParams[] = [];
  await mockAuthApi(page, { user: account(), handlers: {
    '/api/v1/skill-levels': route => route.fulfill({ json: { data: skills } }),
    '/api/v1/posts': route => { if (route.request().method() === 'POST') { submitted = multipartParts(route.request()).payload; return route.abort(); } return route.fulfill({ json: empty }); },
    '/api/v1/bookings/my-bookings': route => {
      const query = new URL(route.request().url()).searchParams; bookingReads.push(query);
      if (Number(query.get('limit')) > 50) return route.fulfill({ status: 400, json: { error: { code: 'VALIDATION_FAILED' } } });
      return route.fulfill({ json: { ...empty, data: [{ id: 90, bookingDate: '2030-12-13', startTime: '19:00:00', endTime: '21:00:00', facility: { name: 'Sân đã đặt', city: 'Hồ Chí Minh' } }] } });
    },
  } });
  await page.goto('/matchmaking'); await page.getByRole('button', { name: 'Tìm đồng đội' }).first().click();
  const dialog = await fillSession(page);
  await dialog.getByLabel('Bắt đầu', { exact: true }).fill('22:00'); await dialog.getByLabel('Kết thúc', { exact: true }).fill('00:00');
  await dialog.getByRole('button', { name: 'Đăng tìm người' }).click();
  await expect.poll(() => submitted?.recruitment.durationMinutes).toBe(120);

  await chooseSelectOption(bookingControl(dialog), '90');
  expect(bookingReads.at(-1)?.get('limit')).toBe('20');
  expect(bookingReads.at(-1)?.get('page')).toBe('1');
  await expect(dialog.getByLabel('Ngày chơi', { exact: true })).toHaveValue('13/12/2030');
  await expect(dialog.getByLabel('Bắt đầu', { exact: true })).toHaveValue('19:00');
  await expect(dialog.getByLabel('Kết thúc', { exact: true })).toHaveValue('21:00');
  await expect(dialog.getByRole('button', { name: 'Chọn giờ bắt đầu', exact: true })).toBeDisabled();
  await expect(dialog.getByRole('button', { name: 'Chọn giờ kết thúc', exact: true })).toBeDisabled();
  await expect(dialog.getByLabel('Bắt đầu', { exact: true })).toHaveAttribute('readonly', '');
  await expect(dialog.getByRole('region', { name: 'Sân đã liên kết' })).toContainText('Hồ Chí Minh');
  await dialog.getByRole('button', { name: 'Đăng tìm người' }).click();
  await expect.poll(() => submitted?.recruitment.court).toEqual({ kind: 'BOOKING', bookingId: 90 });
});

test('actual-cost mode has optional precollection and a common declared denominator', async ({ page }) => {
  await mockAuthApi(page, { user: account(), handlers: { '/api/v1/skill-levels': route => route.fulfill({ json: { data: skills } }), '/api/v1/posts': route => route.fulfill({ json: empty }) } });
  await page.goto('/matchmaking'); await page.getByRole('button', { name: 'Tìm đồng đội' }).first().click();
  const dialog = page.getByRole('dialog');
  await chooseSelectOption(dialog.getByLabel('Cách tính phí'), 'ACTUAL');
  await expect(dialog.getByLabel('Mức phí chung (đồng)')).toHaveCount(0);
  await expect(dialog.getByLabel('Tiền sân dự kiến (đồng)')).toHaveCount(0);
  await dialog.getByLabel('Tính khoản thu trước (tùy chọn)').check();
  await dialog.getByLabel('Tiền sân dự kiến (đồng)').fill('100000');
  await dialog.getByLabel('Số người chia, gồm cả chủ').fill('3');
  await expect(dialog.getByText(/Thu trước dự kiến 33.333đ/)).toBeVisible();
  await dialog.getByLabel('Số người cần tuyển thêm').fill('8');
  await expect(dialog.getByLabel('Số người chia, gồm cả chủ')).toHaveValue('3');
  await page.keyboard.press('Escape'); await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Tìm đồng đội' }).first()).toBeFocused();
});

test('booking choices load on scroll, retry the failed page and retain the selected schedule', async ({ page }) => {
  const reads: number[] = []; let secondAttempts = 0;
  const first = { id: 90, bookingDate: '2030-12-13', startTime: '19:00:00', endTime: '21:00:00', facility: { name: 'Sân đầu', city: 'Hồ Chí Minh' } };
  const second = { ...first, id: 91, bookingDate: '2030-12-14', startTime: '07:00:00', endTime: '09:00:00', facility: { ...first.facility, name: 'Sân trang sau' } };
  await mockAuthApi(page, { user: account(), handlers: {
    '/api/v1/skill-levels': route => route.fulfill({ json: { data: skills } }),
    '/api/v1/posts': route => route.fulfill({ json: empty }),
    '/api/v1/bookings/my-bookings': route => {
      const query = new URL(route.request().url()).searchParams; const current = Number(query.get('page'));
      reads.push(current);
      if (Number(query.get('limit')) > 50) return route.fulfill({ status: 400, json: { error: { code: 'VALIDATION_FAILED' } } });
      if (current === 2 && ++secondAttempts === 1) return route.fulfill({ status: 503, json: { error: { code: 'INTERNAL_ERROR' } } });
      return route.fulfill({ json: { data: current === 1 ? [first, ...Array.from({ length: 19 }, (_, i) => ({ ...first, id: 100 + i }))] : [first, second], meta: { page: current, limit: 20, total: 21, totalPages: 2 } } });
    },
  } });
  await page.goto('/matchmaking'); await page.getByRole('button', { name: 'Tìm đồng đội' }).first().click();
  const dialog = await fillSession(page);
  await chooseSelectOption(bookingControl(dialog), '90');
  await bookingControl(dialog).click();
  await page.getByRole('listbox').locator('..').evaluate(el => { el.scrollTop = el.scrollHeight; });
  await expect(page.getByRole('alert')).toContainText('Không tải được lịch đặt sân');
  await expect(dialog.getByLabel('Ngày chơi', { exact: true })).toHaveValue('13/12/2030');
  await page.getByRole('button', { name: 'Thử lại', exact: true }).click();
  await expect(page.getByRole('alert')).toHaveCount(0);
  expect(reads.slice(-2)).toEqual([2, 2]);
  await expect(page.locator('[role="option"][data-value="90"]')).toHaveCount(1);
  await page.locator('[role="option"][data-value="91"]').click();
  await expect(dialog.getByLabel('Ngày chơi', { exact: true })).toHaveValue('14/12/2030');
  await expect(dialog.getByLabel('Bắt đầu', { exact: true })).toHaveValue('07:00');
  await expect(dialog.getByLabel('Kết thúc', { exact: true })).toHaveValue('09:00');
  await expect(dialog.getByLabel('Mức phí chung (đồng)')).toHaveValue('70000');
  await expect(dialog.getByRole('button', { name: 'Tải thêm lịch đặt sân' })).toHaveCount(0);
});

for (const width of [390, 1280]) test(`booking search ${width}: lazy opening, server search, keyboard and retained selection`, async ({ page }) => {
  const reads: URLSearchParams[] = [];
  const booking = { id: 90, bookingDate: '2030-12-13', startTime: '19:00:00', endTime: '21:00:00', facility: { name: 'Sân đầu', city: 'Hồ Chí Minh' } };
  await page.setViewportSize({ width, height: 850 });
  await mockAuthApi(page, { user: account(), handlers: {
    '/api/v1/skill-levels': route => route.fulfill({ json: { data: skills } }),
    '/api/v1/posts': route => route.fulfill({ json: empty }),
    '/api/v1/bookings/my-bookings': route => {
      const query = new URL(route.request().url()).searchParams; reads.push(query);
      const term = query.get('q') ?? '';
      return route.fulfill({ json: { data: term === 'không có' ? [] : term ? [{ ...booking, id: 999, facility: { ...booking.facility, name: 'Phúc Thịnh chưa tải' } }] : [booking], meta: { page: 1, limit: 20, total: term === 'không có' ? 0 : 1, totalPages: term === 'không có' ? 0 : 1 } } });
    },
  } });
  await page.goto('/matchmaking'); await page.getByRole('button', { name: 'Tìm đồng đội' }).first().click();
  const dialog = await fillSession(page);
  expect(reads).toHaveLength(0);
  const trigger = bookingControl(dialog);
  await chooseSelectOption(trigger, '90');
  await trigger.click();
  const search = page.getByRole('textbox', { name: 'Tìm lịch đặt sân' });
  await expect(search).toBeFocused();
  await search.fill('phuc thinh');
  await expect.poll(() => reads.at(-1)?.get('q')).toBe('phuc thinh');
  expect(reads.at(-1)?.get('page')).toBe('1');
  await expect(page.getByRole('option')).toHaveCount(1);
  await expect(page.getByRole('option')).toContainText('Phúc Thịnh chưa tải');
  await expect(trigger).toHaveAttribute('data-value', '90');
  await expect(dialog.getByRole('region', { name: 'Sân đã liên kết' })).toContainText('Sân đầu');
  await expect(dialog.getByLabel('Ngày chơi', { exact: true })).toHaveValue('13/12/2030');
  await search.fill('không có');
  await expect(page.getByText('Không tìm thấy lịch đặt sân phù hợp.', { exact: true })).toBeVisible();
  await search.fill('phuc thinh');
  await expect(page.getByRole('option')).toContainText('Phúc Thịnh chưa tải');
  await search.press('ArrowDown'); await expect(page.getByRole('option')).toBeFocused();
  await page.getByRole('option').press('Enter');
  await expect(trigger).toHaveAttribute('data-value', '999');
  await expect(dialog.getByLabel('Mức phí chung (đồng)')).toHaveValue('70000');
  await expect(dialog.getByRole('region', { name: 'Sân đã liên kết' })).toContainText('Phúc Thịnh chưa tải');
  await trigger.click(); await search.press('Escape'); await expect(trigger).toBeFocused();
  await expect(page.getByRole('button', { name: 'Tải thêm lịch đặt sân' })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('booking search ignores late results and retries an empty failed search without showing old choices', async ({ page }) => {
  let releaseSlow!: () => void; const slow = new Promise<void>(resolve => { releaseSlow = resolve; });
  let slowStarted = false; let slowFinished = false; let failedAttempts = 0;
  const booking = { id: 90, bookingDate: '2030-12-13', startTime: '19:00:00', endTime: '21:00:00', facility: { name: 'Sân đầu', city: 'Hồ Chí Minh' } };
  await mockAuthApi(page, { user: account(), handlers: {
    '/api/v1/skill-levels': route => route.fulfill({ json: { data: skills } }),
    '/api/v1/posts': route => route.fulfill({ json: empty }),
    '/api/v1/bookings/my-bookings': async route => {
      const query = new URL(route.request().url()).searchParams.get('q') ?? '';
      if (query === 'chậm') { slowStarted = true; await slow; }
      try {
        if (query === 'lỗi' && ++failedAttempts === 1) { await route.fulfill({ status: 503, json: { error: { code: 'INTERNAL_ERROR' } } }); return; }
        await route.fulfill({ json: { data: [{ ...booking, id: query ? 999 : 90, facility: { ...booking.facility, name: query || 'Sân đầu' } }], meta: { page: 1, limit: 20, total: 1, totalPages: 1 } } });
      } catch { /* The earlier request may already have been aborted. */ }
      finally { if (query === 'chậm') slowFinished = true; }
    },
  } });
  await page.goto('/matchmaking'); await page.getByRole('button', { name: 'Tìm đồng đội' }).first().click();
  const dialog = await fillSession(page);
  const trigger = bookingControl(dialog);
  await chooseSelectOption(trigger, '90'); await trigger.click();
  const search = page.getByRole('textbox', { name: 'Tìm lịch đặt sân' });
  await search.fill('chậm'); await expect.poll(() => slowStarted).toBe(true);
  await search.fill('mới'); await expect(page.getByRole('option')).toContainText('mới');
  releaseSlow(); await expect.poll(() => slowFinished).toBe(true);
  await expect(page.getByRole('option')).toContainText('mới');
  await expect(page.getByRole('option')).not.toContainText('chậm');
  await search.fill('lỗi'); await expect(page.getByRole('alert')).toContainText('Không tải được lịch đặt sân');
  await expect(page.getByRole('option')).toHaveCount(0);
  await expect(trigger).toHaveAttribute('data-value', '90');
  await page.getByRole('button', { name: 'Thử lại', exact: true }).click();
  await expect(page.getByRole('option')).toContainText('lỗi');
  expect(failedAttempts).toBe(2);
});

test('posting without a known price needs no advance calculation and wallet collection requires an explicit choice', async ({ page }) => {
  const submissions: any[] = [];
  await mockAuthApi(page, { user: account(), handlers: {
    '/api/v1/skill-levels': route => route.fulfill({ json: { data: skills } }),
    '/api/v1/posts': route => {
      if (route.request().method() === 'GET') return route.fulfill({ json: empty });
      submissions.push(multipartParts(route.request()).payload); return route.abort();
    },
  } });
  await page.goto('/matchmaking'); await page.getByRole('button', { name: 'Tìm đồng đội' }).first().click();
  const dialog = await fillSession(page);
  await chooseSelectOption(dialog.getByLabel('Cách tính phí'), 'ACTUAL');
  await expect(dialog.getByLabel('Tiền sân dự kiến (đồng)')).toHaveCount(0);
  await dialog.getByRole('button', { name: 'Đăng tìm người' }).click();
  await expect.poll(() => submissions.length).toBe(1);
  expect(submissions[0].recruitment).toMatchObject({ feeModel: 'ACTUAL', baseFee: null, precollect: null, collectionMethod: 'DIRECT', surchargeMax: null, surchargeCondition: null });
  await expect(dialog.getByLabel('Hình thức thu')).toBeVisible();
  await chooseSelectOption(dialog.getByLabel('Hình thức thu'), 'WALLET');
  await expect(dialog.getByLabel('Hình thức thu')).toContainText('Thu qua ví (người chơi tự thanh toán)');
  await expect(dialog.getByText(/Người chơi tự mở bảng phí/)).toBeVisible();
  await dialog.getByRole('button', { name: 'Đăng tìm người' }).click();
  await expect.poll(() => submissions.length).toBe(2);
  expect(submissions[1].recruitment).toMatchObject({ feeModel: 'ACTUAL', collectionMethod: 'WALLET', precollect: null });
  expect(submissions[1].clientRequestId).not.toBe(submissions[0].clientRequestId);
});

test('real API: create from UI, accept one player, close, record external payment and preserve fee access after removal', async ({ browser }) => {
  await resetDatabase(); await resetSystemConfigs();
  const host = await browser.newContext(); const guest = await browser.newContext();
  try {
    await registerAccount(host, { email: `host-${Date.now()}@example.test`, fullName: 'Chủ buổi kiểm thử' });
    const guestAccount = await registerAccount(guest, { email: `guest-${Date.now()}@example.test`, fullName: 'Bạn chơi kiểm thử' });
    const page = await host.newPage(); await page.goto('/matchmaking');
    await page.getByRole('button', { name: 'Tìm đồng đội' }).first().click();
    const dialog = await fillSession(page);
    await dialog.getByRole('button', { name: 'Đăng tìm người' }).click(); await expect(page).toHaveURL(/\/posts\/\d+$/);
    const postId = Number(page.url().split('/').at(-1));
    const post = await apiRequest(host, 'GET', `/posts/${postId}`); const id = post.data.recruitment.requestId;
    const detail = await apiRequest(guest, 'GET', `/matchmaking-requests/${id}`);
    const application = await apiRequest(guest, 'POST', `/matchmaking-requests/${id}/applications`, { expectedVersion: detail.data.version });
    await apiRequest(host, 'PUT', `/matchmaking-applications/${application.data.id}`, { decision: 'ACCEPTED' });
    await page.goto(`/matchmaking/requests/${id}`);
    await page.getByRole('button', { name: 'Chốt buổi chơi', exact: true }).click();
    await page.getByRole('dialog', { name: 'Chốt danh sách người chơi?' }).getByRole('button', { name: 'Xác nhận', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Mở tuyển bổ sung' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Xác nhận đã thu trực tiếp', exact: true })).not.toBeVisible();
    await page.getByRole('button', { name: 'Xem chi phí', exact: true }).click();
    await page.getByRole('button', { name: 'Xác nhận đã thu trực tiếp' }).click();
    await page.getByRole('dialog', { name: 'Xác nhận đã thu trực tiếp?' }).getByRole('button', { name: 'Xác nhận', exact: true }).click();
    await expect(page.getByText('Đã đủ phí', { exact: true })).toBeVisible();
    const before = await apiRequest(guest, 'GET', `/matchmaking-requests/${id}`); expect(before.data.actions.canWithdraw).toBe(false);
    await apiRequest(host, 'DELETE', `/matchmaking-requests/${id}/members/${guestAccount.id}`);
    const fee = await apiRequest(guest, 'GET', `/matchmaking-requests/${id}/fees`);
    expect(fee.data.shares[0]).toMatchObject({ excluded: true, refundPending: '70000' });
    const guestPage = await guest.newPage(); await guestPage.goto(`/matchmaking/requests/${id}/fees`);
    await expect(guestPage.getByLabel('Khoản thanh toán của bạn', { exact: true })).toContainText('Chờ hoàn tiền');
    await expect(guestPage.getByLabel('Khoản thanh toán của bạn', { exact: true })).toContainText('70.000đ');
    await page.goto('/matchmaking/activity');
    for (const label of ['Cần xử lý', 'Đang tuyển', 'Sắp chơi', 'Lịch sử']) await expect(page.getByRole('button', { name: label, exact: true })).toBeVisible();
  } finally { await host.close(); await guest.close(); }
});

function reviewDetail(extra: Record<string, unknown> = {}) {
  return { id: 20, postId: 10, flowVersion: 2, version: 1, termsLocked: false, access: 'PUBLIC', status: 'OPEN', matchType: 'GROUP',
    startAt: '2030-01-01T12:00:00.000Z', durationMinutes: 120, minSkillLevelId: 1, maxSkillLevelId: 2,
    recruitmentCount: 3, recruitmentOpen: true, occupiedCount: 0, remainingSlots: 3, capacity: null, minPlayers: null, companionCount: 0,
    playArea: { provinceCode: '79', provinceName: 'Hồ Chí Minh', wardCode: null, wardName: null }, court: { kind: 'NONE', name: null, address: null },
    fees: { model: 'ACTUAL', collectionMethod: 'WALLET', baseFee: null, surchargeMax: null, surchargeCondition: null, precollectAmount: '70000' },
    members: [], invitationId: null, matchId: null, conversationId: null,
    actions: { canEdit: false, canCancel: false, canClose: false, canReopen: false, canInvite: false, canApply: true, canWithdraw: false, withdrawReason: null, canViewFees: false }, ...extra };
}

async function mockReview(page: Page, detail: ReturnType<typeof reviewDetail>, onWrite: (path: string, body: any) => void, feeView?: object, bookingsHandler?: (route: Route) => Promise<void>) {
  await mockAuthApi(page, { user: account(), handlers: {
    '/api/v1/skill-levels': route => route.fulfill({ json: { data: skills } }),
    '/api/v1/matchmaking-requests/20': route => {
      if (route.request().method() === 'PATCH') onWrite('/requests/20', route.request().postDataJSON());
      return route.fulfill({ json: { data: detail } });
    },
    '/api/v1/bookings/my-bookings': route => bookingsHandler ? bookingsHandler(route) : route.fulfill({ json: empty }),
    '/api/v1/matchmaking-requests/20/court': route => {
      onWrite('/court', route.request().postDataJSON()); return route.fulfill({ json: { data: { id: 20, version: 2 } } });
    },
    '/api/v1/matchmaking-applications': route => route.fulfill({ json: empty }),
    '/api/v1/matchmaking-requests/20/fees': route => feeView ? route.fulfill({ json: { data: feeView } }) : route.fulfill({ status: 404, json: { error: { code: 'MATCHMAKING_REQUEST_NOT_FOUND' } } }),
    '/api/v1/matchmaking-requests/20/applications': route => {
      onWrite('/applications', route.request().postDataJSON()); return route.fulfill({ status: 201, json: { data: { id: 99 } } });
    },
    '/api/v1/matchmaking-invitations/9': route => {
      onWrite('/invitations/9', route.request().postDataJSON()); return route.fulfill({ json: { data: { invitationId: 9, requestId: 20, status: 'ACCEPTED' } } });
    },
  } });
}

test('venue editor loads booking pages within API limits and keeps the linked booking visible', async ({ page }) => {
  const writes: any[] = []; const reads: URLSearchParams[] = [];
  await mockReview(page, reviewDetail({ access: 'HOST', bookingId: 90, court: { kind: 'BOOKING', name: 'Sân đang gắn', address: null },
    actions: { canEdit: true, canCancel: true, canClose: true, canInvite: true, canApply: false, canWithdraw: false, canViewFees: false } }),
  (path, body) => writes.push({ path, body }), undefined, route => {
    const query = new URL(route.request().url()).searchParams; reads.push(query);
    const current = Number(query.get('page'));
    if (Number(query.get('limit')) > 50) return route.fulfill({ status: 400, json: { error: { code: 'VALIDATION_FAILED' } } });
    return route.fulfill({ json: { data: Array.from({ length: current === 1 ? 20 : 1 }, (_, i) => ({ id: current === 1 ? 100 + i : 92, bookingDate: '2030-01-01', startTime: '19:00:00', endTime: '21:00:00', facility: { name: `Sân trang ${current}`, city: 'Hồ Chí Minh' } })), meta: { page: current, limit: 20, total: 21, totalPages: 2 } } });
  });
  await page.goto('/matchmaking/requests/20'); await page.getByRole('button', { name: 'Cập nhật sân (tùy chọn)' }).click();
  const dialog = page.getByRole('dialog', { name: 'Cập nhật sân chơi' });
  await expect(dialog.getByRole('region', { name: 'Sân đã liên kết' })).toContainText('Sân đang gắn');
  await bookingControl(dialog).click();
  await page.getByRole('listbox').locator('..').evaluate(el => { el.scrollTop = el.scrollHeight; });
  await page.locator('[role="option"][data-value="92"]').click();
  await dialog.getByRole('button', { name: 'Lưu thông tin sân' }).click();
  await expect.poll(() => writes.length).toBe(1);
  expect(writes[0]).toEqual({ path: '/court', body: { modelVersion: 2, expectedVersion: 1, court: { kind: 'BOOKING', bookingId: 92 } } });
  expect([...new Set(reads.map(query => query.get('page')))]).toEqual(['1', '2']);
  expect(reads.every(query => query.get('limit') === '20')).toBe(true);
});

test('venue editor preserves separate historical name/address even when the combined text exceeds 200 characters', async ({ page }) => {
  const writes: any[] = []; const court = { kind: 'EXTERNAL', name: `Sân ${'A'.repeat(116)}`, address: `Địa chỉ ${'B'.repeat(192)}` };
  await mockReview(page, reviewDetail({ access: 'HOST', court, actions: { canEdit: true, canCancel: true, canClose: true, canInvite: true } }), (path, body) => writes.push({ path, body }));
  await page.goto('/matchmaking/requests/20'); await page.getByRole('button', { name: 'Cập nhật sân (tùy chọn)' }).click();
  const dialog = page.getByRole('dialog', { name: 'Cập nhật sân chơi' });
  await expect(dialog.getByLabel('Nguồn sân', { exact: true })).toHaveCount(0);
  await expect(dialog.getByLabel('Tên sân hoặc địa chỉ (nếu có)', { exact: true })).toHaveValue(`${court.name} · ${court.address}`);
  await dialog.getByRole('button', { name: 'Lưu thông tin sân' }).click();
  await expect.poll(() => writes.length).toBe(1);
  expect(writes[0]).toEqual({ path: '/court', body: { modelVersion: 2, expectedVersion: 1, court } });
});

for (const address of ['', 'Sân ngoài, 12 Đường mới']) test(`venue editor unlinks without cancelling the booking and infers ${address ? 'an external address' : 'no venue'}`, async ({ page }) => {
  const writes: any[] = []; const bookingWrites: string[] = [];
  page.on('request', request => { if (new URL(request.url()).pathname.startsWith('/api/v1/bookings/') && request.method() !== 'GET') bookingWrites.push(request.url()); });
  await mockReview(page, reviewDetail({ access: 'HOST', bookingId: 90, court: { kind: 'BOOKING', name: 'Sân đang gắn', address: 'Sân cũ' }, actions: { canEdit: true, canCancel: true, canClose: true, canInvite: true } }), (path, body) => writes.push({ path, body }));
  await page.goto('/matchmaking/requests/20'); await page.getByRole('button', { name: 'Cập nhật sân (tùy chọn)' }).click();
  const dialog = page.getByRole('dialog', { name: 'Cập nhật sân chơi' });
  await dialog.getByRole('button', { name: 'Bỏ liên kết', exact: true }).click();
  expect(writes).toHaveLength(0); expect(bookingWrites).toHaveLength(0);
  await dialog.getByLabel('Tên sân hoặc địa chỉ (nếu có)', { exact: true }).fill(address);
  await dialog.getByRole('button', { name: 'Lưu thông tin sân' }).click();
  await expect.poll(() => writes.length).toBe(1);
  expect(writes[0]).toEqual({ path: '/court', body: { modelVersion: 2, expectedVersion: 1, court: address ? { kind: 'EXTERNAL', name: null, address } : { kind: 'NONE' } } });
  expect(bookingWrites).toHaveLength(0);
});

test('old fixed-price posts retain the collection method and financial history without any surcharge action', async ({ page }) => {
  const writes: any[] = [];
  await mockReview(page, reviewDetail({ access: 'HOST', fees: { model: 'FIXED', collectionMethod: 'WALLET', baseFee: '70000', surchargeMax: '5000', surchargeCondition: 'Hao cầu', precollectAmount: null },
    actions: { canEdit: true, canCancel: true, canClose: true, canInvite: true, canApply: false, canWithdraw: false, canViewFees: true } }),
  (path, body) => writes.push({ path, body }), {
    requestId: 20, version: 3, isOwner: true, model: 'FIXED', collectionMethod: 'WALLET', baseFee: '70000', surchargeMax: '5000', surchargeCondition: 'Hao cầu',
    canEditBill: false, canFinalize: true, precollectEnabled: false, finalizedAt: '2026-12-01T12:00:00.000Z', estimate: null, actual: null, earnings: null,
    shares: [{ id: 4, playerId: 2, kind: 'MEMBER', label: 'Bạn chơi cũ', amount: '75000', paid: '75000', remaining: '0', refundPending: '0', excluded: false, canPay: false, canRecordReceipt: false,
      operations: [{ id: 5, kind: 'CHARGE', source: 'DIRECT', amount: '75000', status: 'SUCCEEDED' }] }],
  });
  await page.goto('/matchmaking/requests/20');
  await expect(page.getByRole('heading', { name: 'Bạn chơi trong buổi' })).toBeVisible();
  await expect(page.getByText('Bạn chơi cũ', { exact: true })).not.toBeVisible();
  await page.getByRole('button', { name: 'Xem chi phí', exact: true }).click();
  const fees = page.getByRole('region', { name: 'Chi phí buổi chơi', exact: true });
  await expect(fees).toContainText('Đã trả 75.000đ');
  await expect(fees.getByRole('button', { name: 'Xác nhận phụ thu' })).toHaveCount(0);
  await fees.getByText(/Lịch sử thu và hoàn/).click();
  await expect(fees).toContainText('Trực tiếp · 75.000đ');
  await page.getByRole('button', { name: 'Sửa thông tin buổi', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Sửa buổi tìm người chơi' });
  await expect(dialog.getByLabel('Hình thức thu')).toContainText('Thu qua ví (người chơi tự thanh toán)');
  await expect(dialog.getByLabel(/Phụ thu|Điều kiện phụ thu/)).toHaveCount(0);
  await dialog.getByLabel('Số người cần tuyển thêm').fill('4');
  await dialog.getByRole('button', { name: 'Lưu thay đổi' }).click();
  await expect.poll(() => writes.length).toBe(1);
  expect(writes[0].body.collectionMethod).toBe('WALLET');
  expect(writes[0].body).not.toHaveProperty('surchargeMax'); expect(writes[0].body).not.toHaveProperty('surchargeCondition');
});

for (const width of [390, 1280]) test(`structured recruitment card ${width}: schedule, venue, skill, remaining places and price are visible`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  const recruitment = { ...reviewDetail(), flowVersion: 2, requestId: 20, hostId: 2, ended: false, viewerRelation: null,
    skillRange: { min: skills[0], max: skills[1] }, court: { kind: 'EXTERNAL', name: 'Sân An Bình', address: '12 Đường thử nghiệm' },
    fees: { model: 'FIXED', collectionMethod: 'DIRECT', baseFee: '70000', surchargeMax: '5000', surchargeCondition: 'Hao cầu' } };
  const post = { id: 10, type: 'MATCH_FINDING', title: 'Giao lưu tối thứ sáu', body: 'Mời bạn chơi cùng nhóm.', author: { id: 2, displayName: 'Chủ buổi', avatarUrl: null, skillLevel: skills[1] }, isAuthor: false,
    publishedAt: '2026-12-01T12:00:00.000Z', createdAt: '2026-12-01T12:00:00.000Z', images: [], recruitment };
  await mockAuthApi(page, { user: account(), handlers: {
    '/api/v1/skill-levels': route => route.fulfill({ json: { data: skills } }),
    '/api/v1/posts': route => route.fulfill({ json: { ...empty, data: [post], meta: { ...empty.meta, total: 1 } } }),
  } });
  await page.goto('/matchmaking'); const card = page.getByRole('article', { name: 'Buổi chơi Giao lưu tối thứ sáu' });
  await expect(card).toContainText(/19:00.*21:00/);
  for (const text of ['Sân An Bình', 'Mới chơi – Trung bình', 'Còn tuyển 3 người', '70.000đ', '12 Đường thử nghiệm']) await expect(card).toContainText(text);
  await expect(card).not.toContainText('phụ thu');
  await expect(card.getByRole('link', { name: 'Xem lời hẹn' })).toHaveAttribute('href', '/posts/10');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: `/tmp/mm-simple-card-${width}.png`, fullPage: true });
});

test('actual precollection is visible and an application sends only the amount explicitly confirmed', async ({ page }) => {
  const writes: any[] = []; await mockReview(page, reviewDetail(), (path, body) => writes.push({ path, body }));
  await page.goto('/matchmaking/requests/20');
  await expect(page.getByText('Thu trước dự kiến 70.000đ / người, quyết toán sau buổi', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Xin tham gia', exact: true }).click();
  const confirm = page.getByRole('dialog', { name: 'Xác nhận khoản thu trước' });
  await expect(confirm).toContainText('70.000đ'); await expect(confirm).toContainText('chủ động xác nhận thanh toán bằng ví'); expect(writes).toHaveLength(0);
  await confirm.getByRole('button', { name: 'Đồng ý và gửi yêu cầu' }).click();
  await expect.poll(() => writes).toEqual([{ path: '/applications', body: { expectedVersion: 1, acceptedPrecollectAmount: '70000' } }]);
});

test('an invited player sees and confirms the current precollection amount before accepting', async ({ page }) => {
  const writes: any[] = []; await mockReview(page, reviewDetail({ access: 'INVITEE', invitationId: 9 }), (path, body) => writes.push({ path, body }));
  await page.goto('/matchmaking/requests/20'); await page.getByRole('button', { name: 'Nhận lời', exact: true }).click();
  const confirm = page.getByRole('dialog', { name: 'Nhận lời tham gia?' });
  await expect(confirm).toContainText('70.000đ'); expect(writes).toHaveLength(0);
  await confirm.getByRole('button', { name: 'Xác nhận', exact: true }).click();
  await expect.poll(() => writes).toEqual([{ path: '/invitations/9', body: { decision: 'ACCEPTED', expectedVersion: 1, acceptedPrecollectAmount: '70000' } }]);
});

test('edit rejects impossible days without a request and accepts a valid leap day', async ({ page }) => {
  const writes: any[] = [];
  await mockReview(page, reviewDetail({ access: 'HOST', fees: { model: 'FIXED', collectionMethod: 'DIRECT', baseFee: '70000', surchargeMax: null, surchargeCondition: null, precollectAmount: null },
    actions: { canEdit: true, canCancel: true, canClose: true, canInvite: true, canApply: false, canWithdraw: false, canViewFees: false } }), (path, body) => writes.push({ path, body }));
  await page.goto('/matchmaking/requests/20'); await page.getByRole('button', { name: 'Sửa thông tin buổi', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Sửa buổi tìm người chơi' });
  for (const invalid of ['31/02/2030', '29/02/2030', '31/04/2030']) {
    await dialog.getByLabel('Ngày chơi', { exact: true }).fill(invalid); await dialog.getByRole('button', { name: 'Lưu thay đổi' }).click();
    await expect(dialog.getByRole('alert')).toContainText('Ngày chơi không hợp lệ'); expect(writes).toHaveLength(0);
  }
  await dialog.getByLabel('Ngày chơi', { exact: true }).fill('29/02/2032');
  await dialog.getByLabel('Bắt đầu (24 tiếng)', { exact: true }).fill('2500'); await dialog.getByRole('button', { name: 'Lưu thay đổi' }).click();
  expect(writes).toHaveLength(0);
  await dialog.getByLabel('Bắt đầu (24 tiếng)', { exact: true }).fill('1937'); await dialog.getByRole('button', { name: 'Lưu thay đổi' }).click();
  await expect.poll(() => writes[0]?.body.startAt).toBe('2032-02-29T12:37:00.000Z'); await expect(dialog).toHaveCount(0);
});

test('host closing confirms notification only and never calls a participant payment endpoint', async ({ page }) => {
  const writes: string[] = [];
  await mockReview(page, reviewDetail({ access: 'HOST', actions: { canClose: true, canViewFees: false } }), () => {});
  page.on('request', request => { if (request.method() === 'POST' && new URL(request.url()).pathname.startsWith('/api/v1/matchmaking-requests/')) writes.push(new URL(request.url()).pathname); });
  await page.route('**/api/v1/matchmaking-requests/20/close', route => route.fulfill({ json: { data: { id: 20, status: 'MATCHED', matchId: 90 } } }));
  await page.goto('/matchmaking/requests/20');
  await page.getByRole('button', { name: 'Chốt buổi chơi', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Chốt danh sách người chơi?' });
  await expect(dialog).toContainText('không trừ ví'); await expect(dialog).toContainText('thông báo');
  expect(writes).toHaveLength(0);
  await dialog.getByRole('button', { name: 'Xác nhận', exact: true }).click();
  await expect.poll(() => writes).toEqual(['/api/v1/matchmaking-requests/20/close']);
});

for (const width of [390, 1280]) test(`participant wallet payment ${width}: opening and cancelling never pays; only confirmation submits`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 }); const writes: any[] = [];
  const feeView = { requestId: 20, version: 3, isOwner: false, model: 'FIXED', collectionMethod: 'WALLET', baseFee: '70000',
    canEditBill: false, canFinalize: false, precollectEnabled: false, finalizedAt: null, estimate: null, actual: null, earnings: null,
    shares: [{ id: 4, playerId: 2, kind: 'MEMBER', label: 'Bạn', amount: '70000', paid: '0', remaining: '70000', refundPending: '0', excluded: false, canPay: true, canRecordReceipt: false, operations: [] }] };
  await mockReview(page, reviewDetail({ access: 'MEMBER', status: 'MATCHED', recruitmentOpen: false, actions: { canViewFees: true } }), () => {}, feeView);
  await page.route('**/api/v1/matchmaking-requests/20/fees/4/payments', route => {
    writes.push(route.request().postDataJSON()); feeView.shares[0].canPay = false; feeView.shares[0].paid = '70000'; feeView.shares[0].remaining = '0';
    return route.fulfill({ json: { data: { id: 10, status: 'SUCCEEDED' } } });
  });
  await page.goto('/matchmaking/requests/20');
  await expect(page.getByRole('button', { name: 'Xem chi phí', exact: true })).toHaveCount(0);
  await expect(page.getByText('Chưa thanh toán', { exact: true })).toBeVisible();
  const pay = page.getByRole('button', { name: 'Thanh toán ngay', exact: true }); await pay.click();
  const dialog = page.getByRole('dialog', { name: 'Thanh toán phí tham gia?' });
  await expect(dialog).toContainText('Trừ 70.000đ từ ví của bạn'); expect(writes).toHaveLength(0);
  await dialog.getByRole('button', { name: 'Quay lại', exact: true }).click(); expect(writes).toHaveLength(0);
  await pay.click(); await dialog.getByRole('button', { name: 'Xác nhận thanh toán', exact: true }).click();
  await expect.poll(() => writes.length).toBe(1);
  expect(writes[0]).toMatchObject({ amount: '70000', expectedVersion: 3, clientRequestId: expect.any(String) });
  await expect(page.getByText('Đã thanh toán', { exact: true })).toBeVisible();
  await expect(pay).toHaveCount(0);
});

test('real API: closing only notifies; the participant confirms wallet payment explicitly', async ({ browser }) => {
  await resetDatabase(); await resetSystemConfigs();
  const host = await browser.newContext(); const guest = await browser.newContext();
  try {
    await registerAccount(host, { email: `consent-host-${Date.now()}@example.test`, fullName: 'Chủ buổi thu trước' });
    await registerAccount(guest, { email: `consent-guest-${Date.now()}@example.test`, fullName: 'Người xác nhận phí' });
    await topUpWallet(guest, 100000);
    const hostPage = await host.newPage(); await hostPage.goto('/matchmaking');
    await hostPage.getByRole('button', { name: 'Tìm đồng đội' }).first().click(); const form = await fillSession(hostPage);
    await chooseSelectOption(form.getByLabel('Cách tính phí'), 'ACTUAL');
    await form.getByLabel('Tính khoản thu trước (tùy chọn)').check(); await form.getByLabel('Tiền sân dự kiến (đồng)').fill('140000');
    await form.getByLabel('Số người chia, gồm cả chủ').fill('2');
    await chooseSelectOption(form.getByLabel('Hình thức thu'), 'WALLET');
    await form.getByRole('button', { name: 'Đăng tìm người' }).click();
    await expect(hostPage).toHaveURL(/\/posts\/\d+$/); const postId = Number(hostPage.url().split('/').at(-1));
    const post = await apiRequest(host, 'GET', `/posts/${postId}`); const id = post.data.recruitment.requestId;
    expect(post.data.recruitment.fees.precollectAmount).toBe('70000');
    const guestPage = await guest.newPage(); await guestPage.goto(`/posts/${postId}`);
    await expect(guestPage.getByRole('complementary', { name: 'Tóm tắt buổi chơi' })).toContainText('Thu trước dự kiến 70.000đ');
    await guestPage.getByRole('button', { name: 'Xin tham gia', exact: true }).click();
    const confirm = guestPage.getByRole('dialog', { name: 'Xác nhận khoản thu trước' }); await expect(confirm).toContainText('70.000đ');
    const response = guestPage.waitForResponse(r => r.request().method() === 'POST' && r.url().includes(`/matchmaking-requests/${id}/applications`));
    await confirm.getByRole('button', { name: 'Đồng ý và gửi yêu cầu' }).click(); const applied = await response; expect(applied.status()).toBe(201);
    const application = await applied.json();
    await apiRequest(host, 'PUT', `/matchmaking-applications/${application.data.id}`, { decision: 'ACCEPTED' });
    expect((await apiRequest(guest, 'GET', '/wallet')).data.balance).toBe('100000.00');
    await hostPage.goto(`/matchmaking/requests/${id}`); await hostPage.getByRole('button', { name: 'Chốt buổi chơi', exact: true }).click();
    await hostPage.getByRole('dialog', { name: 'Chốt danh sách người chơi?' }).getByRole('button', { name: 'Xác nhận', exact: true }).click();
    await apiRequest(host, 'POST', '/test/run-jobs'); await apiRequest(host, 'POST', '/test/run-jobs');
    expect((await apiRequest(guest, 'GET', '/wallet')).data.balance).toBe('100000.00');
    let ownFee = await apiRequest(guest, 'GET', `/matchmaking-requests/${id}/fees`);
    expect(ownFee.data.shares[0]).toMatchObject({ quotedAmount: '70000.00', paid: '0', remaining: '70000' });
    await guestPage.reload();
    await expect(guestPage.getByText('Chưa thanh toán', { exact: true })).toBeVisible();
    await guestPage.getByRole('button', { name: 'Thanh toán ngay', exact: true }).click();
    const paymentConfirm = guestPage.getByRole('dialog', { name: 'Thanh toán phí tham gia?' });
    await expect(paymentConfirm).toContainText('70.000đ');
    expect((await apiRequest(guest, 'GET', '/wallet')).data.balance).toBe('100000.00');
    await paymentConfirm.getByRole('button', { name: 'Xác nhận thanh toán', exact: true }).click();
    await expect(guestPage.getByText('Đã thanh toán khoản thu trước', { exact: true })).toBeVisible();
    await apiRequest(host, 'POST', '/test/run-jobs');
    expect((await apiRequest(guest, 'GET', '/wallet')).data.balance).toBe('30000.00');
    ownFee = await apiRequest(guest, 'GET', `/matchmaking-requests/${id}/fees`);
    expect(ownFee.data.shares[0]).toMatchObject({ paid: '70000', remaining: '0' });
    expect(ownFee.data.shares[0].operations).toHaveLength(1);
  } finally { await host.close(); await guest.close(); }
});

for (const width of [320, 390, 768, 1280]) test(`invite dialog responsive ${width}: bounded scroll, long names and reachable actions`, async ({ page }) => {
  await page.setViewportSize({ width, height: 600 });
  await mockReview(page, reviewDetail({ access: 'HOST', actions: { canInvite: true } }), () => {});
  await page.route('**/api/v1/matchmaking-requests/20/candidates?*', route => route.fulfill({ json: {
    data: Array.from({ length: 9 }, (_, i) => ({ playerId: i + 100, displayName: i === 0 ? 'TênRấtDàiKhôngCóKhoảngTrắng'.repeat(5) : `Người chơi ${i}`, skill: { id: 1, name: 'Trung bình khá', rank: 1 }, skillMismatch: false })),
    meta: { page: 1, limit: 9, total: 18, totalPages: 2 },
  } }));
  await page.goto('/matchmaking/requests/20');
  const trigger = page.getByRole('button', { name: 'Mời bạn chơi', exact: true });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Mời thêm bạn chơi' });
  await expect(dialog.getByRole('button', { name: 'Gửi lời mời', exact: true })).toHaveCount(9);
  const bounds = await dialog.boundingBox();
  expect(bounds!.y).toBeGreaterThanOrEqual(0);
  expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(600);
  expect(bounds!.x).toBeGreaterThanOrEqual(0);
  expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width);
  expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  const scroll = dialog.locator(':scope > div').first();
  expect(await scroll.evaluate(el => el.scrollHeight > el.clientHeight)).toBe(true);
  await dialog.getByRole('button', { name: 'Sau', exact: true }).scrollIntoViewIfNeeded();
  await expect(dialog.getByRole('button', { name: 'Đóng', exact: true })).toBeInViewport();
  await page.screenshot({ path: `/tmp/invite-dialog-${width}.png` });
  await dialog.getByRole('button', { name: 'Đóng', exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

for (const width of [390, 1280]) test(`invite search stable ${width}: debounce, retained results and fixed modal bounds`, async ({ page }) => {
  await page.setViewportSize({ width, height: 700 });
  await mockReview(page, reviewDetail({ access: 'HOST', actions: { canInvite: true } }), () => {});
  const searches: string[] = [];
  let release: (() => void) | undefined;
  await page.route('**/api/v1/matchmaking-requests/20/candidates?*', async route => {
    const term = new URL(route.request().url()).searchParams.get('search') ?? '';
    searches.push(term);
    if (term) await new Promise<void>(resolve => { release = resolve; });
    await route.fulfill({ json: { data: term ? [] : Array.from({ length: 9 }, (_, i) => ({ playerId: 100 + i, displayName: `Người chơi ${i}`, skill: null, skillMismatch: false })), meta: { page: 1, totalPages: 1 } } });
  });
  await page.goto('/matchmaking/requests/20');
  await page.getByRole('button', { name: 'Mời bạn chơi', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Mời thêm bạn chơi' });
  const input = dialog.getByRole('searchbox', { name: 'Tìm theo tên người chơi' });
  await expect(dialog.getByRole('button', { name: 'Gửi lời mời', exact: true })).toHaveCount(9);
  await dialog.evaluate(async element => { await Promise.all(element.getAnimations().map(animation => animation.finished)); });
  const before = await dialog.boundingBox();
  const inputBefore = await input.boundingBox();
  await input.fill('Ng'); await input.fill('Nguy'); await input.fill('Nguyễn');
  await expect.poll(() => searches.filter(Boolean)).toEqual(['Nguyễn']);
  await expect(dialog.getByRole('button', { name: 'Gửi lời mời', exact: true })).toHaveCount(9);
  expect(await dialog.boundingBox()).toEqual(before);
  expect(await input.boundingBox()).toEqual(inputBefore);
  await expect(input).toBeFocused();
  release!();
  await expect(dialog.getByText('Không có người chơi phù hợp', { exact: true })).toBeVisible();
  expect(await dialog.boundingBox()).toEqual(before);
  expect(await input.boundingBox()).toEqual(inputBefore);
  await expect(input).toBeFocused();
});

test('invalid venue errors stay inside the modal and clear when it closes', async ({ page }) => {
  const message = 'Lịch đặt sân không phù hợp với chủ kèo, thời gian hoặc khu vực đã chọn';
  await mockReview(page, reviewDetail({ access: 'HOST', actions: { canEdit: true } }), () => {});
  await page.route('**/api/v1/matchmaking-requests/20/court', route => route.fulfill({ status: 409, json: { error: { code: 'MATCHMAKING_INVALID_COURT', message } } }));
  await page.goto('/matchmaking/requests/20');
  const open = page.getByRole('button', { name: 'Cập nhật sân (tùy chọn)' });
  await open.click();
  const dialog = page.getByRole('dialog', { name: 'Cập nhật sân chơi' });
  await dialog.getByRole('button', { name: 'Lưu thông tin sân' }).click();
  await expect(dialog.getByText(message, { exact: true })).toBeVisible();
  await expect(page.getByText(message, { exact: true })).toHaveCount(1);
  await dialog.getByRole('button', { name: 'Đóng', exact: true }).click();
  await expect(page.getByText(message, { exact: true })).toHaveCount(0);
  await open.click();
  await expect(dialog.getByText(message, { exact: true })).toHaveCount(0);
});

for (const width of [320, 390, 768, 1280]) test(`activity filters ${width}: compact toolbar, automatic ranges and mobile sheets`, async ({ page }) => {
  const reads: URLSearchParams[] = []; const desktop = width >= 768;
  await page.setViewportSize({ width, height: 900 });
  await page.clock.setFixedTime(new Date('2030-12-12T18:00:00Z'));
  await mockAuthApi(page, { user: account(), handlers: {
    '/api/v1/skill-levels': route => route.fulfill({ json: { data: skills } }),
    '/api/v1/matchmaking-requests': route => { reads.push(new URL(route.request().url()).searchParams); return route.fulfill({ json: empty }); },
  } });
  await page.goto('/matchmaking/activity?group=history&page=3');
  await expect.poll(() => reads.at(-1)?.get('sort')).toBe('created_desc');
  expect(reads.at(-1)?.get('dateFrom')).toBeNull();
  expect(reads.at(-1)?.get('dateTo')).toBeNull();
  const toolbar = page.getByRole('region', { name: 'Lọc và sắp xếp buổi chơi' });
  await expect(toolbar.getByRole('button', { name: /Xóa bộ lọc/ })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Áp dụng', exact: true })).toHaveCount(0);
  if (!desktop) await toolbar.getByRole('button', { name: 'Sắp xếp', exact: true }).click();
  await chooseSelectOption(page.getByRole('combobox', { name: 'Sắp xếp theo' }), 'play_asc');
  await expect.poll(() => reads.at(-1)?.get('sort')).toBe('play_asc');
  expect(reads.at(-1)?.get('page')).toBe('1');
  if (!desktop) { await page.getByRole('dialog').getByRole('button', { name: 'Đóng', exact: true }).click(); await toolbar.getByRole('button', { name: /^Bộ lọc/ }).click(); }
  await chooseSelectOption(page.getByRole('combobox', { name: 'Vai trò của bạn' }), 'host');
  await chooseSelectOption(page.getByRole('combobox', { name: 'Trạng thái', exact: true }), 'MATCHED');
  await expect.poll(() => reads.at(-1)?.get('status')).toBe('MATCHED');
  if (desktop) await toolbar.getByRole('button', { name: /^Ngày chơi:/ }).click();
  await page.getByLabel('Từ ngày', { exact: true }).fill('2030-12-01');
  await page.getByLabel('Đến ngày', { exact: true }).fill('2030-12-31');
  await expect.poll(() => reads.at(-1)?.get('dateTo')).toBe('2030-12-31');
  expect(Object.fromEntries(reads.at(-1)!)).toMatchObject({ group: 'history', role: 'host', status: 'MATCHED', sort: 'play_asc', dateFrom: '2030-12-01', page: '1' });
  await page.getByLabel('Từ ngày', { exact: true }).fill('2031-01-01');
  await expect(page.getByRole('alert')).toContainText('Ngày kết thúc');
  expect(reads.at(-1)?.get('dateFrom')).toBe('2030-12-01');
  await page.getByRole('button', { name: 'Hôm nay', exact: true }).click();
  await expect.poll(() => reads.at(-1)?.get('dateTo')).toBe('2030-12-13');
  expect(reads.at(-1)?.get('dateFrom')).toBe('2030-12-13');
  if (!desktop) await page.getByRole('dialog').getByRole('button', { name: 'Đóng', exact: true }).click();
  await page.reload();
  await expect(toolbar.getByRole('button', { name: /Xóa bộ lọc/ })).toHaveText('Xóa bộ lọc (3)');
  await page.getByRole('button', { name: 'Sắp chơi', exact: true }).click();
  await expect.poll(() => reads.at(-1)?.get('group')).toBe('upcoming');
  expect(reads.at(-1)?.get('status')).toBe('MATCHED');
  await toolbar.getByRole('button', { name: 'Bỏ lọc Tôi là chủ kèo', exact: true }).click();
  await expect.poll(() => reads.at(-1)?.get('role')).toBeNull();
  await toolbar.getByRole('button', { name: /Xóa bộ lọc/ }).click();
  await expect.poll(() => reads.at(-1)?.get('status')).toBeNull();
  expect(reads.at(-1)?.get('dateFrom')).toBeNull();
  expect(reads.at(-1)?.get('sort')).toBe('play_asc');
  await expect(toolbar.getByRole('button', { name: /Xóa bộ lọc/ })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: `/tmp/activity-toolbar-${width}.png`, fullPage: true });
});

for (const width of [390, 1280]) for (const access of ['HOST', 'MEMBER', 'PUBLIC']) test(`linked booking amount ${width} ${access}: visible in detail to every viewer`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await mockReview(page, reviewDetail({ access, court: { kind: 'BOOKING', name: 'Sân đã đặt', address: '245 Thành Thái', paidAmount: '280000.00' } }), () => {});
  await page.goto('/matchmaking/requests/20');
  const summary = page.getByRole('complementary', { name: 'Tóm tắt buổi chơi' });
  await expect(summary.getByText('Tiền sân đã thanh toán', { exact: true })).toBeVisible();
  await expect(summary.getByText('280.000đ', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('activity legacy created section retains host scope when changing groups', async ({ page }) => {
  const reads: URLSearchParams[] = [];
  await mockAuthApi(page, { user: account(), handlers: {
    '/api/v1/skill-levels': route => route.fulfill({ json: { data: skills } }),
    '/api/v1/matchmaking-requests': route => {
      reads.push(new URL(route.request().url()).searchParams);
      return route.fulfill({ json: empty });
    },
  } });
  await page.goto('/matchmaking/activity?section=created&page=3');
  await expect.poll(() => reads.at(-1)?.get('role')).toBe('host');
  await page.getByRole('button', { name: 'Sắp chơi', exact: true }).click();
  await expect.poll(() => reads.at(-1)?.get('group')).toBe('upcoming');
  expect(reads.at(-1)?.get('role')).toBe('host');
  expect(reads.at(-1)?.get('page')).toBe('1');
  expect(new URL(page.url()).searchParams.get('section')).toBeNull();
  await page.getByRole('button', { name: 'Bỏ lọc Tôi là chủ kèo', exact: true }).click();
  await expect.poll(() => reads.at(-1)?.get('role')).toBeNull();
});

test('invite waits for the pending request and allows retry after failure', async ({ page }) => {
  await mockReview(page, reviewDetail({ access: 'HOST', actions: { canInvite: true } }), () => {});
  await page.route('**/api/v1/matchmaking-requests/20/candidates?*', route => route.fulfill({ json: {
    data: [{ playerId: 100, displayName: 'Người được mời', skill: null, skillMismatch: false }],
    meta: { page: 1, totalPages: 1 },
  } }));
  let calls = 0;
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/api/v1/matchmaking-requests/20/invitations', async route => {
    calls++;
    if (calls === 1) {
      await pending;
      await route.fulfill({ status: 409, json: { error: { code: 'MATCHMAKING_CONFLICT', message: 'Thử lại lời mời' } } });
    } else {
      await route.fulfill({ status: 201, json: { data: { id: 9 } } });
    }
  });
  await page.goto('/matchmaking/requests/20');
  await page.getByRole('button', { name: 'Mời bạn chơi', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Mời thêm bạn chơi' });
  await dialog.getByRole('button', { name: 'Gửi lời mời', exact: true }).click();
  const sending = dialog.getByRole('button', { name: 'Đang gửi…', exact: true });
  await expect(sending).toBeDisabled();
  await sending.evaluate(button => { (button as HTMLButtonElement).click(); });
  expect(calls).toBe(1);
  release();
  await expect(dialog.getByRole('alert')).toContainText('Thử lại lời mời');
  await dialog.getByRole('button', { name: 'Gửi lời mời', exact: true }).click();
  await expect(dialog.getByRole('button', { name: 'Đã gửi lời mời', exact: true })).toBeDisabled();
  expect(calls).toBe(2);
});

for (const width of [390, 1280]) test(`profile avatars ${width}: author, members and invitation candidates use the real photo with a consistent fallback`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  const hostAvatar = '/avatar-test-host.png'; const guestAvatar = '/avatar-test-guest.png'; const candidateAvatar = '/avatar-test-candidate.png';
  const profileReads: string[] = [];
  page.on('request', request => { if (/\/api\/v1\/players\/\d+$/.test(new URL(request.url()).pathname)) profileReads.push(request.url()); });
  await page.route('**/avatar-test-*.png', route => route.request().url().includes('broken') ? route.fulfill({ status: 404 }) : route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"><rect width="16" height="16" fill="green"/></svg>' }));
  const detail = reviewDetail({ access: 'HOST', occupiedCount: 3, recruitmentCount: 4,
    members: [
      { playerId: 1, displayName: 'Nguyễn Văn Nam', avatarUrl: hostAvatar, isOwner: true },
      { playerId: 2, displayName: 'Trần Thị Lan', avatarUrl: guestAvatar, isOwner: false },
      { playerId: 3, displayName: 'Lê Thị Hằng', avatarUrl: '/avatar-test-broken.png', isOwner: false },
      { playerId: 4, displayName: 'Phạm Văn Minh', avatarUrl: null, isOwner: false },
    ], actions: { canInvite: true, canViewFees: false } });
  await mockReview(page, detail, () => {});
  await page.route('**/api/v1/posts/10', route => route.fulfill({ json: { data: {
    id: 10, type: 'MATCH_FINDING', title: 'Buổi chơi có ảnh đại diện', body: null,
    author: { id: 1, displayName: 'Nguyễn Văn Nam', avatarUrl: hostAvatar, skillLevel: skills[0] }, isAuthor: true,
    publishedAt: '2026-12-12T01:00:00Z', createdAt: '2026-12-12T01:00:00Z', editedAt: null, isEdited: false,
    images: [], videos: [], reactions: { counts: {}, total: 0, viewerReaction: null }, commentCount: 0,
    recruitment: { ...detail, access: 'FULL', requestId: 20, postId: 10, hostId: 1, viewerRelation: 'HOST', skillRange: { min: skills[0], max: skills[1] } },
  } } }));
  await page.route('**/api/v1/matchmaking-requests/20/candidates?**', route => route.fulfill({ json: { data: [{ playerId: 5, displayName: 'Đặng Hải Yến', avatarUrl: candidateAvatar, skill: null, skillMismatch: false }], meta: { page: 1, limit: 9, total: 1, totalPages: 1 } } }));
  await page.goto('/posts/10');
  const samePhoto = page.locator(`img[src="${hostAvatar}"]`); await expect(samePhoto).toHaveCount(2);
  for (const photo of await samePhoto.all()) await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  await expect(page.getByRole('button', { name: 'Xem hồ sơ Trần Thị Lan', exact: true }).locator('img')).toHaveAttribute('src', guestAvatar);
  for (const [name, initial] of [['Lê Thị Hằng', 'H'], ['Phạm Văn Minh', 'M']]) {
    const button = page.getByRole('button', { name: `Xem hồ sơ ${name}`, exact: true });
    await expect(button.locator('img')).toHaveCount(0); await expect(button.locator('span[aria-hidden="true"]')).toHaveText(initial);
  }
  await page.getByRole('button', { name: 'Mời bạn chơi', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Mời thêm bạn chơi' });
  await expect(dialog.getByRole('button', { name: 'Xem hồ sơ Đặng Hải Yến', exact: true }).locator('img')).toHaveAttribute('src', candidateAvatar);
  expect(profileReads).toHaveLength(0);
});

const participantFees = () => ({ requestId: 20, version: 3, isOwner: false, model: 'FIXED', collectionMethod: 'WALLET', baseFee: '70000',
  canEditBill: false, canFinalize: false, precollectEnabled: false, finalizedAt: null, estimate: null, actual: null, earnings: null,
  shares: [{ id: 4, playerId: 2, kind: 'MEMBER', label: 'Bạn', amount: '70000', paid: '0', remaining: '70000', refundPending: '0', excluded: false, canPay: true, canRecordReceipt: false, operations: [] as any[] }] });

for (const state of ['before_close', 'unknown', 'free', 'prepaid', 'additional_due', 'refund_pending', 'refunded']) test(`visible participant payment: ${state}`, async ({ page }) => {
  const view = participantFees(); const share = view.shares[0]; let label = '';
  if (state === 'before_close') { share.canPay = false; label = 'Chờ chủ chốt danh sách'; }
  if (state === 'unknown') { Object.assign(view, { model: 'ACTUAL', baseFee: null }); Object.assign(share, { amount: null, remaining: null, canPay: false }); label = 'Chưa xác định phí'; }
  if (state === 'free') { Object.assign(share, { amount: '0', remaining: '0', canPay: false }); label = 'Không cần thanh toán'; }
  if (state === 'prepaid') { Object.assign(view, { model: 'ACTUAL', precollectEnabled: true }); Object.assign(share, { paid: '70000', remaining: '0', canPay: false }); label = 'Đã thanh toán khoản thu trước'; }
  if (state === 'additional_due') { Object.assign(view, { model: 'ACTUAL', finalizedAt: '2026-12-12T01:00:00Z' }); Object.assign(share, { amount: '80000', paid: '70000', remaining: '10000' }); label = 'Còn cần thanh toán'; }
  if (state.startsWith('refund')) {
    Object.assign(share, { amount: '0', paid: state === 'refunded' ? '0' : '70000', remaining: '0', refundPending: state === 'refunded' ? '0' : '70000', excluded: true, canPay: false,
      operations: [{ id: 10, kind: 'REFUND', source: 'WALLET', amount: '70000', status: state === 'refunded' ? 'SUCCEEDED' : 'PENDING' }] });
    label = state === 'refunded' ? 'Đã hoàn tiền' : 'Chờ hoàn tiền';
  }
  await mockReview(page, reviewDetail({ access: 'MEMBER', status: state === 'before_close' ? 'OPEN' : 'MATCHED', actions: { canViewFees: true } }), () => {}, view);
  await page.goto('/matchmaking/requests/20');
  const card = page.getByLabel('Khoản thanh toán của bạn', { exact: true });
  await expect(card.getByText(label, { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Thanh toán ngay', exact: true })).toHaveCount(state === 'additional_due' ? 1 : 0);
  if (state === 'additional_due') await expect(card).toContainText('10.000đ');
  if (state === 'refunded') { await expect(card.getByText('Đã hoàn', { exact: true })).toBeVisible(); await expect(card).toContainText('70.000đ'); }
  await expect(page.getByRole('button', { name: 'Xem chi phí', exact: true })).toHaveCount(0);
});

test('participant payment failure stays unpaid and never retries without a new confirmation', async ({ page }) => {
  const view = participantFees(); let payments = 0; let reads = 0;
  await mockReview(page, reviewDetail({ access: 'MEMBER', status: 'MATCHED', actions: { canViewFees: true } }), () => {}, view);
  await page.route('**/api/v1/matchmaking-requests/20/fees', route => { reads++; return route.fulfill({ json: { data: view } }); });
  await page.route('**/api/v1/matchmaking-requests/20/fees/4/payments', route => { payments++; return route.fulfill({ json: { data: { id: 10, status: 'FAILED', errorCode: 'WALLET_INSUFFICIENT_BALANCE' } } }); });
  await page.goto('/matchmaking/requests/20'); await page.getByRole('button', { name: 'Thanh toán ngay', exact: true }).click();
  expect(payments).toBe(0);
  await page.getByRole('dialog', { name: 'Thanh toán phí tham gia?' }).getByRole('button', { name: 'Xác nhận thanh toán', exact: true }).click();
  await expect(page.getByText(/Ví chưa đủ tiền. Suất vẫn được giữ/)).toBeVisible();
  await expect(page.getByText('Chưa thanh toán', { exact: true })).toBeVisible();
  await expect.poll(() => reads).toBeGreaterThan(1); expect(payments).toBe(1);
  await expect(page.getByRole('button', { name: 'Thanh toán ngay', exact: true })).toBeEnabled();
});

test('payment version conflict refreshes the receipt without another debit or a stale pay button', async ({ page }) => {
  const view = participantFees(); let payments = 0;
  await mockReview(page, reviewDetail({ access: 'MEMBER', status: 'MATCHED', actions: { canViewFees: true } }), () => {}, view);
  await page.route('**/api/v1/matchmaking-requests/20/fees/4/payments', route => {
    payments++; view.version = 4; Object.assign(view.shares[0], { paid: '70000', remaining: '0', canPay: false,
      operations: [{ id: 10, kind: 'CHARGE', source: 'DIRECT', amount: '70000', status: 'SUCCEEDED' }] });
    return route.fulfill({ status: 409, json: { error: { code: 'MATCHMAKING_VERSION_CONFLICT', message: 'Bảng phí đã thay đổi, vui lòng tải lại trước khi xác nhận', details: [] } } });
  });
  await page.goto('/matchmaking/requests/20'); await page.getByRole('button', { name: 'Thanh toán ngay', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Thanh toán phí tham gia?' });
  await dialog.getByRole('button', { name: 'Xác nhận thanh toán', exact: true }).click();
  await expect(dialog.getByRole('alert')).toBeVisible();
  await dialog.getByRole('button', { name: 'Quay lại', exact: true }).click();
  await expect(page.getByText('Đã thanh toán', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Thanh toán ngay', exact: true })).toHaveCount(0);
  expect(payments).toBe(1);
});
