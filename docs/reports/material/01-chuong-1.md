# CHƯƠNG 1. ĐỀ CƯƠNG ĐỀ TÀI

Các thuật ngữ sử dụng trong chương: PERN (PostgreSQL, Express.js, React và Node.js); chỉ số đánh giá kết quả (Key Performance Indicator – KPI); thang đo mức độ khả dụng hệ thống (System Usability Scale – SUS); đặc tả yêu cầu phần mềm (Software Requirements Specification – SRS); tài liệu thiết kế phần mềm (Software Design Description – SDD); kiểm thử chấp nhận của người dùng (User Acceptance Testing – UAT); trí tuệ nhân tạo (Artificial Intelligence – AI).


## 1.1. Thông tin chung của đề tài

Bảng 1.1 xác định tên đề tài, thành viên, thời gian thực hiện và môi trường sản phẩm.

**Bảng 1.1. Thông tin chung của đề tài**

| Mục | Nội dung |
| --- | --- |
| Tên đề tài (tiếng Việt) | Tìm hiểu công nghệ PERN và xây dựng nền tảng kết nối cộng đồng cầu lông và quản lý đặt sân cầu lông |
| Tên đề tài (tiếng Anh) | Exploring PERN Technologies and Developing a Badminton Community and Court Booking Platform |
| Loại đồ án | Tiểu luận chuyên ngành hệ chính quy — Học kỳ 1, năm học 2026–2027 |
| Giảng viên hướng dẫn | Nguyễn Hữu Trung |
| Thời gian thực hiện | 14/09/2026 - 22/12/2026 |
| Sinh viên thực hiện | Nguyễn Nhật Huy (23110226), Đặng Ngọc Tài (23110304) |
| Repository | https://github.com/tahnhuy/badminton-platform |
| Môi trường triển khai | https://smashpro.cloud |

Phạm vi thời gian và môi trường trên là căn cứ xác định sản phẩm bàn giao; kết quả chất lượng cần gắn với phiên bản được kiểm định.

## 1.2. Bối cảnh và tính cấp thiết

Bài toán xuất phát từ cách người chơi cầu lông tìm đối thủ, tuyển người chơi vãng lai và trao đổi trong các nhóm Facebook/Zalo. Thông tin buổi chơi thường nằm trong bài đăng, bình luận và tin nhắn riêng. Người tìm kèo phải đọc nhiều nội dung để xác định khu vực, giờ chơi, trình độ mong muốn, chi phí và số chỗ còn lại. Chủ kèo phải tổng hợp yêu cầu tham gia và cập nhật danh sách qua nhiều lượt trao đổi.

Việc tìm người, đặt sân và thanh toán còn là các bước riêng biệt. Khi thông tin lịch hoặc thành viên thay đổi, các bên phải thông báo lại để giữ thống nhất. Đối với chủ sân, nhu cầu quản lý tập trung gồm cơ sở, bảng giá, lịch trống, lịch bảo trì, lượt đặt và doanh thu. Đối với người tổ chức giải, việc quản lý đăng ký, sơ đồ thi đấu, lịch và kết quả tạo thêm yêu cầu về tính nhất quán dữ liệu.

SmashPro được đề xuất để tổ chức các thông tin này thành dữ liệu có cấu trúc và cung cấp quy trình xử lý chung. Ba nghiệp vụ trọng tâm là tìm kèo, đặt sân và quản lý giải đấu; hồ sơ, cộng đồng, nhắn tin, ví và thông báo hỗ trợ việc sử dụng xuyên suốt. Giá trị kỳ vọng là giảm thao tác đối chiếu thủ công, giúp người dùng theo dõi rõ trạng thái tham gia và thanh toán, đồng thời kiểm soát xung đột đặt sân.

## 1.3. Khảo sát nhu cầu và các bên liên quan

Khảo sát “Nhu cầu tìm bạn chơi, đặt sân và tham gia giải cầu lông” thu được 50 phản hồi từ ngày 25/11/2026 đến ngày 11/12/2026. Mẫu gồm 38 người chỉ chơi cầu lông, 4 người vừa chơi vừa quản lý sân, 5 người dự định bắt đầu chơi và 3 người thuộc nhóm khác. Bảng hỏi được phân nhánh theo vai trò và kinh nghiệm giải đấu.

Bảng 1.2 tổng hợp các nhu cầu nổi bật và chức năng được định hướng từ kết quả khảo sát.

**Bảng 1.2. Kết quả khảo sát nhu cầu chính**

