import { expect, test, type Page, type Route } from '@playwright/test';
import { account, errorBody, mockAuthApi, type Account, type MockState } from './auth-ui-mocks';

const mockAuth = (page: Page, login?: (route: Route, state: MockState) => Promise<void>, user: Account | null = null) =>
  mockAuthApi(page, { login, user });
async function fill(page: Page) {
  await page.getByLabel('Email', { exact: true }).fill('player@example.com');
  await page.getByLabel('Mật khẩu', { exact: true }).fill('ExistingPassword!');
}
const submit = (page: Page) => page.getByRole('button', { name: 'Đăng nhập', exact: true });

test('validates fields, focuses the first error, and sends no invalid request', async ({ page }) => {
  const state = await mockAuth(page); await page.goto('/sign-in'); await submit(page).click();
  await expect(page.getByLabel('Email', { exact: true })).toBeFocused();
  await expect(page.getByText('Vui lòng nhập email.', { exact: true })).toBeVisible();
  await expect(page.getByLabel('Mật khẩu', { exact: true })).toHaveAttribute('aria-describedby', 'password-error');
  await page.getByLabel('Email', { exact: true }).fill('invalid'); await submit(page).click();
  await expect(page.getByText('Email không đúng định dạng.', { exact: true })).toBeVisible(); expect(state.calls).toBe(0);
});

test('password toggle is reachable by keyboard with visible focus', async ({ page }) => {
  await mockAuth(page); await page.goto('/sign-in');
  const restingShadow = await page.getByLabel('Mật khẩu', { exact: true }).evaluate(el => getComputedStyle(el).boxShadow);
  await page.getByLabel('Email', { exact: true }).focus();
  await page.keyboard.press('Tab'); await expect(page.getByLabel('Mật khẩu', { exact: true })).toBeFocused();
  expect(await page.getByLabel('Mật khẩu', { exact: true }).evaluate(el => el.matches(':focus-visible'))).toBe(true);
  expect(await page.getByLabel('Mật khẩu', { exact: true }).evaluate(el => getComputedStyle(el).boxShadow)).not.toBe(restingShadow);
  await page.keyboard.press('Tab'); await expect(page.getByRole('button', { name: 'Hiện mật khẩu' })).toBeFocused();
  await page.keyboard.press('Enter'); await expect(page.getByLabel('Mật khẩu', { exact: true })).toHaveAttribute('type', 'text');
  await expect(page.getByRole('button', { name: 'Ẩn mật khẩu' })).toHaveAttribute('aria-pressed', 'true');
});

for (const [code, status, text] of [
  ['AUTH_INVALID_CREDENTIALS', 401, 'Email hoặc mật khẩu không đúng'],
  ['AUTH_ACCOUNT_RESTRICTED', 403, 'Tài khoản của bạn đã bị hạn chế.'],
  ['AUTH_ACCOUNT_LOCKED', 429, 'Tài khoản tạm thời bị khóa'],
  ['AUTH_RATE_LIMITED', 429, 'Quá nhiều yêu cầu đăng nhập'],
  ['UNEXPECTED_INTERNAL_ERROR', 500, 'Đã xảy ra lỗi trong quá trình đăng nhập.'],
] as const) {
  test(`maps ${code} without leaking server messages or retrying`, async ({ page }) => {
    const state = await mockAuth(page, route => route.fulfill({ status, json: errorBody(code, [{ lockedUntil: '2026-11-17T10:30:00Z' }]) }));
    await page.goto('/sign-in'); await fill(page); await submit(page).click();
    await expect(page.getByRole('alert')).toContainText(text); await expect(page.getByRole('alert')).toBeFocused();
    await expect(page.getByText('Internal message must not be displayed', { exact: true })).toHaveCount(0);
    if (code === 'AUTH_ACCOUNT_LOCKED') await expect(page.getByRole('alert')).toContainText('Mở khóa lúc:');
    expect(state.calls).toBe(1);
  });
}

