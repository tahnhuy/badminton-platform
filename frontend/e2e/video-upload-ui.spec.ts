import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { account, mockAuthApi } from './auth-ui-mocks';
import { multipartParts } from './multipart-helpers';
import type { ConfigItem } from '../src/features/admin/configs/types/config';

const clip = fileURLToPath(new URL('./fixtures/short-video.mp4', import.meta.url));
const unsupportedCodecClip = readFileSync(clip);
unsupportedCodecClip.write('hvc1', unsupportedCodecClip.lastIndexOf('avc1'), 'ascii');
const empty = { data: [], meta: { page: 1, limit: 10, total: 0, totalPages: 0 } };
for (const width of [390, 1280]) test(`video composer ${width}: shared limits, preview, video-only submission and stable retry`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  const writes: ReturnType<typeof multipartParts>[] = [];
  await mockAuthApi(page, { user: account(), handlers: {
    '/api/v1/posts': route => {
      if (route.request().method() === 'GET') return route.fulfill({ json: empty });
      writes.push(multipartParts(route.request())); return route.fulfill({ status: 503, json: { error: { code: 'MEDIA_VIDEO_BUSY', message: 'Thử lại' } } });
    },
  } });
  await page.goto('/posts/mine');
  await page.getByRole('button', { name: /muốn chia sẻ điều gì hôm nay/ }).click();
  const dialog = page.getByRole('dialog', { name: 'Tạo bài viết' });
  const input = dialog.getByLabel('Chọn video', { exact: true });
  await expect(input).toBeAttached();
  await input.setInputFiles([clip, clip]);
  await expect(dialog.getByRole('button', { name: 'Bỏ video 2', exact: true })).toBeVisible();
  const preview = dialog.locator('video').first();
  await preview.evaluate(async (el: HTMLVideoElement) => { await el.play(); });
  await expect.poll(() => preview.evaluate((el: HTMLVideoElement) => el.currentTime)).toBeGreaterThan(0);
  await preview.evaluate((el: HTMLVideoElement) => el.pause());
  await page.screenshot({ path: `/tmp/video-composer-${width}.png` });

  await expect(dialog.getByText(/tối đa 2 video, 100 MB và 5 phút/)).toBeVisible();
  await input.setInputFiles(clip);
  await expect(dialog.getByRole('alert')).toContainText('Tối đa 2 video');
  await dialog.getByRole('button', { name: 'Đăng', exact: true }).click();
  await expect.poll(() => writes.length).toBe(1);
  await dialog.getByRole('button', { name: 'Đăng', exact: true }).click();
  await expect.poll(() => writes.length).toBe(2);
  expect((writes[0].payload as { clientRequestId: string }).clientRequestId).toBe((writes[1].payload as { clientRequestId: string }).clientRequestId);
  expect(writes[0].videos).toBe(2); expect(writes[0].images).toBe(0);
  expect((writes[0].payload as { body: string }).body).toBe('');
  expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
});

