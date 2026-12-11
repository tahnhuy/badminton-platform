import { chooseLocation } from './location-helpers';
import { expect, test, type Page, type Route } from '@playwright/test';
import { chooseSelectOption } from './e2e-helpers';
import { account, mockAuthApi } from './auth-ui-mocks';

const skills = [{ id: 1, code: 'AVERAGE', name: 'Trung bình', rank: 1, description: null }, { id: 2, code: 'GOOD', name: 'Khá', rank: 2, description: null }];
const startAt = '2099-11-03T11:00:00.000Z';
const author = { id: 2, displayName: 'Lê Hoàng An', avatarUrl: null, skillLevel: skills[0] };
const recruitment = { access: 'PUBLIC', postId: 11, requestId: 21, viewerRelation: null, hostId: 2, matchType: 'DOUBLES', status: 'OPEN', startAt, durationMinutes: 90, capacity: 4, minPlayers: 4, companionCount: 0, filledSlots: 1, hasOpenSlots: true, ended: false, acceptedCount: 0, skillRange: { min: skills[0], max: skills[1] }, costNote: 'Chia đều tiền sân', externalCourt: { name: 'Sân Mẫu', address: '1 Đường Mẫu', district: 'Quận 7', city: 'Hồ Chí Minh' }, members: [] };
const post = { id: 11, type: 'MATCH_FINDING', title: 'Kèo đôi tối thứ Ba', body: 'Cần thêm người chơi vui vẻ.', author, isAuthor: false, publishedAt: '2026-11-01T01:00:00.000Z', editedAt: null, isEdited: false, createdAt: '2026-11-01T01:00:00.000Z', images: [], reactions: { counts: {}, total: 0, viewerReaction: null }, commentCount: 0, recruitment };
const envelope = (data: unknown[], page = 1, totalPages = 1) => ({ data, meta: { page, limit: 10, total: data.length, totalPages, asOf: '2026-11-01T01:00:00.000Z' } });
const modernPost = (extra: Record<string, unknown> = {}) => ({ ...post, id: 50, title: 'Buổi chơi cùng bạn', recruitment: { ...recruitment, flowVersion: 2, requestId: 70, recruitmentOpen: true, recruitmentCount: 5, occupiedCount: 2, remainingSlots: 3,
  playArea: { provinceCode: '79', provinceName: 'Hồ Chí Minh', wardCode: null, wardName: null }, court: { kind: 'EXTERNAL', name: 'Sân An Bình', address: '12 Đường bạn chơi' },
  fees: { model: 'FIXED', baseFee: '80000', collectionMethod: 'DIRECT', precollectAmount: null }, ...extra } });
const request = { id: 21, isOwner: false, matchType: 'DOUBLES', status: 'OPEN', preferredDate: '2099-11-03', preferredStartTime: '18:00:00', preferredEndTime: '19:30:00', area: 'Quận 7, Hồ Chí Minh', matchDurationMinutes: 90, expiresAt: startAt, createdAt: '2026-11-01T01:00:00.000Z', requiredPlayers: 4, acceptedCount: 1, remainingCount: 2, matchId: null };

async function openDiscovery(page: Page, handlers: Record<string, (route: Route) => unknown> = {}) {
  const reads: URLSearchParams[] = [];
  await mockAuthApi(page, { user: account(), handlers: {
    '/api/v1/skill-levels': route => route.fulfill({ json: { data: skills } }),
    '/api/v1/posts': route => { reads.push(new URL(route.request().url()).searchParams); return route.fulfill({ json: envelope([post]) }); },
    ...handlers,
  } });
  await page.goto('/matchmaking'); return reads;
}

for (const width of [390, 768, 1280, 1800]) test(`discovery hero ${width}: illustration loads and filters do not overlap the introduction`, async ({ page }) => {
  await page.setViewportSize({ width, height: 1000 });
  await openDiscovery(page, { '/api/v1/posts': route => route.fulfill({ json: envelope([modernPost()]) }) });
  const hero = page.getByRole('region', { name: 'Tìm bạn chơi', exact: true });
  const picture = hero.locator('img:visible');
  await expect(picture).toHaveCount(1);
  await expect.poll(() => picture.evaluate(image => (image as HTMLImageElement).complete && (image as HTMLImageElement).naturalWidth > 0)).toBe(true);
  const header = (await hero.boundingBox())!;
  const filters = (await page.getByRole('region', { name: 'Bộ lọc kèo', exact: true }).boundingBox())!;
  expect(filters.y).toBeGreaterThanOrEqual(header.y + header.height);
  await expect(hero.getByRole('button', { name: 'Tìm đồng đội' })).toBeVisible();
  await expect(hero.getByRole('link', { name: 'Kèo của tôi' })).toHaveAttribute('href', '/matchmaking/activity');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: `/tmp/mm-hero-correction-${width}.png`, animations: 'disabled' });
});

