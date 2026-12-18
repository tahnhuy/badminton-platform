# Log tập trung và giám sát uptime — Vector → Better Stack (production)

| Trường | Giá trị |
| --- | --- |
| Mục đích | Giải thích hệ thống log tập trung đang chạy trên production: kiến trúc, ý nghĩa từng thành phần, cơ chế hoạt động, cách vận hành |
| Ngày triển khai | 18/12/2026 |
| Phạm vi | VPS iNET `smashpro.cloud` (Debian 12), dịch vụ `smashpro-vector`, Better Stack Telemetry source `smashpro-production` |
| Đối tượng | Thành viên nhóm cần hiểu, vận hành hoặc trình bày phần giám sát sau triển khai (rubric TC2.6) |

> **Lưu ý:** cấu hình đang chạy trên VPS (mục 2) **khác** bản cũ trong
> [`scripts/server/vector-logtail.toml`](../../scripts/server/vector-logtail.toml) và bước 3.2 của
> [`huong-dan-hoan-tat-cicd-vps-discord.md`](huong-dan-hoan-tat-cicd-vps-discord.md). Khi cài lại,
> làm theo tài liệu này. **Không bao giờ đưa source token vào repo** — tài liệu này dùng `<SOURCE_TOKEN>`.

---

## 1. Bức tranh tổng thể

### Bài toán

Trước 18/12/2026, log của SmashPro chỉ nằm **trong VPS**: muốn xem phải SSH vào và gõ `journalctl`;
VPS sập là không xem được. Rubric Mức 5 yêu cầu **"log tập trung"**: log gom về một nơi riêng, xem được từ xa.

### Giải pháp

```
┌────────────────────── VPS iNET (smashpro.cloud) ──────────────────────┐
│                                                                       │
│  [Backend SmashPro] ──ghi log──► journald (nhật ký hệ thống Linux)    │
│  (smashpro.service)                   │                               │
│                                       │ (1) đọc                       │
│  [Nginx] ──ghi lỗi──► /var/log/nginx/error.log                        │
│                                       │ (1) đọc                       │
│                                       ▼                               │
│                     ┌─────────── smashpro-vector ──────────┐          │
│                     │ SOURCES  → TRANSFORMS  → SINK        │          │
│                     │ (lấy log)  (gắn nhãn)    (gửi đi)    │          │
│                     └──────────────────────────────────────┘          │
│                                       │                               │
└───────────────────────────────────────┼───────────────────────────────┘
                                        │ (2) HTTPS + nén gzip + token
                                        ▼
                     ┌──────── Better Stack Telemetry ────────┐
                     │ Source: smashpro-production             │
                     │ (3) Live tail: xem, tìm kiếm, lọc log   │
                     └─────────────────────────────────────────┘
                                        ▲
                                  Nhóm xem qua trình duyệt,
                                  không cần SSH vào VPS
```

**Tóm gọn:** Vector là "người đưa thư" chạy trên VPS. Nó nhặt log ở 2 chỗ, dán nhãn, rồi gửi qua HTTPS
lên Better Stack để nhóm xem trên web.

---

## 2. Giải thích từng thành phần

### 2.1. Nơi log được sinh ra

| Nguồn | Là gì | Ví dụ nội dung |
|---|---|---|
| **journald** | Dịch vụ ghi nhật ký có sẵn của Linux. Backend chạy dưới dạng `smashpro.service`, mọi thứ backend in ra đều được journald ghi lại | `Missing system config; using default` |
| **Nginx error.log** | File log lỗi của Nginx (máy chủ web đứng trước backend) | Lỗi 502 khi backend không trả lời, lỗi SSL… |

Backend ghi log dạng **JSON có cấu trúc** (ví dụ `{"level":"warn","msg":"...","key":"..."}`), nhờ vậy
Better Stack tách được thành từng trường để lọc.

### 2.2. Vector — chương trình thu thập và vận chuyển log

Vector là phần mềm mã nguồn mở viết bằng Rust, rất nhẹ (đo thực tế **~40 MB RAM**). Nó hoạt động theo
mô hình **đường ống 3 tầng**:

```
SOURCES (nguồn)  ──►  TRANSFORMS (xử lý)  ──►  SINKS (đích đến)
```

File cấu hình đang chạy: `/etc/vector-smashpro/vector.toml`.

