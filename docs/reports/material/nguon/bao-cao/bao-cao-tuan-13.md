# Báo cáo tuần 13

**Thời gian:** 07/12–13/12/2026 (giờ Việt Nam).  
**Trọng tâm:** Deploy, thu thập thực nghiệm người dùng và cải tiến sau thực nghiệm.

## Nội dung báo cáo

### Deploy: chỉnh sửa CI, hoàn thiện CD và triển khai hệ thống

Rà soát luồng CI/CD phục vụ triển khai nền tảng SmashPro trên Cloud Server iNET, sử dụng tên miền `smashpro.cloud`. Pipeline kiểm tra migration, build và chạy kiểm thử backend với PostgreSQL; frontend thực hiện lint, kiểm tra giao diện và build trước bước triển khai.

Luồng CD hiện có chạy sau khi hai job backend và frontend thành công, chỉ triển khai từ nhánh `main` khi push hoặc chạy thủ công. Bản phát hành được build theo đúng commit đã kiểm tra, đóng gói frontend, backend và migration, sau đó chuyển qua SSH để thực thi script triển khai trên máy chủ. Quy trình vận hành bao gồm sao lưu database, tệp tải lên và cấu hình; chạy migration, chuyển release, khởi động dịch vụ và kiểm tra sức khỏe ứng dụng. Dữ liệu lưu bền được tách khỏi bản phát hành để phục vụ cập nhật và khôi phục.

Trong tuần, bổ sung FFmpeg vào CI và E2E nightly để đáp ứng chức năng xử lý video; cập nhật hướng dẫn runtime, proxy và rollback. Bổ sung hỗ trợ database kiểm thử riêng qua `TEST_DATABASE_URL`, hạn chế ảnh hưởng giữa môi trường kiểm thử và dữ liệu đang sử dụng.

**Mốc đối chiếu:** CD đã được cấu hình trước tuần báo cáo; thay đổi CI ghi nhận trong tuần thuộc commit `29fdc07e` ngày 12/12. Workflow và hướng dẫn vận hành xác nhận cơ chế triển khai, nhưng chưa đủ để xác nhận một lượt deploy tuần này thành công. Khi chốt nghiệm thu triển khai, cần bổ sung liên kết lượt chạy GitHub Actions, SHA đang chạy và kết quả kiểm tra sau deploy.

### Thu thập và tổng hợp thực nghiệm người dùng

Tổng hợp dữ liệu phản hồi trải nghiệm vòng đầu, gồm 14 phiếu thu từ 03–09/12/2026. Các nội dung đánh giá bao phủ tìm sân, đặt sân, tìm và tạo kèo, nhắn tin, giải đấu, quản lý lịch và doanh thu; đồng thời ghi nhận mức hài lòng, thang đo SUS và góp ý mở. Đợt thu thập bắt đầu từ tuần trước và kết thúc trong tuần báo cáo.

Theo hồ sơ tổng hợp hiện có, SUS trung bình toàn bộ 14 phiếu là 62,14/100; CSAT mức 4–5 đạt 13/14 phiếu, tương đương 92,86%. Đây là số liệu mô tả mẫu thô, chưa phải kết quả của một mẫu đã xác minh đầy đủ: một phiếu chỉ xem demo, một phiếu có lựa chọn mâu thuẫn về hình thức trải nghiệm. Cần đối chiếu tính hợp lệ và tác vụ thực sự được giao trước khi chốt tỷ lệ hoàn thành.

Phân loại phản hồi thành các nhóm cần ưu tiên: đăng ký nhiều bước và yêu cầu PIN sớm; khó tìm số dư ví; chủ sân chưa thuận tiện khi thêm lịch cho khách; form tuyển người và chọn sân còn phức tạp; thiếu trang quản lý bài viết cá nhân và khả năng đăng video; bộ lọc và thao tác trên điện thoại cần cải thiện.

Chuẩn bị form sau cải tiến và kế hoạch tái khảo sát với mục tiêu tối thiểu 15 người thuộc nhóm sử dụng thực tế. Kế hoạch có tác vụ, tiêu chí thành công, phiếu quan sát, cách ghi hỗ trợ và bảng tính SUS; yêu cầu ghi nhận URL và phiên bản triển khai cho từng đợt. Đến thời điểm lập báo cáo, vòng sau chưa có kết quả, chưa kết luận mức cải thiện định lượng.

### Cải tiến đăng ký, ví và đặt sân theo phản hồi

