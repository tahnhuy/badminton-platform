# CHƯƠNG 2. CƠ SỞ LÝ THUYẾT VÀ CÔNG NGHỆ

## 2.1. Các khái niệm và mô hình nền tảng

### 2.1.1. Yêu cầu phần mềm và tiêu chí chấp nhận

Yêu cầu chức năng xác định các hoạt động hệ thống cần hỗ trợ; yêu cầu phi chức năng xác định điều kiện về chất lượng khi thực hiện các hoạt động đó. User story mô tả nhu cầu theo góc nhìn người sử dụng, trong khi use case mô tả tương tác giữa tác nhân và hệ thống để đạt một mục tiêu. Tiêu chí chấp nhận (Acceptance Criteria – AC) xác định điều kiện để kiểm tra một yêu cầu đã được đáp ứng.

SmashPro sử dụng các trường hợp sử dụng gắn với Người chơi (Player), Chủ sân (Court Owner) và Quản trị viên (Admin) để mô tả nghiệp vụ. Mỗi trường hợp đi kèm tiêu chí chấp nhận làm cơ sở thiết kế và xây dựng ca kiểm thử. Chẳng hạn, đặt sân phải bảo đảm hai người không thể cùng xác nhận lịch có thời gian chồng lấn trên một sân. Việc xác định kết quả mong đợi ngay từ bước phân tích giúp kiểm chứng chức năng bằng hành vi cụ thể.

### 2.1.2. Chất lượng phần mềm và yêu cầu phi chức năng

Chất lượng phần mềm được xem xét thông qua khả năng đáp ứng đúng nghiệp vụ và các thuộc tính như hiệu năng, bảo mật, tính tin cậy, khả năng sử dụng và khả năng bảo trì. Các thuộc tính này cần được chuyển thành yêu cầu hoặc chỉ số có thể kiểm tra, thay vì chỉ mô tả bằng những nhận xét như “nhanh”, “an toàn” hoặc “dễ dùng”.

Đối với SmashPro, tính đúng đắn và tin cậy thể hiện ở việc không đặt trùng sân, không thu tiền trùng và giữ nhất quán danh sách tham gia. Bảo mật gắn với quản lý phiên và quyền truy cập tài nguyên; hiệu năng gắn với thời gian phản hồi và cập nhật dữ liệu; khả năng sử dụng được đánh giá qua tác vụ và thang đo mức độ khả dụng hệ thống (System Usability Scale – SUS). Các yêu cầu này định hướng lựa chọn thiết kế ở Chương 4 và kiểm chứng chất lượng ở Chương 6. Tiêu chuẩn kiểm chứng bảo mật ứng dụng (Application Security Verification Standard – ASVS) của OWASP cung cấp khung yêu cầu bảo mật về xác thực, quản lý phiên, kiểm soát truy cập và kiểm tra dữ liệu đầu vào [13].

### 2.1.3. Kiến trúc máy khách–máy chủ và phân lớp

Kiến trúc máy khách–máy chủ phân chia trách nhiệm giữa giao diện người dùng, máy chủ ứng dụng và cơ sở dữ liệu. Trong kiến trúc phân lớp, mỗi lớp đảm nhiệm một nhóm trách nhiệm, giúp hạn chế phụ thuộc và tạo điều kiện kiểm thử, bảo trì. REST tổ chức giao tiếp theo tài nguyên và giao diện thống nhất; việc dùng HTTP không tự chứng minh API tuân thủ đầy đủ REST [7].

SmashPro sử dụng giao diện React, backend đơn thể và PostgreSQL. Backend gồm các lớp tiếp nhận yêu cầu, điều khiển, dịch vụ nghiệp vụ và truy cập dữ liệu. Cách tổ chức này tách hiển thị khỏi xử lý nghiệp vụ, đồng thời cho phép các phân hệ tìm kèo, đặt sân, ví và giải đấu phối hợp trên cùng cơ sở dữ liệu. Mô hình phù hợp với quy mô nhóm và các thao tác cần cập nhật nhiều đối tượng trong một giao dịch.

### 2.1.4. Giao dịch và tính nhất quán dữ liệu

Giao dịch là đơn vị xử lý gồm nhiều thao tác được xác nhận hoặc hủy cùng nhau. Khi nhiều yêu cầu thực thi đồng thời, cơ chế cô lập, khóa và ràng buộc dữ liệu giúp bảo vệ các điều kiện phải luôn đúng của hệ thống. Tính lũy đẳng bảo đảm việc gửi lại cùng một yêu cầu hợp lệ không tạo thêm tác động nghiệp vụ ngoài lần xử lý đầu tiên.

