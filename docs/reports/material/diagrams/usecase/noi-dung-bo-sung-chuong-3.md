# Nội dung bổ sung Chương 3: sơ đồ use case và đặc tả use case

Bản nháp để chèn vào báo cáo.

Vị trí chèn:
- Sơ đồ tổng quát đặt ở đầu mục 3.3, trước Bảng 3.2.
- Mỗi mục 3.3.1–3.3.5 có một sơ đồ chi tiết và một bảng đặc tả, thay cho phần văn xuôi hiện có. Mục 3.3.5 (ví) là mục mới.

Đánh số:
- Hình mới: 3.5 (tổng quát) và 3.6–3.10 (chi tiết). Hình 3.1–3.4 giữ nguyên.
- Bảng mới: 3.3–3.7.
- Các bảng cũ phía sau phải đổi số: Bảng 3.3 → 3.8, 3.4 → 3.9, 3.5 → 3.10, 3.6 → 3.11.

---

## 3.3. Yêu cầu chức năng

*(Đoạn mới, đặt trước đoạn mở đầu hiện có của 3.3.)*

Chức năng của SmashPro được tổ chức theo tác nhân. Người dùng là tác nhân tổng quát của ba vai trò tài khoản: người chơi, chủ sân và quản trị viên cùng kế thừa chức năng đăng nhập, quản lý phiên, mật khẩu và nhận thông báo. Ban tổ chức giải là người chơi đã tạo giải; quyền này gắn với giải do họ tạo, không phải vai trò tài khoản riêng. Dịch vụ email và SePay là hệ thống bên ngoài, lần lượt gửi mã xác minh và thông báo giao dịch nạp ví. Quan hệ giữa các tác nhân và nhóm chức năng được tổng hợp trong Hình 3.5.

![Sơ đồ use case tổng quát](hinh-3-uc-tong-quat.png)

**Hình 3.5. Sơ đồ use case tổng quát của SmashPro**

Mỗi use case trong hình đại diện cho một nhóm chức năng, chưa phải từng thao tác riêng lẻ. Toàn hệ thống có 91 use case chi tiết, được gom thành 24 nhóm theo tác nhân. Chức năng của người chơi nhiều nhất, tập trung vào tìm kèo, đặt sân và giải đấu. Thanh toán bằng ví được tách thành use case dùng chung, vì cả đặt sân và đăng ký giải có lệ phí đều dùng bước này. SePay chỉ tham gia ở nhóm nạp và rút tiền. Do đó, nếu dịch vụ này gián đoạn, các luồng thanh toán bằng số dư sẵn có vẫn hoạt động.

*(Giữ nguyên đoạn mở đầu hiện có, thêm câu sau vào cuối đoạn đó.)*

Bảng 3.2 có 40 dòng, bao phủ đủ 91/91 use case chi tiết, mỗi dòng gắn một nhóm tiêu chí chấp nhận AC-C3.

---

## 3.3.1. Đặc tả use case đặt sân và thanh toán

*(Thay hai đoạn văn xuôi hiện có.)*

Người chơi tìm sân, xem khung giờ trống, giữ chỗ rồi thanh toán bằng ví. Kiểm tra xung đột lịch luôn chạy khi giữ chỗ nên được vẽ là quan hệ bao gồm (include). Nạp tiền và hoàn tiền chỉ phát sinh khi cần nên được vẽ là quan hệ mở rộng (extend), như trong Hình 3.6.

![Use case đặt sân](uc-ct-dat-san.png)

**Hình 3.6. Sơ đồ use case chi tiết chức năng đặt sân và thanh toán**

Tác vụ định kỳ là tác nhân hệ thống. Nó tự chuyển lịch sang đang diễn ra, hoàn tất hoặc hết hạn mà không cần người thao tác. Bảng 3.3 đặc tả luồng đặt sân, từ lúc chọn khung giờ đến khi lịch được xác nhận. Giữ chỗ và thanh toán là hai bước riêng, có hạn thanh toán ở giữa.

**Bảng 3.3. Đặc tả use case đặt sân và thanh toán bằng ví**

