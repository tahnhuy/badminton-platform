# CHƯƠNG 7. TRIỂN KHAI CI/CD VÀ VẬN HÀNH

Chương này trình bày kiến trúc pipeline tích hợp và triển khai liên tục (Continuous Integration / Continuous Deployment – CI/CD), số liệu vận hành thực tế trong kỳ, cơ chế quản lý thông tin bí mật, đánh phiên bản, khôi phục phiên bản cũ (rollback) và giám sát sau triển khai của nền tảng SmashPro [8], [9]. Toàn bộ hạ tầng triển khai được thiết kế đồng bộ với sơ đồ triển khai tại Mục 4.5, vận hành thực tế trên máy chủ ảo VPS iNET (Debian 12) tại địa chỉ `https://smashpro.cloud`.

---

## 7.1. PIPELINE CI/CD

Để tự động hóa quá trình kiểm định chất lượng mã nguồn và phát hành sản phẩm một cách nhất quán, nhóm thực hiện áp dụng mô hình cấu hình hạ tầng bằng mã nguồn (Pipeline-as-Code) trên nền tảng GitHub Actions tại tệp `.github/workflows/ci.yml` [8]. Pipeline được kích hoạt tự động trên mọi yêu cầu hợp nhất (`pull_request`), mọi lượt đẩy mã lên nhánh chính (`push`) và hỗ trợ kích hoạt thủ công (`workflow_dispatch`), kèm nhóm đồng thời (`concurrency`) để tự động hủy các lượt chạy cũ trên cùng nhánh khi có mã mới.

Kiến trúc pipeline gồm **7 chặng logic** kết hợp chạy song song nhằm rút ngắn thời gian phản hồi mà vẫn giữ đầy đủ các cổng kiểm định bảo mật, kiểm thử và độ phủ. Lưu ý rằng 4 nhánh kiểm thử backend (`backend-test 1/4` đến `4/4`) là cơ chế phân mảnh chạy song song của cùng một chặng kiểm thử, không tính thành các chặng nghiệp vụ riêng biệt. Luồng điều phối tổng thể của pipeline được minh họa tại Hình 7.1.

```mermaid
flowchart TD
    T["Trigger: Pull Request / Push lên main / Thủ công"] --> S1["1. security<br/>Gitleaks & SCA (npm audit)"]
    T --> S2["2. lint-and-build<br/>Lint BE/FE, Verify Migrations,<br/>Build & đóng gói release.tgz + SHA-256"]
    S2 --> S3["3. backend-test (4 shards song song)<br/>Vitest + PostgreSQL 16 + FFmpeg"]
    S3 --> S4["4. coverage-gate<br/>Gộp 4 shard & chặn độ phủ dòng >= 70%"]
    S1 --> S5["5. docker-package<br/>Multi-stage Dockerfile -> GHCR (main)"]
    S2 --> S5
    S4 --> S5
    S5 -->|"Chỉ khi push lên main"| S6["6. deploy (VPS iNET)<br/>Xác thực SHA-256, Backup, Migrate,<br/>Atomic Symlink & /health/ready"]
    S1 -.->|"if: always()"| S7["7. notify-discord<br/>Gửi trạng thái & thời lượng chạy"]
    S2 -.-> S7
    S4 -.-> S7
    S5 -.-> S7
    S6 -.-> S7
```

**Hình 7.1. Các chặng của pipeline CI/CD của hệ thống SmashPro**

Vai trò, công cụ và điều kiện vượt qua của từng chặng trong pipeline được tổng hợp chi tiết tại Bảng 7.1.

**Bảng 7.1. Chi tiết các chặng của pipeline CI/CD**

