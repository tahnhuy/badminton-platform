# BÁO CÁO CHẤT LƯỢNG MÃ NGUỒN VÀ QUẢN LÝ CHẤT LƯỢNG — TC2.4

- **Dự án:** Badminton SmashPro.
- **Sinh viên:** 23110304, 23110226.
- **Thời điểm tổng hợp:** 13/12/2026 15:48 UTC+7.
- **Nhánh:** `report`.
- **SHA đối chiếu:** `b33f0312722c550edd1783ce0a24496c8447213b`.
- **Phạm vi:** mã nguồn backend/frontend tại HEAD; working tree chỉ có thay đổi tài liệu báo cáo. Kết quả dưới đây được đo lại trong lần đánh giá này, không sử dụng số liệu của báo cáo trước.

## 1. Đối chiếu TC2.4 mức 5

Theo [rubric TC2.4](Rubric_Do_An_Mon_Hoc_CNPM_v2.docx.md), mức 5 tương ứng 9,0–10 điểm.

| Điều kiện mức 5 | Kết quả mới nhất | Đánh giá |
|---|---|---|
| Phân lớp/mô-đun rõ ràng, đặt tên nhất quán, có coding convention; 0 lỗi lint | Backend tổ chức theo routes/controllers/services/repositories; frontend theo app/features và vùng dùng chung. Có conventions. Oxlint 1.97.0: backend 0 lỗi/0 cảnh báo, frontend 0 lỗi/97 cảnh báo. | Đạt metric **0 lỗi lint**; cảnh báo vẫn cần xử lý và tuân thủ kiến trúc cần review thủ công. |
| Phân tích tĩnh: 0 Blocker/Critical | SonarJS: **0 Blocker, 60 Critical**, 489 Major, 575 Minor; không có lỗi parser. | **Chưa đạt** yêu cầu 0 Critical. |
| Mã trùng lặp ≤3% | jscpd: **2,67%** dòng trùng lặp; 2.831/106.012 dòng theo cách đếm của công cụ. | **Đạt** trong phạm vi đo được công bố. |
| ≥90% số tuần trong kỳ có commit | **13/13 = 100%** khoảng tuần liên tiếp từ 13/09 đến 12/12/2026 có commit; ngày 13/12 cũng có commit. | Đạt trong khoảng quan sát; đối chiếu lại nếu lịch học kỳ chính thức có phạm vi khác. |
| ≥90% thay đổi qua PR có review; commit có ý nghĩa | 61 PR merged; 3 PR có review của người khác trước merge, tương đương **4,92% theo số PR**. Còn thông điệp commit sơ lược. | **Chưa chứng minh đạt**. Tỷ lệ theo PR không thay thế tỷ lệ thay đổi; cần ánh xạ commit/thay đổi duy nhất tới PR đã review. |
| 0 secret/khóa API lộ, có công cụ quét; cấu hình qua biến môi trường | Gitleaks: 0 phát hiện ở lịch sử HEAD; snapshot tệp được Git theo dõi có 5 phát hiện, đã phân loại là dữ liệu mẫu/định danh; **0 secret thật được xác nhận**. Có environment config và mẫu `.env.example`. | Đáp ứng trong phạm vi quét và phân loại; không bao phủ tệp bị ignore, máy chủ hoặc mọi remote ref. |
| Có README, cài đặt, sơ đồ triển khai; danh mục nợ kỹ thuật và kế hoạch | Có tài liệu tiếp nhận; sơ đồ tại mục 5; danh mục nợ và kế hoạch tại mục 6. | Có hồ sơ; các khoản nợ đang mở chưa được coi là đã xử lý. |

**Kết luận:** hiện chưa đạt đủ điều kiện mức 5 do còn 60 issue Critical trong phân tích tĩnh và chưa chứng minh được tỷ lệ ≥90% thay đổi đi qua PR có review.

## 2. Phân tích tĩnh, lint và mã trùng lặp

### 2.1. Công cụ và phạm vi đo

Các công cụ audit được cài riêng trong `/tmp/tc24-current/tools`, không thêm dependency hoặc sửa cấu hình lint dự án.