for (const width of [390, 1280]) test(`discovery ${width}: cards show recruitment facts without social interactions`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 }); const reads = await openDiscovery(page);
  const card = page.getByRole('article', { name: 'Kèo Kèo đôi tối thứ Ba' });
  await expect(card).toContainText('Sân Mẫu · Quận 7, Hồ Chí Minh');
  await expect(card).toContainText('1/4 chỗ');
  await expect(card).toContainText('Chia đều tiền sân');
  await expect(card.getByRole('link', { name: 'Xem kèo' })).toHaveAttribute('href', '/posts/11');
  await expect(card.getByText(/cảm xúc|bình luận/i)).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Kèo của tôi' })).toHaveAttribute('href', '/matchmaking/activity');
  const query = reads.at(-1)!;
  expect(query.get('type')).toBe('MATCH_FINDING');
  expect(query.get('hasOpenSlots')).toBe('true');
  expect(query.get('sort')).toBe('upcoming');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});

for (const width of [390, 768, 1280]) test(`discovery media ${width}: first authorized image, pricing, owner route and recovery are preserved`, async ({ page }) => {
  await page.setViewportSize({ width, height: 1000 }); const imageReads: string[] = [];
  await page.route('**/uploads/discovery-*', route => {
    const path = new URL(route.request().url()).pathname; imageReads.push(path);
    return path.endsWith('failed.svg') ? route.fulfill({ status: 403, body: '' }) : route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="green"/></svg>' });
  });
  const first = { ...modernPost(), images: [{ id: 2, position: 2, url: '/uploads/discovery-unused.svg' }, { id: 1, position: 1, url: '/uploads/discovery-first.svg' }] };
  const owner = { ...modernPost({ viewerRelation: 'HOST', access: 'FULL', hostId: 1, requestId: 71, fees: { model: 'ACTUAL', precollectAmount: '30000', collectionMethod: 'WALLET' } }), id: 51, isAuthor: true, author: { ...author, id: 1 }, title: 'Buổi của tôi', images: [{ id: 3, position: 0, url: '/uploads/discovery-failed.svg' }] };
  await openDiscovery(page, { '/api/v1/posts': route => route.fulfill({ json: envelope([first, owner]) }) });
  const card = page.getByRole('article', { name: 'Buổi chơi Buổi chơi cùng bạn' });
  await expect(card.getByRole('img')).toHaveAttribute('src', '/uploads/discovery-first.svg');
  await expect(card).toContainText('Còn tuyển 3 người'); await expect(card).toContainText('80.000đ');
  await expect(card.getByRole('link', { name: 'Xem lời hẹn' })).toHaveAttribute('href', '/posts/50');
  const own = page.getByRole('article', { name: 'Buổi chơi Buổi của tôi' });
  await own.scrollIntoViewIfNeeded(); await expect(own.getByText('Ảnh không khả dụng', { exact: true })).toBeVisible();
  await expect(own).toContainText('Thu trước 30.000đ/người');
  await expect(own.getByRole('link', { name: 'Quản lý buổi chơi' })).toHaveAttribute('href', '/matchmaking/requests/71');
  await own.getByRole('button', { name: 'Thao tác bài đăng' }).click();
  await expect(page.getByRole('menuitem', { name: 'Chỉnh sửa lời nhắn, ảnh' })).toBeVisible(); await page.keyboard.press('Escape');
  expect(imageReads).not.toContain('/uploads/discovery-unused.svg');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('discovery price labels distinguish zero fixed fee from unknown actual cost', async ({ page }) => {
  const rows = [modernPost({ fees: { model: 'FIXED', baseFee: '0', collectionMethod: 'DIRECT' } }), { ...modernPost({ fees: { model: 'ACTUAL', precollectAmount: null, collectionMethod: 'DIRECT' }, recruitmentOpen: false }), id: 51, title: 'Chia sau buổi' }];
  await openDiscovery(page, { '/api/v1/posts': route => route.fulfill({ json: envelope(rows) }) });
  await expect(page.getByRole('article', { name: 'Buổi chơi Buổi chơi cùng bạn' })).toContainText('0đ');
  const actual = page.getByRole('article', { name: 'Buổi chơi Chia sau buổi' });
  await expect(actual).toContainText('Chia thực tế'); await expect(actual).toContainText('Chưa xác định số tiền');
  await expect(actual).toContainText('Đã ngừng nhận thêm');
  await expect(actual.getByRole('img')).toHaveCount(0);
});

for (const width of [390, 768, 1280, 1440]) test(`discovery responsive ${width}: long content keeps facts and actions reachable`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  const title = 'Giao lưu cuối tuần cùng những người bạn yêu cầu lông '.repeat(3).trim();
  const long = { ...modernPost({ court: { kind: 'EXTERNAL', name: 'Câu lạc bộ cầu lông có tên dài để kiểm tra xuống dòng', address: 'ĐịaChỉKhôngCóKhoảngTrắng'.repeat(6) } }), title, body: 'Lời nhắn của chủ buổi chơi. '.repeat(70), author: { ...author, displayName: 'Người chơi có tên dài để kiểm tra cách xuống dòng' } };
  const rows = [long, { ...modernPost({ recruitmentOpen: false }), id: 51, title: 'Buổi đã chốt' }, { ...modernPost({ status: 'MATCHED' }), id: 52, title: 'Buổi tuyển bổ sung' }];
  await openDiscovery(page, { '/api/v1/posts': route => route.fulfill({ json: envelope(rows) }) });
  await expect(page.getByRole('article')).toHaveCount(3);
  const card = page.getByRole('article', { name: `Buổi chơi ${title}`, exact: true });
  await expect(card.getByRole('heading')).toContainText(title);
  await expect(card).toContainText('80.000đ'); await expect(card).toContainText('Còn tuyển 3 người');
  const action = card.getByRole('link', { name: 'Xem lời hẹn' });
  await action.scrollIntoViewIfNeeded(); await expect(action).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('article').last().scrollIntoViewIfNeeded();
  await expect(page.getByText('Đang tuyển bổ sung', { exact: true })).toBeVisible();
  if (width === 390) {
    await page.evaluate(() => { document.documentElement.style.fontSize = '20px'; });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test('discovery loading, empty, error and retry preserve the query and keyboard focus', async ({ page }) => {
  let release!: () => void; const gate = new Promise<void>(resolve => { release = resolve; });
  let mode: 'pending' | 'empty' | 'error' | 'success' = 'pending';
  await openDiscovery(page, { '/api/v1/posts': async route => {
    if (mode === 'pending') await gate;
    if (mode === 'error') return route.fulfill({ status: 500, json: { error: { code: 'INTERNAL_ERROR' } } });
    return route.fulfill({ json: envelope(mode === 'success' ? [modernPost()] : []) });
  } });
  await expect(page.getByRole('status', { name: 'Đang tải danh sách kèo' })).toBeVisible();
  mode = 'empty'; release();
  await expect(page.getByRole('heading', { name: 'Chưa có kèo phù hợp' })).toBeVisible();
  await expect(page.getByRole('status', { name: 'Đang tải danh sách kèo' })).toHaveCount(0);
  const url = page.url(); const reload = page.getByRole('button', { name: 'Tải lại danh sách' });
  mode = 'error'; await reload.focus(); await page.keyboard.press('Enter');
  await expect(page.getByText('Không thể tải danh sách kèo. Bấm Tải lại để thử lại.')).toBeVisible();
  await expect(reload).toBeFocused();
  mode = 'success'; await page.keyboard.press('Enter');
  await expect(page.getByRole('article', { name: 'Buổi chơi Buổi chơi cùng bạn' })).toBeVisible();
  await expect(reload).toBeFocused(); expect(page.url()).toBe(url);
});

test('discovery pagination preserves selected filters with a short final page', async ({ page }) => {
  await openDiscovery(page, { '/api/v1/posts': route => {
    const query = new URL(route.request().url()).searchParams;
    const pageNumber = Number(query.get('page') || 1);
    return route.fulfill({ json: { ...envelope(pageNumber === 1 ? Array.from({ length: 10 }, (_, i) => ({ ...modernPost(), id: 50 + i })) : [{ ...modernPost(), id: 60 }], pageNumber, 2), meta: { page: pageNumber, limit: 10, total: 11, totalPages: 2 } } });
  } });
  await chooseSelectOption(page.getByLabel('Sắp xếp'), 'newest');
  await chooseLocation(page, 'city', 'Hồ Chí Minh');
  await expect(page).toHaveURL(/city=79/);
  await expect(page.getByRole('article')).toHaveCount(10);
  await page.getByRole('button', { name: 'Sau', exact: true }).click();
  await expect(page).toHaveURL(/page=2/); await expect(page.getByRole('article')).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Sau', exact: true })).toBeDisabled();
  expect(new URL(page.url()).searchParams.get('city')).toBe('79');
  expect(new URL(page.url()).searchParams.get('sort')).toBe('newest');
  await page.getByRole('button', { name: 'Trước', exact: true }).click();
  await expect(page.getByRole('article')).toHaveCount(10);
  expect(new URL(page.url()).searchParams.has('page')).toBe(false);
});

test('discovery reduced motion keeps the hero and first-load placeholders still', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  let release!: () => void; const gate = new Promise<void>(resolve => { release = resolve; });
  await openDiscovery(page, { '/api/v1/posts': async route => { await gate; return route.fulfill({ json: envelope([modernPost()]) }); } });
  await expect(page.getByRole('status', { name: 'Đang tải danh sách kèo' })).toBeVisible();
  const running = await page.locator('main').evaluate(element => element.getAnimations({ subtree: true }).filter(animation => animation.playState === 'running').length);
  expect(running).toBe(0); release();
  await expect(page.getByRole('article', { name: 'Buổi chơi Buổi chơi cùng bạn' })).toBeVisible();
  await page.getByRole('button', { name: /Ngày giờ/ }).click();
  const dialog = page.getByRole('dialog', { name: 'Ngày giờ và bộ lọc kèo' });
  await expect(dialog).toBeVisible(); await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: /Ngày giờ/ })).toBeFocused();
});

