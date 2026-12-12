import { expect, test, type Page } from '@playwright/test';
import { LOCATION_CATALOG, chooseLocation } from './location-helpers';

const asOf = '2026-11-01T01:00:00.000Z';
const skills = [{ id: 1, code: 'AVERAGE', name: 'Trung bình', rank: 1, description: null }, { id: 2, code: 'GOOD', name: 'Khá', rank: 2, description: null }];
const profile = { userId: 1, fullName: 'Nguyễn Văn Nam', avatarUrl: null, skillLevel: skills[0], ratings: null, stats: null };
const base = { id: 10, type: 'FREE', title: null, body: 'Một buổi tập thật vui cùng cộng đồng.', author: { id: 2, displayName: 'Lê Hoàng An', avatarUrl: null, skillLevel: skills[0] }, isAuthor: false, publishedAt: asOf, editedAt: null, isEdited: false, createdAt: asOf, images: [], reactions: { counts: { LIKE: 2 }, total: 2, viewerReaction: null as string | null }, commentCount: 0, recruitment: null as Record<string, unknown> | null };
const startAt = '2099-11-03T11:00:00.000Z';
const recruitment = { access: 'FULL', postId: 10, requestId: 20, viewerRelation: 'HOST', hostId: 1, matchType: 'GROUP', status: 'OPEN', startAt, durationMinutes: 90, capacity: 8, minPlayers: 4, companionCount: 2, filledSlots: 3, hasOpenSlots: true, ended: false, acceptedCount: 0, skillRange: { min: skills[0], max: skills[1] }, costNote: 'Thống nhất trực tiếp', externalCourt: null, members: [] };
const detail = { id: 20, postId: 10, access: 'HOST', matchType: 'GROUP', status: 'OPEN', startAt, durationMinutes: 90, capacity: 8, minPlayers: 4, companionCount: 2, minSkillLevelId: 1, maxSkillLevelId: 2, costNote: null, externalCourt: null, acceptedCount: 0, members: [{ playerId: 1, displayName: 'Nguyễn Văn Nam', isOwner: true }], invitationId: null, matchId: null };
function envelope(data: unknown[], page = 1, totalPages = 1) { return { data, meta: { page, limit: 10, total: data.length, totalPages, asOf } }; }
async function setup(page: Page) {
  await page.route('**/api/v1/**', route => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/api/v1/auth/me') return route.fulfill({ json: { data: { id: 1, email: 'player@example.test', role: 'PLAYER', requiresPasswordChange: false } } });
    if (path === '/api/v1/players/me') return route.fulfill({ json: { data: profile } });
    if (path === '/api/v1/locations') return route.fulfill({ json: { data: LOCATION_CATALOG } });
    if (path === '/api/v1/skill-levels') return route.fulfill({ json: { data: skills } });
    if (path === '/api/v1/posts/comment-settings') return route.fulfill({ json: { data: { previewLimit: 3, repliesExpanded: false } } });
    if (path === '/api/v1/posts') return route.fulfill({ json: envelope([base]) });
    if (path === '/api/v1/posts/10') return route.fulfill({ json: { data: base } });
    if (path === '/api/v1/posts/10/comments') return route.fulfill({ json: envelope([]) });
    if (path === '/api/v1/matchmaking-requests/20') return route.fulfill({ json: { data: detail } });
    if (path === '/api/v1/matchmaking-applications' || path.endsWith('/applications')) return route.fulfill({ json: envelope([]) });
    if (path.includes('/candidates') || path === '/api/v1/matchmaking-invitations' || path === '/api/v1/matchmaking-requests') return route.fulfill({ json: envelope([]) });
    return route.fulfill({ status: 404, json: { error: { code: 'NOT_FOUND', message: 'Unavailable' } } });
  });
}
test.beforeEach(async ({ page }) => { await setup(page); });

for (const width of [390, 1280]) test(`post navigation ${width}: active area follows post type across direct loads, reload and browser history`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  const match = { ...base, id: 11, type: 'MATCH_FINDING', title: 'Buổi tìm đồng đội', recruitment: { ...recruitment, postId: 11 } };
  await page.route('**/api/v1/posts?**', route => route.fulfill({ json: envelope(new URL(route.request().url()).searchParams.get('type') === 'MATCH_FINDING' ? [match] : [base]) }));
  await page.route('**/api/v1/posts/11', route => route.fulfill({ json: { data: match } }));
  const nav = width < 1024 ? page.locator('[data-app-bottom-nav]') : page.locator('[data-app-header] nav');
  const current = nav.locator('a[aria-current="page"]');
  await page.goto('/posts/10'); await expect(current).toHaveAttribute('href', '/feed');
  await nav.locator('a[href="/matchmaking"]').click();
  await expect(current).toHaveAttribute('href', '/matchmaking');
  await page.getByRole('link', { name: 'Xem kèo', exact: true }).click();
  await expect(page).toHaveURL(/\/posts\/11$/); await expect(current).toHaveAttribute('href', '/matchmaking');
  await expect(nav.locator('a[href="/feed"]')).not.toHaveAttribute('aria-current');
  await page.reload(); await expect(current).toHaveAttribute('href', '/matchmaking');
  await page.goBack(); await expect(page).toHaveURL(/\/matchmaking/); await expect(current).toHaveAttribute('href', '/matchmaking');
  await page.goBack(); await expect(page).toHaveURL(/\/posts\/10$/); await expect(current).toHaveAttribute('href', '/feed');
  await page.goForward(); await page.goForward(); await expect(page).toHaveURL(/\/posts\/11$/);
  await expect(current).toHaveAttribute('href', '/matchmaking');
  await page.goto('/posts/11'); await expect(current).toHaveAttribute('href', '/matchmaking');
});