| Công cụ | Phiên bản | Phạm vi và cấu hình |
|---|---|---|
| ESLint / SonarJS | 9.39.5 / 4.2.3 | 935 tệp TypeScript/TSX trong `backend/src` và `frontend/src`; `sonarjs.configs.recommended`; thông tin kiểu từ tsconfig; cognitive complexity mặc định 15; `allowInlineConfig: false`. |
| typescript-eslint parser | 8.74.0 | Đọc `backend/tsconfig.json` và `frontend/tsconfig.app.json`. |
| Oxlint backend | 1.97.0 | 601 tệp trong `backend/src`, 96 rule; chạy `--deny-warnings`; không có cấu hình override bổ sung. |
| Oxlint frontend | 1.97.0 | 618 tệp, 116 rule; dùng `frontend/.oxlintrc.json`; không nâng warning thành error. |
| jscpd | 4.0.5 | Source TypeScript/TSX, `min-lines=5`, `min-tokens=50`, mode mặc định mild; `max-lines=100000`, `max-size=10mb` để không bỏ các tệp lớn theo giới hạn mặc định. |
| Gitleaks | 8.30.1 | Quét lịch sử HEAD và snapshot các tệp Git theo dõi; `--redact=100`. |
| TypeScript | Backend 7.0.2; frontend 6.0.3 | Kiểm tra kiểu bằng tsconfig từng thành phần. |

SonarJS và jscpd loại trừ `node_modules`, `dist`, `__tests__`, `*.test.ts`, `*.spec.ts` và `db/migrations`; vẫn bao gồm code seed, script và helper nằm trong source. Phạm vi lint rộng hơn, có thể gồm tệp kiểm thử. Số tệp giữa các công cụ vì vậy không đồng nhất.

### 2.2. Kết quả SonarJS

| Severity | Số issue |
|---|---|
| Blocker | **0** |
| Critical | **60** |
| Major | 489 |
| Minor | 575 |
| **Tổng** | **1.124** |
| Lỗi parser nghiêm trọng | **0** |

Severity được ánh xạ theo `defaultSeverity` trong metadata chính thức SonarJS, source commit `8a0a31290f3e2c7e53242dae882078747b354f94`. Rule ID lấy từ tài liệu RSPEC của plugin; không có issue chưa ánh xạ. Đây là phép đo ESLint/SonarJS, không phải SonarQube Server. Tổng 1.124 diagnostic có mức ESLint error theo recommended profile; không đồng nghĩa có 1.124 lỗi trong lệnh lint Oxlint. Severity Critical ở đây là mức chất lượng mã theo SonarJS, không tự đồng nghĩa có lỗ hổng bảo mật Critical.

| Rule Critical | Số issue | Hướng xử lý |
|---|---|---|
| S3776 — `cognitive-complexity` | 55 | Tách hàm theo trách nhiệm, giảm nhánh lồng nhau; giữ nguyên transaction và hành vi. |
| S2871 — `no-alphabetical-sort` | 3 | Bổ sung comparator phù hợp với dữ liệu cần sắp xếp. |
| S3735 — `void-use` | 2 | Rà soát mục đích dùng toán tử `void`, viết lại biểu thức giữ nguyên ngữ nghĩa. |

Có 33 issue Critical ở backend và 27 ở frontend. Danh mục đầy đủ theo file/dòng: [sonar-critical-register.csv](quality/sonar-critical-register.csv). Các nhóm issue còn lại thường gặp gồm props chỉ đọc, điều kiện lồng nhau, API deprecated và template literal lồng nhau.

### 2.3. Lint và kiểm tra giao diện

| Hạng mục | Lỗi | Cảnh báo | Kết quả |
|---|---|---|---|
| Oxlint backend 1.97.0 | **0** | **0** | Exit 0 với `--deny-warnings`. |
| Oxlint frontend 1.97.0 | **0** | **97** | Exit 0. |
| Design-system guard | — | — | Đạt trên 378 tệp UI đã xây dựng lại; còn 1 stylesheet legacy. |

| Nhóm cảnh báo frontend | Số lượng |
|---|---|
| `react(set-state-in-effect)` | 59 |
| `react-hooks(exhaustive-deps)` | 11 |
| `react(only-export-components)` | 7 |
| `react(purity)` | 7 |
| `eslint(no-useless-escape)` | 4 |
| `react(incompatible-library)` | 3 |
| `react(immutability)` | 3 |
| `react(preserve-manual-memoization)` | 3 |
| **Tổng** | **97** |

97 cảnh báo là kết quả audit bằng Oxlint 1.97.0 vừa cài riêng; không suy ra mọi môi trường có binary Oxlint khác đều trả cùng số cảnh báo. Backend local chưa có binary Oxlint riêng nên dùng công cụ audit đã cài, thay vì ghi nhận lệnh `npm run lint` backend đã chạy thành công.

### 2.4. Mã trùng lặp

