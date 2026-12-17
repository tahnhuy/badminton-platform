# Kịch Bản Quay Video Demo Dự Án SmashPro (Tiểu Luận Chuyên Ngành CNPM)

> **Mục tiêu video:** Trình bày bài toán thực tế của cộng đồng cầu lông, chứng minh giải pháp **SmashPro** giải quyết đúng trọng tâm (Chuẩn hóa trình độ → Tìm đối thủ/vãng lai có cấu trúc → Giải đấu → Cộng đồng tách biệt → Đặt sân real-time → Vận hành Chủ sân & Admin).
> **Môi trường demo:** Server production `https://smashpro.cloud` (dữ liệu kèo cũ đã được dọn ngày 17/12/2026, kèo mới tạo theo luồng mới).
> **Thời lượng dự kiến:** ~10 phút 40 giây (Tài ≈ 6 phút 40 giây · Huy ≈ 4 phút).
> **Người báo cáo:** 2 thành viên, mỗi người nói **1 lượt liền mạch** (chỉ chuyển người nói 1 lần ở giữa video):
> - **Lượt 1 — Đặng Ngọc Tài (kết nối người chơi):** Mở đầu → Khảo sát trình độ → Tìm đối thủ (trọng tâm) → Giải đấu.
> - **Lượt 2 — Nguyễn Nhật Huy (cộng đồng, đặt sân & vận hành):** Social → Đặt sân & Ví → Chủ sân → Admin → Kết luận.

---

## Bảng Phân Công Báo Cáo

| Lượt | # | Phân cảnh | Thời gian | Người báo cáo | Gắn với phần việc đã làm |
|---|---|---|---|---|---|
| **1** | 1 | Đặt vấn đề & tổng quan hệ thống | 0:00 – 0:40 | **Tài** | Landing, design system, tài liệu PRD |
| **1** | 2 | Khảo sát trình độ (công thức + guardrail) | 0:40 – 1:40 | **Tài** | Catalog 7 bậc, engine chấm điểm, wizard khảo sát |
| **1** | 3 | Tìm đối thủ / Tuyển vãng lai — full luồng (trọng tâm) | 1:40 – 4:40 | **Tài** | Làm lại luồng tuyển người, vòng đời phí, chọn địa điểm/booking, chat realtime |
| **1** | 4 | Giải đấu — đăng ký đến trao cúp | 4:40 – 6:40 | **Tài** | Thiết kế lại và triển khai toàn bộ giải đấu |
| | | *— Chuyển lượt —* | | | |
| **2** | 5 | Trang Social / Cộng đồng | 6:40 – 7:20 | **Huy** | Nền tảng bài viết, feed, thông báo, kiểm duyệt, bình luận nhiều cấp |
| **2** | 6 | Đặt sân real-time & Ví | 7:20 – 8:00 | **Huy** | Đặt sân, giữ chỗ, ví/ledger, VietQR/SePay |
| **2** | 7 | Phân hệ Chủ sân | 8:00 – 9:10 | **Huy** | Hồ sơ/cơ sở/sân, bảng giá, lịch timeline, bảo trì, đặt hộ khách, ví chủ sân |
| **2** | 8 | Phân hệ Admin + Kết luận | 9:10 – 10:40 | **Huy** | Quản trị người dùng/cơ sở, duyệt hồ sơ, kiểm duyệt, dashboard, tài chính Admin |

> **Quy ước quay:** Mỗi người tự điều khiển màn hình trong lượt của mình, nên có thể **quay riêng 2 đoạn rồi ghép lại**. Ở Phân cảnh 3 và 4, Tài tự thao tác 2 cửa sổ (tài khoản A và B).

---

## 0. Chuẩn Bị Trước Khi Bấm Máy (Pre-flight Checklist)

### 0.1. Tài khoản demo (Mật khẩu chung: `123456`)

| Vai trò trong video | Email | Tên hiển thị | Dùng ở | Ghi chú |
|---|---|---|---|---|
| **Player A (Chủ kèo, Ban tổ chức giải)** | `chatok111111@gmail.com` | Đặng Ngọc Tài | Lượt 1 | Bậc `AVERAGE` (Trung bình) |
| **Player B (Ứng viên, VĐV giải)** | `ng.nhathuy1025@gmail.com` | Nguyễn Nhật Huy | Lượt 1 & 2 | Bậc `AVERAGE_PLUS` (Trung bình khá) · đăng ký suất cuối của giải khi quay |
| **VĐV phụ cho giải đấu** | `player01@smashpro.vn`, `player03@smashpro.vn`, `player05@smashpro.vn` | Nguyễn Văn Nam, Lê Hoàng An, Võ Thu Hà | Phân cảnh 4 | **Đã đăng ký sẵn** giải `#24`; **tránh** `player36`, `player37` (ví rỗng), `player39` (bị khóa) |
| **Chủ sân** | `owner1@smashpro.vn` | Chủ sân Phúc Thịnh | Lượt 2 | Quản lý *CLB Cầu Lông Phúc Thịnh Quận 7* |
| **Admin** | `admin@smashpro.vn` | Quản trị viên | Lượt 2 | Hàng đợi duyệt cơ sở, báo cáo vi phạm, tài chính |

