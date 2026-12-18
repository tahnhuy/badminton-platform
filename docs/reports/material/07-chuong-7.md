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

Nhóm thực hiện tổng hợp lịch sử vận hành pipeline `.github/workflows/ci.yml` từ GitHub API trong giai đoạn từ ngày `23/11/2026` đến ngày `16/12/2026` (gồm Run #1 đến Run #50). Trong toàn kỳ có **46 lượt chạy hoàn tất** (41 lượt thành công, 5 lượt thất bại; không tính 4 lượt bị hủy sớm bởi cơ chế concurrency khi cập nhật mã mới trên cùng Pull Request). Bảng 7.2 tổng hợp các chỉ số vận hành trên toàn kỳ và trong giai đoạn sau khi nâng cấp pipeline lên 7 chặng.

**Bảng 7.2. Số liệu vận hành pipeline CI/CD (giai đoạn 23/11/2026 – 16/12/2026)**

| Chỉ số vận hành | Toàn kỳ (Run #1 – #50) | Giai đoạn sau nâng cấp (Run #25 – #50, 13/12 – 16/12/2026) |
| --- | --- | --- |
| Tỷ lệ build thành công | **89,13%** (41/46 lượt) | **91,67%** (22/24 lượt) |
| Số lần đẩy lên nhánh chính (`push main`) thành công | **10 lượt** (`23/11` – `16/12`) | 5 lượt (`#32, #38, #42, #44, #50`) |
| Số lượt triển khai tự động lên VPS thành công | **9/9 lượt** (từ Run #13) | 5/5 lượt |
| Số bản ghi triển khai môi trường `production` (GitHub Deployment) | **8 lượt** (từ khi gắn môi trường ngày `01/12/2026`) | 5 lượt (`#32, #38, #42, #44, #50`) |
| Thời gian từ commit đến khi lên production | Trung bình trước phân mảnh: `27,1 phút` (cao nhất `31,1 phút`) | **12,7 phút** tại Run #50 (trung vị 5 lượt sau phân mảnh: **13,5 phút**) |

Từ số liệu tại Bảng 7.2 có thể nhận thấy hai điểm chính:

1. **Thời gian phát hành giảm rõ rệt sau khi phân mảnh kiểm thử:** Sau khi chia bộ kiểm thử backend sang 4 nhánh chạy song song và loại bỏ thao tác biên dịch dư thừa trên máy chủ, tổng thời gian từ lúc đẩy mã lên nhánh `main` tới khi hoàn tất triển khai lên `https://smashpro.cloud` giảm từ trung bình `27,1 phút` xuống còn `11,9` – `16,5 phút` (trung vị **13,5 phút**, lượt gần nhất Run #50 mất **12,7 phút**). Trong 10 lượt đẩy mã lên nhánh chính, 9 lượt có chặng triển khai và cả 9 lượt đều triển khai thành công; 8 lượt trong số đó được ghi nhận thành bản ghi GitHub Deployment `production` (lượt Run #13 chạy trước khi nhóm gắn môi trường `production` cho chặng triển khai).
2. **Các lượt thất bại đều bị chặn trước khi tới production:** Toàn kỳ có 5 lượt thất bại, tỷ lệ build thành công đạt **89,13%**. Ba lượt Run #14, #18 và #22 dừng ở bước kiểm thử đơn vị/tích hợp; lượt Run #25 là lần chạy đầu tiên của pipeline 7 chặng, thất bại ở hai phân mảnh kiểm thử 3/4 và 4/4 và được khắc phục ngay ở Run #26; lượt Run #46 bị Gitleaks chặn do phát hiện một mã định danh tệp Figma trong tài liệu, nhóm xử lý bằng commit `058e6c9` và lượt Run #48 chạy lại thành công. Không có lượt thất bại nào làm thay đổi phiên bản đang chạy trên production. Tính từ Run #25, tỷ lệ build thành công đạt **91,67%** (22/24 lượt).

Chi tiết 10 lượt đẩy thành công lên nhánh chính `main` trong kỳ được liệt kê tại Bảng 7.3 (lịch sử chi tiết toàn bộ 50 lượt chạy được lưu tại Phụ lục G).

**Bảng 7.3. Danh sách các lượt đẩy lên nhánh chính và triển khai tự động**

| STT | Lượt chạy | Ngày | Commit SHA | Thời lượng | Ghi nhận triển khai | Trạng thái |
| :---: | :---: | :---: | :---: | :---: | --- | :---: |
| 1 | Run #6 | 23/11/2026 | `5bc2207` | 12,1 phút | Giai đoạn chỉ chạy kiểm định CI (chưa gắn CD) | Thành công |
| 2 | Run #13 | 29/11/2026 | `3bca5e0` | 28,2 phút | Triển khai trước khi bật bản ghi môi trường `production` | Thành công |
| 3 | Run #17 | 01/12/2026 | `7e69a81` | 31,1 phút | GitHub Deployment `#8199107534` (`production`) | Thành công |
| 4 | Run #20 | 03/12/2026 | `490fdb9` | 19,9 phút | GitHub Deployment `#8257831393` (`production`) | Thành công |
| 5 | Run #24 | 06/12/2026 | `1867700` | 29,0 phút | GitHub Deployment `#8327130388` (`production`) | Thành công |
| 6 | Run #32 | 13/12/2026 | `c06f1a6` | 11,9 phút | GitHub Deployment `#8508909181` (`production`) | Thành công |
| 7 | Run #38 | 13/12/2026 | `77a4b20` | 13,5 phút | GitHub Deployment `#8511107278` (`production`) | Thành công |
| 8 | Run #42 | 13/12/2026 | `e5d43b4` | 16,5 phút | GitHub Deployment `#8511724090` (`production`) | Thành công |
| 9 | Run #44 | 13/12/2026 | `0d59931` | 14,8 phút | GitHub Deployment `#8512115660` (`production`) | Thành công |
| 10 | Run #50 | 16/12/2026 | `2db39a2` | **12,7 phút** | GitHub Deployment `#8593325034` (`production`) | Thành công |

Hình 7.2 minh họa lượt chạy Run #50 trên GitHub Actions: toàn bộ 7 chặng, gồm 4 phân mảnh kiểm thử backend và chặng triển khai lên VPS, hoàn tất thành công trong 12 phút 41 giây.

![Lượt chạy Run #50 trên GitHub Actions](images/chuong-7/hinh-7-02-github-actions.png)

**Hình 7.2. Lượt chạy Run #50 trên GitHub Actions hoàn tất 7 chặng trong 12 phút 41 giây**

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
- **Đánh dấu phiên bản:** Mỗi bản phát hành ghi nhãn định danh phiên bản vào tệp `/srv/smashpro/REVISION` (và biến môi trường `APP_VERSION` trong Docker), đồng thời phản hồi trực tiếp qua trường `version` của endpoint `/health/ready` (ví dụ: `sha-2db39a2 (2db39a2e25dc9fdf5db9cb4a84fba8690fc950a8)`).

### 7.3.3. Triển khai nguyên tử và cơ chế Rollback

Kịch bản `scripts/server/deploy.sh` trên VPS iNET bảo đảm quá trình cập nhật an toàn trên hạ tầng ổ cứng 20 GB thông qua các bước tuần tự:

1. **Khóa triển khai và kiểm tra dung lượng đĩa:** Dùng khóa `flock` (`/srv/smashpro/deploy.lock`) ngăn hai tiến trình triển khai hoặc khôi phục chạy chồng lên nhau; kiểm tra dung lượng trống phân vùng `/srv` (tự động dọn bản cũ nếu dưới `1.536 MiB` và dừng triển khai nếu dưới `512 MiB`).
2. **Giải nén, cài đặt và kiểm tra toàn vẹn trước khi dừng dịch vụ:** Toàn bộ bước giải nén gói `release.tgz`, gắn liên kết tượng trưng tới `.env` và thư mục `uploads`, cài đặt gói production (`npm ci --omit=dev`) và kiểm tra khớp `REVISION` đều hoàn tất trước khi dịch vụ tạm dừng, giúp rút ngắn tối đa thời gian gián đoạn.
3. **Sao lưu tự động và cập nhật cơ sở dữ liệu:** Dịch vụ `smashpro` tạm dừng trong thời gian ngắn để chạy kịch bản sao lưu cơ sở dữ liệu và tệp phương tiện (`smashpro-backup`), tiếp theo chạy migration (`node dist/db/migrate.js`).
4. **Chuyển đổi liên kết tượng trưng nguyên tử và dọn bản cũ:** Lưu đường dẫn bản đang chạy vào `/srv/smashpro/PREVIOUS_RELEASE`, hoán đổi liên kết tượng trưng `/srv/smashpro/current` bằng lệnh `mv -Tf` (thao tác nguyên tử trên cùng hệ thống tệp), khởi động lại dịch vụ và chờ `/health/ready` xác nhận đúng phiên bản mới. Hệ thống tự động giữ lại `5` bản phát hành gần nhất (`KEEP_RELEASES=5`).

Khi phiên bản mới phát sinh lỗi trong điều kiện lược đồ cơ sở dữ liệu tương thích, quản trị viên có thể khôi phục về bản ổn định trước đó bằng một lệnh duy nhất qua `scripts/server/rollback.sh` (tự động đọc `PREVIOUS_RELEASE`, kiểm tra tính hợp lệ thư mục, hoán đổi lại symlink `/srv/smashpro/current`, khởi động lại dịch vụ và kiểm tra `/health/ready`). Trong trường hợp lỗi xảy ra ngay khi đang chạy migration, hệ thống chủ động giữ dịch vụ ở trạng thái dừng để tránh ghi dữ liệu sai lệch và cho phép phục hồi từ bản sao lưu vừa tạo ngay trước đó.

---

## 7.4. GIÁM SÁT SAU TRIỂN KHAI

Cơ chế giám sát sau triển khai của SmashPro được tổ chức thành bốn lớp bổ trợ nhau: kiểm tra sức khỏe dịch vụ, thông báo kết quả triển khai qua Discord, thu thập nhật ký tập trung và giám sát uptime từ bên ngoài kèm trang trạng thái công khai.

### 7.4.1. Endpoint kiểm tra sức khỏe (Liveness và Deep Readiness)

Hệ thống cài đặt hai endpoint kiểm tra sức khỏe tại `backend/src/routes/health/healthRoutes.ts` và cấu hình Nginx (`scripts/server/nginx-smashpro.conf`) chuyển tiếp trực tiếp tới máy chủ Node.js:

- **`GET /health` (Liveness):** Xác nhận tiến trình HTTP vẫn đang hoạt động, trả về `HTTP 200` kèm thông điệp trạng thái.
- **`GET /health/ready` (Deep Readiness):** Gắn tiêu đề `Cache-Control: no-store` để tránh lưu đệm, thực thi truy vấn `SELECT 1` vào kết nối PostgreSQL với giới hạn thời gian `2.000 ms`, trả về trạng thái `ready`, mã phiên bản đang chạy (`version`), thời gian hoạt động (`uptimeSeconds`) và độ trễ cơ sở dữ liệu (`latencyMs`). Khi cơ sở dữ liệu mất kết nối hoặc quá thời gian chờ, hệ thống ghi log lỗi nội bộ và trả về `HTTP 503` (`status: degraded`) mà không làm lộ chuỗi kết nối hay thông tin nhạy cảm. Kết quả kiểm chứng trực tiếp trên `https://smashpro.cloud/health/ready` trả về `HTTP 200 OK` cùng độ trễ kết nối PostgreSQL ở mức `1 ms` và mã phiên bản phát hành tương ứng (Hình 7.3).

![Kết quả kiểm tra /health/ready](images/chuong-7/hinh-7-03-health-ready.png)

**Hình 7.3. Kết quả kiểm tra /health/ready trên môi trường production**

### 7.4.2. Thông báo kết quả triển khai qua Discord

Chặng `notify` gọi kịch bản `scripts/send-discord-alert.mjs` gửi thẻ thông báo có cấu trúc tới kênh Discord của nhóm cho mọi lượt chạy pipeline, kể cả khi lượt chạy thất bại (`if: always()`). Mỗi thẻ gồm tên nhánh, mã commit, kết quả từng chặng, đường dẫn tới nhật ký chạy và tổng thời lượng thực thi, giúp các thành viên nắm được kết quả triển khai mà không cần mở GitHub Actions. Hình 7.4 minh họa một thẻ thông báo triển khai thành công.

![Thẻ thông báo triển khai trên Discord](images/chuong-7/hinh-7-04-discord.png)

**Hình 7.4. Thẻ thông báo triển khai production thành công trên Discord**

### 7.4.3. Thu thập nhật ký tập trung

Backend xuất nhật ký dạng JSON qua dịch vụ hệ thống `systemd/journald`. Để xem và tìm kiếm nhật ký mà không cần đăng nhập máy chủ, nhóm triển khai tác nhân thu thập log Vector chạy thành dịch vụ riêng `smashpro-vector` trên VPS. Vector đọc nhật ký của `smashpro.service` và tệp `/var/log/nginx/error.log`, tách các trường JSON (`level`, `msg`…), gắn nhãn dịch vụ và môi trường, sau đó gom thành lô, nén `gzip` và gửi qua HTTPS về nguồn `smashpro-production` trên nền tảng Better Stack Telemetry.

Cấu hình được lựa chọn phù hợp với máy chủ chỉ có `2 GB` RAM: Vector chạy bằng tài khoản không đặc quyền, mức tiêu thụ đo thực tế khoảng `40 MB` RAM và được giới hạn cứng `256 MB` bằng `MemoryMax` của systemd để không ảnh hưởng tới ứng dụng chính. Vector lưu vị trí đã đọc (checkpoint) trong thư mục dữ liệu riêng, nên khi dịch vụ hoặc máy chủ khởi động lại sẽ đọc tiếp từ vị trí cũ, không mất và không gửi trùng nhật ký. Dịch vụ này được tách biệt hoàn toàn với tác nhân giám sát mặc định do nhà cung cấp VPS cài sẵn (cấu hình, thư mục dữ liệu và tiến trình riêng), nên việc cập nhật một bên không làm gián đoạn bên còn lại.

Màn hình Live tail của Better Stack cho phép theo dõi nhật ký theo thời gian thực và lọc theo dịch vụ hoặc mức độ (Hình 7.5). Ngay sau khi kích hoạt, nhóm đã phát hiện qua Live tail cảnh báo `Missing system config; using default` từ backend, cho biết một số cấu hình nghiệp vụ chưa được khai báo trong cơ sở dữ liệu và hệ thống đang dùng giá trị mặc định; trước đây cảnh báo này chỉ xem được khi đăng nhập trực tiếp vào máy chủ.

![Màn hình Live tail trên Better Stack](images/chuong-7/hinh-7-05-live-tail.png)

**Hình 7.5. Nhật ký backend SmashPro trên màn hình Live tail của Better Stack**

### 7.4.4. Giám sát uptime và trang trạng thái công khai

Lớp giám sát cuối cùng kiểm tra hệ thống từ bên ngoài bằng dịch vụ Better Stack Uptime. Bộ giám sát gửi yêu cầu tới `https://smashpro.cloud/health/ready` mỗi `3 phút`; yêu cầu bị coi là lỗi khi phản hồi khác `HTTP 2xx`, quá thời gian chờ hoặc chứng chỉ SSL không hợp lệ. Khi lỗi kéo dài quá thời gian xác nhận `2 phút`, hệ thống tạo sự cố (incident) và gửi thư điện tử cảnh báo tới nhóm; khi dịch vụ ổn định trở lại liên tục `3 phút`, sự cố được tự động đóng. Thời gian xác nhận `2 phút` được chọn vì kịch bản `deploy.sh` dừng dịch vụ trong thời gian ngắn ở mỗi lượt triển khai, nhờ đó các lượt triển khai bình thường không sinh cảnh báo giả.

Kết quả giám sát được công bố trên trang trạng thái công khai `https://smashpro.betteruptime.com` (Hình 7.6), hiển thị tình trạng hoạt động hiện tại và lịch sử uptime của thành phần *Website & API*. Người dùng và giảng viên có thể kiểm tra tình trạng hệ thống tại đây mà không cần tài khoản.

![Trang trạng thái công khai SmashPro](images/chuong-7/hinh-7-06-status-page.png)

**Hình 7.6. Trang trạng thái công khai của SmashPro**
