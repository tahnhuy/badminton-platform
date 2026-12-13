# Tổng quan CI/CD — GitHub Actions → Cloud Server iNET

> **Bổ sung 13/12/2026:** mô tả dưới đây là bản tổng hợp lịch sử. Workflow hiện hành đã nâng cấp và [hướng dẫn cập nhật VPS](huong-dan-hoan-tat-cicd-vps-discord.md) phản ánh lượt kiểm tra máy thật. Khi cài/cập nhật, dùng script duy trì trong scripts/server, không sao chép các ví dụ lịch sử. Bộ script hiệu chỉnh mới hiện chỉ được kiểm thử local; chưa áp dụng trên VPS.

| Trường | Giá trị |
| --- | --- |
| Mục đích | Giải thích luồng CI/CD thực tế của repo: vai trò, luồng chạy, điểm khác biệt và các lưu ý vận hành |
| Ngày tổng hợp | 2026-12-01 |
| Phạm vi | `.github/workflows/ci.yml`, `.github/workflows/e2e-nightly.yml`, hướng dẫn CD iNET và cấu hình server đi kèm |
| Loại tài liệu | Tài liệu dẫn giải (derived). Không thay thế nguồn có thẩm quyền |

> **Thứ tự thẩm quyền:** workflow trong `.github/workflows/` là nguồn đúng về hành vi
> thực tế; [`cd-github-actions-inet.md`](cd-github-actions-inet.md) là hướng dẫn cấu
> hình/vận hành CD; [`deploy-inet-debian12-matbao.md`](deploy-inet-debian12-matbao.md)
> là hướng dẫn deploy thủ công; `docs/architecture/tech-stack.md` là nguồn quyết định
> kiến trúc. Khi các nguồn này lệch nhau, xem mục 11 và **không tự chọn một cách
> hiểu** — cần chốt lại tài liệu.

---

## 1. Bản đồ 60 giây

```text
NHÀ PHÁT TRIỂN
  │  push nhánh / mở PR vào main
  ▼
GITHUB ACTIONS — workflow "CI"
  ├── job backend   (Postgres 16 tạm, Node 22)
  │     verify migrations → build → test có coverage
  ├── job frontend  (Node 22)
  │     lint (oxlint + check-ui) → build
  └── job deploy    (chỉ main + push/dispatch, sau khi 2 job trên xanh)
        checkout đúng SHA → build lại trên runner → tar release
        → scp qua SSH → chạy deploy.sh trên server

SERVER iNET (Debian 12)
  deploy.sh
    1. khoá flock, kiểm tra SHA/gói/env
    2. giải nén vào /srv/smashpro/releases/<sha>.<random>
    3. npm ci --omit=dev  (cài dependency production, chưa downtime)
    4. DỪNG smashpro  ── bắt đầu downtime ──
    5. backup DB + uploads + env
    6. chạy migration đã compile
    7. đổi symlink /srv/smashpro/current (atomic)
    8. start smashpro
    9. poll /health + SELECT 1  ── kết thúc downtime ──
   10. xoá gói incoming, in SHA + release cũ

NGINX (HTTPS Mắt Bão) ── phục vụ current/frontend/dist
                       └─ proxy /api, /uploads, /ws → 127.0.0.1:3000
POSTGRES 16 (Docker Compose /srv/smashpro-infra, chỉ loopback 5433)
```

**Một câu tóm tắt:** CI kiểm tra chất lượng trên mọi PR và mọi push `main`; CD chỉ
là **job cuối của cùng workflow CI**, chạy sau khi cả backend và frontend xanh, build
lại đúng commit rồi chuyển gói qua SSH; server cài dependency, dừng service, backup,
migrate, chuyển release bằng symlink và tự kiểm tra health.

---

## 2. Các vai trò (roles) và ranh giới tin cậy

### 2.1. Bảng vai trò

