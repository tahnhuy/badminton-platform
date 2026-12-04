# Bàn giao — Đợt giao diện 2 và Kế hoạch 20 (trang sân)

- **Ngày bàn giao:** 2026-12-03
- **Nhánh:** `refactor/ui-wave-2` (tách từ `develop`, đã merge `origin/develop` ở `5f2ba17`). **Chưa push.**
- **Kế hoạch gốc:** [`20_thiet-ke-lai-trang-san.md`](20_thiet-ke-lai-trang-san.md) — bảng *Tiến độ* trong đó là nguồn chính, cập nhật sau mỗi bước.
- **Trạng thái:** đợt giao diện 2 (4 bước dọn dẹp) xong; Kế hoạch 20 xong **F1–F6**, **U1** và **U2** (`33d686f`, cập nhật sau bàn giao); **U3–U4 đã xong** (code `033957c`, tài liệu theo commit riêng), còn lỗi seed đối soát có sẵn, ngoài phạm vi.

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

## 2. Trạng thái U2–U4

### U2 và U3 — Đã triển khai

U2 có từ `33d686f`: hero/gallery/lightbox, thẻ sân, tiện ích/quy định/vị trí và hook chi tiết/lịch. Các hướng dẫn U2 cũ trong mục này đã lỗi thời và được thay bằng trạng thái thực tế.

U3 (2026-12-03, `033957c`): `FacilityScheduleStrip`, `QuickBookPanel`, `FacilityQuickBooking`, `useQuickBook`, `utils/quickBook.ts`; lịch có mốc phút lẻ và trạng thái bằng chữ, ngày dùng chung, chọn ô trống hoặc sân, tính giá bằng utils cũ và điều hướng checkout giữ `matchId`. `#dat-san` đã có trên desktop và điện thoại (mở sheet). Link từ `/courts` giữ `from/to`. Chặn đặt khi dữ liệu lỗi, khung vừa hết chỗ hoặc giờ bắt đầu đã qua. Bổ sung lọc Đang trống và ảnh bìa nhỏ trên trang lịch một sân. Test mới 10/10; smoke dev thật desktop/mobile vào checkout, không gửi POST tạo booking, không tràn ngang. Kết quả tổng hợp ở U4 bên dưới.

### U4 — Đã hoàn tất kiểm thử (2026-12-03)

- Đã cập nhật `frontend.md`, `player-booking/tech-design.md`, bảng tiến độ và bản bàn giao. Các tài liệu schema/chủ sân/Admin/seed đã cập nhật từ U2 (`6c4c4b8`). Code U3–U4 và phần tối giản đã commit ở `033957c`; tài liệu theo commit riêng, chưa push.
- Build (gồm TypeScript), lint/check:ui, verify:migrations qua. Lint còn cảnh báo; build cảnh báo chunk lớn.
- UI: **595 test** đã kiểm tra đầy đủ (4 shard); một ca 1024 px mất lựa chọn khi HMR trong lúc sửa form. Chạy lại bản cuối nhóm trang sân **41/41 qua**; mock chi tiết và availability đều đúng DTO, kiểm thêm H1 sau khi mở thẻ.
- Backend: **125 file, 1267 test** đã chạy (4 shard). `tournament-migration` timeout ở lượt chung; **3/3 qua khi chạy riêng** với DB tạm do spec tự tạo, bỏ setup dọn DB test dùng chung. Còn **1 lỗi `demo-seed`**: đối soát tháng lệch 220.000đ (xem mục 4), không sửa logic tài chính.
- E2E nightly phần ngoài `*-ui`: lượt chung **98/99**; đã sửa fixture tạo cơ sở thứ hai trong `court-owner-flow` từ JSON sang multipart có 3 ảnh. Chạy lại `court-owner-flow` và `demo/demo-owner-admin-onboarding`: **3/3 qua**. Luồng thật kiểm đặt nhanh → checkout không tạo booking và đổi ảnh giữ ảnh cũ tới khi Admin duyệt. `tournament-live`: **1/1 qua**.
- Smoke dev thật: desktop 1280 và mobile 390, có reduced motion, tạm tính → checkout, 0 request tạo booking, không tràn ngang, Escape trả focus. Sheet nằm trên nút chat nổi; thanh đặt sân nằm trên điều hướng và chừa chỗ nút chat.
- Không tắt backend dev. E2E dùng backend test **3198** + frontend **5198** (proxy riêng, `E2E_API_ORIGIN`, `E2E_WEB_ORIGIN`, `RATINGS_TEST_API_ORIGIN`); tournament dùng cấu hình sẵn có **3193/5193**. Không chạy đồng thời các suite dùng chung DB test. Lượt chạy dài ban đầu bị SIGTERM trước tổng kết, nên đã chạy lại theo shard; chỉ tính các lượt có tổng kết.
- Logs/trace/ảnh tạm: `/tmp/plan20-*`; harness riêng tại `.local-artifacts/plan20/` (ignored). Không thêm thư viện, schema hay migration ở U3–U4.