### 0.2. Kiểm tra trên server trước ngày quay
- [ ] Đăng nhập thử tất cả tài khoản trên `https://smashpro.cloud`.
- [ ] **Số dư ví** của B và 3 VĐV phụ ≥ 100.000 đ (B trả phí kèo, VĐV trả lệ phí giải). Thiếu thì nạp trước.
- [ ] A **không có quá 2 kèo đang hoạt động** (giới hạn 3 kèo/người) và không có kèo trùng giờ với các kèo sẽ tạo.
- [ ] **Dữ liệu Admin:** `/admin/approvals`, `/admin/partnership-requests`, `/admin/reports` có ít nhất 1 mục đang chờ.

### 0.3. ⚠️ Ràng buộc thời gian của Tìm kèo (đọc kỹ)
Theo code, luồng kèo có 2 mốc phụ thuộc **giờ thật**, không bấm tay được:
1. **Giờ bắt đầu phải sau thời điểm đăng ít nhất 60 phút** (cấu hình `MATCHMAKING_MIN_LEAD_TIME_MINUTES`, mặc định 60). Đặt sớm hơn sẽ báo lỗi *"Giờ bắt đầu phải sau ít nhất 60 phút kể từ bây giờ"*.
2. **Đánh giá sau trận chỉ mở khi trận ở trạng thái `COMPLETED`**, do hệ thống tự chuyển sau **giờ kết thúc + tối đa 1 phút**. Không có nút "kết thúc trận" thủ công.

→ Vì vậy **không thể quay liền một mạch từ tạo kèo tới đánh giá** trong vài phút. Cách làm: **chuẩn bị sẵn 1 "kèo đã đá xong" từ trước** (mục 0.4), còn lúc quay thì tạo kèo mới live để demo các bước tạo → ứng tuyển → duyệt → chốt → chat → thanh toán, rồi chuyển sang kèo chuẩn bị sẵn để demo đánh giá và nhận tiền.

> *Phương án thay thế (quay 1 mạch):* Admin vào `/admin/configs` → *"Thời gian tối thiểu trước giờ bắt đầu"* đặt về `5`, chờ 60 giây; tạo kèo bắt đầu sau ~8 phút, kéo dài 5 phút; làm hết các bước trong 8 phút đó, chờ ~6 phút rồi đánh giá. **Nhớ trả cấu hình về 60 sau khi quay** vì đây là cấu hình production.

### 0.4. Chuẩn bị "kèo đã đá xong" (✅ đã làm ngày 17/12/2026)
Đã tạo trên server: kèo **"Buổi chơi cùng bạn mới"** của A (15:00–15:01 ngày 17/12, Sân cầu lông UTE, Phường Thủ Đức, 70.000 đ thu qua ví), B đã tham gia, đã chốt — kèo đã chuyển sang hoàn thành. **Chưa bấm đánh giá** (để dành quay ở 3.5).

Cách làm lại nếu cần (ví dụ quay vào ngày khác):
1. **Admin** → `/admin/configs` → *"Thời gian tối thiểu trước giờ bắt đầu"* = `0` → **"Lưu"**, chờ 1 phút.
2. **A** → `/matchmaking` → **"Tìm đồng đội"** → tạo kèo bắt đầu sau **~8–10 phút**, dài **5 phút**, phí cố định thu qua ví → **"Đăng tìm người"**.
3. **B** → mở kèo → **"Xin tham gia"**.
4. **A** → **"Quản lý buổi chơi"** → **"Yêu cầu (1)"** → **"Duyệt yêu cầu"** → **"Chốt buổi chơi"** *(phải xong trước giờ bắt đầu, nếu không kèo tự hết hạn)* → **"Tạo nhóm trò chuyện"** *(trước giờ kết thúc)*.
5. **B** → **"Thanh toán ngay"** → **"Xác nhận thanh toán"**.
6. Qua giờ kết thúc ~1–2 phút → F5 trang kèo → thấy khối **"Đánh giá sau buổi chơi"**.
7. **Admin** trả cấu hình *"Thời gian tối thiểu trước giờ bắt đầu"* về `60` (cấu hình production).

### 0.5. Chuẩn bị giải đấu (✅ đã làm ngày 17/12/2026)
Đã tạo trên server: **"Giải Giao lưu Smashpro"** — `smashpro.cloud/tournaments/24` (quản lý: `/tournaments/24/manage`).
- BTC: A (`chatok`) · Đơn · tối đa **4 VĐV** · lệ phí **20.000 đ** · Mọi trình độ · Địa điểm: Sân cầu lông UTE.
- Mở đăng ký 17/12 15:00 · **Hạn đăng ký 18/12 22:00** · Thi đấu 19/12 08:00 → 20/12 21:00.
- Đã đăng ký sẵn **3/4 VĐV**: `player01@smashpro.vn` (Nguyễn Văn Nam), `player03@smashpro.vn` (Lê Hoàng An), `player05@smashpro.vn` (Võ Thu Hà) — mật khẩu `123456`.
- **Suất thứ 4 để dành cho B (Huy) đăng ký trực tiếp khi quay.**