| Vai trò | Thuộc | Quyền / trách nhiệm | Không được làm |
| --- | --- | --- | --- |
| **Human owner / admin repo** | Người | Quản trị GitHub repo, tạo Secrets/Variables/Environment, bật branch protection, quyết định merge | Không đưa private key/bí mật vào chat, Git, ảnh chụp |
| **Root server** | Máy iNET | Cài OS/Node/Docker/Nginx/Certbot, tạo user, sửa systemd/Nginx, tạo script backup & deploy, cấp sudoers, quản lý backup ngoài máy | Không cấp `NOPASSWD: ALL` hay quyền Docker cho user deploy |
| **`smashpro` (OS user)** | Máy iNET | Chạy service, sở hữu source/release/uploads, chạy `deploy.sh`, gọi đúng 3 lệnh sudo được phép | Không đọc/ghi ngoài vùng được cấp; không quản trị Docker/DB |
| **GitHub Actions runner** | GitHub (ephemeral) | Chạy CI, build release, giữ Secrets trong job deploy, SSH vào server bằng key riêng | Không nhận `.env` production; không chạy seed/reset |
| **`systemd` (`smashpro.service`)** | Máy iNET | Chạy **một** tiến trình Node: API + WebSocket + toàn bộ worker nền | Không chạy PM2/cron song song tạo instance thứ hai |
| **Nginx** | Máy iNET | TLS, phục vụ frontend tĩnh, proxy `/api`, `/uploads`, WebSocket | Không serve trực tiếp `PRIVATE_UPLOADS_DIR` |
| **PostgreSQL 16 (Docker)** | Máy iNET | Dữ liệu bền vững, chỉ bind `127.0.0.1:5433` | Không mở 5433 ra Internet |
| **Reviewer** | Người | Review workflow, code và tài liệu dùng chung trước khi vào `main` | Không merge thay đổi chưa review trên nhánh có quyền deploy |
| **GitHub Environment `production`** | GitHub | Hiển thị URL môi trường, là điểm gắn protection rule nếu gói tài khoản hỗ trợ | Không tự bảo vệ nhánh nếu chưa cấu hình |

### 2.2. Ranh giới tin cậy

```text
Mã nguồn (không tin cậy cho tới khi merge)
   │  PR: chạy CI, KHÔNG có quyền deploy
   ▼
main (đã review)
   │  workflow đọc Secrets DEPLOY_*, nhận key không passphrase
   ▼
Runner GitHub (tin cậy trong 1 job, key bị xoá bằng trap EXIT)
   │  SSH key bị giới hạn bởi authorized_keys "restrict"
   ▼
smashpro@server (quyền thấp)
   │  sudo chỉ: stop/start smashpro + backup không tham số
   ▼
root (chỉ dùng cho cấu hình một lần và rollback thủ công)
```

Điểm mấu chốt: **mã trên nhánh `main` có khả năng chạy lệnh dưới user ứng dụng và
đọc `shared/backend.env`**. Vì vậy bảo vệ `main`, review workflow và không merge
code lạ là một phần của mô hình bảo mật, không chỉ là quy ước.

### 2.3. Vì sao tách `root` và `smashpro`

- `deploy.sh` chạy bằng `smashpro`, nên nếu bị lỗi/khai thác thì thiệt hại bị giới hạn.
- Các thao tác cần quyền hệ thống được whitelist chính xác trong
  `/etc/sudoers.d/smashpro-cd`: chỉ `systemctl stop|start smashpro` và
  `/usr/local/sbin/smashpro-backup` **không tham số**.
- Không cấp Docker cho `smashpro`: Docker tương đương quyền root. Vì vậy seed/reset
  không chạy trên server production bằng user này.

---

## 3. Trigger và ma trận hành vi

| Sự kiện | Workflow | Job chạy | Deploy? |
| --- | --- | --- | --- |
| Mở/cập nhật PR vào `main` | `ci.yml` | `backend`, `frontend` | **Không** (điều kiện `if` loại PR) |
| Push trực tiếp/merge vào `main` | `ci.yml` | `backend`, `frontend` → `deploy` | **Có**, nếu 2 job đầu xanh |
| `workflow_dispatch` trên `main` | `ci.yml` | `backend`, `frontend` → `deploy` | **Có** |
| `workflow_dispatch` trên nhánh khác | `ci.yml` | `backend`, `frontend` | Không (điều kiện `github.ref` là `refs/heads/main`) |
| 02:00 giờ VN hằng ngày (19:00 UTC) | `e2e-nightly.yml` | `e2e` | Không |
| `workflow_dispatch` cho E2E | `e2e-nightly.yml` | `e2e` | Không |

Ghi chú:

- `ci.yml` hiện chỉ trigger `pull_request` vào `main`, `push` vào `main`,
  `workflow_dispatch`. **Không còn** trigger `develop` như kế hoạch CI ban đầu.
- `concurrency` nhóm theo workflow + ref; `cancel-in-progress` chỉ bật cho PR. Push
  mới lên `main` **không huỷ** lần deploy đang chạy; GitHub có thể thay thế run đang
  chờ, còn server có `flock` chống deploy chồng.
- Nightly chỉ có tác dụng khi file workflow tồn tại trên default branch (`main`), và
  mặc định kiểm tra `main`.
- Job `backend` có `timeout-minutes: 90` vì test + coverage chạy tuần tự; đây là
  điểm khác với con số 30 phút trong kế hoạch CI cũ.

