# SmashPro — Badminton Ecosystem Digital Platform

Nền tảng số hóa hệ sinh thái cầu lông, kết nối người chơi, chủ sân và người tổ chức giải đấu trong cùng một ứng dụng.

[![CI](https://github.com/tahnhuy/badminton-platform/actions/workflows/ci.yml/badge.svg)](https://github.com/tahnhuy/badminton-platform/actions/workflows/ci.yml)
![Version](https://img.shields.io/badge/version-2.0.0-blue)

## Mục lục

- [Giới thiệu](#giới-thiệu)
- [Công nghệ sử dụng](#công-nghệ-sử-dụng)
- [Bắt đầu](#bắt-đầu)
- [Sử dụng](#sử-dụng)
- [Cấu trúc dự án](#cấu-trúc-dự-án)
- [Cấu hình](#cấu-hình)
- [Kiểm thử](#kiểm-thử)
- [Triển khai và CI/CD](#triển-khai-và-cicd)
- [Đóng góp](#đóng-góp)
- [Giấy phép](#giấy-phép)
- [Liên hệ và ghi nhận](#liên-hệ-và-ghi-nhận)

## Giới thiệu

Việc tìm bạn chơi, tuyển người giao lưu, đặt sân và tổ chức giải cầu lông thường diễn ra rời rạc qua nhiều nhóm mạng xã hội. SmashPro tập trung các hoạt động này, giúp người chơi tìm thông tin phù hợp và giúp chủ sân quản lý hoạt động kinh doanh.

Các nhóm chức năng chính:

- **Tài khoản và hồ sơ:** đăng ký, đăng nhập, xác minh email, khảo sát trình độ và quản lý hồ sơ cầu lông.
- **Đặt sân:** tìm cơ sở, xem lịch trống và giá, tạo lịch đặt, thanh toán bằng ví và hủy theo chính sách.
- **Tìm kèo:** đăng bài tuyển người, tìm kiếm theo tiêu chí, gửi yêu cầu tham gia, mời người chơi và quản lý danh sách thành viên.
- **Giải đấu:** tạo và quản lý giải đơn/đôi, đăng ký, quản lý đội, bốc thăm, nhánh đấu, lịch thi đấu và kết quả; theo dõi điểm phong độ qua giải chuyên nghiệp.
- **Cộng đồng:** đăng bài, bình luận, thả cảm xúc và chia sẻ thành tích.
- **Nhắn tin:** hội thoại cá nhân và nhóm, gửi tệp, cảm xúc, trạng thái trực tuyến và đang nhập qua WebSocket.
- **Ví và tài chính:** lịch sử giao dịch, nạp tiền qua SePay khi được cấu hình, yêu cầu rút tiền và đối soát.
- **Quản lý sân:** quản lý cơ sở, sân, giá, lịch đặt, khóa lịch bảo trì và doanh thu.
- **Quản trị:** quản lý người dùng, duyệt cơ sở và yêu cầu hợp tác, xử lý báo cáo vi phạm, quản lý tài chính và cấu hình hệ thống.

Hệ thống có ba vai trò: **Player**, **Court Owner** và **Admin**. Người tạo giải có quyền **Organizer** trong phạm vi giải đó, không phải một vai trò hệ thống riêng.

<!-- > Phân hệ Tìm kèo đang được thiết kế lại. Xem [Project Brief](PROJECT-BRIEF.md) và [kế hoạch triển khai](docs/plans/23_thiet-ke-lai-tim-keo.md) để theo dõi phạm vi và tiến độ mới nhất. -->

## Công nghệ sử dụng

| Thành phần | Công nghệ |
| --- | --- |
| Ngôn ngữ | TypeScript |
| Frontend | React 19, Vite 8, React Router 7 |
| Giao diện | Tailwind CSS 4, Radix UI, Lucide, Motion, Recharts |
| Dữ liệu và biểu mẫu | TanStack Query, React Hook Form, Zod |
| Backend | Node.js, Express 5, REST API, WebSocket (`ws`) |
| Cơ sở dữ liệu | PostgreSQL 16, Drizzle ORM, Drizzle Kit |
| Tích hợp | SePay, Resend, Sharp, FFmpeg/FFprobe |
| Kiểm thử | Vitest, Supertest, Playwright |
| Công cụ | npm, Docker Compose, GitHub Actions, Oxlint |

## Bắt đầu

### Yêu cầu môi trường

- Node.js `^20.19.0` hoặc `>=22.12.0` theo yêu cầu của Vite 8.
- npm, Git, Docker và Docker Compose.
- FFmpeg và FFprobe nếu sử dụng chức năng xử lý video; xem [hướng dẫn video runtime](docs/guides/video-runtime.md).
- Google Chrome để chạy bộ kiểm thử E2E mặc định.

### Cài đặt

**1. Clone repository và cài dependencies**

```bash
git clone https://github.com/tahnhuy/badminton-platform.git
cd badminton-platform
npm ci
npm ci --prefix backend
npm ci --prefix frontend
```

**2. Tạo các tệp cấu hình**

Chỉ sao chép khi thiết lập lần đầu; giữ nguyên cấu hình và secret của môi trường đã có dữ liệu.

```bash
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
mkdir -p private-uploads
realpath private-uploads
```

Trong `backend/.env`:

- Đặt `PRIVATE_UPLOADS_DIR` bằng đường dẫn tuyệt đối vừa lấy. Thư mục phải tồn tại, có quyền ghi và nằm ngoài `backend/uploads`.
- Thay `PASSWORD_PEPPER` mẫu bằng chuỗi base64 giải mã được ít nhất 32 byte. Có thể tạo bằng lệnh sau:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"
```

Giữ ổn định `PASSWORD_PEPPER` khi đã tạo tài khoản. Nếu thay đổi thông tin PostgreSQL trong `.env` gốc, cập nhật tương ứng `DATABASE_URL` và `DIRECT_URL` trong `backend/.env`.

**3. Khởi động PostgreSQL và chạy migration**

```bash
docker compose up -d postgres
npm run db:migrate
```

Docker Compose hiện chỉ chạy PostgreSQL, công khai cổng `5433` trên máy host theo cấu hình mặc định. Backend và frontend chạy bằng Node.js.

Nếu chuyển thư mục dự án và container `badminton_postgres` đã tồn tại, có thể dùng `docker start badminton_postgres` để tái sử dụng container cùng volume hiện có.

**4. Nạp dữ liệu demo — tùy chọn**

Với database vừa migrate và còn trống:

```bash
npm run db:seed
```

Để tạo lại toàn bộ dữ liệu demo trên database local, dừng ứng dụng trước rồi chạy:

```bash
npm run db:reset -- --yes
```

**Lệnh reset sao lưu vào `~/db-backups/`, xóa dữ liệu hiện có, chạy migration và seed lại.** Không dùng để nâng cấp database cần giữ dữ liệu. Bộ seed từ chối chạy với `NODE_ENV=production`.

### Chạy dự án

Chạy cả backend và frontend từ thư mục gốc:

```bash
npm run dev
```

| Dịch vụ | Địa chỉ |
| --- | --- |
| Frontend | http://localhost:5173 |
| Backend | http://localhost:3000 |
| Kiểm tra API | http://localhost:3000/health |

Vite chuyển tiếp `/api` (bao gồm WebSocket) và `/uploads` đến backend.

Có thể chạy riêng từng dịch vụ trong hai terminal:

```bash
npm run dev --prefix backend
npm run dev --prefix frontend
```

### Build production

```bash
npm run build --prefix backend
npm run build --prefix frontend
npm run start --prefix backend
```

Backend được biên dịch vào `backend/dist`; frontend vào `frontend/dist`. Triển khai frontend bằng web server và cấu hình reverse proxy đến backend theo [hướng dẫn triển khai](docs/guides/deploy-inet-debian12-matbao.md).

Để xem thử bản build frontend tại local:

```bash
npm run preview --prefix frontend
```

## Sử dụng

Sau khi seed, đăng nhập bằng một trong các tài khoản demo sau. Mật khẩu chung là `123456`; chỉ sử dụng các tài khoản này trong môi trường demo.

| Vai trò | Email |
| --- | --- |
| Người chơi | `chatok111111@gmail.com` |
| Chủ sân | `owner1@smashpro.vn` |
| Quản trị viên | `admin@smashpro.vn` |

Các luồng trải nghiệm gợi ý:

1. **Người chơi:** tìm sân → chọn lịch → thanh toán bằng ví → xem lịch đặt; tìm kèo, đăng ký giải, chia sẻ bài viết và nhắn tin.
2. **Chủ sân:** theo dõi lịch sân, quản lý giá và thời gian bảo trì, xem đơn đặt và doanh thu.
3. **Admin:** xem dashboard, duyệt cơ sở và yêu cầu hợp tác, xử lý báo cáo và yêu cầu rút tiền.

Xem [tài khoản và kịch bản demo](docs/testing/demo-accounts.md) để biết dữ liệu mẫu chi tiết.

Kiểm tra backend bằng HTTP:

```bash
curl http://localhost:3000/health
```

Phản hồi mẫu:

```json
{
  "status": "ok",
  "message": "Badminton Platform API is running"
}
```

API nghiệp vụ dùng tiền tố `/api/v1`. Tài liệu theo phân hệ nằm trong [docs/features](docs/features); khai báo endpoint nằm trong [backend/src/routes](backend/src/routes).

## Cấu trúc dự án

```text
badminton-platform/
├── backend/
│   ├── src/
│   │   ├── controllers/    # Tiếp nhận và xử lý HTTP request
│   │   ├── routes/         # Khai báo endpoint
│   │   ├── services/       # Logic nghiệp vụ
│   │   ├── repositories/   # Truy cập dữ liệu
│   │   ├── db/             # Schema, migration và seed
│   │   ├── middleware/     # Xác thực, CSRF, giới hạn request
│   │   ├── jobs/           # Tác vụ nền
│   │   └── __tests__/      # Kiểm thử backend và dữ liệu kiểm thử
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── app/            # Cấu hình và tổ chức ứng dụng
│   │   ├── features/       # Giao diện theo phân hệ nghiệp vụ
│   │   ├── components/     # Thành phần giao diện dùng chung
│   │   └── shared/         # Tiện ích và mã dùng chung
│   └── e2e/                # Kiểm thử Playwright
├── docs/                   # Đặc tả, thiết kế, hướng dẫn và báo cáo
├── scripts/                # Công cụ hỗ trợ
├── .github/workflows/      # CI/CD và E2E định kỳ
├── docker-compose.yml      # PostgreSQL local
├── PROJECT-BRIEF.md         # Bối cảnh, phạm vi và quy tắc sản phẩm
└── package.json            # Lệnh điều phối từ thư mục gốc
```

## Cấu hình

Các bảng dưới đây liệt kê cấu hình chính. Xem đầy đủ tại [`.env.example`](.env.example), [`backend/.env.example`](backend/.env.example) và [`frontend/.env.example`](frontend/.env.example). Không commit secret hoặc tệp `.env` thực tế.

### Docker Compose — `.env` gốc

| Biến | Ý nghĩa | Giá trị mẫu / mặc định |
| --- | --- | --- |
| `DB_PORT` | Cổng PostgreSQL trên máy host | `5433` |
| `DB_USER` | Tài khoản PostgreSQL | `badminton_user` |
| `DB_PASSWORD` | Mật khẩu PostgreSQL | `badminton_password` |
| `DB_NAME` | Tên database | `badminton_db` |

### Backend — `backend/.env`

| Biến | Ý nghĩa | Giá trị mẫu / yêu cầu |
| --- | --- | --- |
| `DATABASE_URL` | Kết nối database ứng dụng | PostgreSQL local, cổng `5433` |
| `DIRECT_URL` | Kết nối trực tiếp phục vụ công cụ database | Cùng database local |
| `NODE_ENV` | Môi trường chạy | `development` |
| `PORT` | Cổng API | `3000` |
| `PASSWORD_PEPPER` | Secret bổ sung khi xử lý mật khẩu | Bắt buộc thay mẫu; base64 ≥ 32 byte |
| `PRIVATE_UPLOADS_DIR` | Thư mục lưu media riêng tư | Bắt buộc; đường dẫn tuyệt đối, tồn tại và có quyền ghi |
| `APP_PUBLIC_URL` | Địa chỉ frontend dùng trong liên kết email | `http://localhost:5173` |
| `COOKIE_SECURE` | Chỉ gửi cookie qua HTTPS | `false` ở local |
| `TRUST_PROXY` | Cấu hình tin cậy reverse proxy | `false` ở local |
| `PAYMENT_PROVIDER` | Provider thanh toán booking | `WALLET`; mẫu cũng liệt kê `VNPAY`, `MOCK` |
| `SEPAY_WEBHOOK_SECRET` | Secret xác thực webhook SePay | Để trống khi chưa tích hợp |
| `SEPAY_BANK_CODE` | Mã ngân hàng nhận tiền | Để trống khi chưa tích hợp |
| `SEPAY_BANK_ACCOUNT` | Số tài khoản nhận tiền | Để trống khi chưa tích hợp |
| `SEPAY_ACCOUNT_NAME` | Tên chủ tài khoản nhận tiền | Để trống khi chưa tích hợp |
| `SEPAY_QR_BASE_URL` | Địa chỉ dịch vụ tạo QR | `https://vietqr.app/img` |
| `RESEND_API_KEY` | API key gửi email | Dev/test dùng adapter giả khi để trống |
| `EMAIL_FROM` | Địa chỉ người gửi email | `SmashPro <no-reply@example.com>` |
| `OTP_HMAC_SECRET` | Secret xử lý OTP | Production cần giá trị thật, riêng biệt |
| `WITHDRAWAL_PIN_PEPPER` | Secret bảo vệ PIN rút tiền | Production cần giá trị thật, riêng biệt |
| `OWNER_EARNING_JOB_ENABLED` | Bật worker xử lý thu nhập chủ sân | `true` |
| `FFMPEG_PATH` / `FFPROBE_PATH` | Đường dẫn công cụ xử lý video | `ffmpeg` / `ffprobe` |
| `TEST_DATABASE_URL` | Database riêng cho kiểm thử | Xem mục Kiểm thử |

Các biến `RATE_LIMIT_*` kiểm soát giới hạn đăng nhập, đăng ký, đổi mật khẩu và gửi yêu cầu hợp tác. Giá trị mẫu nằm trong `backend/.env.example`.

### Frontend — `frontend/.env`

| Biến | Ý nghĩa | Giá trị mẫu |
| --- | --- | --- |
| `VITE_SUPPORT_CONTACT` | Thông tin liên hệ hỗ trợ hiển thị trên giao diện | `support@badminton-platform.com` |

Đây là địa chỉ mẫu trong cấu hình, cần thay bằng địa chỉ hỗ trợ thực tế khi triển khai.

## Kiểm thử

### Backend

```bash
# Kiểm tra tính hợp lệ của migration
npm run verify:migrations --prefix backend

# Unit test thuần, không cần database
npm run test:unit --prefix backend

# Toàn bộ bộ kiểm thử, bao gồm các test cần PostgreSQL
npm test --prefix backend

# Báo cáo độ bao phủ
npm run test:coverage --prefix backend
```

Bộ kiểm thử mặc định dùng database `badminton_test` trên PostgreSQL local cổng `5433`. Có thể đặt `TEST_DATABASE_URL` để dùng database kiểm thử riêng. Chỉ dùng tên `badminton_test` hoặc tên có tiền tố `badminton_test_`; không trỏ vào database phát triển hoặc production vì test có thao tác dọn dữ liệu.

### Frontend và E2E

```bash
npm run lint --prefix frontend
npm run build --prefix frontend

# Cài Chrome nếu máy chưa có trình duyệt dùng cho Playwright
cd frontend
npx playwright install chrome
cd ..

npm run test:e2e --prefix frontend
npm run test:e2e:tournament --prefix frontend
npm run test:e2e:locations --prefix frontend
```

E2E mặc định tự khởi động backend kiểm thử và Vite; cần PostgreSQL đang chạy. Dừng backend phát triển trên cổng `3000` trước khi chạy để tránh xung đột. Các cấu hình E2E chuyên biệt có thiết lập riêng, xem [frontend](frontend).

Lệnh `npm test` ở thư mục gốc hiện chưa được cấu hình; hãy dùng các lệnh theo từng thành phần ở trên.

## Triển khai và CI/CD

Workflow [CI](.github/workflows/ci.yml) chạy khi mở pull request vào `main`, push lên `main` hoặc kích hoạt thủ công:

- **Backend:** xác minh migration, build và chạy test.
- **Frontend:** lint và build.
- **Deploy:** sau khi hai nhóm kiểm tra thành công, push hoặc chạy thủ công trên `main` có thể build release và triển khai qua SSH lên server iNET khi đã cấu hình server và các secret `DEPLOY_*`. Pull request không triển khai.

Workflow [E2E định kỳ](.github/workflows/e2e-nightly.yml) được cấu hình chạy lúc **02:00 giờ Việt Nam** và hỗ trợ chạy thủ công khi workflow có trên nhánh mặc định.

Hướng dẫn chi tiết:

- [Triển khai trên iNET Debian 12 và tên miền Mắt Bão](docs/guides/deploy-inet-debian12-matbao.md).
- [Thiết lập CD bằng GitHub Actions](docs/guides/cd-github-actions-inet.md).
- [Tổng quan CI/CD](docs/guides/cicd-github-actions-tong-quan.md).

Sao lưu database cùng dữ liệu upload khi vận hành; không chạy seed/reset trong luồng triển khai production.

## Đóng góp

1. Tạo [issue](https://github.com/tahnhuy/badminton-platform/issues) mô tả lỗi hoặc đề xuất. Với lỗi, cung cấp bước tái hiện, kết quả mong đợi và kết quả thực tế.
2. Tạo nhánh riêng cho thay đổi. Có thể dùng `feat/<ten-tinh-nang>`, `fix/<ten-loi>` hoặc `docs/<noi-dung>`.
3. Giữ thay đổi tập trung, cập nhật tài liệu liên quan và chạy kiểm tra phù hợp với thành phần đã sửa.
4. Mở pull request vào `main`, mô tả vấn đề, thay đổi và kết quả kiểm thử.

Gợi ý commit: `feat: thêm chức năng`, `fix: sửa lỗi`, `docs: cập nhật tài liệu`. Đây là quy ước đề xuất cho người đóng góp.

## Giấy phép

Các tệp `package.json` ở root và backend hiện khai báo **ISC**. Repository chưa có tệp `LICENSE`; cần bổ sung văn bản giấy phép để làm rõ điều kiện sử dụng và phân phối.

## Liên hệ và ghi nhận

- Repository: [tahnhuy/badminton-platform](https://github.com/tahnhuy/badminton-platform).
- Báo lỗi và đề xuất: [GitHub Issues](https://github.com/tahnhuy/badminton-platform/issues).

Dự án sử dụng các công cụ và thư viện mã nguồn mở được liệt kê trong phần công nghệ. Nguồn ảnh sân trong bộ dữ liệu demo được ghi tại [tài liệu attribution](backend/src/db/seed/assets/facility-photos/ATTRIBUTION.md).
