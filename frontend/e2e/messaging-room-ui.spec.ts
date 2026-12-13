import { expect, test, type Page } from '@playwright/test';
import { account, mockAuthApi } from './auth-ui-mocks';
import { directConversation, groupConversation } from './messaging-ui-fixtures';
const own = { id: 502, conversationId: 101, seq: 2, senderId: 2, senderName: 'Bạn', senderAvatarUrl: null, parentId: null, parentMessage: null, body: 'Tin của tôi', clientMessageId: 'own-uuid', reactionVersion: 0, editedAt: null, deletedAt: null, deletedByUserId: null, attachments: [] as any[], reactions: [] as any[], createdAt: '2026-11-01T08:05:00Z' };
const other = { ...own, id: 501, seq: 1, senderId: 3, senderName: 'Minh Cầu Lông', body: 'Lời chào của bạn' };
async function setup(page: Page, options: { group?: boolean; locked?: boolean; media?: boolean; older?: boolean; owner?: boolean; system?: boolean } = {}) {
  let conv: any = options.group ? { ...groupConversation, id: 101, createdBy: 2 } : { ...directConversation };
  if (options.owner === false) conv = { ...conv, createdBy: 3 };
  if (options.system) conv = { ...conv, systemKind: 'TOURNAMENT' };
  if (options.locked) conv = { ...conv, canSend: false, sendDisabledReason: 'MESSAGING_GROUP_LOCKED' };
  let messages = [{ ...other }, { ...own }];
  if (options.media) messages[0] = { ...other, attachments: [{ id: 1, mediaId: 1, kind: 'IMAGE', mimeType: 'image/png', byteSize: 20, originalName: 'a.png', position: 0, url: '/images/avatar_player1-56586a.png' }, { id: 2, mediaId: 2, kind: 'FILE', mimeType: 'text/plain', byteSize: 2048, originalName: 'note.txt', position: 1, url: '/note.txt' }] };
  const writes: { path: string; method: string; body: any }[] = [], reads: string[] = [];
  await mockAuthApi(page, { user: { ...account(), id: 2 } });
  await page.route('**/api/v1/**', route => {
    const r = route.request(), path = new URL(r.url()).pathname;
    if (!path.startsWith('/api/v1/conversations') && !path.startsWith('/api/v1/messages') && path !== '/api/v1/players/search' && path !== '/api/v1/blocks') return route.fallback();
    if (r.method() !== 'GET') {
      const body = r.postData() && r.headers()['content-type']?.includes('application/json') ? r.postDataJSON() : r.postData(); writes.push({ path, method: r.method(), body });
      if (path === '/api/v1/conversations/101/messages') { const msg = { ...own, id: 503, seq: 3, body: body.text, parentId: body.parentId ?? null, clientMessageId: body.clientMessageId }; messages.push(msg); return route.fulfill({ json: { data: msg } }); }
      if (path === '/api/v1/messages/502' && r.method() === 'PUT') { messages[1] = { ...messages[1], body: body.text, editedAt: '2026-11-01T09:00:00Z' }; return route.fulfill({ json: { data: messages[1] } }); }
      if (path === '/api/v1/messages/502' && r.method() === 'DELETE') { messages[1] = { ...messages[1], body: null as any, deletedAt: '2026-11-01T09:00:00Z', deletedByUserId: 2 }; return route.fulfill({ json: { data: messages[1] } }); }
      if (path.endsWith('/hide')) return route.fulfill({ status: 204 });
      if (path.endsWith('/reaction')) return route.fulfill({ json: { data: { messageId: 501, conversationId: 101, seq: 1, reactionVersion: 1, reactions: r.method() === 'DELETE' ? [] : [{ type: body.type, count: 1, reactedByMe: true }] } } });
      if (path === '/api/v1/conversations/101' && r.method() === 'PATCH') { conv = { ...conv, ...body }; return route.fulfill({ json: { data: conv } }); }
      return route.fulfill({ json: { data: conv } });
    }
    reads.push(r.url());
    if (path === '/api/v1/conversations/unread-summary') return route.fulfill({ json: { data: { totalUnread: 1 } } });
    if (path === '/api/v1/conversations') return route.fulfill({ json: { data: [conv], meta: { page: 1, limit: 50, total: 1 } } });
    if (path.endsWith('/sync')) return route.fulfill({ json: { data: { messages: [], hasMore: false, changedReactions: [], presence: [], typing: [], nextAfterSeq: 2, nextSinceVersion: 2 } } });
    if (path.endsWith('/messages')) return route.fulfill({ json: { data: r.url().includes('beforeSeq=') ? [{ ...other, id: 500, seq: 0, body: 'Tin cũ hơn' }] : messages, meta: { nextBeforeSeq: options.older && !r.url().includes('beforeSeq=') ? 1 : null, limit: 30 } } });
    if (path === '/api/v1/players/search') return route.fulfill({ json: { data: [{ id: 4, fullName: 'Người mới', isActive: true, skillLevel: null }] } });
    return route.fulfill({ json: { data: conv } });
  }); await page.goto('/messages/101'); await expect(page.locator('#msg-item-501')).toContainText('Lời chào của bạn'); return { writes, reads };
}
async function menu(page: Page, id = 502) {
  const trigger = page.locator(`#msg-item-${id}`).getByRole('button', { name: 'Tùy chọn tin nhắn', exact: true });
  // Opening by keyboard avoids pointer-up selecting an item as the menu mounts.
  await trigger.focus();
  const mobile = await page.evaluate(() => matchMedia('(max-width: 640px)').matches);
  await trigger.press(mobile ? 'Enter' : 'ArrowDown');
  if (mobile) await expect(page.getByRole('dialog', { name: 'Thao tác tin nhắn' })).toBeVisible();
  else await expect(page.getByRole('menu')).toBeVisible();
}
for (const width of [320, 390, 1280]) test(`room, composer and image viewer fit ${width}`, async ({ page }) => { await page.setViewportSize({ width, height: 950 }); await setup(page, { media: true }); await expect(page.getByRole('textbox', { name: 'Nội dung tin nhắn' })).toBeVisible(); const composer = await page.locator('form').boundingBox(); expect(composer!.y + composer!.height).toBeLessThanOrEqual(950); if (width <= 390) { const input = await page.getByRole('textbox', { name: 'Nội dung tin nhắn' }).boundingBox(); const send = await page.getByRole('button', { name: 'Gửi', exact: true }).boundingBox(); await expect(page.locator('[data-app-bottom-nav]')).toBeHidden(); expect(input!.width).toBeGreaterThanOrEqual(width === 320 ? 150 : 180); expect(send!.y + send!.height).toBeLessThanOrEqual(950); expect(Math.abs(input!.y - send!.y)).toBeLessThan(3); expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBeLessThanOrEqual(1); } expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0); await page.getByRole('button', { name: 'Xem ảnh đính kèm', exact: true }).click(); const viewer = page.getByRole('dialog', { name: 'Xem ảnh phóng to' }); await expect(viewer).toBeVisible(); await viewer.getByRole('button', { name: 'Phóng to', exact: true }).click(); await expect(viewer.getByRole('button', { name: '125%', exact: true })).toBeVisible(); await page.keyboard.press('Escape'); await expect(viewer).toHaveCount(0); await expect(page.getByRole('link', { name: /note.txt/ })).toHaveAttribute('download', 'note.txt'); });
test('reply, edit, recall and hide retain payloads and action ownership', async ({ page }) => {
  const { writes } = await setup(page); await menu(page, 501); await expect(page.getByRole('menuitem', { name: 'Chỉnh sửa', exact: true })).toHaveCount(0); await expect(page.getByRole('menuitem', { name: 'Thu hồi', exact: true })).toHaveCount(0); await page.keyboard.press('Escape');
  await page.locator('#msg-item-501').hover(); await page.locator('#msg-item-501').getByRole('button', { name: 'Trả lời tin nhắn', exact: true }).click(); await page.getByRole('textbox', { name: 'Nội dung tin nhắn' }).fill('Trả lời mới'); await page.getByRole('button', { name: 'Gửi', exact: true }).click(); await expect.poll(() => writes.find(w => w.path.endsWith('/messages'))?.body).toMatchObject({ text: 'Trả lời mới', parentId: 501, clientMessageId: expect.any(String) });
  await menu(page); await page.getByRole('menuitem', { name: 'Chỉnh sửa', exact: true }).click(); await page.getByRole('textbox', { name: 'Nội dung tin nhắn' }).fill('Đã sửa'); await page.getByRole('button', { name: 'Lưu', exact: true }).click(); await expect.poll(() => writes.find(w => w.method === 'PUT' && w.path === '/api/v1/messages/502')).toEqual({ path: '/api/v1/messages/502', method: 'PUT', body: { text: 'Đã sửa' } });
  // The recorded PUT precedes the response and React's layout update.
  await expect(page.locator('#msg-item-502')).toContainText('Đã sửa');
  await expect(page.getByRole('textbox', { name: 'Nội dung tin nhắn' })).toHaveValue('');
  await menu(page); await page.getByRole('menuitem', { name: 'Thu hồi', exact: true }).click(); await expect(page.locator('#msg-item-502')).toContainText('Tin nhắn đã được thu hồi'); await menu(page); await page.getByRole('menuitem', { name: 'Ẩn ở phía tôi', exact: true }).click(); await expect(page.locator('#msg-item-502')).toHaveCount(0);
});
test('reaction toggles existing own reaction without changing endpoints', async ({ page }) => { const { writes } = await setup(page); const row = page.locator('#msg-item-501'); await row.hover(); await row.getByRole('button', { name: 'Bày tỏ cảm xúc', exact: true }).click(); await page.getByRole('dialog', { name: 'Bày tỏ cảm xúc', exact: true }).getByRole('button', { name: 'Thích', exact: true }).click(); await expect(row.getByRole('button', { name: '👍 1', exact: true })).toBeVisible(); await row.getByRole('button', { name: '👍 1', exact: true }).click(); await expect.poll(() => writes.filter(w => w.path.endsWith('/reaction')).map(w => [w.method, w.body])).toEqual([['PUT', { type: 'LIKE' }], ['DELETE', null]]); });
test('composer tools never submit; shift-enter and escape preserve draft controls', async ({ page }) => { const { writes } = await setup(page); const text = page.getByRole('textbox', { name: 'Nội dung tin nhắn' }); await text.fill('Bản nháp'); await page.getByRole('button', { name: 'Chèn biểu tượng cảm xúc', exact: true }).click(); await page.getByRole('dialog', { name: 'Chọn biểu tượng cảm xúc' }).getByRole('button', { name: '🏸', exact: true }).click(); await expect(text).toHaveValue('Bản nháp🏸'); expect(writes.filter(w => w.path.endsWith('/messages'))).toEqual([]); await text.press('Shift+Enter'); await expect(text).toHaveValue('Bản nháp🏸\n'); await menu(page); await page.getByRole('menuitem', { name: 'Chỉnh sửa', exact: true }).click(); await text.press('Escape'); await expect(text).toHaveValue(''); await text.fill('x'.repeat(2001)); await expect(page.getByRole('button', { name: 'Gửi', exact: true })).toBeDisabled(); });
test('locked room keeps history and removes composer, editing and reactions', async ({ page }) => { await setup(page, { group: true, locked: true }); await expect(page.getByRole('textbox', { name: 'Nội dung tin nhắn' })).toHaveCount(0); await expect(page.getByText('Nhóm đang khóa gửi tin', { exact: false })).toBeVisible(); await menu(page); await expect(page.getByRole('menuitem', { name: 'Chỉnh sửa', exact: true })).toHaveCount(0); await expect(page.getByRole('menuitem', { name: 'Thu hồi', exact: true })).toBeVisible(); });
test('history loads the prior cursor and retains both old and current messages', async ({ page }) => { const { reads } = await setup(page, { older: true }); await page.getByRole('button', { name: 'Tải tin nhắn cũ hơn', exact: true }).click(); await expect(page.getByText('Tin cũ hơn', { exact: true })).toBeVisible(); await expect(page.locator('#msg-item-502')).toBeVisible(); expect(reads.some(url => url.includes('limit=30&beforeSeq=1'))).toBe(true); });
test('group owner settings keep rename, lock and add-member commands', async ({ page }) => { const { writes } = await setup(page, { group: true }); await page.getByRole('button', { name: 'Cài đặt cuộc trò chuyện', exact: true }).click(); const panel = page.getByRole('dialog', { name: 'Thông tin hội thoại' }); await panel.getByLabel('Tên nhóm', { exact: true }).fill('  Tên mới  '); await panel.getByRole('button', { name: 'Lưu tên', exact: true }).click(); await expect.poll(() => writes.find(w => w.method === 'PATCH')?.body).toEqual({ title: 'Tên mới' }); await panel.getByRole('button', { name: 'Khóa gửi tin', exact: true }).click(); await expect.poll(() => writes.filter(w => w.method === 'PATCH').at(-1)?.body).toEqual({ isLocked: true }); await panel.getByRole('button', { name: '+ Thêm', exact: true }).click(); const d = page.getByRole('dialog', { name: 'Thêm thành viên vào nhóm' }); await d.getByRole('checkbox', { name: 'Người mới', exact: true }).check(); await d.getByRole('button', { name: 'Thêm đã chọn (1)', exact: true }).click(); await expect.poll(() => writes.find(w => w.path.endsWith('/members'))?.body).toEqual({ memberIds: [4] }); });