---

## 4. Luồng CI chi tiết

### 4.1. Job `backend`

Môi trường: `ubuntu-latest`, Node 22, service `postgres:16-alpine` map cổng
`5433:5432`, database `badminton_db`.

| Bước | Việc làm | Ý nghĩa |
| --- | --- | --- |
| Checkout | Lấy mã của PR/commit | — |
| Setup Node | Node 22 + cache npm theo `backend/package-lock.json` | Tái lập môi trường |
| `npm ci` | Cài dependency đúng lockfile | Không dùng `npm install` |
| `npm run verify:migrations` | Đối chiếu journal/snapshot với schema, chạy `drizzle-kit generate` vào thư mục tạm | Chặn schema đã đổi nhưng thiếu migration |
| `npm run build` | `tsc` → `dist/` | Bắt lỗi type/biên dịch |
| `npm run test:coverage` | Vitest + Supertest, DB thật, xuất JSON + coverage | Test tích hợp thật, không mock DB |
| Upload artifact | `docs/reports/testing/artifacts/*`, retention 90 ngày, `if: always()` | Giữ bằng chứng cả khi fail |

Biến môi trường job: `NODE_ENV=test`, `DATABASE_URL` và `DIRECT_URL` trỏ
`badminton_test`, `PASSWORD_PEPPER` là giá trị **test-only** công khai. `vitest`
global setup tạo `badminton_test` từ `badminton_db` rồi chạy toàn bộ migration.

Điểm dễ sai: nếu thiếu `PASSWORD_PEPPER`, `env.ts` sẽ `process.exit(1)` ngay khi
import; nếu sai cổng 5433, test không kết nối được vì URL được hardcode.

### 4.2. Job `frontend`

`ubuntu-latest`, Node 22, cache theo `frontend/package-lock.json`:

1. `npm ci`
2. `npm run lint` = `oxlint` + `node scripts/check-ui.mjs` (guard design system DS01)
3. `npm run build` = `tsc -b` + `vite build`

Không chạy E2E trên PR (E2E nằm ở workflow nightly) để giữ PR nhanh.

### 4.3. Workflow `e2e-nightly`

- Trigger: cron `0 19 * * *` (02:00 VN) + `workflow_dispatch`; `CI=true`;
  `cancel-in-progress: false`.
- Postgres service giống CI, nhưng phải có bước **tạo `badminton_test` trước** vì
  `e2e-server.ts` truy vấn DB trước khi `ensureTestDatabase()` chạy.
- Cài Chrome cho Playwright, chạy `test:e2e` và `test:e2e:tournament` riêng.
- Upload artifact `docs/reports/testing/artifacts` với `if: always()`, retention 90
  ngày.

### 4.4. Artifact và vòng đời

- Backend coverage/JSON giữ 90 ngày.
- Playwright report/result giữ 90 ngày.
- Không commit report/log vào repo; đây là quy ước vệ sinh repo đã chốt.

---

## 5. Luồng CD chi tiết

### 5.1. Điều kiện để deploy

Job `deploy` chỉ chạy khi **tất cả** điều kiện sau đúng:

1. `needs: [backend, frontend]` — cả hai job xanh.
2. `github.ref == 'refs/heads/main'`.
3. Sự kiện là `push` hoặc `workflow_dispatch`.
4. PR bị loại tự động, kể cả PR vào `main`.

Job chạy trên `ubuntu-24.04`, timeout 30 phút, `permissions: contents: read`, gắn
`environment: production` với URL `https://smashpro.cloud`.

### 5.2. Pha trên GitHub runner

1. **Checkout đúng commit đã test**: `ref: ${{ github.sha }}`,
   `persist-credentials: false` — không để credential Git ở lại workspace.
2. **Setup Node 22**, cache cả hai lockfile.
3. **Build release** (không dùng artifact của job trước):
   - `npm ci` backend + frontend (cần devDependencies để build).
   - `npm run build` cả hai.
   - Gom `backend/dist`, `backend/package.json`, `package-lock.json`,
     `src/db/migrations/*.sql` vào `bundle/backend/dist/db/migrations`, và
     `frontend/dist`.
   - `tar -czf release.tgz`.
   - `VITE_SUPPORT_CONTACT` lấy từ **Actions Variable** (không phải secret).
4. **Upload & deploy**:
   - Kiểm tra 5 secret không rỗng.
   - Ghi private key và `known_hosts` vào `$HOME/.ssh`, `chmod 600`, `trap` xoá key
     khi job kết thúc.
   - `scp` gói lên `/srv/smashpro/incoming/$GITHUB_SHA.tgz` với
     `StrictHostKeyChecking=yes`.
   - `ssh` chạy `/srv/smashpro/deploy.sh $GITHUB_SHA` với `ServerAliveInterval`.

