# Hiện trạng dự án SmashPro để tư vấn chọn VPS

## Mục đích triển khai

SmashPro là đồ án nền tảng cầu lông, cần đưa lên Internet để demo và khảo sát với **lượng người dùng nhỏ trong giai đoạn đầu**. Ưu tiên chi phí thấp, chạy được các chức năng hiện có và có thể nâng cấp khi cần; chưa đặt yêu cầu phục vụ quy mô thương mại lớn hoặc có nhiều máy chủ dự phòng.

Chưa có số liệu đo tải, số người truy cập đồng thời, số request/giây hoặc dung lượng upload phát sinh mỗi tháng. Nhờ bên tư vấn đề xuất cấu hình khởi đầu phù hợp, nêu giới hạn và khả năng nâng cấp.

**Hệ điều hành VPS đã chọn: Debian 12 (Linux).** Phương án tư vấn cần phù hợp với môi trường này.

## Công nghệ và chức năng hiện có

| Thành phần | Hiện trạng |
|---|---|
| Hệ điều hành VPS | Debian 12 (Linux), đã được chọn. |
| Frontend | React + Vite + TypeScript; build thành file tĩnh, không có server render frontend. |
| Backend | Node.js + Express + TypeScript; CI hiện dùng Node.js 22. |
| Database | PostgreSQL 16, truy cập bằng Drizzle ORM và `pg`. |
| Realtime | Chat dùng WebSocket, cần duy trì kết nối và hỗ trợ reverse proxy WebSocket. |
| Tác vụ nền | Chạy trực tiếp trong tiến trình Node.js của backend, chưa tách thành dịch vụ worker riêng. |
| Lưu file | Filesystem cục bộ; chưa dùng S3, Cloudinary hoặc object storage. |
| Container | Docker Compose hiện chỉ cấu hình PostgreSQL; frontend/backend chưa có cấu hình đóng gói trong Compose này. |

Các chức năng chính: tài khoản và phân quyền Player/Chủ sân/Admin, tìm và đặt sân, ví/thanh toán/hoàn tiền, ghép trận, cộng đồng và ảnh bài viết, chat và gửi file, đánh giá, giải đấu. Có xử lý ảnh bằng `sharp`, gửi email OTP qua Resend và tích hợp thanh toán SePay/VNPay tùy cấu hình. Không có tác vụ AI/GPU trong luồng ứng dụng hiện tại.

## Yêu cầu chạy thường trực và worker

**Backend cần chạy thường trực ngay cả khi không có người truy cập.** API, WebSocket và worker dùng chung tiến trình; backend dừng hoặc bị nền tảng cho ngủ thì cả ba đều ngừng hoạt động.

Worker được kích hoạt theo lịch, không phải liên tục chiếm CPU để xử lý:

| Nhóm tác vụ | Chu kỳ hiện tại |
|---|---|
| Chuyển trạng thái booking; hết hạn kèo/lời mời và vòng đời trận ghép; vòng đời giải đấu; xử lý hoàn tiền | Mỗi nhóm khoảng 1 phút/lượt |
| Xử lý yêu cầu ví hết hạn | 30 giây/lượt |
| Quét doanh thu chủ sân, tự cộng ví hoặc tạo khoản chờ duyệt | 5 phút/lượt, tối đa 200 booking/lượt |
| Gửi email trong outbox | Mặc định 15 giây/lượt, điều chỉnh được trong database |
| Dọn avatar/media không còn sử dụng và dữ liệu xác thực/email cũ | Khoảng 1 giờ/lượt |

Một số job còn chạy ngay hoặc vài giây sau khi khởi động. Các job có truy vấn database dù lưu lượng truy cập thấp. Hiện chưa có số liệu đo CPU/RAM thực tế của các job. Ứng dụng chưa yêu cầu Redis hay message broker riêng cho các worker này.

## Ảnh, file và dữ liệu cần lưu bền

| Loại dữ liệu | Cách lưu hiện tại |
|---|---|
| Avatar | Trong `backend/uploads/avatars`, công khai qua `/uploads/avatars/...`. |
| Ảnh bài viết, file tin nhắn, bằng chứng riêng tư… | Trong thư mục do `PRIVATE_UPLOADS_DIR` chỉ định, gồm `media/` và `tmp/`; truy cập qua API có kiểm quyền. |
| Tài khoản, booking, ví, giao dịch, bài viết, tin nhắn và metadata file | Trong PostgreSQL. |

`PRIVATE_UPLOADS_DIR` phải là đường dẫn tuyệt đối, tồn tại và ghi được, nằm ngoài thư mục upload công khai. Không thể chỉ dùng ổ đĩa tạm mất dữ liệu khi restart/redeploy. Cần giữ dữ liệu database và file qua các lần cập nhật; backup phải bao gồm **cả database lẫn file upload** và có bản ngoài VPS.

Dung lượng ổ còn phải chứa hệ điều hành, dependency, bản build và log. Chưa thống kê tổng dung lượng dataset/ảnh mẫu hoặc tốc độ tăng dữ liệu khảo sát; đây là phần cần đo thêm trước khi chốt dung lượng lưu trữ.

## Các yêu cầu môi trường liên quan đến hosting

- Cần HTTPS vì cookie đăng nhập ở chế độ production được ép dùng `Secure`.
- Frontend gọi API cùng origin; cần phục vụ file tĩnh, fallback route SPA và chuyển tiếp `/api/`, `/uploads/` về backend, gồm kết nối WebSocket.
- Backend mặc định dùng cổng 3000; PostgreSQL có thể chạy cùng VPS hoặc riêng tùy phương án tư vấn.
- Có cấu hình kết nối PostgreSQL, bí mật xác thực, đường dẫn file, email và thanh toán bằng biến môi trường. Production bắt buộc cấu hình Resend và các bí mật OTP/PIN.
- Cần kết nối ra ngoài để gửi email và gọi dịch vụ thanh toán; nếu thử thanh toán/webhook thì cần địa chỉ HTTPS công khai. Phạm vi đồ án ưu tiên demo/sandbox.
- Build frontend/backend và seed dữ liệu là tác vụ chuẩn bị, có thể thực hiện riêng trước khi phục vụ khảo sát; không phải tải thường trực của ứng dụng.

## Nội dung cần bên tư vấn đề xuất

Với hiện trạng trên, nhờ tư vấn **CPU, RAM, dung lượng SSD/NVMe, băng thông và chi phí tháng** cho môi trường đồ án/khảo sát ít người dùng; cho biết có phù hợp chạy frontend, backend và PostgreSQL chung một VPS không. Đồng thời nêu chính sách backup, khả năng tăng RAM/ổ đĩa và những số liệu cần cung cấp thêm để chọn gói chính xác hơn.
