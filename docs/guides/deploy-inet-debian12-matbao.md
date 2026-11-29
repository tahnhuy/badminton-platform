# Deploy SmashPro lên Cloud Server iNET Debian 12 và tên miền Mắt Bão

Tài liệu dành cho môi trường **đồ án, demo và khảo sát ít người dùng**, triển khai trên một Cloud Server. Các lệnh là hướng dẫn để bạn thực hiện; chưa được chạy trên máy chủ của bạn.

Mô hình: **Tên miền Mắt Bão → IP Cloud Server iNET → Nginx + HTTPS → frontend React và backend Node.js → PostgreSQL / file trên ổ đĩa**.

## 1. Chuẩn bị và quy ước

Thay các giá trị sau bằng thông tin thật trước khi chạy hoặc lưu cấu hình:

| Trong tài liệu | Thay bằng |
|---|---|
| `IP_SERVER` | IPv4 public của Cloud Server iNET |
| `SSH_PORT` | Cổng SSH trong trang thông tin máy chủ iNET |
| `SSH_USER` | Tài khoản SSH được iNET cấp |
| `example.com` | Tên miền của bạn ở Mắt Bão |
| `THAY_DB_PASSWORD` | Mật khẩu database, nên dùng chuỗi hex ngẫu nhiên |
| Các chuỗi `THAY_...` khác | Bí mật hoặc cấu hình dịch vụ của bạn |

Cần có quyền quản trị Cloud Server, quyền quản lý DNS tên miền, quyền đọc repo GitHub và tài khoản Resend để gửi OTP. OneDash Agent là tùy chọn, không thay thế việc cài ứng dụng.

Dùng Node.js 22, PostgreSQL 16, một tiến trình backend. Máy RAM 2GB có thể cần swap khi build; nếu quá tải, build trên CI/máy cùng nền tảng Linux rồi đưa artifact lên. Không mang nguyên `node_modules` từ Windows/macOS lên Debian vì có thư viện native như `sharp`.

### Lấy các thông tin ở đâu?

