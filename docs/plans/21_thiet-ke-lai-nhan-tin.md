# 21 — Thiết kế lại giao diện nhắn tin

- Cập nhật: 04/12/2026; nhánh `refactor/ui-wave-2`.
- Phạm vi: yêu cầu người dùng rà soát, đề xuất và triển khai lại UI/UX nhắn tin sau phác thảo trong hội thoại. Dùng hướng hai cột, ưu tiên đọc/soạn tin, thông tin hội thoại chỉ mở khi cần; giữ DS01.
- Trạng thái: đã triển khai và kiểm chứng; code, test và bàn giao được commit cùng nhau; chưa push.

## Thay đổi

- Workspace dùng một khung hai cột, danh sách 300px (270px khi hẹp); bỏ khoảng trống giữa hai thẻ. Một menu Soạn tin nhắn chứa Chat 1-1, Tạo nhóm và liên kết danh sách chặn. Bộ lọc và thứ tự danh sách giữ nguyên.
- Header cao 72px, chỉ giữ nhận diện, trạng thái và nút thông tin; dùng ảnh đại diện từ response hiện có. Thời gian hội thoại cũ hiển thị ngày thay vì chỉ giờ.
- `ConversationHeader` là phần trình bày tách từ room. Dùng Dialog side chung cho thông tin/thành viên/quản trị; bỏ Popover cũ và listener đóng header theo DOM. Giữ nguyên điều kiện quyền và callback; đưa lỗi thao tác vào bảng khi bảng đang mở. Giữ xác nhận giải tán; bổ sung bước xác nhận Chặn/Rời nhóm theo thiết kế đã đề xuất, không đổi endpoint/payload/quyền.
- Ô soạn một hàng: thêm đính kèm, textarea, emoji, gửi. Giữ giới hạn 4 ảnh hoặc 1 tệp, Ctrl+V, kéo/thả, Enter/Shift+Enter/Escape, reply/edit và preview. Menu đính kèm đóng sau khi chọn, textarea tự giãn có giới hạn.
- Mobile chỉ có một nút tùy chọn bên cạnh bong bóng; trả lời và sáu cảm xúc nằm chung bảng thao tác Popover Radix. Desktop giữ phím tắt khi hover/focus. Reaction hiển thị nhỏ hơn, vùng chạm vẫn 44px.
- Shell Tin nhắn không có footer; điện thoại ẩn tab dưới khi mở phòng, quay lại inbox khôi phục tab. Theo dõi visual viewport để ô nhập nằm trong vùng nhìn thấy khi bàn phím mở; không can thiệp pinch zoom.
- Desktop giữ dock/đóng/mở rộng/kéo bong bóng. Điện thoại bấm bong bóng vào `/messages` thay vì mở thêm một cửa sổ nổi; đây là điều chỉnh điều hướng UI đã nêu trong đề xuất.

## Giữ nguyên và giới hạn

- Không đổi backend, schema, seed hoặc dữ liệu. Không thêm dữ liệu minh họa vào ứng dụng, API giả, thư viện, gọi thoại/video, tìm toàn văn hay read receipt từng tin.
- Giữ service/API, WS/catch-up, thứ tự/nhóm tin, history cursor, mark-read sau render, typing, pending/retry UUID, kiểm tra quyền và media có xác thực.
- Không mở rộng danh sách: workspace vẫn tải 50, dock 30; lọc tên/chưa đọc/nhóm trên danh sách đã tải. Lỗi tải list bị bỏ qua và player search thiếu bảo vệ response cũ là backlog logic có sẵn, chưa sửa trong đợt UI.
- Bảng thông tin dùng Dialog có backdrop/focus trap, đóng mặc định, mở theo yêu cầu; không phải cột thứ ba thường trực. Chưa kiểm tra bàn phím trên thiết bị vật lý.

## Kiểm chứng

- **55/55 UI test PASS**: workspace, room, dock, block list, messaging regression và Player shell. Có kiểm tra 320/390/1280px, ảnh/lightbox/file, send/retry UUID, mark-read, reply/edit/recall/hide/reaction, quản trị/nhóm hệ thống, xác nhận/cancel, keyboard/focus và mô phỏng visual viewport 480px giữ draft.
- **3/3 E2E thật PASS**: gửi/nhận realtime, online/typing/reaction/unread; nhóm gửi ảnh và tệp; chặn hai chiều/bỏ chặn rồi gửi lại. Backend cổng 3198, frontend 5198, database `badminton_test`; không reset/seed database dev.
- **Build, lint/check:ui và `git diff --check` PASS**. Lint còn warning baseline (immutability ở booking, set-state-in-effect); build còn cảnh báo kích thước chunk có sẵn. Không thêm dependency hoặc ngoại lệ check:ui.
- Dev thật chỉ đọc: mở hội thoại nhóm hiện có và bảng thông tin/đính kèm ở 1280/390px, không gửi tin hoặc thực hiện quản trị. Không có page error hoặc tràn ngang; composer nằm trong viewport. Mobile header 72px và composer khoảng 63px (trước 133/125px).
- Dọn bỏ phần header/actions/Popover cũ trong Room, các import/ref/effect liên quan và nhánh composer tách hàng; dùng cùng thành phần ở workspace/dock. Artifact kiểm tra để ngoài Git. Không chạy full backend suite vì không đổi backend; chưa kiểm thử bàn phím trên thiết bị vật lý.
