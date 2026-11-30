import { expect, test, type Page, type Route } from '@playwright/test';
import { account, mockAuthApi } from './auth-ui-mocks';

const asOf = '2026-11-01T01:00:00.000Z';
const skill = { id: 1, code: 'AVERAGE', name: 'Trung bình', rank: 1, description: null };
const author = { id: 2, displayName: 'Lê Hoàng An', avatarUrl: null, skillLevel: skill };
const free = { id: 10, type: 'FREE', title: null, body: 'Một buổi tập thật vui cùng cộng đồng.', author, isAuthor: true, publishedAt: asOf, editedAt: null, isEdited: false, createdAt: asOf, images: [], reactions: { counts: { LIKE: 2 }, total: 2, viewerReaction: null }, commentCount: 3, recruitment: null };
const envelope = (data: unknown[]) => ({ data, meta: { page: 1, limit: 10, total: data.length, totalPages: 1, asOf } });

/** Feed reads only: the right-rail "open matches" widget also reads /api/v1/posts (type=MATCH_FINDING, hasOpenSlots). */
const feedReads = (reads: URLSearchParams[]) => reads.filter(read => !read.has('hasOpenSlots'));

async function openFeed(page: Page, posts: unknown[] = [free], handlers: Record<string, (route: Route) => unknown> = {}) {
  const reads: URLSearchParams[] = [];
  await mockAuthApi(page, { user: account(), handlers: {
    '/api/v1/skill-levels': route => route.fulfill({ json: { data: [skill] } }),
    '/api/v1/posts': route => { reads.push(new URL(route.request().url()).searchParams); return route.fulfill({ json: envelope(posts) }); },
    ...handlers,
  } });
  await page.goto('/feed'); return reads;
}

for (const width of [390, 1280]) test(`feed ${width}: share-only layout fits without overflow`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 }); const reads = await openFeed(page);
  await expect(page.getByText(free.body)).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Bảng tin cộng đồng' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Lọc bài viết', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Tìm người chơi', exact: true })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Kèo của bạn' })).toHaveCount(0);
  await expect.poll(() => feedReads(reads).at(-1)?.get('type')).toBe('FREE');
  expect(feedReads(reads).every(read => read.get('type') !== 'MATCH_FINDING')).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});

test('legacy query parameters never bring match-finding posts into Community', async ({ page }) => {
  const reads = await openFeed(page);
  await page.goto('/feed?type=MATCH_FINDING&district=Qu%E1%BA%ADn%207&hasOpenSlots=true');
  await expect(page).toHaveURL(/\/feed$/);
  await expect.poll(() => feedReads(reads).at(-1)?.get('type')).toBe('FREE');
  expect(feedReads(reads).at(-1)?.has('district')).toBe(false);
});

test('empty state keeps its single share action', async ({ page }) => {
  await openFeed(page, []);
  await expect(page.getByRole('heading', { name: 'Cộng đồng đang chờ câu chuyện của bạn' })).toBeVisible();
  await page.getByRole('button', { name: 'Viết bài đầu tiên' }).click(); await expect(page.getByRole('dialog')).toBeVisible();
});