⚠️ Lưu ý:
- **Phải quay trước 18/12 22:00.** Qua hạn đăng ký, hệ thống tự đóng đăng ký → mất đoạn "Huy đăng ký" và "Đóng đăng ký". Nếu quay muộn hơn: vào Thiết lập gia hạn *Hạn đăng ký* (chỉ được kéo dài) và lùi *Bắt đầu / Kết thúc thi đấu* cho đúng thứ tự.
- **Không bấm "Đóng đăng ký"** trước khi quay.
- Ngày thi đấu 19–20/12 chỉ là **lịch dự kiến**; BTC bấm "Bắt đầu" trận và nhập tỉ số được ngay hôm quay, không cần chờ tới ngày đó.
- Ô *Mở đăng ký* khi tạo giải mới mặc định là **đầu giờ kế tiếp**; phải lùi về trước giờ hiện tại thì VĐV mới đăng ký được.

### 0.6. Setup trình duyệt lúc quay
- **Cửa sổ chưa đăng nhập:** Landing + form đăng ký.
- **Cửa sổ A (trái):** `chatok111111@gmail.com`.
- **Cửa sổ B (phải, Ẩn danh):** `ng.nhathuy1025@gmail.com`.
- **Cửa sổ C (Lượt 2):** tab Chủ sân `owner1@smashpro.vn` và tab Admin `admin@smashpro.vn`.
- ⚠️ **Mỗi tài khoản một cửa sổ riêng, không đăng xuất rồi đăng nhập tài khoản khác trên cùng cửa sổ.** Giao diện hiện chưa xóa bộ nhớ đệm khi đăng xuất, nên trang giải đấu có thể hiện dữ liệu của tài khoản trước (ví dụ "Bạn đã đăng ký" dù chưa đăng ký). Nếu buộc phải đổi tài khoản → **nhấn F5** sau khi đăng nhập.
- Bật **Do Not Disturb**, zoom trình duyệt **100%–110%**, độ phân giải ≥ `1280px`.

---

# LƯỢT 1 — 🎤 ĐẶNG NGỌC TÀI (0:00 – 6:40)

## 1. Phân Cảnh 1: Đặt Vấn Đề & Tổng Quan Hệ Thống (0:00 – 0:40)

- **Màn hình:** Trang chủ `/` (`LandingPage`) — chưa đăng nhập.
- **Thao tác quay:**
  1. Đứng ở đầu trang `LandingHero`, cuộn chậm xuống `FeaturesSection` và `StepsSection`.
  2. Dừng ở `LevelsSection` (thang 7 bậc trình độ), bấm qua lại 2–3 bậc để thấy mô tả từng bậc.
  3. Bấm nút đăng ký / khám phá trình độ để chuyển sang `/register`.

### Lời thoại
> *"Xin chào thầy/cô và các bạn. Nhóm em gồm 2 thành viên: em là **Đặng Ngọc Tài** và bạn **Nguyễn Nhật Huy**. Hôm nay nhóm em xin demo đồ án tiểu luận chuyên ngành Công nghệ Phần mềm với đề tài **SmashPro — Nền tảng cộng đồng và số hóa hệ sinh thái cầu lông**.*
>
> *Bài toán thực tế nhóm muốn giải quyết là hiện nay người chơi cầu lông khi muốn tìm đối thủ hoặc tuyển người đánh vãng lai đều phải đăng bài lên các group Facebook chung chung. Bài viết rất dễ bị trôi, khó biết người đăng ở khu vực nào, trình độ có phù hợp hay không, và phải lướt tìm thủ công rất mất thời gian.*
>
> *SmashPro tập trung toàn bộ hệ sinh thái cầu lông vào một nền tảng duy nhất, kết nối 3 vai trò: **Người chơi**, **Chủ sân** và **Quản trị viên**. Em sẽ trình bày các chức năng kết nối người chơi, sau đó bạn Huy trình bày phần cộng đồng, đặt sân và vận hành hệ thống. Bước đầu tiên để tìm đúng bạn chơi là chuẩn hóa trình độ ngay từ lúc đăng ký."*

---

## 2. Phân Cảnh 2: Khảo Sát Trình Độ Bằng Công Thức & Guardrail (0:40 – 1:40)

- **Màn hình:** `/register` (`RegisterPage`) → `/register/result` (`RegisterResultPage`).
- **Thao tác quay:**
  1. **Bước 1 (Tiểu sử & thói quen):** Chọn thời gian chơi, số buổi/tuần, mức độ học bài bản (chỉ rõ câu hỏi *"Quay lại sau khi nghỉ"* tự động ẩn nếu chọn `< 6 tháng`).
  2. **Bước 2 (Kỹ thuật):** Lướt nhanh vài kỹ năng trong 9 kỹ năng cơ bản (Giao cầu, Phông cầu, Đập cầu, Bỏ nhỏ...) trên thang 0–3.
  3. **Bước 3 & 4:** Chọn mức độ giữ cầu trong thực chiến, thể lực và thành tích giải đấu.
  4. **Bước 5 (Tài khoản & Xem lại):** Cho thấy khung `AnswerReview` xem lại 4 bước trước khi gửi OTP. *(Không cần bấm gửi — tránh tạo tài khoản rác trên server thật.)*
  5. Giải thích nhanh bước nhập OTP 6 số (`/register/verify`), rồi chuyển sang Cửa sổ A mở `/register/result`.
  6. Chỉ chuột vào **Biểu đồ Radar 6 tiêu chí**, **Thang 7 bậc**, **Điểm mạnh / Điểm cần cải thiện** và ghi chú **Guardrail**.