test('group dissolution retains its two-step confirmation and callback navigation', async ({ page }) => {
  const { writes } = await setup(page, { group: true }); await page.getByRole('button', { name: 'Cài đặt cuộc trò chuyện', exact: true }).click(); const panel = page.getByRole('dialog', { name: 'Thông tin hội thoại' }); await panel.getByRole('button', { name: 'Giải tán nhóm chat', exact: true }).click(); expect(writes.some(w => w.path.endsWith('/dissolve'))).toBe(false); await panel.getByRole('button', { name: 'Hủy', exact: true }).click(); await expect(panel.getByRole('button', { name: 'Giải tán nhóm chat', exact: true })).toBeVisible(); await panel.getByRole('button', { name: 'Giải tán nhóm chat', exact: true }).click(); await panel.getByRole('button', { name: 'Xác nhận giải tán', exact: true }).click(); await expect.poll(() => writes.filter(w => w.path.endsWith('/dissolve')).map(w => [w.method, w.body])).toEqual([['POST', null]]); await expect(page).toHaveURL('/messages');
});


test('phone message menu retains reply and reaction without an action row', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 }); const { writes } = await setup(page);
  const row = page.locator('#msg-item-501');
  await expect(row.getByRole('button', { name: 'Trả lời tin nhắn', exact: true })).toHaveCount(0);
  await expect(row.getByRole('button', { name: 'Bày tỏ cảm xúc', exact: true })).toHaveCount(0);
  const bubble = await row.getByText('Lời chào của bạn', { exact: true }).boundingBox();
  const more = await row.getByRole('button', { name: 'Tùy chọn tin nhắn' }).boundingBox();
  expect(more!.y).toBeLessThan(bubble!.y + bubble!.height + 20);
  await menu(page, 501); await page.getByRole('dialog', { name: 'Thao tác tin nhắn' }).getByRole('button', { name: 'Trả lời tin nhắn', exact: true }).click();
  await expect(page.locator('form')).toContainText('Đang trả lời');
  await menu(page, 501); await page.getByRole('dialog', { name: 'Thao tác tin nhắn' }).getByRole('button', { name: 'Thích', exact: true }).click();
  await expect.poll(() => writes.find(w => w.path.endsWith('/reaction'))?.body).toEqual({ type: 'LIKE' });
});