Gói chuyển lên **chỉ gồm** `dist`, migration SQL, package manifest/lock. Không gửi
`node_modules`, `.env`, test DB hay test artifact.

### 5.3. Pha trên server — thứ tự trong `deploy.sh`

| # | Bước | Downtime? | Ghi chú |
| --- | --- | --- | --- |
| 1 | Validate SHA 40 hex, lấy `flock` | Không | Chống 2 deploy chồng |
| 2 | Kiểm tra gói `incoming/<sha>.tgz` và `shared/backend.env` | Không | Fail sớm |
| 3 | `mktemp -d releases/<sha>.XXXXXX`, giải nén | Không | Release mới, chưa ảnh hưởng bản cũ |
| 4 | Kiểm tra đủ `dist/index.js`, `dist/db/migrate.js`, thư mục migrations, `frontend/dist/index.html` | Không | Validate cấu trúc gói |
| 5 | Symlink `.env` và `uploads` từ `shared/` | Không | Dữ liệu bền vững không nằm trong release |
| 6 | `npm ci --omit=dev` trong release/backend | Không | Cài native dependency đúng Debian/kiến trúc |
| 7 | `chmod` frontend, ghi `REVISION` | Không | Nginx đọc được file |
| 8 | **`systemctl stop smashpro`** | **Bắt đầu** | Dừng API + WS + worker |
| 9 | Chạy `smashpro-backup` | Có | Backup DB + uploads + env |
| 10 | `NODE_ENV=production node dist/db/migrate.js` | Có | Migration đã compile, không cần `tsx` |
| 11 | Đổi symlink `current` bằng `ln` + `mv -Tf` | Có | Cùng filesystem nên atomic |
| 12 | `systemctl start smashpro` | Có | — |
| 13 | Poll `/health` tối đa 30 lần × 1 giây | Có | Chỉ xác nhận HTTP process |
| 14 | Kiểm tra DB bằng `SELECT 1` qua `DATABASE_URL` | Có | Không kiểm tra worker |
| 15 | `rm` gói incoming, in SHA + release cũ | **Kết thúc** | Archive lỗi được giữ lại để điều tra |

**Downtime thực tế** = từ bước 8 đến khi bước 13 thành công. Các bước nặng (giải nén,
`npm ci`, build) đã xong trước đó nên thời gian dừng chủ yếu là backup + migration +
khởi động.

### 5.4. Bố cục release và symlink

```text
/srv/smashpro/
  app/                     # checkout cũ, giữ làm bản ban đầu
  current -> releases/<sha>.<random>
  releases/<sha>.<random>/
    backend/
      dist/                # JS đã compile + db/migrations/*.sql
      node_modules/        # production deps riêng từng release
      .env -> /srv/smashpro/shared/backend.env
      uploads -> /srv/smashpro/shared/uploads
    frontend/dist/
    REVISION               # đúng SHA đã deploy
  incoming/                # gói .tgz từ GitHub
  shared/backend.env       # cấu hình thật, 600
  shared/uploads/          # avatar công khai
  deploy.sh                # 750, chủ smashpro
  deploy.lock
/srv/smashpro-data/private-uploads/   # media riêng tư
/srv/smashpro-infra/                  # compose + .env database
/srv/smashpro-backups/<timestamp>-<pid>/
```

`systemd` và Nginx đều trỏ qua `current` (drop-in `WorkingDirectory`/`ExecStart` và
`root` của Nginx), nên đổi symlink là đổi cả backend lẫn frontend.

### 5.5. Sau khi deploy

Kiểm tra tối thiểu trên server:

```bash
readlink -f /srv/smashpro/current
cat /srv/smashpro/current/REVISION
systemctl status smashpro --no-pager
journalctl -u smashpro -n 80 --no-pager
curl -fsS http://127.0.0.1:3000/health
```

Sau đó mở domain HTTPS thật và kiểm tra nghiệp vụ: đăng nhập, avatar cũ, upload,
chat WebSocket, một luồng booking. Health và `SELECT 1` **không** chứng minh worker
khỏe hay nghiệp vụ đúng.

---

## 6. So sánh các luồng

### 6.1. CI vs CD

