# Responsive trang báo cáo — 2026-11-30

Yêu cầu trực tiếp: sửa responsive `/admin/reports`. Cột dùng width bị co khiến ngày giờ, tiêu đề và nút xử lý bị bẻ chữ, hàng cao khó đọc.

Đã đặt minWidth theo nội dung, giữ ngày giờ/trạng thái/thao tác trên một dòng; tiếp tục dùng cuộn ngang của DataTable chung. Căn giữa ô theo chiều dọc, nút xử lý cao 44px; drawer cho phép ngắt chuỗi dài. Giữ bộ lọc, phân trang, handler, quyền và API.

Kiểm chứng: build, lint/check:ui đạt (còn cảnh báo có sẵn); 15/15 Playwright với API giả lập đạt, gồm 320/390/768/1280px, không tràn viewport, ngày giờ không vỡ dòng, nút đủ vùng bấm và mở drawer được sau khi cuộn ngang. Không xuất dữ liệu người dùng thật hoặc thay đổi dữ liệu backend; chưa kiểm chứng lại bằng dữ liệu backend thật trong lượt này. Không commit/push.
