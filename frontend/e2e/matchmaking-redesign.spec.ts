import { expect, test, type Page } from '@playwright/test';
import { account, mockAuthApi } from './auth-ui-mocks';
import { chooseLocation } from './location-helpers';
import { chooseSelectOption, registerAccount, apiRequest, resetDatabase, resetSystemConfigs } from './e2e-helpers';
import { multipartParts } from './multipart-helpers';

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
  await page.goto('/matchmaking'); await page.getByRole('button', { name: 'Hẹn một buổi chơi' }).first().click();
  const dialog = await fillSession(page);
  await expect(dialog.getByText('Loại kèo & sức chứa')).toHaveCount(0);
  await expect(dialog.getByRole('button', { name: /^Đơn|^Đôi|^Giao lưu/ })).toHaveCount(0);
  await expect(dialog).not.toContainText(/booking|split bill|slot/i);
  await expect(dialog.getByText('Tuyển thêm 3 người')).toBeVisible();
  await dialog.getByRole('button', { name: 'Đăng tìm người' }).click();
  await expect(dialog.getByRole('alert')).toBeVisible();
  await dialog.getByRole('button', { name: 'Đăng tìm người' }).click();
  await expect.poll(() => submissions.length).toBe(2);
  expect(submissions[0].clientRequestId).toBe(submissions[1].clientRequestId);
  expect(submissions[0].recruitment).toMatchObject({ modelVersion: 2, recruitmentCount: 3, provinceCode: '79', wardCode: null, durationMinutes: 120, baseFee: '70000', collectionMethod: 'WALLET', court: { kind: 'NONE' } });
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

test('overnight times remain valid and booking source fills the actual schedule and area', async ({ page }) => {
  let submitted: any;
  await mockAuthApi(page, { user: account(), handlers: {
    '/api/v1/skill-levels': route => route.fulfill({ json: { data: skills } }),
    '/api/v1/posts': route => { if (route.request().method() === 'POST') { submitted = multipartParts(route.request()).payload; return route.abort(); } return route.fulfill({ json: empty }); },
    '/api/v1/bookings/my-bookings': route => route.fulfill({ json: { ...empty, data: [{ id: 90, bookingDate: '2030-12-13', startTime: '19:00:00', endTime: '21:00:00', facility: { name: 'Sân đã đặt', city: 'Hồ Chí Minh' } }] } }),
  } });
  await page.goto('/matchmaking'); await page.getByRole('button', { name: 'Hẹn một buổi chơi' }).first().click();
  const dialog = await fillSession(page);
  await dialog.getByLabel('Bắt đầu', { exact: true }).fill('22:00'); await dialog.getByLabel('Kết thúc', { exact: true }).fill('00:00');
  await dialog.getByRole('button', { name: 'Đăng tìm người' }).click();
  await expect.poll(() => submitted?.recruitment.durationMinutes).toBe(120);
  await chooseSelectOption(dialog.getByLabel('Thông tin sân'), 'BOOKING');
  await chooseSelectOption(dialog.getByLabel('Chọn lịch đã đặt'), '90');
  await expect(dialog.getByLabel('Ngày chơi', { exact: true })).toHaveValue('13/12/2030');
  await expect(dialog.getByLabel('Bắt đầu', { exact: true })).toHaveValue('19:00');
  await expect(dialog.getByLabel('Kết thúc', { exact: true })).toHaveValue('21:00');
  await expect(dialog.getByRole('combobox', { name: /^Tỉnh/ })).toContainText('Hồ Chí Minh');
  await dialog.getByRole('button', { name: 'Đăng tìm người' }).click();
  await expect.poll(() => submitted?.recruitment.court).toEqual({ kind: 'BOOKING', bookingId: 90 });
});

test('actual-cost mode has optional precollection and a common declared denominator', async ({ page }) => {
  await mockAuthApi(page, { user: account(), handlers: { '/api/v1/skill-levels': route => route.fulfill({ json: { data: skills } }), '/api/v1/posts': route => route.fulfill({ json: empty }) } });
  await page.goto('/matchmaking'); await page.getByRole('button', { name: 'Hẹn một buổi chơi' }).first().click();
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
  await expect(page.getByRole('button', { name: 'Hẹn một buổi chơi' }).first()).toBeFocused();
});

test('real API: create from UI, accept one player, close, record external payment and preserve fee access after removal', async ({ browser }) => {
  await resetDatabase(); await resetSystemConfigs();
  const host = await browser.newContext(); const guest = await browser.newContext();
  try {
    await registerAccount(host, { email: `host-${Date.now()}@example.test`, fullName: 'Chủ buổi kiểm thử' });
    const guestAccount = await registerAccount(guest, { email: `guest-${Date.now()}@example.test`, fullName: 'Bạn chơi kiểm thử' });
    const page = await host.newPage(); await page.goto('/matchmaking');
    await page.getByRole('button', { name: 'Hẹn một buổi chơi' }).first().click();
    const dialog = await fillSession(page); await chooseSelectOption(dialog.getByLabel('Hình thức thu'), 'DIRECT');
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
    await page.getByRole('button', { name: 'Xác nhận đã thu trực tiếp' }).click();
    await page.getByRole('dialog', { name: 'Xác nhận đã thu trực tiếp?' }).getByRole('button', { name: 'Xác nhận', exact: true }).click();
    await expect(page.getByText('Đã đủ phí', { exact: true })).toBeVisible();
    const before = await apiRequest(guest, 'GET', `/matchmaking-requests/${id}`); expect(before.data.actions.canWithdraw).toBe(false);
    await apiRequest(host, 'DELETE', `/matchmaking-requests/${id}/members/${guestAccount.id}`);
    const fee = await apiRequest(guest, 'GET', `/matchmaking-requests/${id}/fees`);
    expect(fee.data.shares[0]).toMatchObject({ excluded: true, refundPending: '70000' });
    const guestPage = await guest.newPage(); await guestPage.goto(`/matchmaking/requests/${id}/fees`);
    await expect(guestPage.getByText('Chờ hoàn 70.000đ')).toBeVisible();
    await page.goto('/matchmaking/activity');
    for (const label of ['Cần xử lý', 'Đang tuyển', 'Sắp chơi', 'Lịch sử']) await expect(page.getByRole('button', { name: label, exact: true })).toBeVisible();
  } finally { await host.close(); await guest.close(); }
});
