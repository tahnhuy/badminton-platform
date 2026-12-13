# Kế hoạch 26 — Nâng cấp toàn diện CI/CD & Vận hành đạt chuẩn Mức 5 (TC2.6)

- **Ngày lập:** 12/12/2026
- **Trạng thái:** `DRAFT` *(Chờ người dùng rà soát và xác nhận từng hạng mục trước khi triển khai — tuân thủ `.agents/AGENTS.md` §5)*
- **Mục tiêu trọng tâm:** Nâng cấp hệ thống CI/CD và vận hành của dự án `badminton-platform` (SmashPro) từ khung **Mức 4 (3,75 – 4,25 điểm)** lên trọn vẹn **Mức 5 – Xuất sắc (4,5 – 5,0 điểm)** theo bộ tiêu chí chấm đồ án **TC2.6 (Triển khai CI/CD và vận hành)**, đồng thời hỗ trợ trực tiếp cho **TC2.4 (Chất lượng mã nguồn)** và **TC5 (Phản biện kỹ thuật trước hội đồng)**.
- **Bối cảnh hạ tầng thực tế:**
  - Mã nguồn: Monolith PERN (`backend/` Node.js 22 + Express + TypeScript + Drizzle; `frontend/` React 19 + Vite 8 + Tailwind v4).
  - Quy mô kiểm thử hiện tại: **147 file test Backend** (`*.test.ts`) và **88 file test E2E Frontend** (`*.spec.ts`).
  - Máy chủ triển khai (Cloud Server iNET — `https://smashpro.cloud`): Debian 12, **1 vCPU, 2 GB RAM, 20 GB SSD** (theo cấu hình thực tế tại Kế hoạch 25). Mọi giải pháp nâng cấp bắt buộc phải **gọn nhẹ, không làm tràn RAM hoặc đầy ổ đĩa 20 GB** của VPS.
- **Tài liệu liên quan:**
  - **Báo cáo phân tích kỹ thuật chi tiết từng đợt (Chỗ dở → Giải pháp → Lý do → Số liệu Trước/Sau):** [`docs/reports/Bao_Cao_Trien_Khai_CICD_TC2_6.md`](../reports/Bao_Cao_Trien_Khai_CICD_TC2_6.md)
  - Workflow hiện hành: [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml), [`.github/workflows/e2e-nightly.yml`](../../.github/workflows/e2e-nightly.yml)
  - Tài liệu vận hành hiện có: [`docs/guides/cicd-github-actions-tong-quan.md`](../guides/cicd-github-actions-tong-quan.md), [`docs/guides/cd-github-actions-inet.md`](../guides/cd-github-actions-inet.md), [`docs/guides/video-runtime.md`](../guides/video-runtime.md)
  - Tiêu chí chấm điểm: [`docs/reports/Rubric_Do_An_Mon_Hoc_CNPM_v2.docx.md`](../reports/Rubric_Do_An_Mon_Hoc_CNPM_v2.docx.md) (Mục TC2.6, Quy tắc chặn điểm G6, Minh chứng số 9)
  - Kiến trúc hệ thống: [`docs/architecture/tech-stack.md`](../architecture/tech-stack.md) *(Lưu ý: mọi cập nhật vào file kiến trúc dùng chung này phải đi qua PR có thành viên nhóm review theo `AGENTS.md` §10)*.

---

## 1. Bảng đối chiếu yêu cầu Mức 5 (TC2.6) và khoảng trống cần lấp

