# Kế hoạch 20 — Thiết kế lại trang sân (ảnh cơ sở, tiện ích, quy định, giao diện tìm sân và chi tiết cơ sở)

- **Trạng thái:** Hoàn tất F1–F6, U1–U4; còn lỗi seed đối soát tài chính có sẵn, ngoài phạm vi (cập nhật 2026-12-03). Bàn giao: [`20_ban-giao.md`](20_ban-giao.md)
- **Nhánh:** `refactor/ui-wave-2` (đợt giao diện 2)
- **Tham chiếu thiết kế:** 4 ảnh mẫu người dùng gửi ngày 2026-12-03 — mẫu 1 (tìm sân dạng lưới), mẫu 2 (danh sách + bản đồ), mẫu 3 và 4 (chi tiết cơ sở). Mẫu chỉ để tham khảo phong cách; **chỉ hiển thị dữ liệu thật**.
- **Tài liệu bắt buộc đọc trước khi làm:** `docs/architecture/frontend.md` (mục "Thư viện giao diện", "Hệ thống thiết kế — DS01", "Chuyển trang và phản hồi khi bấm"), `docs/architecture/database-schema.md`, `docs/architecture/conventions.md`, `docs/features/court-owner/{prd,tech-design}.md`, `docs/features/booking/player-booking/{prd,tech-design}.md`, `docs/plans/migration-slot-log.md`.

---

## 0. Quyết định đã chốt (2026-12-03)

| # | Chủ đề | Quyết định |
|---|---|---|
| Q1 | Số ảnh mỗi cơ sở | **Tối thiểu 3, tối đa 10.** Một ảnh là **ảnh bìa**. Ảnh từng sân không bắt buộc (không làm). |
| Q2 | Ai bắt buộc tải ảnh | **Cả chủ sân (tạo cơ sở mới) và Admin (tạo cơ sở trực tiếp).** |
| Q3 | Cơ sở hiện có chưa có ảnh | **Làm lại bộ seed** để mọi cơ sở đều có ảnh. |
| Q4 | Sửa ảnh sau khi được duyệt | **Admin phải duyệt lại.** |
| Q5 | Trong lúc chờ duyệt ảnh | **Ảnh cũ giữ nguyên** tới khi Admin duyệt; từ chối thì giữ ảnh cũ kèm lý do. |
| Q6 | Thu nhỏ ảnh | **Có**: tạo bản ~800 px bằng `sharp` (đã cài) cho thẻ và gallery; bản gốc chỉ mở trong lightbox. |
| Q7 | Ảnh seed | **Ảnh miễn phí bản quyền** (Unsplash/Pexels), ghi nguồn trong repo. |
| Q8 | Tiện ích và Quy định | **Làm cả hai.** Chủ sân sửa **tự do, có hiệu lực ngay** (không duyệt). |
| Q9 | Thứ tự | **Phần 1 Tính năng (backend + seed) trước, Phần 2 Giao diện sau.** |

**Ngoài phạm vi:** bản đồ / "Gần bạn" / khoảng cách (chưa có tọa độ), đánh giá cơ sở (★, nhận xét), yêu thích (♡), số liệu không có thật trong mẫu ("Hơn 500 sân", "Ưu đãi 10%", "Yêu thích bởi 2.1k", "Đã lưu 1.2k"), liên hệ Zalo/Messenger, ảnh riêng từng sân.

**Ngoại lệ so với quy tắc đợt UI:** `frontend.md` ghi các đợt refactor UI "chỉ thay giao diện, không đổi logic". Kế hoạch này là **tính năng mới do người dùng yêu cầu**, nên Phần 1 thay đổi schema/API/luồng duyệt có chủ đích; Phần 2 vẫn tuân thủ: không đổi luồng đặt sân, validation, điều hướng hay quyền.

---

## 1. Hiện trạng (đã kiểm tra trong code)

