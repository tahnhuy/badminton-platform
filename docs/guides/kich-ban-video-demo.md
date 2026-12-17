# Kịch Bản Quay Video Demo Dự Án SmashPro (Tiểu Luận Chuyên Ngành CNPM)

> **Mục tiêu video:** Trình bày bài toán thực tế của cộng đồng cầu lông, chứng minh giải pháp **SmashPro** giải quyết đúng trọng tâm (Chuẩn hóa trình độ → Tìm đối thủ/vãng lai có cấu trúc → Cộng đồng tách biệt → Giải đấu & Đặt sân real-time → Vận hành Chủ sân & Admin).
> **Thời lượng dự kiến:** ~6 phút 30 giây (co giãn 6–7 phút tùy tốc độ nói).
> **Người báo cáo:** 2 thành viên, mỗi người nói **1 lượt liền mạch** (chỉ chuyển người nói 1 lần ở giữa video):
> - **Lượt 1 — Đặng Ngọc Tài:** Mở đầu → Khảo sát trình độ → Tìm đối thủ (trọng tâm).
> - **Lượt 2 — Nguyễn Nhật Huy:** Social → Giải đấu → Đặt sân & Ví → Chủ sân & Admin → Kết luận.

---

## Bảng Phân Công Báo Cáo

| Lượt | # | Phân cảnh | Thời gian | Người báo cáo | Gắn với phần việc đã làm |
|---|---|---|---|---|---|
| **1** | 1 | Đặt vấn đề & tổng quan hệ thống | 0:00 – 0:40 | **Tài** | Landing, design system, tài liệu PRD |
| **1** | 2 | Khảo sát trình độ (công thức + guardrail) | 0:40 – 1:40 | **Tài** | Catalog 7 bậc, engine chấm điểm, wizard khảo sát |
| **1** | 3 | Tìm đối thủ / Tuyển vãng lai (trọng tâm) | 1:40 – 3:35 | **Tài** | Làm lại luồng tuyển người, vòng đời phí, chọn địa điểm/booking, chat realtime |
| | | *— Chuyển lượt —* | | | |
| **2** | 4 | Trang Social / Cộng đồng | 3:35 – 4:15 | **Huy** | Nền tảng bài viết, feed, thông báo, kiểm duyệt, bình luận nhiều cấp |
| **2** | 5 | Giải đấu | 4:15 – 4:55 | **Huy** | Organizer giải đấu trong dữ liệu demo |
| **2** | 6 | Đặt sân real-time & Ví | 4:55 – 5:35 | **Huy** | Đặt sân, giữ chỗ, ví/ledger, VietQR/SePay |
| **2** | 7 | Chủ sân & Admin + Kết luận | 5:35 – 6:30 | **Huy** | Nghiệp vụ chủ sân, quản trị, dashboard, tài chính Admin |

**Tổng thời lượng nói:** Tài ≈ 3 phút 35 giây · Huy ≈ 2 phút 55 giây.

> **Quy ước quay:** Mỗi người tự điều khiển màn hình trong lượt của mình, nên có thể **quay riêng 2 đoạn rồi ghép lại**. Ở Phân cảnh 3, Tài tự thao tác cả 2 cửa sổ (tài khoản A và B) để thấy thông báo, chat realtime giữa hai bên.

---

## 0. Chuẩn Bị Trước Khi Bấm Máy (Pre-flight Checklist)

### 0.1. Tài khoản demo có sẵn (Mật khẩu chung: `123456`)
Tất cả tài khoản dưới đây đã được seed sẵn trong `backend/src/db/seed/data/people.ts` và đã xác minh email:

| Vai trò trong video | Email | Tên hiển thị | Dùng ở lượt | Ghi chú |
|---|---|---|---|---|
| **Player A (Chủ kèo)** | `chatok111111@gmail.com` | Đặng Ngọc Tài | Lượt 1 | Bậc `AVERAGE` (Trung bình), ví ≥ 2.000.000 đ, có sẵn lịch sử đặt sân, bài viết, chat |
| **Player B (Ứng viên)** | `ng.nhathuy1025@gmail.com` | Nguyễn Nhật Huy | Lượt 1 & 2 | Bậc `AVERAGE_PLUS` (Trung bình khá), ví 3.000.000 đ, Organizer giải đấu |
| **Chủ sân** | `owner1@smashpro.vn` | Chủ sân Phúc Thịnh | Lượt 2 | Quản lý *CLB Cầu Lông Phúc Thịnh Quận 7* (8 sân PVC, sân 8 đang bảo trì) |
| **Admin** | `admin@smashpro.vn` | Quản trị viên | Lượt 2 | Có sẵn hàng đợi duyệt cơ sở, báo cáo vi phạm, tài chính |

