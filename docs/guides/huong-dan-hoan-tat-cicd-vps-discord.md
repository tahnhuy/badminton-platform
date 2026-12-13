# Hướng dẫn thực hành 15 phút: Hoàn tất VPS iNET, Discord Alert & Giám sát Mức 5 (TC2.6)

Tài liệu này hướng dẫn bạn thực hiện **4 thao tác ngoài kho mã nguồn** (copy–paste nhanh gọn trong ~15 phút) sau khi toàn bộ mã nguồn của **4 Đợt nâng cấp CI/CD** đã được chuẩn bị sẵn trong repository.

---

## Bước 1: Gắn Cảnh báo Discord tự động cho GitHub Actions (2 phút)

1. Mở ứng dụng **Discord**, vào Server làm việc của nhóm bạn → Tạo một kênh chat mới đặt tên ví dụ `#cicd-alerts`.
2. Bấm biểu tượng **Bánh răng (Edit Channel)** của kênh đó → chọn mục **Integrations (Tích hợp)** → bấm **Webhooks** → **New Webhook**.
3. Đặt tên Bot là `SmashPro Monitor`, bấm nút **Copy Webhook URL** (link có dạng `https://discord.com/api/webhooks/...`).
4. Mở trình duyệt vào GitHub repo của nhóm:  
   `https://github.com/tahnhuy/badminton-platform/settings/secrets/actions`
5. Bấm nút màu xanh **New repository secret**:
   - **Name:** `DISCORD_WEBHOOK_URL`
   - **Secret:** *(Dán đường link Webhook Discord vừa copy vào)* → bấm **Add secret**.

> **Xong Bước 1!** Kể từ lần chạy tiếp theo trên nhánh `main` (hoặc khi bạn bấm chạy tay `Run workflow`), Discord của nhóm sẽ tự động đổ chuông báo kết quả kèm thẻ màu Xanh/Đỏ rất đẹp.

---

## Bước 2: Cập nhật VPS iNET (`deploy.sh`, `rollback.sh`, Nginx `/health`, `ffmpeg`) (5 phút)

Sau khi bạn đã push/merge bộ code nâng cấp này lên GitHub, hãy mở Terminal trên máy tính của bạn để đẩy 3 script vận hành mới lên VPS iNET (`103.72.98.54`) một lần duy nhất:

### 2.1. Copy 3 kịch bản chuẩn từ máy bạn lên VPS (Chạy trên máy cá nhân của bạn)
*(Thay `SSH_PORT` bằng cổng SSH thật của VPS iNET)*:
```bash
scp -P SSH_PORT \
  scripts/server/deploy.sh \
  scripts/server/rollback.sh \
  scripts/server/smashpro-backup \
  root@103.72.98.54:/tmp/
```

### 2.2. Cài `ffmpeg`, cập nhật script và mở đường dẫn `/health` trên Nginx (SSH vào `root` trên VPS)
```bash
ssh -p SSH_PORT root@103.72.98.54
```
Sau khi vào trong VPS bằng `root`, copy–paste khối lệnh sau:
```bash
set -euo pipefail

# 1. Cài đặt FFmpeg cho tính năng xử lý video MP4 riêng tư (Kế hoạch 25)
apt-get update && apt-get install -y ffmpeg
ffmpeg -version | head -n 1

# 2. Cài đặt bộ 3 script mới (tự dọn đĩa 20 GB giữ 5 bản + gọi /health/ready + rollback 1 lệnh)
install -m 750 -o smashpro -g smashpro /tmp/deploy.sh /srv/smashpro/deploy.sh
install -m 750 -o smashpro -g smashpro /tmp/rollback.sh /srv/smashpro/rollback.sh
install -m 750 -o root -g root /tmp/smashpro-backup /usr/local/sbin/smashpro-backup
rm -f /tmp/deploy.sh /tmp/rollback.sh /tmp/smashpro-backup

# Kiểm tra cú pháp an toàn
bash -n /srv/smashpro/deploy.sh /srv/smashpro/rollback.sh /usr/local/sbin/smashpro-backup
```

Tiếp theo, mở file cấu hình Nginx hiện có trên VPS:
```bash
nano /etc/nginx/sites-available/smashpro
```
Đối chiếu với file mẫu [`scripts/server/nginx-smashpro.conf`](../../scripts/server/nginx-smashpro.conf) trong dự án để sửa/thêm đúng **3 điểm** (giữ nguyên các dòng chứng chỉ SSL `listen 443 ssl...` mà Certbot đã tạo ở cuối file):
1. Đổi `client_max_body_size 50m;` thành `client_max_body_size 820m;`
2. Trong khối `location /api/`, nâng `proxy_read_timeout 300s;` và thêm `proxy_send_timeout 300s;`
3. **Quan trọng nhất:** Thêm khối `location ^~ /health` ngay phía trên `location /api/` để `try_files` của React không nuốt mất API kiểm tra sức khỏe:
   ```nginx
   location ^~ /health {
       proxy_pass http://127.0.0.1:3000;
       include /etc/nginx/snippets/smashpro-proxy.conf;
       proxy_read_timeout 10s;
       add_header Cache-Control "no-store" always;
   }
   ```