| Chỉ số jscpd | Giá trị |
|---|---|
| Tệp nguồn duy nhất trong thống kê | 933 |
| Tổng dòng theo công cụ | 106.012 |
| Đoạn trùng lặp | 244 |
| Dòng trùng lặp | 2.831 |
| **Tỷ lệ dòng trùng lặp** | **2,67%** |
| Tỷ lệ token trùng lặp | 2,21% |

Các thống kê định dạng của jscpd có thể đếm cùng tệp trong nhiều lớp ngôn ngữ; số `sources` tổng là 1.258, không phải 1.258 tệp duy nhất. Tỷ lệ 2,67% sử dụng đúng mẫu số do công cụ công bố, không phải số đo duplication của SonarQube.

## 3. Quét secret và cấu hình môi trường

### 3.1. Kết quả Gitleaks

| Phạm vi | Phát hiện thô | Phân loại | Kết quả |
|---|---|---|---|
| Lịch sử từ HEAD, cấu hình repository | 0 | Không có phát hiện | Exit 0. |
| Lịch sử từ HEAD, bỏ file `.gitleaksignore` | 0 | Không có phát hiện | Exit 0. |
| Snapshot các tệp Git theo dõi | 5 | 5 cảnh báo giả theo ngữ cảnh | Exit 1 do còn phát hiện thô; 0 secret thật được xác nhận. |

Gitleaks báo 264 commit được quét, khoảng 39,64 MB dữ liệu. HEAD có 335 commit reachable nếu tính bằng `git rev-list --count HEAD`; hai cách đếm khác nhau do cơ chế lấy diff/merge của công cụ. Không diễn giải số 264 thành số toàn bộ commit trong kho hoặc phạm vi mọi remote ref.

Snapshot gồm 1.846 tệp được Git theo dõi, lấy nội dung working tree tại lúc quét; không sao chép symlink hoặc tệp bị ignore. Giá trị phát hiện được che 100% trong log và JSON. Số liệu là kết quả công cụ và phân loại theo nội dung, không phải bảo đảm tuyệt đối không còn secret ở mọi môi trường.

### 3.2. Phân loại các phát hiện

| Vị trí hiện tại | Nội dung và vai trò | Kết luận |
|---|---|---|
| `backend/.env.example:61` | Regex nhận diện biến mẫu rỗng và tên biến kế tiếp. | Không có giá trị khóa được cung cấp. |
| `frontend/e2e/admin-users-ui.spec.ts:13` | Mật khẩu tạm giả trong response mock. | Fixture kiểm thử giao diện. |
| `backend/src/__tests__/wallet-top-up.test.ts:138` | Idempotency key cố định. | Định danh yêu cầu kiểm thử, không phải credential. |
| `backend/src/__tests__/social-step1-migrations.test.ts:175` | Storage key cố định trong fixture. | Dữ liệu kiểm thử migration. |
| `docs/architecture/frontend.md:75` | Figma file identifier. | Định danh tài liệu, không phải access token. |

`.gitleaksignore` của repository có 5 fingerprint ngoại lệ gắn với commit/file/rule/line của các trường hợp đã phân loại. Fingerprint lịch sử không nhất thiết có cùng số dòng với tệp hiện tại; lần quét bỏ file ignore cũng đã được thực hiện độc lập. Không bỏ qua cả thư mục mã hoặc toàn bộ rule.

Cấu hình ứng dụng được đọc qua environment, ví dụ `backend/src/shared/config/env.ts`; các tệp `backend/.env` và `frontend/.env` thuộc Git ignore. Các mẫu được theo dõi gồm `.env.example` tại root, backend và frontend. Không quét hoặc đưa giá trị cấu hình local bị ignore vào báo cáo.

## 4. Quản lý Git và coding convention

### 4.1. Tần suất commit

Sử dụng author date quy đổi UTC+7, phạm vi commit reachable từ SHA đối chiếu; có cả merge commit. Số lượng commit chỉ phục vụ đối chiếu, không dùng làm chỉ số năng suất cá nhân.

| Khoảng tuần | Thời gian | Số commit |
|---|---|---|
| 1 | 13/09/2026–19/09/2026 | 14 |
| 2 | 20/09/2026–26/09/2026 | 6 |
| 3 | 27/09/2026–03/10/2026 | 10 |
| 4 | 04/10/2026–10/10/2026 | 13 |
| 5 | 11/10/2026–17/10/2026 | 5 |
| 6 | 18/10/2026–24/10/2026 | 10 |
| 7 | 25/10/2026–31/10/2026 | 6 |
| 8 | 01/11/2026–07/11/2026 | 28 |
| 9 | 08/11/2026–14/11/2026 | 1 |
| 10 | 15/11/2026–21/11/2026 | 82 |
| 11 | 22/11/2026–28/11/2026 | 104 |
| 12 | 29/11/2026–05/12/2026 | 20 |
| 13 | 06/12/2026–12/12/2026 | 26 |