Các khái niệm này cần thiết vì SmashPro có những tài nguyên dùng chung như khung giờ sân, số chỗ trong kèo và số dư ví. Hệ thống phải kiểm soát tình huống nhiều người đặt cùng giờ, nhận thành viên đồng thời hoặc nhận lại thông báo thanh toán. Cơ chế cô lập giao dịch giúp kiểm soát tương tác giữa các thao tác đồng thời [17]. Kiểu khoảng và ràng buộc loại trừ hỗ trợ biểu diễn thời gian và ngăn chồng lấn lịch sân [16].

### 2.1.5. Kiểm thử và tích hợp, triển khai liên tục

Kiểm thử phần mềm xác minh hành vi thực tế so với yêu cầu. Kiểm thử đơn vị tập trung vào thành phần riêng lẻ; kiểm thử tích hợp kiểm tra sự phối hợp giữa các thành phần; kiểm thử đầu cuối đánh giá toàn bộ luồng thao tác của người dùng. Việc kết hợp nhiều tầng giúp phát hiện cả sai sót trong quy tắc nghiệp vụ và lỗi phát sinh khi các phân hệ làm việc cùng nhau.

SmashPro cần kiểm thử riêng các phép tính trình độ, sơ đồ giải, đồng thời kiểm tra các luồng đặt sân, thanh toán và tham gia kèo xuyên suốt giao diện–máy chủ–cơ sở dữ liệu. Kiểm thử giao diện tập trung vào hành vi người dùng quan sát được và bảo đảm các ca kiểm thử được cô lập [11].

Tích hợp liên tục (Continuous Integration – CI) tự động kiểm tra thay đổi mã nguồn qua các bước lint, build và test. Quy trình phân phối, triển khai liên tục (Continuous Delivery/Deployment – CD) tổ chức đóng gói và đưa phiên bản đạt điều kiện lên môi trường đích. Đề tài sử dụng CI/CD để phát hiện lỗi trước khi phát hành và triển khai đúng phiên bản đã kiểm tra, kết hợp migration, sao lưu và kiểm tra sức khỏe. Tự động hóa các bước phát hành giúp tái lập quy trình và giảm thao tác thủ công [9]. Workflow tổ chức quy trình tự động thành các job và step, với quan hệ phụ thuộc xác định thứ tự thực thi [8].

### 2.1.6. Thang đo tính dễ sử dụng SUS

System Usability Scale (SUS) là thang đo cảm nhận tổng thể về tính dễ sử dụng, gồm 10 phát biểu với mức trả lời từ 1 đến 5. Điểm của câu lẻ được tính bằng giá trị trả lời trừ 1; câu chẵn bằng 5 trừ giá trị trả lời. Tổng điểm được nhân 2,5 để quy đổi về thang 0–100 [5].

SmashPro sử dụng SUS sau khi người tham gia trải nghiệm các chức năng để đánh giá và so sánh trước–sau cải tiến. Điểm SUS được kết hợp với tỷ lệ hoàn thành tác vụ độc lập và phản hồi định tính nhằm xác định những bước gây khó khăn. SUS phản ánh cảm nhận sử dụng, còn tỷ lệ hoàn thành phản ánh kết quả thực hiện; hai chỉ số được tính riêng trong Chương 8.

### 2.1.7. Sinh nhánh và lập lịch giải đấu

Trong thể thức loại trực tiếp, mỗi trận xác định một người hoặc đội đi tiếp. Với N đăng ký, nhánh đầy đủ sử dụng số vị trí là lũy thừa nhỏ nhất của 2 không nhỏ hơn N; vị trí còn thiếu tạo suất miễn vòng đầu (BYE). Cách biểu diễn trận nguồn và trận kế tiếp cho phép chuyển người thắng qua các vòng mà không tạo lại toàn bộ nhánh.

Lập lịch phải xét đồng thời sân, người tham dự, thứ tự trận nguồn và thời gian nghỉ. Phương pháp tham lam chọn phương án khả dụng sớm nhất cho từng trận, dễ tái lập nhưng không bảo đảm lịch tối ưu toàn cục. SmashPro dùng sân ảo để lập lịch giải; nhãn sân không tạo lượt đặt sân thật. Thuật toán cụ thể được trình bày tại mục 4.4.5.