| Nội dung | Kết quả | Định hướng chức năng |
| --- | --- | --- |
| Khó tìm người phù hợp khu vực/lịch rảnh và khó biết trình độ người chơi mới | Mỗi vấn đề có 18/42 người gặp thường xuyên hoặc rất thường xuyên (42,86%) | Lọc kèo theo khu vực, thời gian và trình độ; cung cấp hồ sơ người chơi |
| Thông tin ưu tiên khi tham gia kèo | Khu vực/sân: 33/41 (80,49%); thời gian và trình độ: mỗi tiêu chí 27/41 (65,85%) | Hiển thị rõ thông tin buổi chơi |
| Khó khăn khi đặt sân | Chờ xác nhận: 22/40 (55%); không biết giờ trống: 14/40 (35%); giá chưa rõ: 12/40 (30%) | Tra cứu lịch trống, công khai giá và xác nhận đặt sân theo thời gian thực |
| Nhóm chức năng ưu tiên | Tìm kèo: 37/49 (75,51%); tìm/đặt sân: 32/49 (65,31%); thanh toán/chia tiền/hoàn tiền: 21/49 (42,86%) | Ưu tiên kết nối người chơi, đặt sân và minh bạch giao dịch |
| Khả năng dùng thử | 32/50 chọn mức 4–5 trên thang 5 (64%) | Có sự quan tâm dùng thử trong mẫu khảo sát |

Tỷ lệ được tính theo số câu trả lời nhất quán của từng câu hỏi, loại các lựa chọn mâu thuẫn tại câu tương ứng; câu hỏi nhiều lựa chọn có thể có tổng tỷ lệ vượt 100%.

Kết quả cho thấy tìm người phù hợp và đặt sân là hai nhu cầu trọng tâm. Đồng thời, 42% người trả lời lo ngại độ tin cậy của thông tin, 40% lo ngại dữ liệu cá nhân và 22% không muốn nạp tiền vào số dư nội bộ. Vì vậy, sản phẩm cần chú trọng thông tin chính xác, bảo mật và quy trình thanh toán rõ ràng.

Các bên liên quan gồm **người chơi** (tìm kèo, đặt sân, tham gia giải), **chủ kèo** (tuyển người, quản lý thành viên và phí), **chủ sân** (quản lý lịch, giá và doanh thu), **người tổ chức giải** (quản lý đăng ký, lịch và kết quả) và **quản trị viên** (quản lý vận hành nền tảng). Hệ thống có ba vai trò: Người chơi (Player), Chủ sân (Court Owner) và Quản trị viên (Admin). Người tổ chức giải đấu (Tournament Organizer) là quyền ngữ cảnh của Người chơi trong giải do mình tạo.


Bảng hỏi, phương pháp xử lý và kết quả khảo sát nhu cầu được trình bày tại Phụ lục D.

## 1.4. Phân tích các giải pháp hiện có

Ba nền tảng được lựa chọn để phân tích là Facebook, Zalo và Alo Booking (ALOBO). Facebook và Zalo được sử dụng để kết nối, trao đổi trong cộng đồng; Alo Booking là giải pháp chuyên biệt cho đặt lịch và quản lý sân thể thao. Việc so sánh tập trung vào khả năng tìm người chơi, trao đổi và quản lý đặt sân.

Bảng 1.3 so sánh ba nền tảng theo cùng nhóm hoạt động tìm người, trao đổi và đặt sân.

**Bảng 1.3. So sánh Facebook, Zalo và Alo Booking**

| Nền tảng | Chức năng và ưu điểm | Hạn chế khi áp dụng vào bài toán | Định hướng kế thừa của SmashPro |
| --- | --- | --- | --- |
| **Facebook** | Nhóm cộng đồng hỗ trợ đăng bài, thảo luận và tìm kiếm nội dung; thuận tiện tiếp cận người chơi ngoài nhóm quen. | Trong quy trình tìm kèo qua bài đăng, thời gian, trình độ và số chỗ được trình bày tự do; chủ kèo phải tổng hợp yêu cầu qua bình luận và tin nhắn. | Giữ hình thức kết nối cộng đồng, bổ sung bài tìm kèo có cấu trúc, bộ lọc và danh sách tham gia. |
| **Zalo** | Trò chuyện cá nhân/nhóm, chia sẻ ảnh, tệp và liên kết; phù hợp trao đổi trong nhóm chơi và liên hệ chủ sân. | Khi nhận đặt sân hoặc đăng ký chơi qua tin nhắn, người quản lý phải đối chiếu thông tin trao đổi với lịch sân và danh sách thành viên. | Tích hợp nhắn tin với kèo và trạng thái thành viên để hỗ trợ trao đổi trong cùng quy trình. |
| **Alo Booking (ALOBO)** | Hỗ trợ tìm sân, xem lịch trống, đặt lịch và thanh toán; phía chủ sân có công cụ quản lý lịch, giá, bán dịch vụ và công nợ. Có hình thức lịch vãng lai, cố định và Social. | Việc đặt sân phụ thuộc các cơ sở tham gia nền tảng. Các chức năng đặt lịch và Social chưa đủ cơ sở để xác định mức đáp ứng quy trình tuyển người theo trình độ, quản lý ứng viên và điều hành giải của đề tài. | Kế thừa cách tra cứu lịch và đặt sân tập trung; kết nối với hồ sơ, tìm kèo và quản lý giải đấu. |