### 0.2. Setup trình duyệt & Dữ liệu
- [ ] Khởi động PostgreSQL, Backend và Frontend (`npm run dev`).
- [ ] **Lượt 1 (Tài):**
  - Cửa sổ chưa đăng nhập để quay Landing và form đăng ký.
  - **Cửa sổ A (trái):** Đăng nhập `chatok111111@gmail.com` (Chủ kèo) — dùng để mở kết quả khảo sát và đăng kèo.
  - **Cửa sổ B (phải, Ẩn danh):** Đăng nhập `ng.nhathuy1025@gmail.com` (Ứng viên).
- [ ] **Lượt 2 (Huy):**
  - Dùng lại **Cửa sổ B** (`ng.nhathuy1025@gmail.com`) cho Social, Giải đấu, Đặt sân & Ví.
  - **Cửa sổ C (profile trình duyệt khác):** Tab Chủ sân `owner1@smashpro.vn` và tab Admin `admin@smashpro.vn` (tách profile để không đè cookie phiên).
- [ ] **Quan trọng — Dữ liệu Matchmaking:** Trong `backend/src/db/seed/index.ts`, bảng tìm kèo mặc định **để trống**. Trước khi quay, tạo sẵn 2–3 bài tìm kèo trên UI (hoặc chạy `npx tsx backend/src/scripts/seed-matchmaking-manual.ts` ở môi trường dev) để trang `/matchmaking` và widget **"Kèo đang mở"** trên `/feed` có sẵn dữ liệu.
- [ ] **Dữ liệu Đánh giá sau trận:** Đảm bảo có ít nhất 1 trận/kèo ở trạng thái `COMPLETED` (hoặc dùng `seed-matchmaking-manual.ts`) để quay phần đánh giá ở Phân cảnh 3.
- [ ] Bật chế độ **Do Not Disturb**, zoom trình duyệt **100%–110%** ở độ phân giải từ `1280px` trở lên.

---

# LƯỢT 1 — 🎤 ĐẶNG NGỌC TÀI (0:00 – 3:35)

## 1. Phân Cảnh 1: Đặt Vấn Đề & Tổng Quan Hệ Thống (0:00 – 0:40)

- **Màn hình:** Trang chủ `/` (`LandingPage`) — chưa đăng nhập.
- **Thao tác quay:**
  1. Đứng ở đầu trang `LandingHero`, cuộn chậm xuống `FeaturesSection` và `StepsSection`.
  2. Dừng ở `LevelsSection` (thang 7 bậc trình độ), bấm qua lại 2–3 bậc để thấy mô tả từng bậc.
  3. Bấm **"Khám phá trình độ"** để chuyển sang `/register`.

### Lời thoại
> *"Xin chào thầy/cô và các bạn. Nhóm em gồm 2 thành viên: em là **Đặng Ngọc Tài** và bạn **Nguyễn Nhật Huy**. Hôm nay nhóm em xin demo đồ án tiểu luận chuyên ngành Công nghệ Phần mềm với đề tài **SmashPro — Nền tảng cộng đồng và số hóa hệ sinh thái cầu lông**.*
>
> *Bài toán thực tế nhóm muốn giải quyết là hiện nay người chơi cầu lông khi muốn tìm đối thủ hoặc tuyển người đánh vãng lai đều phải đăng bài lên các group Facebook chung chung. Bài viết rất dễ bị trôi, khó biết người đăng ở khu vực nào, trình độ có phù hợp hay không, và phải lướt tìm thủ công rất mất thời gian.*
>
> *SmashPro tập trung toàn bộ hệ sinh thái cầu lông vào một nền tảng duy nhất, kết nối 3 vai trò: **Người chơi**, **Chủ sân** và **Quản trị viên**. Bước đầu tiên để tìm đúng bạn chơi là chuẩn hóa trình độ ngay từ lúc đăng ký."*

---

## 2. Phân Cảnh 2: Khảo Sát Trình Độ Bằng Công Thức & Guardrail (0:40 – 1:40)

