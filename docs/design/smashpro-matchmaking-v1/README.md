# Tìm kèo v1 — bản mẫu giai đoạn 2

Ngày: 10/12/2026. Nhánh: `feat/matchmaking-redesign`. Trạng thái: **Bản nháp để xem xét**, chưa tích hợp vào sản phẩm.

Theo hướng A đã chọn: xanh rừng, điểm nhấn xanh vàng/nét sân, nội dung rõ và chuyển động nhẹ. Nghiệp vụ sở hữu tại [PRD §16](../../features/matchmaking/matchmaking/prd.md#16-thiết-kế-lại-tìm-kèo--đặc-tả-nghiệp-vụ-giai-đoạn-1); tiến độ tại [kế hoạch 23 §18](../../plans/23_thiet-ke-lai-tim-keo.md#18-giai-đoạn-2--bản-mẫu-giao-diện-để-review).

## Mở bản mẫu

Tại thư mục gốc dự án:

```bash
python3 -m http.server 5182 --bind 127.0.0.1 --directory docs/design
```

Mở [bản mẫu trên máy](http://localhost:5182/smashpro-matchmaking-v1/). Cần HTTP để trình duyệt tải mã giao diện và bộ biểu tượng; không mở bằng `file://`.

Không cần khởi động phần xử lý phía máy chủ, tài khoản, cơ sở dữ liệu hay cài thư viện. Chỉ mở các tệp tĩnh trên máy; không xuất bản trang. Các tên người, sân và số tiền đều minh họa; không lấy từ dữ liệu máy chủ. Đặt lại mẫu hoặc tải lại trang sẽ xóa mọi thay đổi minh họa.

## Các màn hình và cách bấm thử

| Màn hình | Điểm vào | Nội dung xem thử |
|---|---|---|
| Khám phá | `#kham-pha` | Bộ lọc gọn; lịch, trình, suất, địa điểm và phí trên thẻ; bộ chọn trạng thái tải/rỗng/lỗi cuối danh sách |
| Tạo kèo | Nút Đăng kèo | Một biểu mẫu chia nhóm; lịch/khu vực → số tuyển → phí/cách thu → nội dung/ảnh tùy chọn; xem trước trên máy tính |
| Chi tiết người xem | Nút Xem kèo | Phí có đơn vị, phụ thu, thông tin sân tùy chọn; xin tham gia → chờ duyệt → hủy yêu cầu |
| Kèo của tôi | `#keo-cua-toi` | Cần xử lý / Đang tuyển / Sắp chơi / Lịch sử; công việc và tiến trình có thể giao nhau |
| Quản lý chủ kèo | `#quan-ly` | Tổng quan trước danh sách; người đã nhận/yêu cầu/lời mời; thu trực tiếp, loại người, chốt/tuyển bù, sửa số tuyển |
| Chi phí | `#chi-phi` | Thu ví/thu ngoài/chưa trả, tiền đang giữ, khoản phải hoàn và phần chủ có thể nhận |

Ví dụ thu phí chung: bốn người được nhận, phí 70.000đ/người. Hai người trả ví, một người chủ xác nhận thu trực tiếp, một người thu ví thất bại nhưng vẫn giữ suất.

1. Trong Quản lý, xác nhận thu trực tiếp cho người chưa trả; xem thay đổi nhãn và số tiền thu ngoài ở Chi phí.
2. Loại một người đã trả ví: suất giảm ngay, khoản hoàn nằm riêng. Kèo vẫn đóng tới khi chủ bấm Mở tuyển bù.
3. Mở tuyển bù, vào Yêu cầu để nhận người mẫu rồi chốt. Khoản chưa trả vẫn hiện riêng; mẫu không chạy tác vụ thu ví.
4. Trong Chi phí, nút Nhận bị khóa trước buổi. Dùng **Thời điểm → Sau buổi** ở thanh điều khiển bản mẫu trên cùng, rồi bấm nhận và xác nhận; không tự chuyển khi chỉ đổi thời điểm. Không nhận lại lần hai.
5. Chọn **ví dụ buổi chia chi phí**: thu trước 80.000đ, thực tế 75.000đ/người, gồm chủ và ba bạn. Bấm đối chiếu để thấy hoàn 5.000đ/người, nguồn ví/trực tiếp riêng; 10.000đ hoàn ví được giữ lại ngoài phần 150.000đ thuộc chủ. Đây là ví dụ khác, không đổi giá kèo đã có người tham gia.

## Ngôn ngữ hiển thị

Toàn bộ nhãn, hướng dẫn, thông báo và nội dung xem thử dùng tiếng Việt. Dùng “Lịch đặt sân của tôi”, “Chọn lịch đặt sân”, “chia chi phí”, “xem thử”; không dùng tiếng Anh thay cho các khái niệm này. Giữ tên riêng SmashPro và tên thư viện khi mô tả kỹ thuật. Ngày hiển thị theo ngày/tháng/năm, giờ theo dạng 24 giờ. Lịch chọn ngày có tháng, thứ và tên nút bằng tiếng Việt; không phụ thuộc thiết lập tiếng Anh của trình duyệt. Nút chọn ảnh cũng có nhãn tiếng Việt.

## Bố cục, chuyển động và khả năng sử dụng

- Máy tính: lưới hai cột, biểu mẫu/xem trước hai cột; chi tiết và chi phí có cột hành động riêng. Điện thoại: một cột, lọc bằng bảng trượt từ dưới lên; biểu mẫu cuộn với tiêu đề/nút lưu cố định, vẫn có cả tạo chưa công khai và đăng tìm người.
- Chữ nội dung tối thiểu 12px; nhãn trang trí in hoa 11px, theo thang DS01. Dùng Inter, hệ màu và độ bo góc hiện có. Trạng thái tiền có chữ, không chỉ dựa vào màu.
- Thẻ xuất hiện 240ms, lệch nhịp 45ms; khi trỏ chuột nâng 2px; hộp thoại 180ms; phản hồi nút 160ms. Không thị sai, hiệu ứng lặp hoặc âm thanh. `prefers-reduced-motion` tắt các chuyển động.
- Hộp thoại giữ vị trí bàn phím trong vùng đang mở, đóng bằng phím Esc; nút biểu tượng có tên truy cập, ô nhập có nhãn, lỗi có vùng thông báo. Lỗi giờ kết thúc đưa vị trí bàn phím về trường; nhãn tiền trước buổi ghi phần dự kiến, không tuyên bố có thể nhận ngay.
- Có khung chờ tải, trạng thái rỗng, lỗi và thử lại cho danh sách. Không dùng số liệu cộng đồng hay huy hiệu tin cậy giả làm điểm nhấn.

## Phạm vi và hướng đưa vào phần giao diện

Đây là HTML/CSS/JS độc lập trong thư mục thiết kế theo quy ước bản mẫu có sẵn. Không đưa vào phần ứng dụng đang chạy. Các đường dẫn sau dấu `#` phục vụ xem mẫu, **không xác lập thêm đường dẫn sản phẩm**. `app.js` chỉ đổi dữ liệu trong bộ nhớ; không gọi API, không tải ảnh lên máy chủ, không gửi tin hoặc thông báo và không tạo giao dịch. Chọn ảnh chỉ hiện tên tệp. Tạo bài chỉ kiểm tra biểu mẫu rồi hiện thông báo, chưa lưu bài.

Mẫu minh họa các trạng thái và vị trí thao tác, không phải máy trạng thái nghiệp vụ hay mô hình tính tiền để sao chép sang phần xử lý phía máy chủ. Chưa bao phủ cạnh tranh giữ suất, thử lại hoặc chống xử lý lặp, lịch trùng, mọi quyền xem/rút, hoàn thành công/thất bại, thu thêm, lịch sử đặt sân cũ, phân trang hoặc dữ liệu lớn. Các phần này tiếp tục theo đặc tả nghiệp vụ và kỹ thuật và kiểm thử thật khi triển khai. Không coi kết quả chạy mẫu là bằng chứng nghiệp vụ sản phẩm đã chạy đúng.

Khi tích hợp ở giai đoạn 4: React/TypeScript theo nhóm chức năng; Tailwind/DS01 cùng bố cục và bộ lọc dùng chung; shadcn/Radix Dialog/Sheet/Tabs; Motion cho chuyển động; RHF/Zod cho biểu mẫu; TanStack Query cho trạng thái từ máy chủ; Sonner cho phản hồi. Dùng thư viện đã có, không thêm thư viện phụ thuộc, không sao chép CSS của bản mẫu vào ứng dụng. Thời gian, quyền và kết quả thu tiền do máy chủ xác nhận.

Tài sản: phông chữ, biểu tượng trang và biểu tượng quả cầu tái dùng từ `../smashpro-auth-v1/assets/`; `icons.svg` dùng Lucide hiện có theo [giấy phép ISC](../smashpro-auth-v1/assets/Lucide-LICENSE.txt), phông chữ theo [Inter OFL](../smashpro-auth-v1/assets/Inter-OFL.txt). Minh họa sân là SVG trong mẫu, không lấy ảnh sân/người thực.

## Kiểm tra đã thực hiện

Kiểm tra Chrome không mở cửa sổ bằng Playwright có sẵn, không chạy cấu hình e2e khởi động phần xử lý phía máy chủ. Năm màn chính và biểu mẫu tạo ở 320/390/1024/1280px không tràn ngang; thẻ đầu ở khoảng 544px trên khung nhìn 390px. Đã thử lọc trên điện thoại, trạng thái danh sách, điền lịch đặt sân, chia chi phí tùy chọn, chờ duyệt, thu ngoài, loại/trả suất, tuyển bù/chốt, giới hạn sửa số tuyển, chặn/nhận tiền và hủy kèo. Kiểm tra Esc, trả vị trí bàn phím và giảm chuyển động. Không ghi nhận lỗi JS/tài nguyên hoặc yêu cầu ghi dữ liệu trong lượt kiểm tra. Ảnh chụp và chương trình kiểm tra lưu ở `/tmp`, không đưa vào kho mã nguồn.

Đây là kiểm tra bản mẫu; chưa kiểm thử phần xử lý phía máy chủ, cơ sở dữ liệu, giao dịch thật hoặc đánh giá khả năng tiếp cận đầy đủ. Cộng đồng, tài khoản, sân và giải đấu không bị thay đổi.

Sau khi chỉnh ngôn ngữ: đã thử trên trình duyệt đặt tiếng Anh để kiểm tra nhãn tiếng Việt, lịch chọn ngày, nhập ngày/tháng/năm và giờ 24 giờ, thông báo nhập sai, tự điền lịch đặt sân và chia chi phí. Biểu mẫu và lịch chọn ngày không tràn ngang ở 1280/390/320px; không có lỗi JavaScript.