| Yêu cầu Mức 5 trong Rubric TC2.6 | Hiện trạng dự án (12/12/2026) | Khoảng trống cần giải quyết | Mã hạng mục xử lý |
| :--- | :--- | :--- | :--- |
| **1. Pipeline có ≥ 6 chặng:**<br>`build` → `lint/phân tích tĩnh` → `test` → `quét bảo mật/phụ thuộc` → `đóng gói (Docker)` → `triển khai tự động` | Đã có Build, Lint Frontend (`oxlint` + `check:ui`), Verify Migrations, Test + Coverage, Đóng gói `release.tgz`, Auto Deploy SSH. | • Thiếu chặng **Quét bảo mật/phụ thuộc** tự động trên CI.<br>• Backend chưa có bước **Lint / bắt biến thừa** trên CI.<br>• Đóng gói đang là Tarball, chưa có bước **Đóng gói Docker**. | `CICD-04`<br>`CICD-05`<br>`CICD-06` |
| **2. Độ ổn định & Tần suất:**<br>Tỉ lệ build xanh **≥ 90%**; **≥ 10 lần** triển khai tự động trong kỳ, trải đều | Workflow CD đã có trong `ci.yml`, nhưng tài liệu ghi chưa xác minh lượt deploy thật; thiếu cấu hình `ffmpeg`/Nginx mới của tính năng video trên VPS. | • Xác minh & chạy thông suốt luồng CD thật lên VPS.<br>• Giữ kỷ luật pre-push để build xanh ≥ 90% và tích lũy ≥ 10 lần deploy. | `CICD-01`<br>`CICD-10` |
| **3. Thời gian từ commit → lên môi trường triển khai:**<br>**≤ 15 phút** *(Mức 4 là ≤ 30 phút)* | 147 file test Backend chạy tuần tự 1 luồng + coverage (`timeout: 90m`), cộng thêm Job `deploy` cài lại npm và build lại lần 2. | • Chia luồng chạy test song song (**Test Sharding**).<br>• Build 1 lần, tái sử dụng Artifact ở Job Deploy. | `CICD-02`<br>`CICD-03` |
| **4. Secret, Phiên bản & Rollback:**<br>Quản lý secret qua nền tảng; có đánh phiên bản và khả năng rollback | Đã dùng GitHub Secrets/Variables + `shared/backend.env` (600); đã có thư mục `releases/<sha>` + symlink `current` + backup DB. | • Mới lưu SHA, chưa đánh **Git Tag phiên bản (`v1.x.y`)**.<br>• Chưa đóng gói sẵn script `rollback.sh` & biên bản diễn tập rollback.<br>• Cần tự dọn release/backup cũ để không tràn ổ **20 GB**. | `CICD-09`<br>`CICD-10` |
| **5. Giám sát sau triển khai:**<br>Health check + **Log tập trung** + **Cảnh báo (Alert)** | Đã có `GET /health` tĩnh, check `SELECT 1` lúc deploy, và JSON logger ghi vào `journalctl`. | • `/health` chưa kiểm tra kết nối DB thực tế lúc vận hành.<br>• Chưa đẩy JSON log ra dashboard **Log tập trung**.<br>• Chưa có **Cảnh báo tự động** (Telegram/Discord) khi CI/Web lỗi. | `CICD-07`<br>`CICD-08`<br>`CICD-09` |

---

## 2. Chi tiết 10 hạng mục cải tiến (Phân tích & Triển khai tuần tự)

### Hạng mục 1 (`CICD-01`): Xác minh luồng CD thực tế & Đồng bộ hạ tầng Video trên VPS iNET
- **Nơi thực hiện:** Giao diện Web GitHub (`Settings → Secrets/Variables`) + SSH trên VPS iNET (`103.72.98.54`).
- **Vấn đề hiện tại:**
  1. Tài liệu CD ghi nhận cần xác minh lượt deploy tự động end-to-end đầu tiên trên GitHub Actions (tránh rủi ro dính quy tắc chặn điểm **G6**: pipeline lỗi lúc bảo vệ bị khống chế ≤ 2,75 điểm).
  2. Tính năng Video riêng tư vừa hoàn thành ngày 12/12/2026 yêu cầu `ffmpeg`/`ffprobe` trên máy chạy Node và `client_max_body_size 820m;` trên Nginx, nhưng kịch bản chuẩn bị VPS ban đầu chưa có bước này.
- **Công việc sẽ làm:**
  1. Kiểm tra đủ 5 Repository Secrets (`DEPLOY_HOST`, `DEPLOY_PORT`, `DEPLOY_USER`, `DEPLOY_SSH_KEY`, `DEPLOY_KNOWN_HOSTS`) và Actions Variable (`VITE_SUPPORT_CONTACT`).
  2. Trên VPS iNET: xác nhận đã cài `ffmpeg`, cập nhật cấu hình Nginx cho upload video và kiểm tra quyền thực thi `/srv/smashpro/deploy.sh` + `/etc/sudoers.d/smashpro-cd`.
  3. Chạy thử nghiệm 1 lượt deploy từ nhánh `main` và xác nhận `Deployed <SHA>` thành công trên `https://smashpro.cloud`.
- **Minh chứng thu được:** Link GitHub Actions run xanh từ đầu đến cuối + kết quả `systemctl status smashpro` trên VPS.

---

