import { test, expect, type Route } from '@playwright/test';
import { account, mockAuthApi } from './auth-ui-mocks';
import { mockOwnerUi } from './owner-ui-mocks';
for (const owner of [false, true]) for (const width of [390, 1280]) test(`bank management ${owner} ${width}`, async ({ page }) => {
  await page.setViewportSize({ width, height: 950 });
  let banks = [1, 2].map(id => ({ id, userId: 1, bankCode: id === 1 ? 'MB' : 'VCB', accountNumber: `012345678${id}`, accountName: 'NGUYEN VAN A', isDefault: id === 1, createdAt: '2026-12-09T00:00:00Z' }));
  let blocked = true;
  const manage = async (route: Route) => {
    const id = Number(new URL(route.request().url()).pathname.split('/')[5]);
    const method = route.request().method();
    if (method === 'DELETE' && blocked) return route.fulfill({ status: 409, json: { error: { code: 'WALLET_BANK_ACCOUNT_FUNDS_HELD', message: 'Không thể xóa tài khoản này: hệ thống đang giữ 50.000 ₫ cho yêu cầu rút tiền #12.' } } });
    if (method === 'DELETE') banks = banks.filter(bank => bank.id !== id);
    if (method === 'PUT') banks = banks.map(bank => bank.id === id ? { ...bank, ...route.request().postDataJSON() } : bank);
    if (method === 'PATCH') banks = banks.map(bank => ({ ...bank, isDefault: bank.id === id }));
    return route.fulfill({ json: { data: banks } });
  };
  const handlers = {
    '/api/v1/wallet': (route: Route) => route.fulfill({ json: { data: { userId: 1, balance: '100000', available: '50000', held: '50000', updatedAt: '2026-12-09T00:00:00Z' } } }),
    '/api/v1/wallet/payouts': (route: Route) => route.fulfill({ json: { data: [] } }),
    '/api/v1/wallet/withdrawal-pin': (route: Route) => route.fulfill({ json: { data: { hasPin: true, lockedUntil: null } } }),
    '/api/v1/wallet/bank-accounts': (route: Route) => route.fulfill({ json: { data: banks } }),
    '/api/v1/wallet/bank-accounts/2/default': manage,
    '/api/v1/wallet/bank-accounts/2': manage,
  };
  if (owner) await mockOwnerUi(page, handlers); else await mockAuthApi(page, { user: account(), handlers });
  await page.goto(owner ? '/owner/wallet?facilityId=11' : '/wallet?tab=ACCOUNTS');
  await expect(page.getByText('2 tài khoản đã lưu', { exact: true })).toBeVisible();
  await expect(page.getByText('0123456782', { exact: true })).toHaveCount(0);
  const card = page.getByRole('article').filter({ hasText: 'Vietcombank' });
  await card.getByRole('button', { name: /Thao tác tài khoản/ }).click();
  await page.getByRole('menuitem', { name: 'Đặt mặc định', exact: true }).click();
  await expect(card.getByText('Mặc định', { exact: true })).toBeVisible();
  await card.getByRole('button', { name: /Thao tác tài khoản/ }).click();
  await page.getByRole('menuitem', { name: 'Sửa', exact: true }).click();
  await card.getByLabel('Tên chủ tài khoản').fill('UPDATED NAME');
  await card.getByRole('button', { name: 'Lưu thay đổi' }).click();
  await expect(card.getByText('UPDATED NAME', { exact: true })).toBeVisible();
  await card.getByRole('button', { name: /Thao tác tài khoản/ }).click();
  await page.getByRole('menuitem', { name: 'Xóa', exact: true }).click();
  await card.getByRole('button', { name: 'Xác nhận xóa' }).click();
  await expect(page.getByRole('alert')).toContainText('50.000 ₫');
  await expect(card).toBeVisible();
  blocked = false;
  await card.getByRole('button', { name: 'Xác nhận xóa' }).click();
  await expect(card).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});