Facebook thuận lợi cho việc tiếp cận cộng đồng, Zalo phù hợp trao đổi trực tiếp, còn Alo Booking chuyên sâu về đặt lịch và vận hành sân. Từ những đặc điểm này, SmashPro hướng đến kết nối ba nghiệp vụ tìm kèo, đặt sân và giải đấu trong cùng hệ thống, đồng thời cung cấp hồ sơ người chơi, nhắn tin và theo dõi giao dịch.

Thông tin tính năng được đối chiếu từ tài liệu giới thiệu Facebook Groups [10], hướng dẫn Zalo [4] và tài liệu ALOBO [2], [1], truy cập ngày 16/12/2026. Các hạn chế về quy trình là nhận định phân tích trong phạm vi bài toán cầu lông của đề tài.

## 1.5. Mục tiêu và KPI nghiệp vụ

Mục tiêu tổng quát của đề tài là xây dựng nền tảng SmashPro phục vụ kết nối cộng đồng cầu lông, tìm người chơi, đặt sân và quản lý giải đấu. Các chức năng hồ sơ, thanh toán, nhắn tin, thông báo và quản trị hỗ trợ người dùng thực hiện các nghiệp vụ trên trong cùng hệ thống.

Bảng 1.4 trình bày các KPI theo bộ metric sản phẩm đã xác định, bao gồm cách đo, hiện trạng đo lường và mục tiêu của từng hạng mục.

**Bảng 1.4. KPI nghiệp vụ của đề tài**

| Mã | KPI | Cách đo | Hiện trạng | Mục tiêu |
| --- | --- | --- | --- | --- |
| KPI-01 | Hồ sơ người chơi | Kiểm tra kết quả khảo sát trình độ và quyền xem hồ sơ; kiểm thử công thức tính điểm | 18/42 người thường xuyên hoặc rất thường xuyên khó biết trình độ thực tế của người chơi mới (42,86%) | Tính đúng điểm 0–100 và bậc trình độ; hoàn tất khảo sát, xem được hồ sơ công khai |
| KPI-02 | Bảng tin cộng đồng | Demo đăng/sửa/xóa bài, lọc, phân trang, cảm xúc và bình luận | 10/42 người tìm bạn chơi qua Facebook; 4/42 qua Zalo; nội dung trao đổi nằm trên các kênh riêng | Luồng đăng bài → lọc → tương tác hoạt động; phân trang không trùng bài; có kiểm thử giao diện |
| KPI-03 | Tìm kèo và quản lý người tham gia | Demo xin tham gia/mời → duyệt/từ chối → chốt; kiểm tra lịch và số chỗ | 18/42 người thường xuyên hoặc rất thường xuyên khó tìm người phù hợp khu vực và lịch rảnh (42,86%) | Không tham gia hai kèo trùng giờ; số chỗ và trạng thái đúng; có kiểm thử luồng lỗi |
| KPI-04 | Đặt sân thời gian thực | Kiểm thử hai người đặt cùng sân/giờ; kiểm tra hủy và hoàn tiền | 22/40 người phải chờ xác nhận lâu (55%); 8/40 gặp lịch chưa cập nhật dẫn đến trùng lịch (20%) | Chỉ một người đặt thành công khi tranh cùng khung giờ; hủy và hoàn tiền đúng chính sách |
| KPI-05 | Giải đấu và sinh sơ đồ | Kiểm thử sơ đồ với 4/8/16 người; demo từ tạo giải đến công bố kết quả | 4/5 người có kinh nghiệm giải đấu khó kiểm tra điều kiện/trình độ; 2/5 khó cập nhật lịch, sơ đồ và kết quả | Sinh đúng số trận, chuyển người thắng đúng vòng; có kiểm thử thuật toán và demo trọn giải |
| KPI-06 | Nhắn tin thời gian thực | Đo thời gian nhận tin; kiểm tra số chưa đọc, quyền đọc/gửi và chặn người dùng | Có sử dụng Zalo để trao đổi; chưa đo độ trễ nhận tin và độ chính xác của số chưa đọc | Nhận tin trong ≤2 giây; số chưa đọc đúng; người bị chặn không gửi được tin; chat cá nhân và nhóm hoạt động |

Hiện trạng phản ánh cách sử dụng và khó khăn ghi nhận qua khảo sát nhu cầu. Các chỉ số chưa có phép đo trực tiếp được ghi nhận là chưa đo; kết quả sau triển khai được đối chiếu bằng kiểm thử và demo của từng hạng mục.


