# Bàn giao — Đợt giao diện 2 và Kế hoạch 20 (trang sân)

- **Ngày bàn giao:** 2026-12-03
- **Nhánh:** `refactor/ui-wave-2` (tách từ `develop`, đã merge `origin/develop` ở `5f2ba17`). **Chưa push.**
- **Kế hoạch gốc:** [`20_thiet-ke-lai-trang-san.md`](20_thiet-ke-lai-trang-san.md) — bảng *Tiến độ* trong đó là nguồn chính, cập nhật sau mỗi bước.
- **Trạng thái:** đợt giao diện 2 (4 bước dọn dẹp) xong; Kế hoạch 20 xong **F1–F6**, **U1** và **U2** (`33d686f`, cập nhật sau bàn giao); còn **U3, U4**.

---

## 1. Đã làm

### 1.1 Đợt giao diện 2 — dọn phần giao diện cũ (trước Kế hoạch 20)

| Commit | Nội dung |
|---|---|
| `2f9d307` | Dựng lại `SelectDatePage` (`/courts/:id/date`) và `FacilityDetailPage` (`/facilities/:id`) bằng design system; ngày tải lỗi hiện "Không tải được" thay vì "Hết chỗ". |
| `7b2a253` | Xóa `AdminPlaceholderPage`, `PlayerPlaceholderPage` (không còn dùng); thêm `ReactionButton` vào `check:ui`. |
| `bc343d9` | Bỏ `@layer legacy` và các biến CSS cũ (`--bg-app`, `--text-primary`…) trong `index.css`; mặc định phần tử chuyển sang `@layer base`. |
| `1aceecd` | Xóa `Icons.tsx`: logo quả cầu → `components/common/shuttlecock-icon.tsx`, icon dashboard Admin → lucide; bỏ 49 class `dashboard-*` không còn CSS. |

### 1.2 Kế hoạch 20 — ảnh cơ sở, tiện ích, quy định, trang tìm sân

| Bước | Commit | Tóm tắt |
|---|---|---|
| F1 | `ae688b9` | Migration **0048**: bảng `facility_images` (vị trí 1 = ảnh bìa), `facilities.amenities` (mảng, CHECK theo danh mục 10 mã), `facilities.rules`, loại duyệt `IMAGE_CHANGE`. |
| F2 | `05ca3e2` | `makeThumbnail` (~800 px, `sharp`), `storeImagesWithThumbnails`, giới hạn số ảnh theo ngữ cảnh, resolver quyền xem `facility-image`. |
| F3 | `947552a` | API chủ sân/Admin: tạo cơ sở **multipart 3–10 ảnh**; đề xuất đổi ảnh (gửi/rút/duyệt/từ chối) — ảnh cũ giữ nguyên tới khi duyệt; tiện ích/quy định sửa ngay. |
| F4 | `e549c5c` | API người chơi: lọc `amenities`, `sort`, `cover`, `courtCount`, `availableCourtCount`; chi tiết cơ sở thêm ảnh/tiện ích/quy định/`priceRange`/thông số thảm; **mới** `GET /facilities/:id/availability`. Sửa lỗi có sẵn: giá từng sân ở chi tiết cơ sở bị sai. |
| F5 | `efa2de8` | Giao diện chủ sân (form tạo có ảnh, khối "Ảnh cơ sở", "Tiện ích và quy định") và Admin (modal tạo có ảnh, duyệt đổi ảnh có so sánh). |
| F6 | `edbfd60` | Seed: 14 ảnh Pexels + `ATTRIBUTION.md`; mọi cơ sở 3–5 ảnh, tiện ích, quy định; demo duyệt ảnh (Phúc Thịnh Q7 chờ duyệt, Tân Bình Pro bị từ chối). |
| U1 | `75e2210`, `cc72d5e` | `/courts` mới: hero + thanh tìm kiếm nổi, lọc nhanh tiện ích, sắp xếp, lưới/danh sách, `FacilityCard` (bấm cả thẻ vào trang chi tiết, một nút "Đặt sân" → `#dat-san`). |

Chi tiết từng bước, kết quả test và các điểm lệch kế hoạch: xem bảng *Tiến độ* trong kế hoạch 20.

---

## 2. Việc còn lại

### U2 — Trang chi tiết cơ sở `/facilities/:id` (theo mẫu 4)

Kế hoạch: mục 4.2 của kế hoạch 20. Trang hiện tại (`features/booking/pages/FacilityDetailPage.tsx`) là bản dựng lại ở `2f9d307`, chưa có ảnh.

