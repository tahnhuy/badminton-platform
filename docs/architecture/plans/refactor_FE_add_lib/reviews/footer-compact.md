# Footer gọn cho giao diện ứng dụng — 04/12/2026

Yêu cầu: làm lại footer, phù hợp với web cộng đồng thay vì một khối quảng bá lớn ở mọi trang. Phạm vi chỉ trình bày/điều hướng phụ; không đổi API, dữ liệu, query hoặc chức năng.

- `SiteFooter` dùng nền sáng, viền nhẹ, logo/bản quyền và một nhóm liên kết. Xóa slogan lớn, sân trang trí, badge vai trò và hàng thông điệp lặp. Không tạo hotline, mạng xã hội, chính sách hoặc trang hỗ trợ chưa tồn tại.
- Mobile dùng native details/summary, mặc định đóng, mở được bằng bàn phím; liên kết giữ vùng chạm ít nhất 44px. Footer Player chừa khoảng trống cho nút chat nổi.
- Player/Owner tiếp tục dùng cùng footer. Giữ nguyên mọi đích liên kết trước đó; Owner giữ `facilityId` trong query.
- `/feed` có infinite loading nên bỏ footer cuối trang, thay bằng ba liên kết tiện ích và bản quyền trong cột bên desktop. Trên mobile các đích vẫn có ở điều hướng chính/menu tài khoản. Tin nhắn tiếp tục không có footer; landing giữ footer công khai riêng.
- Các consumer được kiểm tra: Player shell, Owner shell và bảng tin. Hai thay đổi tooltip chat từ yêu cầu trước vẫn được giữ, không thuộc đợt footer này.

Kiểm chứng: **43/43 test Player/Owner/Feed PASS**, gồm 320/390/768/1024/1280/1440px, các đích liên kết/Owner query, vùng chạm, tránh nút chat nổi, disclosure bàn phím và feed tự tải bài. Build, lint/check:ui và git diff --check PASS (cảnh báo lint/chunk baseline còn nguyên). Dev thật 1280/390px: footer 109/198px khi thu gọn, không tràn ngang, không có page error; bảng tin không còn footer cuối trang. Không reset/seed DB, không đổi dependency; landing và phần không có consumer của footer giữ nguyên. Code, test và bàn giao được commit cùng đợt; nhánh bàn giao `refactor/ui-wave-2` trên `origin`.