test('post menu is keyboard operable and delete dialog returns focus and blocks closing while busy', async ({ page }) => {
  let release!: () => void; const gate = new Promise<void>(resolve => { release = resolve; }); let deletes = 0;
  await openFeed(page, [free], { '/api/v1/posts/10': async route => { if (route.request().method() === 'DELETE') { deletes++; await gate; return route.fulfill({ json: { data: { id: 10, deleted: true } } }); } return route.fulfill({ json: { data: free } }); } });
  const trigger = page.getByRole('button', { name: 'Thao tác bài viết' });
  await trigger.focus(); await page.keyboard.press('Enter'); await expect(page.getByRole('menuitem', { name: 'Chỉnh sửa bài viết' })).toBeFocused();
  await page.keyboard.press('Escape'); await expect(trigger).toBeFocused();
  await trigger.click(); await page.getByRole('menuitem', { name: 'Xóa bài viết' }).click();
  const dialog = page.getByRole('dialog', { name: 'Xóa bài chia sẻ?' }); await expect(dialog).toContainText('Bài viết sẽ không còn hiển thị trong cộng đồng.');
  await dialog.getByRole('button', { name: 'Giữ bài viết' }).click(); await expect(dialog).toHaveCount(0); await expect(trigger).toBeFocused(); expect(deletes).toBe(0);
  await trigger.click(); await page.getByRole('menuitem', { name: 'Xóa bài viết' }).click(); await dialog.getByRole('button', { name: 'Xác nhận xóa' }).click();
  await expect(dialog.getByRole('button', { name: 'Đang xóa…' })).toBeDisabled(); await page.keyboard.press('Escape'); await expect(dialog).toBeVisible();
  release(); await expect(page.getByRole('article')).toHaveCount(0); expect(deletes).toBe(1);
});

test('non-author menu offers report and never author actions', async ({ page }) => {
  const stranger = { ...free, isAuthor: false };
  await openFeed(page, [stranger]); await page.getByRole('button', { name: 'Thao tác bài viết' }).click();
  const report = page.getByRole('menuitem', { name: 'Báo cáo bài viết' });
  await expect(report).toBeEnabled(); await report.click();
  await expect(page.getByRole('dialog', { name: 'Báo cáo bài viết' })).toBeVisible();
  await expect(page.getByRole('menuitem', { name: 'Xóa bài viết' })).toHaveCount(0);
});

test('skill catalogue failure keeps its retry', async ({ page }) => {
  let failing = true;
  await openFeed(page, [free], { '/api/v1/skill-levels': route => failing ? route.fulfill({ status: 500, json: { error: { code: 'INTERNAL_ERROR' } } }) : route.fulfill({ json: { data: [skill] } }) });
  await expect(page.getByRole('alert')).toContainText('Không thể tải danh mục trình độ.'); failing = false; await page.getByRole('button', { name: 'Tải lại trình độ' }).click(); await expect(page.getByRole('alert')).toHaveCount(0);
});