## 1.6. Đối tượng và phạm vi đề tài

Phạm vi phân biệt chức năng cam kết với các hướng tạm hoãn hoặc chưa triển khai. Các điều chỉnh về chốt kèo và thanh toán được diễn giải theo quyết định ngày 12/12/2026; giao diện đánh giá sau trận được khôi phục và xác nhận bổ sung ngày 16/12/2026.

- **Đối tượng sử dụng:** người chơi cầu lông, chủ sân và quản trị viên.
- **Đối tượng nghiên cứu:** quy trình tìm người chơi, quản lý lịch đặt sân và tổ chức giải trên nền web; các vấn đề phân quyền, nhất quán dữ liệu, xử lý đồng thời và cập nhật thời gian thực.

### 1.6.1. Trong phạm vi

- **Tài khoản và hồ sơ:** xác thực, phân quyền Player/Court Owner/Admin, hồ sơ công khai và khảo sát trình độ ban đầu theo sáu nhóm tiêu chí, thang điểm 0–100 và bảy bậc trình độ. Kết quả ban đầu là tự đánh giá có quy tắc, không phải chứng nhận năng lực.
- **Tìm kèo:** đăng và lọc buổi chơi, xin tham gia, mời, quản lý danh sách và chủ động chốt. Chủ kèo tuyển thêm N người và không chiếm suất; chi tiết sân là tùy chọn. Việc thu phí phải do người chơi chủ động xác nhận trả ví hoặc chủ ghi nhận trả trực tiếp; chốt danh sách không tự động trừ ví người tham gia.
- **Đặt sân:** tìm cơ sở/sân, tra cứu giá và lịch trống, giữ chỗ, thanh toán, hủy theo chính sách và theo dõi lịch sử. Chủ sân quản lý cơ sở, giá, lịch bảo trì và xử lý sự cố; không duyệt thủ công từng booking. Có luồng đặt sân hộ tài khoản hoặc khách vãng lai phù hợp với từng nhóm khách.
- **Ví và thanh toán:** nạp, thanh toán, hoàn tiền, rút tiền và đối soát giao dịch. Chủ kèo thanh toán sân theo luồng thông thường, không áp dụng lại cơ chế trừ ví cả nhóm khi đặt sân.
- **Giải đấu:** tạo giải, đăng ký, lệ phí, sinh sơ đồ, xếp lịch và cập nhật kết quả. Hệ thống phân biệt giải phong trào và giải chuyên nghiệp; kết quả giải chuyên nghiệp dùng để điều chỉnh điểm phong độ và lưu thành tích. Người tạo giải giữ quyền tổ chức giải trong giải của mình, không có vai trò hệ thống thứ tư.
- **Cộng đồng (Social):** bảng tin chia sẻ độc lập với tìm kèo; đăng, sửa, xóa và quản lý bài viết cá nhân; đăng ảnh/video, thả cảm xúc, bình luận và trả lời bình luận; xem hồ sơ và chia sẻ thành tích giải đấu.
- **Nhắn tin (Messaging):** hội thoại cá nhân và nhóm theo thời gian thực; nhóm chat gắn với kèo; gửi văn bản, ảnh, video và tệp đính kèm; cảm xúc tin nhắn, trạng thái đang nhập, trực tuyến và số tin chưa đọc; chặn người dùng và kiểm soát quyền truy cập hội thoại.
- **Thông báo:** thông báo trong ứng dụng về lời mời, yêu cầu tham gia, thay đổi kèo, lịch đặt sân, thanh toán, giải đấu và tương tác cộng đồng; xem danh sách và đánh dấu đã đọc.
- **Quản lý cơ sở và sân:** chủ sân quản lý thông tin cơ sở, ảnh, tiện ích, nội quy, sân, bảng giá, lịch bảo trì, lượt đặt và doanh thu; gửi yêu cầu hợp tác và các thay đổi cần xét duyệt.
- **Báo cáo và kiểm duyệt:** người dùng báo cáo nội dung hoặc hành vi vi phạm; quản trị viên xem đối tượng, bằng chứng, xử lý và lưu lịch sử kiểm duyệt.
- **Quản trị hệ thống:** quản lý người dùng, chủ sân, cơ sở/sân và giải đấu; xét duyệt hồ sơ; cấu hình nghiệp vụ; dashboard thống kê; theo dõi ví, giao dịch, yêu cầu rút tiền và đối soát tài chính.

- **Đánh giá sau trận giao lưu:** người tham gia gửi điểm kỹ năng và thái độ cho người cùng trận đã hoàn tất, kèm nhận xét tùy chọn; xem lịch sử đã gửi và tổng hợp theo quyền. Điểm đánh giá chỉ để tham khảo, không tự thay đổi bậc trình độ; trận giải đấu không áp dụng luồng này.

