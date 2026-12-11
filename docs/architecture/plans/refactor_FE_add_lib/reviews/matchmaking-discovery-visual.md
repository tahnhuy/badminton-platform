# Tìm kèo — làm đẹp danh sách 12/12/2026

Người dùng cho triển khai [kế hoạch 5 giai đoạn](../../../../plans/23_ke-hoach-lam-dep-trang-tim-keo.md). Ảnh là tham khảo, không lấy số liệu/trạng thái/chức năng giả thành yêu cầu. Chỉ local, kiểm tra/commit từng giai đoạn, chưa push.

**Trước sửa:** tiêu đề đơn giản, thẻ danh sách V2 dùng `ModernRecruitmentCard` gần như bản chi tiết, ảnh chỉ hiện trong detail. Khi chỉ có một kèo, thẻ dài và mảng trắng lớn làm trang thiếu nhịp; bộ lọc đã có hành vi đúng cần giữ.

**Hướng chốt theo yêu cầu triển khai:** phần đầu trang nền xanh nhẹ, đồ họa sân/vợt/cầu dùng lại `CourtRallyArt` và biểu tượng hiện có; không thêm ảnh stock/thư viện. Một danh sách ngang trên máy tính, ảnh nhỏ ở điện thoại, hành động/giá rõ. Giữ tiêu đề Tìm bạn chơi, Tìm đồng đội, Kèo của tôi và các đường dẫn hiện hành.

**Consumer:** `MatchDiscoveryCard` dùng ở trang danh sách; `MatchPostCard` dùng `ModernRecruitmentCard` cả khi không phải discovery. Vì vậy thêm thẻ gọn chỉ tại discovery, giữ bản chi tiết và consumer khác nguyên vẹn. Menu, formatter phí/thời gian, ảnh có quyền và callback dùng lại. Nhánh legacy giữ cách diễn giải số chỗ/phí cũ.

**Bảo vệ:** request/cache/retry, tự lọc 400ms, xác nhận ngày giờ, URL/sort/page, quyền, tham gia, thu/hoàn và thông báo không đổi. Người dùng yêu cầu bỏ tự trừ ví nhưng muốn sửa sau; không lẫn việc đó vào UI hoặc viết nhãn làm người dùng tưởng cơ chế đã đổi.

**Kiểm tra dự kiến:** 390/768/1280/1440px; không ảnh/ảnh lỗi/ảnh dọc, 0/1/nhiều bài, tên dài, các mô hình phí, người xem/chủ, bàn phím/giảm chuyển động. Dùng API mô phỏng cho biên và API local thật chỉ đọc; không seed/reset DB. Kết quả từng giai đoạn và giới hạn thực tế được cập nhật ở kế hoạch/bàn giao, chưa coi bộ test cũ là bằng chứng cho mã mới.