- **Dữ liệu sẵn có** (`GET /api/v1/facilities/:id?date=`): `images[]` (`url`, `thumbUrl`), `amenities[]`, `rules`, `priceRange`, mỗi sân có `surfaceType`, `surfaceBrand`, `surfaceThicknessMm`, `condition`, `priceFrom`, `priceTo`, `standards`. Cập nhật kiểu `FacilityDetail` ở `features/booking/types/booking.ts` (chưa có các trường mới).
- **Trạng thái sân hôm nay** cần `GET /api/v1/facilities/:id/availability?date=` (khoảng trống + `busy` BOOKED/BLOCKED). Dùng chung với U3 — viết hook `useFacilityAvailability` (TanStack Query, key theo tính năng) ngay ở U2.
- **Tái dùng:** `AuthorizedImage` (lightbox của nó đang ghi tiêu đề "Ảnh bài viết" — làm `ImageLightbox` riêng bằng `components/ui/dialog.tsx` có ←/→), `FacilityCoverFallback` và `amenityOf` (`shared/constants/facility-amenities.ts`), `FacilityPhotoGrid` nếu hợp, `staggerClass`, `Skeleton`, `EmptyState`.
- **Hình sân đánh số** trên thẻ sân: component mới `components/common/court-number-art.tsx` (SVG theo token, không cần ảnh).
- **Vị trí:** link `https://www.google.com/maps/search/?api=1&query=<địa chỉ>` mở tab mới; không nhúng bản đồ.
- **Giữ:** nút quay lại (`/courts`, giữ `matchId` qua `useBookingMatchContext().forMatch`), ngày lấy từ `?date=`.
- **Test:** mở rộng `e2e/booking-date-facility-ui.spec.ts` (đã có test trang này). Lưu ý mock: `mockAuthApi` khớp theo **tiền tố** đường dẫn, nên handler `'/api/v1/facilities'` của `court-search-ui.spec.ts` cũng trả cho `/api/v1/facilities/1` → trang chi tiết nhận dữ liệu sai và ghi `console.error` (không làm hỏng test). Thêm handler riêng cho `/api/v1/facilities/<id>` trong spec đó khi làm U2.

### U3 — Lịch hôm nay và Đặt sân nhanh

Kế hoạch: mục 4.2 (Lịch sân hôm nay, cột phải). `id="dat-san"` là đích của nút "Đặt sân" trên thẻ tìm kiếm — **phải có** ở U3.

- Lịch dải giờ: từ `courts[].intervals` và `courts[].busy` của API availability; chú thích bằng chữ (Trống/Đã đặt/Khóa), không chỉ màu; cuộn ngang trên điện thoại.
- Đặt sân nhanh: ngày, thời lượng, giờ bắt đầu, sân → tạm tính bằng `findCoveringInterval`/`priceForWindow` (`features/booking/utils/booking.ts`) → điều hướng `/bookings/new?courtId&date&startTime&durationMinutes` (luồng checkout hiện có, giữ `matchId`). **Không** tạo giữ chỗ ở trang này.
- Điện thoại: thanh dính đáy "Đặt sân" mở `DialogContent variant="sheet"`.

### U4 — Dọn dẹp, tài liệu, kiểm thử toàn bộ

- **Đã cập nhật tới U2** (`6c4c4b8`): mục "Trang sân — đợt giao diện 2" trong `docs/architecture/frontend.md`; mục Plan 20 trong `features/court-owner/{prd,tech-design}.md`, `features/admin/court-management/{prd,tech-design}.md`, `features/booking/player-booking/tech-design.md`; `database-schema.md`, `migration-slot-log.md`, `testing/demo-accounts.md`. Ở U4 chỉ bổ sung phần U3 (Lịch hôm nay, Đặt sân nhanh).
- Chạy: toàn bộ UI (`npx playwright test -c playwright.sign-in.config.ts`, ~25 phút), backend (`npm test` trong `backend`), và **2 spec backend thật đang treo**: `e2e/court-owner-flow.spec.ts`, `e2e/demo/demo-owner-admin-onboarding.spec.ts` (đã sửa để chọn ảnh và kiểm thẻ mới, chưa chạy vì cổng 3000 bận).

---

## 3. Môi trường và cách chạy

| Việc | Lệnh / ghi chú |
|---|---|
| Áp migration cho DB dev | `cd backend && npm run db:migrate` — backend **không tự** migrate khi chạy `npm run dev`. DB dev đã được áp 0046–0048 ngày 2026-12-03 (sao lưu: `~/db-backups/badminton_db_before_0048_20261203_125310.dump`). |
| Seed lại | `npm run db:reset -- --yes` — **hiện dừng ở bước kiểm tra cuối** vì lỗi đối soát tài chính có sẵn (mục 4). Dữ liệu (kể cả ảnh) đã được ghi trước bước đó. |
| Kiểm tra migration | `npm run verify:migrations` |
| UI test (API giả) | `cd frontend && npx playwright test -c playwright.sign-in.config.ts <file>` |
| E2E backend thật | `CI=true PASSWORD_PEPPER='AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=' npx playwright test <file>` — **phải tắt backend dev** (cấu hình tự bật backend trên cổng 3000 và DB `badminton_test`). |
| Kiểm tra giao diện | `npx tsc -b`, `npm run lint` (oxlint + `check:ui`); file giao diện mới phải thêm vào `ui-check.config.json`. |

**Không** đổi `PASSWORD_PEPPER` trong `backend/.env` sau khi seed (mật khẩu demo `123456` sẽ không đăng nhập được).

---

## 4. Lỗi và rủi ro đã biết