| STT | Chặng | Công cụ / Kịch bản thực thi | Điều kiện qua chặng |
| :---: | --- | --- | --- |
| 1 | Quét bảo mật và phụ thuộc (`security`) | Gitleaks, `scripts/check-security-audit.mjs` (`npm audit`) | Không lộ khóa bí mật trong lịch sử Git; không có lỗ hổng mức Critical hoặc High chưa được phân loại kiểm soát |
| 2 | Kiểm tra tĩnh và biên dịch (`lint-and-build`) | `bash -n`, Oxlint, TypeScript (`tsc`), `verify:migrations`, kiểm tra hệ thống thiết kế frontend, Vite | 0 lỗi cú pháp kịch bản vận hành, 0 lỗi lint và biên dịch; đóng gói thành công `release.tgz` kèm mã băm `SHA-256` |
| 3 | Kiểm thử tự động backend (`backend-test`) | Vitest `5.1.2` (4 shard song song), PostgreSQL `16-alpine`, FFmpeg | 100% bài kiểm thử trên cả 4 shard đạt trạng thái pass; xuất đủ 4 bản đồ độ phủ V8 |
| 4 | Cổng độ phủ mã nguồn (`coverage-gate`) | `backend/scripts/merge-coverage.mjs` (`@vitest/istanbul-lib-coverage`) | Gộp thành công 4 shard; độ phủ dòng lệnh các mô-đun cốt lõi đạt `≥ 70%` |
| 5 | Đóng gói container (`docker-package`) | Docker Buildx, Multi-stage `Dockerfile`, GitHub Container Registry (`ghcr.io`) | Xây dựng thành công ảnh sản phẩm (`USER node`, tích hợp `HEALTHCHECK`); đẩy ảnh lên `ghcr.io` khi phát hành từ `main` |
| 6 | Triển khai tự động (`deploy`) | GitHub Actions, SSH/SCP, `scripts/server/deploy.sh`, Nginx, systemd | Xác thực khớp `SHA-256`; sao lưu, chạy migration và tráo symlink thành công; `GET /health/ready` trả về `HTTP 200` |
| 7 | Thông báo vận hành (`notify`) | `scripts/send-discord-alert.mjs`, Discord Webhook | Luôn thực thi (`if: always()`) để gửi trạng thái thành công/thất bại kèm tổng thời lượng pipeline |

Thiết kế tách riêng chặng đóng gói `release.tgz` một lần ở chặng 2 và dùng lại gói đã xác thực `SHA-256` ở chặng 6 giúp loại bỏ rủi ro biên dịch lại trên máy chủ production vốn có cấu hình nhỏ (VPS 2 GB RAM), đồng thời bảo đảm tính bất biến của gói phát hành [9].

---

## 7.2. SỐ LIỆU VẬN HÀNH PIPELINE