for (const width of [390, 1280]) test(`post navigation ${width}: pending and failed reads never guess Community or retain a stale post area`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  let release!: () => void; const ready = new Promise<void>(resolve => { release = resolve; }); let failed = false;
  await page.route('**/api/v1/posts/12', async route => {
    await ready;
    return failed ? route.fulfill({ status: 503, json: { error: { code: 'UNAVAILABLE' } } })
      : route.fulfill({ json: { data: { ...base, id: 12, type: 'MATCH_FINDING', recruitment: { ...recruitment, postId: 12 } } } });
  });
  await page.route('**/api/v1/posts/13', route => route.fulfill({ json: { data: { ...base, id: 13, type: 'TOURNAMENT_RESULT' } } }));
  const nav = width < 1024 ? page.locator('[data-app-bottom-nav]') : page.locator('[data-app-header] nav');
  const current = nav.locator('a[aria-current="page"]');
  await page.goto('/posts/12'); await expect(page.getByText('Đang tải bài viết…', { exact: true })).toBeVisible();
  await expect(current).toHaveCount(0);
  release(); await expect(current).toHaveAttribute('href', '/matchmaking');
  failed = true; await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect(page.getByRole('heading', { name: 'Nội dung không khả dụng' })).toBeVisible();
  await expect(current).toHaveCount(0);
  failed = false; await page.getByRole('button', { name: 'Thử tải lại', exact: true }).click();
  await expect(current).toHaveAttribute('href', '/matchmaking');
  await nav.locator('a[href="/feed"]').click(); await expect(current).toHaveAttribute('href', '/feed');
  await page.goto('/posts/13'); await expect(current).toHaveAttribute('href', '/feed');
});

test('feed keeps asOf, de-duplicates pages and retries a failed next page', async ({ page }) => {
  let failed = false;
  await page.route('**/api/v1/posts?**', route => {
    const url = new URL(route.request().url());
    if (url.searchParams.get('page') === '2') {
      expect(url.searchParams.get('asOf')).toBe(asOf);
      if (!failed) { failed = true; return route.fulfill({ status: 503, json: { error: { code: 'UNAVAILABLE' } } }); }
      return route.fulfill({ json: envelope([base, { ...base, id: 11, body: 'Bài viết ở trang tiếp theo.' }], 2, 2) });
    }
    return route.fulfill({ json: envelope([base], 1, 2) });
  });
  await page.goto('/feed'); await expect(page.getByText(base.body)).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(page.getByRole('alert')).toBeVisible(); await page.getByRole('button', { name: 'Thử tải lại bảng tin' }).click();
  await expect(page.getByText('Bài viết ở trang tiếp theo.')).toBeVisible(); await expect(page.getByText(base.body)).toHaveCount(1);
});

test('feed fixes type=FREE and drops legacy matchmaking query fields', async ({ page }) => {
  const reads: URLSearchParams[] = [];
  await page.route('**/api/v1/posts?**', route => { reads.push(new URL(route.request().url()).searchParams); return route.fulfill({ json: envelope([base]) }); });
  await page.goto('/feed?type=MATCH_FINDING&district=Qu%E1%BA%ADn%207&hasOpenSlots=true');
  await expect(page).toHaveURL(/\/feed$/);
  await expect.poll(() => reads.at(-1)?.get('type')).toBe('FREE');
  expect(reads.at(-1)?.has('district')).toBe(false); expect(reads.at(-1)?.has('hasOpenSlots')).toBe(false);
});

test('multipart draft survives an ambiguous failure and reuses its request ID', async ({ page }) => {
  const keys: string[] = []; let attempts = 0;
  await page.context().addCookies([{ name: 'csrf_token', value: 'csrf-social', url: 'http://localhost:5180' }]);
  await page.route('**/api/v1/posts', async route => {
    if (route.request().method() !== 'POST') return route.fulfill({ json: envelope([base]) });
    expect(route.request().headers()['x-csrf-token']).toBe('csrf-social');
    expect(route.request().headers()['content-type']).toContain('multipart/form-data; boundary=');
    const raw = route.request().postData() ?? ''; keys.push(JSON.parse(raw.match(/\r\n\r\n(\{[^\r\n]+\})\r\n/)![1]).clientRequestId);
    if (++attempts === 1) return route.abort();
    return route.fulfill({ status: 201, json: { data: { ...base, body: 'Bài mới', isAuthor: true } } });
  });
  await page.goto('/feed'); await page.getByRole('button', { name: 'Bài viết có nền', exact: true }).click();
  const dialog = page.getByRole('dialog'); await dialog.getByLabel('Nội dung chia sẻ').fill('Bài mới');
  await dialog.getByRole('button', { name: 'Đăng', exact: true }).click(); await expect(dialog.getByRole('alert')).toBeVisible();
  await expect(dialog.getByLabel('Nội dung chia sẻ')).toHaveValue('Bài mới'); await dialog.getByRole('button', { name: 'Đăng', exact: true }).click();
  await expect(dialog).toHaveCount(0); expect(keys).toHaveLength(2); expect(keys[0]).toBe(keys[1]);
});

test('changed draft receives a different idempotency key', async ({ page }) => {
  const keys: string[] = [];
  await page.route('**/api/v1/posts', route => {
    if (route.request().method() === 'GET') return route.fulfill({ json: envelope([base]) });
    const raw = route.request().postData() ?? ''; keys.push(JSON.parse(raw.match(/\r\n\r\n(\{[^\r\n]+\})\r\n/)![1]).clientRequestId); return route.abort();
  });
  await page.goto('/feed'); await page.getByRole('button', { name: 'Bài viết có nền', exact: true }).click(); const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Nội dung chia sẻ').fill('Nội dung ban đầu'); await dialog.getByRole('button', { name: 'Đăng', exact: true }).click(); await expect(dialog.getByRole('alert')).toBeVisible();
  await dialog.getByLabel('Nội dung chia sẻ').fill('Nội dung đã thay đổi'); await dialog.getByRole('button', { name: 'Đăng', exact: true }).click(); await expect.poll(() => keys.length).toBe(2); expect(keys[0]).not.toBe(keys[1]);
});

