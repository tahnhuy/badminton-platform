# Kịch Bản Quay Video Demo Dự Án SmashPro (Tiểu Luận Chuyên Ngành CNPM)

> **Mục tiêu video:** Trình bày bài toán thực tế của cộng đồng cầu lông, chứng minh giải pháp **SmashPro** giải quyết đúng trọng tâm (Chuẩn hóa trình độ → Cộng đồng tách biệt → Tìm đối thủ/vãng lai có cấu trúc → Đặt sân real-time & Giải đấu → Vận hành Chủ sân & Admin).
> **Thời lượng dự kiến:** ~6 phút (có thể co giãn 5–7 phút tùy tốc độ nói).

---

## 0. Chuẩn Bị Trước Khi Bấm Máy (Pre-flight Checklist)

### 0.1. Tài khoản demo có sẵn (Mật khẩu chung: `123456`)
Tất cả tài khoản dưới đây đã được seed sẵn trong `backend/src/db/seed/data/people.ts` và đã xác minh email:

| Vai trò trong video | Email | Tên hiển thị | Ghi chú |
|---|---|---|---|
| **Player A (Chủ kèo / Chính)** | `chatok111111@gmail.com` | Đặng Ngọc Tài | Bậc `AVERAGE` (Trung bình), ví ≥ 2.000.000 đ, có sẵn lịch sử đặt sân, bài viết, chat |
| **Player B (Ứng viên / Đồng đội)** | `ng.nhathuy1025@gmail.com` | Nguyễn Nhật Huy | Bậc `AVERAGE_PLUS` (Trung bình khá), ví 3.000.000 đ, Organizer giải đấu |
| **Chủ sân** | `owner1@smashpro.vn` | Chủ sân Phúc Thịnh | Quản lý *CLB Cầu Lông Phúc Thịnh Quận 7* (8 sân PVC, sân 8 đang bảo trì) |
| **Admin** | `admin@smashpro.vn` | Quản trị viên | Có sẵn hàng đợi duyệt cơ sở, báo cáo vi phạm, tài chính |

### 0.2. Setup trình duyệt & Dữ liệu
- [ ] Khởi động PostgreSQL, Backend và Frontend (`npm run dev`).
- [ ] Mở sẵn **2 cửa sổ trình duyệt** cạnh nhau (hoặc 1 cửa sổ thường + 1 cửa sổ Ẩn danh):
  - **Cửa sổ 1 (Chính):** Đăng nhập `chatok111111@gmail.com`.
  - **Cửa sổ 2 (Ẩn danh):** Đăng nhập `ng.nhathuy1025@gmail.com`.
  - **Cửa sổ 3 (hoặc tab riêng cho Landing/Register):** Chưa đăng nhập để quay Phân cảnh 1 & 2.
- [ ] **Quan trọng — Dữ liệu Matchmaking:** Trong `backend/src/db/seed/index.ts`, bảng tìm kèo mặc định **để trống**. Trước khi quay, hãy tạo sẵn 2–3 bài tìm kèo trên UI (hoặc chạy `npx tsx backend/src/scripts/seed-matchmaking-manual.ts` ở môi trường dev) để trang `/matchmaking` và widget **"Kèo đang mở"** trên `/feed` có sẵn dữ liệu.
- [ ] **Dữ liệu Đánh giá sau trận:** Đảm bảo có sẵn ít nhất 1 trận/kèo ở trạng thái `COMPLETED` (hoặc dùng `seed-matchmaking-manual.ts`) để quay phần đánh giá kỹ năng & thái độ ở Phân cảnh 4.
- [ ] Bật chế độ **Do Not Disturb** trên máy tính, zoom trình duyệt **100%–110%** ở độ phân giải từ `1280px` trở lên.

---

## 1. Phân Cảnh 1: Đặt Vấn Đề & Tổng Quan Hệ Thống (0:00 – 0:45)

