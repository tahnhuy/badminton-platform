# Kế hoạch triển khai 24 — Trang Bài viết của tôi (Personal Wall)

- **Ngày tạo:** 2026-12-12
- **Trạng thái:** `DONE` — Đã triển khai và kiểm chứng đầy đủ trên nhánh `feat/social-my-posts` (tách từ `origin/develop`) ngày 2026-12-12.
- **Lưu ý kỹ thuật đã chốt từ rà soát trước triển khai:**
  1. `resolvePlayerActiveTab` map `/posts/mine` → `'social'` để tab **Cộng đồng** sáng đúng.
  2. `useFeed` hỗ trợ tham số `enabled` để không gọi nhầm bảng tin chung khi `profile` chưa tải xong.
  3. Giữ riêng state `totalPosts` từ tab `Tất cả` (+1 khi đăng mới, -1 khi xóa) để số lượng tổng bài không bị tụt khi chuyển tab lọc.
  4. Migration nối tiếp slot `0056` (sau `0055_matchmaking_precollect_consent`).
  5. Khi có `authorId`, từ chối `type=MATCH_FINDING` và các filter riêng của Matchmaking (`400`), đồng thời mặc định lọc `FREE` + `TOURNAMENT_RESULT`.
- **Tài liệu liên quan:**
  - PRD: [docs/features/social/prd.md](../features/social/prd.md) (§15)
  - Tech Design Social: [docs/features/social/tech-design.md](../features/social/tech-design.md)
  - Schema DB: [docs/architecture/database-schema.md](../architecture/database-schema.md)
  - Frontend Architecture & DS01: [docs/architecture/frontend.md](../architecture/frontend.md)

---

## 1. Tóm tắt phạm vi đã chốt với người dùng (2026-12-12)

1. **Vị trí & điều hướng:** Tạo **trang riêng** (đề xuất route `/posts/mine`, đồng bộ với quy ước `/tournaments/mine` và `/posts/:postId`), gắn lối tắt ở cột trái Cộng đồng (`FeedProfileRail`) và menu tài khoản Player. **Giữ nguyên** trang Hồ sơ cá nhân `/profile`.
2. **Phạm vi người xem:** Đợt này chỉ triển khai giao diện xem bài viết của chính mình (**Bài viết của tôi**), nhưng thiết kế API hỗ trợ sẵn `authorId` (có kiểm tra chặn hai chiều) để giai đoạn sau dễ mở rộng sang xem tường người chơi khác.
3. **Loại bài viết:** Chỉ hiển thị bài Cộng đồng gồm `FREE` và `TOURNAMENT_RESULT`; có bộ lọc `Tất cả` | `Bài chia sẻ` | `Kết quả giải`. Không trộn `MATCH_FINDING`.
4. **Bài đã xóa / bị Admin ẩn:** Giữ nguyên quy tắc `postVisibility` hiện tại — chỉ hiển thị bài đang công khai (`published_at IS NOT NULL AND deleted_at IS NULL AND hidden_at IS NULL`).
5. **Thành phần trên trang:**
   - Khối thông tin cá nhân & thống kê nhanh (ảnh đại diện, tên, bậc trình độ, tổng số bài viết, liên kết sang `/profile`).
   - Ô đăng bài mới ngay đầu trang (giống Facebook Wall; hỗ trợ đăng thường/ảnh và bài viết có nền màu).
   - Danh sách bài viết (`SocialPostCard`) với đầy đủ tương tác (cảm xúc, bình luận, sửa, xóa) và tải thêm khi cuộn.
6. **Ngoài phạm vi đợt này:** Xem tường người khác trên UI, tìm kiếm/lọc ngày, ghim bài, tab tổng hợp ảnh, hiển thị bài bị Admin ẩn.

---

## 2. Thiết kế kỹ thuật dự kiến

### 2.1 Database & Migration

- **Không thêm bảng hay cột mới.** Bảng `posts` hiện có đã đủ dữ liệu.
- **Bổ sung 1 partial index** trong `backend/src/db/schema/social.ts` để tối ưu truy vấn tường cá nhân theo tác giả:
  ```sql
  CREATE INDEX posts_author_published_idx
    ON posts (author_id, published_at DESC, id DESC)
    WHERE published_at IS NOT NULL AND deleted_at IS NULL AND hidden_at IS NULL;
  ```
- Sinh migration bằng `npm run db:generate --prefix backend` (kiểm tra slot trong `docs/plans/migration-slot-log.md`) và kiểm chứng bằng `npm run verify:migrations --prefix backend`.