### 1.6.2. Ngoài phạm vi

- Module quản lý hoàn tiền độc lập dành cho chủ sân; hoàn tiền khi hủy booking vẫn thuộc phạm vi đề tài.
- Phân cấp quản trị Super Admin.
- Đánh giá cơ sở sân.
- Quản lý nội dung biên tập của nền tảng như banner và bài viết hệ thống; bài viết tự do của người chơi vẫn thuộc phạm vi đề tài.
- Kết bạn, theo dõi, chia sẻ lại bài viết và đề xuất nội dung cá nhân hóa.
- Quản lý câu lạc bộ và thi đấu giữa các đội/nhóm cố định.
- Gọi thoại và gọi video; tải và phát tệp video trong bài viết, tin nhắn vẫn thuộc phạm vi đề tài.
- Hoãn trận đã bắt đầu hoặc đã đến giờ sang buổi khác; sắp xếp và điều chỉnh lịch trận chưa bắt đầu vẫn thuộc nghiệp vụ lập lịch giải.

## 1.7. Phương pháp thực hiện

Đề tài được thực hiện theo hướng phát triển tăng dần và kiểm chứng theo từng nhóm nghiệp vụ. Quy trình thực hiện đi từ xác định phạm vi đến đặc tả yêu cầu, thiết kế kỹ thuật, lập nhiệm vụ và triển khai mã nguồn. Cách tổ chức này giúp liên kết vấn đề cần giải quyết với hành vi hệ thống và tiêu chí kiểm tra [19].

Trước hết, nhóm xác định các bên liên quan, xây dựng bộ câu hỏi và mô tả quy trình sử dụng. Từ đó, nhóm phân tích yêu cầu, trường hợp sử dụng, quy tắc nghiệp vụ và ràng buộc phi chức năng. Giai đoạn thiết kế xác định kiến trúc client–server dạng monolith, các lớp xử lý, mô hình dữ liệu, hợp đồng API và giao diện cho từng vai trò.

Trong giai đoạn xây dựng, frontend và backend được tổ chức riêng, triển khai bằng PERN và TypeScript. Các nghiệp vụ liên quan booking, số chỗ và tiền được chú trọng về transaction, kiểm tra quyền và xử lý yêu cầu lặp. Nhóm sử dụng Git để theo dõi thay đổi, phân công và rà soát chéo; AI hỗ trợ phân tích, viết mã, kiểm thử và tài liệu, còn sinh viên chịu trách nhiệm kiểm tra và giải thích kết quả.

Việc kiểm chứng kết hợp kiểm thử đơn vị, tích hợp/API và luồng người dùng bằng Vitest, Supertest và Playwright. Hệ thống đã triển khai quy trình CI/CD, sao lưu và khôi phục; lượt CI số 50 ngày 16/12/2026 tại phiên bản `2db39a2e` hoàn tất các bước kiểm định và triển khai production. Nhóm đồng thời thu phản hồi trải nghiệm, phân loại vấn đề, thực hiện cải tiến và đo lại bằng tác vụ cùng thang SUS.

## 1.8. Sản phẩm cam kết và mục tiêu chất lượng

**Sản phẩm cam kết**

- **Ứng dụng web SmashPro:** phục vụ ba vai trò Player, Court Owner và Admin, gồm tài khoản và hồ sơ, cộng đồng, tìm kèo, đặt sân, ví và thanh toán, giải đấu, nhắn tin, đánh giá sau trận, thông báo và quản trị theo phạm vi tại mục 1.6.
- **Mã nguồn và cơ sở dữ liệu:** mã nguồn frontend/backend, schema, migration và dữ liệu mẫu phục vụ chạy thử, kèm cấu hình và hướng dẫn cài đặt.
- **Bộ kiểm thử và hồ sơ chất lượng:** kế hoạch kiểm thử, danh mục test case, ma trận truy vết yêu cầu, mã kiểm thử tự động, báo cáo kết quả, độ phủ, phân tích tĩnh và danh sách lỗi.
- **Hệ thống triển khai và vận hành:** pipeline CI/CD, môi trường triển khai tại https://smashpro.cloud, hướng dẫn triển khai, sao lưu, khôi phục, kiểm tra sức khỏe và cảnh báo.
- **Tài liệu dự án:** đặc tả yêu cầu SRS, thiết kế SDD, hướng dẫn sử dụng cho từng vai trò, báo cáo phân công và tiến độ, nhật ký sử dụng AI.
- **Hồ sơ thực nghiệm người dùng:** kịch bản tác vụ, dữ liệu phản hồi ẩn danh, kết quả đánh giá, các cải tiến và so sánh trước–sau.