**iNET — IP, user và cổng SSH:** vào [OnePortal](https://portal.inet.vn/list-service/cloudserver) → Cloud Server → chọn máy đã mua → trang chi tiết (Instance/Thông tin chung). Sao chép IPv4 public vào `IP_SERVER`. Tìm thông tin kết nối SSH/Console hoặc email bàn giao để biết `SSH_USER`, `SSH_PORT` và cách xác thực. Không nhầm cổng SSH với 3000 của backend hay 5433 của database. Nếu thiếu thông tin, tạo ticket iNET yêu cầu “IP public, tài khoản SSH, cổng SSH và cách xác thực của Cloud Server Debian 12”. Không cần cài lại hệ điều hành chỉ để xem các thông tin này.

**Mắt Bão — tên miền:** vào [id.matbao.net](https://id.matbao.net) → Tên miền → Quản lý → chọn domain đã mua. Tên hiển thị, ví dụ `smashpro.vn`, là giá trị thay cho `example.com` (không kèm `https://` hay dấu `/`). Trong trang này kiểm tra Name Server và mở Bản ghi DNS để cấu hình ở bước 8.

**Mật khẩu database và bí mật ứng dụng — tự tạo:** sau khi SSH được vào Debian, dùng:

```bash
openssl rand -hex 24
```

Kết quả dùng thay `THAY_DB_PASSWORD` ở cả cấu hình PostgreSQL và hai URL database backend. Đây là mật khẩu bạn đặt cho PostgreSQL mới, không phải mật khẩu đăng nhập iNET/SSH.

Chạy lệnh sau **ba lần**, lưu ba kết quả khác nhau cho `PASSWORD_PEPPER`, `OTP_HMAC_SECRET`, `WITHDRAWAL_PIN_PEPPER`:

```bash
openssl rand -base64 32
```

Nếu đã có dữ liệu tài khoản/PIN cần giữ từ môi trường cũ, phải giữ bí mật tương ứng của môi trường đó; không tự tạo lại rồi kỳ vọng các hash cũ vẫn xác minh được.

**Resend — API key và email gửi OTP:** đăng nhập [Resend](https://resend.com), vào Domains → Add Domain → thêm domain/subdomain bạn sở hữu → sao chép đúng các bản ghi được cung cấp sang DNS Mắt Bão → Verify đến khi Verified. Sau đó vào API Keys → Create API Key, cấp quyền gửi email cho domain cần dùng, lưu key vào `RESEND_API_KEY`. Giá trị key chỉ hiển thị khi tạo; không đưa vào Git hay ảnh chụp. `EMAIL_FROM` do bạn chọn theo domain đã xác minh, ví dụ `SmashPro <no-reply@smashpro.vn>` nếu đã verify `smashpro.vn`; không dùng Gmail làm domain gửi.

**Các giá trị còn lại là cấu hình cố định của hướng dẫn:** `PORT=3000`, `NODE_ENV=production`, `COOKIE_SECURE=true`, `TRUST_PROXY=true` và `PRIVATE_UPLOADS_DIR=/srv/smashpro-data/private-uploads`. Không cần lấy chúng từ nhà cung cấp. Tài khoản ứng dụng `smashpro` và các thư mục sẽ được tạo trong các bước bên dưới; chúng khác tài khoản SSH được cấp ban đầu.

Trước mắt chỉ cần lấy **IP public + user/cổng SSH + tên miền** để bắt đầu. Mật khẩu SSH, private key và API key giữ riêng, không gửi vào chat.

## 2. Kết nối Cloud Server

**Trên máy cá nhân**, mở Terminal/PowerShell:

```bash
ssh -p SSH_PORT SSH_USER@IP_SERVER
```

Kiểm tra IP, user và cổng ở OnePortal → Cloud Server → máy của bạn. Đối chiếu fingerprint máy chủ khi SSH lần đầu. Không mặc định cổng là 22; tài liệu iNET có nêu cổng 24700, nhưng dùng đúng thông tin của máy được cấp.

**Trên server**, kiểm tra hệ điều hành và chuyển sang quyền root để làm các bước cài hệ thống:

```bash
cat /etc/os-release
sudo -i
```

Nếu đã đăng nhập bằng root thì bỏ `sudo -i`. Các bước 3–5 bên dưới chạy trong shell root.

## 3. Cài công cụ, Node.js và Docker

```bash
apt-get update
apt-get install -y sudo nano ca-certificates curl gnupg git nginx openssl xz-utils dnsutils ufw certbot python3-certbot-nginx
```

### Node.js 22 từ bản phân phối chính thức

Khối sau chạy trong một subshell; nếu tải hoặc kiểm tra checksum lỗi thì dừng khối đó. Hỗ trợ máy x86_64 và ARM64:

```bash
(
  set -eu
  case "$(uname -m)" in
    x86_64) node_arch=x64 ;;
    aarch64) node_arch=arm64 ;;
    *) echo 'Kiến trúc chưa được hướng dẫn hỗ trợ'; exit 1 ;;
  esac
  node_work=$(mktemp -d)
  cd "$node_work"
  curl -fsSLO https://nodejs.org/download/release/latest-v22.x/SHASUMS256.txt
  node_archive=$(awk -v suffix="linux-${node_arch}.tar.xz" 'index($2, suffix) && substr($2, length($2)-length(suffix)+1)==suffix {print $2; exit}' SHASUMS256.txt)
  test -n "$node_archive"
  curl -fsSLO "https://nodejs.org/download/release/latest-v22.x/$node_archive"
  awk -v file="$node_archive" '$2 == file' SHASUMS256.txt | sha256sum -c -
  install -d /opt/node22
  tar -xJf "$node_archive" -C /opt/node22 --strip-components=1
  ln -sfn /opt/node22/bin/node /usr/local/bin/node
  ln -sfn /opt/node22/bin/npm /usr/local/bin/npm
  ln -sfn /opt/node22/bin/npx /usr/local/bin/npx
)
node --version
npm --version
```

Kết quả Node phải là `v22.x`. Thư mục tải tạm có thể dọn sau khi cài xong.

### Docker Engine và Compose plugin

Theo cách cài từ repository Docker cho Debian:

```bash
install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/debian/gpg -o /etc/apt/keyrings/docker.asc
chmod a+r /etc/apt/keyrings/docker.asc
cat > /etc/apt/sources.list.d/docker.sources <<'DOCKER_REPO'
Types: deb
URIs: https://download.docker.com/linux/debian
Suites: bookworm
Components: stable
Signed-By: /etc/apt/keyrings/docker.asc
DOCKER_REPO
apt-get update
apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
systemctl enable --now docker nginx
```

Nếu máy đã được cài Docker hoặc một bộ quản trị khác, kiểm tra cấu hình hiện có trước; không chạy hai dịch vụ database hay Nginx trùng cổng.

### Firewall

Trước tiên mở **đúng cổng SSH đang dùng**, rồi mới bật firewall:

```bash
ufw allow SSH_PORT/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw enable
ufw status
```

Giữ phiên SSH hiện tại và thử mở phiên mới để chắc chắn không bị khóa. Nếu iNET có firewall/network rule riêng, cũng cho phép các cổng tương ứng ở đó. Không mở cổng 3000 hoặc 5433 ra Internet.

Nếu RAM 2GB và máy chưa có swap, có thể thêm 2GB; kiểm tra `swapon --show` và dung lượng trống trước, không ghi đè swapfile đã có:

```bash
free -h
swapon --show
df -h /
```

Chỉ khi chưa có `/swapfile` và ổ đĩa đủ trống:

```bash
fallocate -l 2G /swapfile
chmod 600 /swapfile
mkswap /swapfile
swapon /swapfile
printf '/swapfile none swap sw 0 0\n' >> /etc/fstab
```

## 4. Tạo user và thư mục lưu bền

Chạy bằng root:

```bash
adduser --disabled-password --gecos '' smashpro
install -d -o smashpro -g smashpro /srv/smashpro
install -d -m 700 -o smashpro -g smashpro /srv/smashpro-data/private-uploads
install -d -m 755 /var/www/smashpro
install -d -m 700 /srv/smashpro-infra /srv/smashpro-backups
```

- Source: `/srv/smashpro/app`.
- Avatar: `/srv/smashpro/app/backend/uploads/avatars`.
- Media riêng tư: `/srv/smashpro-data/private-uploads`.
- Frontend public: `/var/www/smashpro`.
- Database và cấu hình Docker: tách riêng ở bước 5.

## 5. Chạy PostgreSQL 16, chỉ mở nội bộ

Sinh mật khẩu hex bằng `openssl rand -hex 24`; lưu vào nơi quản lý bí mật của bạn. Tạo `/srv/smashpro-infra/.env` bằng `nano` hoặc editor, không đưa mật khẩu vào Git:

```dotenv
DB_PASSWORD=THAY_DB_PASSWORD
```

Tạo `/srv/smashpro-infra/compose.yml`:

```yaml
name: smashpro-infra
services:
  postgres:
    image: postgres:16-alpine
    container_name: smashpro-postgres
    restart: unless-stopped
    environment:
      POSTGRES_USER: smashpro
      POSTGRES_PASSWORD: ${DB_PASSWORD:?Set DB_PASSWORD in .env}
      POSTGRES_DB: smashpro
      TZ: Asia/Ho_Chi_Minh
    ports:
      - "127.0.0.1:5433:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U smashpro -d smashpro"]
      interval: 5s
      timeout: 5s
      retries: 10
    logging:
      driver: json-file
      options:
        max-size: "10m"
        max-file: "3"
volumes:
  postgres_data:
```

Khởi động và kiểm tra:

```bash
chmod 600 /srv/smashpro-infra/.env
cd /srv/smashpro-infra
docker compose up -d
docker compose ps
docker compose exec -T postgres pg_isready -U smashpro -d smashpro
```

Đây là Compose riêng trên server, không dùng đồng thời Compose PostgreSQL ở root repo. Volume lưu bền; **không chạy `docker compose down -v`** nếu cần giữ dữ liệu. Đổi mật khẩu trong `.env` không tự đổi mật khẩu của database đã được khởi tạo.

## 6. Đưa source lên và cấu hình backend

Chuyển sang user ứng dụng; không chạy npm bằng root:

```bash
sudo -iu smashpro
cd /srv/smashpro
git clone https://github.com/tahnhuy/badminton-platform.git app
cd app
```

Nếu repo private, dùng SSH deploy key **chỉ đọc**: tạo key dưới user `smashpro` bằng `ssh-keygen -t ed25519`, thêm **public key** vào GitHub repo → Settings → Deploy keys, rồi clone bằng URL SSH. Không thêm token vào URL clone hay chia sẻ private key.

Các thay đổi local chưa commit/push sẽ không có trên server. Trước khi clone/pull, bảo đảm phiên bản muốn deploy đã được đưa lên repo.

Vẫn ở user `smashpro`:

```bash
cd /srv/smashpro/app/backend
cp .env.example .env
chmod 600 .env
```

Sửa `.env`, giữ các biến mặc định khác nếu chưa cần đổi. Các giá trị quan trọng:

```dotenv
NODE_ENV=production
PORT=3000
DATABASE_URL="postgres://smashpro:THAY_DB_PASSWORD@127.0.0.1:5433/smashpro"
DIRECT_URL="postgres://smashpro:THAY_DB_PASSWORD@127.0.0.1:5433/smashpro"
COOKIE_SECURE=true
TRUST_PROXY=true
PRIVATE_UPLOADS_DIR="/srv/smashpro-data/private-uploads"
PASSWORD_PEPPER="THAY_BI_MAT_BASE64_1"
OTP_HMAC_SECRET="THAY_BI_MAT_2"
WITHDRAWAL_PIN_PEPPER="THAY_BI_MAT_3"
RESEND_API_KEY="THAY_RESEND_API_KEY"
EMAIL_FROM="SmashPro <no-reply@example.com>"
PAYMENT_PROVIDER=WALLET
OWNER_EARNING_JOB_ENABLED=true
```

Sinh **ba giá trị riêng biệt**, mỗi lần bằng `openssl rand -base64 32`. `PASSWORD_PEPPER` phải là base64 giải mã được ít nhất 32 byte. Giữ các bí mật ổn định từ lúc seed/tạo tài khoản đến các lần deploy sau để không làm hỏng khả năng xác minh mật khẩu, OTP hoặc PIN.

Production bắt buộc có cấu hình Resend thật. Xác minh domain gửi mail trên Resend và thêm các bản ghi DNS mà dashboard Resend yêu cầu tại Mắt Bão (giữ nguyên MX/TXT đang dùng cho email khác). Không dùng địa chỉ gửi mẫu chưa được xác minh cho người khảo sát.

Nếu thử SePay/VNPay, cấu hình sandbox và thay URL localhost trong env bằng domain HTTPS thật, gồm success/error/cancel/return/webhook theo tích hợp sử dụng. Trả tiền booking bằng `WALLET` không có nghĩa là đã cấu hình xong nạp tiền SePay. Không dùng thanh toán tiền thật chỉ để demo.

Cài dependency, build và migration:

```bash
cd /srv/smashpro/app
npm ci --prefix backend
npm ci --prefix frontend
npm run build --prefix backend
npm run build --prefix frontend
cd backend
npm run db:migrate
```

Không bỏ dev dependencies trước bước build/migration/seed; các script đang dùng compiler/tsx. Frontend hiện gọi API cùng origin nên không cần tự thêm `VITE_API_URL`. Nếu muốn đổi email hỗ trợ, đặt `VITE_SUPPORT_CONTACT` trong `frontend/.env.production` trước khi build.

### Dữ liệu lần đầu: chọn một cách

**Cách A — database sạch để khảo sát:** sau migration, tạo Admin đầu tiên. Vẫn ở thư mục `backend`, nhập mật khẩu qua stdin, không đặt trong command history:

```bash
read -rsp 'Mật khẩu Admin: ' admin_password
printf '\n'
printf '%s' "$admin_password" | npm run admin:create -- admin@example.com
unset admin_password
```

Thay email thật và dùng mật khẩu đáp ứng chính sách ứng dụng. Script hiện có tên `admin:create`.

**Cách B — cần đầy đủ tài khoản/sân/kèo mẫu:** chỉ chạy khi khởi tạo môi trường demo, chưa thu thập dữ liệu khảo sát. Lệnh bên dưới **xóa toàn bộ schema public** và seed lại, nên không dùng cho các lần cập nhật code:

```bash
NODE_ENV=development SEED_TARGET=demo npm run db:seed -- --reset --yes
```

Seed mặc định backup bằng `pg_dump`; nếu server không có công cụ đó, cần quyền gọi Docker container. Với user `smashpro` ở hướng dẫn này, không cấp quyền Docker chỉ để seed. Thay vào đó, tạo backup bằng root ở bước 12 trước; xác nhận backup thành công rồi mới chạy:

```bash
NODE_ENV=development SEED_TARGET=demo npm run db:seed -- --reset --yes --no-backup
```

Hai lệnh trên là **hai phương án thay thế, không chạy cả hai**. Không tắt production vĩnh viễn: `NODE_ENV=development` chỉ áp dụng cho tiến trình seed. Service ở bước 7 luôn dùng production. Các tài khoản demo có mật khẩu `123456`; đổi mật khẩu Admin/chủ sân trước khi chia sẻ môi trường công khai. Không tạo Admin bằng cách A nếu đã seed Admin bằng cách B.

## 7. Giữ backend và worker chạy bằng systemd

Gõ `exit` để quay lại shell root sau bước 6. Tạo `/etc/systemd/system/smashpro.service`:

```ini
[Unit]
Description=SmashPro API and background workers
After=network-online.target docker.service
Wants=network-online.target
Requires=docker.service

[Service]
Type=simple
User=smashpro
Group=smashpro
WorkingDirectory=/srv/smashpro/app/backend
Environment=NODE_ENV=production
Environment=PATH=/usr/local/bin:/usr/bin:/bin
ExecStart=/usr/local/bin/node /srv/smashpro/app/backend/dist/index.js
Restart=on-failure
RestartSec=5
TimeoutStopSec=30
UMask=0077
NoNewPrivileges=true
PrivateTmp=true
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
```

User ứng dụng cần ghi được `backend/uploads` và thư mục media riêng tư. Backend tự tạo thư mục avatar khi upload; Nginx chuyển `/uploads/` qua Node nên không cần cấp quyền đọc trực tiếp avatar cho Nginx.

```bash
systemctl daemon-reload
systemctl enable --now smashpro
systemctl status smashpro --no-pager
curl -fsS http://127.0.0.1:3000/health
journalctl -u smashpro -n 80 --no-pager
```

`/health` xác nhận tiến trình HTTP, chưa kiểm tra database hoặc tất cả worker. Backend khởi động các worker từ entrypoint; không cần chạy cron khác hay thêm instance PM2. Dừng backend sẽ dừng cả API, chat và worker.

Backend hiện listen trên các interface; giữ cổng 3000 bị chặn ở firewall hệ điều hành và firewall iNET. Database Compose chỉ bind loopback. Không dùng `npm run dev` để phục vụ người khảo sát.

## 8. Trỏ tên miền Mắt Bão về Cloud Server

Bạn **không cần chuyển nhà đăng ký tên miền sang iNET**. Chỉ trỏ DNS tới IP máy chủ.

1. Đăng nhập [id.matbao.net](https://id.matbao.net), vào **Tên miền → Quản lý → chọn tên miền → Bản ghi DNS**; giao diện có thể chuyển qua trang quản lý mới của Mắt Bão.
2. Kiểm tra Name Server đang dùng. DNS ở Mắt Bão chỉ có hiệu lực khi tên miền dùng Name Server của Mắt Bão. Nếu đang dùng Cloudflare hoặc đơn vị khác, sửa bản ghi ở đơn vị đó; không tự đổi Name Server khi chưa sao chép các bản ghi email/dịch vụ hiện có.
3. Tạo hoặc sửa các bản ghi dưới đây:

| Loại | Tên/Host | Giá trị |
|---|---|---|
| A | `@` | IPv4 public `IP_SERVER` |
| CNAME | `www` | `example.com` |

Dùng TTL mặc định hoặc 300 giây nếu giao diện cho phép. Giá trị không có `http://`, `https://`, đường dẫn hoặc cổng. Không để `www` vừa có CNAME vừa có A/AAAA. Xử lý bản ghi A trùng và AAAA cũ cho **hai hostname này** nếu chúng trỏ sang máy khác; không xóa MX/TXT email.

Nếu chỉ muốn dùng `demo.example.com`, tạo A cho host `demo`, sau đó thay tên miền trong Nginx/Certbot bằng đúng hostname đó. Hướng dẫn tiếp theo dùng tên miền gốc và `www`.

Kiểm tra từ máy cá nhân hoặc server:

```bash
dig +short NS example.com
dig +short A example.com
dig +short A www.example.com
dig +short AAAA example.com
```

Hai truy vấn A phải về IP Cloud Server. Chờ cache DNS cập nhật, có thể vài phút hoặc lâu hơn tùy TTL. Nếu có AAAA, IPv6 đó cũng phải phục vụ được web; nếu chưa cấu hình IPv6 thì bỏ bản ghi AAAA cũ tương ứng. Nếu có CAA giới hạn CA, bảo đảm cho phép Let's Encrypt trước bước cấp chứng chỉ.

## 9. Cấu hình Nginx

Chạy bằng root. Đưa file build vào thư mục Nginx đọc được:

```bash
cp -a /srv/smashpro/app/frontend/dist/. /var/www/smashpro/
find /var/www/smashpro -type d -exec chmod 755 {} +
find /var/www/smashpro -type f -exec chmod 644 {} +
```

Tạo `/etc/nginx/snippets/smashpro-proxy.conf`:

```nginx
proxy_set_header Host $host;
proxy_set_header X-Real-IP $remote_addr;
proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
proxy_set_header X-Forwarded-Proto $scheme;
```

Tạo `/etc/nginx/sites-available/smashpro`, thay `example.com` ở cả hai chỗ bằng domain thật:

```nginx
server {
    listen 80;
    server_name example.com www.example.com;
    root /var/www/smashpro;
    index index.html;

    # Giới hạn request tại proxy; backend vẫn kiểm tra giới hạn từng file.
    client_max_body_size 50m;

    location = /api/v1/ws/messaging {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        include /etc/nginx/snippets/smashpro-proxy.conf;
        proxy_read_timeout 3600s;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:3000;
        include /etc/nginx/snippets/smashpro-proxy.conf;
        proxy_read_timeout 120s;
    }

    location /uploads/ {
        proxy_pass http://127.0.0.1:3000;
        include /etc/nginx/snippets/smashpro-proxy.conf;
    }

    location = /index.html {
        add_header Cache-Control "no-cache";
    }

    location / {
        try_files $uri $uri/ /index.html;
    }

    location ~ /\.(?!well-known/) {
        deny all;
    }
}
```

Không thêm `alias`/`root` trỏ vào `PRIVATE_UPLOADS_DIR`; ảnh/file riêng tư phải đi qua API có kiểm quyền. Không thêm `/` sau upstream `3000` trong `proxy_pass` ở `/api/`, vì cần giữ nguyên tiền tố `/api/`.

Bật site (máy mới; nếu có website khác thì kiểm tra trước khi bỏ site default):

```bash
ln -s /etc/nginx/sites-available/smashpro /etc/nginx/sites-enabled/smashpro
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl reload nginx
curl -I http://example.com
```

Ở bước HTTP có thể xem frontend, nhưng chưa dùng đăng nhập production vì cookie yêu cầu HTTPS.

## 10. Bật HTTPS miễn phí

Chỉ làm sau khi DNS của **cả tên miền gốc và www** đã trỏ đúng máy, cổng 80/443 đã mở:

```bash
certbot --nginx -d example.com -d www.example.com --redirect
certbot renew --dry-run
systemctl list-timers --all | grep certbot
```

Nhập email quản lý chứng chỉ khi được hỏi. Nếu chỉ dùng một hostname, bỏ `-d` của hostname còn lại và chỉnh `server_name` tương ứng. Không cần mua SSL riêng cho nhu cầu này.

Mở `https://example.com`. Frontend và API dùng cùng domain; không cần một subdomain API riêng hay cấu hình CORS thêm cho mô hình này. Lệnh Certbot sẽ sửa cấu hình Nginx và thiết lập chuyển HTTP sang HTTPS. Bảo đảm timer gia hạn tồn tại và được bật (`systemctl enable --now certbot.timer` nếu cần).

## 11. Kiểm tra sau deploy

- Đăng ký/đăng nhập và email OTP nhận được; cookie secure hoạt động trên HTTPS.
- Tải lại trực tiếp `/matchmaking` hoặc `/courts`: không bị lỗi 404 route frontend.
- Upload avatar, ảnh bài viết và file chat; media riêng tư không được tải trực tiếp khi chưa đăng nhập/không có quyền.
- Chat giữa hai phiên người dùng; DevTools → Network → WS có kết nối thành công, không bị 502.
- Thử booking và quan sát log worker, chuyển trạng thái theo thời gian.
- Restart service rồi kiểm tra database và ảnh vẫn còn.
- Kiểm tra tài nguyên bằng `free -h`, `df -h` và OneDash nếu đã cài. Chưa có kiểm thử tải để cam kết số người dùng đồng thời.

Lệnh vận hành thường dùng, chạy bằng root:

```bash
systemctl restart smashpro
systemctl status smashpro --no-pager
journalctl -u smashpro -f
nginx -t
ss -lntp
```

Nếu cần xem health mà không mở public endpoint, dùng `curl http://127.0.0.1:3000/health` qua SSH.

## 12. Backup và cập nhật code

### Backup trước seed/reset hoặc migration

Chạy bằng root. Tạm dừng backend để file và database ít bị thay đổi trong lúc chụp; database container vẫn chạy:

```bash
systemctl stop smashpro
```

Nếu chưa tạo service thì bỏ lệnh stop. Khối sau dừng ngay khi có lỗi; chỉ tiếp tục seed khi đã có đủ các file backup không rỗng:

```bash
(
  set -eu
  umask 077
  backup_dir="/srv/smashpro-backups/$(date +%Y%m%d-%H%M%S)"
  mkdir -p "$backup_dir"
  cd /srv/smashpro-infra
  docker compose exec -T postgres pg_dump -U smashpro -d smashpro -Fc > "$backup_dir/database.dump"
  test -s "$backup_dir/database.dump"
  tar -czf "$backup_dir/private-uploads.tar.gz" -C /srv/smashpro-data private-uploads
  if [ -d /srv/smashpro/app/backend/uploads ]; then
    tar -czf "$backup_dir/public-uploads.tar.gz" -C /srv/smashpro/app/backend uploads
  fi
  if [ -f /srv/smashpro/app/backend/.env ]; then
    cp /srv/smashpro/app/backend/.env "$backup_dir/backend.env"
  fi
  cp /srv/smashpro-infra/.env "$backup_dir/database.env"
  ls -lh "$backup_dir"
)
```

Backup có bí mật và dữ liệu người dùng: giữ quyền riêng tư, đưa bản sao ra ngoài Cloud Server qua kênh bảo mật. Nếu backup lỗi, xử lý trước khi reset/migrate; nếu không tiếp tục bảo trì thì khởi động lại backend. Lập lịch backup hằng ngày trong thời gian khảo sát và giới hạn số bản giữ trên ổ. Không để backup và log làm đầy ổ 20–40GB. `pg_restore --list database.dump` có thể kiểm tra cấu trúc dump; nên thử khôi phục vào một database riêng trước khi tin cậy quy trình backup.

### Cập nhật thủ công (chưa phải CD tự động)

Backup trước theo mục trên và giữ backend dừng trong lúc migration. Chạy các lệnh sau bằng user `smashpro`, tại source checkout:

```bash
cd /srv/smashpro/app
git pull --ff-only
npm ci --prefix backend
npm ci --prefix frontend
npm run build --prefix backend
npm run build --prefix frontend
cd backend
npm run db:migrate
```

Chỉ khi mọi bước thành công, quay lại root, copy frontend như bước 9 rồi chạy:

```bash
systemctl start smashpro
curl -fsS http://127.0.0.1:3000/health
```

Giữ nguyên `.env`, `backend/uploads`, `/srv/smashpro-data` và volume database. Không clone đè/xóa toàn bộ checkout chứa uploads. Không seed/reset mỗi lần deploy. Đây là cách có khoảng dừng ngắn, phù hợp đồ án; không phải quy trình zero-downtime. Nếu migration lỗi thì không tiếp tục deploy; xem log và backup trước khi quyết định rollback, vì chỉ quay lại code cũ chưa chắc tương thích schema mới.

Repo hiện có CI; khi đã deploy thủ công ổn có thể thêm CD để build trên GitHub Actions và chuyển bản build qua SSH, tách khỏi dữ liệu lưu bền. Tài liệu này không tự tạo workflow CD hoặc kết nối SSH tới Cloud Server.

## 13. Lỗi thường gặp

| Hiện tượng | Kiểm tra |
|---|---|
| SSH timeout | IP, cổng thực tế, firewall iNET và UFW. |
| Nginx 502 | `systemctl status smashpro`, `journalctl`, cổng 3000. |
| Backend báo env không hợp lệ | Bí mật đủ định dạng, Resend thật, thư mục private đã tồn tại/ghi được, working directory đúng. |
| Đăng nhập được local nhưng không được trên domain | HTTPS, `TRUST_PROXY=true`, header proxy, cookie và domain đang dùng. |
| Web mở được nhưng chat lỗi | Location WebSocket, header Upgrade/Connection, chứng chỉ HTTPS. |
| Upload trả 413 | Giới hạn Nginx và giới hạn từng file/tổng request của backend. |
| Email OTP không đến | Resend API key, domain gửi đã verify, bản ghi DNS email và log email worker. |
| Certbot thất bại | DNS A/AAAA/CAA, port 80, hostname www chưa trỏ đúng, site Nginx. |
| Build bị kill hoặc server chậm | RAM/swap/dung lượng; cân nhắc build trên CI để giảm tải máy. |
| Migration báo checksum không khớp | Không sửa migration đã chạy; kiểm tra phiên bản source, không xóa lịch sử migration để bỏ qua lỗi. |

## Tài liệu đối chiếu

- [iNET: quản lý Cloud Server, SSH và vòng đời máy](https://developers.inet.vn/docs/oneportal/tong-quan-quan-ly-cloud-server).
- [Mắt Bão: cấu hình DNS tên miền](https://wiki.matbao.net/kb/huong-dan-cau-hinh-dns-ten-mien-ve-hosting/), [quản lý bản ghi và điều kiện Name Server](https://wiki.matbao.net/kb/quan-ly-ban-ghi-dns/).
- [Docker Engine trên Debian](https://docs.docker.com/engine/install/debian/), [bản phân phối Node.js 22](https://nodejs.org/download/release/latest-v22.x/), [Certbot](https://certbot.eff.org/instructions).
- Source: [entrypoint và worker](../../backend/src/index.ts), [env](../../backend/src/shared/config/env.ts), [seed](../../backend/src/db/seed/index.ts), [avatar](../../backend/src/shared/storage/avatar-storage.ts), [media riêng tư](../../backend/src/shared/storage/private-root.ts).