### 2.2 Backend API (`GET /api/v1/posts`)

Mở rộng endpoint hiện có thay vì tạo endpoint song song trùng lặp logic:

- **Validation (`backend/src/validation/social.ts`):**
  - Thêm `authorId: id.optional()` vào `feedQuerySchema`.
  - Quy tắc kết hợp: khi truyền `authorId`, nếu không truyền `type`, mặc định chỉ lấy bài Cộng đồng (`FREE`, `TOURNAMENT_RESULT`), **không** trả `MATCH_FINDING`. (Nếu cần chặt hơn: từ chối `authorId` đi kèm các filter riêng của Matchmaking như `matchType`, `hasOpenSlots`, `date`, `city`, `ward`, `district`, `skillLevelId`, `includeEnded`.)
- **Repository (`backend/src/repositories/social/SocialRepository.ts`):**
  - Thêm `authorId?: number` và `excludeMatchFinding?: boolean` vào `FeedPageQuery`.
  - Khi có `authorId`, thêm điều kiện `eq(posts.authorId, query.authorId)` và giới hạn `posts.type IN ('FREE', 'TOURNAMENT_RESULT')` khi `excludeMatchFinding = true`.
  - Giữ nguyên sắp xếp `published_at DESC, id DESC` và snapshot `asOf` để infinite scroll không trùng/nhảy bài.
- **Service (`backend/src/services/social/SocialPostService.ts`):**
  - Đọc `blocked = await blockedCounterpartIds(viewer.id)`.
  - Nếu `query.authorId` khác `viewer.id` và thuộc `blocked` → trả về trang rỗng (`data: [], meta: { page, limit, total: 0, totalPages: 0, asOf }`) ngay mà không lộ thông tin.
  - Vẫn dùng `buildCards(...)` sẵn có (không N+1).
  - Số lượng tổng bài (`meta.total` khi gọi tab `Tất cả`) phục vụ luôn chỉ số "Tổng bài viết" trên khối thống kê cá nhân — không cần gọi thêm API đếm riêng.

### 2.3 Frontend Architecture & UI (tuân thủ DS01)

- **Route mới:** `posts/mine` trong `frontend/src/app/router.tsx` (bên trong `RequireAuth allowedRoles={['PLAYER']}` + `PlayerProfileLayout`).
- **Lối vào điều hướng:**
  - `frontend/src/features/social/components/home/feed-profile-rail.tsx`: thêm mục **"Bài viết của tôi"** trong thẻ hồ sơ (hoặc đầu danh sách lối tắt) dẫn tới `/posts/mine`.
  - Menu tài khoản của Player (Header): thêm mục **"Bài viết của tôi"** cạnh **"Hồ sơ cá nhân"**.
- **Trang mới:** `frontend/src/features/social/pages/MyPostsPage.tsx` (và tách component nhỏ nếu cần, vd: `MyPostsHeader.tsx`).
  - **Bố cục (Desktop `lg+` 2 cột, Mobile 1 cột, 390px / 1280px):**
    - **Khối đầu trang / Cột trái sticky:** Thẻ hồ sơ cá nhân (`ProfileAvatar` dùng ảnh thật, họ tên, bậc trình độ + nhãn tạm thời, thống kê số bài viết, nút "Chỉnh sửa hồ sơ" → `/profile` và nút quay lại "Bảng tin cộng đồng" → `/feed`).
    - **Cột chính:**
      1. Ô đăng bài nhanh (dùng `<ProfileAvatar />` thật, nút Ảnh + nút Bài viết có nền → mở `PostComposer type="FREE"`).
      2. Thanh tiêu đề + `ToggleGroup` lọc `Tất cả` | `Bài chia sẻ` | `Kết quả giải` + nút Làm mới.
      3. Danh sách `SocialPostCard` với `IntersectionObserver` infinite scroll, `PostCardSkeleton`, `EmptyState` riêng cho từng tab, và `Notice` lỗi kèm nút thử lại.
  - **Lưu ý nhỏ:** Tận dụng cơ hội đồng bộ avatar ở ô đăng bài của `MyPostsPage` bằng `<ProfileAvatar />` (giữ `FeedPage` đúng phạm vi trừ khi người dùng muốn sửa luôn cả `FeedPage`).
- **API Client & Types (`frontend/src/features/social/types.ts`, `api.ts`):**
  - Thêm `authorId?: string` vào `FeedFilters`.
  - Trên `MyPostsPage`, đợi `profile?.userId` sẵn sàng rồi truyền `{ authorId: String(profile.userId), ...(tab !== 'ALL' ? { type: tab } : {}) }` vào `useFeed` (hoặc React Query infinite query — giữ nhất quán với `useFeed` để tránh xáo trộn).