| Tiêu chí | CI (`backend`, `frontend`) | CD (`deploy`) |
| --- | --- | --- |
| Câu hỏi trả lời | Code có đúng/không lỗi? | Đưa code đã đúng lên server |
| Trigger | PR, push `main`, dispatch | Chỉ push/dispatch trên `main` sau CI xanh |
| Secrets | Không dùng secret production | 5 secret `DEPLOY_*` |
| Quyền | `contents: read` | `contents: read` + quyền SSH ra ngoài |
| Môi trường | DB tạm trên runner | Server thật, DB thật, dữ liệu thật |
| Thời gian | Backend lâu (test tuần tự), frontend nhanh | Build + upload + migrate + restart |
| Thất bại | Chặn merge/deploy | Có thể để service dừng giữa bảo trì |
| Artifact | Coverage/report | `release.tgz` (không lưu lại trên GitHub) |

### 6.2. PR vs push `main` vs chạy tay

| | PR | Push `main` | Dispatch trên `main` | Nightly E2E |
| --- | --- | --- | --- | --- |
| Chạy backend/frontend | Có | Có | Có | Không (chỉ E2E) |
| Deploy | Không | Có | Có | Không |
| Huỷ run cũ khi có commit mới | Có | Không | Không | Không |
| Có secret deploy | Không (job bị skip) | Có | Có | Không |
| Mục đích | Review | Phát hành | Chạy lại có kiểm soát | Phát hiện hồi quy luồng |

### 6.3. CD vs deploy thủ công (hướng dẫn cũ)

| Tiêu chí | Deploy thủ công | CD hiện tại |
| --- | --- | --- |
| Build ở đâu | Trên server, dùng devDependencies/`tsx` | Trên runner; server chỉ `npm ci --omit=dev` |
| Nguồn code | `git pull` tại `/srv/smashpro/app` | Gói `dist` đúng SHA, không cần Git trên server |
| Migration | `npm run db:migrate` (tsx) | `node dist/db/migrate.js` |
| Chuyển phiên bản | Sửa file trực tiếp, copy frontend | Release directory + symlink `current` |
| Rollback | Khó, phụ thuộc checkout cũ | Đổi symlink về release cũ (nếu schema tương thích) |
| Backup | Làm tay | Bắt buộc trong script, sau khi stop |
| Downtime | Có | Có, ngắn hơn và có kiểm tra health |
| Tính lặp lại | Phụ thuộc người chạy | Cao, cùng một script cho mọi lần |

### 6.4. Ba môi trường dữ liệu dễ nhầm

| Môi trường | Database | Cổng | Ai dùng |
| --- | --- | --- | --- |
| Dev local | `badminton_db` (Docker Compose root) | 5433 | Lập trình viên |
| CI | `badminton_db` (service) + `badminton_test` | 5433 | GitHub runner, dữ liệu tạm |
| Production | `smashpro` (Compose `/srv/smashpro-infra`) | 127.0.0.1:5433 | Server iNET, dữ liệu thật |

Cùng cổng 5433 nhưng **khác máy/khác volume**. Không chạy test/seed nhầm vào
production và không mang `node_modules` từ Windows/macOS lên Debian (có `sharp`).

---

## 7. Secrets, variables và cấu hình

### 7.1. GitHub Secrets (repository)

| Secret | Ý nghĩa | Lưu ý |
| --- | --- | --- |
| `DEPLOY_HOST` | IPv4 server (hiện là `103.72.98.54`) | Không phải cổng 3000/5433 |
| `DEPLOY_PORT` | Cổng SSH thực tế từ iNET | Không mặc định 22 |
| `DEPLOY_USER` | `smashpro` | Không dùng root |
| `DEPLOY_SSH_KEY` | Toàn bộ private key `smashpro_cd` | Không passphrase; chỉ dùng cho CD |
| `DEPLOY_KNOWN_HOSTS` | Dòng known_hosts đã đối chiếu fingerprint | Không tắt kiểm tra host key |

### 7.2. Actions Variable

| Variable | Dùng cho |
| --- | --- |
| `VITE_SUPPORT_CONTACT` | Nhúng vào frontend lúc build; **không** chứa bí mật |

### 7.3. Không nằm trên GitHub

Toàn bộ `backend.env` production nằm ở `/srv/smashpro/shared/backend.env` (600,
chủ `smashpro`), gồm tối thiểu:

- `NODE_ENV=production`, `PORT=3000`, `COOKIE_SECURE=true`, `TRUST_PROXY=true`
- `DATABASE_URL`, `DIRECT_URL` trỏ Postgres loopback
- `PASSWORD_PEPPER` (base64 ≥ 32 byte), `OTP_HMAC_SECRET`,
  `WITHDRAWAL_PIN_PEPPER`
- `RESEND_API_KEY`, `EMAIL_FROM` (bắt buộc ở production)
- `PRIVATE_UPLOADS_DIR=/srv/smashpro-data/private-uploads`
- cấu hình thanh toán/worker nếu dùng