test('disabled global video policy hides video selection in Social and recruitment composers', async ({ page }) => {
  await mockAuthApi(page, { user: account(), handlers: {
    '/api/v1/media/video-settings': route => route.fulfill({ json: { data: { enabled: false, maxMb: 100, maxCount: 2, maxMinutes: 5 } } }),
    '/api/v1/posts': route => route.fulfill({ json: empty }),
  } });
  await page.goto('/posts/mine');
  await page.getByRole('button', { name: /muốn chia sẻ điều gì hôm nay/ }).click();
  await expect(page.getByText('Admin đang tạm tắt gửi video. Video đã gửi vẫn xem được.')).toBeVisible();
  await expect(page.getByLabel('Chọn video', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Hủy', exact: true }).click();
  await page.goto('/matchmaking');
  await page.getByRole('button', { name: 'Tìm đồng đội' }).first().click();
  await expect(page.getByText('Admin đang tạm tắt gửi video. Video đã gửi vẫn xem được.')).toBeVisible();
  await expect(page.getByLabel('Chọn video', { exact: true })).toHaveCount(0);
});

test('Admin enables video with editable limits saved before the shared toggle', async ({ page }) => {
  const writes: { key: string; value: unknown }[] = [];
  const definitions = [
    ['MEDIA_VIDEO_UPLOAD_ENABLED', 'false', 'boolean', null, null],
    ['MEDIA_VIDEO_MAX_MB', '100', 'integer', 1, 200],
    ['MEDIA_VIDEO_MAX_COUNT', '2', 'integer', 1, 4],
    ['MEDIA_VIDEO_MAX_MINUTES', '5', 'integer', 1, 30],
  ];
  const items = definitions.map(([key, value, type, min, max]) => ({ configKey: key, configValue: value, valueType: type, domain: 'social', description: '', documentedDefault: value, usingDefault: true, updatedAt: null, updatedBy: null, editable: true, allowedValues: null, min, max }) as ConfigItem);
  const handlers = Object.fromEntries(items.map(item => [`/api/v1/admin/configs/${item.configKey}`, async (route: import('@playwright/test').Route) => {
    const body = route.request().postDataJSON(); writes.push({ key: item.configKey, value: body.value });
    return route.fulfill({ json: { data: { ...item, configValue: String(body.value), usingDefault: false } } });
  }]));
  await mockAuthApi(page, { user: account('ADMIN'), handlers: {
    ...handlers,
    '/api/v1/admin/configs': route => route.fulfill({ json: { data: items, meta: { page: 1, limit: 500, total: 4, totalPages: 1 } } }),
  } });
  await page.goto('/admin/configs');
  await page.getByRole('button', { name: 'Mở tất cả', exact: true }).click();
  const card = page.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Cho phép gửi video', exact: true }) });
  await expect(card.getByRole('spinbutton')).toHaveCount(0);
  await card.getByRole('radio', { name: 'Cho phép gửi video', exact: true }).check();
  await expect(card.getByLabel('Dung lượng mỗi video', { exact: true })).toHaveValue('100');
  await expect(card.getByLabel('Số video mỗi lần gửi', { exact: true })).toHaveValue('2');
  await expect(card.getByLabel('Thời lượng mỗi video', { exact: true })).toHaveValue('5');
  await card.getByLabel('Dung lượng mỗi video', { exact: true }).fill('150');
  await card.getByLabel('Số video mỗi lần gửi', { exact: true }).fill('3');
  await card.getByLabel('Thời lượng mỗi video', { exact: true }).fill('10');
  await card.getByRole('button', { name: 'Lưu', exact: true }).click();
  await expect.poll(() => writes.length).toBe(4);
  expect(writes).toEqual([
    { key: 'MEDIA_VIDEO_MAX_MB', value: 150 }, { key: 'MEDIA_VIDEO_MAX_COUNT', value: 3 },
    { key: 'MEDIA_VIDEO_MAX_MINUTES', value: 10 }, { key: 'MEDIA_VIDEO_UPLOAD_ENABLED', value: true },
  ]);
});

test('recruitment composer submits video alongside the unchanged session payload', async ({ page }) => {
  const { chooseLocation } = await import('./location-helpers');
  const writes: ReturnType<typeof multipartParts>[] = [];
  await mockAuthApi(page, { user: account(), handlers: {
    '/api/v1/skill-levels': route => route.fulfill({ json: { data: [{ id: 1, code: 'AVERAGE', name: 'Trung bình', rank: 4 }] } }),
    '/api/v1/posts': route => {
      if (route.request().method() === 'GET') return route.fulfill({ json: empty });
      writes.push(multipartParts(route.request())); return route.abort();
    },
  } });
  await page.goto('/matchmaking');
  await page.getByRole('button', { name: 'Tìm đồng đội' }).first().click();
  const dialog = page.getByRole('dialog', { name: 'Hẹn một buổi chơi' });
  await dialog.getByLabel('Ngày chơi', { exact: true }).fill('13/12/2030');
  await dialog.getByLabel('Bắt đầu', { exact: true }).fill('19:00');
  await dialog.getByLabel('Kết thúc', { exact: true }).fill('21:00');
  await chooseLocation(page, 'city', 'Hồ Chí Minh', dialog);
  await dialog.getByLabel('Mức phí chung (đồng)').fill('70000');
  await dialog.getByLabel('Chọn video', { exact: true }).setInputFiles(clip);
  await expect(dialog.getByRole('button', { name: 'Bỏ video 1', exact: true })).toBeVisible();
  await dialog.getByRole('button', { name: 'Đăng tìm người' }).click();
  await expect.poll(() => writes.length).toBe(1);
  expect(writes[0].videos).toBe(1); expect(writes[0].images).toBe(0);
  expect(writes[0].payload).toMatchObject({ type: 'MATCH_FINDING', recruitment: { modelVersion: 2, baseFee: '70000', durationMinutes: 120 } });
});

test('chat sends video-only multipart and keeps the same key for retry', async ({ page }) => {
  const { directConversation, meUser, meProfile } = await import('./messaging-ui-fixtures');
  const writes: ReturnType<typeof multipartParts>[] = [];
  await mockAuthApi(page, { user: { ...account(), id: meUser.id }, handlers: {
    '/api/v1/players/me': route => route.fulfill({ json: { data: meProfile } }),
    '/api/v1/conversations': route => route.fulfill({ json: { data: [directConversation], meta: { page: 1, limit: 30, total: 1 } } }),
    '/api/v1/conversations/101': route => route.fulfill({ json: { data: directConversation } }),
    '/api/v1/conversations/101/sync': route => route.fulfill({ json: { data: { messages: [], nextAfterSeq: 2, hasMore: false, changedReactions: [], nextSinceVersion: 2, presence: [], typing: [] } } }),
    '/api/v1/conversations/101/messages': route => {
      if (route.request().method() === 'GET') return route.fulfill({ json: { data: [], meta: { hasMore: false } } });
      writes.push(multipartParts(route.request())); return route.fulfill({ status: 503, json: { error: { code: 'MEDIA_VIDEO_BUSY', message: 'Chờ xử lý video' } } });
    },
  } });
  await page.goto('/messages/101');
  await expect(page.getByText('Thêm video', { exact: true })).toHaveCount(0);
  await expect(page.getByLabel('Chọn video', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Thêm ảnh, video hoặc tệp', exact: true }).click();
  await page.locator('input[type="file"][accept=".pdf,.docx,.xlsx,.txt"]').setInputFiles({ name: 'draft.txt', mimeType: 'text/plain', buffer: Buffer.from('Keep my attachment') });
  await page.getByRole('textbox', { name: 'Nội dung tin nhắn', exact: true }).evaluate((element, bytes) => {
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(new File([new Uint8Array(bytes)], 'clip.mp4', { type: 'video/mp4' }));
    element.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer }));
  }, Array.from(readFileSync(clip)));
  await expect(page.getByRole('status').filter({ hasText: 'Bỏ ảnh hoặc tài liệu trước khi thêm video.' })).toBeVisible();
  await expect(page.getByText('draft.txt', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Xóa đính kèm', exact: true }).click();
  await page.getByRole('button', { name: 'Thêm ảnh, video hoặc tệp', exact: true }).click();
  await expect(page.getByText('Tối đa 2 video/lần · 5 phút/video · 100 MB/video.', { exact: true })).toBeVisible();
  await page.getByLabel('Chọn video', { exact: true }).setInputFiles(clip);
  await expect(page.getByRole('button', { name: 'Bỏ video 1', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Gửi', exact: true }).click();
  await expect.poll(() => writes.length).toBe(1);
  await page.getByRole('button', { name: /Thử lại|Gửi lại/ }).click();
  await expect.poll(() => writes.length).toBe(2);
  expect(writes[0].videos).toBe(1);
  expect(writes[0].payload).toMatchObject({ text: null });
  expect((writes[0].payload as {clientMessageId: string}).clientMessageId).toBe((writes[1].payload as {clientMessageId: string}).clientMessageId);
});

for (const scenario of ['duration', 'corrupt', 'size', 'format', 'codec'] as const) test(`reject ${scenario} immediately when choosing video`, async ({ page }) => {
  let writes = 0;
  await mockAuthApi(page, { user: account(), handlers: {
    '/api/v1/media/video-settings': route => route.fulfill({ json: { data: { enabled: true, maxMb: scenario === 'size' ? 0.0001 : 100, maxCount: 2, maxMinutes: scenario === 'duration' ? 0.001 : 5 } } }),
    '/api/v1/posts': route => {
      if (route.request().method() === 'GET') return route.fulfill({ json: empty });
      writes++; return route.abort();
    },
  } });
  await page.goto('/posts/mine');
  await page.getByRole('button', { name: /muốn chia sẻ điều gì hôm nay/ }).click();
  const dialog = page.getByRole('dialog', { name: 'Tạo bài viết' });
  const input = dialog.getByLabel('Chọn video', { exact: true });
  await expect(input).toBeAttached();
  await input.setInputFiles(scenario === 'corrupt' || scenario === 'format'
    ? { name: scenario === 'format' ? 'clip.webm' : 'broken.mp4', mimeType: scenario === 'format' ? 'video/webm' : 'video/mp4', buffer: Buffer.from('invalid video') }
    : scenario === 'codec' ? { name: 'hevc.mp4', mimeType: 'video/mp4', buffer: unsupportedCodecClip } : clip);
  await expect(dialog.getByRole('alert')).toContainText(scenario === 'duration' ? 'vượt quá' : scenario === 'corrupt' || scenario === 'codec' ? 'không hợp lệ' : 'Chọn MP4 H.264');
  await expect(dialog.getByRole('button', { name: 'Bỏ video 1', exact: true })).toHaveCount(0);
  expect(writes).toBe(0);
});