### Hạng mục 2 (`CICD-02`): Rút ngắn thời gian chạy Test xuống < 8 phút bằng Test Sharding
- **Nơi thực hiện:** Mã nguồn dự án ([`.github/workflows/ci.yml`](../../.github/workflows/ci.yml), kiểm tra tương thích với [`backend/vitest.config.ts`](../../backend/vitest.config.ts)).
- **Vấn đề hiện tại:** 147 file test Backend chạy tuần tự trên 1 máy ảo duy nhất (`fileParallelism: false`) kèm đo coverage khiến thời gian chờ kéo dài, đe dọa trực tiếp ngưỡng **≤ 15 phút** (Mức 5) và thậm chí **≤ 30 phút** (Mức 4).
- **Giải pháp kỹ thuật:**
  - Sử dụng `strategy.matrix.shard: [1, 2, 3, 4]` của GitHub Actions để tách Job test Backend ra **4 máy ảo Ubuntu chạy song song**.
  - Mỗi máy ảo tự khởi tạo 1 service `postgres:16-alpine` độc lập ở cổng `5433` → hoàn toàn không xung đột dữ liệu giữa các file test mà không phải sửa code `cleanTestDatabase()`.
  - Chạy Vitest với cờ `--shard=${{ matrix.shard }}/4`.
  - Quyết định cách thu thập Coverage: dùng `--coverage.reporter=json` trên từng shard rồi gộp ở một job nhẹ cuối, hoặc giữ đo coverage theo cấu hình chuẩn sao cho vẫn đảm bảo gate độ phủ dòng lệnh `≥ 70%` cho TC2.5.
- **Điểm cần chốt trước khi làm:** Chọn số luồng shard tối ưu (`3` hoặc `4` shard) và cách gộp báo cáo coverage để không ảnh hưởng bộ script tổng hợp báo cáo TC2.5 trong `docs/reports/testing/`.
- **Tiêu chí hoàn thành:** Tổng thời gian pha Test Backend trên GitHub Actions giảm xuống còn **~6 – 8 phút**, 100% test pass.

---

### Hạng mục 3 (`CICD-03`): Áp dụng "Build Once, Deploy Anywhere" — Không build lặp lại ở Job Deploy
- **Nơi thực hiện:** Mã nguồn dự án ([`.github/workflows/ci.yml`](../../.github/workflows/ci.yml)).
- **Vấn đề hiện tại:** Job `backend` và `frontend` đã chạy `npm ci` + `npm run build`, nhưng sang Job `deploy` lại tiếp tục chạy `npm ci` và `npm run build` lại từ đầu cho cả 2 thư mục (tốn thêm 2–3 phút và biên dịch 2 lần cùng một commit).
- **Giải pháp kỹ thuật:**
  - Truyền biến build-time `VITE_SUPPORT_CONTACT: ${{ vars.VITE_SUPPORT_CONTACT }}` ngay tại bước build của `frontend` (hoặc job đóng gói trung gian `package`).
  - Đóng gói sẵn `release.tgz` (gồm `backend/dist`, SQL migrations, `backend/package*.json`, `frontend/dist`) accompanied bởi mã băm kiểm tra toàn vẹn `release.tgz.sha256` và tải lên GitHub Actions Artifact (retention ngắn 1–3 ngày).
  - Job `deploy` chỉ tải đúng artifact đó xuống, đối chiếu `sha256sum -c` và đẩy qua `scp`/`ssh` lên VPS.
- **Tiêu chí hoàn thành:** Job `deploy` rút xuống chỉ còn **~1 – 2 phút**; tổng thời gian từ lúc commit vào `main` đến khi lên web đạt **≤ 12 phút (Đạt chuẩn Mức 5 ≤ 15 phút)**.

---

### Hạng mục 4 (`CICD-04`): Bổ sung chặng Quét bảo mật & Phụ thuộc tự động (Security & Secret Scan)
- **Nơi thực hiện:** Mã nguồn dự án ([`.github/workflows/ci.yml`](../../.github/workflows/ci.yml)).
- **Vấn đề hiện tại:** Nhóm đã thực hiện vá lỗ hổng thư viện (đạt **0 Critical / 0 High** theo [`security-triage.md`](../reports/testing/security-triage.md)) và quét Gitleaks cục bộ ở TC2.4, nhưng chưa đưa vào pipeline tự động khiến `ci.yml` thiếu mất 1 chặng cốt lõi của Mức 5.
- **Giải pháp kỹ thuật:**
  - Thêm job `security` chạy song song ngay đầu pipeline (chỉ tốn ~30–45 giây):
    1. **Dependency Vulnerability Scan (SCA):** Chạy `npm audit --audit-level=high` cho cả `backend/` và `frontend/` (chặn đứng mọi lỗ hổng mức High/Critical mới mà không bị báo đỏ giả bởi 2 cảnh báo Moderate đã được triage). Xuất kèm báo cáo JSON lưu làm artifact minh chứng.
    2. **Secret Leak Scan:** Chạy `gitleaks` quét lịch sử/commit để chặn tuyệt đối việc vô tình đẩy khóa API, mật khẩu DB hay private key vào Git.
  - Đưa `security` vào danh sách `needs:` của Job `deploy` (quét bảo mật phải xanh thì mới cho phép deploy).
- **Tiêu chí hoàn thành:** Pipeline hiển thị rõ ràng chặng `Security & Dependency Scan` chạy tự động và xanh trên mọi PR/push.

---

