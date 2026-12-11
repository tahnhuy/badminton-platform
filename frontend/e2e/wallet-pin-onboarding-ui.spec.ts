import { expect, test, type Route } from '@playwright/test';
import { account, mockAuthApi } from './auth-ui-mocks';
import { mockOwnerUi } from './owner-ui-mocks';
for (const owner of [false, true]) for (const width of [390, 1280]) test(`first bank sets the PIN once for ${owner ? 'owner' : 'player'} at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 950 });
  let hasPin = false;
  const banks: any[] = [], writes: any[] = [];
  const handlers = {
    '/api/v1/wallet': (route: Route) => route.fulfill({ json: { data: { userId: 1, balance: '100000', available: '100000', held: '0', updatedAt: '2026-12-09T00:00:00Z' } } }),
    '/api/v1/wallet/payouts': (route: Route) => route.fulfill({ json: { data: [] } }),
    '/api/v1/wallet/withdrawal-pin': (route: Route) => route.fulfill({ json: { data: { hasPin, lockedUntil: null } } }),
    '/api/v1/wallet/bank-accounts': (route: Route) => {
      if (route.request().method() === 'POST') {
        const input = route.request().postDataJSON(); writes.push(input); hasPin = true;
        const bank = { id: banks.length + 1, userId: 1, bankCode: input.bankCode, accountNumber: input.accountNumber, accountName: input.accountName, isDefault: input.isDefault, createdAt: '2026-12-09T00:00:00Z' };
        banks.push(bank); return route.fulfill({ status: 201, json: { data: bank } });
      }
      return route.fulfill({ json: { data: banks } });
    },
  };
  if (owner) await mockOwnerUi(page, handlers);
  else await mockAuthApi(page, { user: account(), handlers });
  await page.goto(owner ? '/owner/wallet?facilityId=11' : '/wallet?tab=ACCOUNTS');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  const trigger = page.getByRole('button', { name: 'Thêm tài khoản', exact: true });
  await trigger.click();
  await expect(page.getByRole('dialog', { name: 'Thêm tài khoản nhận tiền' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await trigger.click();
  const add = page.getByRole('button', { name: 'Lưu tài khoản', exact: true });
  await page.getByLabel(owner ? 'Ngân hàng' : 'Mã ngân hàng', { exact: true }).fill('MB');
  await page.getByLabel('Số tài khoản', { exact: true }).fill('0123456789');
  await page.getByLabel('Tên chủ tài khoản', { exact: true }).fill('NGUYEN VAN A');
  await expect(add).toBeDisabled();
  await page.getByLabel('Mã PIN rút tiền mới', { exact: true }).fill('284691');
  await page.getByLabel('Nhập lại mã PIN rút tiền', { exact: true }).fill('284692');
  await expect(add).toBeDisabled();
  await page.getByLabel('Nhập lại mã PIN rút tiền', { exact: true }).fill('284691');
  await add.click();
  await expect.poll(() => writes.length).toBe(1);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(writes[0]).toMatchObject({ withdrawalPin: '284691', withdrawalPinConfirm: '284691', isDefault: true });
  await expect(page.getByLabel('Mã PIN rút tiền mới', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Thêm tài khoản', exact: true }).click();
  await page.getByLabel('Số tài khoản', { exact: true }).fill('9999999999');
  await page.getByLabel('Tên chủ tài khoản', { exact: true }).fill('NGUYEN VAN A');
  await add.click();
  await expect.poll(() => writes.length).toBe(2);
  expect(writes[1]).not.toHaveProperty('withdrawalPin');
  expect(writes[1]).not.toHaveProperty('withdrawalPinConfirm');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});