test.describe('outside Vietnam time zone', () => {
  test.use({ timezoneId: 'America/New_York' });
  test('shows the unlock time in Asia/Ho_Chi_Minh', async ({ page }) => {
    await mockAuth(page, route => route.fulfill({ status: 429, json: errorBody('AUTH_ACCOUNT_LOCKED', [{ lockedUntil: '2026-11-17T10:30:00Z' }]) }));
    await page.goto('/sign-in'); await fill(page); await submit(page).click();
    await expect(page.getByRole('alert')).toContainText('Mở khóa lúc: 17:30:00');
  });
});

test('a repeated identical error is focused again', async ({ page }) => {
  const state = await mockAuth(page, route => route.fulfill({ status: 401, json: errorBody('AUTH_INVALID_CREDENTIALS') }));
  await page.goto('/sign-in'); await fill(page); await submit(page).click();
  await expect(page.getByRole('alert')).toBeFocused();
  await page.getByLabel('Mật khẩu', { exact: true }).focus(); await page.keyboard.press('Enter');
  await expect.poll(() => state.calls).toBe(2);
  await expect(page.getByRole('alert')).toBeFocused();
});

test('the form heading is the first heading on the page', async ({ page }) => {
  await mockAuth(page); await page.goto('/sign-in');
  await expect(page.getByRole('heading').first()).toHaveText('Đăng nhập.');
});

test('server validation is associated with its field', async ({ page }) => {
  await mockAuth(page, route => route.fulfill({ status: 400, json: errorBody('VALIDATION_FAILED', [{ field: 'email' }]) }));
  await page.goto('/sign-in'); await fill(page); await submit(page).click();
  await expect(page.getByLabel('Email', { exact: true })).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#email-error')).toHaveText('Dữ liệu nhập không hợp lệ');
});

test('network failure retains input and permits explicit retry', async ({ page }) => {
  const state = await mockAuth(page, route => route.abort()); await page.goto('/sign-in'); await fill(page); await submit(page).click();
  await expect(page.getByRole('alert')).toContainText('Không thể kết nối đến máy chủ');
  await expect(page.getByLabel('Mật khẩu', { exact: true })).toHaveValue('ExistingPassword!');
  await submit(page).click(); await expect.poll(() => state.calls).toBe(2);
});

test('session expiry returns to Sign-in with a visible explanation', async ({ page }) => {
  const state = await mockAuth(page, undefined, account());
  await page.route('**/api/v1/players/me', async route => {
    state.user = null;
    await route.fulfill({ status: 401, json: errorBody('AUTH_SESSION_EXPIRED') });
  });
  await page.goto('/'); await expect(page).toHaveURL('/sign-in');
  await expect(page.getByRole('status')).toContainText('Phiên đăng nhập đã kết thúc.');
  await expect(submit(page)).toBeEnabled();
});