- **Màn hình:** Trang chủ `/` (`LandingPage`) — chưa đăng nhập.
- **Thao tác quay:**
  1. Đứng ở đầu trang `LandingHero`, sau đó cuộn chậm xuống `FeaturesSection` và `StepsSection`.
  2. Dừng lại ở `LevelsSection` (thang 7 bậc trình độ), bấm qua lại 2–3 bậc để thấy mô tả từng bậc cập nhật tương tác.
  3. Bấm nút **"Khám phá trình độ"** để chuyển sang `/register`.

### Lời thoại gợi ý
> *"Xin chào thầy/cô và các bạn. Hôm nay em xin demo đồ án tiểu luận chuyên ngành Công nghệ Phần mềm với đề tài **SmashPro — Nền tảng cộng đồng và số hóa hệ sinh thái cầu lông**.*
>
> *Bài toán thực tế mà nhóm/em muốn giải quyết là hiện nay người chơi cầu lông khi muốn tìm đối thủ hoặc tuyển người đánh vãng lai đều phải đăng bài lên các group Facebook chung chung. Cách làm này gặp nhiều trở ngại: bài viết rất dễ bị trôi, khó biết người đăng ở khu vực nào, trình độ có phù hợp với mình hay không, và phải lướt tìm thủ công rất mất thời gian.*
>
> *Với SmashPro, toàn bộ hệ sinh thái cầu lông được tập trung vào một nền tảng duy nhất kết nối 3 vai trò: **Người chơi**, **Chủ sân** và **Quản trị viên**. Và bước đầu tiên để giải quyết bài toán tìm đúng bạn chơi là chuẩn hóa trình độ ngay từ lúc người dùng đăng ký."*

---

## 2. Phân Cảnh 2: Khảo Sát Trình Độ Bằng Công Thức & Guardrail (0:45 – 1:45)

- **Màn hình:** `/register` (`RegisterPage`) → `/register/result` (`RegisterResultPage`).
- **Thao tác quay:**
  1. Tại **Bước 1 (Tiểu sử & thói quen):** Chọn thời gian chơi, số buổi/tuần, mức độ học bài bản (chỉ rõ câu hỏi thứ 4 *"Quay lại sau khi nghỉ"* tự động ẩn nếu chọn `< 6 tháng`).
  2. Tại **Bước 2 (Kỹ thuật):** Lướt nhanh qua vài kỹ năng trong 9 kỹ năng cơ bản (Giao cầu, Phông cầu, Đập cầu, Bỏ nhỏ...) trên thang điểm 0–3.
  3. Tại **Bước 3 & 4:** Chọn mức độ giữ cầu trong thực chiến, thể lực và thành tích giải đấu.
  4. Tại **Bước 5 (Tài khoản & Xem lại):** Cho thấy khung `AnswerReview` xem lại toàn bộ 4 bước trước khi gửi OTP.
  5. *(Mẹo tiết kiệm thời gian quay OTP)*: Giải thích nhanh bước nhập OTP 6 số (`/register/verify`), sau đó chuyển sang tab đã đăng nhập sẵn tài khoản `chatok111111@gmail.com` và mở `/register/result` để xem màn hình kết quả khảo sát.
  6. Chỉ chuột vào **Biểu đồ Radar 6 tiêu chí**, **Thang 7 bậc**, **Điểm mạnh / Điểm cần cải thiện** và ghi chú **Guardrail**.

### Lời thoại gợi ý
> *"Thay vì để người chơi tự nhận trình độ theo cảm tính, SmashPro xây dựng bộ khảo sát gồm **16 câu hỏi chia thành 4 bước**: tiểu sử tập luyện, 9 kỹ thuật cơ bản, khả năng thực chiến – thể lực và thành tích giải đấu.*
>
> *Toàn bộ đáp án được chấm điểm ở phía backend dựa trên **6 nhóm tiêu chí** (`K` - Kỹ thuật 40%, `R` - Duy trì lượt cầu 20%, `X` - Kinh nghiệm 15%, `P` - Thể lực 10%, `A` - Thành tích 10% và `T` - Đào tạo bài bản 5%). Ngoài công thức trọng số, hệ thống còn áp dụng **2 lớp Guardrail chặn trần**: nếu người chơi mới tập dưới 6 tháng hoặc có điểm nghẽn về thể lực/khả năng giữ cầu, hệ thống sẽ tự động giới hạn bậc tối đa để tránh tình trạng chấm vống trình độ.*
>
> *Sau khi xác thực email bằng OTP, người chơi nhận được kết quả trực quan gồm bậc trình độ trong thang 7 bậc, biểu đồ radar 6 tiêu chí, cùng phân tích điểm mạnh và kỹ năng cần cải thiện."*

