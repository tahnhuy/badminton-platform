import { expect, type Page, type Locator } from '@playwright/test';
import catalog from '../../backend/src/shared/locations/catalog.json' with { type: 'json' };
export const LOCATION_CATALOG = catalog;
export const HCM_WARD = catalog.wards.find(w => w.provinceCode === '79' && w.name === 'Phường Gò Vấp')!;
export const PHU_NHUAN_WARD = catalog.wards.find(w => w.provinceCode === '79' && w.name === 'Phường Phú Nhuận')!;
export async function chooseLocation(page: Page, level: 'city' | 'ward', name: string, scope: Page | Locator = page) {
  const label = level === 'city' ? /^Tỉnh \/ thành phố/ : /^Phường \/ xã/;
  const trigger = scope.getByRole('combobox', { name: label });
  await expect(trigger).toBeEnabled();
  await trigger.click();
  await page.getByRole('textbox', { name: level === 'city' ? /^Tìm tỉnh/ : /^Tìm phường/ }).fill(name);
  await page.getByRole('option', { name, exact: true }).click();
}