#### Cấu hình chung

```toml
data_dir = "/var/lib/vector-smashpro"
```

Thư mục lưu **"dấu trang"** (checkpoint) — đã đọc log tới đâu. Khi Vector khởi động lại, nó đọc tiếp
từ chỗ cũ: không gửi trùng, không bỏ sót. Thư mục riêng, không dùng chung với OneDash (mục 4).

#### Tầng 1 — Sources (lấy log từ đâu)

```toml
[sources.smashpro_journald]
type = "journald"
include_units = ["smashpro.service"]
since_now = true
```

- `type = "journald"`: đọc từ nhật ký hệ thống.
- `include_units`: **chỉ lấy** log của dịch vụ SmashPro, bỏ qua dịch vụ khác.
- `since_now = true`: **chỉ lấy log từ lúc bật Vector trở đi**. Thiếu dòng này, lần chạy đầu Vector đọc
  lại toàn bộ log cũ và RAM vọt lên 114 MB.

```toml
[sources.nginx_error]
type = "file"
include = ["/var/log/nginx/error.log"]
read_from = "end"
```

- `type = "file"`: theo dõi một file log, giống `tail -f`.
- `read_from = "end"`: bắt đầu từ cuối file, chỉ lấy lỗi mới.

#### Tầng 2 — Transforms (xử lý, gắn nhãn)

```toml
[transforms.parse_app_json]
type = "remap"
inputs = ["smashpro_journald"]
source = '''
parsed, err = parse_json(.message)
if err == null && is_object(parsed) {
  . = merge(., object!(parsed))
}
.service = "smashpro-backend"
.env = "production"
'''

[transforms.tag_nginx]
type = "remap"
inputs = ["nginx_error"]
source = '''
.service = "smashpro-nginx"
.env = "production"
.level = "error"
'''
```

- `remap`: bộ xử lý viết bằng **VRL** (Vector Remap Language), ngôn ngữ nhỏ để biến đổi log.
- `parse_json(.message)`: thử đọc dòng log như JSON. Nếu đúng thì **tách thành các trường riêng**
  (`level`, `msg`, `key`…) bằng `merge`; nếu không thì giữ nguyên dòng log.
- `object!(...)`: bắt buộc vì `merge` cần đầu vào kiểu object. Bản cũ trong repo thiếu chỗ này nên
  `vector validate` báo lỗi kiểu dữ liệu.
- `.service`, `.env`, `.level`: **gắn nhãn** để trên Better Stack lọc được "chỉ log backend", "chỉ log
  production", "chỉ lỗi"…

#### Tầng 3 — Sink (gửi đi đâu)

```toml
[sinks.betterstack_http]
type = "http"
inputs = ["parse_app_json", "tag_nginx"]
uri = "https://s2989248.us-west-2a.betterstackdata.com/"
encoding.codec = "json"
compression = "gzip"
auth.strategy = "bearer"
auth.token = "<SOURCE_TOKEN>"
```

| Dòng | Ý nghĩa |
|---|---|
| `inputs` | Gom log từ **cả 2 nhánh**: backend và Nginx |
| `uri` | **Ingesting host**: địa chỉ nhận log riêng của source `smashpro-production` |
| `encoding.codec = "json"` | Mỗi dòng log gửi đi dưới dạng JSON |
| `compression = "gzip"` | Nén trước khi gửi, tiết kiệm băng thông |
| `auth.strategy = "bearer"` + `auth.token` | Gửi header `Authorization: Bearer <token>` để Better Stack biết log thuộc tài khoản nào |

Vector **gom log thành lô (batch)** rồi mới gửi, không gửi từng dòng. Vì vậy trên Live tail thường thấy
nhiều dòng có cùng một mốc thời gian.

### 2.3. Dịch vụ systemd `smashpro-vector`

File `/etc/systemd/system/smashpro-vector.service` hướng dẫn Linux chạy Vector như dịch vụ nền:

```ini
[Unit]
Description=SmashPro log shipper (Vector -> Better Stack)
After=network-online.target smashpro.service   # chờ có mạng và backend chạy rồi mới bật
Wants=network-online.target

[Service]
User=vector          # chạy bằng user riêng, KHÔNG chạy bằng root
Group=vector
ExecStart=/usr/bin/vector --config /etc/vector-smashpro/vector.toml
Restart=always       # dừng bất thường thì tự bật lại
RestartSec=10        # sau 10 giây
MemoryMax=256M       # giới hạn RAM, tránh ảnh hưởng web

[Install]
WantedBy=multi-user.target   # tự khởi động khi VPS reboot
```

Điểm cần nhấn mạnh:

- **Quyền tối thiểu:** user `vector` chỉ thuộc 2 nhóm `systemd-journal` (đọc nhật ký) và `adm` (đọc log
  Nginx), không có quyền gì khác.
- **Tự phục hồi:** lỗi thì systemd bật lại sau 10 giây; VPS reboot thì dịch vụ tự chạy (đã thử restart thật).
- **Cách ly tài nguyên:** `MemoryMax=256M` bảo đảm Vector không chiếm hết RAM của web (VPS chỉ 2 GB).
- **Bảo vệ token:** file cấu hình có token để quyền `640 root:vector` — chỉ `root` và Vector đọc được.

### 2.4. Better Stack — nơi lưu và xem log

| Khái niệm | Ý nghĩa |
|---|---|
| **Source** `smashpro-production` | "Hộp thư" chứa log của SmashPro |
| **Source token** | Chìa khóa để **gửi** log vào hộp thư. Không đọc được log, không đăng nhập được |
| **Ingesting host** | Địa chỉ của hộp thư (`s2989248.us-west-2a.betterstackdata.com`) |
| **Live tail** | Màn hình xem log theo thời gian thực, giống `tail -f` nhưng trên web |

Gói miễn phí giới hạn dung lượng log mỗi tháng và chỉ giữ log vài ngày — đủ cho quy mô đồ án.

---

## 3. Đọc màn hình Live tail