Nhóm thực hiện tổng hợp lịch sử vận hành pipeline `.github/workflows/ci.yml` từ GitHub API trong giai đoạn từ ngày `23/11/2026` đến ngày `16/12/2026` (gồm Run #1 đến Run #50). Trong toàn kỳ có **46 lượt chạy hoàn tất** (41 lượt thành công, 5 lượt thất bại; không tính 4 lượt bị hủy sớm bởi cơ chế concurrency khi cập nhật mã mới trên cùng Pull Request). Bảng 7.2 đối chiếu các chỉ số vận hành thực tế so với mục tiêu kỹ thuật mà nhóm đặt ra.

**Bảng 7.2. Số liệu vận hành pipeline CI/CD (giai đoạn 23/11/2026 – 16/12/2026)**

| Chỉ số vận hành | Mục tiêu | Toàn kỳ (Run #1 – #50) | Giai đoạn sau nâng cấp (Run #26 – #50, 13/12 – 16/12/2026) |
| --- | --- | --- | --- |
| Tỷ lệ build thành công | ≥ 90% | **89,13%** (41/46 lượt) | **95,65%** (22/23 lượt) |
| Số lần đẩy lên nhánh chính (`push main`) thành công | ≥ 10 lượt | **10 lượt** (`23/11` – `16/12`) | 5 lượt (`#32, #38, #42, #44, #50`) |
| Số bản ghi triển khai môi trường `production` (GitHub Deployment) | ≥ 10 lượt | **8 lượt** (từ khi gắn môi trường ngày `01/12/2026`) | 5 lượt (`#32, #38, #42, #44, #50`) |
| Thời gian từ commit đến khi lên production | ≤ 15 phút | Trung bình trước phân mảnh: `26,7 phút` (cao nhất `31,1 phút`) | **12,7 phút** tại Run #50 (trung bình 5 lượt sau phân mảnh: **13,89 phút**) |

Từ số liệu tại Bảng 7.2 có thể nhận thấy hai điểm quan trọng:

1. **Hiệu quả tối ưu thời gian và tần suất phát hành rõ rệt:** Sau khi phân mảnh bộ kiểm thử backend sang 4 nhánh chạy song song và loại bỏ thao tác biên dịch dư thừa trên máy chủ, tổng thời gian từ lúc đẩy mã lên nhánh `main` cho tới khi hoàn tất triển khai lên `https://smashpro.cloud` giảm từ trung bình `26,7 phút` xuống còn **12,7 phút** ở Run #50 (trung bình 5 lượt sau phân mảnh đạt **13,89 phút**, đạt mục tiêu `≤ 15 phút`). Số lần đẩy mã thành công lên nhánh chính đạt **10 lượt**, trong đó có **8 lượt** ghi nhận bản ghi GitHub Deployment `production` chính thức.
2. **Độ ổn định toàn kỳ tiệm cận mục tiêu:** Tỷ lệ build xanh toàn kỳ đạt **89,13%** (41/46 lượt, chỉ thiếu `0,87%` so với mục tiêu `90%`) do 5 lượt thất bại trên các nhánh PR đã thực hiện đúng vai trò phát hiện sớm lỗi biên dịch và lỗi lệch migration trước khi hợp nhất; riêng giai đoạn sau nâng cấp (`Run #26 – #50`) đạt **95,65%** (22/23 lượt).

Chi tiết 10 lượt đẩy thành công lên nhánh chính `main` trong kỳ được liệt kê tại Bảng 7.3 (lịch sử chi tiết toàn bộ 50 lượt chạy được lưu tại Phụ lục G).

**Bảng 7.3. Danh sách các lượt đẩy lên nhánh chính và triển khai tự động**

| STT | Lượt chạy | Ngày | Commit SHA | Thời lượng | Ghi nhận triển khai | Trạng thái |
| :---: | :---: | :---: | :---: | :---: | --- | :---: |
| 1 | Run #6 | 23/11/2026 | `5bc2207` | 12,1 phút | Giai đoạn chỉ chạy kiểm định CI (chưa gắn CD) | Thành công |
| 2 | Run #13 | 29/11/2026 | `3bca5e0` | 28,3 phút | Triển khai trước khi bật bản ghi môi trường `production` | Thành công |
| 3 | Run #17 | 01/12/2026 | `7e69a81` | 31,1 phút | GitHub Deployment `#8199107534` (`production`) | Thành công |
| 4 | Run #20 | 03/12/2026 | `490fdb9` | 19,9 phút | GitHub Deployment `#8257831393` (`production`) | Thành công |
| 5 | Run #24 | 06/12/2026 | `1867700` | 29,0 phút | GitHub Deployment `#8327130388` (`production`) | Thành công |
| 6 | Run #32 | 13/12/2026 | `c06f1a6` | 11,9 phút | GitHub Deployment `#8508909181` (`production`) | Thành công |
| 7 | Run #38 | 13/12/2026 | `77a4b20` | 13,5 phút | GitHub Deployment `#8511107278` (`production`) | Thành công |
| 8 | Run #42 | 13/12/2026 | `e5d43b4` | 16,5 phút | GitHub Deployment `#8511724090` (`production`) | Thành công |
| 9 | Run #44 | 13/12/2026 | `0d59931` | 14,8 phút | GitHub Deployment `#8512115660` (`production`) | Thành công |
| 10 | Run #50 | 16/12/2026 | `2db39a2` | **12,7 phút** | GitHub Deployment `#8593325034` (`production`) | Thành công |

_[Chèn Hình 7.2: Ảnh chụp giao diện GitHub Actions của lượt chạy Run #50 hiển thị 7 chặng thành công trong 12 phút 41 giây]_

---

## 7.3. QUẢN LÝ SECRET, PHIÊN BẢN VÀ ROLLBACK

Hoạt động vận hành trên môi trường production tuân thủ nguyên tắc tách biệt hoàn toàn cấu hình nhạy cảm khỏi mã nguồn, ghi nhận dấu vết phiên bản rõ ràng và bảo đảm khả năng khôi phục nhanh khi phát sinh sự cố [9].

### 7.3.1. Quản lý thông tin bí mật (Secret)

- **Trên nền tảng CI/CD:** Toàn bộ khóa SSH triển khai, địa chỉ máy chủ và đường dẫn webhook cảnh báo được lưu trữ trong **GitHub Actions Secrets** (`DEPLOY_*`, `DISCORD_WEBHOOK_URL`) và chỉ được nạp vào bộ nhớ tại đúng bước thực thi cần dùng; các tham số công khai phía trình duyệt (như `VITE_SUPPORT_CONTACT`) tách riêng sang **Actions Variables**.
- **Trên máy chủ VPS:** Tệp cấu hình môi trường vận hành `/srv/smashpro/shared/backend.env` nằm ngoài thư mục mã nguồn phát hành, phân quyền chỉ cho phép tài khoản vận hành đọc/ghi (`0600`) và được gắn vào từng bản phát hành mới thông qua liên kết tượng trưng khi triển khai.
- **Kiểm soát rò rỉ trong mã nguồn:** Chặng `security` chạy Gitleaks quét toàn bộ lịch sử commit trên mỗi lượt chạy CI, bảo đảm không có khóa API, mật khẩu cơ sở dữ liệu hay tệp `.env` thật bị đưa vào kho mã nguồn.

### 7.3.2. Đóng gói container và quản lý phiên bản

Hệ thống cung cấp đồng thời hai hình thức đóng gói phục vụ vận hành và chuyển giao:

- **Đóng gói Docker đa tầng (`Dockerfile`):** Chia làm 3 tầng trên nền `node:22-bookworm-slim` (tầng biên dịch backend kèm tệp SQL migration, tầng biên dịch giao diện Vite SPA, và tầng chạy thật chỉ cài đặt phụ thuộc production, bổ sung `ffmpeg` phục vụ xử lý video tải lên, chạy bằng người dùng không đặc quyền `USER node` và tích hợp `HEALTHCHECK` kiểm tra `/health/ready`). Trên nhánh `main`, ảnh container được tự động đẩy lên GitHub Container Registry (`ghcr.io`).
- **Đánh dấu phiên bản:** Mỗi bản phát hành ghi nhãn định danh phiên bản vào tệp `/srv/smashpro/REVISION` (và biến môi trường `APP_VERSION` trong Docker), đồng thời phản hồi trực tiếp qua trường `version` của endpoint `/health/ready` (ví dụ: `sha-2db39a2 (2db39a2e25dc9fdf5db9cb4a84fba8690fc950a8)`). Hiện tại, kho mã nguồn mới sử dụng định danh theo mã commit SHA và chưa tạo nhãn Git Tag theo chuẩn Semantic Versioning (như `v1.0.0`, `v1.1.0`); nhóm ghi nhận điểm này để bổ sung từ đợt phát hành tiếp theo.

### 7.3.3. Triển khai nguyên tử và cơ chế Rollback

Kịch bản `scripts/server/deploy.sh` trên VPS iNET bảo đảm quá trình cập nhật an toàn trên hạ tầng ổ cứng 20 GB thông qua các bước tuần tự:

1. **Khóa triển khai và kiểm tra dung lượng đĩa:** Dùng khóa `flock` (`/srv/smashpro/deploy.lock`) ngăn hai tiến trình triển khai hoặc khôi phục chạy chồng lên nhau; kiểm tra dung lượng trống phân vùng `/srv` (tự động dọn bản cũ nếu dưới `1.536 MiB` và dừng triển khai nếu dưới `512 MiB`).
2. **Giải nén, cài đặt và kiểm tra toàn vẹn trước khi dừng dịch vụ:** Toàn bộ bước giải nén gói `release.tgz`, gắn liên kết tượng trưng tới `.env` và thư mục `uploads`, cài đặt gói production (`npm ci --omit=dev`) và kiểm tra khớp `REVISION` đều hoàn tất trước khi dịch vụ tạm dừng, giúp rút ngắn tối đa thời gian gián đoạn.
3. **Sao lưu tự động và cập nhật cơ sở dữ liệu:** Dịch vụ `smashpro` tạm dừng trong thời gian ngắn để chạy kịch bản sao lưu cơ sở dữ liệu và tệp phương tiện (`smashpro-backup`), tiếp theo chạy migration (`node dist/db/migrate.js`).
4. **Chuyển đổi liên kết tượng trưng nguyên tử và dọn bản cũ:** Lưu đường dẫn bản đang chạy vào `/srv/smashpro/PREVIOUS_RELEASE`, hoán đổi liên kết tượng trưng `/srv/smashpro/current` bằng lệnh `mv -Tf` (thao tác nguyên tử trên cùng hệ thống tệp), khởi động lại dịch vụ và chờ `/health/ready` xác nhận đúng phiên bản mới. Hệ thống tự động giữ lại `5` bản phát hành gần nhất (`KEEP_RELEASES=5`).

Khi phiên bản mới phát sinh lỗi trong điều kiện lược đồ cơ sở dữ liệu tương thích, quản trị viên có thể khôi phục về bản ổn định trước đó bằng một lệnh duy nhất qua `scripts/server/rollback.sh` (tự động đọc `PREVIOUS_RELEASE`, kiểm tra tính hợp lệ thư mục, hoán đổi lại symlink `/srv/smashpro/current`, khởi động lại dịch vụ và kiểm tra `/health/ready`). Trong trường hợp lỗi xảy ra ngay khi đang chạy migration, hệ thống chủ động giữ dịch vụ ở trạng thái dừng để tránh ghi dữ liệu sai lệch và cho phép phục hồi từ bản sao lưu vừa tạo ngay trước đó.

---

## 7.4. GIÁM SÁT SAU TRIỂN KHAI

Cơ chế giám sát sau triển khai của SmashPro được tổ chức thành ba lớp độc lập: kiểm tra sức khỏe dịch vụ, cảnh báo tự động theo sự kiện và chuẩn bị hạ tầng thu thập nhật ký tập trung.

### 7.4.1. Endpoint kiểm tra sức khỏe (Liveness và Deep Readiness)

Hệ thống cài đặt hai endpoint kiểm tra sức khỏe tại `backend/src/routes/health/healthRoutes.ts` và cấu hình Nginx (`scripts/server/nginx-smashpro.conf`) chuyển tiếp trực tiếp tới máy chủ Node.js:

- **`GET /health` (Liveness):** Xác nhận tiến trình HTTP vẫn đang hoạt động, trả về `HTTP 200` kèm thông điệp trạng thái.
- **`GET /health/ready` (Deep Readiness):** Gắn tiêu đề `Cache-Control: no-store` để tránh lưu đệm, thực thi truy vấn `SELECT 1` vào kết nối PostgreSQL với giới hạn thời gian `2.000 ms`, trả về trạng thái `ready`, mã phiên bản đang chạy (`version`), thời gian hoạt động (`uptimeSeconds`) và độ trễ cơ sở dữ liệu (`latencyMs`). Khi cơ sở dữ liệu mất kết nối hoặc quá thời gian chờ, hệ thống ghi log lỗi nội bộ và trả về `HTTP 503` (`status: degraded`) mà không làm lộ chuỗi kết nối hay thông tin nhạy cảm. Kết quả kiểm chứng trực tiếp trên `https://smashpro.cloud/health/ready` trả về `HTTP 200 OK` cùng độ trễ kết nối PostgreSQL ở mức `1 ms` và mã phiên bản phát hành tương ứng.

_[Chèn Hình 7.3: Ảnh chụp kết quả truy vấn GET https://smashpro.cloud/health/ready trả về HTTP 200 OK cùng độ trễ cơ sở dữ liệu và phiên bản phát hành]_

### 7.4.2. Cảnh báo tự động và thu thập nhật ký

- **Cảnh báo trạng thái CI/CD qua Discord:** Chặng `notify` gọi kịch bản `scripts/send-discord-alert.mjs` gửi thẻ thông báo có cấu trúc tới kênh Discord của nhóm cho mọi lượt chạy (thành công hoặc thất bại), bao gồm tên nhánh, mã commit, đường dẫn nhật ký chạy và tổng thời lượng thực thi.
- **Nhật ký cấu trúc và cấu hình log tập trung:** Backend xuất nhật ký dạng JSON chuẩn qua dịch vụ hệ thống (`systemd/journald`). Để phù hợp với giới hạn RAM `2 GB` của máy chủ VPS, nhóm đã thiết kế sẵn cấu hình tác nhân thu thập log nhẹ Vector (`scripts/server/vector-logtail.toml`, mức tiêu thụ bộ nhớ dưới `25 MB` RAM) nhằm gom nhật ký từ `smashpro.service` và `/var/log/nginx/error.log` đẩy về nền tảng quản lý log tập trung. Tuy nhiên, tại thời điểm chốt tài liệu (`16/12/2026`), thành phần cảnh báo Discord và endpoint `/health/ready` đã có kết quả kiểm chứng trực tiếp, còn bảng điều khiển log tập trung và giám sát uptime liên tục 24/7 vẫn cần hoàn tất cấu hình kích hoạt và bổ sung ảnh chụp xác nhận vào Phụ lục G.

_[Chèn Hình 7.4: Ảnh chụp thẻ thông báo triển khai tự động trên kênh Discord Webhook kèm thời lượng thực thi]_
