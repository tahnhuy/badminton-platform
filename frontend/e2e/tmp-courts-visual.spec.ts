import { chooseLocation } from './location-helpers';
import { test } from '@playwright/test';
import { account, mockAuthApi } from './auth-ui-mocks';

test('tmp courts icons', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await mockAuthApi(page, { user: account() });
  await page.goto('/courts');
  const city = page.getByRole('combobox', { name: 'Tỉnh / thành phố' });
  await city.screenshot({ path: '/tmp/courts-city-before.png' });
  await city.click();
  await city.screenshot({ path: '/tmp/courts-city-after.png' });
  await page.keyboard.press('Escape');
  await chooseLocation(page, 'city', 'Hồ Chí Minh');
  const district = page.getByRole('combobox', { name: 'Phường / xã' });
  await district.screenshot({ path: '/tmp/courts-district-before.png' });
  await district.click();
  await district.screenshot({ path: '/tmp/courts-district-after.png' });
  await page.keyboard.press('Escape');
  const name = page.getByLabel('Tên sân hoặc cơ sở');
  await name.screenshot({ path: '/tmp/courts-name-before.png' });
  await name.click();
  await name.screenshot({ path: '/tmp/courts-name-after.png' });
});