test('pending disables controls, respects reduced motion and blocks duplicates', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  let release!: () => void; const gate = new Promise<void>(resolve => { release = resolve; });
  const state = await mockAuth(page, async route => { await gate; await route.fulfill({ status: 401, json: errorBody('AUTH_INVALID_CREDENTIALS') }); });
  await page.goto('/sign-in'); await fill(page); await submit(page).click();
  await expect(page.getByRole('button', { name: 'Đang đăng nhập...' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Đang đăng nhập...' }).locator('svg')).toHaveCSS('animation-name', 'none');
  await expect(page.getByLabel('Email', { exact: true })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Hiện mật khẩu' })).toBeDisabled();
  await page.locator('form').evaluate(form => form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
  expect(state.calls).toBe(1); release(); await expect(page.getByRole('alert')).toBeVisible(); await expect(submit(page)).toBeEnabled();
});

for (const [role, target] of [['PLAYER', '/feed'], ['COURT_OWNER', '/owner'], ['ADMIN', '/admin/dashboard']] as const) {
  test(`redirects ${role}, trims email, and preserves an existing password`, async ({ page }) => {
    await mockAuth(page, async (route, state) => {
      expect(route.request().postDataJSON()).toEqual({ email: 'player@example.com', password: ' x ' });
      state.user = account(role); await route.fulfill({ json: { data: state.user } });
    });
    await page.goto('/sign-in'); await page.getByLabel('Email', { exact: true }).fill(' player@example.com ');
    await page.getByLabel('Mật khẩu', { exact: true }).fill(' x '); await submit(page).click(); await expect(page).toHaveURL(target);
    expect(await page.evaluate(() => JSON.stringify({ local: { ...localStorage }, session: { ...sessionStorage } }))).not.toContain(' x ');
  });
}

test('forced password change overrides the saved destination', async ({ page }) => {
  await mockAuth(page, async (route, state) => { state.user = account('PLAYER', true); await route.fulfill({ json: { data: state.user } }); });
  await page.goto('/wallet'); await expect(page).toHaveURL('/sign-in'); await fill(page); await submit(page).click();
  await expect(page).toHaveURL('/change-password'); await expect(page.getByRole('heading', { name: 'Bắt buộc đổi mật khẩu', exact: true })).toBeVisible();
});

test('returns to a saved permitted route', async ({ page }) => {
  await mockAuth(page); await page.goto('/wallet'); await expect(page).toHaveURL('/sign-in');
  await fill(page); await submit(page).click(); await expect(page).toHaveURL('/wallet');
});

test('discards a saved route outside the signed-in role area', async ({ page }) => {
  await mockAuth(page, async (route, state) => { state.user = account('ADMIN'); await route.fulfill({ json: { data: state.user } }); });
  await page.goto('/wallet'); await expect(page).toHaveURL('/sign-in'); await fill(page); await submit(page).click(); await expect(page).toHaveURL('/admin/dashboard');
});

test('retains the existing one-time CSRF refresh/retry', async ({ page, context }) => {
  await context.addCookies([{ name: 'csrf_token', value: 'initial', url: 'http://localhost:5197' }]);
  const state = await mockAuth(page, async (route, state) => {
    expect(route.request().headers()['x-csrf-token']).toBe('initial');
    if (state.calls === 1) return route.fulfill({ status: 403, json: errorBody('AUTH_CSRF_TOKEN_INVALID') });
    state.user = account(); return route.fulfill({ json: { data: state.user } });
  });
  await page.goto('/sign-in'); await fill(page); await submit(page).click(); await expect(page).toHaveURL('/feed');
  expect(state.calls).toBe(2); expect(state.refreshCalls).toBe(1);
});

for (const width of [320, 390, 768, 1024, 1280, 1440, 1920]) {
  test(`responsive ${width}px, primary color and unchanged registration link`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 }); await mockAuth(page); await page.goto('/sign-in');
    await expect(page.getByRole('heading', { name: 'Đăng nhập', exact: true })).toBeVisible();
    await expect(submit(page)).toHaveCSS('background-color', 'rgb(0, 107, 44)');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await expect(page.locator('[data-slot="hero-art"]')).toBeVisible();
    if (width < 1024) {
      await expect(page.locator('[data-slot="hero-title"]')).toBeHidden();
      await expect(page.getByLabel('Email', { exact: true })).toBeInViewport();
      await expect(submit(page)).toBeInViewport();
      const card = (await page.getByRole('main').boundingBox())!;
      expect(card.y).toBeLessThan(110);
      expect(await page.locator('[data-slot="sign-in-hero"]').evaluate(el => getComputedStyle(el).position)).toBe('absolute');
    }
    if (width >= 1024) {
      const title = (await page.locator('[data-slot="hero-title"]').boundingBox())!;
      const art = (await page.locator('[data-slot="hero-art"]').boundingBox())!;
      expect(art.y).toBeGreaterThan(title.y + title.height);
    }
    await page.screenshot({ path: `/tmp/smashpro-d01-v2/sign-in-${width}.png`, fullPage: true });
    await page.getByRole('link', { name: 'Tạo tài khoản', exact: true }).click(); await expect(page).toHaveURL('/register');
    await expect(page.getByRole('heading', { level: 1, name: 'Bạn đã gắn bó với cầu lông thế nào?', exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test('court art draws in, the rackets keep a looping rally, and reduced motion keeps the scene still', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await mockAuth(page); await page.goto('/sign-in');
  const art = page.locator('[data-slot="hero-art"]');
  await expect(art).toHaveAttribute('aria-hidden', 'true');
  await expect(art.locator('animateMotion')).toHaveAttribute('repeatCount', 'indefinite');
  await expect(art.locator('animateTransform')).toHaveCount(2);
  await expect(art.locator('path.motion-safe\\:animate-draw').first()).toHaveCSS('animation-name', 'draw');
  await expect(page.locator('main')).toHaveCSS('animation-name', 'rise');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(art.locator('animateMotion, animateTransform, animate')).toHaveCount(0);
  await expect(art.locator('path.motion-safe\\:animate-draw').first()).toHaveCSS('animation-name', 'none');
  await expect(page.locator('main')).toHaveCSS('animation-name', 'none');
});

test('the rally pauses while a form control has focus and resumes after', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await mockAuth(page); await page.goto('/sign-in');
  const paused = () => page.locator('[data-slot="hero-art"]').evaluate(svg => (svg as SVGSVGElement).animationsPaused());
  await expect.poll(paused).toBe(false);
  await page.getByLabel('Email', { exact: true }).focus();
  await expect.poll(paused).toBe(true);
  await page.getByLabel('Mật khẩu', { exact: true }).focus();
  await expect.poll(paused).toBe(true);
  await page.getByRole('link', { name: 'Về trang chủ' }).focus();
  await expect.poll(paused).toBe(false);
});

test('touch devices show the illustration and keep the form controls usable', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  try {
    await mockAuth(page); await page.goto('/sign-in');
    await expect(page.locator('[data-slot="hero-art"]')).toBeVisible();
    await page.getByLabel('Email', { exact: true }).tap();
    await expect(page.getByLabel('Email', { exact: true })).toBeFocused();
    await page.getByRole('button', { name: 'Hiện mật khẩu' }).tap();
    await expect(page.getByLabel('Mật khẩu', { exact: true })).toHaveAttribute('type', 'text');
  } finally { await context.close(); }
});

test('forgot password slides between steps, focuses the next field and animates its banners', async ({ page }) => {
  const later = new Date(Date.now() + 600_000).toISOString();
  await mockAuthApi(page, { handlers: {
    '/api/v1/auth/password/forgot': route => route.fulfill({ json: { data: { challengeId: 'c1', expiresAt: later, resendAvailableAt: later } } }),
    '/api/v1/auth/password/reset/verify': route => route.fulfill({ status: 400, json: errorBody('AUTH_OTP_INVALID') }),
  } });
  await page.goto('/forgot-password');
  await expect(page.getByText('Bước 1/3 · Nhập email')).toBeVisible();
  await page.getByLabel('Email', { exact: true }).fill('player@example.com');
  await page.getByRole('button', { name: 'Gửi mã xác minh' }).click();
  await expect(page.getByText('Bước 2/3 · Xác minh mã')).toBeVisible();
  await expect(page.getByLabel('Mã xác minh')).toBeFocused();
  await page.getByLabel('Mã xác minh').fill('123456'); await page.keyboard.press('Enter');
  await expect(page.getByRole('alert')).toHaveText('Mã xác minh không đúng. Vui lòng kiểm tra lại.');
  // The six-box field marks a rejected code until the next keystroke.
  await expect(page.getByLabel('Mã xác minh')).toHaveAttribute('aria-invalid', 'true');
  await page.getByLabel('Mã xác minh').press('Backspace');
  await expect(page.getByLabel('Mã xác minh')).not.toHaveAttribute('aria-invalid', 'true');
  await page.getByRole('button', { name: 'Đổi email' }).click();
  await expect(page.getByText('Bước 1/3 · Nhập email')).toBeVisible();
  await expect(page.getByLabel('Email', { exact: true })).toBeFocused();
  await expect(page.getByRole('alert')).toHaveCount(0);
});