Lưu file (`Ctrl+O` → `Enter` → `Ctrl+X`), rồi kiểm tra và tải lại Nginx:
```bash
nginx -t && systemctl reload nginx
```
*(Sau khi lượt deploy code mới đầu tiên hoàn tất, bạn mở trình duyệt vào `https://smashpro.cloud/health/ready` sẽ thấy kết quả JSON báo `"status":"ready"`, `"latencyMs"` của PostgreSQL và `"version"` hiện rõ ràng!).*

### 2.3. Diễn tập `rollback.sh` 1 lần để chụp ảnh đưa vào Báo cáo Luận văn
Khi trên VPS đã có ít nhất 2 bản release, bạn gõ thử:
```bash
sudo -u smashpro /srv/smashpro/rollback.sh
```
Màn hình sẽ in ra `Rollback SUCCEEDED in ~1500 ms` kèm trạng thái `/health/ready` → **Chụp ảnh màn hình này lưu làm minh chứng Mức 5!** (Gõ `/srv/smashpro/rollback.sh` một lần nữa để trỏ lại về bản mới nhất).

---

## Bước 3: Bật Giám sát 24/7 & Log tập trung miễn phí ( tốn < 25 MB RAM VPS ) (5 phút)

### 3.1. Giám sát Uptime 24/7 bắn thẳng vào Discord (Better Stack Uptime hoặc UptimeRobot Free)
1. Tạo tài khoản miễn phí tại **https://betterstack.com** (hoặc **https://uptimerobot.com**).
2. Bấm **Create Monitor**:
   - **URL to monitor:** `https://smashpro.cloud/health/ready`
   - **Keyword check (Kiểm tra nội dung JSON):** Yêu cầu phản hồi chứa chuỗi `"status":"ready"` (hễ Postgres chết trả `503` là báo động ngay!).
   - **Check frequency:** `3 minutes` (hoặc `5 minutes`).
3. Vào mục **Integrations / Alerting** của công cụ đó → chọn **Discord Webhook** → dán chính đường link Webhook Discord ở Bước 1 vào!

### 3.2. Gom JSON Log tập trung lên Web Dashboard (Better Stack Telemetry / Logtail Free)
1. Trong cùng trang **Better Stack** → vào mục **Telemetry (Logs) → Sources → Connect source**:
   - Đặt tên `smashpro-production`, chọn nền tảng **Vector** → copy chuỗi **Source Token** mà web cấp cho bạn.
2. Trên VPS iNET (quyền `root`), cài trình đẩy log siêu nhẹ `vector` và dùng file cấu hình đã soạn sẵn [`scripts/server/vector-logtail.toml`](../../scripts/server/vector-logtail.toml):
   ```bash
   curl --proto '=https' --tlsv1.2 -sSfL https://sh.vector.dev | bash -s -- -y --prefix /usr/local
   ```
   Copy nội dung [`scripts/server/vector-logtail.toml`](../../scripts/server/vector-logtail.toml) vào `/etc/vector/vector.toml`, điền `LOGTAIL_SOURCE_TOKEN=<token_của_bạn>` vào `/etc/default/vector`, rồi chạy `usermod -aG systemd-journal vector && systemctl enable --now vector`.
3. Quay lại tab **Live Tail** trên trình duyệt Better Stack: toàn bộ log JSON của Backend SmashPro và Nginx sẽ chảy trực tiếp lên giao diện Web tập trung → **Chụp ảnh màn hình lọc `level:error` đưa vào Slide bảo vệ!**

---

## Bước 4: Khóa Branch Protection, Đánh Git Tag & Chốt 10/10 chỉ số Mức 5 (3 phút)

1. **Đánh nhãn phiên bản `v1.1.0` (Semantic Versioning):**
   Khi bạn gộp đợt nâng cấp này lên nhánh `main`, hãy gắn tag phiên bản chính thức:
   ```bash
   git checkout main && git pull
   git tag -a v1.1.0 -m "Release v1.1.0: 6-stage DevSecOps CI/CD pipeline & deep readiness"
   git push origin v1.1.0
   ```
2. **Bật Branch Protection trên GitHub (`Settings → Branches → Add classic branch protection rule`):**
   - Tạo rule cho `main` (và tương tự cho `develop`):
     - Tick **Require a pull request before merging**
     - Tick **Require status checks to pass before merging** → Tìm và chọn: `security`, `lint-and-build`, `coverage-gate`, `docker-package`.
3. **Con số thực tế cần tích lũy trước ngày nộp đồ án (Lấy từ lệnh `npm run cicd:evidence`):**
   - Hiện tại repo `tahnhuy/badminton-platform` của nhóm đã có **19/22 lượt CI xanh (`86,36%`)** và **5 lượt tự động Deploy thành công lên `main`**.
   - Bạn chỉ cần:
     - Có thêm **8 lượt chạy CI xanh liên tiếp** trên PR/`main` → Tỉ lệ build xanh sẽ vọt lên `27/30 = 90,00%` (**Đạt chuẩn Mức 5 ≥ 90%**)!
     - Có thêm **5 lần merge vào `main`** (chia nhỏ các bản cập nhật/sửa giao diện/tài liệu từ nay tới ngày nộp) → Tổng số lượt tự động Deploy sẽ cán mốc **`10 lần`** (**Đạt chuẩn Mức 5 ≥ 10 lần**)!
   - Trước ngày in báo cáo, chỉ cần gõ `npm run cicd:evidence` tại thư mục gốc là máy tự xuất sẵn bảng thống kê Markdown cập nhật mới nhất để dán thẳng vào cuốn luận văn!