### 2.1.8. Đánh giá trình độ

Đánh giá trình độ ban đầu kết hợp nhiều nhóm tiêu chí thay vì chỉ hỏi một mức tự khai. Nghiên cứu về xây dựng hệ tiêu chí thể lực cho vận động viên cầu lông cho thấy cách tiếp cận đa tiêu chí [20]; đối tượng vận động viên nam đơn đỉnh cao khác với người chơi phong trào nên nghiên cứu này không xác nhận độ chính xác của bộ khảo sát SmashPro. Trọng số và giới hạn bậc của sản phẩm là quy tắc thiết kế, chưa được hiệu chỉnh bằng mẫu thực nghiệm độc lập.

Điểm tổng hợp có thể được giới hạn theo kỹ năng nền tảng và kinh nghiệm để giảm trường hợp một vài câu trả lời cao che khuất hạn chế quan trọng. Sau đăng ký, kết quả giải chuyên nghiệp cập nhật điểm phong độ; đánh giá giao lưu ghi nhận hai điểm kỹ năng và thái độ từ 1 đến 5 cùng nhận xét tùy chọn. Các phản hồi này phục vụ tham khảo và tổng hợp theo quyền, không quyết định nâng trình. Giao diện cho gửi sau khi trận giao lưu hoàn tất; trận giải đấu không dùng luồng đánh giá này. Công thức khảo sát trình độ được giải thích tại mục 4.4.6; luồng và giới hạn đánh giá sau trận được trình bày tại mục 4.4.7.

### 2.1.9. Quản lý phiên máy chủ

Phiên máy chủ (opaque server-side session) lưu trạng thái xác thực ở backend; trình duyệt chỉ giữ mã phiên qua cookie. Quản lý phiên cần xét tạo mã, thời hạn, thu hồi và thuộc tính cookie [15]. SmashPro dùng cookie `sid` với `HttpOnly; Secure; SameSite=Lax`, kết hợp header `X-CSRF-Token` để bảo vệ yêu cầu thay đổi dữ liệu.

## 2.2. Công nghệ sử dụng và lý do lựa chọn

SmashPro được xây dựng trên nền tảng PERN gồm PostgreSQL, Express.js, React và Node.js, sử dụng TypeScript cho cả frontend và backend. Các thành phần được lựa chọn theo yêu cầu quản lý dữ liệu quan hệ, xử lý giao dịch, cập nhật thời gian thực và khả năng triển khai với quy mô nhóm thực hiện.

Bảng 2.1 trình bày công nghệ được sử dụng, lý do lựa chọn và phương án đối chiếu.

**Bảng 2.1. Công nghệ sử dụng và lý do lựa chọn**