`env.ts` sẽ từ chối khởi động nếu thiếu các biến production bắt buộc hoặc nếu
`PRIVATE_UPLOADS_DIR` nằm trong vùng public uploads. Vì CD **không gửi `.env`**, một
biến mới thêm vào schema phải được bổ sung thủ công trên server **trước** lần deploy
đọc biến đó; nếu không, bước health sẽ fail và service có thể bị để dừng.

### 7.4. Nguyên tắc secret

- Không đưa mật khẩu DB, Resend, pepper thật hay `.env` vào workflow/Git.
- Private key không passphrase là đánh đổi để runner tự động; phải giới hạn bằng
  `authorized_keys` với tiền tố `restrict`, quyền file 600 và xoá khỏi runner sau job.
- Backup chứa `backend.env` và `database.env` → bảo vệ như secret, sao lưu ngoài máy.
- Không dùng `StrictHostKeyChecking=no`, không tin `ssh-keyscan` mỗi lần chạy.

---

## 8. Chuẩn bị server — các điểm cốt lõi

Đây là phần một lần (root), chi tiết đầy đủ nằm trong hướng dẫn CD:

1. **Tách dữ liệu bền vững** khỏi source: `shared/backend.env`, `shared/uploads`,
   `releases/`, `incoming/`, symlink `current`.
2. **Chuyển systemd/Nginx sang `current`** để mỗi release có thể thay thế nguyên khối.
3. **Tạo `/usr/local/sbin/smashpro-backup`** (750, root) chạy `pg_dump -Fc`, tar
   uploads/private-uploads, copy env; không tự xoá backup cũ.
4. **Whitelist sudo** đúng 3 lệnh; kiểm tra `visudo -cf`.
5. **Tạo `deploy.sh`** (750, chủ `smashpro`); `bash -n` trước khi dùng.
6. **SSH key riêng cho CD**, public key vào `authorized_keys` với `restrict`.
7. **Ghim host key** bằng fingerprint lấy trực tiếp trên server.
8. **Thêm 5 Secrets**, giữ `main` được bảo vệ và review workflow.

Lưu ý vận hành:

- `/srv/smashpro/shared` **không** public qua Nginx; avatar chỉ qua backend `/uploads/`.
- `PRIVATE_UPLOADS_DIR` nằm ngoài release và ngoài `shared/uploads`.
- Không chạy `docker compose down -v`; volume Postgres là dữ liệu thật.
- Mỗi release có `node_modules` riêng và mỗi deploy tạo một backup → theo dõi
  `df -h`/`du -sh`, chỉ xoá release **không phải đích `current`**.

---

## 9. Bảo mật và tính toàn vẹn

| Chủ đề | Cách làm hiện tại | Giới hạn cần biết |
| --- | --- | --- |
| Quyền tối thiểu | `smashpro` + sudo whitelist | Nếu server bị chiếm user này, đọc được toàn bộ env |
| SSH | Key riêng, `restrict`, host key pin | Key không passphrase; mất key = phải thu hồi/thay |
| Mã nguồn | Review + (nên) branch protection | Repo chưa chứng minh được required checks đã bật |
| Secret | Không vào Git; runner xoá key | Backup/env trên server vẫn là bí mật |
| Migration | Advisory lock, checksum SHA-256, transaction từng file | Không có rollback DB tự động |
| Deploy | `flock`, validate SHA, atomic symlink | Không ký/không checksum gói ngoài SSH |
| Dữ liệu | Backup trước migrate, DB chỉ loopback | Backup chưa mã hoá; chưa có lịch giữ tự động |
| Dependency | `npm ci` theo lockfile | Action dùng tag `@v4`, chưa pin commit SHA |
| Callback thanh toán | (ngoài phạm vi CD) phải idempotent | Không được dùng deploy để “sửa” trạng thái |

Điểm **không** được làm để “cho nhanh”: bỏ `StrictHostKeyChecking`, cấp
`NOPASSWD: ALL`, chạy seed/reset trong CD, đưa `.env` lên GitHub, hoặc chạy nhiều
instance backend sau Nginx.

---

## 10. Vận hành: lần đầu, sự cố, rollback

### 10.1. Checklist lần deploy đầu

1. Hoàn tất chuẩn bị server (mục 8) và kiểm tra site cũ vẫn chạy.
2. Thêm Secrets/Variable; xác nhận fingerprint host key khớp.
3. Commit workflow, mở PR, chờ `backend` + `frontend` xanh; xác nhận `deploy` bị skip.
4. Merge `main`; theo dõi run push mới.
5. Trong log job deploy, tìm `Deployed <SHA>`.
6. Kiểm tra `readlink`, `REVISION`, `systemctl status`, `journalctl`.
7. Kiểm tra domain HTTPS và các luồng nghiệp vụ.