| Mục | Nội dung |
|---|---|
| Mã | UC-BK-03, UC-BK-04 |
| Tác nhân | Người chơi |
| Tiền điều kiện | Người chơi đã đăng nhập; sân đang hoạt động và thuộc cơ sở đã được duyệt. |
| Luồng chính | 1. Người chơi chọn sân, ngày và khung giờ còn trống. 2. Hệ thống kiểm tra thời lượng, cửa sổ đặt trước, giờ mở cửa và bảng giá. 3. Trong một giao dịch, hệ thống khóa sân theo ngày, kiểm tra lịch bảo trì, giới hạn số lịch đang hoạt động và xung đột. 4. Hệ thống tạo lịch đặt ở trạng thái chờ thanh toán, kèm số tiền và hạn thanh toán. 5. Người chơi xác nhận trả bằng ví. 6. Hệ thống kiểm tra quyền, trạng thái và hạn thanh toán, rồi trừ ví với khóa chống lặp. 7. Hệ thống ghi thanh toán thành công, xác nhận lịch đặt và gửi thông báo cho người chơi và chủ sân. |
| Luồng thay thế | 3a. Khung giờ đã bị chiếm hoặc đang bảo trì: hệ thống từ chối và yêu cầu chọn lại. 6a. Thiếu số dư: hệ thống không trừ tiền, lịch vẫn chờ thanh toán; người chơi có thể nạp thêm, nhưng hạn thanh toán không được gia hạn. 6b. Đã quá hạn: lịch chuyển sang hết hạn và khung giờ được giải phóng. 6c. Gửi lại yêu cầu thanh toán đã thành công: hệ thống trả kết quả cũ, không trừ tiền lần nữa. 7a. Lịch vừa hết hạn đúng lúc xác nhận: khoản đã trừ được hoàn về ví. |
| Hậu điều kiện | Lịch đặt được xác nhận; giao dịch trừ ví được ghi vào sổ cái; doanh thu chủ sân được kết chuyển theo cấu hình. |

Bảng 3.3 cho thấy lịch chỉ được xác nhận khi việc trừ ví thành công. Nếu thanh toán thất bại hoặc quá hạn, khung giờ được giải phóng chứ không bị giữ lại.

## 3.3.2. Đặc tả use case chốt kèo và trả phí tham gia

Chủ kèo là người chơi có thêm quyền quản lý kèo của mình: tạo bài, duyệt thành viên, chốt danh sách và quyết toán chi phí. Thành viên tìm kèo, xin tham gia và tự trả phí. Các chức năng này được thể hiện trong Hình 3.7.

![Use case kèo](uc-ct-keo.png)

**Hình 3.7. Sơ đồ use case chi tiết chức năng tìm kèo và tổ chức buổi chơi**

Thành viên tự trả phí; nạp tiền chỉ mở rộng bước này khi thiếu số dư. Mở tuyển bù là phần mở rộng của bước chốt, dùng khi cần thêm người sau khi đã chốt. Bảng 3.4 đặc tả hai thao tác độc lập: chủ kèo chốt danh sách, và từng thành viên tự trả phí của mình.

**Bảng 3.4. Đặc tả use case chốt kèo và trả phí tham gia**

| Mục | Nội dung |
|---|---|
| Mã | UC-MM-06, UC-MM-09 |
| Tác nhân | Chủ kèo, thành viên (đều là người chơi) |
| Tiền điều kiện | Kèo đang mở tuyển, đã có thành viên được nhận và chưa đến giờ bắt đầu. |
| Luồng chính | 1. Chủ kèo chọn chốt danh sách. 2. Hệ thống khóa kèo và những người liên quan, rồi kiểm tra quyền chủ kèo, số người, thời gian và xung đột lịch. 3. Hệ thống đóng các yêu cầu đang chờ, tạo buổi chơi, khóa danh sách phí theo lần chốt và chuyển kèo sang trạng thái đã chốt. 4. Hệ thống thông báo cho thành viên; bước này không trừ ví của ai. 5. Thành viên mở khoản phí của mình và xác nhận trả bằng ví. 6. Hệ thống kiểm tra đúng người trả, phiên bản bảng phí, tư cách thành viên và số tiền còn nợ. 7. Hệ thống ghi thao tác thu phí, trừ ví với khóa chống lặp, đánh dấu đã thu và gửi thông báo. |
| Luồng thay thế | 2a. Kèo đã được chốt trước đó: hệ thống trả kết quả hiện tại, không tạo buổi chơi trùng. 2b. Không đủ điều kiện: hệ thống từ chối và giữ nguyên kèo. 5a. Thành viên trả tiền mặt: chủ kèo ghi nhận khoản thu trực tiếp. 7a. Thiếu số dư: thao tác được ghi thất bại, hệ thống thông báo và thành viên vẫn giữ suất. 7b. Gửi lại cùng yêu cầu: hệ thống trả kết quả cũ. |
| Hậu điều kiện | Buổi chơi và danh sách chốt được ghi nhận; khoản phí đã trả có bút toán ví tương ứng. Sau buổi chơi, chủ kèo quyết toán và hoàn phần thừa theo UC-MM-13, UC-MM-14. |