**Dữ liệu**
- `facilities`: tên, mô tả, SĐT, địa chỉ (tỉnh/phường mã hóa sau #53), giờ mở/đóng cửa, trạng thái, nguồn dữ liệu. **Không có** ảnh, tiện ích, quy định, tọa độ.
- `courts`: tên, mô tả, trạng thái, loại thảm/hãng/model/độ dày, tình trạng (bảo trì), tiêu chuẩn (`court_standards`). API chi tiết cơ sở hiện **chưa trả** thông số thảm và tình trạng.
- `court_pricings`: giá theo khung giờ, có hiệu lực theo ngày. API lịch trống trả giá ước tính theo khoảng trống.
- `court_owner_reviews`: hàng chờ duyệt dùng chung, `kind` ∈ `ONBOARDING`, `ADDRESS_CHANGE`, `COURT_DELETION`; `submitted_values` (jsonb); Admin quyết định ở `FacilityReviewService.decide`.
- Seed: 5 cơ sở demo (`seed/data/facilities.ts`) + 54 cơ sở Google Places (`seed/lib/google-places.ts`) = 59 cơ sở.

**Ảnh**
- Hạ tầng ảnh riêng tư có sẵn: `media_files` + `PrivateMediaStorage` + `PrivateMediaService` (đăng ký *resolver* kiểm quyền theo từng loại; mặc định từ chối) + route `GET /api/v1/media/:id` (bắt đăng nhập).
- Tải lên: `parsePrivateImages` (multer, bộ nhớ) → `normalizeMediaImage` (sharp: kiểm chữ ký, giải mã an toàn, mã hóa lại, xóa EXIF/GPS). **Giới hạn cứng 4 ảnh, thông báo lỗi viết cho "bài viết"**; **chưa thu nhỏ ảnh**.
- Frontend: `AuthorizedImage` (tải ảnh có phiên, có chế độ `expandable` mở lightbox).

**Luồng tạo cơ sở**
- Chủ sân: `POST /api/v1/owner/facilities` (JSON) → cơ sở `PENDING_APPROVAL` + review `ONBOARDING`; bị từ chối thì sửa và `resubmit`. UI: `CreateFacilityPanel`/`CreateFacilityAction` dùng `OwnerForm` (form tự viết theo danh sách field, chưa dùng RHF/Zod).
- Admin: `POST /api/v1/admin/facilities` (tạo trực tiếp, dùng cho bàn giao) từ `CourtManagementPage`.
- Yêu cầu hợp tác công khai chỉ tạo tài khoản, **không** tạo cơ sở → không đụng tới.

**Giao diện**
- `/courts` (`CourtSearchPage` + `FacilityResultCard`): đã theo DS01, dạng danh sách thẻ, lọc tỉnh/phường/ngày/khung giờ/tên, phân trang, bộ lọc trên URL. Chỉ người chơi đã đăng nhập.
- `/facilities/:id` (`FacilityDetailPage`): vừa dựng lại ở đợt 2 (hero xanh + thẻ sân).
- `/courts/:id` (`CourtDetailPage`) và `/courts/:id/date` (`SelectDatePage`): giữ nguyên trong kế hoạch này.

---

## 2. Nguyên tắc kỹ thuật (bắt buộc)

**Không cài thư viện mới.** Mọi phần của mẫu dùng thư viện đã có (bảng "Thư viện được phép" trong `frontend.md`):

| Nhu cầu trong mẫu | Dùng | Không dùng |
|---|---|---|
| Gallery, lightbox xem ảnh | `components/ui/dialog.tsx` (Radix) + `AuthorizedImage` | swiper, yet-another-react-lightbox, react-image-gallery |
| Chip lọc, nút chuyển lưới/danh sách | `components/ui/toggle-group.tsx` | thư viện chip riêng |
| Chọn tỉnh/phường | `components/common/location-select.tsx`, `location-fields.tsx`, `use-location-catalog` | select tự viết |
| Ngày, khung giờ | `Input type="date"/"time"`, `Select` hiện có (như `CourtTimeFilters`) | react-datepicker, date-picker riêng |
| Sắp xếp | `components/ui/select.tsx` | |
| Menu neo trang chi tiết | thẻ `<a href="#…">` + `scroll-mt-*` | react-scroll |
| Khung "Đặt sân nhanh" trên điện thoại | `DialogContent variant="sheet"` | vaul / drawer riêng |
| Icon | `lucide-react`; hình sân vẽ bằng SVG trong component | bộ icon khác |
| Hiệu ứng | `motion` (Motion) + `staggerClass`, `animate-rise`, `Skeleton` có sẵn | GSAP, AOS |
| Dữ liệu | TanStack Query + `http-client` | axios, SWR |
| Form chủ sân/Admin | `react-hook-form` + `zod` | formik |
| Ảnh phía server | `multer` + `sharp` (đã cài) | thư viện ảnh khác |

**Giao diện:** token DS01 (màu, `rounded-md/lg/2xl/panel`, thang chữ `text-xs…3xl`), `PageContainer`/`PageHeader`, không `style={{…}}` tĩnh, không mã hex, không file CSS mới; file mới thêm vào `ui-check.config.json` → `migrated`. Vùng bấm ≥ 44 px, focus nhìn thấy, không dùng màu làm tín hiệu duy nhất, `motion-safe:` cho mọi hiệu ứng, kiểm tra 390/1024/1280/1440 px không cuộn ngang.

**Backend:** theo `conventions.md` (Controller → Service → Repository, Zod validate, `AppError` có `code`), migration bằng Drizzle và ghi số vào `migration-slot-log.md`; schema dùng chung cần teammate review PR trước merge.

---

## 3. Phần 1 — Tính năng: ảnh, tiện ích, quy định

### 3.1 Dữ liệu (migration `0048_facility_images_amenities`)

**Bảng mới `facility_images`** (ảnh **đang hiển thị** của cơ sở)

| Cột | Kiểu | Ghi chú |
|---|---|---|
| `id` | bigint identity PK | |
| `facility_id` | bigint FK `facilities` | |
| `media_id` | bigint FK `media_files` | bản gốc (đã chuẩn hóa) |
| `thumb_media_id` | bigint FK `media_files` | bản thu nhỏ ~800 px |
| `position` | integer | 1..10; **position 1 = ảnh bìa** |
| `created_at` | timestamp | |

Ràng buộc: `CHECK position BETWEEN 1 AND 10`, `UNIQUE (facility_id, position)`, `UNIQUE (media_id)`, index `facility_id`. Ảnh đang chờ duyệt **không** nằm ở bảng này (xem 3.3).

**Cột mới ở `facilities`**
- `amenities varchar[] NOT NULL DEFAULT '{}'` + `CHECK (amenities <@ ARRAY[…danh mục…])` + index GIN (lọc "có đủ các tiện ích").
- `rules text NULL` (tối đa 2000 ký tự, kiểm ở Zod).

**Danh mục tiện ích cố định** (mã → nhãn → icon lucide):

| Mã | Nhãn | Icon |
|---|---|---|
| `PARKING` | Chỗ gửi xe | `SquareParking` |
| `AIR_CONDITIONING` | Máy lạnh | `Snowflake` |
| `CHANGING_ROOM` | Phòng thay đồ | `Shirt` |
| `SHOWER` | Phòng tắm | `ShowerHead` |
| `RESTROOM` | Nhà vệ sinh | `Toilet` |
| `LOCKER` | Tủ giữ đồ | `Lock` |
| `WIFI` | Wi-Fi | `Wifi` |
| `CANTEEN` | Căng tin, nước uống | `CupSoda` |
| `EQUIPMENT_RENTAL` | Thuê vợt, mua cầu | `ShoppingBag` |
| `LIGHTING` | Đèn chuẩn thi đấu | `Lightbulb` |

Danh mục khai báo **một lần** ở backend (`FACILITY_AMENITIES` trong `db/schema/facilities.ts`, cạnh `SURFACE_TYPES`; dùng cho Zod + CHECK) và một bản nhãn/icon ở frontend (`features/booking/utils/amenities.ts`); test đối chiếu hai danh sách khớp nhau.

**`court_owner_reviews`**: mở rộng `kind` thêm **`IMAGE_CHANGE`** (bắt buộc `facility_id`). `submitted_values` = `{ images: [{ mediaId, thumbMediaId }], }` theo thứ tự (phần tử đầu là ảnh bìa).

### 3.2 Pipeline ảnh

- **Tổng quát hóa `parsePrivateImages`**: thêm tham số `maxCount` và thông báo lỗi theo ngữ cảnh (bài viết giữ 4 ảnh và câu cũ; cơ sở 10 ảnh, câu "Mỗi cơ sở tối đa 10 ảnh"). Không đổi hành vi Social/Messaging/bằng chứng tiêu chuẩn (có test hồi quy).
- **Thêm `makeThumbnail(bytes)`** cạnh `normalizeMediaImage`: `sharp().rotate().resize({ width: 800, height: 800, fit: 'inside', withoutEnlargement: true })`, giữ định dạng gốc (JPEG chất lượng 80 / WebP 80 / PNG nén). Lưu thành một `media_files` riêng (`kind = IMAGE`).
- **Giới hạn:** JPEG/PNG/WebP, ≤ 5 MB/ảnh, 3–10 ảnh/cơ sở (tức tối đa ~50 MB/request). Ghi chú triển khai: kiểm tra `client_max_body_size` của reverse proxy trên server iNET ≥ 60 MB cho các route này.
- **Resolver `facility-image`** đăng ký trong `mediaRoutes`: cho phép xem khi media là ảnh (gốc hoặc thu nhỏ) của
  1. cơ sở `ACTIVE` → mọi người dùng đã đăng nhập;
  2. cơ sở bất kỳ → chủ cơ sở hoặc Admin;
  3. đề xuất `IMAGE_CHANGE`/`ONBOARDING` đang chờ → chủ cơ sở hoặc Admin.
- Ảnh bị loại (đề xuất bị từ chối, ảnh cũ bị thay) **không xóa ngay**: giữ bản ghi media (như Social, "rows are never deleted in MVP"); ghi chú cho GC sau.

### 3.3 API

**Chủ sân**

| Endpoint | Thay đổi |
|---|---|
| `POST /owner/facilities` | Đổi sang **multipart** (`payload` JSON + `images[]` 3–10 file, thứ tự = thứ tự hiển thị, file đầu = ảnh bìa). Một transaction: lưu media + thumb → tạo cơ sở → ghi `facility_images` → review `ONBOARDING` (`submitted_values` kèm danh sách ảnh). Vẫn nhận JSON? **Không**: thiếu ảnh → `FACILITY_IMAGES_REQUIRED`. |
| `PUT /owner/facilities/:id` | Thêm `amenities[]`, `rules`. Có hiệu lực ngay (kể cả khi cơ sở đã `ACTIVE`). |
| `POST /owner/facilities/:id/resubmit` | Khi cơ sở bị từ chối: cho phép kèm multipart thay bộ ảnh (tùy chọn). |
| `POST /owner/facilities/:id/image-changes` *(mới)* | Multipart: `payload` `{ order: [{ keepImageId } \| { newIndex }] }` + `images[]` mới. Kết quả là một bộ 3–10 ảnh → tạo review `IMAGE_CHANGE` `PENDING`. Chỉ cơ sở `ACTIVE`/`SUSPENDED`; đã có đề xuất chờ → `REVIEW_ALREADY_PENDING` (mã sẵn có). |
| `DELETE /owner/facilities/:id/image-changes/pending` *(mới)* | Chủ sân rút đề xuất đang chờ. |
| `GET /owner/facilities/:id` | Thêm `images[]` hiện tại, `pendingImageChange` (ảnh đề xuất + thời điểm gửi), `lastImageRejection` (lý do), `amenities`, `rules`. |

**Admin**

| Endpoint | Thay đổi |
|---|---|
| `POST /admin/facilities` | Multipart, bắt buộc 3–10 ảnh như chủ sân; ghi thẳng `facility_images`. |
| `PUT /admin/facilities/:id` | Cho sửa `amenities`, `rules` (như chủ sân). |
| `GET /admin/facilities/reviews` (+ `pending-count`) | Bao gồm `IMAGE_CHANGE`; trả kèm ảnh hiện tại và ảnh đề xuất. |
| `POST …/reviews/:reviewId/decision` | `IMAGE_CHANGE` duyệt → **thay toàn bộ** `facility_images` trong một transaction (khóa hàng cơ sở); từ chối → bắt buộc lý do, ảnh cũ giữ nguyên. `ONBOARDING` hiển thị ảnh để Admin xem trước khi duyệt. Thông báo cho chủ sân theo kênh thông báo chủ sân hiện có (plan 19). |

**Người chơi (công khai trong app)**

| Endpoint | Thay đổi |
|---|---|
| `GET /facilities` (tìm kiếm) | Mỗi kết quả thêm `cover: { id, thumbUrl } \| null`, `amenities[]`, `courtCount`, `availableCourtCount` (chỉ khi lọc khung giờ). Thêm tham số `amenities=PARKING,WIFI` (có đủ tất cả) và `sort=price_asc\|price_desc\|name` (mặc định giữ thứ tự hiện tại). |
| `GET /facilities/:id` | Thêm `images[]` (`{ id, url, thumbUrl }` theo thứ tự), `amenities[]`, `rules`; mỗi sân thêm `surfaceType`, `surfaceBrand`, `surfaceThicknessMm`, `condition`; thêm `priceRange` `{ min, max }`. |
| `GET /facilities/:id/availability?date=&durationMinutes=` *(mới)* | Lịch trống **của tất cả sân** trong một ngày (tái dùng `availability.service` cho từng sân, một query) — phục vụ "Lịch sân hôm nay", trạng thái sân và "Đặt sân nhanh", tránh gọi N request. |

**Mã lỗi mới:** `FACILITY_IMAGES_REQUIRED` (dưới 3), `FACILITY_IMAGE_LIMIT` (quá 10), `FACILITY_IMAGE_INVALID` (định dạng/dung lượng/hỏng), `FACILITY_IMAGE_ORDER_INVALID` (thứ tự/ảnh giữ lại không thuộc cơ sở), `FACILITY_AMENITY_INVALID`. Frontend chọn câu thông báo theo `error.code`.

### 3.4 Giao diện chủ sân

- **Component dùng chung `components/common/image-set-field.tsx`** (chủ sân + Admin): chọn nhiều ảnh (nút + kéo thả vào vùng chọn bằng sự kiện `drop` gốc), xem trước bằng `URL.createObjectURL`, xóa, **đặt làm ảnh bìa**, **đổi thứ tự bằng nút ← →** (bàn phím dùng được; không dùng thư viện kéo-thả), đếm "3–10 ảnh", lỗi ngay tại trường. Tái dùng phần kiểm tra file của `PostComposer` nếu tách được (rà trước khi viết).
- **Form tạo cơ sở** (`CreateFacilityPanel`/`CreateFacilityAction`): chuyển sang **RHF + Zod** (quy tắc form của dự án) với bước ảnh bắt buộc, tiện ích (nhóm checkbox) và quy định (textarea). Gửi multipart một lần.
- **Trang cơ sở của chủ sân** (`OwnerFacilityPage`): khối **"Ảnh cơ sở"** — lưới ảnh hiện tại (ảnh bìa có nhãn), nút **"Đổi ảnh"** mở dialog `image-set-field` (giữ ảnh cũ, thêm mới, sắp xếp) → gửi duyệt; trạng thái **"Đang chờ Admin duyệt"** (xem ảnh đề xuất, nút rút đề xuất) hoặc **lý do từ chối** gần nhất. Khối **"Tiện ích và quy định"** sửa trực tiếp.
- Cơ sở bị từ chối onboarding: cho thay ảnh khi gửi lại.

### 3.5 Giao diện Admin

- **Tạo cơ sở** (`CourtManagementPage`): thêm `image-set-field` bắt buộc + tiện ích + quy định.
- **Duyệt** (`FacilityReviewPage`/`FacilityApprovalPage`): review `ONBOARDING` hiện gallery ảnh; review **`IMAGE_CHANGE`** hiện **ảnh hiện tại ↔ ảnh đề xuất** cạnh nhau, nút Duyệt / Từ chối (bắt buộc lý do) theo mẫu hộp thoại duyệt sẵn có; đếm vào badge "chờ duyệt" của sidebar.
- **Chi tiết cơ sở** (Admin): xem ảnh, tiện ích, quy định.

### 3.6 Seed

- **Ảnh:** 24 ảnh sân cầu lông miễn phí bản quyền (Unsplash License / Pexels License) lưu ở `backend/src/db/seed/assets/facility-photos/` (đã thu về cạnh dài ≤ 1600 px, ~150–250 KB/ảnh, tổng < 6 MB) + `ATTRIBUTION.md` (tác giả, link, giấy phép). Không dùng ảnh có logo/thương hiệu của sân thật hay chữ "SmashPro" in sẵn.
- **Bước seed mới** sau `02-facilities`: ghi ảnh qua `PrivateMediaService`/storage thật (kèm thumbnail), mỗi cơ sở **3–5 ảnh** chọn xoay vòng **cố định** theo id (chạy lại ra cùng kết quả); gán **tiện ích** (bộ tiện ích theo mẫu cho 5 cơ sở demo, xoay vòng cho cơ sở Google Places) và **quy định** mẫu.
- **Kịch bản demo cho duyệt ảnh:** 1 cơ sở demo có đề xuất `IMAGE_CHANGE` đang chờ, 1 cơ sở có đề xuất bị từ chối (có lý do).
- **`99-verify`:** mọi cơ sở có 3–10 ảnh, đúng một ảnh bìa, media tồn tại trên storage.
- Cập nhật `docs/testing/demo-accounts.md` (cơ sở nào có đề xuất chờ duyệt). Reset: `npm run db:reset -- --yes`.

### 3.7 Kiểm thử Phần 1

- **Backend (vitest, DB test):** pipeline (thumbnail đúng kích thước, xóa metadata, hồi quy giới hạn 4 ảnh của Social); tạo cơ sở chủ sân/Admin với 2/3/10/11 ảnh; ảnh hỏng; transaction rollback dọn file; `IMAGE_CHANGE` tạo/chặn trùng/rút/duyệt (thay toàn bộ, thứ tự, ảnh bìa)/từ chối (giữ cũ); resolver quyền xem (người chơi chỉ thấy ảnh cơ sở `ACTIVE`, không thấy ảnh đề xuất); tìm kiếm lọc `amenities`, `sort`, `availableCourtCount`; API `availability` cả cơ sở; danh mục tiện ích khớp CHECK.
- **E2E thật (Playwright, backend thật):** chủ sân tạo cơ sở có ảnh → Admin thấy ảnh và duyệt → người chơi thấy ảnh bìa ở `/courts`; chủ sân đổi ảnh → người chơi vẫn thấy ảnh cũ → Admin duyệt → thấy ảnh mới.

---

## 4. Phần 2 — Giao diện người chơi

### 4.1 Trang tìm sân `/courts` (theo mẫu 1)

**Bố cục — điều chỉnh theo góp ý người dùng 2026-12-03**
1. **Tiêu đề gọn** `PageHeader`: "Tìm sân cầu lông", một dòng hướng dẫn ngắn. Bỏ hero lớn và hình trang trí để kết quả nằm cao hơn.
2. **Một khung tìm kiếm** (`role="search"`, `rounded-2xl`): Tên sân · Tỉnh/Thành · Phường/Xã · Ngày & giờ · **Tiện ích**. Tên/khu vực vẫn áp dụng trực tiếp; ngày/giờ xác nhận trong dialog/sheet như trước. Không có hàng hướng dẫn riêng; không lặp chip Hôm nay mặc định. Chip bộ lọc tùy chỉnh và xóa tất cả nằm trong khung, chỉ hiện khi cần.
3. **Tiện ích khi mở nút**: Radix Popover dùng `AmenityPicker` chung với chủ sân/Admin, đúng 10 mã hợp lệ theo DB. Giữ API/URL/thứ tự/pagination và điều kiện có đủ tất cả; bỏ dải sáu chip lọc nhanh riêng. Danh mục lựa chọn không phải dữ liệu tiện ích của từng cơ sở.
4. **Thanh kết quả:** "Có **N** cơ sở phù hợp" (`h2`), **Sắp xếp** (Giá thấp → cao, Giá cao → thấp, Tên), nút **lưới / danh sách** (lưu `localStorage` an toàn, mặc định lưới).
5. **Lưới thẻ cơ sở** (4 cột ≥1280, 3 cột ≥1024, 2 cột ≥640, 1 cột điện thoại), `staggerClass`:
   - Ảnh bìa (bản thu nhỏ, tỉ lệ 16:10, `AuthorizedImage`), nhãn trên ảnh khi có thật: "Còn trống N sân" (khi lọc giờ).
   - Tên (2 dòng tối đa), địa chỉ (`MapPin`), giờ mở cửa (`Clock`).
   - Tối đa 3 chip tiện ích + "+N".
   - Đáy thẻ: "Giá từ **80.000đ**/giờ" · nút viền **Xem chi tiết** → `/facilities/:id` · nút chính **Đặt sân** → `/facilities/:id#dat-san` (mở khung Đặt sân nhanh, giữ ngày/giờ đang lọc).
   - Chế độ danh sách: ảnh bên trái, thông tin giữa, giá + nút bên phải (gần mẫu 2, không có bản đồ).
6. **Phân trang** `Pagination` hiện có; trạng thái `Skeleton` dạng thẻ, `EmptyState` có nút xóa bộ lọc.

**Giữ nguyên hành vi:** tham số URL, `matchId` (đặt sân cho trận) qua `useBookingMatchContext`, API tìm kiếm (chỉ thêm tham số mới), focus về kết quả khi đổi trang.

### 4.2 Trang chi tiết cơ sở `/facilities/:id` (theo mẫu 4, bổ sung lịch của mẫu 3)

**Khung:** hai cột ≥1024 px: cột chính (≈ 2/3) và cột phải **dính khi cuộn** (≈ 22 rem); một cột trên điện thoại.

1. **Hero** (`rounded-panel`, nền xanh thương hiệu): breadcrumb gọn (Sân cầu lông › Tỉnh › Phường › Tên), nhãn "CƠ SỞ", tên `h1`, mô tả, địa chỉ, chip giờ mở cửa và hotline (`tel:`), nút "Quay lại danh sách sân". **Gallery** bên phải: ảnh bìa lớn + 3 ảnh nhỏ + ô "+N ảnh" → **lightbox** (Radix Dialog: ảnh gốc, ←/→, phím mũi tên, Escape, đếm "3/8", trả focus). Trên điện thoại gallery nằm trên cùng, cuộn ngang theo `snap`.
2. **Menu neo** dính dưới header: Sân · Lịch hôm nay · Tiện ích · Quy định · Vị trí (link `#…`, `scroll-mt`, đánh dấu mục đang xem bằng `IntersectionObserver`).
3. **Danh sách sân (N)** — lưới thẻ:
   - Hình sân vẽ SVG kèm **số sân** (component mới `court-number-art.tsx`, không cần ảnh).
   - Tên, **trạng thái hôm nay** (chip có chữ + chấm màu): *Đang trống* / *Sắp kín* (còn < 2 giờ trống từ giờ hiện tại) / *Đang có người* / *Bảo trì* (từ `condition`) / *Tạm ngưng*.
   - Loại thảm · hãng · độ dày, tiêu chuẩn (huy hiệu), "Giá từ".
   - Nút **Xem lịch** (viền) → `/courts/:id?date=` và **Đặt sân** (chính) → chọn sân này trong khung Đặt sân nhanh. Sân bảo trì/tạm ngưng: nút khóa + lý do bằng chữ.
   - Lọc nhỏ: "Tất cả / Đang trống" (client, không gọi API).
4. **Lịch sân hôm nay** (mẫu 3): bảng dải giờ theo giờ mở cửa, mỗi hàng một sân, ô *Trống / Đã đặt / Khóa*; chọn ngày khác bằng `Input type="date"`; bảng cuộn ngang trong khung trên điện thoại; ô trống bấm được → đặt khung đó vào Đặt sân nhanh. Có chú thích bằng chữ, không chỉ màu.
5. **Tiện ích** (lưới icon + nhãn), **Quy định và lưu ý** (văn bản, giữ xuống dòng), **Vị trí** (địa chỉ + link **"Mở Google Maps"** `https://www.google.com/maps/search/?api=1&query=<địa chỉ>` mở tab mới; không nhúng bản đồ).

**Cột phải (dính):**
- **Đặt sân nhanh** (`id="dat-san"`): Ngày · Thời lượng · Giờ bắt đầu (từ khoảng trống thật) · Sân (chỉ sân trống khung đó) · **Tạm tính** (dùng `priceForWindow`/`findCoveringInterval` có sẵn) · nút **Đặt sân ngay** → `/bookings/new?courtId&date&startTime&durationMinutes` (luồng checkout hiện tại, giữ `matchId`). Không tạo giữ chỗ hay booking ở trang này.
- **Giờ hoạt động** + chip "Đang mở cửa / Đã đóng cửa" (tính theo giờ Asia/Ho_Chi_Minh).
- **Bảng giá tham khảo:** "Từ 70.000đ – 120.000đ/giờ" (`priceRange`), ghi chú giá thay đổi theo khung giờ.

**Điện thoại:** thanh dính đáy "Giá từ … · **Đặt sân**" mở Đặt sân nhanh trong `DialogContent variant="sheet"`.

**Trạng thái:** skeleton theo đúng hình (hero, gallery, thẻ sân); lỗi từng khối độc lập (lịch lỗi không làm hỏng cả trang); cơ sở không có ảnh (dữ liệu cũ ngoài seed) → hình sân vẽ nét làm ảnh bìa.

### 4.3 Các trang liên quan

- `/courts/:id` (lịch một sân) và `/courts/:id/date`: **giữ nguyên** luồng; link "Xem lịch" từ thẻ sân vẫn dẫn tới `/courts/:id`.
- `CourtDetailHeader` (trang lịch một sân): hiện ảnh bìa nhỏ của cơ sở cạnh tên cơ sở (nếu có).
- Thẻ tìm kiếm cũ `FacilityResultCard` được thay bằng thẻ mới; xóa code cũ sau khi chuyển (rà consumer).

### 4.4 Component mới / tái dùng

| Component | Vị trí | Ghi chú |
|---|---|---|
| `FacilityCard` (lưới + danh sách) | `features/booking/components/` | thay `FacilityResultCard` |
| `FacilityHero`, `FacilityGallery`, `ImageLightbox` | `features/booking/components/facility/` | lightbox có thể chuyển sang `components/common/` nếu Social dùng lại |
| `CourtCard`, `CourtNumberArt` | `features/booking/components/facility/`, `components/common/court-number-art.tsx` | SVG theo token |
| `FacilityScheduleStrip` | `features/booking/components/facility/` | lịch hôm nay |
| `QuickBookPanel` | `features/booking/components/facility/` | dùng `useNow`, utils `booking.ts` |
| `AmenityList`, `AmenityChip` | `features/booking/components/` | nhãn + icon từ `utils/amenities.ts` |
| `useFacilityDetail`, `useFacilityAvailability` | `features/booking/hooks/` | React Query, key theo tính năng |
| `ImageSetField` | `components/common/image-set-field.tsx` | Phần 1 (chủ sân + Admin) |

---

## 5. Thứ tự triển khai (mỗi bước một commit, test theo bước)

| Bước | Nội dung | Kiểm thử của bước |
|---|---|---|
| **F1** | Migration 0048 (`facility_images`, `amenities`, `rules`, `kind IMAGE_CHANGE`), danh mục tiện ích, cập nhật `database-schema.md`, `migration-slot-log.md` | migration chạy trên DB trống + DB có dữ liệu |
| **F2** | Pipeline ảnh: `maxCount` theo ngữ cảnh, `makeThumbnail`, resolver `facility-image` | unit + hồi quy Social/Messaging |
| **F3** | API chủ sân + Admin: tạo cơ sở multipart, tiện ích/quy định, `IMAGE_CHANGE` (gửi/rút/duyệt/từ chối) | vitest service + route |
| **F4** | API người chơi: tìm kiếm (`cover`, `amenities`, `sort`, `availableCourtCount`), chi tiết mở rộng, `GET /facilities/:id/availability` | vitest |
| **F5** | UI chủ sân (`ImageSetField`, form RHF+Zod, khối ảnh/tiện ích/quy định) + UI Admin (tạo, duyệt `IMAGE_CHANGE`) | UI spec chủ sân/Admin (API giả), check:ui |
| **F6** | Seed: ảnh + attribution, bước seed, kịch bản duyệt, `99-verify`, `demo-accounts.md`; `db:reset` thử trên máy | seed test (`demo-seed.test.ts`) + E2E thật luồng ảnh |
| **U1** | `/courts` mới (hero, thanh tìm kiếm, lọc nhanh, sắp xếp, lưới/danh sách, thẻ mới); xóa `FacilityResultCard` | `court-search-ui.spec.ts` cập nhật, 390/1280 |
| **U2** | `/facilities/:id`: hero + gallery + lightbox, menu neo, thẻ sân + trạng thái, tiện ích/quy định/vị trí | `booking-date-facility-ui.spec.ts` mở rộng |
| **U3** | `/facilities/:id`: lịch hôm nay + Đặt sân nhanh (desktop + sheet điện thoại) | UI spec: chọn khung, tạm tính, điều hướng checkout giữ `matchId` |
| **U4** | Dọn code thừa, cập nhật tài liệu, chạy toàn bộ UI suite + E2E nightly cục bộ | toàn bộ `*-ui.spec.ts`, nightly |

Commit tách code và tài liệu như các đợt trước; không push khi chưa được yêu cầu.

---

### Tiến độ

Cập nhật mỗi khi một bước xong (commit, kết quả test, ghi chú lệch so với kế hoạch).

| Bước | Trạng thái | Commit | Ghi chú |
|---|---|---|---|
| F1 | ✅ Xong (2026-12-03) | `ae688b9` | Migration là **0048** (0047 đã dùng ở PR #53). Danh mục tiện ích đặt trong `db/schema/facilities.ts` cạnh `SURFACE_TYPES` thay vì `shared/constants`. Test: `facility-images-schema.test.ts` 4/4; các test owner/facility/review 15 file, 115 test qua; `verify:migrations` OK. Ghi chú lúc F1: DB dev chưa áp. **Đính chính:** backend không tự migrate; DB dev đã áp 0046–0048 sau đó (xem bàn giao §3). |
| F2 | ✅ Xong (2026-12-03) | `05ca3e2` | `makeThumbnail` (≤ 800 px, không phóng to), `storeImagesWithThumbnails` (ghép gốc/thu nhỏ theo `sha256`, không dựa thứ tự RETURNING), `parsePrivateImages`/`StoreImagesOptions` thêm `maxCount` + câu thông báo (mặc định giữ 4 ảnh của bài viết), resolver `facility-image`. Test: `facility-image-media.test.ts` 7/7; hồi quy media/Social/Messaging/bằng chứng 13 file, 110 test qua. **Hoãn:** header cache cho ảnh cơ sở (hiện vẫn `private, no-store`), xem lại ở U1 nếu lưới thẻ tải chậm. |
| F3 | ✅ Xong (2026-12-03) | `947552a` | `FacilityImageService` dùng chung chủ sân/Admin. Owner: tạo cơ sở multipart 3–10 ảnh, gửi lại kèm ảnh mới, `image-changes` (gửi/rút), chi tiết có `images`/`pendingImageChange`/`lastImageRejection`, sửa `amenities`/`rules` ngay. Admin: tạo cơ sở multipart, `PUT /admin/facilities/:id/amenities` (plan ghi `PUT /admin/facilities/:id`; tách route riêng vì PATCH cũ là đổi trạng thái), duyệt/từ chối `/:id/image-changes/:reviewId/approve\|reject`, hàng chờ có `currentImages`/`proposedImages`, `imageUrl` = ảnh bìa. Test: `facility-images-api.test.ts` 8/8; 43 file liên quan (owner, admin, media, Social, Messaging, báo cáo…) 340 test qua. **Lưu ý:** (1) form tạo cơ sở ở frontend (chủ sân/Admin) lỗi cho tới F5 vì API đã bắt buộc ảnh; (2) seed demo tạm dùng ảnh màu đơn sắc; (3) **seed demo và 2 test đang hỏng sẵn trên `develop`** do PR #53 đổi địa giới (`district` cũ bị từ chối) — đã sửa 2 test; seed sửa ở F6. |
| F4 | ✅ Xong (2026-12-03) | `e549c5c` | Tìm kiếm: `amenities` (có đủ tất cả), `sort=price_asc\|price_desc\|name`, `courtCount`, `availableCourtCount`, `amenities`, `cover`. Chi tiết: `images`, `amenities`, `rules`, `priceRange`, mỗi sân thêm thông số thảm/`condition`/`priceTo`. Mới `GET /facilities/:id/availability?date=` (khoảng trống + `busy` BOOKED/BLOCKED, không lộ người đặt). **Sửa lỗi có sẵn:** giá từng sân ở trang chi tiết cơ sở bị sai (truy vấn con so `court_pricings.court_id` với `court_pricings.id` do Drizzle in `courts.id` không kèm tên bảng). Test: `facility-player-api.test.ts` 6/6; 26 file đặt sân/cơ sở/sân, 189 test qua. |
| F5 | ✅ Xong (2026-12-03) | `efa2de8` | Dùng chung (`components/common`): `ImageSetField` (+ `image-set.ts`), `AmenityPicker`, `FacilityExtrasFields` (+ `facility-extras.ts`), `FacilityPhotoGrid` (+ `facility-photos.ts`); danh mục tiện ích ở `shared/constants/facility-amenities.ts` (plan ghi `features/booking/utils/amenities.ts`; dời vì chủ sân, Admin và người chơi cùng dùng) + test backend đối chiếu danh mục. Chủ sân: form tạo cơ sở gửi multipart; khối "Ảnh cơ sở" (đổi ảnh → duyệt, rút, lý do từ chối) và "Tiện ích và quy định". Admin: modal tạo cơ sở có ảnh/tiện ích/quy định; trang duyệt so ảnh hiện tại ↔ đề xuất, duyệt `IMAGE_CHANGE`; nhãn "Đề xuất đổi ảnh" ở hàng chờ. **Lệch kế hoạch:** form tạo cơ sở của chủ sân giữ `OwnerForm` (thêm `children` + `validate`) thay vì chuyển RHF + Zod — cả mảng chủ sân dùng `OwnerForm`, đổi sang RHF là việc riêng; Admin chưa có màn sửa tiện ích/quy định (API `PUT /admin/facilities/:id/amenities` đã có); gửi lại hồ sơ bị từ chối kèm ảnh mới chưa có giao diện (API đã hỗ trợ). Test UI: `facility-photos-ui.spec.ts` 6/6; spec chủ sân/Admin cập nhật sang multipart 59/59; typecheck, lint (không cảnh báo mới), check:ui đạt. **Lưu ý môi trường:** DB dev cần `npm run db:migrate` để có migration 0048, nếu không `/api/v1/facilities` trả 500. |
| F6 | ✅ Xong, còn 1 lỗi có sẵn (2026-12-03) | `edbfd60` | 14 ảnh Pexels (plan ghi 24; Unsplash chặn tải tự động nên chỉ dùng Pexels) ở `seed/assets/facility-photos/` + `ATTRIBUTION.md`, thu về 1600 px, xóa EXIF, tổng 1,6 MB. Mỗi cơ sở 3–5 ảnh (ảnh ngang làm bìa), 3–7 tiện ích, 2/3 cơ sở có quy định; 5 cơ sở demo đi luồng chủ sân thật, 54 cơ sở Google Places gắn lúc import. Kịch bản duyệt ảnh: Phúc Thịnh Q7 chờ duyệt, Tân Bình Pro bị từ chối. `99-verify` kiểm số ảnh, file trên kho lưu trữ và kịch bản duyệt ảnh — các kiểm tra này đều qua. Seed theo địa giới mới đã được develop sửa (`4e2663e`, merge `5f2ba17`). **Còn lỗi có sẵn trên `develop` (không thuộc plan 20):** `99-verify` báo lệch đối soát tài chính tháng này (OWNER_EARNING_TOTAL kỳ vọng 3.185.000, thực tế 2.965.000), nên `db:reset` vẫn dừng ở bước kiểm tra cuối; đã xác nhận lỗi giống hệt trên `origin/develop`. `docs/testing/demo-accounts.md` đã cập nhật. |
| U1 | ✅ Xong (2026-12-03) | `75e2210` | Người dùng chọn để lỗi đối soát tài chính cho người phụ trách. Hero gọn + thanh tìm kiếm cũ (`CourtSearchFilters`, giữ nguyên) nổi trên mép hero; lọc nhanh 6 tiện ích (`ToggleGroup` nhiều lựa chọn, một hàng cuộn ngang trên điện thoại) và sắp xếp lưu trên URL (`amenities`, `sort`); chuyển lưới/danh sách nhớ bằng `localStorage` có `try/catch`; `FacilityCard` mới (ảnh bìa hoặc hình sân vẽ, "Còn trống N/M sân", tối đa 3 tiện ích + "+N", giá, "Xem chi tiết" và "Đặt sân" → `/facilities/:id?date=…#dat-san`). Thẻ không còn liệt kê link từng sân (chọn sân chuyển sang trang cơ sở U2–U3). Xóa `FacilityResultCard`. **Sửa theo góp ý người dùng (`cc72d5e`):** bấm cả thẻ là vào trang chi tiết (link tên cơ sở phủ toàn thẻ), bỏ nút "Xem chi tiết", chỉ giữ "Đặt sân" (mở thẳng khung đặt sân nhanh). Test: `court-search-ui.spec.ts` 24/24 (thêm lọc nhanh, sắp xếp, lưới/danh sách); 50 test đặt sân qua. **Chưa chạy:** 2 spec backend thật (`court-owner-flow`, `demo-owner-admin-onboarding`, đã cập nhật chọn ảnh + thẻ mới) vì backend dev đang chiếm cổng 3000 — chạy ở U4. |
| U2 | ✅ Xong (2026-12-03) | `33d686f` | Hero (đường dẫn, nhãn CƠ SỞ, mô tả, địa chỉ, giờ mở cửa, hotline `tel:`) + `FacilityGallery` (ảnh bìa, 3 ảnh nhỏ, ô "+N ảnh"; trên điện thoại ảnh lên đầu) + `ImageLightbox` dùng chung (←/→, "2 / 5", trả focus về ảnh vừa mở, mở ảnh gốc). `FacilityAnchorNav` (link `#…`, `IntersectionObserver`, `aria-current`). `FacilityCourtCard` + `CourtNumberArt` (hình sân đánh số), trạng thái theo ngày bằng `courtDayStatus` (Đang trống / Sắp kín / Đang có người / Kín lịch / Bảo trì / Tạm ngưng), thảm, tiêu chuẩn, khoảng giá, "Xem lịch & đặt" → `/courts/:id?date=` (U3 sẽ đổi sang chọn sân trong Đặt sân nhanh). Khối Tiện ích, Quy định, Vị trí (Google Maps); cột bên Giờ hoạt động (Đang mở cửa theo giờ VN) và Bảng giá tham khảo. Dữ liệu qua TanStack Query (`useFacilityDetail`, `useFacilityAvailability` làm mới mỗi 30 s). Test: `booking-date-facility-ui.spec.ts` 7/7 (gallery/lightbox, trạng thái sân, khối thông tin, trạng thái rỗng/lỗi); 44 test đặt sân qua; đã xem ảnh chụp 1280/390 px. |
| U3 | ✅ Xong (2026-12-03) | `033957c` | `FacilityScheduleStrip` có các mốc biên thật (kể cả phút lẻ), ô Trống/Đã đặt/Khóa và trạng thái bảo trì/tạm ngưng/đã qua/không mở bán. `QuickBookPanel` + `useQuickBook` (RHF + Zod): ngày dùng chung, thời lượng, giờ từ khoảng trống thật, sân đủ cả khung, giá qua nhiều đoạn; kiểm lại khi polling/giờ bắt đầu đã qua, chặn khi lịch lỗi. Cột bên desktop, thanh đặt trên điện thoại nằm trên điều hướng (chừa nút chat), sheet mở từ `#dat-san`, trả focus, giữ lựa chọn. Link tìm kiếm giữ `date/from/to/matchId`; nút sân chọn trong form; checkout cũ, không tạo hold ở trang cơ sở. Bổ sung lọc Tất cả/Đang trống và ảnh bìa nhỏ trên lịch một sân (§4.3). Test mới `facility-quick-book-ui.spec.ts` 10/10 (390/1024/1280/1440, giá, điều hướng, lỗi/retry, poll, hết giờ); typecheck/check:ui qua. |
| U4 | ✅ Xong kiểm thử, còn lỗi seed đã biết (2026-12-03) | `033957c` | Build (gồm typecheck), lint/check:ui và verify:migrations qua (lint còn cảnh báo; build có cảnh báo chunk lớn). Toàn bộ UI **595 test** qua sau chạy lại nhóm trang sân **41/41**: một ca 1024 px mất lựa chọn trong lúc HMR khi sửa form; bản cuối chạy ổn định. Sửa mock availability trong `court-search-ui` và kiểm H1 sau khi mở thẻ. Backend **125 file, 1267 test** đã chạy: còn **1 lỗi seed có sẵn** (đối soát tháng lệch 220.000đ); `tournament-migration` timeout ở lượt chung, **3/3 qua khi chạy riêng trên DB tạm**. E2E nightly phần ngoài `*-ui` **99 test** qua sau sửa fixture tạo cơ sở thứ hai từ JSON sang multipart: lượt chung 98/99, chạy lại 2 spec chủ sân **3/3** (kể cả đặt nhanh → checkout không POST booking, đổi ảnh chỉ hiện sau duyệt). Tournament live **1/1**. Smoke dev thật 1280/390, reduced motion, sheet/focus, không tràn ngang, không tạo booking. Server test riêng 3198/5198, tournament 3193/5193; giữ backend dev. Đã cập nhật tài liệu và bàn giao; kết quả tạm dưới `/tmp/plan20-*`, harness ở `.local-artifacts/plan20/`, không đưa vào Git. |

---

## 6. Tiêu chí nghiệm thu

- Không thể tạo cơ sở (chủ sân hay Admin) với dưới 3 hoặc trên 10 ảnh; lỗi hiện đúng tại trường ảnh.
- Đổi ảnh sau duyệt tạo đúng một đề xuất chờ; người chơi chỉ thấy ảnh mới sau khi Admin duyệt; từ chối giữ ảnh cũ và chủ sân thấy lý do.
- Tiện ích/quy định sửa xong hiển thị ngay; lọc tiện ích ở `/courts` đúng ("có đủ tất cả").
- Seed mới: 59 cơ sở đều có 3–5 ảnh và tiện ích; có kịch bản duyệt ảnh cho demo.
- `/courts` và `/facilities/:id` đúng bố cục mục 4, không số liệu bịa; không cuộn ngang ở 390/1024/1280/1440 px; dùng được bằng bàn phím; reduced motion tắt hiệu ứng.
- Đặt sân nhanh dẫn vào đúng checkout hiện có với tham số đúng (kể cả `matchId`).
- `npx tsc -b`, `npm run lint` (oxlint + check:ui), vitest backend, toàn bộ UI suite và E2E nightly cục bộ đều qua (ghi rõ test chập chờn nếu có, kèm lần chạy lại).
- Không thêm thư viện mới vào `package.json` (frontend và backend).

---

## 7. Tài liệu cần cập nhật

- `docs/architecture/database-schema.md` — `facility_images`, cột mới, `kind IMAGE_CHANGE`.
- `docs/features/court-owner/{prd,tech-design,tasks}.md` — bắt buộc ảnh, đổi ảnh có duyệt, tiện ích/quy định.
- `docs/features/admin/court-management/*` — tạo cơ sở có ảnh, duyệt `IMAGE_CHANGE`.
- `docs/features/booking/player-booking/{prd,tech-design}.md` — API tìm kiếm/chi tiết mở rộng, `availability` theo cơ sở, Đặt sân nhanh.
- `docs/architecture/frontend.md` — mục mới "Trang sân (đợt 2)": bố cục, component, quy tắc gallery/lightbox, danh mục tiện ích.
- `docs/testing/demo-accounts.md`, `docs/plans/migration-slot-log.md`.

---

## 8. Rủi ro và lưu ý

| Rủi ro | Cách xử lý |
|---|---|
| Request tạo cơ sở lớn (tới ~50 MB) bị proxy chặn khi deploy | Ghi chú cấu hình `client_max_body_size` cho route owner/admin; frontend báo tổng dung lượng trước khi gửi |
| Nhiều ảnh riêng tư trên một trang (mỗi ảnh một request có phiên) | Dùng bản thu nhỏ, `loading="lazy"`, header cache `private, max-age` cho media ảnh cơ sở |
| Ảnh seed: giấy phép và dung lượng repo | Chỉ Unsplash/Pexels License, `ATTRIBUTION.md`; thu nhỏ trước khi commit, tổng < 6 MB |
| Đổi `POST /owner/facilities` sang multipart làm hỏng client/test cũ | Cập nhật đồng thời FE + test; không giữ đường JSON song song |
| Migration trên schema dùng chung | Theo `migration-slot-log.md`, teammate review PR trước merge |
| Dữ liệu thật ngoài seed không có ảnh (sau này) | UI luôn có ảnh minh họa dự phòng; chủ sân thấy nhắc bổ sung |
| Quy tắc "đợt UI không đổi logic" | Kế hoạch này là tính năng được yêu cầu; ghi rõ trong PR và lịch sử tài liệu |


## 9. Rà soát nguồn dữ liệu và tối giản trang tìm sân (2026-12-03)

Theo góp ý mới, bố cục hiện tại ở §4.1 thay cho hero và dải lọc nhanh của U1 ban đầu. Không thay dữ liệu DB, API, pricing hay quyền.

- Luồng runtime là `useCourtSearch` → `bookingService` → API → repository/DB, không dùng fixture/mock để dựng kết quả. `facilities.amenities` có CHECK theo 10 mã; frontend chỉ giữ nhãn/icon và danh mục chọn.
- Kiểm tra DB dev thực tế: 59 cơ sở (54 `GOOGLE_PLACES_IMPORT`, 5 dòng nguồn NULL khớp bộ demo), 57 ACTIVE. Cả 59 danh sách tiện ích đang rỗng. Đối chiếu 57 kết quả API với DB không có sai khác; lọc PARKING trả 0, bỏ lọc trả 57. Đây là snapshot lúc kiểm tra, không phải số cố định trong UI.
- **Không đồng nhất DB với dữ liệu thực tế đã xác minh:** nguồn nhập là `seed/data/badminton-places.json`, không gọi Google trực tiếp lúc mở trang. `seed/lib/google-places.ts` tự tạo 4 sân/cơ sở và giá minh họa 80.000/120.000đ (khung dự phòng 90.000đ). Bộ 5 cơ sở ở `seed/data/facilities.ts` là demo. Script F6 còn có cơ chế gán ảnh Pexels, tiện ích và quy định minh họa. Chưa có xác nhận mới để thay seed hay dữ liệu DB hiện hữu; không mô tả các trường minh họa là thông tin đã được chủ sân xác nhận.

Kiểm tra sau chỉnh sửa tối giản: build/typecheck và lint/check:ui qua (các cảnh báo hiện có vẫn còn); **45/45 UI** trong 3 spec trang sân qua, **9/9 API/catalogue** qua, gồm trường hợp amenities rỗng không được suy đoán. Đã xem giao diện bằng dữ liệu dev thật ở 1280/390, không tràn ngang; hành vi lọc thật 0 → 57 khi xóa lọc đúng DB. Ảnh/log ở `/tmp/courts-compact-*`. Đây là kiểm tra theo phạm vi thay đổi, không phải một lượt chạy lại toàn bộ suite U4. Code đã commit ở `033957c`; tài liệu theo commit riêng, chưa push.
