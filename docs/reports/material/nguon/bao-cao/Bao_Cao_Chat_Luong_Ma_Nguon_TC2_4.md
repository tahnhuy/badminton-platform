## 1. Kết quả chất lượng mã

### 1.1. Công cụ và phạm vi đánh giá

| Công cụ | Phiên bản | Phạm vi |
|---|---|---|
| ESLint / SonarJS | 9.39.5 / 4.2.3 | 935 tệp TS/TSX trong backend/frontend; recommended profile, ngưỡng cognitive complexity 15. |
| Oxlint | 1.97.0 | Backend và frontend theo cấu hình lint tương ứng. |
| jscpd | 4.0.5 | Mã TS/TSX backend/frontend; đoạn trùng tối thiểu 5 dòng và 50 token. |
| Gitleaks | 8.30.1 | Lịch sử HEAD và các tệp được Git theo dõi. |
| TypeScript | Backend 7.0.2; frontend 6.0.3 | Kiểm tra kiểu và build từng thành phần. |

Phân tích SonarJS và jscpd không bao gồm dependency, build output, tệp kiểm thử và migration; vẫn bao gồm seed, script và helper trong source. Lint có bao gồm tệp kiểm thử.

### 1.2. Phân tích tĩnh SonarJS

| Severity | Số issue |
|---|---:|
| Blocker | **0** |
| Critical | **0** |
| Major | 444 |
| Minor | 579 |
| **Tổng** | **1.023** |
| Lỗi parser | **0** |


### 1.3. Lint và giao diện

| Kiểm tra | Lỗi | Cảnh báo | Kết quả |
|---|---:|---:|---|
| Backend Oxlint 1.97.0 | 0 | 0 | Đạt. |
| Frontend Oxlint 1.97.0 | 0 | 99 | Đạt ngưỡng 0 lỗi lint. |
| UI guard | — | — | Đạt trên 378 tệp UI; còn 1 stylesheet legacy. |

| Nhóm cảnh báo frontend, Oxlint 1.97.0 | Số lượng |
|---|---:|
| `react(set-state-in-effect)` | 61 |
| `react-hooks(exhaustive-deps)` | 11 |
| `react(only-export-components)` | 7 |
| `react(purity)` | 7 |
| `eslint(no-useless-escape)` | 4 |
| `react(incompatible-library)` | 3 |
| `react(immutability)` | 3 |
| `react(preserve-manual-memoization)` | 3 |
| **Tổng** | **99** |

### 1.4. Mã trùng lặp

| Chỉ số jscpd | Kết quả |
|---|---:|
| Tổng dòng theo công cụ | 107.258 |
| Đoạn trùng lặp | 246 |
| Dòng trùng lặp | 2.847 |
| **Tỷ lệ dòng trùng lặp** | **2,65%** |
| Tỷ lệ token trùng lặp | 2,22% |

**Đạt ngưỡng mã trùng lặp ≤3%.**

## 2. Quét secret và cấu hình môi trường

| Phạm vi Gitleaks | Phát hiện thô | Kết quả |
|---|---:|---|
| Lịch sử HEAD, cấu hình repository | 0 | Không phát hiện secret. |
| Lịch sử HEAD, không áp dụng ngoại lệ ignore | 0 | Không phát hiện secret. |
| Các tệp Git theo dõi | 5 | 5 cảnh báo giả; 0 secret thật được xác nhận. |

Năm phát hiện được phân loại như sau:

| Vị trí | Vai trò dữ liệu | Phân loại |
|---|---|---|
| `backend/.env.example:61` | Regex khớp biến mẫu rỗng và tên biến kế tiếp. | Không chứa giá trị khóa được cung cấp. |
| `frontend/e2e/admin-users-ui.spec.ts:13` | Mật khẩu giả trong response mock. | Fixture kiểm thử. |
| `backend/src/__tests__/wallet-top-up.test.ts:138` | Idempotency key cố định. | Định danh yêu cầu kiểm thử. |
| `backend/src/__tests__/social-step1-migrations.test.ts:175` | Storage key cố định. | Fixture migration. |
| `docs/architecture/frontend.md:75` | Figma file identifier. | Định danh tài liệu, không phải access token. |