### Lời thoại
> *"Thay vì để người chơi tự nhận trình độ theo cảm tính, SmashPro xây dựng bộ khảo sát gồm **16 câu hỏi chia thành 4 bước**: tiểu sử tập luyện, 9 kỹ thuật cơ bản, khả năng thực chiến – thể lực và thành tích giải đấu.*
>
> *Đáp án được chấm điểm ở backend theo **6 nhóm tiêu chí**: Kỹ thuật 40%, Duy trì lượt cầu 20%, Kinh nghiệm 15%, Thể lực 10%, Thành tích 10% và Đào tạo bài bản 5%. Ngoài công thức trọng số, hệ thống còn có **2 lớp Guardrail chặn trần**: nếu người chơi mới tập dưới 6 tháng hoặc có điểm nghẽn về thể lực, khả năng giữ cầu, hệ thống sẽ giới hạn bậc tối đa để tránh chấm vống trình độ.*
>
> *Sau khi xác thực email bằng OTP, người chơi nhận được bậc trình độ trong thang 7 bậc, biểu đồ radar 6 tiêu chí, cùng phân tích điểm mạnh và kỹ năng cần cải thiện. Bậc trình độ này chính là dữ liệu nền để tìm đúng bạn chơi ở tính năng tiếp theo."*

---

## 3. Phân Cảnh 3 (Trọng tâm): Tìm Đối Thủ — Full Luồng Một Buổi Chơi (1:40 – 4:40)

- **Màn hình:** `/matchmaking`, `/posts/:id` (trang lời hẹn), `/matchmaking/requests/:id` (quản lý buổi chơi), `/matchmaking/requests/:id/fees`, `/messages/:id`.
- **Cách quay:** Màn hình chia đôi — **trái = A** (chủ kèo), **phải = B** (người chơi). Tài thao tác cả hai.
- **Kèo live:** đặt giờ **ngày mai, 19:00 – 21:00** (tránh lỗi "ít nhất 60 phút" và không trùng kèo chuẩn bị sẵn).

### 3.1. A đăng kèo theo form mẫu (1:40 – 2:30) — Cửa sổ A
1. Vào `/matchmaking` → bấm **"Tìm đồng đội"** → hộp thoại **"Hẹn một buổi chơi"**.
2. Phần **"Chơi khi nào, ở đâu?"**:
   - Chỉ vào nút **"Chọn sân đã đặt trên hệ thống"** (nói: nếu đã đặt sân trên SmashPro thì chọn ở đây, ngày giờ và khu vực tự điền và khóa lại). Lần này nhập tay **"Tên sân hoặc địa chỉ"**: *CLB Cầu Lông Phúc Thịnh Quận 7*.
   - **Ngày chơi:** ngày mai · **Bắt đầu:** 19:00 · **Kết thúc:** 21:00.
   - **Tỉnh / thành phố:** TP. Hồ Chí Minh · **Phường / xã:** chọn 1 phường.
3. Phần **"Bạn muốn tìm thêm ai?"**: **Số người cần tuyển thêm** = 2 · **Từ trình độ** *Trung bình* → **Đến trình độ** *Trung bình khá*.
4. Phần **"Chi phí buổi chơi"**: **"Đã có mức phí mỗi người"** = 50.000 · **"Thu qua ví (người chơi tự thanh toán)"**. *(Chỉ chuột qua lựa chọn "Chia theo chi phí thực tế sau buổi" để giới thiệu.)*
5. Phần **"Lời nhắn & hình ảnh"**: Tên buổi chơi *"Giao lưu tối mai – cần 2 bạn TB/TB khá"*.
6. Bấm **"Đăng tìm người"** → hệ thống chuyển tới trang lời hẹn vừa đăng.

### 3.2. B tìm và xin tham gia (2:30 – 3:00) — Cửa sổ B
1. Vào `/matchmaking` → chọn khu vực **TP. Hồ Chí Minh**, **Trình độ**; mở **"Ngày giờ"** → chọn ngày mai, khung **18:00 – 22:00**, giữ tick **"Chỉ kèo còn chỗ"** → **"Áp dụng"**.
2. Kèo của A hiện trong danh sách (sắp xếp **"Sắp diễn ra"**) → **"Xem lời hẹn"** → **"Xin tham gia"**.
3. Chỉ dòng trạng thái: *"Đã gửi yêu cầu. Bạn chưa giữ chỗ cho đến khi chủ kèo duyệt."*