- **Màn hình:** `/register` (`RegisterPage`) → `/register/result` (`RegisterResultPage`).
- **Thao tác quay:**
  1. **Bước 1 (Tiểu sử & thói quen):** Chọn thời gian chơi, số buổi/tuần, mức độ học bài bản (chỉ rõ câu hỏi *"Quay lại sau khi nghỉ"* tự động ẩn nếu chọn `< 6 tháng`).
  2. **Bước 2 (Kỹ thuật):** Lướt nhanh vài kỹ năng trong 9 kỹ năng cơ bản (Giao cầu, Phông cầu, Đập cầu, Bỏ nhỏ...) trên thang 0–3.
  3. **Bước 3 & 4:** Chọn mức độ giữ cầu trong thực chiến, thể lực và thành tích giải đấu.
  4. **Bước 5 (Tài khoản & Xem lại):** Cho thấy khung `AnswerReview` xem lại 4 bước trước khi gửi OTP.
  5. Giải thích nhanh bước nhập OTP 6 số (`/register/verify`), rồi chuyển sang Cửa sổ A (đã đăng nhập `chatok111111@gmail.com`) mở `/register/result`.
  6. Chỉ chuột vào **Biểu đồ Radar 6 tiêu chí**, **Thang 7 bậc**, **Điểm mạnh / Điểm cần cải thiện** và ghi chú **Guardrail**.

### Lời thoại
> *"Thay vì để người chơi tự nhận trình độ theo cảm tính, SmashPro xây dựng bộ khảo sát gồm **16 câu hỏi chia thành 4 bước**: tiểu sử tập luyện, 9 kỹ thuật cơ bản, khả năng thực chiến – thể lực và thành tích giải đấu.*
>
> *Đáp án được chấm điểm ở backend theo **6 nhóm tiêu chí**: Kỹ thuật 40%, Duy trì lượt cầu 20%, Kinh nghiệm 15%, Thể lực 10%, Thành tích 10% và Đào tạo bài bản 5%. Ngoài công thức trọng số, hệ thống còn có **2 lớp Guardrail chặn trần**: nếu người chơi mới tập dưới 6 tháng hoặc có điểm nghẽn về thể lực, khả năng giữ cầu, hệ thống sẽ giới hạn bậc tối đa để tránh chấm vống trình độ.*
>
> *Sau khi xác thực email bằng OTP, người chơi nhận được bậc trình độ trong thang 7 bậc, biểu đồ radar 6 tiêu chí, cùng phân tích điểm mạnh và kỹ năng cần cải thiện. Bậc trình độ này chính là dữ liệu nền để tìm đúng bạn chơi ở tính năng tiếp theo."*

---

## 3. Phân Cảnh 3 (Trọng tâm): Tìm Đối Thủ / Tuyển Vãng Lai Có Cấu Trúc (1:40 – 3:35)

- **Màn hình:** `/matchmaking` (`MatchmakingPage`), `/matchmaking/requests/:requestId`, `/matchmaking/requests/:requestId/fees`, `/messages`.
- **Cách quay:** Màn hình chia đôi — **trái = Chủ kèo A** (`chatok111111@gmail.com`), **phải = Ứng viên B** (`ng.nhathuy1025@gmail.com`). Tài thao tác cả hai.
- **Thao tác quay:**
  1. **Đăng bài tìm người theo form mẫu (Cửa sổ A):**
     - Vào `/matchmaking`, bấm nút tạo bài tuyển người (`RecruitmentComposer`).
     - Điền **form mẫu có cấu trúc**:
       - Địa điểm: Chọn một **lịch đặt sân có sẵn** (hoặc nhập tên sân ngoài + chọn **Tỉnh/Thành phố** và **Phường/Xã**).
       - Thời gian: **Ngày**, **Giờ bắt đầu – Giờ kết thúc**.
       - Đối tượng: **Số người cần tuyển** (ví dụ 2 người) và **Khoảng trình độ** (từ *Trung bình* đến *Khá*).
       - Chi phí: **Cố định** hoặc **Chia theo thực chi**; thu qua **Ví SmashPro** hoặc **Trực tiếp**.
     - Nhập tiêu đề/ghi chú ngắn và bấm **"Đăng tìm người"**.
  2. **Lọc chính xác & Ứng tuyển (Cửa sổ B):**
     - Mở `/matchmaking`, dùng thanh bộ lọc: chọn **Tỉnh/Phường**, **Ngày/Giờ**, tick **Trình độ phù hợp** và **Còn chỗ trống**.
     - Kèo vừa tạo hiện ở đầu danh sách → mở chi tiết → bấm **Ứng tuyển**.
  3. **Duyệt, Chốt kèo & Chat nhóm (Cửa sổ A):**
     - Bấm thông báo (chuông) → mở chi tiết kèo → bấm **Chấp nhận** ứng viên B (lướt qua tab **Mời ứng viên**).
     - Bấm **Chốt kèo** để khóa danh sách.
     - Mở **Nhóm chat kèo** → gửi 1 tin nhắn; Cửa sổ B nhận được ngay lập tức.
  4. **Chia tiền & Đánh giá sau trận:**
     - Mở **Thu chi / Chia tiền kèo** (`/matchmaking/requests/:requestId/fees`): chỉ rõ phần tiền mỗi người, tự thanh toán qua Ví hoặc chủ kèo xác nhận đã thu trực tiếp.
     - Mở 1 trận đã `COMPLETED` → bấm **Đánh giá sau trận** (`RatingModal`): chấm sao **Kỹ năng** (1–5) và **Thái độ** (1–5) kèm nhận xét.

