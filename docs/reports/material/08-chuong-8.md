# CHƯƠNG 8. THỰC NGHIỆM VỚI NGƯỜI DÙNG VÀ CẢI TIẾN

Chương này trình bày thiết kế thực nghiệm trên người dùng thực tế, kết quả khảo sát vòng đầu, các cải tiến sản phẩm được triển khai dựa trên phản hồi người dùng và kết quả đo lại so sánh định lượng trước – sau. Toàn bộ dữ liệu phản hồi đã ẩn danh và bảng tổng hợp chi tiết hai vòng thực nghiệm được lưu trữ tại Phụ lục H.

---

## 8.1. THIẾT KẾ THỰC NGHIỆM

Hoạt động thực nghiệm nhằm đánh giá trực tiếp khả năng hoàn thành các nghiệp vụ cốt lõi, cảm nhận về mức độ dễ sử dụng và mức độ hài lòng của người dùng thật đối với nền tảng SmashPro, từ đó làm cơ sở cho một vòng cải tiến có kiểm chứng lại. Đối tượng tham gia bao gồm người chơi cầu lông phong trào, người trực tiếp quản lý sân và người có kinh nghiệm tổ chức giải đấu.

### 8.1.1. Kịch bản tác vụ thực nghiệm

Nhóm thực hiện xây dựng bộ **10 kịch bản tác vụ** (`T01` đến `T10`) bao quát toàn bộ các luồng nghiệp vụ trọng tâm của Người chơi, Chủ sân và Người tổ chức giải đấu. Nội dung và tiêu chí hoàn thành của từng tác vụ được trình bày tại Bảng 8.1.

**Bảng 8.1. Danh sách 10 kịch bản tác vụ thực nghiệm trên hệ thống SmashPro**

| Mã | Kịch bản tác vụ | Tiêu chí hoàn thành |
| :---: | --- | --- |
| `T01` | Tìm sân theo khu vực, ngày và khung giờ | Xác định đúng cơ sở sân, khung giờ trống và mức giá |
| `T02` | Đặt sân và kiểm tra xác nhận | Đúng sân/giờ, trạng thái thanh toán và bản ghi lịch sử đặt sân |
| `T03` | Tìm kèo và xin tham gia | Gửi yêu cầu đúng buổi chơi và quan sát được trạng thái đã gửi |
| `T04` | Tạo kèo, xử lý ứng viên và chốt danh sách | Lưu đúng thông tin, quản lý danh sách, hiểu rõ phí và cách thu |
| `T05` | Gửi tin nhắn và tìm lại nội dung trao đổi | Người nhận thấy đúng tin nhắn, người gửi tra cứu lại được hội thoại |
| `T06` | Tìm giải đấu và đăng ký tham gia | Tạo bản ghi đăng ký đúng giải và đúng hạng mục thi đấu |
| `T07` | Xem lịch thi đấu, sơ đồ nhánh và kết quả giải | Tra cứu chính xác trận đấu, khung giờ và tỷ số |
| `T08` | Tạo giải đấu, sinh sơ đồ và xếp lịch | Lưu cấu hình giải, sinh nhánh đấu và xếp lịch hợp lệ |
| `T09` | Cập nhật giá hoặc lịch sân quản lý (Chủ sân) | Lưu đúng thay đổi giá/lịch và kiểm tra lại được hiển thị |
| `T10` | Tra cứu lượt đặt hoặc doanh thu (Chủ sân) | Tìm đúng bản ghi đặt sân và số liệu theo khoảng thời gian |

### 8.1.2. Phương pháp thu thập và các chỉ số đo lường

Người tham gia trực tiếp thao tác trên hệ thống theo các tác vụ phù hợp với vai trò của mình, sau đó tự điền phiếu khảo sát trên Google Forms mà không có sự gợi ý đáp án. Phiếu khảo sát gồm bốn phần: bối cảnh sử dụng (vai trò, thiết bị, chức năng đã thao tác), kết quả từng tác vụ theo bốn mức (**hoàn thành độc lập**, **hoàn thành có hỗ trợ**, **không hoàn thành** và **không được giao**), thang đo mức độ khả dụng hệ thống **SUS** (System Usability Scale – 10 câu hỏi tiêu chuẩn theo thang 1–5) [5], cùng câu hỏi mức độ hài lòng tổng thể (**CSAT**) và nhận xét định tính.

Bốn chỉ số định lượng chính được xác định trước khi tiến hành đo:

- **Tỷ lệ hoàn thành tác vụ độc lập** (chỉ số chính, mục tiêu `≥ 90%`): bằng số lượt hoàn thành không cần hỗ trợ chia cho tổng số lượt tác vụ thực giao (bao gồm độc lập, có hỗ trợ và không hoàn thành; loại trừ các lượt *"không được giao"*).
- **Tỷ lệ hoàn thành tính cả hỗ trợ** (chỉ số bổ sung): bằng tổng số lượt hoàn thành độc lập và có hỗ trợ chia cho tổng số lượt tác vụ thực giao, được báo cáo tách biệt khỏi tỷ lệ hoàn thành độc lập.
- **Điểm SUS trung bình** (thang 0–100, mục tiêu `≥ 80` điểm) [5]: với mỗi phiếu hợp lệ, điểm SUS được tính theo công thức chuẩn:

$$\text{SUS} = 2,5 \times \left[\sum_{i \in \{1,3,5,7,9\}} (s_i - 1) + \sum_{j \in \{2,4,6,8,10\}} (5 - s_j)\right]$$

- **Tỷ lệ hài lòng CSAT** (chỉ số bổ sung): tỷ lệ người tham gia đánh giá mức `4` hoặc `5` trên thang 5 điểm cho mức độ hài lòng chung, báo cáo độc lập và không quy đổi sang điểm SUS.

---

## 8.2. KẾT QUẢ VÒNG 1 VÀ CÁC CẢI TIẾN

Ở vòng thực nghiệm đầu tiên (trước cải tiến), nhóm thu thập được **14 phiếu hợp lệ** với **140 lượt tác vụ thực giao**. Kết quả cho thấy điểm SUS trung bình đạt **62,14 / 100**; tỷ lệ hoàn thành tác vụ tính cả hỗ trợ đạt **91,43%** (128/140 lượt), nhưng tỷ lệ hoàn thành độc lập mới dừng ở **47,86%** (67/140 lượt); chỉ số hài lòng CSAT đạt **92,86%** (13/14 phiếu).

Phân tích phản hồi định tính ở vòng 1 chỉ ra sáu nhóm vướng mắc trải nghiệm chính: quy trình đăng ký còn nhiều bước và yêu cầu tạo mã PIN sớm; người chơi khó quan sát nhanh số dư ví; biểu mẫu tạo kèo, chọn địa điểm và thông tin chia phí chưa trực quan; khó tìm lại lịch đặt sân hoặc kèo đã tham gia; chủ sân cần thêm tính năng đặt sân hộ khách vãng lai trực tiếp trên lịch; và thao tác gửi hình ảnh/video cùng bố cục đặt sân nhanh trên điện thoại còn bất tiện.

Từ ngày `09/12/2026` đến ngày `13/12/2026`, nhóm đã triển khai đợt cải tiến trực tiếp vào mã nguồn sản phẩm để giải quyết toàn bộ sáu nhóm phản hồi trên. Các thay đổi về hạ tầng CI/CD hay cảnh báo vận hành không được tính vào danh mục cải tiến trải nghiệm người dùng. Bảng 8.2 tổng hợp ánh xạ từ phản hồi người dùng sang các cải tiến thực tế và mã commit tương ứng trong kho mã nguồn.

**Bảng 8.2. Tổng hợp các cải tiến sản phẩm triển khai từ phản hồi vòng 1**

| Phản hồi / khó khăn ghi nhận | Cải tiến triển khai trong mã nguồn | Mã commit và ngày |
| --- | --- | --- |
| Đăng ký nhiều bước, yêu cầu PIN quá sớm; khó theo dõi số dư ví | Chuyển bước thiết lập PIN sang thời điểm thêm tài khoản ngân hàng đầu tiên; hiển thị trực tiếp số dư ví trên thanh điều hướng | `e4c2df4` (`09/12/2026`) |
| Chủ sân cần đặt lịch trực tiếp cho khách tại quầy | Bổ sung chức năng đặt sân hộ khách có tài khoản hoặc khách vãng lai, chọn trực tiếp khung giờ trên lịch sân | `e4c2df4` (`09/12/2026`) |
| Biểu mẫu tạo/tìm kèo và cơ chế thu phí chưa thuận tiện | Thiết kế lại luồng khám phá/tạo kèo, quản lý ứng viên và vòng đời phí; bổ sung xác nhận đồng ý phí, rút gọn nhập địa điểm và chọn lịch đặt sân liên kết | `70b5258`, `e5d1d2c` (`11/12/2026`); `24b1cca`, `a10f37c` (`12/12/2026`) |
| Khó tra cứu lại lịch đặt sân, kèo cá nhân và mời người chơi | Bổ sung tìm kiếm, lọc theo ngày/trạng thái/vai trò; đồng bộ giờ–địa điểm với đơn đặt sân và cải thiện hộp thoại mời | `b391e11` (`12/12/2026`) |
| Nhu cầu quản lý bài viết cá nhân và chia sẻ video | Bổ sung trang *Bài viết của tôi*, hỗ trợ đăng video trong bài viết, tin nhắn và tìm kèo; thống nhất bộ chọn ảnh/video | `9ac2bed`, `29fdc07`, `a10f37c` (`12/12/2026`) |
| Thao tác trên điện thoại và hội thoại media chưa mượt | Tối ưu bố cục đặt sân nhanh trên màn hình nhỏ; thêm nút gửi media một chạm, hộp xem ảnh, trạng thái tải và hiển thị video dọc | `760ddbd`, `af0d629`, `53ab5ac` (`13/12/2026`) |