---

## 3. Phân Cảnh 3: Trang Social — Cộng Đồng Tách Biệt Với Tìm Kèo (1:45 – 2:30)

- **Màn hình:** `/feed` (`FeedPage`) và `/posts/mine` (`MyPostsPage`).
- **Thao tác quay:**
  1. Ở cửa sổ đã đăng nhập `chatok111111@gmail.com`, giới thiệu bố cục 3 cột của `/feed`:
     - Cột trái: Thẻ hồ sơ cá nhân kèm bậc trình độ + lối tắt tính năng.
     - Cột giữa: Bộ lọc **Bài chia sẻ** và **Kết quả giải**.
     - Cột phải: Widget **Kèo đang mở** và **Top BXH**.
  2. Bấm mở khung tạo bài viết (`PostComposer`), chọn **Bài viết có nền màu** (hoặc đính kèm 1 ảnh cầu lông), gõ nội dung ngắn rồi bấm **Đăng bài**.
  3. Di chuột vào nút cảm xúc để hiện 6 biểu tượng cảm xúc (`LIKE`, `LOVE`, `HAHA`, `WOW`, `SAD`, `ANGRY`), thả 1 cảm xúc và bình luận thử 1 câu (hoặc trả lời bình luận có sẵn).

### Lời thoại gợi ý
> *"Sau khi đăng nhập, người chơi vào trang **Cộng đồng (`/feed`)**. Đây là không gian để mọi người chia sẻ kinh nghiệm tập luyện, giao lưu, thả cảm xúc và khoe thành tích giải đấu.*
>
> *Một điểm thiết kế quan trọng của SmashPro là **tách bạch hoàn toàn bài chia sẻ cộng đồng khỏi bài tìm đối thủ**. Các bài tìm kèo không nằm lẫn trên bảng tin chính này mà chỉ hiển thị gọn ở widget 'Kèo đang mở' bên phải và có một trang chuyên biệt riêng. Nhờ vậy, thông tin tìm người chơi không bị trôi bởi các bài thảo luận thông thường như trên Facebook."*

---

## 4. Phân Cảnh 4 (Trọng tâm): Trang Tìm Đối Thủ / Tuyển Vãng Lai Có Cấu Trúc (2:30 – 4:30)