test('reaction switches and removes without optimistic false success', async ({ page }) => {
  let post = structuredClone(base); const methods: string[] = [];
  await page.route('**/api/v1/posts/10', route => route.fulfill({ json: { data: post } }));
  await page.route('**/api/v1/posts/10/reaction', route => {
    methods.push(route.request().method()); post = { ...post, reactions: { ...post.reactions, viewerReaction: route.request().method() === 'DELETE' ? null : route.request().postDataJSON().type } }; return route.fulfill({ json: { data: { postId: 10, type: post.reactions.viewerReaction } } });
  });
  // Facebook-style control: ArrowUp opens the reaction bar, then pick one; the main button then names the reaction.
  await page.goto('/posts/10'); await page.getByRole('button', { name: 'Thích', exact: true }).press('ArrowUp');
  await page.getByRole('group', { name: 'Cảm xúc bài viết' }).getByRole('button', { name: 'Yêu thích', exact: true }).click();
  await expect(page.getByRole('group', { name: 'Cảm xúc bài viết' })).toHaveCount(0); await expect(page.getByRole('button', { name: 'Yêu thích', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Yêu thích', exact: true }).click(); await expect(page.getByRole('button', { name: 'Thích', exact: true })).toHaveAttribute('aria-pressed', 'false'); expect(methods).toEqual(['PUT', 'DELETE']);
});

test('rate limit preserves a comment, exposes Retry-After, and retries the same key', async ({ page }) => {
  const keys: string[] = []; let sent = false;
  await page.route('**/api/v1/posts/10/comments**', route => {
    if (route.request().method() === 'GET') return route.fulfill({ json: envelope(sent ? [{ id: 1, postId: 10, body: 'Hẹn mọi người trên sân!', author: { id: 1, displayName: profile.fullName, avatarUrl: null }, createdAt: asOf, canDelete: true }] : []) });
    keys.push(route.request().postDataJSON().clientRequestId);
    if (keys.length === 1) return route.fulfill({ status: 429, headers: { 'Retry-After': '17' }, json: { error: { code: 'SOCIAL_RATE_LIMITED', message: 'Giới hạn' } } });
    sent = true; return route.fulfill({ status: 201, json: { data: {} } });
  });
  await page.goto('/posts/10'); await page.getByLabel('Viết bình luận').fill('Hẹn mọi người trên sân!'); await page.getByRole('button', { name: 'Gửi bình luận' }).click();
  await expect(page.getByRole('alert')).toContainText('17 giây'); await expect(page.getByLabel('Viết bình luận')).toHaveValue('Hẹn mọi người trên sân!');
  await page.getByRole('button', { name: 'Gửi bình luận' }).click(); await expect(page.getByLabel('Viết bình luận')).toHaveValue(''); await expect(page.getByText('Hẹn mọi người trên sân!', { exact: true })).toBeVisible(); expect(keys[0]).toBe(keys[1]);
});

test('GROUP companions alone cannot close and no chat lifecycle is rendered', async ({ page }) => {
  await page.route('**/api/v1/posts/10', route => route.fulfill({ json: { data: { ...base, type: 'MATCH_FINDING', title: 'Giao lưu cuối tuần', isAuthor: true, recruitment: { ...recruitment, filledSlots: 5, companionCount: 4 } } } }));
  await page.route('**/api/v1/matchmaking-requests/20', route => route.fulfill({ json: { data: { ...detail, companionCount: 4 } } }));
  await page.goto('/posts/10'); await expect(page.getByRole('button', { name: 'Chốt kèo sớm' })).toBeDisabled(); await expect(page.getByRole('button', { name: 'Xin tham gia' })).toHaveCount(0);
  await expect(page.getByText(/Nhóm chat được tạo|Mở nhóm chat|24 giờ/)).toHaveCount(0);
});

test('host deletion uses KEEP and requires explicit confirmation', async ({ page }) => {
  let deleted = false;
  await page.route('**/api/v1/posts/10**', route => {
    if (route.request().method() === 'DELETE') { expect(new URL(route.request().url()).searchParams.get('bookingAction')).toBe('KEEP'); deleted = true; return route.fulfill({ json: { data: { id: 10, deleted: true } } }); }
    if (new URL(route.request().url()).pathname.endsWith('/comments')) return route.fulfill({ json: envelope([]) });
    return route.fulfill({ json: { data: { ...base, type: 'MATCH_FINDING', isAuthor: true, recruitment } } });
  });
  await page.goto('/posts/10'); await page.getByLabel('Thao tác bài đăng').click(); await page.getByRole('menuitem', { name: 'Xóa bài kèo' }).click();
  expect(deleted).toBe(false); const dialog = page.getByRole('dialog'); await expect(dialog).toContainText('Lịch đặt sân được giữ nguyên'); await dialog.getByRole('button', { name: 'Xác nhận xóa', exact: true }).click(); await expect(page).toHaveURL(/\/matchmaking\/activity\?section=created$/); expect(deleted).toBe(true);
});

test('hidden post is neutral but authorized host management remains available', async ({ page }) => {
  await page.route('**/api/v1/posts/10', route => route.fulfill({ status: 404, json: { error: { code: 'SOCIAL_POST_NOT_FOUND', message: 'Không khả dụng' } } }));
  await page.goto('/posts/10'); await expect(page.getByRole('heading', { name: 'Nội dung không khả dụng' })).toBeVisible(); await expect(page.getByLabel('Viết bình luận')).toHaveCount(0);
  await page.goto('/matchmaking/requests/20'); await page.getByText('Tùy chọn quản lý & lưu ý', { exact: true }).click(); await expect(page.getByRole('button', { name: 'Hủy kèo', exact: true })).toBeVisible(); await expect(page.getByText('Nội dung bài viết không khả dụng.', { exact: false })).toBeVisible();
});

test('community stays share-only at 390px without matchmaking filters', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 }); await page.goto('/feed');
  await expect(page.getByRole('button', { name: 'Lọc bài viết', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Tìm người chơi', exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Bài viết có nền', exact: true }).click(); const dialog = page.getByRole('dialog');
  await expect(dialog).toHaveAccessibleName('Tạo bài viết');
  await expect(dialog.getByRole('button', { name: 'Giao lưu', exact: true })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(await dialog.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
});

test('creates an unpublished modern session with a common fee and no legacy capacity fields', async ({ page }) => {
  let payload: Record<string, any> | undefined;
  await page.route('**/api/v1/posts', route => {
    if (route.request().method() === 'GET') return route.fulfill({ json: envelope([base]) });
    payload = JSON.parse(route.request().postData()!.match(/\r\n\r\n(\{[^\r\n]+\})\r\n/)![1]);
    return route.fulfill({ status: 201, json: { data: { ...base, publishedAt: null, type: 'MATCH_FINDING', recruitment } } });
  });
  await page.goto('/matchmaking'); await page.getByRole('button', { name: 'Tìm đồng đội' }).first().click(); const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Ngày chơi', { exact: true }).fill('03/11/2099'); await dialog.getByLabel('Bắt đầu', { exact: true }).fill('18:00'); await dialog.getByLabel('Kết thúc', { exact: true }).fill('19:30');
  await chooseLocation(page, 'city', 'Hồ Chí Minh', dialog); await dialog.getByLabel('Mức phí chung (đồng)').fill('70000');
  await dialog.getByRole('button', { name: 'Tạo chưa công khai' }).click(); await expect(page).toHaveURL(/\/posts\/10$/);
  expect(payload).toMatchObject({ type: 'MATCH_FINDING', publish: false, recruitment: { modelVersion: 2, startAt, durationMinutes: 90, recruitmentCount: 3, provinceCode: '79', baseFee: '70000', court: { kind: 'NONE' } } });
  expect(payload!.recruitment).not.toHaveProperty('capacity'); expect(payload!.recruitment).not.toHaveProperty('matchType');
});

test('desktop feed and shared shell render without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1000 }); await page.goto('/feed'); await expect(page.getByText(base.body)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('image validation rejects documents and preserves a selected image after failure', async ({ page }) => {
  await page.route('**/api/v1/posts', route => route.request().method() === 'GET' ? route.fulfill({ json: envelope([base]) }) : route.abort());
  await page.goto('/feed'); await page.getByRole('button', { name: 'Bài viết có nền', exact: true }).click(); const dialog = page.getByRole('dialog');
  const input = dialog.locator('input[type=file]');
  await input.setInputFiles({ name: 'document.pdf', mimeType: 'application/pdf', buffer: Buffer.from('not an image') });
  await expect(dialog.getByRole('alert')).toContainText('JPEG, PNG hoặc WebP');
  await input.setInputFiles('e2e/profile-live/fixtures/avatar.png');
  await expect(dialog.getByAltText('avatar.png')).toBeVisible(); await dialog.getByRole('button', { name: 'Đăng', exact: true }).click(); await expect(dialog.getByRole('alert')).toBeVisible(); await expect(dialog.getByAltText('avatar.png')).toBeVisible();
});

test('author edits preserve image IDs and send only Social content fields', async ({ page }) => {
  let post = { ...base, isAuthor: true, images: [{ id: 5, url: '/api/v1/media/5', position: 0 }] }; let payload: unknown;
  await page.route('**/api/v1/media/5', route => route.fulfill({ path: 'e2e/profile-live/fixtures/avatar.png', contentType: 'image/png' }));
  await page.route('**/api/v1/posts/10', route => {
    if (route.request().method() === 'PATCH') { payload = JSON.parse(route.request().postData()!.match(/\r\n\r\n(\{[^\r\n]+\})\r\n/)![1]); post = { ...post, body: 'Đã cập nhật nội dung.' }; }
    return route.fulfill({ json: { data: post } });
  });
  await page.goto('/posts/10'); await page.getByLabel('Thao tác bài viết').click(); await page.getByRole('menuitem', { name: 'Chỉnh sửa bài viết' }).click(); const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Nội dung chia sẻ').fill('Đã cập nhật nội dung.'); await dialog.getByRole('button', { name: 'Lưu thay đổi' }).click(); await expect(dialog).toHaveCount(0); await expect(page.getByText('Đã cập nhật nội dung.', { exact: true })).toBeVisible();
  expect(payload).toEqual({ body: 'Đã cập nhật nội dung.', background: null, keepImageIds: [5], keepVideoIds: [] });
});

test('Social gate blocks writes without removing read or author deletion', async ({ page }) => {
  await page.route('**/api/v1/posts/10', route => route.fulfill({ json: { data: { ...base, isAuthor: true } } }));
  await page.route('**/api/v1/posts/10/reaction', route => route.fulfill({ status: 409, json: { error: { code: 'SOCIAL_DISABLED', message: 'Tính năng cộng đồng đang tạm khóa' } } }));
  await page.goto('/posts/10'); await page.getByRole('button', { name: 'Thích', exact: true }).click(); await expect(page.getByRole('alert')).toContainText('tạm khóa'); await expect(page.getByText(base.body)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Thích', exact: true })).toBeDisabled(); await page.getByLabel('Thao tác bài viết').click(); await expect(page.getByRole('menuitem', { name: 'Xóa bài viết', exact: true })).toBeEnabled();
});

test('pending invitee can accept a published post without a self-Apply action', async ({ page }) => {
  let accepted = false;
  await page.route('**/api/v1/posts/10', route => route.fulfill({ json: { data: { ...base, type: 'MATCH_FINDING', recruitment: { ...recruitment, access: 'PUBLIC', viewerRelation: 'PENDING' } } } }));
  await page.route('**/api/v1/matchmaking-requests/20', route => route.fulfill({ json: { data: { ...detail, access: accepted ? 'MEMBER' : 'PUBLIC', invitationId: 30 } } }));
  await page.route('**/api/v1/matchmaking-invitations/30', route => { expect(route.request().postDataJSON()).toEqual({ decision: 'ACCEPTED' }); accepted = true; return route.fulfill({ json: { data: { invitationId: 30, requestId: 20, status: 'ACCEPTED', matchId: null } } }); });
  await page.goto('/posts/10'); await expect(page.getByRole('button', { name: 'Xin tham gia', exact: true })).toHaveCount(0); await page.getByRole('button', { name: 'Chấp nhận lời mời' }).click(); await expect(page.getByRole('button', { name: 'Rút khỏi kèo' })).toBeVisible(); expect(accepted).toBe(true);
});

test('Matchmaking creation uses the same Social composer', async ({ page }) => {
  await page.goto('/matchmaking'); await page.getByRole('button', { name: 'Tìm đồng đội', exact: true }).first().click(); const dialog = page.getByRole('dialog');
  await expect(dialog).toHaveAccessibleName('Hẹn một buổi chơi'); await expect(dialog.getByLabel('Số người cần tuyển thêm')).toBeVisible(); await expect(dialog.getByText('Loại kèo & sức chứa')).toHaveCount(0);
});

test('historical acceptance locks restricted fields and a retry sends only editable fields', async ({ page }) => {
  const patches: Record<string, unknown>[] = [];
  await page.route('**/api/v1/posts/10', route => route.fulfill({ json: { data: { ...base, type: 'MATCH_FINDING', recruitment } } }));
  await page.route('**/api/v1/matchmaking-requests/20', route => {
    if (route.request().method() === 'PATCH') {
      patches.push(route.request().postDataJSON());
      if (patches.length === 1) return route.fulfill({ status: 409, json: { error: { code: 'MATCHMAKING_FIELD_LOCKED', message: 'Không thể đổi giờ bắt đầu, loại kèo hoặc số chỗ sau khi đã có thành viên' } } });
    }
    return route.fulfill({ json: { data: detail } });
  });
  await page.goto('/posts/10'); await page.getByText('Tùy chọn quản lý & lưu ý', { exact: true }).click(); await page.getByRole('button', { name: 'Sửa thông tin kèo' }).click(); const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Ngày giờ bắt đầu (Việt Nam)').fill('2099-11-04T18:00'); await dialog.getByRole('button', { name: 'Lưu thông tin kèo' }).click(); await expect(dialog.getByRole('alert')).toContainText('Không thể đổi');
  await expect(dialog.getByLabel('Ngày giờ bắt đầu (Việt Nam)')).toBeDisabled(); await expect(dialog.getByLabel('Loại kèo', { exact: true })).toBeDisabled(); await expect(dialog.getByLabel('Tổng số chỗ')).toBeDisabled();
  await dialog.getByLabel('Thời lượng (phút)').fill('120'); await dialog.getByLabel('Tối thiểu để chốt').fill('3'); await dialog.getByRole('button', { name: 'Lưu thông tin kèo' }).click(); await expect(dialog).toHaveCount(0);
  expect(patches[0]).toHaveProperty('startAt'); expect(patches[1]).not.toHaveProperty('startAt'); expect(patches[1]).not.toHaveProperty('capacity'); expect(patches[1]).toMatchObject({ durationMinutes: 120, minPlayers: 3 });
});

test('NULL legacy schedule fields do not crash feed, request lists or invitation lists', async ({ page }) => {
  const request = { id: 20, matchType: 'GROUP', status: 'OPEN', preferredDate: null, preferredStartTime: null, preferredEndTime: null, expiresAt: null, createdAt: asOf, area: null, matchDurationMinutes: null, requiredPlayers: 2, acceptedCount: 0, remainingCount: 1, matchId: null, isOwner: true };
  await page.route('**/api/v1/matchmaking-requests?**', route => route.fulfill({ json: envelope([request]) }));
  await page.route('**/api/v1/matchmaking-invitations?**', route => route.fulfill({ json: envelope([{ id: 30, requestId: 20, matchId: null, direction: 'RECEIVED', status: 'PENDING', expiresAt: startAt, respondedAt: null, createdAt: asOf, counterpart: { playerId: 2, displayName: 'Lê Hoàng An', skill: null }, request }]) }));
  await page.goto('/feed'); await expect(page.getByText(base.body)).toBeVisible(); await expect(page.getByText('Kèo của bạn')).toHaveCount(0);
  await page.goto('/matchmaking/activity?section=created'); await expect(page.getByText('Xem lịch trong chi tiết')).toBeVisible(); await expect(page.getByText('NaN', { exact: false })).toHaveCount(0);
  await page.goto('/matchmaking/activity'); await expect(page.getByRole('link', { name: 'Quản lý buổi chơi' })).toHaveAttribute('href', '/matchmaking/requests/20'); await expect(page.getByText('Unexpected Application Error!', { exact: false })).toHaveCount(0);
});

const applicationFixture = { id: 40, requestId: 20, playerId: 1, status: 'PENDING', expiresAt: startAt, respondedAt: null, closeReason: null, createdAt: asOf,
  applicant: { playerId: 1, displayName: 'Nguyễn Văn Nam', skill: { id: 1, name: 'Trung bình', rank: 1 }, skillMismatch: false },
  request: { id: 20, postId: 10, hostId: 2, matchType: 'GROUP', startAt, durationMinutes: 90, status: 'OPEN' } };

test('player sends Apply, sees pending and cancels through a confirmation', async ({ page }) => {
  let pending = false; let cancelled = false;
  await page.route('**/api/v1/posts/10', route => route.fulfill({ json: { data: { ...base, type: 'MATCH_FINDING', recruitment: { ...recruitment, viewerRelation: null, access: 'PUBLIC' } } } }));
  await page.route('**/api/v1/matchmaking-requests/20', route => route.fulfill({ json: { data: { ...detail, access: 'PUBLIC', members: [] } } }));
  await page.route('**/api/v1/matchmaking-applications?**', route => {
    expect(new URL(route.request().url()).searchParams.get('requestId')).toBe('20');
    return route.fulfill({ json: envelope(pending ? [applicationFixture] : []) });
  });
  await page.route('**/api/v1/matchmaking-requests/20/applications', route => { expect(route.request().method()).toBe('POST'); expect(route.request().postDataJSON()).toEqual({}); pending = true; return route.fulfill({ status: 201, json: { data: applicationFixture } }); });
  await page.route('**/api/v1/matchmaking-applications/40/cancel', route => { pending = false; cancelled = true; return route.fulfill({ json: { data: { id: 40, requestId: 20, status: 'CANCELLED' } } }); });
  await page.goto('/posts/10'); await page.getByRole('button', { name: 'Xin tham gia', exact: true }).click(); await expect(page.getByText('Chờ duyệt', { exact: true })).toBeVisible(); await expect(page.getByRole('button', { name: 'Xin tham gia', exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Hủy yêu cầu tham gia', exact: true }).click(); expect(cancelled).toBe(false); await page.getByRole('dialog').getByRole('button', { name: 'Xác nhận', exact: true }).click(); await expect(page.getByRole('button', { name: 'Xin tham gia', exact: true })).toBeVisible(); expect(cancelled).toBe(true);
  await expect(page.getByRole('button', { name: 'Chấp nhận lời mời', exact: true })).toHaveCount(0);
});

test('host sees skill warning and approves an applicant with the documented decision payload', async ({ page }) => {
  let accepted = false;
  await page.route('**/api/v1/posts/10', route => route.fulfill({ json: { data: { ...base, type: 'MATCH_FINDING', isAuthor: true, recruitment } } }));
  await page.route('**/api/v1/matchmaking-requests/20/applications?**', route => route.fulfill({ json: envelope(accepted ? [] : [{ ...applicationFixture, applicant: { ...applicationFixture.applicant, playerId: 3, displayName: 'Nguyễn Thu Hà', skillMismatch: true } }]) }));
  await page.route('**/api/v1/matchmaking-applications/40', route => { expect(route.request().method()).toBe('PUT'); expect(route.request().postDataJSON()).toEqual({ decision: 'ACCEPTED' }); accepted = true; return route.fulfill({ json: { data: { id: 40, requestId: 20, status: 'ACCEPTED', matchId: null } } }); });
  await page.goto('/posts/10'); await page.getByRole('tab', { name: /^Yêu cầu tham gia/ }).click(); await expect(page.getByText('Ngoài khoảng trình độ của kèo.', { exact: false })).toBeVisible(); await page.getByRole('button', { name: 'Vẫn duyệt', exact: true }).click(); expect(accepted).toBe(false); await page.getByRole('dialog').getByRole('button', { name: 'Xác nhận', exact: true }).click(); await expect(page.getByText('Đã duyệt người chơi.', { exact: true })).toBeVisible(); expect(accepted).toBe(true);
});

test('failed Apply stays actionable and never renders a false pending state', async ({ page }) => {
  await page.route('**/api/v1/posts/10', route => route.fulfill({ json: { data: { ...base, type: 'MATCH_FINDING', recruitment: { ...recruitment, access: 'PUBLIC', viewerRelation: null } } } }));
  await page.route('**/api/v1/matchmaking-requests/20', route => route.fulfill({ json: { data: { ...detail, access: 'PUBLIC' } } }));
  await page.route('**/api/v1/matchmaking-requests/20/applications', route => route.fulfill({ status: 500, json: { error: { code: 'INTERNAL_ERROR', message: 'Unavailable' } } }));
  await page.goto('/posts/10'); await page.getByRole('button', { name: 'Xin tham gia', exact: true }).click(); await expect(page.getByRole('alert')).toBeVisible(); await expect(page.getByRole('button', { name: 'Xin tham gia', exact: true })).toBeEnabled(); await expect(page.getByText('Chờ duyệt', { exact: true })).toHaveCount(0);
});

test('accepted application has a session management entry and pending application can be canceled from activity', async ({ page }) => {
  let pending = false; let canceled = false;
  await page.route('**/api/v1/matchmaking-requests?**', route => route.fulfill({ json: envelope(canceled ? [] : [{ ...detail, isOwner: false, viewerMembership: { id: 40, kind: 'APPLY', status: pending ? 'PENDING' : 'ACCEPTED' } }]) }));
  await page.route('**/api/v1/matchmaking-applications/40/cancel', route => { canceled = true; return route.fulfill({ json: { data: {} } }); });
  await page.goto('/matchmaking?tab=applications'); await expect(page.getByRole('link', { name: 'Xem buổi chơi' })).toHaveAttribute('href', '/matchmaking/requests/20');
  await expect(page.getByRole('button', { name: 'Hủy yêu cầu tham gia' })).toHaveCount(0);
  pending = true; await page.reload(); await expect(page.getByText('Đang chờ chủ duyệt')).toBeVisible();
  await page.getByRole('button', { name: 'Hủy yêu cầu tham gia' }).click(); expect(canceled).toBe(false);
  await page.getByRole('dialog').getByRole('button', { name: 'Xác nhận', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Hiện không có việc cần xử lý' })).toBeVisible(); expect(canceled).toBe(true);
});

test('unavailable provider shows safe actionable text without a false pending application', async ({ page }) => {
  await page.route('**/api/v1/posts/10', route => route.fulfill({ json: { data: { ...base, type: 'MATCH_FINDING', recruitment: { ...recruitment, access: 'PUBLIC', viewerRelation: null } } } }));
  await page.route('**/api/v1/matchmaking-requests/20', route => route.fulfill({ json: { data: { ...detail, access: 'PUBLIC' } } }));
  await page.route('**/api/v1/matchmaking-requests/20/applications', route => route.fulfill({ status: 409, json: { error: { code: 'MATCHMAKING_ACTION_NOT_AVAILABLE', message: 'Tính năng tham gia kèo tạm thời chưa sẵn sàng. Vui lòng thử lại sau.', details: [] } } }));
  await page.goto('/posts/10'); await page.getByRole('button', { name: 'Xin tham gia', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Tính năng tham gia kèo tạm thời chưa sẵn sàng');
  await expect(page.getByText('Chờ duyệt', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Xin tham gia', exact: true })).toBeEnabled();
});


test('background post previews, persists through API and displays on feed reload', async ({ page }) => {
  let saved: Record<string, unknown> | undefined;
  await page.route('**/api/v1/posts**', route => {
    const url = new URL(route.request().url());
    if (url.pathname !== '/api/v1/posts') return route.fallback();
    if (route.request().method() === 'POST') {
      saved = JSON.parse(route.request().postData()!.match(/\r\n\r\n(\{[^\r\n]+\})\r\n/)![1]);
      return route.fulfill({ status: 201, json: { data: { ...base, ...saved, id: 11 } } });
    }
    return route.fulfill({ json: envelope(saved ? [{ ...base, ...saved, id: 11 }] : [base]) });
  });
  await page.goto('/feed');
  await page.getByRole('button', { name: 'Bài viết có nền', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Nội dung chia sẻ').fill('Hẹn nhau trên sân!');
  await dialog.getByRole('button', { name: 'Nền Đại dương', exact: true }).click();
  await expect(dialog.getByRole('button', { name: 'Nền Đại dương', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await dialog.getByRole('button', { name: 'Đăng', exact: true }).click();
  await expect(dialog).toHaveCount(0);
  expect(saved?.background).toBe('ocean');
  await page.reload();
  await expect(page.getByText('Hẹn nhau trên sân!', { exact: true })).toBeVisible();
  await expect(page.getByText('Hẹn nhau trên sân!', { exact: true }).locator('..')).toHaveClass(/from-blue-900/);
});

test('styled text falls back to plain text beyond 300 characters', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/feed');
  await page.getByRole('button', { name: 'Bài viết có nền', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Nội dung chia sẻ').fill('a'.repeat(301));
  await expect(dialog.getByRole('button', { name: 'Không dùng nền', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(dialog.getByRole('button', { name: 'Nền Rừng xanh', exact: true })).toBeDisabled();
  expect(await dialog.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
});

test('match detail separates the compact sidebar from the roster and uses an invitation drawer', async ({ page }) => {
  const members = Array.from({ length: 12 }, (_, index) => ({ playerId: index + 1, displayName: `Người chơi ${index + 1}`, isOwner: index === 0, skill: { name: 'Trung bình' } }));
  let candidateReads = 0;
  await page.route('**/api/v1/posts/10', route => route.fulfill({ json: { data: { ...base, type: 'MATCH_FINDING', title: 'Giao lưu cuối tuần', isAuthor: true, recruitment: { ...recruitment, capacity: 16, filledSlots: 12 } } } }));
  await page.route('**/api/v1/matchmaking-requests/20', route => route.fulfill({ json: { data: { ...detail, capacity: 16, members, acceptedCount: 11, companionCount: 0 } } }));
  await page.route('**/api/v1/matchmaking-requests/20/candidates?**', route => { candidateReads++; return route.fulfill({ json: envelope([]) }); });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/posts/10');
  const sidebar = page.getByRole('complementary', { name: 'Tóm tắt và hành động kèo' });
  await expect(sidebar.getByRole('button', { name: 'Chốt kèo sớm', exact: true })).toBeVisible();
  await expect(sidebar.getByRole('button', { name: /Xem hồ sơ Người chơi/ })).toHaveCount(0);
  expect(await sidebar.evaluate(element => element.getBoundingClientRect().height)).toBeLessThan(850);
  await expect(page.getByRole('tab', { name: /Đã xác nhận.*12/ })).toBeVisible();
  expect(candidateReads).toBe(0);
  await page.getByRole('button', { name: 'Mời người chơi', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Mời người chơi', exact: true })).toBeVisible();
  await expect.poll(() => candidateReads).toBeGreaterThan(0);
  await page.getByRole('dialog').getByRole('button', { name: 'Đóng', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Mời người chơi', exact: true })).toBeFocused();
  await page.getByRole('tab', { name: /^Yêu cầu tham gia/ }).click();
  await expect(page.getByRole('tabpanel').getByRole('heading', { name: 'Yêu cầu tham gia', exact: true })).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('a single feed comment can be reported and replied to', async ({ page }) => {
  const row = { id: 91, postId: 10, body: 'Bình luận cần thao tác', author: base.author, createdAt: asOf, canDelete: false, replyToId: null, replyTo: null, reactions: { counts: {}, total: 0, viewerReaction: null } };
  let savedReply: Record<string, unknown> | null = null;
  await page.route('**/api/v1/posts/10/comments**', route => {
    if (route.request().method() === 'POST') {
      const payload = route.request().postDataJSON();
      expect(payload.replyToId).toBe(91);
      savedReply = { ...row, id: 92, body: payload.body, replyToId: 91, replyTo: { body: row.body, authorName: base.author.displayName } };
      return route.fulfill({ status: 201, json: { data: savedReply } });
    }
    return route.fulfill({ json: envelope(savedReply ? [row, savedReply] : [row]) });
  });
  await page.route('**/api/v1/reports', route => {
    expect(route.request().postDataJSON()).toMatchObject({ targetType: 'COMMENT', targetId: 91 });
    return route.fulfill({ status: 201, json: { data: { id: '1' } } });
  });
  await page.route('**/api/v1/comments/91/reaction', route => {
    expect(route.request().postDataJSON()).toEqual({ type: 'LIKE' });
    return route.fulfill({ json: { data: { counts: { LIKE: 1 }, total: 1, viewerReaction: 'LIKE' } } });
  });
  await page.goto('/feed');
  await page.getByRole('button', { name: 'Bình luận', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Xem 1 bình luận', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Thao tác bình luận' }).click();
  await page.getByRole('menuitem', { name: 'Báo cáo bình luận' }).click();
  await page.getByRole('button', { name: 'Gửi báo cáo', exact: true }).click();
  await expect(page.getByText('Đã gửi báo cáo', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Đóng', exact: true }).first().click();
  const item = page.getByRole('listitem').filter({ hasText: row.body });
  await item.getByRole('button', { name: 'Thích', exact: true }).click();
  await expect(item.getByLabel('1 cảm xúc', { exact: true })).toBeVisible();
  await item.getByRole('button', { name: 'Trả lời', exact: true }).click();
  await page.getByRole('textbox', { name: 'Viết bình luận', exact: true }).fill('Phản hồi mới');
  await page.getByRole('button', { name: 'Gửi bình luận', exact: true }).click();
  await expect(page.getByText('Phản hồi mới', { exact: true })).toBeVisible();
  await expect(page.locator('[data-comment-id="91"] [data-comment-id="92"]')).toContainText('Phản hồi mới');
});

test('replies stay under their parent across pages and nest recursively', async ({ page }) => {
  const make = (id: number, body: string, replyToId: number | null = null) => ({ id, postId: 10, body, replyToId, replyTo: null, author: base.author, createdAt: asOf, canDelete: false, reactions: { counts: {}, total: 0, viewerReaction: null } });
  await page.route('**/api/v1/posts/10/comments**', route => {
    const second = new URL(route.request().url()).searchParams.get('page') === '2';
    return route.fulfill({ json: { data: second ? [make(93, 'Con A', 91), make(94, 'Cháu A', 93)] : [make(91, 'Cha A'), make(92, 'Cha B')], meta: { page: second ? 2 : 1, limit: 2, total: 4, totalPages: 2 } } });
  });
  await page.goto('/feed');
  await page.getByRole('button', { name: 'Bình luận', exact: true }).click();
  await expect(page.locator('[data-comment-id="93"]')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Xem 2 phản hồi', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Xem 4 bình luận', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.locator('[data-comment-id="93"]')).toHaveCount(0);
  await dialog.getByRole('button', { name: 'Xem 2 phản hồi', exact: true }).click();
  await dialog.getByRole('button', { name: 'Xem 1 phản hồi', exact: true }).click();
  await expect(dialog.locator('[data-comment-id="91"] [data-comment-id="93"] [data-comment-id="94"]')).toContainText('Cháu A');
  await dialog.getByRole('button', { name: 'Đóng', exact: true }).click();
  await page.getByRole('button', { name: 'Xem 2 phản hồi', exact: true }).click();
  await expect(dialog.locator('[data-comment-id="91"][data-highlighted="true"]')).toBeVisible();
  await expect(dialog.locator('[data-comment-id="91"] [data-comment-id="93"] [data-comment-id="94"]')).toContainText('Cháu A');
});

test('all-comments popup scrolls every comment above a fixed composer on desktop and mobile', async ({ page }) => {
  const rows = Array.from({ length: 24 }, (_, i) => ({ id: 100 + i, postId: 10, body: `Nội dung bình luận số ${i + 1}`, replyToId: null, replyTo: null, author: base.author, createdAt: new Date(Date.UTC(2026, 11, 6, 1, i)).toISOString(), canDelete: false, reactions: { counts: {}, total: 0, viewerReaction: null } }));
  await page.route('**/api/v1/posts/10/comments**', route => {
    const second = new URL(route.request().url()).searchParams.get('page') === '2';
    return route.fulfill({ json: { data: second ? rows.slice(20) : rows.slice(0, 20), meta: { page: second ? 2 : 1, limit: 20, total: 24, totalPages: 2 } } });
  });
  await page.goto('/feed');
  await page.getByRole('button', { name: 'Bình luận', exact: true }).click();
  await page.getByRole('button', { name: 'Xem tất cả 24 bình luận' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Bình luận (24)' })).toBeVisible();
  await expect(dialog.locator('[data-comment-id]')).toHaveCount(24);
  await expect(dialog.getByRole('button', { name: /Xem thêm/ })).toHaveCount(0);
  const firstId = () => dialog.locator('[data-comment-id]').first();
  await expect(firstId()).toHaveAttribute('data-comment-id', '123');
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 800 });
    const input = dialog.getByRole('textbox', { name: 'Viết bình luận' });
    await expect(input).toBeVisible();
    const before = await input.boundingBox();
    await dialog.locator('[data-comment-scroll]').evaluate(element => { element.scrollTop = element.scrollHeight; });
    await expect(dialog.getByText('Nội dung bình luận số 1', { exact: true })).toBeVisible();
    const after = await input.boundingBox();
    expect(Math.abs(after!.y - before!.y)).toBeLessThan(2);
    expect(await dialog.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
  }
});

test('comment settings limit feed roots and can expand replies by default in the popup', async ({ page }) => {
  await page.route('**/api/v1/posts/comment-settings', route => route.fulfill({ json: { data: { previewLimit: 1, repliesExpanded: true } } }));
  const rows = [1, 2, 3].map(id => ({ id, postId: 10, body: `Root ${id}`, replyToId: null as number | null, replyTo: null, author: base.author, createdAt: asOf, canDelete: false, reactions: { counts: {}, total: 0, viewerReaction: null } }));
  rows.push({ ...rows[2], id: 4, body: 'Reply to root 3', replyToId: 3 });
  await page.route('**/api/v1/posts/10/comments**', route => route.fulfill({ json: envelope(rows) }));
  await page.goto('/feed');
  await page.getByRole('button', { name: 'Bình luận', exact: true }).click();
  await expect(page.locator('[data-comment-id]')).toHaveCount(1);
  await expect(page.getByText('Root 3', { exact: true })).toBeVisible();
  await expect(page.getByText('Reply to root 3', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Xem tất cả 4 bình luận', exact: true }).click();
  await expect(page.getByRole('dialog').locator('[data-comment-id]')).toHaveCount(4);
  await expect(page.getByRole('dialog').getByText('Reply to root 3', { exact: true })).toBeVisible();
});

test('SOCIAL_DISABLED from a comment reaction disables siblings, reply and composer but keeps deletion', async ({ page }) => {
  const rows = [1, 2].map(id => ({ id, postId: 10, body: `Disabled comment ${id}`, replyToId: null, replyTo: null, author: base.author, createdAt: asOf, canDelete: true, reactions: { counts: {}, total: 0, viewerReaction: null } }));
  await page.route('**/api/v1/posts/10/comments**', route => route.fulfill({ json: envelope(rows) }));
  await page.route('**/api/v1/comments/1/reaction', route => route.fulfill({ status: 409, json: { error: { code: 'SOCIAL_DISABLED', message: 'Tạm dừng tương tác' } } }));
  await page.goto('/feed');
  await page.getByRole('button', { name: 'Bình luận', exact: true }).click();
  await page.locator('[data-comment-id="1"]').getByRole('button', { name: 'Thích', exact: true }).click();
  await expect(page.getByText('Tạm dừng tương tác')).toBeVisible();
  for (const id of [1, 2]) {
    const item = page.locator(`[data-comment-id="${id}"]`);
    await expect(item.getByRole('button', { name: 'Thích', exact: true })).toBeDisabled();
    await expect(item.getByRole('button', { name: 'Trả lời', exact: true })).toBeDisabled();
    await expect(item.getByRole('button', { name: 'Thao tác bình luận' })).toBeEnabled();
  }
  await expect(page.getByRole('textbox', { name: 'Viết bình luận', exact: true })).toBeDisabled();
  await page.getByRole('button', { name: 'Xem 2 bình luận', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('textbox', { name: 'Viết bình luận', exact: true })).toBeDisabled();
  await expect(dialog.getByRole('button', { name: 'Trả lời', exact: true }).first()).toBeDisabled();
  await dialog.getByRole('button', { name: 'Thao tác bình luận' }).first().click();
  await expect(page.getByRole('menuitem', { name: 'Xóa bình luận' })).toBeEnabled();
});

test('SOCIAL_DISABLED on submit disables comment actions in popup and preview', async ({ page }) => {
  const row = { id: 1, postId: 10, body: 'Parent', replyToId: null, replyTo: null, author: base.author, createdAt: asOf, canDelete: false, reactions: { counts: {}, total: 0, viewerReaction: null } };
  await page.route('**/api/v1/posts/10/comments**', route => route.request().method() === 'POST'
    ? route.fulfill({ status: 409, json: { error: { code: 'SOCIAL_DISABLED', message: 'Tạm dừng tương tác' } } })
    : route.fulfill({ json: envelope([row]) }));
  await page.goto('/feed');
  await page.getByRole('button', { name: 'Bình luận', exact: true }).click();
  await page.getByRole('button', { name: 'Xem 1 bình luận', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('textbox', { name: 'Viết bình luận', exact: true }).fill('Hello');
  await dialog.getByRole('button', { name: 'Gửi bình luận', exact: true }).click();
  await expect(dialog.getByRole('button', { name: 'Thích', exact: true })).toBeDisabled();
  await expect(dialog.getByRole('button', { name: 'Trả lời', exact: true })).toBeDisabled();
  await dialog.getByRole('button', { name: 'Đóng', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Trả lời', exact: true })).toBeDisabled();
  await expect(page.getByRole('textbox', { name: 'Viết bình luận', exact: true })).toBeDisabled();
});

test('full comment loading uses 50 rows and bounded parallel batches while retaining page order', async ({ page }) => {
  let active = 0; let maxActive = 0;
  const completed: number[] = [];
  await page.route('**/api/v1/posts/10/comments**', async route => {
    const url = new URL(route.request().url());
    expect(url.searchParams.get('limit')).toBe('50');
    const current = Number(url.searchParams.get('page'));
    active++; maxActive = Math.max(maxActive, active);
    // Page 2 finishes after pages 3/4, forcing out-of-order network responses.
    await new Promise(resolve => setTimeout(resolve, current === 2 ? 180 : 30));
    completed.push(current); active--;
    await route.fulfill({ json: { data: [{ id: current, postId: 10, body: `Page ${current}`, replyToId: null, replyTo: null, author: base.author, createdAt: asOf, canDelete: false, reactions: { counts: {}, total: 0, viewerReaction: null } }], meta: { page: current, limit: 50, total: 201, totalPages: 5 } } });
  });
  await page.goto('/feed');
  await page.getByRole('button', { name: 'Bình luận', exact: true }).click();
  await expect(page.locator('[data-comment-id]')).toHaveCount(3);
  expect(await page.locator('[data-comment-id]').evaluateAll(items => items.map(item => item.getAttribute('data-comment-id')))).toEqual(['3', '4', '5']);
  expect(maxActive).toBe(3);
  expect(completed.indexOf(2)).toBeGreaterThan(completed.indexOf(3));
  expect(completed.at(-1)).toBe(5);
});
