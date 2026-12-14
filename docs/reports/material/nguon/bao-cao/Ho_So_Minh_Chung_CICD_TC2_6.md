# Hồ sơ minh chứng triển khai CI/CD và vận hành — TC2.6

> **Phục vụ Mục 8 (STT 9) — Rubric Đồ án môn học CNPM:** *"Tệp cấu hình pipeline, lịch sử các lần chạy và triển khai, link môi trường đã triển khai."*

- **Đề tài:** Nền tảng số hóa hệ sinh thái cầu lông — **SmashPro** (`badminton-platform`)
- **Thời điểm trích xuất & xác minh thực tế:** `13/12/2026 14:51 (UTC+7)`
- **Bản phát hành đang chạy trên Production:** Commit `c06f1a6` (`c06f1a6ee1f55ffaf5b7661288189522a218af59`) — triển khai tự động qua GitHub Actions **Run #32** (`11,9 phút`)
- **Tài liệu kỹ thuật kèm theo:**
  - Phân tích chi tiết từng đợt cải tiến (Trước – Sau): [`docs/reports/Bao_Cao_Trien_Khai_CICD_TC2_6.md`](<Bao_Cao_Trien_Khai_CICD_TC2_6.md>)
  - Kế hoạch nâng cấp 10 hạng mục: [`docs/plans/26_ke-hoach-nang-cap-cicd-tc2-6.md`](<../../../../plans/26_ke-hoach-nang-cap-cicd-tc2-6.md>)

---

## 1. Liên kết Môi trường Đã Triển khai & Xác minh Trực tiếp

| Hạng mục | Liên kết trực tiếp (URL) | Trạng thái xác minh thực tế (`13/12/2026 14:51`) |
| :--- | :--- | :--- |
| **Website Production (HTTPS)** | https://smashpro.cloud | Hoạt động ổn định (Nginx 1.22.1 + TLS Let's Encrypt, tên miền Mắt Bão, VPS iNET Debian 12) |
| **Deep Readiness Health Check** | https://smashpro.cloud/health/ready | `HTTP 200 OK`, `Cache-Control: no-store`, kiểm tra trực tiếp PostgreSQL pool (`latencyMs: 1ms`) |
| **Liveness Health Check** | https://smashpro.cloud/health | `HTTP 200 OK` (`{"status":"ok","message":"Badminton Platform API is running"}`) |
| **Kho mã nguồn GitHub** | https://github.com/tahnhuy/badminton-platform | Nhánh phát hành `main`, nhánh tích hợp `develop` |
| **Lịch sử Pipeline CI/CD** | https://github.com/tahnhuy/badminton-platform/actions/workflows/ci.yml | Active — 7 chặng tự động hoàn chỉnh |
| **Môi trường GitHub `production`** | https://github.com/tahnhuy/badminton-platform/deployments/production | Đã ghi nhận các lượt triển khai chính thức tới `https://smashpro.cloud` |
| **Kho Container (`ghcr.io`)** | https://github.com/tahnhuy/badminton-platform/pkgs/container/badminton-platform | Tự động đóng gói & đẩy Multi-stage Docker image từ `main` |

### Kết quả kiểm chứng trực tiếp `GET https://smashpro.cloud/health/ready` (`13/12/2026 14:51 UTC+7`)

```http
HTTP/1.1 200 OK
Server: nginx/1.22.1
Content-Type: application/json; charset=utf-8
Cache-Control: no-store
```

```json
{
  "status": "ready",
  "version": "sha-c06f1a6 (c06f1a6ee1f55ffaf5b7661288189522a218af59)",
  "uptimeSeconds": 1658,
  "checks": {
    "database": {
      "status": "up",
      "latencyMs": 1
    }
  },
  "timestamp": "2026-12-13T07:51:29.236Z"
}
```

---

## 2. Danh mục Tệp Cấu hình Pipeline & Hạ tầng Vận hành (Pipeline-as-Code)

Pipeline chính [`.github/workflows/ci.yml`](<../../../../../.github/workflows/ci.yml>) được thiết kế theo kiến trúc **7 chặng tuần tự + song song**:

```text
  PR (develop/main) / Push (main)
    ├──► [1. security]        Gitleaks (quét secret lịch sử Git) + SCA (npm audit gate)
    └──► [2. lint-and-build]  bash -n (VPS scripts) + Lint BE/FE (oxlint, check:ui, strict tsc)
                              + Verify Migrations + Build 1 lần -> release.tgz (2,3 MB) + SHA-256
              │
              ▼
         [3. backend-test]    4 máy ảo Ubuntu + 4 PostgreSQL 16 chạy song song (Shard 1/4 .. 4/4)
                              chạy toàn bộ 147 tệp Unit / Integration / API test + FFmpeg
              │
              ▼
         [4. coverage-gate]   Gộp 4 blob kết quả -> backend.json + gộp 4 bản đồ V8 coverage
                              -> Khóa sổ ngưỡng core line coverage >= 70%
              │
              ▼
         [5. docker-package]  Đóng gói Multi-stage Dockerfile (USER=node, ffmpeg, HEALTHCHECK)
                              (PR: verify build | main: push ảnh container lên ghcr.io)
              │
              ▼ (Chỉ kích hoạt khi merge/push lên nhánh main)
         [6. deploy]          Tải release.tgz -> xác thực sha256sum -c -> SCP/SSH lên VPS iNET
                              -> Backup DB & media -> Migrate -> Tráo symlink current -> /health/ready
              │
              ▼ (Chạy if: always())
         [7. notify]          Gửi cảnh báo Rich Embed (kèm tổng thời lượng Xm Ys) về Discord Webhook
```

### Bảng tra cứu các tệp cấu hình nguồn trong Repository

| Nhóm cấu hình | Đường dẫn tệp trong Repo | Vai trò chính |
| :--- | :--- | :--- |
| **Workflow CI/CD chính** | [`.github/workflows/ci.yml`](<../../../../../.github/workflows/ci.yml>) | Điều phối toàn bộ 7 chặng từ kiểm tra PR đến tự động triển khai Production |
| **Workflow E2E (tắt định kỳ)** | [`.github/workflows/e2e-nightly.yml`](<../../../../../.github/workflows/e2e-nightly.yml>) | Bộ Playwright E2E chia 2 shard; hiện đặt `disabled_manually` để tập trung pipeline chính `≤ 15 phút` |
| **Đóng gói Container** | [`Dockerfile`](<../../../../../Dockerfile>), [`.dockerignore`](<../../../../../.dockerignore>) | Multi-stage build (`node:22-bookworm-slim`), cài `ffmpeg`, chạy `USER node`, tích hợp `HEALTHCHECK /health/ready` |
| **Cổng Bảo mật & Secret** | [`scripts/check-security-audit.mjs`](<../../../../../scripts/check-security-audit.mjs>), [`.gitleaksignore`](<../../../../../.gitleaksignore>) | Chặn mọi lỗ hổng `Critical/High` mới, kiểm tra biên giới code `SEC-04` (`exceljs/unzipper`), quản lý 5 fingerprint cảnh báo giả |
| **Phân tích tĩnh (Lint)** | [`backend/.oxlintrc.json`](<../../../../../backend/.oxlintrc.json>), [`backend/tsconfig.json`](<../../../../../backend/tsconfig.json>), [`frontend/.oxlintrc.json`](<../../../../../frontend/.oxlintrc.json>), [`frontend/scripts/check-ui.mjs`](<../../../../../frontend/scripts/check-ui.mjs>) | Bắt lỗi cú pháp, biến/import thừa (`noUnusedLocals`/`noUnusedParameters`) và chuẩn Design System DS01 |
| **Gộp Coverage 4 Shard** | [`backend/scripts/merge-coverage.mjs`](<../../../../../backend/scripts/merge-coverage.mjs>), [`backend/vitest.config.ts`](<../../../../../backend/vitest.config.ts>) | Gộp bản đồ coverage từ 4 runner và khóa cổng độ phủ dòng lệnh `≥ 70%` |
| **Deep Health Check** | [`backend/src/routes/health/healthRoutes.ts`](<../../../../../backend/src/routes/health/healthRoutes.ts>), [`backend/src/__tests__/health.test.ts`](<../../../../../backend/src/__tests__/health.test.ts>) | Cung cấp `/health` (liveness) và `/health/ready` (readiness kiểm tra PostgreSQL timeout 2s, trả `503` an toàn) |
| **Cảnh báo & Minh chứng** | [`scripts/send-discord-alert.mjs`](<../../../../../scripts/send-discord-alert.mjs>), [`scripts/collect-cicd-evidence.mjs`](<../../../../../scripts/collect-cicd-evidence.mjs>) | Gửi thẻ cảnh báo Discord (kèm thời gian chạy) và trích xuất tự động bảng thống kê lịch sử CI/CD |
| **Kịch bản vận hành VPS** | [`scripts/server/deploy.sh`](<../../../../../scripts/server/deploy.sh>), [`scripts/server/rollback.sh`](<../../../../../scripts/server/rollback.sh>), [`scripts/server/smashpro-backup`](<../../../../../scripts/server/smashpro-backup>), [`scripts/server/nginx-smashpro.conf`](<../../../../../scripts/server/nginx-smashpro.conf>), [`scripts/server/vector-logtail.toml`](<../../../../../scripts/server/vector-logtail.toml>) | Triển khai nguyên tử qua symlink `current`, tự động giữ 5 bản chống tràn đĩa 20 GB, rollback 1 lệnh, Nginx `/health` & video `820m`, cấu hình đẩy log nhẹ |