### 3.3. A duyệt, mời thêm, chốt kèo và mở nhóm chat (3:00 – 3:50) — Cửa sổ A
1. Bấm **chuông thông báo** → *"Yêu cầu tham gia kèo"* → vào **"Quản lý buổi chơi"**.
2. Tab **"Yêu cầu (1)"** → **"Duyệt yêu cầu"** → **"Xác nhận"**. B chuyển sang tab **"Đã nhận"**.
3. Bấm **"Mời bạn chơi"** → hộp thoại **"Mời thêm bạn chơi"**: chỉ danh sách gợi ý theo khoảng trình độ, ô **"Hiện cả người ngoài khoảng trình độ"** → chọn 1 người → **"Gửi lời mời"** (tab **"Mời (1)"** hiện lời mời chờ).
4. Bấm **"Chốt buổi chơi"** → *"Chốt danh sách người chơi?"* → **"Xác nhận"**.
5. Bấm **"Tạo nhóm trò chuyện"** → chuyển sang `/messages` nhóm *"Nhóm kèo #..."* → gửi *"Tối mai 19h gặp nhau ở sân nhé!"*.
6. Cửa sổ B: thông báo *"Kèo đã chốt danh sách"* → **"Mở nhóm trò chuyện"** → tin nhắn hiện ngay → B trả lời *"Ok anh!"*.

### 3.4. B thanh toán phí qua ví (3:50 – 4:10) — Cửa sổ B
1. Trên trang kèo, khối **"Thanh toán của bạn"** hiện 50.000 đ → **"Thanh toán ngay"** → **"Xác nhận thanh toán"** → *"Thanh toán thành công."*
2. Cửa sổ A: **"Xem chi phí"** → trang **"Chi phí buổi chơi"**: B đã trả qua ví. Chỉ nút **"Xác nhận đã thu trực tiếp"** (dùng khi người chơi trả tiền mặt).

### 3.5. Sau buổi chơi: đánh giá & nhận tiền (4:10 – 4:40) — dùng **kèo chuẩn bị sẵn** (mục 0.4)
1. Cửa sổ A: **"Kèo của tôi"** → mở *"Buổi chơi cùng bạn mới"* (kèo chuẩn bị sẵn, đã qua giờ kết thúc) → khối **"Đánh giá sau buổi chơi"** → **"Đánh giá người chơi"**.
2. Hộp thoại **"Đánh giá người chơi sau trận"**: chấm **Kỹ năng** 4 sao, **Thái độ** 5 sao, **Nhận xét**: *"Đánh ổn, đúng giờ"* → **"Gửi đánh giá (1 người)"**.
3. **"Xem chi phí"** → **"Nhận tiền về ví"** (tiền B đã trả được chuyển về ví chủ kèo sau buổi).

### Lời thoại
> *"Đây là tính năng trọng tâm của đồ án: **Trang Tìm đối thủ**. Em sẽ đi hết vòng đời của một buổi chơi.*
>
> *Thay vì đăng một đoạn text tự do như trên Facebook, chủ kèo điền theo **form mẫu có cấu trúc**: có thể gắn trực tiếp với lịch sân đã đặt trên hệ thống, hoặc nhập sân bên ngoài kèm Tỉnh/Phường; ngày giờ chơi; số người cần tuyển; khoảng trình độ từ bậc nào đến bậc nào; và cách tính phí — mức phí cố định hoặc chia theo chi phí thực tế, thu trực tiếp hoặc qua ví.*
>
> *Bên phải là một người chơi khác. Nhờ dữ liệu được chuẩn hóa, bạn ấy chỉ cần lọc đúng khu vực, ngày giờ rảnh, trình độ và chỉ xem kèo còn chỗ. Kèo vừa đăng hiện ngay, bạn ấy bấm Xin tham gia — lúc này chưa giữ chỗ cho đến khi chủ kèo duyệt.*
>
> *Chủ kèo nhận thông báo ngay, duyệt yêu cầu, và còn có thể **chủ động mời** những người chơi phù hợp khoảng trình độ do hệ thống gợi ý. Khi đủ người, chủ kèo **Chốt buổi chơi**, sau đó tạo **nhóm trò chuyện** — tin nhắn được đồng bộ thời gian thực qua WebSocket.*
>
> *Về chi phí, sau khi chốt danh sách, mỗi người thấy rõ phần của mình và **tự xác nhận thanh toán qua ví** — hệ thống không tự trừ tiền ai; nếu trả tiền mặt thì chủ kèo bấm xác nhận đã thu.*
>
> *Sau giờ chơi, hệ thống tự chuyển buổi chơi sang trạng thái hoàn thành. Đây là một buổi em đã chơi trước đó: các thành viên **đánh giá kỹ năng và thái độ** của nhau, kết quả tổng hợp vào hồ sơ để người khác tham khảo khi ghép kèo; và tiền phí thu qua ví được chuyển về ví chủ kèo."*

---

## 4. Phân Cảnh 4: Giải Đấu — Từ Đăng Ký Đến Trao Cúp (4:40 – 6:40)

- **Màn hình:** `/tournaments`, `/tournaments/new` (giới thiệu form), `/tournaments/24` (trang công khai), `/tournaments/24/manage` (bảng điều hành), `/tournaments/rankings`.
- **Dữ liệu:** dùng giải đã tạo sẵn **"Giải Giao lưu Smashpro"** (mục 0.5) — đang mở đăng ký, **3/4 VĐV**.
- **Vai trò:** A (`chatok`) là **Ban tổ chức** · B (Huy) đăng ký suất cuối → 4 VĐV → 2 trận bán kết + 1 chung kết.

