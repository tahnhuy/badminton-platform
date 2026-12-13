# BÁO CÁO TIẾN ĐỘ ĐỀ TÀI (TUẦN 1 – TUẦN 13)

- **Tên đề tài:** Tìm hiểu công nghệ PERN và xây dựng nền tảng kết nối cộng đồng cầu lông và quản lý đặt sân cầu lông (*“Số hóa hệ sinh thái cầu lông”* – Badminton SmashPro)
- **Học kỳ:** Học kỳ 1, Năm học 2026–2027 (Tiểu luận chuyên ngành hệ chính quy)
- **Giảng viên hướng dẫn (GVHD):** Nguyễn Hữu Trung
- **Thành viên nhóm:**
  - `23110304` (Trưởng nhóm)
  - `23110226`

---

## MỤC LỤC
1. [Tuần 1 (Nộp lúc 16:20 13/09/2026 — Đã duyệt)](#tuần-1)
2. [Tuần 2 (Nộp lúc 16:21 13/09/2026 — Đã duyệt)](#tuần-2)
3. [Tuần 3 (Nộp lúc 16:16 13/09/2026 — Đã duyệt)](#tuần-3)
4. [Tuần 4 (Nộp lúc 16:18 13/09/2026 — Đã duyệt)](#tuần-4)
5. [Tuần 5 (Nộp lúc 12:47 19/10/2026 — Đã duyệt)](#tuần-5)
6. [Tuần 6 (Nộp lúc 15:51 25/10/2026 — Đã duyệt)](#tuần-6)
7. [Tuần 7 (Nộp lúc 20:54 01/11/2026 — Đã duyệt)](#tuần-7)
8. [Tuần 8 (Nộp lúc 16:41 08/11/2026 — Đã duyệt)](#tuần-8)
9. [Tuần 9 (Nộp lúc 10:41 16/11/2026 — Đã duyệt)](#tuần-9)
10. [Tuần 10 (Nộp lúc 14:40 22/11/2026 — Đã duyệt)](#tuần-10)
11. [Tuần 11 (Nộp lúc 15:33 29/11/2026 — Đã duyệt)](#tuần-11)
12. [Tuần 12 (Nộp lúc 16:00 06/12/2026 — Đã duyệt)](#tuần-12)
13. [Tuần 13 (Nộp lúc 09:56 13/12/2026 — Chờ duyệt)](#tuần-13)

---

<a id="tuần-1"></a>
## Tuần 1
- **Trạng thái:** Đã duyệt
- **Thời gian nộp:** 16:20 13/09/2026
- **Tệp đính kèm:** `Function_list.docx`

### Nội dung chính
Phân tích yêu cầu và xác định phạm vi hệ thống, tập trung vào WHAT/WHY.

### Công việc đã thực hiện
- Phân tích đề tài và yêu cầu dự án.
- Xác định các đối tượng sử dụng hệ thống.
- Xác định 3 system roles: `Player`, `Court Owner`, `Admin`.
- Xác định `Tournament Organizer` là quyền theo ngữ cảnh của `Player` (không phải role riêng).
- Phân tích các nhóm chức năng của hệ thống.
- Xác định phạm vi MVP.
- Xác định 3 chức năng core: Matchmaking, Court Booking, Tournament.
- Xác định các chức năng nằm ngoài phạm vi MVP.

### Kết quả
- Hoàn thành `PROJECT-BRIEF.md`.
- Phạm vi hệ thống được xác định rõ ràng, làm nền tảng cho thiết kế kiến trúc ở tuần 2.

### AI hỗ trợ
- **Công cụ / Model:** Gemini (`Gemini 3.1 Pro`)
- **Prompt:** Phân tích yêu cầu, xác định phạm vi và các role của hệ thống.
- **AI tạo ra:** Phân tích yêu cầu, `PROJECT-BRIEF.md`, phạm vi MVP.
- **Sinh viên đã sửa:** Điều chỉnh role, loại bỏ các chức năng ngoài MVP.

---

<a id="tuần-2"></a>
## Tuần 2
- **Trạng thái:** Đã duyệt
- **Thời gian nộp:** 16:21 13/09/2026

### Nội dung chính
Chuyển từ yêu cầu (tuần 1) sang thiết kế tổng thể hệ thống.

### Công việc đã thực hiện
- Xác định kiến trúc PERN (PostgreSQL, Express, React, Node.js).
- Xác định phân chia frontend/backend.
- Xác định cách tổ chức project (cấu trúc thư mục, module hoá).
- Xây dựng business rules cho hệ thống.
- Xác định các state/lifecycle quan trọng của các entity chính.
- Thiết kế documentation workflow cho toàn dự án.
- Xây dựng coding conventions dùng chung.
- Xác định nguyên tắc cho API design, validation, security, testing.
- Review và thống nhất các quyết định kiến trúc với nhóm.

### Kết quả
- Hoàn thiện bộ architecture & documentation foundation, được thống nhất và làm cơ sở triển khai cho các tuần sau.

### AI hỗ trợ
- **Công cụ / Model:** Gemini (`Gemini 3.1 Pro`)
- **Prompt:** Đề xuất kiến trúc, business rules và cấu trúc tài liệu cho dự án PERN.
- **AI tạo ra:** Architecture docs, business rules, conventions.
- **Sinh viên đã sửa:** Review và chỉnh sửa các quyết định chưa phù hợp; giữ các vấn đề chưa thống nhất ở TBD.

---

<a id="tuần-3"></a>
## Tuần 3
- **Trạng thái:** Đã duyệt
- **Thời gian nộp:** 16:16 13/09/2026

### Công việc đã thực hiện
- Phân tích quan hệ giữa các entity trong hệ thống.
- Thiết kế database schema tổng thể.
- Xác định: tables, primary keys, foreign keys, relationships, unique constraints, indexes, check constraints, composite constraints, và các PostgreSQL-specific constraints cần thiết.
- Kiểm tra schema đối chiếu với business rules đã xác định ở tuần 2.
- Review database design với nhóm.
- Freeze `database-schema.md`.

### AI hỗ trợ
- **Công cụ / Model:** ChatGPT, Gemini (`Gemini 3.1 Pro High + GPT-5.6 Luna`)
- **Prompt:** Thiết kế database dựa trên requirements và business rules đã thống nhất.
- **AI tạo ra:** `database-schema.md`, các bảng, quan hệ và constraints.
- **Sinh viên đã sửa:** Review độc lập, sửa FK, unique/index, constraint và các integrity rules.

---

<a id="tuần-4"></a>
## Tuần 4
- **Trạng thái:** Đã duyệt
- **Thời gian nộp:** 16:18 13/09/2026

### Nội dung chính
Khởi tạo project thực tế và xây dựng nền tảng Database/Backend.

### Công việc đã thực hiện
#### Project foundation
- Khởi tạo Git repository.
- Tạo cấu trúc `frontend/` và `backend/`.
- Thiết lập TypeScript.
- Thiết lập React + Vite.
- Thiết lập Node.js + Express.
- Thiết lập npm.
- Thiết lập `.gitignore` và `.env.example`.
- Thiết lập Docker Compose.

#### Database
- Chạy PostgreSQL bằng Docker.
- Tích hợp Drizzle ORM.
- Tạo Drizzle schema.
- Thiết lập Drizzle Kit.
- Thiết lập script `db:generate`.
- Xây dựng custom migration runner.
- Thiết lập script `db:migrate`.
- Generate initial migration.
- Chạy migration trên PostgreSQL.
- Verify database schema sau khi migrate.

#### Backend foundation
- Thiết lập database connection.
- Thiết lập environment configuration.
- Cấu hình backend build.
- Chuẩn bị cấu trúc backend cho các feature tiếp theo.

### Kết quả
- PostgreSQL chạy qua Docker + Drizzle ORM hoạt động ổn định.
- Migration pipeline (`db:generate`, `db:migrate`) hoàn chỉnh.
- Backend foundation sẵn sàng để phát triển các feature ở các tuần tiếp theo.

### AI hỗ trợ
- **Công cụ / Model:** ChatGPT, Gemini (`Gemini 3.1 Pro High + GPT-5.6 Luna`)
- **Prompt:** Xây dựng PostgreSQL bằng Docker, tích hợp Drizzle ORM và custom migration runner.
- **AI tạo ra:** Project foundation, PostgreSQL Docker, Drizzle schema, migrations, migration runner.
- **Sinh viên đã sửa:** Kiểm tra cấu trúc project, migration, transaction, environment và khả năng chạy migration.

---

<a id="tuần-5"></a>
## Tuần 5
- **Trạng thái:** Đã duyệt
- **Thời gian nộp:** 12:47 19/10/2026

### Nội dung chính
Thiết kế giao diện các màn hình chính.

### Công việc đã thực hiện
#### Thiết kế nền tảng giao diện (Design foundation)
- Xác lập định hướng thiết kế theo phong cách hiện đại, rõ ràng, phù hợp nền tảng thể thao – cầu lông.
- Xây dựng design system trên Figma “Badminton SmashPro”, gồm:
  - Bảng màu chủ đạo (brand green, neutral, semantic colors).
  - Typography: Inter, thang cỡ chữ cho tiêu đề, nội dung, nhãn, dữ liệu.
  - Quy chuẩn bo góc, shadow, border, khoảng cách.
  - Bộ icon và hình ảnh minh họa dùng thống nhất.
- Thiết kế thư viện component dùng chung:
  - Button, input, select, checkbox, radio, modal.
  - Card, badge trạng thái, table, pagination.
  - Filter toolbar, empty state, loading skeleton, error state.
- Thiết kế app shell cho từng role:
  - Player: header, navigation, notification, user menu, footer.
  - Court Owner: sidebar, dashboard layout.
  - Admin: sidebar, header, breadcrumb, vùng nội dung.
- Thiết kế hệ thống trạng thái cho các màn hình:
  - Loading, success, error, empty.
  - Trạng thái xác nhận, hủy, hết hạn, chờ xử lý.
- Thiết kế responsive theo các breakpoint 1024 / 960 / 768 / 480 px.
- Bổ sung nguyên tắc accessibility: focus state, độ tương phản, không chỉ dùng màu để biểu đạt trạng thái.
- Tạo prototype và flow liên kết giữa các màn hình chính để phục vụ review.

#### Thiết kế màn hình Player
- **Nhóm xác thực và tài khoản:** Đăng nhập, đăng ký, đổi mật khẩu, từ chối truy cập.
- **Nhóm trang chủ và hồ sơ:** Trang chủ Player, hồ sơ cá nhân, chỉnh sửa hồ sơ, thông báo.
- **Nhóm đặt sân:** Tìm sân, chi tiết cơ sở, chi tiết sân; chọn ngày, chọn khung giờ; tóm tắt booking, chờ thanh toán, xác nhận booking; chi tiết booking, lịch sử booking; hủy booking, trạng thái hoàn tiền.
- **Nhóm matchmaking:** Tạo nhu cầu tìm người chơi; chi tiết nhu cầu, danh sách ứng viên; lời mời đã nhận / đã gửi; danh sách trận, chi tiết trận; đánh giá người chơi sau trận.
- **Nhóm giải đấu:** Danh sách giải đấu, chi tiết giải; đăng ký tham gia, quản lý đăng ký; bracket, lịch thi đấu, kết quả trận đấu.
- **Nhóm trạng thái dùng chung:** Màn hình trống, lỗi, phiên hết hạn, không có quyền truy cập.

#### Thiết kế màn hình Court Owner
- Dashboard tổng quan cơ sở.
- Quản lý cơ sở và danh sách sân.
- Cấu hình giá và khung giờ.
- Giám sát booking theo thời gian thực.
- Chi tiết booking, lịch booking.
- Hủy booking do sự cố / bảo trì và trạng thái hoàn tiền.
- Quản lý hồ sơ tài khoản Court Owner.

#### Thiết kế màn hình Admin
- Dashboard thống kê tổng quan.
- Quản lý người dùng.
- Quản lý cơ sở và sân.
- Quản lý giải đấu.
- Quản lý báo cáo và khiếu nại.
- Bộ lọc, tìm kiếm, bảng dữ liệu, phân trang.
- Các trạng thái xác nhận thao tác và màn hình lỗi / không có quyền.

### Kết quả
- Bộ giao diện các màn hình chính được thiết kế hoàn chỉnh trên Figma theo 3 nhóm role: Player, Court Owner, Admin.
- Design system và thư viện component dùng chung được chuẩn hóa, tạo nền tảng cho việc phát triển frontend nhất quán.
- Các luồng nghiệp vụ chính được thể hiện đầy đủ: Matchmaking, Court Booking, Tournament và các màn hình quản trị.
- Hệ thống trạng thái, responsive và accessibility được quy định rõ trong thiết kế.
- Thiết kế sẵn sàng bàn giao cho bước phát triển giao diện và tích hợp API ở các tuần tiếp theo.

### AI hỗ trợ
- **Công cụ / Model:** Google Stitch (`Stitch`)
- **Prompt:** Thiết kế giao diện các màn hình chính cho nền tảng cầu lông theo 3 role Player, Court Owner, Admin. Bám sát vào các module/chức năng của tài liệu đã gửi.
- **AI tạo ra:** Bộ giao diện các màn hình chính, design system, component dùng chung, flow và các trạng thái màn hình.
- **Sinh viên đã sửa:** Kiểm tra tính nhất quán, đối chiếu nghiệp vụ, chỉnh màu/typography/spacing. Dùng Figma để bổ sung trạng thái, responsive, accessibility và loại bỏ nội dung ngoài MVP.

---

<a id="tuần-6"></a>
## Tuần 6
- **Trạng thái:** Đã duyệt
- **Thời gian nộp:** 15:51 25/10/2026

### Nội dung chính & Công việc đã thực hiện
#### Authentication
- Thiết lập schema xác thực: `auth_sessions`, `auth_login_lockouts`, bổ sung `must_change_password` cho `users`.
- Xây dựng API: `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`, `POST /auth/password/change`.
- Hash mật khẩu theo pipeline NFKC → HMAC-SHA-256 (pepper) → bcrypt cost 12.
- Quản lý phiên bằng session cookie `httpOnly`, CSRF token, thời gian idle timeout và thời hạn phiên.
- Giới hạn tần suất đăng nhập/đăng ký/đổi mật khẩu; khóa tài khoản tạm thời sau nhiều lần sai; chống timing attack bằng dummy verify.
- Middleware `authenticate` và `requireRole` cho `PLAYER`, `COURT_OWNER`, `ADMIN`; chặn tài khoản bị khóa, vô hiệu hóa hoặc đã xóa mềm.
- Buộc đổi mật khẩu ở lần đăng nhập đầu tiên đối với tài khoản do Admin tạo.
- Script `admin:create` để khởi tạo tài khoản Admin.
- Frontend: trang đăng nhập, đăng ký, đổi mật khẩu; auth context/provider; HTTP client gắn CSRF; route guard; trang từ chối truy cập; điều hướng theo vai trò sau đăng nhập.

#### Quản lí người dùng (Admin)
- Xây dựng API `/admin/users`: danh sách, chi tiết, tạo mới, cập nhật trạng thái, xóa mềm, đặt lại mật khẩu.
- Hỗ trợ tìm kiếm theo email/tên, lọc theo vai trò và trạng thái, phân trang và thống kê số lượng người dùng.
- Bổ sung thao tác hàng loạt: cập nhật trạng thái và xóa mềm nhiều tài khoản.
- Áp dụng quy tắc: không cho Admin tự khóa hoặc khóa Admin khác; không thao tác trên tài khoản đã xóa mềm; kiểm tra email duy nhất và chính sách mật khẩu.
- Bổ sung index `users(role, status, id)` và `users(email)` phục vụ lọc, tìm kiếm và phân trang ổn định.
- Frontend: trang quản lý người dùng với KPI cards, bộ lọc, bảng dữ liệu, phân trang, modal tạo/chi tiết/đổi trạng thái/xóa/đặt lại mật khẩu, thao tác hàng loạt, xuất Excel và thông báo toast.

#### Quản lí sân (Admin)
- Xây dựng API `/admin/facilities`: danh sách có tìm kiếm, lọc theo trạng thái/thành phố, sắp xếp, phân trang và thống kê tổng quan.
- API xem chi tiết cơ sở kèm danh sách sân; tạo cơ sở; cập nhật trạng thái cơ sở/sân; xóa mềm cơ sở/sân.
- Chuẩn hóa trạng thái `ACTIVE`, `SUSPENDED`, `PENDING_APPROVAL`, `REJECTED`; sinh mã cơ sở dạng `#FAC-{CITY}-{ID}`.
- Xây dựng luồng duyệt hồ sơ chủ sân: duyệt/từ chối cơ sở và sân, xử lý yêu cầu đổi địa chỉ, lưu lịch sử duyệt.
- Frontend: trang quản lý sân và trang duyệt hồ sơ với KPI cards, bộ lọc, bảng cơ sở/sân, banner tuân thủ, modal cập nhật trạng thái và xuất Excel.

### Kết quả
- Luồng xác thực hoàn chỉnh từ đăng ký, đăng nhập, duy trì phiên, đăng xuất đến đổi mật khẩu và phân quyền theo vai trò.
- Admin có thể quản lý toàn bộ vòng đời tài khoản người dùng, bao gồm tạo mới, khóa/mở khóa, xóa mềm và đặt lại mật khẩu.
- Admin có thể quản lý cơ sở, sân và duyệt hồ sơ từ chủ sân; dữ liệu thống kê và bộ lọc hoạt động theo dữ liệu thực tế trong database.
- Schema và migration cho authentication, index quản lý người dùng được cập nhật và chạy thành công trên PostgreSQL.
- Backend build TypeScript và frontend build Vite thành công; cấu trúc module backend/frontend sẵn sàng cho các feature tiếp theo.

### AI hỗ trợ
- **Công cụ / Model:** ChatGPT, Gemini (`Gemini 3.1 Pro High, GPT 6.1 Sol`)
- **Prompt:** Xây dựng chức năng authentication gồm đăng ký, đăng nhập, đăng xuất, đổi mật khẩu, quản lý phiên, khóa tài khoản và phân quyền theo vai trò. Tiếp tục xây dựng module quản lý người dùng và quản lý sân dành cho Admin, bao gồm API, giao diện, validation, phân trang, bộ lọc, thống kê và luồng duyệt hồ sơ chủ sân.
- **AI tạo ra:** Schema authentication, session/lockout, API và middleware phân quyền; frontend auth flow; module Admin quản lý người dùng; module Admin quản lý cơ sở/sân; modal, bảng dữ liệu, bộ lọc và thống kê.
- **Sinh viên đã sửa:** Kiểm tra lại schema và migration; rà soát luồng session, lockout và phân quyền; bổ sung validation và xử lý lỗi; chỉnh quy tắc không cho Admin tự khóa/khóa Admin khác; kiểm tra transaction khi tạo người dùng; sửa UI responsive, modal và thông báo; chạy build backend/frontend và kiểm tra migration trên PostgreSQL.

---

<a id="tuần-7"></a>
## Tuần 7
- **Trạng thái:** Đã duyệt
- **Thời gian nộp:** 20:54 01/11/2026

### Nội dung chính & Công việc đã thực hiện
#### Đặt sân (Player Booking)
- Xây dựng API đặt sân: `GET /courts` (tìm sân), `GET /courts/:id`, `GET /courts/:id/availability`, `GET /facilities/:id`, `POST /bookings`, `GET /bookings/my-bookings`, `GET /bookings/:id`, `POST /bookings/:id/cancel`.
- Tìm sân theo khu vực, ngày và khung giờ. Truy vấn khung giờ chạy theo batch để tránh N+1. Bỏ các khung giờ đã qua theo múi giờ `Asia/Ho_Chi_Minh`.
- Xem lịch trống theo thời gian thực bằng polling 8 giây. Nếu một lần poll bị lỗi thì vẫn giữ dữ liệu cũ và báo dữ liệu chưa cập nhật (stale), không báo nhầm là sân không khả dụng.
- Tạo hold `PENDING_PAYMENT` với thời hạn thanh toán 10 phút. Hold hết hạn (hoặc thiếu `expires_at`) được giải phóng ngay trong transaction tạo đơn, để exclusion constraint không chặn nhầm khung giờ đang trống.
- Áp dụng các quy tắc đặt sân lấy từ cấu hình hệ thống: thời lượng 60–180 phút, đặt trước tối đa 7 ngày, tối đa 5 booking active mỗi người chơi. Chặn đặt giờ đã qua, có làm tròn theo bước 5 phút và cho phép trễ 1 phút.
- Khóa dòng player trong transaction để giới hạn booking active không bị vượt khi đặt đồng thời trên nhiều sân.
- Thêm worker nền chuyển trạng thái booking theo thời gian: hết hạn hold, `CONFIRMED` → `IN_PROGRESS` → `COMPLETED`. Bộ lọc lịch sử đơn dùng trạng thái hiệu lực (effective status).
- Hủy đơn idempotent, suy ra `refundStatus` từ trạng thái thanh toán. Hủy khi chưa thanh toán thì không hoàn tiền.
- Chuẩn bị seam cho thanh toán: `confirmBooking` idempotent (hold còn hạn → `CONFIRMED`, quá hạn → `EXPIRED` kèm tín hiệu hoàn tiền). Thêm event bus nội bộ phát các sự kiện `BookingConfirmed`/`Expired`/`Cancelled` cho notification và hoàn tiền.
- Thêm `MatchBookingPort` (`createMatchHold`, `releaseMatchHold`) để module matchmaking dùng lại logic tạo hold.
- Thêm migration 0006 `booking_code` (mã đơn có entropy cao). Seed dữ liệu cơ sở từ Google Places, suy ra thành phố từ dữ liệu thay vì gán cứng.
- Validate ngày theo lịch thật (ngày không hợp lệ trả 400 thay vì 500), giờ chỉ nhận định dạng `HH:mm`.
- Frontend: các trang tìm sân, chi tiết cơ sở, chi tiết sân, chọn ngày, lưới lịch trống, xác nhận thông tin và tính giá, chờ thanh toán có đếm ngược và nút hủy, lịch sử đơn, chi tiết đơn, thông báo trạng thái đơn, modal hủy đơn. Thêm sidebar Player trên mobile và header responsive.

#### Cập nhật Authentication
- Siết chặt quy trình Admin đặt lại mật khẩu: dùng chung chính sách mật khẩu với auth, bật `must_change_password`, thu hồi toàn bộ session và xóa lockout trong một transaction.
- Bật `must_change_password` cho tài khoản `COURT_OWNER` do Admin tạo. Admin tạo user cũng phải theo chính sách mật khẩu chung.
- Không gia hạn `locked_until` khi có nhiều lần đăng nhập sai đồng thời. Dọn session cũ và tạo session mới trong cùng một transaction khi đăng nhập.
- Trả header `Retry-After` khi bị rate limit, ghi log các request bị CSRF hoặc rate limit từ chối. Middleware `authenticate` chạy trước rate limiter của đổi mật khẩu.
- Chỉ bật cơ chế xác thực dành cho test khi có cả `NODE_ENV=test` và `ALLOW_TEST_AUTH=true`. Bỏ parser urlencoded toàn cục. Sửa prototype chain của `AppError`. Tách mã lỗi chính sách mật khẩu khỏi `VALIDATION_FAILED`.
- Tái cấu trúc auth theo kiến trúc layer-first: `routes` / `controllers` / `services` / `repositories` / `validation` / `middleware`.
- Frontend: thiết kế lại các trang đăng nhập, đăng ký, đổi mật khẩu, từ chối truy cập theo theme SmashPro. Sửa điều hướng theo vai trò sau đăng nhập. Thêm nút hiện/ẩn mật khẩu, spinner khi submit, mô tả trình độ khi chọn level, sửa style autofill của Chrome. Không còn báo "phiên đã hết hạn" nhầm khi người dùng truy cập lần đầu.

### Kết quả
- Người chơi đặt sân trọn luồng: tìm sân → xem lịch trống → giữ chỗ → chờ thanh toán → xem lịch sử và chi tiết → hủy đơn. Trạng thái đơn tự cập nhật theo thời gian.
- Hai người đặt đồng thời không bị trùng khung giờ và không vượt giới hạn booking active.
- Đã có seam thanh toán và domain event để làm tiếp phần thanh toán, thông báo và matchmaking.
- Auth vá các lỗ hổng phát hiện khi review. Admin tạo hoặc đặt lại mật khẩu thì người dùng bắt buộc đổi mật khẩu, session cũ bị thu hồi.
- Migration 0006 chạy được trên PostgreSQL. Test backend pass (174/174 sau đợt refactor). Thêm test E2E Playwright cho luồng đặt sân: đăng nhập → chọn sân → hold → chờ thanh toán → hủy. Backend `tsc` và frontend `vite build` thành công.

### AI hỗ trợ
- **Công cụ / Model:** ChatGPT, Gemini (`Gemini 4 Argon, GPT 6.1 Sol`)
- **Prompt:** Hoàn thiện luồng đặt sân cho Player gồm tìm sân, xem lịch trống, giữ chỗ chờ thanh toán, lịch sử và hủy đơn, worker chuyển trạng thái và seam thanh toán. Đồng thời rà soát và cập nhật module authentication: gia cố bảo mật, đồng bộ invariant mật khẩu với Admin, tái cấu trúc backend và cải thiện giao diện các trang auth.
- **AI tạo ra:** API và service booking, availability, worker trạng thái, cấu hình booking, migration `booking_code`, seed Google Places; các trang và component booking phía frontend; phần gia cố auth, giao diện auth mới và điều hướng theo vai trò.
- **Sinh viên đã sửa:**
  - Sửa lỗi exclusion constraint chặn nhầm khung giờ do hold hết hạn.
  - Sửa giới hạn booking active đang tính cả hold hết hạn; thêm khóa dòng player khi đặt đồng thời.
  - Sửa lỗi validate giờ khi đặt trong ngày (làm tròn bước 5 phút, cho trễ 1 phút).
  - Sửa `refundStatus` luôn trả về `NONE`.
  - Validate ngày không hợp lệ trả 400 thay vì 500.
  - Bỏ truy vấn N+1 khi tìm sân theo khung giờ.
  - Rà soát transaction trong auth: đặt lại mật khẩu, tạo session, lockout đồng thời.
  - Sửa UI responsive cho header, sidebar và trang thanh toán.
  - Chạy test, E2E, build backend/frontend và migration trên PostgreSQL.

---

<a id="tuần-8"></a>
## Tuần 8
- **Trạng thái:** Đã duyệt
- **Thời gian nộp:** 16:41 08/11/2026

### Nội dung chính & Công việc đã thực hiện
#### Hoàn thành module Ghép trận (Matchmaking)
- Xây dựng API tạo, xem danh sách và chi tiết yêu cầu ghép trận; chỉnh sửa, đăng tuyển, đóng và hủy yêu cầu.
- Triển khai tìm ứng viên, gửi lời mời, chấp nhận hoặc từ chối lời mời và rút khỏi yêu cầu ghép trận.
- Hoàn thiện luồng đăng ký tham gia, quản lý danh sách thành viên và loại thành viên khỏi nhóm.
- Hỗ trợ cập nhật thông tin sân, liên kết với luồng đặt sân và kiểm tra trạng thái thanh toán.
- Xây dựng API xem danh sách trận, chi tiết trận và rời trận; bổ sung tác vụ nền xử lý vòng đời ghép trận.
- Frontend: hoàn thiện giao diện tạo yêu cầu, tìm người chơi, quản lý lời mời, đăng ký tham gia, quản lý thành viên và xem chi tiết trận.

#### Hoàn thành module Đánh giá (Ratings)
- Xây dựng chức năng đánh giá người chơi sau trận theo hai tiêu chí: kỹ năng và thái độ, với thang điểm từ 1 đến 5.
- Cho phép gửi nhận xét kèm đánh giá, giới hạn tối đa 500 ký tự.
- Kiểm tra điều kiện đánh giá theo trận đấu; ngăn tự đánh giá, đánh giá trùng và đánh giá người không đủ điều kiện.
- Hỗ trợ xem danh sách người chưa đánh giá, lịch sử đánh giá đã gửi và đã nhận.
- Tổng hợp điểm đánh giá và bổ sung cơ chế điều chỉnh trình độ dựa trên kết quả đánh giá.
- Frontend: hoàn thiện biểu mẫu đánh giá sau trận, lịch sử đánh giá và thông tin điểm đánh giá của người chơi.

#### Triển khai một phần module Thanh toán (Payment)
- Xây dựng service khởi tạo thanh toán cho đơn đặt sân, kiểm tra chủ sở hữu, trạng thái đơn và thời hạn giữ chỗ.
- Tái sử dụng giao dịch đang chờ xử lý để hạn chế tạo giao dịch trùng.
- Xây dựng API xem chi tiết thanh toán và xác nhận thanh toán giả lập (mock).
- Hỗ trợ mô phỏng thanh toán thành công hoặc thất bại; cập nhật trạng thái thanh toán và đơn đặt sân trong cùng transaction.
- Xử lý xác nhận thanh toán lặp lại theo cơ chế idempotent.
- Bổ sung xử lý trạng thái hoàn tiền giả lập khi đơn không còn đủ điều kiện xác nhận.
- Chuẩn bị cấu trúc payment provider để tiếp tục tích hợp cổng thanh toán thực tế.

### Kết quả
- Hoàn thành luồng ghép trận từ tạo yêu cầu, tìm người, gửi lời mời hoặc đăng ký tham gia đến quản lý thành viên và theo dõi trận.
- Hoàn thành luồng đánh giá sau trận, xem lịch sử và tổng hợp đánh giá người chơi.
- Kết nối được luồng đặt sân với thanh toán giả lập để kiểm tra cập nhật trạng thái đơn.
- Phần payment hiện hoàn thành nền tảng xử lý và luồng mock; tiếp tục triển khai tích hợp cổng thanh toán, xác thực callback/webhook và hoàn tiền thực tế.

### AI hỗ trợ
- **Công cụ / Model:** ChatGPT, Gemini (`Gemini 4 Argon, GPT 6.1 Sol`)
- **Prompt:** Hoàn thiện module ghép trận gồm tạo và quản lý yêu cầu, tìm ứng viên, gửi và phản hồi lời mời, đăng ký tham gia, quản lý thành viên và theo dõi trạng thái trận. Xây dựng module đánh giá sau trận theo hai tiêu chí kỹ năng và thái độ, quản lý lịch sử đánh giá và tổng hợp điểm. Triển khai một phần module thanh toán gồm khởi tạo giao dịch, xác nhận thanh toán giả lập và đồng bộ trạng thái với đơn đặt sân.
- **AI tạo ra:**
  - API, service, repository và validation cho yêu cầu ghép trận, lời mời, đăng ký tham gia và quản lý thành viên.
  - Giao diện tạo yêu cầu, danh sách lời mời, quản lý người tham gia và chi tiết trận.
  - API gửi đánh giá, danh sách người cần đánh giá, lịch sử đánh giá và tổng hợp điểm.
  - Giao diện đánh giá kỹ năng, thái độ và xem lịch sử đánh giá.
  - Service khởi tạo thanh toán, API xác nhận thanh toán giả lập và cấu trúc payment provider.
  - Mã xử lý cập nhật trạng thái giao dịch và đơn đặt sân; các trường hợp kiểm thử cho ghép trận, đánh giá và thanh toán.
- **Sinh viên đã sửa:**
  - Rà soát điều kiện tham gia, quyền quản lý yêu cầu và các thao tác với lời mời, thành viên.
  - Điều chỉnh xử lý trạng thái ghép trận và kiểm tra tính nhất quán với thông tin đặt sân.
  - Rà soát điều kiện đánh giá; ngăn tự đánh giá, đánh giá trùng và đánh giá người không đủ điều kiện.
  - Điều chỉnh validation điểm kỹ năng, thái độ và nội dung nhận xét.
  - Rà soát transaction và khóa dữ liệu khi xác nhận thanh toán để hạn chế sai lệch khi có thao tác đồng thời.
  - Bổ sung kiểm tra chủ sở hữu đơn, thời hạn giữ chỗ và xử lý yêu cầu xác nhận thanh toán lặp lại.
  - Kiểm tra giao diện, điều chỉnh hiển thị trạng thái và thông báo lỗi trong các luồng ghép trận, đánh giá và thanh toán.

---

<a id="tuần-9"></a>
## Tuần 9
- **Trạng thái:** Đã duyệt
- **Thời gian nộp:** 10:41 16/11/2026

### Nội dung chính & Công việc đã thực hiện
#### Hoàn thành module Thanh toán (Payment)
- Hoàn thiện ví ảo và ledger: ghi nhận số dư, hold/release khi thanh toán, chống chi vượt số dư, bảo đảm idempotency và lưu audit cho mọi biến động số dư.
- Hoàn thiện nạp tiền qua VietQR và webhook ngân hàng SePay: sinh mã QR theo giao dịch, xác thực HMAC-SHA256 trên raw body, chống replay theo timestamp, chỉ credit ví khi chữ ký và nội dung chuyển khoản hợp lệ.
- Hoàn thiện thanh toán đơn đặt sân bằng số dư ví: kiểm tra chủ sở hữu, trạng thái đơn, thời hạn giữ chỗ; lấy số tiền từ snapshot của booking; xử lý thiếu số dư và tái sử dụng giao dịch đang chờ để tránh tạo giao dịch trùng.
- Hoàn thiện hoàn tiền durable: ghi refund intent trong cùng transaction hủy booking, worker xử lý retry/timeout, credit lại ví đúng một lần, trạng thái refund đọc được từ chi tiết booking.
- Hoàn thiện payout cho chủ sân và người chơi: thêm tài khoản nhận tiền, tạo yêu cầu rút, Admin duyệt thủ công; hỗ trợ webhook chuyển khoản ra và đối soát trạng thái.
- Bổ sung Admin credit/debit ví có lý do và audit append-only; bổ sung API đối soát top-up/payout với ledger.
- Siết an toàn provider: chặn Mock ngoài môi trường development/test, không cho client tự chuyển provider, không còn fallback SePay/VNPAY sang Mock, fail-fast khi thiếu cấu hình.
- Chuẩn bị cấu trúc payment provider và adapter để tiếp tục tích hợp cổng thanh toán thực tế; SePay hiện dùng cho nạp/rút ví, booking và hoàn tiền vận hành qua ví.
- Frontend: hoàn thiện màn hình ví, nạp tiền bằng VietQR, trạng thái giao dịch, yêu cầu rút tiền và hiển thị trạng thái thanh toán/hoàn tiền trong luồng đặt sân.

#### Hoàn thành module Hồ sơ người chơi (Profile)
- Hoàn thiện hồ sơ cá nhân: đọc/cập nhật tên hiển thị, ảnh đại diện, cấp độ kỹ năng và thông tin công khai; đồng bộ tên/ảnh với header sau khi lưu.
- Hoàn thiện upload avatar: giới hạn JPEG/PNG/WebP ≤ 2 MB, kiểm tra nội dung ảnh thực tế, chuẩn hóa ảnh, đặt tên an toàn, xử lý rollback khi ghi file/DB lỗi và dọn file rác định kỳ.
- Hoàn thiện trang hồ sơ cá nhân và modal hồ sơ công khai: tái sử dụng từ các ngữ cảnh ghép trận, danh sách thành viên, lời mời và đội hình trận; không hiển thị email/thông tin liên hệ hay nút chỉnh sửa cho người xem khác.
- Tích hợp tổng hợp đánh giá vào hồ sơ: bổ sung lớp đọc `ProfileRatingsReader` để lấy điểm kỹ năng, thái độ, số lượt đánh giá và trạng thái “chưa đủ dữ liệu”; không tự tính lại điểm trong Profile.
- Hoàn thiện thống kê hồ sơ: số trận đã chơi, thắng/thua và cờ `resultsAvailable`; giữ giá trị `null` khi module nguồn chưa có dữ liệu thật, không dùng số liệu giả.
- Xử lý đầy đủ trạng thái loading, lỗi, retry, dữ liệu thiếu và race condition khi cập nhật tên/ảnh; đảm bảo thay đổi hiển thị đúng sau khi reload.
- Frontend: hoàn thiện giao diện hồ sơ, form đổi tên, điều khiển avatar, các khối đánh giá kỹ năng/thái độ và thống kê trận đấu.

#### Hoàn thành module Chủ sân (Court Owner)
- Hoàn thiện quản lý cơ sở và sân: tạo/cập nhật cơ sở, sân, gửi duyệt, gửi lại khi bị từ chối, đề xuất thay đổi địa chỉ và xem lịch sử duyệt.
- Hoàn thiện bảng giá theo khung giờ: tạo/cập nhật giá, kiểm tra chồng lấn khoảng thời gian, chặn giá không hợp lệ và giữ nguyên snapshot giá của booking đã tạo.
- Hoàn thiện lịch sân và lịch sử đặt sân: xem lịch theo ngày, phân biệt trạng thái trống/đã đặt/đang giữ chỗ/bảo trì, xem chi tiết booking và thông tin liên hệ trong phạm vi được phép.
- Hoàn thiện khóa/mở khóa khung giờ bảo trì: kiểm tra trùng với booking và các khung giờ đã khóa, áp dụng đúng thời hạn bảo trì, hiển thị trên lịch của người chơi.
- Hoàn thiện API hủy booking của chủ sân: kiểm tra quyền sở hữu, không cho hủy booking giải đấu hoặc booking đã bắt đầu, khóa dữ liệu khi hủy, ghi lý do/thời điểm hủy, tạo đúng một refund intent và một thông báo trong cùng transaction.
- Hoàn thiện modal hủy booking trên frontend: bắt buộc nhập lý do, xác nhận chính sách, hiển thị đúng trạng thái chưa thanh toán/đã thanh toán/đang hoàn/đã hoàn/thất bại; vô hiệu hóa thao tác với booking không đủ điều kiện.
- Bổ sung kiểm tra tính nhất quán giữa trạng thái booking, trạng thái thanh toán và thông tin sân; xử lý race condition giữa xác nhận thanh toán và hủy booking.
- Frontend: hoàn thiện dashboard chủ sân, quản lý cơ sở/sân, bảng giá, lịch sân, chi tiết booking và luồng hủy booking kèm hoàn tiền.

### Kết quả
- Hoàn thành luồng thanh toán bằng ví từ nạp tiền, thanh toán booking đến hoàn tiền và rút tiền; trạng thái giao dịch, số dư và lịch sử biến động hiển thị nhất quán trên giao diện.
- Hoàn thành hồ sơ người chơi với tên, avatar, cấp độ kỹ năng, modal hồ sơ công khai, điểm đánh giá kỹ năng/thái độ và thống kê trận đấu.
- Hoàn thành luồng chủ sân từ quản lý cơ sở, sân, bảng giá, lịch bảo trì đến hủy booking có hoàn tiền và thông báo cho người chơi.
- Kết nối được luồng đặt sân với ví và refund worker; hủy booking đã thanh toán tạo refund đúng một lần và cập nhật trạng thái về ví.
- Bổ sung kiểm thử cho ví/ledger, nạp tiền SePay, thanh toán booking, hoàn tiền, payout, hồ sơ người chơi và các luồng chủ sân; backend build và các bộ test liên quan PASS.
- Phần tích hợp cổng thanh toán thực tế, xác thực callback/webhook production và smoke test sandbox vẫn được theo dõi ở bước tiếp theo; phần thanh toán đăng ký giải đấu tiếp tục nối khi module Giải đấu sẵn sàng.
- Hồ sơ và chủ sân đã dùng chung contract với các module Ghép trận, Đánh giá, Đặt sân và Thông báo; không phát sinh API trùng hoặc dữ liệu giả.

### AI hỗ trợ
- **Công cụ / Model:** ChatGPT, Gemini (`Gemini 4 Argon, GPT 6.1 Sol`)
- **Prompt:** Hoàn thiện nốt module thanh toán gồm ví ảo, nạp tiền qua VietQR/SePay, thanh toán đơn đặt sân bằng số dư ví, hoàn tiền durable, payout và đối soát; hoàn thiện hồ sơ người chơi gồm tên, avatar, hồ sơ công khai, điểm đánh giá và thống kê; hoàn thiện module chủ sân gồm quản lý cơ sở/sân, bảng giá, lịch sân, khóa khung giờ và hủy booking kèm hoàn tiền, thông báo. Bổ sung kiểm thử và xử lý các trường hợp biên, đồng thời cập nhật tài liệu trạng thái task.
- **AI tạo ra:**
  - Service, repository, migration và validation cho ví, ledger, nạp tiền SePay, thanh toán booking, hoàn tiền, payout và đối soát.
  - API và service cho hồ sơ người chơi, avatar, hồ sơ công khai, đọc tổng hợp đánh giá và thống kê.
  - API, service và validation cho quản lý cơ sở/sân, bảng giá, lịch sân, khóa khung giờ và hủy booking của chủ sân.
  - Giao diện ví, nạp tiền, trạng thái thanh toán/hoàn tiền, hồ sơ người chơi, dashboard chủ sân và modal hủy booking.
  - Cấu trúc payment provider, xử lý xác nhận thanh toán idempotent, refund worker và các trường hợp kiểm thử cho thanh toán, hồ sơ và chủ sân.
- **Sinh viên đã sửa:**
  - Rà soát điều kiện thanh toán, quyền sở hữu đơn, thời hạn giữ chỗ và trạng thái booking trước khi cho phép trả tiền hoặc hoàn tiền.
  - Điều chỉnh thứ tự khóa và phạm vi transaction khi xác nhận thanh toán, hủy booking và tạo refund để tránh sai lệch khi có thao tác đồng thời.
  - Kiểm tra và bổ sung xử lý yêu cầu xác nhận thanh toán lặp, callback trùng, giao dịch terminal và trường hợp thanh toán muộn.
  - Rà soát luồng nạp/rút ví, đối soát giao dịch và quyền duyệt payout của Admin; bổ sung thông báo lỗi rõ ràng khi thiếu cấu hình hoặc giao dịch không hợp lệ.
  - Rà soát hồ sơ người chơi: điều kiện cập nhật, kiểm tra ảnh tải lên, trạng thái thiếu dữ liệu đánh giá và việc đồng bộ tên/avatar với header.
  - Rà soát quyền quản lý cơ sở/sân, điều kiện hủy booking của chủ sân, trạng thái hoàn tiền và nội dung thông báo gửi người chơi.
  - Kiểm tra giao diện, điều chỉnh hiển thị trạng thái và thông báo lỗi trong các luồng thanh toán, hồ sơ và chủ sân.

---

<a id="tuần-10"></a>
## Tuần 10
- **Trạng thái:** Đã duyệt
- **Thời gian nộp:** 14:40 22/11/2026

### Nội dung chính & Công việc đã thực hiện
#### Hoàn thành chức năng Nhắn tin (Messaging)
- Hoàn thiện nhắn tin cá nhân và nhóm: tạo hội thoại, xem danh sách hội thoại, tải lịch sử và gửi/nhận tin nhắn theo thời gian thực qua WebSocket.
- Bổ sung gửi ảnh, tệp đính kèm, reaction trên tin nhắn, trạng thái online, trạng thái đang nhập và số tin chưa đọc.
- Hoàn thiện quản lý thành viên nhóm, rời nhóm và chặn/bỏ chặn người dùng; kiểm tra quyền truy cập lịch sử, gửi tin nhắn và nhận sự kiện realtime theo trạng thái thành viên.
- Kết nối nhóm chat với kèo đã chốt; đồng bộ việc gỡ quyền thành viên chat khi người chơi rút hoặc bị loại khỏi kèo theo điều kiện nghiệp vụ.
- Frontend: hoàn thiện danh sách hội thoại, khung chat, giao diện quản lý nhóm, gửi tệp và danh sách người dùng bị chặn.

#### Triển khai một phần trang Mạng xã hội (Social)
- Xây dựng bảng tin với hai loại nội dung: bài đăng tự do và bài tìm kèo có thông tin thời gian, địa điểm, trình độ và số lượng người tham gia.
- Bổ sung tạo bài, xem chi tiết, hiển thị hình ảnh, reaction và bình luận.
- Kết nối bài tìm kèo với chức năng xin tham gia, gửi lời mời, quản lý thành viên và xem hồ sơ công khai.
- Bổ sung bộ lọc và các trạng thái loading, lỗi, dữ liệu rỗng; tiếp tục hoàn thiện các phần Social và tích hợp còn lại.

#### Hoàn thiện tích hợp Thanh toán, Đặt sân và Chia tiền sân
- Nối luồng nạp/rút ví với SePay ở môi trường test mode; tiếp tục kiểm tra webhook và cập nhật trạng thái giao dịch.
- Hoàn thiện luồng đặt sân bằng số dư ví: kiểm tra lịch trống, thời hạn giữ chỗ, trạng thái booking và số dư trước khi thanh toán.
- Hoàn thiện liên kết hủy booking với refund worker; tiền hoàn được trả về ví, trạng thái hoàn tiền hiển thị trong chi tiết booking và lịch sử giao dịch.
- Bổ sung đặt sân chia đều tiền cho kèo đã chốt: tính phần thanh toán của từng thành viên và kiểm tra số dư trước khi thực hiện.
- Xử lý đặt sân và trừ ví các thành viên trong cùng giao dịch; nếu có người thiếu số dư thì không hoàn tất đặt sân và hiển thị danh sách cần nạp thêm.
- Bổ sung kiểm soát yêu cầu lặp và thao tác đồng thời để hạn chế tạo booking, trừ tiền hoặc hoàn tiền trùng.

#### Hoàn thành Thông báo và chức năng Báo cáo
- Kết nối thông báo với các sự kiện đặt sân, thanh toán, hoàn tiền, ghép trận và các hoạt động liên quan.
- Hoàn thiện danh sách thông báo, trạng thái đã đọc/chưa đọc và điều hướng đến nội dung tương ứng.
- Bổ sung chức năng gửi báo cáo vi phạm đối với các nội dung được hỗ trợ; lưu lý do và bằng chứng phục vụ kiểm duyệt.
- Hoàn thiện giao diện Admin tiếp nhận, xem chi tiết và xử lý báo cáo; kiểm soát quyền xem nội dung và bằng chứng.
- Bổ sung thông báo dành cho Admin khi có báo cáo mới, cơ sở chờ duyệt và các sự kiện vận hành cần xử lý.

#### Hoàn thiện Cấu hình hệ thống và Dashboard Admin
- Hoàn thiện trang cấu hình hệ thống: xem, tìm kiếm, phân nhóm và cập nhật các cấu hình được phép chỉnh sửa.
- Kiểm tra kiểu dữ liệu, giới hạn giá trị và quyền Admin; lưu lịch sử thay đổi gồm giá trị trước/sau và người thực hiện.
- Hoàn thiện Dashboard Admin với các số liệu tổng quan từ backend, bộ lọc thời gian và biểu đồ hỗ trợ theo dõi hoạt động nền tảng.
- Bổ sung giao diện thông báo Admin và liên kết đến các trang xử lý nghiệp vụ liên quan.
- Đồng bộ giao diện các trang quản trị theo hệ thống component và quy tắc hiển thị chung.

#### Xây dựng giao diện cơ bản Quản lý tài chính và Ví chủ sân
- Xây dựng giao diện cơ bản cho Admin theo dõi giao dịch, ví người dùng, nạp tiền, yêu cầu rút và hàng chờ hoàn tiền.
- Bổ sung tổng quan tài chính, theo dõi thu nhập chủ sân, đối soát và xuất báo cáo Excel.
- Kết nối các thao tác tài chính với lịch sử giao dịch và audit để hỗ trợ kiểm tra biến động số dư.
- Hoàn thiện trang ví Court Owner: hiển thị số dư, lịch sử biến động và luồng yêu cầu rút tiền.
- Bổ sung cơ chế tự động cộng thu nhập chủ sân hoặc đưa vào hàng chờ Admin duyệt theo cấu hình hệ thống.

#### Hoàn thiện luồng Admin duyệt cơ sở/sân từ Court Owner
- Hoàn thiện luồng Court Owner gửi yêu cầu thêm cơ sở/sân và đề xuất cập nhật thông tin cần xét duyệt.
- Bổ sung giao diện Admin xem thông tin yêu cầu, duyệt hoặc từ chối kèm lý do.
- Hiển thị trạng thái và lịch sử xét duyệt; hỗ trợ Owner chỉnh sửa, gửi lại khi yêu cầu bị từ chối.
- Kết nối thông báo giữa Owner và Admin để theo dõi yêu cầu mới và kết quả xét duyệt.

### Kết quả
- Hoàn thành chức năng nhắn tin cá nhân/nhóm theo thời gian thực, hỗ trợ ảnh, tệp, reaction, trạng thái online và quản lý thành viên.
- Triển khai được một phần trang mạng xã hội với bảng tin, bài đăng, tương tác và liên kết bài tìm kèo với Matchmaking.
- Kết nối SePay ở môi trường test mode; hoàn thiện luồng thanh toán booking bằng ví và hoàn tiền về ví khi hủy theo chính sách.
- Bổ sung đặt sân chia tiền cho kèo đã chốt, kiểm tra số dư toàn bộ thành viên và bảo đảm tính nhất quán khi đặt sân, trừ ví.
- Hoàn thiện các luồng thông báo, gửi/xử lý báo cáo, cấu hình hệ thống, thông báo vận hành và Dashboard Admin.
- Xây dựng giao diện cơ bản quản lý tài chính; hoàn thiện ví chủ sân và luồng Admin xét duyệt yêu cầu thêm/chỉnh sửa cơ sở, sân.
- Bổ sung kiểm thử cho các luồng tích hợp và trường hợp biên. Social, kiểm chứng thanh toán thực tế và các bước nghiệm thu tài chính tiếp tục được theo dõi ở giai đoạn sau.

### AI hỗ trợ
- **Công cụ / Model:** ChatGPT, Gemini (`gpt 6.1 sol, germini 3.8`)
- **Prompt:** Hoàn thiện chức năng nhắn tin cá nhân và nhóm theo thời gian thực; triển khai một phần trang mạng xã hội gồm bảng tin, bài đăng, reaction, bình luận và liên kết tìm kèo. Kết nối SePay test mode, hoàn thiện thanh toán booking và hoàn tiền vào ví, bổ sung đặt sân chia tiền cho các thành viên. Hoàn thiện thông báo, báo cáo vi phạm, cấu hình hệ thống, thông báo Admin, Dashboard Admin, giao diện cơ bản quản lý tài chính, ví chủ sân và luồng Admin duyệt yêu cầu thêm/chỉnh sửa sân từ Owner. Bổ sung kiểm thử, xử lý trường hợp biên và cập nhật tài liệu trạng thái task.
- **AI tạo ra:**
  - API, service, repository và xử lý WebSocket cho hội thoại, tin nhắn, thành viên nhóm, media và chặn người dùng.
  - Giao diện nhắn tin, bảng tin Social, chi tiết bài đăng, reaction, bình luận và kết nối với Matchmaking.
  - Các phần tích hợp SePay test mode, thanh toán/hoàn tiền qua ví và đặt sân chia tiền.
  - API và giao diện thông báo, báo cáo vi phạm, cấu hình hệ thống và Dashboard Admin.
  - Service, API và giao diện cơ bản quản lý tài chính, đối soát, xuất Excel và ví Court Owner.
  - Giao diện xét duyệt yêu cầu cơ sở/sân, lịch sử duyệt và thông báo kết quả.
  - Các trường hợp kiểm thử cho phân quyền, trạng thái nghiệp vụ, yêu cầu lặp và thao tác đồng thời.
- **Sinh viên đã sửa:**
  - Rà soát quyền đọc/gửi tin nhắn, quản lý thành viên nhóm và nhận sự kiện realtime; kiểm tra hành vi khi rời nhóm, bị loại hoặc chặn người dùng.
  - Điều chỉnh giao diện Social, cách hiển thị bài tìm kèo và các liên kết sang hồ sơ, chi tiết kèo, nhắn tin.
  - Kiểm tra cấu hình SePay test mode, nội dung giao dịch và cập nhật trạng thái từ webhook; phân biệt phạm vi thử nghiệm với triển khai thực tế.
  - Rà soát điều kiện thanh toán, thời hạn giữ chỗ, hủy booking và hoàn tiền; kiểm tra yêu cầu lặp và tình huống thanh toán/hủy đồng thời.
  - Kiểm tra cách chia tiền sân, số dư từng thành viên và khả năng rollback khi một thành viên không đủ tiền.
  - Rà soát nội dung thông báo, liên kết điều hướng, quyền xem bằng chứng báo cáo và điều kiện xử lý của Admin.
  - Kiểm tra validation cấu hình hệ thống, bộ lọc Dashboard, dữ liệu tài chính và lịch sử biến động ví chủ sân.
  - Rà soát luồng gửi duyệt, từ chối, chỉnh sửa và gửi lại yêu cầu cơ sở/sân; điều chỉnh trạng thái, lý do và thông báo trên giao diện.
  - Đối chiếu code với tài liệu, cập nhật tiến độ và phân biệt rõ phần đã hoàn thành, phần giao diện cơ bản và phần còn tiếp tục triển khai.

---

<a id="tuần-11"></a>
## Tuần 11
- **Trạng thái:** Đã duyệt
- **Thời gian nộp:** 15:33 29/11/2026

### Nội dung chính & Công việc đã thực hiện
#### Hoàn thiện chức năng Giải đấu chuyên nghiệp (Tournament)
- Hoàn thiện giải đấu đơn và đôi từ schema đến giao diện: tạo/CRUD, vòng đời (mở, đóng, hủy, hoàn tất), đăng ký đơn có thu phí qua ví, seed – bốc thăm – lưu nhánh đấu, xếp lịch tự động trên sân ảo và chỉnh tay kèm cảnh báo.
- Bổ sung điều hành trận: bắt đầu, nhập điểm theo luật 21 điểm, xử thua, bỏ cuộc, sửa kết quả trong 48 giờ và tự động đưa người thắng vào vòng sau.
- Bổ sung đội đôi: tạo đội, mời/đồng ý/từ chối, link mời có token băm, đội trưởng đăng ký và trả phí; chặn người không đủ điều kiện, đang bị chặn hoặc đã ở đội khác.
- Bổ sung job nền (tự đóng đăng ký, hết hạn lời mời, tự hoàn tất/hủy, nhắc trận trước 30 phút, khóa chat sau 30 ngày), thông báo `TOURNAMENT`, realtime qua WebSocket có polling dự phòng, nhóm chat hệ thống của giải, chia sẻ kết quả lên Social, lịch sử giải trong hồ sơ, điểm trình độ và bảng xếp hạng thành tích đơn/đôi.
- Bổ sung trang công khai cho khách, trang quản trị giải đấu (lọc, hủy kèm hoàn phí, tính lại điểm trình độ) và số liệu phí giải trong Tài chính/Dashboard Admin.

#### Hoàn thiện Xác thực và bảo mật tài khoản
- Chuyển đăng ký sang xác minh email bằng OTP: lưu đăng ký tạm, tạo người dùng và session trong một transaction sau khi xác minh, bắt buộc đặt PIN rút tiền 6 số.
- Bổ sung quên/đặt lại mật khẩu bằng OTP, đổi mật khẩu chủ động phải xác minh OTP, thu hồi toàn bộ session sau khi đặt lại.
- Bổ sung PIN rút tiền có pepper riêng và khóa leo thang (5 lần sai → 15 phút → 1 giờ → 24 giờ), `clientRequestId` chống tạo trùng yêu cầu rút.
- Bổ sung Admin cấp mật khẩu tạm kèm lý do bắt buộc, mật khẩu chỉ hiện một lần, ghi audit và gửi mail; hạ tầng email outbox có retry và idempotency.

#### Hoàn thiện dữ liệu Cơ sở và Sân
- Thay dữ liệu suy diễn bằng dữ liệu có nguồn và kiểm duyệt: nguồn dữ liệu, người xác nhận, thông số mặt sân (loại, hãng, độ dày, tình trạng) có khóa lạc quan và lịch sử thay đổi.
- Bổ sung hồ sơ tiêu chuẩn sân kèm ảnh bằng chứng riêng tư, luồng Admin duyệt/từ chối, tiếp nhận cơ sở nhập mẫu, audit trạng thái cơ sở và thống kê theo dữ liệu thật; bỏ tọa độ và các nhãn BWF không có căn cứ.

#### Hoàn thiện Ví và Tài chính chủ sân
- Bổ sung yêu cầu xóa sân có duyệt (chặn khi còn booking sắp diễn ra), hạn hiệu lực cho yêu cầu nạp/rút ví kèm job quét hết hạn giải phóng tiền giữ đúng một lần.
- Sửa lỗi webhook SePay chiều "out" bị từ chối theo hạn rồi job hoàn tiền gây chi trả hai lần; chuẩn hóa mã giao dịch và so khớp tham chiếu.
- Bổ sung tên/email người dùng vào giao dịch, nạp/rút, hoàn tiền, audit, đối soát và thu nhập chủ sân; làm lại mẫu xuất Excel; chủ sân tự xem/đổi số điện thoại liên hệ.

#### Hoàn thiện luồng yêu cầu hợp tác chủ sân
- Thêm trang công khai `/hop-tac` cho khách gửi yêu cầu trở thành chủ sân, có rate limit và honeypot; Admin xem hàng chờ, ghi chú, đánh dấu đã liên hệ, tạo tài khoản chủ sân (mật khẩu ngẫu nhiên, chủ sân tự đặt lại qua OTP) hoặc từ chối kèm lý do; gửi mail xác nhận/tạo tài khoản/từ chối và thông báo Admin.

#### Bổ sung thông báo chủ sân, Social và Đánh giá
- Thêm thông báo cho chủ sân (booking mới/hủy, payout duyệt/từ chối/đã chuyển, doanh thu cộng/thu hồi, kết quả duyệt cơ sở/sân) với resolver kiểm tra lại quyền sở hữu; sắp xếp thứ tự khóa hàng để tránh deadlock.
- Lọc người bị chặn ở Social, thêm ngữ cảnh trận đấu trong đánh giá, thêm trang và menu thông báo cho chủ sân.

#### Đồng bộ giao diện và chất lượng mã
- Thống nhất toàn bộ dropdown về primitive Radix Select dùng chung; tinh gọn cửa sổ phân trang; đồng bộ chính sách mật khẩu frontend/backend.
- Giảm độ phức tạp theo báo cáo TC2.4: tách hàm/component dài ở booking, refund, finance export, messaging, social, tournaments, ví, admin… giữ nguyên hành vi.

#### Kiểm thử, CI và dữ liệu demo
- Bổ sung bộ unit test độc lập, ngưỡng coverage dòng core ≥70%, test biên và ca tranh chấp đặt sân, đo độ trễ chat, regression bảo mật; lập danh mục 163 test case và truy vết AC; vá dependency có lỗ hổng.
- Dựng GitHub Actions kiểm tra và nightly E2E, bổ sung cấu hình Playwright cô lập, bổ sung bước môi trường khi deploy.
- Thay toàn bộ seed rời rạc bằng một seed demo duy nhất (1 Admin, 4 chủ sân, 40 người chơi, 14 giải ở 7 trạng thái), đi qua service thật và tự kiểm tra sổ ví/đối soát trước khi kết thúc.

### Kết quả
- Hoàn thành phần lớn giải đấu chuyên nghiệp: `TRN-01→07`, `TRN-09→11`, `TRN-14→18` ở trạng thái `DONE`; `TRN-08` (console ban tổ chức) và `TRN-12` (kiểm chứng cuối) còn `IN_PROGRESS`, `TRN-13` (giải phong trào) hoãn có chủ đích.
- Đăng ký, đăng nhập, khôi phục mật khẩu và rút tiền đã có OTP email, PIN rút tiền và chống tạo trùng yêu cầu; Admin cấp mật khẩu tạm có audit.
- Dữ liệu cơ sở/sân chuyển sang mô hình có nguồn, có kiểm duyệt và có lịch sử; luồng duyệt tiêu chuẩn, tiếp nhận cơ sở và yêu cầu xóa sân hoạt động end-to-end.
- Sửa được lỗi nghiêm trọng về chi trả hai lần ở webhook SePay chiều "out"; ví chủ sân có hạn yêu cầu, đối soát và xuất Excel.
- Kiểm thử: backend 1.187/1.187 pass, UI mock 519/519, E2E core 15/15, E2E còn lại 83/83, unit 232/232; 135/154 test case trong phạm vi được tự động hóa (87,66%), 181/184 AC có case (98,37%); độ trễ chat cao nhất 20,33 ms (ngưỡng 2.000 ms).
- CI chạy kiểm tra, coverage và nightly E2E; seed demo một lệnh tái lập được toàn bộ dữ liệu trình diễn.
- Còn lại: hoàn tất kiểm chứng cuối `TRN-08`/`TRN-12`, phần Social và tích hợp còn lại, xác minh SePay trên môi trường thật, chạy UAT và chốt các gate nghiệm thu tài chính.

### AI hỗ trợ
- **Công cụ / Model:** ChatGPT, Gemini, Claude (`gpt 6.1 sol, gemini 3.8, claude opus 5.5`)
- **Prompt:** Triển khai giải đấu chuyên nghiệp (đơn/đôi, bốc thăm, xếp lịch, điều hành trận, realtime, chat nhóm, chia sẻ kết quả, điểm trình độ, bảng xếp hạng, phí giải trong tài chính). Hoàn thiện xác thực: OTP email khi đăng ký, quên/đổi mật khẩu, PIN rút tiền, Admin cấp mật khẩu tạm. Chuẩn hóa dữ liệu cơ sở/sân theo nguồn và kiểm duyệt, bổ sung thông số mặt sân, hồ sơ tiêu chuẩn và tiếp nhận cơ sở. Hoàn thiện ví chủ sân: hạn yêu cầu nạp/rút, xóa sân có duyệt, đối soát, xuất Excel và sửa lỗi webhook SePay. Bổ sung trang yêu cầu hợp tác chủ sân, thông báo chủ sân, lọc chặn ở Social. Đồng bộ component, giảm độ phức tạp theo TC2.4. Bổ sung kiểm thử TC2.5, coverage, CI/nightly và seed demo thống nhất; cập nhật tài liệu trạng thái task.
- **AI tạo ra:** Migration 0033–0044 và schema giải đấu, thông số sân, tiêu chuẩn sân, tiếp nhận cơ sở, yêu cầu xóa sân, hạn yêu cầu ví. API, service, repository, job và WebSocket cho giải đấu, đội đôi, lời mời, điều hành trận, xếp lịch, realtime và chat hệ thống. API và giao diện OTP email, quên/đổi mật khẩu, PIN rút tiền, mật khẩu tạm của Admin, email outbox. Giao diện giải đấu cho người chơi, ban tổ chức, khách và Admin; trang xếp hạng, hồ sơ, chia sẻ kết quả. Giao diện và API thông số mặt sân, hồ sơ tiêu chuẩn, tiếp nhận cơ sở, xóa sân có duyệt, trang hợp tác chủ sân. Trang thông báo và menu chủ sân, bộ lọc chặn ở Social. Bộ unit test độc lập, gate coverage, test tranh chấp, đo độ trễ, Playwright cô lập, workflow CI/nightly, seed demo thống nhất.
- **Sinh viên đã sửa:** Rà soát luồng giải đấu: thứ tự khóa khi hoàn tất/sửa kết quả để tránh deadlock, khôi phục hệ số bảng khi sửa xếp hạng, đánh số vị trí trong bộ lọc trình độ, giữ thu nhập chủ sân đúng loại khi nhóm dữ liệu. Kiểm tra cổng ghi theo cấu hình, quyền hủy của Admin khi giải bị tắt, chat hệ thống không cho thu hồi và người tạo không phải moderator. Rà soát đăng ký đôi: một lời mời chờ, hủy lời mời khi đóng đăng ký/hủy giải, loại người không đủ điều kiện hoặc đã ở đội khác. Kiểm tra lại OTP/PIN: bộ đếm sai PIN commit ngoài transaction rút tiền, reset thu hồi mọi session và xóa lockout, `clientRequestId` giữ khi thử lại. Đối chiếu webhook SePay và job hết hạn để không chi trả hai lần; kiểm tra mã tham chiếu mơ hồ bị từ chối. Rà soát thông số sân: chuẩn hóa độ dày "4.0" và "4", sửa lệch một ngày khi hủy hồ sơ hết hạn, chặn duyệt hồ sơ quá hạn, sửa liên kết thông báo sai trang, không liệt kê sân đã xóa mềm, escape ký tự LIKE ở bộ lọc thành phố. Kiểm tra thông báo chủ sân không lộ email/số điện thoại trong lý do nhập tay, bổ sung thông báo cho nhánh tự cộng thu nhập. Rà soát chính sách mật khẩu frontend/backend và cửa sổ phân trang.

---

<a id="tuần-12"></a>
## Tuần 12
- **Trạng thái:** Đã duyệt
- **Thời gian nộp:** 16:00 06/12/2026

### Nội dung chính & Công việc đã thực hiện
#### Hoàn thiện quản lý cơ sở, ảnh, tiện ích và nội quy
- Bổ sung dữ liệu ảnh cơ sở, tiện ích và nội quy từ schema, migration, API đến giao diện Chủ sân và Admin. Ảnh được lưu qua hạ tầng media riêng tư, có thumbnail và kiểm tra quyền truy cập. Chủ sân gửi bộ ảnh thay thế để Admin duyệt, có thể rút yêu cầu; bộ ảnh đang được duyệt trước đó tiếp tục hiển thị cho đến khi bộ ảnh mới được chấp thuận. Hồ sơ bị từ chối cho phép chọn lại ảnh khi gửi lại.
- Đồng bộ trình xem ảnh dạng trượt ngang tại kết quả tìm sân, chi tiết cơ sở, trang Chủ sân và màn hình duyệt của Admin. Hỗ trợ vuốt trên điện thoại, bàn phím, bộ đếm và lightbox; không quay vòng ảnh, trả focus đúng vị trí khi đóng. Quản lý ảnh ở cấp cơ sở.
- Bổ sung cấu hình Admin cho phép bật/tắt việc thêm hoặc thay đổi ảnh, số ảnh tối thiểu và tối đa (mặc định 3–10, mỗi giá trị trong khoảng 1–10). Đồng bộ giới hạn và validation giữa frontend/backend, lưu lịch sử cấu hình, xử lý trạng thái tải/lỗi và cập nhật lại cấu hình. Khi tắt chức năng, cho phép tạo cơ sở không ảnh nhưng vẫn giữ quyền xem ảnh hiện có và xử lý hồ sơ đã gửi.

#### Cải thiện tìm sân, chi tiết cơ sở và đặt sân nhanh
- Thiết kế lại trang tìm sân với bộ lọc tiện ích, sắp xếp theo giá/tên, chuyển lưới/danh sách và thẻ cơ sở có ảnh, giá, tiện ích, số sân trống trong khung giờ. Bấm thẻ mở trang chi tiết; nút Đặt sân mở khu vực đặt nhanh.
- Trang chi tiết bổ sung gallery, lightbox, hotline, tiện ích, nội quy, vị trí Google Maps, giờ hoạt động, khoảng giá, thông số mặt sân và trạng thái sân theo ngày. Bổ sung API lịch trống của toàn bộ sân trong một cơ sở, không trả danh tính người đặt. Sửa truy vấn tính giá từng sân bị tham chiếu sai cột.
- Kết nối chọn sân và khung giờ tại cơ sở vào checkout hiện có, giữ ngữ cảnh tìm kiếm và kèo ghép trận; hỗ trợ đặt nhanh trên điện thoại. Hiển thị lỗi tải lịch riêng, tránh hiểu nhầm thành hết chỗ.

#### Bổ sung lịch sân dạng timeline cho Người chơi và Chủ sân
- Xây dựng thành phần timeline dùng chung với trục thời gian theo phút, thu phóng, vạch giờ hiện tại và cuộn đến vị trí phù hợp. Người chơi có thể bấm hoặc kéo để chọn, di chuyển và đổi thời lượng khung giờ; hỗ trợ cảm ứng và bàn phím. Ngày, sân, giờ bắt đầu và thời lượng được lưu trên URL để đồng bộ với bảng đặt nhanh.
- Lịch Chủ sân chuyển sang timeline 24 giờ, trả focus về booking sau khi đóng bảng chi tiết. API lịch trống trả thêm bước thời gian đặt sân theo cấu hình hệ thống để giao diện và validation sử dụng thống nhất.

#### Chuẩn hóa địa phương và dữ liệu địa chỉ
- Bổ sung danh mục tỉnh/thành phố, phường/xã, API tra cứu, migration, validation và công cụ kiểm tra dữ liệu. Thay các ô nhập địa phương tự do bằng lựa chọn từ danh mục trong form và bộ lọc liên quan đến sân, cơ sở, hợp tác và tìm người chơi.
- Đồng bộ dữ liệu seed và fixture theo địa giới mới; sửa lỗi phản hồi lựa chọn tỉnh ghi đè phường vừa chọn. Bổ sung cấu hình bước thời gian và đồng bộ kiểm tra khung giờ giữa đặt sân, lịch Chủ sân và ghép trận.

#### Hoàn thiện Social và tương tác cộng đồng
- Thiết kế lại trang cộng đồng theo bố cục thích ứng, bổ sung thẻ hồ sơ, giải đang mở đăng ký, kèo còn chỗ và bảng xếp hạng đơn từ dữ liệu thật; ẩn các khối không có dữ liệu. Tách bộ lọc bài chia sẻ và kết quả giải đấu.
- Bổ sung thanh sáu cảm xúc mở khi rê chuột hoặc nhấn giữ, hỗ trợ bàn phím; cập nhật ngay nút và bộ đếm, khôi phục khi yêu cầu thất bại. Bổ sung bình luận trực tiếp trên bảng tin, popup xem đầy đủ luồng bình luận và trang chi tiết bài viết gọn hơn.
- Chuyển bảng tin sang tự tải trang tiếp theo khi cuộn, giữ cơ chế phân trang, chống trùng bài và thử lại khi lỗi; bổ sung skeleton theo hình dạng nội dung và hiệu ứng xuất hiện cho từng đợt bài mới.

#### Cải thiện nhắn tin và sửa lỗi đồng bộ
- Thiết kế lại workspace hai cột, tinh gọn header, gom thao tác tạo hội thoại và đưa thông tin/thành viên vào bảng mở theo yêu cầu. Ô soạn gọn hơn, giữ gửi ảnh/tệp, dán, kéo thả, emoji, trả lời, sửa tin và thử lại.
- Trên điện thoại, gom thao tác tin nhắn vào một menu, ẩn thanh điều hướng dưới khi mở phòng và điều chỉnh theo vùng nhìn thấy khi bàn phím mở. Bong bóng chat trên điện thoại dẫn về trang nhắn tin; desktop tiếp tục dùng dock.
- Sửa lỗi mất tin nhắn khi lịch sử, realtime và đồng bộ bù đến đồng thời; cập nhật kiểm thử hồi quy cho nhắn tin và các fixture nightly liên quan.

#### Hoàn thiện giao diện xác thực, OTP và nhận diện chung
- Đồng bộ giao diện đăng nhập, đăng ký, quên mật khẩu và hợp tác Chủ sân; tinh gọn khảo sát trình độ, điều hướng kỹ năng và thanh thao tác trên màn hình nhỏ. Bổ sung ô OTP sáu chữ số dùng chung, hỗ trợ dán và tự điền, hiển thị tiến trình và thông báo lỗi rõ ràng.
- Sửa lỗi thời gian UTC khi truyền tham số ngày vào PostgreSQL trên máy UTC+7, tránh xóa OTP còn hiệu lực và tính sai giới hạn gửi. Gửi lại OTP gia hạn mã từ lần gửi mới nhất; phiên đăng ký có hạn riêng, cho phép gửi lại mã đã hết hạn khi phiên còn hiệu lực và hiển thị hướng xử lý khi phiên kết thúc.
- Điều chỉnh landing page, hiệu ứng chuyển trang, trạng thái tải, thông báo toast, logo cầu lông, favicon và footer dùng chung. Hiệu ứng tôn trọng chế độ giảm chuyển động; chuyển trang giữ trạng thái của các trang con. Dọn CSS, biến và component cũ đã được thay thế; cải thiện responsive cho trang công khai và Admin.

#### Mở rộng dữ liệu demo và ổn định kiểm thử
- Mở rộng dữ liệu demo liên tục đến 31/01/2027: đặt sân, bảo trì, kèo, giải sắp tới, bài viết, bình luận, cảm xúc, hội thoại, báo cáo vi phạm và yêu cầu rút tiền. Bổ sung người chơi nổi bật thứ hai, nâng tổng số người chơi demo lên 41 và thêm yêu cầu hợp tác mẫu. Các bước sinh giao dịch và nghiệp vụ sử dụng service thật.
- Bổ sung ảnh cơ sở theo Google Places place ID và ảnh minh họa khi thiếu; thêm kiểm tra ảnh và tính liên tục dữ liệu. Sửa thời điểm hủy booking demo để thanh toán, hoàn tiền và đảo doanh thu nằm cùng ngày Việt Nam, tránh lệch đối soát theo ngày/tháng.
- Cập nhật test UI, API, E2E thật và fixture cho địa chỉ, ảnh cơ sở, đặt sân, Social, OTP, nhắn tin và Admin; sửa các ca nightly không còn phù hợp giao diện mới. Thêm cấu hình Playwright riêng cho timeline và footer, đồng bộ tài liệu thiết kế và bàn giao.

### Kết quả
- Hoàn thiện luồng ảnh cơ sở giữa Chủ sân, Admin và Người chơi, gồm gửi duyệt thay đổi ảnh và cấu hình giới hạn ảnh toàn hệ thống.
- Tìm sân và đặt sân được tổ chức theo cơ sở, có ảnh, tiện ích, lịch trống và đặt nhanh; bổ sung timeline dùng chung cho Người chơi và Chủ sân.
- Địa chỉ sử dụng danh mục tỉnh/phường thống nhất; sửa lỗi thời gian OTP và đồng bộ tin nhắn.
- Social có bảng tin từ dữ liệu thật, tải tiếp khi cuộn, sáu cảm xúc và bình luận trong bảng tin; nhắn tin được tối ưu cho desktop và điện thoại.
- Theo biên bản kiểm chứng kế hoạch 20: 595 test UI qua; nhóm E2E ngoài `*-ui` ghi nhận 99 ca qua sau chạy lại nhóm liên quan; tournament live 1/1. Lượt backend ghi nhận 1.267 test với lỗi seed đối soát đã biết, và nhóm migration giải đấu 3/3 qua khi chạy riêng.
- Theo biên bản kế hoạch 21: 55/55 test UI và 3/3 E2E nhắn tin thật qua; build và `lint`/`check:ui` qua, còn cảnh báo nền được ghi trong tài liệu.
- Sau các lượt kiểm chứng trên đã có commit sửa dữ liệu đối soát, bổ sung cấu hình ảnh và timeline. Cần chạy lại toàn bộ kiểm thử trên phiên bản cuối để chốt số liệu; không cộng các nhóm test hoặc dùng số liệu báo cáo tuần trước làm kết quả tuần này.

### AI hỗ trợ
- **Công cụ / Model:** ChatGPT, Gemini, Claude (`gpt 6.1 sol, gemini 3.8, claude opus 5.5`)
- **Prompt:** Hoàn thiện quản lý ảnh, tiện ích và nội quy cơ sở cho Chủ sân/Admin; bổ sung duyệt thay đổi ảnh và cấu hình bật/tắt, số ảnh tối thiểu/tối đa. Cải thiện tìm sân, chi tiết cơ sở, đặt nhanh và lịch timeline dùng chung. Chuẩn hóa tỉnh/phường và bước thời gian đặt sân. Hoàn thiện Social với dữ liệu thật, tải tiếp khi cuộn, cảm xúc và bình luận; tối ưu giao diện nhắn tin và sửa lỗi đồng bộ. Đồng bộ giao diện xác thực, landing, footer; sửa hạn OTP và lỗi UTC. Mở rộng seed demo đến 31/01/2027, sửa đối soát dữ liệu mẫu, cập nhật kiểm thử, CI và tài liệu bàn giao.
- **AI tạo ra:** Schema/migration và API ảnh cơ sở, tiện ích, nội quy, duyệt đổi ảnh; API danh mục địa phương và lịch trống; giao diện quản lý ảnh, cấu hình Admin, tìm sân, đặt nhanh, timeline, Social, nhắn tin và xác thực; component dùng chung cho ảnh, OTP, hiệu ứng và footer; dữ liệu seed, fixture, kiểm thử hồi quy và tài liệu.
- **Sinh viên đã sửa:** Kiểm tra quyền truy cập ảnh và luồng duyệt; đồng bộ cấu hình ảnh hai phía, xử lý tắt chức năng và lỗi tải cấu hình; kiểm tra thao tác chuyển ảnh không điều hướng nhầm, focus và responsive; đối chiếu giá sân, lịch trống và khung giờ checkout; kiểm tra lựa chọn tỉnh/phường; rà soát UTC, hạn mã và hạn phiên OTP; kiểm tra không mất tin khi history/realtime/sync đến đồng thời; rà soát khôi phục cảm xúc khi lỗi, chống trùng bài và mốc thời gian đối soát seed.

---

<a id="tuần-13"></a>
## Tuần 13
- **Trạng thái:** Chờ duyệt
- **Thời gian nộp:** 09:56 13/12/2026

### Nội dung chính & Công việc đã thực hiện
#### Deploy: chỉnh sửa CI, hoàn thiện CD và triển khai hệ thống
- Rà soát luồng CI/CD phục vụ triển khai nền tảng SmashPro trên Cloud Server iNET, sử dụng tên miền `smashpro.cloud`. Pipeline kiểm tra migration, build và chạy kiểm thử backend với PostgreSQL; frontend thực hiện lint, kiểm tra giao diện và build trước bước triển khai.
- Luồng CD hiện có chạy sau khi hai job backend và frontend thành công, chỉ triển khai từ nhánh `main` khi push hoặc chạy thủ công. Bản phát hành được build theo đúng commit đã kiểm tra, đóng gói frontend, backend và migration, sau đó chuyển qua SSH để thực thi script triển khai trên máy chủ. Quy trình vận hành bao gồm sao lưu database, tệp tải lên và cấu hình; chạy migration, chuyển release, khởi động dịch vụ và kiểm tra sức khỏe ứng dụng. Dữ liệu lưu bền được tách khỏi bản phát hành để phục vụ cập nhật và khôi phục.
- Trong tuần, bổ sung FFmpeg vào CI và E2E nightly để đáp ứng chức năng xử lý video; cập nhật hướng dẫn runtime, proxy và rollback. Bổ sung hỗ trợ database kiểm thử riêng qua `TEST_DATABASE_URL`, hạn chế ảnh hưởng giữa môi trường kiểm thử và dữ liệu đang sử dụng.
- *Mốc đối chiếu:* CD đã được cấu hình trước tuần báo cáo; thay đổi CI ghi nhận trong tuần thuộc commit `29fdc07e` ngày 12/12. Workflow và hướng dẫn vận hành xác nhận cơ chế triển khai, nhưng chưa đủ để xác nhận một lượt deploy tuần này thành công. Khi chốt nghiệm thu triển khai, cần bổ sung liên kết lượt chạy GitHub Actions, SHA đang chạy và kết quả kiểm tra sau deploy.

#### Thu thập và tổng hợp thực nghiệm người dùng
- Tổng hợp dữ liệu phản hồi trải nghiệm vòng đầu, gồm 14 phiếu thu từ 03–09/12/2026. Các nội dung đánh giá bao phủ tìm sân, đặt sân, tìm và tạo kèo, nhắn tin, giải đấu, quản lý lịch và doanh thu; đồng thời ghi nhận mức hài lòng, thang đo SUS và góp ý mở. Đợt thu thập bắt đầu từ tuần trước và kết thúc trong tuần báo cáo.
- Theo hồ sơ tổng hợp hiện có, SUS trung bình toàn bộ 14 phiếu là 62,14/100; CSAT mức 4–5 đạt 13/14 phiếu, tương đương 92,86%. Đây là số liệu mô tả mẫu thô, chưa phải kết quả của một mẫu đã xác minh đầy đủ: một phiếu chỉ xem demo, một phiếu có lựa chọn mâu thuẫn về hình thức trải nghiệm. Cần đối chiếu tính hợp lệ và tác vụ thực sự được giao trước khi chốt tỷ lệ hoàn thành.
- Phân loại phản hồi thành các nhóm cần ưu tiên: đăng ký nhiều bước và yêu cầu PIN sớm; khó tìm số dư ví; chủ sân chưa thuận tiện khi thêm lịch cho khách; form tuyển người và chọn sân còn phức tạp; thiếu trang quản lý bài viết cá nhân và khả năng đăng video; bộ lọc và thao tác trên điện thoại cần cải thiện.
- Chuẩn bị form sau cải tiến và kế hoạch tái khảo sát với mục tiêu tối thiểu 15 người thuộc nhóm sử dụng thực tế. Kế hoạch có tác vụ, tiêu chí thành công, phiếu quan sát, cách ghi hỗ trợ và bảng tính SUS; yêu cầu ghi nhận URL và phiên bản triển khai cho từng đợt. Đến thời điểm lập báo cáo, vòng sau chưa có kết quả, chưa kết luận mức cải thiện định lượng.

#### Cải tiến đăng ký, ví và đặt sân theo phản hồi
- Chuyển thiết lập PIN rút tiền từ bước đăng ký sang lúc thêm tài khoản ngân hàng đầu tiên, đồng thời bổ sung xác nhận mật khẩu. Hiển thị số dư ví và lối vào các thao tác ví trên thanh tiêu đề để người dùng dễ kiểm tra trước khi đặt sân.
- Bổ sung sửa, xóa và chọn tài khoản ngân hàng mặc định; chặn sửa hoặc xóa tài khoản đang liên quan đến khoản tiền bị giữ cho yêu cầu rút. Bảo toàn thông tin ngân hàng trong lịch sử chi trả.
- Cho phép chủ sân tạo booking hộ người có tài khoản hoặc khách vãng lai bằng thao tác bấm/kéo trên lịch. Người có tài khoản nhận thông báo thanh toán trong thời gian giữ chỗ; booking khách vãng lai được xác nhận theo luồng riêng, không tạo thanh toán hoặc hoàn tiền qua ví. Kiểm tra quyền sở hữu sân, tình trạng trống và giá khi tạo booking.

#### Cải tiến tìm kèo, liên kết lịch sân và mời người chơi
- Làm lại trải nghiệm tuyển người và vòng đời phí tham gia; bổ sung xác nhận rõ ràng trước các thao tác thanh toán qua ví và kiểm tra thay đổi thông tin tuyển người. Đơn giản hóa nhập địa điểm, chọn booking và bộ lọc; bổ sung tìm kiếm, tải thêm lựa chọn lịch đặt và nhập giờ thuận tiện hơn.
- Điều chỉnh bố cục tìm kèo với banner, bộ lọc và thẻ thông tin thích ứng trên điện thoại. Ảnh trên thẻ tuân theo quyền truy cập; trạng thái tải, lỗi, thử lại và focus bàn phím được rà soát.
- Khi liên kết kèo với booking, lấy và khóa ngày, giờ, khu vực theo lịch đã chọn; cho nhập lại khi bỏ liên kết. Gợi ý phí từ tiền sân và số người chia, hiển thị riêng tiền sân đã thanh toán với phí tham gia. Cải thiện tìm kiếm người được mời, bỏ phản hồi cũ, chặn gửi lặp và hỗ trợ thử lại khi lỗi.

#### Bổ sung bộ lọc lịch sử và cải thiện quản trị
- Bổ sung tìm kiếm, lọc địa điểm, khoảng ngày và sắp xếp cho lịch đặt sân; bộ lọc hôm nay sử dụng múi giờ Việt Nam. Trang kèo cá nhân có lọc vai trò, trạng thái, ngày và thứ tự, lưu điều kiện trên URL và hỗ trợ hộp thoại lọc trên điện thoại.
- Chuẩn hóa bộ lọc, thanh công cụ và bảng dữ liệu quản trị; sắp xếp trên máy chủ trước khi phân trang, cập nhật số lượng theo điều kiện đang áp dụng. Cải thiện tra cứu người dùng, xuất Excel giữ bộ lọc và thứ tự, tách kỳ báo cáo tài chính khỏi điều kiện danh sách. Bỏ phản hồi cũ khi đổi điều kiện và chặn thao tác trên dữ liệu cũ khi tải lại thất bại; sửa giao diện hồ sơ người dùng Admin.

#### Hoàn thiện bài viết cá nhân, bình luận và video
- Bổ sung trang *Bài viết của tôi*, lọc theo tác giả và lối vào từ giao diện người chơi để tìm lại, sửa hoặc xóa bài của mình. Bổ sung trả lời bình luận nhiều cấp, sáu loại cảm xúc và thông báo liên quan; Admin có thể cấu hình số bình luận xem trước và trạng thái mở phản hồi.
- Hỗ trợ video riêng tư trong bài viết, tin nhắn và kèo: chọn tệp, xem trước, tạo ảnh đại diện và phát/tua video. Backend kiểm tra định dạng, thời lượng, dung lượng, quyền truy cập nội dung cha; bổ sung cấu hình Admin cho từng khu vực. Giữ khả năng xem video cũ khi tắt tải mới và bảo toàn video làm bằng chứng báo cáo khi cần. Điều chỉnh vùng hiển thị chat khi thay đổi kích thước, zoom hoặc mở bàn phím.

### Kết quả
- Có pipeline CI/CD và quy trình vận hành triển khai; CI/nightly được bổ sung môi trường xử lý video trong tuần. Chưa có bằng chứng lượt deploy tuần này trong nguồn đã đối chiếu để chốt trạng thái vận hành.
- Tổng hợp 14 phản hồi vòng đầu, xác định các vấn đề ưu tiên và liên hệ với thay đổi mã nguồn; đã chuẩn bị kế hoạch và biểu mẫu đo lại sau cải tiến.
- Đã cải tiến luồng đăng ký/PIN, hiển thị ví, đặt sân hộ khách, tìm kèo, liên kết booking, mời người chơi và lọc lịch sử.
- Bổ sung quản lý bài viết cá nhân, tương tác bình luận và video; cải thiện quản trị và tra cứu tài chính.
- Các commit bổ sung kiểm thử API, dữ liệu và giao diện cho chức năng liên quan. Báo cáo này không chạy lại bộ kiểm thử, không sử dụng số lượng test của tuần trước làm kết quả tuần 13.
- Cần xác minh phiên bản thực sự đã triển khai và thu dữ liệu vòng sau trước khi kết luận hiệu quả cải tiến về SUS hoặc tỷ lệ hoàn thành tác vụ.

### AI hỗ trợ
- **Công cụ / Model:** ChatGPT, Gemini (`gpt 6.1 sol, gemini 3.8`)
- **Prompt:** Rà soát và điều chỉnh CI phục vụ triển khai; hoàn thiện CD và quy trình deploy, backup, migration, kiểm tra sức khỏe và rollback. Tổng hợp phản hồi người dùng, xác định vấn đề ưu tiên và chuẩn bị tái khảo sát. Cải tiến đăng ký, PIN, ví, đặt sân hộ khách, tìm kèo, liên kết booking, mời người chơi, bộ lọc lịch sử và quản trị. Bổ sung bài viết cá nhân, trả lời/cảm xúc bình luận, video riêng tư; cập nhật kiểm thử và tài liệu vận hành. Phân biệt kết quả đã có với mục tiêu chưa đo.
- **AI tạo ra:** Workflow CI/CD, cấu hình môi trường và tài liệu deploy; biểu mẫu thu thập phản hồi, kịch bản thực nghiệm và bảng tổng hợp kết quả; schema/migration, API và giao diện cho đặt sân hộ khách, quản lý tài khoản ngân hàng, tìm kèo, liên kết booking và mời người chơi; bộ lọc lịch sử và bảng quản trị; trang bài viết cá nhân, trả lời/cảm xúc bình luận và video riêng tư; kiểm thử hồi quy và tài liệu vận hành cho các chức năng bổ sung.
- **Sinh viên đã sửa:** Rà soát cấu hình CI/CD, điều kiện triển khai, backup và migration; tổ chức thu thập phản hồi, kiểm tra dữ liệu khảo sát và lựa chọn vấn đề ưu tiên cải tiến. Điều chỉnh thời điểm thiết lập PIN, bảo toàn lịch sử ngân hàng, phân biệt thanh toán booking tài khoản/khách vãng lai; kiểm tra xác nhận phí kèo và đồng bộ thông tin booking. Sửa xử lý phản hồi cũ, gửi lời mời lặp và bộ lọc trên điện thoại; kiểm tra quyền truy cập video, giới hạn tải, bảo toàn tệp đính kèm và các tình huống lỗi; đối chiếu kiểm thử với nghiệp vụ thực tế.
