# CD: GitHub Actions → Cloud Server iNET Debian 12

> **Cập nhật 13/12/2026:** đã kiểm tra cấu trúc máy chủ thật qua SSH. Tài liệu này giữ bối cảnh và ví dụ thiết lập ban đầu; không cài lại các script nhúng ở §4–5 hoặc sao chép workflow cũ ở §8. Dùng mã duy trì trong [scripts/server](../../scripts/server/deploy.sh) và [hướng dẫn cập nhật máy đang chạy](huong-dan-hoan-tat-cicd-vps-discord.md#bước-2-cập-nhật-máy-chủ-hiện-có-sau-khi-đã-duyệt-bản-local), bao gồm release-common.sh bắt buộc. Kiểm tra SSH chưa phải bằng chứng triển khai bộ mã mới thành công; chưa chạy migration hoặc diễn tập rollback trên máy chủ.

Hướng dẫn nối tiếp [deploy thủ công và tên miền Mắt Bão](deploy-inet-debian12-matbao.md). Dành cho một server phục vụ đồ án/khảo sát, có một khoảng dừng ngắn khi cập nhật database/backend. **Workflow trong repo đã có phần nối CD ở mục 8. Cấu hình Cloud Server và GitHub Secrets vẫn cần thực hiện theo hướng dẫn; chưa xác minh một lượt deploy thật.**

## 1. Luồng sẽ hoàn thành

```text
Merge/push main hoặc chạy CI thủ công trên main
→ CI backend + frontend đều thành công
→ build và đóng gói đúng commit đó trên GitHub
→ SSH chuyển gói lên server
→ cài dependency production trong thư mục release mới
→ dừng backend/worker, backup database và file
→ chạy migration
→ chuyển sang release mới và khởi động backend
→ kiểm tra HTTP health + truy vấn database
```

Giữ nguyên HTTPS/DNS Mắt Bão đã cài; CD không cần sửa DNS mỗi lần. Không chạy seed/reset trong CD. Bí mật ứng dụng nằm trên server, không gửi `.env` lên GitHub.

**Hiện trạng repo:** `.github/workflows/ci.yml` có các job `backend`, `frontend` và `deploy`; trigger trên PR vào `main`, push `main` và chạy thủ công. Job CD nằm trong **cùng workflow CI**, dùng `needs` để chỉ deploy sau khi cả hai job kiểm tra thành công, và chỉ chạy trên main khi push/chạy thủ công.

## 2. Điều kiện trước khi bắt đầu

- Site đã chạy thủ công, HTTPS, đăng nhập và upload/chat hoạt động.
- Backend được quản lý bằng `smashpro.service`, user `smashpro`, source cũ `/srv/smashpro/app`.
- Node 22 ở `/usr/local/bin/node`; PostgreSQL 16 chạy trong Compose `/srv/smashpro-infra`, service tên `postgres`, user/database đều là `smashpro`.
- Root có quyền quản trị server; user `smashpro` dùng cho SSH deploy.
- Có quyền sửa workflow và thêm GitHub Actions secrets trong repo.

Nếu đường dẫn, tên service hoặc cách chạy database thực tế khác, chỉnh các khối tương ứng **trước khi chạy**. IP đang dùng là `103.72.98.54`; vẫn lấy cổng SSH thực tế ở iNET, không mặc định cổng 22.

## 3. Chuẩn bị dữ liệu dùng chung một lần trên server

Các lệnh mục này chạy bằng **root qua SSH**, trong một đợt bảo trì. Backup hiện trạng theo hướng dẫn deploy trước khi chuyển thư mục. Nếu `.env` hoặc uploads đã là symlink/đã được di chuyển, kiểm tra lại và không chạy lặp các lệnh `mv`.

```bash
systemctl stop smashpro
install -d -m 755 -o smashpro -g smashpro /srv/smashpro/releases /srv/smashpro/incoming
install -d -m 750 -o smashpro -g smashpro /srv/smashpro/shared
mv /srv/smashpro/app/backend/.env /srv/smashpro/shared/backend.env
chown smashpro:smashpro /srv/smashpro/shared/backend.env
chmod 600 /srv/smashpro/shared/backend.env
```

Nếu `backend/uploads` đang tồn tại, chuyển nó ra vùng lưu bền; nếu chưa có, tạo mới:

```bash
if [ -d /srv/smashpro/app/backend/uploads ]; then
  mv /srv/smashpro/app/backend/uploads /srv/smashpro/shared/uploads
else
  install -d -o smashpro -g smashpro /srv/smashpro/shared/uploads
fi
chown -R smashpro:smashpro /srv/smashpro/shared/uploads
ln -s /srv/smashpro/shared/backend.env /srv/smashpro/app/backend/.env
ln -s /srv/smashpro/shared/uploads /srv/smashpro/app/backend/uploads
ln -s /srv/smashpro/app /srv/smashpro/current
```

`PRIVATE_UPLOADS_DIR` trong env vẫn là `/srv/smashpro-data/private-uploads`, không di chuyển nó. Bố cục sau bước này:

```text
/srv/smashpro/
  app/                    # checkout cũ, giữ làm bản ban đầu
  current -> app          # sau deploy sẽ trỏ vào một release mới
  releases/               # backend + frontend từng lần deploy
  incoming/               # gói GitHub chuyển lên
  shared/backend.env      # cấu hình thật
  shared/uploads/         # avatar công khai
/srv/smashpro-data/private-uploads/   # ảnh/file riêng tư
/srv/smashpro-infra/                 # Compose và cấu hình database
```

### Chuyển systemd và Nginx sang đường dẫn current

Chạy `systemctl edit smashpro`, nhập nội dung sau ở vùng editor được phép sửa:

```ini
[Service]
WorkingDirectory=/srv/smashpro/current/backend
ExecStart=
ExecStart=/usr/local/bin/node /srv/smashpro/current/backend/dist/index.js
```

Trong `/etc/nginx/sites-available/smashpro`, chỉ đổi dòng `root`:

```nginx
root /srv/smashpro/current/frontend/dist;
```

Giữ nguyên cấu hình proxy API/WebSocket, domain và SSL mà Certbot đã tạo. Kiểm tra frontend cũ cho phép Nginx đọc:

```bash
chmod 755 /srv/smashpro /srv/smashpro/app /srv/smashpro/app/frontend
find /srv/smashpro/app/frontend/dist -type d -exec chmod 755 {} +
find /srv/smashpro/app/frontend/dist -type f -exec chmod 644 {} +
systemctl daemon-reload
nginx -t && systemctl reload nginx
systemctl start smashpro
curl -fsS http://127.0.0.1:3000/health
```

Mở lại site và kiểm tra avatar cũ trước khi tiếp tục. `/srv/smashpro/shared` không public qua Nginx; avatar chỉ được phục vụ bởi backend tại `/uploads/`.

## 4. Tạo lệnh backup với quyền hạn cố định

Bằng **root**, tạo `/usr/local/sbin/smashpro-backup` với nội dung:

```bash
#!/bin/bash
set -euo pipefail
umask 077
backup_dir="/srv/smashpro-backups/$(date +%Y%m%d-%H%M%S)-$$"
mkdir -p "$backup_dir"
cd /srv/smashpro-infra
/usr/bin/docker compose exec -T postgres pg_dump -U smashpro -d smashpro -Fc > "$backup_dir/database.dump"
test -s "$backup_dir/database.dump"
tar -czf "$backup_dir/uploads.tar.gz" -C /srv/smashpro/shared uploads
tar -czf "$backup_dir/private-uploads.tar.gz" -C /srv/smashpro-data private-uploads
cp /srv/smashpro/shared/backend.env "$backup_dir/backend.env"
cp /srv/smashpro-infra/.env "$backup_dir/database.env"
printf 'Backup saved: %s\n' "$backup_dir"
```

Đặt chủ sở hữu và quyền, kiểm tra cú pháp:

```bash
chown root:root /usr/local/sbin/smashpro-backup
chmod 750 /usr/local/sbin/smashpro-backup
bash -n /usr/local/sbin/smashpro-backup
```

Mở `visudo -f /etc/sudoers.d/smashpro-cd` và nhập **một dòng**:

```sudoers
smashpro ALL=(root) NOPASSWD: /usr/bin/systemctl stop smashpro, /usr/bin/systemctl start smashpro, /usr/local/sbin/smashpro-backup ""
```

Dấu `""` sau lệnh backup giới hạn lệnh đó không nhận tham số. User deploy chỉ được dừng/chạy service này và gọi backup cố định; không cấp `NOPASSWD: ALL` hoặc quyền Docker. Kiểm tra:

```bash
chmod 440 /etc/sudoers.d/smashpro-cd
visudo -cf /etc/sudoers.d/smashpro-cd
sudo -u smashpro sudo -n /usr/local/sbin/smashpro-backup
```

Lượt thử có thể chạy lúc backend đang hoạt động để kiểm tra quyền; backup nhất quán trong CD được thực hiện sau khi dừng backend. Backup chứa bí mật: giữ quyền riêng tư và sao chép ra ngoài máy. Theo dõi dung lượng, đặt lịch lưu giữ; script này không tự xóa backup cũ.

## 5. Tạo script deploy trên server

Bằng root, mở `/srv/smashpro/deploy.sh`, dán nội dung dưới đây:

```bash
#!/bin/bash
set -euo pipefail
export PATH=/usr/local/bin:/usr/bin:/bin
umask 022
sha=${1:?Commit SHA required}
[[ "$sha" =~ ^[0-9a-f]{40}$ ]] || { echo 'Invalid commit SHA'; exit 1; }
exec 9>/srv/smashpro/deploy.lock
flock -n 9 || { echo 'Another deployment is running'; exit 1; }
archive="/srv/smashpro/incoming/$sha.tgz"
test -f "$archive"
test -f /srv/smashpro/shared/backend.env
previous=$(readlink -f /srv/smashpro/current)
release=$(mktemp -d "/srv/smashpro/releases/$sha.XXXXXX")
chmod 755 "$release"
maintenance=0
on_error() {
  if [ "$maintenance" = 1 ]; then
    sudo -n /usr/bin/systemctl stop smashpro || true
    echo 'Deploy failed during maintenance; service left stopped. Inspect migration/logs before restarting.' >&2
  fi
  printf 'Previous release: %s\nFailed/new release: %s\n' "$previous" "$release" >&2
}
trap on_error ERR

tar --extract --gzip --file="$archive" --directory="$release" --no-same-owner
test -f "$release/backend/dist/index.js"
test -f "$release/backend/dist/db/migrate.js"
test -d "$release/backend/dist/db/migrations"
test -f "$release/frontend/dist/index.html"
ln -s /srv/smashpro/shared/backend.env "$release/backend/.env"
ln -s /srv/smashpro/shared/uploads "$release/backend/uploads"
cd "$release/backend"
npm ci --omit=dev
find "$release/frontend" -type d -exec chmod 755 {} +
find "$release/frontend" -type f -exec chmod 644 {} +
printf '%s\n' "$sha" > "$release/REVISION"

# Chỉ dừng ứng dụng sau khi đã giải nén và cài dependency xong.
maintenance=1
sudo -n /usr/bin/systemctl stop smashpro
sudo -n /usr/local/sbin/smashpro-backup
NODE_ENV=production node dist/db/migrate.js

# Đổi symlink bằng rename trên cùng filesystem.
ln -s "$release" "$release/current-link"
mv -Tf "$release/current-link" /srv/smashpro/current
sudo -n /usr/bin/systemctl start smashpro
ready=0
for attempt in $(seq 1 30); do
  if curl -fsS http://127.0.0.1:3000/health >/dev/null; then
    ready=1
    break
  fi
  sleep 1
done
test "$ready" = 1
node <<'DB_CHECK'
require('dotenv').config({ quiet: true });
const { Client } = require('pg');
const client = new Client({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 5000 });
(async () => {
  try { await client.connect(); await client.query('SELECT 1'); }
  catch (error) { console.error('Database check failed:', error.message); process.exitCode = 1; }
  finally { await client.end(); }
})();
DB_CHECK
maintenance=0
rm -f "$archive"
printf 'Deployed %s\nPrevious release: %s\n' "$sha" "$previous"
```

Đặt quyền và kiểm tra, **chưa chạy deploy.sh khi chưa có gói**:

```bash
chown smashpro:smashpro /srv/smashpro/deploy.sh
chmod 750 /srv/smashpro/deploy.sh
bash -n /srv/smashpro/deploy.sh
```

Script không build trên server. `npm ci --omit=dev` vẫn chạy trên Debian để cài dependency native đúng hệ điều hành/kiến trúc. Chạy migration bằng bản JavaScript đã compile, nên không cần `tsx` trên server release. Chỉ có một tiến trình API/worker sau mỗi lần restart.

Nếu lỗi sau khi bắt đầu bảo trì, script để backend dừng để bạn kiểm tra; không tự rollback database hay tự bật code cũ sau migration. Nếu job bị hủy/timeout hoặc mất SSH, cũng kiểm tra trạng thái service thủ công trước khi thao tác tiếp.

## 6. SSH key riêng cho GitHub Actions

**Trên máy cá nhân**, tạo một key riêng, không ghi đè key đang có:

```bash
ssh-keygen -t ed25519 -C 'github-actions-smashpro' -f ~/.ssh/smashpro_cd -N ''
```

Với Windows, chạy trong Git Bash/WSL hoặc dùng đường dẫn tương ứng của OpenSSH. Có hai file: `smashpro_cd` là private key; `smashpro_cd.pub` là public key.

**Trên server, bằng root:**

```bash
install -d -m 700 -o smashpro -g smashpro /home/smashpro/.ssh
touch /home/smashpro/.ssh/authorized_keys
chown smashpro:smashpro /home/smashpro/.ssh/authorized_keys
chmod 600 /home/smashpro/.ssh/authorized_keys
nano /home/smashpro/.ssh/authorized_keys
```

Thêm một dòng `restrict ` theo sau bởi **toàn bộ public key** vừa tạo, ví dụ:

```text
restrict ssh-ed25519 AAAA... github-actions-smashpro
```

Giữ nguyên các key cũ. `restrict` tắt forwarding và PTY; lệnh deploy không cần PTY. Nếu cấu hình SSH trên máy chỉ cho phép root hoặc một danh sách user, cần cho phép user `smashpro` bằng SSH key; luôn kiểm tra cấu hình bằng `sshd -t` trước khi reload.

**Máy cá nhân:** thay đúng cổng và thử:

```bash
ssh -i ~/.ssh/smashpro_cd -p SSH_PORT smashpro@103.72.98.54 'whoami'
```

Phải trả về `smashpro`, không hỏi mật khẩu. Key không có passphrase để runner dùng tự động, nên giữ private key riêng trong GitHub Secrets và máy quản trị.

### Ghim SSH host key

**Trên server**, lấy fingerprint chuẩn:

```bash
ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
```

**Trên máy cá nhân**, lấy dòng known_hosts và so fingerprint với kết quả server:

```bash
ssh-keyscan -p SSH_PORT -t ed25519 103.72.98.54 > smashpro_known_hosts
ssh-keygen -lf smashpro_known_hosts
```

Chỉ tin kết quả khi fingerprint khớp. Nội dung file `smashpro_known_hosts` dùng cho secret ở bước 7. Không dùng `StrictHostKeyChecking=no` hay tự tin keyscan trong mỗi lần CD.

## 7. Thêm GitHub Secrets

Trong repo → **Settings → Secrets and variables → Actions → New repository secret**:

| Secret | Giá trị |
|---|---|
| `DEPLOY_HOST` | `103.72.98.54` |
| `DEPLOY_PORT` | Cổng SSH thực tế |
| `DEPLOY_USER` | `smashpro` |
| `DEPLOY_SSH_KEY` | Toàn bộ nội dung private key `smashpro_cd`, gồm BEGIN/END |
| `DEPLOY_KNOWN_HOSTS` | Toàn bộ nội dung `smashpro_known_hosts` đã đối chiếu |

Không đặt mật khẩu database, Resend hay toàn bộ `.env` vào workflow. Có thể dùng GitHub Environment với giới hạn branch nếu gói tài khoản hỗ trợ; mẫu dưới dùng repository secrets để không phụ thuộc tính năng trả phí. Bảo vệ `main`, chỉ merge workflow/code đã review vì mã trên nhánh deploy có quyền chạy dưới user ứng dụng và đọc cấu hình ứng dụng.

## 8. Nối CD vào CI hiện có

Các thay đổi dưới đây đã được áp dụng trong `.github/workflows/ci.yml` tại workspace. Không dán thêm job deploy lần nữa. Kiểm tra diff, commit và đưa thay đổi lên repo khi server/Secrets đã sẵn sàng. Hai job backend/frontend và các kiểm tra hiện tại được giữ nguyên.

### 8.1. Thêm trigger push vào main

Đầu file trở thành:

```yaml
name: CI

on:
  pull_request:
    branches: [main]
  push:
    branches: [main]
  workflow_dispatch:
```

### 8.2. Không hủy lần deploy đang chạy

Thay khối `concurrency` hiện tại bằng:

```yaml
concurrency:
  group: ci-${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}
```

PR vẫn được hủy run cũ khi có commit mới; main không hủy lần deploy đang chạy. GitHub có thể thay thế run đang chờ khi có nhiều push; các run được thực thi vẫn dùng đúng commit của mình. Server còn có `flock` để không deploy chồng nhau.

### 8.3. Thêm job deploy dưới jobs

Dán khối sau **cùng mức thụt lề với `backend:` và `frontend:`**, ở cuối file:

```yaml
  deploy:
    name: Deploy to iNET
    needs: [backend, frontend]
    if: >-
      github.ref == 'refs/heads/main' &&
      (github.event_name == 'push' || github.event_name == 'workflow_dispatch')
    runs-on: ubuntu-24.04
    timeout-minutes: 30
    permissions:
      contents: read
    steps:
      - name: Checkout tested commit
        uses: actions/checkout@v4
        with:
          ref: ${{ github.sha }}
          persist-credentials: false

      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: '22'
          cache: npm
          cache-dependency-path: |
            backend/package-lock.json
            frontend/package-lock.json

      - name: Build release
        env:
          VITE_SUPPORT_CONTACT: ${{ vars.VITE_SUPPORT_CONTACT }}
        run: |
          set -euo pipefail
          npm ci --prefix backend
          npm ci --prefix frontend
          npm run build --prefix backend
          npm run build --prefix frontend
          mkdir -p bundle/backend/dist/db/migrations bundle/frontend
          cp -a backend/dist/. bundle/backend/dist/
          cp backend/package.json backend/package-lock.json bundle/backend/
          cp backend/src/db/migrations/*.sql bundle/backend/dist/db/migrations/
          cp -a frontend/dist bundle/frontend/dist
          tar -czf release.tgz -C bundle backend frontend

      - name: Upload and deploy
        env:
          DEPLOY_HOST: ${{ secrets.DEPLOY_HOST }}
          DEPLOY_PORT: ${{ secrets.DEPLOY_PORT }}
          DEPLOY_USER: ${{ secrets.DEPLOY_USER }}
          DEPLOY_SSH_KEY: ${{ secrets.DEPLOY_SSH_KEY }}
          DEPLOY_KNOWN_HOSTS: ${{ secrets.DEPLOY_KNOWN_HOSTS }}
        run: |
          set -euo pipefail
          test -n "$DEPLOY_HOST"
          test -n "$DEPLOY_PORT"
          test -n "$DEPLOY_USER"
          test -n "$DEPLOY_SSH_KEY"
          test -n "$DEPLOY_KNOWN_HOSTS"
          install -d -m 700 "$HOME/.ssh"
          printf '%s\n' "$DEPLOY_SSH_KEY" > "$HOME/.ssh/smashpro_cd"
          printf '%s\n' "$DEPLOY_KNOWN_HOSTS" > "$HOME/.ssh/known_hosts"
          chmod 600 "$HOME/.ssh/smashpro_cd" "$HOME/.ssh/known_hosts"
          trap 'rm -f "$HOME/.ssh/smashpro_cd"' EXIT
          scp -i "$HOME/.ssh/smashpro_cd" -P "$DEPLOY_PORT" \
            -o BatchMode=yes -o StrictHostKeyChecking=yes \
            release.tgz "$DEPLOY_USER@$DEPLOY_HOST:/srv/smashpro/incoming/$GITHUB_SHA.tgz"
          ssh -i "$HOME/.ssh/smashpro_cd" -p "$DEPLOY_PORT" \
            -o BatchMode=yes -o StrictHostKeyChecking=yes \
            -o ServerAliveInterval=30 -o ServerAliveCountMax=10 \
            "$DEPLOY_USER@$DEPLOY_HOST" "/srv/smashpro/deploy.sh $GITHUB_SHA"
```

Giữ action version theo CI hiện tại; khi bảo trì có thể cập nhật/pin về commit SHA đã xác minh. Build lại ở job deploy để gói đúng SHA và không cần sửa các artifact coverage hiện có. Runner chỉ gửi `dist`, migration SQL và package manifests; không gửi test database, env hay `node_modules`. Nếu dùng biến frontend khác về sau, cần khai báo chúng tại build tương ứng; biến `VITE_*` không được chứa bí mật.

## 9. Chạy thử lần đầu

1. Hoàn tất bước 3–7 trên server/GitHub và kiểm tra site cũ vẫn chạy.
2. Commit thay đổi workflow; mở PR và chờ CI xanh. Với PR, job deploy bị skip là đúng.
3. Merge vào `main`. Một run **push mới trên main** chạy CI rồi deploy. Có thể chạy **Actions → CI → Run workflow → main** để chạy lại toàn bộ luồng khi cần.
4. Mở log job `Deploy to iNET`, tìm `Deployed <SHA>`.
5. Trên server kiểm tra:

```bash
readlink -f /srv/smashpro/current
cat /srv/smashpro/current/REVISION
systemctl status smashpro --no-pager
journalctl -u smashpro -n 80 --no-pager
```

6. Mở HTTPS domain thật, thử đăng nhập, upload/xem ảnh cũ, chat và một luồng nghiệp vụ. Health và `SELECT 1` không thay thế kiểm tra nghiệp vụ hay xác nhận mọi worker khỏe.

Repo CI hiện có job backend timeout tới 90 phút; lần CD đầu có thể phải chờ toàn bộ test đó. Đổi nhánh bằng SSH trong checkout cũ **không** đổi nhánh của CD: mẫu này chỉ deploy main. Nếu muốn dùng nhánh khác phải đổi đồng bộ trigger, điều kiện job và quy tắc bảo vệ nhánh.

## 10. Xử lý lỗi, quay lại bản trước và dọn dung lượng

- **CI đỏ:** deploy không chạy; sửa kiểm tra trước.
- **Permission denied (publickey):** kiểm tra user, public key trên server và private key trong secret.
- **Host key verification failed:** đối chiếu fingerprint với server, không tắt kiểm tra host key.
- **sudo yêu cầu mật khẩu:** kiểm tra đúng tên user, đường dẫn lệnh và file sudoers.
- **Lỗi cài dependency:** ứng dụng cũ chưa bị dừng; xem phiên bản Node, RAM, mạng.
- **Backup/migration/health lỗi trong bảo trì:** xem log Actions và `journalctl`; service có thể đang dừng. Không chạy seed/reset để chữa lỗi.

Log script có đường dẫn bản cũ và bản mới. **Chỉ khi đã xác nhận schema hiện tại tương thích với code cũ**, root có thể đổi lại symlink:

```bash
systemctl stop smashpro
# Thay DUONG_DAN_BAN_CU bằng đường dẫn đã ghi trong log, không dùng nguyên mẫu.
ln -s DUONG_DAN_BAN_CU /srv/smashpro/current.rollback
mv -Tf /srv/smashpro/current.rollback /srv/smashpro/current
systemctl start smashpro
curl -fsS http://127.0.0.1:3000/health
```

Nếu schema không tương thích, cần kế hoạch sửa migration hoặc phục hồi backup, chấp nhận mất thay đổi sau thời điểm backup; không có rollback database tự động. Frontend đang mở từ release trước có thể cần tải lại trang khi chuyển release.

Mỗi release có `node_modules` riêng và mỗi deploy tạo backup, nên ổ đĩa tăng nhanh. Kiểm tra `df -h`/`du -sh`, giữ vài release gần nhất cùng backup ngoài máy; chỉ xóa release **không phải đích current**, không xóa `shared`, `smashpro-data` hoặc volume PostgreSQL. Với tần suất deploy cao cần bổ sung chính sách giữ bản và kiểm thử phục hồi.

## Tham khảo

- [Workflow syntax: needs, điều kiện và concurrency](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax).
- [GitHub Actions secrets](https://docs.github.com/en/actions/security-for-github-actions/security-guides/using-secrets-in-github-actions).
- [Deployment environments](https://docs.github.com/en/actions/concepts/workflows-and-actions/deployment-environments).
- Source: [CI hiện tại](../../.github/workflows/ci.yml), [entrypoint worker](../../backend/src/index.ts), [migration runner](../../backend/src/db/migrate.ts).