test('attachment menu selects real File objects without submitting and preserves preview after close', async ({ page }) => {
  const { writes } = await setup(page);
  await page.getByRole('button', { name: 'Thêm ảnh, video hoặc tệp' }).click();
  const attachments = page.getByRole('dialog', { name: 'Đính kèm', exact: true });
  await attachments.locator('input[type=file][accept*=pdf]').setInputFiles({ name: 'lich-danh.txt', mimeType: 'text/plain', buffer: Buffer.from('18:00') });
  await page.keyboard.press('Escape');
  await expect(page.locator('form')).toContainText('lich-danh.txt');
  expect(writes.filter(w => w.path.endsWith('/messages'))).toEqual([]);
  await page.getByRole('button', { name: 'Xóa đính kèm' }).click();
  await expect(page.locator('form')).not.toContainText('lich-danh.txt');
});

for (const action of ['leave', 'block'] as const) test(`${action} requires confirmation and cancel makes no request`, async ({ page }) => {
  const { writes } = await setup(page, action === 'leave' ? { group: true, owner: false } : {});
  await page.getByRole('button', { name: 'Tùy chọn & Thành viên' }).click();
  const panel = page.getByRole('dialog', { name: 'Thông tin hội thoại' });
  const path = action === 'leave' ? '/api/v1/conversations/101/leave' : '/api/v1/blocks';
  await panel.getByRole('button', { name: action === 'leave' ? 'Rời khỏi nhóm' : 'Chặn người chơi này', exact: true }).click();
  expect(writes.some(w => w.path === path)).toBe(false);
  await panel.getByRole('button', { name: 'Hủy', exact: true }).click();
  expect(writes.some(w => w.path === path)).toBe(false);
  await panel.getByRole('button', { name: action === 'leave' ? 'Rời khỏi nhóm' : 'Chặn người chơi này', exact: true }).click();
  await panel.getByRole('button', { name: action === 'leave' ? 'Xác nhận rời nhóm' : 'Xác nhận chặn', exact: true }).click();
  await expect.poll(() => writes.filter(w => w.path === path).length).toBe(1);
  if (action === 'leave') await expect(page).toHaveURL('/messages');
});

