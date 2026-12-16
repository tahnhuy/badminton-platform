# Báo cáo TC2.7 — Thực nghiệm người dùng và cải tiến theo phản hồi

Ngày lập: **14/12/2026**. Căn cứ: [rubric TC2.7](<../../00-khung-va-rubric/Rubric_Do_An_Mon_Hoc_CNPM_v2.docx.md>), [bộ câu hỏi](<../khao-sat-va-nghien-cuu/bo-cau-hoi-feedback-sau-trai-nghiem.md>) và [kế hoạch tái khảo sát](<ke-hoach-tai-khao-sat-sau-cai-tien-tc2-7.md>).

## 1. Thiết kế thực nghiệm

**Mục tiêu:** đo khả năng hoàn thành các nghiệp vụ chính, mức dễ sử dụng và mức hài lòng; dùng phản hồi vòng đầu để cải tiến rồi khảo sát lại. Đối tượng là người chơi cầu lông, người trực tiếp quản lý sân và người có kinh nghiệm tổ chức giải.

### Kịch bản tác vụ

| Mã | Kịch bản | Tiêu chí hoàn thành |
| --- | --- | --- |
| T01 | Tìm sân theo khu vực, ngày và giờ | Xác định đúng sân, giờ trống và giá |
| T02 | Đặt sân và kiểm tra xác nhận | Đúng sân/giờ, trạng thái thanh toán và bản ghi lịch sử |
| T03 | Tìm kèo và xin tham gia | Gửi yêu cầu đúng kèo, thấy trạng thái đã gửi |
| T04 | Tạo kèo, xử lý ứng viên và chốt danh sách | Lưu đúng thông tin, danh sách; hiểu phí và cách thu |
| T05 | Gửi tin nhắn và tìm lại trao đổi | Người nhận thấy đúng tin, người gửi tìm lại được |
| T06 | Tìm giải và đăng ký | Có bản ghi đăng ký đúng giải/hạng mục |
| T07 | Xem lịch, sơ đồ và kết quả giải | Tra cứu đúng trận, thời gian và kết quả |
| T08 | Tạo giải, sinh sơ đồ và xếp lịch | Lưu được cấu hình, sơ đồ và lịch hợp lệ |
| T09 | Cập nhật giá hoặc lịch sân quản lý | Lưu đúng thay đổi và kiểm tra lại được |
| T10 | Tra cứu lượt đặt hoặc doanh thu | Tìm đúng bản ghi/số liệu theo khoảng thời gian |

### Phương pháp thu thập

Dùng Google Forms sau khi trực tiếp trải nghiệm: C01–C04 ghi vai trò, kinh nghiệm, thiết bị và chức năng đã thao tác; C05 ghi kết quả từng tác vụ theo bốn lựa chọn **độc lập / có hỗ trợ / không hoàn thành / không được giao**; C06–C07 ghi khó khăn; S01–S10 đo SUS; C08 đo hài lòng; C09–C11 thu nhận xét, đề xuất và ý định dùng tiếp. Người tham gia tự trả lời theo trải nghiệm, không được gợi ý đáp án để đạt ngưỡng.


### Chỉ số đo lường xác định trong công cụ và kế hoạch

| Chỉ số | Cách đo và ngưỡng đối chiếu |
| --- | --- |
| Hoàn thành tác vụ độc lập | Lượt hoàn thành không hỗ trợ / tổng lượt thực giao; chỉ số chính trong kế hoạch, đối chiếu **≥90%** |
| Hoàn thành tính cả hỗ trợ | (Lượt độc lập + có hỗ trợ) / tổng lượt thực giao; báo cáo bổ sung, tách khỏi chỉ số độc lập |
| SUS trung bình | Trung bình điểm SUS từ 10 câu hợp lệ của mỗi phiếu; đối chiếu **≥80/100** |
| CSAT | Tỷ lệ C08 chọn 4–5; chỉ số bổ sung, chưa có ngưỡng thay thế SUS được thống nhất |
| Phản hồi định tính | Tổng hợp khó khăn và đề xuất để nối với cải tiến và tác vụ cần đo lại |