### 10.2. Bảng sự cố nhanh

| Hiện tượng | Nguyên nhân thường gặp | Xử lý |
| --- | --- | --- |
| CI đỏ | Test/lint/build/migration drift | Sửa code/test; deploy không chạy |
| `Permission denied (publickey)` | Sai user/key/authorized_keys | Đối chiếu key, không đổi sang password |
| `Host key verification failed` | `known_hosts` sai hoặc server đổi key | Lấy lại fingerprint, không tắt kiểm tra |
| `sudo` hỏi mật khẩu | Sai đường dẫn/tên lệnh trong sudoers | Sửa đúng file, `visudo -cf` |
| Lỗi `npm ci` | Mạng/disk/RAM/Node | Bản cũ **chưa** bị dừng; kiểm tra trước khi thử lại |
| Lỗi backup/migration/health | Log Actions + `journalctl` | Service có thể đang dừng; không seed/reset |
| Health xanh nhưng lỗi nghiệp vụ | Worker/DB/queue | Kiểm tra log worker, không coi health là đủ |

### 10.3. Rollback

Chỉ rollback **code** khi đã xác nhận schema hiện tại tương thích với code cũ:

```bash
systemctl stop smashpro
ln -s DUONG_DAN_BAN_CU /srv/smashpro/current.rollback
mv -Tf /srv/smashpro/current.rollback /srv/smashpro/current
systemctl start smashpro
curl -fsS http://127.0.0.1:3000/health
```

- Đường dẫn bản cũ lấy từ log deploy (`Previous release: ...`), không dùng nguyên mẫu.
- Không có rollback database tự động. Nếu migration không tương thích, phải sửa
  migration hoặc phục hồi backup (chấp nhận mất dữ liệu sau thời điểm backup).
- Frontend đang mở từ release trước có thể cần tải lại trang.

### 10.4. Dung lượng và lưu giữ

- Mỗi release: `dist` + `node_modules` production.
- Mỗi deploy: một thư mục backup chứa dump DB + 2 file tar + 2 file env.
- Khuyến nghị: giữ vài release gần nhất, sao lưu backup ra ngoài máy, đặt lịch giữ
  và **thử phục hồi** định kỳ.
- Chỉ xoá release không phải đích `current`; không xoá `shared`,
  `smashpro-data`, volume PostgreSQL.

---

## 11. Điểm khác biệt / lệch tài liệu cần biết

Đây là các chỗ dễ hiểu sai khi đọc tài liệu cũ. **Không tự sửa tài liệu dùng chung**
khi chưa có review; ghi nhận để chốt.

| # | Chủ đề | Tài liệu / kế hoạch | Thực tế trong repo | Hệ quả |
| --- | --- | --- | --- | --- |
| 1 | Trạng thái deployment | `tech-stack.md`: “Deployment = TBD”, “CI/CD remains TBD” | `ci.yml` đã có job `deploy` thật | Cần cập nhật quyết định/trạng thái nếu CD được chấp thuận chính thức |
| 2 | Kế hoạch CI | `ke-hoach-cicd-github-actions.md`: “Ngoài phạm vi: CD”, “không có job deploy” | Job deploy đã tồn tại | Kế hoạch đã cũ so với workflow |
| 3 | Trigger nhánh | Kế hoạch/tech-stack nói push `develop` + `main` | `ci.yml` chỉ `main` | Push `develop` hiện không chạy CI |
| 4 | Timeout backend | Kế hoạch: 30 phút | 90 phút | Thời gian chờ CD có thể dài |
| 5 | Lệnh test | Kế hoạch: `npm test` | `test:coverage` + upload artifact | Có coverage nhưng chậm hơn |
| 6 | Environment | Hướng dẫn CD §8.3 không có `environment` | Repo có `environment: production`, URL `https://smashpro.cloud` | Có thể gắn protection rule; cần kiểm tra trên GitHub |
| 7 | Nightly | Kế hoạch: chỉ `test:e2e` | Chạy thêm `test:e2e:tournament`, artifact 90 ngày | Phạm vi kiểm tra rộng hơn |
| 8 | Trạng thái xác minh | Hướng dẫn CD ghi “chưa xác minh một lượt deploy thật” | Chưa có bằng chứng deploy thành công trong repo | Không nên coi CD là đã được chứng minh |
| 9 | Bảo vệ nhánh | Kế hoạch CI-07 “chưa bật” | Không kiểm chứng được từ repo | Cần xác nhận trên GitHub Settings |

