# Test thủ công Tìm kèo — case 5–10

Bộ dữ liệu local tạo ngày **12/12/2026**, mã `mxk78v9f`. Không sửa logic ứng dụng, không reset DB.
Frontend hiện chạy tại <http://localhost:5173>, backend tại <http://localhost:3000>.
Các hiện tượng bên dưới là dấu hiệu cần kiểm tra, chưa phải kết quả chạy trình duyệt tự động.

## Tài khoản

Mật khẩu chung **`123456`**. Mở cửa sổ thường và cửa sổ ẩn danh để đăng nhập hai tài khoản độc lập; hai tab cùng profile trình duyệt dùng chung phiên đăng nhập.

| Vai trò | Email | Dùng cho |
|---|---|---|
| Chủ phí | `manual-host-mxk78v9f@smashpro.vn` | 6a, 6b, 7 |
| Chủ sửa buổi | `manual-editor-mxk78v9f@smashpro.vn` | 5a, 5b, 5c |
| Thành viên | `manual-member-mxk78v9f@smashpro.vn` | 6b, 7, 8, 10 |
| Chủ phụ | `manual-other-mxk78v9f@smashpro.vn` | 8, chủ của đơn/lời mời ở 10 |

Mỗi tài khoản được nạp 3.000.000đ qua wallet service. Thành viên đã trả 100.000đ và được hoàn 40.000đ ở case 7; số dư sau seed là 2.940.000đ. Chủ sửa buổi đã thanh toán booking 200.000đ. Giữ nguyên cấu hình giới hạn 3 kèo hoạt động/chủ.

## 5a — Thu trước không được nạp đúng và không tắt được