Bảng 3.4 tách việc chốt kèo khỏi việc thu tiền. Chốt kèo không tự trừ ví; mọi khoản trừ đều do chính thành viên xác nhận.

## 3.3.3. Đặc tả use case nhập kết quả và hoàn tất giải

Chức năng giải đấu gồm hai nhóm: người chơi đăng ký và theo dõi giải, còn ban tổ chức điều hành từ khâu tạo giải đến hoàn tất. Hình 3.8 trình bày hai nhóm chức năng này.

![Use case giải đấu](uc-ct-giai-dau.png)

**Hình 3.8. Sơ đồ use case chi tiết chức năng giải đấu chuyên nghiệp**

Cả đăng ký giải đơn và lập đội đôi đều bao gồm bước thanh toán lệ phí. Hoàn tất giải luôn kéo theo việc ghi thành tích và cập nhật phong độ. Tác vụ định kỳ cũng có thể kích hoạt hoàn tất khi ban tổ chức không xác nhận. Bảng 3.5 đặc tả giai đoạn thi đấu của giải chuyên nghiệp, từ lúc nhập kết quả từng trận đến khi hoàn tất giải.

**Bảng 3.5. Đặc tả use case nhập kết quả và hoàn tất giải**

| Mục | Nội dung |
|---|---|
| Mã | UC-TRN-07, UC-TRN-08, UC-TRN-09 |
| Tác nhân | Ban tổ chức giải; hệ thống (tự hoàn tất) |
| Tiền điều kiện | Giải đang diễn ra, đã bốc thăm và xếp lịch. |
| Luồng chính | 1. Ban tổ chức bắt đầu trận, nhập điểm từng set hoặc ghi nhận bỏ cuộc, vắng mặt. 2. Hệ thống kiểm tra kết quả, xác định người thắng và đưa vào trận kế tiếp. 3. Khi chung kết có kết quả, ban tổ chức xác nhận hoàn tất giải. 4. Hệ thống khóa giải, kiểm tra quyền, phiên bản và kết quả chung kết. 5. Hệ thống chuyển lệ phí đủ điều kiện cho ban tổ chức với khóa chống lặp, rồi chuyển giải sang trạng thái hoàn tất. 6. Hệ thống ghi thứ hạng và điểm thành tích, tính lại phong độ và bậc trình độ, gửi thông báo. |
| Luồng thay thế | 2a. Điểm không hợp lệ: hệ thống chỉ rõ lỗi để sửa. 2b. Sửa kết quả vi phạm điều kiện của trận kế tiếp: hệ thống từ chối. 3a. Ban tổ chức không xác nhận: hệ thống tự hoàn tất giải sau ba ngày kể từ ngày kết thúc. 4a. Chung kết chưa có kết quả: hệ thống từ chối hoàn tất. 5a. Gửi lại yêu cầu hoàn tất: không phát sinh thêm giao dịch tiền hay thành tích trùng. |
| Hậu điều kiện | Giải ở trạng thái hoàn tất; thứ hạng, điểm thành tích và phong độ được cập nhật; lệ phí được kết chuyển một lần. |

Theo Bảng 3.5, giải vẫn được khép lại dù ban tổ chức quên xác nhận, và lệ phí chỉ được kết chuyển một lần.

## 3.3.4. Đặc tả use case đánh giá sau trận giao lưu

Sau trận giao lưu, người chơi đánh giá những người cùng trận; quản trị viên chỉ tra cứu dữ liệu đánh giá để xử lý vi phạm. Cách phân chia quyền này được thể hiện trong Hình 3.9.

![Use case đánh giá](uc-ct-danh-gia.png)

**Hình 3.9. Sơ đồ use case chi tiết chức năng đánh giá sau trận giao lưu**

Người chơi chỉ gửi và xem đánh giá trong phạm vi của mình. Quản trị viên tra cứu để xử lý vi phạm, nhưng không sửa nội dung đã gửi. Bảng 3.6 đặc tả việc người chơi đánh giá nhau sau một trận giao lưu đã kết thúc.

**Bảng 3.6. Đặc tả use case đánh giá người cùng trận**

