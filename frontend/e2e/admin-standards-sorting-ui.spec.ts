import { expect, test } from '@playwright/test';
import { account, mockAuthApi } from './auth-ui-mocks';
import { expectAdminColumnSorting } from './admin-table-sorting-helpers';
for (const width of [390, 1280]) test(`standard claim data columns support server sorting at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 950 });
  const queries: URLSearchParams[] = [];
  await mockAuthApi(page, { user: account('ADMIN'), handlers: {
    '/api/v1/admin/standards/claims': route => {
      queries.push(new URL(route.request().url()).searchParams);
      return route.fulfill({ json: { data: [{ id: 1, facilityName: 'CLB Alpha', courtName: 'Sân 01', standardName: 'BWF', surfaceBrand: 'Yonex', surfaceModel: 'AC', issuer: 'BWF', referenceNo: '123', issuedAt: '2026-01-01', expiresAt: null, status: 'PENDING', evidenceMediaIds: [], rejectionReason: null }], meta: { page: 1, limit: 20, total: 1, totalPages: 1 } } });
    },
  } });
  await page.goto('/admin/standards');
  await expectAdminColumnSorting(page, ['facility', 'standard', 'surface', 'issuer', 'validity', 'status', 'evidence', 'reason'], () => queries.at(-1));
  expect(queries.at(-1)?.get('status')).toBe('PENDING');
});