Đăng nhập **Chủ sửa buổi**, mở [kèo 103](http://localhost:5173/matchmaking/requests/103).

1. Mở **Xem chi phí**: thu trước dự kiến là tiền sân 200.000đ, cầu 0đ, khác 0đ, chia 2 người = 100.000đ/người.
2. Quay lại, bấm **Sửa thông tin buổi**.
3. Kiểm tra checkbox thu trước. Dấu hiệu lỗi: không được tích dù dữ liệu đang bật thu trước.
4. Tích checkbox để nạp ước tính, rồi bỏ tích, lưu và mở lại **Xem chi phí**.
5. Dấu hiệu lỗi: thu trước vẫn được bật. Kết quả mong đợi của thao tác tắt là lưu được trạng thái không thu trước.

## 5b — Đổi Phường/Xã dù đang gắn booking

Vẫn dùng **Chủ sửa buổi**, mở [kèo 105](http://localhost:5173/matchmaking/requests/105).

Booking **316**, sân **SB manual-20261211 - sân kiểm thử · SB sân 1**, ngày **19/12/2026, 19:00–21:00**, đã thanh toán 200.000đ. Bộ này dùng booking riêng, không dùng buổi 80 trong ảnh.

1. Bấm **Sửa thông tin buổi**.
2. Kiểm tra ngày/giờ/tỉnh thành/thời lượng bị khóa theo booking.
3. Thử chọn Phường/Xã khác, lưu và tải lại.
4. Dấu hiệu lỗi: vẫn chọn/lưu được khu vực khác trong khi booking không thay đổi. Nếu backend từ chối, ghi nhận riêng lỗi UI cho chọn và kết quả lưu; không ghi nhận là đã lưu thành công.

## 5c — Khu vực kèo và địa chỉ sân ngoài lệch nhau

Vẫn dùng **Chủ sửa buổi**, mở [kèo 104](http://localhost:5173/matchmaking/requests/104).

1. Ghi lại khu vực ban đầu **Phường Thủ Dầu Một** và địa chỉ sân ngoài **123 Test, Phường Thủ Dầu Một**.
2. Mở **Sửa thông tin buổi**, đổi sang phường khác trong TP.HCM và lưu.
3. Tải lại, so sánh khu vực chơi với địa chỉ sân ngoài.
4. Dấu hiệu lỗi: khu vực đã đổi nhưng thông tin sân ngoài vẫn giữ phường cũ. Có thể xem Network → GET `/api/v1/matchmaking-requests/104` để đối chiếu `playArea` với `court.address`.

## 6a — Cho quyết toán khi buổi chưa kết thúc - Không lỗi

Đăng nhập **Chủ phí**, mở [chi phí kèo 99](http://localhost:5173/matchmaking/requests/99/fees). Buổi diễn ra **13/12/2026, 19:00–21:00**, đã chốt và có thành viên chưa trả.

1. Trong bảng thực chi, nhập sân **120000**, cầu **0**, khác **0**, số người **2**.
2. Bấm **Lưu và xem bảng chia**.
3. Dấu hiệu lỗi: nút **Xác nhận quyết toán sau buổi** vẫn xuất hiện và bấm được.
4. Bấm nút: backend phải từ chối vì chưa kết thúc. Ghi lại thông báo và response 409. UI mong đợi không cho xác nhận sớm.

Case này cần test trước **21:00 ngày 13/12/2026**; sau mốc đó phải tạo bộ mới để giữ điều kiện thời gian tương lai.

## 6b — Popup giữ version cũ sau xung đột - Không lỗi

1. Cửa sổ A đăng nhập **Chủ phí**, mở [chi phí kèo 100](http://localhost:5173/matchmaking/requests/100/fees).
2. Tại hàng thành viên, bấm **Xác nhận đã thu trực tiếp**, giữ popup mở và chưa xác nhận.
3. Cửa sổ B đăng nhập **Thành viên**, mở cùng [chi phí kèo 100](http://localhost:5173/matchmaking/requests/100/fees), bấm **Thanh toán bằng ví** và xác nhận trả **100.000đ**.
4. Quay lại A, xác nhận popup cũ: phải gặp lỗi phiên bản 409 để tránh thu trùng.
5. Giữ popup, bấm xác nhận lần nữa. Dấu hiệu lỗi: vẫn gửi version cũ và lặp lỗi 409.
6. Đóng popup, tải lại bảng phí: thành viên đã trả đủ; không còn khoản cần xác nhận thu trực tiếp.

Case này tiêu thụ trạng thái chưa thanh toán; chỉ chạy sau khi đã mở popup ở A. Không cần chờ đến giờ chơi.

## 7 — Đối chiếu sau hoàn tiền

Dữ liệu đã được chuẩn bị đầy đủ tại [chi phí kèo 101](http://localhost:5173/matchmaking/requests/101/fees): thu 100.000đ qua ví → thực chi 120.000đ/2 người → hoàn 40.000đ về ví thành viên. Buổi đã kết thúc và quyết toán.

1. Mở trang bằng **Chủ phí**, kiểm tra hàng thành viên: **Đã trả 60.000đ**.
2. Mở cùng trang bằng **Thành viên**: kiểm tra số đang hiển thị.
3. Mở **Lịch sử thu và hoàn**: phải có Thu phí **100.000đ**, Hoàn phí **40.000đ**, đều hoàn tất; còn phải trả **0đ**.

**Khác ảnh báo lỗi:** checkout hiện tại không có `ParticipantPaymentSummary.tsx` hay nhãn “Đã đóng” đó. Hai bên hiện dùng `RecruitmentFees`; đã xác minh API cả chủ và thành viên đều trả `paid=60000`, `refundPending=0`. Nếu cả hai UI hiển thị 60.000đ thì ghi **không tái hiện trên phiên bản hiện tại**, không coi khoản thu gốc 100.000đ trong lịch sử là lỗi.

## 8 — Buổi đã hết giờ vẫn gắn “Đang chơi”

Đăng nhập **Thành viên**, mở [Cần xử lý](http://localhost:5173/matchmaking/activity?group=action_required&role=member).

1. Tìm kèo **102** (ngày **11/12/2026**, đã kết thúc, chưa trả phí/chưa quyết toán), có thể dùng **Xem buổi chơi** để xác định ID.
2. Quan sát badge trên thẻ: dấu hiệu lỗi là **Đang chơi**, dù giờ kết thúc đã qua.
3. Mong đợi: trạng thái thời gian **Đã kết thúc**; khoản chưa trả vẫn có thể khiến kèo nằm trong **Cần xử lý**.

Đã xác minh API trả kèo 102 trong nhóm `action_required`; trận liên kết cũng đã được đặt trạng thái `COMPLETED`.

## 9 — Gõ dấu gạch ngang bị đảo ngày/tháng

1. Mở [Tìm bạn chơi](http://localhost:5173/matchmaking), mở bộ lọc nâng cao.
2. Xóa hết ô **Ngày chơi**, gõ lần lượt **`1` → `2` → `-` → `0` → `5`**, không dán cả chuỗi.
3. Ghi lại nội dung ô sau mỗi phím. Dấu hiệu lỗi trong ảnh: `12-05` biến thành `05/12` giữa chừng.
4. Thử thêm `12/05`, `05-12` để phân biệt tự định dạng dấu phân cách với việc đảo thứ tự số.

Case này kiểm tra nhập liệu, không cần có kèo ngày 12/05 hoặc có kết quả tìm kiếm.

## 10 — URL cũ chuyển sai bộ lọc

Đăng nhập **Thành viên**. Đã có đơn APPLY chờ duyệt ở **106**, lời mời INVITE chờ phản hồi ở **107**; giữ nguyên, chưa nhận/hủy.

1. Mở trực tiếp <http://localhost:5173/matchmaking?tab=applications>.
2. Quan sát URL, bộ lọc **Vai trò**, vị trí cuộn và danh sách. Mong đợi ngữ cảnh tham gia/đơn đã gửi; dấu hiệu lỗi là chuyển đến `?section=joined#applications` nhưng vai trò vẫn **Tất cả**, không có mục tương ứng để cuộn tới.
3. Lặp lại với <http://localhost:5173/matchmaking/invitations> và <http://localhost:5173/matchmaking?tab=invitations>.
4. Đối chiếu [URL hiện hành có bộ lọc thành viên](http://localhost:5173/matchmaking/activity?group=action_required&role=member). Kèo 106 và 107 phải truy cập được tại đây.

Với tài khoản thành viên chỉ có kèo tham gia, lỗi “Tất cả” chủ yếu thấy ở giá trị bộ lọc. Để thấy danh sách trộn cả vai trò, có thể đăng nhập **Chủ phụ** rồi mở URL cũ: tài khoản này chỉ có các kèo do mình tạo nhưng chúng vẫn có thể xuất hiện khi ngữ cảnh URL cũ yêu cầu tham gia.

## Tái tạo và xác minh

Script bổ sung: `backend/src/scripts/seed-matchmaking-manual.ts`. Từ thư mục gốc:

```bash
cd backend
npx tsx src/scripts/seed-matchmaking-manual.ts
```

Mỗi lần chạy mặc định tạo bộ mới và in tài khoản/ID mới. Kết quả lưu ở `/tmp/matchmaking-manual-<run>.json`. Script yêu cầu DB local và `NODE_ENV=development`, không tự đổi cấu hình, không chạy reset, không gửi tin nhắn/email.

`MANUAL_SEED_RUN=mxk78v9f` dùng để tiếp tục bộ đang tạo dở, **không dùng để khôi phục các case đã thao tác**. Sau khi test 5/6/10, muốn trạng thái ban đầu hãy tạo bộ mới. Booking được tạo như fixture và thanh toán bằng service thật; kèo quá khứ được tạo/chốt bình thường rồi chỉnh đồng hồ kèo và trận để test lịch sử.

Đã kiểm tra: TypeScript backend; đăng nhập cả bốn tài khoản qua HTTP; quyền sửa 103/104/105; số phí ròng 101 ở cả hai vai trò; danh sách Cần xử lý có 99/100/102/106/107. Chưa chạy test giao diện thay người dùng.

Lần chạy đầu dừng do giới hạn số kèo, để lại ba kèo phụ **96–98** thuộc tài khoản khác. Bộ dùng trong hướng dẫn là **99–107**; dữ liệu phụ được giữ lại, không tự xóa DB.