### Hạng mục 5 (`CICD-05`): Bổ sung Phân tích tĩnh & Bắt biến thừa / code thừa cho Backend
- **Nơi thực hiện:** Mã nguồn dự án (`backend/package.json`, cấu hình linter/tsconfig Backend, và `.github/workflows/ci.yml`).
- **Vấn đề hiện tại:** Frontend đã có `oxlint` + `check:ui` + `noUnusedLocals/noUnusedParameters`, trong khi Backend trên CI mới chỉ kiểm tra kiểu qua `tsc`, chưa có bước `lint` nên biến thừa, `import` thừa hoặc lỗi phân tích tĩnh ở Backend không bị chặn tự động.
- **Giải pháp kỹ thuật:**
  - Khảo sát nhanh số lượng biến/import thừa hiện có trong `backend/src`.
  - Tích hợp `oxlint` (nhẹ, chạy chỉ ~1 giây, đồng bộ công nghệ với `frontend/`, hoặc cờ kiểm tra tĩnh tương đương) vào script `npm run lint` của `backend`, cấu hình bắt lỗi biến/import không sử dụng và các lỗi logic phổ biến mà không phá vỡ code hiện hữu.
  - Đưa bước `npm run lint` vào `ci.yml` cho Backend.
- **Lưu ý quy tắc dự án:** Theo `AGENTS.md` §4 Rule 8, nếu thêm devDependency mới (`oxlint` vào `backend`) cần được bạn xác nhận rõ và cập nhật tài liệu nếu cần; hoặc có thể xem xét dùng ngay các cờ có sẵn của `tsc` (`noUnusedLocals`). Chúng ta sẽ phân tích kỹ ở bước thực hiện hạng mục này.
- **Tiêu chí hoàn thành:** Cả Backend và Frontend đều có bước `Lint / Static Analysis` tường minh trên pipeline với **0 lỗi**.

---

### Hạng mục 6 (`CICD-06`): Bổ sung chặng Đóng gói Container (`Dockerfile` & GitHub Container Registry)
- **Nơi thực hiện:** Mã nguồn dự án (`Dockerfile`, `.dockerignore`, `.github/workflows/ci.yml`).
- **Vấn đề hiện tại:** Rubric Mức 5 liệt kê chuỗi 6 chặng: *`build → lint/phân tích tĩnh → test → quét bảo mật/phụ thuộc → đóng gói (Docker) → triển khai tự động`*. Hiện tại dự án đóng gói bằng `release.tgz` để tiết kiệm tài nguyên trên VPS `1 vCPU / 2 GB RAM`.
- **Giải pháp kỹ thuật (2 phương án để nhóm lựa chọn khi vào chi tiết):**
  - **Phương án 6A (Khuyến nghị cho VPS 2 GB RAM — Đủ 6 chặng Docker trên CI + Giữ vận hành nhẹ trên VPS):**
    - Thiết kế `Dockerfile` multi-stage chuẩn công nghiệp (`node:22-bookworm-slim`, tích hợp sẵn `ffmpeg`, user non-root, `HEALTHCHECK`).
    - Thêm chặng `docker-package` trong `ci.yml`: tự động build Docker image và push lên **GitHub Container Registry (`ghcr.io/<owner>/badminton-platform:<version>`)** hoàn toàn miễn phí bằng `GITHUB_TOKEN`.
    - Trên VPS 2 GB RAM vẫn giữ cơ chế deploy symlink gọn nhẹ (hoặc sẵn sàng kéo image về chạy bất cứ lúc nào), đồng thời có lập luận kỹ thuật sắc bén trong báo cáo về việc cân đối overhead bộ nhớ trên VPS 1 core / 2 GB RAM.
  - **Phương án 6B (Triển khai bằng Docker Compose hoàn toàn trên VPS):**
    - Bước `deploy.sh` trên VPS chạy `docker compose pull && docker compose up -d` trực tiếp từ image vừa đẩy lên `ghcr.io` (bỏ được bước `npm ci --omit=dev` trên VPS, nhưng cần đo kỹ mức tiêu thụ RAM thực tế của VPS 2 GB khi chạy cả Postgres container + Backend container + FFmpeg).
- **Tiêu chí hoàn thành:** Pipeline có đủ **≥ 6 chặng rõ rệt**, có image được đóng gói và đánh tag phiên bản tự động.

---

