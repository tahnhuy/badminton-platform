# Chi tiết cơ sở — gallery nhỏ và thông tin nền trắng

Ngày: 2026-12-06. Phạm vi được người dùng duyệt qua mẫu `docs/design/facility-gallery-preview/index.html` và yêu cầu áp dụng vào dự án. Trạng thái: DONE (hoàn tất kỹ thuật, chưa commit).

## Phạm vi và nhận xét

Hero trước đây dùng nền xanh, thông tin trái/ảnh phải. Ảnh lớn dùng thumbnail 800 px nên có thể mờ khi kéo rộng. Mẫu được duyệt đặt gallery trái/thông tin phải trên nền trắng, khung 16:10 và thumbnail nhỏ; không dùng gallery toàn chiều ngang. Áp dụng riêng trang Player, không đổi viewer Owner/Admin.

Giới hạn container trang 1280 px; gallery không vượt khoảng 620 px trên desktop. Dùng token DS01, `ImageSlide`, `ImageLightbox` và `AuthorizedImage` hiện có. Gallery lớn/lightbox đọc `url`; dải thumbnail dùng `thumbUrl`. Giữ chuyển ảnh bằng nút, bàn phím, swipe và trả focus khi đóng dialog. Số ảnh lấy từ API; thiếu ảnh giữ fallback. Ảnh gốc ít chi tiết vẫn có thể mờ, không tạo thêm chi tiết qua CSS.

## Hành vi giữ nguyên

- Không sửa backend, API, hook truy vấn, polling, cache, xác thực hoặc logic đặt sân.
- Giữ ngày, cửa sổ giờ, thời lượng, sân/giờ chọn, điều kiện khả dụng, bảo trì, giá và bước xác nhận hiện có.
- Giữ panel desktop, sheet/mobile bar, đường dẫn `#dat-san`, và `matchId` khi quay lại/tiếp tục đặt.
- Giữ breadcrumb, quay lại, thanh mục, sân/lịch/tiện ích/quy định/vị trí, thẻ giờ mở cửa và giá tham khảo.
- CTA mới chỉ tới `#lich-san`, không tạo hold/booking hoặc tự chọn sân. Chỉ đường dùng cùng URL Google Maps của mục Vị trí.
- Không thêm chia sẻ/lưu sân của HTML mẫu. Không đưa dữ liệu mẫu vào runtime.
- Loading skeleton cập nhật thứ tự gallery trước; lỗi/thử lại và dữ liệu thiếu giữ nguyên.

## Kiểm chứng

- `npm run lint`: PASS (còn các warning hiện hữu ngoài phạm vi); `check:ui`: PASS, 344 file. `npm run build`: PASS; cảnh báo bundle lớn hiện hữu.
- Playwright: 37/37 PASS trong `booking-date-facility-ui`, `facility-quick-book-ui`, `facility-photos-ui`; chạy API mô phỏng, không khởi động backend test hay reset DB. Hai bài gallery 390/1280 được chạy lại sau khi chốt nền trắng/khoảng đệm: PASS.
- Kiểm tra backend thật bằng tài khoản demo có sẵn tại `/facilities/3`: ảnh gốc tải thành công (1600 px), CTA tới `#lich-san`, 390 px không tràn ngang, không lỗi JavaScript. Ảnh chụp để kiểm tra ngoài Git ở `/tmp/facility-applied-{desktop,mobile}.png`. Không seed/reset hoặc tạo booking.
- Thêm kiểm tra phân biệt original/thumbnail, lựa chọn thumbnail, lightbox/đóng/trả focus, số ảnh động, khung 16:10 gọn, giữ query `date`/`matchId`, CTA không mở sheet/tạo booking, Maps cùng địa chỉ.
- Đối chiếu diff: không thay các hook/service/query hay các handler chọn ngày, chọn sân/giờ, tiếp tục đặt. Thay gallery Player tại chỗ; shared viewer Owner/Admin được giữ lại.
- Giới hạn: ảnh nguồn nhỏ vẫn có thể mờ; không có thay đổi tái tạo chi tiết ảnh hoặc cập nhật dữ liệu seed trong đợt UI này.