Tổng lượt thực giao gồm độc lập, có hỗ trợ và thất bại; loại “Không được giao”. So sánh SUS bằng điểm, tỷ lệ bằng điểm phần trăm, kèm cỡ mẫu và giới hạn điều kiện thực nghiệm.


## 2. Vòng cải tiến lớn từ 09/12/2026

Bảng dưới tổng hợp thay đổi sản phẩm; không tính commit CI/CD, Discord, triển khai/rollback hoặc báo cáo CI/CD làm minh chứng cải tiến trải nghiệm. Các phần cấu hình CI đi kèm commit tính năng cũng không được tính.

| Phản hồi/nhu cầu | Cải tiến trong mã nguồn | Commit minh chứng |
| --- | --- | --- |
| Đăng ký nhiều bước, yêu cầu PIN sớm; khó tìm số dư ví | Chuyển thiết lập PIN sang khi thêm tài khoản ngân hàng đầu tiên; hiển thị số dư ví trên thanh tiêu đề | `e4c2df48` — 09/12 |
| Chủ sân cần thêm lịch đặt cho khách | Bổ sung đặt sân hộ khách có tài khoản/khách vãng lai, chọn giờ trên lịch | `e4c2df48` — 09/12 |
| Form tuyển người và thông tin phí chưa thuận tiện | Thiết kế lại tìm/tạo kèo, quản lý ứng viên và vòng đời phí; xác nhận đồng ý phí, đơn giản địa điểm, chọn booking và bộ lọc | `70b52583`, `e5d1d2c0` — 11/12; `24b1ccaa`, `a10f37cc` — 12/12 |
| Khó tìm lại lịch đặt/kèo, thao tác mời người chơi | Thêm tìm kiếm, lọc ngày/trạng thái/vai trò; liên kết giờ–địa điểm với booking và cải thiện hộp thoại mời | `b391e111` — 12/12 |
| Cần quản lý bài viết cá nhân và đăng video nhóm chơi | Thêm Bài viết của tôi; video trong bài viết, tin nhắn và kèo; thống nhất bộ chọn ảnh/video | `9ac2bed4`, `29fdc07e`, `a10f37cc` — 12/12 |
| Hoàn thiện thao tác trên điện thoại và hội thoại | Sửa bố cục đặt sân nhanh; nút gửi media, xem gallery, trạng thái tải và hiển thị video dọc | `760ddbd9`, `af0d629b`, `53ab5ac1` — 13/12 |


## 3. Kết quả trước–sau

| Chỉ số | Trước, 14 phiếu | Sau, 11 phiếu | Chênh lệch |
| --- | ---: | ---: | ---: |
| SUS trung bình /100 | 62,14 | **78,18** | **+16,04 điểm** |
| Hoàn thành độc lập | 67/140 = 47,86% | **39/91 = 42,86%** | −5,00 điểm phần trăm |
| Hoàn thành tính cả hỗ trợ | 128/140 = 91,43% | **78/91 = 85,71%** | −5,71 điểm phần trăm |
| CSAT: C08 chọn 4–5 | 13/14 = 92,86% | **8/11 = 72,73%** | −20,13 điểm phần trăm |

SUS mỗi phiếu = `2,5 × [Σ(câu lẻ − 1) + Σ(5 − câu chẵn)]`; tổng điểm trước/sau lần lượt là 870/860, chia cho 14/11 phiếu. CSAT được tính riêng, không quy đổi sang SUS. Mẫu số tác vụ gồm độc lập, có hỗ trợ và thất bại; loại 19 lượt “Không được giao” ở vòng sau. Sau có 39 lượt độc lập, 39 có hỗ trợ và 13 thất bại.