---

## Rà soát bổ sung — nguồn dữ liệu và trang tìm sân gọn (2026-12-03)

- Theo góp ý mới: bỏ hero lớn, thanh tìm kiếm nổi, hướng dẫn riêng và dải tiện ích; dùng tiêu đề ngắn + một khung tìm kiếm. Nút Tiện ích mở Popover dùng chung danh mục 10 mã schema. Không lặp chip Hôm nay; bộ lọc tùy chỉnh chỉ hiện khi áp dụng. Giữ nguyên query/API/matchId, sắp xếp, trang và cách hiển thị.
- Runtime tìm sân đọc API/DB thật; không gán tiện ích nếu DB rỗng. Đã đối chiếu 57 kết quả API với DB dev: không sai khác; 59 cơ sở đều có amenities rỗng, 57 ACTIVE. Lọc PARKING thật trả 0; bỏ lọc trả 57. Không sửa/reset DB dev.
- Kiểm thử lượt tối giản: **45/45 UI**, **9/9 API/catalogue**, build/typecheck và lint/check:ui qua (cảnh báo hiện có). Xem thật 1280/390, không tràn ngang; log/ảnh ở `/tmp/courts-compact-*`. Không chạy lại toàn bộ suite U4 cho thay đổi UI này; code đã commit ở `033957c`, tài liệu theo commit riêng, chưa push.
- Nguồn dữ liệu: 54 cơ sở nhập file `seed/data/badminton-places.json`; 5 cơ sở demo từ `seed/data/facilities.ts`. Importer tạo 4 sân/cơ sở và giá 80.000/120.000đ (dự phòng 90.000đ) để demo, không lấy số sân/giá thật từ Google. Script F6 còn gán ảnh Pexels, tiện ích/quy định minh họa. Dữ liệu nằm trong DB không có nghĩa các thông tin này đã được xác minh thực tế. Người dùng hỏi rõ nguồn; chưa xác nhận thay seed hay xóa dữ liệu hiện tại.

---

## 3. Môi trường và cách chạy

| Việc | Lệnh / ghi chú |
|---|---|
| Áp migration cho DB dev | `cd backend && npm run db:migrate` — backend **không tự** migrate khi chạy `npm run dev`. DB dev đã được áp 0046–0048 ngày 2026-12-03 (sao lưu: `~/db-backups/badminton_db_before_0048_20261203_125310.dump`). |
| Seed lại | `npm run db:reset -- --yes` — **hiện dừng ở bước kiểm tra cuối** vì lỗi đối soát tài chính có sẵn (mục 4). Dữ liệu (kể cả ảnh) đã được ghi trước bước đó. |
| Kiểm tra migration | `npm run verify:migrations` |
| UI test (API giả) | `cd frontend && npx playwright test -c playwright.sign-in.config.ts <file>` |
| E2E backend thật | `CI=true PASSWORD_PEPPER='AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=' npx playwright test <file>` — **cấu hình mặc định cần cổng 3000 trống** (tự bật backend và DB `badminton_test`). U4 đã chạy bằng cổng riêng, xem mục 2. |
| Kiểm tra giao diện | `npx tsc -b`, `npm run lint` (oxlint + `check:ui`); file giao diện mới phải thêm vào `ui-check.config.json`. |

