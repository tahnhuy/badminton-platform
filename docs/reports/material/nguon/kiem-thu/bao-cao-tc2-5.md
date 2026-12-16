# BÁO CÁO HỒ SƠ KIỂM THỬ PHẦN MỀM

**Đề tài:** SmashPro — Nền tảng đặt sân, ghép kèo và tổ chức giải đấu cầu lông  
**Mã kho lưu trữ:** `tahnhuy/badminton-platform`  
**Tiêu chí đánh giá:** TC2.5 — Kiểm thử phần mềm (Đồ án môn học Công nghệ Phần mềm)  
**Nhóm thực hiện:** Nhóm phát triển dự án SmashPro  
**Ngày lập báo cáo:** 13/12/2026  
**Phiên bản chốt kiểm định:** Nhánh `main`, commit `c06f1a6ee1f55ffaf5b7661288189522a218af59` (`sha-c06f1a6`)  
**Lượt chạy CI/CD gần nhất trên `main`:** [GitHub Actions Run #32 — PASS 100% (11 phút 53 giây)](https://github.com/tahnhuy/badminton-platform/actions/runs/49080563629)  
**Môi trường triển khai thực tế:** <https://smashpro.cloud> (Health check: <https://smashpro.cloud/health/ready>)

---

## Tóm tắt điều hành

Trong quá trình phát triển và hoàn thiện hệ thống **SmashPro**, nhóm thực hiện đã xây dựng quy trình kiểm thử có hệ thống xuyên suốt từ giai đoạn phân tích đặc tả đến khi triển khai tự động trên môi trường thực tế. Hồ sơ này trình bày đầy đủ 05 nội dung cốt lõi của công tác kiểm thử phần mềm: **(1) Kế hoạch kiểm thử**, **(2) Bộ test case và ma trận truy vết yêu cầu (Acceptance Criteria)**, **(3) Mã nguồn kiểm thử tự động và kết quả thực thi trên CI**, **(4) Báo cáo độ phủ mã nguồn**, và **(5) Danh sách defect, vòng đời xử lý lỗi cùng kiểm thử hồi quy**.

Tính đến thời điểm chốt phiên bản ngày **13/12/2026**, kết quả kiểm thử của hệ thống đạt các chỉ số sau:

- **Chiến lược đa tầng:** Triển khai đầy đủ **05 nhóm kiểm thử** gồm Unit, Integration/Database, API, E2E/UI và Phi chức năng (bảo mật, xử lý đồng thời, độ trễ và hiệu năng).
- **Quy mô mã nguồn kiểm thử tự động:** **236 tệp mã nguồn kiểm thử**, bao gồm **148 tệp backend** (`backend/src/**/*.test.ts`) và **88 tệp frontend** (`frontend/e2e/**/*.spec.ts`).
- **Tỉ lệ tự động hóa & truy vết:** Bộ danh mục gồm **163 test case nghiệp vụ**, trong đó **135/154 ca trong phạm vi (87,66%)** đã được tự động hóa hoàn toàn, bao phủ **71 ca âm (negative)** và **44 ca biên (boundary)**; truy vết đạt **181/184 Acceptance Criteria hiện hành (98,37%)**.
- **Độ phủ mã nguồn cốt lõi:** Đạt **88,90% độ phủ dòng lệnh** (`5.663 / 6.370` dòng trên `116` tệp nguồn cốt lõi) và **74,24% độ phủ nhánh**, đồng thời vượt qua cổng chặn tự động `coverage-gate` (`≥ 70%`) trên CI.
- **Kết quả CI & quản lý lỗi:** **100% test pass** tại lượt chạy CI cuối cùng trên nhánh `main` (**Run #32**, commit `c06f1a6`) và **không còn tồn tại bất kỳ defect mức Critical hoặc Blocker nào**.

---

## 1. Kế hoạch kiểm thử (Test Plan)

Kế hoạch kiểm thử tổng thể được nhóm xây dựng tại [`docs/testing/ke-hoach-kiem-thu-tc2-5-muc-5.md`](<ke-hoach-kiem-thu-tc2-5-muc-5.md>) và chi tiết phân tầng tại [`test-levels-and-suites.md`](<test-levels-and-suites.md>).

### 1.1. Mục tiêu và phạm vi kiểm thử

Công tác kiểm thử nhằm đảm bảo toàn bộ nghiệp vụ trọng yếu của hệ thống vận hành chính xác, bảo toàn tính toàn vẹn dữ liệu trong các tình huống truy cập đồng thời và ngăn ngừa lỗi hồi quy khi tích hợp mã nguồn mới.

- **Phạm vi trong đồ án (In-Scope — 12 miền chức năng):**
  1. **Xác thực và phân quyền (`D01_AUTH`):** Đăng ký, đăng nhập bằng phiên máy chủ (`HttpOnly` cookie `sid`), bảo vệ CSRF (`X-CSRF-Token`), giới hạn tần suất (rate limit) và phân quyền theo vai trò (Player, Court Owner, Admin).
  2. **Hồ sơ người chơi (`D02_PROFILE`):** Cập nhật hồ sơ, khảo sát trình độ (`skill-survey-engine`), quản lý ảnh đại diện.
  3. **Cộng đồng (`D03_SOCIAL`):** Bảng tin, bài viết, tương tác và kiểm duyệt nội dung.
  4. **Ghép kèo và chia tiền sân (`D04_MATCHMAKING`):** Tạo kèo, tham gia/rời kèo, chủ kèo chủ động chốt trận, tính toán chia tiền sân (Split Bill).
  5. **Đặt sân thời gian thực (`D05_BOOKING`):** Tìm kiếm sân trống, giữ chỗ và đặt sân tức thời, chống đặt trùng khung giờ bằng khóa giao dịch và ràng buộc loại trừ của PostgreSQL, hủy và hoàn tiền.
  6. **Ví điện tử và thanh toán (`D06_WALLET`):** Nạp/rút, giao dịch thanh toán VNPay/MOCK, xử lý callback/webhook có tính lũy đẳng (idempotent).
  7. **Quản lý chủ sân (`D07_COURT_OWNER`):** Quản lý cơ sở, cụm sân, bảng giá, lịch hoạt động và thống kê doanh thu.
  8. **Tổ chức giải đấu (`D08_TOURNAMENT`):** Tạo giải, đăng ký vận động viên/đội, sinh nhánh đấu (`bracketGenerator`), sinh lịch thi đấu (`scheduleGenerator`), cập nhật tỷ số và xếp hạng.
  9. **Nhắn tin thời gian thực (`D09_MESSAGING`):** Nhắn tin 1-1 và nhóm qua WebSocket, gửi tệp đính kèm, đảm bảo độ trễ truyền tin `≤ 2.000 ms`.
  10. **Thông báo (`D11_NOTIFICATION`):** Phát và quản lý trạng thái thông báo hệ thống.
  11. **Quản trị hệ thống và tài chính (`D12_ADMIN`):** Bảng điều khiển quản trị, cấu hình hệ thống, đối soát tài chính và xuất báo cáo Excel.
- **Hạng mục tách riêng do xung đột phạm vi đặc tả:** Miền `D10_RATING` (`07` test case) được gắn trạng thái `CONFLICT` do tài liệu `PROJECT-BRIEF.md` xếp ngoài phạm vi MVP trong khi `metrics.md` vẫn còn nhắc tới. Nhóm giữ nguyên các ca này để đối chiếu nhưng không gộp vào mẫu số chính nhằm bảo đảm tính minh bạch số liệu.

### 1.2. Chiến lược kiểm thử đa tầng

Nhóm triển khai kiểm thử theo 05 nhóm tầng bổ trợ lẫn nhau:

| Nhóm / Tầng kiểm thử | Công cụ & Cấu hình | Mục tiêu kiểm chứng | Phạm vi áp dụng trong hệ thống |
|---|---|---|---|
| **1. Unit Test** | Vitest (`backend/vitest.unit.config.ts`) | Kiểm chứng các thuật toán và quy tắc thuần túy, chạy độc lập không phụ thuộc CSDL hay HTTP server | **20 tệp thuần** (`PURE_UNIT_TEST_PATHS`): sinh nhánh giải, xếp lịch, tính điểm, chữ ký VNPay, tính tiền chia bill, kiểm tra biên Zod, băm mật khẩu |
| **2. Integration / DB Test** | Vitest + PostgreSQL 16 thật (`backend/vitest.config.ts`) | Kiểm chứng tương tác service – repository – CSDL, toàn vẹn migration Drizzle, transaction và ràng buộc CSDL (`UNIQUE`, `EXCLUDE`, `FK`) | **128 tệp** backend integration/API/phi chức năng dưới `backend/src/__tests__/` |
| **3. API Test** | Supertest + Express App | Kiểm chứng hợp đồng REST `/api/v1/*`, mã trạng thái HTTP, cấu trúc JSON lỗi, phân trang (`page`/`limit`/`meta`), xác thực và phân quyền | Tích hợp cùng bộ backend test, chia chạy song song **04 shards** trên CI |
| **4. E2E / UI Test** | Playwright (`frontend/playwright*.config.ts`) | Kiểm chứng luồng người dùng đầu–cuối (trình duyệt → API → CSDL), giao diện responsive (320px/390px/1280px) và kiểm thử UI mock | **88 tệp `*.spec.ts`** trong `frontend/e2e/` chia theo 04 cấu hình (`sign-in`, `core`, `remaining`, `tournament`) |
| **5. Phi chức năng (Non-Functional)** | Vitest, Supertest, `npm audit`, Gitleaks, Oxlint | Kiểm chứng bảo mật (CSRF, rate limit, private media, quét lỗ hổng phụ thuộc, quét lộ bí mật), cạnh tranh đồng thời (2 người đặt cùng 1 sân), hiệu năng tìm kiếm và độ trễ chat | Chạy tự động trên CI (`security`, `lint-and-build`, `backend-test`) và các suite đo chuyên biệt |

### 1.3. Môi trường kiểm thử và tiêu chí vào/ra (Entry / Exit Criteria)

- **Cô lập môi trường:** Mọi bộ kiểm thử tích hợp chạy trên cơ sở dữ liệu kiểm thử riêng biệt (`badminton_test` trên PostgreSQL 16 cổng `5433` ở máy cục bộ và container `postgres:16-alpine` khởi tạo mới cho từng shard trên GitHub Actions), không ảnh hưởng dữ liệu phát triển hoặc production. Cổng thanh toán bên ngoài chạy chế độ giả lập (`MOCK/sandbox`) có kiểm chứng chữ ký.
- **Tiêu chí vào (Entry Criteria):** Mã nguồn biên dịch TypeScript sạch lỗi, vượt qua kiểm tra tĩnh (`oxlint`, ESLint, `check:ui`) và áp dụng thành công toàn bộ tệp migration SQL trên CSDL trắng.
- **Tiêu chí ra (Exit Criteria):**
  1. 100% các chặng kiểm thử trên CI (`security`, `lint-and-build`, `backend-test 1..4`, `coverage-gate`) đạt trạng thái thành công (`success`).
  2. Độ phủ dòng lệnh mô-đun cốt lõi tổng hợp đạt tối thiểu `70%` (khóa tự động bằng cờ `--min-lines 70`).
  3. Tỉ lệ tự động hóa test case nghiệp vụ đạt tối thiểu `70%` và truy vết đầy đủ về Acceptance Criteria.
  4. Không còn tồn tại defect mức `Critical` hoặc `Blocker` chưa được xử lý.

---

## 2. Bộ Test Case và Ma trận truy vết Acceptance Criteria (AC)

Nhóm quản lý danh mục test case nghiệp vụ tại một nguồn duy nhất là [`test-cases.csv`](<test-cases.csv>) (kèm phiên bản bảng tính [`test-case-tc2-5.xlsx`](<test-case-tc2-5.xlsx>)) và sổ đăng ký yêu cầu nghiệm thu tại [`acceptance-register.csv`](<acceptance-register.csv>). Mỗi test case đều ghi nhận đầy đủ các trường thông tin chuẩn: `case_id`, `domain`, `requirement_ref`, `ac_ref`, `business_rule_ref`, `title`, `test_level`, `test_type`, `case_type`, `priority`, `preconditions`, `test_data`, `input_or_steps`, `expected_result`, `scope_status`, `automation_status`, `test_file`, `test_title`, `execution_status`, `evidence`, `defect_id`.

Để tránh sai lệch thủ công, nhóm xây dựng kịch bản kiểm định [`validate-test-cases.cjs`](<../../../testing/validate-test-cases.cjs>) tự động rà soát tính duy nhất của mã ID, giá trị enum, ánh xạ sang `acceptance-register.csv`, sự tồn tại của tệp mã nguồn test và tính toán lại tỉ lệ tự động hóa.

### 2.1. Thống kê phân bổ 163 Test Case theo miền nghiệp vụ

| Miền chức năng (Domain) | Tổng | Trong phạm vi | Tự động hóa | Tỉ lệ | Ca dương | Ca âm | Ca biên |
|---|---:|---:|---:|---:|---:|---:|---:|
| `D01_AUTH` — Xác thực & phân quyền | 21 | 20 | 13 | 65,00% | 5 | 15 | 1 |
| `D02_PROFILE` — Hồ sơ & trình độ | 10 | 10 | 8 | 80,00% | 2 | 7 | 1 |
| `D03_SOCIAL` — Cộng đồng | 14 | 14 | 13 | 92,86% | 4 | 7 | 3 |
| `D04_MATCHMAKING` — Ghép kèo & Split Bill | 16 | 16 | 16 | 100,00% | 3 | 5 | 8 |
| `D05_BOOKING` — Đặt sân thời gian thực | 16 | 16 | 14 | 87,50% | 5 | 3 | 8 |
| `D06_WALLET` — Ví & thanh toán | 16 | 16 | 13 | 81,25% | 7 | 7 | 2 |
| `D07_COURT_OWNER` — Quản lý chủ sân | 9 | 9 | 8 | 88,89% | 3 | 3 | 3 |
| `D08_TOURNAMENT` — Giải đấu | 20 | 19 | 18 | 94,74% | 5 | 6 | 9 |
| `D09_MESSAGING` — Nhắn tin Realtime | 12 | 12 | 12 | 100,00% | 3 | 5 | 4 |
| `D11_NOTIFICATION` — Thông báo | 5 | 5 | 5 | 100,00% | 2 | 2 | 1 |
| `D12_ADMIN` — Quản trị & tài chính | 16 | 16 | 15 | 93,75% | 7 | 7 | 2 |
| `X_UAT` — Nghiệm thu người dùng | 1 | 1 | 0 | 0,00% | 1 | 0 | 0 |
| `D10_RATING` *(Ngoài mẫu số — `CONFLICT`)* | 7 | 0 | 0 | — | 1 | 4 | 2 |
| **TỔNG CỘNG** | **163** | **154** | **135** | **87,66%** | **48** | **71** | **44** |

Phân tích cơ cấu thiết kế test case cho thấy:
- **Tỉ lệ tự động hóa đạt 87,66%** (`135 / 154` ca trong phạm vi), vượt ngưỡng `70%` theo yêu cầu. Các miền trọng yếu có độ phức tạp cao như Ghép kèo (`D04_MATCHMAKING`), Nhắn tin (`D09_MESSAGING`) và Thông báo (`D11_NOTIFICATION`) đạt **100%**, Giải đấu (`D08_TOURNAMENT`) đạt **94,74%** và Quản trị (`D12_ADMIN`) đạt **93,75%**.
- **Độ sâu kiểm thử ca âm và ca biên:** Trong tổng số `163` test case, nhóm thiết kế **71 ca âm (43,56%)** nhằm kiểm tra từ chối truy cập trái phép, sai định dạng, vượt quyền, đặt trùng khung giờ, webhook sai chữ ký và **44 ca biên (26,99%)** nhằm kiểm tra giới hạn khung giờ, năm nhuận, số dư bằng 0, giới hạn số người chơi/đội giải đấu và phân trang. Tổng tỉ trọng ca âm và ca biên chiếm **70,55%**.

### 2.2. Kết quả truy vết Acceptance Criteria (AC)

Từ quá trình rà soát toàn bộ PRD, Tech Design và ma trận quy tắc nghiệp vụ, nhóm tổng hợp **206 dòng AC** trong [`acceptance-register.csv`](<acceptance-register.csv>) (chi tiết phương pháp truy vết xem tại [`traceability.md`](<traceability.md>)):

- **184 AC** ở trạng thái hiện hành trong phạm vi (`CURRENT / IN_SCOPE`), trong đó **181 / 184 AC (98,37%)** đã được ánh xạ trực tiếp tới test case.
- **03 AC hiện hành còn lại** là các điều kiện kiểm định tổng hợp mức hệ thống (meta-check) đã có giải trình rõ tại [`test-case-gaps.md`](<test-case-gaps.md>): `AC-SRC-127` (áp sạch toàn bộ migration SQL — đã chạy tự động trong bước `Verify Migrations` trên CI), `AC-SRC-128` (rà soát phủ mã lỗi) và `AC-SRC-129` (điều kiện tổng hợp kỹ thuật §16).
- **22 dòng AC còn lại** được phân loại tách biệt gồm `15` mục `CONFLICT` (Rating), `04` mục `SUPERSEDED` (quyết định cũ đã bị thay thế), `01` mục `UNRESOLVED`, `01` mục `SUPERSEDED / CONFLICT` và `01` mục `OUT_OF_SCOPE`.

---

## 3. Mã nguồn kiểm thử tự động và Kết quả thực thi

### 3.1. Tổ chức mã nguồn kiểm thử tự động

Toàn bộ mã nguồn kiểm thử được duy trì trực tiếp trong kho lưu trữ cùng mã nguồn sản phẩm:

| Thành phần | Đường dẫn mã nguồn | Số lượng tệp | Câu lệnh thực thi |
|---|---|---:|---|
| **Backend — Pure Unit Suites** | `backend/src/__tests__/unit-suite-paths.ts` (danh mục dùng chung gồm 20 tệp thuần không dùng CSDL) | **20 tệp** | `npm run test:unit --prefix backend` |
| **Backend — Integration, API & Non-Functional** | `backend/src/__tests__/**/*.test.ts` (đặt sân đồng thời, bảo mật phụ thuộc, độ trễ WebSocket, thanh toán, RBAC, migration...) | **128 tệp** | `npm run test:coverage --prefix backend` |
| **Frontend — Playwright E2E & UI** | `frontend/e2e/**/*.spec.ts` (UI mock, luồng cốt lõi với backend thật, giải đấu live, kiểm tra responsive) | **88 tệp** | `npm run test:e2e --prefix frontend` |
| **Tổng cộng** | `backend/src/**/*.test.ts` + `frontend/e2e/**/*.spec.ts` | **236 tệp** | Tự động điều phối qua `.github/workflows/ci.yml` |

### 3.2. Kết quả thực thi trên lượt chạy CI cuối cùng (Run #32 — 13/12/2026)

Trên nhánh phát hành chính `main` (commit `c06f1a6`), pipeline GitHub Actions (**Run #32**, <https://github.com/tahnhuy/badminton-platform/actions/runs/49080563629>) đã thực thi toàn bộ các chặng kiểm định và **đạt 100% PASS** trong tổng thời gian **11 phút 53 giây** (`2026-12-13 07:12:16 UTC → 07:24:09 UTC`):

| Chặng / Job trên CI | Trạng thái | Thời lượng | Nội dung kiểm chứng |
|---|---|---|---|
| `security` | **PASS (`success`)** | 16 giây | Quét lộ bí mật lịch sử Git (`gitleaks`) và kiểm định lỗ hổng phụ thuộc (`scripts/check-security-audit.mjs`) |
| `lint-and-build` | **PASS (`success`)** | 43 giây | Kiểm tra cú pháp script vận hành, `oxlint` backend, ESLint + `check:ui` frontend, biên dịch TypeScript, xác minh migration |
| `backend-test (1/4)` | **PASS (`success`)** | 6 phút 15 giây | Thực thi Vitest Shard 1/4 trên PostgreSQL 16 sạch và ghi nhận bản đồ V8 coverage |
| `backend-test (2/4)` | **PASS (`success`)** | 7 phút 28 giây | Thực thi Vitest Shard 2/4 trên PostgreSQL 16 sạch và ghi nhận bản đồ V8 coverage |
| `backend-test (3/4)` | **PASS (`success`)** | 5 phút 29 giây | Thực thi Vitest Shard 3/4 trên PostgreSQL 16 sạch và ghi nhận bản đồ V8 coverage |
| `backend-test (4/4)` | **PASS (`success`)** | 7 phút 28 giây | Thực thi Vitest Shard 4/4 trên PostgreSQL 16 sạch và ghi nhận bản đồ V8 coverage |
| `coverage-gate` | **PASS (`success`)** | 22 giây | Hợp nhất coverage 4 shards (`backend/scripts/merge-coverage.mjs --min-lines 70`) và lưu artifact `backend-coverage` |
| `docker-package` | **PASS (`success`)** | 2 phút 25 giây | Đóng gói Multi-stage Docker image và đẩy lên GHCR |
| `Deploy to iNET` | **PASS (`success`)** | 28 giây | Triển khai nguyên tử lên máy chủ production và kiểm tra `GET /health/ready` trả về `HTTP 200` |
| `notify-discord` | **PASS (`success`)** | 12 giây | Gửi thông báo trạng thái và thời lượng pipeline tới kênh giám sát Discord |

### 3.3. Kết quả kiểm thử bổ trợ (Unit độc lập, Playwright E2E/UI và Phi chức năng)

Bên cạnh lượt chạy CI chính, nhóm đã thực thi và lưu trữ kết quả chi tiết các bộ kiểm thử chuyên biệt:

| Bộ kiểm thử | Kết quả thực đo | Ghi chú phạm vi & bằng chứng |
|---|---|---|
| **Unit độc lập (không CSDL)** | **232 / 232 PASS** (`0 fail`) | Chạy tách biệt hoàn toàn với CSDL qua `vitest.unit.config.ts` |
| **Playwright Frontend toàn diện (4 cấu hình)** | **618 / 618 PASS** (`0 fail/skip/flaky`) | Gồm UI mock (`519/519`), Core backend thật (`15/15`), Remaining (`83/83`) và Tournament live (`1/1`) ở đợt kiểm định local ngày 28/11; lượt `E2E Nightly` xanh trên `main` gần nhất là Run #23 (05/12/2026). Workflow `e2e-nightly.yml` được chủ động tắt chạy định kỳ từ 13/12 để tối ưu thời gian CI/CD chính `≤ 15 phút`, mã nguồn `88` spec vẫn duy trì chạy on-demand |
| **Độ trễ nhắn tin Realtime (WebSocket)** | **10 / 10 mẫu PASS**; cao nhất **20,33 ms** | Đạt yêu cầu `≤ 2.000 ms` đo thực tế từ HTTP gửi tin đến WebSocket phía người nhận |
| **Hiệu năng cơ sở Search & Availability** | **50 mẫu/endpoint**, concurrency 5, **0 lỗi** | `p95` tìm kiếm sân đạt **20,23 ms**, `p95` kiểm tra khung giờ trống đạt **16,82 ms** |
| **Cạnh tranh đặt sân đồng thời** | **PASS** (2 Player gọi đồng thời) | Xác nhận đúng 1 giao dịch nhận `201 Created`, giao dịch còn lại nhận `409 Conflict` (`BOOKING_SLOT_UNAVAILABLE`) và chỉ có duy nhất 1 bản ghi giữ chỗ trong CSDL |

---

## 4. Báo cáo độ phủ mã nguồn (Code Coverage Report)

### 4.1. Cấu hình đo và cơ chế cổng chặn tự động

Độ phủ mã nguồn được cấu hình tập trung tại `backend/vitest.config.ts` sử dụng bộ đo `@vitest/coverage-v8`, bao quát toàn bộ các lớp `services`, `repositories`, `controllers`, `routes`, `validation` và security middleware thuộc các mô-đun cốt lõi (bao gồm cả các tệp chưa được import trong lúc chạy test để bảo đảm mẫu số trung thực).

Trên pipeline CI, 04 shard kiểm thử xuất dữ liệu coverage độc lập và chuyển sang job `coverage-gate`. Kịch bản `backend/scripts/merge-coverage.mjs` hợp nhất toàn bộ bản đồ coverage bằng `istanbul-lib-coverage` và thực thi kiểm tra ngưỡng `--min-lines 70`. Nếu độ phủ dòng lệnh tụt xuống dưới 70%, pipeline sẽ tự động đánh hỏng build và ngăn triển khai. Báo cáo đầy đủ (HTML, LCOV, JSON summary) được lưu trữ thành artifact **`backend-coverage` (`1.684 KB`)** tại [CI Run #32](https://github.com/tahnhuy/badminton-platform/actions/runs/49080563629) (thời hạn lưu trữ đến `13/03/2027`).

### 4.2. Độ phủ chi tiết theo từng mô-đun cốt lõi

Bảng dưới tổng hợp số liệu chi tiết từng tệp từ [`coverage-by-file.csv`](<coverage-by-file.csv>) trên tổng số **116 tệp mã nguồn cốt lõi**:

| Mô-đun cốt lõi | Số tệp nguồn | Dòng đã phủ / Tổng dòng | Độ phủ dòng (Line %) | Nhánh đã phủ / Tổng nhánh | Độ phủ nhánh (Branch %) | Đánh giá so với ngưỡng ≥ 70% |
|---|---:|---:|---:|---:|---:|---|
| **Tournaments** (Giải đấu, nhánh, lịch, điểm) | 28 | 1.664 / 1.703 | **97,71%** | 1.166 / 1.428 | 81,65% | Vượt ngưỡng |
| **Booking** (Đặt sân & giữ chỗ) | 12 | 667 / 722 | **92,38%** | 409 / 519 | 78,81% | Vượt ngưỡng |
| **Matchmaking & Match** (Ghép kèo & trận đấu) | 29 | 1.657 / 1.879 | **88,19%** | 1.188 / 1.631 | 72,84% | Vượt ngưỡng |
| **Auth & Security Middleware** (Xác thực, CSRF, Rate limit) | 22 | 879 / 1.052 | **83,56%** | 519 / 706 | 73,51% | Vượt ngưỡng |
| **Payments & Wallet** (Ví, VNPay, Webhook) | 25 | 796 / 1.014 | **78,50%** | 530 / 851 | 62,28% | Vượt ngưỡng |
| **TỔNG CỘNG MÔ-ĐUN CỐT LÕI** | **116** | **5.663 / 6.370** | **88,90%** | **3.812 / 5.135** | **74,24%** | **Đạt (+18,90% so với ngưỡng)** |

---

## 5. Quản lý Defect, Vòng đời lỗi và Kiểm thử hồi quy

### 5.1. Quy trình vòng đời và phân loại mức độ nghiêm trọng

Nhóm duy trì sổ theo dõi lỗi tập trung tại [`defects.md`](<defects.md>) và hồ sơ phân loại bảo mật tại [`security-triage.md`](<security-triage.md>). Mọi lỗi phát hiện trong quá trình kiểm thử đều tuân thủ vòng đời chuẩn:

`Open → In progress → Fixed → Retest → Closed` *(hoặc `Reopened` nếu kiểm thử hồi quy không đạt)*.

Phân loại mức độ nghiêm trọng (Severity):
- **Blocker:** Không thể khởi chạy hoặc hoàn tất luồng nghiệp vụ cốt lõi, không có phương án thay thế.
- **Critical:** Sai lệch/thất thoát tài chính, hỏng dữ liệu nghiêm trọng, lỗ hổng vượt quyền nghiêm trọng hoặc vô hiệu hóa chức năng lõi.
- **Major / Minor / Moderate:** Đánh giá theo phạm vi ảnh hưởng thực tế và khả năng khai thác trong ngữ cảnh hệ thống.

### 5.2. Danh sách Defect và hạng mục đã xử lý đóng (kèm Regression Test)

| Mã ID | Mô tả lỗi / phát hiện | Mức độ / Phân loại | Biện pháp xử lý | Kiểm thử hồi quy (Regression Test) | Trạng thái |
|---|---|---|---|---|---|
| `BUG-01` | Thanh điều hướng (sidebar) che/chặn thao tác ở màn hình quản trị Admin | Major (UI/UX) | Điều chỉnh bố cục và luồng chuyển hướng trang quản trị | Bộ `admin-finance` và Admin UI regression đạt `15/15` | **Closed** |
| `BUG-02` | Trang Admin Dashboard gặp lỗi crash khi dữ liệu biểu đồ thiếu chuỗi series | Major (UI) | Bổ sung giá trị dự phòng an toàn khi render biểu đồ | `admin-dashboard-ui` (`04` ca regression pass trong bộ `40/40` UI) | **Closed** |
| `INV-01` | Hiển thị lịch sử điều chỉnh trình độ chưa đồng bộ với bộ dữ liệu kiểm thử | Minor (UI/Data) | Chuẩn hóa truy vấn và hiển thị trạng thái lịch sử | `ratings-real` pass trong bộ core `15/15` | **Closed** |
| `INV-02` | Giao diện đăng nhập bị tràn ngang tại độ rộng màn hình `320px` | Minor (Responsive) | Điều chỉnh quy tắc CSS đáp ứng trên màn hình hẹp | Test responsive kiểm chứng `scrollWidth <= 320` đạt `40/40` | **Closed** |
| `TEST-01` | Kịch bản kiểm thử đặt trùng sân ban đầu dùng cùng 1 tài khoản Player | Chất lượng test | Nâng cấp `booking-lock-order` thành 02 Player gọi API đồng thời, kiểm tra `201/409` và mã lỗi `BOOKING_SLOT_UNAVAILABLE` | Bộ kiểm định xác nhận đạt `59/59` | **Closed** |
| `TEST-02` | Thiếu bài kiểm thử tự động đo ngưỡng độ trễ chat `≤ 2.000 ms` | Chất lượng test | Bổ sung 10 mẫu đo đầu–cuối HTTP → WebSocket cho hội thoại 1-1 và nhóm | `10/10` mẫu đạt, độ trễ lớn nhất `20,33 ms` | **Closed** |
| `TEST-03` | Unit test mật khẩu tham chiếu helper phụ thuộc CSDL | Chất lượng test | Tách fixture thuần, bảo đảm bộ Unit chạy độc lập không cần CSDL | Bộ Unit độc lập đạt `232/232` | **Closed** |
| `SEC-01` | Đợt quét phụ thuộc ban đầu ghi nhận 18 cảnh báo backend (1 Critical, 6 High, 11 Moderate) và 2 High frontend | Bảo mật (SCA) | Nâng cấp tương thích `proxy-addr`, `body-parser`, `multer`, `zod`, `vite`, `vitest`, `qs`, `ip-address` (28/11/2026) | Bổ sung `security-dependency-regression.test.ts` (`04` ca mới); retest `150/150` API/DB, `232/232` unit, `40/40` UI | **Closed** |
| `SEC-05` | Các cảnh báo bảo mật mức High công bố tháng 12 đối với `ws` (`GHSA-37g9-w4hg-h9qr`) và `react-router-dom` (`GHSA-2rq8-3rm6-2w8f`) | Bảo mật (SCA) | Nâng cấp `ws@8.23.2` (backend) và `react-router-dom@^7.18.7` (frontend) ngày 12/12/2026 | Chặng `security`, `lint-and-build` và 04 shard backend test trên CI Run #32 đạt 100% | **Closed** |
| `TEST-04` | 02 bài test migration (`social-step1-migrations.test.ts`, `mm21-migration.test.ts`) chưa đồng bộ với số thứ tự migration mới khi chạy CI PR #65 | Hồi quy CI | Cập nhật điều kiện khẳng định khớp lược đồ CSDL mới tại commit `37d2fae` (13/12/2026) | `15/15` ca migration pass; CI PR #65 Run #26 và `main` Run #32 đạt 100% | **Closed** |
| `EVID-01` | Chưa có lượt chạy CI cuối cùng cho phiên bản chốt (tồn đọng ghi nhận ở đợt ngày 28/11) | Minh chứng CI | Hợp nhất mã nguồn qua PR #65, #67, #69 và thực thi đầy đủ CI/CD trên nhánh `main` (`c06f1a6`) ngày 13/12/2026 | CI Run #32 đạt 100% PASS, kèm artifact `backend-coverage` lưu trên GitHub | **Closed** |

### 5.3. Danh sách các hạng mục tồn đọng mức thấp / theo dõi (0 Critical, 0 Blocker)

| Mã ID | Nội dung ghi nhận | Mức độ / Phân loại | Trạng thái | Phân tích kỹ thuật & Biện pháp kiểm soát |
|---|---|---|---|---|
| `SEC-02` | `drizzle-kit` kéo phụ thuộc gián tiếp `esbuild@0.18.20` (`GHSA-67mh-4wv8-2f99`) | Moderate (Dev tooling) | Open — Theo dõi upstream | Chỉ sử dụng `transform` khi chạy công cụ CLI migration cục bộ, không kích hoạt `esbuild serve` và không có trong runtime production |
| `SEC-03` | `exceljs@4.4.0` kéo phụ thuộc gián tiếp `uuid@8.3.2` (`GHSA-w5hq-g745-h8pq`) | Moderate (Runtime) | Open — Theo dõi upstream | Đường gọi trong thư viện chỉ dùng `uuid.v4()` không truyền `buffer/offset` (nằm ngoài API bị advisory ảnh hưởng); tính năng xuất XLSX đã retest `17/17` pass |
| `SEC-04` | `exceljs@4.4.0` kéo phụ thuộc gián tiếp `unzipper<=0.12.4` (`GHSA-2756-j7rr-9464`) | High (Transitive — Đã phân loại & kiểm soát) | Open — Guarded by CI | Không hạ cấp phá vỡ `exceljs` xuống `1.7.0`. Hệ thống chỉ dùng ExcelJS cho luồng **xuất (write)** báo cáo, không dùng để giải nén tệp người dùng tải lên. Script `scripts/check-security-audit.mjs` tự động quét chặn tĩnh mọi lệnh import `unzipper` hoặc gọi `.xlsx.load/.read/.readFile` trên mỗi lượt chạy CI |
| `DOC-01` | Một số diễn đạt lịch sử trong tài liệu cũ chưa đồng bộ với quyết định sản phẩm mới (chủ kèo chủ động chốt trận thay vì tự động chốt) | Tài liệu (Spec drift) | Open | Đã đánh dấu `SUPERSEDED` trong `traceability.md`; mã nguồn và bộ test bám sát `PROJECT-BRIEF.md` |
| `EVID-02` | Bộ 14 kịch bản nghiệm thu người dùng (`uat.md`) đã chuẩn bị sẵn nhưng chưa có chữ ký xác nhận từ đại diện người dùng ngoài | Minh chứng UAT | Open | Nhóm giữ nguyên trạng thái trung thực, không tự ký thay người dùng |

---

## 6. Kết luận và Danh mục phụ lục kèm theo

### 6.1. Tổng hợp đối chiếu kết quả kiểm thử

| Tiêu chí chất lượng kiểm thử | Ngưỡng chuẩn | Kết quả hệ thống SmashPro (13/12/2026) | Trạng thái |
|---|---|---|---|
| Kế hoạch kiểm thử & số tầng kiểm thử | Kế hoạch rõ ràng; `≥ 4` tầng | Kế hoạch đầy đủ; triển khai **05 nhóm tầng** (Unit, Integration/DB, API, E2E/UI, Phi chức năng) | **Đạt** |
| Độ phủ dòng lệnh mô-đun cốt lõi | `≥ 70%`, có báo cáo kèm theo | **88,90%** (`5.663 / 6.370` dòng trên `116` tệp), cổng `coverage-gate` PASS trên CI | **Đạt** |
| Tỉ lệ tự động hóa test case & kết quả CI cuối | Tự động hóa `≥ 70%`; **100% pass** ở CI cuối | **87,66%** (`135 / 154` ca in-scope); **100% PASS** tại CI Run #32 (`main`, `c06f1a6`) | **Đạt** |
| Quản lý defect & kiểm thử hồi quy | **0 Critical/Blocker**; có vòng đời lỗi & regression test | **0 Critical/Blocker** còn mở; toàn bộ lỗi đã đóng có regression test xác nhận | **Đạt** |
| Truy vết AC, bao phủ ca âm và ca biên | Truy vết tới AC, đủ ca âm và ca biên | **181 / 184 AC (98,37%)** có case; gồm **71 ca âm** và **44 ca biên** | **Đạt** |

### 6.2. Danh mục tài liệu và tệp dữ liệu kèm theo trong hồ sơ

1. **Kế hoạch kiểm thử và phân tầng:** [`docs/testing/ke-hoach-kiem-thu-tc2-5-muc-5.md`](<ke-hoach-kiem-thu-tc2-5-muc-5.md>), [`test-levels-and-suites.md`](<test-levels-and-suites.md>), [`metrics-mapping.md`](<metrics-mapping.md>).
2. **Bộ Test Case và truy vết AC:** [`test-case-tc2-5.xlsx`](<test-case-tc2-5.xlsx>), [`test-cases.csv`](<test-cases.csv>), [`acceptance-register.csv`](<acceptance-register.csv>), [`traceability.md`](<traceability.md>), [`test-case-gaps.md`](<test-case-gaps.md>), [`automation-summary.md`](<automation-summary.md>), [`validate-test-cases.cjs`](<../../../testing/validate-test-cases.cjs>).
3. **Báo cáo độ phủ mã nguồn:** [`coverage-by-file.csv`](<coverage-by-file.csv>) và artifact `backend-coverage` (`1.684 KB`) tại [CI Run #32](https://github.com/tahnhuy/badminton-platform/actions/runs/49080563629).
4. **Danh sách Defect và phân loại bảo mật:** [`defects.md`](<defects.md>), [`security-triage.md`](<security-triage.md>), [`security-triage.csv`](<security-triage.csv>).
5. **Kịch bản nghiệm thu người dùng (UAT):** [`uat.md`](<uat.md>).
6. **Mã nguồn kiểm thử tự động trong kho lưu trữ:** `backend/src/__tests__/` (`148` tệp backend) và `frontend/e2e/` (`88` tệp frontend).