---

## 3. Lịch sử Các Lần Chạy CI và Triển khai Tự động (Trích xuất từ GitHub API — `13/12/2026`)

### 3.1. Tổng hợp số liệu định lượng toàn kỳ (23/11/2026 – 13/12/2026)

| Chỉ số | Toàn kỳ (Run #1 – #32) | Giai đoạn sau nâng cấp (13/12/2026: Run #26 – #32) |
| :--- | :---: | :---: |
| **Tổng số lượt chạy `CI` hoàn tất** *(không tính 2 lượt `cancelled` do PR concurrency)* | **30 lượt** (`26` đạt, `4` thất bại) | **7 lượt** (`7` đạt, `0` thất bại) |
| **Tỉ lệ build xanh (`CI`)** | **86,67%** (`26/30`) | **100,00%** (`7/7` xanh liên tiếp) |
| **Số lượt `push main` thành công** | **6 lượt** (`23/11`, `29/11`, `01/12`, `03/12`, `06/12`, `13/12`) | **1 lượt** (Run #32, `c06f1a6`) |
| **Số lượt GitHub Deployment `production`** *(từ khi bật `environment: production` 01/12)* | **4 lượt** (`01/12`, `03/12`, `06/12`, `13/12`) | **1 lượt** (`Deployment #8508909181`) |
| **Thời gian từ commit → lên Production** | Trung bình trước sharding: `26,7 phút` (đỉnh `31,1m`) | **`11,9 phút`** (Run #32) — **nhanh gấp 2,44 lần**, trung bình 7 lượt mới **`13,14 phút`** |

### 3.2. Danh sách các lượt Triển khai Tự động lên nhánh `main` (Production `https://smashpro.cloud`)

| STT | Run # | Ngày triển khai | Commit SHA | Thời lượng | GitHub Deployment ID | Trạng thái | Liên kết minh chứng |
| :-: | :-: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | **#32** | `2026-12-13` | `c06f1a6` | **`11,9 phút`** | `8508909181` (`production`) | **SUCCESS** | [Run #32](https://github.com/tahnhuy/badminton-platform/actions/runs/49080563629) |
| 2 | **#24** | `2026-12-06` | `1867700` | `29,0 phút` | `8327130388` (`production`) | **SUCCESS** | [Run #24](https://github.com/tahnhuy/badminton-platform/actions/runs/47656355525) |
| 3 | **#20** | `2026-12-03` | `490fdb9` | `19,9 phút` | `8257831393` (`production`) | **SUCCESS** | [Run #20](https://github.com/tahnhuy/badminton-platform/actions/runs/47116139255) |
| 4 | **#17** | `2026-12-01` | `7e69a81` | `31,1 phút` | `8199107534` (`production`) | **SUCCESS** | [Run #17](https://github.com/tahnhuy/badminton-platform/actions/runs/46666656080) |
| 5 | **#13** | `2026-11-29` | `3bca5e0` | `28,3 phút` | *(trước khi gắn env)* | **SUCCESS** | [Run #13](https://github.com/tahnhuy/badminton-platform/actions/runs/46235803026) |
| 6 | **#6** | `2026-11-23` | `5bc2207` | `12,1 phút` | *(giai đoạn CI-only)* | **SUCCESS** | [Run #6](https://github.com/tahnhuy/badminton-platform/actions/runs/45150392085) |

### 3.3. Lịch sử 15 lượt chạy `CI` gần nhất (29/11/2026 – 13/12/2026)

| Run # | Nhánh | Sự kiện | Commit | Kết quả | Thời lượng | Ngày | Liên kết |
| :-: | :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **#32** | `main` | `push` | `c06f1a6` | **success** | **`11,9m`** | 2026-12-13 | [Xem log](https://github.com/tahnhuy/badminton-platform/actions/runs/49080563629) |
| **#31** | `develop` | `pull_request` | `020b7fb` | **success** | **`14,5m`** | 2026-12-13 | [Xem log](https://github.com/tahnhuy/badminton-platform/actions/runs/49078936772) |
| **#30** | `fix/matchmaking-cleanup-dependencies` | `pull_request` | `2dff983` | **success** | **`11,9m`** | 2026-12-13 | [Xem log](https://github.com/tahnhuy/badminton-platform/actions/runs/49076916900) |
| **#29** | `ci/discord-alert-duration` | `pull_request` | `81785c4` | **success** | **`11,9m`** | 2026-12-13 | [Xem log](https://github.com/tahnhuy/badminton-platform/actions/runs/49072388613) |
| **#28** | `chore/user-feedback-and-reports-20261212` | `pull_request` | `9311a77` | **success** | **`14,6m`** | 2026-12-13 | [Xem log](https://github.com/tahnhuy/badminton-platform/actions/runs/49065366185) |
| **#27** | `develop` | `workflow_dispatch` | `0d4b3f7` | **success** | **`13,6m`** | 2026-12-13 | [Xem log](https://github.com/tahnhuy/badminton-platform/actions/runs/49062558869) |
| **#26** | `ci/upgrade-tc2-6` | `pull_request` | `37d2fae` | **success** | **`13,6m`** | 2026-12-13 | [Xem log](https://github.com/tahnhuy/badminton-platform/actions/runs/49058866450) |
| **#25** | `ci/upgrade-tc2-6` | `pull_request` | `48eafb8` | failure *(bắt 2 test migration cũ lệch từ PR #60, #63)* | `10,7m` | 2026-12-13 | [Xem log](https://github.com/tahnhuy/badminton-platform/actions/runs/49057551941) |
| **#24** | `main` | `push` | `1867700` | **success** | `29,0m` | 2026-12-06 | [Xem log](https://github.com/tahnhuy/badminton-platform/actions/runs/47656355525) |
| **#23** | `develop` | `pull_request` | `a104d5e` | **success** | `32,2m` | 2026-12-06 | [Xem log](https://github.com/tahnhuy/badminton-platform/actions/runs/47653144776) |
| **#22** | `develop` | `pull_request` | `a3abad1` | failure | `31,9m` | 2026-12-06 | [Xem log](https://github.com/tahnhuy/badminton-platform/actions/runs/47637677849) |
| **#21** | `develop` | `workflow_dispatch` | `0776253` | **success** | `18,3m` | 2026-12-05 | [Xem log](https://github.com/tahnhuy/badminton-platform/actions/runs/47501037343) |
| **#20** | `main` | `push` | `490fdb9` | **success** | `19,9m` | 2026-12-03 | [Xem log](https://github.com/tahnhuy/badminton-platform/actions/runs/47116139255) |
| **#19** | `develop` | `pull_request` | `af3066e` | **success** | `17,8m` | 2026-12-03 | [Xem log](https://github.com/tahnhuy/badminton-platform/actions/runs/47112951939) |
| **#18** | `develop` | `pull_request` | `2b7f3f3` | failure | `19,2m` | 2026-12-03 | [Xem log](https://github.com/tahnhuy/badminton-platform/actions/runs/47108172548) |

---

## 4. Phân tích Đối chiếu Trung thực với Bảng Chấm điểm TC2.6 (Mức 5 — 4,5 đến 5,0 điểm)

| Điều kiện Mức 5 (Rubric TC2.6) | Hiện trạng thực tế (`13/12/2026 14:51`) | Mức độ đáp ứng |
| :--- | :--- | :---: |
| **1. Pipeline có ≥ 6 chặng** (`build → lint/phân tích tĩnh → test → quét bảo mật/phụ thuộc → đóng gói Docker → triển khai tự động`) | Đã vận hành thực tế **7 chặng xanh liên hoàn** trên `main` (Run #32): `security` → `lint-and-build` → `backend-test (4 shards)` → `coverage-gate (≥70%)` → `docker-package (ghcr.io)` → `deploy (iNET)` → `notify (Discord)`. | **Đạt trọn Mức 5 ✅** |
| **2. Thời gian từ commit → lên môi trường ≤ 15 phút** | Run #32 (full CI + Docker + Deploy thật lên `https://smashpro.cloud`) hoàn tất trong **`11,9 phút`** (trung bình 7 lượt gần nhất **`13,14 phút`**). | **Đạt trọn Mức 5 ✅** |
| **3. Quản lý Secret, đánh phiên bản & khả năng Rollback** | • **Secret:** 6 GitHub Secrets (`DEPLOY_*`, `DISCORD_WEBHOOK_URL`) + Actions Variable (`VITE_SUPPORT_CONTACT`) + `shared/backend.env` quyền `600`.<br>• **Rollback:** Atomic symlink `current` + backup DB/media trước migrate + `scripts/server/rollback.sh` 1 lệnh.<br>• **Đánh phiên bản:** Đã ghi `REVISION` (`sha-c06f1a6`) hiển thị trên `/health/ready`, nhưng **chưa tạo Git Tag SemVer** (`v1.0.0`, `v1.1.0`) trên GitHub (`tags = []`). | **Đạt ~95% Mức 5** *(nên tạo thêm 1 Git Tag `v1.1.0`)* |
| **4. Giám sát sau triển khai: Health Check, Log tập trung & Cảnh báo** | • **Health Check:** `https://smashpro.cloud/health/ready` đang chạy thật (`200 OK`, đo DB `latencyMs: 1ms`, `version`).<br>• **Cảnh báo (Alert):** Discord Webhook đã chạy thật (bắn thẻ kèm `⏱️ Thời gian chạy`).<br>• **Log tập trung & Uptime 24/7:** Đã có JSON logger & cấu hình mẫu [`vector-logtail.toml`](<../../../../../scripts/server/vector-logtail.toml>), cần xác nhận bật Vector + Better Stack/UptimeRobot và đính ảnh chụp Dashboard vào phụ lục. | **Đạt 2/3 mục** *(cần hoàn tất Log tập trung & Uptime monitor nếu chưa bật)* |
| **5. Tỉ lệ build xanh ≥ 90% & ≥ 10 lần triển khai tự động trong kỳ** | • **Tỉ lệ build xanh toàn kỳ:** **`86,67%` (`26/30`)** — đã vượt Mức 4 (`≥ 80%`), còn thiếu `3,33%` so với Mức 5 (`≥ 90%`); chuỗi mới sau cải tiến đang đạt **`100%` (`7/7`)**.<br>• **Số lần triển khai tự động:** Đạt **`6` lần `push main`** (`4` lần GitHub Deployment `production` từ 01/12) — đã đạt Mức 4 (`≥ 5`), còn thiếu `4` lần để cán mốc Mức 5 (`≥ 10`). | **Đạt Mức 4, sát ngưỡng Mức 5** |

---

## 5. Khuyến nghị 3 việc nhỏ cuối cùng để khóa cứng trọn vẹn 5,0 / 5,0 điểm trước khi nộp

1. **Gắn Git Tag phiên bản SemVer (`v1.1.0`) ngay trên nhánh `main` (30 giây):**
   ```bash
   git tag -a v1.1.0 c06f1a6 -m "Release v1.1.0: 7-stage DevSecOps CI/CD pipeline and deep readiness"
   git push origin v1.1.0
   ```
   *(Để mục Releases/Tags trên GitHub và trường `version` trên `/health/ready` hiện chuẩn `v1.1.0` ở lần deploy kế tiếp).*
2. **Đính kèm 4 ảnh chụp minh chứng trực quan vào Phụ lục Luận văn & Slide:**
   - Ảnh 1: Sơ đồ 7 chặng Xanh của **Run #32 (`11,9 phút`)** trên GitHub Actions.
   - Ảnh 2: Thẻ thông báo **Discord Webhook** báo Deploy thành công kèm `⏱️ Thời gian chạy ≤ 15m ✅`.
   - Ảnh 3: Kết quả JSON thật khi mở trình duyệt vào `https://smashpro.cloud/health/ready` (`"database": { "status": "up", "latencyMs": 1 }`) + màn hình diễn tập `/srv/smashpro/rollback.sh`.
   - Ảnh 4: Giao diện **Log tập trung** (Better Stack Telemetry) & **Uptime Monitor** (sau khi hoàn tất Bước 3 trong [`huong-dan-hoan-tat-cicd-vps-discord.md`](<../../../../guides/huong-dan-hoan-tat-cicd-vps-discord.md>)).
3. **Chạy lại `npm run cicd:evidence` ngay trước giờ in báo cáo:** Mỗi lần nhóm merge thêm PR hoàn thiện sản phẩm/báo cáo vào `develop → main`, cả **tỉ lệ build xanh** (`86,67% → ≥ 90%`) lẫn **số lượt triển khai tự động** (`6 → ≥ 10`) sẽ tự động cập nhật tăng lên; chỉ cần gõ lại lệnh `npm run cicd:evidence` để lấy bảng số liệu mới nhất cập nhật vào Mục 3 của hồ sơ này.