### 4.1. Giới thiệu form tạo giải (4:40 – 5:00) — Cửa sổ A
1. Menu **"Giải đấu"** → **"Tạo giải"** → trang **"Tạo giải đấu"**.
2. Lướt qua các trường: Tên giải, Nội dung (Đơn/Đôi), Số lượng tối đa, Lệ phí, Trình độ tối thiểu/tối đa, Mở đăng ký / Hạn đăng ký / Bắt đầu / Kết thúc, Địa điểm, nhóm **"Xếp lịch thi đấu"** (số sân, thời lượng trận, giờ nghỉ, giờ thi đấu mỗi ngày).
3. **Không bấm "Tạo bản nháp"** → quay lại **"Giải của tôi"** → **"Tôi tổ chức"** → mở **"Giải Giao lưu Smashpro"** (đã tạo sẵn theo đúng form này, đang ở bước *Mở đăng ký*).

### 4.2. Huy đăng ký suất cuối, trả lệ phí qua ví (5:00 – 5:20) — Cửa sổ B
1. F5 rồi mở `smashpro.cloud/tournaments/24` → tab **"Người tham gia"**: đang có 3 VĐV, số lượng **3/4**.
2. Bấm **"Đăng ký · 20.000 đ"** → hộp thoại **"Đăng ký giải"** hiện số dư ví và số dư sau khi trả → **"Xác nhận · 20.000 đ"** → *"Đăng ký thành công — chúc bạn thi đấu tốt!"* → số lượng thành **4/4**.

### 4.3. Đóng đăng ký, bốc thăm, xếp lịch (5:20 – 5:45) — Cửa sổ A
1. Bảng điều hành → tab **"Người tham gia"**: thấy đủ 4 VĐV.
2. Tab **"Thiết lập"** → **"Đóng đăng ký"** → xác nhận (không cần chờ hạn đăng ký). Nút **"Nhóm chat giải"** xuất hiện — hệ thống tự tạo nhóm chat gồm BTC và 4 VĐV.
3. Tab **"Hạt giống & bốc thăm"** → **"Dùng gợi ý"** (xếp hạt giống theo trình độ) → **"Lưu hạt giống"** → **"Bốc thăm & xếp lịch"** → **"Bốc thăm"**.
4. Tự chuyển sang tab **"Lịch thi đấu"**: các trận được xếp tự động theo số sân, thời lượng trận và giờ nghỉ (lịch dự kiến ngày 19/12).

### 4.4. Điều hành trận, nhập tỉ số — nhánh đấu cập nhật realtime (5:45 – 6:25) — Cửa sổ A + B
1. Cửa sổ B: trang công khai của giải → tab **"Nhánh đấu"** (để cạnh bên).
2. Cửa sổ A, tab **"Trận đấu"** → Bán kết 1: **"Bắt đầu"** → xác nhận → **"Nhập tỉ số"** → chế độ **"Tỉ số"**: 21-15, 21-18 → **"Lưu kết quả"**. → Cửa sổ B: nhánh đấu cập nhật ngay, người thắng vào chung kết.
3. Bán kết 2 tương tự (có thể minh họa 3 set: 21-19, 18-21, 21-16).
4. **Chung kết:** **"Bắt đầu"** → **"Nhập tỉ số"** → **"Lưu kết quả"**.
   *(Dùng chế độ "Tỉ số", không dùng "Walkover", để trận được tính vào điểm phong độ.)*

### 4.5. Kết thúc giải & bảng xếp hạng (6:25 – 6:40)
1. Tab **"Kết thúc giải"** → banner **Vô địch** → **"Kết thúc giải"** → xác nhận.
2. Mở `/tournaments/rankings` (tab **Đơn**) → các VĐV vừa thi đấu có điểm xếp hạng.
3. *(Nếu kịp)* mở hồ sơ một VĐV → **"Điểm phong độ"** và lịch sử **"Giải đấu"**.

### Lời thoại (kết thúc lượt 1)
> *"Bên cạnh đánh giao lưu, SmashPro cho phép **bất kỳ người chơi nào tự đứng ra tổ chức giải**. Khi tạo giải, ban tổ chức khai báo thể thức, lệ phí, giới hạn trình độ, thời gian đăng ký và các thông số để hệ thống tự xếp lịch như số sân, thời lượng mỗi trận. Giải được lưu nháp, khi sẵn sàng thì mở đăng ký công khai. Em đã tạo sẵn một giải đơn 4 người theo đúng form này, hiện đã có 3 VĐV đăng ký.*
>
> *Người chơi đăng ký và **trả lệ phí trực tiếp bằng ví**, hệ thống hiển thị rõ số dư trước và sau. Khi đủ người, ban tổ chức đóng đăng ký — hệ thống tự tạo **nhóm chat giải** — rồi **bốc thăm theo hạt giống** và **tự động xếp lịch** cho từng trận.*
>
> *Trong lúc thi đấu, ban tổ chức nhập tỉ số theo luật 3 set 21 điểm; người thắng tự động đi tiếp, và **nhánh đấu trên trang công khai cập nhật thời gian thực**. Khi kết thúc giải, hệ thống chuyển lệ phí về ví ban tổ chức, cộng **điểm xếp hạng** cho các VĐV và tính lại **điểm phong độ** dựa trên kết quả thi đấu thực tế.*
>
> *Đó là các chức năng kết nối người chơi. Tiếp theo là cộng đồng, đặt sân và hai phân hệ vận hành Chủ sân, Admin — **phần này xin mời bạn Huy trình bày.**"*

