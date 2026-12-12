import { expect, test } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { apiRequest, API_ORIGIN, registerAccount, resetDatabase, resetSystemConfigs } from './e2e-helpers';
import { chooseLocation } from './location-helpers';

const clip = fileURLToPath(new URL('./fixtures/short-video.mp4', import.meta.url));
test('real API video: Social playback, chat realtime/recall and recruitment upload', async ({ browser }) => {
  test.setTimeout(90000);
  await resetDatabase(); await resetSystemConfigs();
  const sender = await browser.newContext(); const recipient = await browser.newContext();
  try {
    const token = Date.now();
    const host = await registerAccount(sender, { email: `video-host-${token}@test.test`, fullName: 'Chủ video' });
    const guest = await registerAccount(recipient, { email: `video-guest-${token}@test.test`, fullName: 'Bạn xem video' });
    const page = await sender.newPage(); const viewer = await recipient.newPage();
    await page.goto('/posts/mine');
    await page.getByRole('button', { name: /muốn chia sẻ điều gì hôm nay/ }).click();
    const dialog = page.getByRole('dialog', { name: 'Tạo bài viết' });
    await dialog.getByLabel('Chọn video', { exact: true }).setInputFiles(clip);
    const creation = page.waitForResponse(res => new URL(res.url()).pathname === '/api/v1/posts' && res.request().method() === 'POST');
    await dialog.getByRole('button', { name: 'Đăng', exact: true }).click();
    const created = await creation; expect(created.status(), await created.text()).toBe(201);
    const post = (await created.json()).data;
    await viewer.goto(`/posts/${post.id}`);
    const video = viewer.getByLabel('Video 1', { exact: true });
    await expect(video).toBeVisible();
    await viewer.bringToFront();
    await video.evaluate((el: HTMLVideoElement) => { void el.play().catch(error => { el.dataset.playError = String(error); }); });
    await expect.poll(() => video.evaluate((el: HTMLVideoElement) => ({ playing: el.currentTime > 0, src: el.currentSrc, ready: el.readyState, error: el.dataset.playError }))).toMatchObject({ playing: true });
    const range = await recipient.request.get(`${API_ORIGIN}${post.videos[0].url}`, { headers: { Range: 'bytes=0-15' } });
    expect(range.status()).toBe(206); expect((await range.body()).length).toBe(16);

    const conversation = (await apiRequest(sender, 'POST', '/conversations/direct', { playerId: guest.id })).data;
    await viewer.goto(`/messages/${conversation.id}`);
    await expect(viewer.getByRole('textbox', { name: 'Nội dung tin nhắn' })).toBeVisible();
    await page.goto(`/messages/${conversation.id}`);
    await page.getByRole('button', { name: 'Thêm ảnh, video hoặc tệp', exact: true }).click();
    await page.getByLabel('Chọn video', { exact: true }).setInputFiles(clip);
    await expect(page.getByRole('button', { name: 'Bỏ video 1', exact: true })).toBeVisible();
    const sending = page.waitForResponse(res => res.url().includes(`/conversations/${conversation.id}/messages`) && res.request().method() === 'POST');
    await page.getByRole('button', { name: 'Gửi', exact: true }).click();
    const sent = await sending; expect(sent.status(), await sent.text()).toBe(201);
    const message = (await sent.json()).data;
    await expect(viewer.getByLabel('Video đính kèm', { exact: true })).toBeVisible();
    await viewer.getByLabel('Video đính kèm', { exact: true }).evaluate((el: HTMLVideoElement) => { void el.play(); });
    await apiRequest(sender, 'DELETE', `/messages/${message.id}`);
    await expect(viewer.getByLabel('Video đính kèm', { exact: true })).toHaveCount(0);
    expect((await recipient.request.get(`${API_ORIGIN}${message.attachments[0].url}`)).status()).toBe(404);

    await page.goto('/matchmaking');
    await page.getByRole('button', { name: 'Tìm đồng đội' }).first().click();
    const recruitment = page.getByRole('dialog', { name: 'Hẹn một buổi chơi' });
    const day = new Date(Date.now() + 2 * 86400000).toLocaleDateString('en-GB', { timeZone: 'Asia/Ho_Chi_Minh' });
    await recruitment.getByLabel('Ngày chơi', { exact: true }).fill(day);
    await recruitment.getByLabel('Bắt đầu', { exact: true }).fill('19:00');
    await recruitment.getByLabel('Kết thúc', { exact: true }).fill('21:00');
    await chooseLocation(page, 'city', 'Hồ Chí Minh', recruitment);
    await recruitment.getByLabel('Mức phí chung (đồng)').fill('0');
    await recruitment.getByLabel('Chọn video', { exact: true }).setInputFiles(clip);
    const publishing = page.waitForResponse(res => new URL(res.url()).pathname === '/api/v1/posts' && res.request().method() === 'POST');
    await recruitment.getByRole('button', { name: 'Đăng tìm người' }).click();
    const published = await publishing; expect(published.status(), await published.text()).toBe(201);
    const session = (await published.json()).data;
    expect(session.author.id).toBe(host.id); expect(session.videos).toHaveLength(1);
    await viewer.goto(`/posts/${session.id}`);
    await expect(viewer.getByLabel('Video 1', { exact: true })).toBeVisible();
  } finally { await sender.close(); await recipient.close(); }
});
