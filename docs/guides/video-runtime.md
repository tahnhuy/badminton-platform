# Chạy chức năng video

Backend cần FFmpeg và ffprobe trên máy chạy Node. Trên Ubuntu/Debian:

```sh
sudo apt-get update
sudo apt-get install -y ffmpeg
ffmpeg -version
ffprobe -version
```

Có thể chỉ định đường dẫn binary bằng `FFMPEG_PATH` và `FFPROBE_PATH` trong môi trường backend. Không cài vào frontend, không cần npm package mới. Nếu thiếu binary, video trả lỗi 503 có thông báo, ảnh/tài liệu vẫn hoạt động. Sau thay đổi env cần khởi động lại backend.

Áp dụng migration theo quy trình sao lưu của dự án trước khi dùng writer mới. Migration 0057 thêm bảng/metadata VIDEO; không rollback về binary cũ không đọc được VIDEO sau khi đã phát sinh dữ liệu. Có thể tắt upload mới trong Admin để dừng phát sinh, vẫn giữ reader/media cũ.

Admin → Cấu hình hệ thống → Cộng đồng → **Cho phép gửi video** điều khiển cả bài viết/tin nhắn/đăng kèo. Bật để sửa dung lượng/số lượng/thời lượng, mặc định **100 MB – 2 video – 5 phút**. MB trên UI tương ứng MiB. Trần kỹ thuật 200 MiB × 4 video, 30 phút/video; không có quota theo ngày.

Nếu có Nginx, đặt `client_max_body_size 820m;` cho API upload tương ứng để đủ trần Admin cộng overhead; backend vẫn kiểm tra policy nhỏ hơn hiện hành. Timeout upload/proxy nên phù hợp đường truyền thực tế (ví dụ 300 giây), không để vô hạn. Để Node process có quyền ghi vào PRIVATE_UPLOADS_DIR, nằm ngoài public root. Video được stream xuống đĩa và phát theo byte range; không cấu hình public static cho video/poster.

MP4 H.264 (8-bit 4:2:0), âm thanh AAC hoặc không audio được nhận; MOV/HEVC/WebM chưa hỗ trợ. Server không chuyển mã trên cấu hình 1 core/2 GB. Kiểm tra dung lượng trống/log và backup private media cùng DB; không xóa file đang có row/evidence để lấy chỗ.

Kiểm thử dùng PostgreSQL local. Có thể chỉ định database mới không đụng dữ liệu test cũ:

```sh
TEST_DATABASE_URL=postgres://badminton_user:badminton_password@localhost:5433/badminton_test_video npm test --prefix backend -- src/__tests__/video-media.test.ts
```

Tên database phải là `badminton_test` hoặc bắt đầu `badminton_test_`; runner tự tạo và chạy migration, chỉ truncate database test được chỉ định. File thử tạo bằng FFmpeg, nằm trong tmp và được dọn. Fixture MP4 nhỏ trong frontend/e2e/fixtures chỉ dùng cho kiểm thử giao diện.