**Mục tiêu chất lượng sản phẩm**

Bảng 1.5 xác định các mục tiêu chất lượng và cách kiểm chứng sản phẩm. Các ngưỡng là mục tiêu đặt ra; kết quả thực tế được công bố ở các chương đánh giá tương ứng.

**Bảng 1.5. Mục tiêu chất lượng sản phẩm**

| Chỉ số chất lượng | Mục tiêu | Cách kiểm chứng |
| --- | --- | --- |
| Tỷ lệ user story/use case có acceptance criteria | 100% | SRS, backlog; Chương 3 |
| Số loại sơ đồ thiết kế đầy đủ | ≥ 4 | SDD; Chương 4 |
| Số yêu cầu phi chức năng có ràng buộc định lượng | ≥ 5 | SRS, phần NFR; mục 3.4 |
| Tỷ lệ sơ đồ khớp mã nguồn khi đối chiếu 5 điểm ngẫu nhiên | 100% | SDD, mã nguồn; mục 4.7 |
| Tỷ lệ chức năng cốt lõi đã cam kết hoạt động | 100% | Danh mục chức năng, biên bản demo/UAT; mục 5.1 |
| Số lỗi chặn xuất hiện khi demo | 0 | Biên bản demo/UAT, danh sách lỗi |
| Môi trường sản phẩm | Production có người dùng thật | smashpro.cloud, phiên bản triển khai và biên bản trải nghiệm |
| Tỷ lệ khối lượng hoàn thành so với cam kết | ≥ 100% | Danh mục sản phẩm cam kết, biên bản nghiệm thu |
| Tính đầy đủ của nhật ký sử dụng AI | Đủ các mục, đối chiếu được với lịch sử commit | Nhật ký AI; Phụ lục B |
| Tỷ lệ vị trí mã AI mà sinh viên giải thích đúng | 100% với ít nhất 5 vị trí được chọn ngẫu nhiên | Mã nguồn, lịch sử Git, biên bản vấn đáp |
| Số lỗi/ảo giác của AI được phát hiện và sửa | ≥ 5, kèm phân tích nguyên nhân | Nhật ký AI và commit sửa lỗi; Phụ lục B |
| Số lỗi lint trên 1.000 dòng mã | 0 | Báo cáo Oxlint, số dòng mã trong phạm vi đo |
| Số issue Blocker/Critical từ phân tích tĩnh | 0 | Báo cáo ESLint/SonarJS; mục 5.4 |
| Tỷ lệ mã trùng lặp | ≤ 3% | Báo cáo jscpd, phạm vi tệp được phân tích |
| Tỷ lệ tuần có commit trong kỳ đồ án | ≥ 90% | Lịch sử Git, khoảng thời gian thực hiện |
| Tỷ lệ thay đổi qua Pull Request có review | ≥ 90% | Lịch sử Pull Request và review |
| Số secret/khóa API thật bị lộ trong repository | 0 | Báo cáo Gitleaks, biên bản phân loại cảnh báo |
| Độ phủ dòng lệnh của mô-đun cốt lõi | ≥ 70% | Báo cáo coverage, danh sách mô-đun cốt lõi |
| Tỷ lệ test case được tự động hóa | ≥ 70% | Danh mục test case, mã kiểm thử, báo cáo chạy test |
| Tỷ lệ test pass ở lần chạy CI cuối cùng | 100% | Log GitHub Actions gắn commit kiểm định |
| Số defect Critical/Blocker còn tồn | 0 | Danh sách defect và kết quả kiểm thử hồi quy |
| Số tầng kiểm thử được triển khai | ≥ 4 | Kế hoạch và mã nguồn kiểm thử; Chương 6 |
| Số chặng trong pipeline | ≥ 6 | Workflow CI/CD, sơ đồ pipeline |
| Tỷ lệ pipeline chạy thành công | ≥ 90% | Lịch sử run GitHub Actions trong kỳ thống kê |
| Số lần triển khai tự động trong kỳ | ≥ 10 | Lịch sử deploy, log triển khai |
| Thời gian từ commit đến khi lên staging | ≤ 15 phút | Mốc commit, log pipeline và triển khai |
| Cơ chế giám sát sau triển khai | Monitoring và cảnh báo | Health check, log, cấu hình giám sát và cảnh báo |
| Số người dùng thực thuộc nhóm mục tiêu | ≥ 10 | Danh sách ẩn danh, biên bản thực nghiệm |
| Tỷ lệ hoàn thành tác vụ | ≥ 90% | Phiếu tác vụ, số lượt thực giao và hoàn thành độc lập |
| Điểm SUS trung bình | ≥ 80/100 | Phiếu SUS, bảng tính điểm |
| Số vòng cải tiến có đo lại trước–sau | ≥ 1, có so sánh trước–sau | Phản hồi, thay đổi sản phẩm và kết quả hai vòng; Chương 8 |