- **Màn hình:** `/matchmaking` (`MatchmakingPage`), `/matchmaking/requests/:requestId`, `/matchmaking/requests/:requestId/fees`, `/messages`.
- **Thao tác quay:**
  1. **Bước 1 — Đăng bài tìm người theo Form mẫu (Tài khoản A: `chatok111111@gmail.com`):**
     - Vào `/matchmaking`, bấm nút tạo bài tuyển người (`RecruitmentComposer`).
     - Điền đầy đủ **form mẫu có cấu trúc**:
       - Địa điểm: Chọn một **lịch đặt sân có sẵn** trên hệ thống (hoặc nhập tên sân ngoài + chọn **Tỉnh/Thành phố** và **Phường/Xã**).
       - Thời gian: Chọn **Ngày**, **Giờ bắt đầu – Giờ kết thúc**.
       - Đối tượng: Nhập **Số người cần tuyển** (ví dụ: 2 người) và **Khoảng trình độ mong muốn** (từ *Trung bình* đến *Khá*).
       - Chi phí: Chọn mô hình **Cố định** hoặc **Chia theo thực chi**, và hình thức thu qua **Ví SmashPro** hoặc **Trực tiếp**.
     - Nhập tiêu đề/ghi chú ngắn và bấm **"Đăng tìm người"**.
  2. **Bước 2 — Lọc chính xác & Ứng tuyển (Chuyển sang Tài khoản B: `ng.nhathuy1025@gmail.com`):**
     - Mở `/matchmaking`, sử dụng thanh bộ lọc: chọn **Tỉnh/Phường**, **Ngày/Giờ**, tick lọc **Trình độ phù hợp** và **Còn chỗ trống**.
     - Kèo vừa tạo hiện ra ngay đầu danh sách. Bấm vào chi tiết kèo → bấm **Ứng tuyển (Apply)**.
  3. **Bước 3 — Duyệt, Mời ứng viên, Chốt kèo & Chat nhóm (Quay lại Tài khoản A):**
     - Bấm vào thông báo (chuông) → mở chi tiết kèo → bấm **Chấp nhận** ứng viên B (có thể lướt qua tab **Mời ứng viên** để cho thấy chủ kèo cũng có thể tìm và mời người chơi đang nằm trong khoảng trình độ yêu cầu).
     - Bấm **Chốt kèo** để khóa danh sách và chuyển sang trạng thái trận đấu.
     - Bấm mở **Nhóm chat kèo** → gửi 1 tin nhắn qua WebSocket realtime (cửa sổ Tài khoản B nhận được ngay lập tức).
  4. **Bước 4 — Chia tiền buổi chơi & Đánh giá sau trận:**
     - Mở trang **Thu chi / Chia tiền kèo** (`/matchmaking/requests/:requestId/fees`): chỉ rõ phần tiền mỗi người (tự thanh toán qua Ví hoặc chủ kèo xác nhận đã thu trực tiếp, không tự động trừ tiền cả nhóm gây bất tiện).
     - Mở 1 trận đã hoàn thành (`COMPLETED`) → bấm **Đánh giá sau trận** (`RatingModal`): chấm sao **Kỹ năng** (1–5) và **Thái độ** (1–5) kèm nhận xét.

### Lời thoại gợi ý
> *"Đây là tính năng trọng tâm của đồ án: **Trang Tìm đối thủ (`/matchmaking`)**.*
>
> *Thay vì đăng một đoạn text tự do như trên Facebook, người tuyển người tại SmashPro phải điền theo **form mẫu có cấu trúc**: gắn trực tiếp với sân đã đặt hoặc chọn chính xác Tỉnh/Phường, khung giờ chơi, số lượng cần tuyển, khoảng trình độ từ bậc nào đến bậc nào, cùng cách chia chi phí rõ ràng.*
>
> *Nhờ dữ liệu được chuẩn hóa, khi một người chơi khác như tài khoản thứ hai ở bên phải muốn tìm kèo, họ chỉ cần lọc đúng khu vực, khung giờ rảnh và trình độ của mình. Hệ thống sẽ lọc chính xác các kèo còn chỗ trống và phù hợp nhất, giúp người chơi không phải mất công đọc từng bài đăng rời rạc.*
>
> *Sau khi ứng tuyển và được chủ kèo chấp nhận, chủ kèo có thể chủ động **Chốt kèo**, mở ngay **Nhóm chat thời gian thực** qua WebSocket để trao đổi trước giờ đánh. Hệ thống cũng hỗ trợ **quản lý thu chi buổi chơi** minh bạch theo phí cố định hoặc chia đều theo thực chi, người chơi tự thanh toán qua ví hoặc trực tiếp. Sau khi trận đấu kết thúc, hai bên có thể **đánh giá kỹ năng và thái độ** của nhau — dữ liệu đánh giá này sẽ được hệ thống tổng hợp để tự động điều chỉnh bậc trình độ thực tế nếu có sự chênh lệch ổn định."*

---

## 5. Phân Cảnh 5: Hệ Sinh Thái Bổ Trợ — Đặt Sân Real-Time, Ví & Giải Đấu (4:30 – 5:20)

