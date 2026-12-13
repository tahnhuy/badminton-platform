# Hướng dẫn cập nhật CI/CD trên VPS iNET và hoàn tất giám sát (TC2.6)

Tài liệu hướng dẫn cập nhật trên máy chủ đang hoạt động, không phải dựng lại VPS. Đã kiểm tra SSH chỉ đọc ngày 13/12/2026: cấu trúc release/shared và PostgreSQL khớp script; máy vẫn chạy commit 1867700, chưa có FFmpeg, rollback hoặc endpoint ready. Phần mã và hướng dẫn được chuẩn bị tại local; chưa cài đặt hoặc triển khai trên máy chủ trong lượt hiệu chỉnh này. Thời gian thực hiện phụ thuộc cài công cụ, CI và kiểm tra sau triển khai, không cam kết 15 phút.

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

> **Xong Bước 1!** Khi CI của PR vào `develop` hoặc `main` kết thúc, Discord gửi kết quả cả thành công lẫn thất bại. Thông báo triển khai `main`, kiểm thử đêm và chạy tay `Run workflow` vẫn được giữ. Lượt bị hủy thông thường được bỏ qua; lượt chạy tay giữ cách báo hiện tại.
>
> Thông báo xuất hiện sau khi lượt kiểm tra kết thúc, không phải ngay khi mở PR. Chính sách áp dụng cho lượt chạy dùng bản script mới, không gửi bù các lượt cũ. Script chạy trên GitHub Actions, không cần cập nhật VPS; PR từ fork không có secret webhook sẽ bỏ qua gửi tin.

---

## Bước 2: Cập nhật máy chủ hiện có sau khi đã duyệt bản local

Không chạy toàn bộ hướng dẫn tự động. Các lệnh dưới đây dành cho quản trị viên trong lượt được phép cập nhật máy chủ. Chưa chạy `deploy.sh`, `rollback.sh`, migration, seed/reset hoặc script dọn kèo ở bước cài công cụ. Không sửa DB, tên miền, tài khoản PostgreSQL hay service đã có.

### 2.1. Kiểm tra bản local và chuyển vào thư mục tạm riêng

Tại thư mục gốc dự án trên máy cá nhân:

```bash
for script in scripts/server/*.sh scripts/server/smashpro-backup; do bash -n "$script"; done
npm run test:unit --prefix backend -- src/__tests__/server-operations.test.ts

cicd_stage="/root/smashpro-cicd-$(date +%Y%m%d-%H%M%S)"
printf 'Ghi lại thư mục staging: %s\n' "$cicd_stage"
ssh -p 24700 root@103.72.98.54 "install -d -m 700 '$cicd_stage'"
(cd scripts/server && sha256sum deploy.sh rollback.sh release-common.sh smashpro-backup) > /tmp/smashpro-server-scripts.sha256
scp -P 24700 scripts/server/deploy.sh scripts/server/rollback.sh \
  scripts/server/release-common.sh scripts/server/smashpro-backup \
  /tmp/smashpro-server-scripts.sha256 "root@103.72.98.54:$cicd_stage/"
```

Chuyển file vào staging chưa thay thế công cụ đang chạy. Không ghi mật khẩu vào lệnh, kho mã hoặc tài liệu. OpenSSH phải kiểm tra host key đã biết; không dùng `StrictHostKeyChecking=no`.

### 2.2. Đối chiếu và sao lưu công cụ/cấu hình hiện có

SSH vào máy chủ. Gán `cicd_stage` đúng đường dẫn đã in ở máy cá nhân, không chạy nguyên giá trị ví dụ:

```bash
ssh -p 24700 root@103.72.98.54
cicd_stage='/root/smashpro-cicd-THAY_THOI_DIEM'
cd "$cicd_stage"
sha256sum -c smashpro-server-scripts.sha256
for script in deploy.sh rollback.sh release-common.sh smashpro-backup; do bash -n "$script"; done

diff -u /srv/smashpro/deploy.sh "$cicd_stage/deploy.sh"
diff -u /usr/local/sbin/smashpro-backup "$cicd_stage/smashpro-backup"
```