test('system group info keeps history, hides management and restores focus on Escape', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 600 }); await setup(page, { group: true, system: true });
  const trigger = page.getByRole('button', { name: 'Tùy chọn & Thành viên' }); await trigger.click();
  const panel = page.getByRole('dialog', { name: 'Thông tin hội thoại' });
  await expect(panel).toContainText('do hệ thống quản lý');
  await expect(panel.getByRole('button', { name: '+ Thêm', exact: true })).toHaveCount(0);
  await expect(panel.getByRole('button', { name: /Rời khỏi|Giải tán|Khóa gửi/ })).toHaveCount(0);
  await page.keyboard.press('Escape'); await expect(panel).toHaveCount(0); await expect(trigger).toBeFocused();
  await expect(page.locator('#msg-item-501')).toBeVisible();
});


test('composer follows the visible keyboard viewport without changing draft or sending', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 }); const { writes } = await setup(page);
  const text = page.getByRole('textbox', { name: 'Nội dung tin nhắn' }); await text.fill('Giữ bản nháp');
  await page.evaluate(() => { Object.defineProperty(window.visualViewport!, 'height', { configurable: true, value: 480 }); window.visualViewport!.dispatchEvent(new Event('resize')); });
  await expect.poll(async () => { const box = await text.boundingBox(); return box!.y + box!.height; }).toBeLessThanOrEqual(480);
  await expect(text).toHaveValue('Giữ bản nháp'); expect(writes.filter(w => w.path.endsWith('/messages'))).toEqual([]);
  await page.evaluate(() => { delete (window.visualViewport as any).height; window.visualViewport!.dispatchEvent(new Event('resize')); });
  await expect(text).toHaveValue('Giữ bản nháp');
});