### Lời thoại (kết thúc lượt 1)
> *"Đây là tính năng trọng tâm của đồ án: **Trang Tìm đối thủ**.*
>
> *Thay vì đăng một đoạn text tự do như trên Facebook, người tuyển người tại SmashPro điền theo **form mẫu có cấu trúc**: gắn trực tiếp với sân đã đặt hoặc chọn chính xác Tỉnh/Phường, khung giờ chơi, số lượng cần tuyển, khoảng trình độ từ bậc nào đến bậc nào, cùng cách chia chi phí rõ ràng.*
>
> *Nhờ dữ liệu được chuẩn hóa, người chơi bên phải chỉ cần lọc đúng khu vực, khung giờ rảnh và trình độ của mình. Hệ thống trả về chính xác các kèo còn chỗ trống và phù hợp, không phải đọc từng bài đăng rời rạc.*
>
> *Khi có người ứng tuyển, chủ kèo nhận thông báo ngay, có thể chấp nhận hoặc chủ động mời người chơi phù hợp trình độ. Khi đủ người, chủ kèo **Chốt kèo** và hệ thống mở **Nhóm chat thời gian thực** qua WebSocket để trao đổi trước giờ đánh.*
>
> *Chi phí buổi chơi được quản lý minh bạch: mỗi người thấy rõ phần của mình, tự thanh toán qua ví hoặc chủ kèo xác nhận đã thu tiền mặt. Sau trận, các thành viên **đánh giá kỹ năng và thái độ** của nhau — dữ liệu này được tổng hợp để điều chỉnh bậc trình độ thực tế nếu có chênh lệch ổn định so với kết quả khảo sát ban đầu.*
>
> *Bên cạnh tìm đối thủ, SmashPro còn có cộng đồng, giải đấu, đặt sân và phần vận hành hệ thống. **Phần này xin mời bạn Huy trình bày.**"*

---

# LƯỢT 2 — 🎤 NGUYỄN NHẬT HUY (3:35 – 6:30)

## 4. Phân Cảnh 4: Trang Social — Cộng Đồng Tách Biệt Với Tìm Kèo (3:35 – 4:15)

- **Màn hình:** `/feed` (`FeedPage`) và `/posts/mine` (`MyPostsPage`) — Cửa sổ B.
- **Thao tác quay:**
  1. Giới thiệu bố cục 3 cột của `/feed`:
     - Cột trái: Thẻ hồ sơ kèm bậc trình độ + lối tắt tính năng.
     - Cột giữa: Bộ lọc **Bài chia sẻ** và **Kết quả giải**.
     - Cột phải: Widget **Kèo đang mở** (chỉ vào kèo Tài vừa đăng) và **Top BXH**.
  2. Mở khung tạo bài viết (`PostComposer`), chọn **Bài viết có nền màu** (hoặc đính kèm 1 ảnh), gõ nội dung ngắn rồi bấm **Đăng bài**.
  3. Di chuột vào nút cảm xúc để hiện 6 biểu tượng (`LIKE`, `LOVE`, `HAHA`, `WOW`, `SAD`, `ANGRY`), thả 1 cảm xúc và bình luận thử 1 câu.

### Lời thoại
> *"Cảm ơn Tài. Ngoài tìm kèo, người chơi còn có trang **Cộng đồng** để chia sẻ kinh nghiệm tập luyện, giao lưu, thả cảm xúc và bình luận.*
>
> *Điểm thiết kế quan trọng là **tách bạch bài chia sẻ cộng đồng khỏi bài tìm đối thủ**. Kèo Tài vừa đăng không nằm lẫn trên bảng tin mà chỉ hiện gọn ở widget 'Kèo đang mở' bên phải, nên không bị trôi như trên Facebook. Bảng tin còn có mục **Kết quả giải** — gắn với tính năng giải đấu."*

---

## 5. Phân Cảnh 5: Giải Đấu (4:15 – 4:55)

