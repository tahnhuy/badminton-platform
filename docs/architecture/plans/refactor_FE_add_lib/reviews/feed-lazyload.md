# Tự tải thêm bảng tin — 2026-11-30

Yêu cầu trực tiếp: `/feed` tự tải thêm khi cuộn thay cho nút “Xem thêm bài viết”. Dùng IntersectionObserver theo dõi mốc cuối danh sách, tải trước khi mốc cách viewport 400px. Ngừng quan sát khi đang tải, gặp lỗi hoặc hết trang; hủy observer khi unmount/thay trạng thái. Giữ skeleton và nút thử lại khi lỗi; không tự lặp yêu cầu lỗi.

Giữ API phân trang 10 bài, bộ lọc, asOf, chống trùng yêu cầu/bài viết và generation/abort trong useFeed. Chỉ ổn định callback more bằng useCallback; không đổi transport/cache/service/backend. Không thêm dependency. Kiểm chứng bằng API giả lập, không thay dữ liệu backend.

Playwright bổ sung 390/1280px: trang đầu chưa tự tải khi còn xa cuối, cuộn tải trang 2, lỗi giữ trang 1 và chờ thử lại, thử lại đúng trang/asOf, kết thúc đủ 11 bài. 15/15 kiểm thử feed đạt; build/lint/check:ui đạt (còn cảnh báo có sẵn). Không commit/push.