`diff` trả mã 1 khi có khác biệt; đó là kết quả đối chiếu cần đọc. Không bật `set -e` cho cả phiên SSH tương tác. Nếu đường dẫn/tên DB/service khác lần kiểm tra, dừng và sửa bản local trước khi cài.

```bash
cicd_backup="/root/smashpro-config-before-$(date +%Y%m%d-%H%M%S)"
install -d -m 700 "$cicd_backup"
cp -a /srv/smashpro/deploy.sh "$cicd_backup/"
cp -a /usr/local/sbin/smashpro-backup "$cicd_backup/"
cp -a /etc/nginx/sites-available/smashpro "$cicd_backup/nginx-smashpro.conf"
cp -a /etc/sudoers.d/smashpro-cd "$cicd_backup/"
cp -a /etc/systemd/system/smashpro.service "$cicd_backup/"
cp -a /etc/systemd/system/smashpro.service.d "$cicd_backup/"
for file in rollback.sh release-common.sh; do
  if [ -e "/srv/smashpro/$file" ]; then cp -a "/srv/smashpro/$file" "$cicd_backup/"; fi
done
printf 'Bản sao công cụ/cấu hình: %s\n' "$cicd_backup"
```

Xác nhận các bản sao tồn tại trước khi cài. Đây là sao lưu công cụ/cấu hình, không thay thế backup DB và media khi triển khai.

### 2.3. Cài bộ công cụ và FFmpeg

Sau khi đối chiếu và sao lưu đạt, dùng root:

```bash
apt-get update && apt-get install -y ffmpeg
ffmpeg -version
ffprobe -version

install -m 750 -o smashpro -g smashpro "$cicd_stage/release-common.sh" /srv/smashpro/release-common.sh
install -m 750 -o smashpro -g smashpro "$cicd_stage/deploy.sh" /srv/smashpro/deploy.sh
install -m 750 -o smashpro -g smashpro "$cicd_stage/rollback.sh" /srv/smashpro/rollback.sh
install -m 750 -o root -g root "$cicd_stage/smashpro-backup" /usr/local/sbin/smashpro-backup
for script in /srv/smashpro/release-common.sh /srv/smashpro/deploy.sh /srv/smashpro/rollback.sh /usr/local/sbin/smashpro-backup; do bash -n "$script"; done
visudo -cf /etc/sudoers.d/smashpro-cd
```

`release-common.sh` là phần bắt buộc, phải cài trước deploy/rollback và không cần chạy riêng. Quyền sudo hiện tại đã đủ, không thêm quyền Docker hoặc `NOPASSWD: ALL`. Giữ thư mục staging và bản sao cấu hình cho đến khi kiểm tra xong.

Cơ chế dọn: release chỉ nhận thư mục `<SHA-40-ký-tự>.<6-ký-tự>`, không đi theo symlink; giữ current và bản phục hồi (có thể vượt số giữ khi cần bảo vệ). KEEP_RELEASES mặc định 5, chỉ nhận số 2–100. Backup mới đánh dấu COMPLETE sau khi cả 5 file không rỗng; chỉ tự dọn thư mục đúng mẫu có dấu này, giữ 5 bản hoàn tất mới. **7 backup cũ đã thấy trên máy chưa có dấu COMPLETE, cùng dump rời và bản chưa hoàn tất, được giữ nguyên.** Không tự đánh dấu backup cũ khi chưa kiểm tra; chúng vẫn chiếm đĩa và cần quản trị viên quyết định lưu giữ riêng.

### 2.4. Sửa từng phần Nginx, giữ HTTPS và WebSocket

Mở `/etc/nginx/sites-available/smashpro`. Tham khảo [file mẫu](../../scripts/server/nginx-smashpro.conf), không chép đè toàn bộ vì máy thật có SSL/Certbot và khối chuyển HTTP sang HTTPS.

- Đổi `client_max_body_size 50m;` thành `820m;` theo trần kỹ thuật video; backend vẫn áp dụng giới hạn thực tế từ cấu hình quản trị.
- Trong `location /api/`, đổi read timeout 120s thành 300s, thêm send timeout 300s.
- Thêm khối sau vào server HTTPS hiện hữu; giữ nguyên các route API, WebSocket và uploads:

```nginx
location ^~ /health {
    proxy_pass http://127.0.0.1:3000;
    include /etc/nginx/snippets/smashpro-proxy.conf;
    proxy_read_timeout 10s;
    add_header Cache-Control "no-store" always;
}
```

```bash
nginx -t && systemctl reload nginx
systemctl is-active smashpro nginx
curl -sS -i --max-time 5 http://127.0.0.1:3000/health
curl -sS -i --max-time 5 https://smashpro.cloud/health/ready
```

Trước khi triển khai mã mới, ready có thể vẫn trả 404 từ backend cũ; điều đúng ở bước này là Nginx không còn trả HTML 200 của SPA cho đường dẫn đó. Không bật monitor dựa vào HTTP 200 đơn thuần.

### 2.5. Triển khai đúng SHA qua CI/CD rồi kiểm tra

Chỉ thực hiện khi được phép phát hành và đã review migration. Workflow triển khai trên main khi push hoặc chạy thủ công đúng nhánh; không dùng `git pull` trong current/releases và không build trên VPS. GitHub gửi gói vào incoming, script cài dependencies trước, dừng backend/worker, backup DB+media+env, chạy migration, đổi current rồi khởi động.

Máy đã có 49 migration 0000–0048; bản local lúc kiểm tra có thêm **9 migration 0049–0057**. Kiểm tra lại tập migration ở SHA phát hành, checksum và dữ liệu chịu ràng buộc mới; chưa có bảo đảm chạy thành công trên DB thật chỉ từ việc checksum cũ khớp. Không chạy seed/reset, dọn kèo hay phục hồi DB trong bước nâng CI/CD.

```bash
readlink -f /srv/smashpro/current
cat /srv/smashpro/current/REVISION
systemctl is-active smashpro nginx
curl -sS -i --max-time 5 http://127.0.0.1:3000/health/ready
curl -sS -i --max-time 5 https://smashpro.cloud/health/ready
```

Đạt khi JSON có status ready, checks.database.status up và version đúng toàn bộ dòng REVISION; kiểm tra thêm đăng nhập, đọc bài cũ, ảnh cũ và luồng chính. Script dùng ngân sách polling 30 giây, từng HTTP request tối đa 4 giây; kiểm tra legacy DB có timeout riêng. Lỗi trong bảo trì để backend dừng và in đường dẫn bản cũ/bản lỗi, không tự trả schema hoặc tự chạy code cũ. Kiểm tra log cục bộ, không dán bí mật trong log lên chat.

### 2.6. Quay về bản cũ khi đã xác nhận tương thích schema

Không diễn tập chỉ để chụp minh chứng trên dữ liệu đang dùng. Review thay đổi DB của cả hai phiên bản trước; rollback.sh chỉ đổi mã, không hoàn tác migration và không bảo đảm schema tương thích.

Với release có ready/version:

```bash
sudo -u smashpro /srv/smashpro/rollback.sh /srv/smashpro/releases/THAY_THU_MUC_RELEASE
```

Với bản cũ 1867700 chưa có ready, chỉ sau khi xác nhận tương thích:

```bash
sudo -u smashpro /srv/smashpro/rollback.sh --legacy-health /srv/smashpro/releases/186770099ab9eb450e5c249fc492533ecec493fb.IVsy2a
```

Chế độ legacy chỉ dùng khi ready trả 404; kiểm tra MainPID/cwd đúng release, liveness JSON và kết nối SELECT 1 bằng cấu hình của bản đó. Không dùng fallback khi ready trả 503, HTML 200 hoặc sai version. Nếu kiểm tra thất bại, backend được dừng để xử lý; không tự quay lại một lần nữa. Không cam kết thời gian rollback khi chưa đo thật.

---

## Bước 3: Chuẩn bị giám sát và log tập trung (triển khai riêng)

Phần tích hợp bên thứ ba dưới đây là tham khảo, chưa được xác minh/cài trên VPS trong lượt kiểm tra 13/12. Không chạy nguyên khối trước khi kiểm tra cách cài service/user, quyền đọc log và endpoint do nhà cung cấp cấp. Chưa đo RAM Vector thực tế, không coi mục tiêu dưới 25 MB là kết quả đã đạt.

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
