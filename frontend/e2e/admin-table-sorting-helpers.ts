import { expect, type Page } from '@playwright/test';
/** Each data header sends its own server column; action and selection columns remain inert. */
export async function expectAdminColumnSorting(page: Page, keys: string[], query: () => URLSearchParams | undefined, resetUsesCache = false) {
  const headers = page.getByRole('columnheader').filter({ has: page.getByRole('button', { name: /^Sắp xếp theo / }) });
  await expect(headers).toHaveCount(keys.length);
  for (const [index, key] of keys.entries()) {
    await headers.nth(index).getByRole('button').click();
    await expect.poll(() => query()?.get('sortBy')).toBe(key);
    await expect.poll(() => query()?.get('sortDirection')).toBe('asc');
    await expect.poll(() => query()?.get('page')).toBe('1');
    await expect(headers.nth(index)).toHaveAttribute('aria-sort', 'ascending');
  }
  await headers.last().getByRole('button').click();
  await expect.poll(() => query()?.get('sortDirection')).toBe('desc');
  await expect(headers.last()).toHaveAttribute('aria-sort', 'descending');
  await expect(headers.last().getByRole('button')).toHaveAttribute('title', 'Bỏ sắp xếp');
  await headers.last().getByRole('button').click();
  // React Query may restore its cached default result without a new request.
  if (!resetUsesCache) {
    await expect.poll(() => query()?.has('sortBy')).toBe(false);
    await expect.poll(() => query()?.has('sortDirection')).toBe(false);
  }
  await expect(headers.last()).toHaveAttribute('aria-sort', 'none');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
}
