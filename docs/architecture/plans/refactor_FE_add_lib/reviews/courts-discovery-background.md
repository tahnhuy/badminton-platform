# Nền trang tìm sân — 12/12/2026

**Yêu cầu được người dùng cho thực hiện:** áp dụng nền xanh nhạt tương tự Tìm bạn chơi cho `/courts`; chỉ local, kiểm tra/commit, chưa push.

**Trước sửa:** trang sân dùng nền phẳng của shell; khoảng trống quanh tiêu đề/lọc/thẻ thiếu nhịp. Thẻ cơ sở, tìm kiếm/lọc/sắp xếp, lưới/danh sách và luồng đặt sân hiện có cần được giữ.

**Phạm vi:** tách đúng lớp nền đã dùng ở Tìm bạn chơi thành `DiscoverySurface` dùng chung cho hai trang. Nền xanh nhẹ xuyên suốt, dải cong mờ ở mép và hòa dần vào footer. Người dùng bổ sung yêu cầu banner riêng: minh họa không gian sân/lưới/ánh đèn theo cùng phong cách bán hiện thực tông xanh, khác với nhân vật ở Tìm bạn chơi. Dùng imagegen tích hợp, lưu ảnh tối ưu và prompt trong dự án. Thay tiêu đề đơn giản bằng CourtDiscoveryHero, giữ nguyên nhãn/mô tả và không thêm chức năng hoặc số liệu giả. Không sửa thẻ hoặc điều khiển. Không thay query/cache/URL, state, quyền, đặt sân, API, DB hoặc thư viện.

**Consumer và cleanup:** CourtSearchPage dùng wrapper mới; MatchmakingPage thay markup nền cũ bằng cùng wrapper, giữ nguyên class/màu/kích thước lớp nền. Không có CSS global hoặc nền trùng. Đăng ký check:ui cho nền dùng chung và CourtDiscoveryHero; shared shell và các trang Booking khác giữ nguyên.

**DONE kỹ thuật, chờ người dùng đánh giá thẩm mỹ — phạm vi kiểm chứng:** build/lint/check:ui; bộ giao diện tìm sân và danh sách tìm bạn chơi mô phỏng, gồm lọc/lịch/tiện ích, URL, phân trang, lỗi/rỗng và đổi dạng xem. Xem API local thật ở 390/768/1280/1800px; kiểm tra không tràn ngang hoặc lớp nền cản thao tác. Không seed/reset DB hoặc đặt sân để thử nền. Ảnh/log chỉ nằm ngoài Git.

**Kết quả:** 38/38 ca tìm sân (gồm bốn ca banner mới) và 29/29 ca danh sách tìm bạn chơi đạt; build/lint/check:ui 371 tệp đạt. Lượt đầu trước khi tích hợp banner có một ca thiếu heading trong thời hạn chờ; chạy lại đầy đủ sau tích hợp đạt, không sửa kỳ vọng hoặc logic sản phẩm để bỏ qua ca đó. Cấu hình kiểm thử chỉ chạy frontend với API mô phỏng; không khởi động backend/reset DB. Cấu hình cũ locations bị Vite khóa vì dịch vụ local đang chạy; dùng cấu hình facility-local có bypass-lock sẵn, không dừng dịch vụ người dùng.

API local thật: đã xem ảnh ở 390/768/1280/1800px, danh sách 57 cơ sở, ảnh thẻ, mở/đóng Tiện ích và hồi quy trang tìm bạn chơi. Không tràn ngang/page error hoặc ghi đặt sân/tài chính; chỉ hoạt động phiên/presence bình thường. Bộ kiểm tra đầu chờ cả ảnh lazy ngoài màn hình nên chưa hoàn tất; sửa bộ quan sát chỉ chờ ảnh đầu, không sửa sản phẩm hoặc cơ chế tải ảnh.

Ảnh banner là minh họa giả định, tạo bằng imagegen tích hợp, tối ưu WebP 1920×640 (74.034 byte); tài sản và prompt đầy đủ ở `frontend/src/assets/courts-hero-v1.*`. Không thêm dependency hoặc mã backend/API/schema/seed. Gỡ PageHeader tại riêng trang sân nhưng giữ component shared vì còn consumer. Không lưu ảnh/log kiểm chứng vào Git. Chỉ commit local, chưa push.

**Thử tay:** mở `/courts` ở máy tính/điện thoại, xem banner và nền nối tới danh sách; chọn khu vực/ngày/tiện ích, đổi lưới/danh sách rồi mở cơ sở; mở lại với `matchId` và kiểm tra ngữ cảnh/đường đặt sân giữ nguyên. Những thao tác đặt sân/thanh toán thực tế không được thực hiện để kiểm tra nền/banner.