| Vấn đề | Nguồn | Trạng thái |
|---|---|---|
| Seed `99-verify`: lệch đối soát tài chính tháng này (OWNER_EARNING_TOTAL kỳ vọng 3.185.000, thực tế 2.965.000) | Có sẵn trên `origin/develop` (đã chạy đối chứng), có thể phụ thuộc ngày | Người dùng giao người phụ trách tài chính xử lý; không thuộc kế hoạch 20 |
| E2E `demo-messaging` › chặn tin nhắn: người nhận không thấy tin | Có sẵn trên `develop` (nightly 2026-11-29) | Chưa xử lý; kiểm tra lại sau các commit `fix(ci): e2e nightly messaging` của develop |
| `court-search-ui`, `admin-users-ui`: thỉnh thoảng hỏng do hết thời gian chờ khi máy tải nặng | Chập chờn, chạy lại đều qua | Theo dõi |
| Request tạo cơ sở tới ~50 MB (10 ảnh × 5 MB) | Kế hoạch 20 | Khi deploy: kiểm tra `client_max_body_size` của reverse proxy cho `/api/v1/owner/facilities*` và `/api/v1/admin/facilities` |
| Ảnh cơ sở trả header `Cache-Control: private, no-store` | Hoãn ở F2 | Cân nhắc `private, max-age` nếu lưới thẻ tải chậm |

---

## 5. Lệch so với kế hoạch (đã ghi trong bảng Tiến độ)

- Migration là **0048** (0047 đã dùng ở PR #53).
- Danh mục tiện ích backend đặt trong `db/schema/facilities.ts`; frontend ở `shared/constants/facility-amenities.ts` (dùng chung chủ sân/Admin/người chơi); test `facility-amenities-sync.test.ts` giữ hai danh sách khớp nhau.
- Admin sửa tiện ích/quy định qua `PUT /admin/facilities/:id/amenities` (route riêng); **chưa có giao diện** cho việc này.
- Gửi lại hồ sơ bị từ chối kèm ảnh mới: API có, **chưa có giao diện**.
- Form tạo cơ sở của chủ sân giữ `OwnerForm` (thêm `children` + `validate`), chưa chuyển RHF + Zod.
- Seed dùng 14 ảnh Pexels (Unsplash chặn tải tự động) thay vì 24.
- Thẻ tìm kiếm không liệt kê link từng sân; bấm cả thẻ vào trang chi tiết (góp ý người dùng).

---

## 6. Bản đồ file chính

| Phần | File |
|---|---|
| Schema, migration | `backend/src/db/schema/facilities.ts`, `court-owner.ts`, `migrations/0048_facility_images_amenities.sql` |
| Ảnh | `backend/src/validation/media-images.ts`, `services/media/PrivateMediaService.ts`, `services/facility/FacilityImageService.ts`, `services/facility/facility-image-access.ts`, `repositories/facility/FacilityImageRepository.ts`, `middleware/private-image-upload.middleware.ts` |
| API | `services/owner/OwnerFacilityService.ts`, `services/admin/AdminFacilityService.ts`, `services/admin/FacilityReviewService.ts`, `services/booking/booking.service.ts`, `repositories/facility/CourtRepository.ts` |
| Seed | `backend/src/db/seed/lib/facility-photos.ts`, `steps/02-facilities.ts`, `steps/99-verify.ts`, `assets/facility-photos/` |
| Giao diện dùng chung | `frontend/src/components/common/{image-set-field.tsx,image-set.ts,amenity-picker.tsx,facility-extras-fields.tsx,facility-extras.ts,facility-photo-grid.tsx,facility-photos.ts}`, `shared/constants/facility-amenities.ts` |
| Chủ sân / Admin | `features/court-owner/components/{CreateFacilityPanel,FacilityMediaPanel,OwnerForm}.tsx`, `features/admin/components/facility/CreateFacilityModal.tsx`, `features/admin/pages/{FacilityReviewPage,FacilityApprovalPage}.tsx` |
| Người chơi | `features/booking/pages/{CourtSearchPage,FacilityDetailPage,SelectDatePage}.tsx`, `components/FacilityCard.tsx`, `utils/courtSearch.ts`, `hooks/useCourtSearch.ts` |
| Test | backend: `facility-images-schema`, `facility-image-media`, `facility-images-api`, `facility-player-api`, `facility-amenities-sync`; UI: `facility-photos-ui`, `court-search-ui`, `booking-date-facility-ui`, `e2e/multipart-helpers.ts` |

---

## 7. Trước khi mở PR

1. Làm xong U2–U4, cập nhật bảng Tiến độ.
2. Merge `origin/develop` mới nhất; chạy lại `verify:migrations` (đổi số migration nếu develop đã dùng 0048) và cập nhật `migration-slot-log.md`.
3. Chạy đủ kiểm thử ở mục 3; ghi rõ test chập chờn và lỗi có sẵn trong mô tả PR.
4. Mô tả PR nêu: đây là tính năng mới (schema/API/luồng duyệt), không chỉ đổi giao diện; cần teammate review migration.
5. Hỏi người dùng trước khi push.