Các chỉ số về hoạt động phát triển và chất lượng kỹ thuật bổ sung cho KPI nghiệp vụ ở mục 1.5; chúng không thay thế kết quả đo thực tế hay biên bản nghiệm thu.


## 1.9. Kế hoạch thực hiện và phân công công việc

Quá trình thực hiện được chia thành các giai đoạn từ tìm hiểu yêu cầu, thiết kế và xây dựng đến tích hợp, kiểm thử và cải tiến sản phẩm như Bảng 1.6.

**Bảng 1.6. Các giai đoạn thực hiện theo tuần**

| Giai đoạn | Công việc trọng tâm | Sản phẩm/mốc đối chiếu |
| --- | --- | --- |
| Tuần 1–3 | Tìm hiểu đề tài, công nghệ và yêu cầu; định hướng giải pháp | Hồ sơ tìm hiểu, phạm vi và yêu cầu ban đầu |
| Tuần 4 | Khởi tạo dự án, cơ sở dữ liệu và nền tảng backend | Cấu trúc PERN, schema, migration và hạ tầng API |
| Tuần 5 | Thiết kế giao diện theo vai trò | Thiết kế nền tảng, màn Player/Court Owner/Admin |
| Tuần 6 | Xác thực, phân quyền và quản trị nền tảng | Luồng tài khoản, quản lý người dùng/cơ sở |
| Tuần 7 | Đặt sân cho người chơi | Tìm lịch trống, giữ chỗ, booking và kiểm thử liên quan |
| Tuần 8–9 | Ghép trận, thanh toán, hồ sơ và chủ sân | Luồng tham gia kèo, ví, hồ sơ, quản lý lịch/giá; xây dựng đánh giá kỹ năng/thái độ sau trận; giao diện gửi mới được khôi phục ở giai đoạn hoàn thiện |
| Tuần 10 | Nhắn tin, Social, thông báo và quản trị vận hành | Tích hợp chức năng hỗ trợ với nghiệp vụ cốt lõi |
| Tuần 11 | Giải đấu, bảo mật và tích hợp tài chính | Luồng giải, khảo sát trình độ, OTP, dữ liệu demo và kiểm thử |
| Tuần 12 | Ảnh cơ sở, tìm sân, timeline, Social và nhắn tin | Giao diện và dữ liệu được hoàn thiện; sửa lỗi tích hợp |
| Tuần 13 | CI/CD, tổng hợp phản hồi và cải tiến | Hồ sơ triển khai, cải tiến đăng ký/ví/booking/kèo, bài viết cá nhân và video |
| Tuần 14–15 | Hoàn thiện báo cáo, kiểm tra trùng lặp, chuẩn bị bảo vệ | Báo cáo và hồ sơ minh chứng |

Các giai đoạn có phần giao nhau để phản hồi từ tích hợp và kiểm thử có thể quay lại điều chỉnh triển khai trước khi bàn giao.

Bảng 1.7 phân công trách nhiệm và nêu các commit tiêu biểu để đối chiếu phần việc của từng thành viên.

**Bảng 1.7. Phân công công việc và bằng chứng tiêu biểu**

| Thành viên | Trách nhiệm chính | Giai đoạn phối hợp | Sản phẩm và commit minh chứng tiêu biểu |
| --- | --- | --- | --- |
| Nguyễn Nhật Huy | Nền tảng dự án/CSDL; booking; quản trị; ví, hoàn tiền và tài chính; hồ sơ/chủ sân; nền tảng Social/thông báo; CI/CD ban đầu | Xuyên suốt các giai đoạn nền tảng, nghiệp vụ và tích hợp | Schema/migration `71836db9`; booking `6fa98cf6`; ví/thanh toán `1ec97727`; CI/CD `e698b30b` |
| Đặng Ngọc Tài | Auth; kiến trúc backend; messaging; design system/UI; khảo sát trình độ; giải đấu; dữ liệu demo; cải tiến tìm sân/tìm kèo; tiếp tục cải tiến CI/CD | Xuyên suốt thiết kế, triển khai các module và hoàn thiện trải nghiệm | Auth `faa5229c`; messaging `9005d502`; khảo sát `78ebcb34`; giải đấu `7c027f7d`; tìm kèo `70b52583` |
| Cả hai thành viên | Phân tích yêu cầu, review chéo, tích hợp, kiểm thử, thu phản hồi và sửa lỗi | Theo từng giai đoạn và trước bàn giao | Báo cáo tuần, tài liệu nghiệp vụ, test và lịch sử Git |

Phân công theo nhóm việc vẫn cần phối hợp ở các ranh giới dữ liệu, quyền và thanh toán; kết quả tích hợp là trách nhiệm chung của nhóm.

