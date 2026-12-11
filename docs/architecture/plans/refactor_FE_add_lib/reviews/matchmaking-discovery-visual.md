# Tìm kèo — làm đẹp danh sách 12/12/2026

Người dùng cho triển khai [kế hoạch 5 giai đoạn](../../../../plans/23_ke-hoach-lam-dep-trang-tim-keo.md). Ảnh là tham khảo, không lấy số liệu/trạng thái/chức năng giả thành yêu cầu. Chỉ local, kiểm tra/commit từng giai đoạn, chưa push.

**Trước sửa:** tiêu đề đơn giản, thẻ danh sách V2 dùng `ModernRecruitmentCard` gần như bản chi tiết, ảnh chỉ hiện trong detail. Khi chỉ có một kèo, thẻ dài và mảng trắng lớn làm trang thiếu nhịp; bộ lọc đã có hành vi đúng cần giữ.

**Hướng chốt theo yêu cầu triển khai:** phần đầu trang nền xanh nhẹ, đồ họa sân/vợt/cầu dùng lại `CourtRallyArt` và biểu tượng hiện có; không thêm ảnh stock/thư viện. Một danh sách ngang trên máy tính, ảnh nhỏ ở điện thoại, hành động/giá rõ. Giữ tiêu đề Tìm bạn chơi, Tìm đồng đội, Kèo của tôi và các đường dẫn hiện hành.

**Consumer:** `MatchDiscoveryCard` dùng ở trang danh sách; `MatchPostCard` dùng `ModernRecruitmentCard` cả khi không phải discovery. Vì vậy thêm thẻ gọn chỉ tại discovery, giữ bản chi tiết và consumer khác nguyên vẹn. Menu, formatter phí/thời gian, ảnh có quyền và callback dùng lại. Nhánh legacy giữ cách diễn giải số chỗ/phí cũ.

**Bảo vệ:** request/cache/retry, tự lọc 400ms, xác nhận ngày giờ, URL/sort/page, quyền, tham gia, thu/hoàn và thông báo không đổi. Người dùng yêu cầu bỏ tự trừ ví nhưng muốn sửa sau; không lẫn việc đó vào UI hoặc viết nhãn làm người dùng tưởng cơ chế đã đổi.

**Kiểm tra dự kiến:** 390/768/1280/1440px; không ảnh/ảnh lỗi/ảnh dọc, 0/1/nhiều bài, tên dài, các mô hình phí, người xem/chủ, bàn phím/giảm chuyển động. Dùng API mô phỏng cho biên và API local thật chỉ đọc; không seed/reset DB. Kết quả từng giai đoạn và giới hạn thực tế được cập nhật ở kế hoạch/bàn giao, chưa coi bộ test cũ là bằng chứng cho mã mới.

**Review sau triển khai:** chỉ nhánh V2 của discovery dùng thẻ mới; `ModernRecruitmentCard`, form, chi tiết/quản lý, formatter, menu và shared primitives không bị sửa. Đã thay PageHeader và skeleton cũ tại discovery; giữ các component dùng chung vì còn consumer khác. Năm component riêng được đăng ký check:ui, không thêm thư viện hoặc CSS ghi đè toàn cục. Bổ sung trả focus khi tải lại bằng bàn phím; vẫn khóa nút và giữ đúng request, không giành focus khi người dùng đã chuyển sang ô khác.

**Bằng chứng trước bàn giao cuối:** build/lint/check:ui 369 tệp và 25 ca danh sách đạt. Nội dung dài ở bốn kích thước, chữ lớn 125%, ảnh đầu theo thứ tự/ảnh lỗi, phân biệt giá 0 với chưa biết tiền, phân trang và giảm chuyển động được kiểm tra qua API mô phỏng. API local thật trả danh sách rỗng với điều kiện mặc định và một bài đã qua giờ khi bật xem lịch sử; đã xem ảnh ở 390/768/1280px, kiểm tra thêm 1440px và lối mở/đóng form. Chỉ đọc nghiệp vụ, không tạo lịch/bài hoặc thu tiền. Hồi quy cuối 99/99 ca giao diện mô phỏng đạt trên bốn tệp; bộ UI_ONLY không chạy backend hoặc reset DB. Build/lint còn cảnh báo cũ ngoài phạm vi nhưng không có lỗi chặn. Không chạy lại bộ nghiệp vụ backend. Năm giai đoạn hoàn tất kỹ thuật, chờ người dùng kiểm thử local; chưa push.