Cấu hình ứng dụng được tách qua biến môi trường tại `backend/src/shared/config/env.ts`; có `.env.example` ở root, backend và frontend. Kết quả quét bao phủ lịch sử HEAD và tệp Git theo dõi, không bao gồm máy chủ, tệp bị ignore hoặc mọi remote ref.

## 3. Quản lý Git và coding convention

### 3.1. Tần suất commit


| Tuần quan sát | Thời gian | Số commit |
|---|---|---:|
| 1 | 13/09–19/09/2026 | 14 |
| 2 | 20/09–26/09/2026 | 6 |
| 3 | 27/09–03/10/2026 | 10 |
| 4 | 04/10–10/10/2026 | 13 |
| 5 | 11/10–17/10/2026 | 5 |
| 6 | 18/10–24/10/2026 | 10 |
| 7 | 25/10–31/10/2026 | 6 |
| 8 | 01/11–07/11/2026 | 28 |
| 9 | 08/11–14/11/2026 | 1 |
| 10 | 15/11–21/11/2026 | 82 |
| 11 | 22/11–28/11/2026 | 104 |
| 12 | 29/11–05/12/2026 | 20 |
| 13 | 06/12–12/12/2026 | 26 |

Có commit ở 13/13 tuần hoàn tất, tương đương 100%. Khoảng tuần bắt đầu 13/12 có 28 commit tại SHA đối chiếu; không đưa tuần chưa kết thúc vào mẫu số 13 tuần. Phạm vi này chưa tự đồng nhất với lịch kỳ đồ án chính thức.

### 3.2. PR và review — toàn repository và riêng `main`

Review hợp lệ gồm `APPROVED`, `CHANGES_REQUESTED` hoặc `COMMENTED` của người khác tác giả, gửi trước thời điểm merge; không tính tự review, yêu cầu review chưa phản hồi hay review sau merge.

| Phạm vi | PR merged | PR có review hợp lệ | PR chưa có review hợp lệ | Tỷ lệ theo số PR |
|---|---:|---:|---:|---:|
| Toàn repository | 69 | 6 | 63 | **8,70%** |
| Chỉ PR có base `main` | 26 | 6 | 20 | **23,08%** |