- **Màn hình:** `/courts`, `/facilities/:facilityId`, `/wallet`, `/tournaments`, `/tournaments/:id`.
- **Thao tác quay:**
  1. Vào `/courts`: lọc cơ sở đang trống theo ngày + giờ → bấm vào *CLB Cầu Lông Phúc Thịnh Quận 7*.
  2. Trên trang chi tiết cơ sở: cuộn xuống **Dải lịch tổng hợp tất cả sân** (`FacilityScheduleStrip`), bấm chọn một ô giờ trống → mở nhanh panel đặt sân → xác nhận giữ chỗ 10 phút → thanh toán bằng **Ví SmashPro**.
  3. Mở nhanh `/wallet`: lướt qua số dư khả dụng, tính năng nạp tiền **VietQR / SePay** và lịch sử giao dịch sổ cái.
  4. Mở `/tournaments`: vào 1 giải đang thi đấu/đã bốc thăm xem **Nhánh đấu (Bracket)** và mở `/tournaments/rankings` xem **Bảng xếp hạng**.

### Lời thoại gợi ý
> *"Bên cạnh kết nối người chơi, SmashPro hoàn thiện hệ sinh thái khép kín với tính năng **Đặt sân thời gian thực (`/courts`)**. Người chơi xem được lịch trống trực tiếp của từng sân theo khung giờ, giữ chỗ 10 phút và thanh toán ngay qua **Ví nội bộ SmashPro** mà không phải chờ chủ sân xác nhận thủ công.*
>
> *Ngoài ra, hệ thống còn tích hợp **Giải đấu (`/tournaments`)** hỗ trợ cả nội dung Đơn và Đôi, cho phép người chơi tự đứng ra tổ chức giải, tự động bốc thăm – xếp lịch thi đấu, cập nhật nhánh đấu thời gian thực và tính điểm phong độ Elo sau giải."*

---

## 6. Phân Cảnh 6: Góc Nhìn Chủ Sân & Admin + Kết Luận (5:20 – 6:00)

- **Màn hình:** `/owner/schedule` (`owner1@smashpro.vn`) và `/admin/dashboard` (`admin@smashpro.vn`).
- **Thao tác quay:**
  1. Chuyển sang tài khoản Chủ sân (`owner1@smashpro.vn`): mở `/owner/schedule` — cho thấy timeline 24 giờ toàn bộ sân, kéo chọn thử một khoảng trống để tạo lịch cho khách vãng lai hoặc khóa bảo trì sân.
  2. Chuyển sang tài khoản Admin (`admin@smashpro.vn`): mở `/admin/dashboard` — lướt qua các chỉ số tổng quan, hàng đợi **Duyệt cơ sở / Yêu cầu hợp tác** (`/admin/approvals`, `/admin/partnership-requests`) và **Xử lý báo cáo vi phạm** (`/admin/reports`).

### Lời thoại kết
> *"Cuối cùng là phân hệ dành cho **Chủ sân** giúp theo dõi lịch đặt 24/7, tạo lịch cho khách vãng lai tại quầy, khóa bảo trì và quản lý doanh thu; cùng phân hệ **Admin** để kiểm duyệt cơ sở mới, xử lý báo cáo vi phạm và đối soát tài chính toàn sàn.*
>
> *Tóm lại, SmashPro đã giải quyết được bài toán cốt lõi ban đầu: gom đúng tệp người chơi cầu lông về một nơi, chuẩn hóa trình độ bằng công thức, tách bạch cộng đồng và tối ưu hóa việc tìm kèo theo form cấu trúc. Em xin cảm ơn thầy/cô và các bạn đã theo dõi phần demo!"*

---

## 7. Mẹo Hậu Kỳ Khi Quay Video
- Nếu thao tác chuyển tab hoặc chờ tải trang mất 2–3 giây, có thể cắt gọn khi dựng video để nhịp độ luôn liền mạch.
- Ở Phân cảnh 4 (Tìm đối thủ), nên **phóng to nhẹ (zoom in)** vào phần Form mẫu và Bộ lọc để người xem đọc rõ các trường dữ liệu cấu trúc (Khu vực, Giờ, Trình độ Min–Max).
