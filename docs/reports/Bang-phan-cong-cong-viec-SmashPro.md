# BẢNG PHÂN CÔNG CÔNG VIỆC NHÓM SMASHPRO
## 1. Nguyễn Nhật Huy

| STT | Hạng mục phụ trách | Công việc cụ thể | Kết quả thực hiện | Commit minh chứng |
| --- | --- | --- | --- | --- |
| 1 | Nền tảng dự án, yêu cầu và CSDL | Khởi tạo PERN/TypeScript, cấu trúc frontend/backend, Docker PostgreSQL; thiết kế schema, Drizzle và migration; lập tài liệu phạm vi, kiến trúc và nghiệp vụ. | Có bộ khung chạy dự án, schema và pipeline migration; bộ tài liệu nền tảng được lưu trong repository. | 37eda280, 71836db9, b752583a |
| 2 | Quản trị người dùng, cơ sở và duyệt hồ sơ | Xây dựng API và UI quản lý người dùng/cơ sở/sân; tìm kiếm, phân trang, thao tác hàng loạt, reset mật khẩu, xét duyệt và lịch sử xử lý. | Có luồng quản trị tài khoản và duyệt cơ sở/sân; bổ sung hàng đợi duyệt và chi tiết đối tượng. | 440dab33, 37d0288d, 5b4447e8 |
| 3 | Đặt sân cho người chơi | Triển khai tìm sân, lịch trống, giữ chỗ, tạo/hủy booking, worker trạng thái; xử lý đồng thời, thời hạn hold và tích hợp thanh toán. | Có luồng đặt sân từ tìm kiếm đến giữ chỗ, thanh toán và hủy; có bộ lọc lịch sử, liên kết booking với kèo. | 6fa98cf6, d0af0a9d, 7cd3fd99, b391e111 |
| 4 | Ghép trận và đánh giá | Xây dựng luồng mời/đăng ký, quản lý thành viên, chốt kèo, đánh giá sau trận; bổ sung đặt sân chia tiền qua ví và tích hợp hồ sơ. | Có nghiệp vụ ghép trận, đánh giá kỹ năng/thái độ và đặt sân kèo; phần tuyển người/phí được Tài cải tiến ở đợt sau. | db5d634e, 45d2114f, 397f9854, af94e3ab |
| 5 | Ví, thanh toán, hoàn tiền và tài chính | Hoàn thiện ví/ledger, VietQR/SePay, webhook, thanh toán booking, refund worker, rút tiền, ví chủ sân, đối soát và trang tài chính Admin. | Có luồng nạp–trả tiền–hoàn–rút qua ví, audit và quản trị tài chính. | 1ec97727, 764969d1, 0fffb47f, 5a301911 |
| 6 | Hồ sơ và nghiệp vụ chủ sân | Triển khai hồ sơ/avatar, cơ sở/sân, bảng giá, lịch bảo trì, hủy có hoàn tiền; bổ sung thông số sân, tiếp nhận cơ sở, lịch timeline và đặt sân hộ khách. | Có hồ sơ công khai, quản lý lịch/giá sân và booking hộ tài khoản hoặc khách vãng lai; Tài tham gia cải tiến giao diện. | 10f7c108, 9034adb8, c6ac787a, 1baee68b, e4c2df48 |
| 7 | Social, thông báo và kiểm duyệt | Xây dựng nền tảng bài viết, feed, tuyển người; API thông báo và resolver; báo cáo vi phạm, bằng chứng và xử lý Admin; bổ sung trả lời/cảm xúc bình luận. | Có bài viết và tương tác cộng đồng, thông báo theo tài nguyên và luồng báo cáo/kiểm duyệt; có bình luận nhiều cấp. | d7a22ac1, 49a914f3, 852b941e, c4433c84, 1eda99ab |
| 8 | Dashboard, cấu hình và bảo mật bổ sung | Triển khai dashboard Admin, cấu hình có audit, thông báo vận hành; gia cố auth, OTP email, khôi phục mật khẩu, PIN rút tiền và mật khẩu tạm. | Có trang vận hành/cấu hình và bảo mật OTP/PIN; dời thiết lập PIN sang khi thêm tài khoản ngân hàng, hiển thị số dư trên header. | 31e9cfcf, 2edec7fc, 73e97e6f, e4c2df48 |
| 9 | Tích hợp, kiểm thử và CI/CD | Tái cấu trúc frontend; tái cấu trúc mã nguồn, bổ sung kiểm thử và vá dependency; xây dựng CI/CD ban đầu, cấu hình CI/nightly và quy trình triển khai. | Có bộ kiểm thử và nền tảng CI/CD ban đầu, gồm workflow kiểm tra và hướng dẫn deploy/backup/rollback; Tài tiếp tục cải tiến ở giai đoạn sau. | c0c9ce94, b33a198a, d205faa6, 267b261e, e698b30b |
| 10 | Ảnh cơ sở, video và hoàn thiện trải nghiệm | Hoàn thiện gallery dùng chung, cấu hình ảnh, xử lý video riêng tư trong bài viết/chat/kèo; sửa lọc lịch sử, mời người chơi và liên kết sân. | Có quản lý ảnh theo cấu hình, upload/preview/phát video và kiểm tra quyền; cập nhật môi trường FFmpeg cho CI/nightly. | b556a973, b391e111, 29fdc07e |