| Mục | Nội dung |
|---|---|
| Mã | UC-RT-01, UC-RT-02 |
| Tác nhân | Người chơi đã tham gia trận |
| Tiền điều kiện | Trận giao lưu đã hoàn tất; người gửi là thành viên của trận. |
| Luồng chính | 1. Người chơi mở trận đã chơi hoặc trang quản lý kèo. 2. Hệ thống hiển thị danh sách người chưa được mình đánh giá. 3. Người chơi chọn 1–3 người, cho điểm kỹ năng và thái độ từ 1 đến 5, nhận xét tùy chọn tối đa 500 ký tự. 4. Hệ thống kiểm tra phiên, mã CSRF, trận, tư cách thành viên và điều kiện không tự đánh giá. 5. Hệ thống ghi các đánh giá trong một giao dịch và thông báo cho người được đánh giá. 6. Danh sách đã đánh giá và lịch sử được cập nhật. |
| Luồng thay thế | 4a. Trận thuộc giải đấu hoặc chưa hoàn tất: hệ thống từ chối. 5a. Đã đánh giá người này trước đó: không ghi trùng, kết quả báo là đã đánh giá. 5b. Gửi lỗi: dữ liệu đã nhập được giữ để gửi lại. |
| Hậu điều kiện | Đánh giá được lưu và không sửa được sau khi gửi; bậc trình độ không thay đổi theo đánh giá. |

Bảng 3.6 cho thấy mỗi cặp người chơi chỉ đánh giá nhau một lần cho mỗi trận. Đánh giá chỉ ghi nhận trải nghiệm, không làm thay đổi bậc trình độ.

## 3.3.5. Đặc tả use case nạp tiền vào ví

*(Mục mới.)*

Người chơi và chủ sân đều có ví để xem số dư và rút tiền, nhưng chỉ người chơi nạp tiền. Vì vậy, Hình 3.10 dùng tác nhân chung Người dùng cho phần chức năng giống nhau của hai vai trò.

![Use case ví](uc-ct-vi.png)

**Hình 3.10. Sơ đồ use case chi tiết chức năng ví và nạp tiền**

SePay là hệ thống bên ngoài duy nhất của nhóm chức năng này. Rút tiền luôn bao gồm bước xác minh mã PIN và cần quản trị viên xác nhận chi. Hoàn tiền được tác vụ định kỳ xử lý. Bảng 3.7 đặc tả luồng nạp tiền, luồng duy nhất mà tiền vào hệ thống từ bên ngoài.

**Bảng 3.7. Đặc tả use case nạp tiền vào ví qua chuyển khoản**

| Mục | Nội dung |
|---|---|
| Mã | UC-WAL-02 |
| Tác nhân | Người chơi; SePay (hệ thống ngoài) |
| Tiền điều kiện | Người chơi đã đăng nhập. |
| Luồng chính | 1. Người chơi nhập số tiền cần nạp. 2. Hệ thống tạo yêu cầu nạp ở trạng thái chờ, kèm mã tham chiếu riêng và hạn xử lý. 3. Hệ thống hiển thị mã QR và nội dung chuyển khoản. 4. Người chơi chuyển khoản qua ngân hàng đúng nội dung. 5. SePay gửi thông báo giao dịch tới hệ thống. 6. Hệ thống kiểm tra chữ ký và thời điểm gửi trên nội dung gốc, rồi đọc mã tham chiếu. 7. Trong một giao dịch, hệ thống khóa yêu cầu nạp, so khớp số tiền, cộng ví với khóa chống lặp và đánh dấu yêu cầu thành công. 8. Người chơi thấy số dư mới khi tải lại ví. |
| Luồng thay thế | 2a. Gửi lại cùng yêu cầu tạo: hệ thống trả lại yêu cầu nạp đã có. 2b. Quá hạn mà chưa nhận tiền: yêu cầu chuyển sang hết hạn (mặc định 15 phút). 6a. Chữ ký sai hoặc nội dung không hợp lệ: hệ thống từ chối và cảnh báo quản trị viên. 7a. Yêu cầu đã thành công trước đó: hệ thống không cộng thêm tiền. 7b. Lệch số tiền, sai nhà cung cấp hoặc yêu cầu đã hết hạn: hệ thống không cộng ví, hủy giao dịch và cảnh báo quản trị viên để đối soát. |
| Hậu điều kiện | Số dư tăng đúng số tiền đã chuyển, một lần cho mỗi giao dịch ngân hàng; sổ cái có bút toán tương ứng. |

Bảng 3.7 cho thấy tiền chỉ được cộng khi thông báo từ SePay hợp lệ và khớp với yêu cầu nạp. Mọi trường hợp lệch đều được giữ lại để quản trị viên đối soát, không tự cộng ví.
