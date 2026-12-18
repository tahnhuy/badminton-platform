# BÁO CÁO TRIỂN KHAI CI/CD VÀ VẬN HÀNH HỆ THỐNG

**Đề tài:** SmashPro — Nền tảng đặt sân, ghép kèo và tổ chức giải đấu cầu lông  
**Kho mã nguồn:** `tahnhuy/badminton-platform`  
**Nội dung:** Tích hợp liên tục, triển khai liên tục và vận hành hệ thống trên môi trường thật  
**Nhóm thực hiện:** Nhóm phát triển dự án SmashPro  
**Ngày chốt số liệu:** 18/12/2026  
**Phiên bản đang vận hành:** Nhánh `main`, commit `2db39a2e25dc9fdf5db9cb4a84fba8690fc950a8` (`sha-2db39a2`), triển khai bởi [GitHub Actions Run #50](https://github.com/tahnhuy/badminton-platform/actions/runs/49747021769)  
**Môi trường triển khai:** <https://smashpro.cloud> — Trang trạng thái công khai: <https://smashpro.betteruptime.com>

---

## Tóm tắt

Nhóm thực hiện xây dựng quy trình tích hợp và triển khai liên tục (Continuous Integration / Continuous Deployment – CI/CD) cho nền tảng SmashPro trên GitHub Actions, theo hướng đưa kiểm tra bảo mật, phân tích tĩnh, kiểm thử và đóng gói vào cùng một luồng tự động trước khi phát hành. Mã nguồn hợp nhất vào nhánh `main` được triển khai nguyên tử lên máy chủ VPS iNET (Debian 12) tại tên miền <https://smashpro.cloud>, sau đó được giám sát liên tục bằng kiểm tra sức khỏe, log tập trung và cảnh báo.

Tính đến ngày 18/12/2026, các kết quả chính như sau:

- **Pipeline 7 chặng tự động:** quét secret và phụ thuộc → phân tích tĩnh, kiểm tra migration và build một lần → kiểm thử song song 4 shard trên PostgreSQL 16 → gộp độ phủ và khóa ngưỡng độ phủ dòng lệnh 70% → đóng gói Docker → triển khai production → gửi thông báo Discord.
- **Tỉ lệ build xanh toàn kỳ 89,13%** (`41/46` lượt chạy hoàn tất). Riêng giai đoạn vận hành pipeline 7 chặng (từ Run #25) đạt `22/24 = 91,67%`; lượt không đạt gần nhất do cổng quét secret chặn đúng chủ đích.
- **9/9 lượt triển khai tự động lên production thành công** trong giai đoạn 29/11/2026 – 16/12/2026, có `8` bản ghi chính thức trên GitHub Deployments.
- **Thời gian từ khi hợp nhất mã đến khi lên production** giảm từ khoảng 28–31 phút xuống **11,9 – 16,5 phút (trung vị 13,5 phút)** nhờ chia shard kiểm thử và tái sử dụng artifact build.
- **Quản lý bí mật, phiên bản và rollback:** bí mật nằm trong GitHub Secrets; mỗi bản phát hành gắn phiên bản `sha-<commit>` và mã băm SHA-256; chuyển phiên bản nguyên tử qua symlink, rollback bằng một lệnh.
- **Giám sát sau triển khai 4 lớp:** kiểm tra sức khỏe `/health/ready`, log tập trung (Vector → Better Stack), thông báo kết quả triển khai qua Discord và giám sát uptime 24/7 kèm trang trạng thái công khai.

---

## 1. Môi trường triển khai và liên kết vận hành

### 1.1. Danh mục liên kết

Các liên kết dưới đây cho phép kiểm chứng trực tiếp môi trường đang vận hành và lịch sử triển khai; danh mục được tổng hợp tại Bảng 1.1.

**Bảng 1.1. Danh mục liên kết vận hành**

| Hạng mục | Liên kết | Trạng thái xác minh (18/12/2026) |
|---|---|---|
| Website production (HTTPS) | <https://smashpro.cloud> | Hoạt động; Nginx 1.22.1, chứng chỉ TLS Let's Encrypt, VPS iNET Debian 12 |
| Kiểm tra sẵn sàng (readiness) | <https://smashpro.cloud/health/ready> | `HTTP 200`, kiểm tra trực tiếp kết nối PostgreSQL, trả phiên bản đang chạy |
| Kiểm tra hoạt động (liveness) | <https://smashpro.cloud/health> | `HTTP 200` (`status: ok`) |
| Trang trạng thái công khai | <https://smashpro.betteruptime.com> | Hiển thị trạng thái và tỉ lệ uptime của dịch vụ, cập nhật mỗi 3 phút |
| Kho mã nguồn | <https://github.com/tahnhuy/badminton-platform> | Nhánh phát hành `main`, nhánh tích hợp `develop` |
| Lịch sử pipeline | <https://github.com/tahnhuy/badminton-platform/actions/workflows/ci.yml> | 50 lượt chạy từ 23/11/2026 |
| Lịch sử triển khai production | <https://github.com/tahnhuy/badminton-platform/deployments/production> | 8 bản ghi triển khai chính thức |
| Kho container | <https://github.com/tahnhuy/badminton-platform/pkgs/container/badminton-platform> | Image Docker được đẩy tự động từ nhánh `main` |

Trang trạng thái công khai là kênh kiểm chứng độc lập với nhóm: bất kỳ ai có liên kết đều xem được trạng thái hiện tại và lịch sử uptime theo ngày mà không cần quyền truy cập máy chủ.

### 1.2. Kết quả kiểm tra sẵn sàng trên production

Kết quả gọi `GET https://smashpro.cloud/health/ready` lúc 15:17 ngày 18/12/2026 (UTC+7) xác nhận hệ thống đang chạy đúng phiên bản của Run #50 và kết nối cơ sở dữ liệu bình thường:

```json
{
  "status": "ready",
  "version": "sha-2db39a2 (2db39a2e25dc9fdf5db9cb4a84fba8690fc950a8)",
  "uptimeSeconds": 90178,
  "checks": {
    "database": { "status": "up", "latencyMs": 1 }
  },
  "timestamp": "2026-12-18T08:17:29.134Z"
}
```

Trường `version` khớp commit của lượt triển khai gần nhất, cho thấy mã nguồn trên nhánh `main` và phiên bản đang phục vụ người dùng là một. Độ trễ truy vấn cơ sở dữ liệu `1 ms` cho thấy kết nối giữa ứng dụng và PostgreSQL ổn định.

---

## 2. Kiến trúc pipeline và tệp cấu hình

### 2.1. Luồng thực thi của `.github/workflows/ci.yml`

Pipeline được kích hoạt trên mọi Pull Request nhắm vào `develop` hoặc `main`, và tự động triển khai khi mã nguồn được hợp nhất vào `main`. Các chặng được bố trí để lỗi rẻ (secret, cú pháp, kiểu dữ liệu) bị chặn sớm trước các chặng tốn thời gian (kiểm thử, đóng gói, triển khai).

Thứ tự phụ thuộc giữa các chặng như sau: `security` và `lint-and-build` chạy song song ngay khi có Pull Request hoặc push; `backend-test` chạy sau `lint-and-build`; `coverage-gate` chạy sau `backend-test`; `docker-package` chỉ chạy khi cả `security`, `lint-and-build` và `coverage-gate` đều đạt; `deploy` chỉ chạy khi push lên `main`; `notify-discord` luôn chạy cuối cùng. Nội dung từng chặng được trình bày tại Bảng 2.1.

**Bảng 2.1. Các chặng của pipeline CI/CD**

| Chặng | Job | Khi nào chạy | Nội dung |
|---:|---|---|---|
| 1 | `security` | Mọi PR và push lên `main` | Gitleaks quét secret trong lịch sử Git; kiểm tra lỗ hổng phụ thuộc mức Critical/High (`scripts/check-security-audit.mjs`) |
| 2 | `lint-and-build` | Mọi PR và push lên `main` | Kiểm tra cú pháp script máy chủ (`bash -n`); Oxlint và `tsc --noEmit` cho backend, frontend; kiểm tra chuẩn giao diện (`check:ui`); kiểm tra migration; build một lần thành `release.tgz` kèm mã băm SHA-256 |
| 3 | `backend-test` | Sau chặng 2 | 4 runner chạy song song (shard 1/4 – 4/4), mỗi runner một PostgreSQL 16 riêng; chạy 148 tệp kiểm thử unit, integration và API |
| 4 | `coverage-gate` | Sau chặng 3 | Gộp 4 báo cáo độ phủ V8; chặn nếu độ phủ dòng lệnh dưới 70%; lưu báo cáo độ phủ 90 ngày |
| 5 | `docker-package` | Sau chặng 1, 2, 4 | Build Dockerfile nhiều giai đoạn (`USER node`, `HEALTHCHECK`); với PR chỉ build thử, với `main` đẩy image lên `ghcr.io` |
| 6 | `deploy` | Chỉ khi push lên `main` (môi trường `production`) | Tải `release.tgz`, kiểm tra `sha256sum`, chuyển lên VPS qua SCP/SSH; trên máy chủ: sao lưu CSDL, migration, chuyển symlink `current`, kiểm tra `/health/ready` |
| 7 | `notify-discord` | Luôn chạy (`if: always()`) | Gửi thông báo kết quả từng chặng và tổng thời lượng về Discord |

Hai quyết định thiết kế có ảnh hưởng lớn nhất đến thời gian chạy là **build một lần** (chặng 2 tạo `release.tgz`, các chặng sau tái sử dụng artifact thay vì build lại) và **chia 4 shard kiểm thử**, mỗi shard có cơ sở dữ liệu riêng nên các bài kiểm thử tích hợp không tranh chấp dữ liệu với nhau.

### 2.2. Tệp cấu hình CI/CD và vận hành

Các tệp cấu hình dưới dạng mã (pipeline-as-code) được quản lý cùng mã nguồn và tổng hợp tại Bảng 2.2.

**Bảng 2.2. Tệp cấu hình CI/CD và vận hành trong kho mã nguồn**

| Nhóm | Tệp | Vai trò |
|---|---|---|
| Workflow chính | `.github/workflows/ci.yml` | Điều phối 7 chặng từ kiểm tra PR đến triển khai production |
| Workflow E2E | `.github/workflows/e2e-nightly.yml` | Bộ Playwright E2E chia 2 shard, cấu hình chạy hằng đêm lúc 02:00 (UTC+7) hoặc kích hoạt thủ công; tách khỏi pipeline chính để giữ thời gian phát hành ngắn và hiện đang tạm tắt lịch chạy định kỳ |
| Đóng gói container | `Dockerfile`, `.dockerignore` | Build nhiều giai đoạn trên `node:22-bookworm-slim`, chạy bằng người dùng không đặc quyền `node`, có `HEALTHCHECK` |
| Bảo mật | `scripts/check-security-audit.mjs`, `.gitleaksignore` | Chặn lỗ hổng phụ thuộc mức Critical/High mới; quản lý 5 cảnh báo secret giả đã được xác minh |
| Phân tích tĩnh | `backend/.oxlintrc.json`, `frontend/.oxlintrc.json`, `frontend/scripts/check-ui.mjs` | Lint không cho phép cảnh báo (`--deny-warnings`), kiểm tra chuẩn hệ thống thiết kế giao diện |
| Độ phủ kiểm thử | `backend/scripts/merge-coverage.mjs`, `backend/vitest.config.ts` | Gộp độ phủ từ 4 shard và áp ngưỡng độ phủ dòng lệnh 70% |
| Kiểm tra sức khỏe | `backend/src/routes/health/healthRoutes.ts` | Cung cấp `/health` và `/health/ready` |
| Thông báo | `scripts/send-discord-alert.mjs` | Gửi thông báo Discord kèm trạng thái từng chặng và tổng thời lượng |
| Vận hành máy chủ | `scripts/server/deploy.sh`, `rollback.sh`, `release-common.sh`, `smashpro-backup`, `nginx-smashpro.conf` | Triển khai nguyên tử, rollback, sao lưu cơ sở dữ liệu, cấu hình Nginx |

Toàn bộ quy trình phát hành có thể tái lập từ kho mã nguồn: thay đổi pipeline hay kịch bản triển khai đều đi qua Pull Request và chính pipeline kiểm tra lại các thay đổi đó (ví dụ chặng 2 kiểm tra cú pháp các script máy chủ).

---

## 3. Lịch sử chạy CI và triển khai tự động

### 3.1. Chỉ số vận hành toàn kỳ (23/11/2026 – 16/12/2026)

Các chỉ số được trích xuất từ GitHub Actions API cho workflow `ci.yml` và tổng hợp tại Bảng 3.1.

**Bảng 3.1. Chỉ số vận hành CI/CD toàn kỳ**

| Chỉ số | Giá trị | Ghi chú |
|---|---:|---|
| Tổng số lượt chạy | 50 | 4 lượt bị hủy do cơ chế hủy lượt cũ khi có commit mới trên cùng PR |
| Lượt hoàn tất có kết quả | 46 | |
| Lượt thành công | 41 | 5 lượt không đạt, phân tích tại Mục 3.4 |
| Tỉ lệ build xanh toàn kỳ | 89,13% | `41/46` |
| Tỉ lệ build xanh của pipeline 7 chặng (từ Run #25) | 91,67% | `22/24` |
| Lượt triển khai tự động lên production | 9/9 thành công | Từ Run #13 (29/11/2026) đến Run #50 (16/12/2026) |
| Bản ghi GitHub Deployments | 8 | Ghi nhận từ khi bật môi trường `production` (Run #17) |
| Thời gian commit → production sau tối ưu | 11,9 – 16,5 phút | Trung vị 13,5 phút; trước tối ưu 19,9 – 31,1 phút |

Tỉ lệ build xanh toàn kỳ chịu ảnh hưởng chủ yếu từ giai đoạn đầu khi pipeline còn đang được hoàn thiện; sau khi đưa pipeline 7 chặng vào sử dụng, tỉ lệ này tăng lên 91,67%. Đáng chú ý hơn là toàn bộ 9 lượt triển khai production đều thành công: các lỗi đều bị chặn ở giai đoạn Pull Request và không có lượt nào đưa mã lỗi lên môi trường thật.

### 3.2. Lịch sử các lượt triển khai tự động lên production

Mỗi lần hợp nhất vào `main` sinh một lượt chạy có chặng `deploy`. Danh sách đầy đủ được trình bày tại Bảng 3.2.

**Bảng 3.2. Các lượt triển khai tự động lên production**

| Lượt chạy | Commit | Thời điểm (UTC) | Thời lượng | Kết quả | Minh chứng |
|---:|---|---|---:|---|---|
| #50 | `2db39a2` | 16/12/2026 07:47 | 12,7 phút | Thành công | [Run #50](https://github.com/tahnhuy/badminton-platform/actions/runs/49747021769) |
| #44 | `0d59931` | 13/12/2026 11:46 | 14,8 phút | Thành công | [Run #44](https://github.com/tahnhuy/badminton-platform/actions/runs/49105634760) |
| #42 | `e5d43b4` | 13/12/2026 11:10 | 16,5 phút | Thành công | [Run #42](https://github.com/tahnhuy/badminton-platform/actions/runs/49102215998) |
| #38 | `77a4b20` | 13/12/2026 10:21 | 13,5 phút | Thành công | [Run #38](https://github.com/tahnhuy/badminton-platform/actions/runs/49097758779) |
| #32 | `c06f1a6` | 13/12/2026 07:12 | 11,9 phút | Thành công | [Run #32](https://github.com/tahnhuy/badminton-platform/actions/runs/49080563629) |
| #24 | `1867700` | 06/12/2026 13:40 | 29,0 phút | Thành công | [Run #24](https://github.com/tahnhuy/badminton-platform/actions/runs/47656355525) |
| #20 | `490fdb9` | 03/12/2026 13:28 | 19,9 phút | Thành công | [Run #20](https://github.com/tahnhuy/badminton-platform/actions/runs/47116139255) |
| #17 | `7e69a81` | 01/12/2026 14:22 | 31,1 phút | Thành công | [Run #17](https://github.com/tahnhuy/badminton-platform/actions/runs/46666656080) |
| #13 | `3bca5e0` | 29/11/2026 06:57 | 28,2 phút | Thành công | [Run #13](https://github.com/tahnhuy/badminton-platform/actions/runs/46235803026) |

Bảng 3.2 cho thấy rõ hai giai đoạn: trước khi chia shard (Run #13 – #24) mỗi lượt mất 19,9 – 31,1 phút; từ Run #32 thời lượng ổn định quanh 12–15 phút. Lượt #42 là lượt duy nhất sau tối ưu vượt 15 phút (16,5 phút).

### 3.3. Mười lăm lượt chạy hoàn tất gần nhất

Bảng 3.3 liệt kê 15 lượt chạy hoàn tất gần nhất (không tính lượt bị hủy), gồm cả lượt kiểm tra Pull Request và lượt triển khai.

**Bảng 3.3. Mười lăm lượt chạy hoàn tất gần nhất**

| Run | Sự kiện | Nhánh | Commit | Thời lượng | Kết quả |
|---:|---|---|---|---:|---|
| #50 | push | `main` | `2db39a2` | 12,7 phút | Thành công |
| #49 | pull_request | `develop` | `33982c6` | 14,6 phút | Thành công |
| #48 | pull_request | `report` | `058e6c9` | 12,1 phút | Thành công |
| #46 | pull_request | `report` | `c1ae704` | 11,4 phút | Không đạt (Gitleaks) |
| #44 | push | `main` | `0d59931` | 14,8 phút | Thành công |
| #43 | pull_request | `develop` | `5c40bd0` | 14,1 phút | Thành công |
| #42 | push | `main` | `e5d43b4` | 16,5 phút | Thành công |
| #41 | pull_request | `fix/unified-media-upload-ux` | `861f3a8` | 14,2 phút | Thành công |
| #40 | pull_request | `develop` | `3e0efa8` | 13,5 phút | Thành công |
| #39 | pull_request | `fix/mobile-booking-ui-and-quickbook` | `760ddbd` | 11,0 phút | Thành công |
| #38 | push | `main` | `77a4b20` | 13,5 phút | Thành công |
| #37 | pull_request | `develop` | `c537376` | 13,4 phút | Thành công |
| #36 | pull_request | `fix/discord-pr-success-alerts` | `d1face3` | 12,6 phút | Thành công |
| #35 | pull_request | `develop` | `536d66c` | 12,7 phút | Thành công |
| #34 | pull_request | `refactor/sonarjs-frontend-critical` | `6d9700f` | 14,0 phút | Thành công |

Các nhánh tính năng (`fix/*`, `refactor/*`) đều đi qua đầy đủ pipeline trước khi được hợp nhất vào `develop`, sau đó `develop` tiếp tục được kiểm tra lại trước khi lên `main`. Nhờ vậy mỗi thay đổi được kiểm tra ít nhất hai lần trước khi đến production.

### 3.4. Phân tích các lượt không đạt

Năm lượt không đạt trong toàn kỳ được tổng hợp tại Bảng 3.4 cùng nguyên nhân và cách xử lý.

**Bảng 3.4. Các lượt chạy không đạt**

| Run | Ngày | Nhánh | Nguyên nhân | Xử lý |
|---:|---|---|---|---|
| #14, #18, #22 | 01/12 – 06/12/2026 | `develop` | Kiểm thử unit/integration thất bại khi tích hợp tính năng mới | Sửa lỗi và chạy lại; các lượt triển khai production kế tiếp (#17, #20, #24) đều thành công |
| #25 | 13/12/2026 | `ci/upgrade-tc2-6` | Lượt chạy đầu tiên của pipeline 7 chặng; kiểm thử ở shard 3/4 và 4/4 thất bại khi lần đầu chạy song song | Điều chỉnh và chạy lại, lượt kế tiếp (#26) thành công |
| #46 | 16/12/2026 | `report` | Gitleaks phát hiện mã khóa tệp Figma (Figma file key) trong tài liệu | Gỡ mã khóa ở commit `058e6c9`; lượt kế tiếp (#48) thành công |

Lượt #46 là minh chứng thực tế cho chặng `security`: chuỗi định danh bị đưa nhầm vào tài liệu đã bị chặn ngay ở Pull Request, trước khi kịp hợp nhất vào nhánh tích hợp. Pipeline được thiết kế để chặn bằng cách làm thất bại lượt chạy, vì vậy những lượt không đạt kiểu này là kết quả mong muốn chứ không phải sự cố của quy trình.

---

## 4. Quản lý bí mật, phiên bản và khả năng rollback

### 4.1. Quản lý bí mật qua nền tảng

- Thông tin kết nối máy chủ (`DEPLOY_HOST`, `DEPLOY_PORT`, `DEPLOY_USER`, `DEPLOY_SSH_KEY`, `DEPLOY_KNOWN_HOSTS`) và địa chỉ webhook (`DISCORD_WEBHOOK_URL`) được lưu trong GitHub Secrets, chỉ được nạp vào đúng chặng cần dùng (`deploy`, `notify-discord`); GitHub Actions tự che giá trị secret trong log. Việc ghim khóa máy chủ (`DEPLOY_KNOWN_HOSTS`) ngăn kết nối nhầm tới máy chủ giả mạo khi triển khai.
- Bí mật của ứng dụng nằm trong tệp `/srv/smashpro/shared/backend.env` trên máy chủ production, dùng chung cho mọi bản phát hành và không được theo dõi bởi Git.
- Chặng `security` chạy Gitleaks trên mọi Pull Request và mọi lần push lên `main`. Cơ chế này đã chặn thành công một mã khóa bị đưa nhầm vào tài liệu (Run #46, Mục 3.4).

### 4.2. Đánh phiên bản và toàn vẹn gói phát hành

- Mỗi lượt build tạo gói `release.tgz` kèm tệp `release.tgz.sha256` và nhúng chuỗi phiên bản `sha-<short-sha> (<full-sha>)` vào bản phát hành; chuỗi này được trả về qua `/health/ready` (Mục 1.2).
- Gói phát hành được kiểm tra bằng `sha256sum -c` trước khi chuyển lên máy chủ. Trên máy chủ, mỗi bản được giải nén vào thư mục riêng `/srv/smashpro/releases/<sha>.<hậu-tố>/`, và `deploy.sh` đối chiếu tệp `REVISION` trong gói với commit được yêu cầu triển khai; gói không khớp bị từ chối trước khi dừng dịch vụ.
- Image Docker được gắn nhãn `latest` và `sha-<short-sha>` rồi lưu trên GitHub Container Registry; lượt kiểm tra Pull Request chỉ build thử với nhãn `pr-<short-sha>` mà không đẩy lên registry.

### 4.3. Triển khai nguyên tử và rollback

- `scripts/server/deploy.sh` giải nén và cài đặt bản mới vào thư mục độc lập trong khi bản cũ vẫn phục vụ người dùng. Chỉ khi bước chuẩn bị hoàn tất, script mới bước vào khoảng bảo trì ngắn: dừng dịch vụ, sao lưu cơ sở dữ liệu, chạy migration, chuyển symlink `current` sang bản mới bằng một thao tác nguyên tử (`mv -T`) rồi khởi động lại. Script kết thúc thành công chỉ khi `/health/ready` trả đúng phiên bản mới. Một khóa tệp (`deploy.lock`) bảo đảm không có hai lượt triển khai chạy chồng lên nhau.
- Khi xảy ra lỗi, script xử lý theo nguyên tắc dừng an toàn (fail-closed). Lỗi ở bước chuẩn bị: thư mục bản mới bị xóa, bản cũ tiếp tục chạy. Lỗi trong khoảng bảo trì (sao lưu, migration hoặc kiểm tra sức khỏe thất bại): dịch vụ được giữ ở trạng thái dừng và script báo rõ bản trước và bản lỗi, thay vì tự động quay về bản cũ. Lựa chọn này có chủ đích: sau khi migration đã thay đổi lược đồ, chạy lại mã nguồn cũ có thể làm hỏng dữ liệu, nên việc quay lui cần người vận hành xác nhận lược đồ còn tương thích.
- Máy chủ giữ tối đa 5 bản phát hành gần nhất (`KEEP_RELEASES=5`) để tránh đầy ổ đĩa và luôn có bản dự phòng để quay lại.
- `scripts/server/rollback.sh` quay về bản trước (ghi trong `PREVIOUS_RELEASE`) bằng một lệnh, chỉ chấp nhận đích nằm trong thư mục `releases` và xác minh lại sức khỏe sau khi chuyển. Các kịch bản triển khai, rollback và dọn dẹp bản cũ được kiểm thử tự động bằng 24 ca trong `backend/src/__tests__/server-operations.test.ts`, mô phỏng các tình huống lỗi như sao lưu thất bại, migration thất bại, sai phiên bản sau khởi động và đích rollback không hợp lệ.

---

## 5. Giám sát sau triển khai

Hệ thống được giám sát theo bốn lớp bổ trợ nhau, mỗi lớp trả lời một câu hỏi vận hành khác nhau. Các lớp giám sát được tổng hợp tại Bảng 5.1.

**Bảng 5.1. Các lớp giám sát sau triển khai**

| Lớp | Thành phần | Câu hỏi trả lời | Thời điểm hoạt động |
|---|---|---|---|
| Kiểm tra sức khỏe | `/health`, `/health/ready` | Ứng dụng và cơ sở dữ liệu có sẵn sàng không? | Khi được gọi (bởi pipeline, Docker, dịch vụ uptime) |
| Log tập trung | Vector → Better Stack Telemetry | Trong hệ thống đã xảy ra những gì? | Liên tục |
| Thông báo triển khai | Discord (`notify-discord`) | Lượt triển khai vừa rồi thành công hay thất bại? | Mỗi lượt chạy pipeline |
| Giám sát uptime | Better Stack Uptime | Ngay lúc này hệ thống có đang phục vụ được không? | Mỗi 3 phút, 24/7 |

Bốn lớp này phủ được cả hai thời điểm dễ xảy ra sự cố: lúc phát hành (thông báo triển khai, kiểm tra sức khỏe trong `deploy.sh`) và lúc vận hành bình thường không có ai theo dõi (giám sát uptime, log tập trung).

### 5.1. Kiểm tra sức khỏe

- `GET /health` xác nhận tiến trình ứng dụng đang hoạt động (liveness).
- `GET /health/ready` thực thi truy vấn `SELECT 1` vào PostgreSQL với thời gian chờ 2 giây, đo độ trễ cơ sở dữ liệu và trả phiên bản đang chạy. Endpoint trả `200` khi sẵn sàng và `503` khi mất kết nối cơ sở dữ liệu, không để lộ thông tin nội bộ; phản hồi có `Cache-Control: no-store` để không bị bộ nhớ đệm che giấu sự cố.
- Endpoint này được dùng ở ba nơi: bước xác minh cuối của `deploy.sh`, chỉ thị `HEALTHCHECK` trong Docker image và dịch vụ giám sát uptime (Mục 5.3).

### 5.2. Log tập trung

Ứng dụng ghi log có cấu trúc dạng JSON qua `systemd-journald`. Để xem và tìm kiếm log mà không cần đăng nhập máy chủ, nhóm triển khai **Vector** — tác tử thu thập log mã nguồn mở viết bằng Rust — đẩy log lên **Better Stack Telemetry**. Phương án này được chọn thay cho các hệ thống tự vận hành như ELK hay Grafana Loki vì máy chủ chỉ có 2 GB RAM.

Vector xử lý log theo đường ống ba tầng:

- **Nguồn:** log của dịch vụ `smashpro.service` từ journald và log lỗi của Nginx (`/var/log/nginx/error.log`).
- **Xử lý:** phân tích dòng log JSON thành các trường riêng (`level`, `msg`…), gắn nhãn `service` (`smashpro-backend`, `smashpro-nginx`) và `env: production` để lọc theo nguồn.
- **Đích:** gửi theo lô qua HTTPS, nén gzip, xác thực bằng token của nguồn dữ liệu.

Về vận hành, Vector chạy thành dịch vụ systemd riêng `smashpro-vector` dưới người dùng không đặc quyền (chỉ có quyền đọc journald và log Nginx), tự khởi động lại khi lỗi và khi máy chủ khởi động lại, giới hạn bộ nhớ 256 MB. Mức sử dụng đo được khoảng 40 MB RAM. Vector lưu vị trí đã đọc (checkpoint) nên khi khởi động lại sẽ đọc tiếp từ chỗ cũ, không gửi trùng và không bỏ sót log. Dịch vụ chạy tách biệt với tác tử giám sát do nhà cung cấp VPS cài sẵn, không dùng chung cấu hình hay thư mục dữ liệu.

Ngay sau khi đưa vào hoạt động, log tập trung giúp nhóm nhận ra một cảnh báo lặp lại từ mô-đun cấu hình hệ thống (một số khóa cấu hình nghiệp vụ chưa có trong cơ sở dữ liệu production nên hệ thống dùng giá trị mặc định). Cảnh báo này không ảnh hưởng chức năng nhưng trước đó chỉ có thể phát hiện khi đăng nhập máy chủ đọc log thủ công.

### 5.3. Giám sát uptime và trang trạng thái

Dịch vụ **Better Stack Uptime** gọi `https://smashpro.cloud/health/ready` mỗi 3 phút từ bên ngoài máy chủ. Hệ thống bị coi là gặp sự cố khi endpoint không phản hồi, trả mã khác `200`, hoặc chứng chỉ TLS không hợp lệ. Khi đó dịch vụ tạo sự cố và gửi e-mail cảnh báo cho nhóm; khi hệ thống ổn định trở lại liên tục 3 phút, sự cố được tự động đóng.

Thời gian chờ xác nhận được đặt là 2 phút. Lựa chọn này xuất phát từ cách `deploy.sh` hoạt động: tiến trình ứng dụng được dừng trong khoảng bảo trì (sao lưu, migration, chuyển phiên bản) rồi khởi động lại, gây gián đoạn ngắn ở mỗi lượt triển khai. Nếu cảnh báo ngay lập tức, mỗi lần phát hành sẽ sinh một sự cố giả và làm giảm giá trị của kênh cảnh báo.

Kết quả giám sát được công bố tại trang trạng thái công khai <https://smashpro.betteruptime.com> với thanh lịch sử uptime theo ngày.

### 5.4. Thông báo và cảnh báo

- Chặng `notify-discord` chạy với điều kiện `if: always()` nên luôn gửi thông báo, kể cả khi các chặng trước thất bại. Thông báo gồm nhánh, commit, trạng thái từng chặng, tổng thời lượng và liên kết tới log của lượt chạy.
- Ngoài thời điểm triển khai, sự cố khi đang vận hành được cảnh báo qua e-mail từ dịch vụ giám sát uptime (Mục 5.3).

### 5.5. Sao lưu cơ sở dữ liệu

`scripts/server/smashpro-backup` thực hiện sao lưu cơ sở dữ liệu PostgreSQL; ngoài ra `deploy.sh` luôn sao lưu trước khi chạy migration, bảo đảm mỗi lần thay đổi lược đồ đều có điểm khôi phục.

---

## 6. Hạn chế và hướng hoàn thiện

Bên cạnh các kết quả đã trình bày, quy trình hiện tại còn một số điểm chưa hoàn thiện:

1. **Tỉ lệ build xanh toàn kỳ 89,13%** còn chịu ảnh hưởng của giai đoạn đầu khi pipeline đang được hoàn thiện. Để duy trì tỉ lệ cao, nhóm cần chạy lint và kiểm thử ở máy cá nhân trước khi mở Pull Request.
2. **Rollback mới được kiểm chứng bằng kiểm thử tự động** trên cấu trúc thư mục mô phỏng, chưa diễn tập trên production.
3. **Triển khai có gián đoạn ngắn:** ứng dụng được dừng trong lúc chạy migration. Hướng cải tiến là chạy song song bản cũ và bản mới rồi chuyển lưu lượng (blue–green) khi migration tương thích ngược.
4. **Kiểm thử E2E chưa nằm trong pipeline chính:** bộ Playwright được tách thành workflow riêng để giữ thời gian phát hành ngắn và hiện đang tạm tắt lịch chạy hằng đêm; có thể bật lại khi có runner đủ tài nguyên.
