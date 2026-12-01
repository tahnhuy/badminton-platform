# Accordion cấu hình — 2026-11-30

Yêu cầu trực tiếp: chuyển trang `/admin/configs` sang Accordion. Trước đây tất cả nhóm luôn hiển thị khiến trang dài; cần thu gọn nhóm mà vẫn giữ thao tác chỉnh sửa sẵn có.

Dùng primitive Accordion của Radix qua shared UI wrapper. Mỗi nhóm nghiệp vụ là một mục, có mô tả, số cấu hình và mũi tên trạng thái. Cho phép mở nhiều nhóm, mặc định thu gọn tất cả nhóm (theo yêu cầu bổ sung của người dùng), có nút mở/thu gọn tất cả. Tìm kiếm/lọc tự mở nhóm để lộ kết quả. Content forceMount và ẩn khi đóng để không mất bản nháp khi thu gọn. Điều khiển được bằng bàn phím và có aria-expanded; bố cục header xuống dòng trên mobile.

Giữ card, khóa, giá trị, quyền, validation, thứ tự lưu, service/API và các cấu hình ẩn. Không thêm dependency, không thay dữ liệu backend. Build/lint/check:ui đạt; 16/16 kiểm thử Playwright đạt với API giả lập ở 390/1280px, gồm đóng/mở bằng bàn phím, giữ bản nháp và tìm kiếm; build/lint/check:ui. Không commit/push.
