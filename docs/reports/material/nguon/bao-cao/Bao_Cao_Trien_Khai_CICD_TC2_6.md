# Báo cáo phân tích kỹ thuật, cải tiến CI/CD và vận hành — TC2.6

**Dự án:** Badminton Ecosystem Digital Platform (SmashPro)  
**Ngày khởi tạo báo cáo:** 13/12/2026  
**Trạng thái:** Đang cập nhật lũy tiến theo 4 đợt triển khai ([Kế hoạch 26](<../../../../plans/26_ke-hoach-nang-cap-cicd-tc2-6.md>))  
**Mục đích:** Tài liệu lưu trữ toàn bộ lập luận kỹ thuật (**Hiện trạng/Chỗ dở → Giải pháp cải tiến → Cơ sở lý thuyết & Vì sao tốt hơn → Cách vận hành/Xử lý lỗi → Số liệu minh chứng Trước – Sau**) phục vụ viết cuốn luận văn tốt nghiệp và trả lời phản biện hội đồng ở tiêu chí **TC2.6 (5 điểm)**, **TC2.4** và **TC5**.

---

## 1. Kiến thức nền tảng cốt lõi: Vì sao mọi thứ chỉ nằm trong `.github/workflows/ci.yml`?

Khi mới tiếp cận CI/CD, người học thường hình dung muốn "chia 4 luồng máy chủ chạy test song song" hay "thêm cổng quét bảo mật, đóng gói Docker" thì phải đăng nhập lên trang quản trị web bấm nút cấu hình hạ tầng phức tạp. Thực tế trong công nghệ phần mềm hiện đại, dự án áp dụng mô hình **Pipeline-as-Code (Đường ống tích hợp dưới dạng mã nguồn)**:

1. **File [`.github/workflows/ci.yml`](<../../../../../.github/workflows/ci.yml>) chính là "bộ não điều phối" toàn bộ hệ thống CI/CD:**
   - Thay vì cài đặt thủ công bằng chuột trên giao diện web (khó sao lưu, không biết ai đã sửa gì khi hệ thống hỏng), toàn bộ kiến trúc đường ống được viết bằng mã khai báo YAML nằm ngay trong kho mã nguồn Git.
   - Ngay cả việc yêu cầu **4 máy chủ ảo Linux độc lập kèm 4 cơ sở dữ liệu PostgreSQL 16 chạy song song**, GitHub Actions cũng cấp phát hoàn toàn tự động chỉ qua vài dòng khai báo `strategy.matrix` trong `ci.yml`.
2. **Lợi ích kỹ thuật của Pipeline-as-Code (Ý dùng khi thuyết trình):**
   - **Có lịch sử phiên bản (Versioned):** Mọi thay đổi đối với quy trình build/test/deploy đều có lịch sử `git log` rõ ràng và quay lui được như code ứng dụng.
   - **Được kiểm duyệt chéo (Peer-Reviewed):** Muốn sửa quy trình CI/CD cũng phải mở Pull Request để thành viên cùng nhóm review.
   - **Tái lập 100% (Reproducible):** Đem kho mã nguồn sang bất kỳ tài khoản/tổ chức GitHub nào, toàn bộ đường ống 6 chặng hoạt động giống hệt nhau mà không cần cài đặt lại từ đầu.
3. **Phân định ranh giới 3 nơi cấu hình trong dự án:**
   - **Trong mã nguồn dự án (~80% công việc):** `.github/workflows/ci.yml`, `e2e-nightly.yml`, `Dockerfile`, các script kiểm định (`scripts/check-security-audit.mjs`, `frontend/scripts/check-ui.mjs`) và endpoint sức khỏe (`backend/src/routes/health/healthRoutes.ts`).
   - **Trên giao diện Web GitHub (~10% — chỉ cài 1 lần):** Mục `Settings → Secrets and variables` (cất giữ 5 khóa SSH `DEPLOY_*`, biến `VITE_SUPPORT_CONTACT`, token cảnh báo) và `Settings → Branches` (khóa bảo vệ nhánh bắt buộc CI xanh mới cho Merge).
   - **Trên Cloud Server VPS iNET `1 vCPU / 2 GB RAM / 20 GB SSD` (~10% — chỉ chuẩn bị nền 1 lần):** Chứa môi trường chạy thật (PostgreSQL Docker nội bộ, Nginx HTTPS, `ffmpeg`, file `.env` thật quyền `600`) và kịch bản nhận gói `/srv/smashpro/deploy.sh`.

---

## 2. Phân tích & Kết quả Đợt 1 (ĐÃ HOÀN THÀNH — 12/12/2026)

Đợt 1 tập trung xây dựng **các chốt chặn chất lượng & bảo mật sớm (Shift-Left Quality & Security Gates)** và nâng cấp khả năng tự chẩn đoán sức khỏe của ứng dụng.

### 2.1. Mở rộng phạm vi bảo vệ CI cho nhánh tích hợp `develop`