Chuyển thiết lập PIN rút tiền từ bước đăng ký sang lúc thêm tài khoản ngân hàng đầu tiên, đồng thời bổ sung xác nhận mật khẩu. Hiển thị số dư ví và lối vào các thao tác ví trên thanh tiêu đề để người dùng dễ kiểm tra trước khi đặt sân.

Bổ sung sửa, xóa và chọn tài khoản ngân hàng mặc định; chặn sửa hoặc xóa tài khoản đang liên quan đến khoản tiền bị giữ cho yêu cầu rút. Bảo toàn thông tin ngân hàng trong lịch sử chi trả.

Cho phép chủ sân tạo booking hộ người có tài khoản hoặc khách vãng lai bằng thao tác bấm/kéo trên lịch. Người có tài khoản nhận thông báo thanh toán trong thời gian giữ chỗ; booking khách vãng lai được xác nhận theo luồng riêng, không tạo thanh toán hoặc hoàn tiền qua ví. Kiểm tra quyền sở hữu sân, tình trạng trống và giá khi tạo booking.

### Cải tiến tìm kèo, liên kết lịch sân và mời người chơi

Làm lại trải nghiệm tuyển người và vòng đời phí tham gia; bổ sung xác nhận rõ ràng trước các thao tác thanh toán qua ví và kiểm tra thay đổi thông tin tuyển người. Đơn giản hóa nhập địa điểm, chọn booking và bộ lọc; bổ sung tìm kiếm, tải thêm lựa chọn lịch đặt và nhập giờ thuận tiện hơn.

Điều chỉnh bố cục tìm kèo với banner, bộ lọc và thẻ thông tin thích ứng trên điện thoại. Ảnh trên thẻ tuân theo quyền truy cập; trạng thái tải, lỗi, thử lại và focus bàn phím được rà soát.

Khi liên kết kèo với booking, lấy và khóa ngày, giờ, khu vực theo lịch đã chọn; cho nhập lại khi bỏ liên kết. Gợi ý phí từ tiền sân và số người chia, hiển thị riêng tiền sân đã thanh toán với phí tham gia. Cải thiện tìm kiếm người được mời, bỏ phản hồi cũ, chặn gửi lặp và hỗ trợ thử lại khi lỗi.

### Bổ sung bộ lọc lịch sử và cải thiện quản trị

Bổ sung tìm kiếm, lọc địa điểm, khoảng ngày và sắp xếp cho lịch đặt sân; bộ lọc hôm nay sử dụng múi giờ Việt Nam. Trang kèo cá nhân có lọc vai trò, trạng thái, ngày và thứ tự, lưu điều kiện trên URL và hỗ trợ hộp thoại lọc trên điện thoại.

Chuẩn hóa bộ lọc, thanh công cụ và bảng dữ liệu quản trị; sắp xếp trên máy chủ trước khi phân trang, cập nhật số lượng theo điều kiện đang áp dụng. Cải thiện tra cứu người dùng, xuất Excel giữ bộ lọc và thứ tự, tách kỳ báo cáo tài chính khỏi điều kiện danh sách. Bỏ phản hồi cũ khi đổi điều kiện và chặn thao tác trên dữ liệu cũ khi tải lại thất bại; sửa giao diện hồ sơ người dùng Admin.

### Hoàn thiện bài viết cá nhân, bình luận và video

Bổ sung trang **Bài viết của tôi**, lọc theo tác giả và lối vào từ giao diện người chơi để tìm lại, sửa hoặc xóa bài của mình. Bổ sung trả lời bình luận nhiều cấp, sáu loại cảm xúc và thông báo liên quan; Admin có thể cấu hình số bình luận xem trước và trạng thái mở phản hồi.

Hỗ trợ video riêng tư trong bài viết, tin nhắn và kèo: chọn tệp, xem trước, tạo ảnh đại diện và phát/tua video. Backend kiểm tra định dạng, thời lượng, dung lượng, quyền truy cập nội dung cha; bổ sung cấu hình Admin cho từng khu vực. Giữ khả năng xem video cũ khi tắt tải mới và bảo toàn video làm bằng chứng báo cáo khi cần. Điều chỉnh vùng hiển thị chat khi thay đổi kích thước, zoom hoặc mở bàn phím.

## Kết quả