**Phản hồi người dùng 12/12/2026 — đã áp dụng, chờ đánh giá thẩm mỹ:** bản đầu không đạt thẩm mỹ; yêu cầu người đang đánh cầu. Bỏ quả cầu trong vòng tròn/nét sân ở hero, dùng một người minh họa bán hiện thực hòa trong nền xanh/lưới sân từ imagegen tích hợp theo ảnh tham khảo mới; ảnh hai người đã bị từ chối, không đưa vào dự án; bỏ bộ lọc chồng lên hero và căn thẳng hàng. Giữ nghiệp vụ, kiểm tra ảnh/bố cục/console/API và nghiệm thu lại; không dùng 99 ca đã đạt để khẳng định bản thiết kế đã được chấp nhận.

Ảnh cuối được tối ưu WebP 1920×640 (65.820 byte), prompt nguồn lưu cạnh tài sản. Hero dùng ảnh trang trí và chữ/nút HTML, max-width nội dung 1440px; màn hẹp hình nằm dưới nội dung, màn rộng giữ đủ đầu/vợt trong khung. Bộ lọc nằm riêng, căn với danh sách và giảm bóng. EmptyState có className tùy chọn để discovery giảm padding; mặc định các consumer khác không đổi. Kiểm tra API local thật chỉ đọc: 0 bài đang tuyển và một bài đã hết hạn; không có page error hoặc ghi nghiệp vụ trong lối vào form.

Kiểm chứng sau sửa: 103/103 ca giao diện mô phỏng đạt; build/lint/check:ui đạt. Bổ sung bốn ca kiểm tra ảnh decode thành công, chỉ một ảnh hiển thị theo màn hình, bộ lọc không đè hero và lối vào form/hoạt động; không kiểm tra bằng tên class. Đã xem bố cục thật ở 390/768/1280/1800px. Lỗi khác chưa được mô tả cụ thể vẫn chờ bước tái hiện, không tự đổi nghiệp vụ để xử lý giả định.

**Phản hồi nối nền 12/12/2026:** người dùng muốn nền xanh nhạt xuyên suốt, không chỉ trong banner. Dùng cùng lớp nền ở discovery, bỏ nền/viền riêng của hero và mask cạnh dưới ảnh, thêm đường cong nhạt ở mép. Không tạo ảnh mới hoặc sửa global shell; kiểm tra rỗng/có kết quả và responsive, giữ logic.

Nối nền đã kiểm chứng với API thật ở 390/768/1280/1800px (rỗng/có bài lịch sử, mở form, không ghi nghiệp vụ), đã xem ảnh; 29 ca danh sách và 4 ca hero sau tinh chỉnh đạt, build/lint/check:ui đạt. Chỉ thay hai tệp trình bày discovery, mask hai lớp không xung đột; đáy trang hòa vào footer, không sửa shared shell. Chờ đánh giá thẩm mỹ của người dùng, chưa push.

**Hiện sẵn Hình thức thu — yêu cầu 12/12/2026:** bỏ details/summary trong form tạo, giữ ô chọn và giải thích luôn hiển thị cho cả phí chung/chia thực tế. Không đổi mặc định, giá trị, payload, thu/hoàn hoặc backend. Cập nhật kiểm thử tạo trên hai kích thước và chọn ví: 3/3 ca đạt; build/lint/check:ui đạt. Đã mở form local thật ở 390/1280px, xem trường hiển thị trực tiếp, không gửi bài/thu tiền; đã xem ảnh, không tràn ngang. Chỉ commit local, chưa push.