test('reactions work like Facebook: click likes or removes, hover or ArrowUp opens the bar, updates are optimistic', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const sent: (string | null)[] = [];
  await openFeed(page, [{ ...free, reactions: { counts: {}, total: 0, viewerReaction: null } }], {
    '/api/v1/posts/10/reaction': route => { sent.push(route.request().method() === 'DELETE' ? null : route.request().postDataJSON().type); return route.fulfill({ status: 204, body: '' }); },
  });
  const article = page.getByRole('article');
  const like = article.getByRole('button', { name: 'Thích', exact: true });
  await like.click();
  await expect(article.getByRole('button', { name: 'Thích', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(article).toContainText('1 cảm xúc');
  await expect.poll(() => sent).toEqual(['LIKE']);

  // Hover opens the bar above the button; picking Love replaces Like.
  await page.mouse.move(0, 0);
  await like.hover();
  const bar = page.getByRole('group', { name: 'Cảm xúc bài viết' });
  await expect(bar).toBeVisible();
  await bar.getByRole('button', { name: 'Yêu thích' }).click();
  await expect(bar).toHaveCount(0);
  const love = article.getByRole('button', { name: 'Yêu thích', exact: true });
  await expect(love).toHaveAttribute('aria-pressed', 'true');
  await expect(article).toContainText('1 cảm xúc');
  await expect.poll(() => sent).toEqual(['LIKE', 'LOVE']);

  // A click on a chosen reaction removes it.
  await page.mouse.move(0, 0);
  await love.click();
  await expect(article.getByRole('button', { name: 'Thích', exact: true })).toHaveAttribute('aria-pressed', 'false');
  await expect(article).toContainText('0 cảm xúc');
  await expect.poll(() => sent).toEqual(['LIKE', 'LOVE', null]);

  // Keyboard: ArrowUp opens the bar, arrows move, Escape closes and returns focus.
  await article.getByRole('button', { name: 'Thích', exact: true }).focus();
  await page.keyboard.press('ArrowUp');
  await expect(bar.getByRole('button', { name: 'Thích', exact: true })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(bar.getByRole('button', { name: 'Yêu thích' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(bar).toHaveCount(0);
  await expect(article.getByRole('button', { name: 'Thích', exact: true })).toBeFocused();
});

test('a failed reaction restores the previous state', async ({ page }) => {
  await openFeed(page, [{ ...free, reactions: { counts: { LIKE: 2 }, total: 2, viewerReaction: null } }], {
    '/api/v1/posts/10/reaction': route => route.fulfill({ status: 500, json: { error: { code: 'INTERNAL_ERROR' } } }),
  });
  const article = page.getByRole('article');
  await article.getByRole('button', { name: 'Thích', exact: true }).click();
  await expect(article.getByRole('alert')).toBeVisible();
  await expect(article).toContainText('2 cảm xúc');
  await expect(article.getByRole('button', { name: 'Thích', exact: true })).toHaveAttribute('aria-pressed', 'false');
});

test('community home: result tab, open matches, open tournaments and the singles leaderboard come from the API', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const match = { ...free, id: 30, type: 'MATCH_FINDING', title: 'Đôi tối thứ 7', recruitment: {
    access: 'PUBLIC', postId: 30, requestId: 77, viewerRelation: null, hostId: 2, matchType: 'DOUBLES', status: 'OPEN',
    startAt: '2026-12-05T12:00:00.000Z', durationMinutes: 120, capacity: 4, minPlayers: 4, companionCount: 0, filledSlots: 2,
    hasOpenSlots: true, ended: false, skillRange: { min: { id: 1, name: 'Trung bình' }, max: { id: 1, name: 'Trung bình' } }, costNote: null,
  } };
  const tournament = { id: 5, name: 'Giải đơn chủ nhật', description: null, format: 'SINGLE_ELIMINATION', matchType: 'SINGLES', competitionType: 'OPEN',
    status: 'OPEN_FOR_REGISTRATION', participantLimit: 16, confirmedCount: 9, slotsLeft: 7, entryFee: 0, minSkillLevel: null, maxSkillLevel: null,
    venueNote: 'Sân Phú Nhuận', registrationStart: asOf, registrationEnd: '2026-12-01T00:00:00.000Z', tournamentStart: '2026-12-06T01:00:00.000Z', tournamentEnd: '2026-12-06T10:00:00.000Z' };
  const reads = await openFeed(page, [free], {
    '/api/v1/posts': route => {
      const params = new URL(route.request().url()).searchParams; reads.push(params);
      return route.fulfill({ json: envelope(params.get('type') === 'MATCH_FINDING' ? [match] : params.get('type') === 'TOURNAMENT_RESULT' ? [] : [free]) });
    },
    '/api/v1/tournaments': route => route.fulfill({ json: { data: [tournament], meta: { page: 1, limit: 12, total: 1, totalPages: 1 } } }),
    '/api/v1/tournament-rankings': route => route.fulfill({ json: { data: [{ position: 1, player: { id: 9, fullName: 'Doãn Chí Thanh', avatarUrl: null, level: { id: 1, name: 'Trung bình', rank: 1 } }, totalPoints: 93.75, tournamentsCounted: 2, bestPoints: 60 }], meta: { page: 1, limit: 20, total: 1, totalPages: 1, bestN: 4, windowMonths: 12 } } }),
  });
  await expect(page.getByRole('heading', { level: 1 })).toContainText('hẹn nhau');
  const matches = page.getByRole('region', { name: 'Kèo đang tìm người' });
  await expect(matches.getByRole('link', { name: /Đôi tối thứ 7/ })).toHaveAttribute('href', '/matchmaking/requests/77');
  await expect(matches).toContainText('Còn 2 chỗ');
  await expect(page.getByText('Đôi tối thứ 7')).toHaveCount(1); // never inside the feed itself
  await expect(page.getByRole('link', { name: /Giải đơn chủ nhật/ })).toHaveAttribute('href', '/tournaments/5');
  await expect(page.getByRole('region', { name: 'Bảng xếp hạng đơn' })).toContainText('93.75điểm');
  await page.getByRole('radio', { name: 'Kết quả giải' }).click();
  await expect.poll(() => feedReads(reads).at(-1)?.get('type')).toBe('TOURNAMENT_RESULT');
  await expect(page.getByRole('heading', { name: 'Chưa có kết quả giải nào' })).toBeVisible();
  await expect(page).toHaveURL(/\/feed$/);
});

test('community home hides the rail widgets and the tournament strip when there is no data', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openFeed(page, [free], {
    '/api/v1/tournaments': route => route.fulfill({ json: { data: [], meta: { page: 1, limit: 12, total: 0, totalPages: 0 } } }),
    '/api/v1/tournament-rankings': route => route.fulfill({ json: { data: [], meta: { page: 1, limit: 20, total: 0, totalPages: 0, bestN: 4, windowMonths: 12 } } }),
  });
  await expect(page.getByText(free.body)).toBeVisible();
  await expect(page.getByRole('region', { name: 'Kèo đang tìm người' })).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Bảng xếp hạng đơn' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Giải đấu đang mở đăng ký' })).toHaveCount(0);
});


test('comments open inside the feed card: latest three, Enter sends, the count rolls up', async ({ page }) => {
  const people = [1, 2, 3, 4].map(n => ({ id: 100 + n, postId: 10, body: `Bình luận số ${n}`, author: { id: 20 + n, displayName: `Người chơi ${n}`, avatarUrl: null }, createdAt: asOf, canDelete: false }));
  const sent: { body: string; clientRequestId: string }[] = [];
  await openFeed(page, [{ ...free, commentCount: 4 }], {
    '/api/v1/posts/10/comments': route => {
      if (route.request().method() === 'POST') {
        const payload = route.request().postDataJSON(); sent.push(payload);
        return route.fulfill({ status: 201, json: { data: { id: 200, postId: 10, body: payload.body, author: { id: 1, displayName: 'D01 Player', avatarUrl: null }, createdAt: asOf, canDelete: true } } });
      }
      // Oldest first, two per page: the card must read the last page for the latest ones.
      const pageNo = Number(new URL(route.request().url()).searchParams.get('page'));
      return route.fulfill({ json: { data: people.slice((pageNo - 1) * 2, pageNo * 2), meta: { page: pageNo, limit: 2, total: 4, totalPages: 2, asOf } } });
    },
  });
  const article = page.getByRole('article');
  const toggle = article.getByRole('button', { name: 'Bình luận', exact: true });
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click(); await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  const box = article.getByRole('textbox', { name: 'Viết bình luận' });
  await expect(box).toBeFocused();
  const thread = article.getByRole('region', { name: 'Bình luận' });
  await expect(thread.getByRole('listitem')).toHaveText([/Bình luận số 2/, /Bình luận số 3/, /Bình luận số 4/]);
  // "Xem tất cả" opens the full thread in a popup (no page change); Escape returns focus to it.
  const viewAll = thread.getByRole('button', { name: 'Xem tất cả 4 bình luận' });
  await viewAll.click();
  const dialog = page.getByRole('dialog', { name: 'Bình luận · 4' });
  await expect(dialog.getByText('Bình luận số 1', { exact: true })).toBeVisible(); await expect(page).toHaveURL(/\/feed$/);
  await dialog.getByRole('button', { name: 'Xem thêm bình luận' }).click();
  await expect(dialog.getByText('Bình luận số 4', { exact: true })).toBeVisible();
  await expect(dialog.getByRole('textbox', { name: 'Viết bình luận' })).toBeVisible();
  await page.keyboard.press('Escape'); await expect(dialog).toHaveCount(0); await expect(viewAll).toBeFocused();

  await box.fill('Dòng một'); await box.press('Shift+Enter'); await box.pressSequentially('Dòng hai');
  await expect(box).toHaveValue('Dòng một\nDòng hai');
  await box.press('Enter');
  await expect(box).toHaveValue(''); await expect(box).toBeFocused();
  expect(sent).toHaveLength(1); expect(sent[0].body).toBe('Dòng một\nDòng hai');
  await expect(thread.getByRole('listitem')).toHaveText([/Bình luận số 3/, /Bình luận số 4/, /Dòng một\s*Dòng hai/]);
  await expect(article.getByRole('button', { name: '5 bình luận', exact: true })).toBeVisible();
  await expect(thread.getByRole('button', { name: 'Xem tất cả 5 bình luận' })).toBeVisible();

  await toggle.click(); await expect(thread).toHaveCount(0);
});

test('feed comment send failure keeps the draft and shows the error', async ({ page }) => {
  await openFeed(page, [{ ...free, commentCount: 0 }], {
    '/api/v1/posts/10/comments': route => route.request().method() === 'POST'
      ? route.fulfill({ status: 500, json: { error: { code: 'INTERNAL_ERROR' } } })
      : route.fulfill({ json: { data: [], meta: { page: 1, limit: 20, total: 0, totalPages: 1, asOf } } }),
  });
  const article = page.getByRole('article');
  await article.getByRole('button', { name: /0 bình luận/ }).click();
  const box = article.getByRole('textbox', { name: 'Viết bình luận' });
  await box.fill('Hẹn sáng mai'); await article.getByRole('button', { name: 'Gửi bình luận' }).click();
  await expect(article.getByRole('alert')).toBeVisible(); await expect(box).toHaveValue('Hẹn sáng mai');
  await expect(article.getByRole('button', { name: /0 bình luận/ })).toBeVisible();
});

for (const width of [390, 1280]) test(`feed ${width}: scrolling loads more, pauses on error and retries the same page`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  const requests: URLSearchParams[] = [];
  let fail = true;
  await openFeed(page, [], {
    '/api/v1/posts': route => {
      const query = new URL(route.request().url()).searchParams;
      if (query.has('hasOpenSlots')) return route.fulfill({ json: envelope([]) });
      requests.push(query);
      const current = Number(query.get('page') ?? 1);
      if (current === 2 && fail) return route.fulfill({ status: 500, json: { error: { code: 'INTERNAL_ERROR' } } });
      const posts = current === 1
        ? Array.from({ length: 10 }, (_, index) => ({ ...free, id: 100 + index, body: `Bài chia sẻ số ${index}` }))
        : [{ ...free, id: 200, body: 'Bài viết ở trang thứ hai' }];
      return route.fulfill({ json: { data: posts, meta: { page: current, limit: 10, total: 11, totalPages: 2, asOf } } });
    },
  });
  await expect(page.getByText('Bài chia sẻ số 0', { exact: true })).toBeVisible();
  expect(requests.every(query => query.get('page') === '1')).toBe(true);
  await expect(page.getByRole('button', { name: 'Xem thêm bài viết' })).toHaveCount(0);
  await page.getByText('Bài chia sẻ số 9', { exact: true }).scrollIntoViewIfNeeded();
  const retry = page.getByRole('button', { name: 'Thử tải lại bảng tin', exact: true });
  await expect(retry).toBeVisible();
  expect(requests.filter(query => query.get('page') !== '1').map(query => query.get('page'))).toEqual(['2']);
  fail = false;
  await retry.click();
  await expect(page.getByText('Bài viết ở trang thứ hai', { exact: true })).toBeVisible();
  await expect(page.getByRole('article')).toHaveCount(11);
  const nextRequests = requests.filter(query => query.get('page') !== '1');
  expect(nextRequests.map(query => query.get('page'))).toEqual(['2', '2']);
  expect(nextRequests.every(query => query.get('asOf') === asOf)).toBe(true);
});