## 2. Đặng Ngọc Tài

| STT | Hạng mục phụ trách | Công việc cụ thể | Kết quả thực hiện | Commit minh chứng |
| --- | --- | --- | --- | --- |
| 1 | Xác thực và phân quyền nền tảng | Lập PRD/thiết kế/task auth; triển khai session cookie, CSRF, lockout, RBAC; UI đăng nhập/đăng ký/đổi mật khẩu và E2E. | Có auth backend/frontend và bộ kiểm thử chính; Huy bổ sung gia cố bảo mật, OTP/PIN ở giai đoạn sau. | faa5229c, a3022497, b4809319, 68585fe0 |
| 2 | Kiến trúc backend và quy trình tài liệu | Tái cấu trúc backend theo layer/capability, tập trung validation/middleware; chuẩn hóa tài liệu, brief và các quyết định kỹ thuật. | Backend được tổ chức theo routes/controllers/services/repositories; có quy trình PRD → thiết kế → task. | 3cfda8c5, 0ba93b65, b28eb04a |
| 3 | Thanh toán giai đoạn đầu | Triển khai phần payment ban đầu trước khi Huy hoàn thiện transaction, ví, webhook và refund. | Có nền tảng payment ban đầu; không quy toàn bộ module thanh toán cho một người. | cb9aab37 |
| 4 | Nhắn tin realtime | Thiết kế và triển khai hội thoại cá nhân/nhóm, WebSocket, presence/typing, ảnh/tệp, reactions, read/sync, block; quản trị nhóm và chat nổi toàn cục. | Có module nhắn tin end-to-end, kiểm thử đồng thời/mất quyền và E2E; cải thiện mobile, workspace và chat dock. | 9005d502, c2c0b045, f6d123b8, 278eb80c, cdf86870, 94187257 |
| 5 | Design system, prototype và giao diện toàn hệ thống | Xây prototype auth/landing/giải đấu; bổ sung thư viện UI, token, check:ui; hiện đại hóa shell và các màn Player/Owner/Admin, dọn CSS cũ. | Có design system và các đợt UI D01–D23/SH01–SH03; landing, hồ sơ, booking, chủ sân, quản trị và chat được cải tiến nhất quán. | 0e6354d6, 3ffbffe7, 1bf0e13b, ba38c397, ad3f36d5, bc343d93 |
| 6 | Khảo sát trình độ và đăng ký người chơi | Nghiên cứu mô hình đánh giá trình độ, xây catalog 7 cấp, schema/engine chấm điểm và wizard khảo sát; kết quả khảo sát, hồ sơ và đăng nhập sau đăng ký. | Có đăng ký dựa trên khảo sát và hiển thị cấp độ; bổ sung xử lý UTC/phiên OTP và cải tiến bố cục đăng ký. | 1c2a073c, 78ebcb34, 64a5c87f, 11950150, 60879aa1 |
| 7 | Giải đấu và nâng trình | Thiết kế lại nghiệp vụ, triển khai đơn/đôi, đăng ký/phí ví, bốc thăm/bracket, xếp lịch, điều hành/kết quả, realtime/chat, xếp hạng và tài chính giải. | Đã triển khai các chức năng chính của giải đấu chuyên nghiệp và giao diện cho người chơi, ban tổ chức, Admin. | 9ec2f6f0, 7c027f7d, b949ca6b, ee86ca02, 5f298ed1, 1ea02ed4, 23909230 |
| 8 | Hợp tác chủ sân và dữ liệu demo | Xây form yêu cầu hợp tác công khai/hàng đợi Admin; hợp nhất seed tài khoản, sân, booking, ví, social, messaging, kèo, đánh giá và giải đấu. | Có luồng tiếp nhận chủ sân và seed demo một lệnh kèm kiểm tra dữ liệu/đối soát. | 94bcd6ff, fb11c054, 816129eb, 75ed48ad, fdebf2cc, 72ae982e |
| 9 | Ảnh/tiện ích cơ sở và tìm sân mới | Xây schema, media thumbnail, API và UI ảnh/tiện ích/nội quy, duyệt thay ảnh; thiết kế lại tìm sân, chi tiết/gallery, lịch theo cơ sở và đặt nhanh. | Có tìm sân theo cơ sở, bộ lọc tiện ích, gallery/lightbox và đặt nhanh; Huy tiếp tục bổ sung cấu hình/gallery và timeline. | ae688b90, 947552a2, e549c5c7, 75e22105, 33d686f1, 033957ce |
| 10 | Social, tìm kèo và bài viết cá nhân | Cải tiến feed/reactions/bình luận, trang chủ cộng đồng; làm lại tuyển người và vòng đời phí, xác nhận thanh toán, chọn địa điểm/booking, giao diện khám phá; thêm Bài viết của tôi. | Có feed theo dữ liệu thật, tương tác nhanh, luồng tuyển người/phí minh bạch và quản lý bài cá nhân theo tác giả. | b3f1871c, a81cf4ed, 70b52583, a1aafa5a, 24b1ccaa, 9ac2bed4 |

