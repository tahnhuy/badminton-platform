# CHƯƠNG 9. KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN

Chương này tổng kết các kết quả đạt được của đề tài đối chiếu trực tiếp với các mục tiêu và chỉ số KPI đã đặt ra tại Chương 1, nêu rõ đóng góp của nhóm thực hiện, nhìn nhận thẳng thắn các hạn chế còn tồn tại và đề xuất hướng phát triển tiếp theo cho nền tảng SmashPro.

---

## 9.1. KẾT QUẢ ĐẠT ĐƯỢC

Nhóm thực hiện đã hoàn thành xây dựng và triển khai nền tảng web **SmashPro** trên kiến trúc PERN (PostgreSQL, Express.js, React, Node.js) cùng TypeScript, vận hành thực tế tại địa chỉ `https://smashpro.cloud` (phiên bản chốt ngày `16/12/2026`, commit `2db39a2`). Hệ thống phục vụ đầy đủ ba vai trò **Người chơi (Player)**, **Chủ sân (Court Owner)** và **Quản trị viên (Admin)** (cùng quyền ngữ cảnh **Người tổ chức giải đấu** của Người chơi trong giải do mình tạo).

Bảng 9.1 đối chiếu kết quả kiểm chứng thực tế của hệ thống với 6 KPI nghiệp vụ đã xác định tại Mục 1.5.

**Bảng 9.1. Kết quả đạt được so với các KPI nghiệp vụ đã đề ra**

| Mã | KPI | Mục tiêu | Kết quả đạt được | Trạng thái |
| :---: | --- | --- | --- | :---: |
| `KPI-01` | Hồ sơ người chơi | Tính đúng điểm 0–100 và bậc trình độ; hoàn tất khảo sát và xem hồ sơ công khai | Hoàn thành khảo sát 6 nhóm tiêu chí tính điểm 0–100 và gán 7 bậc trình độ; hồ sơ công khai hiển thị đúng quyền; công thức tính điểm được kiểm thử đơn vị tự động (`skill-survey-engine.test.ts`) | Đạt |
| `KPI-02` | Bảng tin cộng đồng | Luồng đăng/sửa/xóa bài, lọc, phân trang không trùng bài, tương tác hoạt động; có kiểm thử giao diện | Hoàn thành bảng tin cộng đồng, trang *Bài viết của tôi*, lọc, phân trang, cảm xúc, bình luận và đính kèm ảnh/video; có kiểm thử tích hợp và kiểm thử giao diện Playwright | Đạt |
| `KPI-03` | Tìm kèo và quản lý người tham gia | Không tham gia hai kèo trùng giờ; số chỗ và trạng thái đúng; có kiểm thử luồng lỗi | Hoàn thành luồng xin tham gia/mời, duyệt/từ chối, chủ động chốt danh sách, chặn trùng lịch và chia tiền sân theo cơ chế người chơi chủ động thanh toán; độ phủ dòng mô-đun cốt lõi đạt `88,19%` | Đạt |
| `KPI-04` | Đặt sân thời gian thực | Chỉ một người đặt thành công khi tranh cùng khung giờ; hủy và hoàn tiền đúng chính sách | Kiểm thử đồng thời trên PostgreSQL xác nhận đúng 1 yêu cầu nhận `201 Created`, yêu cầu còn lại nhận `409 Conflict` (`BOOKING_SLOT_UNAVAILABLE`); luồng hủy/hoàn tiền và ví điện tử hoạt động đúng chính sách; độ phủ dòng đạt `92,38%` | Đạt |
| `KPI-05` | Giải đấu và sinh sơ đồ | Sinh đúng số trận với 4/8/16 người, chuyển người thắng đúng vòng; có kiểm thử thuật toán và demo trọn giải | Hoàn thành tạo giải, đăng ký, bốc thăm, sinh nhánh đấu có suất miễn đấu (BYE), xếp lịch sân ảo và cập nhật tỷ số; thuật toán được kiểm thử đơn vị, độ phủ dòng đạt `97,71%` và có bài kiểm thử đầu–cuối giải đấu trực tiếp | Đạt |
| `KPI-06` | Nhắn tin thời gian thực | Nhận tin trong `≤ 2` giây; số chưa đọc đúng; người bị chặn không gửi được tin; chat 1–1 và nhóm hoạt động | Hoàn thành chat 1–1 và chat nhóm qua WebSocket, đếm chưa đọc, chặn người dùng và gửi ảnh/video; đo thực tế 10/10 mẫu đạt độ trễ tối đa `20,33 ms` (nhanh hơn nhiều so với ngưỡng `2.000 ms`) | Đạt |

