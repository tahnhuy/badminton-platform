import { expect, test } from '@playwright/test';
import { apiRaw, apiRequest, createE2EUser, loginApi, registerAccount, resetDatabase, resetSystemConfigs, seedCourt, vnDate } from './e2e-helpers';

test('Admin duration changes flow through availability, quick booking and checkout', async ({ browser, page }) => {
  await resetDatabase();
  await resetSystemConfigs();
  const court = await seedCourt();
  const admin = await createE2EUser({ role: 'ADMIN' });
  const adminContext = await browser.newContext();
  try {
    await loginApi(adminContext, admin.email, admin.plainPassword);
    await registerAccount(page.context(), { email: 'booking_policy_player@example.com', fullName: 'Người chơi kiểm tra cấu hình' });
    const set = (key: string, value: number | string) => apiRequest(adminContext, 'PATCH', `/admin/configs/${key}`, { value });
    await set('BOOKING_MIN_DURATION_MINUTES', 90);
    await set('BOOKING_MAX_DURATION_MINUTES', 120);
    await set('BOOKING_SLOT_STEP_MINUTES', '30');
    const invalidMax = await apiRaw(adminContext, 'PATCH', '/admin/configs/BOOKING_MAX_DURATION_MINUTES', { value: 190 });
    expect(invalidMax.status()).toBe(400);
    await page.goto(`/facilities/${court.facilityId}?date=${vnDate(1)}&courtId=${court.courtId}&startTime=18:00&durationMinutes=60`);
    const form = page.getByRole('form', { name: 'Đặt sân nhanh' });
    const duration = form.getByRole('combobox', { name: 'Thời lượng', exact: true });
    const next = form.getByRole('button', { name: 'Đặt sân ngay', exact: true });
    await expect(form).toContainText('Thời lượng đặt sân phải từ 90 đến 120 phút.');
    await expect(next).toBeDisabled();
    await duration.click(); await page.getByRole('option', { name: '1.5 giờ', exact: true }).click();
    await expect(next).toBeEnabled();
    await set('BOOKING_SLOT_STEP_MINUTES', '15');
    await set('BOOKING_MIN_DURATION_MINUTES', 30);
    await set('BOOKING_MAX_DURATION_MINUTES', 75);
    // Refocus refreshes the existing selection; no document navigation is needed.
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange', { bubbles: true })));
    await expect(form).toContainText('Thời lượng đặt sân phải từ 30 đến 75 phút.');
    await expect(next).toBeDisabled();
    await duration.click(); await page.getByRole('option', { name: '45 phút', exact: true }).click();
    await expect(form).toContainText('90.000đ');
    await next.click();
    await expect(page.getByRole('heading', { name: 'Xác nhận thông tin & Thanh toán', exact: true })).toBeVisible();
    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: /^Tiến hành thanh toán/ }).click();
    await expect(page).toHaveURL(/\/bookings\/\d+\/pending$/);
    const bookingId = new URL(page.url()).pathname.split('/')[2];
    const result = await apiRequest<{ data: { durationMinutes: number } }>(page.context(), 'GET', `/bookings/${bookingId}`);
    expect(result.data.durationMinutes).toBe(45);
  } finally { await adminContext.close(); }
});