## 3. Công việc phối hợp

| Công việc | Phân công thể hiện từ nguồn | Kết quả |
| --- | --- | --- |
| Phân tích yêu cầu, thống nhất nghiệp vụ và review chéo | Cả hai phối hợp phân tích yêu cầu, thống nhất nghiệp vụ và rà soát tài liệu, mã nguồn. | Có phạm vi chức năng và định hướng triển khai chung. |
| Thiết kế giao diện | Cả hai phối hợp xây dựng và rà soát giao diện; Huy thực hiện giao diện nền tảng, Tài phát triển prototype, design system và cải tiến giao diện. | Có thiết kế và giao diện cho các nhóm người dùng chính. |
| Kiểm thử và sửa lỗi tích hợp | Huy bổ sung kiểm thử và sửa lỗi tài chính/booking; Tài kiểm thử auth, messaging, giải đấu và giao diện. | Có kiểm thử cho các luồng chính và sửa lỗi trong quá trình tích hợp. |
| Khảo sát trải nghiệm | Cả hai phối hợp ghi nhận phản hồi và cải tiến trải nghiệm người dùng. | Tổng hợp phản hồi để điều chỉnh các luồng sử dụng chính. |
| CI/CD và triển khai | Huy xây dựng CI/CD ban đầu; Tài tiếp nhận và cải tiến về sau. | Có quy trình kiểm tra, triển khai và hướng dẫn vận hành hệ thống. |

