# Việt hóa cấu hình còn thiếu — 2026-11-30

Yêu cầu trực tiếp: tìm thông số còn tiếng Anh trên `/admin/configs`, giải thích và Việt hóa. Đối chiếu danh mục config-registry với config-ui-meta phát hiện thiếu TOURNAMENT_RANKING_BEST_N, TOURNAMENT_RANKING_WINDOW_MONTHS và OWNER_PARTNERSHIP_ENABLED. Ý nghĩa được kiểm tra tại TournamentRankingService và system-config.

Bổ sung nhãn, mô tả có ví dụ, đơn vị và lựa chọn bật/tắt cho 3 biến; Việt hóa các từ còn sót trong chú thích và người cập nhật. Giữ các chữ viết tắt quen thuộc OTP/PIN và email. Không đổi khóa, giá trị, giới hạn, API, hành vi hoặc danh sách cấu hình ẩn. Bản dịch BOOKING_SLOT_STEP_MINUTES có sẵn từ công việc trước được giữ nguyên.

Đã đối chiếu đủ nhãn cho toàn bộ khóa trong registry. Build và lint/check:ui đạt, còn cảnh báo có sẵn. 14/14 kiểm thử Playwright đạt, gồm bản dịch ở 390/1280px bằng API giả lập; không xuất dữ liệu thật hoặc chỉnh cấu hình backend. Không commit/push.