Ngoài ra, hướng dẫn CD nói “5 secrets” nhưng workflow còn dùng
`vars.VITE_SUPPORT_CONTACT`. Nếu biến này chưa được đặt, build vẫn chạy nhưng giá
trị liên hệ có thể rỗng — không phải lỗi deploy nhưng là khác biệt cần biết.

---

## 12. Giới hạn và rủi ro đang tồn tại

1. **Không zero-downtime**: có khoảng dừng ngắn; phù hợp đồ án/khảo sát, không phù
   hợp SLA cao.
2. **Một instance**: API, WebSocket, toàn bộ worker nằm trong một process; restart
   là mất kết nối WS và tạm dừng worker.
3. **Không rollback DB tự động**: migration lỗi giữa chừng cần người xử lý.
4. **Health check nông**: `/health` chỉ xác nhận HTTP; `SELECT 1` chỉ xác nhận DB.
   Không có kiểm tra từng worker, queue hay dung lượng đĩa.
5. **Backup chưa mã hoá, chưa tự xoay vòng**: tăng dung lượng và là bí mật cần bảo vệ.
6. **Action chưa pin SHA**: `@v4` tiện nhưng ít chặt hơn pin commit.
7. **Phụ thuộc registry npm trên server**: `npm ci --omit=dev` cần mạng và đủ chỗ.
8. **Không có checksum/signature cho `release.tgz`**: tin cậy dựa trên SSH + host key.
9. **Không có SAST/dependency scanning trong pipeline**: `npm audit` chưa chặn CI.
10. **Đồng thời**: `flock` chống chồng trên server, nhưng GitHub có thể bỏ run đang
    chờ khi push dồn dập; run được chạy vẫn dùng đúng commit của nó.

---

## 13. Câu hỏi nên chốt với nhóm

1. **CD có được coi là quyết định chính thức** để cập nhật `tech-stack.md` (thay
   “Deployment = TBD”) hay vẫn là thử nghiệm?
2. **Chiến lược nhánh**: chỉ `main` như hiện tại, hay khôi phục CI cho `develop`?
3. **Environment `production`** có bật required reviewers/branch restriction không,
   hay chỉ dùng để hiển thị URL?
4. **Chính sách backup/rollback**: giữ bao nhiêu release/backup, ai được rollback,
   có thử phục hồi định kỳ không?
5. **Pin action theo SHA** và bổ sung kiểm tra bảo mật có nằm trong phạm vi đồ án
   không?

---

## 14. Cheat sheet

```bash
# --- Máy cá nhân: kiểm tra tương đương CI ---
npm run verify:migrations --prefix backend
npm run build --prefix backend
npm test --prefix backend
npm run lint --prefix frontend
npm run build --prefix frontend

# --- Server: trạng thái sau deploy ---
readlink -f /srv/smashpro/current
cat /srv/smashpro/current/REVISION
systemctl status smashpro --no-pager
journalctl -u smashpro -n 80 --no-pager
curl -fsS http://127.0.0.1:3000/health

# --- Server: kiểm tra gói/backup ---
ls -lh /srv/smashpro/incoming
ls -1dt /srv/smashpro-backups/* | head
df -h /srv
du -sh /srv/smashpro/releases/* | sort -h

# --- Server: xác nhận quyền deploy ---
sudo -u smashpro sudo -n /usr/local/sbin/smashpro-backup
visudo -cf /etc/sudoers.d/smashpro-cd
```

---

## 15. Nguồn tham chiếu

- Workflow CI + CD: [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml)
- Workflow E2E nightly: [`.github/workflows/e2e-nightly.yml`](../../.github/workflows/e2e-nightly.yml)
- Hướng dẫn CD: [`cd-github-actions-inet.md`](cd-github-actions-inet.md)
- Hướng dẫn deploy thủ công: [`deploy-inet-debian12-matbao.md`](deploy-inet-debian12-matbao.md)
- Kế hoạch CI (lịch sử): [`docs/plans/ke-hoach-cicd-github-actions.md`](../plans/ke-hoach-cicd-github-actions.md)
- Quyết định kỹ thuật: [`docs/architecture/tech-stack.md`](../architecture/tech-stack.md)
- Entrypoint + worker: [`backend/src/index.ts`](../../backend/src/index.ts)
- Migration runner: [`backend/src/db/migrate.ts`](../../backend/src/db/migrate.ts)
- Kiểm tra migration: [`backend/scripts/verify-migrations.mjs`](../../backend/scripts/verify-migrations.mjs)
