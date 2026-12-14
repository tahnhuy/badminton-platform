# Frontend Architecture & Design System

## Thư viện giao diện và cách tiếp cận thiết kế — Confirmed 2026-11-17

Người dùng đã xác nhận quyết định của nhóm và cho phép thực hiện D00 ngày 17/11/2026. Mục này và các quy tắc được cập nhật bên dưới thay thế hạn chế cũ về thư viện UI/CSS thuần. Nguồn quyết định công nghệ: `tech-stack.md`. Chỉ quyết định thư viện và phạm vi D00 được xác nhận; trạng thái Draft của các nội dung lịch sử chưa duyệt trong tài liệu không tự thay đổi. Shared docs vẫn cần review PR trước merge.

**1. Thư viện được phép**

| Nhu cầu | Thư viện | Quy tắc dùng |
| --- | --- | --- |
| Style | Tailwind CSS v4 (`@tailwindcss/vite`) | Viết style bằng class Tailwind. Không hard-code màu/khoảng cách; dùng token trong `@theme`. CSS thuần chỉ cho trường hợp Tailwind không làm được (ghi chú lý do). |
| Component | shadcn/ui trên Radix UI; `class-variance-authority`, `clsx`, `tailwind-merge` | Component sinh bởi shadcn đặt ở `src/components/ui/`, được sửa trực tiếp cho hợp thiết kế. Biến thể (variant) khai báo bằng `cva`; ghép class bằng hàm `cn()` ở `src/shared/utils/cn.ts`. Không tự viết lại dialog/menu/radio/tabs khi đã có bản Radix. |
| Icon | `lucide-react` | Chỉ dùng một bộ icon. Riêng logo quả cầu vẽ tay trong `components/common/shuttlecock-icon.tsx` (`Icons.tsx` đã bỏ ở đợt giao diện 2, 2026-11-30). |
| Chuyển động | `motion` | Chuyển bước/hiện ẩn khi có nhu cầu. Thời lượng 150–300 ms; CSS animation dùng cho hiệu ứng nhỏ, không cùng điều khiển thuộc tính với Motion. Luôn tôn trọng `prefers-reduced-motion` (`useReducedMotion` hoặc `MotionConfig reducedMotion="user"`). |
| Thông báo nổi | `sonner` | Một `<Toaster />` duy nhất ở `app/`; dùng cho phản hồi tạm thời, không thay cho thông báo lỗi ngay tại trường nhập. |
| Form | `react-hook-form` + `zod` | Mỗi form có một schema `zod` trong thư mục tính năng; wizard kiểm tra theo từng bước. Thông báo lỗi chọn theo `error.code` của API như hiện nay. |
| Dữ liệu từ server | TanStack Query | Một `QueryClient` duy nhất ở `app/`. Hàm gọi API vẫn đi qua `shared/api/http-client.ts` (CSRF, xử lý 401/403 giữ nguyên). Khóa truy vấn (query key) khai báo theo tính năng. Polling dùng `refetchInterval` theo khoảng thời gian trong `tech-stack.md`. Phiên đăng nhập vẫn do `AuthProvider` (React Context) quản lý. |
| Ngày giờ | `date-fns` | Dùng khi cần xử lý ngày; locale `vi` không thay quy tắc timezone `Asia/Ho_Chi_Minh`; giữ `Intl` nếu đã đủ. |
| Hiệu ứng | `canvas-confetti` | Tùy chọn cho màn kết quả đã có nghiệp vụ; dùng `disableForReducedMotion: true`, tải khi cần. |
| Biểu đồ | Recharts | Dashboard có API thật; lazy-load tại trang dùng; `react-is` khớp React đã cài. |

Vẫn **không** dùng: MUI, Ant Design, Chakra; CSS-in-JS; CSS Modules; Redux/Zustand hoặc thư viện state toàn cục khác.

**2. Vai trò của Figma**

Figma "Badminton SmashPro" là **tham khảo phong cách** (màu thương hiệu xanh, font Inter, bo góc, cảm giác chung), **không** bắt buộc khớp từng chi tiết bố cục. Nội dung ngoài phạm vi MVP trong Figma (§9.4) vẫn không được làm.

**3. Hệ thống thiết kế**

- Token (màu, font, bo góc, đổ bóng) khai báo một lần trong `src/index.css` bằng `@theme` của Tailwind, giữ giá trị hiện tại ở §6 làm điểm xuất phát (ví dụ `--color-brand: #006B2C`). Biến shadcn (`--primary`, `--background`, `--radius`…) ánh xạ sang các token này.
- Các trang được chuyển dùng token chung theo từng đợt. D00 kiểm tra layout Auth legacy hiện có; không làm lại các màn Auth đồng loạt.
- Mọi component mới phải đạt: điều khiển được bằng bàn phím, focus nhìn thấy được, vùng bấm tối thiểu 44 px, không dùng màu làm tín hiệu duy nhất.

**4. Cấu trúc thư mục bổ sung**

```text
frontend/src/
├── components/
│   ├── ui/            # component shadcn/ui (sinh bằng CLI, project sở hữu và sửa)
│   └── common/        # component dùng chung khác (DataTable, FilterToolbar, Icons…)
├── shared/utils/
│   └── cn.ts          # cn() = clsx + tailwind-merge
└── app/
    └── providers.tsx  # QueryClientProvider, MotionConfig, Toaster (cùng AuthProvider)
```

**5. Kế hoạch chuyển đổi**

**Ràng buộc người dùng nhắc lại 19/11/2026: chỉ thay giao diện, không đổi logic hoạt động.** Giữ luồng, validation/giá trị mặc định, điều hướng, quyền/phiên, điều kiện thao tác, dữ liệu và API/request behavior. Tách component/hook trình bày được phép khi hành vi không đổi; không dùng đợt UI để thay data layer hoặc sửa lỗi nghiệp vụ. Các thay đổi vượt UI đã có ở D02/D03/SH01 được phân biệt trong kế hoạch §2.1 và lịch sử; không tự hoàn tác hoặc coi đó là quyền mở rộng các đợt sau.

Các trang hiện có đã chứa nhiều luồng nghiệp vụ. Chuyển theo `plans/refactor_FE_add_lib/frontend-modernization-review-plan.md`: **D00 cập nhật tài liệu, kiểm kê/cài bổ sung và kiểm chứng nền; D01 chỉ trang đăng nhập sau khi D00 hoàn tất và người dùng xác nhận.** Người dùng cho phép triển khai tuần tự các đợt đã có ngày 19/11/2026: phân tích → triển khai UI → cleanup → kiểm chứng → cập nhật trạng thái → commit từng đợt → làm đợt kế tiếp; review tổng hợp cuối cùng. Nền/component bổ sung theo trang; không làm UI kit/shell hoặc Query migration toàn ứng dụng trước. Giữ legacy CSS cho consumer chưa chuyển; xóa selector sau khi consumer cuối đã chuyển. Không bắt khảo sát AUTH-31 hoặc backend chưa sẵn sàng chặn các trang đã có contract.

Từ D02, mỗi đợt bắt đầu bằng bước rà soát hiện trạng (plan §2.2, xác nhận 18/11/2026): rà soát UI/hành vi ngắn từ góc độ người dùng và thiết kế, ghi phạm vi/tiêu chí trước khi triển khai. Từ 19/11/2026 dùng báo cáo gọn, kiểm tra responsive 390/1280 px nhưng chỉ chụp ảnh khi cần và lưu kết quả chạy ngoài Git; quy tắc hiện tại ở kế hoạch §2. Theo ủy quyền mới ngày 19/11/2026, không cần dừng xin duyệt thường lệ; chỉ hỏi khi gặp blocker/quyết định chưa rõ hoặc cần đổi hướng/phạm vi. Không tự push.

**Quy tắc nền và dữ liệu:**

- Alias `@/*` → `src/*` ở TypeScript và Vite; shadcn utils alias trỏ `@/shared/utils/cn`.
- Layer thứ tự `theme, base, components, utilities` (lớp `legacy` đã bỏ ngày 2026-11-30); không thêm CSS trang vào `index.css`. Preflight có thể ảnh hưởng heading/list/image; phải kiểm tra trang cũ và focus, không coi layer là bảo đảm giao diện giữ nguyên.
- Một QueryClient; feature queries tiếp tục gọi `http-client`. Trước khi cache dữ liệu riêng, triển khai account-scoped keys, cleanup khi logout/đổi phiên, cancellation và invalidation. D00 chỉ kiểm tra providers hiện có, chưa chuyển feature.
- Retry chỉ lỗi mạng/5xx có thể phục hồi, không retry 401/403/abort/lỗi lập trình; mutation không tự retry. CSRF refresh một lần thuộc HTTP client. Chọn freshness/polling theo feature; Social không thêm fixed polling và Messaging giữ WebSocket/catch-up.
- Một Toaster cho thao tác tạm thời; field errors ở form. AuthProvider tiếp tục quản lý auth state; không đồng nhất auth context với server session storage.
- Màn mới dùng giao diện sáng và project tokens; chưa triển khai dark mode. Các màn cũ giữ cách trình bày hiện có đến đợt của chúng. Reduced-motion áp dụng cả CSS và hiệu ứng ngoài Motion.
- Chỉ tạo primitive có consumer. Chưa có `components/ui/` không chặn nghiệm thu D00; primitive trang đăng nhập thuộc D01.

---

## Ảnh hưởng UI ngày 2026-11-08 — 2026-11-08

UI working tree dùng Chốt kèo cho Singles/Doubles/GROUP, nút host loại thành viên và tạo/mở nhóm chat; Kèo của bạn gồm cả host và thành viên. Các nút tự rút/loại phải bị vô hiệu hóa sau thanh toán booking thành công, đồng thời backend bắt buộc kiểm tra; phần này chưa triển khai. Giữ đánh giá kỹ năng/thái độ để tham khảo, bỏ thông điệp nâng trình từ rating; bổ sung thành tích giải chuyên nghiệp trên Social/profile. Thiết kế UI ví và hai loại giải còn TBD. Palette bổ sung theo index.css: info #1D4ED8, success #006B2C, caution #8A5A00 cùng các nền/hover tương ứng; không coi là thay đổi Figma đã được xác nhận.

---

**Status:** Draft
**Owner:** Frontend
**Design source:** Figma file **“Badminton SmashPro”** (`fileKey: D9NrjgxLpE066BcE5Sk8HD`)
**Implemented source:** `frontend/src/`

This document is the single consolidated reference for the React frontend: its
application architecture, route/navigation map, shared layer, design system,
feature module map, and the Figma screen inventory that the UI implements.

It does not replace higher-authority documents. Where a statement here conflicts
with an authoritative document, that document wins and this file must be
corrected (see `docs/documentation-guide.md` §4.3).

## 1. Purpose, Scope, and Authority

### 1.1 What this document owns

- Frontend application architecture: folder layout, app boundary, providers,
  routing, route guards, and the per-role navigation model.
- The shared frontend layer: HTTP client, auth/session handling, shared hooks,
  shared utilities, and shared presentational UI.
- The design system: design tokens, typography scale, color palette, radii,
  shadows, and reusable UI patterns as derived from Figma and implemented in
  `frontend/src/index.css`.
- The Figma screen inventory (screen codes `P##` / `O##` / `A##`) mapped to
  features and routes.
- Frontend cross-cutting behavior: async state handling, polling, modal
  accessibility, formatting, and responsive rules.

### 1.2 What this document does NOT own

- Global technology decisions (React, `react-router-dom`, same-origin topology,
  polling intervals): `docs/architecture/tech-stack.md`.
- Global coding, naming, API, and testing conventions: `docs/architecture/conventions.md`.
- Business rules and configuration values: `docs/business-rules-config-matrix.md`.
- Feature API contracts, state machines, and acceptance criteria: the relevant
  feature Tech Design under `docs/features/`.
- Business behavior and user journeys: the relevant feature PRD.
- The consolidated database schema: `docs/architecture/database-schema.md`.

This document summarizes how the frontend implements approved decisions. It must
not introduce new business rules, API contracts, or global technology choices.

### 1.3 Authority order for frontend work

1. Global scope, roles, MVP boundaries: `PROJECT-BRIEF.md`.
2. Documentation process and ownership: `docs/documentation-guide.md`.
3. Global technology and constraints: `docs/architecture/tech-stack.md`.
4. Global schema: `docs/architecture/database-schema.md`.
5. Global conventions: `docs/architecture/conventions.md`.
6. This document: frontend architecture, routes, shared layer, design system.
7. Feature PRD and Tech Design: feature-specific behavior, API mapping, states.
8. `docs/business-rules-config-matrix.md`: business rules and configuration.

### 1.4 Relationship to the Figma design

- The Figma file **“Badminton SmashPro”** is a **design/UX reference**, not an
  authority for scope or behavior. Scope and behavior are owned by
  `PROJECT-BRIEF.md`, the feature PRD/Tech Design, and
  `docs/business-rules-config-matrix.md`.
- The delivered Figma contains screen content that is **outside the approved
  MVP** (for example ELO/MMR ranking, OAuth/social
  sign-in, “remember me”, MFA/2FA, wallet/SmashPay, escrow,
  KYC/CCCD identity verification, court/facility rating, ELO-based seeding, and
  admin system configuration). This content **must not be implemented**; it is
  catalogued in §9.4 so agents recognize and exclude it.
- When Figma and the specs disagree, the specs win. The divergence must be
  surfaced (Figma corrected or a scope change approved), not silently resolved
  (`.agents/AGENTS.md` §11, `docs/documentation-guide.md` §4.3).
- Figma is a style reference for brand, typography and visual language; pixel-for-pixel layout matching is not required. Feature behavior and scope remain governed by the specifications.

## 2. Confirmed Frontend Stack and Constraints

From `docs/architecture/tech-stack.md` and `docs/architecture/conventions.md`
(do not re-decide these here):

| Area | Decision | Source |
| --- | --- | --- |
| Web framework | React (TSX) | `tech-stack.md` Frontend Technology |
| Routing | `react-router-dom` | `tech-stack.md` Frontend Technology |
| Build tool | Vite (dev server port `5173`) | `tech-stack.md`, `frontend/vite.config.ts` |
| Language | TypeScript | `tech-stack.md` |
| Auth | Opaque server-side session cookie `sid`; no JWT | `tech-stack.md`, Auth Tech Design |
| CSRF | Double-submit cookie `csrf_token` → `X-CSRF-Token` header | `tech-stack.md`, `conventions.md` |
| Origin | Frontend and `/api` on one origin (dev: Vite proxy `/api` → `http://localhost:3000`) | `tech-stack.md` |
| API prefix | `/api/v1/` | `conventions.md` |
| Pagination | Offset-based `page` + `limit`; response `meta: { page, limit, total, totalPages }` | `conventions.md` |
| Error shape | `{ error: { code, message, details } }` | `tech-stack.md`, `conventions.md` |
| Real-time | HTTP polling 5–10s (booking/monitoring); in-app notification polling; Messaging: WebSocket `/api/v1/ws/messaging` + REST `afterSeq` catch-up (2026-11-01) | `tech-stack.md`, Messaging Tech Design §7.7 |
| E2E tests | Playwright under `frontend/e2e/` | `tech-stack.md`, `conventions.md` |
| Lint | `oxlint` | `frontend/.oxlintrc.json`, `frontend/package.json` |

The frontend libraries confirmed in `tech-stack.md` are allowed. Do not add CSS Modules, CSS-in-JS, MUI/Ant Design/Chakra, or an application-wide Redux/Zustand store. Auth state stays in React Context; Query owns only server resources explicitly migrated to it. Installing a dependency is not completion of its consumers or a reason to rewrite working hooks.

## 3. Directory Layout and Conventions

Feature-first, with an application boundary and a shared area. This is enforced
by `docs/architecture/conventions.md` (Frontend Conventions).

New contributors can start with the [frontend README](<../../../../../frontend/README.md>) for a short guide to folder ownership, Tailwind/tokens, remaining legacy CSS and adding a page. This document remains the detailed architecture and design-system reference.

```text
frontend/
├── e2e/                      # Playwright end-to-end tests
├── public/                   # static assets (favicon, icons.svg, avatar images)
├── src/
│   ├── app/                  # route composition + app-wide providers + role home
│   │   ├── router.tsx
│   │   └── role-home.ts
│   ├── components/
│   │   ├── ui/               # shadcn/Radix primitives, added when used
│   │   └── common/           # shared composed UI
│   │       ├── data-table.tsx
│   │       ├── filter-toolbar.tsx
│   │       └── shuttlecock-icon.tsx
│   ├── features/
│   │   ├── admin/            # pages, components, services, types, utils
│   │   ├── auth/             # pages, auth-api, auth-provider, auth-context
│   │   ├── booking/          # pages, components, hooks, services, types, utils
│   │   └── player/           # shared player shell (PlayerLayout/Header/Footer)
│   ├── shared/
│   │   ├── api/http-client.ts
│   │   ├── auth/require-auth.tsx
│   │   ├── hooks/use-return-focus.ts
│   │   └── utils/formatDate.ts
│   ├── index.css             # global design tokens + shared classes
│   └── main.tsx              # entry: StrictMode → AppProviders → RouterProvider
├── index.html                # lang="vi", title "SmashPro - Badminton Platform"
├── vite.config.ts
├── playwright.config.ts
└── .env.example              # VITE_SUPPORT_CONTACT
```

Rules:

- Feature code lives under `frontend/src/features/<capability>/` (UI, hooks, API
  clients, feature state).
- Route composition and application-wide providers live in `frontend/src/app/`.
- New shadcn/Radix primitives live in `frontend/src/components/ui/`; shared composed UI and compatibility wrappers live in `components/common/`. Keep DataTable/FilterToolbar feature-agnostic.
- Genuinely shared hooks/utilities live in `frontend/src/shared/hooks/` and
  `frontend/src/shared/utils/`; do not duplicate them per feature.
- Use `kebab-case` for feature folders and multi-word filenames; React components
  and types use `PascalCase`; hooks use `usePascalCase`.
- A file must not exceed 1000 lines; a function must not exceed 50 lines
  (`conventions.md`). Files that approach this limit must be split.
- Tables and filter controls are shared UI (`DataTable`, `FilterToolbar`).
  Features compose them via props; do not fork or copy them.

## 4. Application Boundary (`frontend/src/app/`)

### 4.1 Entry and providers

