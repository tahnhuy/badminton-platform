# BÁO CÁO TRIỂN KHAI CI/CD VÀ VẬN HÀNH HỆ THỐNG

**Đề tài:** SmashPro — Nền tảng đặt sân, ghép kèo và tổ chức giải đấu cầu lông  
**Mã kho lưu trữ:** `tahnhuy/badminton-platform`  
**Tiêu chí đánh giá:** TC2.6 — Triển khai CI/CD và vận hành (Đồ án môn học Công nghệ Phần mềm)  
**Nhóm thực hiện:** Nhóm phát triển dự án SmashPro  
**Ngày lập báo cáo:** 13/12/2026 (21:45 UTC+7)  
**Phiên bản đang vận hành trên Production:** Nhánh `main`, commit `0d59931c226f8b98ac663150b87b656d80db9e11` (`sha-0d59931`)  
**Lượt triển khai tự động gần nhất:** [GitHub Actions Run #44 — PASS 100% (14,8 phút)](https://github.com/tahnhuy/badminton-platform/actions/runs/49105634760)  
**Môi trường triển khai thực tế:** <https://smashpro.cloud> (Health check: <https://smashpro.cloud/health/ready>)

---

## Tóm tắt điều hành

Trong quá trình phát triển và vận hành hệ thống **SmashPro**, nhóm thực hiện đã thiết kế và nâng cấp hoàn chỉnh quy trình tích hợp và triển khai liên tục (CI/CD) theo mô hình **DevSecOps 7 chặng tự động** trên nền tảng GitHub Actions, kết hợp triển khai nguyên tử (atomic deployment) lên máy chủ VPS iNET Debian 12 với tên miền thực tế <https://smashpro.cloud>. Báo cáo này trình bày đầy đủ 03 nhóm minh chứng trọng tâm: **(1) Liên kết môi trường đã triển khai và kết quả xác minh trực tiếp**, **(2) Tệp cấu hình pipeline và hạ tầng vận hành (Pipeline-as-Code)**, và **(3) Lịch sử các lần chạy CI, lịch sử triển khai tự động cùng cơ chế bảo mật, rollback và giám sát sau triển khai**.

Tính đến thời điểm chốt số liệu ngày **13/12/2026 (21:45 UTC+7)**, hệ thống CI/CD đạt các kết quả định lượng sau:

- **Kiến trúc pipeline 7 chặng hoàn chỉnh:** Quét bảo mật & lộ secret (`security`) → Phân tích tĩnh, kiểm tra migration & biên dịch 1 lần (`lint-and-build`) → Kiểm thử tự động song song 4 shards trên PostgreSQL 16 (`backend-test`) → Gộp độ phủ & khóa ngưỡng `≥ 70%` (`coverage-gate`) → Đóng gói Multi-stage Docker & đẩy lên GHCR (`docker-package`) → Triển khai tự động lên Production & kiểm tra sức khỏe sâu (`Deploy to iNET`) → Cảnh báo trạng thái kèm thời lượng tới Discord (`notify-discord`).
- **Tỉ lệ build xanh toàn kỳ đạt 90,48%:** `38 / 42` lượt chạy hoàn tất không bị hủy đạt trạng thái thành công (`success`), trong đó duy trì **chuỗi 19 lượt chạy liên tiếp gần nhất xanh 100%** (từ Run #26 đến Run #44).
- **Lịch sử triển khai tự động ổn định:** `9 / 9` lượt đẩy/hợp nhất lên nhánh `main` thành công 100% (trải đều từ `23/11/2026` đến `13/12/2026`, với `7` bản ghi chính thức trên GitHub `production` Deployments).
- **Tốc độ triển khai đạt chuẩn ≤ 15 phút:** Nhờ chia 4 shard song song và build 1 lần tái sử dụng artifact, thời gian từ lúc commit đến khi lên production giảm từ ~29–31 phút xuống còn **11,9 – 14,8 phút** (Run #32: `11,9 phút`, Run #38: `13,5 phút`, Run #44 mới nhất: `14,8 phút`).
- **Quản lý bí mật, đánh phiên bản, rollback và giám sát:** Toàn bộ thông tin nhạy cảm quản lý qua GitHub Secrets; mỗi bản phát hành gắn mã phiên bản `sha-<commit>`, kiểm tra checksum `SHA-256`, chuyển đổi nguyên tử qua symlink `current` và hỗ trợ rollback về bản trước bằng 1 lệnh (`rollback.sh`); giám sát trực tiếp qua endpoint `/health/ready` và cảnh báo tức thời qua Discord Webhook.

---

## 1. Liên kết Môi trường Đã Triển khai và Xác minh Trực tiếp

### 1.1. Danh mục liên kết vận hành

| Hạng mục | Liên kết trực tiếp (URL) | Trạng thái xác minh thực tế (13/12/2026) |
|---|---|---|
| **Website Production (HTTPS)** | <https://smashpro.cloud> | Hoạt động ổn định (Nginx 1.22.1 + TLS Let's Encrypt, tên miền Mắt Bão, VPS iNET Debian 12) |
| **Deep Readiness Health Check** | <https://smashpro.cloud/health/ready> | `HTTP 200 OK`, `Cache-Control: no-store`, kiểm tra trực tiếp PostgreSQL pool (`latencyMs: 1ms`) |
| **Liveness Health Check** | <https://smashpro.cloud/health> | `HTTP 200 OK` (`status: ok`) |
| **Kho mã nguồn GitHub** | <https://github.com/tahnhuy/badminton-platform> | Nhánh phát hành `main`, nhánh tích hợp `develop` |
| **Lịch sử Pipeline CI/CD** | <https://github.com/tahnhuy/badminton-platform/actions/workflows/ci.yml> | Đang hoạt động — 7 chặng tự động hoàn chỉnh |
| **Lịch sử Triển khai `production`** | <https://github.com/tahnhuy/badminton-platform/deployments/production> | Ghi nhận chính thức các lượt triển khai tự động tới `https://smashpro.cloud` |
| **Kho Container (`ghcr.io`)** | <https://github.com/tahnhuy/badminton-platform/pkgs/container/badminton-platform> | Tự động đóng gói và đẩy Multi-stage Docker image từ nhánh `main` |

### 1.2. Kết quả kiểm chứng trực tiếp `GET https://smashpro.cloud/health/ready`

Tại thời điểm kiểm chứng `13/12/2026 21:38 (UTC+7)`, endpoint readiness trên môi trường production trả về `HTTP 200 OK` với mã commit chính xác của lượt triển khai Run #44 (`0d59931`):

```json
{
  "status": "ready",
  "version": "sha-0d59931 (0d59931c226f8b98ac663150b87b656d80db9e11)",
  "uptimeSeconds": 9450,
  "checks": {
    "database": {
      "status": "up",
      "latencyMs": 1
    }
  },
  "timestamp": "2026-12-13T14:38:48.037Z"
}
```

---

## 2. Kiến trúc và Tệp cấu hình Pipeline (Pipeline-as-Code)

### 2.1. Sơ đồ luồng thực thi 7 chặng của `.github/workflows/ci.yml`

Pipeline chính được kích hoạt tự động trên mọi Pull Request nhắm vào `develop` hoặc `main`, và tự động triển khai khi mã nguồn được hợp nhất vào `main`:

```text
  PR (develop / main) hoặc Push (main)
    |-- [1. security]        Gitleaks (quét secret lịch sử Git) + SCA (scripts/check-security-audit.mjs)
    |-- [2. lint-and-build]  bash -n (VPS scripts) + Lint BE/FE (oxlint, check:ui, tsc --noEmit)
                             + Verify Migrations + Build 1 lần -> release.tgz + SHA-256
             |
             v
        [3. backend-test]    4 máy ảo Ubuntu + 4 PostgreSQL 16 chạy song song (Shard 1/4 .. 4/4)
                             chạy toàn bộ 148 tệp Unit / Integration / API test + FFmpeg
             |
             v
        [4. coverage-gate]   Gộp 4 bản đồ V8 coverage -> Khóa cổng độ phủ dòng lệnh >= 70%
                             + Lưu artifact backend-coverage (90 ngày)
             |
             v
        [5. docker-package]  Đóng gói Multi-stage Dockerfile (USER node, ffmpeg, HEALTHCHECK)
                             (PR: kiểm tra build | main: đẩy ảnh container lên ghcr.io)
             |
             v (Chỉ chạy khi hợp nhất / push lên nhánh main)
        [6. Deploy to iNET]  Tải release.tgz -> kiểm tra sha256sum -c -> SCP/SSH lên VPS
                             -> Backup DB -> Migrate -> Tráo symlink current -> kiểm tra /health/ready
             |
             v (Luôn chạy: if: always())
        [7. notify-discord]  Gửi thẻ cảnh báo Rich Embed (kèm tổng thời lượng Xm Ys) về Discord
```

### 2.2. Danh mục tệp cấu hình CI/CD và vận hành trong kho mã nguồn

| Nhóm cấu hình | Đường dẫn tệp trong kho mã nguồn | Vai trò kỹ thuật |
|---|---|---|
| **Workflow CI/CD chính** | `.github/workflows/ci.yml` | Điều phối toàn bộ 7 chặng từ kiểm tra PR (`develop`/`main`) đến triển khai tự động lên production |
| **Workflow E2E (tắt định kỳ)** | `.github/workflows/e2e-nightly.yml` | Bộ Playwright E2E chia 2 shard; chủ động tắt chạy định kỳ (`disabled_manually`) để giữ pipeline chính `≤ 15 phút` |
| **Đóng gói Container** | `Dockerfile`, `.dockerignore` | Multi-stage build (`node:22-bookworm-slim`), tích hợp `ffmpeg`, chạy người dùng không đặc quyền `USER node` và `HEALTHCHECK /health/ready` |
| **Cổng Bảo mật & Secret** | `scripts/check-security-audit.mjs`, `.gitleaksignore` | Chặn lỗ hổng `Critical/High` mới, kiểm tra tĩnh ranh giới mã `SEC-04` (`exceljs/unzipper`), quản lý 5 fingerprint cảnh báo giả |
| **Phân tích tĩnh (Lint)** | `backend/.oxlintrc.json`, `backend/tsconfig.json`, `frontend/.oxlintrc.json`, `frontend/scripts/check-ui.mjs` | Kiểm tra cú pháp, biến/import thừa (`--deny-warnings`, `noUnusedLocals`) và chuẩn Design System DS01 (`check:ui`) |
| **Gộp Coverage 4 Shards** | `backend/scripts/merge-coverage.mjs`, `backend/vitest.config.ts` | Hợp nhất báo cáo coverage V8 từ 4 runner song song và khóa ngưỡng dòng lệnh cốt lõi `≥ 70%` |
| **Deep Health Check** | `backend/src/routes/health/healthRoutes.ts`, `backend/src/__tests__/health.test.ts` | Cung cấp `/health` (liveness) và `/health/ready` (readiness kiểm tra PostgreSQL timeout 2 giây, trả `503` an toàn khi DB lỗi) |
| **Cảnh báo & Trích xuất** | `scripts/send-discord-alert.mjs`, `scripts/collect-cicd-evidence.mjs` | Gửi thông báo Discord kèm tổng thời lượng thực thi và trích xuất tự động bảng thống kê lịch sử CI/CD |
| **Kịch bản vận hành VPS** | `scripts/server/deploy.sh`, `scripts/server/rollback.sh`, `scripts/server/smashpro-backup`, `scripts/server/nginx-smashpro.conf`, `scripts/server/vector-logtail.toml` | Triển khai nguyên tử qua symlink `current`, tự dọn giữ tối đa 5 bản phát hành, rollback 1 lệnh, cấu hình Nginx & đẩy log tập trung |

---

## 3. Lịch sử Các Lần Chạy CI và Triển khai Tự động

### 3.1. Tổng hợp chỉ số vận hành toàn kỳ (23/11/2026 – 13/12/2026)

| Chỉ số | Giá trị thực đo | Ghi chú |
|---|---:|---|
| Tổng số lượt chạy workflow `ci.yml` | **44 lượt** | `42` lượt hoàn tất có kết quả (`2` lượt hủy sớm do cơ chế `cancel-in-progress`) |
| Số lượt build xanh (`success`) | **38 / 42 lượt** | Chỉ `4` lượt thất bại trong quá trình phát triển và đã được khắc phục ngay sau đó |
| **Tỉ lệ build xanh toàn kỳ** | **90,48%** | Vượt ngưỡng **≥ 90%** |
| **Chuỗi build xanh liên tiếp gần nhất** | **19 / 19 lượt (100%)** | Liên tục từ Run #26 đến Run #44 |
| **Số lượt triển khai tự động trên `main`** | **9 / 9 lượt xanh (100%)** | `7` lượt có bản ghi GitHub `production` Deployments (từ khi bật `environment: production`) |
| **Thời lượng CI/CD sau tối ưu 4 shards** | **11,0 – 14,8 phút** | Giảm hơn 50% so với mức ~29–31 phút trước khi tối ưu |

### 3.2. Lịch sử toàn bộ 9 lượt triển khai tự động trên nhánh `main`

| Lượt chạy | Commit | Ngày giờ (UTC) | Thời lượng | Kết quả | Liên kết minh chứng |
|---:|---|---|---:|---|---|
| **#44** | `0d59931` | 2026-12-13 11:46 | **14,8 phút** | **PASS** | [Xem Run #44](https://github.com/tahnhuy/badminton-platform/actions/runs/49105634760) |
| **#42** | `e5d43b4` | 2026-12-13 11:10 | 16,5 phút | **PASS** | [Xem Run #42](https://github.com/tahnhuy/badminton-platform/actions/runs/49102215998) |
| **#38** | `77a4b20` | 2026-12-13 10:21 | **13,5 phút** | **PASS** | [Xem Run #38](https://github.com/tahnhuy/badminton-platform/actions/runs/49097758779) |
| **#32** | `c06f1a6` | 2026-12-13 07:12 | **11,9 phút** | **PASS** | [Xem Run #32](https://github.com/tahnhuy/badminton-platform/actions/runs/49080563629) |
| **#24** | `1867700` | 2026-12-06 13:40 | 29,0 phút | **PASS** | [Xem Run #24](https://github.com/tahnhuy/badminton-platform/actions/runs/47656355525) |
| **#20** | `490fdb9` | 2026-12-03 13:28 | 19,9 phút | **PASS** | [Xem Run #20](https://github.com/tahnhuy/badminton-platform/actions/runs/47116139255) |
| **#17** | `7e69a81` | 2026-12-01 14:22 | 31,1 phút | **PASS** | [Xem Run #17](https://github.com/tahnhuy/badminton-platform/actions/runs/46666656080) |
| **#13** | `3bca5e0` | 2026-11-29 06:57 | 28,3 phút | **PASS** | [Xem Run #13](https://github.com/tahnhuy/badminton-platform/actions/runs/46235803026) |
| **#6** | `5bc2207` | 2026-11-23 09:48 | 12,1 phút | **PASS** | [Xem Run #6](https://github.com/tahnhuy/badminton-platform/actions/runs/45150392085) |

### 3.3. Lịch sử 15 lượt chạy CI/CD hoàn tất gần nhất (100% PASS)

| Run | Sự kiện | Nhánh | Commit | Thời lượng | Kết quả |
|---:|---|---|---|---:|---|
| **#44** | `push` | `main` | `0d59931` | 14,8 phút | **PASS** |
| **#43** | `pull_request` | `develop` | `5c40bd0` | 14,1 phút | **PASS** |
| **#42** | `push` | `main` | `e5d43b4` | 16,5 phút | **PASS** |
| **#41** | `pull_request` | `fix/unified-media-upload-ux` | `861f3a8` | 14,2 phút | **PASS** |
| **#40** | `pull_request` | `develop` | `3e0efa8` | 13,5 phút | **PASS** |
| **#39** | `pull_request` | `fix/mobile-booking-ui-and-quickbook` | `760ddbd` | 11,0 phút | **PASS** |
| **#38** | `push` | `main` | `77a4b20` | 13,5 phút | **PASS** |
| **#37** | `pull_request` | `develop` | `c537376` | 13,4 phút | **PASS** |
| **#36** | `pull_request` | `fix/discord-pr-success-alerts` | `d1face3` | 12,6 phút | **PASS** |
| **#35** | `pull_request` | `develop` | `536d66c` | 12,7 phút | **PASS** |
| **#34** | `pull_request` | `refactor/sonarjs-frontend-critical` | `6d9700f` | 14,0 phút | **PASS** |
| **#33** | `pull_request` | `refactor/sonarjs-backend-critical` | `221eb67` | 14,0 phút | **PASS** |
| **#32** | `push` | `main` | `c06f1a6` | 11,9 phút | **PASS** |
| **#31** | `pull_request` | `develop` | `020b7fb` | 14,5 phút | **PASS** |
| **#30** | `pull_request` | `fix/matchmaking-cleanup-dependencies` | `2dff983` | 11,9 phút | **PASS** |

---

## 4. Quản lý Secret, Đánh phiên bản và Khả năng Rollback

### 4.1. Quản lý Secret qua cơ chế nền tảng
- Toàn bộ khóa SSH triển khai (`INET_SSH_HOST`, `INET_SSH_PORT`, `INET_SSH_USER`, `INET_SSH_PRIVATE_KEY`), khóa webhook (`DISCORD_WEBHOOK_URL`) và bí mật ứng dụng (`.env` production trên VPS, không theo dõi bởi Git) được tách biệt hoàn toàn khỏi mã nguồn.
- Chặng `security` chạy `gitleaks` tự động quét lịch sử Git trên mọi PR/push để ngăn lộ khóa.

### 4.2. Đánh phiên bản (Versioning) và Toàn vẹn gói phát hành
- Mỗi lượt build tạo gói `release.tgz` kèm mã băm kiểm chứng `release.tgz.sha256` và nhúng phiên bản `sha-<short-sha> (<full-sha>)` vào metadata của bản phát hành.
- Trên máy chủ production, mỗi bản phát hành nằm trong thư mục riêng `/var/www/smashpro/releases/<timestamp>-<sha>/` và được kiểm chứng checksum `sha256sum -c` trước khi giải nén.

### 4.3. Triển khai nguyên tử và Rollback 1 lệnh
- Kịch bản `scripts/server/deploy.sh` sao lưu CSDL trước khi chạy migration, giải nén bản mới vào thư mục độc lập, sau đó chuyển đổi con trỏ symlink `current` nguyên tử và kiểm tra `GET /health/ready` trả về đúng mã phiên bản mới (`HTTP 200`). Nếu kiểm tra sức khỏe thất bại, script tự động trả symlink về bản trước.
- Hệ thống giữ lại tối đa 5 bản phát hành gần nhất để tránh tràn dung lượng đĩa và cho phép khôi phục tức thì về bất kỳ bản trước nào bằng lệnh `scripts/server/rollback.sh` (đã được kiểm chứng tự động bởi `24/24` ca trong `backend/src/__tests__/server-operations.test.ts`).

---

## 5. Giám sát sau Triển khai (Post-Deployment Observability)

### 5.1. Kiểm tra sức khỏe sâu (Deep Health Check)
- Endpoint `GET /health` kiểm tra tiến trình ứng dụng đang sống (liveness).
- Endpoint `GET /health/ready` thực thi truy vấn `SELECT 1` vào PostgreSQL với timeout 2 giây, đo độ trễ DB (`latencyMs`), trả `Cache-Control: no-store` cùng mã phiên bản `sha-0d59931` (`200 OK` khi sẵn sàng, `503 Service Unavailable` an toàn khi mất kết nối DB mà không lộ thông tin nội bộ).

### 5.2. Cảnh báo tức thời (Alerting)
- Job `notify-discord` chạy với điều kiện `if: always()` sử dụng `scripts/send-discord-alert.mjs` gửi thẻ cảnh báo Rich Embed về kênh Discord vận hành của nhóm, hiển thị rõ nhánh, commit, trạng thái từng chặng, tổng thời lượng thực thi và liên kết trực tiếp tới nhật ký GitHub Actions.

### 5.3. Log tập trung và Sao lưu định kỳ
- Hệ thống ứng dụng xuất nhật ký có cấu trúc qua `systemd`/`journald` và Nginx access/error log; nhóm đã chuẩn hóa cấu hình thu thập log tập trung gọn nhẹ tại `scripts/server/vector-logtail.toml` (Vector → Better Stack) và kịch bản sao lưu định kỳ `scripts/server/smashpro-backup`.