test('filters, sort and page live in the URL and reach the server', async ({ page }) => {
  const reads = await openDiscovery(page);
  await chooseLocation(page, 'city', 'Hồ Chí Minh');
  await expect.poll(() => reads.at(-1)?.get('city')).toBe('79');
  expect(reads.at(-1)?.get('type')).toBe('MATCH_FINDING');
  await chooseSelectOption(page.getByLabel('Sắp xếp'), 'newest');
  await expect.poll(() => reads.at(-1)?.get('sort')).toBe('newest');
  await expect(page).toHaveURL(/sort=newest/);
});

test('core filters stay compact; extended filters are opt-in', async ({ page }) => {
  await openDiscovery(page);
  await expect(page.getByRole('combobox', { name: 'Tỉnh / thành phố' })).toBeVisible();
  await expect(page.getByLabel('Loại kèo')).toHaveCount(0);
  await page.getByRole('button', { name: /Ngày giờ/ }).click();
  const dialog = page.getByRole('dialog', { name: 'Ngày giờ và bộ lọc kèo' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByLabel('Loại kèo')).toHaveCount(0);
  await expect(dialog.getByLabel('Từ giờ')).toBeVisible();
  await expect(dialog.getByLabel('Chỉ kèo còn chỗ')).toBeChecked();
});

test('clear filters restores the published defaults', async ({ page }) => {
  const reads = await openDiscovery(page);
  await page.goto('/matchmaking?district=Qu%E1%BA%ADn%207&hasOpenSlots=false');
  await page.getByRole('button', { name: 'Xóa bộ lọc', exact: true }).click();
  await expect.poll(() => reads.at(-1)?.get('hasOpenSlots')).toBe('true');
  await expect(page).toHaveURL(/hasOpenSlots=true/);
  expect(reads.at(-1)?.has('district')).toBe(false);
});

test('legacy tabs and invitations link redirect into Hoạt động của tôi', async ({ page }) => {
  await mockAuthApi(page, { user: account(), handlers: {
    '/api/v1/skill-levels': route => route.fulfill({ json: { data: skills } }),
    '/api/v1/posts': route => route.fulfill({ json: envelope([post]) }),
    '/api/v1/matchmaking-requests': route => route.fulfill({ json: envelope([request]) }),
    '/api/v1/matchmaking-invitations': route => route.fulfill({ json: envelope([]) }),
    '/api/v1/matchmaking-applications': route => route.fulfill({ json: envelope([]) }),
  } });
  await page.goto('/matchmaking?tab=requests'); await expect(page).toHaveURL('/matchmaking/activity?section=created');
  await page.goto('/matchmaking?tab=applications'); await expect(page).toHaveURL('/matchmaking/activity?section=joined#applications');
  await page.goto('/matchmaking/invitations'); await expect(page).toHaveURL('/matchmaking/activity#invitations');
  await page.goto('/matchmaking/invitations?direction=SENT'); await expect(page).toHaveURL('/matchmaking/activity?section=created#invitations');
});

test('activity uses four server-side groups and a role filter', async ({ page }) => {
  const queries: URLSearchParams[] = [];
  await mockAuthApi(page, { user: account(), handlers: {
    '/api/v1/skill-levels': route => route.fulfill({ json: { data: skills } }),
    '/api/v1/matchmaking-requests': route => { queries.push(new URL(route.request().url()).searchParams); return route.fulfill({ json: envelope([request]) }); },
  } });
  await page.goto('/matchmaking/activity');
  await expect(page.getByRole('button', { name: 'Cần xử lý', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Sắp chơi', exact: true }).click();
  await expect.poll(() => queries.at(-1)?.get('group')).toBe('upcoming');
  await chooseSelectOption(page.getByRole('combobox', { name: 'Vai trò của bạn' }), 'host');
  await expect.poll(() => queries.at(-1)?.get('role')).toBe('host');
  expect(queries.at(-1)?.get('group')).toBe('upcoming');
});

test('create action opens the full match-finding composer', async ({ page }) => {
  await openDiscovery(page); await page.getByRole('button', { name: 'Tìm đồng đội' }).first().click();
  const dialog = page.getByRole('dialog'); await expect(dialog).toHaveAccessibleName('Hẹn một buổi chơi');
  await expect(dialog.getByLabel('Số người cần tuyển thêm')).toBeVisible();
  await expect(dialog.getByText('Loại kèo & sức chứa')).toHaveCount(0);
});

for (const width of [390, 1280]) test(`skill filter ${width}: selecting, changing and clearing applies without another filter`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  const reads = await openDiscovery(page);
  const skill = page.getByRole('combobox', { name: 'Trình độ', exact: true });
  await chooseSelectOption(skill, '2');
  await expect.poll(() => reads.at(-1)?.get('skillLevelId')).toBe('2');
  await expect(page).toHaveURL(/skillLevelId=2/);
  await expect(skill).toContainText('Khá');
  await expect(page.getByRole('button', { name: 'Xóa bộ lọc', exact: true })).toHaveCount(1);
  await chooseSelectOption(skill, '1');
  await expect.poll(() => reads.at(-1)?.get('skillLevelId')).toBe('1');
  await expect(skill).toContainText('Trung bình');
  await chooseSelectOption(skill, '');
  await expect.poll(() => reads.at(-1)?.has('skillLevelId')).toBe(false);
  await expect(page.getByRole('button', { name: 'Xóa bộ lọc', exact: true })).toHaveCount(0);
});

for (const width of [390, 1280]) test(`compact filters ${width}: defaults need no reset, custom filters clear once and preserve sorting`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  const reads = await openDiscovery(page);
  const filters = page.getByRole('region', { name: 'Bộ lọc kèo', exact: true });
  await expect(page.getByRole('button', { name: 'Tìm kèo', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Xóa bộ lọc', exact: true })).toHaveCount(0);
  await expect(page.getByText('Đang lọc:', { exact: true })).toHaveCount(0);
  await expect(page.getByText(/Kết quả tự cập nhật/)).toHaveCount(0);
  await expect(page.getByText('1 buổi còn tuyển', { exact: true })).toBeVisible();
  expect((await filters.boundingBox())!.height).toBeLessThan(width === 390 ? 230 : 110);
  await chooseSelectOption(page.getByLabel('Sắp xếp'), 'newest');
  await expect.poll(() => reads.at(-1)?.get('sort')).toBe('newest');
  await expect(page.getByRole('button', { name: 'Xóa bộ lọc', exact: true })).toHaveCount(0);
  await chooseLocation(page, 'city', 'Hồ Chí Minh');
  await expect.poll(() => reads.at(-1)?.get('city')).toBe('79');
  const reset = page.getByRole('button', { name: 'Xóa bộ lọc', exact: true });
  await expect(reset).toHaveCount(1); await reset.click();
  await expect.poll(() => reads.at(-1)?.has('city')).toBe(false);
  expect(reads.at(-1)?.get('sort')).toBe('newest');
  expect(reads.at(-1)?.get('hasOpenSlots')).toBe('true');
  await expect(reset).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: `/tmp/mm-filters-compact-${width}.png`, fullPage: true });
});

test('reload requests the same search again and shows progress through success and repeated failure', async ({ page }) => {
  let calls = 0; let hold = false; let fail = false; let release: (() => void) | undefined;
  await openDiscovery(page, { '/api/v1/posts': async route => {
    calls++;
    if (hold) await new Promise<void>(resolve => { release = resolve; });
    if (fail) return route.fulfill({ status: 500, json: { error: { code: 'INTERNAL_ERROR' } } });
    return route.fulfill({ json: envelope([post]) });
  } });
  const reload = page.getByRole('button', { name: 'Tải lại danh sách', exact: true });
  await expect(reload).toBeEnabled(); const initialUrl = page.url(); const initialCalls = calls;
  hold = true;
  await reload.click(); await expect.poll(() => calls).toBe(initialCalls + 1);
  await expect(reload).toBeDisabled(); await expect(reload).toHaveAttribute('aria-busy', 'true');
  await expect(reload).toContainText('Đang tải'); expect(page.url()).toBe(initialUrl);
  const sort = page.getByLabel('Sắp xếp'); await sort.focus();
  hold = false; release!(); await expect(reload).toBeEnabled(); await expect(reload).toHaveAttribute('aria-busy', 'false');
  await expect(sort).toBeFocused();
  fail = true;
  for (const expected of [initialCalls + 2, initialCalls + 3]) {
    await reload.click(); await expect.poll(() => calls).toBe(expected);
    await expect(reload).toBeEnabled();
    await expect(page.getByText('Không thể tải danh sách kèo. Bấm Tải lại để thử lại.')).toBeVisible();
    await expect(page.getByText('Chưa tải được danh sách', { exact: true })).toBeVisible();
  }
  expect(page.url()).toBe(initialUrl);
});

test('calendar edits only apply on confirmation, survive a pending core filter and discard on Escape', async ({ page }) => {
  const reads = await openDiscovery(page);
  await chooseSelectOption(page.getByRole('combobox', { name: 'Trình độ', exact: true }), '2');
  await page.getByRole('button', { name: /Ngày giờ/ }).click();
  const dialog = page.getByRole('dialog', { name: 'Ngày giờ và bộ lọc kèo' });
  await dialog.getByLabel('Ngày chơi', { exact: true }).fill('12/12/2030');
  await dialog.getByLabel('Từ giờ').fill('19:00'); await dialog.getByLabel('Đến giờ').fill('21:00');
  await expect.poll(() => reads.at(-1)?.get('skillLevelId')).toBe('2');
  expect(reads.at(-1)?.has('date')).toBe(false);
  await page.keyboard.press('Escape'); await expect(dialog).toHaveCount(0);
  await chooseLocation(page, 'city', 'Hồ Chí Minh');
  await expect.poll(() => reads.at(-1)?.get('city')).toBe('79');
  expect(reads.at(-1)?.has('date')).toBe(false); expect(reads.at(-1)?.has('timeFrom')).toBe(false);
  await page.getByRole('button', { name: /Ngày giờ/ }).click();
  await expect(dialog.getByLabel('Ngày chơi', { exact: true })).toHaveValue('');
  await dialog.getByLabel('Ngày chơi', { exact: true }).fill('31/02/2030');
  await dialog.getByRole('button', { name: 'Áp dụng', exact: true }).click();
  await expect(dialog.getByRole('alert')).toContainText('Ngày chơi không hợp lệ');
  expect(reads.at(-1)?.has('date')).toBe(false);
  await dialog.getByLabel('Ngày chơi', { exact: true }).fill('12/12/2030');
  await dialog.getByLabel('Từ giờ').fill('19:00'); await dialog.getByLabel('Đến giờ').fill('21:00');
  await dialog.getByRole('button', { name: 'Áp dụng', exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await expect.poll(() => reads.at(-1)?.get('date')).toBe('2030-12-12');
  expect(reads.at(-1)?.get('timeFrom')).toBe('19:00'); expect(reads.at(-1)?.get('timeTo')).toBe('21:00');
  expect(reads.at(-1)?.get('skillLevelId')).toBe('2'); expect(reads.at(-1)?.get('city')).toBe('79');
});