### Hạng mục 7 (`CICD-07`): Nâng cấp Deep Health Check Endpoint (`/health` & `/health/ready`)
- **Nơi thực hiện:** Mã nguồn Backend ([`backend/src/app.ts`](../../backend/src/app.ts) + unit/integration test tương ứng) và script `deploy.sh`.
- **Vấn đề hiện tại:** Endpoint `GET /health` hiện chỉ trả cứng `200 OK` `{ status: 'ok' }`. Nếu container PostgreSQL bị treo hoặc mất kết nối sau khi deploy, `/health` vẫn báo `200 OK`, làm công cụ giám sát bên ngoài không phát hiện được sự cố.
- **Giải pháp kỹ thuật:**
  - Giữ phản hồi nhanh và bổ sung kiểm tra kết nối DB thực tế (`SELECT 1` với timeout ngắn ~2 giây), trả về HTTP `200` khi cả App và DB sẵn sàng, hoặc HTTP `503 Service Unavailable` khi mất kết nối DB.
  - Đính kèm các thông tin vận hành an toàn (không lộ cấu hình nhạy cảm): `status`, `database: 'up' | 'down'`, `uptimeSeconds`, `version` (đọc từ file `REVISION` hoặc biến môi trường nếu có), `timestamp`.
- **Tiêu chí hoàn thành:** `deploy.sh` và công cụ giám sát bên ngoài chỉ cần gọi 1 endpoint duy nhất để biết chắc chắn cả Node.js lẫn PostgreSQL đều khỏe mạnh và đang chạy đúng phiên bản mới.

---