## 1.10. Theo dõi tiến độ và các thay đổi so với đề cương

Nhóm theo dõi tiến độ qua báo cáo tuần và danh sách công việc. Trong quá trình thực hiện, một số nghiệp vụ được điều chỉnh để phù hợp hơn với hoạt động tuyển người, đặt sân và tổ chức giải cầu lông. Các thay đổi chính được tổng hợp trong Bảng 1.8.

**Bảng 1.8. Nhật ký thay đổi so với đề cương**

| Ngày | Thay đổi | Lý do | Người duyệt |
| --- | --- | --- | --- |
| Tháng 11/2026 | Tách bảng tin cộng đồng khỏi khu vực tìm kèo. | Phân biệt nội dung chia sẻ, thảo luận với bài tuyển người cần bộ lọc và quản lý danh sách tham gia. | GVHD |
| Tháng 11/2026 | Áp dụng ví nội bộ cho thanh toán và hoàn tiền trên nền tảng. | Tập trung quản lý dòng tiền, theo dõi giao dịch và hoàn tiền khi hủy hợp lệ. | GVHD |
| Tháng 11/2026 | Tạm hoãn đánh giá trình độ sau trận giao lưu; chuyển sang ghi nhận trình độ qua kết quả giải chuyên nghiệp. | Hạn chế đánh giá cảm tính và thao túng điểm; gắn thay đổi trình độ với kết quả thi đấu. | GVHD |
| Tháng 11/2026 | Phân biệt giải phong trào và giải chuyên nghiệp. | Đáp ứng nhu cầu giao lưu mở và thi đấu có điều kiện trình độ, tính điểm và lưu thành tích. | GVHD |
| 15/11/2026 | Thay khảo sát trình độ ban đầu bằng bộ 16 câu thuộc 6 nhóm tiêu chí; phân thành 7 bậc trình độ. | Đánh giá năng lực trên nhiều khía cạnh và hạn chế tự khai trình độ thiếu căn cứ. | GVHD |
| 25/11/2026 | Cho phép trình độ tăng hoặc giảm theo điểm phong độ từ kết quả giải chuyên nghiệp. | Phản ánh phong độ thi đấu thay vì chỉ ghi nhận thăng hạng. | GVHD |
| 10/12/2026 | Tuyển thêm người theo số lượng không tính chủ kèo; cho phép chốt khi chưa đủ người; thông tin sân chi tiết là tùy chọn. | Phù hợp hoạt động tuyển vãng lai và các nhóm đã có sân hoặc tự đặt sân bên ngoài. | GVHD |
| 12/12/2026 | Bỏ tự động trừ ví người tham gia khi chốt kèo; người chơi chủ động trả ví hoặc chủ kèo ghi nhận thu trực tiếp. | Bảo đảm người tham gia chủ động xác nhận thanh toán và phân biệt tiền sân với phí tham gia. | GVHD |
| 16/12/2026 | Khôi phục và xác nhận giao diện gửi đánh giá sau trận giao lưu, giữ lịch sử; không dùng rating để nâng trình. | Cho phép ghi nhận trải nghiệm kỹ năng/thái độ của người cùng trận; tách phản hồi giao lưu khỏi cập nhật phong độ qua giải chuyên nghiệp. | Người phụ trách sản phẩm |

Các thay đổi tập trung vào việc tách trạng thái tham gia khỏi thanh toán và gắn trình độ với kết quả giải; phạm vi báo cáo được diễn giải theo quyết định mới nhất.

## 1.11. Bố cục của báo cáo

Báo cáo gồm 9 chương; sau Chương 1 là 8 chương tiếp theo. Chương 2 trình bày cơ sở lý thuyết, công nghệ sử dụng và tài liệu ngoại ngữ được vận dụng. Chương 3 phân tích nghiệp vụ, quy tắc và yêu cầu hệ thống. Chương 4 trình bày kiến trúc, thiết kế dữ liệu, luồng xử lý, triển khai và các đánh đổi thiết kế. Chương 5 mô tả việc xây dựng sản phẩm, tổ chức mã nguồn, kiểm soát chất lượng và sử dụng AI. Chương 6 trình bày chiến lược, các tầng kiểm thử, truy vết yêu cầu, kết quả và quản lý lỗi. Chương 7 mô tả CI/CD, triển khai, quản lý phiên bản, rollback và giám sát. Chương 8 trình bày thực nghiệm người dùng, phản hồi, cải tiến và so sánh trước–sau. Chương 9 đối chiếu kết quả với mục tiêu, nêu đóng góp, hạn chế và hướng phát triển.

Ngoài nội dung chín chương, báo cáo có phần đầu, danh mục tài liệu tham khảo và các phụ lục minh chứng.