### Phương án dự phòng
Nếu giải tạo sẵn gặp sự cố (quá hạn đăng ký, thao tác nhầm): dùng giải mẫu **"Giải đơn tháng 12 · CLB của Tài"** (A là BTC, đã bốc thăm sẵn) qua **"Giải của tôi" → "Tôi tổ chức" → "Quản lý giải"** để demo từ bước 4.4. Kiểm tra trước trạng thái giải này trên server.

---

# LƯỢT 2 — 🎤 NGUYỄN NHẬT HUY (6:40 – 10:40)

## 5. Phân Cảnh 5: Trang Social — Cộng Đồng Tách Biệt Với Tìm Kèo (6:40 – 7:20)

- **Màn hình:** `/feed` (`FeedPage`) và `/posts/mine` (`MyPostsPage`) — Cửa sổ B.
- **Thao tác quay:**
  1. Giới thiệu bố cục 3 cột của `/feed`:
     - Cột trái: Thẻ hồ sơ kèm bậc trình độ + lối tắt tính năng.
     - Cột giữa: Bộ lọc **Bài chia sẻ** và **Kết quả giải**.
     - Cột phải: Widget **Kèo đang mở** (chỉ vào kèo Tài vừa đăng) và **Top BXH**.
  2. Mở khung tạo bài viết (`PostComposer`), chọn **Bài viết có nền màu** (hoặc đính kèm 1 ảnh), gõ nội dung ngắn rồi bấm **Đăng bài**.
  3. Di chuột vào nút cảm xúc để hiện 6 biểu tượng (`LIKE`, `LOVE`, `HAHA`, `WOW`, `SAD`, `ANGRY`), thả 1 cảm xúc và bình luận thử 1 câu.

### Lời thoại
> *"Cảm ơn Tài. Ngoài tìm kèo và giải đấu, người chơi còn có trang **Cộng đồng** để chia sẻ kinh nghiệm tập luyện, giao lưu, thả cảm xúc và bình luận.*
>
> *Điểm thiết kế quan trọng là **tách bạch bài chia sẻ cộng đồng khỏi bài tìm đối thủ**. Kèo Tài vừa đăng không nằm lẫn trên bảng tin mà chỉ hiện gọn ở widget 'Kèo đang mở' bên phải, nên không bị trôi như trên Facebook. Bảng tin cũng có mục **Kết quả giải** để cộng đồng theo dõi các giải đấu vừa diễn ra."*

---

## 6. Phân Cảnh 6: Đặt Sân Real-Time & Ví (7:20 – 8:00)

- **Màn hình:** `/courts`, `/facilities/:facilityId`, `/wallet` — Cửa sổ B.
- **Thao tác quay:**
  1. Vào `/courts`: lọc cơ sở đang trống theo ngày + giờ → bấm *CLB Cầu Lông Phúc Thịnh Quận 7*.
  2. Cuộn xuống **Dải lịch tổng hợp tất cả sân** (`FacilityScheduleStrip`), chọn một ô giờ trống → panel đặt sân → giữ chỗ 10 phút → thanh toán bằng **Ví SmashPro**.
  3. Mở `/wallet`: lướt số dư khả dụng, nạp tiền **VietQR / SePay** và lịch sử giao dịch.

### Lời thoại
> *"Để khép kín hệ sinh thái, SmashPro hỗ trợ **Đặt sân thời gian thực**. Người chơi xem lịch trống của từng sân theo khung giờ, giữ chỗ 10 phút và thanh toán ngay qua **Ví SmashPro** mà không phải chờ chủ sân xác nhận thủ công. Ví hỗ trợ nạp tiền qua VietQR, mọi giao dịch được ghi vào sổ cái để đối soát. Lượt đặt sân vừa rồi sẽ xuất hiện ngay bên phía chủ sân."*

---

## 7. Phân Cảnh 7: Phân Hệ Chủ Sân (8:00 – 9:10)

- **Màn hình:** `/owner`, `/owner/facilities`, `/owner/pricing`, `/owner/schedule`, `/owner/wallet` — Cửa sổ C, tab `owner1@smashpro.vn`.
- **Thao tác quay:**
  1. **Tổng quan (`/owner`):** Lướt các chỉ số doanh thu, lượt đặt sân, tỷ lệ lấp đầy.
  2. **Cơ sở & sân (`/owner/facilities`):** Mở *CLB Cầu Lông Phúc Thịnh Quận 7* — thông tin cơ sở, danh sách 8 sân, gallery ảnh, tiện ích và nội quy.
  3. **Bảng giá (`/owner/pricing`):** Cho thấy giá theo khung giờ (giờ thường / giờ cao điểm / cuối tuần).
  4. **Lịch timeline (`/owner/schedule`):**
     - Chỉ vào lượt đặt sân Huy vừa tạo ở Phân cảnh 6 đã hiện trên timeline.
     - Kéo chọn một khoảng trống → **đặt hộ khách vãng lai** tại quầy.
     - Chỉ vào sân 8 đang **khóa bảo trì**.
  5. **Ví chủ sân (`/owner/wallet`):** Số dư doanh thu, lịch sử ghi nhận và yêu cầu rút tiền về tài khoản ngân hàng.