| Phần trên màn hình | Ý nghĩa |
|---|---|
| **Biểu đồ cột phía trên** | Số lượng log theo thời gian |
| **Time** | Thời điểm sinh log (GMT+7) |
| **Source** | `smashpro-production` |
| `host:cs-linux-20261129114009056` | Tên VPS, Vector tự gắn — biết log đến từ máy nào |
| `test tu VPS smashpro`, `vector test gzip/none` (18/12, 11:29 và 11:43) | Log **thử** lúc cài đặt |
| `Missing system config; using default` | **Log thật của backend**, sinh ở [`config-registry.ts:599`](../../backend/src/shared/config/config-registry.ts#L599) |

`Missing system config` là cảnh báo: một số cấu hình nghiệp vụ chưa có trong database nên backend dùng
giá trị mặc định. Đây là **ví dụ cho giá trị của log tập trung** — nhóm phát hiện được mà không cần SSH.
Bấm vào dòng log để xem trường `key` (thiếu cấu hình nào).

**Mẹo:** gõ `smashpro-backend` vào ô Search để chỉ xem log backend.

---

## 4. Cùng tồn tại với OneDash (agent của iNET)

VPS có sẵn **OneDash** — bộ giám sát iNET cài kèm khi tạo VPS (29/11/2026), gồm `onedash-agent`,
`vmagent` (chỉ số CPU/RAM) và **một bản Vector riêng**. Hai hệ thống được **tách hoàn toàn**:

| | OneDash (iNET) | SmashPro (nhóm tự làm) |
|---|---|---|
| Chương trình | `/opt/vector/bin/vector` 0.56 | `/usr/bin/vector` 0.64 (cài qua apt) |
| Cấu hình | `/etc/vector/vector.toml` | `/etc/vector-smashpro/vector.toml` |
| Dịch vụ | `vector.service` | `smashpro-vector.service` |
| Dữ liệu | thư mục riêng | `/var/lib/vector-smashpro` |
| Gửi tới | Máy chủ OneDash | Better Stack |

> ⚠️ **Không sửa bất cứ gì trong `/etc/vector/` hay `/opt/vector/`** — đó là của OneDash, file ghi rõ
> "do not edit manually". Nếu lỡ làm hỏng: `systemctl restart onedash-agent`, agent sẽ tự sinh lại
> cấu hình và bật lại Vector của nó.

---

## 5. Sự cố đã gặp khi triển khai và cách xử lý

| # | Sự cố | Nguyên nhân | Cách xử lý |
|---|---|---|---|
| 1 | Cấu hình trong repo không qua `vector validate` | `merge` cần đầu vào kiểu object | Thêm `object!()` |
| 2 | Ghi đè làm hỏng Vector của OneDash | Cả hai dùng chung `/etc/vector/vector.toml` | `systemctl restart onedash-agent` để agent tự sinh lại cấu hình; chuyển SmashPro sang dịch vụ riêng |
| 3 | RAM vọt lên 114 MB | Lần đầu Vector đọc lại toàn bộ log cũ | Thêm `since_now = true`, nâng giới hạn lên 256M |
| 4 | Better Stack trả `Unauthorized` | Token lấy qua biến môi trường `${LOGTAIL_SOURCE_TOKEN}` (EnvironmentFile) không được chấp nhận — chưa rõ lý do gốc | Thử lần lượt bằng `curl` và Vector chạy thử (token, địa chỉ, gzip đều đúng); ghi thẳng token vào file cấu hình quyền 640 |

**Bài học:** trước khi thay đổi gì trên server, luôn kiểm tra file/dịch vụ đang có (`ls`, `systemctl cat`)
và sao lưu file trước khi ghi đè.

---

## 6. Vận hành hằng ngày

SSH: `ssh -p 24700 root@103.72.98.54`.

```bash
# Trạng thái (phải in ra 2 dòng "active": OneDash và SmashPro)
systemctl is-active vector smashpro-vector
systemctl status smashpro-vector --no-pager -n 0

# Có lỗi gửi log không (kỳ vọng 0)
journalctl -u smashpro-vector --since "10 min ago" --no-pager | grep -c ERROR

# Xem log của chính Vector
journalctl -u smashpro-vector -n 30 --no-pager -l

# Khởi động lại
systemctl restart smashpro-vector
```

### Đổi token (khi token bị lộ)

1. Better Stack → **Sources → smashpro-production → Configure** → tạo token mới.
2. Trên VPS:
   ```bash
   sed -i 's|^auth.token = .*|auth.token = "<SOURCE_TOKEN_MOI>"|' /etc/vector-smashpro/vector.toml
   systemctl restart smashpro-vector
   sleep 20; journalctl -u smashpro-vector --since "20 sec ago" --no-pager | grep -c ERROR
   ```

### Tạm tắt (không ảnh hưởng web)

```bash
systemctl disable --now smashpro-vector
```

### Kiểm tra nhanh đường gửi (bỏ qua Vector)

```bash
curl -s -w "\nHTTP %{http_code}\n" -X POST "https://s2989248.us-west-2a.betterstackdata.com/" \
  -H "Content-Type: application/json" -H "Authorization: Bearer <SOURCE_TOKEN>" \
  -d '{"message":"test","dt":"'"$(date -u +'%Y-%m-%d %T UTC')"'"}'
```

`HTTP 202` = token và địa chỉ đúng; `401/403` = token sai; `404` = sai ingesting host.

---

## 7. Giám sát uptime 24/7 (Better Stack Uptime)

Bổ sung cùng ngày 18/12/2026, dùng chung tài khoản Better Stack (mục **Incidents → Monitors**).
Không cần cài gì trên VPS.

### Uptime monitor là gì

Dịch vụ **bên ngoài** VPS, cứ vài phút "gõ cửa" website một lần; web không trả lời đúng thì báo động.
Nó lấp lỗ hổng mà các thành phần khác không phủ được: web sập lúc 2 giờ sáng khi không có deploy nào
(cảnh báo Discord của CI/CD chỉ chạy lúc deploy; log tập trung ghi lại nhưng không ai đang xem).

```
Better Stack Uptime ──mỗi 3 phút: GET https://smashpro.cloud/health/ready──► smashpro.cloud
                         │
       200 + "status":"ready"  → ✅ Up
       503 / timeout / lỗi SSL → ❌ (chờ xác nhận 2 phút) → tạo incident + gửi e-mail
                                  web ổn định lại 3 phút   → tự đóng incident, báo "đã khôi phục"
```

### Cấu hình monitor `smashpro.cloud/health/ready`

| Mục | Giá trị | Lý do |
|---|---|---|
| URL | `https://smashpro.cloud/health/ready` | Endpoint kiểm tra cả backend lẫn PostgreSQL (DB lỗi → 503) |
| Check frequency | 3 minutes | Mức nhanh nhất của gói miễn phí |
| Confirmation period | 2 minutes | `deploy.sh` dừng backend vài chục giây khi deploy; chờ 2 phút để mỗi lần deploy không sinh "sự cố giả" |
| Recovery period | 3 minutes | Web phải ổn định 3 phút liền mới tính là đã khôi phục |
| SSL/TLS verification | On, báo qua e-mail cả team | Phát hiện chứng chỉ Let's Encrypt lỗi/sắp hết hạn |
| Thông báo | E-mail (primary responder) | Gói miễn phí |
| Vùng kiểm tra | Europe | Thời gian phản hồi đo được cao hơn so với người dùng ở Việt Nam |

### Trang trạng thái công khai (status page)

**https://smashpro.betteruptime.com** — ai có link cũng xem được, không cần đăng nhập. Hiển thị trạng thái
và tỉ lệ uptime của nhóm dịch vụ "Dịch vụ SmashPro" (thành phần `Website & API`, lấy từ monitor trên) cùng
thanh lịch sử 90 ngày. Không lộ URL nội bộ, IP hay log. Quản lý tại **Incidents → Status pages**.

**Thử cảnh báo:** dùng nút **Send test alert** trên trang monitor (giả lập, không cần làm sập web).
Không tắt backend/DB production để thử.

### Các tình huống monitor phát hiện được

| Tình huống | `/health/ready` | Monitor |
|---|---|---|
| Bình thường | `200` + `"status":"ready"` | ✅ Up |
| Backend sập | Nginx trả 502 | ❌ |
| Mất kết nối database | `503` | ❌ |
| VPS mất điện/mạng | timeout | ❌ |
| Chứng chỉ SSL lỗi | lỗi HTTPS | ❌ |

### Bốn lớp giám sát sau triển khai

| Lớp | Thành phần | Trả lời câu hỏi |
|---|---|---|
| Health check | `/health`, `/health/ready` | Web và DB có ổn không? |
| Log tập trung | Vector → Better Stack Telemetry | Trong web đã xảy ra chuyện gì? |
| Cảnh báo khi deploy | Discord webhook (`notify-discord` trong CI/CD) | Lần deploy này thành công hay thất bại? |
| Cảnh báo khi đang chạy | Better Stack Uptime | Ngay lúc này web có đang sống không? |

---

## 8. Gợi ý trình bày khi bảo vệ

> "Nhóm triển khai log tập trung bằng **Vector** — agent thu thập log nhẹ (~40 MB RAM), chạy như dịch vụ
> systemd riêng với user không đặc quyền. Vector đọc log backend từ journald và log lỗi Nginx, phân tích
> JSON, gắn nhãn `service`/`env`, rồi gửi qua HTTPS (nén gzip, xác thực token) tới **Better Stack
> Telemetry**. Nhóm xem, tìm kiếm, lọc log production trên web mà không cần SSH — ví dụ đã phát hiện cảnh
> báo thiếu cấu hình hệ thống qua Live tail."

**Câu hỏi thường gặp:**

- *Sao không dùng ELK / Grafana Loki?* Cần vài GB RAM, VPS chỉ 2 GB. Vector + dịch vụ cloud miễn phí phù hợp hơn.
- *VPS sập thì sao?* Log đã gửi vẫn còn trên Better Stack. Vector khởi động lại đọc tiếp từ checkpoint, không mất log.
- *Token có bị lộ không?* Token chỉ cho phép gửi log; nằm trong file chỉ `root`/`vector` đọc được; không có trong repo.
- *Vector khác OneDash thế nào?* OneDash là agent iNET cài sẵn, nhóm không cấu hình. Vector của nhóm chạy tách riêng, do nhóm thiết kế và vận hành.

- *Web sập ban đêm thì ai biết?* Better Stack Uptime kiểm tra `/health/ready` mỗi 3 phút từ bên ngoài, sau 2 phút xác nhận sẽ gửi e-mail cảnh báo.

Phần giám sát sau triển khai hiện đủ 3 thành phần của rubric: **health check** (`/health/ready`),
**log tập trung** (Vector → Better Stack), **cảnh báo** (Discord khi deploy + Better Stack Uptime 24/7).