| Thành phần | Công nghệ | Lý do lựa chọn | Phương án đối chiếu |
| --- | --- | --- | --- |
| Giao diện | React, React Router | Tổ chức giao diện theo thành phần; hỗ trợ các trang và luồng riêng cho Player, Court Owner, Admin. | Vue, Angular |
| Ngôn ngữ và công cụ frontend | TypeScript, Vite | Kiểm tra kiểu trong quá trình phát triển; hỗ trợ môi trường phát triển và đóng gói giao diện. | JavaScript thuần, bộ công cụ Webpack |
| Giao diện dùng chung | Tailwind CSS, shadcn/ui trên Radix UI | Thống nhất thiết kế; tái sử dụng hộp thoại, menu và điều khiển biểu mẫu có hỗ trợ bàn phím. | CSS thuần, bộ giao diện MUI |
| Biểu mẫu và dữ liệu máy chủ | React Hook Form, Zod, TanStack Query | Quản lý biểu mẫu, kiểm tra đầu vào, bộ nhớ đệm và trạng thái tải/lỗi theo từng truy vấn. | Tự quản lý bằng state và effect |
| Máy chủ ứng dụng | Node.js, Express.js | Dùng chung hệ sinh thái TypeScript; linh hoạt tổ chức middleware, REST API và xử lý nghiệp vụ. | NestJS, Spring Boot |
| Cơ sở dữ liệu | PostgreSQL 16 | Hỗ trợ dữ liệu quan hệ, giao dịch, khóa và ràng buộc loại trừ cho lịch sân. | MySQL, cơ sở dữ liệu tài liệu |
| Truy cập dữ liệu | Drizzle ORM, Drizzle Kit | Truy vấn có kiểu, mô hình dữ liệu gần SQL và quản lý thay đổi bằng migration. | Prisma, truy vấn SQL trực tiếp |
| Cập nhật thời gian thực | WebSocket với thư viện ws; HTTP polling | WebSocket phục vụ hội thoại và giải đấu; polling phục vụ dữ liệu cần làm mới định kỳ. | Socket.IO, chỉ sử dụng polling |
| Tệp và media | Multer, Sharp, FFmpeg/ffprobe; lưu trên hệ thống tệp | Tiếp nhận tệp, chuẩn hóa ảnh, kiểm tra video và tạo ảnh đại diện; kiểm soát truy cập qua API. | Dịch vụ lưu trữ đối tượng và xử lý media bên ngoài |
| Kiểm thử | Vitest, Supertest, Playwright | Kiểm tra từ hàm nghiệp vụ, API với PostgreSQL đến luồng thao tác trên trình duyệt. | Jest, Cypress |
| Phân tích chất lượng | Oxlint, ESLint/SonarJS, jscpd, Gitleaks | Kiểm tra lint, vấn đề phân tích tĩnh, mã trùng lặp và bí mật bị đưa vào kho mã nguồn. | Nền tảng SonarQube tập trung, rà soát thủ công |
| CI/CD | GitHub Actions | Gắn quy trình kiểm tra và phát hành với repository, Pull Request và mã định danh commit. | GitLab CI, Jenkins |
| Đóng gói | Docker, Docker Compose | Cung cấp môi trường PostgreSQL nhất quán và hỗ trợ đóng gói ứng dụng trong quy trình phát hành. | Cài đặt toàn bộ dịch vụ trực tiếp trên máy chủ |
| Vận hành | Cloud Server iNET, Debian 12, Nginx, systemd | Chủ động cấu hình môi trường, HTTPS, chuyển tiếp API/WebSocket và quản lý tiến trình backend. | Dịch vụ PaaS quản lý sẵn |

Các lựa chọn ưu tiên hệ sinh thái TypeScript và giao dịch quan hệ; đổi lại, nhóm phải tự duy trì quy ước phân lớp, quản lý máy chủ và sao lưu dữ liệu.

### 2.2.1. Lựa chọn nền tảng phát triển

React phù hợp với giao diện có nhiều trạng thái như lịch sân, danh sách kèo, hội thoại và sơ đồ giải. Các thành phần dùng chung giúp thống nhất cách hiển thị biểu mẫu, thông báo và bảng dữ liệu giữa các vai trò. TanStack Query quản lý dữ liệu máy chủ; React Hook Form và Zod hỗ trợ nhập liệu. Dữ liệu từ trình duyệt vẫn được kiểm tra lại ở máy chủ trước khi ghi nhận nghiệp vụ.

Express được chọn để xây dựng backend phân lớp với số lượng thành phần vừa phải. So với framework có cấu trúc sẵn như NestJS, Express cho phép tổ chức linh hoạt nhưng yêu cầu nhóm duy trì quy ước rõ ràng cho route, controller, service và repository. TypeScript giúp phát hiện sai lệch kiểu giữa các lớp trong quá trình phát triển; việc kiểm tra dữ liệu thực thi vẫn do Zod và quy tắc nghiệp vụ đảm nhiệm.

### 2.2.2. Lựa chọn lưu trữ và giao tiếp

PostgreSQL đáp ứng quan hệ giữa người dùng, cơ sở, sân, booking, giao dịch và giải đấu. Ràng buộc loại trừ đặc biệt phù hợp với bài toán chống chồng lấn lịch, còn giao dịch và khóa hỗ trợ phối hợp các thao tác tiền và thành viên. Drizzle ORM giúp biểu diễn schema và truy vấn bằng TypeScript, đồng thời giữ khả năng sử dụng SQL cho các ràng buộc đặc thù.

WebSocket được lựa chọn cho các tương tác cần cập nhật trực tiếp. Tuy nhiên, duy trì kết nối không thay thế truy vấn lịch sử hoặc kiểm tra quyền. Do đó, REST API tiếp tục xử lý tải dữ liệu, gửi tệp và khôi phục phần thông tin bị thiếu; các sự kiện chỉ được chuyển tới người có quyền truy cập tài nguyên tương ứng.