- **Màn hình:** `/tournaments`, `/tournaments/:id`, `/tournaments/rankings`.
- **Thao tác quay:**
  1. Từ widget **Top BXH** hoặc menu, mở `/tournaments`.
  2. Vào 1 giải đang thi đấu/đã bốc thăm → xem **Nhánh đấu (Bracket)** và lịch thi đấu.
  3. Mở `/tournaments/rankings` xem **Bảng xếp hạng**.

### Lời thoại
> *"SmashPro tích hợp **Giải đấu** hỗ trợ cả nội dung Đơn và Đôi: người chơi có thể tự đứng ra tổ chức giải, người tham gia đóng phí qua ví, hệ thống tự động bốc thăm – xếp lịch thi đấu, cập nhật nhánh đấu thời gian thực và tính điểm phong độ sau giải để lên bảng xếp hạng."*

---

## 6. Phân Cảnh 6: Đặt Sân Real-Time & Ví (4:55 – 5:35)

- **Màn hình:** `/courts`, `/facilities/:facilityId`, `/wallet`.
- **Thao tác quay:**
  1. Vào `/courts`: lọc cơ sở đang trống theo ngày + giờ → bấm *CLB Cầu Lông Phúc Thịnh Quận 7*.
  2. Cuộn xuống **Dải lịch tổng hợp tất cả sân** (`FacilityScheduleStrip`), chọn một ô giờ trống → panel đặt sân → giữ chỗ 10 phút → thanh toán bằng **Ví SmashPro**.
  3. Mở `/wallet`: lướt số dư khả dụng, nạp tiền **VietQR / SePay** và lịch sử giao dịch.

### Lời thoại
> *"Để khép kín hệ sinh thái, SmashPro hỗ trợ **Đặt sân thời gian thực**. Người chơi xem lịch trống của từng sân theo khung giờ, giữ chỗ 10 phút và thanh toán ngay qua **Ví SmashPro** mà không phải chờ chủ sân xác nhận thủ công. Ví hỗ trợ nạp tiền qua VietQR, mọi giao dịch được ghi vào sổ cái để đối soát."*

---

## 7. Phân Cảnh 7: Góc Nhìn Chủ Sân & Admin + Kết Luận (5:35 – 6:30)

- **Màn hình:** `/owner/schedule` (`owner1@smashpro.vn`) và `/admin/dashboard` (`admin@smashpro.vn`) — Cửa sổ C.
- **Thao tác quay:**
  1. Tab Chủ sân: mở `/owner/schedule` — timeline 24 giờ toàn bộ sân, kéo chọn một khoảng trống để tạo lịch cho khách vãng lai hoặc khóa bảo trì.
  2. Tab Admin: mở `/admin/dashboard` — lướt chỉ số tổng quan, hàng đợi **Duyệt cơ sở / Yêu cầu hợp tác** (`/admin/approvals`, `/admin/partnership-requests`) và **Xử lý báo cáo vi phạm** (`/admin/reports`).

### Lời thoại kết
> *"Phân hệ **Chủ sân** giúp theo dõi lịch đặt toàn bộ sân, tạo lịch cho khách vãng lai tại quầy, khóa bảo trì và quản lý doanh thu; phân hệ **Admin** kiểm duyệt cơ sở mới, xử lý báo cáo vi phạm và đối soát tài chính toàn sàn.*
>
> *Tóm lại, SmashPro đã giải quyết bài toán ban đầu: gom đúng tệp người chơi cầu lông về một nơi, chuẩn hóa trình độ bằng công thức, tách bạch cộng đồng và tối ưu hóa việc tìm kèo theo form có cấu trúc. Nhóm em xin cảm ơn thầy/cô và các bạn đã theo dõi phần demo!"*

---

## 8. Mẹo Quay & Hậu Kỳ
- Vì chỉ chuyển người nói 1 lần, có thể **quay 2 đoạn riêng** (Tài: 0:00–3:35, Huy: 3:35–6:30) rồi ghép lại; điểm cắt là câu *"Phần này xin mời bạn Huy trình bày"*. Nếu quay riêng, Huy nên quay **sau** Tài để widget "Kèo đang mở" có sẵn kèo Tài vừa đăng.
- Chèn **tên người nói ở góc dưới** (lower-third) ở đầu mỗi lượt để giảng viên dễ chấm phần của từng thành viên.
- Phân cảnh 3 nên quay liền 1 lượt để thấy rõ thông báo và chat realtime giữa 2 cửa sổ.
- Thao tác chuyển tab hoặc chờ tải trang 2–3 giây có thể cắt gọn khi dựng.
- Ở Phân cảnh 3, **zoom in nhẹ** vào form mẫu và bộ lọc để người xem đọc rõ các trường (Khu vực, Giờ, Trình độ Min–Max).