- **Design System Guard:**
  - Chỉ dùng semantic tokens DS01 (Tailwind), không thêm CSS legacy.
  - Thêm toàn bộ file mới vào `frontend/ui-check.config.json`.

---

## 3. Lộ trình thực hiện theo giai đoạn

| Giai đoạn | Hạng mục | Đầu ra & Kiểm chứng | Trạng thái |
| --- | --- | --- | --- |
| **G0 — Chốt đặc tả** | Người dùng duyệt PRD §15 + Kế hoạch 24; cập nhật Tech Design Social (§9 API query `authorId`) & `database-schema.md` (index mới) | Tài liệu đồng bộ, hết TBD | `DONE` |
| **G1 — DB & Backend** | Thêm index `posts_author_published_idx` + migration `0056`; cập nhật `validation/social.ts`, `SocialRepository.ts`, `SocialPostService.ts`; viết Vitest/Supertest test | `verify:migrations` PASS (57 migrations), `tsc --noEmit` PASS, 23/23 social backend tests PASS (`social-author-wall`, `social-feed`, `social-blocks`) | `DONE` |
| **G2 — Frontend UI** | Cập nhật `useFeed.ts`, tạo `MyPostsPage.tsx`, thêm route `/posts/mine`, gắn lối tắt ở `FeedProfileRail` & menu tài khoản, đồng bộ `ProfileAvatar` ở `FeedPage`, cập nhật `ui-check.config.json` | `npm run lint` (`oxlint` 0 errors + `check:ui` 359 files PASS), `npm run build` PASS | `DONE` |
| **G3 — E2E & Kiểm chứng** | Viết E2E Playwright (`frontend/e2e/my-posts-ui.spec.ts`) kiểm tra 390px/1280px (layout, `authorId`, lối vào, lọc tab, empty/delete, error/retry) | 6/6 `my-posts-ui.spec.ts` PASS | `DONE` |

---

## 4. Các trường hợp kiểm thử bắt buộc

### Backend (Vitest + Supertest)
1. `GET /api/v1/posts?authorId=<me>` chỉ trả bài `FREE` và `TOURNAMENT_RESULT` của `<me>`, không trả bài người khác và không trả bài `MATCH_FINDING`.
2. Lọc kèm `type=FREE` hoặc `type=TOURNAMENT_RESULT` hoạt động đúng.
3. Bài đã xóa mềm (`deleted_at`) và bài bị Admin ẩn (`hidden_at`) không xuất hiện.
4. Phân trang `page` + `limit` + `asOf` ổn định, không lặp bài khi có bài mới đăng xen giữa.
5. `authorId` là người đang bị chặn hai chiều → trả mảng rỗng `total: 0`.
6. Từ chối request khi kết hợp `authorId` với filter Matchmaking không hợp lệ (`400`) hoặc khi role không phải `PLAYER` (`403`).

### Frontend (Playwright 390px & 1280px)
1. Điều hướng được vào `/posts/mine` từ cột trái Cộng đồng (`FeedProfileRail`) và menu tài khoản.
2. Hiển thị đúng khối hồ sơ cá nhân, tổng số bài viết và danh sách bài của mình.
3. Chuyển tab `Tất cả` / `Bài chia sẻ` / `Kết quả giải` gọi đúng query và hiển thị đúng `EmptyState` khi không có bài.
4. Tạo bài mới từ ô đăng bài đầu trang → bài xuất hiện ở đầu danh sách.
5. Sửa bài, xóa bài (có dialog xác nhận), thả cảm xúc và bình luận hoạt động bình thường.
6. Trạng thái lỗi mạng (có nút thử lại) và responsive không tràn ngang ở 390px và 1280px.

---

## 5. Rủi ro & điểm cần xác nhận thêm (nếu có)

- **Route URL:** Kế hoạch đang đề xuất `/posts/mine` (đồng bộ với `/tournaments/mine` và `/posts/:postId`). Nếu bạn thích `/my-posts` hơn thì báo mình đổi trước khi code.
- **Sửa lỗi lệch avatar ở `FeedPage.tsx`:** Hiện ô đăng bài trên `/feed` đang hiển thị chữ cái đầu (`T`) thay vì ảnh đại diện thật (`ProfileAvatar`). Bạn có muốn tiện tay đồng bộ luôn ô đăng bài trên `/feed` trong đợt này hay giữ nguyên tách biệt?
