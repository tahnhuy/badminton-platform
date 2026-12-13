import { test, expect, type Page } from '@playwright/test';
import { account, mockAuthApi } from './auth-ui-mocks';

const matchWindow = {
  date: '2030-01-01',
  startTime: '10:00',
  endTime: '11:00',
  durationMinutes: 60,
};

async function mockShell(page: Page) {
  await mockAuthApi(page, { user: account() });
}

function matchDetail(created: boolean) {
  return {
    id: 9, matchType: 'SINGLES', status: created ? 'CONFIRMED' : 'PENDING_COURT',
    scheduledAt: '2030-01-01T03:00:00Z', scheduledEndAt: '2030-01-01T04:00:00Z', bookingDeadlineAt: '2030-01-01T03:00:00Z',
    court: created ? { id: 5, name: 'Sân 03' } : null,
    facility: created ? { id: 1, name: 'CLB Phúc Thịnh', address: '1', ward: null, district: 'Quận 7', city: 'TP.HCM' } : null,
    price: created ? 200000 : null,
    payer: created ? { playerId: 2 } : null,
    booking: created ? { id: 20, status: 'CONFIRMED' } : null,
    players: [
      { playerId: 2, displayName: 'Bạn', skill: null, teamNo: 1, status: 'ACTIVE' },
      { playerId: 3, displayName: 'Minh', skill: null, teamNo: 2, status: 'ACTIVE' },
    ],
    currentPlayers: 2, requiredPlayers: 2, isOwner: true, cancellationReason: null,
    bookingWindow: matchWindow,
    costSharing: created ? {
      totalAmount: 200000, memberCount: 2, shareAmount: 100000,
      members: [
        { playerId: 2, displayName: 'Bạn', amount: 100000, status: 'PAID', isHost: true },
        { playerId: 3, displayName: 'Minh', amount: 100000, status: 'PAID', isHost: false },
      ],
    } : null,
  };
}

const court = {
  id: 5, name: 'Sân 03', description: null, priceFrom: 200000, available: true,
  facility: {
    id: 1, name: 'CLB Phúc Thịnh', address: '1', ward: null, district: 'Quận 7', city: 'TP.HCM',
    phone: '0900000000', openingTime: '06:00:00', closingTime: '22:00:00',
  },
};

for (const width of [390, 1280]) test(`retired group booking ${width}: explains individual payment and never submits a group debit`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 }); await mockShell(page);
  const writes: string[] = [];
  page.on('request', request => { if (request.method() === 'POST' && /\/matches\/9\/booking\//.test(request.url())) writes.push(request.url()); });
  await page.route('**/api/v1/matches/9', route => route.fulfill({ json: { data: matchDetail(false) } }));
  await page.route('**/api/v1/facilities?**', route => route.fulfill({ json: {
    data: [{ facility: court.facility, priceFrom: court.priceFrom, courts: [{ id: court.id, name: court.name, description: court.description, priceFrom: court.priceFrom }] }],
    meta: { page: 1, limit: 9, total: 1, totalPages: 1 },
  } }));
  await page.route('**/api/v1/matches/9/booking/preview?**', route => route.fulfill({ json: { data: {
    court: { id: 5, name: 'Sân 03' }, facility: { id: 1, name: 'CLB Phúc Thịnh' }, bookingWindow: matchWindow,
    totalAmount: 200000, memberCount: 2, shareAmount: 100000, members: [], blockedMembers: [], canBook: false,
  } } }));
  await page.goto('/matchmaking/matches/9/book');
  await page.getByRole('button', { name: 'Chọn sân này' }).click();
  const dialog = page.getByRole('dialog'); await expect(dialog).toContainText('đã ngừng trừ ví cả nhóm');
  await expect(dialog.getByRole('button', { name: 'Xác nhận đặt sân' })).toHaveCount(0);
  await expect(dialog.getByRole('button', { name: /Nhắc.*nạp ví/ })).toHaveCount(0);
  await expect(dialog.getByRole('link', { name: 'Tìm sân để đặt' })).toHaveAttribute('href', '/courts');
  expect(writes).toHaveLength(0);
});

test('historical group booking still displays paid cost shares', async ({ page }) => {
  await mockShell(page);
  await page.route('**/api/v1/matches/9', route => route.fulfill({ json: { data: matchDetail(true) } }));
  await page.goto('/matchmaking/matches/9');
  await expect(page.getByText('Chia đều cho 2 người')).toBeVisible();
});