**Không** đổi `PASSWORD_PEPPER` trong `backend/.env` sau khi seed (mật khẩu demo `123456` sẽ không đăng nhập được).

---

## 4. Lỗi và rủi ro đã biết

| Vấn đề | Nguồn | Trạng thái |
|---|---|---|
| Seed `99-verify`: lệch đối soát tài chính tháng này (OWNER_EARNING_TOTAL kỳ vọng 3.185.000, thực tế 2.965.000) | Có sẵn trên `origin/develop` (đã chạy đối chứng trước bàn giao), có thể phụ thuộc ngày | U4 tái hiện trên DB tạm: kỳ vọng 3.295.000, thực tế 3.075.000 (cùng lệch 220.000đ). Người phụ trách tài chính xử lý; không thuộc kế hoạch 20 |
| E2E `demo-messaging` › chặn tin nhắn: người nhận không thấy tin | Có sẵn trên `develop` (nightly 2026-11-29) | U4 chạy lại nightly cục bộ: ca chặn/bỏ chặn đã qua, không tái hiện |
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
| Đặt sân nhanh / Lịch cơ sở | `features/booking/components/facility/{FacilityScheduleStrip,FacilityQuickBooking,QuickBookPanel}.tsx`, `hooks/useQuickBook.ts`, `utils/quickBook.ts` |
| Test | backend: `facility-images-schema`, `facility-image-media`, `facility-images-api`, `facility-player-api`, `facility-amenities-sync`; UI: `facility-photos-ui`, `court-search-ui`, `booking-date-facility-ui`, `facility-quick-book-ui`, `e2e/multipart-helpers.ts`; E2E thật: `court-owner-flow`, `demo/demo-owner-admin-onboarding` |

---

## 7. Trước khi mở PR

1. Review code U3–U4/tối giản ở `033957c` và tài liệu đi kèm; kết quả kiểm thử đã ghi ở mục 2 và bảng Tiến độ. Lỗi seed tài chính còn mở, không thuộc kế hoạch 20.
2. Merge `origin/develop` mới nhất; chạy lại `verify:migrations` (đổi số migration nếu develop đã dùng 0048) và cập nhật `migration-slot-log.md`.
3. Nếu có thay đổi sau kiểm thử U4, chạy lại các kiểm tra liên quan; mô tả PR ghi rõ lỗi seed có sẵn và các lượt chạy lại ở mục 2.
4. Mô tả PR nêu: đây là tính năng mới (schema/API/luồng duyệt), không chỉ đổi giao diện; cần teammate review migration.
5. Hỏi người dùng trước khi push.


## Sửa chọn ô lịch bị nhảy cuộn — 04/12/2026

- Nguyên nhân: ô lịch dùng chung `openBooking` với nút Đặt sân. Lần đầu đổi hash mở/focus khung; các lần đã có `#dat-san` tiếp tục gọi `scrollIntoView` tới sidebar sticky, kéo lịch đi khoảng 80–90px.
- Tách `selectScheduleSlot`: desktop chỉ cập nhật lựa chọn cục bộ; không đổi hash, focus hay gọi cuộn. Nút Đặt sân trên thẻ và mobile sheet giữ thao tác cũ. Không đổi API, giá, điều kiện đặt, polling hay checkout.
- Bốn ca hồi quy 1024/1440px, có/không `#dat-san`, đều tái hiện lỗi trước sửa và qua sau sửa; chọn liên tiếp các sân giữ scrollY/scrollLeft, focus, URL và giá đúng. Dev thật ở 1440px: bốn lựa chọn giữ scrollY=1384, scrollLeft=1244; không gọi cuộn, không gửi request tạo booking.
- Build/lint/check:ui và diff check qua; **14 ca đặt nhanh + 7 ca trang ngày/chi tiết cơ sở đều qua**. Ba ca ảnh ở lượt ghép ban đầu lỗi đường dẫn fixture do cwd root; chạy lại toàn bộ bảy ca từ frontend: 7/7 PASS. Không thay fixture/assertion để bỏ qua lỗi. Code, test và bàn giao được commit cùng đợt; nhánh bàn giao `refactor/ui-wave-2` trên `origin`.