Về chất lượng kỹ thuật và vận hành tổng hợp từ Chương 5 đến Chương 8: mã nguồn đạt `0` lỗi Blocker/Critical ở phân tích tĩnh SonarJS và `0` rò rỉ bí mật qua Gitleaks; kiểm thử tự động đạt **87,66%** (135/154 ca trong phạm vi chính), độ phủ dòng mô-đun cốt lõi đạt **88,90%** (5.663/6.370 dòng), lượt CI cuối Run #50 đạt `100%` pass trong **12,7 phút** (`10` lượt đẩy lên nhánh chính, `9/9` lượt triển khai tự động thành công); hệ thống production được giám sát liên tục bằng nhật ký tập trung và kiểm tra uptime mỗi `3 phút` kèm trang trạng thái công khai; trên thực nghiệm người dùng, điểm khả dụng hệ thống SUS tăng **+16,04 điểm** (từ `62,14` lên `78,18`) sau đợt cải tiến giao diện.

---

## 9.2. ĐÓNG GÓP VÀ KẾT QUẢ NỔI BẬT

Đề tài mang lại bốn đóng góp chính về mặt sản phẩm và kỹ thuật:

1. **Hợp nhất quy trình cộng đồng và đặt sân trong một nền tảng:** Thay thế quy trình rời rạc trên các nhóm mạng xã hội bằng hệ sinh thái khép kín từ hồ sơ trình độ cầu lông, tìm kèo có lọc cấu trúc, đặt sân thời gian thực, chia chi phí minh bạch đến tổ chức giải đấu phong trào.
2. **Bảo đảm toàn vẹn dữ liệu ở tầng cơ sở dữ liệu:** Áp dụng khóa giao dịch, ràng buộc chống trùng khung giờ trên PostgreSQL 16 và sổ cái ví điện tử nguyên tử kèm khóa chống lặp yêu cầu (idempotency), hạn chế tối đa lỗi tranh chấp đồng thời ở mức ứng dụng.
3. **Quy trình kiểm thử và phát hành tự động hóa cao:** Xây dựng 236 tệp kiểm thử tự động đa tầng kèm cổng chặn độ phủ `≥ 70%` và pipeline CI/CD 7 chặng trên GitHub Actions có đóng gói Docker đa tầng, triển khai nguyên tử qua liên kết tượng trưng, khôi phục nhanh một lệnh và giám sát sau triển khai (nhật ký tập trung, uptime) trên máy chủ VPS cấu hình nhỏ.
4. **Cải tiến sản phẩm dựa trên đo lường thực nghiệm:** Thực hiện hai vòng khảo sát người dùng thực tế với thang đo SUS chuẩn, chuyển hóa phản hồi thành 11 commit cải tiến trải nghiệm cụ thể và đo lại để đánh giá tác động định lượng.

Về các minh chứng công nhận bên ngoài (bài báo khoa học, giải thưởng, đăng ký sở hữu trí tuệ hoặc văn bản xác nhận đưa vào vận hành của tổ chức sử dụng), tại thời điểm nộp báo cáo **chưa phát sinh**.

---

## 9.3. HẠN CHẾ

Bên cạnh các kết quả đạt được, nhóm thực hiện nhìn nhận thẳng thắn bốn nhóm hạn chế cần tiếp tục khắc phục:

1. **Hạn chế trong thực nghiệm người dùng:** Cỡ mẫu khảo sát hai vòng còn nhỏ (14 phiếu trước cải tiến và 11 phiếu sau cải tiến) và chưa bảo đảm đo ghép cặp trên cùng nhóm người dùng ở điều kiện tương đương. Mặc dù điểm SUS tăng lên `78,18` (tiệm cận mục tiêu `80`), tỷ lệ hoàn thành tác vụ độc lập (`42,86%`) và mức độ hài lòng CSAT (`72,73%`) vẫn giảm so với vòng 1, cho thấy các luồng nghiệp vụ nhiều bước (tạo kèo kèm xác nhận phí, tạo giải đấu, cấu hình lịch sân) còn thiếu hướng dẫn trực quan cho người dùng mới.
2. **Hạn chế về vận hành CI/CD:** Tỷ lệ build thành công toàn kỳ đạt `89,13%` (41/46 lượt) và số bản ghi triển khai môi trường production đạt `8` lượt do môi trường `production` mới được gắn từ ngày `01/12/2026`. Quy trình triển khai vẫn dừng dịch vụ trong thời gian ngắn để sao lưu và chạy migration nên chưa đạt triển khai không gián đoạn; kịch bản khôi phục `rollback.sh` mới được kiểm thử tự động, chưa diễn tập trên production. Cảnh báo hiện dựa trên trạng thái dịch vụ (uptime), chưa có cảnh báo tự động theo nội dung nhật ký lỗi.
3. **Hạn chế về kiểm thử nghiệm thu, tải lớn và E2E trên CI:** Bộ 14 kịch bản nghiệm thu người dùng (UAT) đã biên soạn nhưng chưa tổ chức ký xác nhận với đại diện người dùng ngoài; phép đo hiệu năng cơ sở mới thực hiện trên tập dữ liệu mẫu nhỏ, chưa có kiểm thử tải mô phỏng lưu lượng lớn trên hạ tầng thật; bộ kiểm thử E2E Playwright hiện chạy chọn lọc tại môi trường cục bộ và tạm tắt chạy tự động trên GitHub Actions do cấu hình chưa tối ưu cho runner tài nguyên thấp (dùng dev server, không bật cơ chế thử lại).
4. **Giới hạn phạm vi nghiệp vụ:** Tính năng đánh giá người chơi sau trận giao lưu hiện ở mức tham khảo (chưa liên kết tự động điều chỉnh bậc trình độ và không áp dụng cho trận giải đấu); quy trình thanh toán trực tuyến trong môi trường kiểm thử vẫn sử dụng cổng giả lập thay vì tích hợp trực tiếp với đơn vị trung gian thanh toán thật.

---

## 9.4. HƯỚNG PHÁT TRIỂN

Từ các hạn chế đã nhận diện và phản hồi của người dùng thực nghiệm, nhóm đề xuất sáu hướng phát triển ưu tiên cho các giai đoạn tiếp theo:

1. **Bổ sung hướng dẫn trực quan trong ứng dụng và tái thực nghiệm quy mô lớn:** Thiết kế luồng hướng dẫn nhanh (onboarding, tooltip theo ngữ cảnh) cho các tác vụ nhiều bước như tạo kèo, chia phí và tổ chức giải đấu; tổ chức thực nghiệm ghép cặp với cỡ mẫu lớn hơn để đưa tỷ lệ hoàn thành độc lập đạt `≥ 90%` và điểm SUS đạt `≥ 80`.
2. **Nâng cao khả năng vận hành production:** Bổ sung cảnh báo dựa trên nhật ký tập trung (tỷ lệ lỗi HTTP 5xx, nhật ký mức `error`) và chuyển cảnh báo uptime về kênh Discord của nhóm; định kỳ diễn tập khôi phục phiên bản trên production; nghiên cứu triển khai luân phiên (blue–green) để loại bỏ thời gian gián đoạn khi phát hành.
3. **Mở rộng kiểm thử tải và nghiệm thu thực tế:** Bổ sung kịch bản kiểm thử chịu tải (load/stress testing) trên dữ liệu mô phỏng lớn cho các API tìm sân và đặt sân đồng thời, đồng thời tổ chức ký biên bản nghiệm thu UAT với đại diện chủ sân và người chơi ngoài nhóm.
4. **Tích hợp cổng thanh toán thật và đối soát tự động:** Chuyển đổi từ môi trường giả lập sang tích hợp chính thức cổng thanh toán nội địa (VNPay / SePay) kèm quy trình đối soát giao dịch tự động cho Chủ sân.
5. **Mở rộng đánh giá sau trận và gợi ý ghép kèo thông minh:** Kiểm chứng đầy đủ luồng gửi đánh giá sau trận trên môi trường backend thật kèm cơ chế chống lạm dụng trước khi cân nhắc liên kết điều chỉnh trình độ; xây dựng thuật toán gợi ý kèo và đối thủ dựa trên khu vực địa lý, lịch rảnh và lịch sử trình độ.
6. **Mở rộng thể thức giải đấu và trải nghiệm di động:** Bổ sung các thể thức thi đấu vòng tròn (round-robin), chia bảng đấu loại trực tiếp và tối ưu ứng dụng web tiến bộ (PWA) hoặc ứng dụng di động riêng cho người chơi thao tác nhanh tại sân.