### Hạng mục 8 (`CICD-08`): Thiết lập Giám sát Uptime & Cảnh báo tự động (Alerting 0 MB RAM)
- **Nơi thực hiện:**[`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) + GitHub Secrets + Dịch vụ Uptime miễn phí (UptimeRobot / Better Stack) + Nhóm Telegram hoặc Discord.
- **Vấn đề hiện tại:** Chưa có cơ chế cảnh báo (`alert`) khi pipeline build/deploy thất bại hoặc khi website `https://smashpro.cloud` gặp sự cố ngoài ý muốn (thiếu điều kiện cuối của Mức 5).
- **Giải pháp kỹ thuật (Tốn 0 MB RAM của VPS):**
  1. **Cảnh báo CI/CD (Pipeline Alert):** Tạo 1 Telegram Bot (hoặc Discord Webhook) của nhóm, lưu token vào GitHub Secrets. Thêm bước gửi thông báo tự động ở cuối `ci.yml` và `e2e-nightly.yml` báo rõ: *Trạng thái (Thành công/Thất bại), Nhánh, Commit/Version, Người thực hiện, Thời gian chạy, Link xem log*.
     - **Chính sách được duyệt ngày 13/12/2026:** Gửi kết quả cả PR thành công và thất bại sau khi CI hoàn tất. Tiếp tục báo triển khai, kiểm thử đêm và chạy tay; bỏ lượt bị hủy thông thường, giữ ngoại lệ báo lượt chạy tay bị hủy. Không gửi bù lịch sử.
  2. **Cảnh báo vận hành 24/7 (Runtime Uptime Alert):** Cấu hình UptimeRobot / Better Stack Uptime ping `https://smashpro.cloud/health` mỗi 1–5 phút; khi HTTP khác `200` hoặc timeout sẽ bắn cảnh báo tức thời vào cùng kênh Telegram/Discord của nhóm.
- **Tiêu chí hoàn thành:** Có tin nhắn cảnh báo thực tế (cả trường hợp Deploy thành công và trường hợp diễn tập lỗi) để chụp đưa vào hồ sơ minh chứng bảo vệ.

---

### Hạng mục 9 (`CICD-09`): Thiết lập Log tập trung nhẹ (Centralized Logging) & Tự động dọn ổ đĩa 20 GB
- **Nơi thực hiện:** Cấu hình trên VPS iNET + Dịch vụ Cloud Log miễn phí (Better Stack / Logtail hoặc Grafana Cloud Loki).
- **Vấn đề hiện tại:**
  1. Backend đã ghi log chuẩn JSON (`backend/src/shared/logging/logger.ts`) ra `journalctl`, nhưng chưa gom lên một giao diện Log tập trung để tìm kiếm, lọc theo `level: "error"` và trực quan hóa.
  2. Ổ đĩa VPS chỉ có **20 GB**, trong khi dự án có tính năng upload video MP4 (tối đa 100–200 MiB/video) và mỗi lần deploy lại sinh thêm 1 bản `node_modules` riêng + 1 bản `pg_dump`/tar backup mà chưa tự xóa bản cũ. Nếu deploy ≥ 10 lần rất dễ làm đầy 100% ổ đĩa gây sập DB!
- **Giải pháp kỹ thuật:**
  1. **Log tập trung không tốn RAM:** Không cài ELK/Loki lên VPS; chỉ cài agent đẩy log siêu nhẹ (`vector` hoặc `fluent-bit`, tốn < 25 MB RAM) đọc từ `systemd-journald` (`smashpro.service` + `nginx`) đẩy thẳng lên Cloud Dashboard miễn phí của Better Stack (Logtail) hoặc Grafana Cloud.
  2. **Chính sách tự động dọn dung lượng (Retention Policy) trong `deploy.sh`:** Sau khi deploy và health check thành công, tự động giữ lại **5 bản `releases/` gần nhất** (loại trừ bản `current` và `previous`) và giữ lại **5–7 bản `smashpro-backups/` gần nhất** trên ổ cứng VPS (khuyến khích kéo các bản backup mốc quan trọng về máy cá nhân lưu trữ ngoài server).
- **Tiêu chí hoàn thành:** Có giao diện Web tìm kiếm log JSON tập trung theo thời gian thực; dung lượng `/srv` trên VPS luôn nằm trong ngưỡng an toàn sau nhiều lần deploy liên tiếp.

---

### Hạng mục 10 (`CICD-10`): Đánh phiên bản SemVer, Script `rollback.sh`, Branch Protection & Bộ Hồ sơ Minh chứng TC2.6
- **Nơi thực hiện:** Mã nguồn, VPS iNET, GitHub Settings và Tài liệu báo cáo.
- **Vấn đề hiện tại:**
  - Phiên bản mới chỉ đánh theo chuỗi SHA 40 ký tự, chưa có quy ước đánh phiên bản (`v1.0.0`, `v1.1.0`...) thân thiện khi báo cáo.
  - Lệnh rollback mới nằm trên giấy hướng dẫn, chưa thành script `/srv/smashpro/rollback.sh` sẵn sàng chạy 1 lệnh.
  - Cần kiểm tra bật Branch Protection trên GitHub và đồng bộ lại mục Deployment trong `docs/architecture/tech-stack.md` cho khớp thực tế.
  - Cần gom đủ **Hồ sơ minh chứng bắt buộc số 9** của Rubric để hội đồng chấm Mức 5 không bị vướng thủ tục.
- **Công việc sẽ làm:**
  1. **Versioning:** Hỗ trợ ghi nhận Git Tag (`v1.x.y`) cùng mã SHA ngắn vào file `REVISION` (ví dụ `v1.2.0 (29fdc07)`) và tạo GitHub Releases cho các mốc quan trọng.
  2. **Đóng gói & Diễn tập Rollback:** Tạo script `/srv/smashpro/rollback.sh [target_release]` an toàn (kiểm tra thư mục tồn tại, tráo symlink nguyên tử, khởi động lại và tự gọi `/health`), chạy diễn tập thật 1 lần trên server và lưu lại log minh chứng.
  3. **Bảo vệ nhánh & Đồng bộ tài liệu:** Bật Branch Protection trên nhánh `main` (bắt buộc các check CI xanh trước khi merge); tạo PR cập nhật trạng thái CI/CD trong `docs/architecture/tech-stack.md` có thành viên nhóm review.
  4. **Đóng gói Bộ Minh chứng TC2.6 (Theo Mục 8 STT 9 của Rubric):**
     - Bảng thống kê lịch sử chạy pipeline đạt **tỉ lệ xanh ≥ 90%** và **≥ 10 lần deploy tự động thành công**.
     - Sơ đồ kiến trúc pipeline 6+ chặng + ảnh chụp màn hình thời gian chạy **≤ 15 phút**.
     - Ảnh chụp GitHub Secrets, GitHub Environments (`production`), dashboard Log tập trung, tin nhắn Alert Telegram/Discord và log diễn tập `rollback.sh`.

---

## 3. Lộ trình thực hiện theo 4 Đợt (Từ dễ/nhanh nhất đến vận hành nâng cao)

Để làm tới đâu chắc chắn xanh tới đó và không làm gián đoạn việc phát triển tính năng khác của nhóm, chúng ta sẽ đi theo 4 đợt ngắn gọn:

```text
ĐỢT 1 — Nền tảng & Đủ 6 chặng trên Code (Làm ngay trong Repo)
  ├── CICD-04: Thêm Job Quét bảo mật & Phụ thuộc (npm audit + gitleaks)
  ├── CICD-05: Thêm Lint / Bắt code thừa cho Backend
  └── CICD-07: Nâng cấp Deep Health Check (/health kiểm tra cả DB & version)

ĐỢT 2 — Tốc độ ≤ 15 phút & Đóng gói chuẩn Mức 5 (Làm ngay trong Repo)
  ├── CICD-02: Bật Test Sharding 4 luồng song song cho 147 file test Backend
  ├── CICD-03: Tái sử dụng Build Artifact (không build 2 lần)
  └── CICD-06: Đóng gói Dockerfile Multi-stage & đẩy lên ghcr.io

ĐỢT 3 — Vận hành VPS an toàn, Rollback & Dọn đĩa 20 GB (GitHub Settings + VPS iNET)
  ├── CICD-01: Đồng bộ ffmpeg/Nginx trên VPS & xác minh luồng CD tự động
  ├── CICD-09 (phần đĩa): Tự động dọn các bản release/backup cũ giữ 5 bản gần nhất
  └── CICD-10 (phần vận hành): Script rollback.sh + Đánh Git Tag phiên bản SemVer

ĐỢT 4 — Giám sát, Cảnh báo & Chốt Hồ sơ Minh chứng 5.0/5.0 điểm
  ├── CICD-08: Gắn cảnh báo Telegram/Discord cho cả GitHub Actions & UptimeRobot
  ├── CICD-09 (phần log): Đẩy JSON log từ VPS lên Cloud Dashboard tập trung (Free)
  └── CICD-10 (phần hồ sơ): Bật Branch Protection, PR đồng bộ tech-stack.md & xuất báo cáo minh chứng TC2.6
```

---

## Hiệu chỉnh sau khi kiểm tra máy chủ — 13/12/2026

Người dùng đã đồng ý sửa và kiểm thử tại local sau lượt kiểm tra SSH chỉ đọc, sau đó yêu cầu commit/push nhánh để đưa qua review vào develop. Phạm vi: sửa xử lý lỗi triển khai, xác minh đúng phiên bản/DB, bảo vệ phạm vi dọn release/backup, hỗ trợ kiểm tra bản cũ khi quay lại có chủ đích, và thay hướng dẫn chép đè bằng quy trình sao lưu/đối chiếu. Chưa cho phép merge develop/main, cập nhật máy chủ, chạy migration hoặc dọn dữ liệu trong lượt này. Không thay đổi trạng thái phê duyệt của các hạng mục khác trong kế hoạch.

Hiện trạng đã xác minh: current là commit 1867700, service/user smashpro; PostgreSQL Compose service postgres, user/database smashpro, chỉ công bố 127.0.0.1:5433; shared và private uploads đúng cấu trúc. Nginx có SSL Certbot, giới hạn 50m, API timeout 120s và chưa chuyển health về backend. FFmpeg và rollback chưa có. /health nội bộ 200 nhưng /health/ready nội bộ 404; qua Nginx đường dẫn ready trả HTML 200. DB có 49 migration 0000–0048, checksum đều khớp local; còn 9 migration 0049–0057. Chưa chạy hoặc chứng minh tương thích toàn bộ nhóm migration trên dữ liệu thật.

Tiêu chí nghiệm thu local: lỗi trước bảo trì không ảnh hưởng service/current; lỗi trong bảo trì luôn dừng backend và giữ dấu vết để xử lý, không tự rollback DB; chỉ báo thành công khi readiness JSON có DB up và version đúng REVISION; quay về bản cũ không có ready phải chọn rõ chế độ kiểm tra liveness + đúng tiến trình/thư mục + SELECT 1. Dọn chỉ nhận thư mục có tên đúng mẫu, không theo symlink, giữ bản current/bản phục hồi và không xóa backup chưa hoàn chỉnh. Kiểm thử bằng tiến trình shell trong thư mục tạm, giả lập thao tác dịch vụ/DB; không dùng tài nguyên máy chủ hoặc dữ liệu dev. Cập nhật hướng dẫn và báo cáo kết quả trước bàn giao.

Đã hoàn tất hiệu chỉnh local: 24/24 ca shell trong thư mục tạm đạt; backend lint/TypeScript và build đạt, cú pháp từng script và git diff check đạt. Có release-common.sh dùng chung cho deploy/rollback, phải cài cùng bộ công cụ. Backup cũ không có COMPLETE được giữ nguyên. Hướng dẫn đã có staging/checksum/diff/sao lưu cấu hình, giữ SSL Certbot, kiểm tra trước/sau triển khai và giới hạn chế độ legacy. Cảnh báo cấu hình Vite native loader sẵn có trong Vitest; chưa đo thời gian/RAM vận hành của bộ mới trên VPS. Bàn giao trên nhánh ci/discord-alert-duration theo yêu cầu commit/push của người dùng; không kết nối lại hoặc thay đổi máy chủ trong lượt sửa local, chưa triển khai.

## 4. Bảng theo dõi tiến độ thực hiện

Cập nhật vận hành 13/12 sau khi người dùng merge PR #67 vào develop (a16e292): người dùng đã sao lưu cấu hình, cài FFmpeg/FFprobe 5.1.9 và 4 script. Trợ lý được phép hoàn tất Nginx: giữ SSL, xác nhận 820m/timeout 300s, thêm proxy health, kiểm tra cú pháp và reload đạt; website/liveness HTTPS 200, ready 404 từ ứng dụng cũ. Sau đó được phép tạo dump và DB sao chép riêng để thử 9 migration: phục hồi, nâng 49→58, chạy lại và đối chiếu dữ liệu cũ 82 bảng đều đạt; kiểm tra riêng cập nhật bank default/config/history đúng thiết kế. DB thử đã dọn, giữ dump/báo cáo riêng quyền root. DB đang phục vụ vẫn 49 migration, PID/revision backend không đổi. Chưa merge main, triển khai mã ứng dụng hoặc chạy dọn kèo; review CLI dọn tại hướng dẫn riêng ghi hai phụ thuộc mới cần xử lý trước apply. Các trạng thái CODE READY trong bảng không được hiểu là đã phát hành mã mới hoặc hoàn tất giám sát cloud.

| Mã | Hạng mục | Thực hiện tại | Trạng thái | Ghi chú / Quyết định chốt |
| :--- | :--- | :--- | :---: | :--- |
| `CICD-01` | Xác minh luồng CD thật & đồng bộ `ffmpeg`/Nginx trên VPS | GitHub Web + VPS | `CODE READY` (13/12/2026) | Đã xác nhận GitHub API có 5 lượt deploy `main` xanh; đã tạo `scripts/server/deploy.sh` & `nginx-smashpro.conf` (mở `/health` + `820m`) — chờ copy lên VPS theo hướng dẫn |
| `CICD-02` | Test Sharding (chia 4 luồng song song cho Backend test) | Repo (`.github/`) | `DONE` (13/12/2026) | Bật `matrix.shard: [1..4]` + `backend/scripts/merge-coverage.mjs` gộp blob & kiểm định ngưỡng tổng ≥ 70% (đồng thời bật 2-way shard cho `e2e-nightly.yml` chữa lỗi timeout 45,4m) |
| `CICD-03` | Build Once, Deploy Anywhere (tái sử dụng Build Artifact) | Repo (`.github/`) | `DONE` (13/12/2026) | Build 1 lần tại `lint-and-build` (`release.tgz` 2,3 MB + chữ ký SHA-256 + `REVISION` SemVer); Job `deploy` chỉ tải & verify SHA-256 |
| `CICD-04` | Chặng Quét bảo mật & Phụ thuộc (`npm audit` + `gitleaks`) | Repo (`.github/`) | `DONE` (12/12/2026) | Vá `ws@8.23.2`, `react-router-dom@^7.18.7`; thêm `scripts/check-security-audit.mjs` (guard `SEC-04`), `.gitleaksignore` (5 false-positives TC2.4) & job `security` trong `ci.yml` |
| `CICD-05` | Chặng Phân tích tĩnh & Bắt code thừa cho Backend | Repo (`backend/`) | `DONE` (12/12/2026) | Dọn 37 điểm code/import thừa; bật `noUnusedLocals`/`noUnusedParameters` + `oxlint --deny-warnings` (0 warnings, ~50ms) & đưa vào `ci.yml` |
| `CICD-06` | Đóng gói `Dockerfile` Multi-stage & đẩy lên `ghcr.io` | Repo (`Dockerfile`) | `DONE` (13/12/2026) | Đã chốt Phương án 6A: Multi-stage `Dockerfile` + `.dockerignore` (`USER=node`, `ffmpeg`, `HEALTHCHECK /health/ready`, build local pass 97,9s, image 1,41 GB vs tarball 2,3 MB) & tự động push `ghcr.io` bằng `GITHUB_TOKEN` |
| `CICD-07` | Nâng cấp Deep Health Check (`/health` check DB + version) | Repo (`backend/`) | `DONE` (12/12/2026) | Giữ `GET /health` (liveness) & thêm `GET /health/ready` (DB `SELECT 1` timeout 2s, `version`, `uptimeSeconds`, `503` an toàn khi lỗi; 6/6 test pass) |
| `CICD-08` | Cảnh báo tự động (Discord Webhook cho Pipeline + Uptime) | Repo + Discord | `CODE READY` (13/12/2026) | Đã tích hợp `scripts/send-discord-alert.mjs` vào `ci.yml` & `e2e-nightly.yml` — chờ dán `DISCORD_WEBHOOK_URL` & Uptime monitor theo hướng dẫn |
| `CICD-09` | Log tập trung Cloud (Free) & Tự dọn ổ đĩa 20 GB | Repo + VPS | `CODE READY` (13/12/2026) | Đã tích hợp auto-retention giữ 5 bản trong `deploy.sh` + `smashpro-backup` & cấu hình `scripts/server/vector-logtail.toml` (< 25 MB RAM) |
| `CICD-10` | Đánh phiên bản SemVer, `rollback.sh`, Branch Protection & Minh chứng | Tổng hợp | `CODE READY` (13/12/2026) | Đã tạo `scripts/server/rollback.sh`, `scripts/collect-cicd-evidence.mjs` (`npm run cicd:evidence`) & hướng dẫn thực hành 15 phút tại `docs/guides/huong-dan-hoan-tat-cicd-vps-discord.md` |