Toàn bộ các cải tiến tại Bảng 8.2 đều đã được kiểm thử hồi quy và phát hành lên môi trường production trước khi tiến hành khảo sát vòng 2.

---

## 8.3. KẾT QUẢ ĐO LẠI VÀ SO SÁNH TRƯỚC – SAU

Sau khi triển khai đợt cải tiến lên hệ thống thật, nhóm tiến hành khảo sát vòng 2 bằng cùng bộ câu hỏi chuẩn và thu được **11 phiếu hợp lệ** với **91 lượt tác vụ thực giao** (gồm 39 lượt độc lập, 39 lượt có hỗ trợ và 13 lượt không hoàn thành; đã loại 19 lượt *"không được giao"* khỏi mẫu số). Bảng 8.3 trình bày đối chiếu định lượng giữa hai vòng thực nghiệm.

**Bảng 8.3. So sánh kết quả thực nghiệm người dùng trước và sau cải tiến**

| Chỉ số đánh giá | Vòng 1 — Trước cải tiến (14 phiếu) | Vòng 2 — Sau cải tiến (11 phiếu) | Chênh lệch |
| --- | ---: | ---: | ---: |
| Điểm SUS trung bình (thang 100) | 62,14 | **78,18** | **+16,04 điểm** |
| Tỷ lệ hoàn thành tác vụ độc lập | 47,86% (67/140) | **42,86%** (39/91) | −5,00 điểm phần trăm |
| Tỷ lệ hoàn thành tác vụ tính cả hỗ trợ | 91,43% (128/140) | **85,71%** (78/91) | −5,71 điểm phần trăm |
| Tỷ lệ hài lòng tổng thể (CSAT) | 92,86% (13/14) | **72,73%** (8/11) | −20,13 điểm phần trăm |

Từ số liệu tại Bảng 8.3, nhóm rút ra các nhận định khách quan như sau:

1. **Cảm nhận về tính dễ sử dụng (SUS) cải thiện rõ rệt:** Điểm SUS trung bình tăng mạnh **+16,04 điểm** (từ `62,14` lên `78,18`, tiệm cận sát ngưỡng mục tiêu `80` điểm), phản ánh các cải tiến về giao diện tìm kèo, hiển thị số dư ví, bộ lọc và thao tác trên điện thoại đã giúp người dùng đánh giá hệ thống mạch lạc và thân thiện hơn rõ rệt.
2. **Tỷ lệ hoàn thành tác vụ và CSAT giảm nhẹ, chưa đạt mục tiêu:** Tỷ lệ hoàn thành độc lập đạt `42,86%` (giảm `5,00` điểm phần trăm so với vòng 1, chưa đạt mục tiêu `≥ 90%`), tỷ lệ hoàn thành tính cả hỗ trợ đạt `85,71%` (giảm `5,71` điểm phần trăm) và CSAT đạt `72,73%` (giảm `20,13` điểm phần trăm). Điều này cho thấy dù giao diện dễ hiểu hơn, các luồng nghiệp vụ nhiều bước như tạo kèo kèm xác nhận phí, tạo giải đấu hoặc thao tác quản lý sân vẫn cần hướng dẫn trực quan ngay trong màn hình (onboarding/tooltip) để người dùng mới tự hoàn thành không cần hỗ trợ.
3. **Giới hạn của phép so sánh:** Cỡ mẫu hai vòng còn nhỏ (14 phiếu trước và 11 phiếu sau) và chưa bảo đảm đo ghép cặp trên cùng một tập người tham gia với cùng điều kiện thiết bị; ở vòng 2 có 19 lượt tác vụ không được giao theo vai trò. Do đó, kết quả chủ yếu khẳng định xu hướng cải thiện cảm nhận SUS trong nhóm mẫu khảo sát, chưa đủ cơ sở để kết luận toàn bộ các chỉ số đều tăng đồng đều. Các hạn chế này được sử dụng làm cơ sở đề xuất các hướng cải tiến tiếp theo cho hệ thống.