`main.tsx` composes `StrictMode` → `AppProviders` → `RouterProvider`. `AppProviders` owns QueryClientProvider, MotionConfig, AuthProvider and one Sonner Toaster; auth remains in AuthProvider.
`AuthProvider` (`features/auth/auth-provider.tsx`) owns session state and calls
`GET /api/v1/auth/me` once on mount. It registers the global auth-error handler
on the shared HTTP client only after the initial `/me` settles, so a logged-out
visitor’s expected `401` does not surface as “session expired”.

### 4.2 Route map

Routes are defined in `frontend/src/app/router.tsx`. Guards are enforced by
`RequireAuth` (`shared/auth/require-auth.tsx`), which is UX shaping only — the
server remains the authority.

| Path | Access | Element | Figma screens | Governing spec |
| --- | --- | --- | --- | --- |
| `/sign-in` | public | `SignInPage` | P01 | `docs/features/platform/authentication-authorization/` |
| `/register` | public | `RegisterPage` (`features/auth/register/`, survey-first wizard, lazy) | P02, prototype `docs/design/smashpro-auth-v3` | registration with skill survey and withdrawal PIN (AUTH-31); starts the email OTP flow |
| `/register/verify` | public + challenge | `RegisterVerifyPage` (email OTP, lazy) | same | email-otp plan §3.1 (2026-11-24); verifying creates the account but does not sign in (PRD Decision #28), the result screen's only action leads to `/sign-in` |
| `/forgot-password` | public | `ForgotPasswordPage` | same | email-otp plan §3.2 (2026-11-24): email → OTP → new password; `?email=` pre-fills the field (link in the Court Owner account-created email) |
| `/hop-tac` | public (signed in or not; outside `HomeGate`) | `PartnershipRequestPage` (`features/partnership/`, lazy) | — | `docs/features/court-owner/partnership-request/` (OPR-05); linked from the landing court-owner band, landing footer and sign-in page |
| `/register/result` | `PLAYER` (outside `PlayerLayout`) | `RegisterResultPage` (skill survey result) | prototype `docs/design/smashpro-auth-v3` | same (AUTH-31, decided 2026-11-22); reload reads `GET /api/v1/players/me/skill-survey`; opened from the own profile (AUTH-32) |
| `/change-password` | any authenticated | `ChangePasswordPage` | P43 | Forced first change (no OTP) or voluntary change after email OTP; password policy §8 / Decision #8 |
| `/` (index) | public | Visitor → `LandingPage` (AUTH-34, Ready 2026-11-22); signed-in → role home (`PLAYER` → `/feed` per SH01) | prototype `docs/design/smashpro-landing-v1` | Auth PRD "Public landing page" and §7.8; until AUTH-34 ships, `/` stays Player-only and redirects to `/feed` |
| `/profile` | `PLAYER` + `PlayerLayout` | `PlayerProfilePage` + shared live `ProfileProvider` | P44, P04/P85 adaptations | Player Profile PRD §9.1/§9.3, Tech Design §9.0; real name/avatar, unavailable aggregates |
| `/courts` | `PLAYER` | `CourtSearchPage` | P06 (facility P07) | `docs/features/booking/player-booking/` |
| `/courts/:courtId` | `PLAYER` | `CourtDetailPage` | P08 / P09 / P10 | same |
| `/bookings` | `PLAYER` | `MyBookingsPage` | P39 | same |
| `/bookings/:bookingId` | `PLAYER` | `BookingDetailPage` | P14 | same |
| `/notifications` | `PLAYER` + `PlayerLayout` | `NotificationsPage` (All/Unread, paginated; header dropdown entry) | P05, P81 | `docs/features/platform/notifications/` (NTF-04; UI-REDO for final visuals) |
| `/notifications/:id` | `PLAYER` + `PlayerLayout` | `NotificationDetailPage` (mark read on open; CTA only when resolver returns `resourcePath`) | P45 | same (NTF-05) |
| `/matchmaking` | `PLAYER` | `MatchmakingPage` (my requests + create) | P19, P20, P24 | `docs/features/matchmaking/matchmaking/` |
| `/matchmaking/requests/:requestId` | `PLAYER` | `MatchmakingRequestDetailPage` (candidates + invitations) | P20, P64 | same |
| `/matchmaking/invitations` | `PLAYER` | `MatchmakingInvitationsPage` (received/sent) | — | same |
| `/matchmaking/matches` | `PLAYER` | `MyMatchesPage` (paginated list) | P23 | same |
| `/matchmaking/matches/:matchId` | `PLAYER` | `MatchDetailPage` (leave; owner booking link) | P23, P47, P67 | same |
| `/tournaments` | authenticated (`RequireAuth` + `TournamentLayout`: Player shell for Player; light shell for other roles) | `TournamentsPage` (lazy; filters incl. dates and "Sắp đấu", search, cards) | P26 | `docs/features/tournament/` (TRN-07; guest access removed at project owner's request, 2026-12-06) |
| `/tournaments/mine` | `PLAYER` | `MyTournamentsPage` (`?role=registered\|organized\|invited`) | P27 | same |
| `/tournaments/rankings` | authenticated | `RankingsPage` (Singles/Doubles, level filter) | — | same (TRN-18) |
| `/tournaments/join/:token` | `PLAYER` | `TeamJoinPage` (Doubles invite link) | — | same (TRN-09) |
| `/tournaments/:id` | authenticated | `TournamentDetailPage` (lazy; info, participants, bracket, schedule by time/court; wallet registration; guests redirect to `/sign-in` before content loads) | P27 | same |
| `/tournaments/new`, `/tournaments/:id/manage` | `PLAYER` (Organizer = creator) | `TournamentManagePage` (lazy; `?section=setup\|participants\|seeds\|schedule\|matches\|finish`) | P28… | same (TRN-08) |
| `/owner` | `COURT_OWNER` + `OwnerLayout` | `OwnerDashboard` | O01 | `docs/features/court-owner/` |
| `/owner/facilities` | `COURT_OWNER` | `OwnerFacilityPage` (submission/edit/resubmit/reviews; tabs `?tab=info\|courts\|reviews\|handover`, court editor drawer via `?courtId=`) | O02/O03/O09–O12 | same |
| `/owner/pricing` | `COURT_OWNER` | `OwnerPricingPage` (one court, explicit pricing ID) | O04/O13/O14 | same |
| `/owner/schedule` | `COURT_OWNER` | `OwnerSchedulePage` (day calendar, maintenance drawer, history/detail; tabs `?tab=grid\|list\|history`) | O05/O06/O15 | same; cancellation CO-05/CO-08 remains blocked |
| `/owner/account` | `COURT_OWNER` | `OwnerAccountPage` (existing Auth identity/actions; business name read-only; self-service contact phone via `/owner/profile`) | O08 | same |
| `/owner/notifications` | `COURT_OWNER` + `OwnerLayout` | `NotificationsPage` (All/Unread, paginated; Owner header bell) | P05, P81 | `docs/features/platform/notifications/` (NTF-08) |
| `/owner/notifications/:id` | `COURT_OWNER` + `OwnerLayout` | `NotificationDetailPage` (mark read on open; CTA only when resolver returns `resourcePath`) | P45 | same (NTF-08) |
| `/profile/contact` | `PLAYER` + `PlayerLayout` | `PlayerContactPage` (optional private phone) | PP-07 | `docs/features/player/profile/` |
| `/admin` | `ADMIN` | `<Outlet/>` → redirect to `/admin/users` | — | — |
| `/admin/users` | `ADMIN` | `UserManagementPage` | A02 (A03, A15) | `docs/features/admin/user-management/` |
| `/admin/courts` | `ADMIN` | `CourtManagementPage` | A04 (A05, A16) | `docs/features/admin/court-management/` |
| `/admin/partnership-requests` | `ADMIN` + Admin shell | `PartnershipRequestsPage` (`features/admin/partnership/`; status tabs with counts, search, province and submission-date filters, detail panel, approve/reject dialogs; `?id=` opens a request from an Admin notification; sidebar badge = pending count) | — | `docs/features/court-owner/partnership-request/` (OPR-06) |
| `/admin/courts/:facilityId/reviews` | `ADMIN` | `FacilityReviewPage` (onboarding/address decisions and history) | CM-05 | `docs/features/admin/court-management/` |
| `/admin/dashboard` | `ADMIN` | `AdminDashboardPage` | A01 | `docs/features/admin/dashboard/` |
| `/admin/tournaments` | `ADMIN` | `AdminTournamentsPage` (list all, cancel with refunds; TRN-12) | A06 (A07, A14) | `docs/features/tournament/` + `PROJECT-BRIEF.md` §4 |
| `/admin/reports` | `ADMIN` | `ReportManagementPage` (list/filter/detail evidence/resolve/hide; base UI-REDO; `?reportId=` opens detail from an Admin notification) | A08 (A09) | `docs/features/admin/report-management/` |
| `/admin/configs` | `ADMIN` + Admin shell | `SystemConfigPage` (`?key=` filters from an Admin notification) | A19 | `docs/plans/08_cau-hinh-he-thong.md` |
| `/admin/notifications` | `ADMIN` + Admin shell | `AdminNotificationsPage` (same All/Unread list; header bell) | P05, P81 | `docs/features/platform/notifications/` |
| `/admin/notifications/:id` | `ADMIN` + Admin shell | `AdminNotificationDetailPage` (mark read on open; CTA only when resolver returns `resourcePath`) | P45 | same (NTF-05) |
| `/admin/finance` | `ADMIN` + Admin shell | Redirect to `/admin/finance/overview` | — | `docs/plans/14_quan-ly-tai-chinh-admin.md` |
| `/admin/finance/:section` | `ADMIN` + Admin shell | `AdminFinancePage` base: overview, transactions, wallets, top-ups, payouts, refunds, owner earnings, reconciliation, reports, audit (`UI-REDO`) | FIN-01→FIN-14 | same |
| `/admin/wallet` | `ADMIN` + Admin shell | Redirect to `/admin/finance/payouts` (search preserved) | — | compatibility |
| `/admin/wallet/payouts` | `ADMIN` + Admin shell | Redirect to `/admin/finance/payouts` (`?payoutId=` preserved) | — | compatibility |
| `/admin/wallet/refunds` | `ADMIN` + Admin shell | Redirect to `/admin/finance/refunds` (`?paymentId=` preserved) | — | compatibility |
| `/admin/wallet/reconciliation` | `ADMIN` + Admin shell | Redirect to `/admin/finance/reconciliation` | — | compatibility |
| `*` | — | `<Navigate to="/" replace/>` | — | — |

The `Figma screens` column is the target screen and is a design reference only;
some screen content is outside approved scope (§9.4) and must not be implemented.
Several routes are not yet implemented and are listed in §9.

### 4.3 Guard behavior (`RequireAuth`)

- `status === 'loading'` → render a loading screen; no redirect.
- unauthenticated / no user → `<Navigate to="/sign-in" state={{ from }} replace/>`.
- `status === 'passwordChangeRequired'` → force `/change-password` (unless already there).
- authenticated but role not in `allowedRoles` → render `AccessDeniedPage` (not a
  redirect to sign-in).
- otherwise → render children/`Outlet`.
- After sign-in, a saved destination permitted for the signed-in role restores its pathname, query and hash (2026-12-06); forced password change still takes priority.

### 4.4 Role home (`app/role-home.ts`)

`getRoleHomePath(role)`: `ADMIN → /admin/dashboard` (since the Admin Dashboard work), `COURT_OWNER → /owner`, `PLAYER → /feed` (SH01, human-approved 2026-11-18). The Player index `/` redirects to `/feed`; after AUTH-34 a visitor at `/` sees the public landing page instead of being sent to `/sign-in`. Used after sign-in/registration and by return-home links. Successful password change follows the separate D02 sign-out/sign-in flow.

## 5. Shared Layer

### 5.1 HTTP client (`shared/api/http-client.ts`)

The approved transport boundary for auth, booking, and (target) all features.

- `ApiError` carries `statusCode`, stable `code`, and `details[]`.
- Reads the CSRF token from the `csrf_token` cookie and sends `X-CSRF-Token` on
  `POST`/`PUT`/`PATCH`/`DELETE`.
- `credentials: 'same-origin'`; JSON body/content-type handling; `204` → `undefined`.
- Non-OK responses are parsed into `ApiError` from `{ error: { code, message, details } }`.
- CSRF retry: on `403 AUTH_CSRF_TOKEN_INVALID`, it calls `GET /api/v1/auth/me`
  once to refresh the cookie, then retries the original request once.
- Global auth signaling: `401 AUTH_SESSION_INVALID|AUTH_SESSION_EXPIRED` →
  `SESSION_INVALID` handler; `403 AUTH_PASSWORD_CHANGE_REQUIRED` →
  `PASSWORD_CHANGE_REQUIRED` handler. Handlers are registered by `AuthProvider`.
- Base URL is relative (`/api/v1/...`); the single-origin rule lets Vite proxy
  `/api` to the backend in development.

### 5.2 Auth handling

- `AuthProvider` holds `{ status, user, sessionMessage, signIn, register, signOut,
  changePassword, refreshUser }`.
- `features/auth/auth-api.ts` exposes `authApi` (`register`, `signIn`, `signOut`,
  `me`, `changePassword`, `listSkillLevels`) via `httpClient`.
- User-facing auth messages are chosen from `error.code`, never the server
  `message` string (Auth Tech Design).
- The session token is never placed in `localStorage`/`sessionStorage`.

### 5.3 Shared hooks and utilities

- `components/ui/dialog.tsx` provides Radix focus trapping/Escape/scroll lock. `shared/hooks/use-return-focus.ts` and `shared/utils/dialog-focus.ts` preserve consumer-specific focus behavior without attaching a second focus trap. The unused legacy Dialog/useModalA11y implementation was removed after the migration.
- `shared/utils/formatDate.ts` — `vi-VN` `dd/mm/yyyy`, or `—` for null/invalid.
- `shared/time-range.ts` — `TimeRangePreset` (`day` \| `week` \| `month` \| `year` \| `custom`),
  `TimeRangeValue`, preset labels (Ngày này, Tuần này, Tháng này, Năm này, Tùy chọn), ISO-date helpers,
  `timeRangeProblem` (custom needs `endDate >= startDate`, no future date, at most 366 days; a single day is valid),
  `resolveTimeRangeDates` (`week` = Monday through today) and `describeTimeRange`. Reuse this contract for any
  feature that filters by time; do not redefine presets per feature. Each page owns its range state (revised 2026-12-09).
- Feature formatting that is genuinely cross-feature should graduate to
  `shared/utils/`; feature-only formatting stays in the feature.

### 5.4 Shared UI primitives (`components/common/`)

- `data-table.tsx` / `DataTable<T>` — typed table with `ColumnDef<T>`, loading skeleton rows, empty
  state, optional selection (select-all + indeterminate), optional row click.
- `filter-toolbar.tsx` / `FilterToolbar` — the one filter bar of Admin lists (revised 2026-12-09): search input,
  `FilterSelectConfig[]` on a fixed grid (labels never change the layout), an `extraFields` slot for
  feature inputs, a `sort` control (sorting is not a filter: no chip, not counted), an optional `timeRange`
  (shared `TimeRangeFilter`, with a chip when it differs from the page default), active-filter chips, clear-all
  and result count. Below the `@3xl` container width only search and a "Bộ lọc (n)" button show; the rest opens in place.
- `filter-tabs.tsx` / `FilterTabs` — status tabs with per-status counts, used above the filter bar.
- `shuttlecock-icon.tsx` — the hand-drawn SmashPro shuttlecock mark (lucide has none); every other icon uses lucide.
- `TimeRangeFilter` — time-range filter shared by Admin screens. Presets: `day` (Ngày này), `week` (Tuần này),
  `month` (Tháng này), `year` (Năm này) and `custom` (Tùy chọn). `custom` opens a popover with `Từ ngày`/`Đến ngày`
  inputs, so it never changes the height of the bar; moving one date past the other drags the other along, and the
  Apply action is disabled until `timeRangeProblem` is empty. `value` may be `null` for an optional filter. Emits a
  `TimeRangeValue` (`shared/time-range.ts`).

These components are presentational and feature-agnostic. Feature code supplies
feature-specific columns, data, and filter props; it must not reimplement table
or filter UI.

## 6. Design System

### 6.1 Source of truth for tokens

Figma “Badminton SmashPro” provides style references. Runtime tokens live in `frontend/src/index.css`: `@theme static` emits brand/font/radius/shadow values, base `:root` holds the surface/ink/border values of the semantic tokens (the legacy names were removed on 2026-11-30), and `@theme inline` maps shadcn semantic colors. New UI uses the shared tokens/scale rather than hard-coded design values; the palette below is the starting point.

### 6.2 Typography

- Sans: **Inter** (weights 400/500/600/700/800), fallback system stack.
- Mono: **JetBrains Mono** (500/700); Figma uses `Liberation Mono` for code/ID
  labels — treat them as the same “mono/code” role.
- Loaded from Google Fonts in `index.html`.
- Type scale observed in Figma (implemented via inline styles/classes):

| Role | Size / line-height | Weight | Notes |
| --- | --- | --- | --- |
| Hero display | 48 / 56 | 800 | letter-spacing −1.44px |
| Page title | 32 / 40 | 700 | −0.8px |
| Section title | 24 / 32 | 700 | −0.36px |
| Card / panel title | 20 / 28 | 700 or 600 | −0.2px |
| Sub-heading | 18 / 26 | 600 | −0.18px |
| Title / strong | 16 / 24 | 700 | |
| Body | 14 / 20 | 400 | |
| Body small | 13 / 18 | 400 | default dense table text |
| Meta / small | 12 / 16 | 600 | letter-spacing 0.24px |
| Label / overline | 11 / 14 | 700 | uppercase, letter-spacing ~0.44–0.55px |
| Mono / code | 11 / 14 | 700 | IDs, booking/transaction codes |

### 6.3 Color palette

Implemented tokens (`:root` in `index.css`) plus the raw Figma palette they map to:

Backgrounds and surfaces:

| Token | Value | Use |
| --- | --- | --- |
| `--bg-app` | `#FAF8FF` | app/page background |
| `--bg-card` | `#FFFFFF` | cards, tables, header/footer |
| `--bg-subtle` / `--bg-table-header` | `#F2F3FF` | table header, inset panels |
| `--bg-tag-uid` | `#EAEDFF` | neutral tag |
| `--bg-tag-owner` | `#D3E4FE` | info/owner tag |
| `--bg-tag-green` | `rgba(0,107,44,0.1)` | success/court tag |
| `--bg-tag-red` | `#FFDAD6` | danger tag |
| `--bg-tag-amber` | `rgba(85,129,0,0.15)` | warning tag |

Text and ink:

| Token | Value | Use |
| --- | --- | --- |
| `--text-primary` | `#131B2E` | headings, primary ink |
| `--text-secondary` | `#505F76` | body/secondary |
| `--text-muted` | `#54647A` | muted labels |
| `--text-subtle` | `#767676` | least emphasis |
| `--text-tag-uid` | `#3E4A3D` | mono tag text |

Brand and semantic:

| Token | Value | Use |
| --- | --- | --- |
| `--color-brand` | `#006B2C` | primary action/brand green |
| `--color-brand-hover` | `#005523` | brand hover |
| `--color-brand-light` | `#F7FFF2` | brand tint surface |
| `--color-brand-accent` | `#00873A` | secondary green |
| `--color-brand-blue` | `#2679F1` | links/info |
| `--color-danger` | `#BA1A1A` | destructive |
| `--color-danger-hover` | `#961515` | destructive hover |
| `--color-warning` | `#436600` | warning |
| `--color-owner-badge` | `#0B1C30` | owner dark badge |

Additional Figma accents (use via tokens when promoted; otherwise treat as
one-off): lime/positive `#B2F746`, `#98DA27`, `#7FFC97`, `#62DF7D`; dark greens
`#005320`, `#121F00`, `#002109`; blues `#DAE2FD`, `#D0E1FB`, `#EEF0FF`, `#0075FF`;
neutrals `#BDCABA`, `#283044`, `#6E7B6C`.

D00 browser smoke (2026-11-17) renders the existing Sign-in/Register/Change-password in the light token palette. Earlier dark-glass observations are historical. These pages still use legacy `.auth-*` components; D01 will migrate Sign-in only.

### 6.4 Radii, shadows, borders

- Radii: `--radius-sm 4px`, `--radius-md 8px`, `--radius-lg 12px`, `--radius-full 9999px`.
  Cards/panels use 12px; inputs/buttons 8px; pills/badges full.
- Shadows: `--shadow-sm` (resting), `--shadow-md` (raised), `--shadow-lg`,
  `--shadow-modal` (dialogs). Figma uses an equivalent elevation scale.
- Borders: `--border-subtle rgba(189,202,186,0.3)`, `--border-medium …0.5`,
  `--border-card …0.4`; header/footer separators `#E2E7FF`.

### 6.5 Shared UI patterns

- **App shell (player):** sticky header (72px) + main + footer; header has brand,
  primary nav tabs, notification bell, and a user dropdown; mobile drawer.
- **Admin shell:** fixed `AdminSidebar` + `AdminHeader` + content wrapper; each
  admin page composes the shell (there is no router-level admin layout yet).
- **Bento metric cards:** 4-card KPI grids (`metric-cards-grid`) used by Admin
  user/facility/dashboard screens.
- **Filter toolbar:** shared `FilterToolbar` with debounced search and chips.
- **Status badges:** color-coded pills (e.g. `ACTIVE` green, `SUSPENDED`,
  `PENDING_PAYMENT`, `CANCELLED`); never rely on color alone.
- **Modals:** dialogs use shadcn/Radix; the legacy dialog/hook no longer has consumers and has been removed. Preserve focus return/busy behavior; confirm destructive
  actions; disable double-submit.
- **Toasts:** new transient feedback uses the single Sonner Toaster; the Admin Toast presentation adapter now uses it while retaining page-owned lifetime/state.
- **States:** every async flow defines loading (skeleton), success, error, and
  empty states; never show empty while loading (`conventions.md`).

## 7. Feature Module Map

Detailed API contracts, state machines, and acceptance criteria live in each
feature’s Tech Design. This section maps the implemented/planned frontend surface.

### 7.1 `features/auth`

- Governing spec: `docs/features/platform/authentication-authorization/` (PRD +
  Tech Design, Ready), `docs/architecture/tech-stack.md` (session/CSRF/hashing).
- Pages: `sign-in-page`, `forgot-password-page`, `register-page`, `register-verify-page`, `register-result-page`, `change-password-page`, `access-denied-page`.
- State: `auth-provider.tsx`, `auth-context.ts`, `use-auth.ts`.
- Transport: `auth-api.ts`.
- Behavior: sign-in redirects to forced password change or role home / `from`;
  error messages keyed by `ApiError.code`; support contact from
  `VITE_SUPPORT_CONTACT`. Figma: P01, P02, P43, P76.
- In scope since 2026-11-24: email OTP registration verification (P03),
  forgot/reset password (P01, P43) and the withdrawal PIN screens in the wallet,
  per `docs/architecture/plans/email-otp-and-withdrawal-pin-plan.md`.
- Not in scope (Figma-only content, do not implement): OAuth/Google sign-in
  (P01), “remember me” (P01), SMS OTP, MFA/2FA (P42, P43), device/session
  management UI (P42), account/notification/privacy settings and KYC/CCCD (P42). See §9.4.

### 7.2 `features/player`

- Governing spec: player shell is not separately specified; `PlayerLayout` is a
  frontend shell. Profile behavior is governed by `docs/features/player/profile/`
  (Ready); notifications by `docs/features/platform/notifications/` (Ready; in-app polling).
- Shell: `PlayerLayout`, `PlayerHeader`, `PlayerBottomNav`, `PlayerFooter`; five working areas: Courts / Matchmaking / Community / Messages / Tournaments (TRN-07, 2026-11-25: Tournaments replaced Ratings; `/ratings/given` moved to the account menu and footer as "Đánh giá đã gửi"). Desktop navigation starts at 1024 px; smaller screens use the five-tab bottom navigation. `nav-tabs.ts` is the single source for labels, icons and active-area mapping. `PlayerFooter` composes `CommunityFooter` following the revised visual reference (2026-12-04): pale green waves, decorative vector court/shuttle/player art, brand introduction, four feature cards, grouped existing links, a real partnership link and a copyright strip. Mobile uses two-column feature cards and native disclosures for lower navigation; interactive links reserve room for the chat bubble. It contains no sample user counts, contact details or links to unimplemented policy/support pages. Player and Owner share `BrandedFooter` for artwork, feature cards, grouped links and copyright. `CommunityFooter` supplies Player content; `OwnerFooter` supplies a compact Owner variant with facility/schedule/pricing/wallet cards, management/finance link groups, court art and a facility-context CTA. `/feed` omits the page footer and shows a small utility/copyright block in its desktop right rail; its destinations remain available through main/account navigation on mobile. Landing keeps its separate public footer (2026-12-04). `PlayerSidebar` was removed.
- Pages: the placeholder page for unimplemented tabs was removed on 2026-11-30 (UI wave 2) once every tab had a real page. The unused designed `PlayerHomePage.tsx` and old app-level role-home placeholders were removed during the user-requested cleanup on 2026-11-20; the Player index continues to redirect to `/feed`.
- Target Figma: P04 (home/dashboard), P05/P45 (notifications), P42/P44 (account),
  P46 (activity), P39/P40/P41 (history), P77–P86 (generic/empty/error states).
- Not in scope (Figma-only content, do not implement): extra editable profile
  fields beyond `full_name` + avatar (P44: gender, DOB, city, club, bio, dominant
  hand, jersey size, playing style, racket), email/phone editing (P42), ELO and
  “uy tín/điểm cộng đồng” scores (P04, P44), SmashPay wallet and JWT wording
  (P86). See §9.4 and the Player Profile PRD §4.

### 7.3 `features/booking`

- Governing spec: `docs/features/booking/player-booking/` (PRD + Tech Design,
  Ready) and `docs/business-rules-config-matrix.md` §2 (booking, cancellation,
  payment timeout, refund).
- Pages: `CourtSearchPage`, `CourtDetailPage`, `MyBookingsPage`, `BookingDetailPage`.
- Components: `CourtSearchFilters`, `CourtCard`, `AvailabilityGrid`,
  `BookingListCard`, `BookingStatusBadge` (incl. `RefundStatusBadge`),
  `CancelBookingModal`, `StateBlocks`.
- Hook: `useCourtAvailability` — fetches availability and **polls every 8000 ms**
  with request-id race protection, `loading/success/error`, and `refresh`.
- Service: `bookingService` (`searchCourts`, `getCourtAvailability`,
  `getMyBookings`, `getBookingDetail`, `cancelBooking`) via `httpClient`.
- Utils: `formatCurrency` (VND), time/date helpers, `isCancellable`.
- Figma: P06–P18, P39, P60–P63.
- Not in scope / must follow config, not Figma copy: cancellation windows are
  config-driven (`PLAYER_CANCELLATION_DEADLINE_MINUTES`, default `0`) — the
  “trước 12 giờ” (P07) and “trước 6 tiếng” (P08) texts are placeholders and are
  mutually inconsistent; refunds return to the original payment method (no
  points/wallet); map view, smart-gate lock, and “InstantPay/Instant Booking”
  branding are not in the booking spec. See §9.4 and §10.

### 7.4 `features/admin`

- Governing spec: `docs/features/admin/{user-management,court-management,dashboard,report-management}/`
  (Ready) and `PROJECT-BRIEF.md` §4 (admin scope).
- Pages: `UserManagementPage`, `CourtManagementPage` (the unused `AdminPlaceholderPage` was removed on 2026-11-30)
  (dashboard/tournaments/reports placeholders).
- Shell components: `AdminSidebar`, `AdminHeader` (breadcrumbs + debounced global
  search), `TablePagination`, `Toast`.
- User management: `UserMetricCards`, `UserFiltersToolbar`, `UserTable`,
  `UserManagementActions`, `CreateUserModal`, `UserDetailsModal`,
  `UserStatusModal`, `ResetPasswordModal`, `DeleteUserModal`,
  `GlobalSearchResults`; `adminUserService`, `types/user.ts`, `utils/excelExport.ts`.
- Facility/court management (`components/facility/`): `FacilityMetricCards`,
  `FacilityFiltersToolbar`, `FacilityTable`, `FacilityStatusModal`,
  `CreateFacilityModal`, `FacilityComplianceBanner`; `adminFacilityService`,
  `types/facility.ts`, `utils/facilityExcelExport.ts`.
- Global search: `adminGlobalSearchService` (`GET /api/v1/admin/global-search`).
- Figma: A01–A09, A15–A19 (in-scope canvases). **A10–A14 are in the
  “Restricted / Not Build” canvas** and are out of the MVP UI surface.
- Not in scope (Figma-only content, do not implement): KYC/CCCD verification
  (A02, A03), numeric FairPlay/“uy tín” scores (A02), BWF/FairPlay/SmartMatch
  and uptime widgets inside A19, and admin booking/matchmaking management
  (A10–A13). See §9.4.

### 7.5 Target features not yet implemented

The following target features have Ready PRDs/Tech Designs and Figma screens.
Except for the implemented Matchmaking hosts noted below, their feature code is pending. When implemented they must follow the folder,
shared-layer, and design-system rules in this document:

| Feature | Target folder | Figma | Docs |
| --- | --- | --- | --- |
| Court Owner workspace | `features/court-owner/` | O01–O17 | `docs/features/court-owner/` |
| Matchmaking (implemented hosts; Ratings integration pending) | `features/matchmaking/` | P19, P20, P23, P24, P25, P47, P64, P67 | `docs/features/matchmaking/matchmaking/` |
| Ratings (implemented; Tournament host integration pending) | `features/ratings/` | P25 | `docs/features/matchmaking/ratings/` |
| Tournament | `features/tournament/` | P26–P73 | `docs/features/tournament/` |
| Player profile | `features/player/profile/` | P04, P44, P85 | `docs/features/player/profile/` |
| Payments/refunds UI | within Booking/Tournament | P12, P17, P18, P61–P63 | `docs/features/platform/payments-refunds/` |

Notes:

- The Court Owner frontend folder is standardized on `features/court-owner/`
  (reconciled 2026-10-10; `conventions.md` requires `features/<capability>/`).
- Matchmaking, Ratings, and Tournament specs explicitly exclude ELO/MMR and any
  ranking algorithm; the ELO/SmartMatch/ELO-seeding content in Figma is not in
  scope. Ratings is skill + attitude on a 1–5 scale only (no court/facility
  rating). Tournament seeding uses the current skill level, not ELO. Payments
  excludes wallet/stored balance and has no “escrow” concept. See §9.4.
- Matchmaking is invitation-only (2026-10-10): the UI has no automatic-matching,
  “waiting for court” (P21/P66), or separate player-confirmation
  (P22/P48/P65) screens. Candidate browsing, the invitation inbox, and the
  request-owner booking-link flow are the primary screens. Match detail shows
  the booked court, price, and payer once the owner links a booking.
  This describes the implemented scope and is superseded at the business level by the approved Social
  Matchmaking extension (see below).
- Social Matchmaking and Messaging — business scope and technical targets were
  approved in Phase 1/2 (2026-10-31). The subsequent Figma audit verified
  `PLAYER — Social` (99:2) and `PLAYER — Messaging` (99:3), including desktop,
  mobile, state galleries, components and report evidence references. See the
  end-of-document "Social and Messaging — Figma alignment review" for exact
  node-to-task mapping and exclusions; these new screens have names/node IDs,
  not assigned P## codes. The route table in the Phase 2 plan remains proposed.
  Online/typing use WebSocket + REST per `tech-stack.md` (updated 2026-11-01; the earlier polling decision is superseded); Profile PRD §15
  supersedes the older exclusion of area/play style/bio. The new report-evidence
  panel is a narrow reference to compose into A08/A09, not a complete new Admin
  screen. The registration survey is outside this Social/Messaging canvas audit.

## 8. Cross-Cutting Frontend Behavior

- **Async states:** every user-visible async flow defines loading, success, error,
  and empty states; do not show empty while loading (`conventions.md`).
- **Polling:** booking availability polls every 8s (spec window 5–10s). Polling
  must be scoped to an open view, cleaned up on unmount, treat server responses as
  authoritative, and never advance state client-side. Matchmaking spec: 5–10s;
  notifications spec: 30s. Migrated consumers may use Query `refetchInterval`; remove the old timer for that consumer. Do not change intervals merely to match a library default.
- **Authorization:** UI guards shape UX only; server enforces access. Do not infer
  permissions from hidden controls.
- **Error codes:** branch on stable `error.code`, never on the human-readable
  `message`. Map codes to Vietnamese copy at the feature boundary.
- **Security:** never store the session token in browser storage; render
  user-controlled text safely (XSS); send CSRF on state-changing requests.
- **Formatting:** currency in VND, dates `dd/mm/yyyy` `vi-VN`, times and durations
  via feature utils.
- **Responsive:** breakpoints at 1024 / 960 / 768 / 480 px; desktop/mobile nav
  patterns (drawer for player and admin).
- **Accessibility:** modals manage focus/Escape through Radix; error
  and status must be conveyed as text, not color alone; passwords are masked and
  never echoed back.
- **No new global dependency** without a documented `tech-stack.md` decision.

## 9. Figma Screen Inventory

Figma file **“Badminton SmashPro”**, organized into canvases. Screen-code prefixes:
`P##` = Player, `O##` = Court Owner, `A##` = Admin. The legacy `ALLL` canvas
contains earlier duplicates and should be treated as superseded by the
categorized canvases.

### 9.1 Player (`P`)

- Authentication & account: P01 Login, P02 Register, P03 OTP, P42 Account
  Settings, P43 Change Password, P44 Edit Profile, P76 Unauthorized.
- Notifications: P05 List, P45 Detail, P81 Empty.
- Courts: P06 Discovery, P07 Facility Detail, P08 Court Detail, P09 Select Date,
  P10 Select Time Slots.
- Booking: P11 Summary, P12 Pending Payment, P13 Confirmed, P14 Detail, P15
  Completed, P16 Cancelled, P17 Expired, P18 Refund Status, P39 History, P60
  Cancellation Confirmation, P61 Payment Failure, P62 Refund Processing, P63
  Refund Completed.
- Matchmaking: P19 Create, P20 Request Detail, P21 Waiting For Court, P22 Waiting
  For Confirmation, P23 Match Detail, P24 Cancelled/Expired, P25 Post-Match
  Rating, P47 Leave Confirmation, P48 Confirmation Detail, P64 Matching Activity,
  P65 Confirmation Timeout, P66 No Court, P67 Player Left.
- Tournament: P26 Discovery/List, P27 Detail, P28 Register Singles, P29 Register
  Doubles, P30 Invitation Received, P31 Bracket, P32 Match Detail, P33 Create
  (DRAFT), P34 Edit, P35 Manage Participants, P36 Generate Bracket/Seeding, P37
  Manage Matches/Results, P41 History, P49 Team Detail, P50 Invitation Pending,
  P51 Accepted, P52 Declined, P53 Expired, P54 Participant View, P55 Withdrawal,
  P56 Match Result, P57 Walkover, P58 Unresolved, P59 Completion, P68 Registration
  Success, P69 Registration Closed, P70 Ready, P71 Cancelled, P72 In Progress,
  P73 Completed.
- Activity / report / generic: P38 Submit Report, P46 Activity, P74 Report
  Success, P75 Report Error, P77 Empty, P78 Loading, P79 Error, P80 Search/Filter,
  P82 Booking Empty, P83 Matchmaking Empty, P84 Tournament Empty, P85 Profile
  Empty, P86 Session Error.

The additional `PLAYER — Social` / `PLAYER — Messaging` pages reviewed on
2026-10-31 use named frames rather than P## identifiers. Their exact frame,
component and task mapping is in "Social and Messaging — Figma alignment review"
at the end of this document; do not reuse legacy P19/P20 automation as the new
Social behavior.

### 9.2 Court Owner (`O`)

O01 Dashboard, O02 Manage Facility, O03 Court List, O04 Pricing, O05 Booking
Monitor, O06 Booking Detail, O07 Owner Cancel Booking, O08 Profile/Account, O09
Facility Create, O10 Facility Edit, O11 Court Create, O12 Court Edit, O13 Pricing
Create, O14 Pricing Edit, O15 Booking Calendar, O16 Cancellation Result, O17
Permission/Error.

Court Owner composition approved 2026-10-23: O05/O15 implement one calendar workspace with history access; O06 is its booking-detail panel; O07/O16 are cancellation and result modal/panel states. Screen codes remain references to original Figma frames, not separate required routes. Include UNAVAILABLE causes, tournament reservation context, owned booking history/current refund status, resubmission/rejection history and approved/proposed address review states per Owner PRD §8.1. One whole-block unlock by ID, independent 90-day maintenance horizon. Actual Figma alignment is reviewed separately; this mapping does not claim the canvas has been updated.

Court Owner Figma alignment F01–F24 approved as **A** by the human owner on 2026-10-23. Governing scope: `docs/features/court-owner/prd.md` §8.2/§14.2; technical UI/data boundaries: its Tech Design §9.8; source-node evidence: [Court Owner Figma review](<../../../../features/court-owner/frontend-figma-review.md>). The canvas remains unmodified by this documentation decision.

- O01 minimal owned-resource workspace; no analytics/AI/financial projections. O08 read-only current account using existing Auth identity/actions, no separate profile editor.
- O02/O03/O09–O14 use approved facility/court/pricing fields and explicit submit/save. Include pending/rejected/review/resubmit and address-proposal states; no persisted draft, media upload, interactive map, structured equipment/legal forms or Owner moderation controls.
- O04/O13/O14 price one court by time/date intervals; no inherited/versioned shared price lists, bulk apply or weekend/holiday/tier engine. Snapshot at booking creation, including unpaid holds.
- O05/O15 one day view with history; O06/O07/O16 detail/cancel/result panels. Include availability causes, current refund state, tournament restrictions, maintenance form, full scoped contact, multi-facility selection, loading/empty/error/retry. No week/month/export/PDF, Owner booking creation, recurring/multi-court sessions, check-in/chat/IoT/live score.
- All Owner screens exclude escrow/wallet/payout, voucher/SMS/Zalo/push/email workflows, numerical reputation, unverified certification, automatic cancellation-rate suspension, eKYC/MFA/role switch and fabricated support details. Court profile fields and standards follow the 2026-11-24 decision (`docs/features/court-owner/prd.md` §8.3): declared surface/condition is Owner-editable with history, and only Admin-verified, unexpired standards display publicly. Configured platform policy is not Owner-editable; use real backend eligibility instead of Figma sample limits.

### 9.3 Admin (`A`)

In-scope canvases: A01 Dashboard, A02 User List, A03 User Detail, A04
Facility/Court List, A05 Facility Detail, A06 Tournament List, A07 Tournament
Detail, A08 Report List, A09 Report Detail, A15 User Status Confirmation, A16
Facility Status Confirmation, A17 Empty/Filtered, A18 Error/Permission, A19
System Configuration (list/filter/edit only, per System Configuration SC-10).

“Restricted / Not Build” canvas (out of the MVP UI surface): A10 Booking
Management, A11 Booking Detail, A12 Matchmaking Requests, A13 Matchmaking Match
Detail, A14 Tournament Participant Management.

### 9.4 Figma content not aligned with the authoritative specifications

The following Figma content conflicts with, or is not defined by, the
authoritative documents. It must **not** be implemented unless the owning
document is changed first (`.agents/AGENTS.md` §4, §11). “Exclude” means keep it
out of the UI; “scope decision” means a human must approve a scope change.

| Figma content | Screen(s) | Authority that governs | Handling |
| --- | --- | --- | --- |
| OTP email verification step | P03 | Email OTP plan (2026-11-24) | In scope (`/register/verify`) |
| Google / OAuth social sign-in | P01 | Auth PRD (social sign-in excluded) | Exclude |
| “Remember me” checkbox | P01 | Auth PRD Decision #11 (not offered) | Exclude |
| Forgot / reset password | P01, P43 | Email OTP plan (2026-11-24) | In scope (`/forgot-password`, email OTP) |
| MFA / 2FA + device/session management | P42, P43 | Auth PRD (MFA excluded) | Exclude |
| “Token JWT” wording | P86 | `tech-stack.md` (opaque session, no JWT) | Exclude wording |
| Mandatory password character mix + password history | P43 | Auth PRD Decision #8 (no mandatory mix) | Follow spec |
| Wallet “SmashPay”, refund as “điểm” | P08, P86 | Payments PRD (wallet/stored balance excluded) | Exclude |
| Escrow / “ký quỹ” | O01, O07, O16, A10 | Payments docs (no escrow concept) | Exclude wording; use payment-hold terms |
| KYC / CCCD / eKYC identity verification | P42, A02, A03 | No spec defines it | Exclude |
| ELO / MMR, SmartMatch ranking, ELO-based seeding | P04, P20, P21, P25, P36, P40, P42, P44, P64 | Matchmaking PRD (ELO excluded), Ratings PRD (no ELO/MMR), business-rules §1.2 (skill-level catalog) | Exclude; use skill-level catalog + simple range matching |
| Court / facility rating | P25 | Ratings PRD, PROJECT-BRIEF §5 (Court rating out of MVP) | Exclude |
| Extra editable profile fields (gender, DOB, city, club, bio, dominant hand, jersey, style, racket) + email/phone editing | P42, P44 | Player Profile PRD (editable = `full_name` + avatar only) | Exclude; area, play style and bio confirmed for the Ready Profile PRD §15 (2026-10-31) and are included in the approved business scope; UI implementation remains pending |
| Numeric “FairPlay / uy tín / điểm cộng đồng” scores | P04, P42, P44, O01, A02 | No spec defines a numeric score | Exclude |
| Fixed cancellation windows (“trước 12 giờ”, “trước 6 tiếng”) | P07, P08 | business-rules §2.4/§8 (config-driven, default `0`) | Follow config |
| Tournament dispute / arbitration committee workflow | P58 | Tournament Tech Design (`UNRESOLVED`/`WALKOVER` states only) | Exclude (scope decision if wanted) |
| System Configuration | A19 | System Configuration PRD/Tech Design; SC-10 | In scope for list/filter/edit only; exclude BWF/FairPlay/SmartMatch/uptime and the audit-table UI (no read API) |
| Admin booking / matchmaking management | A10–A13 | PROJECT-BRIEF §4 (admin does not manage bookings/matchmaking) | Restricted / Not Build |
| Facility ranking “Kim Cương BWF” | O01 | Court-owner PRD (no ranking) | Exclude |
| Smart-gate lock, “InstantPay/Instant Booking”, map view | P06, P07, P08 | Booking PRD (not specified) | Exclude (scope decision if wanted) |

Court Owner-specific additions to the exclusion inventory (approved 2026-10-23):

| Figma content | Screen(s) | Authority | Handling |
| --- | --- | --- | --- |
| Revenue/occupancy analytics, AI pricing and projections | O01/O03/O04/O13/O14 | Owner PRD §8.2, F19 | Exclude; minimal workspace only |
| Wallet, escrow, bank setup, payout and instant-refund receipt claims | O01/O06–O08/O16 | Owner PRD §8.2, F01–F02 | Actual payment/refund state only |
| Weekend/holiday multipliers, court tiers, inherited price-list versions, bulk pricing | O04/O13/O14 | Owner PRD §8.2, F10–F12 | Per-court intervals and booking-creation snapshots |
| Publish-now, operational toggles, coupled cancel-and-lock, Owner policy overrides | O03/O09–O12/O07 | Owner PRD §8.2, F04–F07 | Admin review, separate interval lock, effective platform policy |
| Draft/autosave, unrelated uploads/galleries and interactive maps/Google Business | O02/O09–O14 | Owner PRD §8.2/§8.3, F08–F09/F13 | Approved profile fields, explicit saves, and standard-evidence uploads only |
| Week/month/export, PDF, offline/recurring/multi-court booking, check-in/chat/IoT/live score | O01/O05/O06/O15 | Owner PRD §8.2, F14/F16–F18 | Single-day calendar/history/detail only |
| eKYC/MFA/role switch, unverified facility rating/certification and automatic suspension thresholds | O08/O01/O07/O16/O17 | Owner PRD §8.2/§8.3, F20–F21/F24 | Read-only Auth identity, actual Admin status, only verified valid standards |
| Voucher and external-channel promises; sample hotline/email/SLA/technician | O02/O07–O09/O16/O17 | Owner PRD §8.2, F03/F24 | In-app event and confirmed support details only |

Session-timeout wording (P86 “30 ngày không tương tác”) is inaccurate: the
confirmed Player idle timeout is 7 days and the absolute maximum is 30 days
(`business-rules-config-matrix.md` §8.7).

## 10. Known Gaps and Divergences

These are observations to resolve via the owning documents; this document does not
unilaterally decide them.

1. **Two transport styles.** Auth/booking/player use the shared `httpClient`;
   `adminUserService`, `adminFacilityService`, and `adminGlobalSearchService`
   use hand-rolled `fetch` with duplicated CSRF/error helpers (and global search
   omits `credentials`). The convention is transport separation, not two clients.
   Tracked by `docs/features/admin/frontend-consolidation/tasks.md` (AF-02).
2. **Legacy Auth components.** Resolved 2026-11-22 (AUTH-31): Register was rebuilt as the survey-first wizard in `features/auth/register/` (with `/register/result`), and `AuthLayout`/`AuthAlert` plus the legacy `.auth-*` rules were removed. Sign-in (D01), Change-password, Access-denied and session loading (D02) were migrated earlier.
3. **Placeholder routes.** Some admin sections render placeholders while designed Figma
   screens exist. Unused home implementations were removed; this does not add a new home route.
4. **Admin shell composition.** Admin pages each compose the sidebar/header rather
   than using a router-level admin layout; converting to a layout route would
   reduce duplication. Tracked by `docs/features/admin/frontend-consolidation/tasks.md` (AF-03).
5. **Path/naming drift in feature docs (resolved 2026-10-10).** Feature tasks
   that prescribed `frontend/src/services/`/`frontend/src/hooks/` or
   `frontend/src/App.tsx` for route registration have been corrected to the
   feature-folder convention and `frontend/src/app/router.tsx` (C2).
   The Court Owner folder is standardized on `features/court-owner/` (C3).
6. **Remaining legacy styling.** Resolved 2026-11-30 (UI wave 2): the date picker and facility pages were rebuilt on the design system, the placeholders removed and the `legacy` CSS layer dropped.
7. **API response-shape drift (docs fixed 2026-10-10).** The Admin User
   Management Tech Design is aligned to the global `meta: { page, limit, total,
   totalPages }` shape, and the Admin court/report Tech Designs are aligned to
   the `/api/v1/` prefix. The backend `AdminUserService` and the admin frontend
   services still use the old `pagination` key; code alignment is tracked by
   `docs/features/admin/frontend-consolidation/tasks.md` (AF-01, AF-02).

## 11. Traceability

- Frontend technology and global constraints: `docs/architecture/tech-stack.md`.
- Coding/naming/API/testing conventions: `docs/architecture/conventions.md`.
- Feature behavior and state machines: `docs/features/<domain>/<feature>/prd.md`,
  `tech-design.md`.
- Auth/session/CSRF details: `docs/features/platform/authentication-authorization/tech-design.md`.
- Business rules and configuration: `docs/business-rules-config-matrix.md`.
- Figma design source: **“Badminton SmashPro”**, `fileKey D9NrjgxLpE066BcE5Sk8HD`.

## 12. How AI Agents Must Use This Document

Before changing UI code, an AI agent MUST:

1. Read this document together with `docs/architecture/tech-stack.md`,
   `docs/architecture/conventions.md`, and the relevant feature PRD/Tech Design.
2. Treat §9.4 as forbidden scope. If a Figma screen shows content listed there
   (ELO, OTP, 2FA, wallet/escrow, KYC, court rating, extra profile fields, etc.),
   exclude it and surface the conflict — do not implement it.
3. Reuse `http-client`, `RequireAuth`, DataTable and FilterToolbar. New primitives use `components/ui/`; retain legacy modal/icon adapters until consumers migrate. Prefer lucide for generic icons; keep badminton-specific SVGs. Do not combine Radix and legacy focus traps.
4. Consume design tokens from `frontend/src/index.css` instead of hard-coding
   colors/radii/shadows. Use Figma as a style reference within approved feature behavior; review the selected page design before extending it to another page.
5. Follow the feature-folder layout and the loading/success/error/empty state
   rules; do not add unapproved dependencies.
6. Update this document in the same session when an approved change alters routes,
   the shared layer, the design system, or the screen inventory
   (`docs/documentation-guide.md` no-doc-debt rule).

## 13. Change Log

| Date | Change | Approved by | Reference |
| --- | --- | --- | --- |
| 2026-10-10 | Initial consolidated frontend architecture and design-system document created from the Figma “Badminton SmashPro” file and the implemented `frontend/src/` code. | Pending human review | Figma `D9NrjgxLpE066BcE5Sk8HD`; `frontend/src/` |
| 2026-10-10 | Re-grounded the document in the authoritative specs: added §1.4 (Figma is a design reference, specs win), governing-spec references in the route map and feature map, corrected the Admin canvas scoping (A10–A14 **and A19** are “Restricted / Not Build”), and added §9.4 cataloguing Figma content that conflicts with approved scope. Added API response-shape drift to §10. | Pending human review | `PROJECT-BRIEF.md`, feature PRDs/Tech Designs, `docs/business-rules-config-matrix.md` |
| 2026-10-10 | Applied the C1–C3 documentation fixes: aligned Admin User Management pagination to `meta` and removed stale Bearer/JWT wording (C1); corrected frontend paths in feature tasks to `frontend/src/app/router.tsx` and feature folders (C2); standardized the Court Owner folder on `features/court-owner/` (C3). Grouped C5–C6 (and the C1 code follow-up) into `docs/features/admin/frontend-consolidation/` (tech-design + tasks AF-01…AF-03) and linked them from §10. | Pending human review | `docs/features/admin/frontend-consolidation/`, feature tasks |
| 2026-11-15 | Moved A19 System Configuration from “Restricted / Not Build” to in-scope for list/filter/edit only, matching SC-10; excluded BWF/FairPlay/SmartMatch/uptime and audit-table UI. Recorded the Figma UI audit decisions in `docs/plans/`. | Pending human review | `docs/plans/08_cau-hinh-he-thong.md`, System Configuration Tech Design |
| 2026-11-29 | Added the Auth scene section: light full-bleed frame shared by Sign-in, Forgot-password, Register and the partnership page; shared `AuthBackdrop`/`AUTH_*_CLASS`, tokens `brand-leaf`, `shadow-float`, `animate-rise`, `animate-draw`, motion rules and the court rally art. Marked the Sign-in v2 hero/parallax notes as superseded. | Project owner (2026-11-29) | `features/auth/auth-theme.ts`, `auth-backdrop.tsx`, `components/common/court-rally-art.tsx` |

## Matchmaking readiness alignment — approved 2026-10-10

Human owner approved invitation-only implementation refinements and Ready status.
Use city/district selection, name search, include-out-of-range skill warnings;
never require online/ACTIVE invitee presence. Invitation views show request
context; accepted members can view partial-group progress and withdraw before
formation. Request detail access includes current accepted members. Show booked
start/end, payer and pending-court deadline. Court outside preferred area is
allowed; enforce backend date/window/duration decisions through feedback. Show
booking cancellation/refund progress to owner and effective cancelled states.
Platform notification APIs are owned by platform/notifications; no new polling
library. Matchmaking views never include Tournament Matches.

## Ratings implementation alignment — approved 2026-10-15

The human owner approved the Ratings review (Ratings PRD §15 / Tech Design §23). Reusable UI/hooks/services live in `features/ratings/`; casual host pages remain in `features/matchmaking/`, Tournament host pages in `features/tournament/`. Matchmaking code now exists; the older §7.5 “not yet implemented” label for Matchmaking is historical. Ratings, Profile and Tournament target behavior must be checked against actual code before implementation.

- P25 uses the two required 1–5 dimensions and optional comment only. Show pending participants and caller-only read-only submitted ratings; subset submission is allowed. Duplicate acknowledgement is success; all-rated state retains viewing access.
- Casual Match Details/History and Tournament participant Match Detail (P32) each host the component. Tournament walkover/unresolved/no-result excludes submission. Missing Tournament host is an explicit dependency, not permission to use casual-only endpoints.
- Add `/ratings/given` under the existing Player layout/navigation for immutable ratings-given history (RT-07). App router owns route registration; domain-aware match links must not point Tournament IDs at casual pages.
- Admin User Detail includes read-only given/received ratings and automatic skill history (RT-08), using shared tables/pagination. No new moderation/manual skill editing UI.
- Other-Player aggregate threshold and inactive-target restrictions are enforced by Ratings backend; Profile preserves its display threshold on own views too. Never display masked values or reconstruct them from distributions.
- Follow existing Vietnamese copy, focus trap/Escape modal behavior, CSRF/auth and safe comment rendering. No new global dependencies.

This is an architecture/route mapping of approved feature behavior; PRD and Tech Design remain the behavior/API authorities. No code completion is implied.


Ratings audit, 2026-10-15: reusable modal/history and Admin oversight panels are implemented and verified by 12 browser tests, including a real signed-in API/database flow. Pending/all-rated actions in casual Detail/History follow server state; Admin tables reuse DataTable. Tournament host integration remains blocked (RT-05). See Ratings tasks.md for verification and the corrected E2E database-isolation runner.

| 2026-10-23 | Court Owner review recommendations 1–14 approved by human owner: calendar/detail/result composition and required review/history/availability states synchronized with Owner PRD §14.1. | Teammate PR review pending for shared-doc changes | `docs/features/court-owner/` |

Court Owner Figma decision record, 2026-10-23: human owner approved F01–F24 all A; §9.2/§9.4 synchronized with feature PRD/Tech Design/Tasks. Shared-document teammate PR review remains pending; canvas/code alignment is not complete.

2026-10-23 approved phone slice PP-07: Player `/profile/contact` is a session/PLAYER guarded contact-only page; registration optionally accepts phone. Phone is editable/clearable privately, never added to public Player cards. This supersedes the phone-edit exclusion only for the approved optional contact; other excluded profile fields remain excluded. Owner reads actual optional phone within owned-booking detail.

Court Owner uses shared `useApiResource` for abortable scoped reads and optional polling. A facility change remounts scoped content and clears prior details; polling within the same scope preserves form input. Facility selection is kept in the `facilityId` query parameter.

Bổ sung 11/12/2026: `useApiResource` có thêm `refreshing` cho lượt `reload` tường minh, tính từ phiên yêu cầu và phiên kết quả hoàn tất. Giữ ý nghĩa `loading`, dữ liệu/lỗi, abort, polling và `reload` hiện tại. Trang Tìm bạn chơi dùng cờ này cho nút Tải lại danh sách; không chuyển consumer khác sang cơ chế tải mới. Chi tiết đợt được người dùng chọn A tại Matchmaking PRD §16.13/Tech Design §25.14.

### Profile implementation delivery note — 2026-10-19

Player Profile lives under `frontend/src/features/player/profile/`. `/profile` now uses the real identity API; `PlayerProfileLayout` mounts ProfileProvider once for all Player routes, keyed by account id, so the header and page share saved name/avatar/skill. Header uses neutral fallbacks instead of email-derived names or fabricated ranks. Root `/` remains the original home placeholder. Missing Ratings/statistics capabilities are explicit nullable API sections and render unavailable states, not sample/zero data. Validated avatar upload is enabled and updates shared page/header state immediately; name-only PATCH results merge only the name so concurrent avatar updates are preserved. The backend serves read-only `/uploads` assets, and Vite proxies `/uploads` to the backend. The former preview provider was removed. Public profile modal entry points are wired into Matchmaking candidates, partial-group members, invitation counterparts and match rosters via PlayerProfileButton; focus returns on close. Tournament entry points remain pending. Original Figma P44 assets remain local. Shared HTTP client preserves FormData boundaries and existing JSON/cookie/CSRF behavior; live identity/avatar/Matchmaking tests use dedicated configs/ports and `badminton_test`. See `docs/features/player/profile/tasks.md` for full delivery status.

## Phase 1 business review — Ready, 2026-10-31

The human owner approved the Phase 1 business changes in this document after review. This approval covers the Social Matchmaking/Messaging changes only; it does not approve unrelated Draft content, new routes, schema, API, technology, or implementation. The affected technical documents and Tasks must be updated before implementation.

## Social Matchmaking and Messaging frontend plan — Draft (Phase 2, 2026-10-31)

Status: Draft. Governing documents: Social and Messaging PRD/Tech Design, Matchmaking Tech Design §24. Figma was not reviewed during Phase 2. A subsequent read-only audit on 2026-10-31 verified the new pages and mapping below; no new P## screen codes are assigned.

| Area | Feature folder | Routes and approval | Notes |
| --- | --- | --- | --- |
| Feed, composer, post detail, comments, reactions | `features/social/` | `/feed`, `/posts/:postId` — approved by human owner 2026-11-01 | Refresh on demand and on page visibility; no fixed polling; existing `/` retained |
| Match-finding creation/management, applicants, early close, court | `features/matchmaking/` (existing) | Existing `matchmaking/*` routes extended | Booking-link and "cancel booking" actions hidden while MM-19/MM-20 are BLOCKED |
| Conversations, Global Chat Dock, block list | `features/messaging/` | `/messages`, `/messages/:conversationId`, `/settings/blocks` + Global `MessagingProvider` & `GlobalChatDock` in `PlayerLayout` (Approved 2026-11-01) | Persistent Player-wide WebSocket (`/api/v1/ws/messaging`) with REST `afterSeq` + `unread-summary` catch-up on reconnect (`tech-stack.md`, Messaging Tech Design §7.7, updated 2026-11-01); draggable right-edge chat bubble (`useDraggableBubbleOffset`, persisted in `localStorage`) + floating `380×540px` compact chat window on every Player page with expand-to-`/messages` toggle; header unread badge |
| Registration survey | `features/auth/` | `/register`, `/register/verify`, `/register/result`, `/forgot-password` | Renders the backend survey definition; handles `AUTH_REGISTRATION_FORM_OUTDATED`; OTP verification, password recovery and result screen per AUTH-31 and the email-otp plan |
| Profile fields | `features/player/profile/` | `/profile` | Area, play style, bio |
| Moderation | `features/admin/` | `/admin/reports` | Evidence view; hide actions |

Shared needs: an authorized media component (images inline, files as downloads) in `components/common/`; a polling hook in `shared/hooks/` only if the matchmaking hook is generalized for a polling consumer (no duplicate per feature; Messaging uses WebSocket, not polling). The two Social routes in the table are approved; other route approvals retain their own status.

**Post navigation correction — requested 2026-12-12:** `/posts/:postId` remains the canonical shared URL. Desktop/mobile active navigation follows the loaded post type: `MATCH_FINDING` selects Matchmaking; other recognized post types keep Community. Pending/unavailable posts do not guess an active section. PostDetail publishes its existing response type through the Player outlet context, scoped to the current pathname; the shell computes one active tab for both navigation components. No second post request, URL change, persisted navigation state or change to access/data rules. See Matchmaking Tech Design §25.19.

Messaging is standalone (2026-11-01): Social/Matchmaking screens never create, sync or lock a group conversation as a side effect of recruitment. A "create group" shortcut that calls `POST /api/v1/conversations/group` is optional (`PROJECT-BRIEF.md` §3.4) and is deferred from SOC-08/MM-29 by human approval on 2026-11-01. Players create groups explicitly in Messaging.


## Social and Messaging — Figma alignment review, 2026-10-31

**Scope:** frontend documentation and Tasks only, requested by the human owner. No UI code or canvas changed. The existing Draft status of this global document and approval requirements for the proposed routes above are unchanged. Ready PRDs/Tech Designs remain the behavior authority.

**Evidence:** read the two pages, all top-level frames, nested text, component/variant IDs and prototype reactions; visually inspected desktop feed and direct conversation screenshots. Desktop screen frames are 1280px wide; the four mobile frames are 390px. There are 11 Social UI/reference frames plus a handoff frame, and 9 Messaging frames. No prototype reactions were found in these frames; the handoff explicitly says the eight journeys are static. Do not claim a runnable prototype or implemented frontend.

### Social screen-to-task mapping

| Figma reference | UI composition / owner | Implementation task |
| --- | --- | --- |
| [Bảng tin cộng đồng](https://www.figma.com/design/D9NrjgxLpE066BcE5Sk8HD?node-id=99-43349) | Three columns: filter rail, feed/composer entry, own-profile/hosted-kèo side rail. Collapse to one column on mobile. | SOC-08 |
| [Chi tiết bài chia sẻ](https://www.figma.com/design/D9NrjgxLpE066BcE5Sk8HD?node-id=99-43550) | Body/images, reaction picker, flat comments and author profile/message entry. | SOC-08; profile integration PP-09; reports RP-08 |
| [Tạo bài tìm kèo](https://www.figma.com/design/D9NrjgxLpE066BcE5Sk8HD?node-id=99-43701) | Social content composer combined with Matchmaking fields and card preview; not a second creation API. | SOC-08 + MM-29 |
| [Chi tiết kèo — Người chưa tham gia](https://www.figma.com/design/D9NrjgxLpE066BcE5Sk8HD?node-id=99-43891) | Same post detail composed with viewer-specific recruitment projection/actions. | SOC-08 + MM-29 |
| [Chi tiết kèo — Chủ kèo chưa công khai](https://www.figma.com/design/D9NrjgxLpE066BcE5Sk8HD?node-id=99-44007) | Invitation before publication, acceptance and slot count variants and publish; automatic group-chat entry is superseded. | MM-29 |
| [Quản lý người tham gia](https://www.figma.com/design/D9NrjgxLpE066BcE5Sk8HD?node-id=99-44134) | Host-only applicants/invitations/members, warning/approval, early close and errors; public profile modal reused. | MM-29 + PP-09 |
| [Social — Trạng thái & hộp thoại](https://www.figma.com/design/D9NrjgxLpE066BcE5Sk8HD?node-id=99-44308) | Create/edit composer, failed upload, deletion, pending/invited/member/ended, withdrawal, gates and quota overlays; gallery is not a product page. | SOC-08 + MM-29 |
| [Social — Báo cáo & evidence](https://www.figma.com/design/D9NrjgxLpE066BcE5Sk8HD?node-id=99-44643) | Shared Player report dialog; Admin evidence is a separate role-protected composition. | RP-08 (Player) + RP-07 (Admin) |
| [Social — Components](https://www.figma.com/design/D9NrjgxLpE066BcE5Sk8HD?node-id=99-44860) | Native component/variant reference, not an application route. | SOC-08 + MM-29 |
| [Mobile — Bảng tin](https://www.figma.com/design/D9NrjgxLpE066BcE5Sk8HD?node-id=99-45192) | 390px feed; controls and cards reflow without horizontal overflow. | SOC-08 / SOC-09 |
| [Mobile — Chi tiết kèo](https://www.figma.com/design/D9NrjgxLpE066BcE5Sk8HD?node-id=99-45274) | 390px post detail with role-aware recruitment actions. | SOC-08 + MM-29 / SOC-09 |

### Messaging screen-to-task mapping

| Figma reference | UI composition / owner | Implementation task |
| --- | --- | --- |
| [Tin nhắn — Chưa chọn hội thoại](https://www.figma.com/design/D9NrjgxLpE066BcE5Sk8HD?node-id=99-45354) | Conversation list plus empty selection panel. | MSG-09 |
| [Hội thoại cá nhân](https://www.figma.com/design/D9NrjgxLpE066BcE5Sk8HD?node-id=99-45426) | Two-column workspace, history, composer, presence and contextual menus. Menus shown below the frame are reference states. | MSG-09 |
| [Nhóm chat — Giao lưu](https://www.figma.com/design/D9NrjgxLpE066BcE5Sk8HD?node-id=99-45582) | Standalone group workspace (`title` + `ACTIVE` members), adding members, and leaving group (`LEFT`). Since 2026-11-01 the group is standalone: its roster is conversation membership, not synced from the kèo. | MSG-09; optional group shortcut deferred from SOC-08/MM-29 |
| [Người đã chặn](https://www.figma.com/design/D9NrjgxLpE066BcE5Sk8HD?node-id=99-45764) | Block list, confirmation and empty state. | MSG-09 |
| [Messaging — Trạng thái & hộp thoại](https://www.figma.com/design/D9NrjgxLpE066BcE5Sk8HD?node-id=99-45821) | Attachment validation/preview, retry, leave group (`LEFT`), block, connection and feature-gate states. The grace/read-only and revoked variants are superseded (no 24-hour lock, no `REVOKED` state; 2026-11-01). | MSG-09; reporting RP-08 |
| [Nhóm chat — Chỉ đọc](https://www.figma.com/design/D9NrjgxLpE066BcE5Sk8HD?node-id=99-46232) | Reference for disabled-composer state (used when `MESSAGING_ENABLED = false`, group is locked by owner, or counterpart is locked/deleted; group chats do not auto-lock after 24 hours per 2026-11-01 decision). | MSG-09 |
| [Messaging — Components](https://www.figma.com/design/D9NrjgxLpE066BcE5Sk8HD?node-id=99-46361) | Native component/variant reference, not an application route. | MSG-09 |
| [Mobile — Danh sách hội thoại](https://www.figma.com/design/D9NrjgxLpE066BcE5Sk8HD?node-id=99-46712) | 390px list without an empty desktop conversation panel. | MSG-09 / MSG-10 |
| [Mobile — Hội thoại](https://www.figma.com/design/D9NrjgxLpE066BcE5Sk8HD?node-id=99-46751) | 390px conversation with back navigation preserving list/selection state. | MSG-09 / MSG-10 |

Handoff: [Bàn giao — Social & Messaging](https://www.figma.com/design/D9NrjgxLpE066BcE5Sk8HD?node-id=99-46819). It documents eight journeys, account identities, slot/chat counts and timeline variants. It is documentation, not another user-facing screen.

### Reuse and integration boundaries

- Social native references: `FreePostCard` 99:47318, `MatchPostCard` 99:47333, `SkillBadge` 99:47334, `RecruitmentStatus` 99:47335, `SlotCounter` 99:47350, `CommentRow` 99:47351, `CommentComposer` 99:47352, `ImageGrid` 99:47353. Applicant/invitation/member rows belong to Matchmaking UI.
- Messaging native references: `ConversationRow` 99:47422, `MessageBubble` 99:47423, `MessageComposer` 99:47434, `AttachmentCard` 99:47435, `ReadOnlyBanner` 99:47452, `AccessUnavailable` 99:47438.
- Both canvases have reaction, image, button/input and report designs. Implement feature-agnostic authorized media/reaction/dialog primitives once in `components/common/`; compose feature-specific cards in their feature folders. Reuse existing primitives and `PlayerProfileButton`, rather than duplicating parallel Social/Messaging design systems. Figma variants do not dictate backend status names.
- Header has Cộng đồng and Tin nhắn with a separate unread badge. SOC-08/MSG-09 integrate with the existing Player shell, not a per-page header clone. Registration and profile editing stay outside this review; PP-09 owns profile entry points.
- RP-08 owns one Player-facing report dialog and its Social/Messaging entry wiring; RP-06 owns report creation, RP-07 owns Admin evidence/hide UI. Admin never opens an unrestricted conversation.
- The original review did not approve routes; `/feed` and `/posts/:postId` were subsequently approved on 2026-11-01. Other route strings retain their individual approval status. Creation, variants, menus and dialogs need no additional routes just because Figma has separate frames. Existing `/` is not replaced by a feed by this review.

### Canvas differences and required handling

| Observed design / gap | Required handling under the Ready specifications |
| --- | --- |
| No linked prototype; desktop boards mix successive states and display menus/variants next to the main view | Implement the approved journeys as real interactions. Treat boards as references; do not render all examples or handoff annotations together. Lack of prototype links is not permission to omit behavior. |
| `Xem file` includes an inline PDF preview | Keep document downloads authorized and `Content-Disposition: attachment` per Social/Messaging Tech Design. Filename/size card and download only; no inline document renderer or new PDF dependency. Image lightbox may use authorized image data. |
| Feed sample has an active date filter but also shows a different-day kèo | Apply actual server filter results. Do not hardcode sample cards or treat sample filter/data mismatch as a filter rule. |
| A visitor-variant kèo frame uses Nguyễn Văn Nam as both signed-in user and host | Resolve real viewer identity/permissions; hosts never get self-Apply/self-message controls. The frame name indicates the intended variant, not permission from its sample names. |
| Handoff text implies opening a chat clears unread; examples show totals 3 → 2 → 1 | Advance read only to actually loaded/rendered message seq. Opening alone does not clear unread. Recompute badge from server; do not copy sample totals. |
| Upload examples display 62% progress | Show a truthful pending/loading state with current HTTP transport; do not fabricate percentages or add a dependency/API for staged uploads. Retain draft and retry identity. |
| Slot labels show 3–12 and grace labels show 24 hours | Use effective slot limits returned by the approved APIs/config; these are defaults. Grace labels are superseded: no recruitment event starts a chat grace period or read-only lock (2026-11-01). |
| The variant name `Draft` appears on MatchPostCard | Map it to unpublished visibility, not a new recruitment DRAFT status. |
| `Quy tắc cộng đồng` is a sample link; no destination is specified | Do not add a dead/fabricated destination or a new content-management feature. Omit until a governed destination exists. |
| Booking source is shown as selectable; one cancel variant shows integration unavailable | Gate booking link/cancel by real readiness and server permission. Do not make unavailable controls perform local-only success or change the kèo time. |

### Verification required by the affected Tasks

Use the 1280px desktop and 390px mobile references for layout checks, with keyboard/focus behavior from existing conventions. Verify one-column mobile feed and list/detail navigation, no viewport overflow, composer reachable, and scroll position preserved when loading older chat history. Tests must use real roles/permissions and API outcomes rather than sample author names, unread numbers or slot labels. Feature-gate, hidden-content, retry and access-loss states must be implemented even without a dedicated clickable prototype. No backend contract, dependency or business decision changes are introduced by this alignment review.


## Social frontend delivery — approved alignment, 2026-11-01

The human owner accepted the findings and proposed handling in [Social Figma review](<../../../../features/social/frontend-figma-review.md>) and requested implementation. The Ready feature contracts govern behavior; legacy automatic matching, chat creation/sync/revocation/read-only, bulk notification read, report uploads and sanctions are excluded.

Implemented routes `/feed` and `/posts/:postId` use the existing Player shell. Social refreshes on demand/visibility with `asOf` pagination and de-duplication; no feed polling. Shared dialog, authorized image and reaction primitives live in `components/common/`. Matchmaking uses the same post composer and its request route preserves authorized management access when Social content is unavailable. Backend CSRF and permission checks remain authoritative.

Apply endpoints and UI are now delivered by MM-24 (2026-11-01), including history in the existing `/matchmaking?tab=applications` route. Real Apply/approval remains fail-closed until the Messaging BlockPort is registered. Player report endpoints are still absent and report entry remains visibly unavailable. Booking-link/CANCEL and Messaging shortcuts remain excluded until their providers are ready. Notification UI/deep links remain NTF-04/05. See [implementation and verification](<../../../../features/social/frontend-implementation.md>) for delivered behavior and remaining gates; no SOC/MM completion is implied by UI delivery. These shared-document edits require teammate PR review before merge, per AGENTS.md.

## Sign-in page migration — D01, 2026-11-17

The user authorized D01 after D00 review. The initial D01 delivery on 2026-11-17 used an opt-in `features/auth/sign-in-layout.tsx` and `sign-in-form.tsx`, with project-owned shadcn/Radix-style Button/Input/Label/Alert primitives in `components/ui/`. `button-variants.ts` keeps CVA helpers separate from component exports. Brand tokens and lucide icons are reused; no global CSS or legacy AuthLayout consumer is rewritten.

`use-sign-in-form.ts` owns React Hook Form/Zod validation and a submission-cycle guard; `sign-in-errors.ts` owns API-code messages. Requests still use AuthProvider/authApi/http-client, with the existing role/from/forced-password/CSRF behavior. No Query resource migration occurs. Form validation trims email and requires a password without enforcing registration password policy; password is never trimmed or persisted. Errors have visible text, associations and focus; the password toggle is keyboard reachable.

D01 is AWAITING_REVIEW, not completion of all Auth pages. Tests: `frontend/e2e/sign-in-ui.spec.ts` via `frontend/playwright.sign-in.config.ts`, no database; 22 browser contract cases plus 12 production smoke cases. See the history §14 for evidence, bundle impact, limitations and the D02 confirmation gate.

## Sign-in v2 integration and migration cleanup — 2026-11-18

> **Superseded 2026-11-29:** the forest hero, `badminton-court.svg` on Sign-in and the pointer parallax were replaced by the light Auth scene; see "Auth scene — giao diện sáng toàn màn hình" below. The form, validation and error behavior described here are unchanged.

The user approved the vector prototype and authorized integration into `/sign-in` only. `sign-in-layout.tsx` replaces the first D01 layout; `sign-in-hero.tsx` owns the feature-specific composition and imports the SVG from `src/assets/illustrations/badminton-court.svg`. Production does not import prototype HTML/CSS or depend on the docs preview server. Tailwind utilities use additive `@theme` brand tokens; semantic ink/border variables are scoped to this page, leaving legacy consumers unchanged.

`components/common/brand-logo.tsx` contains brand identity; `components/common/labeled-input.tsx` composes the existing Input/Label primitives and their field-error association without coupling to React Hook Form. The form keeps registration/validation/submission in the Auth feature. `shared/hooks/use-pointer-parallax.ts` uses Motion values/springs; `use-media-query.ts` subscribes to preference changes, including reduced motion while the page is open. The hero uses LazyMotion/domAnimation and `m.img`, not the full motion component feature bundle. Touch input does not activate parallax.

During every batch, remove superseded code, imports, styles and assets only after checking static/dynamic consumers. Never stack a new legacy override onto the old implementation. Primitives stay in `components/ui`, shared composed components in `components/common`, generic hooks/utilities in `shared`, feature presentation/behavior in its feature. Current removals: the first D01 CourtIllustration/layout, duplicated email/password field markup and unused `.auth-support`. Keep legacy `auth-*` rules and AuthLayout/AuthAlert for Register, Change-password and Access-denied; dynamic alert variants are still used.

Build and 31 mocked-API browser checks pass; lint retains the same 31 existing warnings. Real anonymous `/sign-in` rendering and backend health were also checked, without credential submission or database mutation. Delivery and cleanup evidence: [history §17](<../../../../architecture/plans/refactor_FE_add_lib/frontend-modernization-history.md>). D01 awaits implementation review; no survey wizard or D02 implementation is authorized by this delivery.

**Historical handoff notes (2026-11-18).** The dated states below describe their original handoffs; the [migration plan](<../../../../architecture/plans/refactor_FE_add_lib/frontend-modernization-review-plan.md>) owns current completion status.

**Update 2026-11-18 — D01 DONE.** After review the user accepted D01: informational text on Sign-in is at least 12 px and decorative uppercase labels at least 11 px, duplicated slogans were removed, the lockout time is formatted in `Asia/Ho_Chi_Minh`, and the hero slogan is no longer a heading so the form `h1` comes first. 34 mocked-API browser checks pass. See history §18. D02 starts with the pre-implementation review (plan §2.2).

**Update 2026-11-18 — D02 awaiting review.** Change-password, Access-denied and the guard's session-loading screen now use the focused Auth layout (`features/auth/auth-focus-layout.tsx`) with shared `PasswordInput`, `FocusAlert`, `Alert` (`success`) and `Button` (`outline`). The Admin header has an account menu (`DropdownMenu` primitive) with change-password and sign-out. After a successful password change the client signs out the current session (Auth PRD Decision #27); after any deliberate sign-out the guard no longer saves a return destination. Legacy `auth-*` rules used only by these screens were removed; Register keeps `AuthLayout`. See history §19.

**Update 2026-11-18 — D03 awaiting review.** `/courts` is paged by facility (`GET /api/v1/facilities`, Booking Tech Design §9.1a), keeps filters and page in the URL (`city`, `district`, `date`, `from`, `to`, `page`, preserving `matchId`) and loads results through TanStack Query (`features/booking/hooks/useCourtSearch.ts`, public data, key `['facilities','search', params]`). This is the first Query consumer; it holds public data only, so the account-scoped cache safeguards are still required before private resources move to Query. New shared UI: `components/ui/{badge,skeleton,dialog}.tsx`, `components/common/{pagination,empty-state}.tsx`. See history §20.

## Hệ thống thiết kế — DS01, 2026-11-18

Nguồn duy nhất cho giao diện mới. Quyết định của người dùng ngày 18/11/2026 (history §21, [báo cáo DS01](<../../../../architecture/plans/refactor_FE_add_lib/reviews/DS01-design-foundation.md>)).

**Bảng màu A — xanh lá dịu** (mở rộng Sign-in v2 ra toàn app; token trong `src/index.css`):

| Vai trò | Class Tailwind | Giá trị |
| --- | --- | --- |
| Nền trang | `bg-background` | #F2F5EF |
| Thẻ, popover | `bg-card` | #FFFFFF |
| Nền ô nhập/chip | `bg-soft` | #F9FBF7 |
| Nền phụ, skeleton | `bg-muted` | #EEF2EC |
| Chữ chính | `text-foreground` | #172C24 |
| Chữ phụ | `text-muted-foreground` | #5B6862 (≥ 5,3:1 trên nền trang) |
| Viền, viền ô nhập | `border-border`, `border-input` | #DFE7DC |
| Thương hiệu / hành động | `bg-primary`, `text-primary`, `ring-ring` | #006B2C |
| Trạng thái | `success`, `caution`, `danger`/`destructive`, `info` (+ `-bg`) | như cũ |
| Trang trí hero Auth | `brand-forest`, `brand-moss`, `brand-mint`, `brand-lime`… | chỉ dùng cho minh họa |

Các biến cũ (`--bg-app`, `--text-primary`, `--text-secondary`, `--bg-subtle`, `--bg-table-header`, `--bg-tag-uid`…) được đổi giá trị theo bảng A để trang chưa chuyển cùng tông; code mới **không** dùng chúng. Token trùng nghĩa `brand-page/ink/muted/border/soft` đã bỏ.

**Thang chữ:** `text-xs` 12 px (tối thiểu cho chữ có thông tin) · `text-sm` 14 · `text-base` 16 · `text-lg` 18 · `text-2xl` 24 · `text-3xl` 30. `text-2xs` 11 px chỉ cho nhãn trang trí in hoa. Không dùng `text-[…]`.

**Bo góc:** `rounded-md` 8 (phần tử nhỏ) · `rounded-lg` 12 (nút, ô nhập, menu, chip) · `rounded-2xl` 16 (thẻ, khối) · `rounded-panel` 28 (panel lớn, bottom sheet) · `rounded-full`. Không dùng `rounded-sm/xl/3xl` hoặc giá trị tùy ý.

**Khoảng cách và khung trang:** bội số 4 px của Tailwind. Trang trong shell dùng `PageContainer` (tối đa 1440 px, lề 16/24 px, khoảng cách khối 24 px) và `PageHeader` (h1 24/30 px, mô tả 14 px, nút hành động bên phải) ở `components/common/page-layout.tsx`.

**Mẫu trang:**

| Loại | Thành phần | Ví dụ |
| --- | --- | --- |
| Danh sách có bộ lọc | `PageHeader` → form lọc (`role="search"`, mobile thu gọn vào sheet) → `h2` tóm tắt kết quả → lưới thẻ → `Pagination`; trạng thái bằng `Skeleton`/`EmptyState`; bộ lọc + trang trên URL | `/courts` |
| Chi tiết | `PageHeader` có nút quay lại → khối thông tin `rounded-2xl` → hành động chính | D04 |
| Form tập trung | Thẻ giữa trang `rounded-panel`, RHF + Zod, `LabeledInput`/`PasswordInput`, `FocusAlert` cho lỗi chung | `/change-password` |
| Bảng quản trị | `PageHeader` + hành động → bộ lọc → bảng dùng chung (`common/data-table.tsx`) → `Pagination` | D18 |

**Kiểm tra tự động:** `npm run lint` chạy oxlint và `scripts/check-ui.mjs`. File đã dựng lại phải nằm trong `ui-check.config.json` → `migrated`; script báo lỗi khi có mã hex, `style={{…}}`, biến CSS cũ, import `.css`, cỡ chữ `text-[…]`, bo góc ngoài thang hoặc component legacy (`common/Dialog`, `DataTable`, `FilterToolbar`), và khi có file `.css` mới. Ngoại lệ phải ghi `reason` trong cấu hình.

## Auth scene — giao diện sáng toàn màn hình, 2026-11-29

Ngôn ngữ giao diện chung của các trang công khai quanh tài khoản. Chủ dự án duyệt ngày 29/11/2026 (nhánh `feat/sign-in-redesign`). Mục này thay phần hero nền xanh đậm và parallax theo chuột của "Sign-in v2" ở trên. Trang mới cùng nhóm phải theo đúng mục này để đồng bộ.

**Phạm vi.** Đã áp dụng: `/sign-in`, `/forgot-password`, `/register`, `/register/verify`, `/register/result`, `/hop-tac`. Chưa áp dụng (vẫn dùng `AUTH_SURFACE_CLASS` + `auth-focus-layout.tsx`): đổi mật khẩu, từ chối truy cập, màn hình chờ phiên đăng nhập. Landing `/` có ngôn ngữ riêng (AUTH-34).

**Ý tưởng chính.** Một cảnh nền sáng tràn kín màn hình, không đóng khung panel. Bên trái là phần giới thiệu, bên phải là thẻ trắng nổi chứa form. Nền trang trí (quầng sáng, vệt cong) lan ra tận mép viewport, để không còn khoảng trống chết quanh nội dung.

### Khung trang

Dùng các hằng số trong `features/auth/auth-theme.ts` và component `features/auth/auth-backdrop.tsx`. Không viết lại khung bằng tay.

| Phần | Cách dựng |
| --- | --- |
| Gốc trang | `AUTH_SCENE_CLASS` (nền `bg-background`, `isolate`, `overflow-x-clip`), con đầu tiên là `<AuthBackdrop />` |
| Cột nội dung | `AUTH_CONTAINER_CLASS` (tối đa 1440 px, lề 16/32/48 px) |
| Header | `h-18 lg:h-24`: `BrandLogo` (link về `/`, `compactOnMobile`) bên trái, `AuthHomeLink` bên phải. Không thêm tagline giữa header, không có footer. |
| Lưới | 1 cột dưới `lg`. Từ `lg` trở lên: 2 cột, `items-center`. Ví dụ đăng nhập `[minmax(0,1fr)_minmax(0,28.5rem)]`; form rộng như hợp tác `[minmax(0,0.8fr)_minmax(0,1.25fr)]`. |
| Thẻ form | `AUTH_CARD_CLASS` (`rounded-panel`, `border-border/80`, `bg-card`, `shadow-float`), `relative z-10`, cùng `motion-safe:animate-rise motion-safe:[animation-delay:120ms]` |
| Khối phụ trên nền | Thanh bước, thẻ quy trình: `bg-card/70 border border-border/80 shadow-sm backdrop-blur-sm`, bo `rounded-2xl` hoặc `rounded-panel` |

Mẫu tối thiểu: `sign-in-layout.tsx`. Trang có header riêng: `register/register-shell.tsx`, `partnership/partnership-request-page.tsx`.

### Phần giới thiệu bên trái

| Thành phần | Class |
| --- | --- |
| Nhãn đầu (eyebrow) | Vạch `h-0.5 w-10 rounded-full bg-brand-leaf` + chữ `text-2xs font-bold tracking-[0.24em] text-brand-forest`, in hoa |
| Tiêu đề | `font-extrabold tracking-tighter text-brand-forest`; đăng nhập `text-5xl sm:text-6xl xl:text-7xl`, trang có form dài nhỏ hơn (`text-4xl sm:text-5xl`) |
| Từ nhấn mạnh | `bg-linear-to-r from-brand-accent to-brand-leaf bg-clip-text text-transparent`, ví dụ "sân.", "SmashPro." |
| Mô tả | `text-sm lg:text-base text-muted-foreground`, tối đa khoảng `max-w-md` |
| Tiện ích dạng nhãn | `rounded-full border border-border bg-card/75 px-3.5 py-2 text-xs shadow-sm backdrop-blur-sm`, icon lucide `text-primary`; ẩn dưới `sm` |
| Danh sách lợi ích | Ô icon `size-8 rounded-lg bg-card text-primary shadow-sm ring-1 ring-primary/10` + chữ `text-sm` |

Tiêu đề: `h1` đầu tiên trên trang là tiêu đề của việc người dùng đang làm. Khi `h1` nằm trong thẻ form (đăng nhập), khẩu hiệu bên trái là `<p>` trang trí. Khi thẻ form dùng `h2` (hợp tác), tiêu đề bên trái là `h1`.

### Nội dung trong thẻ form

- Đầu thẻ: ô icon `size-12 rounded-2xl bg-accent text-primary ring-1 ring-primary/10`, dòng chào `text-sm font-semibold text-primary` (không in hoa), `h1` `text-3xl sm:text-4xl font-bold` kèm dấu chấm `text-primary`, mô tả `text-sm text-muted-foreground`.
- **Mọi thứ căn trái theo cùng một mép.** Không căn giữa riêng một dòng (ví dụ dòng "Tạo tài khoản"); ngoại lệ duy nhất là thẻ trạng thái ngắn như lỗi tải hoặc đang tải.
- Ô nhập dùng `LabeledInput`/`PasswordInput`. Icon trong ô tự đổi sang `text-primary` khi focus. Nút chính: `variant="brand"`, mũi tên trượt khi hover, `motion-safe:active:scale-98` khi bấm.
- Lối phụ: lựa chọn phổ biến là link chữ sau đường kẻ `border-t`. Lựa chọn cho nhóm người dùng khác là **thẻ CTA**: `rounded-2xl border border-primary/15 bg-accent`, ô icon `bg-card`, hai dòng chữ và `ArrowRight`; ví dụ "Bạn là chủ sân cầu lông? Gửi yêu cầu hợp tác".

### Token thêm cho Auth scene (`src/index.css`)

| Token | Dùng cho |
| --- | --- |
| `brand-leaf` (#4F9D2D) | Vạch nhãn, cuối gradient chữ, chi tiết minh họa. Độ tương phản chỉ khoảng 3:1 trên nền trang, **không dùng cho chữ thường cỡ nhỏ** |
| `shadow-float` | Thẻ nổi của Auth scene (thay `shadow-panel` trong nhóm trang này) |
| `animate-rise` | Hiện dần, trượt lên 14 px trong 520 ms, chạy 1 lần. Dùng thuộc tính `translate` nên không xung đột với `transform` của Motion. Chế độ `backwards`: chạy xong thì bỏ `translate`, nếu không phần tử sẽ thành khối chứa của con `position: fixed` (thanh nút dính đáy trên điện thoại) |
| `animate-draw` | Vẽ dần nét SVG có `pathLength="1"`, chạy 1 lần trong 1,4 s |

### Chuyển động

1. Chỉ chạy dưới `motion-safe:`. Với `prefers-reduced-motion: reduce`, trang phải tĩnh hoàn toàn, kể cả SMIL: không render `<animate*>`, vẽ trạng thái tĩnh thay thế (đọc bằng `useMediaQuery`).
2. Hiệu ứng vào trang chạy **1 lần**: phần giới thiệu `animate-rise`, thẻ form `animate-rise` trễ 120 ms, nét SVG `motion-safe:[stroke-dasharray:1] motion-safe:animate-draw`, xếp trễ bằng `[animation-delay:…]`.
3. Chuyển động lặp chỉ dành cho minh họa trang trí, chu kỳ 6–8 s, và **tạm dừng khi một ô trong form đang được focus** (`svg.pauseAnimations()`, xem prop `pauseOnFormFocus` của `components/common/court-rally-art.tsx`). Mỗi trang chỉ một nguồn chuyển động lặp; không kết hợp với parallax.
4. Chỉ animate `transform`/`translate`, `opacity`, `stroke-dashoffset`; không animate `filter: blur`, kích thước hay vị trí bố cục.

### Minh họa sân (`components/common/court-rally-art.tsx`)

- Sân nét mảnh vẽ bằng phép chiếu xiên `P(u, v) = ORIGIN + u·WIDTH + v·LENGTH` theo tỉ lệ sân thật 6,1 × 13,4 m. Muốn đổi góc nhìn thì chỉ sửa `ORIGIN`, `LENGTH`, `WIDTH`, `NET_HEIGHT`.
- Pha đánh qua lại 6 s bằng SMIL (`animateMotion` cho cầu, `animateTransform` cho hai vợt xoay quanh tay cầm, vòng sáng ở điểm chạm). Đổi điểm đánh thì phải tính lại `RALLY_SPLIT` (tỉ lệ độ dài đường bay đi trên tổng hai đường) và vị trí tay cầm (đầu vợt cách tay cầm 92 đơn vị, góc chạm +20°).
- Minh họa phải nằm gọn trong cột của nó và không chui xuống dưới thẻ form, vì phần bị che sẽ làm hỏng câu chuyện của hình.
- Chỉ dùng màu qua class token (`stroke-primary/45`, `fill-card`, `fill-brand-leaf`…), không dùng mã hex (rule `check:ui`).
- Component dùng chung `CourtRallyArt`: `tone="light"` trên nền sáng (đăng nhập), `tone="dark"` trên dải xanh đậm (landing). `rally={false}` chỉ vẽ sân và lưới. `drawOn="load"` vẽ nét một lần bằng CSS; `drawOn="view"` vẽ lại mỗi lần cuộn tới bằng Motion (cần `LazyMotion`). `paused` để tạm dừng từ bên ngoài, `pauseOnFormFocus` để dừng khi đang gõ form, `slot` đặt `data-slot` cho svg.
- File sân tô màu đặc cũ `badminton-court.svg` và hook `use-pointer-parallax.ts` đã bị xóa (2026-11-29).

### Luồng đăng ký và ô nhập mã (2026-11-29)

- **Mỗi bước khảo sát vừa một màn hình** ở 1440×900 và 1920×960 (đã đo). Giữ nguyên khi thêm câu hỏi: số thứ tự câu nằm cùng dòng với nội dung, lựa chọn gọn (`timeline`, `dots`, `toggle` thấp; `rally` 6 cột, `energy` 5 cột ở `xl`), form bước 5 chia 2 cột. Thanh hành động dính đáy (`lg:sticky lg:bottom-0`) nên nút "Tiếp tục" luôn thấy được trên màn hình thấp hơn; toast của bước kỹ năng hiện ở trên để không che nút.
- Thanh bước bên trái: đường nối lấp đầy tới bước hiện tại (spring), dấu bước nảy khi đổi trạng thái; phần giới thiệu và thẻ mẹo ẩn khi màn hình thấp (`[@media(max-height:52rem)]:hidden`).
- **Ô nhập mã xác minh dùng `components/common/otp-input.tsx`** (6 ô hiển thị trên một input thật: autofill `one-time-code`, dán, trình đọc màn hình và test `getByLabel('Mã xác minh').fill()` vẫn chạy). Báo mã sai bằng `errorKey` (tăng sau mỗi lần bị từ chối) hoặc `error`. Đang dùng ở xác minh đăng ký, quên mật khẩu, đổi mật khẩu.
- Trang kết quả: sân nét mảnh tông tối (`CourtRallyArt rally={false} drawOn="view"`) phía sau huy hiệu, số bậc đếm lên.

### Thông báo, logo và OTP (2026-11-29)

- **Thông báo:** dùng `toast.success/error/warning/info` của Sonner; giao diện đặt một chỗ ở `components/ui/sonner.tsx` (thẻ trắng, icon lucide theo loại, nút đóng bên phải). Có mô tả thì truyền `description`. Không dùng `richColors` hay style riêng từng chỗ.
- **Logo:** `ShuttlecockIcon` trong `components/common/shuttlecock-icon.tsx` (quả cầu đứng, nét kiểu lucide); `public/favicon.svg` dùng cùng hình trên ô xanh thương hiệu. lucide không có icon cầu lông, nên chỉ hình này vẽ tay.
- **OTP đăng ký:** hai cấu hình admin. `OTP_TTL_MINUTES` là hạn của mỗi mã, tính từ lần gửi gần nhất. `PENDING_REGISTRATION_TTL_MINUTES` là phiên đăng ký: trong thời gian này mã hết hạn vẫn gửi lại được; hết phiên thì API trả `AUTH_REGISTRATION_EXPIRED` và trang xác minh đưa về bước nhập thông tin. Trang xác minh hiện giờ hết hạn thật, không ghi cứng số phút.
- **Giờ trong backend:** cột thời gian lưu UTC; `db/index.ts` bật `pg.defaults.parseInputDatesAsUTC` để `Date` truyền vào SQL thô cũng là UTC trên mọi máy. Giao diện hiển thị `Asia/Ho_Chi_Minh`.

### Chuyển trang và phản hồi khi bấm (áp dụng toàn app, 2026-11-29)

Không trang nào được "hiện ra một cái đùng". Mọi thao tác bấm phải có phản hồi, theo cùng tinh thần với trang đăng nhập và đăng ký:

| Tình huống | Cách làm |
| --- | --- |
| **Đổi trang** (bấm menu, lối tắt, "Xem tất cả", liên kết trong thẻ) | Đã tự động: các khung trang (người chơi, chủ sân, admin, trang giải đấu công khai) bọc `<Outlet />` bằng `components/common/route-transition.tsx`. Khi đổi đường dẫn trong app, nội dung hiện mờ dần và trượt lên 8 px trong 280 ms (Web Animations API); riêng khung admin dùng `slide={false}` (chỉ mờ dần), vì header/sidebar cố định không được nằm trong containing block tạo bởi `translate` và cửa sổ tự cuộn về đầu. **Không dựng lại trang** (giữ bộ lọc, dữ liệu đang nhập của trang có nhiều đường dẫn con, ví dụ tài chính admin); **không chạy ở lần mở trang đầu** (tải trang, gõ URL); chỉ đổi tham số URL (bộ lọc, tab) thì không chạy. **Khung trang mới phải dùng `RouteTransition`.** |
| **Menu chính** | Ô đang chọn là một nền trượt sang mục mới (`PlayerHeader` → `MainNav`), liên kết nhún nhẹ khi nhấn (`motion-safe:active:scale-97`). |
| **Chuyển hội thoại Tin nhắn** | Inbox và `/messages/:conversationId` dùng cùng `RouteTransition transitionKey="/messages"` (2026-12-06): chuyển chat, quay lại inbox và Back/Forward trong workspace không phát lại hiệu ứng mờ/trượt toàn trang hoặc đặt lại scroll cửa sổ. Sidebar, bộ lọc và socket của workspace giữ nguyên; vùng hội thoại tải dữ liệu riêng. Khi chuyển sang khu vực khác, hiệu ứng chuyển trang chung vẫn chạy. |
| **Nút, liên kết dạng thẻ** | Có trạng thái hover (đổi nền hoặc viền), mũi tên trượt nhẹ khi hover; nút chính nhún khi nhấn (`active:scale-98`). |
| **Khối nội dung khi vào trang** | Có thể dùng `motion-safe:animate-rise`, xếp trễ bằng `[animation-delay:…]` (xem trang cộng đồng, đăng ký). |
| **Cảm xúc bài viết** | `components/common/ReactionButton.tsx` (kiểu Facebook): bấm = Thích hoặc gỡ; rê chuột 0,25 s hoặc nhấn giữ 0,5 s = thanh 6 cảm xúc nổi trên nút; phím mũi tên lên mở thanh. Cập nhật lạc quan, lỗi thì trả về như cũ. Hiệu ứng bằng `motion/react` (lò xo, tắt khi giảm chuyển động): thanh bung lên, emoji nảy lần lượt; emoji đang rê phóng to, các emoji khác thu nhỏ; chọn = emoji nảy vào nút kèm vòng lan tỏa cùng màu; hủy = emoji thu nhỏ biến mất, ngón cái nét viền hiện lại. Số cảm xúc/bình luận lăn lên/xuống (`components/common/rolling-number.tsx`). Chưa thả cảm xúc: icon `ThumbsUp` nét viền (lucide), đã thả: emoji màu. |
| **Đang tải** | Khung chờ **đúng hình nội dung thật** ghép từ `Skeleton` (có vệt sáng lướt `animate-shimmer`), ví dụ `PostCardSkeleton`. Khu vực có `role="status"` kèm chữ ẩn "Đang tải…". Không dùng một khối xám chung chung. |
| **Dữ liệu vừa về** (danh sách thẻ) | Thẻ hiện lần lượt bằng `staggerClass(index)` (`shared/utils/stagger.ts`, cách 60 ms, tối đa 6 bậc). Với "Xem thêm", truyền chỉ số trong lượt mới (`index % pageSize`) để chỉ thẻ mới có hiệu ứng. |
| **Chuyển trạng thái trong trang** (bước, tab, thông báo) | Dùng Motion: `AnimatePresence` cho phần tử xuất hiện hoặc biến mất (ví dụ `AlertPresence`), trượt ngang khi chuyển bước (khảo sát, quên mật khẩu). |

Quy tắc chung:
- Chỉ animate `opacity`, `translate`/`transform`, `scale`.
- Luôn kèm `motion-safe:` hoặc kiểm tra `useReducedMotion`.
- Keyframe vào trang dùng chế độ `backwards`, để khi chạy xong phần tử không giữ `translate` (nếu giữ, con `position: fixed` sẽ bị neo sai).
- Hiệu ứng đổi trang ngắn (≤ 300 ms) để không làm chậm thao tác.

### Trang cộng đồng `/feed` (2026-11-29)

Mẫu thiết kế chỉ để tham khảo; **chỉ hiển thị dữ liệu thật**, phần nào không có API thì không làm (CLB, chủ đề, thăm dò, video, lưu bài, số thành viên). Bố cục: 3 cột từ `xl` (cột trái: hồ sơ + lối tắt; giữa: dải chào, ô đăng bài, giải đang mở đăng ký, bảng tin; phải: kèo còn chỗ + top xếp hạng đơn), 2 cột ở `lg`, 1 cột trên điện thoại. Bảng tin vẫn **chỉ chia sẻ**: tab "Bài chia sẻ" / "Kết quả giải"; bài tìm kèo chỉ xuất hiện dạng liên kết ở cột phải, dẫn sang `/matchmaking`. Mỗi khối tự ẩn khi không có dữ liệu. Code: `features/social/components/home/`.

Theo yêu cầu người dùng 2026-11-30, bảng tin tự tải trang tiếp theo khi cuộn gần cuối danh sách (IntersectionObserver, tải trước 400px), thay nút “Xem thêm bài viết”. Giữ phân trang/asOf và chống trùng của useFeed; dừng khi hết trang hoặc lỗi, có nút thử lại khi lỗi.

### Bình luận ngay trong bảng tin (2026-11-29)

- Ở `/feed`, nút **"Bình luận"** và dòng **"N bình luận"** mở/đóng phần bình luận ngay dưới thẻ (`aria-expanded`), không chuyển trang. Code: `features/social/components/FeedComments.tsx`.
- Hiện **3 bình luận mới nhất**. API trả bình luận từ cũ đến mới, nên khi có nhiều trang thì đọc thêm trang cuối.
- **"Xem tất cả N bình luận" mở popup** (không chuyển trang): dùng lại `PostComments embedded`, gồm xem thêm, xóa, báo cáo, gửi; ô nhập dính đáy popup. Đóng popup thì focus về nút; nếu trong popup có thay đổi thì đọc lại 3 bình luận và số bình luận trên thẻ.
- Ô nhập một dòng tự giãn (`field-sizing: content`), mở ra là đặt sẵn con trỏ. **Enter gửi, Shift + Enter xuống dòng**, gõ tiếng Việt (IME) không gửi nhầm.
- Trong lúc gửi, ô nhập chỉ chuyển sang `readOnly` chứ không `disabled`, để con trỏ không bị mất.
- Gửi xong: bình luận mới trồi lên, số bình luận trên thẻ lăn lên.
- Gửi lỗi thì giữ nguyên nội dung đã gõ và hiện thông báo lỗi.

### Trang chi tiết bài viết `/posts/:postId` (2026-11-29)

- **Không có tiêu đề trang lớn hay breadcrumb.** Trên cùng là thanh gọn thẳng hàng với thẻ bài viết: nút **"← Quay lại"** + dòng nhỏ "Bài viết của <tác giả>" (bài tìm kèo: tên kèo hoặc "Chi tiết kèo"; dòng này là `h1`).
- **"Quay lại"** về đúng chỗ trước đó trong app (`navigate(-1)`). Nếu link được mở thẳng (`location.key === 'default'`) thì về danh sách: `/feed`, hoặc `/matchmaking` với bài tìm kèo.
- **Một cột:**
  - bài chia sẻ: thanh trên, bài viết và bình luận rộng 50rem (`PageContainer max-w-212` gồm cả lề);
  - kèo có bảng quản lý (`RecruitmentActions`): giữ `max-w-6xl`.
- **Nút "Bình luận" / "N bình luận" trên trang chi tiết** không chuyển trang: cuộn ô nhập vào giữa màn hình và đặt con trỏ, lần nào bấm cũng vậy (`PostComments focusKey`). Link cũ `/posts/:id#comments` vẫn chạy như vậy khi mở trang. Chờ tải xong trang bình luận đầu tiên để ô nhập không bị đẩy xuống; cuộn mượt trừ khi giảm chuyển động.

### Khi làm một trang mới trong nhóm này

1. Gốc `AUTH_SCENE_CLASS` + `<AuthBackdrop />`, cột `AUTH_CONTAINER_CLASS`, header như bảng trên, không footer.
2. Bên trái theo mẫu nhãn, tiêu đề, mô tả, tiện ích; bên phải là `AUTH_CARD_CLASS`. Trang chỉ có một form ngắn (như đổi mật khẩu) có thể chỉ dùng thẻ ở giữa trên cùng nền.
3. Kiểm tra thứ tự heading, căn trái trong thẻ, độ tương phản chữ (chữ thường ≥ 4,5:1).
4. Thêm file vào `ui-check.config.json` → `migrated`; chạy `npm run lint` và `npx tsc -b`.
5. Xem ở 390, 1024, 1280, 1440, 1920 px, không có cuộn ngang; thử với reduced motion.
6. Cập nhật e2e liên quan: `e2e/sign-in-ui.spec.ts` (giữ `data-slot="hero-title"`, `data-slot="hero-art"`), `e2e/register-ui.spec.ts`, `e2e/partnership-ui.spec.ts`, chạy bằng `playwright.sign-in.config.ts`.

## Implemented UI architecture — 2026-11-20

The [migration plan](<../../../../architecture/plans/refactor_FE_add_lib/frontend-modernization-review-plan.md>) owns stage status, scope and remaining work. Concise per-stage reviews under its `reviews/` directory own verification and handoff history. The following describes the current implementation, replacing intermediate migration notes about temporary adapters and CSS imports.

| Layer | Current ownership |
| --- | --- |
| App/providers | One QueryClientProvider, AuthProvider, MotionConfig (`reducedMotion="user"`) and Sonner Toaster. Feature services/hooks and existing request/cache/retry behavior remain in place; UI migration does not migrate data into Query. |
| `components/ui/` | Radix/shadcn primitives: Dialog, DropdownMenu, Popover, Select (Radix, single source for every dropdown), RadioGroup, ToggleGroup; Button/Input/Textarea/Alert/Badge/Progress/Table/Skeleton. Optional dismissal/overlay props retain each consumer's existing busy/focus behavior. |
| `components/common/` | PageContainer/PageHeader, ContentPanel/DetailRow, EmptyState, pagination, ConfirmDialog and shared composed UI. `data-table.tsx` and `filter-toolbar.tsx` are the only table/filter implementations; uppercase legacy adapters are removed. Features supply columns, selection, filter values and commands. |
| `shared/` | HTTP client/CSRF/session concerns, reusable hooks and display/focus utilities. `cn()` is in `shared/utils/cn.ts`. Radix owns focus trapping; `use-return-focus.ts` and `dialog-focus.ts` handle consumer-specific focus policies without a second trap. |
| Feature UI | Feature-specific view components stay inside their capability. OwnerForm/CreateFacilityPanel and AdminDialog/AdminMetricCard are reused within their features. API calls, validation/defaults, permissions, timers and business state stay with existing feature controllers/services. |

The shared `Select` encodes Radix item values internally and keeps an invisible native form bridge with the original caller values. The bridge preserves required validation, FormData, disabled fieldsets and form reset; it does not expose a browser dropdown. Native controls for this bridge belong only inside the primitive.

### Shells and navigation

- `PlayerProfileLayout` retains the account-keyed ProfileProvider; PlayerLayout composes skip link, header, outlet, the shared footer, mobile navigation and GlobalChatDock. The infinite-scroll `/feed` uses sidebar utilities instead of a page footer. On `/messages` and its room routes, the shell fits the visible viewport and omits the footer; at ≤640px an open room hides bottom navigation and returning to the inbox restores it (Messaging UI review, 2026-12-04). Profile identity and unread counts come from the existing shared profile provider and Messaging unread hook. The Auth AccountMenu is shared with Admin.
- OwnerLayout retains facility loading/selection/query/context and account behavior. OwnerHeader/OwnerNavigation/OwnerFooter share `owner-nav-links.ts` as the single link definition; the branded footer appends the selected facility query to every card, navigation link, logo and facility CTA, shows the current facility name, and uses keyboard-accessible mobile disclosures above the bottom navigation; and the selector uses the shared `Select`. No Owner page imports legacy CSS.
- AdminMain shares presentation only. User/Court/placeholder pages retain their own sidebar/mobile state and existing routing/lifecycle. Admin search retains its service, debounce and existing result paths. Unsupported static badges/identity/metrics were removed in favor of existing API/Auth data.
- GlobalChatDock remains Player-only and hidden on `/messages/*`. Drag/clamp/storage, unread/WebSocket behavior and the 165 ms close state are retained; Motion handles presentation only. Mobile bubble avoids the shell navigation, and workspace height/composer layout reserve that navigation.

### Feature presentation boundaries

- Booking detail/checkout compose AvailabilityGrid, BookingStatus/BookingPageShell and pending/detail/success panels. Shared native DateTimeField and payment/summary dialogs preserve caller calculations, expiry/read cadence, actions and navigation. `/courts/:courtId/date` and `/facilities/:facilityId` remain outside this migration's narrowed scope.
- Matchmaking and Ratings use the shared page, table and confirmation/dialog primitives. The approved D12 GROUP roster/leave-copy corrections follow the existing API/rules; team ordering, permissions and command payloads remain with the feature. Ratings uses Radix RadioGroup, retaining its keyboard/draft/submit behavior. Historical backend rating-adjustment behavior was not redesigned by the UI work.
- Messaging keeps effects, commands, history cursors, retry UUIDs, read markers, typing, permissions and reconnect/catch-up in its existing controller/hooks/service. `MessagingUi` and `StartConversationDialogs` share list/filter/identity/start views between workspace and dock. `MessageBubble`, `MessagingImageViewer` and `message-presentation` contain display concerns. ConversationHeader uses the shared side Dialog for on-demand information/member/settings UI, with focus trap/Escape/focus return; the previous header Popover/outside-ref listener has been removed. A single start menu is shared by workspace and dock; phone message actions use one Popover with six direct reaction choices. At ≤640px the floating bubble navigates to `/messages`; desktop retains its compact dock. Leave/block now have a presentation confirmation before the same callbacks (2026-12-04). Runtime table widths, bubble offsets and image zoom use dynamic style values; semantic classes own static styling.
- DialogContent defaults remain compatible with consumers. `closeDisabled` preserves busy close buttons; `overlayClassName`/content classes allow Rating/LeaveMatch overlays above the dock. Admin status dismissal and Owner side-drawer dismissal retain their original policies. Focus-return gaps explicitly retained in the plan remain backlog.

### Cleanup and remaining legacy

Obsolete feature stylesheets, uppercase table/filter adapters, the unused common Dialog/`useModalA11y`/community stylesheet and 11 unused SVG exports were removed after checking all consumers. `Icons.tsx` was removed in UI wave 2 (2026-11-30): the dashboard icons moved to lucide and the shuttlecock mark to `shuttlecock-icon.tsx`.

The unused Player home, app role-home placeholders and old request-form validator were removed after checking imports/test consumers. Unused LoadingCards, two icon exports, two feature type declarations, the DialogClose alias and animate-fade-in class were also removed.

Only `src/index.css` remains as a stylesheet: DS01 tokens plus a few element defaults in `base`. UI wave 2 (2026-11-30) rebuilt the last inline-styled screens (date picker, facility page), removed the routed placeholders, the `legacy` layer and the old CSS variables, and the dead `dashboard-*` class names of the Admin dashboard.

The UI-only constraint, earlier approved behavior exceptions and remaining API/logic work are recorded in plan §2.1/§4. No library, transport or backend migration is implied by these presentation boundaries.

### Verification artifacts

Commit maintained source/runtime assets, necessary config, executable tests/intentional fixtures and concise useful docs. Per-run JSON/log/trace/report/screenshots stay under `/tmp`, ignored local artifacts or CI output. This migration retains only [two curated examples](<../../../../architecture/plans/refactor_FE_add_lib/examples/README.md>) in Git; do not accumulate per-stage image collections. Per-stage reviews distinguish mocked APIs from actual backend/database verification. Do not run/reset the dev database to verify UI.

### Finance and shared UI follow-up — 2026-11-22

User-approved correctness fixes add explicit financial action Dialog forms with react-hook-form/zod, mutation-local errors/toasts, selected-intent top-up matching and manual Owner recovery from reconciliation. Owner booking cancellation invalidates both schedule and history immediately, retaining history polling/filter/page. Admin breadcrumbs resolve finance sections and detail paths. Admin pages load through React lazy/Suspense; legacy wallet URL redirects remain, while their unreferenced implementation is removed.

ReportDialog uses shared Dialog/Button/Select/Textarea; NotificationsMenu uses shared Popover/Button; TimeRangeFilter uses shared Button/Input. Dashboard revenue/growth use Recharts. Remaining consumers of report/notification/dashboard/wallet/match-detail feature stylesheets were moved to semantic Tailwind utilities before those five stylesheets were deleted. Class markers remain for integration selectors/state modifiers; they have no separate legacy stylesheet. Runtime chart widths/colors/tooltip coordinates use typed presentation helpers. Only index.css remains; no new style-check exceptions were added.

## Public landing page — 2026-11-22 (Ready)

Design approved by the human owner on 2026-11-22: prototype `docs/design/smashpro-landing-v1`. Behavior: Auth PRD "Public landing page" (Ready, human-approved 2026-11-22); task AUTH-34.

- Route: `/` becomes public. Visitor → `LandingPage` (lazy, `features/landing/`); signed-in → `getRoleHomePath(role)`; the forced password-change rule still applies. All other routes keep `RequireAuth` unchanged.
- Data: static content; the ladder reads `GET /api/v1/skill-levels`. No other API, no statistics.
- Presentation: DS01 tokens, the shared line-art `CourtRallyArt` (dark tone) and brand logo, lucide icons; reveals and the rally use `motion`/SMIL/CSS and stop under reduced motion (pointer parallax removed 2026-11-29). Mobile bottom action bar appears after the hero actions scroll away.
- The logo on sign-in and registration links to `/`.
- Motion rules (2026-11-29): at most four decorative loops in the hero (drifting glow, CTA sweep `shine-x`, the `CourtRallyArt` rally in dark tone, sample card cycle); they pause while the hero is out of view (`useInView` → `[animation-play-state:paused]`, `svg.pauseAnimations()`, card timers stopped). Scroll exit fades the copy and lets the art lag behind (`useScroll` + `useTransform`). Headline lines rise out of a mask with a drawn court line under "sân."; section accent words use `landing-accent.tsx` (`pathLength` drawn once in view). The header progress bar uses `useSpring`. Loops animate `translate`/`opacity` only — no `left`, `box-shadow` or `filter` loops. **Scroll-triggered effects replay every time a section comes back into view** (`viewport.once: false`, `useInView` without `once`); only the ladder's 1→4 demo runs once. Other effects: the steps connector is two dashed shuttle arcs drawn while a shuttle hops between the icons, a shuttle drops onto the selected ladder rung, the "7 bậc" badge counts up, feature cards tilt toward a fine pointer (spring, replaces the hover lift), the owners band shows a filling booking board, and the closing band draws a court behind the heading (`CourtRallyArt rally={false} drawOn="view"`). The page keeps exactly one `animateMotion`. Reduced motion: no running animations (enforced by `e2e/landing-ui.spec.ts`).


### Shared location controls — approved 2026-11-30

`components/common/location-select.tsx` and `location-fields.tsx` compose approved Radix Popover and existing UI primitives. `shared/hooks/use-location-catalog.ts` fetches the public internal catalog once via React Query. City/ward values are selected codes, search drafts stay local, province changes clear ward. Current-address writes require both levels; old district data is shown only as reference. Applied to booking discovery, match discovery/booking, external court forms, owner facility/address proposals, partnership request and admin facility forms/filters. Full contract: `docs/features/platform/locations/tech-design.md`.

## Trang sân — đợt giao diện 2 (Kế hoạch 20, 2026-12-03)

Nguồn: [`plans/20_thiet-ke-lai-trang-san.md`](<../../../../plans/20_thiet-ke-lai-trang-san.md>) (tiến độ và lệch kế hoạch), bàn giao ở [`plans/20_ban-giao.md`](<../../../../plans/20_ban-giao.md>). Mẫu tham khảo do người dùng gửi; **chỉ hiển thị dữ liệu thật** (không bản đồ, đánh giá, yêu thích, số liệu giới thiệu). Không thêm thư viện: ảnh/lightbox dùng Radix Dialog + `AuthorizedImage`, chip dùng `ToggleGroup`, sắp xếp dùng `Select`, menu neo là `<a href="#…">`.

**Ảnh cơ sở**
- Mỗi cơ sở 3–10 ảnh (`FACILITY_IMAGE_MIN/MAX` trong `shared/constants/facility-amenities.ts`, khớp backend), ảnh đầu là **ảnh bìa**. Thẻ và gallery dùng `thumbUrl` (~800 px); chỉ lightbox mở `url` gốc. Ảnh là media riêng tư (`/api/v1/media/:id`, cần phiên).
- Chọn ảnh: `components/common/image-set-field.tsx` (+ `image-set.ts`): nút "Chọn ảnh" hoặc kéo thả, xem trước bằng object URL (thu hồi khi bỏ ảnh/unmount), menu mỗi ảnh (đặt làm ảnh bìa, dời trước/sau, xóa) để dùng được bằng bàn phím. Multipart: `payload` JSON + các file `images`; thứ tự gửi bằng `imageSetParts` (`{ keepImageId }` / `{ newIndex }`).
- Cơ sở chưa có ảnh: `FacilityCoverFallback` (hình sân vẽ nét, trang trí). Sân không có ảnh riêng: `components/common/court-number-art.tsx` (hình sân đánh số).
- Xem ảnh lớn: `components/common/image-lightbox.tsx` (←/→, "2 / 5", mở từ state nên người mở tự trả focus qua `onClosed`).

**Tiện ích và quy định**
- Danh mục cố định 10 mã ở `shared/constants/facility-amenities.ts` (nhãn + icon lucide), dùng chung chủ sân, Admin, người chơi; test backend `facility-amenities-sync.test.ts` giữ khớp với `FACILITY_AMENITIES`. Chọn bằng `components/common/amenity-picker.tsx`. Quy định là văn bản tự do (≤ 2000 ký tự), hiển thị giữ xuống dòng.

**Chủ sân / Admin**
- Form tạo cơ sở (chủ sân: `OwnerForm` + `children`/`validate`; Admin: `CreateFacilityModal`) thêm `FacilityExtrasFields` (ảnh, tiện ích, quy định), chặn gửi khi dưới 3 ảnh.
- Trang cơ sở của chủ sân: `FacilityMediaPanel` — ảnh hiện tại, "Đổi ảnh" gửi đề xuất cho Admin (ảnh cũ vẫn hiển thị trong lúc chờ), rút đề xuất, lý do từ chối gần nhất; tiện ích/quy định lưu ngay.
- Duyệt (Admin): review `IMAGE_CHANGE` so ảnh hiện tại và ảnh đề xuất (`FacilityPhotoGrid`, `reviewPhotos`).

**`/courts` (tối giản theo góp ý người dùng 2026-12-03)**
- `PageHeader` ngắn → một khung `CourtSearchFilters` → thanh kết quả/sắp xếp/lưới-danh sách. Đã bỏ hero lớn, thanh tìm kiếm nổi, hướng dẫn thành hàng riêng và dải lọc nhanh để giảm các tầng trước kết quả.
- Nút **Tiện ích** nằm ngay trong khung tìm kiếm, mở Radix `Popover` chứa `AmenityPicker` (đúng 10 mã schema); số tiện ích đã chọn hiện trên nút. Bộ lọc là lựa chọn truy vấn, không khẳng định tiện ích của các sân đang hiển thị. Ngày mặc định Hôm nay chỉ hiện ở nút ngày; các chip/xóa tất cả chỉ xuất hiện khi có tên/khu vực/ngày/giờ tùy chỉnh. `amenities`, `sort`, phân trang và `matchId` giữ trên URL; lưới/danh sách vẫn nhớ bằng `localStorage` có `try/catch`.
- Thẻ lấy tiện ích từ API → `facilities.amenities`; DB rỗng trả `[]`, UI không tự gán tiện ích. Danh mục nhãn/icon trong frontend chỉ ánh xạ các mã hợp lệ của schema, có test đồng bộ. Dữ liệu seed minh họa và dữ liệu đã xác minh thực tế là hai khái niệm khác nhau; xem mục rà soát nguồn trong bàn giao kế hoạch 20.
- `FacilityCard`: ảnh bìa, "Còn trống N/M sân" khi lọc khung giờ, tối đa 3 tiện ích + "+N", giá từ. **Cả thẻ là link** vào trang cơ sở (tên cơ sở là link phủ thẻ — một link duy nhất cho bàn phím/trình đọc màn hình); nút "Đặt sân" nằm trên lớp phủ, mở trang cơ sở ở `#dat-san`.

**`/facilities/:id` (mẫu 4)**
- Hero (đường dẫn, mô tả, địa chỉ, giờ, hotline) + `FacilityGallery` (ảnh bìa, 3 ảnh nhỏ, "+N ảnh"; trên điện thoại ảnh lên đầu); `FacilityAnchorNav` dính dưới header (`top-16`, `IntersectionObserver`, `aria-current`); các khối có `scroll-mt-32`.
- Dữ liệu qua TanStack Query: `useFacilityDetail` và `useFacilityAvailability` (lịch mọi sân trong ngày, làm mới 30 s). Trạng thái từng sân tính ở `utils/courtDayStatus.ts` theo giờ Asia/Ho_Chi_Minh, luôn có chữ (không chỉ màu).
- Cột bên dính: `FacilityQuickBooking` (**Đặt sân nhanh**, `id="dat-san"`), Giờ hoạt động (Đang mở/Đã đóng cửa), Bảng giá tham khảo. Dưới 1024 px, thanh đặt sân dính đáy mở cùng form `QuickBookPanel` trong Radix `DialogContent variant="sheet"`; vào URL có `#dat-san` cũng mở sheet, đóng trả focus về nút vừa mở.
- `FacilityScheduleStrip`: timeline tỉ lệ theo phút (mặc định 2px/phút), nhãn mỗi 60 phút, vạch phụ 30 phút; zoom hiện nhãn 30 phút. Nền trống/đặt/khóa và cửa sổ chọn là các lớp độc lập, biên dữ liệu không sinh cột. Mỗi start theo `slotStepMinutes` từ availability có nút chọn khung bằng `minDurationMinutes` từ cùng response; hover không cập nhật state và không hiện preview. Min/max và bước thời lượng lấy từ cấu hình Admin qua API, không gán cứng ở frontend; dropdown, URL và resize bằng chuột/bàn phím chỉ nhận bội số của bước trong giới hạn min/max (2026-12-06). Kết quả khả dụng của các start được memo hóa, chỉ cửa sổ draft được kiểm tra lại khi kéo. `useTimelineGesture` giữ draft cục bộ: kéo khoảng trống tạo cửa sổ (cả hai hướng), kéo giữa cửa sổ để di chuyển, kéo hai mép để đổi thời lượng. Thả mới ghi một cửa sổ đầy đủ lên URL/panel; không hợp lệ báo đỏ và giữ lựa chọn cũ, Escape/pointercancel hủy. Touch giữ cuộn tự nhiên trên khoảng trống, các tay nắm hỗ trợ kéo và phím mũi tên; phím ←/→ dịch một bước, Enter chọn. `aria-disabled` giữ các giờ không hợp lệ có thể đọc lý do nhưng không đổi lựa chọn. `resolveWindow` dùng chung với panel kiểm tra toàn bộ duration và tính giá qua các segments. URL lưu `date`, `courtId`, `startTime`, `durationMinutes`; hỗ trợ link `from`/`to` cũ. Refresh/Back/Forward khôi phục cửa sổ, polling chỉ kiểm tra lại. Overlay liên tục vẫn hiện khi không hợp lệ; tự cuộn ngang vào vùng nhìn thấy. Hôm nay tô phần đã qua và vạch bây giờ theo múi giờ Việt Nam. Khi mở cơ sở/đổi ngày, viewport hôm nay cuộn đến giờ hiện tại (giới hạn trong giờ hoạt động); ngày tương lai bắt đầu ở giờ mở cửa. Nếu có cửa sổ đặt trên URL thì ưu tiên đưa cửa sổ vào vùng nhìn thấy. Clock/polling không kéo lại vị trí người dùng đã cuộn. Tên sân sticky, mobile cuộn ngang và chọn giờ mở sheet; desktop giữ focus tại lịch. Lọc Tất cả/Đang trống chạy ở client.
- `useQuickBook` + `utils/quickBook.ts` (form React Hook Form + schema Zod): cửa sổ đặt dùng chung trên URL; giữ `matchId` và hỗ trợ link tìm kiếm `from`/`to`. Thời lượng mặc định 60 phút, các lựa chọn giống lịch một sân (giữ thêm thời lượng tìm kiếm nếu khác); giờ bắt đầu từ khoảng trống thật, chỉ các mốc theo `slotStepMinutes` từ backend. Sân tạm ngưng/bảo trì bị loại. `resolveWindow` gọi `findCoveringInterval` + `priceForWindow` để tính tạm giá qua các đoạn giá; polling và `useNow` kiểm tra lại lựa chọn, không âm thầm đổi sân khi khung mất chỗ. Lịch lỗi chặn đặt nhưng không làm hỏng thông tin cơ sở.
- "Đặt sân ngay" chỉ điều hướng `/bookings/new?courtId=&date=&startTime=&durationMinutes=` (giữ `matchId`); không tạo booking/giữ chỗ ở trang cơ sở. Ngày không hợp lệ/đã qua trên URL dùng hôm nay theo giờ Việt Nam. Chi tiết cơ sở giữ dữ liệu cùng cơ sở trong lúc tải ngày mới để sheet không bị đóng; availability luôn tách theo ngày.
- `CourtDetailHeader` lấy ảnh bìa nhỏ từ truy vấn chi tiết cơ sở; thiếu ảnh hoặc tải ảnh lỗi không chặn lịch sân.

**Kiểm thử:** `e2e/facility-quick-book-ui.spec.ts` (khung tìm kiếm, nhiều mức giá, trạng thái lịch, sheet/focus, đổi ngày, polling/lỗi và giờ bắt đầu đã qua), `e2e/court-search-ui.spec.ts`, `e2e/booking-date-facility-ui.spec.ts`, `e2e/facility-photos-ui.spec.ts`; mock multipart bằng `e2e/multipart-helpers.ts` (`multipartParts`, `pickPhotos`). `mockAuthApi` khớp **đúng nguyên đường dẫn**, nên mỗi API (`/facilities/:id`, `/facilities/:id/availability`, `/media/:id`) cần handler riêng.

### Timeline lịch sân dùng chung cho Player và Court Owner

`components/schedule/ScheduleTimeline.tsx` dùng chung trục theo phút, nhãn 60 phút/vạch phụ 30 phút, zoom 1–4px/phút (mặc định 2), cột tên sân sticky 96px, màu Trống/Đã đặt/Khóa/Ngoài giờ và vạch bây giờ. `useScheduleViewport` khởi tạo vị trí theo cơ sở/ngày khi lịch hiển thị: hôm nay đến giờ hiện tại, ngày khác đến giờ mở cửa; polling, đồng hồ và đổi tab không ghi đè cuộn tay. Player ưu tiên đưa cửa sổ đặt trên URL vào vùng nhìn thấy.

`FacilityScheduleStrip` giữ các thao tác click/kéo cửa sổ đặt và đồng bộ panel/URL. `OwnerScheduleGrid` vẽ các slot server thành dải đúng vị trí phút; booking hoặc giá đổi lúc lẻ không sinh cột hay thay đổi độ rộng trục. Owner giữ toàn bộ 00:00–24:00 để giám sát, booking mở drawer bằng chuột/bàn phím và trả focus về booking sau khi đóng, nhãn giải đấu không lộ liên hệ người chơi; khóa/mở khóa và lịch sử vẫn qua các thao tác quản lý hiện có. Lịch owner cuộn dọc độc lập và giữ header khi có nhiều sân.

Kiểm thử mock API qua `playwright.timeline.config.ts`: `facility-quick-book-ui.spec.ts` và `owner-schedule-ui.spec.ts`, gồm tỉ lệ thời gian, biên lẻ, zoom, giờ hiện tại, cuộn/polling/tab, drawer booking và thao tác bảo trì ở 390px/1280px.

Footer regression checks: `playwright.footer.config.ts` runs `player-shell-ui.spec.ts` and `owner-shell-ui.spec.ts` with mocked APIs. Checks cover preserved Player destinations/chat-bubble clearance, Owner role content, facility switching and the empty workspace, mobile disclosures, bottom-navigation clearance and responsive screenshots.


## Tìm kèo mới — bản đồ giao diện dự kiến 10/12/2026

**Bản nháp giai đoạn 3, chưa đổi bộ định tuyến hoặc thành phần đang chạy.** Người dùng đã chấp thuận bản mẫu tiếng Việt trong `docs/design/smashpro-matchmaking-v1`; nghiệp vụ tại [PRD §16](<../../../../features/matchmaking/matchmaking/prd.md#16-thiết-kế-lại-tìm-kèo--đặc-tả-nghiệp-vụ-giai-đoạn-1>), hợp đồng và tương thích tại [thiết kế §25.8](<../../../../features/matchmaking/matchmaking/tech-design.md#258-giao-diện-thật-và-đường-dẫn-cũ>).

Đề xuất giữ `/matchmaking` làm khám phá, `/matchmaking/activity` làm Kèo của tôi với bốn nhóm, `/matchmaking/requests/:requestId` làm chi tiết theo quyền; thêm đường con `/matchmaking/requests/:requestId/fees` cho chi phí. Đường bài/trận/lời mời cũ tra đúng buổi và quyền, không áp quy tắc chuyển hướng cho Cộng đồng hoặc giải đấu. Tham số lọc/nhóm/phân trang trên đường dẫn; không ghép hai danh sách phân trang thành một ở trình duyệt. Hash trong bản mẫu không phải đường dẫn sản phẩm.

Toàn bộ nhãn/hướng dẫn/lỗi và chọn ngày giờ dùng tiếng Việt; ngày/tháng/năm và giờ 24 giờ. Tích hợp bằng React/Tailwind/DS01 và các thư viện đã có; không nhập mã mẫu tính tiền vào ứng dụng. Trạng thái/tiền/quyền lấy từ máy chủ, không mở nhận tiền bằng giờ trình duyệt. Không sửa thành phần dùng chung làm thay đổi Cộng đồng. Kiểm tra 390/1280px, bàn phím/giảm chuyển động và các trạng thái lỗi với dữ liệu kiểm thử. Khi triển khai thêm các tệp dựng lại vào cấu hình kiểm tra giao diện hiện có.
