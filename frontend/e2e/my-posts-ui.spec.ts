import { expect, test, type Page, type Route } from '@playwright/test';
import { account, mockAuthApi } from './auth-ui-mocks';

const asOf = '2026-12-12T05:00:00.000Z';
const skill = { id: 1, code: 'AVERAGE', name: 'Trung bình', rank: 1, description: null };
const me = account();
const author = { id: 1, displayName: 'D01 Player', avatarUrl: null, skillLevel: skill };

const freePost = {
  id: 101,
  type: 'FREE',
  title: null,
  body: 'Buổi đánh cầu sáng cuối tuần quá đã!',
  author,
  isAuthor: true,
  publishedAt: asOf,
  editedAt: null,
  isEdited: false,
  createdAt: asOf,
  images: [],
  reactions: { counts: { LIKE: 3 }, total: 3, viewerReaction: null },
  commentCount: 1,
  recruitment: null,
};

const resultPost = {
  id: 102,
  type: 'TOURNAMENT_RESULT',
  title: null,
  body: 'Cảm ơn đồng đội ở giải mùa đông.',
  author,
  isAuthor: true,
  publishedAt: asOf,
  editedAt: null,
  isEdited: false,
  createdAt: asOf,
  images: [],
  reactions: { counts: { LOVE: 5 }, total: 5, viewerReaction: null },
  commentCount: 2,
  recruitment: null,
  tournamentResult: {
    tournament: {
      id: 7,
      name: 'Giải đơn mùa đông 2026',
      matchType: 'SINGLES',
      completedAt: asOf,
      tournamentEnd: asOf,
    },
    champion: 'D01 Player',
    runnerUp: 'Trần Văn B',
    authorPlacement: 'CHAMPION',
  },
};

const envelope = (data: unknown[]) => ({
  data,
  meta: { page: 1, limit: 10, total: data.length, totalPages: data.length ? 1 : 0, asOf },
});

async function openMyPosts(
  page: Page,
  posts: unknown[] = [freePost, resultPost],
  handlers: Record<string, (route: Route) => unknown> = {},
) {
  const reads: URLSearchParams[] = [];
  await mockAuthApi(page, {
    user: me,
    handlers: {
      '/api/v1/posts': route => {
        if (route.request().method() !== 'GET') return route.continue();
        const params = new URL(route.request().url()).searchParams;
        reads.push(params);
        const type = params.get('type');
        const filtered = type
          ? posts.filter(item => (item as { type: string }).type === type)
          : posts;
        return route.fulfill({ json: envelope(filtered) });
      },
      ...handlers,
    },
  });
  await page.goto('/posts/mine');
  return reads;
}

for (const width of [390, 1280]) {
  test(`my-posts ${width}: renders personal wall with authorId filter and no horizontal overflow`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const reads = await openMyPosts(page);

    await expect(page.getByRole('heading', { name: 'D01 Player', level: 1 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Bài viết của tôi' })).toBeVisible();
    await expect(page.getByText(freePost.body)).toBeVisible();
    await expect(page.getByText(resultPost.body)).toBeVisible();
    await expect(page.getByText('· 2 bài viết')).toBeVisible();

    await expect.poll(() => reads.length).toBeGreaterThan(0);
    // Must never fire an unfiltered global feed request before profile loads.
    expect(reads.every(params => params.get('authorId') === '1')).toBe(true);
    expect(reads[0].has('type')).toBe(false);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  });
}

test('entry points from Community rail and account menu navigate to /posts/mine with Cộng đồng active', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await mockAuthApi(page, {
    user: me,
    handlers: {
      '/api/v1/skill-levels': route => route.fulfill({ json: { data: [skill] } }),
      '/api/v1/posts': route => route.fulfill({ json: envelope([freePost]) }),
    },
  });

  await page.goto('/feed');
  await page.getByRole('link', { name: 'Bài viết của tôi' }).click();
  await expect(page).toHaveURL(/\/posts\/mine$/);
  await expect(page.getByRole('navigation', { name: 'Điều hướng chính' }).getByRole('link', { name: 'Cộng đồng' }))
    .toHaveAttribute('aria-current', 'page');

  await page.goto('/profile');
  await page.getByRole('button', { name: 'Tài khoản của tôi' }).click();
  await page.getByRole('menuitem', { name: 'Bài viết của tôi' }).click();
  await expect(page).toHaveURL(/\/posts\/mine$/);
});

test('filter tabs switch between ALL, FREE, and TOURNAMENT_RESULT while keeping total count and empty states', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const reads = await openMyPosts(page, [freePost]);

  await expect(page.getByText('· 1 bài viết')).toBeVisible();
  await page.getByRole('radio', { name: 'Bài chia sẻ' }).click();
  await expect.poll(() => reads.at(-1)?.get('type')).toBe('FREE');
  await expect(page.getByText(freePost.body)).toBeVisible();

  await page.getByRole('radio', { name: 'Kết quả giải' }).click();
  await expect.poll(() => reads.at(-1)?.get('type')).toBe('TOURNAMENT_RESULT');
  await expect(page.getByRole('heading', { name: 'Bạn chưa chia sẻ kết quả giải nào' })).toBeVisible();
  // Overall post count in header stays at 1 even when viewing an empty filtered tab.
  await expect(page.getByText('· 1 bài viết')).toBeVisible();
});

test('empty state CTA opens composer, and deleting a post updates list and count', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await openMyPosts(page, []);
  await expect(page.getByRole('heading', { name: 'Bạn chưa có bài viết nào' })).toBeVisible();
  await page.getByRole('button', { name: 'Viết bài đầu tiên' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();

  let deleted = false;
  await openMyPosts(page, [freePost], {
    '/api/v1/posts/101': route => {
      if (route.request().method() === 'DELETE') {
        deleted = true;
        return route.fulfill({ json: { data: { id: 101, deleted: true } } });
      }
      return route.fulfill({ json: { data: freePost } });
    },
  });
  await expect(page.getByText('· 1 bài viết')).toBeVisible();
  await page.getByRole('button', { name: 'Thao tác bài viết' }).click();
  await page.getByRole('menuitem', { name: 'Xóa bài viết' }).click();
  await page.getByRole('button', { name: 'Xác nhận xóa' }).click();
  await expect.poll(() => deleted).toBe(true);
  await expect(page.getByRole('article')).toHaveCount(0);
  await expect(page.getByText('· 0 bài viết')).toBeVisible();
});

test('load failure shows error notice and retry recovers', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  let fail = true;
  await openMyPosts(page, [freePost], {
    '/api/v1/posts': route => fail
      ? route.fulfill({ status: 500, json: { error: { code: 'INTERNAL_ERROR', message: 'Lỗi máy chủ' } } })
      : route.fulfill({ json: envelope([freePost]) }),
  });

  await expect(page.getByRole('alert')).toBeVisible();
  fail = false;
  await page.getByRole('button', { name: 'Thử tải lại' }).click();
  await expect(page.getByText(freePost.body)).toBeVisible();
});