- **Chỗ dở trước cải tiến:**
  - Cấu hình `ci.yml` cũ chỉ lắng nghe sự kiện trên nhánh `main` (`branches: [main]`).
  - Trong khi đó, lịch sử Git thực tế cho thấy nhóm làm việc theo mô hình `feature/* → develop → main` (nhánh `develop` đi trước `main` 48 commits qua các PR #60 → #64). Hệ quả là **toàn bộ các PR tính năng gộp vào `develop` không hề được chạy CI**, khiến lỗi tích tụ đến cuối tuần khi gộp cả khối lớn sang `main` mới bị phát hiện, rất khó khoanh vùng nguyên nhân.
- **Hướng làm tốt hơn:**
  - Mở rộng `on.pull_request.branches: [develop, main]`, giữ `on.push.branches: [main]` và khóa chặt điều kiện của Job `deploy` chỉ chạy khi `github.ref == 'refs/heads/main'`.
- **Vì sao làm vậy tốt hơn?**
  - Tách bạch rõ vai trò **CI (Kiểm định liên tục trên mọi PR vào `develop` và `main`)** với **CD (Triển khai tự động chỉ từ nhánh sản phẩm chính thức `main`)**.
  - Tiết kiệm số phút chạy GitHub Actions (không chạy đúp vô ích lúc vừa merge PR vào `develop`), đồng thời giúp từng PR nhỏ đều có minh chứng dấu tick xanh phục vụ tiêu chí **TC2.4 (≥ 90% thay đổi qua PR có kiểm chứng)** và **TC2.6 (tỉ lệ build xanh ≥ 90%)**.

---

### 2.2. Hạng mục `CICD-04`: Chặng Quét bảo mật & Phụ thuộc tự động (`security` job)

#### A. Chỗ dở trước cải tiến (Số liệu phát hiện thực tế)
1. **Hiện tượng "lão hóa bảo mật" do chỉ quét thủ công một lần:**
   - Ngày `28/11/2026`, nhóm đã rà soát thủ công tại [`security-triage.md`](<../kiem-thu/security-triage.md>) và đạt `0 Critical / 0 High`.
   - Tuy nhiên chỉ sau **14 ngày** (đến `12/12/2026`), dù nhóm không thêm thư viện lạ, cơ sở dữ liệu lỗ hổng toàn cầu (GitHub Advisory DB) đã công bố các mã lỗi **mức HIGH mới** đánh trúng phiên bản đang khóa trong dự án:
     - **`ws@8.22.1` ở Backend (`GHSA-37g9-w4hg-h9qr` – Mức HIGH):** Lỗ hổng tấn công từ chối dịch vụ gây tràn bộ nhớ RAM (*Memory exhaustion DoS via unbounded automatic pong responses*). Rủi ro này đặc biệt nghiêm trọng vì dự án mở trực tiếp WebSocket `ws` cho tính năng Nhắn tin thời gian thực trên máy chủ VPS chỉ có **2 GB RAM**.
     - **`react-router` / `react-router-dom@7.18.4` ở Frontend (`GHSA-2rq8-3rm6-2w8f`, `GHSA-qhgm-jj2j-75wj` – Mức HIGH):** Lỗ hổng DoS và Prototype Pollution.
     - **`unzipper@<=0.12.4` (`GHSA-2756-j7rr-9464` – Mức HIGH):** Thư viện con kéo theo bởi `exceljs@4.4.0`.
   - Nếu không có chặng quét tự động trên CI, nhóm không hề hay biết sự xuất hiện của các CVE mới này cho tới ngày bảo vệ.
2. **Thiếu chốt chặn lộ khóa bí mật (`Secret Scanning`) tự động:** Nếu lập trình viên vô tình để sót API Key (Resend, SePay) hoặc khóa SSH trong commit mới, pipeline cũ vẫn cho phép đi qua.

#### B. Giải pháp kỹ thuật đã triển khai
1. **Xử lý lỗ hổng theo phân tích đường gọi (Reachability Analysis) thay vì lạm dụng `--force`:**
   - Nâng cấp bản vá tương thích trực tiếp cho **`ws` (`8.22.1 → 8.23.2`)** ở Backend và **`react-router-dom` (`→ ^7.18.7`)** ở Frontend. Chạy lại bộ kiểm thử WebSocket thời gian thực (`messaging-ws-and-presence.test.ts`: pass 5/5).
   - Với `unzipper` bên trong `exceljs@4.4.0`: **Không chạy `npm audit fix --force`** vì lệnh đó ép hạ cấp `exceljs` xuống bản `1.7.0` (phá vỡ tính năng xuất báo cáo tài chính XLSX). Phân tích mã nguồn xác nhận ứng dụng chỉ dùng `ExcelJS` ở chiều **ghi/xuất (write-only)**, không bao giờ gọi nhánh giải nén tệp của `unzipper` (luồng kiểm tra tệp `.docx/.xlsx` đính kèm trong chat đã dùng `yauzl@3.4.0` đọc mục lục ZIP không giải nén).
   - Xây dựng cổng kiểm định [`scripts/check-security-audit.mjs`](<../../../../../scripts/check-security-audit.mjs>): tự động gọi `npm audit --json` cho cả hai phía, **chặn đỏ ngay lập tức (`exit 1`) mọi lỗ hổng `Critical` hoặc `High` mới**, đồng thời **tự động quét toàn bộ mã nguồn production** để cấm mọi lệnh `import 'unzipper'` hoặc `.xlsx.load/.read/.readFile` (đảm bảo điều kiện an toàn của ngoại lệ `SEC-04` luôn đúng trên mọi commit về sau).
2. **Tích hợp Gitleaks quét toàn bộ lịch sử Git trên CI:**
   - Chạy binary chính thức `gitleaks v8.24.2` với `fetch-depth: 0` và `--redact` trong Job `security` của [`.github/workflows/ci.yml`](<../../../../../.github/workflows/ci.yml>).
   - Khai báo đúng 5 mã vân tay cảnh báo giả (`fingerprint` gắn chặt với `commit:file:rule:line`) đã được thẩm định ở báo cáo TC2.4 §3.2 vào [`.gitleaksignore`](<../../../../../.gitleaksignore>), thay vì bỏ qua cả thư mục — đảm bảo bất kỳ khóa bí mật mới nào xuất hiện ở bất kỳ tệp nào cũng bị bắt giữ ngay.
3. **Đưa `security` thành điều kiện tiên quyết của CD (`needs: [security, ...]`):** Quét bảo mật thất bại thì tuyệt đối không triển khai lên VPS.

#### C. Hướng dẫn vận hành & Cách xử lý khi Job `security` báo Đỏ
- **Khi Gitleaks báo đỏ lộ Secret thật:** (1) Lên ngay trang quản trị dịch vụ (SePay/Resend/VPS) **thu hồi (revoke) khóa cũ và sinh khóa mới** (vì khóa đã đẩy lên lịch sử Git xem như đã lộ); (2) Chuyển khóa vào `.env` / GitHub Secrets; (3) Viết lại commit trên nhánh PR trước khi merge. Nếu xác nhận 100% là chuỗi giả lập viết test, mới thêm đúng dòng `Fingerprint` vào `.gitleaksignore` kèm chú thích lý do.
- **Khi `check-security-audit.mjs` báo đỏ `[BLOCKING HIGH/CRITICAL]`:** Chạy `npm run audit:security` tại máy cá nhân → ưu tiên nâng cấp bản vá tương thích cùng Major version (`npm install <pkg>@<patched_version>`). Tuyệt đối không dùng `--force` gây hạ cấp thư viện.

#### D. Số liệu Trước – Sau (`CICD-04`)
| Chỉ số | Trước Đợt 1 | Sau Đợt 1 |
| :--- | :--- | :--- |
| Lỗ hổng `High` trên đường chạy thật (`ws`, `react-router`) | **3 phát hiện** (chưa được CI phát hiện) | **0 phát hiện** (đã vá & retest WebSocket 5/5) |
| Bảo vệ biên giới `ExcelJS / unzipper` (`SEC-04`) | Chỉ ghi chú trên giấy | **Tự động quét chặn bằng script trên mọi lượt CI** |
| Quét lộ khóa bí mật lịch sử Git (`Gitleaks`) | Chạy tay cục bộ 1 lần | **Tự động trên mọi PR/push (371 commits / 4,77s / 0 leaks)** |
| Báo cáo minh chứng bảo mật lưu trên CI | Không có | Artifact `security-audit-report` lưu tự động 90 ngày |

---

### 2.3. Hạng mục `CICD-05`: Phân tích tĩnh & Diệt code thừa cho Backend

#### A. Chỗ dở trước cải tiến (Số liệu đo thực tế)
- Tồn tại sự mất cân đối giữa hai phía: `frontend/` có `oxlint`, `check-ui.mjs` và bật cứng `noUnusedLocals` / `noUnusedParameters` trong TypeScript; ngược lại `backend/` **không có bước `lint` nào trên CI** và `backend/tsconfig.json` bỏ ngỏ kiểm tra biến/tham số thừa.
- Quét thực tế trên `backend/src` trước khi sửa phát hiện:
  - **37 lỗi biến thừa, hàm thừa, kiểu thừa và `import` không sử dụng** bởi `tsc --noUnusedLocals --noUnusedParameters` (nằm ngay trong cả tầng nghiệp vụ cốt lõi như biến `now` bỏ quên ở `MessagingService.ts`, mảng `ACTIVE_STATUSES` không dùng ở `booking.service.ts`, biến `endParts` ở `DashboardService.ts`, hàm `effectiveRequestStatus` ở `MatchInvitationService.ts`, import trùng `paymentRefunds` ở `FinanceQueryRepository.ts`...).
  - **2 lỗi tiềm ẩn làm sai lệch tính đồng thời trong kiểm thử (`unicorn/no-await-in-promise-methods`)** tại `tournament-registration.test.ts` và `tournament-rating-ranking.test.ts`: đặt `await version(...)` trực tiếp bên trong mảng đối số của `Promise.all([...])` làm lệnh gọi API bị trì hoãn tuần tự thay vì bắn đồng thời như mục đích kiểm thử race-condition.

#### B. Giải pháp kỹ thuật đã triển khai
1. Rà soát từng vị trí trong toàn bộ 22 tệp Backend, dọn sạch 37 điểm code/import dư thừa, chuẩn hóa tiền tố `_` cho các tham số callback bắt buộc của Express (`_req`, `_res`, `_ctx`), và tách `await version(...)` ra trước `Promise.all([...])` để khôi phục đúng kiểm thử đồng thời.
2. Bật cứng `"noUnusedLocals": true`, `"noUnusedParameters": true`, `"noFallthroughCasesInSwitch": true` trong [`backend/tsconfig.json`](<../../../../../backend/tsconfig.json>).
3. Đồng bộ công cụ phân tích tĩnh tốc độ cao `oxlint@1.82.0` ([`backend/.oxlintrc.json`](<../../../../../backend/.oxlintrc.json>)) với lệnh `"lint": "oxlint --deny-warnings src && tsc --noEmit"` (bất kỳ cảnh báo nào cũng bị nâng lên thành lỗi chặn CI nhờ cờ `--deny-warnings`).
4. Đặt bước `Lint & static analysis` ngay đầu Job `backend` trong `ci.yml` theo nguyên tắc **Fail-Fast** (chặn lỗi cú pháp/biến thừa chỉ trong chưa đầy 1 giây trước khi chạy test DB).

#### C. Số liệu Trước – Sau (`CICD-05`)
| Chỉ số | Trước Đợt 1 | Sau Đợt 1 |
| :--- | :--- | :--- |
| Số biến / import / hàm thừa trong `backend/src` | **37 vị trí** | **0 vị trí** |
| Số cảnh báo phân tích tĩnh `oxlint` ở Backend | **36 cảnh báo** (gồm 2 lỗi `Promise.all`) | **0 cảnh báo, 0 lỗi (`--deny-warnings`)** |
| Thời gian thực thi phân tích tĩnh 599 tệp (96 quy tắc) | Không có trên CI | **~50 – 57 ms** |

---

### 2.4. Hạng mục `CICD-07`: Nâng cấp Deep Readiness Health Check (`/health` & `/health/ready`)

#### A. Chỗ dở trước cải tiến
- Endpoint `GET /health` cũ chỉ trả về chuỗi JSON tĩnh `{ status: 'ok' }`.
- **3 nhược điểm vận hành nghiêm trọng:**
  1. **Báo "khỏe giả" (Zombie Process):** Khi PostgreSQL bị sập, đầy ổ đĩa 20 GB hoặc đứt kết nối pool, 100% nghiệp vụ của người dùng bị lỗi `500`, nhưng tiến trình HTTP Node.js vẫn chạy nên `/health` vẫn trả `200 OK` đánh lừa hệ thống giám sát.
  2. **Kiểm tra chắp vá khi Deploy:** Script `deploy.sh` phải chạy một đoạn lệnh Node rời bên ngoài để mở kết nối mới thử `SELECT 1` — không kiểm tra được chính `pool` kết nối bên trong tiến trình server đang chạy và không giám sát liên tục sau khi deploy xong.
  3. **Mù phiên bản phát hành:** Không thể nhìn từ bên ngoài để xác nhận server đang chạy đúng bản build của commit/tag nào.

#### B. Giải pháp kỹ thuật đã triển khai
Áp dụng mẫu thiết kế chuẩn Cloud-Native tách biệt **2 tầng kiểm tra sức khỏe** tại [`backend/src/routes/health/healthRoutes.ts`](<../../../../../backend/src/routes/health/healthRoutes.ts>):
1. **`GET /health` (Shallow Liveness Probe):** Giữ nguyên phản hồi tức thời `200 OK` để xác nhận tiến trình HTTP còn sống và đảm bảo tương thích ngược 100% với các kiểm thử hiện có.
2. **`GET /health/ready` (Deep Readiness Probe):**
   - Thực thi trực tiếp `SELECT 1` trên chính `pool` PostgreSQL của ứng dụng kèm **cơ chế khóa thời gian chờ (`timeout = 2.000 ms`, tự dọn timer bằng `finally`)** và đo độ trễ thực tế (`latencyMs`).
   - Gắn header `Cache-Control: no-store` chống lưu đệm trạng thái cũ bởi proxy/trình giám sát.
   - Đọc và lưu đệm (cache 1 lần vào RAM khi khởi động) thông tin phiên bản từ `APP_VERSION` hoặc tệp `REVISION` của bản phát hành.
   - Khi DB khỏe → trả **`200 OK`** (`status: "ready"`, `version`, `uptimeSeconds`, `checks.database: { status: "up", latencyMs }`).
   - Khi DB lỗi hoặc treo quá 2 giây → ghi log lỗi nội bộ qua `logger.error`, đồng thời trả **`503 Service Unavailable`** (`status: "degraded"`, `checks.database: { status: "down" }`) mà **tuyệt đối không rò rỉ chuỗi mật khẩu kết nối hay stack trace ra ngoài response**.
3. Mở rộng bộ kiểm thử tự động [`backend/src/__tests__/health.test.ts`](<../../../../../backend/src/__tests__/health.test.ts>) từ 2 lên **6 kịch bản** (bao phủ cả trường hợp DB thật sống, DB ném lỗi chứa mật khẩu nhạy cảm, DB treo quá timeout, và thứ tự ưu tiên đọc `REVISION`): **6/6 pass**.

---

## 3. Phân tích & Kết quả Đợt 2 (ĐÃ HOÀN THÀNH — 13/12/2026)

Đợt 2 đã giải quyết dứt điểm **2 rào cản kỹ thuật lớn nhất** để dự án đạt **Mức 5 – Xuất sắc (4,5 – 5,0 điểm)** của TC2.6: **(1) Thời gian từ commit đến khi lên server ≤ 15 phút** và **(2) Chuỗi pipeline có đủ 6 chặng tường minh bao gồm đóng gói Docker**. Toàn bộ thay đổi được thực hiện theo mô hình *Pipeline-as-Code* ngay trong kho mã nguồn mà không cần cấu hình thủ công thêm Secret mới trên giao diện Web GitHub.

### 3.1. Hạng mục `CICD-02`: Phá nút thắt thời gian **61,1 phút → ~8 – 10 phút** bằng Horizontal Test Sharding & Map-Reduce Coverage

#### A. Chỗ dở hiện tại
- Theo số liệu thực nghiệm tại [`bao-cao-tc2-5.md`](<../kiem-thu/bao-cao-tc2-5.md>), bộ kiểm thử tích hợp Backend kèm đo coverage khi mới có 113 tệp đã mất **61,1 phút**. Nay quy mô đã tăng lên **147 tệp `*.test.ts`**, tất cả chạy nối đuôi tuần tự trên 1 máy ảo duy nhất (`fileParallelism: false` vì dùng chung 1 DB `badminton_test`, tránh lệnh `TRUNCATE` làm hỏng dữ liệu chéo giữa các tệp).
- Thời gian > 60 phút khiến pipeline vi phạm cả ngưỡng Mức 5 (`≤ 15 phút`) lẫn ngưỡng Mức 4 (`≤ 30 phút`), đồng thời lãng phí tài nguyên nếu Frontend lỗi ngay giây thứ 20 nhưng Backend vẫn chạy suốt 1 tiếng.

#### B. Hướng cải tiến & Cách xử lý bẫy kỹ thuật Coverage
1. **Chặn cửa nhanh (Fail-Fast Gate ~45 giây):** Đưa toàn bộ việc kiểm tra nhẹ (Lint Backend + Lint Frontend + Verify Migrations + Biên dịch TypeScript/Vite) lên một chặng đầu tiên. Lỗi cú pháp sẽ dừng toàn bộ pipeline trong 45 giây trước khi khởi tạo dàn máy chạy Database.
2. **Chia tải ngang 4 luồng máy chủ (`strategy.matrix.shard: [1, 2, 3, 4]`):**
   - Chỉ bằng vài dòng khai báo trong `ci.yml`, GitHub Actions cấp phát đồng thời **4 máy ảo Ubuntu độc lập**, mỗi máy tự chạy **1 container PostgreSQL 16 riêng** và thực thi 1/4 số tệp test (`--shard=1/4` đến `4/4`, ~37 tệp/máy).
   - Giữ nguyên 100% tính cô lập Database của từng bài test mà không cần chỉnh sửa logic của 147 tệp test.
3. **Giải bài toán "Vỡ ngưỡng Coverage cục bộ" bằng kỹ thuật Map-Reduce:**
   - *Vấn đề kỹ thuật:* `vitest.config.ts` đang khóa ngưỡng `thresholds: { lines: 70 }`. Nếu chạy độc lập 1/4 bộ test trên mỗi máy mà chấm điểm ngay, mỗi mảnh lẻ chỉ phủ được ~35–45% toàn hệ thống và sẽ bị đánh trượt oan!
   - *Giải pháp:*
     - **Pha Map (trên 4 Shard):** Tắt kiểm tra ngưỡng cục bộ (`--coverage.thresholds.lines=0`), xuất kết quả kiểm thử dạng `blob` và bản đồ độ phủ dạng `coverage-final.json`.
     - **Pha Reduce (Job `coverage-gate` chạy sau ~10 giây):** Dùng `vitest --mergeReports` ghép 4 blob thành tệp `backend.json` thống nhất, và dùng thư viện nội bộ có sẵn `@vitest/istanbul-lib-coverage` + `@vitest/istanbul-lib-report` (không cần cài thêm dependency mới) cộng gộp 4 bản đồ độ phủ thành báo cáo HTML/LCOV/`coverage-summary.json` hoàn chỉnh, sau đó **mới khóa sổ kiểm định ngưỡng tổng `lines ≥ 70%`**.

#### C. Vì sao làm vậy tốt hơn? (Lập luận bảo vệ trước Hội đồng)
- Giảm thời gian kiểm thử gần 4 lần (từ > 60 phút xuống ~8–10 phút), đưa toàn bộ pipeline lọt vào khung **≤ 15 phút của Mức 5**.
- Không đánh đổi chất lượng kiểm thử: vẫn chạy 100% trên PostgreSQL 16 thật (không dùng Mock DB giả tạo) và vẫn bảo toàn nguyên vẹn báo cáo minh chứng `backend.json` + độ phủ `≥ 70%` của tiêu chí TC2.5.
- **Kiểm chứng thực tế (`backend/scripts/merge-coverage.mjs`):** Đã kiểm thử thực tế chia 2 shard trên bộ 19 tệp kiểm thử đơn vị (`291/291` test cases pass), gộp `blob` thành tệp JSON thống nhất và gộp 2 bản đồ `coverage-final.json` xuất đủ 4 định dạng (`text`, `html`, `json-summary`, `lcov`), chấm ngưỡng tổng đạt `74,38% >= 70%` (`PASS`).

---

### 3.2. Hạng mục `CICD-03`: Nguyên tắc "Build Once, Deploy Anywhere" & Kiểm chứng chữ ký SHA-256

#### A. Chỗ dở hiện tại
- Trong `ci.yml` cũ, mã nguồn bị cài đặt `npm ci` và biên dịch `npm run build` **lặp lại 2 lần**: lần 1 ở hai job kiểm tra rồi vứt bỏ thư mục `dist/`; lần 2 ở job `deploy` lại tải lại thư viện và biên dịch lại từ đầu (tốn thêm 2–3 phút).
- Nghiêm trọng hơn, ở lần build 1 (job `frontend` khi kiểm tra PR) không truyền biến `VITE_SUPPORT_CONTACT`, nhưng ở lần build 2 (job `deploy`) mới truyền biến này — làm bản biên dịch đem kiểm định và bản đem chạy thật trên Production không đồng nhất tuyệt đối từng byte.

#### B. Hướng cải tiến & Vì sao tốt hơn
- Biên dịch sạch cả Backend và Frontend **đúng 1 lần duy nhất** ngay ở chặng `lint-and-build` đầu tiên (truyền đầy đủ `VITE_SUPPORT_CONTACT`), đóng gói thành `release.tgz` kèm tệp chữ ký băm **`release.tgz.sha256`** và lưu làm Artifact của pipeline.
- Ở chặng `deploy` cuối cùng, runner chỉ tải đúng gói `release.tgz` đó xuống, chạy `sha256sum -c release.tgz.sha256` để xác thực tính toàn vẹn không bị thay đổi dù chỉ 1 bit, rồi truyền qua SSH lên VPS iNET trong ~1 phút.
- **Lợi ích & Số liệu thực đo:** Tiết kiệm 2–3 phút ở chặng cuối, nhúng sẵn nhãn phiên bản `REVISION` (`git describe --tags --always` + SHA đầy đủ), và gói phát hành đã ký `release.tgz` chỉ nặng đúng **2,3 MB** (`sha256sum -c` xác minh toàn vẹn `OK`), tuân thủ nghiêm ngặt nguyên lý **Bất biến gói phát hành (Immutable Build Artifact)**.

---

### 3.3. Hạng mục `CICD-06`: Đóng gói Container (`Dockerfile` Multi-stage & `ghcr.io`) phù hợp VPS 2 GB RAM

#### A. Chỗ dở hiện tại
- Chuỗi yêu cầu Mức 5 của TC2.6 quy định rõ 6 chặng: *`build → lint/phân tích tĩnh → test → quét bảo mật/phụ thuộc → đóng gói (Docker) → triển khai tự động`*. Dự án hiện mới chỉ có `docker-compose.yml` cho PostgreSQL, chưa có `Dockerfile` đóng gói ứng dụng và chưa lưu trữ image trên Container Registry.

#### B. Hướng cải tiến (Phương án 6A — Tối ưu hóa kép giữa Chuẩn Công Nghiệp và Giới hạn Phần Cứng)
1. **Thiết kế `Dockerfile` Multi-stage chuẩn Production (kèm `.dockerignore`):**
   - *Giai đoạn Build:* Biên dịch TypeScript Backend và Vite Frontend trong môi trường build cô lập.
   - *Giai đoạn Runtime (`node:22-bookworm-slim`):* Loại bỏ toàn bộ mã nguồn `.ts` và `devDependencies`; chỉ giữ `dist/`, các tệp `.sql` migration, dependencies thực thi và cài sẵn `ffmpeg` cho xử lý video; chạy dưới tài khoản **non-root** để chống leo thang đặc quyền; tích hợp chỉ thị **`HEALTHCHECK`** tự động truy vấn vào endpoint `GET /health/ready` đã xây dựng ở Đợt 1.
2. **Tự động đóng gói & lưu trữ phiên bản trên GitHub Container Registry (`ghcr.io`):**
   - Thêm chặng `docker-package` trong `ci.yml` sử dụng khóa nội bộ sẵn có `GITHUB_TOKEN` (miễn phí, không cần thêm Secret ngoài) để tự động build và đẩy image gắn nhãn commit/version lên `ghcr.io/tahnhuy/badminton-platform`.
3. **Lập luận kiến trúc khi triển khai thực tế lên VPS iNET (`1 vCPU / 2 GB RAM / 20 GB SSD`):**
   - Với máy chủ vật lý chỉ có **20 GB ổ cứng và 2 GB RAM** (đang gánh đồng thời container PostgreSQL 16, Nginx TLS, kho lưu trữ video MP4 riêng tư lên tới 200 MiB/video và các bản sao lưu `pg_dump`), nếu kéo và lưu nhiều lớp Docker image ứng dụng trên VPS sẽ nhanh chóng chiếm mất nhiều GB ổ đĩa quý giá.
   - Do đó, pipeline thực hiện **đóng gói song song cả Docker Image chuẩn lên `ghcr.io` (phục vụ lưu trữ bản phát hành container hóa, cho phép bất kỳ máy chủ hay hội đồng chấm thi nào `docker pull` chạy thử bằng 1 lệnh)** VÀ **triển khai gói `release.tgz` qua Atomic Symlink lên VPS 2 GB RAM** để đạt mức tiêu thụ đĩa/RAM tối thiểu.
   - **Số liệu thực nghiệm chứng minh quyết định kiến trúc (Đo ngày 13/12/2026):** Khi chạy kiểm chứng thực tế `docker build` cho [`Dockerfile`](<../../../../../Dockerfile>) Multi-stage (26/26 bước thành công trong `97,9 giây`, user non-root `USER=node`, context truyền vào chỉ `33,94 MB` nhờ [`.dockerignore`](<../../../../../.dockerignore>)), ảnh container hoàn chỉnh có cài `ffmpeg` (kéo theo các thư viện giải mã codec hệ thống Debian) có kích thước giải nén thực tế là **1,41 GB (`1.407.793.682 bytes`) / phiên bản**, trong khi gói `release.tgz` chỉ nặng **2,3 MB**! Số liệu định lượng này chứng minh hoàn hảo vì sao đẩy Docker Image lên kho đám mây `ghcr.io` nhưng triển khai `release.tgz` lên VPS **20 GB SSD** là phương án kỹ thuật tối ưu nhất.

#### C. Bảng tổng hợp Trước – Sau Đợt 2 & Sơ đồ Pipeline 6 Chặng chính thức

| Tiêu chí kỹ thuật | Trước Đợt 2 | Sau Đợt 2 ([`.github/workflows/ci.yml`](<../../../../../.github/workflows/ci.yml>)) |
| :--- | :--- | :--- |
| Số chặng trong Pipeline | 3 jobs (`backend`, `frontend`, `deploy`) | **6 chặng tường minh:** `security` → `lint-and-build` → `backend-test (1..4/4)` → `coverage-gate` → `docker-package` → `deploy` |
| Chiến lược thực thi 147 tệp test Backend | 1 máy chạy tuần tự (> 60 phút) | **4 máy ảo + 4 PostgreSQL 16 chạy song song** (~8–10 phút) + Map-Reduce Coverage ≥ 70% |
| Số lần biên dịch mã nguồn khi phát hành | Biên dịch lặp lại 2 lần (lệch biến `VITE_*`) | **Build đúng 1 lần duy nhất**, ký và xác thực chữ ký **SHA-256** (`2,3 MB`) |
| Đóng gói Container (`Dockerfile` & Registry) | Chưa có | Multi-stage `Dockerfile` (`USER=node`, `ffmpeg`, `HEALTHCHECK /health/ready`), tự động kiểm tra trên PR và đẩy lên **`ghcr.io`** trên `main` |

```text
  PR / Push ──┬──► [Chặng 1: security] (Gitleaks + Dependency Audit) ───────────────────────────────┐
              │                                                                                     │
              └──► [Chặng 2: lint-and-build] (Lint BE/FE + Verify DB + Build 1 lần -> release.tgz)  │
                        │                                                                           │
                        ▼                                                                           │
                   [Chặng 3: backend-test] (4 máy ảo Postgres chạy song song Shard 1/4..4/4)        │
                        │                                                                           │
                        ▼                                                                           │
                   [Chặng 4: coverage-gate] (Gộp 4 mảnh kết quả + Kiểm định Coverage tổng ≥ 70%)    │
                        │                                                                           │
                        ▼                                                                           │
                   [Chặng 5: docker-package] (PR: Verify Docker build | main: Push lên ghcr.io) ◄───┘
                        │
                        ▼ (Chỉ kích hoạt trên nhánh main)
                   [Chặng 6: deploy] (Tải release.tgz -> Kiểm tra SHA-256 -> SSH Deploy lên VPS iNET)
```

---

## 4. Phân tích & Kết quả Đợt 3 (ĐÃ HOÀN THÀNH PHẦN MÃ NGUỒN REPO — 13/12/2026)

Nếu như Đợt 1 và Đợt 2 diễn ra hoàn toàn trên đám mây của **GitHub Actions** (kiểm định, tăng tốc test, đóng gói), thì **Đợt 3** giải quyết chặng tiếp đất thực tế trên máy chủ **Cloud Server VPS iNET (`1 vCPU / 2 GB RAM / 20 GB SSD`, chạy `https://smashpro.cloud`)** gồm các hạng mục `CICD-01`, `CICD-09` (phần dung lượng đĩa) và `CICD-10` (phần đánh phiên bản & Rollback). Toàn bộ kịch bản vận hành máy chủ đã được đưa vào quản lý phiên bản chính thức dưới [`scripts/server/`](<../../../../../scripts/server>) và được CI kiểm tra cú pháp `bash -n` tự động.

Qua rà soát chéo các tệp cấu hình máy chủ hiện tại ([`deploy-inet-debian12-matbao.md`](<../../../../guides/deploy-inet-debian12-matbao.md>), [`cd-github-actions-inet.md`](<../../../../guides/cd-github-actions-inet.md>) và [`video-runtime.md`](<../../../../guides/video-runtime.md>)), có **4 lỗ hổng vận hành thực tế** cần khắc phục ở Đợt 3:

### 4.1. Lỗi ẩn số 1 (`CICD-01` & `CICD-07`): Nginx `try_files` đang "nuốt" mất đường dẫn `/health` trên tên miền HTTPS

- **Chỗ dở hiện tại:**
  - Trong cấu hình `/etc/nginx/sites-available/smashpro` hiện tại, Nginx chỉ chuyển tiếp (`proxy_pass`) 3 tiền tố `/api/v1/ws/messaging`, `/api/` và `/uploads/` xuống Backend cổng `3000`.
  - Mọi đường dẫn khác rơi vào khối SPA của React: `location / { try_files $uri $uri/ /index.html; }`.
  - **Hậu quả nghiêm trọng:** Khi công cụ giám sát bên ngoài (UptimeRobot) hoặc hội đồng chấm thi truy cập `https://smashpro.cloud/health` hay `https://smashpro.cloud/health/ready`, Nginx không tìm thấy tệp tĩnh tương ứng nên **trả về luôn trang HTML `index.html` với mã `200 OK`!** Kể cả khi cả Node.js lẫn PostgreSQL đã dừng hoạt động hoàn toàn, truy vấn HTTPS từ bên ngoài vẫn nhận `200 OK`, làm hệ thống cảnh báo bên ngoài bị "mù" 100%.
- **Hướng làm tốt hơn & Vì sao tốt hơn:**
  - Bổ sung khối `location ^~ /health` trong cấu hình Nginx để chuyển tiếp trực tiếp `/health` và `/health/ready` xuống `http://127.0.0.1:3000` (tắt đệm proxy). Nhờ đó cả `deploy.sh` nội bộ lẫn hệ thống giám sát Uptime bên ngoài đều đọc đúng trạng thái JSON thật (`200` hoặc `503`) từ tầng ứng dụng và cơ sở dữ liệu.

---

### 4.2. Lỗi ẩn số 2 (`CICD-01`): Lệch cấu hình hạ tầng VPS với tính năng Video MP4 mới

- **Chỗ dở hiện tại:**
  - Cấu hình Nginx gốc đặt `client_max_body_size 50m;` và `proxy_read_timeout 120s;`, đồng thời kịch bản dựng VPS ban đầu chưa cài `ffmpeg` / `ffprobe`.
  - Trong khi đó, tính năng Video riêng tư (Kế hoạch 25 — hoàn tất 12/12/2026) cho phép mặc định **100 MiB × 2 video** (trần kỹ thuật Admin lên tới **200 MiB × 4 video ≈ 820 MiB**) và gọi trực tiếp binary `ffmpeg`/`ffprobe` để kiểm tra codec H.264/AAC, lọc metadata và trích xuất ảnh bìa poster.
  - Nếu không đồng bộ VPS: tệp video > 50 MB bị Nginx chặn ngay ở cửa với lỗi `413 Request Entity Too Large`; tệp video < 50 MB đi qua được Nginx thì bị Backend trả lỗi `503` vì thiếu `ffmpeg`.
- **Hướng làm tốt hơn:**
  - Cài đặt `ffmpeg` trên VPS Debian 12, nâng giới hạn Nginx cho các đường dẫn upload media lên `820m` với timeout phù hợp (`300s`), đồng thời thực hiện và ghi nhận lượt chạy CD tự động thực tế từ GitHub Actions lên VPS để xóa bỏ hoàn toàn rủi ro dính quy tắc chặn điểm **G6**.

---

### 4.3. Lỗi ẩn số 3 (`CICD-09` — Phần quản lý đĩa): "Quả bom nổ chậm" làm tràn ổ cứng 20 GB sau 10 lần Deploy

- **Chỗ dở hiện tại (Bài toán định lượng dung lượng thực tế):**
  - Tổng ổ cứng VPS chỉ có **20 GB**. Trừ đi hệ điều hành Debian 12, Docker Engine, container PostgreSQL 16 và tệp `/swapfile` 2 GB, dung lượng trống khả dụng chỉ còn khoảng **11 – 12 GB**.
  - Trong `deploy.sh` hiện tại, mỗi một lần triển khai tự động sẽ tạo thêm:
    1. Một thư mục `/srv/smashpro/releases/<sha>.XXXXXX` chứa bộ `node_modules` riêng (bao gồm thư viện xử lý ảnh native `sharp`) nặng **~200 – 300 MB**.
    2. Một thư mục `/srv/smashpro-backups/<timestamp>/` nén toàn bộ `database.dump` + `uploads.tar.gz` + **`private-uploads.tar.gz` (chứa video MP4 của người dùng khảo sát)**. Nếu kho video có 500 MB dữ liệu thì mỗi lần bấm Deploy sẽ nhân bản thêm hơn **500 MB** bản sao lưu!
  - **Hậu quả:** Để đạt mốc **≥ 10 – 15 lần triển khai tự động** của Mức 5 TC2.6, chỉ tính riêng `releases` và `backups` sẽ tiêu tốn `15 × ~750 MB ≈ 11,25 GB` → **lấp đầy 100% ổ cứng 20 GB!** Khi đĩa đầy 100%, PostgreSQL không ghi được nhật ký giao dịch (WAL) sẽ tự ngừng hoạt động ngay trước thời điểm bảo vệ.
- **Hướng làm tốt hơn & Vì sao tốt hơn:**
  - Tích hợp **Chính sách xoay vòng tự động (Automated Retention Policy)** vào cuối `deploy.sh`: ngay sau khi phiên bản mới vượt qua kiểm tra `GET /health/ready`, kịch bản tự động dọn dẹp chỉ giữ lại **5 bản `releases/` mới nhất** (luôn khóa bảo vệ không bao giờ xóa bản `current` đang chạy và bản `previous` liền kề) và giữ **5 bản `smashpro-backups/` gần nhất** trên VPS (các bản sao lưu mốc lớn được tải về lưu trữ ngoài máy chủ).
  - Bổ sung kiểm tra cảnh báo dung lượng đĩa trống (`df -Pk /srv`) ngay đầu `deploy.sh`: nếu đĩa trống còn dưới ngưỡng an toàn (ví dụ `< 1.5 GB`) thì dọn bản cũ trước hoặc dừng cảnh báo sớm thay vì giải nén nửa chừng gây treo máy chủ.

---

### 4.4. Điểm yếu số 4 (`CICD-10` — Phần vận hành): Chuẩn hóa đánh phiên bản SemVer & Kịch bản `rollback.sh` một lệnh

- **Chỗ dở hiện tại:**
  1. **Kịch bản server chưa nằm trong Git (`Infrastructure-as-Code`):** `deploy.sh` hiện chỉ nằm dưới dạng đoạn văn bản hướng dẫn trong tệp Markdown, không được kiểm tra cú pháp tự động (`bash -n`) trên CI và dễ lệch giữa tài liệu với tệp thật trên VPS.
  2. **Rollback gõ tay 5 lệnh dễ sai sót khi khẩn cấp:** Hướng dẫn cũ yêu cầu quản trị viên tự tra đường dẫn thư mục cũ trong log rồi gõ tay 5 lệnh `systemctl`, `ln -s`, `mv -Tf`. Nếu gõ nhầm đường dẫn lúc sự cố sẽ làm hỏng symlink `current`. Ngoài ra nếu bản mới thất bại ở bước kiểm tra `/health/ready` cuối cùng (khi chưa có migration phá vỡ tương thích hoặc migration không đổi), service bị bỏ lại ở trạng thái tắt thay vì có công cụ quay lui nhanh.
  3. **Thiếu nhãn phiên bản Semantic Versioning:** Tệp `REVISION` mới chỉ chứa chuỗi SHA 40 ký tự khó đọc (`29fdc07...`), chưa thể hiện được phiên bản phát hành có ý nghĩa (`v1.0.0`, `v1.1.0`...) theo yêu cầu Mức 5.
- **Hướng làm tốt hơn & Vì sao tốt hơn:**
  1. **Quản lý kịch bản vận hành trong kho mã nguồn (`scripts/server/deploy.sh`, `scripts/server/rollback.sh`, `scripts/server/nginx-smashpro.conf`):** Có kiểm tra cú pháp `bash -n` tự động ngay trên CI.
  2. **Kịch bản `/srv/smashpro/rollback.sh` tự động trong < 3 giây:** Tự động nhận diện bản phát hành liền trước (`previous` lưu trong `/srv/smashpro/PREVIOUS_RELEASE` hoặc tham số chỉ định), xác minh cấu trúc tệp hợp lệ, tráo nguyên tử symlink `/srv/smashpro/current`, khởi động lại `smashpro.service` và tự gọi `http://127.0.0.1:3000/health/ready` xác nhận phục hồi thành công.
  3. **Đánh dấu phiên bản kép (`SemVer Tag + Commit SHA`):** Khi đóng gói trên GitHub Actions, tự động trích xuất nhãn phiên bản từ Git Tag (`git describe --tags --always`, ví dụ `v1.1.0` hoặc `v1.1.0-4-g29fdc07`) ghi vào `REVISION` để hiển thị trực tiếp qua API `GET /health/ready` và trên GitHub Releases.

---

## 5. Phân tích & Kết quả Đợt 4 (ĐÃ HOÀN THÀNH PHẦN MÃ NGUỒN REPO — 13/12/2026)

Đợt 4 hoàn thiện mảnh ghép phân biệt trực tiếp giữa **Mức 4 (3,75 – 4,25 điểm)** và **Mức 5 – Xuất sắc (4,5 – 5,0 điểm)** trong Rubric TC2.6:
- *Mức 4:* *"Có health check sau triển khai; thiếu quét bảo mật hoặc cảnh báo."*
- *Mức 5:* *"Có giám sát sau triển khai: health check, log tập trung và cảnh báo (alert)."* + *"Tỉ lệ build xanh ≥ 90%; ≥ 10 lần triển khai tự động trong kỳ; đủ hồ sơ minh chứng bắt buộc STT 9."*

Toàn bộ công cụ tự động trong kho mã nguồn cho Đợt 4 đã được xây dựng xong ([`scripts/send-discord-alert.mjs`](<../../../../../scripts/send-discord-alert.mjs>), [`scripts/collect-cicd-evidence.mjs`](<../../../../../scripts/collect-cicd-evidence.mjs>), [`scripts/server/vector-logtail.toml`](<../../../../../scripts/server/vector-logtail.toml>)), kèm hướng dẫn vận hành 15 phút tại [`docs/guides/huong-dan-hoan-tat-cicd-vps-discord.md`](<../../../../guides/huong-dan-hoan-tat-cicd-vps-discord.md>).

### 5.1. Hạng mục `CICD-08`: Hệ thống Cảnh báo chủ động 2 chiều (Pipeline Alert & External Uptime Alert — 0 MB RAM)

#### A. Chỗ dở hiện tại
1. **Thiếu cảnh báo đẩy khi Pipeline hoặc Kiểm thử ban đêm thất bại:**
   - Theo số liệu khảo sát lịch sử tại [`Bao_Cao_Chat_Luong_Ma_Nguon_TC2_4.md`](<Bao_Cao_Chat_Luong_Ma_Nguon_TC2_4.md>) (§6.2), workflow `E2E Nightly` chạy lúc 02:00 sáng từng có **4/4 lượt thất bại (0% thành công)** mà không có thông báo đẩy tức thời về kênh liên lạc của nhóm để xử lý sớm.
   - Tương tự, nếu một lượt tự động triển khai (`Deploy to iNET`) trên nhánh `main` gặp sự cố ở bước migration hoặc health check, nhóm không nhận được cảnh báo khẩn cấp qua điện thoại.
2. **Thiếu giám sát hộp đen từ bên ngoài (External Blackbox Monitoring):**
   - Hiện chưa có trạm đo độc lập bên ngoài VPS kiểm tra định kỳ `https://smashpro.cloud/health/ready`.
   - *Nguyên lý SRE quan trọng:* Không bao giờ đặt công cụ phát cảnh báo sống/chết nằm chung bên trong chính con VPS đang cần giám sát — vì khi VPS bị treo cứng do tràn 2 GB RAM (OOM), đứt cáp mạng tại trung tâm dữ liệu hoặc đầy ổ cứng, bản thân tiến trình cảnh báo nội bộ cũng chết theo và không thể gửi tin báo động!

#### B. Hướng làm tốt hơn & Vì sao tốt hơn
Thiết lập **Kiến trúc Cảnh báo Kép 2 Chiều** tiêu tốn **0 MB RAM** trên VPS:
1. **Chiều 1 — Cảnh báo Đường ống CI/CD (GitHub Actions → Telegram Bot / Discord Webhook):**
   - Lưu `TELEGRAM_BOT_TOKEN` & `TELEGRAM_CHAT_ID` (hoặc `DISCORD_WEBHOOK_URL`) trong GitHub Secrets.
   - Thêm bước thông báo tự động ở cuối `ci.yml` và `e2e-nightly.yml` theo nguyên tắc **chống nhiễu cảnh báo (Anti-Alert-Fatigue)**:
     - Luôn gửi thông báo xác nhận khi **Triển khai Production trên `main` hoàn tất** (kèm phiên bản `v1.x.y`, mã commit, thời gian thực thi, người phát hành và đường dẫn kiểm tra).
     - Gửi **báo động đỏ tức thời** bất cứ khi nào một lượt chạy trên `main` hoặc `E2E Nightly` bị **Thất bại (`failure`)**, đính kèm liên kết mở thẳng tới màn hình log lỗi.
2. **Chiều 2 — Giám sát Uptime & Chứng chỉ SSL 24/7 từ bên ngoài (Better Stack Uptime / UptimeRobot Free):**
   - Trạm đo đám mây bên ngoài truy vấn `GET https://smashpro.cloud/health/ready` mỗi **1 – 3 phút** từ nhiều vị trí mạng độc lập.
   - Kiểm tra đồng thời 3 lớp: (1) Chứng chỉ HTTPS TLS hợp lệ và chưa sắp hết hạn; (2) Mã phản hồi HTTP đúng `200 OK` trong ngưỡng thời gian phản hồi cho phép; (3) Nội dung JSON trả về đúng `"status":"ready"` (tức là cả Nginx, Node.js và PostgreSQL Pool đều hoạt động).
   - Ngay khi phát hiện mã `503` (DB sập), `502` (Node sập) hoặc timeout (VPS sập), trạm đo lập tức đẩy tin nhắn cảnh báo vào cùng nhóm Telegram/Discord của dự án, và gửi tin báo phục hồi (`Resolved`) ngay khi hệ thống sống lại.

---

### 5.2. Hạng mục `CICD-09` (Phần Log tập trung): Gom Log JSON lên Đám mây không làm tràn 2 GB RAM

#### A. Chỗ dở hiện tại
- Ứng dụng Backend đã có nền tảng rất tốt là bộ ghi nhật ký có cấu trúc JSON ([`backend/src/shared/logging/logger.ts`](<../../../../../backend/src/shared/logging/logger.ts>)).
- Tuy nhiên, toàn bộ dữ liệu log hiện nằm phân tán cục bộ bên trong VPS tại `systemd-journald` (`journalctl -u smashpro`), `/var/log/nginx/` và log container PostgreSQL. Việc tra cứu lỗi phụ thuộc hoàn toàn vào thao tác SSH gõ lệnh dòng lệnh thủ công, không có giao diện lọc tập trung theo trường dữ liệu (`level`, `error`, `statusCode`), không có biểu đồ mật độ lỗi theo thời gian, và có nguy cơ mất trắng dấu vết nếu ổ đĩa VPS gặp sự cố.
- **Bẫy kiến trúc cần tránh:** Không thể cài đặt cụm **ELK Stack (Elasticsearch + Logstash + Kibana)** hay Loki tự vận hành lên chung VPS 2 GB RAM, vì riêng JVM của Elasticsearch đã yêu cầu tối thiểu 2–4 GB RAM và sẽ gây sập máy chủ ngay lập tức.

#### B. Hướng làm tốt hơn & Vì sao tốt hơn
- Áp dụng mô hình **Lightweight Log Shipping (Đẩy log nhẹ ra dịch vụ Cloud tập trung miễn phí)**:
  - Giữ nguyên bộ `logger.ts` xuất JSON chuẩn hiện có (không làm phình ứng dụng Node.js).
  - Trên VPS Debian 12, cài đặt trình vận chuyển log hiệu năng cao viết bằng Rust là **Vector** (hoặc `fluent-bit` — tiêu thụ **< 25 MB RAM** và < 1% CPU).
  - Vector tự động thu thập thời gian thực từ 2 nguồn chính trên VPS: (1) luồng JSON của `smashpro.service` từ `journald` và (2) access/error log của `nginx`, gắn nhãn môi trường (`env: "production"`, `host: "smashpro-inet"`) rồi nén đẩy qua HTTPS lên **Better Stack Telemetry (Logtail) Free Tier** (hoặc **Grafana Cloud Loki Free Tier**).
- **Lợi ích vận hành & thuyết trình:** Có giao diện Web Dashboard tập trung hiển thị Live Tail theo thời gian thực, lọc tức thời mọi sự cố `level:"error"` hoặc truy vấn chậm mà VPS gần như không tốn thêm tài nguyên.

---

### 5.3. Hạng mục `CICD-10` (Phần Quản trị, Tỉ lệ Xanh ≥ 90% & Bộ Hồ sơ Minh chứng bắt buộc)

#### A. Chỗ dở & Các rủi ro mất điểm thủ tục hiện tại
1. **Nguy cơ bị kéo tụt "Tỉ lệ build xanh ≥ 90%" bởi workflow `E2E Nightly`:**
   - Lịch sử cũ trong báo cáo TC2.4 ghi nhận `CI` đạt `85,71%` (do có 1 lượt bị hủy) và `E2E Nightly` đạt `0%` (4/4 lượt đỏ). Nếu `e2e-nightly.yml` tiếp tục chạy tự động mỗi 02:00 sáng trên một nhánh `main` cũ chưa được cập nhật các bản vá E2E mới từ `develop`, mỗi đêm repo sẽ tự cộng thêm 1 lượt chạy Đỏ, kéo tổng tỉ lệ thành công của toàn bộ tab **Actions** xuống dưới ngưỡng **90% của Mức 5**!
2. **Chưa khóa cứng Branch Protection trên GitHub:** Nếu chưa bật quy tắc bắt buộc các cổng kiểm định (`security`, `lint-and-build`, `coverage-gate`) phải xanh mới cho phép bấm Merge trên nhánh `main` và `develop`, quy trình CI mới chỉ dừng ở mức "khuyến khích" chứ chưa phải "cưỡng chế kỹ thuật (Technical Enforcement)".
3. **Độ lệch tài liệu kiến trúc (`docs/architecture/tech-stack.md`):** Tài liệu gốc vẫn ghi `Deployment = TBD` và `Security Implementation = TBD`, chưa phản ánh hệ thống CI/CD 6 chặng và cổng bảo mật thực tế đã xây dựng.
4. **Quy định bắt buộc của Rubric (Mục 8 – STT 9, Trang 18):**
   > *"Thiếu minh chứng nào (tệp cấu hình pipeline, lịch sử các lần chạy và triển khai, link môi trường đã triển khai) thì tiêu chí tương ứng... **không được xếp từ Mức 4 trở lên**."*

#### B. Hướng làm tốt hơn để chốt trọn vẹn 5,0 / 5,0 điểm TC2.6
1. **Làm xanh `E2E Nightly` & Quản trị tỉ lệ Build Xanh ≥ 90%:**
   - Kiểm tra và đồng bộ các bản sửa lỗi từ `develop` lên `main` qua PR chuẩn; xác nhận `e2e-nightly.yml` chạy xanh trên nhánh `main` để mỗi đêm tạo thêm 1 minh chứng Xanh thay vì tạo lỗi Đỏ.
   - Tuân thủ kỷ luật chạy bộ lệnh kiểm tra nhanh tại máy cá nhân (`npm run audit:security`, `npm run lint` ở cả 2 phía) trước khi mở/cập nhật PR để giữ tỉ lệ thành công trên GitHub Actions ổn định **≥ 90%**.
2. **Bật Branch Protection Rules trên GitHub (`main` & `develop`):**
   - Bắt buộc đi qua Pull Request và bắt buộc các Status Checks cốt lõi phải Pass trước khi Merge.
3. **Tạo PR đồng bộ `docs/architecture/tech-stack.md` có Review chéo:**
   - Cập nhật chính thức quyết định CI/CD (GitHub Actions 6 chặng + `ghcr.io` + Auto-deploy iNET Debian 12 + Gitleaks/SCA + Monitoring) thông qua một Pull Request riêng có thành viên cùng nhóm bấm **Approve** theo đúng quy ước `AGENTS.md` §10.
4. **Tự động trích xuất & Đóng gói Bộ Minh chứng TC2.6 hoàn chỉnh:**
   - Viết script nhỏ trích xuất bảng thống kê trực tiếp từ GitHub API (`gh run list` / deployments API) chứng minh bằng con số định lượng không thể chối cãi:
     - **Số chặng pipeline:** ≥ 6 chặng tự động hoàn chỉnh.
     - **Tỉ lệ build xanh:** ≥ 90%.
     - **Số lượt triển khai tự động thành công lên `https://smashpro.cloud`:** ≥ 10 lượt trải theo các đợt hoàn thiện sản phẩm.
     - **Thời gian trung bình từ commit → lên server (Lead Time):** ≤ 15 phút (nhờ 4-way Test Sharding & Build Once).
     - **Bộ ảnh chụp minh chứng trực quan đưa vào Slide & Phụ lục Luận văn:** Sơ đồ 6+ chặng xanh trên GitHub Actions, Kho Docker Package trên `ghcr.io`, Kết quả JSON của `https://smashpro.cloud/health/ready`, Giao diện tìm kiếm Log JSON tập trung, Tin nhắn cảnh báo Discord Webhook thực tế và Màn hình diễn tập `/srv/smashpro/rollback.sh` hoàn tất dưới 3 giây.

### 5.4. Số liệu thực tế trích xuất trực tiếp từ GitHub Actions của dự án (Baseline trước khi push bản nâng cấp — 13/12/2026)

Khi chạy công cụ mới [`npm run cicd:evidence`](<../../../../../scripts/collect-cicd-evidence.mjs>) kết nối trực tiếp lên GitHub API của `tahnhuy/badminton-platform`, hệ thống ghi nhận bức tranh thực tế rất rõ ràng:

| Chỉ số trên GitHub Actions (đến 13/12/2026) | Số liệu thực tế đang có | Phát hiện kỹ thuật & Hành động đã xử lý |
| :--- | :---: | :--- |
| **Tỉ lệ build xanh của workflow `CI`** | **86,36%** (`19/22` lượt đạt) | Đã vượt Mức 4 (`≥ 80%`); chỉ cần thêm **8 lượt chạy CI xanh liên tiếp** (`27/30 = 90,00%`) là cán chuẩn **Mức 5 (`≥ 90%`)**. |
| **Số lượt tự động Deploy thành công (`main`)** | **5 lượt** (gần nhất: Run #24 ngày 06/12) | Đã xác nhận luồng CD tự động trên GitHub đã chạy thật và đạt chuẩn Mức 4 (`≥ 5 lần`); chỉ cần thêm **5 đợt merge vào `main`** là cán chuẩn **Mức 5 (`≥ 10 lần`)**. |
| **Thời gian chạy trung bình của `CI + CD`** | **24,08 phút** (Run #23 PR tốn `32,2 phút`, Run #24 Deploy tốn `29,0 phút`) | Trước cải tiến đã chạm/vượt sát ngưỡng 30 phút. Với **4-way Test Sharding (`CICD-02`) + Build Once (`CICD-03`)**, thời gian chạy mới sẽ rút xuống vùng **≤ 12–15 phút (Đạt Mức 5)**. |
| **Nguyên nhân `E2E Nightly` bị hủy/đỏ gần đây** | Runs #26, #27, #28, #30 đều bị **`cancelled` ở phút thứ `45,2 – 45,4`** | Phát hiện nguyên nhân gốc: 88 tệp Playwright chạy 1 luồng đụng trần `timeout-minutes: 45` cũ! **Đã khắc phục triệt để** trong [`.github/workflows/e2e-nightly.yml`](<../../../../../.github/workflows/e2e-nightly.yml>) bằng cách bật **2-way Playwright Sharding (`--shard=1/2` và `2/2`)** kéo thời gian E2E ban đêm xuống còn **~20 phút** kèm nâng trần an toàn `60 phút` và cảnh báo Discord. |

### 5.5. Kết quả thực nghiệm lượt chạy đầu tiên trên GitHub Actions (PR #65 `ci/upgrade-tc2-6 → develop` — 13/12/2026)

Ngay ở lượt chạy thực tế đầu tiên trên GitHub Actions (PR #65), kiến trúc pipeline mới đã chứng minh hiệu quả định lượng rõ rệt:

| Chặng thực thi trên GitHub Runner | Thời gian đo thực tế | Nhận xét kỹ thuật |
| :--- | :---: | :--- |
| `security` (Gitleaks + SCA Gate) | **25 giây** | Hoàn tất quét toàn bộ lịch sử Git + kiểm định phụ thuộc trong dưới nửa phút. |
| `lint-and-build` (Lint BE/FE + Migration + Build Once `release.tgz`) | **52 giây** | Cổng chặn sớm (Fail-Fast) hoàn tất toàn bộ biên dịch và đóng gói dưới 1 phút. |
| `backend-test (1/4 .. 4/4)` (147 tệp test tích hợp trên 4 Postgres 16) | **`6m 05s` – `9m 34s`** *(Shard 1: 9m34s, Shard 2: 6m56s, Shard 3: 8m41s, Shard 4: 6m05s)* | **Giảm hơn 3,3 lần** so với PR #23 trước cải tiến (`32m 12s`) và giảm > 6 lần so với chạy đơn luồng cục bộ (`61,1 phút`). |

**Phát hiện hồi quy giá trị từ việc mở rộng CI sang nhánh `develop`:**
- Lượt chạy đầu tiên trên PR #65 đã lập tức phát hiện **2 kiểm thử lịch sử bị lệch (stale migration assertions)** tồn đọng từ các PR tuần trước từng gộp trực tiếp vào `develop` khi nhánh này chưa bật CI:
  1. `social-step1-migrations.test.ts`: thiếu 4 khóa cấu hình `MEDIA_VIDEO_*` mới bổ sung ở PR #63 (migration `0057`) trong danh sách loại trừ `laterKeys` của bài test seed lịch sử `0012`.
  2. `mm21-migration.test.ts`: hai cột `capacity` và `min_players` đã được mở sang nullable theo `flow_version` tại PR #60 (migration `0054`), làm lệch kỳ vọng `NOT NULL` cứng từ thời migration `0014`.
- Cả 2 tệp kiểm thử đã được đồng bộ lại ngay trên PR #65 mà không cần thay đổi logic nghiệp vụ. Đây là minh chứng thực tế thuyết phục nhất trong luận văn cho hiệu quả của việc mở rộng cổng CI sang nhánh tích hợp `develop`.

## Đối chiếu máy chủ thật và hiệu chỉnh công cụ — 13/12/2026

Đã kiểm tra trực tiếp qua SSH chỉ đọc theo yêu cầu người dùng. Cấu trúc releases/current/shared, service smashpro và PostgreSQL Compose khớp phần nền của công cụ; máy đang chạy commit 1867700, chưa có FFmpeg/rollback/ready. Nginx trả HTML 200 cho đường dẫn ready khi chưa có route proxy riêng; vì vậy HTTP 200 không đủ làm bằng chứng backend/DB khỏe. DB có 49 migration 0000–0048, checksum đều khớp local; còn 9 migration 0049–0057, chưa chạy trên máy chủ trong lượt này.

Sau khi người dùng đồng ý, đã sửa tại local: EXIT trap để xử lý cả explicit exit và tín hiệu bắt được, kiểm tra readiness JSON/DB/version đúng REVISION, giới hạn đường dẫn dọn và bảo vệ bản phục hồi. Chế độ rollback legacy phải chọn rõ, chỉ áp dụng khi ready 404 và kiểm tra thêm MainPID/cwd, liveness cùng SELECT 1. Backup cũ không có COMPLETE được giữ nguyên; chưa xác minh khả năng phục hồi của các bản này. Hướng dẫn mới yêu cầu staging, đối chiếu, sao lưu công cụ/cấu hình và giữ chứng chỉ HTTPS hiện hữu.

24/24 ca kiểm thử vận hành đạt trong thư mục tạm với dịch vụ/DB giả lập; lint/TypeScript, build backend và cú pháp script đạt. Đây là bằng chứng kiểm thử local, **không phải kết quả triển khai, rollback hoặc phục hồi DB thành công trên VPS**. Không đo/cam kết thời gian rollback hoặc RAM Vector từ lượt kiểm tra này. Chưa áp dụng bản hiệu chỉnh trên máy chủ, chưa chạy migration, seed/reset hoặc dọn dữ liệu nghiệp vụ.
