# Footer theo mẫu tham chiếu mới — 04/12/2026

Footer Player theo mẫu nền xanh sáng, thẻ chức năng, nhóm liên kết và minh họa cầu lông được người dùng xem và đồng ý ngày 04/12/2026. Phạm vi chỉ thay trình bày và điều hướng phụ.

- `CommunityFooter`: khối giới thiệu thương hiệu và bốn thẻ Cộng đồng, Đặt sân, Giải đấu, Tìm bạn chơi. Mỗi thẻ đi tới route có thật; giữ bảy liên kết điều hướng cũ trong hai nhóm, thêm liên kết Hợp tác chủ sân tới `/hop-tac`.
- `community-footer-art.tsx`: sóng/sân, quả cầu và hình người chơi bằng SVG theo token DS01; không tải ảnh ngoài hoặc thêm dependency. Không dùng số người chơi, avatar, email, địa chỉ, hotline hay chính sách minh họa trong mẫu làm dữ liệu thật.
- Mobile dùng thẻ hai cột, nhóm liên kết thu gọn có thể mở bằng bàn phím và chừa chỗ cho nút chat. Desktop giữ đủ bố cục trang trí của mẫu.
- Owner vẫn dùng `SiteFooter` gọn và giữ query cơ sở. Landing giữ footer riêng. `/feed` tiếp tục mini footer ở cột bên; `/messages` tiếp tục không có footer. Không đổi API, session hoặc dữ liệu.
- Xóa phần gọi SiteFooter/props cũ của Player; SiteFooter giữ lại vì còn Owner dùng. Hai file mới được đăng ký check:ui.

Kiểm chứng: **18/18 Player ở bản cuối**, **11/11 Owner** và **15/15 Feed** PASS. Bao gồm liên kết cũ, bốn thẻ mới/hợp tác, keyboard disclosure, 320–1440px, tránh nút chat nổi, giữ query Owner và infinite feed. Build, lint/check:ui (342 file) và git diff --check PASS; warning baseline còn nguyên. Dev thật 320/390/1440px: không tràn ngang hoặc page error, đã xem ảnh footer bản cuối. Không reset/seed DB. Người dùng đã đồng ý bản hiển thị và yêu cầu commit/push; code, test và bàn giao cùng đợt trên nhánh `refactor/ui-wave-2`, đích remote `origin`.
