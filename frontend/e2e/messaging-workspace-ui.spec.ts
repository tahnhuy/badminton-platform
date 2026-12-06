import { expect, test, type Page } from '@playwright/test';
import { account, mockAuthApi } from './auth-ui-mocks';
import { directConversation, groupConversation } from './messaging-ui-fixtures';
const player = { id: 3, fullName: 'Minh Cầu Lông', avatarUrl: null, isActive: true, skillLevel: { id: 2, code: 'AVERAGE', name: 'Trung bình', rank: 4 } };
async function setup(page: Page, empty = false, keepSocket = false) {
  const sockets = { connections: 0 };
  const queries: URLSearchParams[] = [], commands: { path: string; body: any }[] = [], search: string[] = [];
  await mockAuthApi(page, { user: { ...account(), id: 2 }, handlers: {
    '/api/v1/conversations': r => { queries.push(new URL(r.request().url()).searchParams); return r.fulfill({ json: { data: empty ? [] : [directConversation, groupConversation], meta: { page: 1, limit: 50, total: 2 } } }); },
    '/api/v1/players/search': r => { search.push(new URL(r.request().url()).searchParams.get('q')!); return r.fulfill({ json: { data: [player] } }); },
    '/api/v1/conversations/direct': r => { commands.push({ path: 'direct', body: r.request().postDataJSON() }); return r.fulfill({ json: { data: directConversation } }); },
    '/api/v1/conversations/group': r => { commands.push({ path: 'group', body: r.request().postDataJSON() }); return r.fulfill({ json: { data: groupConversation } }); },
    ...Object.fromEntries([directConversation, groupConversation].flatMap(conv => [[`/api/v1/conversations/${conv.id}`, (r: any) => r.fulfill({ json: { data: conv } })], [`/api/v1/conversations/${conv.id}/messages`, (r: any) => r.fulfill({ json: { data: [], meta: { limit: 30, nextBeforeSeq: null } } })], [`/api/v1/conversations/${conv.id}/sync`, (r: any) => r.fulfill({ json: { data: { messages: [], hasMore: false, changedReactions: [], presence: [], typing: [], nextAfterSeq: 0, nextSinceVersion: 0 } } })]])),
  } });
  if (keepSocket) await page.routeWebSocket('**/api/v1/ws/messaging', () => { sockets.connections++; });
  await page.goto('/messages'); const list = page.getByRole('complementary', { name: 'Danh sách cuộc trò chuyện' }); await expect(list.getByRole('heading', { name: 'Tin nhắn', exact: true })).toBeVisible(); return { queries, commands, search, list, sockets };
}
for (const width of [390, 1280]) test(`workspace list, filters and start dialogs fit ${width}`, async ({ page }) => {
  await page.setViewportSize({ width, height: 950 }); const { list } = await setup(page); await expect(list.getByText('Minh Cầu Lông', { exact: true })).toBeVisible(); await expect(page.getByRole('button', { name: 'Mở khung tin nhắn nhanh' })).toHaveCount(0); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0); await list.getByRole('button', { name: 'Soạn tin nhắn', exact: true }).click(); await page.getByRole('menuitem', { name: 'Chat 1-1', exact: true }).click(); await expect(page.getByRole('dialog', { name: 'Bắt đầu trò chuyện 1-1' })).toBeVisible(); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0); await page.keyboard.press('Escape'); await expect(page.getByRole('dialog')).toHaveCount(0);
});
test('local unread/group/name filtering keeps API order and makes no filter requests', async ({ page }) => {
  const { list, queries } = await setup(page); await expect(list.getByText('Hội Cầu Lông Quận 7')).toBeVisible(); const before = queries.length; await list.getByRole('radio', { name: 'Chưa đọc', exact: true }).click(); await expect(list.getByText('Hội Cầu Lông Quận 7')).toHaveCount(0); await expect(list.getByText('Minh Cầu Lông', { exact: true })).toBeVisible(); await list.getByRole('radio', { name: 'Nhóm chat', exact: true }).click(); await expect(list.getByText('Minh Cầu Lông', { exact: true })).toHaveCount(0); await list.getByPlaceholder('Tìm cuộc trò chuyện...').fill('  QUẬN 7  '); await expect(list.getByText('Hội Cầu Lông Quận 7')).toBeVisible(); expect(queries.length).toBe(before); expect(Object.fromEntries(queries[0])).toEqual({ page: '1', limit: '50' });
});
test('direct search keeps raw query and opening payload/navigation', async ({ page }) => {
  const { list, commands, search } = await setup(page); await list.getByRole('button', { name: 'Soạn tin nhắn', exact: true }).click(); await page.getByRole('menuitem', { name: 'Chat 1-1', exact: true }).click(); await page.getByRole('dialog').getByPlaceholder('Tìm người chơi theo tên...').fill('  Minh  '); await expect.poll(() => search.at(-1)).toBe('  Minh  '); await page.getByRole('dialog').getByRole('button', { name: 'Nhắn tin', exact: true }).click(); await expect(page).toHaveURL('/messages/101'); expect(commands).toEqual([{ path: 'direct', body: { playerId: 3 } }]);
});
test('group creation keeps required selection, trimmed title and selected member IDs', async ({ page }) => {
  const { list, commands } = await setup(page); await list.getByRole('button', { name: 'Soạn tin nhắn', exact: true }).click(); await page.getByRole('menuitem', { name: 'Tạo nhóm', exact: true }).click(); const d = page.getByRole('dialog'); await d.getByRole('button', { name: 'Tạo nhóm chat', exact: true }).click(); await expect(d.getByRole('alert')).toContainText('ít nhất 1 thành viên'); expect(commands).toEqual([]); await d.getByLabel('Tên nhóm').fill('  Nhóm mới  '); await d.getByRole('checkbox', { name: /Minh/ }).check(); await d.getByRole('button', { name: 'Tạo nhóm chat', exact: true }).click(); await expect(page).toHaveURL('/messages/202'); expect(commands).toEqual([{ path: 'group', body: { title: 'Nhóm mới', memberIds: [3] } }]);
});
test('empty list keeps both start actions and blocks destination', async ({ page }) => { const { list } = await setup(page, true); await expect(list).toContainText('Chưa có cuộc trò chuyện nào'); await list.getByRole('button', { name: 'Soạn tin nhắn', exact: true }).click(); await expect(page.getByRole('menuitem', { name: 'Danh sách chặn' })).toHaveAttribute('href', '/settings/blocks'); await expect(page.getByRole('menuitem', { name: 'Tạo nhóm', exact: true })).toBeEnabled(); await expect(page.getByRole('menuitem', { name: 'Chat 1-1', exact: true })).toBeEnabled(); });