Media được lưu trên hệ thống tệp của máy chủ. Ảnh và tệp riêng tư được tải qua API có kiểm tra quyền, thay vì công khai toàn bộ thư mục. Lựa chọn này giảm số dịch vụ phụ thuộc nhưng làm phát sinh trách nhiệm quản lý dung lượng, sao lưu và phục hồi cùng dữ liệu nghiệp vụ. FFmpeg/ffprobe phục vụ kiểm tra video, loại metadata bằng sao chép luồng và tạo ảnh đại diện, không thực hiện chuyển mã video.

### 2.2.3. Lựa chọn kiểm thử và vận hành

Vitest và Supertest hỗ trợ kiểm thử logic và API trong hệ sinh thái Node.js; các ca cần xác minh giao dịch sử dụng PostgreSQL kiểm thử riêng. Playwright kiểm tra luồng người dùng trên trình duyệt, bao gồm trạng thái tải, lỗi và quyền truy cập. Các công cụ phân tích tĩnh bổ sung góc nhìn chất lượng mã nhưng không thay thế kiểm thử hành vi.

GitHub Actions tổ chức pipeline theo workflow, job và step, cho phép khai báo quan hệ phụ thuộc giữa các bước kiểm tra và triển khai [8]. Đề tài vận dụng cơ chế này để quét secret và dependency, kiểm tra lint, kiểu dữ liệu, migration, build, kiểm thử backend và độ phủ trước khi đóng gói, phát hành. Kiểm thử đầu cuối bằng Playwright được tổ chức trong workflow chạy hằng đêm riêng; kết quả workflow này không phải điều kiện phụ thuộc của job triển khai hiện tại.

Trên máy chủ, Nginx tiếp nhận HTTPS và chuyển tiếp yêu cầu tới backend; systemd quản lý tiến trình ứng dụng; PostgreSQL được vận hành bằng Docker Compose. Dữ liệu lưu bền và tệp tải lên được tách khỏi bản phát hành. So với PaaS, cách triển khai này cung cấp quyền kiểm soát cấu hình cao hơn nhưng yêu cầu nhóm chủ động theo dõi tài nguyên, cập nhật môi trường và kiểm tra khả năng phục hồi.

## 2.3. Tổng hợp tài liệu ngoại ngữ đã vận dụng

Các tài liệu ngoại ngữ được sử dụng để xây dựng cơ sở phân tích về tính nhất quán dữ liệu, bảo mật, kiểm thử, tự động hóa triển khai và đánh giá tính dễ sử dụng. Bảng 2.2 tổng hợp năm tài liệu tiêu biểu cùng nội dung vận dụng trong SmashPro.

**Bảng 2.2. Tài liệu ngoại ngữ và nội dung vận dụng**

| Tài liệu | Nội dung vận dụng | Vị trí trong báo cáo |
| --- | --- | --- |
| [5] | Thiết kế thang đo 10 câu, tính điểm SUS và phân biệt cảm nhận dễ sử dụng với kết quả thực hiện tác vụ. | Mục 2.1.6; mục 8.1 và 8.3 |
| [16] | Biểu diễn khoảng thời gian nửa kín và giải thích ràng buộc loại trừ nhằm ngăn đặt sân chồng lấn. | Mục 2.1.4; mục 4.3 |
| [13] | Xác định các nhóm yêu cầu bảo mật liên quan xác thực, quản lý phiên, quyền truy cập và kiểm tra đầu vào. | Mục 2.1.2; mục 3.4, 4.6 và 6.4 |
| [11] | Xây dựng kiểm thử theo hành vi người dùng nhìn thấy, cô lập ca kiểm thử và kiểm soát dữ liệu, phụ thuộc bên ngoài. | Mục 2.1.5; mục 6.1 và 6.2 |
| [8] | Giải thích workflow, event, job, runner, step và quan hệ phụ thuộc để tổ chức quy trình kiểm tra, đóng gói, triển khai. | Mục 2.2.3; mục 7.1 |

Tài liệu PostgreSQL và OWASP tạo cơ sở phân tích các ràng buộc dữ liệu và bảo mật; Playwright và GitHub Actions hỗ trợ tổ chức kiểm chứng và phát hành; thang SUS cung cấp phương pháp đánh giá trải nghiệm. Các cơ sở này được kết hợp với yêu cầu nghiệp vụ để lựa chọn thiết kế và đánh giá kết quả của hệ thống.
