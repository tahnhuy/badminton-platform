import { expect, test, type Page } from '@playwright/test';
import { account, mockAuthApi } from './auth-ui-mocks';
import { directConversation, groupConversation } from './messaging-ui-fixtures';
async function setup(page: Page, width = 1280) {
  await page.setViewportSize({ width, height: 950 }); const queries: URLSearchParams[] = [], commands: any[] = [];
  await mockAuthApi(page, { user: { ...account(), id: 2 }, handlers: {
    '/api/v1/conversations/unread-summary': r => r.fulfill({ json: { data: { totalUnread: 123 } } }),
    '/api/v1/conversations': r => { queries.push(new URL(r.request().url()).searchParams); return r.fulfill({ json: { data: [directConversation, groupConversation], meta: { page: 1, limit: 30, total: 2 } } }); },
    '/api/v1/players/search': r => r.fulfill({ json: { data: [directConversation.counterpart] } }),
    '/api/v1/conversations/direct': r => { commands.push(r.request().postDataJSON()); return r.fulfill({ json: { data: directConversation } }); },
    '/api/v1/conversations/101': r => r.fulfill({ json: { data: directConversation } }),
    '/api/v1/conversations/101/messages': r => r.fulfill({ json: { data: [], meta: { limit: 30, nextBeforeSeq: null } } }),
    '/api/v1/conversations/101/sync': r => r.fulfill({ json: { data: { messages: [], hasMore: false, changedReactions: [], presence: [], typing: [], nextAfterSeq: 2, nextSinceVersion: 2 } } }),
  } }); await page.goto('/feed'); const bubble = page.getByRole('button', { name: 'Mở khung tin nhắn nhanh' }); await expect(bubble).toBeVisible(); return { queries, commands, bubble };
}
for (const width of [1280]) test(`dock list, compact room and start dialog fit ${width}`, async ({ page }) => {
  const { bubble } = await setup(page, width); await expect(bubble).toContainText('99+'); if (width === 390) { const nav = await page.locator('[data-app-bottom-nav]').boundingBox(); await expect.poll(async () => { const b = await bubble.boundingBox(); return b!.y + b!.height; }).toBeLessThanOrEqual(nav!.y - 15); }
  await bubble.click(); const dock = page.getByRole('complementary', { name: 'Khung tin nhắn nhanh' }); await expect(dock).toBeVisible(); await dock.getByRole('button', { name: /Minh Cầu Lông/ }).click(); await expect(dock.getByRole('textbox', { name: 'Nội dung tin nhắn' })).toBeVisible(); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0); await dock.getByRole('button', { name: 'Quay lại danh sách', exact: true }).click(); await dock.getByRole('button', { name: 'Soạn tin nhắn', exact: true }).click(); await page.getByRole('menuitem', { name: 'Chat 1-1', exact: true }).click(); await expect(page.getByRole('dialog', { name: 'Bắt đầu trò chuyện 1-1' })).toBeVisible(); await page.keyboard.press('Escape'); await dock.getByRole('button', { name: 'Thu gọn thành bong bóng chat', exact: true }).click(); await expect(bubble).toBeVisible();
});
test('dock local filtering retains request limit and room expansion destination', async ({ page }) => {
  const { bubble, queries } = await setup(page); await bubble.click(); const dock = page.getByRole('complementary', { name: 'Khung tin nhắn nhanh' }); await expect(dock.getByText('Hội Cầu Lông Quận 7')).toBeVisible(); const before = queries.length; await dock.getByRole('radio', { name: 'Chưa đọc', exact: true }).click(); await expect(dock.getByText('Hội Cầu Lông Quận 7')).toHaveCount(0); await dock.getByPlaceholder('Tìm cuộc trò chuyện...').fill('  MINH  '); await expect(dock.getByText('Minh Cầu Lông', { exact: true })).toBeVisible(); expect(queries.length).toBe(before); expect(queries[0].get('limit')).toBe('30'); await dock.getByRole('button', { name: /Minh Cầu Lông/ }).click(); await dock.getByRole('button', { name: 'Mở trong trang Tin nhắn đầy đủ', exact: true }).click(); await expect(page).toHaveURL('/messages/101'); await expect(bubble).toHaveCount(0);
});
test('drag persists the same storage key and does not open the dock', async ({ page }) => {
  const { bubble } = await setup(page); const box = await bubble.boundingBox(), before = parseFloat(await bubble.evaluate(el => getComputedStyle(el).bottom)); await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2); await page.mouse.down(); await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2 - 100, { steps: 8 }); await page.mouse.up(); await expect(page.getByRole('complementary', { name: 'Khung tin nhắn nhanh' })).toHaveCount(0); const stored = await page.evaluate(() => localStorage.getItem('badminton_chat_bubble_bottom_offset')); expect(Number(stored)).toBeGreaterThan(before); await page.reload(); await expect.poll(() => bubble.evaluate(el => parseFloat(getComputedStyle(el).bottom))).toBe(Number(stored));
});
test('close retains its 165ms state lifetime', async ({ page }) => { const { bubble } = await setup(page); await bubble.click(); const dock = page.getByRole('complementary', { name: 'Khung tin nhắn nhanh' }); await expect(dock).toBeVisible(); await page.clock.install(); await page.clock.pauseAt(new Date(Date.now() + 1000)); await dock.getByRole('button', { name: 'Thu gọn thành bong bóng chat', exact: true }).evaluate((button: HTMLButtonElement) => button.click()); await page.clock.runFor(164); await expect(dock).toHaveCount(1); await page.clock.runFor(1); await expect(dock).toHaveCount(0); });
test('direct start keeps payload and opens the compact room in place', async ({ page }) => { const { bubble, commands } = await setup(page); await bubble.click(); await page.getByRole('complementary', { name: 'Khung tin nhắn nhanh' }).getByRole('button', { name: 'Soạn tin nhắn', exact: true }).click(); await page.getByRole('menuitem', { name: 'Chat 1-1', exact: true }).click(); await page.getByRole('dialog').getByRole('button', { name: 'Nhắn tin', exact: true }).click(); await expect(page.getByRole('complementary', { name: 'Khung tin nhắn nhanh' }).getByRole('textbox', { name: 'Nội dung tin nhắn' })).toBeVisible(); expect(commands).toEqual([{ playerId: 3 }]); await expect(page).toHaveURL('/feed'); });

test('phone bubble opens the full inbox, then room back restores primary navigation', async ({ page }) => {
  const { bubble } = await setup(page, 390);
  const nav = page.locator('[data-app-bottom-nav]');
  const box = await nav.boundingBox();
  await expect.poll(async () => { const b = await bubble.boundingBox(); return b!.y + b!.height; }).toBeLessThanOrEqual(box!.y - 15);
  await bubble.click(); await expect(page).toHaveURL('/messages');
  await expect(page.getByRole('complementary', { name: 'Khung tin nhắn nhanh' })).toHaveCount(0);
  await expect(nav).toBeVisible();
  await page.getByRole('complementary', { name: 'Danh sách cuộc trò chuyện' }).getByRole('button', { name: /Minh Cầu Lông/ }).click();
  await expect(page).toHaveURL('/messages/101'); await expect(nav).toBeHidden();
  await expect(page.getByRole('textbox', { name: 'Nội dung tin nhắn' })).toBeVisible();
  await page.getByRole('button', { name: 'Quay lại danh sách', exact: true }).click();
  await expect(page).toHaveURL('/messages'); await expect(nav).toBeVisible();
});