Các [PR đã merge vào `main`](https://github.com/tahnhuy/badminton-platform/pulls?q=is%3Apr+is%3Amerged+base%3Amain): #1–#13, #16, #25, #35, #37, #44, #51, #54, #55, #59, #69, #72, #75, #77.

| PR có review trước merge | Tác giả | Người review | Nhánh đích |
|---|---|---|---|
| [#44](https://github.com/tahnhuy/badminton-platform/pull/44) | tahnhuy | taidangdev | main |
| [#59](https://github.com/tahnhuy/badminton-platform/pull/59) | taidangdev | tahnhuy | main |
| [#69](https://github.com/tahnhuy/badminton-platform/pull/69) | taidangdev | tahnhuy | main |
| [#72](https://github.com/tahnhuy/badminton-platform/pull/72) | taidangdev | tahnhuy | main |
| [#75](https://github.com/tahnhuy/badminton-platform/pull/75) | tahnhuy | taidangdev | main |
| [#77](https://github.com/tahnhuy/badminton-platform/pull/77) | taidangdev | tahnhuy | main |

[Danh mục PR/review](<../chat-luong/pr-review-register.csv>) có cột `base_branch`: `main` là thành viên của tập PR vào main đã xác minh; `not_main` chỉ xác nhận không thuộc tập này, không suy đoán tên nhánh đích khác.

### 3.3. Convention và thông điệp commit

**Quy ước mã nguồn được công bố**

| Nội dung | Quy ước |
|---|---|
| Tên biến, hàm, phương thức và thuộc tính | Dùng `camelCase`; tên thể hiện ý nghĩa nghiệp vụ, hạn chế viết tắt và tên chung chung. |
| Component, class, type và interface | Dùng `PascalCase`, ví dụ `BookingSummary`, `BookingSummaryProps`. |
| Hook và hàm xử lý sự kiện | Hook bắt đầu bằng `use`, ví dụ `useBookingAvailability`; hàm xử lý sự kiện dùng tên như `handleSubmit`, `onBookingCancelled`. |
| Hằng số | Dùng `UPPER_SNAKE_CASE` cho hằng số thực sự và khóa cấu hình bất biến. |
| Tệp và thư mục | Dùng `kebab-case` cho thư mục feature và tên nhiều từ, trừ trường hợp framework hoặc quy ước thành phần yêu cầu cách đặt tên khác. |
| Kích thước mã | Một tệp không quá 1.000 dòng; một hàm không quá 50 dòng. Đây là giới hạn convention, chưa có kết quả kiểm tra toàn bộ trong phạm vi báo cáo này. |
| Phân lớp backend | `routes` ánh xạ request; `controllers` xử lý đầu vào/đầu ra HTTP; `services` điều phối nghiệp vụ, phân quyền và transaction; `repositories` phụ trách truy vấn và lưu trữ dữ liệu. Mỗi lớp được chia tiếp theo capability. |
| Hợp đồng và validation | Interface liên mô-đun được đặt tại `contracts`; Zod schema đặt tại `validation`; xác thực, xử lý lỗi và cấu hình thuộc vùng dùng chung. |
| Tổ chức frontend | Mã nghiệp vụ giao diện được nhóm theo feature; route và provider cấp ứng dụng thuộc `app`; component, hook và tiện ích dùng chung có phạm vi trách nhiệm rõ. Tách API client khỏi component trình bày. |
| API | Tiền tố `/api/v1/`; đường dẫn dùng danh từ số nhiều và `kebab-case`, ví dụ `/api/v1/matchmaking-requests`; dùng HTTP method đúng chức năng và mã lỗi ứng dụng ổn định. |
| Database | Cột, constraint, index và định danh migration dùng `snake_case`; thay đổi schema qua migration; truy vấn có tham số và giữ ràng buộc toàn vẹn dữ liệu. |
| Bảo mật và cấu hình | Cấu hình đọc qua biến môi trường tại đầu mối tập trung; không đưa secret, stack trace hoặc chi tiết SQL vào phản hồi API; kiểm tra quyền tại ranh giới không thể bỏ qua. |
| Kiểm thử | Tên test mô tả hành vi và kết quả mong đợi; dữ liệu kiểm thử được cô lập. Dùng Vitest/Supertest cho unit, integration và API; Playwright cho luồng người dùng chính. |

**Quy ước thông điệp commit và Pull Request**

| Nội dung | Quy ước |
|---|---|
| Phạm vi commit | Mỗi commit gồm một nhóm thay đổi nhỏ, có mục đích thống nhất; tránh trộn thay đổi nghiệp vụ với định dạng hoặc refactor không liên quan. |
| Tiêu đề commit | Dùng động từ thể hiện hành động và nêu thay đổi cụ thể; có thể bổ sung loại thay đổi và phạm vi. Ví dụ: `fix(booking): prevent duplicate confirmation`. |
| Nhánh | Tên ngắn, thể hiện feature hoặc lỗi đang xử lý, ví dụ `feature/booking-availability`, `fix/payment-idempotency`. |
| Mô tả PR | Nêu phạm vi, hành vi thay đổi, ảnh hưởng tới schema/cấu hình và kết quả kiểm chứng. |
| Review | Thay đổi kiến trúc chung, schema, convention, phạm vi hoặc quyết định đã xác nhận cần PR được thành viên còn lại review trước merge. |


## 4. Tài liệu kỹ thuật cho người tiếp nhận và kế hoạch xử lý nợ kỹ thuật

### 4.1. Tổng quan tiếp nhận — README

README cung cấp phần giới thiệu sản phẩm, chức năng, công nghệ, cấu trúc mã nguồn, yêu cầu môi trường, hướng dẫn cài đặt, cấu hình, chạy ứng dụng, kiểm thử và triển khai. Nội dung chính phục vụ tiếp nhận gồm:

| Nội dung | Thông tin bàn giao |
|---|---|
| Mục đích hệ thống | Nền tảng hỗ trợ đặt sân, tìm bạn chơi và tổ chức giải cầu lông; có cộng đồng, nhắn tin, ví và quản trị. |
| Vai trò | Player, Court Owner và Admin. Organizer là quyền theo từng giải đấu do Player tạo. |
| Công nghệ | TypeScript; React 19/Vite 8; Node.js/Express 5; PostgreSQL 16; Drizzle ORM; REST API và WebSocket. |
| Cấu trúc backend | Routes, controllers, services và repositories; schema/migration trong `db`; middleware và tác vụ nền được tách riêng. |
| Cấu trúc frontend | `app` tổ chức ứng dụng; `features` chứa giao diện theo phân hệ; `components` và `shared` chứa thành phần dùng chung. |
| Cấu hình | Biến môi trường tách khỏi mã nguồn; có mẫu cấu hình cho database, backend và frontend. |
| Kiểm thử | Vitest/Supertest cho backend; Playwright cho luồng người dùng; database kiểm thử tách khỏi database ứng dụng. |
| Vận hành | Có hướng dẫn triển khai Debian 12, Nginx/HTTPS, GitHub Actions, sao lưu và quản lý dữ liệu upload. |

### 4.2. Hướng dẫn cài đặt và khởi chạy

**Yêu cầu môi trường:** Git, npm, Node.js `^20.19.0` hoặc `>=22.12.0`, Docker và Docker Compose. Chức năng xử lý video cần FFmpeg/FFprobe; kiểm thử E2E mặc định cần Google Chrome.

**Bước 1 — Lấy mã nguồn và cài thư viện**

```bash
git clone https://github.com/tahnhuy/badminton-platform.git
cd badminton-platform
npm ci
npm ci --prefix backend
npm ci --prefix frontend
```

**Bước 2 — Thiết lập cấu hình cho môi trường mới**

```bash
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
mkdir -p private-uploads
realpath private-uploads
```

| Cấu hình | Yêu cầu |
|---|---|
| PostgreSQL | Đặt tài khoản, mật khẩu, tên database và cổng trong cấu hình gốc; `DATABASE_URL` và `DIRECT_URL` của backend phải khớp các giá trị này. Cổng host mặc định là `5433`. |
| `PRIVATE_UPLOADS_DIR` | Đường dẫn tuyệt đối đến thư mục media riêng tư; thư mục phải tồn tại, có quyền ghi và nằm ngoài `backend/uploads`. |
| `PASSWORD_PEPPER` | Thay giá trị mẫu bằng chuỗi base64 giải mã được ít nhất 32 byte; giữ ổn định sau khi đã tạo tài khoản. |
| Địa chỉ ứng dụng | Backend mặc định cổng `3000`, frontend cổng `5173`; `APP_PUBLIC_URL` khớp địa chỉ frontend. |
| Tích hợp ngoài | Cấu hình email, SePay và các secret tương ứng khi sử dụng; môi trường triển khai cần giá trị thật phù hợp với dịch vụ. |

Chỉ sao chép mẫu khi thiết lập môi trường mới; môi trường đã có dữ liệu cần giữ nguyên cấu hình và secret hiện hành. Không đưa tệp cấu hình chứa secret vào Git.

**Bước 3 — Khởi tạo database và chạy ứng dụng**

```bash
docker compose up -d postgres
npm run db:migrate
npm run dev
```

Docker Compose chạy PostgreSQL; backend và frontend chạy bằng Node.js. Với database mới, còn trống và cần dữ liệu demo, có thể chạy `npm run db:seed` sau migration, trước khi khởi động ứng dụng.

| Thành phần | Địa chỉ phát triển mặc định |
|---|---|
| Frontend | `http://localhost:5173` |
| Backend | `http://localhost:3000` |
| Kiểm tra sức khỏe API | `http://localhost:3000/health` |

**Bước 4 — Build để triển khai**

```bash
npm run build --prefix backend
npm run build --prefix frontend
npm run start --prefix backend
```

Backend được biên dịch vào `backend/dist`; frontend vào `frontend/dist`. Web server phục vụ frontend và reverse proxy yêu cầu API/WebSocket đến backend. Khi nâng cấp môi trường có dữ liệu, sao lưu database và upload trước khi áp dụng migration; không chạy seed/reset trong luồng triển khai production.

### 4.3. Sơ đồ triển khai và trách nhiệm thành phần

```mermaid
flowchart LR
    Browser[Trình duyệt] --> Nginx[VPS iNET: Nginx + HTTPS]
    Nginx --> Frontend[Frontend React: tệp build]
    Nginx --> Backend[Backend Node.js / Express]
    Backend --> DB[(PostgreSQL nội bộ)]
    Backend --> Media[Kho media và upload]
    Actions[GitHub Actions] --> Artifact[Build artifact / Docker package]
    Actions --> Deploy[Triển khai qua SSH]
    Artifact --> Deploy
    Deploy --> Backend
    Deploy --> Frontend
```

| Thành phần | Trách nhiệm |
|---|---|
| Nginx và HTTPS | Tiếp nhận truy cập, phục vụ frontend và chuyển tiếp API/WebSocket. |
| Frontend | Hiển thị giao diện theo vai trò và gọi API nghiệp vụ. |
| Backend | Xác thực, phân quyền, xử lý nghiệp vụ, tác vụ nền và truy cập dữ liệu. |
| PostgreSQL | Lưu trữ dữ liệu, bảo đảm ràng buộc và tính toàn vẹn giao dịch. |
| Kho media | Lưu tệp upload; media riêng tư được truy cập qua kiểm soát quyền của backend. |
| GitHub Actions | Kiểm tra, build và triển khai qua SSH theo cấu hình workflow. |

Sơ đồ mô tả mô hình trong tài liệu triển khai. Phạm vi đánh giá này không bao gồm xác minh trực tiếp cấu hình máy chủ.

### 4.4. Danh mục nợ kỹ thuật và kế hoạch xử lý

| Mã | Hiện trạng | Kế hoạch/ưu tiên | Điều kiện đóng |
|---|---|---|---|
| TD-01 | **Đã đạt:** 0 Blocker/Critical. | Duy trì kiểm soát hồi quy chất lượng mã. | Không phát sinh Blocker/Critical. |
| TD-02 | **Mở:** chưa chứng minh ≥90% thay đổi qua PR có review. | Cao, trước chốt mức đạt: thống nhất mẫu số, lập ánh xạ thay đổi/PR/review không trùng; review trước merge cho thay đổi tiếp theo. | Có tỷ lệ theo thay đổi, phạm vi và dữ liệu truy vết rõ; không ghi review sau merge thành trước merge. |
| TD-03 | **Mở:** 99 cảnh báo frontend, 444 Major và 579 Minor SonarJS. | Trung bình: ưu tiên effects/dependencies/purity/immutability và tác động thực tế; xử lý theo module, không tắt rule hàng loạt. | Các issue xử lý hoặc giải trình; hồi quy phù hợp đạt. |
| TD-04 | **Mở:** 1 stylesheet legacy; chunk frontend lớn. | Trung bình: rà consumer/CSS, đo bundle và đánh giá chia chunk/lazy loading. | Có số đo trước/sau, giữ giao diện và hành vi. |
| TD-05 | **Mở:** conventions chưa khớp script lint backend. | Cao trước bàn giao: đồng bộ tài liệu qua PR được review. | Script và tài liệu nhất quán. |
| TD-06 | **Mở:** một số commit message chưa cụ thể. | Áp dụng cho thay đổi tiếp theo: nêu module và hành vi; review tiêu đề PR/commit. | Thông điệp mới rõ nghĩa; giữ nguyên lịch sử đã công bố. |
| TD-07 | **Mở:** chưa xác nhận cửa sổ tuần trùng lịch kỳ đồ án chính thức. | Trước chốt hồ sơ: đối chiếu lịch/sổ theo dõi; tính lại khi phạm vi khác. | Mẫu số tuần có căn cứ và tỷ lệ tái lập được. |