for (const width of [390, 1280]) test(`switching conversations preserves the workspace without a page transition at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 950 });
  const { list, queries, sockets } = await setup(page, false, true);
  await expect(list.getByText('Hội Cầu Lông Quận 7', { exact: true })).toBeVisible();
  await expect.poll(() => sockets.connections).toBeGreaterThan(0);
  const connectionCount = sockets.connections;
  const listRequests = queries.length;
  const documents: string[] = [];
  page.on('request', request => { if (request.resourceType() === 'document') documents.push(request.url()); });
  await list.getByPlaceholder('Tìm cuộc trò chuyện...').fill('Cầu Lông');
  await list.evaluate(element => element.setAttribute('data-mount-marker', 'original-inbox'));
  await page.evaluate(() => {
    const main = document.querySelector('#main-content');
    const wrapper = main?.firstElementChild;
    main?.setAttribute('data-route-animations', '0');
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (frames, options) {
      if (this === wrapper) main?.setAttribute('data-route-animations', String(Number(main.getAttribute('data-route-animations')) + 1));
      return animate.call(this, frames, options);
    };
  });
  const room = page.getByRole('region', { name: 'Nội dung cuộc trò chuyện' });
  await list.getByRole('button', { name: /Minh Cầu Lông/ }).click();
  await expect(room.locator('header').getByText('Minh Cầu Lông', { exact: true })).toBeVisible();
  if (width === 390) await room.getByRole('button', { name: 'Quay lại danh sách', exact: true }).click();
  await list.getByRole('button', { name: /Hội Cầu Lông Quận 7/ }).click();
  await expect(room.locator('header').getByText('Hội Cầu Lông Quận 7', { exact: true })).toBeVisible();
  await page.goBack();
  if (width === 390) await page.goBack();
  await expect(page).toHaveURL('/messages/101');
  await expect(room.locator('header').getByText('Minh Cầu Lông', { exact: true })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL('/messages');
  await expect(list).toBeVisible();
  await expect(list).toHaveAttribute('data-mount-marker', 'original-inbox');
  await expect(list.getByPlaceholder('Tìm cuộc trò chuyện...')).toHaveValue('Cầu Lông');
  expect(queries.length).toBe(listRequests);
  expect(sockets.connections).toBe(connectionCount);
  expect(documents).toEqual([]);
  await expect(page.locator('#main-content')).toHaveAttribute('data-route-animations', '0');

  // Leaving the workspace still uses the usual transition for a different page.
  await page.setViewportSize({ width: 1280, height: 950 });
  await page.getByRole('navigation', { name: 'Điều hướng chính' }).getByRole('link', { name: 'Sân cầu lông', exact: true }).click();
  await expect(page).toHaveURL('/courts');
  await expect(page.locator('#main-content')).toHaveAttribute('data-route-animations', '1');
});