### Lời thoại
> *"Tiếp theo là phân hệ **Chủ sân**. Trang tổng quan giúp chủ sân nắm nhanh doanh thu và tình hình đặt sân. Chủ sân tự quản lý thông tin cơ sở, từng sân, hình ảnh, tiện ích và nội quy, cùng **bảng giá linh hoạt theo khung giờ**.*
>
> *Trung tâm của phân hệ là **lịch timeline** toàn bộ sân: lượt đặt online của người chơi hiện ngay tại đây, chủ sân có thể **đặt hộ khách vãng lai** đến trực tiếp tại quầy, hoặc **khóa sân để bảo trì** — nếu có lượt đặt bị ảnh hưởng, hệ thống hủy và hoàn tiền cho người chơi. Tiền đặt sân được ghi vào **ví chủ sân**, chủ sân theo dõi doanh thu và gửi yêu cầu rút tiền về ngân hàng."*

---

## 8. Phân Cảnh 8: Phân Hệ Admin + Kết Luận (9:10 – 10:40)

- **Màn hình:** `/admin/dashboard`, `/admin/approvals`, `/admin/partnership-requests`, `/admin/users`, `/admin/reports`, `/admin/finance` — Cửa sổ C, tab `admin@smashpro.vn`.
- **Thao tác quay:**
  1. **Dashboard (`/admin/dashboard`):** Lướt chỉ số tổng quan toàn hệ thống (người dùng, lượt đặt, doanh thu, các hàng đợi cần xử lý).
  2. **Duyệt cơ sở & Yêu cầu hợp tác (`/admin/approvals`, `/admin/partnership-requests`):** Mở 1 hồ sơ đang chờ → xem chi tiết → bấm duyệt (nhấn mạnh: chủ sân mới gửi yêu cầu qua form hợp tác công khai `/hop-tac`).
  3. **Người dùng (`/admin/users`):** Tìm kiếm, lọc theo vai trò, mở chi tiết 1 tài khoản (khóa/mở khóa, đặt lại mật khẩu).
  4. **Báo cáo vi phạm (`/admin/reports`):** Mở 1 báo cáo kèm bằng chứng → chọn hướng xử lý.
  5. **Tài chính (`/admin/finance`):** Lướt nhanh tổng quan → giao dịch → hoàn tiền → yêu cầu chi trả chủ sân → đối soát.

### Lời thoại kết
> *"Cuối cùng là phân hệ **Quản trị viên**. Dashboard tổng hợp tình hình toàn sàn và các hàng đợi cần xử lý. Admin **kiểm duyệt cơ sở và yêu cầu hợp tác** trước khi sân được hiển thị cho người chơi, **quản lý tài khoản người dùng**, và **xử lý báo cáo vi phạm** kèm bằng chứng để giữ cộng đồng lành mạnh.*
>
> *Về tài chính, Admin theo dõi toàn bộ dòng tiền: giao dịch nạp, thanh toán, hoàn tiền, duyệt chi trả doanh thu cho chủ sân và đối soát với cổng thanh toán, mọi thao tác đều có lịch sử audit.*
>
> *Tóm lại, SmashPro đã giải quyết bài toán ban đầu: gom đúng tệp người chơi cầu lông về một nơi, chuẩn hóa trình độ bằng công thức, tách bạch cộng đồng và tối ưu hóa việc tìm kèo theo form có cấu trúc, đồng thời số hóa vận hành cho chủ sân và quản trị viên. Nhóm em xin cảm ơn thầy/cô và các bạn đã theo dõi phần demo!"*

---

## 9. Mẹo Quay & Hậu Kỳ
- Vì chỉ chuyển người nói 1 lần, có thể **quay 2 đoạn riêng** (Tài: 0:00–6:40, Huy: 6:40–10:40) rồi ghép lại; điểm cắt là câu *"Phần này xin mời bạn Huy trình bày"*.
- Chèn **tên người nói ở góc dưới** (lower-third) ở đầu mỗi lượt để giảng viên dễ chấm phần của từng thành viên.
- Phân cảnh 3 nên quay liền 1 lượt để thấy rõ thông báo và chat realtime giữa 2 cửa sổ; Phân cảnh 4.4 nhập 3 trận liên tiếp có thể tua nhanh trận thứ 2 khi dựng.
- Phân cảnh 6 → 7 nên quay liền để lượt đặt sân vừa tạo hiện ngay trên timeline của chủ sân.
- Phân cảnh 8 có nhiều trang: mỗi trang chỉ dừng 10–15 giây, ưu tiên thao tác **duyệt 1 hồ sơ** và **xử lý 1 báo cáo** thay vì lướt hết danh sách.
- Thao tác chuyển tab hoặc chờ tải trang 2–3 giây có thể cắt gọn khi dựng.
- Ở Phân cảnh 3, **zoom in nhẹ** vào form mẫu và bộ lọc để người xem đọc rõ các trường (Khu vực, Giờ, Trình độ Min–Max).