- Có pipeline CI/CD và quy trình vận hành triển khai; CI/nightly được bổ sung môi trường xử lý video trong tuần. Chưa có bằng chứng lượt deploy tuần này trong nguồn đã đối chiếu để chốt trạng thái vận hành.
- Tổng hợp 14 phản hồi vòng đầu, xác định các vấn đề ưu tiên và liên hệ với thay đổi mã nguồn; đã chuẩn bị kế hoạch và biểu mẫu đo lại sau cải tiến.
- Đã cải tiến luồng đăng ký/PIN, hiển thị ví, đặt sân hộ khách, tìm kèo, liên kết booking, mời người chơi và lọc lịch sử.
- Bổ sung quản lý bài viết cá nhân, tương tác bình luận và video; cải thiện quản trị và tra cứu tài chính.
- Các commit bổ sung kiểm thử API, dữ liệu và giao diện cho chức năng liên quan. Báo cáo này không chạy lại bộ kiểm thử, không sử dụng số lượng test của tuần trước làm kết quả tuần 13.
- Cần xác minh phiên bản thực sự đã triển khai và thu dữ liệu vòng sau trước khi kết luận hiệu quả cải tiến về SUS hoặc tỷ lệ hoàn thành tác vụ.

## AI hỗ trợ

ChatGPT, Gemini, Claude.

Hỗ trợ phân tích và chỉnh sửa CI/CD, xây dựng chức năng, đề xuất cải tiến giao diện theo phản hồi người dùng, bổ sung kiểm thử và tổng hợp tài liệu báo cáo.

### Prompt

Rà soát và điều chỉnh CI phục vụ triển khai; hoàn thiện CD và quy trình deploy, backup, migration, kiểm tra sức khỏe và rollback. Tổng hợp phản hồi người dùng, xác định vấn đề ưu tiên và chuẩn bị tái khảo sát. Cải tiến đăng ký, PIN, ví, đặt sân hộ khách, tìm kèo, liên kết booking, mời người chơi, bộ lọc lịch sử và quản trị. Bổ sung bài viết cá nhân, trả lời/cảm xúc bình luận, video riêng tư; cập nhật kiểm thử và tài liệu vận hành. Phân biệt kết quả đã có với mục tiêu chưa đo.

### AI tạo ra

Workflow CI/CD, cấu hình môi trường và tài liệu deploy; biểu mẫu thu thập phản hồi, kịch bản thực nghiệm và bảng tổng hợp kết quả; schema/migration, API và giao diện cho đặt sân hộ khách, quản lý tài khoản ngân hàng, tìm kèo, liên kết booking và mời người chơi; bộ lọc lịch sử và bảng quản trị; trang bài viết cá nhân, trả lời/cảm xúc bình luận và video riêng tư; kiểm thử hồi quy và tài liệu vận hành cho các chức năng bổ sung.

### SV đã sửa

Rà soát cấu hình CI/CD, điều kiện triển khai, backup và migration; tổ chức thu thập phản hồi, kiểm tra dữ liệu khảo sát và lựa chọn vấn đề ưu tiên cải tiến. Điều chỉnh thời điểm thiết lập PIN, bảo toàn lịch sử ngân hàng, phân biệt thanh toán booking tài khoản/khách vãng lai; kiểm tra xác nhận phí kèo và đồng bộ thông tin booking. Sửa xử lý phản hồi cũ, gửi lời mời lặp và bộ lọc trên điện thoại; kiểm tra quyền truy cập video, giới hạn tải, bảo toàn tệp đính kèm và các tình huống lỗi; đối chiếu kiểm thử với nghiệp vụ thực tế.

## Căn cứ đối chiếu

| Nhóm công việc | Commit/tài liệu |
| --- | --- |
| CI, video và runtime | `29fdc07e` — 12/12; [workflow CI](<../../../../../.github/workflows/ci.yml>), [runtime video](<../../../../guides/video-runtime.md>) |
| CD và triển khai | [Tổng quan CI/CD](<../../../../guides/cicd-github-actions-tong-quan.md>), [hướng dẫn CD](<../../../../guides/cd-github-actions-inet.md>); cấu hình có trước tuần này |
| Quản trị, đặt sân hộ khách, đăng ký và ngân hàng | `e4c2df48` — 09/12 |
| Bình luận và hồ sơ Admin | `1eda99ab`, `0713c212` — 10/12 |
| Thiết kế lại tuyển người và xác nhận phí | `70b52583`, `e5d1d2c0` — 11/12 |
| Giao diện tìm kèo | `24b1ccaa` — 12/12 |
| Bài viết cá nhân | `9ac2bed4` — 12/12 |
| Bộ lọc, liên kết lịch sân và mời người chơi | `b391e111` — 12/12 |
| Tổng hợp vòng đầu và chuẩn bị vòng sau | [Hồ sơ tái khảo sát TC2.7](<ke-hoach-tai-khao-sat-sau-cai-tien-tc2-7.md>), [hướng dẫn biểu mẫu](<../../../../../scripts/google-forms/README.md>) |