Có commit ở 13/13 khoảng tuần, đạt 100% trong khoảng quan sát. Đây là cửa sổ lịch được công bố để tái lập phép tính, không tự đồng nhất với cách đánh số tuần trong báo cáo tiến độ hoặc toàn bộ lịch học kỳ chính thức.

### 4.2. Pull Request và review

Đã truy vấn lại GitHub và đọc review submissions của 61 PR merged đến ngày 13/12/2026. Chỉ tính review `APPROVED`, `CHANGES_REQUESTED` hoặc `COMMENTED` do người khác tác giả PR gửi trước merge. Không tính tự review, merge commit hoặc yêu cầu review chưa có phản hồi.

| PR có review hợp lệ | Tác giả | Người review |
|---|---|---|
| [#44](https://github.com/tahnhuy/badminton-platform/pull/44) | tahnhuy | taidangdev |
| [#59](https://github.com/tahnhuy/badminton-platform/pull/59) | taidangdev | tahnhuy |
| [#69](https://github.com/tahnhuy/badminton-platform/pull/69) | taidangdev | tahnhuy |

Tỷ lệ theo số PR là 3/61 = 4,92%; 58 PR không có review submission được ghi nhận. Danh mục đối chiếu: [pr-review-register.csv](quality/pr-review-register.csv).

Rubric yêu cầu tỷ lệ **thay đổi** qua PR có review, vì vậy chưa thể dùng 4,92% để thay thế metric này. PR release có thể chứa thay đổi từ nhiều PR con; cần xác định nhánh đích, đơn vị thay đổi và ánh xạ commit/PR không trùng, gồm xử lý squash/merge và commit trực tiếp. Hiện chưa đủ dữ liệu tổng hợp để khẳng định đạt ≥90%.

### 4.3. Quy ước mã nguồn và commit

[Conventions](../architecture/conventions.md) công bố quy ước tên, kiến trúc, API, validation, database và kiểm thử. Backend phân lớp theo capability; hợp đồng liên mô-đun ở `contracts`, Zod schema ở `validation`. Frontend tổ chức feature và thành phần dùng chung. API dùng `/api/v1/`; database dùng `snake_case`; biến/hàm dùng `camelCase`, class/component/type dùng `PascalCase`.

Một số commit còn sơ lược như `18db9ed6 fix CI`, `cb9aab37 add payment`, `69c732da initial logic`. Cần cải thiện thông điệp ở thay đổi tiếp theo; không rewrite lịch sử chỉ để làm đẹp metric. `conventions.md` còn mô tả backend chưa có lint script, trong khi package.json và CI đã có; đây là khoản nợ tài liệu cần đồng bộ.

## 5. Kiểm tra kiểu, build và tài liệu tiếp nhận

| Hạng mục chạy lại | Kết quả |
|---|---|
| Backend TypeScript `tsc --noEmit` | Đạt, exit 0. |
| Frontend TypeScript `tsc -b --noEmit` | Đạt, exit 0. |
| Backend build | Đạt, exit 0. |
| Frontend build | Đạt, exit 0; còn cảnh báo chunk lớn hơn 500 kB. |

Lần đánh giá này không chạy lại bộ unit/integration/E2E; không đưa số lượng test cũ vào báo cáo chất lượng hiện tại.

Tài liệu tiếp nhận gồm [README](../../README.md), [hướng dẫn triển khai iNET](../guides/deploy-inet-debian12-matbao.md), [hướng dẫn CD](../guides/cd-github-actions-inet.md), [tech stack](../architecture/tech-stack.md) và [schema](../architecture/database-schema.md). Sơ đồ sau tóm tắt mô hình triển khai được mô tả trong tài liệu, không phải kết quả kiểm tra trực tiếp máy chủ.

```mermaid
flowchart LR
    Browser[Trình duyệt] --> Nginx[VPS iNET: Nginx + HTTPS]
    Nginx --> Frontend[Frontend React: tệp build]
    Nginx --> Backend[Backend Node.js / Express]
    Backend --> DB[(PostgreSQL nội bộ)]
    Backend --> Media[Media trên ổ đĩa]
    Actions[GitHub Actions] --> Artifact[Build artifact / Docker package]
    Actions --> Deploy[Deploy qua SSH]
    Artifact --> Deploy
    Deploy --> Backend
    Deploy --> Frontend
```

## 6. Danh mục nợ kỹ thuật và kế hoạch xử lý

Các khoản dưới đây đang mở; kế hoạch chưa được coi là kết quả đã hoàn thành. Nhóm cần phân công người thực hiện/review khi triển khai.

| Mã | Nợ kỹ thuật | Ưu tiên và kế hoạch | Điều kiện đóng |
|---|---|---|---|
| TD-01 | 60 issue Critical: 55 complexity, 3 sort, 2 void. | Cao, trước chốt mức đạt: xử lý theo danh mục file/dòng, giữ nguyên nghiệp vụ; chạy hồi quy phù hợp và đo lại. | 0 Blocker/Critical trên SHA mới, có kiểm thử liên quan. |
| TD-02 | Chưa chứng minh ≥90% thay đổi qua PR có review. | Cao, trước kết luận rubric: lập ánh xạ thay đổi/PR/review không trùng; review trước merge cho thay đổi tiếp theo, xem xét bảo vệ nhánh. | Có mẫu số rõ và kết quả truy vết được; không ghi review sau merge thành review trước merge. |
| TD-03 | 97 cảnh báo frontend. | Trung bình: ưu tiên effects/dependencies/immutability/purity; sửa theo module, không tắt rule hàng loạt. | Cảnh báo được xử lý hoặc giải trình; hồi quy tương ứng đạt. |
| TD-04 | 1 stylesheet legacy và cảnh báo chunk frontend lớn. | Trung bình: kiểm tra consumer, dọn CSS có kiểm soát; đo bundle và đánh giá chia chunk/lazy loading. | Có số đo trước/sau và không mất giao diện/hành vi. |
| TD-05 | Tài liệu conventions chưa khớp script lint backend; local thiếu backend Oxlint. | Cao trước bàn giao: đồng bộ tài liệu qua PR được review; chuẩn bị môi trường từ lockfile. | Tài liệu, script và môi trường cài đặt nhất quán. |
| TD-06 | Một số commit message chưa cụ thể. | Áp dụng cho thay đổi tiếp theo: nêu module và hành vi, review tiêu đề PR/commit. | Thông điệp mới rõ nghĩa, giữ nguyên lịch sử đã công bố. |

## 7. Minh chứng và tái lập

Raw JSON/log, cấu hình scan, tool lockfile và metadata được lưu tại `.local-artifacts/tc24-2026-12-13/` (Git ignore); công cụ chạy ở `/tmp/tc24-current/tools`. Các bảng CSV trong báo cáo là danh mục đối chiếu được chọn lọc. Khi nộp cần xuất/gắn bộ minh chứng, vì các tệp bị ignore không được đẩy lên GitHub.

Các lệnh đo chính, chạy từ thư mục dự án trừ khi có chỉ định:

```bash
# Phân tích SonarJS theo cấu hình tại mục 2.1
node /tmp/tc24-current/scan-sonar.cjs

# Lint backend (cwd backend)
/tmp/tc24-current/tools/node_modules/.bin/oxlint --deny-warnings --format json src

# Lint frontend và UI guard (cwd frontend)
/tmp/tc24-current/tools/node_modules/.bin/oxlint --format json
node scripts/check-ui.mjs

# Mã trùng lặp
/tmp/tc24-current/tools/node_modules/.bin/jscpd backend/src frontend/src \
  --format typescript,tsx --min-lines 5 --min-tokens 50 \
  --max-lines 100000 --max-size 10mb \
  --ignore '**/__tests__/**,**/*.test.ts,**/*.spec.ts,**/db/migrations/**,**/node_modules/**,**/dist/**' \
  --reporters json --output /tmp/tc24-current/evidence/duplication

# Quét lịch sử từ HEAD
/tmp/tc24-current/tools/gitleaks git --no-banner --redact=100 --log-opts=HEAD \
  --report-format json --report-path /tmp/tc24-current/evidence/gitleaks-history.json .

# Kiểm tra kiểu và build (cwd backend/frontend tương ứng)
# backend: node_modules/.bin/tsc --noEmit
# frontend: node_modules/.bin/tsc -b --noEmit
# mỗi thành phần: npm run build
```

Ánh xạ severity dùng metadata chính thức từ [source SonarJS đã ghim](https://github.com/SonarSource/SonarJS/tree/8a0a31290f3e2c7e53242dae882078747b354f94/sonar-plugin/javascript-checks/src/main/resources/org/sonar/l10n/javascript/rules/javascript). Không quy đổi severity bằng phỏng đoán từ mức error/warning của linter.