test('header and composer stay visible across viewport resizing and document scroll attempts', async ({ page }) => {
  await setup(page, { group: true });
  const input = page.getByRole('textbox', { name: 'Nội dung tin nhắn' });
  await input.fill('Bản nháp khi đổi kích thước');
  for (const size of [{ width: 390, height: 844 }, { width: 700, height: 500 }, { width: 1280, height: 420 }, { width: 390, height: 480 }, { width: 1280, height: 900 }]) {
    await page.setViewportSize(size);
    await input.focus();
    await page.evaluate(() => window.scrollTo(0, 1000));
    await expect.poll(async () => {
      const top = await page.locator('[data-app-header]').boundingBox();
      const room = await page.getByRole('button', { name: 'Tùy chọn & Thành viên', exact: true }).boundingBox();
      const bottom = await input.boundingBox();
      return !!top && !!room && !!bottom && top.y >= 0 && room.y >= top.y + top.height && bottom.y + bottom.height <= size.height;
    }).toBe(true);
    await expect(input).toHaveValue('Bản nháp khi đổi kích thước');
    if (size.height === 480 || size.height === 900) await page.screenshot({ path: `/tmp/chat-responsive-${size.width}.png` });
    expect(await page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight)).toBe(true);
  }
});

test('responsive zoom clears stale viewport height and keeps the composer after shrinking', async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 900 });
  await setup(page, { group: true });
  const input = page.getByRole('textbox', { name: 'Nội dung tin nhắn' });
  await input.fill('Giữ ô nhập khi thu nhỏ');
  await page.evaluate(() => Object.defineProperty(window.visualViewport!, 'scale', { configurable: true, value: 0.75 }));
  await page.setViewportSize({ width: 390, height: 480 });
  await page.evaluate(() => window.visualViewport!.dispatchEvent(new Event('resize')));
  await expect.poll(async () => { const box = await input.boundingBox(); return box!.y + box!.height; }).toBeLessThanOrEqual(480);
  await expect(input).toHaveValue('Giữ ô nhập khi thu nhỏ');
  await expect(input).toBeInViewport({ ratio: 1 });
  await page.screenshot({ path: '/tmp/chat-responsive-zoom-390.png' });
});
