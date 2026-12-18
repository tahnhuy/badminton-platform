**TRƯỜNG ĐẠI HỌC CÔNG NGHỆ KỸ THUẬT TP. HỒ CHÍ MINH KHOA CÔNG NGHỆ THÔNG TIN BỘ MÔN CÔNG NGHỆ PHẦN MỀM** 

[LOGO TRƯỜNG] 

**ĐẶNG NGỌC TÀI – 23110304**\
**NGUYỄN NHẬT HUY – 23110226** 

**ĐỀ TÀI:** 

**TÌM HIỂU CÔNG NGHỆ PERN VÀ XÂY DỰNG NỀN TẢNG KẾT NỐI CỘNG ĐỒNG CẦU LÔNG VÀ QUẢN LÝ ĐẶT SÂN CẦU LÔNG** 

**TIỂU LUẬN CHUYÊN NGÀNH KỸ SƯ CÔNG NGHỆ THÔNG TIN**

**GIẢNG VIÊN HƯỚNG DẪN ThS. NGUYỄN HỮU TRUNG** 

**KHÓA 2023 – 2027**\
 TP. HỒ CHÍ MINH, THÁNG 12 NĂM 2026 

---
**TRƯỜNG ĐẠI HỌC CÔNG NGHỆ KỸ THUẬT TP. HỒ CHÍ MINH KHOA CÔNG NGHỆ THÔNG TIN BỘ MÔN CÔNG NGHỆ PHẦN MỀM** 

[LOGO TRƯỜNG] 

**ĐẶNG NGỌC TÀI – 23110304**\
**NGUYỄN NHẬT HUY – 23110226** 

**ĐỀ TÀI:** 

**TÌM HIỂU CÔNG NGHỆ PERN VÀ XÂY DỰNG NỀN TẢNG KẾT NỐI CỘNG ĐỒNG CẦU LÔNG VÀ QUẢN LÝ ĐẶT SÂN CẦU LÔNG** 

**TIỂU LUẬN CHUYÊN NGÀNH KỸ SƯ CÔNG NGHỆ THÔNG TIN**

**GIẢNG VIÊN HƯỚNG DẪN ThS. NGUYỄN HỮU TRUNG** 

**KHÓA 2023 – 2027**\
TP. HỒ CHÍ MINH, THÁNG 12 NĂM 2026 

---

**PHIẾU NHẬN XÉT CỦA GIẢNG VIÊN HƯỚNG DẪN** 

**Lưu ý:** Cách dùng mẫu: các khung Hướng dẫn và Ví dụ minh họa chỉ để tham khảo; nhóm xóa toàn bộ các khung này trước khi nộp. Hãy thay ví dụ bằng nội dung và số liệu thật của đề tài, đồng thời giữ thứ tự chương, mục để hội đồng dễ đối chiếu với Rubric. 

**Hướng dẫn:** Trang này dành cho bản scan Phiếu nhận xét của giảng viên hướng dẫn (Mẫu 5A). Bản nộp sau khi bảo vệ bắt buộc phải có trang này, đặt ngay sau bìa phụ. 

i 

**PHIẾU NHẬN XÉT CỦA GIẢNG VIÊN PHẢN BIỆN** 

**Hướng dẫn:** Trang này dành cho bản scan Phiếu nhận xét của giảng viên phản biện (Mẫu 5B), có chữ ký xác nhận nhóm đã chỉnh sửa báo cáo theo yêu cầu của hội đồng. Nếu hội đồng không yêu cầu chỉnh sửa, giảng viên phản biện vẫn ký xác nhận báo cáo đạt yêu cầu. 

ii 

# **LỜI CẢM ƠN** 

Trước hết, chúng em xin gửi lời cảm ơn chân thành đến ThS. Nguyễn Hữu Trung, giảng viên đã hướng dẫn chúng em thực hiện đề tài “Tìm hiểu công nghệ PERN và xây dựng nền tảng kết nối cộng đồng cầu lông và quản lý đặt sân cầu lông”. Những định hướng và góp ý của thầy đã giúp chúng em xác định rõ mục tiêu, vận dụng kiến thức chuyên ngành và từng bước hoàn thiện hệ thống cũng như báo cáo. 

Chúng em xin trân trọng cảm ơn quý thầy cô Khoa Công nghệ Thông tin, Trường Đại học Công nghệ Kỹ thuật TP. Hồ Chí Minh đã giảng dạy và trang bị cho chúng em những kiến thức nền tảng cùng phương pháp học tập, nghiên cứu trong suốt quá trình học tập tại trường. Đây là cơ sở quan trọng để chúng em tìm hiểu công nghệ PERN và áp dụng vào việc phân tích, thiết kế, xây dựng nền tảng phục vụ cộng đồng người chơi cầu lông. 

Chúng em cũng xin cảm ơn gia đình và bạn bè đã luôn động viên, hỗ trợ và tạo điều kiện để chúng em hoàn thành đề tài. 

Do kiến thức và kinh nghiệm thực tiễn còn hạn chế, đề tài và báo cáo khó tránh khỏi những thiếu sót. Chúng em kính mong nhận được những ý kiến nhận xét, góp ý của quý thầy cô để tiếp tục hoàn thiện sản phẩm và tích lũy thêm kinh nghiệm cho quá trình học tập, làm việc sau này. 

Chúng em xin chân thành cảm ơn! 

### _TP. Hồ Chí Minh, ngày 10 tháng 12 năm 2026_ **Nhóm sinh viên thực hiện** 

Đặng Ngọc Tài – Nguyễn Nhật Huy 

iii 

---

**TÓM TẮT** 

Các hoạt động tìm bạn chơi, đặt sân và tổ chức giải cầu lông thường được thực hiện rời rạc qua nhiều kênh, gây khó khăn cho việc tra cứu thông tin và quản lý. Đề tài nghiên cứu công nghệ PERN, gồm PostgreSQL, Express, React và Node.js, để xây dựng SmashPro, nền tảng web kết nối cộng đồng cầu lông và quản lý đặt sân.

Quá trình thực hiện gồm phân tích yêu cầu, thiết kế dữ liệu và kiến trúc, xây dựng chức năng, kiểm thử và cải tiến theo phản hồi người dùng. Hệ thống sử dụng TypeScript, giao tiếp qua REST API và hỗ trợ nhắn tin thời gian thực bằng WebSocket. Sản phẩm phục vụ ba vai trò: người chơi, chủ sân và quản trị viên; tích hợp tìm sân, đặt sân, thanh toán bằng ví, tìm người chơi, quản lý giải đấu, tương tác cộng đồng và quản lý hoạt động sân. Giao dịch và ràng buộc cơ sở dữ liệu được sử dụng để ngăn đặt trùng khung giờ.

Khảo sát trải nghiệm trước và sau cải tiến lần lượt thu được 14 và 11 phiếu. Điểm khả dụng SUS trung bình tăng từ 62,14 lên 78,18/100. Tuy nhiên, tỷ lệ hoàn thành tác vụ độc lập ở vòng sau chỉ đạt 42,86%; sự khác biệt về mẫu và tác vụ giới hạn khả năng so sánh trực tiếp. Kết quả cho thấy PERN có thể đáp ứng việc xây dựng nền tảng tích hợp, đồng thời chỉ ra nhu cầu tiếp tục đơn giản hóa thao tác và mở rộng đánh giá người dùng.

iv 

---

**ABSTRACT** 

Finding badminton partners, booking courts, and organizing tournaments often involve separate channels, making information retrieval and management difficult. This project investigates the PERN stack—PostgreSQL, Express, React, and Node.js—to develop SmashPro, a web platform that connects the badminton community and supports court booking management.

The development process comprises requirements analysis, data and architectural design, implementation, testing, and refinement based on user feedback. The system uses TypeScript, communicates through REST APIs, and supports real-time messaging via WebSocket. It serves three roles: players, court owners, and administrators. Its integrated features include court search and booking, wallet payments, player matchmaking, tournament management, community interactions, and court operations management. Database transactions and constraints are used to prevent overlapping bookings.

The user experience surveys collected 14 responses before improvements and 11 afterward. The average System Usability Scale (SUS) score increased from 62.14 to 78.18 out of 100. However, the independent task completion rate in the second round was only 42.86%; differences in samples and assigned tasks limit direct comparison between rounds. The results demonstrate the feasibility of using PERN to build an integrated platform while highlighting the need to further simplify user workflows and broaden user evaluation.

v 

---

**MỤC LỤC** 

Nhấn chuột phải vào vùng này và chọn Update Field (hoặc nhấn F9) để cập nhật. 

vi 

**DANH MỤC HÌNH** 

Nhấn chuột phải vào vùng này và chọn Update Field (hoặc nhấn F9) để cập nhật. 

vii 

**DANH MỤC BẢNG** 

Nhấn chuột phải vào vùng này và chọn Update Field (hoặc nhấn F9) để cập nhật. 

viii 

**DANH MỤC CHỮ VIẾT TẮT**

| **Chữ viết tắt** | **Tên đầy đủ và ý nghĩa** |
| --- | --- |
| AC | Acceptance Criteria – tiêu chí chấp nhận |
| AI | Artificial Intelligence – trí tuệ nhân tạo |
| API | Application Programming Interface – giao diện lập trình ứng dụng |
| CI/CD | Continuous Integration / Continuous Delivery / Continuous Deployment – tích hợp liên tục, chuyển giao liên tục và triển khai liên tục |
| CSRF | Cross-Site Request Forgery – giả mạo yêu cầu từ trang web khác |
| E2E | End-to-End – kiểm thử đầu cuối |
| ERD | Entity–Relationship Diagram – sơ đồ thực thể–liên kết |
| GVHD | Giảng viên hướng dẫn |
| KPI | Key Performance Indicator – chỉ số đo lường hiệu quả |
| LLM | Large Language Model – mô hình ngôn ngữ lớn |
| NFR | Non-functional Requirement – yêu cầu phi chức năng |
| ORM | Object–Relational Mapping – ánh xạ đối tượng–quan hệ |
| OTP | One-Time Password – mật khẩu dùng một lần |
| PERN | PostgreSQL, Express, React, Node.js – bộ công nghệ xây dựng ứng dụng web của đề tài |
| PR | Pull Request – yêu cầu gộp mã nguồn |
| REST | Representational State Transfer – phong cách kiến trúc chuyển giao trạng thái biểu diễn |
| SDD | Software Design Description – tài liệu mô tả thiết kế phần mềm |
| SRS | Software Requirements Specification – tài liệu đặc tả yêu cầu phần mềm |
| SUS | System Usability Scale – thang đo khả năng sử dụng hệ thống |
| UAT | User Acceptance Testing – kiểm thử chấp nhận người dùng |
| UI | User Interface – giao diện người dùng |

ix 

# CHƯƠNG 1. ĐỀ CƯƠNG ĐỀ TÀI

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

# CHƯƠNG 3. PHÂN TÍCH NGHIỆP VỤ VÀ ĐẶC TẢ YÊU CẦU

## 3.1. Mô hình quy trình nghiệp vụ

### 3.1.1. Tác nhân tham gia hệ thống

SmashPro phục vụ ba vai trò tài khoản: người chơi (Player), chủ sân (Court Owner) và quản trị viên (Admin). Người chơi tạo kèo được quyền quản lý kèo của mình; người tạo giải giữ quyền Người tổ chức giải đấu (Tournament Organizer) trong phạm vi giải đó. Các quyền này phụ thuộc quan hệ với tài nguyên, không hình thành vai trò tài khoản riêng.

Người chơi sử dụng hồ sơ, cộng đồng, tìm kèo, đặt sân, ví, nhắn tin và giải đấu. Chủ sân quản lý cơ sở, sân, giá, lịch và doanh thu. Quản trị viên quản lý tài khoản, xét duyệt cơ sở, xử lý vi phạm, cấu hình và tài chính toàn hệ thống. Khách chưa đăng nhập được truy cập các chức năng công khai, đăng ký tài khoản và gửi đề nghị hợp tác. Dịch vụ thanh toán và email tham gia với vai trò hệ thống bên ngoài để thông báo giao dịch nạp ví và gửi mã xác minh.

### 3.1.2. Quy trình hiện tại

Trong quy trình tìm người chơi qua Facebook hoặc Zalo, chủ kèo đăng thông tin và nhận đăng ký bằng bình luận hoặc tin nhắn. Danh sách tham gia, trình độ, số chỗ và phí được tổng hợp qua trao đổi. Việc đặt sân tiếp tục được thực hiện bằng liên hệ riêng với chủ sân. Khi lịch hoặc thành viên thay đổi, người tổ chức phải cập nhật lại cho các bên.

Hoạt động tổ chức giải cũng có thể phân tán giữa biểu mẫu đăng ký, danh sách theo dõi lệ phí, sơ đồ thi đấu và nhóm trao đổi. Việc đối chiếu nhiều nơi làm tăng khối lượng cập nhật và nguy cơ thông tin không thống nhất. Các sơ đồ quy trình dưới đây biểu diễn luồng nghiệp vụ; chúng không phải sơ đồ use case UML. UML cung cấp cơ sở phân biệt tác nhân, tương tác và hành vi hệ thống [12]. Hình 3.1 mô tả quy trình tổng quát trước khi các nghiệp vụ được kết nối trên cùng nền tảng.

```mermaid
flowchart TD
    A([Bắt đầu]) --> B[Chủ kèo đăng bài hoặc nhắn nhóm]
    B --> C[Người chơi hỏi lịch, trình độ và phí]
    C --> D[Chủ kèo tổng hợp danh sách thủ công]
    D --> E[Liên hệ chủ sân để hỏi giờ trống và giá]
    E --> F{Có khung giờ phù hợp?}
    F -- Không --> G[Đổi sân hoặc trao đổi lại lịch]
    G --> E
    F -- Có --> H[Xác nhận lịch và thỏa thuận thanh toán]
    H --> I[Thông báo lại cho người tham gia]
    I --> J{Có thay đổi?}
    J -- Có --> K[Đối chiếu lại danh sách, lịch và tiền]
    K --> I
    J -- Không --> L[Tham gia buổi chơi]
    L --> M([Kết thúc])
```

**Hình 3.1. Quy trình tìm người và đặt sân hiện tại**

Điểm nghẽn nằm ở các vòng đối chiếu thủ công khi lịch hoặc thành viên thay đổi. Quy trình đề xuất cần lưu trạng thái chung để các bên tra cứu cùng một kết quả.

### 3.1.3. Quy trình đặt sân đề xuất

Người chơi tìm sân theo khu vực, xem thông tin cơ sở, giá và lịch trống. Sau khi chọn khung giờ, hệ thống kiểm tra điều kiện đặt và tạo lượt giữ chỗ. Người chơi chủ động thanh toán bằng ví; thanh toán hợp lệ chuyển lịch sang đã xác nhận mà không cần chủ sân duyệt. Hệ thống tự giải phóng chỗ chưa thanh toán quá hạn và cập nhật trạng thái theo thời gian. Luồng chính và các trường hợp không đủ điều kiện được thể hiện ở Hình 3.2.

```mermaid
flowchart TD
    A([Bắt đầu]) --> B[Người chơi chọn sân, ngày và giờ]
    B --> C[Hệ thống kiểm tra lịch trống, giá và giới hạn đặt]
    C --> D{Đủ điều kiện?}
    D -- Không --> E[Thông báo xung đột hoặc dữ liệu không hợp lệ]
    E --> B
    D -- Có --> F[Hệ thống giữ chỗ và ghi giá tại thời điểm đặt]
    F --> G{Người chơi xác nhận thanh toán trong hạn?}
    G -- Không --> H[Hủy hoặc hết hạn: giải phóng chỗ]
    G -- Có --> I{Ví đủ số dư?}
    I -- Không --> J[Thông báo thiếu tiền, cho phép nạp ví]
    J --> G
    I -- Có --> K[Hệ thống trừ ví và xác nhận lịch trong cùng giao dịch]
    K --> L{Hủy hợp lệ trước giờ chơi?}
    L -- Có --> M[Hệ thống hủy lịch và xử lý hoàn tiền]
    L -- Không --> N[Hệ thống cập nhật đang diễn ra, hoàn tất theo lịch]
    H --> O([Kết thúc])
    M --> O
    N --> O
```

**Hình 3.2. Quy trình đặt sân trên SmashPro**

Chủ sân có thể tạo lịch hộ khách có tài khoản hoặc khách vãng lai. Với khách có tài khoản, người nhận lịch thanh toán trong thời gian giữ chỗ. Lịch khách vãng lai được xác nhận theo luồng riêng, không tạo giao dịch thu hoặc hoàn qua ví của người chơi.

### 3.1.4. Quy trình tuyển người và tổ chức buổi chơi

Chủ kèo nhập thời gian, khu vực, khoảng trình độ, số người cần tuyển và cách tính phí. Người chơi gửi yêu cầu hoặc nhận lời mời; hệ thống kiểm tra điều kiện trước khi ghi nhận suất. Chủ kèo chủ động chốt danh sách, kể cả khi chưa đủ số người dự kiến hoặc chưa có chi tiết sân.

Việc tham gia và thanh toán được tách riêng. Chấp nhận lời mời, duyệt thành viên hoặc chốt danh sách không tự trừ ví. Sau buổi chơi, chủ quyết toán nếu áp dụng chia chi phí thực tế, xử lý khoản thừa hoặc thiếu và chủ động nhận phần tiền ví đủ điều kiện. Hình 3.3 thể hiện các bước được hệ thống hỗ trợ và tự động hóa.

```mermaid
flowchart TD
    A([Bắt đầu]) --> B[Chủ tạo và công bố bài tuyển người]
    B --> C[Người chơi xin tham gia hoặc nhận lời mời]
    C --> D[Hệ thống kiểm tra suất, trình độ, lịch và quan hệ chặn]
    D --> E{Hợp lệ và được chấp nhận?}
    E -- Không --> F[Thông báo kết quả, không giữ suất]
    E -- Có --> G[Hệ thống ghi nhận thành viên và giữ suất]
    G --> H[Chủ chủ động chốt danh sách]
    H --> I[Hệ thống tạo buổi chơi, không tự thu tiền]
    I --> J{Hình thức trả phí?}
    J -- Ví --> K[Thành viên xác nhận trả phần phí của mình]
    K --> L{Thanh toán thành công?}
    L -- Không --> M[Giữ suất, thông báo lỗi để người chơi xử lý]
    M --> K
    L -- Có --> N[Hệ thống ghi nhận tiền ví giữ tại sàn]
    J -- Trực tiếp --> O[Chủ ghi nhận khoản đã thu ngoài]
    N --> P[Buổi chơi diễn ra và kết thúc]
    O --> P
    P --> Q[Chủ quyết toán nếu chia chi phí thực tế]
    Q --> R[Hoàn phần thừa đúng nguồn, người chơi chủ động trả phần thiếu]
    R --> S[Chủ xác nhận nhận phần tiền ví đủ điều kiện]
    S --> T([Kết thúc])
```

**Hình 3.3. Quy trình tuyển người, thu phí và hoàn tất buổi chơi**

Trước giờ bắt đầu, chủ có thể mở tuyển bù mà vẫn giữ buổi chơi và các thành viên đã nhận. Người rút hoặc bị loại mất quyền nhóm chat liên kết; lịch sử trao đổi và tài chính vẫn được lưu. Lịch đặt sân gắn với kèo là thông tin tùy chọn; hủy lịch đặt sân không tự động hủy buổi chơi.

### 3.1.5. Quy trình tổ chức giải đấu

Người chơi tạo giải chuyên nghiệp đơn hoặc đôi, thiết lập khoảng trình độ, lệ phí, thời gian và số sân ảo. Người tham dự đáp ứng điều kiện được đăng ký và trả lệ phí bằng ví. Sau khi đóng đăng ký, ban tổ chức xếp hạt giống, bốc thăm và sinh lịch, sau đó điều hành trận đấu và nhập kết quả.

Hệ thống kiểm tra điểm set, chuyển người thắng sang vòng tiếp theo và công bố thông tin cho người theo dõi. Khi giải hoàn tất, hệ thống ghi thành tích, cập nhật điểm phong độ và chuyển lệ phí đủ điều kiện cho ban tổ chức đúng một lần. Quy trình được thể hiện ở Hình 3.4.

```mermaid
flowchart TD
    A([Bắt đầu]) --> B[Ban tổ chức tạo giải và mở đăng ký]
    B --> C[Người chơi hoặc đội đôi gửi đăng ký]
    C --> D[Hệ thống kiểm tra trình độ, suất và số dư]
    D --> E{Đủ điều kiện?}
    E -- Không --> F[Từ chối đăng ký, không thu tiền]
    E -- Có --> G[Thu lệ phí, xác nhận đăng ký]
    G --> H[Đóng đăng ký]
    H --> I{Có ít nhất hai đăng ký?}
    I -- Không --> J[Hủy giải và hoàn lệ phí]
    I -- Có --> K[Xếp hạt giống, bốc thăm và sinh lịch sân ảo]
    K --> L[Ban tổ chức bắt đầu trận và nhập kết quả]
    L --> M[Hệ thống kiểm tra điểm và chuyển người thắng]
    M --> N{Đã có người thắng chung kết?}
    N -- Không --> L
    N -- Có --> O[Ban tổ chức xác nhận hoàn tất giải]
    O --> P[Hệ thống ghi thành tích, cập nhật phong độ và chuyển lệ phí]
    P --> Q([Kết thúc])
    J --> Q
```

**Hình 3.4. Quy trình tổ chức giải chuyên nghiệp**

Người đăng ký được rút và hoàn lệ phí trong thời hạn cho phép. Sau khi đóng đăng ký, người vắng mặt được xử lý bằng kết quả bỏ cuộc theo quy định, không tự rút để nhận hoàn tiền. Nhãn sân trong giải phục vụ lập lịch, không tạo booking sân thật.

## 3.2. Quy tắc nghiệp vụ

Các quy tắc trong Bảng 3.1 xác định điều kiện xử lý về quyền, lịch, thành viên và tiền. Những quy tắc này phải được bảo đảm cả khi nhiều người thao tác đồng thời.

**Bảng 3.1. Quy tắc nghiệp vụ chính**

| Mã | Quy tắc |
| --- | --- |
| BR-BK-01 | Lịch đặt sân được xác nhận theo thanh toán hợp lệ; không có bước chủ sân duyệt từng booking. |
| BR-BK-02 | Hai lịch còn hiệu lực trên cùng sân không được chồng thời gian; hai khoảng chạm biên được phép liền nhau. |
| BR-BK-04 | Giá được tính theo các khoảng giá bao phủ giờ đặt và lưu tại thời điểm tạo; thay bảng giá không đổi giá của lịch đã tạo. |
| BR-BK-05 | Lượt giữ chỗ chưa thanh toán hết hạn sau 10 phút theo cấu hình mặc định và phải giải phóng khung giờ. |
| BR-BK-06 | Hủy booking phải đúng quyền, công tắc và hạn cho phép; mặc định trước giờ bắt đầu. Booking đã trả ví được hoàn 100% khi đủ điều kiện; khách vãng lai không phát sinh hoàn ví. |
| BR-WL-01 | Mỗi người dùng có tối đa một ví; số dư không âm, số dư khả dụng bằng số dư trừ các khoản đang giữ. |
| BR-WL-02 | Sổ giao dịch chỉ ghi thêm, lưu loại giao dịch, số tiền và số dư sau thay đổi để đối soát. |
| BR-WL-03 | Một yêu cầu tài chính không được ghi nhận hai lần khi gửi lại; một thông báo giao dịch nạp tiền cũng chỉ cộng ví một lần. |
| BR-WL-05 | Rút tiền yêu cầu xác minh PIN và giữ trước số tiền; từ chối hoặc thất bại phải giải phóng khoản giữ theo quy định. |
| BR-MM-01 | Số cần tuyển không gồm chủ kèo; yêu cầu đang chờ không giữ suất, thành viên được nhận giữ một suất; không nhận vượt số tuyển. |
| BR-MM-02 | Chủ kèo chốt thủ công trước giờ bắt đầu; không bắt buộc đủ người hoặc có sân; chốt không thu tiền. |
| BR-MM-03 | Trước giờ bắt đầu, người chưa từng trả phí được tự rút; người đã từng trả không tự rút. Chủ loại người đã trả phải hoàn đủ theo nguồn thu. |
| BR-MM-04 | Rút hoặc loại thành viên đồng thời gỡ quyền nhóm chat của kèo, giữ nguyên lịch sử tin nhắn. |
| BR-MM-05 | Thông tin sân là tùy chọn; booking và phí tham gia là hai nghiệp vụ riêng; hủy booking không tự hủy kèo. |
| BR-MM-06 | Không nhận người có lịch cam kết xung đột; quan hệ chặn hai chiều không cho phép xin tham gia hoặc mời giữa hai người. |
| BR-MM-08 | Chia chi phí theo đồng nguyên; chủ chịu phần dư. Với 100.000 đồng chia ba người, hai người trả 33.333 đồng, chủ chịu 33.334 đồng. |
| BR-MM-09 | Không tự trừ ví khi nhận lời, duyệt, chốt hoặc đến giờ. Thành viên chủ động trả phí của mình; thiếu số dư không làm mất suất. |
| BR-MM-10 | Khoản hoàn gắn với khoản thu gốc và đúng nguồn: tiền ví hoàn ví, tiền thu ngoài hoàn trực tiếp. |
| BR-MM-11 | Chủ chỉ nhận phần tiền ví đủ điều kiện sau giờ kết thúc, khi buổi không hủy và đã quyết toán nếu chia thực tế; không nhận phần phải hoàn hoặc đã nhận. |
| BR-MM-12 | Tuyển bù giữ nguyên buổi và thành viên đã nhận; rút hoặc loại không tự mở tuyển; đến giờ không tự thu phí. |
| BR-TR-01 | Giải chuyên nghiệp theo thể thức loại trực tiếp, hỗ trợ đơn và đôi; người tạo giải có quyền ban tổ chức trong giải của mình. |
| BR-TR-04 | Thu lệ phí khi xác nhận đăng ký, giữ ở sàn đến khi hoàn tất; rút hợp lệ, bị loại hoặc giải hủy được hoàn 100%; chuyển lệ phí cho ban tổ chức đúng một lần. |
| BR-TR-05 | Kiểm tra khoảng trình độ khi đăng ký, lập đội hoặc nhận lời mời đồng đội; một người không có hai đăng ký được xác nhận trong cùng giải. |
| BR-TR-07 | Mỗi trận thắng hai trong tối đa ba set; set thắng ở 21 điểm, cách hai điểm, tối đa 30 điểm. |
| BR-TR-08 | Sau bốc thăm không bốc lại hoặc đổi hạt giống; không dời trận đã bắt đầu. Chỉnh lịch tay gây xung đột phải hiển thị cảnh báo. |
| BR-TR-09 | Chỉ sửa kết quả khi trận tiếp theo chưa bắt đầu; sau khi giải hoàn tất, thời hạn sửa là 48 giờ và không làm thay đổi giao dịch tiền. |
| BR-SK-05 | Khảo sát trình độ thực hiện một lần, kết quả gắn với phiên bản câu hỏi và tham số tại thời điểm đăng ký. |
| BR-SK-06 | Điểm phong độ trong khoảng 0–100, điều chỉnh qua kết quả giải chuyên nghiệp; kết quả giao lưu không làm thay đổi bậc trình độ. |
| BR-SC-01 | Bài chia sẻ tối đa 2.000 ký tự, mặc định tối đa 10 bài/người/ngày; bảng tin cộng đồng tách khỏi khu vực tìm kèo. |
| BR-RT-01 | Chỉ Người chơi tham gia cùng trận giao lưu đã hoàn tất được gửi đánh giá; không tự đánh giá, không đánh giá người ngoài trận hoặc trận giải đấu. |
| BR-RT-02 | Điểm kỹ năng và thái độ là số nguyên 1–5; nhận xét tùy chọn tối đa 500 ký tự; mỗi lần gửi 1–3 người khác nhau. |
| BR-RT-03 | Mỗi bộ trận–người gửi–người nhận chỉ ghi một đánh giá; gửi lại không tạo bản ghi hoặc thông báo thứ hai. Đánh giá đã gửi không được sửa/xóa. |
| BR-RT-04 | Đánh giá giao lưu không tự thay đổi bậc trình độ. Người chơi xem lịch sử đã gửi của mình; chi tiết đánh giá nhận thuộc quyền quản trị. Tổng hợp cho Người chơi khác đã đăng nhập ẩn điểm khi chưa đủ 3 đánh giá; chủ hồ sơ và Admin được xem đầy đủ. Khách và Chủ sân không có quyền truy cập API tổng hợp này. |
| BR-MS-02 | Mỗi cặp người chơi có một hội thoại riêng; chỉ thành viên có quyền mới được đọc, gửi và tải tệp trong hội thoại. |

Các quy tắc về lịch, suất và tiền cần được kiểm tra lại trong đường ghi có giao dịch; kiểm tra trên giao diện chỉ hỗ trợ người sử dụng và không bảo vệ được thao tác đồng thời.

## 3.3. Yêu cầu chức năng

Yêu cầu được mô tả theo nhu cầu của tác nhân và kết quả có thể kiểm chứng. Bảng 3.2 trình bày các nhóm chức năng chính; mã UC gắn với từng nghiệp vụ giúp truy vết sang các ca kiểm thử tại Chương 6. Tiêu chí chấp nhận (Acceptance Criteria – AC) bao gồm điều kiện thực hiện, kết quả mong đợi và trường hợp bị từ chối; cách đặc tả gắn yêu cầu với kiểm chứng dựa trên cơ sở kỹ nghệ yêu cầu [19]. Bảng 3.2 gán mã AC-C3-01–AC-C3-40 cho 40 nhóm điều kiện chấp nhận hiện hành, đồng thời giữ các mã đối chiếu đã dùng ở Chương 6. Một nhóm chỉ được chấp nhận khi thỏa toàn bộ điều kiện trong ô tương ứng; có thể cần nhiều ca kiểm thử để kiểm chứng một nhóm. Bảng ánh xạ được trình bày tại Phụ lục F.

**Bảng 3.2. Yêu cầu chức năng và tiêu chí chấp nhận**

| Mã | Nhu cầu người dùng | Mã AC hiện hành; mã đối chiếu | Tiêu chí chấp nhận hiện hành |
| --- | --- | --- | --- |
| UC-AUTH-01 | Là khách, tôi muốn đăng ký tài khoản để sử dụng nền tảng. | `AC-C3-01`; `AUTH-AC-01`, `AUTH-AC-02`, `AC-SRC-087`, `AC-SRC-091` | Khi thông tin, khảo sát và OTP hợp lệ, tài khoản được tạo; email đã dùng hoặc OTP không hợp lệ bị từ chối. Đăng ký không yêu cầu PIN rút tiền. |
| UC-AUTH-02 | Là người dùng, tôi muốn đăng nhập để truy cập chức năng đúng vai trò. | `AC-C3-02`; `AC-SRC-096`, `AUTH-AC-03` | Đúng thông tin và tài khoản hoạt động thì cho đăng nhập; sai thông tin trả thông báo chung; sai liên tiếp 5 lần khóa đăng nhập 15 phút. |
| UC-AUTH-03–06 | Là người dùng, tôi muốn quản lý phiên, mật khẩu và PIN để bảo vệ tài khoản. | `AC-C3-03`; `AC-SRC-107`, `AC-SRC-109`, `AC-SRC-110`, `AC-SRC-113`, `AC-SRC-114` | Đăng xuất làm phiên mất hiệu lực; đổi/đặt lại mật khẩu tuân thủ xác minh tương ứng; PIN sai bị từ chối khi rút tiền; PIN không được hiển thị dưới dạng rõ. |
| UC-PRF-01 | Là người chơi mới, tôi muốn nhận bậc trình độ ban đầu để tìm buổi chơi phù hợp. | `AC-C3-04`; `PRF-AC-03`, `PRF-AC-04` | Hoàn thành 16 câu thì tính điểm theo sáu nhóm tiêu chí và quy tắc giới hạn, trả một trong bảy bậc tạm thời; lưu phiên bản khảo sát và không cho làm lại. Chi tiết thuật toán được trình bày tại mục 4.4.6. |
| UC-PRF-02–04 | Là người chơi, tôi muốn quản lý hồ sơ và xem hồ sơ người khác để kết nối. | `AC-C3-05`; `AC-SRC-142`, `AC-SRC-143`, `AC-SRC-145`, `PRF-AC-01`, `PRF-AC-02` | Chỉ chủ hồ sơ được sửa thông tin cá nhân; người khác xem tên, ảnh, bậc và thành tích công khai, không xem email, số điện thoại hoặc điểm phong độ chi tiết. |
| UC-SOC-01–02 | Là người chơi, tôi muốn đăng và quản lý bài chia sẻ của mình. | `AC-C3-06`; `AC-SRC-150`, `AC-SRC-152`, `AC-SRC-154` | Bài hợp lệ được xuất bản và hỗ trợ ảnh hoặc video; người khác không được sửa/xóa; bài đã xóa không xuất hiện trên bảng tin. |
| UC-SOC-03–04 | Là người chơi, tôi muốn bày tỏ cảm xúc và thảo luận trên bài viết. | `AC-C3-07`; `SOC-AC-01` | Mỗi người có tối đa một cảm xúc trên một bài; đổi loại thay cảm xúc cũ, gỡ loại bỏ cảm xúc; bình luận và trả lời được ghi nhận, phân trang và kiểm tra quyền xóa. |
| UC-SOC-05–06 | Là người chơi, tôi muốn xem bảng tin, tìm lại bài của mình và chia sẻ thành tích. | `AC-C3-08`; `SOC-AC-01`, `TRN-AC-12` | Không hiển thị nội dung bị xóa/ẩn hoặc bị loại do chặn; lọc được bài của tác giả; chỉ người có quyền chia sẻ kết quả giải đã hoàn tất, mỗi người một bài kết quả cho mỗi giải. |
| UC-MM-01–02 | Là chủ kèo, tôi muốn đăng buổi chơi; là người chơi, tôi muốn tìm kèo phù hợp. | `AC-C3-09`; `SOC-AC-01` | Bài có thời gian, khu vực, khoảng trình độ, số tuyển dương và cách tính phí; sân chi tiết tùy chọn. Bộ lọc trả đúng điều kiện; số trống không tính chủ hoặc yêu cầu đang chờ. |
| UC-MM-03–05 | Là người chơi, tôi muốn xin tham gia hoặc nhận lời mời; là chủ kèo, tôi muốn chọn thành viên. | `AC-C3-10`; `MM-AC-01`, `MM-AC-02` | Chấp nhận chỉ thành công khi còn suất, đúng trình độ, không xung đột lịch và không có quan hệ chặn; yêu cầu đang chờ có thể hủy và không giữ suất. |
| UC-MM-06 | Là chủ kèo, tôi muốn chủ động chốt danh sách để tổ chức buổi chơi. | `AC-C3-11`; `MM-AC-03` | Trước giờ bắt đầu, chủ chốt được dù chưa đủ người hoặc chưa có sân; tạo buổi chơi và danh sách, không tự trừ ví. Người khác không có quyền chốt. |
| UC-MM-07, UC-MM-10 | Là chủ kèo, tôi muốn quản lý thành viên và nhóm trao đổi. | `AC-C3-12`; `MM-AC-04`, `MM-AC-06` | Người chưa trả được tự rút trước giờ; người đã trả không tự rút. Chủ loại người đã trả tạo nghĩa vụ hoàn đúng nguồn; người rời mất quyền nhóm chat liên kết, tin nhắn cũ được giữ. |
| UC-MM-08 | Là chủ kèo, tôi muốn bổ sung địa điểm hoặc liên kết lịch sân đã đặt. | `AC-C3-13`; `MM-AC-05` | Liên kết booking phải thuộc quyền và phù hợp thời gian; có thể nhập sân ngoài hoặc bỏ liên kết; hủy booking không tự hủy kèo. |
| UC-MM-09 | Là thành viên, tôi muốn chủ động trả phí và biết trạng thái thanh toán. | `AC-C3-14`; `WAL-AC-01`, `WAL-AC-05` | Chỉ trả ví cho phần của mình sau xác nhận; chủ ghi nhận thu ngoài; thiếu tiền không mất suất; gửi lại yêu cầu không bị thu hai lần. |
| UC-MM-11–12, UC-MM-15 | Là chủ kèo, tôi muốn sửa, hủy hoặc tuyển bù để quản lý thay đổi. | `AC-C3-15`; `MM-AC-03`, `MM-AC-04` | Tuyển bù trước giờ giữ nguyên buổi và người đã nhận; sửa/hủy kiểm tra quyền, thời gian và nghĩa vụ hoàn. Kèo chưa chốt đến giờ hết hạn; kèo đã chốt diễn ra theo lịch, không tự thu phí. |
| UC-MM-13–14 | Là chủ kèo, tôi muốn quyết toán và nhận tiền sau buổi chơi. | `AC-C3-16`; `WAL-AC-01`, `WAL-AC-05` | Chia theo đồng nguyên, chủ chịu phần dư; phần thừa hoàn đúng nguồn. Chỉ nhận tiền sau giờ kết thúc, buổi không hủy và đã quyết toán nếu áp dụng; không nhận khoản phải hoàn hoặc nhận trùng. |
| UC-BK-01–02 | Là người chơi, tôi muốn tra cứu sân, giá và giờ trống trước khi đặt. | `AC-C3-17`; `AC-SRC-043`, `CO-AC-02` | Chỉ sân đủ điều kiện nhận đặt mới; giờ thiếu bảng giá hoặc bị khóa không được chọn; giá tính đủ các khoảng bao phủ thời gian đã chọn. |
| UC-BK-03–04 | Là người chơi, tôi muốn giữ chỗ và thanh toán để xác nhận lịch sân. | `AC-C3-18`; `AC-SRC-035`, `AC-SRC-036`, `AC-SRC-037`, `WAL-AC-03` | Giữ chỗ hợp lệ có hạn mặc định 10 phút và không chồng lịch; trả ví thành công xác nhận booking, thiếu tiền không xác nhận; không thanh toán lại lịch đã hết hạn. |
| UC-BK-05–07 | Là người chơi, tôi muốn xem và hủy lịch đặt của mình theo chính sách. | `AC-C3-19`; `AC-SRC-039`, `AC-SRC-040`, `AC-SRC-041`, `AC-SRC-042` | Lọc được lịch thuộc quyền; hủy chưa trả tiền nhả chỗ, hủy đã trả hợp lệ hoàn 100% về ví. Hệ thống xử lý hết hạn và chuyển trạng thái theo thời gian. |
| UC-OWN-01–03 | Là chủ sân, tôi muốn quản lý cơ sở, sân và bảng giá. | `AC-C3-20`; `CO-AC-01`, `CO-AC-02`, `CO-AC-05` | Chỉ quản lý cơ sở thuộc quyền; cơ sở mới chờ duyệt chưa nhận đặt; đổi bảng giá không đổi giá booking cũ; đổi giờ mở cửa không làm mất khung giờ booking còn hiệu lực. |
| UC-OWN-04–05 | Là chủ sân, tôi muốn khóa bảo trì và xử lý sự cố. | `AC-C3-21`; `CO-AC-03`, `CO-AC-04` | Khóa không được chồng booking còn hiệu lực; hủy do sự cố phải nêu lý do, hoàn ví cho khoản đã trả và thông báo tài khoản liên quan. |
| UC-OWN-06–12 | Là chủ sân, tôi muốn quản lý hình ảnh, thông tin công bố, doanh thu và đặt hộ khách. | `AC-C3-22`; `AC-SRC-044`, `AC-SRC-045` | Ảnh/thông tin cần duyệt không thay nội dung công bố khi còn chờ; dữ liệu doanh thu theo cơ sở thuộc quyền; đặt hộ kiểm tra sân, lịch và giá; khách vãng lai không phát sinh giao dịch ví. |
| UC-WAL-01–02 | Là người dùng, tôi muốn nạp ví và tra cứu số dư, giao dịch. | `AC-C3-23`; `WAL-AC-01`, `WAL-AC-02` | Nạp hợp lệ được ghi nhận đúng yêu cầu; cùng giao dịch nhà cung cấp chỉ cộng một lần; chỉ xem ví và lịch sử thuộc quyền. |
| UC-WAL-03–04 | Là người dùng, tôi muốn quản lý ngân hàng, rút và nhận hoàn tiền. | `AC-C3-24`; `WAL-AC-01`, `WAL-AC-03`, `WAL-AC-04` | Rút yêu cầu PIN đúng, số dư khả dụng đủ và giữ tiền; từ chối/thất bại giải phóng khoản giữ; thử lại hoàn tiền không hoàn trùng. |
| UC-TRN-01–02 | Là người tổ chức, tôi muốn tạo giải và quản lý đợt đăng ký. | `AC-C3-25`; `TRN-AC-01`, `TRN-AC-02` | Giải có cấu hình hợp lệ; người tạo quản lý trong phạm vi giải; không đổi lệ phí sau đăng ký đầu tiên; đóng đăng ký dưới hai suất thì hủy và hoàn lệ phí. |
| UC-TRN-03–04 | Là người chơi, tôi muốn đăng ký đơn hoặc cùng đồng đội tham gia giải đôi. | `AC-C3-26`; `TRN-AC-03`, `TRN-AC-04`, `TRN-AC-05`, `TRN-AC-13` | Đăng ký đúng hạn, còn suất, đủ trình độ và số dư thì thu lệ phí, xác nhận ngay; thiếu tiền không tạo đăng ký thành công. Đội đôi đủ hai người, đội trưởng trả lệ phí; mỗi người một đăng ký xác nhận trong giải. |
| UC-TRN-05–06 | Là ban tổ chức, tôi muốn bốc thăm và xếp lịch để điều hành giải. | `AC-C3-27`; `TRN-AC-06`, `TRN-AC-07` | Ít nhất hai đăng ký mới sinh nhánh; BYE và hạt giống được bố trí hợp lệ; lịch tự động tránh trùng sân/người và bảo đảm nghỉ. Không bốc lại; sửa lịch tay của trận chưa bắt đầu có cảnh báo xung đột. |
| UC-TRN-07–09 | Là ban tổ chức, tôi muốn nhập kết quả và hoàn tất giải để công bố thành tích. | `AC-C3-28`; `TRN-AC-08`, `TRN-AC-14` | Điểm set sai bị từ chối; người thắng chuyển vòng; chỉ hoàn tất khi chung kết có người thắng. Sửa kết quả theo thời hạn và trạng thái trận tiếp theo; hoàn tất không chuyển lệ phí hai lần. |
| UC-TRN-10–11, UC-TRN-14 | Là người chơi, tôi muốn theo dõi giải, thành tích và trao đổi với người tham gia. | `AC-C3-29`; `TRN-AC-11`, `TRN-AC-12` | Yêu cầu đăng nhập; giải nháp giới hạn quyền xem; kết quả cập nhật trực tiếp và có làm mới dự phòng; bảng thành tích tách đơn/đôi; nhóm giải tuân thủ quyền và trạng thái hoạt động. |
| UC-TRN-12–13 | Là ban tổ chức hoặc quản trị viên, tôi muốn xử lý hủy giải và loại đăng ký đúng quyền. | `AC-C3-30`; `TRN-AC-02`, `TRN-AC-04`, `TRN-AC-09` | Loại đăng ký trước bốc thăm phải có lý do và hoàn đủ lệ phí; ban tổ chức hủy trước khi diễn ra, Admin hủy giải chưa kết thúc có lý do; giải hủy không chuyển lệ phí cho ban tổ chức. |
| UC-MSG-01–03 | Là người chơi, tôi muốn nhắn riêng, tạo nhóm và gửi tệp. | `AC-C3-31`; `MSG-AC-01`, `MSG-AC-02` | Tin gửi được cho đúng hội thoại; mất kết nối có thể đồng bộ tin thiếu; mặc định nhóm tối đa 50 người; người ngoài không tải được tệp dù biết địa chỉ. |
| UC-MSG-04–06 | Là người chơi, tôi muốn quản lý tương tác và quyền liên hệ. | `AC-C3-32`; `MSG-AC-03`, `AC-SRC-082` | Cảm xúc, thu hồi theo quyền; ẩn tin chỉ tác động người thực hiện; đã đọc cập nhật số chưa đọc; chặn có hiệu lực hai chiều với nhắn tin và liên hệ tham gia kèo. |
| UC-NTF-01 | Là người dùng, tôi muốn nhận thông báo để theo dõi hoạt động liên quan. | `AC-C3-33`; `NTF-AC-01`, `NTF-AC-02`, `NTF-AC-03`, `NTF-AC-04`, `NTF-AC-05` | Chỉ xem thông báo gửi cho mình; đánh dấu đã đọc cập nhật trạng thái; danh sách chưa đọc làm mới theo chu kỳ khi tab hiển thị. |
| UC-RPT-01 | Là người dùng, tôi muốn báo cáo vi phạm để nền tảng xử lý. | `AC-C3-34`; `AC-SRC-024`, `AC-SRC-027` | Báo cáo gắn đúng một đối tượng hợp lệ; lưu nội dung và bằng chứng theo quyền, không cho truy cập bằng chứng ngoài phạm vi được phép. |
| UC-ADM-01–08 | Là quản trị viên, tôi muốn quản lý tài khoản, xét duyệt, vi phạm, cấu hình và tài chính. | `AC-C3-35`; `AC-SRC-001`, `AC-SRC-002`, `AC-SRC-033`, `AC-SRC-111`, `WAL-AC-07` | Người sai vai trò bị từ chối; từ chối hồ sơ và điều chỉnh tiền phải có lý do; thao tác có lịch sử; danh sách, thống kê và xuất dữ liệu tuân theo điều kiện lọc và quyền truy cập. |
| UC-PAR-01–02 | Là người đề nghị hợp tác, tôi muốn gửi thông tin cơ sở và nhận kết quả xét duyệt. | `AC-C3-36`; Chưa có mã tương ứng trong ma trận lịch sử | Hồ sơ hợp lệ được ghi nhận; quản trị viên xử lý theo trạng thái và gửi kết quả; duyệt tài khoản chủ sân không tự động duyệt cơ sở. |
| UC-MED-01, UC-LOC-01 | Là người dùng, tôi muốn sử dụng media và địa phương thống nhất khi nhập liệu. | `AC-C3-37`; Chưa có mã tương ứng trong ma trận lịch sử | Media được kiểm tra định dạng, dung lượng và quyền của tài nguyên cha; tắt tải mới vẫn giữ quyền xem media cũ. Tỉnh/thành phố và phường/xã phải là tổ hợp hợp lệ. |
| UC-RT-01 | Là người chơi, tôi muốn đánh giá người cùng trận giao lưu để ghi nhận trải nghiệm sau buổi chơi. | `AC-C3-38`; `AC-SRC-064`, `AC-SRC-066`–`AC-SRC-070`, `AC-SRC-078` | Chỉ gửi khi trận giao lưu đã hoàn tất, người gửi và người nhận cùng tham gia, không tự đánh giá. Mỗi lần có 1–3 người khác nhau; hai điểm nguyên 1–5 và nhận xét không quá 500 ký tự. Gửi lại không ghi trùng; không thay đổi bậc trình độ. |
| UC-RT-02 | Là người chơi, tôi muốn biết người chưa đánh giá và xem lịch sử đã gửi để tiếp tục khi cần. | `AC-C3-39`; `AC-SRC-066`, `AC-SRC-072`, `AC-SRC-077`, `AC-SRC-079` | Danh sách tách người chưa đánh giá và đã gửi; có thể gửi lần lượt rồi tiếp tục sau. Lịch sử chỉ trả đánh giá đã gửi của tài khoản hiện tại, có phân trang; không cho sửa/xóa nội dung đã gửi. |
| UC-RT-03 | Là người xem hồ sơ hoặc quản trị viên, tôi muốn xem thông tin đánh giá đúng quyền. | `AC-C3-40`; `AC-SRC-073`–`AC-SRC-076` | Người chơi khác đã đăng nhập chỉ xem tổng hợp của hồ sơ đủ điều kiện; dưới 3 đánh giá phải ẩn điểm trung bình và phân bố. Chủ hồ sơ và Admin được xem tổng hợp đầy đủ; chi tiết nhận xét đánh giá nhận chỉ Admin được truy cập. Khách và Chủ sân không được truy cập API tổng hợp. |

Một dòng có thể tổng hợp nhiều trường hợp sử dụng; các mã AC liên quan giúp xác định nhóm kiểm chứng, không biến một ca kiểm thử thành bằng chứng bao phủ toàn bộ dòng.

Các mã AC-C3-* định danh điều kiện hiện hành của báo cáo, không thay số các AC lịch sử hoặc được cộng vào tỷ lệ truy vết 181/184 đã thống kê. Mã đối chiếu chỉ liên kết điều kiện cùng nội dung, không xác nhận bao phủ toàn bộ nhóm. Các mã MM-AC-03–05 và WAL-AC-05 còn mô tả thiết kế trước ngày 12/12/2026: tự tạo trận khi đủ người, khóa thành viên theo booking hoặc trừ ví cả nhóm. Vì vậy, kết quả kiểm thử các mã cũ không xác nhận điều kiện mới về chốt thủ công, người chơi chủ động trả phí hoặc hoàn đúng nguồn. Phần chưa có bằng chứng tương ứng được ghi rõ tại Phụ lục F, không ghi nhận là đã kiểm chứng.

### 3.3.1. Đặc tả luồng đặt sân và thanh toán

Người chơi đăng nhập, chọn một sân đang hoạt động, ngày và khung giờ khả dụng. Hệ thống kiểm tra dữ liệu, giới hạn lịch hoạt động, bảng giá và xung đột, sau đó tạo lượt giữ chỗ kèm hạn thanh toán. Khi người chơi xác nhận trả ví, hệ thống kiểm tra quyền, thời hạn và số dư, trừ tiền và xác nhận lịch trong cùng giao dịch.

Nếu lịch đã bị chiếm hoặc khóa bảo trì, hệ thống từ chối và yêu cầu chọn lại. Nếu thiếu tiền, người chơi có thể nạp thêm nhưng thời hạn giữ chỗ không tự gia hạn. Nếu hết hạn, chỗ được giải phóng; khoản thanh toán đến muộn không được mở lại booking và phải được xử lý hoàn. Khi thành công, người chơi xem được mã đặt, khung giờ, số tiền và trạng thái xác nhận.

### 3.3.2. Đặc tả luồng chốt kèo và thu phí

Chủ kèo xem các thành viên đã được nhận và chủ động chốt trước giờ bắt đầu. Hệ thống kiểm tra quyền và điều kiện, tạo buổi chơi hoặc cập nhật danh sách phù hợp, sau đó gửi thông báo. Chốt không tạo giao dịch trừ ví thành viên.

Thành viên xem khoản phí của mình và xác nhận trả ví; chủ kèo ghi nhận khoản thu trực tiếp khi nhận tiền ngoài. Yêu cầu thanh toán được kiểm tra lại theo nghĩa vụ phí hiện tại. Khi thiếu số dư hoặc phát sinh lỗi, hệ thống thông báo để xử lý và giữ suất tham gia. Sau giờ kết thúc, chủ quyết toán nếu chia thực tế, hoàn phần thừa và chủ động nhận phần tiền ví còn đủ điều kiện.

### 3.3.3. Đặc tả luồng nhập kết quả và hoàn tất giải

Ban tổ chức bắt đầu trận, nhập điểm các set hoặc ghi nhận vắng mặt/chấn thương. Hệ thống kiểm tra kết quả, xác định người thắng và đưa sang trận tiếp theo. Điểm không hợp lệ phải được chỉ rõ để sửa; kết quả không được thay đổi nếu vi phạm điều kiện của trận kế tiếp.

Khi chung kết có người thắng, ban tổ chức xác nhận hoàn tất. Hệ thống ghi nhận thứ hạng, tính phong độ, cập nhật bậc theo quy tắc và chuyển lệ phí đủ điều kiện. Thao tác gửi lại không được tạo thêm giao dịch tiền hoặc ghi nhận thành tích trùng.

### 3.3.4. Đặc tả luồng đánh giá sau trận giao lưu

Người tham gia mở trận cũ hoặc trang quản lý kèo mới. Khi trạng thái trận tại máy chủ là đã hoàn tất, giao diện tải danh sách người chưa đánh giá, cho chọn người, nhập hai điểm kỹ năng/thái độ và nhận xét tùy chọn. Gửi thành công cập nhật phần đã đánh giá và lịch sử; khi lỗi, dữ liệu nhập được giữ để xử lý và gửi lại.

Máy chủ xác thực phiên, chống CSRF, kiểm tra cùng trận, trạng thái hoàn tất, dữ liệu điểm và điều kiện không tự đánh giá. Trận giải đấu bị từ chối. Giao dịch chỉ phát thông báo cho đánh giá mới được ghi; yêu cầu lặp không tạo bản ghi trùng. Nội dung sau gửi là bất biến; cấu hình điều chỉnh trình độ từ rating được giữ tắt.

## 3.4. Yêu cầu phi chức năng

Yêu cầu bảo mật được tham chiếu theo OWASP ASVS [13]; bảo vệ yêu cầu dùng cookie cần xét cơ chế chống giả mạo yêu cầu liên trang (Cross-Site Request Forgery – CSRF) [14]. Các yêu cầu phi chức năng trong Bảng 3.3 xác định ràng buộc để đánh giá tính an toàn, nhất quán, khả năng cập nhật và bảo trì. Giá trị chu kỳ xử lý phản ánh cấu hình thiết kế, không đồng nghĩa với thời gian hoàn tất tối đa khi tiến trình hoặc dịch vụ gặp sự cố.

**Bảng 3.3. Yêu cầu phi chức năng**

| Mã | Nhóm | Yêu cầu và ràng buộc |
| --- | --- | --- |
| NFR-01 | Bảo mật phiên | Mã phiên ngẫu nhiên 32 byte, cơ sở dữ liệu chỉ lưu băm SHA-256; cookie có HttpOnly, Secure, SameSite=Lax. Player/Court Owner: hạn nhàn rỗi 7 ngày, tối đa 30 ngày; Admin: 60 phút, tối đa 480 phút. |
| NFR-02 | Bảo vệ tài khoản | Khóa đăng nhập 15 phút sau 5 lần sai liên tiếp; giới hạn đăng nhập theo IP mặc định 20 lần/15 phút. Mật khẩu được tiền xử lý HMAC-SHA-256 với pepper rồi băm bcrypt cost 12. |
| NFR-03 | Chống CSRF | Các yêu cầu thay đổi dữ liệu có phiên phải mang X-CSRF-Token hợp lệ; chỉ miễn cho luồng công khai trước đăng nhập và webhook có cơ chế xác thực tương ứng. |
| NFR-04 | Toàn vẹn lịch sân | Không có hai lịch còn hiệu lực chồng thời gian trên cùng sân, kể cả khi tạo đồng thời; kiểm tra được bằng ca tranh chấp khung giờ và đối chiếu dữ liệu. |
| NFR-05 | Toàn vẹn tiền | Số dư không âm; thay đổi tiền và nghiệp vụ liên quan nằm trong giao dịch cơ sở dữ liệu; gửi lại cùng yêu cầu không tạo bút toán thứ hai; sổ giao dịch chỉ ghi thêm. |
| NFR-06 | Cập nhật dữ liệu | Lịch sân làm mới mỗi 8 giây khi màn hình hoạt động; thông báo chưa đọc mỗi 30 giây; giải đang diễn ra cập nhật qua WebSocket, dự phòng 30 giây khi không có kết nối trực tiếp. |
| NFR-07 | Xử lý tự động | Quét trạng thái booking, buổi chơi và hoàn tiền mặc định mỗi 60 giây; xử lý phí kèo mỗi 5 giây. Khi khởi động lại có quét bù; xử lý lại không nhân đôi tác động tài chính. |
| NFR-08 | Tin cậy vận hành | Lỗi trong một lượt xử lý nền phải được ghi nhận và không làm dừng máy chủ; dữ liệu đủ để tiếp tục xử lý sau khi dịch vụ hoạt động trở lại. |
| NFR-09 | Khả năng kiểm thử | Có kiểm thử đơn vị, tích hợp, API và đầu cuối cho luồng chính; mục tiêu độ phủ dòng lệnh mô-đun cốt lõi ≥70%. CI yêu cầu đạt quét Gitleaks, không có dependency Critical hoặc High chưa được phân loại, lint, kiểm tra kiểu, migration, build, test backend và coverage trước phát hành; đóng gói Docker cũng phải thành công. Playwright chạy trong workflow hằng đêm riêng, không chặn job deploy hiện tại. |
| NFR-10 | Quy mô hỗ trợ | Giải tối đa 128 đăng ký và 20 sân ảo; mỗi kết nối theo dõi tối đa 5 giải; nhóm chat mặc định tối đa 50 thành viên; danh sách dài có phân trang. |
| NFR-11 | Tương thích | Môi trường Node.js 22, PostgreSQL 16; giao diện sử dụng được ở chiều rộng 390 px và 1280 px. |
| NFR-12 | Tính xác định | Cùng đầu vào và hạt ngẫu nhiên phải cho cùng kết quả bốc thăm, xếp lịch và tính phong độ; thay đổi kết quả hợp lệ phải tính lại theo thứ tự xử lý lịch sử. |
| NFR-13 | Dữ liệu riêng tư | Media riêng tư không được phục vụ trực tiếp như tệp công khai; mỗi lần tải phải kiểm quyền; hồ sơ công khai không lộ email, số điện thoại và điểm phong độ chi tiết. |

Các giới hạn cấu hình và yêu cầu về bất biến dữ liệu là hai nhóm khác nhau: chu kỳ quét có thể thay đổi, còn điều kiện không đặt trùng và không ghi tiền lặp phải được giữ ở mọi cấu hình hợp lệ.

## 3.5. Từ điển dữ liệu

### 3.5.1. Các đối tượng dữ liệu nghiệp vụ

Bảng 3.4 xác định ý nghĩa và ràng buộc chính của các đối tượng được trao đổi trong quy trình. Mối quan hệ và cấu trúc lưu trữ chi tiết được trình bày ở Chương 4.

**Bảng 3.4. Từ điển dữ liệu nghiệp vụ**

| Đối tượng | Thông tin chính | Ý nghĩa và ràng buộc |
| --- | --- | --- |
| Tài khoản | Định danh, email, vai trò, trạng thái | Một vai trò hệ thống; thao tác còn phụ thuộc quyền sở hữu tài nguyên. |
| Hồ sơ người chơi | Tên, ảnh, bậc, trạng thái tạm thời, liên hệ | Tách thông tin công khai với dữ liệu liên hệ và điểm phong độ riêng tư. |
| Kết quả khảo sát | Phiên bản, câu trả lời, điểm, bậc | Thực hiện một lần; giữ phiên bản và kết quả tại thời điểm trả lời. |
| Cơ sở và sân | Chủ quản lý, địa chỉ, giờ mở cửa, ảnh, tiện ích, giá | Cơ sở chờ duyệt chưa nhận đặt; thay đổi cần duyệt không ghi đè thông tin đang công bố. |
| Booking | Sân, người đặt, ngày giờ, số tiền, thời hạn, trạng thái | Một lượt sử dụng sân; giá được chụp tại thời điểm tạo và không chồng booking còn hiệu lực. |
| Khoảng bảo trì | Sân, ngày giờ, trạng thái | Chặn nhận đặt mới trong khoảng hợp lệ, không chồng booking còn hiệu lực. |
| Ví và giao dịch | Số dư, khoản giữ, số tiền, loại, tham chiếu | Phân biệt số dư và số dư khả dụng; chống ghi trùng và lưu lịch sử đối soát. |
| Đánh giá sau trận | Trận, người gửi, người nhận, điểm kỹ năng/thái độ, nhận xét, thời điểm | Một bản ghi cho mỗi trận–người gửi–người nhận; hai điểm nguyên 1–5; người gửi và nhận khác nhau, cùng thuộc trận; không sửa/xóa sau gửi. |
| Kèo | Chủ, lịch, khu vực, trình độ, số tuyển, phí | Bài tuyển thêm người; số tuyển không gồm chủ, chi tiết sân tùy chọn. |
| Yêu cầu và lời mời | Người gửi/nhận, kèo, trạng thái, thời hạn | Đang chờ không giữ suất; chấp nhận phải kiểm tra điều kiện tại thời điểm thao tác. |
| Buổi chơi và thành viên | Kèo, danh sách, thời gian, trạng thái | Hình thành sau khi chủ chốt; trạng thái buổi tách với trạng thái tuyển bù. |
| Phần phí và quyết toán | Khoản ước tính/thực chi, người chia, số phải trả, đã thu, phải hoàn | Thu và hoàn phân biệt nguồn ví/trực tiếp; số tiền nhận không gồm nghĩa vụ hoàn. |
| Bài viết và bình luận | Tác giả, nội dung, media, cảm xúc, phản hồi | Phân biệt chia sẻ và kết quả giải; kiểm tra quyền sửa/xóa và quan hệ chặn. |
| Giải và đăng ký | Ban tổ chức, đơn/đôi, trình độ, lệ phí, thời hạn, người/đội | Đăng ký gắn tài khoản, đủ điều kiện và thu lệ phí; mỗi người một đăng ký xác nhận trong giải. |
| Nhánh và trận giải | Vòng, vị trí, đối thủ, sân ảo, lịch, điểm set, người thắng | BYE không là trận thực đấu; kết quả xác định nguồn người tham gia vòng tiếp theo. |
| Phong độ và thành tích | Điểm, bậc, thứ hạng, lịch sử | Phong độ quyết định bậc; điểm thành tích phục vụ xếp hạng, tách đơn/đôi. |
| Hội thoại và tin nhắn | Thành viên, nội dung, media, thời điểm, dấu đã đọc | Quyền đọc/gửi/tải phụ thuộc thành viên; ẩn tin chỉ tác động người thực hiện. |
| Thông báo | Người nhận, sự kiện, tài nguyên đích, trạng thái đọc | Chỉ người nhận được xem; truy cập tài nguyên đích vẫn phải kiểm quyền. |
| Báo cáo vi phạm | Người báo cáo, đối tượng, lý do, bằng chứng, kết quả | Mỗi báo cáo đúng một đối tượng; bằng chứng và thao tác xử lý có kiểm soát quyền. |
| Đề nghị hợp tác | Liên hệ, cơ sở dự kiến, trạng thái, kết quả | Theo dõi xét duyệt chủ sân; duyệt tài khoản và duyệt cơ sở là các quyết định riêng. |

Các thực thể tài chính và thành viên được giữ riêng để thay đổi nội dung hiển thị không làm mất lịch sử đối soát hoặc quyền truy cập theo tài nguyên.

### 3.5.2. Các thuộc tính chính của Booking

Booking liên kết người đặt với sân và khung giờ sử dụng. Bảng 3.5 trình bày các thuộc tính quan trọng cho việc kiểm tra lịch, thanh toán, hủy và truy vết.

**Bảng 3.5. Từ điển dữ liệu Booking**

| Thuộc tính | Kiểu dữ liệu | Mô tả và ràng buộc |
| --- | --- | --- |
| id | bigint | Khóa chính của booking. |
| player_id | bigint | Tham chiếu tài khoản người đặt. |
| court_id | bigint | Tham chiếu sân được đặt. |
| booking_date | date | Ngày sử dụng sân. |
| start_time | time | Giờ bắt đầu. |
| end_time | time | Giờ kết thúc, phải sau giờ bắt đầu; khoảng sử dụng có dạng nửa kín. |
| unit_price | decimal | Giá tham chiếu được lưu tại thời điểm tạo nếu áp dụng. |
| total_amount | decimal | Tổng tiền được xác định theo các khoảng giá bao phủ lịch đặt. |
| status | varchar | Trạng thái vòng đời booking. |
| booking_code | varchar | Mã tra cứu duy nhất, được tạo khi đặt. |
| expires_at | timestamp | Hạn thanh toán của lượt giữ chỗ; không tự đổi khi cấu hình thời hạn thay đổi. |
| version | int | Phiên bản dữ liệu phục vụ kiểm soát cập nhật. |
| cancellation_reason | text | Lý do hủy; bắt buộc khi chủ sân hủy do sự cố. |
| cancelled_at | timestamp | Thời điểm hủy, có thể trống khi chưa hủy. |
| created_at, updated_at | timestamp | Thời điểm tạo và cập nhật. |

Giá, thời hạn và phiên bản được lưu cùng booking để thao tác sau đó kiểm tra trên dữ liệu đã chốt, thay vì suy lại từ cấu hình mới.

### 3.5.3. Trạng thái và vòng đời dữ liệu

Trạng thái thể hiện tiến trình xử lý của đối tượng, không chỉ phục vụ hiển thị. Mỗi lần chuyển trạng thái phải kiểm tra tác nhân, thời điểm và điều kiện nghiệp vụ tương ứng.

Các vòng đời và nhánh kết thúc chính được tổng hợp trong Bảng 3.6.

**Bảng 3.6. Trạng thái nghiệp vụ chính**

| Đối tượng | Vòng đời và các nhánh |
| --- | --- |
| Booking | PENDING_PAYMENT → CONFIRMED → IN_PROGRESS → COMPLETED; nhánh EXPIRED khi quá hạn thanh toán, CANCELLED khi hủy hợp lệ. |
| Kèo | Đang mở → đã chốt; nhánh hết hạn hoặc hủy. Sau khi chốt có thể mở tuyển bù mà không tạo lại buổi chơi. |
| Yêu cầu/lời mời | Đang chờ → chấp nhận, từ chối, hủy hoặc hết hạn; chỉ chấp nhận hợp lệ mới giữ suất. |
| Giải đấu | DRAFT → OPEN_FOR_REGISTRATION → REGISTRATION_CLOSED → READY → IN_PROGRESS → COMPLETED; nhánh CANCELLED theo quyền và điều kiện. |
| Khoản hoàn | Chờ → đang xử lý → thành công hoặc thất bại; thử lại phải chống hoàn trùng. |
| Yêu cầu rút tiền | Chờ → đã duyệt → đã chi; nhánh từ chối hoặc thất bại phải xử lý giải phóng khoản giữ. |

Lịch sử tài chính, thành viên và kết quả thi đấu được giữ để tra cứu. Việc xóa hoặc ẩn nội dung trên giao diện không được làm mất nghĩa vụ thanh toán hay hoàn tiền đang tồn tại.

# CHƯƠNG 4. THIẾT KẾ HỆ THỐNG

## 4.1. Sơ đồ ngữ cảnh

SmashPro là nền tảng web kết nối các hoạt động cộng đồng, tìm kèo, đặt sân và tổ chức giải cầu lông. Ranh giới hệ thống bao gồm giao diện người dùng, xử lý nghiệp vụ, lưu trữ và tác vụ nền. Người chơi (Player), Chủ sân (Court Owner) và Quản trị viên (Admin) tương tác qua trình duyệt; dịch vụ thanh toán và email cung cấp khả năng tích hợp bên ngoài.

Hình 4.1 thể hiện các tác nhân và luồng thông tin chính. Người tổ chức giải đấu (Tournament Organizer), gọi là ban tổ chức trong chương này, là người chơi có quyền quản lý giải do mình tạo, không phải một loại tài khoản riêng. Quản trị viên quản lý vận hành và xử lý vi phạm, không nhập kết quả thi đấu thay ban tổ chức.

```mermaid
flowchart LR
    P[Người chơi] -->|Hồ sơ, bài viết, kèo, booking, ví, giải và tin nhắn| S[Hệ thống SmashPro]
    S -->|Kết quả xử lý, lịch, trạng thái và thông báo| P
    O[Chủ sân] -->|Cơ sở, sân, giá, lịch, đặt hộ và yêu cầu rút tiền| S
    S -->|Lượt đặt, xét duyệt, doanh thu và giao dịch| O
    A[Quản trị viên] -->|Xét duyệt, kiểm duyệt, cấu hình và điều chỉnh theo quyền| S
    S -->|Thống kê, hồ sơ, báo cáo và đối soát| A
    K[Khách] -->|Đăng ký, đăng nhập, đề nghị hợp tác| S
    S -->|Thông tin công khai và kết quả tiếp nhận| K
    S -->|Thông tin yêu cầu nạp ví| PAY[SePay]
    PAY -->|Webhook giao dịch có xác thực| S
    S -->|Yêu cầu gửi OTP và kết quả hợp tác| MAIL[Dịch vụ email Resend]
    MAIL -->|Kết quả gửi| S
```

**Hình 4.1. Sơ đồ ngữ cảnh hệ thống SmashPro**

Thanh toán booking và lệ phí giải sử dụng số dư ví. Webhook nạp tiền được đối chiếu với yêu cầu nạp trước khi cộng số dư; thông báo từ phía trình duyệt không được xem là bằng chứng hoàn tất giao dịch.

## 4.2. Kiến trúc và sơ đồ thành phần

### 4.2.1. Kiến trúc tổng thể

Hệ thống sử dụng kiến trúc máy khách–máy chủ với backend đơn thể phân lớp. Frontend React đảm nhiệm hiển thị và tương tác; Express tiếp nhận HTTP và điều phối nghiệp vụ; PostgreSQL lưu trạng thái dùng chung giữa các phân hệ. Hình 4.2 thể hiện cấu trúc thành phần và đường đi của dữ liệu.

```mermaid
flowchart TB
    subgraph FE[Ứng dụng React]
        ROUTER[Router và bảo vệ trang theo vai trò]
        UI[Các trang Player, Court Owner và Admin]
        STATE[AuthProvider và TanStack Query]
        API[API client và WebSocket client]
        ROUTER --> UI
        UI --> STATE
        UI --> API
        STATE --> API
    end
    subgraph BE[Ứng dụng Node.js và Express]
        MID[Middleware: phiên, quyền, CSRF, validation]
        CTRL[Routes và Controllers]
        SVC[Services: tài khoản, cộng đồng, kèo, booking, ví, giải và quản trị]
        PORT[Contracts giữa các phân hệ]
        REPO[Repositories và Drizzle]
        HUB[MessagingWsHub]
        JOB[Tác vụ nền: hết hạn, trạng thái, hoàn tiền và email]
        MID --> CTRL
        CTRL --> SVC
        SVC --> PORT
        SVC --> REPO
        JOB --> SVC
        HUB --> SVC
    end
    DB[(PostgreSQL)]
    FS[Hệ thống tệp: ảnh và media]
    EXT[SePay và Resend]
    API -->|HTTP JSON, multipart| MID
    API <-->|WebSocket có phiên| HUB
    REPO --> DB
    SVC --> FS
    SVC --> EXT
```

**Hình 4.2. Sơ đồ thành phần của SmashPro**

Các phân hệ dùng chung PostgreSQL nhưng không tùy ý thao tác dữ liệu do phân hệ khác quản lý. Những thao tác phối hợp được biểu diễn qua hợp đồng có kiểu, chẳng hạn thanh toán, quản lý trận và kiểm tra booking. Lớp dịch vụ sở hữu ranh giới giao dịch và truyền ngữ cảnh giao dịch cho các thành phần tham gia.

### 4.2.2. Trách nhiệm các lớp

Bảng 4.1 phân định trách nhiệm giữa giao diện, lớp xử lý nghiệp vụ và truy cập dữ liệu.

**Bảng 4.1. Trách nhiệm thành phần và lớp xử lý**

| Thành phần/lớp | Trách nhiệm |
| --- | --- |
| Trang và thành phần giao diện | Hiển thị dữ liệu, thu nhận thao tác, thể hiện trạng thái tải/lỗi và xác nhận của người dùng. |
| Quản lý dữ liệu frontend | AuthProvider quản lý trạng thái phiên phía giao diện; TanStack Query quản lý truy vấn, bộ nhớ đệm và làm mới dữ liệu. |
| Routes và middleware | Định tuyến, xác thực, phân quyền, chống CSRF, kiểm tra dữ liệu đầu vào và tiếp nhận tệp. |
| Controllers | Chuyển dữ liệu HTTP thành đầu vào dịch vụ và định dạng kết quả trả về. |
| Services | Thực thi quy tắc, kiểm tra trạng thái, điều phối giữa các phân hệ và quản lý giao dịch. |
| Repositories | Truy vấn dữ liệu, khóa bản ghi và ghi thay đổi trong ngữ cảnh giao dịch được truyền vào. |
| WebSocket hub | Quản lý kết nối, kiểm quyền theo dõi, phát sự kiện hội thoại và cập nhật giải. |
| Tác vụ nền | Xử lý hết hạn, chuyển trạng thái, hoàn tiền, chi phí kèo, email và dọn dữ liệu tạm. |

Ranh giới này giữ truy vấn cơ sở dữ liệu ngoài controller và đặt điều phối giao dịch ở service; các tác vụ nền phải dùng cùng quy tắc nghiệp vụ với yêu cầu HTTP.

### 4.2.3. Giao tiếp và bảo mật

Thiết kế giao tiếp tham khảo các nguyên tắc REST về tài nguyên và giao diện thống nhất [7]. API được tổ chức dưới tiền tố `/api/v1/`, trao đổi JSON và dùng multipart cho tệp đính kèm. HTTP phục vụ truy vấn, thao tác nghiệp vụ và khôi phục lịch sử; WebSocket phục vụ các cập nhật trực tiếp của hội thoại và giải. Trạng thái lưu trong cơ sở dữ liệu là căn cứ xử lý nghiệp vụ, còn sự kiện trực tiếp giúp giao diện cập nhật sau thay đổi.

Thiết kế bảo mật tham chiếu các nhóm yêu cầu ASVS về xác thực và kiểm soát truy cập [13]. Phiên được lưu tại máy chủ, trình duyệt giữ mã phiên trong cookie `sid` có thuộc tính `HttpOnly`, `Secure` và `SameSite=Lax`. API kiểm tra tài khoản và quyền với tài nguyên ở mỗi thao tác cần bảo vệ [15]. Các yêu cầu thay đổi dữ liệu có phiên phải gửi token chống giả mạo yêu cầu liên trang (Cross-Site Request Forgery – CSRF) hợp lệ qua `X-CSRF-Token` [14]; webhook được xác thực bằng cơ chế riêng trước khi xử lý nội dung.

Ảnh đại diện được phục vụ qua đường dẫn công khai. Media riêng tư được lưu ngoài thư mục tĩnh và chỉ tải qua API kiểm quyền của bài viết hoặc hội thoại. Tác vụ nền hoạt động cùng backend; mỗi lượt xử lý phải kiểm tra trạng thái đã hoàn thành để tránh tác động lặp khi chạy lại.

## 4.3. Thiết kế dữ liệu

### 4.3.1. Nhóm tài khoản, sân, booking và ví

Dữ liệu được tổ chức theo các nhóm quan hệ để phục vụ truy vấn và kiểm soát toàn vẹn. Hình 4.3 thể hiện các thực thể chính liên quan người sử dụng, cơ sở, booking và tài chính. Mỗi thực thể trong các sơ đồ thực thể–quan hệ (Entity Relationship Diagram – ERD) đều hiển thị khóa chính, khóa ngoại liên quan và những thuộc tính nghiệp vụ chính được chọn để giải thích quan hệ; đây không phải danh sách đầy đủ mọi cột trong cơ sở dữ liệu. PK (Primary Key) là khóa chính, FK (Foreign Key) là khóa ngoại và UK (Unique Key) là khóa duy nhất. Các thực thể dùng chung được lặp lại cùng những thuộc tính cần thiết để từng sơ đồ có thể được đọc độc lập; tên bảng và thuộc tính tương ứng với mô hình lưu trữ.

```mermaid
erDiagram
    users ||--o| player_profiles : "có hồ sơ"
    users ||--o{ facilities : "sở hữu"
    facilities ||--o{ courts : "gồm"
    courts ||--o{ court_pricings : "có bảng giá"
    users ||--o{ bookings : "đặt sân"
    courts ||--o{ bookings : "được đặt"
    bookings ||--o{ booking_pricing_details : "lưu giá"
    court_pricings ||--o{ booking_pricing_details : "được tham chiếu"
    bookings |o--o{ payments : "có thanh toán"
    payments ||--o| payment_refunds : "có yêu cầu hoàn"
    users ||--o| wallet_accounts : "có ví"
    users ||--o{ wallet_ledger_entries : "có bút toán"
    users ||--o{ wallet_holds : "có khoản giữ"
    users ||--o{ wallet_top_ups : "có yêu cầu nạp"
    users {
        bigint id PK
        varchar email
        varchar role
        varchar status
    }
    facilities {
        bigint id PK
        bigint owner_id FK
        varchar status
    }
    courts {
        bigint id PK
        bigint facility_id FK
        varchar status
    }
    bookings {
        bigint id PK
        bigint player_id FK
        bigint court_id FK
        date booking_date
        time start_time
        time end_time
        decimal total_amount
        varchar status
        timestamp expires_at
    }
    payments {
        bigint id PK
        bigint booking_id FK
        bigint registration_id FK
        decimal amount
        varchar status
    }
    wallet_accounts {
        bigint user_id PK,FK
        decimal balance
    }
    wallet_ledger_entries {
        bigint id PK
        bigint user_id FK
        decimal amount
        decimal balance_after
        varchar idempotency_key
    }
    player_profiles {
        bigint user_id PK,FK
        varchar full_name
        bigint skill_level_id FK
        numeric skill_rating
    }
    court_pricings {
        bigint id PK
        bigint court_id FK
        time start_time
        time end_time
        decimal price
        date valid_from
        date valid_to
    }
    booking_pricing_details {
        bigint id PK
        bigint booking_id FK
        bigint court_pricing_id FK
        time start_time
        time end_time
        decimal price
        decimal amount
    }
    payment_refunds {
        bigint payment_id PK,FK
        varchar status
        integer attempts
        varchar reason
        timestamp completed_at
    }
    wallet_holds {
        bigint id PK
        bigint user_id FK
        decimal amount
        varchar status
        varchar reference_type
        bigint reference_id
    }
    wallet_top_ups {
        bigint id PK
        bigint user_id FK
        decimal amount
        varchar provider
        varchar txn_ref UK
        varchar status
        timestamp expires_at
    }
```

**Hình 4.3. ERD nhóm tài khoản, đặt sân và ví**

`bookings` lưu ngày, giờ, giá và thời hạn tại thời điểm đặt. `booking_pricing_details` lưu các khoảng giá được áp dụng, giúp giải thích tổng tiền mà không phụ thuộc bảng giá sau này. `payments` có thể gắn với booking hoặc đăng ký giải; ràng buộc kiểm tra yêu cầu đúng một đích thanh toán.

`wallet_accounts` lưu số dư; `wallet_ledger_entries` lưu lịch sử biến động và số dư sau giao dịch. Các khoản giữ trong `wallet_holds` được dùng để tính số dư khả dụng. Yêu cầu nạp và giao dịch nhà cung cấp được lưu riêng để đối soát và chống cộng tiền lặp.

### 4.3.2. Nhóm tìm kèo, buổi chơi và chi phí

Thiết kế tách bài tuyển người, quyết định nhận thành viên, buổi chơi và các khoản thu/hoàn. Hình 4.4 biểu diễn quan hệ giữa các đối tượng này. `matchmaking_invitations` lưu cả lời mời và yêu cầu tham gia, được phân biệt bằng loại bản ghi; trạng thái được nhận mới giữ suất.

```mermaid
erDiagram
    matches ||--o{ player_ratings : "có đánh giá"
    users ||--o{ player_ratings : "gửi"
    users ||--o{ player_ratings : "nhận"
    users ||--o{ posts : "đăng bài"
    posts ||--o| matchmaking_requests : "gắn bài tuyển"
    users ||--o{ matchmaking_requests : "làm chủ"
    matchmaking_requests ||--o{ matchmaking_invitations : "nhận yêu cầu và lời mời"
    users ||--o{ matchmaking_invitations : "tham gia"
    matchmaking_requests ||--o{ matchmaking_matches : "liên kết buổi"
    matches ||--o{ matchmaking_matches : "được liên kết"
    matches ||--o{ match_players : "có người chơi"
    users ||--o{ match_players : "có mặt"
    matchmaking_requests ||--o| matchmaking_bills : "có bảng phí"
    matchmaking_bills ||--o{ matchmaking_fee_shares : "chia phần phí"
    matchmaking_invitations |o--o| matchmaking_fee_shares : "gắn phần thành viên"
    matchmaking_bills ||--o{ matchmaking_fee_operations : "ghi thu hoàn nhận"
    matchmaking_fee_shares |o--o{ matchmaking_fee_operations : "phát sinh thao tác"
    wallet_ledger_entries |o--o| matchmaking_fee_operations : "tham chiếu bút toán"
    matchmaking_requests ||--o{ matchmaking_booking_links : "lưu lịch sử sân"
    bookings ||--o{ matchmaking_booking_links : "được liên kết"
    matchmaking_requests {
        bigint id PK
        bigint player_id FK
        bigint post_id FK
        integer recruitment_count
        boolean recruitment_open
        integer closure_revision
        varchar fee_model
        varchar collection_method
        varchar venue_source
    }
    matchmaking_bills {
        bigint id PK
        bigint request_id FK
        integer version
        timestamptz finalized_at
    }
    matchmaking_fee_shares {
        bigint id PK
        bigint bill_id FK
        bigint membership_id FK
        bigint player_id FK
        varchar subject_kind
        decimal quoted_amount
        decimal final_amount
    }
    users {
        bigint id PK
        varchar email
        varchar role
        varchar status
    }
    posts {
        bigint id PK
        bigint author_id FK
        bigint hidden_by FK
        bigint tournament_id FK
        varchar type
        varchar title
        text body
    }
    matchmaking_invitations {
        bigint id PK
        bigint request_id FK
        bigint created_by FK
        bigint player_id FK
        bigint decided_by FK
        varchar kind
        varchar status
        integer closed_revision
    }
    matchmaking_matches {
        bigint id PK
        bigint matchmaking_request_id FK
        bigint match_id FK
        varchar status
        timestamp matched_at
    }
    matches {
        bigint id PK
        bigint court_id FK
        bigint booking_id FK
        varchar match_type
        timestamp scheduled_at
        varchar status
    }
    match_players {
        bigint id PK
        bigint match_id FK
        bigint player_id FK
        integer team_no
        varchar status
    }
    matchmaking_fee_operations {
        bigint id PK
        bigint bill_id FK
        bigint share_id FK
        bigint parent_operation_id FK
        bigint ledger_entry_id FK
        bigint created_by FK
        bigint confirmed_by FK
        varchar operation_kind
        varchar source
        decimal amount
        varchar status
    }
    wallet_ledger_entries {
        bigint id PK
        bigint user_id FK
        decimal amount
        decimal balance_after
        varchar idempotency_key
    }
    matchmaking_booking_links {
        bigint id PK
        bigint request_id FK
        bigint booking_id FK
        bigint linked_by FK
        timestamptz linked_at
        timestamptz unlinked_at
        timestamptz booking_cancelled_at
    }
    bookings {
        bigint id PK
        bigint player_id FK
        bigint court_id FK
        date booking_date
        time start_time
        time end_time
        decimal total_amount
        varchar status
        timestamp expires_at
    }
    player_ratings {
        bigint id PK
        bigint match_id FK
        bigint rater_id FK
        bigint rated_player_id FK
        integer skill_rating
        integer attitude_rating
        text comment
        timestamp created_at
    }
```

**Hình 4.4. ERD nhóm tìm kèo, chi phí và đánh giá sau trận**

`recruitment_count` biểu diễn số người tuyển thêm, không tính chủ. `recruitment_open` biểu diễn còn nhận thêm người, độc lập với việc đã có buổi chơi. `closure_revision` ghi nhận lần chốt để phân biệt thành viên và thông báo trong các đợt tuyển bù.

Mỗi kèo có tối đa một bảng phí. Phần phí có thể thuộc chủ, thành viên hoặc người ngoài hệ thống; khoản thu, hoàn và nhận tiền được lưu thành các thao tác riêng có tham chiếu. Tiền ví liên kết bút toán tài chính, còn tiền trực tiếp được ghi nhận theo nguồn thu ngoài. Cách tách này cho phép giữ nguyên danh sách khi thanh toán thất bại và ngăn việc hiểu chốt danh sách là đồng ý trừ tiền.

### 4.3.3. Nhóm giải đấu, đăng ký và kết quả

Hình 4.5 mô tả dữ liệu giải chuyên nghiệp. Đăng ký đơn gắn với một người chơi, đăng ký đôi gắn với đội. `tournament_matches` bổ sung thông tin vòng, vị trí, nguồn người tham dự và nhãn sân cho bản ghi trận dùng chung trong `matches`.

```mermaid
erDiagram
    users ||--o{ tournaments : "tổ chức"
    tournaments ||--o{ tournament_teams : "có đội đôi"
    tournament_teams ||--o{ tournament_team_players : "gồm thành viên"
    users ||--o{ tournament_team_players : "thuộc đội"
    tournaments ||--o{ tournament_registrations : "nhận đăng ký"
    users |o--o{ tournament_registrations : "đăng ký đơn"
    tournament_teams |o--o{ tournament_registrations : "đăng ký đôi"
    tournament_registrations |o--o{ payments : "đích thanh toán"
    tournaments ||--o{ tournament_matches : "gồm các trận"
    matches ||--o{ tournament_matches : "bổ sung dữ liệu giải"
    tournament_registrations |o--o{ tournament_matches : "tham dự hoặc thắng"
    tournament_matches |o--o{ tournament_matches : "chuyển vòng"
    tournaments ||--o{ tournament_ranking_points : "ghi thành tích"
    users ||--o{ tournament_ranking_points : "nhận điểm"
    tournaments {
        bigint id PK
        bigint creator_id FK
        varchar match_type
        integer participant_limit
        integer court_count
        decimal entry_fee
        varchar status
        integer version
    }
    tournament_registrations {
        bigint id PK
        bigint tournament_id FK
        bigint player_id FK
        bigint team_id FK
        bigint payer_id FK
        integer seed_no
        varchar status
    }
    tournament_matches {
        bigint id PK
        bigint tournament_id FK
        bigint match_id FK
        bigint registration1_id FK
        bigint registration2_id FK
        bigint winner_registration_id FK
        bigint next_match_id FK
        integer round_index
        integer match_index
        varchar court_label
    }
    users {
        bigint id PK
        varchar email
        varchar role
        varchar status
    }
    tournament_teams {
        bigint id PK
        bigint tournament_id FK
        bigint captain_id FK
        varchar name
        varchar status
    }
    tournament_team_players {
        bigint id PK
        bigint team_id FK
        bigint tournament_id FK
        bigint player_id FK
        varchar role
        timestamp joined_at
        timestamp left_at
    }
    payments {
        bigint id PK
        bigint booking_id FK
        bigint registration_id FK
        decimal amount
        varchar status
    }
    matches {
        bigint id PK
        bigint court_id FK
        bigint booking_id FK
        varchar match_type
        timestamp scheduled_at
        varchar status
    }
    tournament_ranking_points {
        bigint id PK
        bigint player_id FK
        bigint tournament_id FK
        varchar match_type
        varchar placement
        numeric points
        timestamp completed_at
    }
```

**Hình 4.5. ERD nhóm giải đấu và thành tích**

Đăng ký có điều kiện loại trừ: đơn có người chơi và không có đội; đôi có đội và không có người chơi trực tiếp tại trường đăng ký. Các chỉ mục duy nhất giới hạn đăng ký đang xác nhận và số hạt giống trong cùng giải. Mỗi vị trí trận được xác định bằng giải, vòng và chỉ số trận. Nhãn sân là dữ liệu lập lịch của giải, không tạo booking sân thật.

### 4.3.4. Ràng buộc và chỉ mục

Bảng 4.2 tổng hợp các ràng buộc và cơ chế phối hợp nhằm bảo vệ dữ liệu khi ghi đồng thời.

**Bảng 4.2. Các ràng buộc dữ liệu quan trọng**

| Đối tượng | Cơ chế bảo vệ | Mục đích |
| --- | --- | --- |
| Lịch sân | Cột khoảng thời gian sinh tự động và GiST exclusion trên sân, khoảng thời gian, trạng thái còn hiệu lực | Ngăn hai booking chồng nhau, kể cả khi ghi đồng thời. |
| Booking và bảo trì | Khóa theo sân/ngày và kiểm tra chéo khoảng chiếm chỗ | Không tạo lịch hoặc khóa bảo trì đè lên tài nguyên đang được sử dụng. |
| Ví | CHECK số dư không âm; khóa tài khoản ví khi thay đổi | Giữ nhất quán số dư với giao dịch. |
| Đánh giá giao lưu | UNIQUE trận/người gửi/người nhận; CHECK điểm nguyên 1–5 và không tự đánh giá; khóa ngoại tới thành viên trận; trigger bất biến | Chống gửi trùng, người ngoài trận và sửa/xóa lịch sử đánh giá. |
| Bút toán | Chỉ mục duy nhất theo người dùng và khóa lũy đẳng khác rỗng | Không ghi hai lần cùng yêu cầu tài chính. |
| Yêu cầu nạp | Mã tham chiếu duy nhất; chỉ mục duy nhất theo nhà cung cấp và mã giao dịch | Không cộng ví lặp từ webhook. |
| Thành viên kèo | Chỉ mục duy nhất theo kèo/người với trạng thái đang chờ hoặc được nhận | Không có nhiều yêu cầu hoạt động cho cùng người trong một kèo. |
| Bảng phí | Một bảng cho mỗi kèo; định danh phần phí duy nhất trong bảng | Không tạo trùng nghĩa vụ phí của cùng đối tượng. |
| Đăng ký giải | CHECK đơn/đôi; chỉ mục duy nhất cho đăng ký xác nhận và hạt giống | Bảo đảm đúng đối tượng tham gia và cấu trúc nhánh. |

Kiểu khoảng và ràng buộc loại trừ của PostgreSQL cho phép bảo vệ điều kiện không chồng lấn ngay tại cơ sở dữ liệu [16]. Giao dịch và khóa kiểm soát tương tác giữa các yêu cầu đồng thời [17]. Khoảng booking được tạo theo ngày, giờ và múi giờ `Asia/Ho_Chi_Minh`, dùng biên `[bắt đầu, kết thúc)`. Ràng buộc chống chồng lấn áp dụng cho `PENDING_PAYMENT`, `CONFIRMED` và `IN_PROGRESS`. Vì điều kiện chỉ mục không tự thay đổi theo đồng hồ, lượt giữ chỗ quá hạn phải được chuyển trạng thái trước khi tạo lượt mới. Cơ chế này được phối hợp giữa tác vụ nền và đường ghi booking.

## 4.4. Sơ đồ tuần tự của luồng chính

### 4.4.1. Giữ chỗ và thanh toán booking

Các sơ đồ tuần tự vận dụng ký pháp tương tác UML [12]; sơ đồ ngữ cảnh, thành phần và triển khai trong chương được giản lược để giải thích kiến trúc, không khẳng định tuân thủ đầy đủ mọi ký pháp UML. Hình 4.6 phân biệt giao dịch tạo lượt giữ chỗ với giao dịch thanh toán. Máy chủ kiểm tra lại trạng thái tại thời điểm thanh toán, không sử dụng trực tiếp giá hoặc kết luận lịch trống từ giao diện làm căn cứ ghi tiền.

```mermaid
sequenceDiagram
    actor P as Người chơi
    participant UI as Giao diện
    participant API as Booking/Payment API
    participant BK as BookingService
    participant PAY as PaymentService
    participant WAL as WalletService
    participant DB as PostgreSQL
    P->>UI: Chọn sân và khung giờ
    UI->>API: Tạo booking
    API->>BK: Kiểm tra yêu cầu và tạo giữ chỗ
    BK->>DB: BEGIN, khóa cơ sở và sân/ngày
    BK->>DB: Kiểm giá, bảo trì, hết hạn và lịch hiệu lực
    alt Không còn chỗ hoặc sai điều kiện
        BK->>DB: ROLLBACK
        BK-->>UI: Từ chối và yêu cầu chọn lại
    else Đủ điều kiện
        BK->>DB: Ghi booking PENDING_PAYMENT và giá, COMMIT
        BK-->>UI: Mã booking, số tiền và hạn thanh toán
        P->>UI: Xác nhận trả ví
        UI->>API: Thanh toán booking
        API->>PAY: createBookingPayment
        PAY->>DB: BEGIN, khóa người liên quan và booking
        PAY->>DB: Kiểm quyền, trạng thái, hạn và thanh toán trước đó
        PAY->>WAL: Trừ ví với khóa lũy đẳng trong giao dịch
        WAL->>DB: Khóa ví, kiểm khả dụng, ghi số dư và ledger
        alt Thiếu tiền hoặc điều kiện không còn hợp lệ
            PAY->>DB: ROLLBACK
            PAY-->>UI: Thanh toán thất bại
        else Hợp lệ
            PAY->>DB: Ghi payment SUCCESS
            PAY->>BK: confirmBookingInTransaction
            BK->>DB: Xác nhận booking và dữ liệu thông báo
            PAY->>DB: Xử lý kết chuyển chủ sân theo cấu hình
            PAY->>DB: COMMIT
            PAY-->>UI: Kết quả thanh toán và mã booking
        end
    end
```

**Hình 4.6. Sơ đồ tuần tự giữ chỗ và thanh toán booking bằng ví**

Yêu cầu lặp được kiểm tra theo trạng thái booking và payment đã thành công để trả lại kết quả, không trừ ví lần nữa. Lịch quá hạn không được mở lại. Trường hợp xác nhận phát sinh tín hiệu phải hoàn được xử lý theo nhánh hoàn tiền thay vì kết chuyển doanh thu.

### 4.4.2. Nạp ví qua webhook

Luồng nạp ví ở Hình 4.7 tách việc khởi tạo yêu cầu khỏi ghi nhận chuyển khoản. Chữ ký được kiểm tra trên nội dung webhook gốc trước khi phân tích và đối chiếu giao dịch.

```mermaid
sequenceDiagram
    actor P as Người dùng
    participant UI as Giao diện ví
    participant API as Wallet/Payment API
    participant TOP as WalletTopUpService
    participant SEP as SePay
    participant WAL as WalletService
    participant DB as PostgreSQL
    P->>UI: Tạo yêu cầu nạp
    UI->>API: Gửi số tiền và mã yêu cầu
    API->>TOP: createTopUp
    TOP->>DB: Ghi yêu cầu PENDING và mã tham chiếu
    TOP-->>UI: Thông tin chuyển khoản
    P->>SEP: Chuyển khoản theo thông tin nạp
    SEP->>API: Webhook nội dung gốc, chữ ký và thời gian
    API->>TOP: handleSepayBankWebhook
    TOP->>TOP: Kiểm chữ ký, loại giao dịch, tham chiếu và số tiền
    alt Chữ ký hoặc nội dung không hợp lệ
        TOP-->>API: Từ chối và ghi nhận lỗi
        API-->>SEP: Phản hồi lỗi
    else Hợp lệ
        TOP->>DB: BEGIN, tìm và khóa yêu cầu nạp
        alt Yêu cầu đã SUCCESS
            TOP->>DB: Kết thúc giao dịch không ghi thêm tiền
        else Yêu cầu PENDING còn hiệu lực, khớp số tiền
            TOP->>WAL: credit với khóa wallet-topup
            WAL->>DB: Cộng số dư và ghi ledger
            TOP->>DB: Cập nhật SUCCESS và mã giao dịch, COMMIT
        end
        TOP-->>SEP: Xác nhận tiếp nhận
        UI->>API: Tải lại ví và trạng thái nạp
        API-->>UI: Số dư và kết quả hiện tại
    end
```

**Hình 4.7. Sơ đồ tuần tự xử lý webhook nạp ví SePay**

Yêu cầu sai nhà cung cấp, hết hạn hoặc không khớp số tiền không được cộng ví. Chỉ mục và khóa lũy đẳng bảo vệ cả trường hợp webhook được gửi lại hoặc xử lý đồng thời.

### 4.4.3. Chốt danh sách và chủ động trả phí kèo

Hình 4.8 thể hiện hai thao tác độc lập. Chốt cập nhật danh sách, buổi chơi và thông báo; trả phí chỉ được thực hiện khi chính thành viên gửi xác nhận cho phần phí của mình.

```mermaid
sequenceDiagram
    actor H as Chủ kèo
    actor P as Thành viên
    participant API as Recruitment API
    participant LIFE as RecruitmentLifecycleService
    participant FEE as RecruitmentFeeService
    participant WAL as WalletService
    participant DB as PostgreSQL
    H->>API: Chốt danh sách
    API->>LIFE: close
    LIFE->>DB: BEGIN, khóa người, kèo và thành viên liên quan
    LIFE->>LIFE: Kiểm chủ kèo, thời gian và xung đột lịch
    LIFE->>DB: Đóng yêu cầu chờ, ghi phiên chốt và phần phí
    LIFE->>DB: Tạo hoặc giữ buổi chơi, cập nhật MATCHED
    LIFE->>DB: Ghi thông báo, COMMIT
    LIFE-->>H: Danh sách đã chốt, không trừ ví
    P->>API: Xác nhận trả phí của mình
    API->>FEE: Ghi nhận trả ví cùng phiên bản bảng phí
    FEE->>DB: BEGIN, khóa kèo, bảng phí và phần phí
    FEE->>FEE: Kiểm người trả, số còn nợ và yêu cầu lặp
    FEE->>WAL: Trừ ví của thành viên
    WAL->>DB: Kiểm số dư, ghi ledger nếu đủ tiền
    alt Không đủ số dư
        FEE->>DB: Ghi FAILED, thông báo và COMMIT, không đổi thành viên
        FEE-->>P: Chưa trả được, giữ nguyên suất
    else Thành công
        FEE->>DB: Ghi khoản thu và liên kết ledger, COMMIT
        FEE-->>P: Đã trả phí, tiền chưa chuyển cho chủ
    end
```

**Hình 4.8. Sơ đồ tuần tự chốt kèo và trả phí tham gia**

Bảng phí có phiên bản và mã yêu cầu của máy khách để phát hiện dữ liệu cũ và thao tác lặp. Phần tiền đã thu được theo dõi riêng với phần có thể nhận sau buổi; nghĩa vụ hoàn được trừ trước khi xác định số chuyển cho chủ.

### 4.4.4. Hoàn tất giải và ghi nhận kết quả

Hình 4.9 mô tả kết thúc một giải sau khi chung kết đã có người thắng. Các thay đổi về trạng thái, thành tích, phong độ và lệ phí được phối hợp trong giao dịch, sau đó thông tin được cập nhật cho người theo dõi.

```mermaid
sequenceDiagram
    actor O as Ban tổ chức
    participant API as Tournament API
    participant T as TournamentService
    participant F as TournamentFeeService
    participant R as TournamentRankingService
    participant S as SkillRatingService
    participant DB as PostgreSQL
    O->>API: Xác nhận hoàn tất với phiên bản hiện tại
    API->>T: complete
    T->>DB: BEGIN, khóa tính lại phong độ, khóa giải và kiểm quyền
    T->>DB: Kiểm trạng thái, phiên bản và người thắng chung kết
    alt Chưa đủ điều kiện
        T->>DB: ROLLBACK
        T-->>O: Từ chối hoàn tất
    else Đủ điều kiện
        T->>F: Kết chuyển lệ phí đủ điều kiện trong giao dịch
        F->>DB: Ghi tiền theo khóa chống lặp
        T->>DB: Ghi thông báo và cập nhật giải COMPLETED
        T->>R: Ghi điểm thành tích của giải
        R->>DB: Lưu thứ hạng và điểm xếp hạng
        T->>S: Tính lại phong độ theo lịch sử hợp lệ
        S->>DB: Ghi phong độ, bậc và lịch sử
        T->>DB: COMMIT
        T-->>O: Giải hoàn tất
    end
```

**Hình 4.9. Sơ đồ tuần tự hoàn tất giải đấu**

Điểm xếp hạng thành tích tách khỏi điểm phong độ. Điểm phong độ dùng xét bậc trình độ và chỉ chủ hồ sơ được xem chi tiết; thành tích phục vụ bảng xếp hạng và công bố kết quả.

### 4.4.5. Thiết kế thuật toán giải đấu

Thuật toán sinh nhánh chọn kích thước `B` là lũy thừa nhỏ nhất của 2 không nhỏ hơn số đăng ký `N`, số suất BYE bằng `B − N`. Các đăng ký được sắp theo hạt giống và thứ tự bốc thăm; vị trí hạt giống được phân bổ đối xứng qua các nhánh. Suất BYE cho đăng ký đi tiếp mà không tạo một trận thực đấu. Mỗi trận lưu nguồn đăng ký, trận kế tiếp và vị trí đưa người thắng vào.

Thuật toán xếp lịch duyệt theo vòng và chỉ số trận. Với mỗi sân ảo, hệ thống tìm thời điểm sớm nhất đáp ứng lịch sân, kết thúc trận nguồn, thời gian nghỉ và khung giờ trong ngày. Nếu nhiều sân cho cùng thời điểm, sân có số thứ tự nhỏ hơn được chọn. Các trận đã bắt đầu hoặc đã kết thúc được giữ khi xếp lại; phương pháp tham lam có độ phức tạp `O(M × C)` với `M` trận và `C` sân.

Điểm phong độ được cập nhật theo xác suất thắng kỳ vọng:

$$
E = \frac{1}{1 + 10^{(R_o-R)/15}},\qquad
R' = \min(100,\max(0,R + K(S-E)))
$$

Trong đó, `S` bằng 1 khi thắng và 0 khi thua. Hệ số `K` mặc định bằng 6 trong sáu trận đầu và bằng 3 sau đó; trận đôi sử dụng trung bình hai phía và hệ số điều chỉnh 0,8. Bậc được xét lại sau giải với vùng đệm 3 điểm để giảm dao động tại ranh giới. Bộ sinh ngẫu nhiên có hạt và các hàm tính thuần giúp tái lập kết quả khi cùng dữ liệu đầu vào.

### 4.4.6. Thiết kế thuật toán đánh giá trình độ ban đầu

Khi đăng ký, người chơi thực hiện khảo sát một lần để nhận bậc trình độ tạm thời. Phiên bản 1 gồm 16 câu thuộc sáu nhóm tiêu chí; câu hỏi về quay lại sau nghỉ dài được ẩn nếu tổng thời gian chơi dưới sáu tháng. Thuật toán tổng hợp điểm tự đánh giá và áp dụng giới hạn theo năng lực nền tảng, kinh nghiệm. Kết quả hỗ trợ tìm kèo và kiểm tra điều kiện tham gia giải; đây là ước lượng ban đầu từ thông tin tự khai, không phải chứng nhận năng lực thi đấu.

**Chuẩn hóa điểm thành phần**

Các thành phần đều nằm trong khoảng 0–100. Chín câu kỹ thuật gồm giao cầu, phông cầu, đập cầu, cầu lưới, thủ cầu, tạt cầu, trái tay, bộ pháp và phối hợp đánh đôi. Mỗi câu nhận giá trị `q_i` từ 0 đến 3, tương ứng chưa làm được, làm được khi cầu dễ, ổn định khi giao lưu và ổn định khi bị ép tốc độ cao. Điểm kỹ thuật và kinh nghiệm được tính như sau:

$$
K = \frac{\sum_{i=1}^{9}q_i}{27}\times100,\qquad
X = 0{,}70Y + 0{,}30F
$$

Trong đó, `Y` là điểm thời gian chơi thực tế, không tính các giai đoạn nghỉ; `F` là điểm tần suất chơi mỗi tuần. Các lựa chọn được quy đổi theo thứ tự trong Bảng 4.3. Những tỷ lệ như `100/3` được giữ nguyên độ chính xác khi tính toán.

**Bảng 4.3. Chuẩn hóa điểm thành phần khảo sát trình độ**

| Thành phần | Các lựa chọn theo thứ tự từ thấp đến cao | Điểm quy đổi tương ứng |
| --- | --- | --- |
| Y — Thời gian chơi | Dưới 6 tháng; 6 tháng–dưới 1 năm; 1–dưới 2 năm; 2–dưới 4 năm; 4–dưới 7 năm; từ 7 năm | 0; 20; 40; 60; 80; 100 |
| F — Tần suất mỗi tuần | Dưới 1 buổi; 1 buổi; 2–3 buổi; từ 4 buổi | 0; 100/3; 200/3; 100 |
| R — Duy trì pha cầu | Dưới 5 lượt; 5–9; 10–14; 15–19; từ 20; từ 20 và thường chủ động kết thúc bằng tấn công | 0; 20; 40; 60; 80; 100 |
| P — Thể lực | Hụt hơi trước 20 phút; trụ được 20–40 phút; khoảng 1 giờ nhưng tụt sức ở ván 3; giữ phong độ qua 3 ván; nhiều trận liên tục vẫn giữ chất lượng | 0; 25; 50; 75; 100 |
| A — Thành tích cao nhất | Chưa đạt giải; nội bộ; quận/huyện hoặc sinh viên; tỉnh/thành phố; quốc gia hoặc chuyên nghiệp | 0; 25; 50; 75; 100 |
| T — Quá trình huấn luyện | Chưa học; tự học; học lớp/HLV dưới 6 tháng; học có giáo trình từ 6 tháng; từng ở đội tuyển/lớp năng khiếu | 0; 25; 50; 75; 100 |

Số lượt pha cầu tính cả hai bên: người chơi đánh và đối phương đánh lại là hai lượt. Thành tích chỉ tính khi đạt giải Nhất, Nhì hoặc Ba.

**Tổng hợp điểm và quy đổi bậc**

Điểm tổng hợp trước điều chỉnh được tính theo trọng số của phiên bản khảo sát:

$$
S_{raw} = 0{,}40K + 0{,}20R + 0{,}15X + 0{,}10P + 0{,}10A + 0{,}05T
$$

Gọi `B = 1` nếu người chơi trả lời có với điều kiện nghỉ liên tục trên sáu tháng và mới chơi lại chưa đến ba tháng; các trường hợp khác, kể cả khi câu hỏi bị ẩn, có `B = 0`. Điểm sau điều chỉnh là:

$$
S = \max(0,S_{raw}-15B)
$$

Kỹ thuật và khả năng duy trì pha cầu chiếm tổng cộng 60% trọng số, thể hiện ưu tiên của thiết kế đối với năng lực chơi trực tiếp. Các trọng số là tham số của phiên bản khảo sát, chưa phải trọng số được hiệu chỉnh bằng dữ liệu thực nghiệm.

Bảng 4.4 xác định `Band(s)`, tức thứ hạng của bậc chứa điểm `s`, từ 1 đến 7.

**Bảng 4.4. Quy đổi điểm khảo sát thành bậc trình độ**

| Thứ hạng | Mã bậc | Khoảng điểm S |
| --- | --- | --- |
| 1 | BEGINNER | 0 ≤ S < 15 |
| 2 | WEAK | 15 ≤ S < 30 |
| 3 | AVERAGE_MINUS | 30 ≤ S < 45 |
| 4 | AVERAGE | 45 ≤ S < 60 |
| 5 | AVERAGE_PLUS | 60 ≤ S < 70 |
| 6 | GOOD | 70 ≤ S < 80 |
| 7 | EXCELLENT | 80 ≤ S ≤ 100 |

Các dải điểm tăng không đều ở các bậc cao; thuật toán phải so sánh trên điểm chưa làm tròn để tránh đổi bậc tại ranh giới.

**Giới hạn theo năng lực nền tảng và kinh nghiệm**

Tổng điểm cao có thể che khuất một kỹ năng nền tảng còn yếu. Vì vậy, giới hạn `G1` sử dụng bậc kỹ thuật và hai mức tham chiếu được gán trực tiếp cho đáp án duy trì pha cầu, thể lực:

$$
G_1 = \min(Band(K),Ref_R,Ref_P)+1
$$

`Ref_R` lần lượt bằng 1, 2, 3, 4, 5, 6 theo sáu lựa chọn R; `Ref_P` lần lượt bằng 2, 3, 4, 5, 6 theo năm lựa chọn P trong bảng chuẩn hóa. Đây là các mức tham chiếu riêng của đáp án, không phải `Band(R)` và `Band(P)`. Quy tắc cho phép bậc cuối cao hơn tối đa một bậc so với mức nền tảng thấp nhất.

Giới hạn `G2` bằng 3 (`AVERAGE_MINUS`) nếu thời gian chơi dưới sáu tháng, bằng 4 (`AVERAGE`) nếu từ sáu tháng đến dưới một năm, và bằng 7 nếu từ một năm trở lên. Thứ hạng được gán cuối cùng là:

$$
L = \min(Band(S),G_1,G_2)
$$

Các giới hạn chỉ điều chỉnh bậc được gán, không thay đổi điểm S. Việc so sánh ngưỡng sử dụng giá trị chưa làm tròn; điểm trả về được làm tròn đến hai chữ số thập phân.

**Ví dụ tính toán**

Một người chơi có tổng chín câu kỹ thuật bằng 18/27, chơi từ 2 đến dưới 4 năm và 2–3 buổi/tuần, duy trì 15–19 lượt cầu, giữ phong độ qua ba ván, từng đạt giải nội bộ và học có giáo trình từ sáu tháng. Người này không thuộc trường hợp quay lại sau nghỉ dài. Khi đó:

$$
K = \frac{18}{27}\times100 \approx 66{,}67,\qquad
X = 0{,}70\times60+0{,}30\times\frac{200}{3}=62
$$

$$
S = 0{,}40\times\frac{200}{3}+0{,}20\times60+0{,}15\times62
+0{,}10\times75+0{,}10\times25+0{,}05\times75
\approx61{,}72
$$

Bậc theo điểm là 5 (`AVERAGE_PLUS`). Với `Band(K) = 5`, `Ref_R = 4` và `Ref_P = 5`, ta có `G1 = min(5, 4, 5) + 1 = 5`. Thời gian chơi trên một năm nên `G2 = 7`; kết quả cuối là `L = min(5, 5, 7) = 5`. Nếu giữ nguyên các câu trả lời còn lại nhưng khai chỉ chơi dưới sáu tháng, `Y = 0`, `X = 20` và `S ≈ 55,42`; bậc theo điểm là 4 nhưng `G2 = 3`, nên bậc cuối bị giới hạn ở `AVERAGE_MINUS`.

**Lưu phiên bản và liên hệ với điểm phong độ**

Bộ câu hỏi, điểm đáp án, trọng số, mức trừ và các quy tắc giới hạn thuộc định nghĩa phiên bản trong `skill_survey_versions`. Kết quả người chơi trong `player_skill_surveys` gắn với phiên bản đã trả lời; định nghĩa sau công bố được giữ bất biến để tái lập kết quả cũ. Các tham số khảo sát hiện chưa được chỉnh qua trang cấu hình hệ thống của admin; thay đổi cần phát hành phiên bản khảo sát mới.

Bậc khảo sát ban đầu có trạng thái tạm thời. Khi khởi tạo điểm phong độ cho quá trình tính kết quả giải, hệ thống kẹp điểm khảo sát vào dải điểm của bậc đã gán; trường hợp không có khảo sát sử dụng trung điểm dải. Sau đó áp dụng thuật toán cập nhật phong độ tại mục 4.4.5. Các ký hiệu K, R, S trong mục khảo sát chỉ có ý nghĩa cục bộ, khác với hệ số K, điểm phong độ R và kết quả trận S trong công thức giải đấu.

### 4.4.7. Thiết kế luồng đánh giá sau trận giao lưu

Hình 4.10 mô tả luồng gửi đánh giá dùng chung cho trang trận cũ và trang quản lý kèo mới. Trạng thái tại máy chủ quyết định quyền gửi; thời điểm trên đồng hồ trình duyệt không thay thế điều kiện trận đã hoàn tất.

```mermaid
sequenceDiagram
    actor P as Người chơi
    participant UI as Trang trận hoặc kèo và RatingModal
    participant API as RatingController
    participant S as RatingService
    participant DB as PostgreSQL
    P->>UI: Mở đánh giá sau buổi chơi
    UI->>API: GET danh sách chưa đánh giá
    API->>S: getPendingPlayers
    S->>DB: Kiểm trận hoàn tất, loại trận và người tham gia
    S-->>UI: Người chưa đánh giá và đánh giá đã gửi
    P->>UI: Chọn 1–3 người, nhập hai điểm và nhận xét
    UI->>API: POST đánh giá, cookie phiên và CSRF
    API->>S: createRatings với dữ liệu đã kiểm tra
    S->>DB: Bắt đầu giao dịch, kiểm quyền và khóa theo thứ tự
    S->>DB: INSERT, bỏ qua bộ khóa đã tồn tại
    S->>DB: Ghi thông báo cho bản ghi mới và xác nhận giao dịch
    Note over S,DB: Điều chỉnh trình độ từ rating đang tắt
    S-->>UI: Đánh giá mới và các người đã được đánh giá trước
    UI->>API: Tải lại danh sách và lịch sử khi cần
```

**Hình 4.10. Sơ đồ tuần tự gửi đánh giá sau trận giao lưu**

Khóa duy nhất `(rater_id, rated_player_id, match_id)` bảo vệ cả gửi lại lẫn yêu cầu đồng thời. Hai khóa ngoại ghép với thành viên trận ngăn người gửi hoặc nhận không thuộc trận; trigger không cho sửa/xóa bản ghi. Máy chủ từ chối trận chưa hoàn tất, tự đánh giá và trận giải đấu; chỉ mục và giao dịch bảo vệ dữ liệu ngay cả khi bỏ qua giao diện. API tổng hợp yêu cầu phiên đăng nhập của Player hoặc Admin. Khi Player khác xem hồ sơ đủ điều kiện, điểm trung bình và phân bố chỉ hiển thị từ 3 đánh giá; chủ hồ sơ và Admin không bị ngưỡng này che điểm. Khách và Court Owner không có quyền truy cập endpoint tổng hợp.

## 4.5. Sơ đồ triển khai

Hình 4.11 mô tả kiến trúc triển khai trên máy chủ iNET và đường phát hành qua GitHub Actions. Trình duyệt truy cập cùng tên miền cho giao diện, API và WebSocket. Nginx phục vụ frontend tĩnh và chuyển tiếp yêu cầu tới backend; systemd quản lý tiến trình Node.js; PostgreSQL 16 chạy bằng Docker Compose.

```mermaid
flowchart TB
    CLIENT[Trình duyệt người dùng]
    subgraph CI[GitHub Actions]
        SEC[Security: Gitleaks và dependency audit]
        BUILD[Lint, kiểu dữ liệu, migration và build]
        TEST[Backend test - 4 shard]
        COV[Gộp kết quả và kiểm ngưỡng coverage]
        ART[Gói release và SHA-256 tạo trong lint-and-build]
        IMG[Đóng gói ảnh Docker]
        SEND[Deploy: chờ đủ điều kiện, kiểm checksum và truyền SSH]
        BUILD --> ART
        BUILD --> TEST
        TEST --> COV
        SEC --> IMG
        BUILD --> IMG
        COV --> IMG
        SEC --> SEND
        BUILD --> SEND
        COV --> SEND
        ART --> SEND
        IMG --> SEND
    end
    subgraph VPS[Cloud Server iNET - Debian 12]
        NG[Nginx - HTTPS và reverse proxy]
        FRONT[Frontend dist của bản phát hành hiện tại]
        APP[Node.js 22 - Express và WebSocket - systemd]
        PG[(PostgreSQL 16 - Docker Compose - loopback)]
        DATA[Media và dữ liệu lưu bền]
        REL[deploy.sh - sao lưu, migration, đổi release, khởi động]
        PROBE[Health và readiness]
        NG --> FRONT
        NG -->|API và WebSocket| APP
        APP --> PG
        APP --> DATA
        APP --> PROBE
        REL --> APP
        REL --> FRONT
        REL --> PG
    end
    CLIENT -->|HTTPS - smashpro.cloud| NG
    SEND -->|SSH - gói release theo commit| REL
    SEP[SePay] -->|Webhook| NG
    APP -->|Gửi email| RES[Resend]
    SEC --> ALERT[Cảnh báo Discord]
    BUILD --> ALERT
    COV --> ALERT
    IMG --> ALERT
    SEND --> ALERT
```

**Hình 4.11. Sơ đồ triển khai và phát hành SmashPro**

Job triển khai chỉ chạy từ nhánh `main` khi push hoặc kích hoạt thủ công và các điều kiện kiểm định đã thành công. Gói phát hành và checksum SHA-256 được tạo trong job `lint-and-build`, trước khi kiểm thử backend và coverage hoàn tất. Job deploy chờ security, lint/build, coverage và đóng gói Docker thành công rồi mới tải artifact, kiểm tra SHA-256, chuyển qua SSH và thực thi script phía máy chủ. Playwright chạy trong workflow hằng đêm riêng, không nằm trong tập điều kiện này. Job đóng gói ảnh Docker là một chặng của pipeline; đường triển khai hiện tại sử dụng gói release và tiến trình systemd.

Script triển khai khóa lượt phát hành, chuẩn bị thư mục theo phiên bản, liên kết dữ liệu dùng chung, dừng ứng dụng, sao lưu và chạy migration trước khi chuyển bản hiện hành. Sau khởi động, readiness kiểm tra ứng dụng và kết nối cơ sở dữ liệu. Khôi phục mã ứng dụng phải xét tính tương thích với schema; đổi lại release không tự đảo migration.

Media, cấu hình bí mật và bản sao lưu được tách khỏi thư mục phát hành. Health check được chuyển thẳng tới backend để tránh trả nhầm trang giao diện khi dịch vụ lỗi. Cảnh báo pipeline được gửi qua Discord; log và kiểm tra sức khỏe hỗ trợ chẩn đoán sau phát hành.

## 4.6. Quyết định thiết kế và đánh đổi

Bảng 4.5 trình bày quyết định thiết kế, phương án thay thế và chi phí vận hành hoặc bảo trì đi kèm.

**Bảng 4.5. Các quyết định thiết kế chính**

| Quyết định | Phương án đối chiếu | Lý do lựa chọn | Đánh đổi chấp nhận |
| --- | --- | --- | --- |
| Backend đơn thể phân lớp | Microservices | Các nghiệp vụ lịch, thành viên và tiền cần giao dịch nhất quán; phù hợp quy mô nhóm và môi trường triển khai. | Các phân hệ dùng chung tiến trình và chu kỳ phát hành. |
| PostgreSQL và ràng buộc loại trừ | Chỉ kiểm tra lịch trống tại service | Bảo vệ lịch ngay tại cơ sở dữ liệu khi có thao tác đồng thời. | Phụ thuộc cơ chế khoảng và GiST; phải xử lý giữ chỗ hết hạn đúng trạng thái. |
| Giao dịch và khóa có thứ tự | Chỉ đọc rồi cập nhật rời rạc | Ngăn cập nhật mất dữ liệu, lệch số chỗ hoặc số dư. | Có thể phải chờ khóa hoặc thử lại khi tập dữ liệu thay đổi. |
| Phiên lưu máy chủ | Token tự chứa | Thu hồi phiên, kiểm tra trạng thái tài khoản và quyền theo dữ liệu hiện tại. | Mỗi yêu cầu xác thực cần truy cập dữ liệu phiên; dùng cookie cần bảo vệ CSRF. |
| Ví và sổ giao dịch có khóa lũy đẳng | Ghi trực tiếp số dư hoặc thu lại theo mỗi lần nhận yêu cầu | Đối soát tiền và ngăn tác động lặp. | Tăng số bảng và yêu cầu quản lý trạng thái tài chính. |
| Tách chốt kèo khỏi thanh toán | Thu tiền khi chốt danh sách | Bảo đảm người chơi xác nhận trả phần phí của mình; giữ suất khi thanh toán lỗi. | Cần theo dõi riêng thành viên, nghĩa vụ phí, khoản thu, hoàn và nhận tiền. |
| WebSocket kết hợp REST/polling | Chỉ dùng polling | Tin nhắn và giải nhận cập nhật trực tiếp, vẫn có đường tải lịch sử và đồng bộ bù. | Phải quản lý kết nối, quyền theo dõi và mất kết nối. |
| Media trên hệ thống tệp với API kiểm quyền | Lưu trữ đối tượng bên ngoài | Giảm số dịch vụ phụ thuộc và gắn quyền tải với tài nguyên nghiệp vụ. | Cần quản lý dung lượng, sao lưu và khả năng phục hồi cùng cơ sở dữ liệu. |
| Sinh nhánh có hạt và xếp lịch tham lam | Bốc thăm không tái lập, xếp tay hoàn toàn | Tái lập và kiểm thử được; tự động đáp ứng các ràng buộc thời gian và sân. | Lịch tham lam không bảo đảm tối ưu toàn cục; sửa tay có thể tạo cảnh báo xung đột. |
| Tác vụ nền trong backend | Hệ thống hàng đợi riêng | Tận dụng trạng thái bền vững, giảm thành phần vận hành. | Khi backend dừng, xử lý định kỳ tạm ngừng và phải quét bù khi hoạt động lại. |

Các đánh đổi chủ yếu nằm ở việc giữ hệ thống vận hành gọn trong khi tăng trách nhiệm quản lý giao dịch, dữ liệu lưu bền và phục hồi sau lỗi.

## 4.7. Đối chiếu thiết kế với mã nguồn

Thiết kế được đối chiếu lại với cấu trúc và luồng xử lý tại phiên bản `2db39a2e` ngày 16/12/2026. Giao diện đánh giá sau trận đã có trong phiên bản tích hợp này; lượt CI số 50 hoàn tất kiểm định và triển khai production. Bảng 4.6 liên kết từng nhóm sơ đồ với vị trí triển khai; Bảng 4.7 trình bày năm điểm kiểm tra cụ thể về dữ liệu, giao dịch và vòng đời nghiệp vụ.

**Bảng 4.6. Ánh xạ sơ đồ với mã nguồn**

| Sơ đồ | Vị trí triển khai | Nội dung đối chiếu |
| --- | --- | --- |
| Ngữ cảnh — Hình 4.1 | `backend/src/app.ts`; `backend/src/services/payments/WalletTopUpService.ts`; `backend/src/jobs/email-outbox.job.ts` | Nhóm API theo tác nhân, tích hợp SePay và gửi email. |
| Thành phần — Hình 4.2 | `frontend/src/app/router.tsx`; `frontend/src/app/providers.tsx`; `backend/src/routes/`, `controllers/`, `services/`, `repositories/`, `contracts/`; `backend/src/index.ts` | Router, providers, phân lớp, tác vụ nền và WebSocket gắn với máy chủ HTTP. |
| ERD booking/ví — Hình 4.3 | `backend/src/db/schema/bookings.ts`, `facilities.ts`, `wallet.ts`; `backend/src/db/migrations/0003_careless_karma.sql` | Khóa, quan hệ, số dư, ledger và khoảng chống chồng lấn. |
| ERD kèo/phí — Hình 4.4 | `backend/src/db/schema/matchmaking.ts`, `matchmaking-fees.ts` | Bài tuyển, thành viên, buổi chơi, bảng phí, thao tác tiền và lịch sử booking liên kết. |
| ERD giải — Hình 4.5 | `backend/src/db/schema/tournaments.ts` | Đăng ký đơn/đôi, trận nguồn, trận kế tiếp, nhãn sân và điểm thành tích. |
| Tuần tự booking — Hình 4.6 | `backend/src/services/booking/booking.service.ts`; `backend/src/services/payments/payment.service.ts`, `WalletService.ts` | Tạo giữ chỗ, thanh toán ví và xác nhận trong giao dịch. |
| Tuần tự webhook — Hình 4.7 | `backend/src/app.ts`; `backend/src/services/payments/WalletTopUpService.ts` | Tiếp nhận raw body, xác thực, đối chiếu và cộng ví chống lặp. |
| Tuần tự kèo — Hình 4.8 | `backend/src/services/matchmaking/RecruitmentLifecycleService.ts`, `RecruitmentFeeService.ts` | Chốt không thu tiền; thành viên xác nhận trả phần phí của mình. |
| Tuần tự giải — Hình 4.9 | `backend/src/services/tournaments/TournamentService.ts`, `TournamentFeeService.ts`, `TournamentRankingService.ts`, `SkillRatingService.ts` | Điều kiện hoàn tất, lệ phí, thành tích và tính lại phong độ. |
| Đánh giá — Hình 4.4 và 4.10 | `frontend/src/features/ratings/components/RatingModal.tsx`, `features/ratings/pages/RatingsGivenPage.tsx`, `features/matchmaking/components/match-detail/MatchActions.tsx`, `features/matchmaking/components/ModernRecruitmentActions.tsx`; `backend/src/services/ratings/RatingService.ts`, `repositories/ratings/RatingRepository.ts`, `db/schema/ratings.ts`, `db/migrations/0008_ratings_two_dimensions.sql` | Hai chiều điểm, quyền cùng trận, chống trùng và lịch sử bất biến; trang kèo mới dùng lại modal/API. |
| Triển khai — Hình 4.11 | `.github/workflows/ci.yml`; `scripts/server/deploy.sh`, `nginx-smashpro.conf`, `rollback.sh`; `docker-compose.yml` | Quan hệ job, artifact, SSH, chuyển release, reverse proxy và PostgreSQL. |

Ánh xạ theo nhóm sơ đồ cho phép kiểm tra đường đi từ thiết kế đến triển khai; kết quả vẫn phụ thuộc phiên bản mã nguồn đã nêu, không suy rộng sang mọi bản phát hành.

Bảng 4.7 kiểm tra năm điểm cụ thể về ràng buộc dữ liệu, thanh toán, kèo, giải và phát hành.

**Bảng 4.7. Đối chiếu năm điểm thiết kế với xử lý hiện tại**

| Điểm kiểm tra | Thiết kế | Kết quả đối chiếu mã nguồn |
| --- | --- | --- |
| 1. Chống trùng sân | Hình 4.3, mục 4.3.4 | Migration tạo `booking_range` với biên `[)` và `ex_bookings_court_no_overlap` cho ba trạng thái còn hiệu lực; đường tạo booking khóa sân/ngày và xử lý lượt giữ quá hạn. |
| 2. Thanh toán booking | Hình 4.6 | `createWalletBookingPayment` khóa người và booking, kiểm hạn, gọi trừ ví, ghi payment rồi xác nhận booking trong cùng giao dịch; có nhánh trả kết quả thanh toán đã thành công. |
| 3. Chốt và trả phí kèo | Hình 4.8 | `close` ghi danh sách, phiên chốt, buổi chơi và thông báo; `RecruitmentFeeService` yêu cầu người trả ví là chủ phần phí và kiểm số còn phải trả trước khi trừ. |
| 4. Giải và lịch thi đấu | Hình 4.5, mục 4.4.5 | `tournament_matches` có `next_match_id`, vị trí chuyển vòng và `court_label`; bộ sinh nhánh xử lý BYE, bộ xếp lịch nhận số sân ảo và thời gian nghỉ, không tạo booking để lập lịch giải. |
| 5. Phát hành | Hình 4.11 | Job deploy tải gói đã kiểm định, kiểm checksum, truyền qua SSH và gọi script theo SHA; script sao lưu, migration, đổi release, khởi động bằng systemd và kiểm tra sau triển khai. |

Năm nhóm sơ đồ gồm ngữ cảnh, thành phần, ERD, tuần tự và triển khai mô tả các góc nhìn bổ sung của cùng hệ thống. Các sơ đồ sử dụng chung tên đối tượng và ranh giới xử lý để kết nối yêu cầu ở Chương 3 với xây dựng, kiểm thử và vận hành ở các chương tiếp theo.

# CHƯƠNG 5. XÂY DỰNG SẢN PHẨM VÀ QUẢN LÝ CHẤT LƯỢNG MÃ NGUỒN

## 5.1. Kết quả xây dựng so với cam kết

SmashPro được xây dựng thành ứng dụng web phục vụ Người chơi (Player), Chủ sân (Court Owner) và Quản trị viên (Admin). Frontend sử dụng React và TypeScript; backend sử dụng Express và Node.js, kết nối PostgreSQL qua Drizzle ORM. Các chức năng được tổ chức theo nghiệp vụ và tích hợp qua tài khoản, hồ sơ, ví, thông báo và dữ liệu dùng chung.

Bảng 5.1 đối chiếu các hạng mục sản phẩm với kết quả triển khai và các bộ kiểm thử tương ứng. Trạng thái triển khai thể hiện chức năng đã có trong ứng dụng; kết quả nghiệm thu người dùng được đánh giá riêng với kết quả kiểm thử tự động.

**Bảng 5.1. Kết quả xây dựng các nhóm chức năng**

| Mã | Chức năng | Trạng thái | Minh chứng |
| --- | --- | --- | --- |
| F-01 | Đăng ký, OTP, đăng nhập và phân quyền | Đã triển khai | Kiểm thử API, kiểm thử phân quyền |
| F-02 | Khảo sát trình độ và quản lý hồ sơ người chơi | Đã triển khai | Giao diện hồ sơ, kiểm thử công thức tính trình độ |
| F-03 | Bảng tin, bài viết và tương tác cộng đồng | Đã triển khai | Giao diện cộng đồng, kiểm thử bài viết và tương tác |
| F-04 | Tuyển người, chốt kèo và quản lý phí tham gia | Đã triển khai | Giao diện tìm kèo, kiểm thử tuyển người và thanh toán phí |
| F-05 | Tìm sân, đặt sân, thanh toán và hủy lịch | Đã triển khai | Giao diện đặt sân, kiểm thử đặt trùng và thanh toán |
| F-06 | Nạp, thanh toán, hoàn tiền và rút tiền qua ví | Đã triển khai | Lịch sử giao dịch, kiểm thử nạp, hoàn và rút tiền |
| F-07 | Quản lý cơ sở, giá, lịch sân và đặt hộ khách | Đã triển khai | Giao diện chủ sân, kiểm thử quản lý lịch và đặt hộ khách |
| F-08 | Đăng ký, bốc thăm, lập lịch và điều hành giải | Đã triển khai | Giao diện giải đấu, kiểm thử sơ đồ, lịch và kết quả |
| F-09 | Nhắn tin cá nhân, nhóm và gửi media | Đã triển khai | Giao diện hội thoại, kiểm thử gửi nhận và quyền truy cập |
| F-10 | Đánh giá sau trận giao lưu | Đã triển khai | Giao diện gửi điểm kỹ năng/thái độ và nhận xét; xem lịch sử; kiểm thử giao diện gửi, chống thao tác lặp, lỗi và truy cập từ kèo mới |
| F-11 | Nhận, tra cứu và đánh dấu đã đọc thông báo | Đã triển khai | Giao diện thông báo, kiểm thử sự kiện và trạng thái đọc |
| F-12 | Quản trị tài khoản, xét duyệt, cấu hình và tài chính | Đã triển khai | Giao diện quản trị, kiểm thử chức năng và phân quyền |

Các nhóm chức năng dùng chung tài khoản, dữ liệu và ví nên đánh giá hoàn thành phải xét cả luồng tích hợp. Đánh giá sau trận được mở ở cả trang trận cũ và trang kèo mới, chỉ khi trận giao lưu đã hoàn tất.

Các chức năng hợp tác chủ sân, danh mục địa phương và media dùng chung hỗ trợ các nhóm nghiệp vụ trên.

Đợt kiểm thử ngày 13/12/2026 ghi nhận 100% test pass, tỷ lệ tự động hóa 87,66% và độ phủ dòng mã cốt lõi 88,90%. Ngày 16/12/2026, CI số 50 hoàn tất kiểm định và triển khai production. Chức năng đánh giá sau trận đã được khôi phục, đạt 17/17 bài kiểm thử giao diện bổ sung (mục 6.4.4); điểm đánh giá chỉ để tham khảo, không tự nâng trình. Các kết quả này chưa thay thế xác nhận nghiệm thu UAT.

## 5.2. Giao diện và xử lý các trường hợp biên

Giao diện SmashPro được tổ chức theo bảy luồng nghiệp vụ chính: đăng ký và quản lý hồ sơ, tìm kèo và tuyển người, đặt sân, giải đấu, cộng đồng, nhắn tin và đánh giá sau trận. Các màn hình dưới đây minh họa trình tự thao tác và cách hệ thống hỗ trợ người dùng trong từng luồng.

### 5.2.1. Đăng ký và hồ sơ người chơi

Luồng đăng ký bắt đầu bằng khảo sát trình độ, tiếp theo là nhập thông tin tài khoản và xác minh email. Giao diện chia thành các bước, thể hiện tiến trình và hướng dẫn trả lời theo khả năng thực tế. Hình 5.1 minh họa bước thu thập tiểu sử và thói quen, với các lựa chọn về thời gian chơi, tần suất, đào tạo và thời gian nghỉ.

![Khảo sát trình độ trong luồng đăng ký](images/chuong-5/hinh-5-01-dang-ky.png)

**Hình 5.1. Màn hình khảo sát trình độ khi đăng ký**

Người dùng phải hoàn thành thông tin bắt buộc trước khi chuyển bước. Máy chủ kiểm tra lại câu trả lời và phiên bản khảo sát; tài khoản chỉ được tạo khi thông tin và OTP hợp lệ. Đăng ký không yêu cầu thiết lập PIN rút tiền.

Sau đăng nhập, người chơi quản lý tên và ảnh đại diện trên trang hồ sơ. Hình 5.2 thể hiện thông tin cơ bản, bậc trình độ và đánh giá đã có. Trình độ được hiển thị ở chế độ chỉ xem, không cho người dùng tự sửa. Dữ liệu liên hệ và điểm phong độ chi tiết được kiểm soát theo quyền của chủ hồ sơ.

![Hồ sơ cá nhân người chơi](images/chuong-5/hinh-5-02-ho-so.png)

**Hình 5.2. Màn hình quản lý hồ sơ người chơi**

Việc tách thông tin được phép sửa khỏi trình độ chỉ xem giúp hạn chế thay đổi hồ sơ làm sai dữ liệu đánh giá. Quyền xem dữ liệu liên hệ phải tiếp tục được kiểm tra ở API, kể cả khi giao diện đã ẩn trường.

### 5.2.2. Tìm kèo và tuyển người

Người chơi tìm buổi chơi theo khu vực, trình độ và ngày giờ. Thẻ kèo trình bày lịch, địa điểm, số chỗ và thông tin chi phí để hỗ trợ lựa chọn trước khi mở chi tiết. Hình 5.3 minh họa danh sách sau khi lọc theo ngày chơi.

![Danh sách kèo theo ngày chơi](images/chuong-5/hinh-5-03-tim-keo.png)

**Hình 5.3. Màn hình tìm và lọc kèo**

Chủ kèo mở biểu mẫu tuyển người để nhập thời gian, khu vực, số người cần tuyển thêm, khoảng trình độ và chi phí. Hình 5.4 thể hiện phần thông tin chính cùng bản xem trước. Người tạo có thể chuẩn bị bài chưa công khai hoặc đăng tìm người; thông tin sân chi tiết là tùy chọn.

![Biểu mẫu tạo bài tuyển người](images/chuong-5/hinh-5-04-tao-keo.png)

**Hình 5.4. Màn hình nhập thông tin tuyển người cho buổi chơi**

Hệ thống kiểm tra thời gian, khu vực, số tuyển và điều khoản phí trước khi ghi nhận. Chỉ chủ kèo được duyệt và chốt danh sách; chấp nhận thành viên phải kiểm tra lại suất và lịch cam kết. Chốt không tự trừ ví: người tham gia chủ động thanh toán phần phí của mình hoặc chủ ghi nhận khoản thu trực tiếp. Nếu trả ví thất bại do thiếu số dư, thành viên vẫn giữ suất.

### 5.2.3. Tìm sân và đặt lịch

Luồng đặt sân bắt đầu từ danh sách cơ sở với bộ lọc tên, địa phương, ngày giờ và tiện ích. Các thẻ cơ sở cung cấp ảnh, địa chỉ, giờ mở cửa và giá tham khảo như Hình 5.5.

![Tìm cơ sở và sân cầu lông](images/chuong-5/hinh-5-05-tim-san.png)

**Hình 5.5. Màn hình tìm cơ sở sân cầu lông**

Tại trang cơ sở, người chơi xem lịch từng sân theo ngày và chọn khoảng thời gian. Hình 5.6 minh họa lựa chọn Sân 01, từ 18:00 đến 19:00 ngày 16/12/2026; bảng đặt nhanh hiển thị cùng thông tin và số tiền tạm tính 120.000 đồng. Màu trạng thái phân biệt giờ trống, đã đặt, khóa và ngoài giờ mở bán.

![Lịch sân và bảng đặt nhanh](images/chuong-5/hinh-5-06-lich-san.png)

**Hình 5.6. Màn hình chọn sân, khung giờ và xem giá tạm tính**

Bước xác nhận tổng hợp người đặt, sân, ngày giờ, số tiền và phương thức ví. Hình 5.7 thể hiện thông tin trước khi tạo lượt giữ chỗ; nút tiếp tục chỉ khả dụng khi người dùng đồng ý quy định đặt sân và chính sách hoàn tiền.

![Xác nhận thông tin lịch đặt sân](images/chuong-5/hinh-5-07-xac-nhan-dat-san.png)

**Hình 5.7. Màn hình kiểm tra thông tin trước khi giữ chỗ và thanh toán**

Giá và chỗ trống được kiểm tra lại tại máy chủ khi tạo booking. Lượt giữ chỗ có hạn thanh toán; quá hạn phải nhả chỗ và không được mở lại bằng yêu cầu thanh toán cũ. Khi xác nhận trả ví, hệ thống kiểm tra số dư, ghi giao dịch và cập nhật booking nhất quán. Người chơi chỉ truy cập hoặc hủy lịch thuộc quyền của mình theo chính sách hiện hành.

### 5.2.4. Theo dõi và tham gia giải đấu

Danh sách giải trình bày trạng thái, nội dung đơn/đôi, thời gian, địa điểm, trình độ, lệ phí và số đăng ký. Người chơi lọc theo điều kiện phù hợp rồi mở chi tiết để xem thể lệ và khả năng tham gia. Hình 5.8 minh họa các giải đang mở đăng ký và những lựa chọn tra cứu.

![Danh sách giải đấu chuyên nghiệp](images/chuong-5/hinh-5-08-giai-dau.png)

**Hình 5.8. Màn hình tìm kiếm và theo dõi giải đấu**

Trong trang chi tiết, thông tin, người tham gia, nhánh đấu và lịch thi đấu được tách thành các thẻ. Hình 5.9 thể hiện nhánh của giải có sáu người đăng ký: hai suất BYE vào bán kết, các trận còn lại được bố trí theo vòng và nhãn sân.

![Nhánh đấu loại trực tiếp](images/chuong-5/hinh-5-09-nhanh-dau.png)

**Hình 5.9. Màn hình nhánh đấu và các suất miễn vòng đầu**

Đăng ký phải đáp ứng hạn, suất, trình độ và số dư; giải đôi yêu cầu đội đủ hai người. Người tổ chức giải đấu (Tournament Organizer), gọi là ban tổ chức, có quyền bốc thăm, xếp lịch và nhập kết quả trong giải của mình. Máy chủ kiểm tra điểm set và điều kiện sửa kết quả trước khi chuyển người thắng; người theo dõi không có quyền điều hành giải.

### 5.2.5. Cộng đồng và tương tác bài viết

Bảng tin cộng đồng là nơi chia sẻ nội dung và thành tích, được tách khỏi khu vực tìm kèo. Hình 5.10 thể hiện khung đăng bài, bài viết cùng các lối tắt tới hồ sơ và những hoạt động liên quan. Nội dung danh sách được tải tiếp khi người dùng cuộn.

![Bảng tin cộng đồng SmashPro](images/chuong-5/hinh-5-10-cong-dong.png)

**Hình 5.10. Màn hình bảng tin cộng đồng**

Người dùng mở bình luận ngay dưới bài viết để theo dõi và trao đổi. Hình 5.11 minh họa cảm xúc, bình luận và khả năng xem phản hồi. Tác giả quản lý nội dung của mình; người khác không được sửa hoặc xóa bài của tác giả.

![Bình luận và phản hồi trên bài viết](images/chuong-5/hinh-5-11-binh-luan.png)

**Hình 5.11. Màn hình tương tác và xem bình luận bài viết**

Nội dung và tệp đính kèm được kiểm tra theo giới hạn đang áp dụng. Bài bị xóa hoặc ẩn không còn hiển thị trên bảng tin; quan hệ chặn được xét khi trả dữ liệu. Thay đổi cảm xúc được phản ánh trên giao diện và khôi phục trạng thái phù hợp nếu yêu cầu thất bại.

### 5.2.6. Nhắn tin cá nhân và nhóm

Không gian nhắn tin gồm danh sách hội thoại, bộ lọc và vùng nội dung. Khi chọn một hội thoại, người dùng xem lịch sử, tải tin cũ và soạn tin ở cùng màn hình. Hình 5.12 minh họa hội thoại nhóm với tên nhóm, số thành viên và các tin trao đổi.

![Hội thoại nhóm cầu lông](images/chuong-5/hinh-5-12-hoi-thoai-nhom.png)

**Hình 5.12. Màn hình nhắn tin nhóm**

Hội thoại cá nhân sử dụng cùng bố cục, có thông tin người nhận và trạng thái đọc. Hình 5.13 thể hiện cuộc trò chuyện cá nhân cùng các thao tác soạn tin và gửi media.

![Hội thoại cá nhân](images/chuong-5/hinh-5-13-hoi-thoai-ca-nhan.png)

**Hình 5.13. Màn hình nhắn tin cá nhân**

Quyền đọc, gửi và tải tệp được kiểm tra tại máy chủ. Khi người dùng rời nhóm liên kết kèo, quyền hội thoại cũ không tiếp tục cho phép truy cập. Tin nhắn được lưu trước khi cập nhật tới các kết nối hợp lệ; sau mất mạng, giao diện đồng bộ phần còn thiếu. Tệp không đúng định dạng hoặc vượt giới hạn bị từ chối mà không được xem là tin đã gửi thành công.

### 5.2.7. Đánh giá sau trận giao lưu

Sau khi trận giao lưu hoàn tất, người tham gia mở chức năng đánh giá từ trang trận hoặc trang quản lý kèo. Hình 5.14 minh họa hộp thoại chọn người cùng trận, hai thang điểm kỹ năng/thái độ từ 1 đến 5 và nhận xét tùy chọn tối đa 500 ký tự. Mỗi lần gửi tối đa ba người; có thể tiếp tục đánh giá những người còn lại ở lần sau.

![Hộp thoại đánh giá sau trận giao lưu với dữ liệu minh họa](images/chuong-5/hinh-5-14-danh-gia-sau-tran.png)

**Hình 5.14. Giao diện gửi đánh giá sau trận giao lưu với dữ liệu minh họa**

Giao diện yêu cầu đủ hai điểm cho người được chọn, khóa thao tác khi đang gửi và chỉ ghi nhận thành công sau phản hồi máy chủ. Khi lỗi, lựa chọn và nội dung nhập được giữ để sửa hoặc thử lại. Người đã được đánh giá chuyển sang vùng chỉ xem; gửi lại không tạo đánh giá trùng. Điểm phản hồi không tự thay đổi bậc trình độ.

Hình 5.15 thể hiện lịch sử đánh giá đã gửi, có điểm hai chiều, nhận xét và thông tin buổi chơi. Người chơi chỉ truy cập lịch sử đã gửi của mình; quyền xem tổng hợp hoặc chi tiết đánh giá nhận được kiểm tra tại máy chủ.

![Lịch sử đánh giá đã gửi với dữ liệu minh họa](images/chuong-5/hinh-5-15-lich-su-danh-gia.png)

**Hình 5.15. Giao diện lịch sử đánh giá đã gửi với dữ liệu minh họa**

Lịch sử tách khỏi thao tác gửi mới để người chơi tra cứu mà không cần mở lại từng trận. Không có thao tác sửa/xóa đánh giá đã gửi; trạng thái không có dữ liệu được phân biệt với lỗi tải. Máy chủ từ chối gửi đánh giá cho trận chưa hoàn tất, người ngoài trận, chính người gửi hoặc trận giải đấu.

### 5.2.8. Kiểm tra dữ liệu, phân quyền và xử lý trạng thái biên

Kiểm tra tại biểu mẫu hỗ trợ sửa lỗi sớm; kiểm tra ở API, dịch vụ và cơ sở dữ liệu bảo vệ nghiệp vụ khi bỏ qua giao diện. Mỗi thao tác phải đồng thời đáp ứng vai trò và quan hệ với tài nguyên. Lỗi được phản hồi bằng mã ứng dụng và nội dung có thể xử lý, không đưa stack trace hoặc chi tiết SQL ra giao diện.

Bảng 5.2 mô tả cách giao diện và máy chủ phối hợp xử lý trạng thái rỗng, lỗi và thiếu quyền.

**Bảng 5.2. Xử lý các trường hợp biên trên giao diện**

| Tình huống | Cách xử lý |
| --- | --- |
| Danh sách rỗng hoặc không khớp bộ lọc | Hiển thị thông báo phù hợp và cho đổi/xóa bộ lọc; phân biệt chưa có dữ liệu với không tìm được kết quả. |
| Dữ liệu đang tải | Hiển thị trạng thái tải, chưa cho thực hiện thao tác phụ thuộc dữ liệu chưa sẵn sàng. |
| Một phần dữ liệu không khả dụng | Giữ phần đã tải được và thể hiện riêng phần chưa khả dụng; trang hồ sơ vẫn hiển thị thông tin cơ bản khi thống kê chưa tải được. |
| Mất mạng hoặc yêu cầu không hoàn tất | Hiển thị lỗi và cho thử lại; không suy ra nghiệp vụ thành công từ thao tác gửi ở trình duyệt; truy vấn lại trạng thái giao dịch trước khi thực hiện tiếp. |
| Booking hết hạn | Cập nhật trạng thái, từ chối thanh toán lượt cũ và yêu cầu chọn lại lịch phù hợp. |
| Ví thiếu tiền | Thông báo khoản cần trả, cho phép nạp thêm; không xác nhận booking/đăng ký giải sai; phí kèo thanh toán lỗi vẫn giữ suất. |
| Dữ liệu thay đổi trong lúc thao tác | Kiểm tra phiên bản, giá và điều kiện hiện tại; yêu cầu tải lại khi dữ liệu không còn phù hợp. |
| Không đủ quyền hoặc phiên hết hiệu lực | Từ chối ở máy chủ; giao diện hiển thị không có quyền hoặc yêu cầu đăng nhập lại. |
| Gửi lại yêu cầu tiền | Đối chiếu khóa yêu cầu và trạng thái đã xử lý, không thu hoặc hoàn hai lần. |
| Media không hợp lệ | Từ chối tệp sai định dạng, vượt giới hạn hoặc không có quyền; giữ thông tin lỗi để người dùng chọn lại. |

Log vận hành ghi thời điểm, mức độ và ngữ cảnh lỗi để phục vụ chẩn đoán. Các thao tác xét duyệt, điều chỉnh tài chính và cấu hình lưu dấu vết người thực hiện, đối tượng và thay đổi. Việc ghi log và lịch sử giao dịch được tách khỏi thông báo hiển thị, giúp truy vết lỗi mà không công khai dữ liệu nhạy cảm.

## 5.3. Tổ chức mã nguồn và quy ước lập trình

### 5.3.1. Cấu trúc mã nguồn

Backend và frontend được tách riêng. Backend tổ chức theo lớp rồi chia theo năng lực nghiệp vụ; frontend nhóm mã theo chức năng, giữ route và provider ở cấp ứng dụng. Bảng 5.3 trình bày vai trò của các vùng mã chính.

**Bảng 5.3. Tổ chức mã nguồn SmashPro**

| Vị trí | Trách nhiệm |
| --- | --- |
| `backend/src/routes/`, `controllers/` | Định tuyến và chuyển đổi yêu cầu/phản hồi HTTP. |
| `backend/src/services/`, `repositories/` | Điều phối nghiệp vụ, giao dịch và truy cập dữ liệu theo từng nhóm chức năng. |
| `backend/src/contracts/`, `validation/` | Hợp đồng liên phân hệ và schema kiểm tra đầu vào. |
| `backend/src/db/schema/`, `db/migrations/` | Mô hình lưu trữ và các bước thay đổi cơ sở dữ liệu. |
| `backend/src/middleware/`, `errors/`, `shared/` | Xác thực, kiểm quyền, xử lý lỗi, cấu hình và tiện ích dùng chung. |
| `backend/src/jobs/`, `__tests__/` | Tác vụ nền và mã kiểm thử backend. |
| `frontend/src/app/`, `features/` | Router, provider và giao diện theo phân hệ. |
| `frontend/src/components/`, `shared/` | Thành phần giao diện, hook và tiện ích dùng chung. |
| `frontend/e2e/` | Kiểm thử luồng người dùng và trạng thái giao diện. |
| `.github/workflows/`, `scripts/server/` | Tự động hóa kiểm định, phát hành, sao lưu và khôi phục. |

Cấu trúc này giữ phần dùng chung ở đầu mối riêng và đặt điều phối theo nghiệp vụ; thay đổi một chức năng cần rà cả hợp đồng giữa các lớp thay vì chỉ sửa route.

### 5.3.2. Quy ước lập trình

Bảng 5.4 xác định quy ước phân chia trách nhiệm, đặt tên và bảo vệ dữ liệu khi lập trình.

**Bảng 5.4. Quy ước lập trình và quản lý dữ liệu**

| Nội dung | Quy ước áp dụng |
| --- | --- |
| Đặt tên | Biến và hàm dùng camelCase; component, class, type và interface dùng PascalCase; hằng số dùng UPPER_SNAKE_CASE. |
| React | Hook bắt đầu bằng `use`; tách xử lý API khỏi thành phần trình bày; tái sử dụng thành phần dùng chung. |
| Backend | Controller không chứa điều phối nghiệp vụ; service kiểm tra quyền, trạng thái và giao dịch; repository phụ trách truy vấn. |
| API | Tiền tố `/api/v1/`, đường dẫn theo tài nguyên; mã lỗi và hợp đồng phản hồi nhất quán. |
| Cơ sở dữ liệu | Định danh dùng snake_case; thay đổi qua migration; truy vấn có tham số và giữ ràng buộc toàn vẹn. |
| Giao dịch | Xác định rõ đơn vị nguyên tử; truyền ngữ cảnh giao dịch và tuân thủ thứ tự khóa của nghiệp vụ. |
| Cấu hình | Đọc biến môi trường qua đầu mối tập trung; kiểm tra kiểu và điều kiện trước khi chạy. |
| Kiểm thử | Tên ca mô tả hành vi và kết quả; dữ liệu kiểm thử được tách khỏi dữ liệu ứng dụng. |

Giới hạn quy ước về độ dài tệp và hàm lần lượt là 1.000 và 50 dòng. Đây là mục tiêu tổ chức mã; mức tuân thủ không được suy ra chỉ từ kết quả build hoặc lint. Các phần xử lý lớn được ưu tiên tách theo trách nhiệm khi bảo trì, đồng thời giữ nguyên hành vi đã kiểm chứng.

## 5.4. Phân tích tĩnh và quét secret

### 5.4.1. Phạm vi công cụ và kết quả

Đợt đo ngày 16/12/2026 thực hiện trên mã nguồn tại commit `2db39a2e`, sử dụng ESLint 9.39.5 kết hợp SonarJS 4.2.3 trên 935 tệp TypeScript/TSX, Oxlint 1.97.0, jscpd 4.0.5 và Gitleaks 8.24.2 cùng phiên bản với CI. SonarJS dùng bộ quy tắc recommended, có thông tin kiểu và ngưỡng độ phức tạp nhận thức 15; mức nghiêm trọng được ánh xạ theo metadata của quy tắc SonarJS, không suy ra từ nhãn error của ESLint. Phân tích SonarJS và jscpd không bao gồm dependency, đầu ra build, mã kiểm thử và migration; vẫn bao gồm seed, script và helper trong vùng mã nguồn. jscpd nhận đoạn trùng từ 5 dòng và 50 token, mở giới hạn kích thước để bao phủ cả tệp trên 1.000 dòng. Lint có kiểm tra mã test.

Script lint backend đã chạy đạt với Oxlint 1.97.0 và TypeScript 7.0.2. Script lint frontend dùng bản cài local Oxlint 1.82.0 và UI guard; phép đo JSON bổ sung bằng Oxlint 1.97.0 ghi nhận cùng 99 cảnh báo và không có lỗi, giúp giữ nhất quán khi so sánh với đợt đo trước.

Bảng 5.5 tổng hợp kết quả đo theo công cụ và ngưỡng chất lượng đã đặt ra.

**Bảng 5.5. Kết quả phân tích tĩnh và quét secret**

| Metric | Công cụ | Ngưỡng cam kết | Kết quả đợt đo |
| --- | --- | --- | --- |
| Số lỗi lint trên 1.000 dòng mã | Oxlint | 0 | 0 lỗi backend và frontend; chỉ số lỗi chuẩn hóa bằng 0. |
| Số issue Blocker/Critical | ESLint/SonarJS | 0 | 0 Blocker, 0 Critical. |
| Tỷ lệ dòng mã trùng lặp | jscpd | ≤3% | 2.847/107.309 dòng = 2,65%; có 246 đoạn trùng, tỷ lệ token trùng 2,21%. |
| Số secret thật được xác nhận | Gitleaks | 0 | 0; năm phát hiện trên tệp được theo dõi được phân loại là cảnh báo giả. |

Không có issue nghiêm trọng không đồng nghĩa toàn bộ mã không còn vấn đề. Bảng 5.6 trình bày các cảnh báo còn lại để xác định khối lượng cải thiện.

**Bảng 5.6. Phân bố issue và cảnh báo còn lại**

| Nhóm | Kết quả |
| --- | ---: |
| SonarJS Major | 444 |
| SonarJS Minor | 581 |
| Tổng issue SonarJS | 1.025 |
| Lỗi parser SonarJS | 0 |
| Cảnh báo Oxlint frontend | 99 |
| Cảnh báo Oxlint backend | 0 |

Các cảnh báo frontend tập trung vào cập nhật state trong effect, dependency của hook, tính thuần và tính bất biến. Ngưỡng độ phức tạp nhận thức trong cấu hình SonarJS là 15. Độ phức tạp nhận thức phản ánh khó khăn khi đọc luồng điều khiển và được sử dụng để ưu tiên rà soát các hàm phức tạp, tách biệt với kết quả kiểm thử hành vi [6].

Bộ kiểm tra giao diện đạt trên phạm vi 378 tệp UI; còn một stylesheet theo cấu trúc cũ. Các số liệu là kết quả của phạm vi đo xác định, không bao gồm kết luận cho hạ tầng máy chủ hoặc toàn bộ thư viện bên ngoài.

### 5.4.2. Quét secret và quản lý cấu hình

Ngày 16/12/2026, Gitleaks 8.24.2 quét rõ phạm vi lịch sử từ HEAD tại `2db39a2e`, gồm 271 commit, không có phát hiện; lượt kiểm tra cùng phạm vi không dùng tệp ignore cũng không có phát hiện. Quét bản xuất các tệp được Git theo dõi tại cùng commit có 5 cảnh báo: biến mẫu rỗng và tên biến kế tiếp trong tệp môi trường, mật khẩu giả trong kiểm thử giao diện, hai định danh cố định trong kiểm thử và định danh tài liệu Figma. Cả 5 được đối chiếu là cảnh báo giả; không có secret thật được xác nhận.

Cấu hình chạy được tách qua biến môi trường và có tệp mẫu phục vụ cài đặt. Mật khẩu, mã xác thực dịch vụ và khóa triển khai không được đưa vào mã nguồn. Kết quả quét trong repository không bao phủ tệp bị bỏ qua, dữ liệu trên máy chủ hoặc mọi nhánh từ xa; phạm vi này được giữ thống nhất khi diễn giải chỉ số không lộ secret.

## 5.5. Quy trình làm việc với Git

### 5.5.1. Tổ chức thay đổi và review

Nhóm sử dụng các nhánh chức năng hoặc sửa lỗi, tích hợp qua nhánh `develop` rồi đưa phiên bản phát hành lên `main`. Tên nhánh thể hiện công việc, chẳng hạn `feature/booking-availability` hoặc `fix/payment-idempotency`. Commit hướng đến một mục đích thống nhất; tiêu đề nêu thao tác và hành vi thay đổi, tránh trộn cập nhật nghiệp vụ với định dạng không liên quan.

Pull Request trình bày vấn đề, phạm vi, ảnh hưởng tới schema/cấu hình và kết quả kiểm chứng. Thay đổi kiến trúc chung, cơ sở dữ liệu và quy tắc nền tảng phải được thành viên còn lại review trước khi hợp nhất. CI kiểm tra yêu cầu tích hợp; review của con người xem xét tính đúng nghiệp vụ, quyền truy cập, giao dịch và khả năng bảo trì.

### 5.5.2. Kết quả theo dõi lịch sử

Tính đến ngày 16/12/2026, nhóm duy trì commit trong cả 13 tuần đã hoàn tất; tuần hiện tại ghi nhận thêm 27 commit. Kết quả thống kê Git và review được tổng hợp trong Bảng 5.7.

Review hợp lệ được tính khi một người khác tác giả gửi APPROVED, CHANGES_REQUESTED hoặc COMMENTED trước thời điểm merge. Yêu cầu review chưa có phản hồi, tự review và review sau merge không được tính. Kết quả đối chiếu thể hiện trong Bảng 5.7.

**Bảng 5.7. Kết quả theo dõi hoạt động Git và review**

| Chỉ số/phạm vi | Số lượng | Tỷ lệ |
| --- | --- | ---: |
| Tuần có commit trong cửa sổ 13 tuần hoàn tất | 13/13 tuần | 100% |
| Commit trong tuần đang diễn ra, 13/12–16/12/2026 tại thời điểm chốt | 27 commit | Không tính vào tỷ lệ tuần hoàn tất |
| PR đã merge có review hợp lệ, toàn repository | 6/71 PR | 8,45% |
| PR đã merge có review hợp lệ, nhánh đích main | 6/27 PR | 22,22% |

Sáu PR có review trước merge là #44, #59, #69, #72, #75 và #77. Đã kiểm tra review của toàn bộ 71 PR đã merge; PR #79 vào `develop` và #80 vào `main` làm tăng mẫu số nhưng không có review hợp lệ trước merge. PR #78 đã đóng mà không merge nên không tính. Nhánh báo cáo đã được gộp lịch sử khi xử lý cảnh báo Figma; khi đối chiếu phân công cần giữ liên kết PR và minh chứng công việc, không dùng số commit sau gộp để suy ra khối lượng đóng góp.

Hai tỷ lệ PR sử dụng hai phạm vi khác nhau, không thay thế lẫn nhau. Chúng cũng chưa tương đương tỷ lệ khối lượng thay đổi đi qua PR có review. Với kết quả hiện có, tiêu chí review chưa đạt ngưỡng mục tiêu 90%; cải thiện cần được thực hiện ở các thay đổi tiếp theo thay vì ghi nhận review bổ sung sau merge thành review lịch sử.

## 5.6. Sử dụng và kiểm soát LLM/Agentic AI

### 5.6.1. Công cụ và phạm vi sử dụng

Nhóm sử dụng ChatGPT, Gemini, Claude và Google Stitch để hỗ trợ các công việc phân tích, thiết kế, triển khai và kiểm thử. Figma phục vụ chỉnh sửa thiết kế giao diện. AI tạo đề xuất và bản nháp; sinh viên chịu trách nhiệm chọn phương án, kiểm tra nghiệp vụ, sửa lỗi và giải thích kết quả.

Bảng 5.8 phân định công việc AI hỗ trợ và phần sinh viên phải trực tiếp kiểm soát.

**Bảng 5.8. Phạm vi AI hỗ trợ và trách nhiệm kiểm soát**

| Công việc | Nội dung hỗ trợ | Trách nhiệm của sinh viên |
| --- | --- | --- |
| Phân tích yêu cầu | Tổng hợp chức năng, tác nhân và tình huống sử dụng. | Xác nhận phạm vi, ba vai trò và quyền theo tài nguyên; loại đề xuất không phù hợp. |
| Thiết kế | Đề xuất phân lớp, schema, API và giao diện. | Kiểm tra quan hệ, trạng thái, hợp đồng, ràng buộc dữ liệu và tính nhất quán giữa các phân hệ. |
| Lập trình | Sinh khung xử lý, truy vấn, thành phần giao diện và tích hợp. | Rà soát quyền, transaction, thứ tự khóa, phản hồi lỗi và hành vi thực tế. |
| Kiểm thử | Đề xuất dữ liệu, ca kiểm thử và tình huống lỗi. | Kiểm tra kết quả mong đợi, dữ liệu biên và tính độc lập; không coi test do AI tạo là đúng mặc định. |
| Triển khai và tài liệu | Đề xuất workflow, script và mô tả kỹ thuật. | Kiểm tra môi trường, sao lưu, migration, khôi phục và nội dung khớp triển khai. |

AI hỗ trợ nhiều giai đoạn nhưng không thay thế người xác nhận yêu cầu và kiểm chứng dữ liệu; quyền, giao dịch và thay đổi trạng thái là các điểm cần review trực tiếp.

### 5.6.2. Quy trình kiểm soát đầu ra

Đầu ra AI được xem xét theo yêu cầu và hành vi cần đạt. Các nội dung trọng tâm gồm quyền truy cập, kiểm tra đầu vào, trạng thái biên, dữ liệu đồng thời và xử lý lặp. Đề xuất thay đổi thư viện hoặc API phải được đối chiếu với tài liệu chính thức đúng phiên bản; việc đưa mã, tài sản hoặc dependency vào sản phẩm phải xét nguồn và giấy phép.

Prompt không được chứa secret, cookie phiên, thông tin xác thực hoặc dữ liệu cá nhân thật; ví dụ phục vụ phân tích cần dùng dữ liệu tổng hợp hoặc đã ẩn danh. Khi lưu kết quả, nhật ký cần phân biệt phần AI đề xuất, phần sinh viên sửa và bằng chứng kiểm thử. Lịch sử commit cung cấp điểm đối chiếu của thay đổi, không tự xác định tác giả từng dòng mã.

### 5.6.3. Các lỗi được phát hiện trong phần việc có AI hỗ trợ

Bảng 5.9 trình bày bảy trường hợp có phân tích kỹ thuật và commit chứa cách xử lý. Đây là các lỗi ghi nhận trong phần việc có AI hỗ trợ; nguồn gốc trực tiếp của từng lỗi không được suy ra chỉ từ commit. Một số sửa lỗi nằm cùng commit triển khai chức năng.

**Bảng 5.9. Các lỗi được phát hiện, nguyên nhân và cách xử lý**

| STT | Lỗi và cách kiểm tra | Nguyên nhân kỹ thuật | Cách xử lý | Commit |
| --- | --- | --- | --- | --- |
| 1 | Giữ chỗ hết hạn vẫn chặn khung giờ; kiểm tra ca đặt lại cùng sân/giờ. | Trạng thái vẫn là PENDING_PAYMENT nên còn nằm trong ràng buộc loại trừ. | Chuyển lượt giữ quá hạn sang hết hiệu lực trong đường ghi trước khi tạo booking mới. | `6fa98cf6` |
| 2 | Giữ chỗ quá hạn vẫn chiếm hạn mức booking hoạt động; kiểm tra tạo lịch khi còn bản ghi cũ. | Đếm theo trạng thái mà chưa thống nhất điều kiện thời hạn; đọc và ghi rời rạc có thể vượt hạn khi đồng thời. | Loại giữ chỗ quá hạn khỏi hạn mức và khóa người đặt trong giao dịch. | `6fa98cf6` |
| 3 | Booking hủy luôn hiển thị refundStatus là NONE; đối chiếu trạng thái sau hủy booking đã trả. | Dữ liệu trả về không ánh xạ trạng thái payment/refund. | Dựng trạng thái hoàn từ dữ liệu thanh toán khi tạo kết quả lịch đặt. | `6fa98cf6` |
| 4 | Ngày không tồn tại gây lỗi 500; kiểm tra truy vấn lịch bằng ngày sai. | Chấp nhận chuỗi đúng định dạng nhưng chưa kiểm tra giá trị ngày thực. | Kiểm tra ngày trước truy vấn và trả lỗi yêu cầu 400. | `6fa98cf6` |
| 5 | Tìm sân phát sinh truy vấn N+1; rà luồng tính giá và khoảng chiếm chỗ. | Tải dữ liệu riêng cho từng sân trong danh sách. | Truy vấn theo tập ID, nhóm bằng Map rồi tính khả dụng. | `6fa98cf6` |
| 6 | OTP còn hạn bị dọn hoặc giới hạn gửi tính sai trên máy UTC+7; kiểm tra cleanup và thời hạn mã. | Tham số Date được serialize theo múi giờ máy chủ, không thống nhất quy ước UTC của timestamp. | Chuẩn hóa tham số ngày UTC và cách truyền thời điểm ở repository. | `60879aa1` |
| 7 | Gửi lại OTP không gia hạn đúng; kiểm tra gửi lại khi mã hết hạn nhưng phiên đăng ký còn hiệu lực. | Dùng lại hạn cũ và chưa tách hạn mã với hạn phiên đăng ký. | Tính lại hạn mã trong giới hạn phiên; phiên hết hạn trả trạng thái kết thúc tương ứng. | `60879aa1` |

Các trường hợp cho thấy lỗi tập trung ở thời hạn, đồng thời và ánh xạ dữ liệu. Commit là điểm đối chiếu cách xử lý, còn kết quả kiểm thử mới xác nhận hành vi sau sửa.


## 5.7. Tài liệu kỹ thuật và nợ kỹ thuật

### 5.7.1. Tài liệu bàn giao

Tài liệu bàn giao phục vụ cài đặt, sử dụng, bảo trì và vận hành ứng dụng. Nội dung được tổ chức theo mục đích ở Bảng 5.10.

**Bảng 5.10. Thành phần tài liệu kỹ thuật bàn giao**

| Thành phần | Nội dung |
| --- | --- |
| README và hướng dẫn cài đặt | Tổng quan sản phẩm, cấu trúc, điều kiện môi trường, cài thư viện, cấu hình, migration và chạy ứng dụng. |
| Đặc tả yêu cầu và thiết kế | Tác nhân, quy tắc, ca sử dụng, tiêu chí chấp nhận, sơ đồ, dữ liệu, API và các quyết định thiết kế. |
| Hướng dẫn sử dụng/demo | Tài khoản theo vai trò, trình tự thực hiện và kết quả mong đợi của các luồng chính. |
| Hồ sơ kiểm thử | Kế hoạch, danh mục ca, truy vết yêu cầu, kết quả chạy, coverage và quản lý defect. |
| Hướng dẫn vận hành | Nginx/HTTPS, môi trường Node.js và PostgreSQL, media, CI/CD, sao lưu, migration, release và rollback. |
| Hồ sơ quá trình phát triển | Phân công, tiến độ, nhật ký AI và phản hồi người dùng trước–sau cải tiến. |

Môi trường phát triển chạy frontend và backend bằng Node.js, PostgreSQL bằng Docker Compose; chức năng video cần FFmpeg/ffprobe. Hướng dẫn vận hành phân biệt cấu hình mới với nâng cấp môi trường có dữ liệu, giữ dữ liệu lưu bền và yêu cầu sao lưu trước migration.

### 5.7.2. Nợ kỹ thuật và hướng xử lý

Bảng 5.11 sắp xếp nợ kỹ thuật theo tác động, mức ưu tiên và điều kiện hoàn tất.

**Bảng 5.11. Nợ kỹ thuật và kế hoạch xử lý**

| Nội dung | Tác động | Ưu tiên | Kế hoạch và điều kiện hoàn tất |
| --- | --- | --- | --- |
| Tỷ lệ PR có review thấp, chưa xác định được tỷ lệ theo khối lượng thay đổi | Giảm khả năng chứng minh kiểm soát chéo trước tích hợp. | Cao | Thống nhất đơn vị thay đổi, truy vết PR/review; thực hiện review trước merge cho thay đổi mới và thống kê đúng phạm vi. |
| 99 cảnh báo frontend; 444 Major và 581 Minor SonarJS | Tăng chi phí đọc, sửa và nguy cơ hồi quy ở các vùng phức tạp. | Trung bình | Ưu tiên effect, dependency, tính thuần và bất biến; xử lý theo phân hệ, chạy hồi quy, không tắt rule hàng loạt. |
| Còn stylesheet cũ và chunk frontend lớn | Khó bảo trì giao diện và có thể tăng tải ban đầu. | Trung bình | Rà nơi sử dụng, loại phần đã thay thế; đo bundle và đánh giá chia chunk/lazy loading với so sánh trước–sau. |
| Quy ước lint và script thực thi chưa hoàn toàn thống nhất | Người tiếp nhận có thể chạy sai kiểm tra hoặc hiểu sai điều kiện đạt. | Cao | Đồng bộ hướng dẫn với script hiện hành, kiểm tra lại lệnh từ môi trường cài mới. |
| Một số commit message chưa cụ thể | Khó xác định hành vi đã thay đổi khi truy vết. | Trung bình | Áp dụng tiêu đề rõ phân hệ và hành động cho thay đổi tiếp theo; giữ nguyên lịch sử đã công bố. |
| Nhật ký AI chưa đầy đủ tới từng phiên và phần mã | Chưa xác định trọn vẹn chuỗi đề xuất, review và sửa lỗi. | Cao | Gắn phiên, phạm vi mã, người review và kết quả kiểm chứng; giữ riêng bằng chứng nguồn gốc với commit triển khai. |

Ưu tiên xử lý chênh lệch phạm vi và kiểm soát thay đổi trước, sau đó giảm cảnh báo theo từng phân hệ. Điều kiện hoàn tất phải có bằng chứng hành vi và kết quả kiểm tra tương ứng.

# CHƯƠNG 6. KIỂM THỬ PHẦN MỀM

Chương này trình bày kế hoạch kiểm thử, chiến lược phân tầng, ma trận truy vết yêu cầu, kết quả thực thi tự động và quy trình quản lý lỗi (defect) của nền tảng SmashPro. Mục tiêu của hoạt động kiểm thử là xác minh tính đúng đắn của các luồng nghiệp vụ cốt lõi, bảo đảm toàn vẹn dữ liệu trong các thao tác đồng thời và duy trì độ ổn định của hệ thống trước mỗi lần phát hành.

---

## 6.1. KẾ HOẠCH KIỂM THỬ

Hoạt động kiểm thử được hoạch định ngay từ giai đoạn phân tích thiết kế nhằm xây dựng bộ kiểm chứng lặp lại được, cô lập với dữ liệu vận hành và bao phủ cả các luồng hợp lệ lẫn các tình huống lỗi [19]. Kế hoạch kiểm thử chi tiết được lưu trữ tại Phụ lục F.

### 6.1.1. Mục tiêu và nguyên tắc thực hiện

Nhóm thực hiện áp dụng bốn nguyên tắc kỹ thuật xuyên suốt quá trình kiểm thử:

1. **Cô lập môi trường dữ liệu và dịch vụ ngoài:** Mọi bài kiểm thử có thao tác ghi hoặc xóa chỉ thực thi trên cơ sở dữ liệu kiểm thử riêng (`badminton_test`, cổng `5433`) được cấu hình trong `backend/vitest.config.ts`. Luồng thanh toán sử dụng cổng giả lập (`PAYMENT_PROVIDER=MOCK`), tệp phương tiện riêng tư được lưu tại thư mục tạm của hệ điều hành, không tác động tới cơ sở dữ liệu phát triển hay môi trường triển khai thực tế.
2. **Kiểm chứng trực tiếp trên PostgreSQL thật:** Các bài kiểm thử tầng tích hợp và API chạy trực tiếp trên PostgreSQL 16 thay vì cơ sở dữ liệu giả lập trong bộ nhớ, nhằm kiểm tra chính xác ràng buộc loại trừ chống đặt trùng khung giờ, khóa giao dịch đồng thời và bất biến số dư ví điện tử [17].
3. **Giữ nguyên tiêu chuẩn kiểm định:** Không lược bỏ điều kiện khẳng định (assertion), không bỏ qua ca kiểm thử lỗi và không hạ cấp kiểm tra phân quyền để làm vượt qua quy trình kiểm định tự động.
4. **Phân tách rõ số ca kiểm thử và số tệp mã kiểm thử:** Tỷ lệ tự động hóa được thống kê dựa trên danh mục ca kiểm thử nghiệp vụ thống nhất, không dùng số lượng tệp kiểm thử thay cho số lượng ca kiểm thử.

### 6.1.2. Phạm vi, môi trường và tiêu chí vào/ra

- **Phạm vi chức năng:** Bao phủ các phân hệ cốt lõi gồm Xác thực và phân quyền (Người chơi – Player, Chủ sân – Court Owner, Quản trị viên – Admin), Hồ sơ người chơi và khảo sát trình độ, Bảng tin cộng đồng, Ghép kèo (Matchmaking), Đặt sân thời gian thực (Booking), Thanh toán và ví điện tử (bao gồm Chia tiền sân – Split Bill theo cơ chế người chơi chủ động thanh toán phần của mình), Quản lý cơ sở sân của Chủ sân, Giải đấu (Tournaments), Nhắn tin thời gian thực (Messaging), Đánh giá sau trận giao lưu (kỹ năng, thái độ, lịch sử và tổng hợp theo quyền; không áp dụng cho trận giải đấu và chỉ mang tính tham khảo), Thông báo và Quản trị hệ thống.
- **Phạm vi phi chức năng:** Tập trung kiểm chứng kiểm soát phiên và phân quyền truy cập, chống giả mạo yêu cầu liên trang (CSRF), giới hạn tần suất yêu cầu (rate limit), xử lý tranh chấp đặt sân đồng thời, độ trễ truyền tin WebSocket và hiệu năng cơ sở của các API tra cứu sân [13], [14], [17].
- **Môi trường thực thi:**
  - *Môi trường cục bộ:* Node.js 22, PostgreSQL 16 (Docker, cổng `5433`), Vitest `5.1.2`, Supertest `7.3.0` và Playwright `1.63.0` với các cấu hình chạy phân hoạch theo nhóm chức năng.
  - *Môi trường tích hợp liên tục (GitHub Actions):* Luồng chính `.github/workflows/ci.yml` thực thi kiểm định bảo mật, phân tích tĩnh, biên dịch, 4 nhánh (shard) kiểm thử backend song song trên PostgreSQL 16 (bao gồm Unit, Integration, API và phi chức năng) cùng cổng kiểm tra độ phủ; luồng kiểm thử trình duyệt `.github/workflows/e2e-nightly.yml` được tách riêng và tạm tắt lịch chạy tự động trên CI, chuyển sang chạy cục bộ theo từng nhóm cấu hình Playwright để tránh sai lệch môi trường trình duyệt và giữ thời gian pipeline phát hành dưới 15 phút.
- **Tiêu chí bắt đầu và kết thúc:** Quá trình kiểm thử tự động bắt đầu sau khi mã nguồn vượt qua bước biên dịch TypeScript, kiểm tra quy ước mã nguồn và khởi tạo lược đồ cơ sở dữ liệu sạch. Một phiên bản được chấp nhận khi đạt các mục tiêu chất lượng: độ phủ dòng lệnh các mô-đun cốt lõi đạt tối thiểu `70%`, tỷ lệ ca kiểm thử tự động hóa đạt tối thiểu `70%`, `100%` bài kiểm thử trên lượt chạy CI cuối đạt kết quả pass và không còn lỗi mức Blocker hoặc Critical mở. Về kiểm thử chấp nhận người dùng (UAT), bộ 14 kịch bản nghiệm thu đã được biên soạn sẵn nhưng chưa tổ chức ký xác nhận chính thức với đại diện người dùng ngoài.

---

## 6.2. CÁC TẦNG KIỂM THỬ

Hệ thống SmashPro triển khai chiến lược kiểm thử gồm bốn tầng bổ trợ nhau: kiểm thử đơn vị (Unit), kiểm thử tích hợp và API (Integration/API), kiểm thử hệ thống (System gồm E2E/UI và phi chức năng) và kiểm thử chấp nhận (Acceptance) [11], [18].

### 6.2.1. Tổ chức mã nguồn kiểm thử

Toàn bộ kho mã nguồn duy trì **236 tệp kiểm thử tự động**, gồm **148 tệp** ở backend (`20` tệp Unit thuần không sử dụng cơ sở dữ liệu được quản lý tại `backend/src/__tests__/unit-suite-paths.ts` và `128` tệp Integration/API/phi chức năng) cùng **88 tệp** đặc tả Playwright tại `frontend/e2e/`. Cấu trúc thư mục kiểm thử tiêu biểu được minh họa dưới đây:

```text
badminton-platform/
├── backend/src/
│   ├── __tests__/
│   │   ├── unit-suite-paths.ts        # 20 bộ Unit thuần
│   │   ├── auth-endpoints.test.ts     # Xác thực, RBAC, CSRF
│   │   ├── booking-write.test.ts      # Đặt sân, hủy, hoàn tiền
│   │   ├── booking-lock-order.test.ts # Đặt sân đồng thời
│   │   ├── matchmaking-*.test.ts      # Ghép kèo, chống trùng
│   │   ├── wallet-ledger.test.ts      # Sổ cái ví, idempotency
│   │   ├── ratings.test.ts            # Đánh giá sau trận
│   │   ├── bracketGenerator.test.ts   # Sinh nhánh đấu, BYE
│   │   ├── scheduleGenerator.test.ts  # Xếp lịch thi đấu
│   │   ├── vnpay-signature.test.ts    # Chữ ký thanh toán
│   │   ├── skill-survey-engine.test.ts# Tính điểm trình độ
│   │   └── performance-baseline.test.ts # Hiệu năng cơ sở
│   └── services/tournaments/          # Unit test xếp hạng giải
└── frontend/e2e/
    ├── sign-in.spec.ts                # Đăng nhập, phiên
    ├── booking-flow.spec.ts           # Luồng đặt sân
    ├── booking-match-e2e.spec.ts      # Đặt sân & chia tiền kèo
    ├── ratings-ui.spec.ts             # Giao diện đánh giá
    ├── admin-finance.spec.ts          # Quản trị tài chính
    └── *-ui.spec.ts                   # Giao diện & responsive
```

Trong đó, nhóm kiểm thử kỹ thuật trọng tâm tập trung vào bốn bài toán có rủi ro cao nhất của hệ thống:
- **Thuật toán thuần túy (Unit):** Kiểm chứng độc lập các bộ xử lý không phụ thuộc cơ sở dữ liệu như sinh nhánh giải đấu (`bracketGenerator.test.ts`), xếp lịch thi đấu (`scheduleGenerator.test.ts`), tính điểm khảo sát trình độ (`skill-survey-engine.test.ts`) và xác thực chữ ký thanh toán (`vnpay-signature.test.ts`).
- **Toàn vẹn giao dịch và đồng thời (Integration/API):** Kiểm chứng các kịch bản hai người chơi đặt cùng một khung giờ song song (`booking-lock-order.test.ts`), đối soát sổ cái ví nguyên tử và chống lặp yêu cầu bằng khóa idempotency (`wallet-ledger.test.ts`).
- **Bảo mật truy cập:** Kiểm tra chặt chẽ cơ chế phiên máy chủ, từ chối nâng quyền qua payload đăng ký, kiểm soát CSRF và phân quyền giữa ba vai trò hệ thống (`auth-endpoints.test.ts`, `auth-middleware.test.ts`).
- **Tương tác đầu–cuối trên trình duyệt (E2E/UI):** Phân hoạch bộ Playwright thành bốn cấu hình chạy nối tiếp (kiểm thử giao diện giả lập, các luồng cốt lõi chạy với backend và cơ sở dữ liệu thật, nhóm đặc tả mở rộng và luồng giải đấu trực tiếp) nhằm cân bằng tốc độ kiểm định và độ tin cậy trên dữ liệu thật [11].

### 6.2.2. Tổng hợp các tầng kiểm thử

Trên danh mục **154 ca kiểm thử nghiệp vụ chính thức**, phân bổ theo từng tầng kiểm thử được tổng hợp tại Bảng 6.1.

**Bảng 6.1. Các tầng kiểm thử đã triển khai của hệ thống SmashPro**

| Tầng kiểm thử | Công cụ và hạ tầng | Số ca kiểm thử | Tự động hóa | Quy mô mã kiểm thử |
| --- | --- | ---: | --- | --- |
| Unit (thuần, không CSDL) | Vitest `5.1.2` | 5 | 5/5 (100,00%) | 20 tệp (232 ca thực thi độc lập) |
| Integration / API (kèm bảo mật và đồng thời) | Vitest `5.1.2`, Supertest `7.3.0`, PostgreSQL 16 | 132 | 121/132 (91,67%) | 128 tệp backend |
| System (E2E/UI và phi chức năng) | Playwright `1.63.0`, kịch bản đo hiệu năng và WebSocket | 16 | 9/16 (56,25%) | 88 tệp Playwright và kịch bản hiệu năng |
| Acceptance (UAT thủ công) | Bộ 14 kịch bản nghiệm thu | 1 | 0/1 (0,00% — thủ công) | Kịch bản kiểm thử thủ công |
| **Tổng cộng (phạm vi chính)** | **4 tầng kiểm thử** | **154** | **135/154 (87,66%)** | **236 tệp kiểm thử tự động** |

Số liệu tại Bảng 6.1 cho thấy tỷ lệ tự động hóa đạt **87,66%** (135/154 ca), vượt mục tiêu `70%` đề ra. Các ca còn lại gồm 12 ca đã có mã kiểm thử nhưng mới xác minh một phần điều kiện kỳ vọng, 6 ca đang ở kế hoạch bổ sung tách riêng và 1 cổng nghiệm thu thủ công. Trọng tâm tự động hóa nằm ở tầng Integration/API (132 ca) do đặc thù nghiệp vụ của SmashPro đặt yêu cầu cao về tính nhất quán giao dịch trên PostgreSQL.

---

## 6.3. TRUY VẾT TEST CASE VỚI ACCEPTANCE CRITERIA

Để bảo đảm các yêu cầu chức năng và phi chức năng của hệ thống đều được kiểm chứng đầy đủ, nhóm thực hiện lập ma trận truy vết liên kết trực tiếp từng tiêu chí chấp nhận (Acceptance Criteria – AC) với ca kiểm thử và tệp mã nguồn tương ứng [19]. Toàn bộ ma trận chi tiết được lưu tại Phụ lục F.

### 6.3.1. Độ phủ tiêu chí chấp nhận và tỷ trọng ca âm, ca biên

- **Độ phủ truy vết:** Trong tổng số **184 tiêu chí chấp nhận** của hệ thống, có **181 / 184 AC (98,37%)** đã được ánh xạ trực tiếp tới ca kiểm thử tương ứng. Ba tiêu chí còn lại thuộc nhóm điều kiện xác minh tổng thể ở mức hệ thống (áp dụng sạch toàn bộ migration, độ phủ mã lỗi toàn cục và kiểm tra kỹ thuật tổng hợp), đã được kiểm chứng thông qua các bước tự động trên pipeline CI thay vì tách thành ca nghiệp vụ riêng lẻ.
- **Tỷ trọng ca âm và ca biên:** Trên toàn bộ **163 ca kiểm thử** đã thiết kế, có **48 ca dương (29,45%)**, **71 ca âm (43,56%)** và **44 ca biên (26,99%)**. Tổng tỷ trọng ca âm và ca biên chiếm **70,55%**, tập trung kiểm chứng các tình huống từ chối truy cập trái phép, sai định dạng dữ liệu, vượt quyền vai trò, đặt trùng khung giờ, số dư bằng 0, chữ ký webhook không hợp lệ và các giới hạn về số lượng người chơi/đội tham gia giải đấu.

### 6.3.2. Ma trận truy vết tiêu biểu

Bảng 6.2 trích dẫn một số liên kết truy vết tiêu biểu đại diện cho các phân hệ chính của hệ thống SmashPro.

**Bảng 6.2. Trích ma trận truy vết tiêu biểu giữa yêu cầu, Acceptance Criteria và ca kiểm thử**

| Phân hệ / Yêu cầu | Mã AC | Mã ca kiểm thử | Loại ca | Tệp kiểm thử tự động |
| --- | --- | --- | --- | --- |
| Xác thực — Đăng ký qua OTP không tự đăng nhập | `AC-SRC-087`, `AUTH-AC-01` | `TC-AUTH-01` | Ca dương (API) | `backend/src/__tests__/auth-endpoints.test.ts` |
| Xác thực — Chặn nâng quyền qua payload đăng ký | `AC-SRC-091`, `AUTH-AC-02` | `TC-AUTH-05` | Ca âm (Bảo mật) | `backend/src/__tests__/auth-endpoints.test.ts` |
| Xác thực — Đăng nhập, duy trì phiên và đăng xuất | `AC-SRC-096`, `AC-SRC-107` | `TC-AUTH-06` | Ca dương (E2E) | `frontend/e2e/sign-in.spec.ts` |
| Ghép kèo — Xin tham gia ngoài khoảng trình độ | `MM-AC-01` | `TC-MM-01` | Ca biên (API) | `backend/src/__tests__/matchmaking-applications.test.ts` |
| Đặt sân — Tạo giữ chỗ kèm giá chụp và hạn giữ | `AC-SRC-035` | `TC-BK-01` | Ca dương (API) | `backend/src/__tests__/booking-write.test.ts` |
| Đặt sân — Hai người chơi đặt cùng slot đồng thời | `AC-SRC-036` | `TC-BK-02` | Ca biên (Đồng thời) | `backend/src/__tests__/booking-lock-order.test.ts` |
| Ví điện tử — Ghi có/ghi nợ nguyên tử, chống âm số dư | `WAL-AC-01` | `TC-WAL-01` | Ca biên (API) | `backend/src/__tests__/wallet-ledger.test.ts` |
| Giải đấu — Tạo giải đúng quyền và khóa theo trạng thái | `TRN-AC-01` | `TC-TRN-01` | Ca âm (API) | `backend/src/__tests__/tournament-core.test.ts` |
| Đánh giá — Gửi, chống trùng và kiểm tra cùng trận | `AC-C3-38`, `AC-SRC-064`, `AC-SRC-066`–`AC-SRC-070` | `TC-RT-01`–`TC-RT-04` | Ca dương/âm/biên (API) | `backend/src/__tests__/ratings.test.ts` |
| Đánh giá — Danh sách, lịch sử, quyền hiển thị và giao diện kèo | `AC-C3-39`, `AC-C3-40`, `AC-SRC-072`–`AC-SRC-079` | `TC-RT-05`, `TC-RT-06` | Ca quyền/biên (API, UI) | `backend/src/__tests__/ratings.test.ts`; `frontend/e2e/ratings-ui.spec.ts` |
| Quản trị — Khóa tài khoản, chặn tác động Admin khác | `AC-SRC-033`, `AC-SRC-111` | `TC-ADM-02` | Ca âm (API) | `backend/src/__tests__/admin-users.test.ts` |

Ma trận truy vết tại Bảng 6.2 giúp nhóm nhanh chóng xác định chính xác tập bài kiểm thử cần chạy lại mỗi khi có thay đổi nghiệp vụ, bảo đảm mọi yêu cầu chức năng và phi chức năng của hệ thống đều có kiểm chứng tương ứng.

---

## 6.4. KẾT QUẢ KIỂM THỬ

Phần này tổng hợp kết quả thực thi kiểm thử trên pipeline CI, kết quả đo độ phủ mã nguồn trên các mô-đun cốt lõi và kết quả các bộ kiểm thử bổ trợ.

### 6.4.1. Tổng hợp kết quả so với mục tiêu chất lượng

Bảng 6.3 đối chiếu các chỉ số chất lượng kiểm thử thực đo của hệ thống SmashPro so với mục tiêu nhóm đã đặt ra.

**Bảng 6.3. Kết quả kiểm thử tổng hợp so với mục tiêu đề ra**

| Chỉ số | Mục tiêu | Kết quả thực đo | Mốc ghi nhận |
| --- | --- | --- | --- |
| Độ phủ dòng lệnh của các mô-đun cốt lõi | ≥ 70% | **88,90%** | 5.663 / 6.370 dòng trên 116 tệp nguồn (độ phủ nhánh 74,24%) |
| Tỷ lệ ca kiểm thử được tự động hóa | ≥ 70% | **87,66%** | 135 / 154 ca kiểm thử thuộc phạm vi chính |
| Tỷ lệ bài kiểm thử đạt (pass) ở lượt CI cuối | 100% | **100%** | CI Run #50 ngày `16/12/2026`, nhánh `main` (commit `2db39a2`), tổng thời gian 12 phút 41 giây |
| Số lỗi mức Critical / Blocker còn tồn | 0 | **0** | 0 lỗi Blocker/Critical mở tại mốc chốt phiên bản |

Toàn bộ các chỉ số chính tại Bảng 6.3 đều đạt và vượt mục tiêu. Về phạm vi thực thi tự động trên GitHub Actions, luồng chính `.github/workflows/ci.yml` chạy trọn vẹn chặng quét bảo mật, phân tích tĩnh, biên dịch, **4 nhánh kiểm thử backend** trên PostgreSQL 16 (bao gồm Unit, Integration, API và phi chức năng) và cổng kiểm tra độ phủ `coverage-gate`. Bộ kiểm thử giao diện Playwright được tách khỏi pipeline phát hành chính (tạm tắt lịch chạy đêm tự động trên `.github/workflows/e2e-nightly.yml`) và thực thi cục bộ theo từng cấu hình phân hoạch khi kiểm tra tính năng nhằm tránh nhiễu do giới hạn tài nguyên runner trình duyệt, đồng thời giữ thời gian phản hồi của pipeline phát hành chính ở mức dưới 15 phút.

### 6.4.2. Độ phủ mã nguồn theo mô-đun cốt lõi

Phép đo độ phủ sử dụng bộ thu thập `@vitest/coverage-v8` (`5.1.2`) cấu hình cố định tại `backend/vitest.config.ts`, bao phủ toàn bộ các lớp `services`, `repositories`, `controllers`, `routes`, `validation` của năm nhóm mô-đun cốt lõi cùng các middleware bảo mật (`auth`, `csrf`, `rate-limit`). Trên CI, kịch bản `backend/scripts/merge-coverage.mjs` hợp nhất dữ liệu độ phủ từ 4 nhánh chạy song song và áp dụng cổng chặn tự động `--min-lines 70`: nếu độ phủ dòng giảm xuống dưới `70%`, quá trình đóng gói phát hành sẽ tự động dừng lại. Kết quả độ phủ chi tiết được trình bày tại Bảng 6.4.

**Bảng 6.4. Độ phủ mã nguồn chi tiết theo từng nhóm mô-đun cốt lõi**

| Mô-đun cốt lõi | Số tệp nguồn | Dòng đã phủ / Tổng dòng | Độ phủ dòng (%) | Nhánh đã phủ / Tổng nhánh | Độ phủ nhánh (%) | Đánh giá |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| Tournaments (Giải đấu, nhánh, lịch, điểm) | 28 | 1.664 / 1.703 | 97,71% | 1.166 / 1.428 | 81,65% | Vượt mục tiêu |
| Booking (Đặt sân và giữ chỗ) | 12 | 667 / 722 | 92,38% | 409 / 519 | 78,81% | Vượt mục tiêu |
| Matchmaking & Match (Ghép kèo và trận đấu) | 29 | 1.657 / 1.879 | 88,19% | 1.188 / 1.631 | 72,84% | Vượt mục tiêu |
| Auth & Security Middleware (Xác thực, CSRF, Rate limit) | 22 | 879 / 1.052 | 83,56% | 519 / 706 | 73,51% | Vượt mục tiêu |
| Payments & Wallet (Ví, thanh toán, Webhook) | 25 | 796 / 1.014 | 78,50% | 530 / 851 | 62,28% | Vượt mục tiêu |
| **Tổng cộng mô-đun cốt lõi** | **116** | **5.663 / 6.370** | **88,90%** | **3.812 / 5.135** | **74,24%** | **Đạt (+18,90%)** |

Cả năm nhóm mô-đun cốt lõi đều vượt mốc `70%` độ phủ dòng, đạt tổng cộng **88,90%**. Trong đó, phân hệ Giải đấu đạt độ phủ cao nhất (`97,71%`) nhờ logic thuật toán có thể kiểm thử toàn diện trên nhiều cấu hình số đội; phân hệ Thanh toán và Ví đạt `78,50%` do còn một số nhánh xử lý lỗi phản hồi đặc thù từ cổng thanh toán ngoài ít phát sinh trong môi trường giả lập.

### 6.4.3. Kết quả kiểm thử bổ trợ (Unit độc lập, E2E/UI và Phi chức năng)

Ngoài lượt chạy CI backend, kết quả thực thi các bộ kiểm thử đơn vị độc lập, giao diện đầu–cuối và phi chức năng được tổng hợp tại Bảng 6.5.

**Bảng 6.5. Kết quả các bộ kiểm thử bổ trợ**

| Bộ kiểm thử | Kết quả thực đo | Phạm vi kiểm chứng |
| --- | --- | --- |
| Unit độc lập (không CSDL) | **232 / 232 PASS** | Thực thi toàn bộ 20 tệp thuần logic tách biệt cơ sở dữ liệu |
| Playwright E2E/UI (4 cấu hình phân hoạch) | **618 / 618 PASS** | Kiểm định cục bộ ngày `28/11/2026` (519 UI giả lập, 15 luồng cốt lõi trên backend thật, 83 đặc tả mở rộng, 1 giải đấu trực tiếp); lượt `E2E Nightly` trên `main` đạt trạng thái xanh tại Run #23 (`05/12/2026`) |
| Độ trễ nhắn tin thời gian thực (WebSocket) | **10 / 10 mẫu PASS**, tối đa **20,33 ms** | Đạt yêu cầu `≤ 2.000 ms` đo từ lúc gửi yêu cầu HTTP đến khi máy khách nhận sự kiện WebSocket |
| Hiệu năng cơ sở Search & Availability | **50 mẫu/endpoint**, 5 kết nối đồng thời, **0 lỗi** | `p95` tìm kiếm sân đạt **20,23 ms**; `p95` kiểm tra khung giờ trống đạt **16,82 ms** (trên tập dữ liệu mẫu nhỏ) |
| Cạnh tranh đặt sân đồng thời | **PASS** (2 yêu cầu song song) | Đúng 1 giao dịch nhận `201 Created`, giao dịch còn lại nhận `409 Conflict` (`BOOKING_SLOT_UNAVAILABLE`), tạo duy nhất 1 bản ghi giữ chỗ |
| Giao diện đánh giá sau trận (Playwright) | **17 / 17 PASS** | Gửi điểm kỹ năng/thái độ, chống gửi trùng, lịch sử, lỗi tải/gửi và hiển thị responsive (390 px, 1280 px) trên trang trận và trang quản lý kèo |

Các kết quả ở Bảng 6.5 cho thấy hệ thống đáp ứng tốt yêu cầu về tính đúng đắn giao diện, khả năng chống xung đột dữ liệu khi đặt sân đồng thời và độ trễ nhắn tin thời gian thực. Tuy nhiên, phép đo hiệu năng cơ sở mới dừng ở tập dữ liệu mẫu nhỏ và chưa thay thế cho kiểm thử tải quy mô lớn trên hạ tầng production.

---

## 6.5. QUẢN LÝ DEFECT

Mọi lỗi phát sinh trong quá trình phát triển và kiểm thử được quản lý tập trung theo vòng đời rõ ràng, tách biệt giữa lỗi ứng dụng với các cảnh báo bảo mật thư viện phụ thuộc (Software Composition Analysis – SCA).

### 6.5.1. Vòng đời xử lý lỗi và phân loại mức độ nghiêm trọng

Mỗi lỗi được theo dõi qua năm trạng thái tuần tự: **Open** (ghi nhận kèm bước tái hiện) → **In Progress** (phân tích nguyên nhân và sửa mã) → **Fixed** (hợp nhất bản sửa kèm kiểm thử hồi quy) → **Retested** (chạy lại bộ kiểm thử xác nhận không tái diễn) → **Closed** (đóng lỗi kèm bằng chứng thực thi). Tiêu chí phân loại mức độ nghiêm trọng gồm:

- **Blocker:** Làm gián đoạn hoàn toàn luồng nghiệp vụ cốt lõi hoặc không thể biên dịch, khởi chạy hệ thống.
- **Critical:** Gây sai lệch tài chính, thất thoát dữ liệu nghiêm trọng, vượt quyền truy cập trái phép hoặc vô hiệu hóa chức năng cốt lõi.
- **Major:** Ảnh hưởng đáng kể tới chức năng hoặc thao tác người dùng nhưng không gây hỏng dữ liệu và có thể khắc phục cục bộ.
- **Minor:** Lỗi hiển thị nhỏ, sai lệch bố cục ở độ phân giải biên hoặc sai khác nhỏ về giao diện không ảnh hưởng luồng nghiệp vụ.

### 6.5.2. Các lỗi ứng dụng đã xử lý và kiểm thử hồi quy

Bảng 6.6 tổng hợp các lỗi ứng dụng và lỗi hồi quy tích hợp tiêu biểu đã được phát hiện, khắc phục và kiểm chứng hồi quy trước khi chốt phiên bản.

**Bảng 6.6. Danh sách các lỗi ứng dụng và tích hợp đã xử lý kèm kiểm thử hồi quy**

| Mã lỗi | Mô tả lỗi | Mức độ | Biện pháp khắc phục | Bằng chứng kiểm thử hồi quy | Trạng thái |
| --- | --- | --- | --- | --- | --- |
| `BUG-01` | Thanh điều hướng (sidebar) che khuất thao tác ở một số màn hình quản trị | Major | Điều chỉnh bố cục và luồng điều hướng giao diện quản trị | Bộ kiểm thử UI quản trị và 2 ca quản trị tài chính chạy backend thật (`15/15` Core) đều pass | Closed |
| `BUG-02` | Bảng điều khiển quản trị gặp lỗi khi dữ liệu chuỗi thời gian bị rỗng | Major | Bổ sung kiểm tra phòng vệ cho dữ liệu chuỗi thời gian | 4 ca hồi quy trong `admin-dashboard-ui.spec.ts` pass trong bộ UI (`519/519`) | Closed |
| `INV-01` | Hiển thị lệch lịch sử điều chỉnh điểm trình độ người chơi | Minor | Đồng bộ dữ liệu truy vấn lịch sử điều chỉnh | Ca kiểm thử lịch sử trình độ trên backend thật (`15/15` Core) pass | Closed |
| `INV-02` | Tràn chiều ngang (horizontal overflow) tại màn hình đăng nhập ở độ rộng 320 px | Minor | Chỉnh sửa bố cục đáp ứng (responsive) cho màn hình hẹp | Ca kiểm thử responsive xác nhận `scrollWidth ≤ 320` trên toàn bộ kích thước kiểm tra | Closed |
| `TEST-04` | Hai tệp kiểm thử migration lệch thứ tự lược đồ mới sau khi hợp nhất tính năng | Major | Cập nhật điều kiện khẳng định khớp lược đồ cơ sở dữ liệu mới (commit `37d2fae`) | `15/15` ca migration pass; CI Run #32 trên `main` đạt `100%` | Closed |

### 6.5.3. Phân loại và kiểm soát cảnh báo thư viện phụ thuộc (SCA)

Bên cạnh lỗi ứng dụng, nhóm duy trì cơ chế quét tự động lỗ hổng thư viện phụ thuộc qua `scripts/check-security-audit.mjs` trên mỗi lượt chạy CI:

- **Các cảnh báo đã vá và đóng:** Qua hai đợt nâng cấp tương thích (`proxy-addr`, `body-parser`, `multer`, `zod`, `vite`, `vitest`, `qs`, `ip-address` ngày `28/11/2026`; `ws@8.23.2` và `react-router-dom@^7.18.7` ngày `12/12/2026`), nhóm đã bổ sung 4 ca kiểm thử hồi quy bảo mật trong `security-dependency-regression.test.ts` và loại bỏ toàn bộ cảnh báo mức Critical cũng như các cảnh báo High có bản vá tương thích.
- **Các cảnh báo phụ thuộc gián tiếp đang theo dõi có kiểm soát:**
  - *Mức Moderate (công cụ phát triển):* `drizzle-kit` kéo gián tiếp `esbuild@0.18.20` (`GHSA-67mh-4wv8-2f99`), chỉ sử dụng cục bộ khi chạy lệnh migration và không tồn tại trong môi trường runtime production.
  - *Mức Moderate (runtime):* `exceljs@4.4.0` kéo gián tiếp `uuid@8.3.2` (`GHSA-w5hq-g745-h8pq`), tuy nhiên nhánh gọi thực tế trong thư viện chỉ dùng `uuid.v4()` không truyền `buffer/offset`, nằm ngoài điều kiện kích hoạt lỗ hổng.
  - *Mức High (phụ thuộc gián tiếp đã chặn tĩnh trên CI):* `exceljs@4.4.0` kéo gián tiếp `unzipper <= 0.12.4` (`GHSA-2756-j7rr-9464`). SmashPro chỉ sử dụng ExcelJS cho thao tác **xuất tệp (write-only)** và xử lý tệp tải lên qua `yauzl@3.4.0` không giải nén ra hệ thống tệp. Kịch bản `scripts/check-security-audit.mjs` quét tĩnh mã nguồn trên mỗi lượt CI để chặn mọi lời gọi tới `unzipper` hoặc các phương thức đọc tệp nén của ExcelJS.

Tại thời điểm chốt phiên bản (`16/12/2026`), hệ thống SmashPro không còn lỗi ứng dụng nào ở mức **Blocker** hoặc **Critical** đang mở; toàn bộ các lỗi đã khắc phục đều có bài kiểm thử hồi quy xác nhận. Chi tiết danh mục ca kiểm thử, báo cáo độ phủ và nhật ký lỗi được lưu trữ tại Phụ lục F.

---

# CHƯƠNG 7. TRIỂN KHAI CI/CD VÀ VẬN HÀNH

Chương này trình bày kiến trúc pipeline tích hợp và triển khai liên tục (Continuous Integration / Continuous Deployment – CI/CD), số liệu vận hành thực tế trong kỳ, cơ chế quản lý thông tin bí mật, đánh phiên bản, khôi phục phiên bản cũ (rollback) và giám sát sau triển khai của nền tảng SmashPro [8], [9]. Toàn bộ hạ tầng triển khai được thiết kế đồng bộ với sơ đồ triển khai tại Mục 4.5, vận hành thực tế trên máy chủ ảo VPS iNET (Debian 12) tại địa chỉ `https://smashpro.cloud`.

---

## 7.1. PIPELINE CI/CD

Để tự động hóa quá trình kiểm định chất lượng mã nguồn và phát hành sản phẩm một cách nhất quán, nhóm thực hiện áp dụng mô hình cấu hình hạ tầng bằng mã nguồn (Pipeline-as-Code) trên nền tảng GitHub Actions tại tệp `.github/workflows/ci.yml` [8]. Pipeline được kích hoạt tự động trên mọi yêu cầu hợp nhất (`pull_request`), mọi lượt đẩy mã lên nhánh chính (`push`) và hỗ trợ kích hoạt thủ công (`workflow_dispatch`), kèm nhóm đồng thời (`concurrency`) để tự động hủy các lượt chạy cũ trên cùng nhánh khi có mã mới.

Kiến trúc pipeline gồm **7 chặng logic** kết hợp chạy song song nhằm rút ngắn thời gian phản hồi mà vẫn giữ đầy đủ các cổng kiểm định bảo mật, kiểm thử và độ phủ. Lưu ý rằng 4 nhánh kiểm thử backend (`backend-test 1/4` đến `4/4`) là cơ chế phân mảnh chạy song song của cùng một chặng kiểm thử, không tính thành các chặng nghiệp vụ riêng biệt. Luồng điều phối tổng thể của pipeline được minh họa tại Hình 7.1.

```mermaid
flowchart TD
    T["Trigger: Pull Request / Push lên main / Thủ công"] --> S1["1. security<br/>Gitleaks & SCA (npm audit)"]
    T --> S2["2. lint-and-build<br/>Lint BE/FE, Verify Migrations,<br/>Build & đóng gói release.tgz + SHA-256"]
    S2 --> S3["3. backend-test (4 shards song song)<br/>Vitest + PostgreSQL 16 + FFmpeg"]
    S3 --> S4["4. coverage-gate<br/>Gộp 4 shard & chặn độ phủ dòng >= 70%"]
    S1 --> S5["5. docker-package<br/>Multi-stage Dockerfile -> GHCR (main)"]
    S2 --> S5
    S4 --> S5
    S5 -->|"Chỉ khi push lên main"| S6["6. deploy (VPS iNET)<br/>Xác thực SHA-256, Backup, Migrate,<br/>Atomic Symlink & /health/ready"]
    S1 -.->|"if: always()"| S7["7. notify-discord<br/>Gửi trạng thái & thời lượng chạy"]
    S2 -.-> S7
    S4 -.-> S7
    S5 -.-> S7
    S6 -.-> S7
```

**Hình 7.1. Các chặng của pipeline CI/CD của hệ thống SmashPro**

Vai trò, công cụ và điều kiện vượt qua của từng chặng trong pipeline được tổng hợp chi tiết tại Bảng 7.1.

**Bảng 7.1. Chi tiết các chặng của pipeline CI/CD**

| STT | Chặng | Công cụ / Kịch bản thực thi | Điều kiện qua chặng |
| :---: | --- | --- | --- |
| 1 | Quét bảo mật và phụ thuộc (`security`) | Gitleaks, `scripts/check-security-audit.mjs` (`npm audit`) | Không lộ khóa bí mật trong lịch sử Git; không có lỗ hổng mức Critical hoặc High chưa được phân loại kiểm soát |
| 2 | Kiểm tra tĩnh và biên dịch (`lint-and-build`) | `bash -n`, Oxlint, TypeScript (`tsc`), `verify:migrations`, kiểm tra hệ thống thiết kế frontend, Vite | 0 lỗi cú pháp kịch bản vận hành, 0 lỗi lint và biên dịch; đóng gói thành công `release.tgz` kèm mã băm `SHA-256` |
| 3 | Kiểm thử tự động backend (`backend-test`) | Vitest `5.1.2` (4 shard song song), PostgreSQL `16-alpine`, FFmpeg | 100% bài kiểm thử trên cả 4 shard đạt trạng thái pass; xuất đủ 4 bản đồ độ phủ V8 |
| 4 | Cổng độ phủ mã nguồn (`coverage-gate`) | `backend/scripts/merge-coverage.mjs` (`@vitest/istanbul-lib-coverage`) | Gộp thành công 4 shard; độ phủ dòng lệnh các mô-đun cốt lõi đạt `≥ 70%` |
| 5 | Đóng gói container (`docker-package`) | Docker Buildx, Multi-stage `Dockerfile`, GitHub Container Registry (`ghcr.io`) | Xây dựng thành công ảnh sản phẩm (`USER node`, tích hợp `HEALTHCHECK`); đẩy ảnh lên `ghcr.io` khi phát hành từ `main` |
| 6 | Triển khai tự động (`deploy`) | GitHub Actions, SSH/SCP, `scripts/server/deploy.sh`, Nginx, systemd | Xác thực khớp `SHA-256`; sao lưu, chạy migration và tráo symlink thành công; `GET /health/ready` trả về `HTTP 200` |
| 7 | Thông báo vận hành (`notify`) | `scripts/send-discord-alert.mjs`, Discord Webhook | Luôn thực thi (`if: always()`) để gửi trạng thái thành công/thất bại kèm tổng thời lượng pipeline |

Thiết kế tách riêng chặng đóng gói `release.tgz` một lần ở chặng 2 và dùng lại gói đã xác thực `SHA-256` ở chặng 6 giúp loại bỏ rủi ro biên dịch lại trên máy chủ production vốn có cấu hình nhỏ (VPS 2 GB RAM), đồng thời bảo đảm tính bất biến của gói phát hành [9].

---

## 7.2. SỐ LIỆU VẬN HÀNH PIPELINE

Nhóm thực hiện tổng hợp lịch sử vận hành pipeline `.github/workflows/ci.yml` từ GitHub API trong giai đoạn từ ngày `23/11/2026` đến ngày `16/12/2026` (gồm Run #1 đến Run #50). Trong toàn kỳ có **46 lượt chạy hoàn tất** (41 lượt thành công, 5 lượt thất bại; không tính 4 lượt bị hủy sớm bởi cơ chế concurrency khi cập nhật mã mới trên cùng Pull Request). Bảng 7.2 tổng hợp các chỉ số vận hành trên toàn kỳ và trong giai đoạn sau khi nâng cấp pipeline lên 7 chặng.

**Bảng 7.2. Số liệu vận hành pipeline CI/CD (giai đoạn 23/11/2026 – 16/12/2026)**

| Chỉ số vận hành | Toàn kỳ (Run #1 – #50) | Giai đoạn sau nâng cấp (Run #25 – #50, 13/12 – 16/12/2026) |
| --- | --- | --- |
| Tỷ lệ build thành công | **89,13%** (41/46 lượt) | **91,67%** (22/24 lượt) |
| Số lần đẩy lên nhánh chính (`push main`) thành công | **10 lượt** (`23/11` – `16/12`) | 5 lượt (`#32, #38, #42, #44, #50`) |
| Số lượt triển khai tự động lên VPS thành công | **9/9 lượt** (từ Run #13) | 5/5 lượt |
| Số bản ghi triển khai môi trường `production` (GitHub Deployment) | **8 lượt** (từ khi gắn môi trường ngày `01/12/2026`) | 5 lượt (`#32, #38, #42, #44, #50`) |
| Thời gian từ commit đến khi lên production | Trung bình trước phân mảnh: `27,1 phút` (cao nhất `31,1 phút`) | **12,7 phút** tại Run #50 (trung vị 5 lượt sau phân mảnh: **13,5 phút**) |

Từ số liệu tại Bảng 7.2 có thể nhận thấy hai điểm chính:

1. **Thời gian phát hành giảm rõ rệt sau khi phân mảnh kiểm thử:** Sau khi chia bộ kiểm thử backend sang 4 nhánh chạy song song và loại bỏ thao tác biên dịch dư thừa trên máy chủ, tổng thời gian từ lúc đẩy mã lên nhánh `main` tới khi hoàn tất triển khai lên `https://smashpro.cloud` giảm từ trung bình `27,1 phút` xuống còn `11,9` – `16,5 phút` (trung vị **13,5 phút**, lượt gần nhất Run #50 mất **12,7 phút**). Trong 10 lượt đẩy mã lên nhánh chính, 9 lượt có chặng triển khai và cả 9 lượt đều triển khai thành công; 8 lượt trong số đó được ghi nhận thành bản ghi GitHub Deployment `production` (lượt Run #13 chạy trước khi nhóm gắn môi trường `production` cho chặng triển khai).
2. **Các lượt thất bại đều bị chặn trước khi tới production:** Toàn kỳ có 5 lượt thất bại, tỷ lệ build thành công đạt **89,13%**. Ba lượt Run #14, #18 và #22 dừng ở bước kiểm thử đơn vị/tích hợp; lượt Run #25 là lần chạy đầu tiên của pipeline 7 chặng, thất bại ở hai phân mảnh kiểm thử 3/4 và 4/4 và được khắc phục ngay ở Run #26; lượt Run #46 bị Gitleaks chặn do phát hiện một mã định danh tệp Figma trong tài liệu, nhóm xử lý bằng commit `058e6c9` và lượt Run #48 chạy lại thành công. Không có lượt thất bại nào làm thay đổi phiên bản đang chạy trên production. Tính từ Run #25, tỷ lệ build thành công đạt **91,67%** (22/24 lượt).

Chi tiết 10 lượt đẩy thành công lên nhánh chính `main` trong kỳ được liệt kê tại Bảng 7.3 (lịch sử chi tiết toàn bộ 50 lượt chạy được lưu tại Phụ lục G).

**Bảng 7.3. Danh sách các lượt đẩy lên nhánh chính và triển khai tự động**

| STT | Lượt chạy | Ngày | Commit SHA | Thời lượng | Ghi nhận triển khai | Trạng thái |
| :---: | :---: | :---: | :---: | :---: | --- | :---: |
| 1 | Run #6 | 23/11/2026 | `5bc2207` | 12,1 phút | Giai đoạn chỉ chạy kiểm định CI (chưa gắn CD) | Thành công |
| 2 | Run #13 | 29/11/2026 | `3bca5e0` | 28,2 phút | Triển khai trước khi bật bản ghi môi trường `production` | Thành công |
| 3 | Run #17 | 01/12/2026 | `7e69a81` | 31,1 phút | GitHub Deployment `#8199107534` (`production`) | Thành công |
| 4 | Run #20 | 03/12/2026 | `490fdb9` | 19,9 phút | GitHub Deployment `#8257831393` (`production`) | Thành công |
| 5 | Run #24 | 06/12/2026 | `1867700` | 29,0 phút | GitHub Deployment `#8327130388` (`production`) | Thành công |
| 6 | Run #32 | 13/12/2026 | `c06f1a6` | 11,9 phút | GitHub Deployment `#8508909181` (`production`) | Thành công |
| 7 | Run #38 | 13/12/2026 | `77a4b20` | 13,5 phút | GitHub Deployment `#8511107278` (`production`) | Thành công |
| 8 | Run #42 | 13/12/2026 | `e5d43b4` | 16,5 phút | GitHub Deployment `#8511724090` (`production`) | Thành công |
| 9 | Run #44 | 13/12/2026 | `0d59931` | 14,8 phút | GitHub Deployment `#8512115660` (`production`) | Thành công |
| 10 | Run #50 | 16/12/2026 | `2db39a2` | **12,7 phút** | GitHub Deployment `#8593325034` (`production`) | Thành công |

Hình 7.2 minh họa lượt chạy Run #50 trên GitHub Actions: toàn bộ 7 chặng, gồm 4 phân mảnh kiểm thử backend và chặng triển khai lên VPS, hoàn tất thành công trong 12 phút 41 giây.

![Lượt chạy Run #50 trên GitHub Actions](images/chuong-7/hinh-7-02-github-actions.png)

**Hình 7.2. Lượt chạy Run #50 trên GitHub Actions hoàn tất 7 chặng trong 12 phút 41 giây**

---

## 7.3. QUẢN LÝ SECRET, PHIÊN BẢN VÀ ROLLBACK

Hoạt động vận hành trên môi trường production tuân thủ nguyên tắc tách biệt hoàn toàn cấu hình nhạy cảm khỏi mã nguồn, ghi nhận dấu vết phiên bản rõ ràng và bảo đảm khả năng khôi phục nhanh khi phát sinh sự cố [9].

### 7.3.1. Quản lý thông tin bí mật (Secret)

- **Trên nền tảng CI/CD:** Toàn bộ khóa SSH triển khai, địa chỉ máy chủ và đường dẫn webhook cảnh báo được lưu trữ trong **GitHub Actions Secrets** (`DEPLOY_*`, `DISCORD_WEBHOOK_URL`) và chỉ được nạp vào bộ nhớ tại đúng bước thực thi cần dùng; các tham số công khai phía trình duyệt (như `VITE_SUPPORT_CONTACT`) tách riêng sang **Actions Variables**.
- **Trên máy chủ VPS:** Tệp cấu hình môi trường vận hành `/srv/smashpro/shared/backend.env` nằm ngoài thư mục mã nguồn phát hành, phân quyền chỉ cho phép tài khoản vận hành đọc/ghi (`0600`) và được gắn vào từng bản phát hành mới thông qua liên kết tượng trưng khi triển khai.
- **Kiểm soát rò rỉ trong mã nguồn:** Chặng `security` chạy Gitleaks quét toàn bộ lịch sử commit trên mỗi lượt chạy CI, bảo đảm không có khóa API, mật khẩu cơ sở dữ liệu hay tệp `.env` thật bị đưa vào kho mã nguồn.

### 7.3.2. Đóng gói container và quản lý phiên bản

Hệ thống cung cấp đồng thời hai hình thức đóng gói phục vụ vận hành và chuyển giao:

- **Đóng gói Docker đa tầng (`Dockerfile`):** Chia làm 3 tầng trên nền `node:22-bookworm-slim` (tầng biên dịch backend kèm tệp SQL migration, tầng biên dịch giao diện Vite SPA, và tầng chạy thật chỉ cài đặt phụ thuộc production, bổ sung `ffmpeg` phục vụ xử lý video tải lên, chạy bằng người dùng không đặc quyền `USER node` và tích hợp `HEALTHCHECK` kiểm tra `/health/ready`). Trên nhánh `main`, ảnh container được tự động đẩy lên GitHub Container Registry (`ghcr.io`).
- **Đánh dấu phiên bản:** Mỗi bản phát hành ghi nhãn định danh phiên bản vào tệp `/srv/smashpro/REVISION` (và biến môi trường `APP_VERSION` trong Docker), đồng thời phản hồi trực tiếp qua trường `version` của endpoint `/health/ready` (ví dụ: `sha-2db39a2 (2db39a2e25dc9fdf5db9cb4a84fba8690fc950a8)`).

### 7.3.3. Triển khai nguyên tử và cơ chế Rollback

Kịch bản `scripts/server/deploy.sh` trên VPS iNET bảo đảm quá trình cập nhật an toàn trên hạ tầng ổ cứng 20 GB thông qua các bước tuần tự:

1. **Khóa triển khai và kiểm tra dung lượng đĩa:** Dùng khóa `flock` (`/srv/smashpro/deploy.lock`) ngăn hai tiến trình triển khai hoặc khôi phục chạy chồng lên nhau; kiểm tra dung lượng trống phân vùng `/srv` (tự động dọn bản cũ nếu dưới `1.536 MiB` và dừng triển khai nếu dưới `512 MiB`).
2. **Giải nén, cài đặt và kiểm tra toàn vẹn trước khi dừng dịch vụ:** Toàn bộ bước giải nén gói `release.tgz`, gắn liên kết tượng trưng tới `.env` và thư mục `uploads`, cài đặt gói production (`npm ci --omit=dev`) và kiểm tra khớp `REVISION` đều hoàn tất trước khi dịch vụ tạm dừng, giúp rút ngắn tối đa thời gian gián đoạn.
3. **Sao lưu tự động và cập nhật cơ sở dữ liệu:** Dịch vụ `smashpro` tạm dừng trong thời gian ngắn để chạy kịch bản sao lưu cơ sở dữ liệu và tệp phương tiện (`smashpro-backup`), tiếp theo chạy migration (`node dist/db/migrate.js`).
4. **Chuyển đổi liên kết tượng trưng nguyên tử và dọn bản cũ:** Lưu đường dẫn bản đang chạy vào `/srv/smashpro/PREVIOUS_RELEASE`, hoán đổi liên kết tượng trưng `/srv/smashpro/current` bằng lệnh `mv -Tf` (thao tác nguyên tử trên cùng hệ thống tệp), khởi động lại dịch vụ và chờ `/health/ready` xác nhận đúng phiên bản mới. Hệ thống tự động giữ lại `5` bản phát hành gần nhất (`KEEP_RELEASES=5`).

Khi phiên bản mới phát sinh lỗi trong điều kiện lược đồ cơ sở dữ liệu tương thích, quản trị viên có thể khôi phục về bản ổn định trước đó bằng một lệnh duy nhất qua `scripts/server/rollback.sh` (tự động đọc `PREVIOUS_RELEASE`, kiểm tra tính hợp lệ thư mục, hoán đổi lại symlink `/srv/smashpro/current`, khởi động lại dịch vụ và kiểm tra `/health/ready`). Trong trường hợp lỗi xảy ra ngay khi đang chạy migration, hệ thống chủ động giữ dịch vụ ở trạng thái dừng để tránh ghi dữ liệu sai lệch và cho phép phục hồi từ bản sao lưu vừa tạo ngay trước đó.

---

## 7.4. GIÁM SÁT SAU TRIỂN KHAI

Cơ chế giám sát sau triển khai của SmashPro được tổ chức thành bốn lớp bổ trợ nhau: kiểm tra sức khỏe dịch vụ, thông báo kết quả triển khai qua Discord, thu thập nhật ký tập trung và giám sát uptime từ bên ngoài kèm trang trạng thái công khai.

### 7.4.1. Endpoint kiểm tra sức khỏe (Liveness và Deep Readiness)

Hệ thống cài đặt hai endpoint kiểm tra sức khỏe tại `backend/src/routes/health/healthRoutes.ts` và cấu hình Nginx (`scripts/server/nginx-smashpro.conf`) chuyển tiếp trực tiếp tới máy chủ Node.js:

- **`GET /health` (Liveness):** Xác nhận tiến trình HTTP vẫn đang hoạt động, trả về `HTTP 200` kèm thông điệp trạng thái.
- **`GET /health/ready` (Deep Readiness):** Gắn tiêu đề `Cache-Control: no-store` để tránh lưu đệm, thực thi truy vấn `SELECT 1` vào kết nối PostgreSQL với giới hạn thời gian `2.000 ms`, trả về trạng thái `ready`, mã phiên bản đang chạy (`version`), thời gian hoạt động (`uptimeSeconds`) và độ trễ cơ sở dữ liệu (`latencyMs`). Khi cơ sở dữ liệu mất kết nối hoặc quá thời gian chờ, hệ thống ghi log lỗi nội bộ và trả về `HTTP 503` (`status: degraded`) mà không làm lộ chuỗi kết nối hay thông tin nhạy cảm. Kết quả kiểm chứng trực tiếp trên `https://smashpro.cloud/health/ready` trả về `HTTP 200 OK` cùng độ trễ kết nối PostgreSQL ở mức `1 ms` và mã phiên bản phát hành tương ứng (Hình 7.3).

![Kết quả kiểm tra /health/ready](images/chuong-7/hinh-7-03-health-ready.png)

**Hình 7.3. Kết quả kiểm tra /health/ready trên môi trường production**

### 7.4.2. Thông báo kết quả triển khai qua Discord

Chặng `notify` gọi kịch bản `scripts/send-discord-alert.mjs` gửi thẻ thông báo có cấu trúc tới kênh Discord của nhóm cho mọi lượt chạy pipeline, kể cả khi lượt chạy thất bại (`if: always()`). Mỗi thẻ gồm tên nhánh, mã commit, kết quả từng chặng, đường dẫn tới nhật ký chạy và tổng thời lượng thực thi, giúp các thành viên nắm được kết quả triển khai mà không cần mở GitHub Actions. Hình 7.4 minh họa một thẻ thông báo triển khai thành công.

![Thẻ thông báo triển khai trên Discord](images/chuong-7/hinh-7-04-discord.png)

**Hình 7.4. Thẻ thông báo triển khai production thành công trên Discord**

### 7.4.3. Thu thập nhật ký tập trung

Backend xuất nhật ký dạng JSON qua dịch vụ hệ thống `systemd/journald`. Để xem và tìm kiếm nhật ký mà không cần đăng nhập máy chủ, nhóm triển khai tác nhân thu thập log Vector chạy thành dịch vụ riêng `smashpro-vector` trên VPS. Vector đọc nhật ký của `smashpro.service` và tệp `/var/log/nginx/error.log`, tách các trường JSON (`level`, `msg`…), gắn nhãn dịch vụ và môi trường, sau đó gom thành lô, nén `gzip` và gửi qua HTTPS về nguồn `smashpro-production` trên nền tảng Better Stack Telemetry.

Cấu hình được lựa chọn phù hợp với máy chủ chỉ có `2 GB` RAM: Vector chạy bằng tài khoản không đặc quyền, mức tiêu thụ đo thực tế khoảng `40 MB` RAM và được giới hạn cứng `256 MB` bằng `MemoryMax` của systemd để không ảnh hưởng tới ứng dụng chính. Vector lưu vị trí đã đọc (checkpoint) trong thư mục dữ liệu riêng, nên khi dịch vụ hoặc máy chủ khởi động lại sẽ đọc tiếp từ vị trí cũ, không mất và không gửi trùng nhật ký. Dịch vụ này được tách biệt hoàn toàn với tác nhân giám sát mặc định do nhà cung cấp VPS cài sẵn (cấu hình, thư mục dữ liệu và tiến trình riêng), nên việc cập nhật một bên không làm gián đoạn bên còn lại.

Màn hình Live tail của Better Stack cho phép theo dõi nhật ký theo thời gian thực và lọc theo dịch vụ hoặc mức độ (Hình 7.5). Ngay sau khi kích hoạt, nhóm đã phát hiện qua Live tail cảnh báo `Missing system config; using default` từ backend, cho biết một số cấu hình nghiệp vụ chưa được khai báo trong cơ sở dữ liệu và hệ thống đang dùng giá trị mặc định; trước đây cảnh báo này chỉ xem được khi đăng nhập trực tiếp vào máy chủ.

![Màn hình Live tail trên Better Stack](images/chuong-7/hinh-7-05-live-tail.png)

**Hình 7.5. Nhật ký backend SmashPro trên màn hình Live tail của Better Stack**

### 7.4.4. Giám sát uptime và trang trạng thái công khai

Lớp giám sát cuối cùng kiểm tra hệ thống từ bên ngoài bằng dịch vụ Better Stack Uptime. Bộ giám sát gửi yêu cầu tới `https://smashpro.cloud/health/ready` mỗi `3 phút`; yêu cầu bị coi là lỗi khi phản hồi khác `HTTP 2xx`, quá thời gian chờ hoặc chứng chỉ SSL không hợp lệ. Khi lỗi kéo dài quá thời gian xác nhận `2 phút`, hệ thống tạo sự cố (incident) và gửi thư điện tử cảnh báo tới nhóm; khi dịch vụ ổn định trở lại liên tục `3 phút`, sự cố được tự động đóng. Thời gian xác nhận `2 phút` được chọn vì kịch bản `deploy.sh` dừng dịch vụ trong thời gian ngắn ở mỗi lượt triển khai, nhờ đó các lượt triển khai bình thường không sinh cảnh báo giả.

Kết quả giám sát được công bố trên trang trạng thái công khai `https://smashpro.betteruptime.com` (Hình 7.6), hiển thị tình trạng hoạt động hiện tại và lịch sử uptime của thành phần *Website & API*. Người dùng và giảng viên có thể kiểm tra tình trạng hệ thống tại đây mà không cần tài khoản.

![Trang trạng thái công khai SmashPro](images/chuong-7/hinh-7-06-status-page.png)

**Hình 7.6. Trang trạng thái công khai của SmashPro**

---

# CHƯƠNG 8. THỰC NGHIỆM VỚI NGƯỜI DÙNG VÀ CẢI TIẾN

Chương này trình bày thiết kế thực nghiệm trên người dùng thực tế, kết quả khảo sát vòng đầu, các cải tiến sản phẩm được triển khai dựa trên phản hồi người dùng và kết quả đo lại so sánh định lượng trước – sau. Toàn bộ dữ liệu phản hồi đã ẩn danh và bảng tổng hợp chi tiết hai vòng thực nghiệm được lưu trữ tại Phụ lục H.

---

## 8.1. THIẾT KẾ THỰC NGHIỆM

Hoạt động thực nghiệm nhằm đánh giá trực tiếp khả năng hoàn thành các nghiệp vụ cốt lõi, cảm nhận về mức độ dễ sử dụng và mức độ hài lòng của người dùng thật đối với nền tảng SmashPro, từ đó làm cơ sở cho một vòng cải tiến có kiểm chứng lại. Đối tượng tham gia bao gồm người chơi cầu lông phong trào, người trực tiếp quản lý sân và người có kinh nghiệm tổ chức giải đấu.

### 8.1.1. Kịch bản tác vụ thực nghiệm

Nhóm thực hiện xây dựng bộ **10 kịch bản tác vụ** (`T01` đến `T10`) bao quát toàn bộ các luồng nghiệp vụ trọng tâm của Người chơi, Chủ sân và Người tổ chức giải đấu. Nội dung và tiêu chí hoàn thành của từng tác vụ được trình bày tại Bảng 8.1.

**Bảng 8.1. Danh sách 10 kịch bản tác vụ thực nghiệm trên hệ thống SmashPro**

| Mã | Kịch bản tác vụ | Tiêu chí hoàn thành |
| :---: | --- | --- |
| `T01` | Tìm sân theo khu vực, ngày và khung giờ | Xác định đúng cơ sở sân, khung giờ trống và mức giá |
| `T02` | Đặt sân và kiểm tra xác nhận | Đúng sân/giờ, trạng thái thanh toán và bản ghi lịch sử đặt sân |
| `T03` | Tìm kèo và xin tham gia | Gửi yêu cầu đúng buổi chơi và quan sát được trạng thái đã gửi |
| `T04` | Tạo kèo, xử lý ứng viên và chốt danh sách | Lưu đúng thông tin, quản lý danh sách, hiểu rõ phí và cách thu |
| `T05` | Gửi tin nhắn và tìm lại nội dung trao đổi | Người nhận thấy đúng tin nhắn, người gửi tra cứu lại được hội thoại |
| `T06` | Tìm giải đấu và đăng ký tham gia | Tạo bản ghi đăng ký đúng giải và đúng hạng mục thi đấu |
| `T07` | Xem lịch thi đấu, sơ đồ nhánh và kết quả giải | Tra cứu chính xác trận đấu, khung giờ và tỷ số |
| `T08` | Tạo giải đấu, sinh sơ đồ và xếp lịch | Lưu cấu hình giải, sinh nhánh đấu và xếp lịch hợp lệ |
| `T09` | Cập nhật giá hoặc lịch sân quản lý (Chủ sân) | Lưu đúng thay đổi giá/lịch và kiểm tra lại được hiển thị |
| `T10` | Tra cứu lượt đặt hoặc doanh thu (Chủ sân) | Tìm đúng bản ghi đặt sân và số liệu theo khoảng thời gian |

### 8.1.2. Phương pháp thu thập và các chỉ số đo lường

Người tham gia trực tiếp thao tác trên hệ thống theo các tác vụ phù hợp với vai trò của mình, sau đó tự điền phiếu khảo sát trên Google Forms mà không có sự gợi ý đáp án. Phiếu khảo sát gồm bốn phần: bối cảnh sử dụng (vai trò, thiết bị, chức năng đã thao tác), kết quả từng tác vụ theo bốn mức (**hoàn thành độc lập**, **hoàn thành có hỗ trợ**, **không hoàn thành** và **không được giao**), thang đo mức độ khả dụng hệ thống **SUS** (System Usability Scale – 10 câu hỏi tiêu chuẩn theo thang 1–5) [5], cùng câu hỏi mức độ hài lòng tổng thể (**CSAT**) và nhận xét định tính.

Bốn chỉ số định lượng chính được xác định trước khi tiến hành đo:

- **Tỷ lệ hoàn thành tác vụ độc lập** (chỉ số chính, mục tiêu `≥ 90%`): bằng số lượt hoàn thành không cần hỗ trợ chia cho tổng số lượt tác vụ thực giao (bao gồm độc lập, có hỗ trợ và không hoàn thành; loại trừ các lượt *"không được giao"*).
- **Tỷ lệ hoàn thành tính cả hỗ trợ** (chỉ số bổ sung): bằng tổng số lượt hoàn thành độc lập và có hỗ trợ chia cho tổng số lượt tác vụ thực giao, được báo cáo tách biệt khỏi tỷ lệ hoàn thành độc lập.
- **Điểm SUS trung bình** (thang 0–100, mục tiêu `≥ 80` điểm) [5]: với mỗi phiếu hợp lệ, điểm SUS được tính theo công thức chuẩn:

$$\text{SUS} = 2,5 \times \left[\sum_{i \in \{1,3,5,7,9\}} (s_i - 1) + \sum_{j \in \{2,4,6,8,10\}} (5 - s_j)\right]$$

- **Tỷ lệ hài lòng CSAT** (chỉ số bổ sung): tỷ lệ người tham gia đánh giá mức `4` hoặc `5` trên thang 5 điểm cho mức độ hài lòng chung, báo cáo độc lập và không quy đổi sang điểm SUS.

---

## 8.2. KẾT QUẢ VÒNG 1 VÀ CÁC CẢI TIẾN

Ở vòng thực nghiệm đầu tiên (trước cải tiến), nhóm thu thập được **14 phiếu hợp lệ** với **140 lượt tác vụ thực giao**. Kết quả cho thấy điểm SUS trung bình đạt **62,14 / 100**; tỷ lệ hoàn thành tác vụ tính cả hỗ trợ đạt **91,43%** (128/140 lượt), nhưng tỷ lệ hoàn thành độc lập mới dừng ở **47,86%** (67/140 lượt); chỉ số hài lòng CSAT đạt **92,86%** (13/14 phiếu).

Phân tích phản hồi định tính ở vòng 1 chỉ ra sáu nhóm vướng mắc trải nghiệm chính: quy trình đăng ký còn nhiều bước và yêu cầu tạo mã PIN sớm; người chơi khó quan sát nhanh số dư ví; biểu mẫu tạo kèo, chọn địa điểm và thông tin chia phí chưa trực quan; khó tìm lại lịch đặt sân hoặc kèo đã tham gia; chủ sân cần thêm tính năng đặt sân hộ khách vãng lai trực tiếp trên lịch; và thao tác gửi hình ảnh/video cùng bố cục đặt sân nhanh trên điện thoại còn bất tiện.

Từ ngày `09/12/2026` đến ngày `13/12/2026`, nhóm đã triển khai đợt cải tiến trực tiếp vào mã nguồn sản phẩm để giải quyết toàn bộ sáu nhóm phản hồi trên. Các thay đổi về hạ tầng CI/CD hay cảnh báo vận hành không được tính vào danh mục cải tiến trải nghiệm người dùng. Bảng 8.2 tổng hợp ánh xạ từ phản hồi người dùng sang các cải tiến thực tế và mã commit tương ứng trong kho mã nguồn.

**Bảng 8.2. Tổng hợp các cải tiến sản phẩm triển khai từ phản hồi vòng 1**

| Phản hồi / khó khăn ghi nhận | Cải tiến triển khai trong mã nguồn | Mã commit và ngày |
| --- | --- | --- |
| Đăng ký nhiều bước, yêu cầu PIN quá sớm; khó theo dõi số dư ví | Chuyển bước thiết lập PIN sang thời điểm thêm tài khoản ngân hàng đầu tiên; hiển thị trực tiếp số dư ví trên thanh điều hướng | `e4c2df4` (`09/12/2026`) |
| Chủ sân cần đặt lịch trực tiếp cho khách tại quầy | Bổ sung chức năng đặt sân hộ khách có tài khoản hoặc khách vãng lai, chọn trực tiếp khung giờ trên lịch sân | `e4c2df4` (`09/12/2026`) |
| Biểu mẫu tạo/tìm kèo và cơ chế thu phí chưa thuận tiện | Thiết kế lại luồng khám phá/tạo kèo, quản lý ứng viên và vòng đời phí; bổ sung xác nhận đồng ý phí, rút gọn nhập địa điểm và chọn lịch đặt sân liên kết | `70b5258`, `e5d1d2c` (`11/12/2026`); `24b1cca`, `a10f37c` (`12/12/2026`) |
| Khó tra cứu lại lịch đặt sân, kèo cá nhân và mời người chơi | Bổ sung tìm kiếm, lọc theo ngày/trạng thái/vai trò; đồng bộ giờ–địa điểm với đơn đặt sân và cải thiện hộp thoại mời | `b391e11` (`12/12/2026`) |
| Nhu cầu quản lý bài viết cá nhân và chia sẻ video | Bổ sung trang *Bài viết của tôi*, hỗ trợ đăng video trong bài viết, tin nhắn và tìm kèo; thống nhất bộ chọn ảnh/video | `9ac2bed`, `29fdc07`, `a10f37c` (`12/12/2026`) |
| Thao tác trên điện thoại và hội thoại media chưa mượt | Tối ưu bố cục đặt sân nhanh trên màn hình nhỏ; thêm nút gửi media một chạm, hộp xem ảnh, trạng thái tải và hiển thị video dọc | `760ddbd`, `af0d629`, `53ab5ac` (`13/12/2026`) |

Toàn bộ các cải tiến tại Bảng 8.2 đều đã được kiểm thử hồi quy và phát hành lên môi trường production trước khi tiến hành khảo sát vòng 2.

---

## 8.3. KẾT QUẢ ĐO LẠI VÀ SO SÁNH TRƯỚC – SAU

Sau khi triển khai đợt cải tiến lên hệ thống thật, nhóm tiến hành khảo sát vòng 2 bằng cùng bộ câu hỏi chuẩn và thu được **11 phiếu hợp lệ** với **91 lượt tác vụ thực giao** (gồm 39 lượt độc lập, 39 lượt có hỗ trợ và 13 lượt không hoàn thành; đã loại 19 lượt *"không được giao"* khỏi mẫu số). Bảng 8.3 trình bày đối chiếu định lượng giữa hai vòng thực nghiệm.

**Bảng 8.3. So sánh kết quả thực nghiệm người dùng trước và sau cải tiến**

| Chỉ số đánh giá | Vòng 1 — Trước cải tiến (14 phiếu) | Vòng 2 — Sau cải tiến (11 phiếu) | Chênh lệch |
| --- | ---: | ---: | ---: |
| Điểm SUS trung bình (thang 100) | 62,14 | **78,18** | **+16,04 điểm** |
| Tỷ lệ hoàn thành tác vụ độc lập | 47,86% (67/140) | **42,86%** (39/91) | −5,00 điểm phần trăm |
| Tỷ lệ hoàn thành tác vụ tính cả hỗ trợ | 91,43% (128/140) | **85,71%** (78/91) | −5,71 điểm phần trăm |
| Tỷ lệ hài lòng tổng thể (CSAT) | 92,86% (13/14) | **72,73%** (8/11) | −20,13 điểm phần trăm |

Từ số liệu tại Bảng 8.3, nhóm rút ra các nhận định khách quan như sau:

1. **Cảm nhận về tính dễ sử dụng (SUS) cải thiện rõ rệt:** Điểm SUS trung bình tăng mạnh **+16,04 điểm** (từ `62,14` lên `78,18`, tiệm cận sát ngưỡng mục tiêu `80` điểm), phản ánh các cải tiến về giao diện tìm kèo, hiển thị số dư ví, bộ lọc và thao tác trên điện thoại đã giúp người dùng đánh giá hệ thống mạch lạc và thân thiện hơn rõ rệt.
2. **Tỷ lệ hoàn thành tác vụ và CSAT giảm nhẹ, chưa đạt mục tiêu:** Tỷ lệ hoàn thành độc lập đạt `42,86%` (giảm `5,00` điểm phần trăm so với vòng 1, chưa đạt mục tiêu `≥ 90%`), tỷ lệ hoàn thành tính cả hỗ trợ đạt `85,71%` (giảm `5,71` điểm phần trăm) và CSAT đạt `72,73%` (giảm `20,13` điểm phần trăm). Điều này cho thấy dù giao diện dễ hiểu hơn, các luồng nghiệp vụ nhiều bước như tạo kèo kèm xác nhận phí, tạo giải đấu hoặc thao tác quản lý sân vẫn cần hướng dẫn trực quan ngay trong màn hình (onboarding/tooltip) để người dùng mới tự hoàn thành không cần hỗ trợ.
3. **Giới hạn của phép so sánh:** Cỡ mẫu hai vòng còn nhỏ (14 phiếu trước và 11 phiếu sau) và chưa bảo đảm đo ghép cặp trên cùng một tập người tham gia với cùng điều kiện thiết bị; ở vòng 2 có 19 lượt tác vụ không được giao theo vai trò. Do đó, kết quả chủ yếu khẳng định xu hướng cải thiện cảm nhận SUS trong nhóm mẫu khảo sát, chưa đủ cơ sở để kết luận toàn bộ các chỉ số đều tăng đồng đều. Các hạn chế này được sử dụng làm cơ sở đề xuất các hướng cải tiến tiếp theo cho hệ thống.

---

# CHƯƠNG 9. KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN

Chương này tổng kết các kết quả đạt được của đề tài đối chiếu trực tiếp với các mục tiêu và chỉ số KPI đã đặt ra tại Chương 1, nêu rõ đóng góp của nhóm thực hiện, nhìn nhận thẳng thắn các hạn chế còn tồn tại và đề xuất hướng phát triển tiếp theo cho nền tảng SmashPro.

---

## 9.1. KẾT QUẢ ĐẠT ĐƯỢC

Nhóm thực hiện đã hoàn thành xây dựng và triển khai nền tảng web **SmashPro** trên kiến trúc PERN (PostgreSQL, Express.js, React, Node.js) cùng TypeScript, vận hành thực tế tại địa chỉ `https://smashpro.cloud` (phiên bản chốt ngày `16/12/2026`, commit `2db39a2`). Hệ thống phục vụ đầy đủ ba vai trò **Người chơi (Player)**, **Chủ sân (Court Owner)** và **Quản trị viên (Admin)** (cùng quyền ngữ cảnh **Người tổ chức giải đấu** của Người chơi trong giải do mình tạo).

Bảng 9.1 đối chiếu kết quả kiểm chứng thực tế của hệ thống với 6 KPI nghiệp vụ đã xác định tại Mục 1.5.

**Bảng 9.1. Kết quả đạt được so với các KPI nghiệp vụ đã đề ra**

| Mã | KPI | Mục tiêu | Kết quả đạt được | Trạng thái |
| :---: | --- | --- | --- | :---: |
| `KPI-01` | Hồ sơ người chơi | Tính đúng điểm 0–100 và bậc trình độ; hoàn tất khảo sát và xem hồ sơ công khai | Hoàn thành khảo sát 6 nhóm tiêu chí tính điểm 0–100 và gán 7 bậc trình độ; hồ sơ công khai hiển thị đúng quyền; công thức tính điểm được kiểm thử đơn vị tự động (`skill-survey-engine.test.ts`) | Đạt |
| `KPI-02` | Bảng tin cộng đồng | Luồng đăng/sửa/xóa bài, lọc, phân trang không trùng bài, tương tác hoạt động; có kiểm thử giao diện | Hoàn thành bảng tin cộng đồng, trang *Bài viết của tôi*, lọc, phân trang, cảm xúc, bình luận và đính kèm ảnh/video; có kiểm thử tích hợp và kiểm thử giao diện Playwright | Đạt |
| `KPI-03` | Tìm kèo và quản lý người tham gia | Không tham gia hai kèo trùng giờ; số chỗ và trạng thái đúng; có kiểm thử luồng lỗi | Hoàn thành luồng xin tham gia/mời, duyệt/từ chối, chủ động chốt danh sách, chặn trùng lịch và chia tiền sân theo cơ chế người chơi chủ động thanh toán; độ phủ dòng mô-đun cốt lõi đạt `88,19%` | Đạt |
| `KPI-04` | Đặt sân thời gian thực | Chỉ một người đặt thành công khi tranh cùng khung giờ; hủy và hoàn tiền đúng chính sách | Kiểm thử đồng thời trên PostgreSQL xác nhận đúng 1 yêu cầu nhận `201 Created`, yêu cầu còn lại nhận `409 Conflict` (`BOOKING_SLOT_UNAVAILABLE`); luồng hủy/hoàn tiền và ví điện tử hoạt động đúng chính sách; độ phủ dòng đạt `92,38%` | Đạt |
| `KPI-05` | Giải đấu và sinh sơ đồ | Sinh đúng số trận với 4/8/16 người, chuyển người thắng đúng vòng; có kiểm thử thuật toán và demo trọn giải | Hoàn thành tạo giải, đăng ký, bốc thăm, sinh nhánh đấu có suất miễn đấu (BYE), xếp lịch sân ảo và cập nhật tỷ số; thuật toán được kiểm thử đơn vị, độ phủ dòng đạt `97,71%` và có bài kiểm thử đầu–cuối giải đấu trực tiếp | Đạt |
| `KPI-06` | Nhắn tin thời gian thực | Nhận tin trong `≤ 2` giây; số chưa đọc đúng; người bị chặn không gửi được tin; chat 1–1 và nhóm hoạt động | Hoàn thành chat 1–1 và chat nhóm qua WebSocket, đếm chưa đọc, chặn người dùng và gửi ảnh/video; đo thực tế 10/10 mẫu đạt độ trễ tối đa `20,33 ms` (nhanh hơn nhiều so với ngưỡng `2.000 ms`) | Đạt |

Về chất lượng kỹ thuật và vận hành tổng hợp từ Chương 5 đến Chương 8: mã nguồn đạt `0` lỗi Blocker/Critical ở phân tích tĩnh SonarJS và `0` rò rỉ bí mật qua Gitleaks; kiểm thử tự động đạt **87,66%** (135/154 ca trong phạm vi chính), độ phủ dòng mô-đun cốt lõi đạt **88,90%** (5.663/6.370 dòng), lượt CI cuối Run #50 đạt `100%` pass trong **12,7 phút** (`10` lượt đẩy lên nhánh chính, `9/9` lượt triển khai tự động thành công); hệ thống production được giám sát liên tục bằng nhật ký tập trung và kiểm tra uptime mỗi `3 phút` kèm trang trạng thái công khai; trên thực nghiệm người dùng, điểm khả dụng hệ thống SUS tăng **+16,04 điểm** (từ `62,14` lên `78,18`) sau đợt cải tiến giao diện.

---

## 9.2. ĐÓNG GÓP VÀ KẾT QUẢ NỔI BẬT

Đề tài mang lại bốn đóng góp chính về mặt sản phẩm và kỹ thuật:

1. **Hợp nhất quy trình cộng đồng và đặt sân trong một nền tảng:** Thay thế quy trình rời rạc trên các nhóm mạng xã hội bằng hệ sinh thái khép kín từ hồ sơ trình độ cầu lông, tìm kèo có lọc cấu trúc, đặt sân thời gian thực, chia chi phí minh bạch đến tổ chức giải đấu phong trào.
2. **Bảo đảm toàn vẹn dữ liệu ở tầng cơ sở dữ liệu:** Áp dụng khóa giao dịch, ràng buộc chống trùng khung giờ trên PostgreSQL 16 và sổ cái ví điện tử nguyên tử kèm khóa chống lặp yêu cầu (idempotency), hạn chế tối đa lỗi tranh chấp đồng thời ở mức ứng dụng.
3. **Quy trình kiểm thử và phát hành tự động hóa cao:** Xây dựng 236 tệp kiểm thử tự động đa tầng kèm cổng chặn độ phủ `≥ 70%` và pipeline CI/CD 7 chặng trên GitHub Actions có đóng gói Docker đa tầng, triển khai nguyên tử qua liên kết tượng trưng, khôi phục nhanh một lệnh và giám sát sau triển khai (nhật ký tập trung, uptime) trên máy chủ VPS cấu hình nhỏ.
4. **Cải tiến sản phẩm dựa trên đo lường thực nghiệm:** Thực hiện hai vòng khảo sát người dùng thực tế với thang đo SUS chuẩn, chuyển hóa phản hồi thành 11 commit cải tiến trải nghiệm cụ thể và đo lại để đánh giá tác động định lượng.

Về các minh chứng công nhận bên ngoài (bài báo khoa học, giải thưởng, đăng ký sở hữu trí tuệ hoặc văn bản xác nhận đưa vào vận hành của tổ chức sử dụng), tại thời điểm nộp báo cáo **chưa phát sinh**.

---

## 9.3. HẠN CHẾ

Bên cạnh các kết quả đạt được, nhóm thực hiện nhìn nhận thẳng thắn bốn nhóm hạn chế cần tiếp tục khắc phục:

1. **Hạn chế trong thực nghiệm người dùng:** Cỡ mẫu khảo sát hai vòng còn nhỏ (14 phiếu trước cải tiến và 11 phiếu sau cải tiến) và chưa bảo đảm đo ghép cặp trên cùng nhóm người dùng ở điều kiện tương đương. Mặc dù điểm SUS tăng lên `78,18` (tiệm cận mục tiêu `80`), tỷ lệ hoàn thành tác vụ độc lập (`42,86%`) và mức độ hài lòng CSAT (`72,73%`) vẫn giảm so với vòng 1, cho thấy các luồng nghiệp vụ nhiều bước (tạo kèo kèm xác nhận phí, tạo giải đấu, cấu hình lịch sân) còn thiếu hướng dẫn trực quan cho người dùng mới.
2. **Hạn chế về vận hành CI/CD:** Tỷ lệ build thành công toàn kỳ đạt `89,13%` (41/46 lượt) và số bản ghi triển khai môi trường production đạt `8` lượt do môi trường `production` mới được gắn từ ngày `01/12/2026`. Quy trình triển khai vẫn dừng dịch vụ trong thời gian ngắn để sao lưu và chạy migration nên chưa đạt triển khai không gián đoạn; kịch bản khôi phục `rollback.sh` mới được kiểm thử tự động, chưa diễn tập trên production. Cảnh báo hiện dựa trên trạng thái dịch vụ (uptime), chưa có cảnh báo tự động theo nội dung nhật ký lỗi.
3. **Hạn chế về tải lớn và E2E trên CI:** Phép đo hiệu năng cơ sở mới thực hiện trên tập dữ liệu mẫu nhỏ, chưa có kiểm thử tải mô phỏng lưu lượng lớn trên hạ tầng thật; bộ kiểm thử E2E Playwright hiện chạy chọn lọc tại môi trường cục bộ và tạm tắt chạy tự động trên GitHub Actions do cấu hình chưa tối ưu cho runner tài nguyên thấp (dùng dev server, không bật cơ chế thử lại).
4. **Giới hạn phạm vi nghiệp vụ:** Tính năng đánh giá người chơi sau trận giao lưu hiện ở mức tham khảo (chưa liên kết tự động điều chỉnh bậc trình độ và không áp dụng cho trận giải đấu); quy trình thanh toán trực tuyến trong môi trường kiểm thử vẫn sử dụng cổng giả lập thay vì tích hợp trực tiếp với đơn vị trung gian thanh toán thật.

---

## 9.4. HƯỚNG PHÁT TRIỂN

Từ các hạn chế đã nhận diện và phản hồi của người dùng thực nghiệm, nhóm đề xuất sáu hướng phát triển ưu tiên cho các giai đoạn tiếp theo:

1. **Bổ sung hướng dẫn trực quan trong ứng dụng và tái thực nghiệm quy mô lớn:** Thiết kế luồng hướng dẫn nhanh (onboarding, tooltip theo ngữ cảnh) cho các tác vụ nhiều bước như tạo kèo, chia phí và tổ chức giải đấu; tổ chức thực nghiệm ghép cặp với cỡ mẫu lớn hơn để đưa tỷ lệ hoàn thành độc lập đạt `≥ 90%` và điểm SUS đạt `≥ 80`.
2. **Nâng cao khả năng vận hành production:** Bổ sung cảnh báo dựa trên nhật ký tập trung (tỷ lệ lỗi HTTP 5xx, nhật ký mức `error`) và chuyển cảnh báo uptime về kênh Discord của nhóm; định kỳ diễn tập khôi phục phiên bản trên production; nghiên cứu triển khai luân phiên (blue–green) để loại bỏ thời gian gián đoạn khi phát hành.
3. **Mở rộng kiểm thử tải và nghiệm thu thực tế:** Bổ sung kịch bản kiểm thử chịu tải (load/stress testing) trên dữ liệu mô phỏng lớn cho các API tìm sân và đặt sân đồng thời, đồng thời tổ chức ký biên bản nghiệm thu UAT với đại diện chủ sân và người chơi ngoài nhóm.
4. **Tích hợp cổng thanh toán thật và đối soát tự động:** Chuyển đổi từ môi trường giả lập sang tích hợp chính thức cổng thanh toán nội địa (VNPay / SePay) kèm quy trình đối soát giao dịch tự động cho Chủ sân.
5. **Mở rộng đánh giá sau trận và gợi ý ghép kèo thông minh:** Kiểm chứng đầy đủ luồng gửi đánh giá sau trận trên môi trường backend thật kèm cơ chế chống lạm dụng trước khi cân nhắc liên kết điều chỉnh trình độ; xây dựng thuật toán gợi ý kèo và đối thủ dựa trên khu vực địa lý, lịch rảnh và lịch sử trình độ.
6. **Mở rộng thể thức giải đấu và trải nghiệm di động:** Bổ sung các thể thức thi đấu vòng tròn (round-robin), chia bảng đấu loại trực tiếp và tối ưu ứng dụng web tiến bộ (PWA) hoặc ứng dụng di động riêng cho người chơi thao tác nhanh tại sân.

**TÀI LIỆU THAM KHẢO**

## Tài liệu tiếng Việt

[1] ALOBO, “ALOBO – Phần mềm chuyên biệt cho đặt lịch trực tuyến & quản lý sân Pickleball – Cầu Lông – Tennis – Bóng Đá.” [Online]. Available: [Giới thiệu nền tảng](https://www.alobo.vn/). [Accessed: Dec. 16, 2026].

[2] ALOBO, “Cách Đặt Sân Cầu Lông Online Nhanh Chóng Với ALOBO,” Aug. 14, 2024. [Online]. Available: [Hướng dẫn đặt sân](https://www.alobo.vn/cach-dat-san-cau-long-online-vo-cung-don-gian-qua-ung-dung-alobo/). [Accessed: Dec. 16, 2026].

[3] Khoa Công nghệ Thông tin, *Bộ tài liệu quy định, quy trình, rubric và biểu mẫu đồ án môn học, khóa luận tốt nghiệp*, tài liệu hướng dẫn nội bộ, không ghi năm. [Thư mục tài liệu trên Google Drive](https://drive.google.com/drive/u/2/folders/1XEac4cy0L7ZdA0Hbc6frpfI4-kPPMHmI).

[4] Zalo, “Các tiện ích cơ bản khi nhắn tin trên Zalo máy tính,” *Zalo Help*. [Online]. Available: [Hướng dẫn chính thức](https://help.zalo.me/huong-dan/chuyen-muc/nhan-tin-va-goi/nhan-tin/cac-tien-ich-co-ban-khi-nhan-tin-tren-zalo-may-tinh/). [Accessed: Dec. 16, 2026].

## Tài liệu tiếng Anh

[5] J. Brooke, “SUS: A ‘quick and dirty’ usability scale,” in *Usability Evaluation in Industry*, P. W. Jordan, B. Thomas, B. A. Weerdmeester, and I. L. McClelland, Eds. London, U.K.: Taylor & Francis, 1996, pp. 189–194. [Online]. Available: [Bản toàn văn do AHRQ lưu trữ](https://digital.ahrq.gov/sites/default/files/docs/survey/systemusabilityscale%2528sus%2529_comp%255B1%255D.pdf). [Accessed: Dec. 14, 2026].

[6] G. A. Campbell, *Cognitive Complexity: A New Way of Measuring Understandability*, ver. 1.7. SonarSource, Aug. 2023. [Online]. Available: [Bản chính thức SonarSource](https://www.sonarsource.com/docs/CognitiveComplexity.pdf). [Accessed: Dec. 14, 2026].

[7] R. T. Fielding, “Architectural styles and the design of network-based software architectures,” Ph.D. dissertation, University of California, Irvine, CA, USA, 2000. [Online]. Available: [Luận án do tác giả công bố](https://ics.uci.edu/~fielding/pubs/dissertation/top.htm). [Accessed: Dec. 14, 2026].

[8] GitHub, “Understanding GitHub Actions,” *GitHub Docs*. [Online]. Available: [Tài liệu chính thức](https://docs.github.com/en/actions/get-started/understand-github-actions). [Accessed: Dec. 14, 2026].

[9] J. Humble and D. Farley, *Continuous Delivery: Reliable Software Releases through Build, Test, and Deployment Automation*. Boston, MA, USA: Addison-Wesley, 2010. [Online]. Available: [Bản đọc thử chính thức của nhà xuất bản](https://ptgmedia.pearsoncmg.com/images/9780321601919/samplepages/0321601912.pdf). [Accessed: Dec. 14, 2026].

[10] Meta, “Create an engaging online community with Facebook Groups,” *Meta for Business*. [Online]. Available: [Tài liệu giới thiệu Facebook Groups](https://business-auth.facebook.com/business/learn/lessons/create-a-group). [Accessed: Dec. 16, 2026].

[11] Microsoft, “Best Practices,” *Playwright Documentation*. [Online]. Available: [Tài liệu chính thức](https://playwright.dev/docs/best-practices). [Accessed: Dec. 14, 2026].

[12] Object Management Group, *OMG Unified Modeling Language (OMG UML)*, ver. 2.5.1, Dec. 2017. [Online]. Available: [Đặc tả chính thức](https://www.omg.org/spec/UML/2.5.1/). [Accessed: Dec. 14, 2026].

[13] OWASP Foundation, *Application Security Verification Standard*, ver. 5.0.0, May 2025. [Online]. Available: [Tiêu chuẩn mở chính thức](https://asvs.owasp.org/). [Accessed: Dec. 14, 2026].

[14] OWASP Foundation, “Cross-Site Request Forgery Prevention Cheat Sheet,” *OWASP Cheat Sheet Series*. [Online]. Available: [Tài liệu chính thức](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html). [Accessed: Dec. 14, 2026].

[15] OWASP Foundation, “Session Management Cheat Sheet,” *OWASP Cheat Sheet Series*. [Online]. Available: [Tài liệu chính thức](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html). [Accessed: Dec. 14, 2026].

[16] PostgreSQL Global Development Group, “8.17. Range Types,” *PostgreSQL 16 Documentation*. [Online]. Available: [Tài liệu chính thức, cố định phiên bản 16](https://www.postgresql.org/docs/16/rangetypes.html). [Accessed: Dec. 14, 2026].

[17] PostgreSQL Global Development Group, “13.2. Transaction Isolation,” *PostgreSQL 16 Documentation*. [Online]. Available: [Tài liệu chính thức, cố định phiên bản 16](https://www.postgresql.org/docs/16/transaction-iso.html). [Accessed: Dec. 14, 2026].

[18] Vitest Team, “Getting Started,” *Vitest Documentation*. [Online]. Available: [Tài liệu chính thức](https://vitest.dev/guide/). [Accessed: Dec. 14, 2026].

[19] H. Washizaki, Ed., *Guide to the Software Engineering Body of Knowledge (SWEBOK Guide)*, ver. 4.0a. IEEE Computer Society, bản phát hành Aug. 2026. [Online]. Available: [Bản PDF chính thức](https://ieeecs-media.computer.org/media/education/swebok/swebok-v4.pdf). [Accessed: Dec. 14, 2026].

[20] B. Ye, H. Zhu, Z. Yang, Z. He, G. Liu, H. Pan, and H. Guo, “Construction and analysis of the physical fitness evaluation index system for elite male singles badminton players: Based on Delphi and AHP methods,” *Life*, vol. 14, no. 8, Art. no. 944, 2024, doi: 10.3390/life14080944. [Online]. Available: [Bài báo trên website nhà xuất bản](https://www.mdpi.com/2075-1729/14/8/944). [Accessed: Dec. 14, 2026].

**PHỤ LỤC A. ĐỀ CƯƠNG VÀ BẢN CAM KẾT CÓ CHỮ KÝ**

_[Chèn bản scan Đề cương (Mẫu 4) và Bản cam kết sản phẩm kèm bộ metric đánh giá (Mẫu 4B) có chữ ký của sinh viên và giảng viên hướng dẫn]_

**PHỤ LỤC B. NHẬT KÝ SỬ DỤNG AI**

### B.1. Phạm vi sử dụng AI

Nhóm sử dụng ChatGPT, Gemini, Claude và Google Stitch để hỗ trợ phân tích, thiết kế, lập trình, kiểm thử và xây dựng tài liệu. Figma phục vụ chỉnh sửa thiết kế giao diện. Bảng B.1 tổng hợp mục đích sử dụng, nội dung hỗ trợ, phần sinh viên chỉnh sửa và commit liên quan theo từng tuần.

Thông tin công cụ và mô hình được tổng hợp từ nhật ký của nhóm. Nhật ký được tổ chức theo tuần báo cáo tiến độ; thời điểm thay đổi mã nguồn được xác định theo lịch sử commit. Dữ liệu hội thoại từng phiên chưa được lưu đầy đủ.

**Bảng B.1. Nhật ký AI tổng hợp theo tuần**

| Tuần | Công cụ/model | Prompt chính | Phần AI tạo | Phần sinh viên kiểm tra, chỉnh sửa | Commit liên quan |
|---|---|---|---|---|---|
| 1 | Gemini (`Gemini 3.1 Pro`) | Phân tích yêu cầu, xác định phạm vi và các role của hệ thống. | Phân tích yêu cầu, `PROJECT-BRIEF.md`, phạm vi MVP. | Điều chỉnh role, loại bỏ các chức năng ngoài MVP. | `37eda280`. |
| 2 | Gemini (`Gemini 3.1 Pro`) | Đề xuất kiến trúc, business rules và cấu trúc tài liệu cho dự án PERN. | Architecture docs, business rules, conventions. | Review và chỉnh sửa các quyết định chưa phù hợp; giữ các vấn đề chưa thống nhất ở TBD. | `5478320e`, `b752583a`, `ca120b5d`. |
| 3 | ChatGPT, Gemini (`Gemini 3.1 Pro High + GPT-5.6 Luna`) | Thiết kế database dựa trên requirements và business rules đã thống nhất. | `database-schema.md`, các bảng, quan hệ và constraints. | Review độc lập, sửa FK, unique/index, constraint và các integrity rules. | `71836db9`, `b752583a`. |
| 4 | ChatGPT, Gemini (`Gemini 3.1 Pro High + GPT-5.6 Luna`) | Xây dựng PostgreSQL bằng Docker, tích hợp Drizzle ORM và custom migration runner. | Project foundation, PostgreSQL Docker, Drizzle schema, migrations, migration runner. | Kiểm tra cấu trúc project, migration, transaction, environment và khả năng chạy migration. | `37eda280`, `71836db9`. |
| 5 | Google Stitch (`Stitch`) | Thiết kế giao diện các màn hình chính cho nền tảng cầu lông theo 3 role Player, Court Owner, Admin.  | Bộ giao diện các màn hình chính, design system, component dùng chung, flow và các trạng thái màn hình. | Kiểm tra tính nhất quán, đối chiếu nghiệp vụ, chỉnh màu/typography/spacing. Dùng Figma để bổ sung trạng thái, responsive, accessibility và loại bỏ nội dung ngoài MVP. | `8edc6e74`. commit chỉ ghi nhận inventory màn hình; thiết kế Figma/Stitch được quản lý ngoài Git. |
| 6 | ChatGPT, Gemini (`Gemini 3.1 Pro High, GPT 6.1 Sol`) | Xây dựng chức năng authentication gồm đăng ký, đăng nhập, đăng xuất, đổi mật khẩu, quản lý phiên, khóa tài khoản và phân quyền theo vai trò. Tiếp tục xây dựng module quản lý người dùng và quản lý sân dành cho Admin, bao gồm API, giao diện, validation, phân trang, bộ lọc, thống kê và luồng duyệt hồ sơ chủ sân. | Schema authentication, session/lockout, API và middleware phân quyền; frontend auth flow; module Admin quản lý người dùng; module Admin quản lý cơ sở/sân; modal, bảng dữ liệu, bộ lọc và thống kê. | Kiểm tra lại schema và migration; rà soát luồng session, lockout và phân quyền; bổ sung validation và xử lý lỗi; chỉnh quy tắc không cho Admin tự khóa/khóa Admin khác; kiểm tra transaction khi tạo người dùng; sửa UI responsive, modal và thông báo; chạy build backend/frontend và kiểm tra migration trên PostgreSQL. | `a3022497`, `b4809319`, `440dab33`, `37d0288d`. |
| 7 | ChatGPT, Gemini (`Gemini 4 Argon, GPT 6.1 Sol`) | Hoàn thiện luồng đặt sân cho Player gồm tìm sân, xem lịch trống, giữ chỗ chờ thanh toán, lịch sử và hủy đơn, worker chuyển trạng thái và seam thanh toán. Đồng thời rà soát và cập nhật module authentication: gia cố bảo mật, đồng bộ invariant mật khẩu với Admin, tái cấu trúc backend và cải thiện giao diện các trang auth. | API và service booking, availability, worker trạng thái, cấu hình booking, migration `booking_code`, seed Google Places; các trang và component booking phía frontend; phần gia cố auth, giao diện auth mới và điều hướng theo vai trò. | Sửa lỗi exclusion constraint chặn nhầm khung giờ do hold hết hạn.; Sửa giới hạn booking active đang tính cả hold hết hạn; thêm khóa dòng player khi đặt đồng thời.; Sửa lỗi validate giờ khi đặt trong ngày (làm tròn bước 5 phút, cho trễ 1 phút).; Sửa `refundStatus` luôn trả về `NONE`.; Validate ngày không hợp lệ trả 400 thay vì 500.; Bỏ truy vấn N+1 khi tìm sân theo khung giờ.; Rà soát transaction trong auth: đặt lại mật khẩu, tạo session, lockout đồng thời.; Sửa UI responsive cho header, sidebar và trang thanh toán.; Chạy test, E2E, build backend/frontend và migration trên PostgreSQL. | `6fa98cf6`, `d0af0a9d`, `b56db6f0`, `3cfda8c5`. |
| 8 | ChatGPT, Gemini (`Gemini 4 Argon, GPT 6.1 Sol`) | Hoàn thiện module ghép trận gồm tạo và quản lý yêu cầu, tìm ứng viên, gửi và phản hồi lời mời, đăng ký tham gia, quản lý thành viên và theo dõi trạng thái trận. Xây dựng module đánh giá sau trận theo hai tiêu chí kỹ năng và thái độ, quản lý lịch sử đánh giá và tổng hợp điểm. Triển khai một phần module thanh toán gồm khởi tạo giao dịch, xác nhận thanh toán giả lập và đồng bộ trạng thái với đơn đặt sân. | API, service, repository và validation cho yêu cầu ghép trận, lời mời, đăng ký tham gia và quản lý thành viên.; Giao diện tạo yêu cầu, danh sách lời mời, quản lý người tham gia và chi tiết trận.; API gửi đánh giá, danh sách người cần đánh giá, lịch sử đánh giá và tổng hợp điểm.; Giao diện đánh giá kỹ năng, thái độ và xem lịch sử đánh giá.; Service khởi tạo thanh toán, API xác nhận thanh toán giả lập và cấu trúc payment provider.; Mã xử lý cập nhật trạng thái giao dịch và đơn đặt sân; các trường hợp kiểm thử cho ghép trận, đánh giá và thanh toán. | Rà soát điều kiện tham gia, quyền quản lý yêu cầu và các thao tác với lời mời, thành viên.; Điều chỉnh xử lý trạng thái ghép trận và kiểm tra tính nhất quán với thông tin đặt sân.; Rà soát điều kiện đánh giá; ngăn tự đánh giá, đánh giá trùng và đánh giá người không đủ điều kiện.; Điều chỉnh validation điểm kỹ năng, thái độ và nội dung nhận xét.; Rà soát transaction và khóa dữ liệu khi xác nhận thanh toán để hạn chế sai lệch khi có thao tác đồng thời.; Bổ sung kiểm tra chủ sở hữu đơn, thời hạn giữ chỗ và xử lý yêu cầu xác nhận thanh toán lặp lại.; Kiểm tra giao diện, điều chỉnh hiển thị trạng thái và thông báo lỗi trong các luồng ghép trận, đánh giá và thanh toán. | `db5d634e`, `45d2114f`, `1ec97727`. |
| 9 | ChatGPT, Gemini (`Gemini 4 Argon, GPT 6.1 Sol`) | Hoàn thiện nốt module thanh toán gồm ví ảo, nạp tiền qua VietQR/SePay, thanh toán đơn đặt sân bằng số dư ví, hoàn tiền durable, payout và đối soát; hoàn thiện hồ sơ người chơi gồm tên, avatar, hồ sơ công khai, điểm đánh giá và thống kê; hoàn thiện module chủ sân gồm quản lý cơ sở/sân, bảng giá, lịch sân, khóa khung giờ và hủy booking kèm hoàn tiền, thông báo. Bổ sung kiểm thử và xử lý các trường hợp biên, đồng thời cập nhật tài liệu trạng thái task. | Service, repository, migration và validation cho ví, ledger, nạp tiền SePay, thanh toán booking, hoàn tiền, payout và đối soát.; API và service cho hồ sơ người chơi, avatar, hồ sơ công khai, đọc tổng hợp đánh giá và thống kê.; API, service và validation cho quản lý cơ sở/sân, bảng giá, lịch sân, khóa khung giờ và hủy booking của chủ sân.; Giao diện ví, nạp tiền, trạng thái thanh toán/hoàn tiền, hồ sơ người chơi, dashboard chủ sân và modal hủy booking.; Cấu trúc payment provider, xử lý xác nhận thanh toán idempotent, refund worker và các trường hợp kiểm thử cho thanh toán, hồ sơ và chủ sân. | Rà soát điều kiện thanh toán, quyền sở hữu đơn, thời hạn giữ chỗ và trạng thái booking trước khi cho phép trả tiền hoặc hoàn tiền.; Điều chỉnh thứ tự khóa và phạm vi transaction khi xác nhận thanh toán, hủy booking và tạo refund để tránh sai lệch khi có thao tác đồng thời.; Kiểm tra và bổ sung xử lý yêu cầu xác nhận thanh toán lặp, callback trùng, giao dịch terminal và trường hợp thanh toán muộn.; Rà soát luồng nạp/rút ví, đối soát giao dịch và quyền duyệt payout của Admin; bổ sung thông báo lỗi rõ ràng khi thiếu cấu hình hoặc giao dịch không hợp lệ.; Rà soát hồ sơ người chơi: điều kiện cập nhật, kiểm tra ảnh tải lên, trạng thái thiếu dữ liệu đánh giá và việc đồng bộ tên/avatar với header.; Rà soát quyền quản lý cơ sở/sân, điều kiện hủy booking của chủ sân, trạng thái hoàn tiền và nội dung thông báo gửi người chơi.; Kiểm tra giao diện, điều chỉnh hiển thị trạng thái và thông báo lỗi trong các luồng thanh toán, hồ sơ và chủ sân. | `9034adb8`, `1ec97727`. |
| 10 | ChatGPT, Gemini (`gpt 6.1 sol, germini 3.8`) | Hoàn thiện chức năng nhắn tin cá nhân và nhóm theo thời gian thực; triển khai một phần trang mạng xã hội gồm bảng tin, bài đăng, reaction, bình luận và liên kết tìm kèo. Kết nối SePay test mode, hoàn thiện thanh toán booking và hoàn tiền vào ví, bổ sung đặt sân chia tiền cho các thành viên. Hoàn thiện thông báo, báo cáo vi phạm, cấu hình hệ thống, thông báo Admin, Dashboard Admin, giao diện cơ bản quản lý tài chính, ví chủ sân và luồng Admin duyệt yêu cầu thêm/chỉnh sửa sân từ Owner. Bổ sung kiểm thử, xử lý trường hợp biên và cập nhật tài liệu trạng thái task. | API, service, repository và xử lý WebSocket cho hội thoại, tin nhắn, thành viên nhóm, media và chặn người dùng.; Giao diện nhắn tin, bảng tin Social, chi tiết bài đăng, reaction, bình luận và kết nối với Matchmaking.; Các phần tích hợp SePay test mode, thanh toán/hoàn tiền qua ví và đặt sân chia tiền.; API và giao diện thông báo, báo cáo vi phạm, cấu hình hệ thống và Dashboard Admin.; Service, API và giao diện cơ bản quản lý tài chính, đối soát, xuất Excel và ví Court Owner.; Giao diện xét duyệt yêu cầu cơ sở/sân, lịch sử duyệt và thông báo kết quả.; Các trường hợp kiểm thử cho phân quyền, trạng thái nghiệp vụ, yêu cầu lặp và thao tác đồng thời. | Rà soát quyền đọc/gửi tin nhắn, quản lý thành viên nhóm và nhận sự kiện realtime; kiểm tra hành vi khi rời nhóm, bị loại hoặc chặn người dùng.; Điều chỉnh giao diện Social, cách hiển thị bài tìm kèo và các liên kết sang hồ sơ, chi tiết kèo, nhắn tin.; Kiểm tra cấu hình SePay test mode, nội dung giao dịch và cập nhật trạng thái từ webhook; phân biệt phạm vi thử nghiệm với triển khai thực tế.; Rà soát điều kiện thanh toán, thời hạn giữ chỗ, hủy booking và hoàn tiền; kiểm tra yêu cầu lặp và tình huống thanh toán/hủy đồng thời.; Kiểm tra cách chia tiền sân, số dư từng thành viên và khả năng rollback khi một thành viên không đủ tiền.; Rà soát nội dung thông báo, liên kết điều hướng, quyền xem bằng chứng báo cáo và điều kiện xử lý của Admin.; Kiểm tra validation cấu hình hệ thống, bộ lọc Dashboard, dữ liệu tài chính và lịch sử biến động ví chủ sân.; Rà soát luồng gửi duyệt, từ chối, chỉnh sửa và gửi lại yêu cầu cơ sở/sân; điều chỉnh trạng thái, lý do và thông báo trên giao diện.; Đối chiếu code với tài liệu, cập nhật tiến độ và phân biệt rõ phần đã hoàn thành, phần giao diện cơ bản và phần còn tiếp tục triển khai. | `60bbcf75`, `c2c0b045`, `f6d123b8`, `af94e3ab`. |
| 11 | ChatGPT, Gemini, Claude (`gpt 6.1 sol, gemini 3.8, claude opus 5.5`) | Triển khai giải đấu chuyên nghiệp (đơn/đôi, bốc thăm, xếp lịch, điều hành trận, realtime, chat nhóm, chia sẻ kết quả, điểm trình độ, bảng xếp hạng, phí giải trong tài chính). Hoàn thiện xác thực: OTP email khi đăng ký, quên/đổi mật khẩu, PIN rút tiền, Admin cấp mật khẩu tạm. Chuẩn hóa dữ liệu cơ sở/sân theo nguồn và kiểm duyệt, bổ sung thông số mặt sân, hồ sơ tiêu chuẩn và tiếp nhận cơ sở. Hoàn thiện ví chủ sân: hạn yêu cầu nạp/rút, xóa sân có duyệt, đối soát, xuất Excel và sửa lỗi webhook SePay. Bổ sung trang yêu cầu hợp tác chủ sân, thông báo chủ sân, lọc chặn ở Social. Đồng bộ component, giảm độ phức tạp theo TC2.4. Bổ sung kiểm thử TC2.5, coverage, CI/nightly và seed demo thống nhất; cập nhật tài liệu trạng thái task. | Migration 0033–0044 và schema giải đấu, thông số sân, tiêu chuẩn sân, tiếp nhận cơ sở, yêu cầu xóa sân, hạn yêu cầu ví. API, service, repository, job và WebSocket cho giải đấu, đội đôi, lời mời, điều hành trận, xếp lịch, realtime và chat hệ thống. API và giao diện OTP email, quên/đổi mật khẩu, PIN rút tiền, mật khẩu tạm của Admin, email outbox. Giao diện giải đấu cho người chơi, ban tổ chức, khách và Admin; trang xếp hạng, hồ sơ, chia sẻ kết quả. Giao diện và API thông số mặt sân, hồ sơ tiêu chuẩn, tiếp nhận cơ sở, xóa sân có duyệt, trang hợp tác chủ sân. Trang thông báo và menu chủ sân, bộ lọc chặn ở Social. Bộ unit test độc lập, gate coverage, test tranh chấp, đo độ trễ, Playwright cô lập, workflow CI/nightly, seed demo thống nhất. | Rà soát luồng giải đấu: thứ tự khóa khi hoàn tất/sửa kết quả để tránh deadlock, khôi phục hệ số bảng khi sửa xếp hạng, đánh số vị trí trong bộ lọc trình độ, giữ thu nhập chủ sân đúng loại khi nhóm dữ liệu. Kiểm tra cổng ghi theo cấu hình, quyền hủy của Admin khi giải bị tắt, chat hệ thống không cho thu hồi và người tạo không phải moderator. Rà soát đăng ký đôi: một lời mời chờ, hủy lời mời khi đóng đăng ký/hủy giải, loại người không đủ điều kiện hoặc đã ở đội khác. Kiểm tra lại OTP/PIN: bộ đếm sai PIN commit ngoài transaction rút tiền, reset thu hồi mọi session và xóa lockout, `clientRequestId` giữ khi thử lại. Đối chiếu webhook SePay và job hết hạn để không chi trả hai lần; kiểm tra mã tham chiếu mơ hồ bị từ chối. Rà soát thông số sân: chuẩn hóa độ dày "4.0" và "4", sửa lệch một ngày khi hủy hồ sơ hết hạn, chặn duyệt hồ sơ quá hạn, sửa liên kết thông báo sai trang, không liệt kê sân đã xóa mềm, escape ký tự LIKE ở bộ lọc thành phố. Kiểm tra thông báo chủ sân không lộ email/số điện thoại trong lý do nhập tay, bổ sung thông báo cho nhánh tự cộng thu nhập. Rà soát chính sách mật khẩu frontend/backend và cửa sổ phân trang. | `73e97e6f`, `71a98dc6`, `c818e044`. |
| 12 | ChatGPT, Gemini, Claude (`gpt 6.1 sol, gemini 3.8, claude opus 5.5`) | Hoàn thiện quản lý ảnh, tiện ích và nội quy cơ sở cho Chủ sân/Admin; bổ sung duyệt thay đổi ảnh và cấu hình bật/tắt, số ảnh tối thiểu/tối đa. Cải thiện tìm sân, chi tiết cơ sở, đặt nhanh và lịch timeline dùng chung. Chuẩn hóa tỉnh/phường và bước thời gian đặt sân. Hoàn thiện Social với dữ liệu thật, tải tiếp khi cuộn, cảm xúc và bình luận; tối ưu giao diện nhắn tin và sửa lỗi đồng bộ. Đồng bộ giao diện xác thực, landing, footer; sửa hạn OTP và lỗi UTC. Mở rộng seed demo đến 31/01/2027, sửa đối soát dữ liệu mẫu, cập nhật kiểm thử, CI và tài liệu bàn giao. | Schema/migration và API ảnh cơ sở, tiện ích, nội quy, duyệt đổi ảnh; API danh mục địa phương và lịch trống; giao diện quản lý ảnh, cấu hình Admin, tìm sân, đặt nhanh, timeline, Social, nhắn tin và xác thực; component dùng chung cho ảnh, OTP, hiệu ứng và footer; dữ liệu seed, fixture, kiểm thử hồi quy và tài liệu. | Kiểm tra quyền truy cập ảnh và luồng duyệt; đồng bộ cấu hình ảnh hai phía, xử lý tắt chức năng và lỗi tải cấu hình; kiểm tra thao tác chuyển ảnh không điều hướng nhầm, focus và responsive; đối chiếu giá sân, lịch trống và khung giờ checkout; kiểm tra lựa chọn tỉnh/phường; rà soát UTC, hạn mã và hạn phiên OTP; kiểm tra không mất tin khi history/realtime/sync đến đồng thời; rà soát khôi phục cảm xúc khi lỗi, chống trùng bài và mốc thời gian đối soát seed. | `60879aa1`, `924babbb`, `a3abad14`. |
| 13 | ChatGPT, Gemini (`gpt 6.1 sol, gemini 3.8`) | Rà soát và điều chỉnh CI phục vụ triển khai; hoàn thiện CD và quy trình deploy, backup, migration, kiểm tra sức khỏe và rollback. Tổng hợp phản hồi người dùng, xác định vấn đề ưu tiên và chuẩn bị tái khảo sát. Cải tiến đăng ký, PIN, ví, đặt sân hộ khách, tìm kèo, liên kết booking, mời người chơi, bộ lọc lịch sử và quản trị. Bổ sung bài viết cá nhân, trả lời/cảm xúc bình luận, video riêng tư; cập nhật kiểm thử và tài liệu vận hành. Phân biệt kết quả đã có với mục tiêu chưa đo. | Workflow CI/CD, cấu hình môi trường và tài liệu deploy; biểu mẫu thu thập phản hồi, kịch bản thực nghiệm và bảng tổng hợp kết quả; schema/migration, API và giao diện cho đặt sân hộ khách, quản lý tài khoản ngân hàng, tìm kèo, liên kết booking và mời người chơi; bộ lọc lịch sử và bảng quản trị; trang bài viết cá nhân, trả lời/cảm xúc bình luận và video riêng tư; kiểm thử hồi quy và tài liệu vận hành cho các chức năng bổ sung. | Rà soát cấu hình CI/CD, điều kiện triển khai, backup và migration; tổ chức thu thập phản hồi, kiểm tra dữ liệu khảo sát và lựa chọn vấn đề ưu tiên cải tiến. Điều chỉnh thời điểm thiết lập PIN, bảo toàn lịch sử ngân hàng, phân biệt thanh toán booking tài khoản/khách vãng lai; kiểm tra xác nhận phí kèo và đồng bộ thông tin booking. Sửa xử lý phản hồi cũ, gửi lời mời lặp và bộ lọc trên điện thoại; kiểm tra quyền truy cập video, giới hạn tải, bảo toàn tệp đính kèm và các tình huống lỗi; đối chiếu kiểm thử với nghiệp vụ thực tế. | `e5d1d2c0`, `29fdc07e`, `0d4b3f7e`, `ba6c6981`. |

### B.2. Kiểm soát đầu ra và các trường hợp sửa lỗi

Đầu ra AI được rà soát theo phạm vi đề tài, quyền truy cập, dữ liệu đầu vào, giao dịch, xử lý đồng thời và trạng thái biên. Nhóm kiểm chứng mã nguồn bằng đối chiếu thay đổi, biên dịch và thực hiện các bộ kiểm thử tương ứng. Sinh viên chịu trách nhiệm lựa chọn phương án và giải thích kết quả triển khai.

**Bảng B.2. Lỗi kỹ thuật trong phần việc có AI hỗ trợ và cách kiểm chứng**

| Mã | Lỗi và ảnh hưởng | Phân tích nguyên nhân | Cách xử lý và commit minh chứng | Kiểm chứng có thể đối chiếu |
|---|---|---|---|---|
| 01 | Hold đã hết hạn vẫn chặn đặt lại cùng khung giờ (tuần 7). | Trạng thái lưu còn `PENDING_PAYMENT` trong khi hạn giữ chỗ đã qua; nếu chỉ lọc thời gian ở truy vấn mà không chuyển trạng thái thì exclusion constraint vẫn chặn ghi. | Giải phóng hold hết hạn trong luồng ghi trước khi tạo booking mới; commit `6fa98cf6` (29/09/2026). Commit gộp triển khai và xử lý, không có bản commit riêng của lỗi trước sửa. | `backend/src/__tests__/booking-write.test.ts`: ca “releases an elapsed hold so the slot can be rebooked immediately” tại commit. |
| 02 | Hold hết hạn vẫn bị tính vào hạn mức booking active (tuần 7). | Đếm theo status mà không đồng nhất với thời hạn hiệu lực; đọc hạn mức rồi ghi riêng cũng có thể gây vượt hạn khi đặt đồng thời. | Loại hold hết hạn khỏi hạn mức; khóa dòng player trong transaction tạo booking. Commit `6fa98cf6`. | Cùng tệp kiểm thử: “does not count elapsed holds toward the active-booking limit”; đối chiếu giao dịch trong service tại commit. |
| 03 | `refundStatus` luôn trả `NONE` (tuần 7). | DTO không phản ánh trạng thái thanh toán/hoàn tiền gắn với booking bị hủy. | Dựng trạng thái trả về từ dữ liệu payment; commit `6fa98cf6`, hàm `refundStatusFrom` và ánh xạ booking summary tại phiên bản đó. | `booking-write.test.ts`: “reports refund status from the payment on a cancelled paid booking”, kỳ vọng `PENDING`. |
| 04 | Ngày không tồn tại có thể gây phản hồi 500 thay vì 400 (tuần 7). | Chuỗi đúng định dạng chưa chắc là ngày lịch hợp lệ; thiếu kiểm tra biên trước khi truy vấn/xử lý ngày có thể đẩy lỗi vào tầng máy chủ. | Bổ sung kiểm tra ngày đầu vào và phản hồi lỗi yêu cầu; commit `6fa98cf6`. | `backend/src/__tests__/booking-availability.test.ts`: “returns 400 for an impossible calendar date instead of a server error” tại commit. |
| 05 | Tìm sân theo khung giờ có truy vấn N+1 (tuần 7). | Đọc giá và lịch chiếm chỗ riêng cho từng sân khiến số truy vấn tăng theo số kết quả. | Lấy pricing và occupied intervals theo tập court ID, gom bằng Map trước khi tính lịch trống; commit `6fa98cf6`, `filterCourtsByWindow`. | Đọc service và repository tại commit; chưa có số đo hiệu năng trước–sau. |
| 06 | OTP còn hạn bị cleanup; giới hạn gửi bị tính sai trên máy UTC+7 (tuần 12). | `pg` serialize tham số Date theo offset máy chủ, PostgreSQL bỏ offset khi ghi/so sánh `timestamp without time zone` vốn được quy ước UTC. | Cấu hình `pg.defaults.parseInputDatesAsUTC`, truyền ISO UTC ở truy vấn challenge; commit `60879aa1` (29/11/2026). | Diff `backend/src/db/index.ts`, `backend/src/repositories/auth/AuthChallengeRepository.ts`; các ca hồi quy trong `backend/src/__tests__/email-otp-pin.test.ts`. |
| 07 | Gửi lại OTP vẫn giữ hạn mã cũ; chưa tách hạn mã và hạn phiên đăng ký (tuần 12). | Dùng chung hoặc tái sử dụng expiry cũ làm mã mới hết hạn sớm, gây nhầm quyền resend khi mã hết hạn nhưng phiên còn hiệu lực. | Gia hạn TTL mỗi lần gửi, giới hạn bởi hạn phiên; phiên hết hạn trả `AUTH_REGISTRATION_EXPIRED` (410). Commit `60879aa1`. | `backend/src/services/auth/AuthService.ts`, repository challenge và `email-otp-pin.test.ts` trong diff commit. |

Bảng B.2 ghi nhận các lỗi kỹ thuật trong phần việc có AI hỗ trợ. Bằng chứng đối chiếu gồm commit xử lý và các ca kiểm thử liên quan. Hồ sơ hội thoại trước khi sửa chưa đầy đủ để xác định nguồn gốc trực tiếp của từng lỗi.

**PHỤ LỤC C. SỔ THEO DÕI TIẾN ĐỘ HẰNG TUẦN**

**Bảng C.1. Tổng hợp tiến độ thực hiện đề tài từ tuần 1 đến tuần 13**

| Tuần | Mốc nộp | Nội dung công việc hoàn thành chính | Trạng thái |
| :---: | :---: | --- | :---: |
| 1 | 13/09/2026 | Phân tích đề tài, xác định đối tượng sử dụng, 3 vai trò hệ thống (`Player`, `Court Owner`, `Admin`), hoàn thành tài liệu phạm vi sản phẩm | Đã duyệt |
| 2 | 13/09/2026 | Chốt kiến trúc PERN, tổ chức thư mục phân lớp backend/frontend và xây dựng hệ thống quy tắc nghiệp vụ | Đã duyệt |
| 3 | 13/09/2026 | Thiết kế lược đồ cơ sở dữ liệu tổng thể (khóa chính/ngoại, chỉ mục, ràng buộc loại trừ PostgreSQL) đối chiếu quy tắc nghiệp vụ | Đã duyệt |
| 4 | 13/09/2026 | Khởi tạo kho mã nguồn Git, nền tảng TypeScript, Docker Compose PostgreSQL và khung dự án frontend/backend | Đã duyệt |
| 5 | 19/10/2026 | Xây dựng hệ thống thiết kế giao diện (Design System) và bộ thành phần UI dùng chung trên Figma | Đã duyệt |
| 6 | 25/10/2026 | Hoàn thành xác thực phiên máy chủ (`auth_sessions`, khóa đăng nhập), API đăng ký/đăng nhập/đổi mật khẩu và băm mật khẩu NFKC + HMAC + bcrypt | Đã duyệt |
| 7 | 01/11/2026 | Hoàn thành đặt sân thời gian thực cho Người chơi (tìm sân, kiểm tra lịch trống, giữ chỗ, hủy và cập nhật trạng thái theo thời gian thực) | Đã duyệt |
| 8 | 08/11/2026 | Hoàn thành phân hệ Ghép kèo (tạo yêu cầu, xin tham gia, mời, quản lý thành viên) và phân hệ Đánh giá sau trận | Đã duyệt |
| 9 | 16/11/2026 | Hoàn thành Thanh toán & Ví điện tử (sổ cái nguyên tử, VietQR/webhook SePay, hoàn tiền), Hồ sơ người chơi và Quản lý sân cho Chủ sân | Đã duyệt |
| 10 | 22/11/2026 | Hoàn thành Nhắn tin thời gian thực (WebSocket 1–1 và nhóm, ảnh/tệp, cảm xúc, chưa đọc, chặn), Thông báo và Báo cáo vi phạm | Đã duyệt |
| 11 | 29/11/2026 | Hoàn thành phân hệ Giải đấu (đơn/đôi, bốc thăm, sinh nhánh đấu, xếp lịch sân ảo, điều hành trận, điểm trình độ), OTP/PIN và bộ kiểm thử tự động | Đã duyệt |
| 12 | 06/12/2026 | Hoàn thành quản lý ảnh/tiện ích/nội quy cơ sở sân, chuẩn hóa địa danh, hoàn thiện Bảng tin cộng đồng và đồng bộ giao diện | Đã duyệt |
| 13 | 13/12/2026 | Hoàn thiện pipeline CI/CD 7 chặng, triển khai thực tế lên VPS iNET (`smashpro.cloud`), thực nghiệm người dùng 2 vòng và cải tiến trải nghiệm | Đã duyệt |

**PHỤ LỤC D. BIÊN BẢN KHẢO SÁT VÀ PHỎNG VẤN**

### D.1. Hồ sơ khảo sát nhu cầu

Khảo sát “Nhu cầu tìm bạn chơi, đặt sân và tham gia giải cầu lông” thu được 50 phản hồi trong thời gian 25/11–11/12/2026. Mục tiêu là nhận diện khó khăn khi tìm người chơi, đặt sân, tham gia hoặc tổ chức giải và quản lý sân. Mẫu gồm 38 người chỉ chơi, 4 người vừa chơi vừa quản lý sân, 5 người dự định bắt đầu chơi và 3 người thuộc nhóm khác. Kết quả mô tả mẫu thu thập, không đại diện thống kê cho toàn bộ cộng đồng cầu lông.

Bảng hỏi được phân nhánh theo kinh nghiệm giải đấu và việc trực tiếp quản lý sân. Câu nhiều lựa chọn được thống kê theo từng đáp án. Các lựa chọn mâu thuẫn được loại tại câu tương ứng, không loại toàn bộ phiếu; vì vậy mẫu số giữa các câu có thể khác nhau.

### D.2. Danh mục câu hỏi

**Bảng D.1. Nội dung bảng hỏi nhu cầu**

| Mã | Câu hỏi |
| --- | --- |
| C01 | Lựa chọn nào mô tả đúng nhất tình trạng hiện tại của bạn |
| C02 | Bạn thường chơi cầu lông tại tỉnh hoặc thành phố nào |
| C03 | Trong 3 tháng gần đây bạn chơi cầu lông với tần suất nào |
| C04 | Bạn đang dùng những cách nào để tìm người chơi cùng hoặc buổi giao lưu |
| C05 | Bạn gặp các tình huống sau thường xuyên đến mức nào |
| C06 | Khi cân nhắc tham gia một kèo bạn ưu tiên thông tin nào nhất |
| C07 | Hiện tại bạn thường đặt sân bằng cách nào |
| C08 | Bạn từng gặp những vấn đề nào liên quan đến đặt sân trong 3 tháng gần đây |
| C09 | Bạn ưu tiên cách thanh toán nào khi đặt sân trực tuyến |
| C10 | Trải nghiệm của bạn với giải đấu cầu lông trong 12 tháng gần đây là gì |
| C11 | Bạn gặp khó khăn nào khi tham gia hoặc tổ chức giải cầu lông |
| C12 | Bạn muốn được hỗ trợ những công việc nào nhất liên quan đến giải đấu |
| C13 | Hiện bạn có trực tiếp quản lý hoặc kinh doanh sân cầu lông không |
| C14 | Cơ sở bạn đang phụ trách có bao nhiêu sân cầu lông |
| C15 | Bạn hiện dùng cách nào để ghi nhận và quản lý lịch sân |
| C16 | Trong 3 tháng gần đây cơ sở gặp các tình huống sau thường xuyên đến mức nào |
| C17 | Bạn cần các chức năng quản lý sân sau ở mức độ nào |
| C18 | Bạn sẵn sàng áp dụng xác nhận đặt sân tự động sau khi khách thanh toán ở mức độ nào |
| C19 | Nếu có một nền tảng cầu lông mới bạn muốn ưu tiên những nhóm chức năng nào |
| C20 | Những điều gì có thể khiến bạn không sử dụng một nền tảng cầu lông mới |
| C21 | Nếu nền tảng đáp ứng nhu cầu của bạn khả năng bạn dùng thử là bao nhiêu |
| C22 | Theo bạn vấn đề quan trọng nhất mà một nền tảng cầu lông cần giải quyết là gì |

Thang đo tần suất gồm các mức: chưa bao giờ, hiếm khi, thỉnh thoảng, thường xuyên và rất thường xuyên; trường hợp thiếu thông tin được ghi nhận riêng. Mức độ cần thiết được đánh giá từ 1 (không cần thiết) đến 5 (rất cần thiết), kèm lựa chọn chưa rõ hoặc không áp dụng. Câu C06 và C12 cho phép chọn tối đa ba đáp án. Câu hỏi về giải đấu và quản lý sân được phân nhánh theo kinh nghiệm và vai trò của người trả lời. Các lựa chọn “Không gặp vấn đề” hoặc “Chưa có trải nghiệm” được xử lý loại trừ với đáp án mâu thuẫn tại cùng câu.

### D.3. Kết quả tổng hợp làm căn cứ xác định yêu cầu

**Bảng D.2. Nhu cầu và định hướng chức năng**

| Nội dung | Kết quả | Định hướng chức năng |
| --- | --- | --- |
| Khó tìm người phù hợp khu vực/lịch rảnh và khó biết trình độ người chơi mới | Mỗi vấn đề có 18/42 người gặp thường xuyên hoặc rất thường xuyên (42,86%) | Lọc kèo theo khu vực, thời gian và trình độ; cung cấp hồ sơ người chơi |
| Thông tin ưu tiên khi tham gia kèo | Khu vực/sân: 33/41 (80,49%); thời gian và trình độ: mỗi tiêu chí 27/41 (65,85%) | Hiển thị rõ thông tin buổi chơi |
| Khó khăn khi đặt sân | Chờ xác nhận: 22/40 (55%); không biết giờ trống: 14/40 (35%); giá chưa rõ: 12/40 (30%) | Tra cứu lịch trống, công khai giá và xác nhận đặt sân theo thời gian thực |
| Nhóm chức năng ưu tiên | Tìm kèo: 37/49 (75,51%); tìm/đặt sân: 32/49 (65,31%); thanh toán/chia tiền/hoàn tiền: 21/49 (42,86%) | Ưu tiên kết nối người chơi, đặt sân và minh bạch giao dịch |
| Khả năng dùng thử | 32/50 chọn mức 4–5 trên thang 5 (64%) | Có sự quan tâm dùng thử trong mẫu khảo sát |

Trong toàn mẫu, 42% lo ngại độ tin cậy thông tin, 40% lo ngại dữ liệu cá nhân và 22% không muốn nạp tiền vào số dư nội bộ. Các kết quả này là căn cứ chú trọng hồ sơ, thông tin giá/lịch và cách xác nhận thanh toán.

### D.4. Phạm vi thu thập dữ liệu

Dữ liệu khảo sát được lưu trong hồ sơ nghiên cứu của nhóm. Kết quả được trình bày dưới dạng tổng hợp, lược bỏ thông tin liên hệ và nội dung có thể nhận diện người trả lời.

Phương pháp thu thập được ghi nhận trong phụ lục là khảo sát bằng bảng hỏi. Hồ sơ chưa có biên bản phỏng vấn riêng. Kết quả thực nghiệm trải nghiệm trước–sau được trình bày tại Phụ lục H.

**PHỤ LỤC E. BÁO CÁO CHẤT LƯỢNG MÃ NGUỒN**

### E.1. Phạm vi và công cụ

Phạm vi phân tích SonarJS và jscpd gồm mã TS/TSX của backend và frontend, bao gồm seed, script và hàm hỗ trợ trong mã nguồn; loại trừ thư viện phụ thuộc, sản phẩm biên dịch, tệp kiểm thử và migration. Kiểm tra lint bao gồm cả tệp kiểm thử. Số liệu được đo lại ngày 16/12/2026 trên phiên bản `2db39a2e`, thống nhất với Chương 5.

**Bảng E.1. Công cụ và phiên bản của lượt đo**

| Công cụ | Phiên bản | Phạm vi |
|---|---|---|
| ESLint / SonarJS | 9.39.5 / 4.2.3 | 935 tệp TS/TSX trong backend/frontend; recommended profile, ngưỡng cognitive complexity 15. |
| Oxlint | 1.97.0; script frontend local dùng 1.82.0 | Đo backend/frontend bằng 1.97.0; script lint frontend cho cùng 99 cảnh báo, không có lỗi. |
| jscpd | 4.0.5 | Mã TS/TSX backend/frontend; đoạn trùng tối thiểu 5 dòng và 50 token. |
| Gitleaks | 8.24.2 | Lịch sử từ HEAD và bản xuất các tệp được Git theo dõi; cùng phiên bản CI. |
| TypeScript | Backend 7.0.2; frontend 6.0.3 | Backend kiểm tra kiểu trong lượt lint; kết quả build hai thành phần được xác nhận qua CI số 50. |

### E.2. Kết quả phân tích tĩnh và trùng lặp mã

Bảng E.2 tổng hợp kết quả đo; mức nghiêm trọng SonarJS được xác định theo metadata của quy tắc. jscpd bao phủ cả tệp trên 1.000 dòng, với đoạn trùng tối thiểu 5 dòng và 50 token.

**Bảng E.2. Kết quả chất lượng mã**

| Hạng mục | Kết quả | Diễn giải |
| --- | --- | --- |
| SonarJS | 0 Blocker; 0 Critical; 444 Major; 581 Minor; 0 lỗi parser | Tổng 1.025 issue |
| Oxlint backend | 0 lỗi, 0 cảnh báo | Trong phạm vi lượt đo |
| Oxlint frontend | 0 lỗi, 99 cảnh báo | Cảnh báo vẫn cần xử lý hoặc giải trình |
| UI guard | Đạt trên 378 tệp UI | Còn 1 stylesheet cũ |
| jscpd | 246 đoạn; 2.847/107.309 dòng trùng, tương đương 2,65% | Đạt ngưỡng ≤3%; tỷ lệ token trùng 2,21% |

Các cảnh báo frontend còn lại được phân nhóm trong Bảng E.3.

**Bảng E.3. Phân bố 99 cảnh báo frontend**

| Nhóm cảnh báo frontend, Oxlint 1.97.0 | Số lượng |
|---|---:|
| `react(set-state-in-effect)` | 61 |
| `react-hooks(exhaustive-deps)` | 11 |
| `react(only-export-components)` | 7 |
| `react(purity)` | 7 |
| `eslint(no-useless-escape)` | 4 |
| `react(incompatible-library)` | 3 |
| `react(immutability)` | 3 |
| `react(preserve-manual-memoization)` | 3 |
| **Tổng** | **99** |

### E.3. Kết quả quét secret

Gitleaks quét 271 commit trong lịch sử từ HEAD, không có phát hiện ở cả cấu hình có và không có ignore. Trên bản xuất các tệp Git theo dõi có 5 cảnh báo giả, được phân loại trong Bảng E.4; không có secret thật được xác nhận.

Cảnh báo Figma trong bản sao tài liệu báo cáo đã được xử lý bằng cách xóa định danh và gộp lịch sử nhánh báo cáo, không thêm ignore. Nhánh backup local vẫn giữ commit cũ nên kết quả quét mọi ref local có thể khác phạm vi HEAD.

**Bảng E.4. Phân loại các phát hiện trên tệp được theo dõi**

| Vị trí | Vai trò dữ liệu | Phân loại |
|---|---|---|
| `backend/.env.example:61` | Regex khớp biến mẫu rỗng và tên biến kế tiếp. | Biến cấu hình mẫu. |
| `frontend/e2e/admin-users-ui.spec.ts:13` | Mật khẩu giả trong response mock. | Fixture kiểm thử. |
| `backend/src/__tests__/wallet-top-up.test.ts:138` | Idempotency key cố định. | Định danh yêu cầu kiểm thử. |
| `backend/src/__tests__/social-step1-migrations.test.ts:175` | Storage key cố định. | Fixture migration. |
| `docs/architecture/frontend.md:75` | Figma file identifier. | Định danh tài liệu, không phải access token. |


### E.4. Quản lý Git, quy ước và nợ kỹ thuật

Cả 13 tuần đã hoàn tất đều có commit; tuần hiện tại ghi nhận thêm 27 commit. Review hợp lệ do người khác tác giả gửi trước merge, thuộc APPROVED, CHANGES_REQUESTED hoặc COMMENTED. Qua rà soát 71 PR đã merge, có 6 PR có review hợp lệ (8,45%); riêng nhánh đích `main` là 6/27 PR (22,22%). Sáu PR đó là #44, #59, #69, #72, #75 và #77.

PR #79 và #80 không có review hợp lệ trước merge; PR #78 đóng mà không merge nên không tính. Tỷ lệ trên tính theo số PR, chưa phản ánh khối lượng thay đổi. Việc gộp lịch sử nhánh báo cáo cũng không làm thay đổi cách đối chiếu review theo từng PR.

Quy ước triển khai gồm phân lớp backend, giao diện theo phân hệ, TypeScript, kiểm tra đầu vào bằng Zod, quyền truy cập theo vai trò/tài nguyên và xử lý lỗi thống nhất. 

Các hạn chế còn tồn tại gồm cảnh báo frontend/SonarJS, stylesheet cũ, kích thước gói frontend lớn, tỷ lệ review thấp và sự chưa thống nhất giữa tài liệu quy ước với script lint. Kế hoạch xử lý được trình bày tại mục 5.7.

**PHỤ LỤC F. HỒ SƠ KIỂM THỬ**

### F.1. Đối chiếu điều kiện chấp nhận hiện hành

Bảng F.1 liên kết 40 nhóm điều kiện trong Bảng 3.2 với các mã dùng trong hồ sơ kiểm thử lịch sử. Mỗi mã AC-C3-* tham chiếu toàn bộ điều kiện của một dòng yêu cầu, không phải một ca kiểm thử bổ sung. Liên kết có mã lịch sử chỉ xác định nơi tìm bằng chứng; mức bao phủ phải xét từng điều kiện và phiên bản nghiệp vụ. Không tăng số ca, số AC đã kiểm chứng hoặc tỷ lệ đạt từ bảng đối chiếu này.

**Bảng F.1. Ánh xạ điều kiện hiện hành và mã AC lịch sử**

| AC hiện hành | Yêu cầu | Mã đối chiếu | Giới hạn sử dụng bằng chứng |
| --- | --- | --- | --- |
| `AC-C3-01` | UC-AUTH-01 | `AUTH-AC-01`, `AUTH-AC-02`, `AC-SRC-087`, `AC-SRC-091` | Đối chiếu từng điều kiện; mã liên quan không chứng minh toàn bộ nhóm đã đạt. |
| `AC-C3-02` | UC-AUTH-02 | `AC-SRC-096`, `AUTH-AC-03` | Đối chiếu từng điều kiện; mã liên quan không chứng minh toàn bộ nhóm đã đạt. |
| `AC-C3-03` | UC-AUTH-03–06 | `AC-SRC-107`; `AC-SRC-109`, `AC-SRC-110`, `AC-SRC-113`, `AC-SRC-114` | Đối chiếu từng điều kiện; mã liên quan không chứng minh toàn bộ nhóm đã đạt. |
| `AC-C3-04` | UC-PRF-01 | `PRF-AC-03`, `PRF-AC-04` | Đối chiếu từng điều kiện; mã liên quan không chứng minh toàn bộ nhóm đã đạt. |
| `AC-C3-05` | UC-PRF-02–04 | `AC-SRC-142`, `AC-SRC-143`, `AC-SRC-145`, `PRF-AC-01`, `PRF-AC-02` | Đối chiếu từng điều kiện; mã liên quan không chứng minh toàn bộ nhóm đã đạt. |
| `AC-C3-06` | UC-SOC-01–02 | `AC-SRC-150`, `AC-SRC-152`, `AC-SRC-154` | Đối chiếu từng điều kiện; mã liên quan không chứng minh toàn bộ nhóm đã đạt. |
| `AC-C3-07` | UC-SOC-03–04 | `SOC-AC-01` | Đối chiếu từng điều kiện; mã liên quan không chứng minh toàn bộ nhóm đã đạt. |
| `AC-C3-08` | UC-SOC-05–06 | `SOC-AC-01`, `TRN-AC-12` | Đối chiếu từng điều kiện; mã liên quan không chứng minh toàn bộ nhóm đã đạt. |
| `AC-C3-09` | UC-MM-01–02 | `SOC-AC-01` | Đối chiếu từng điều kiện; mã liên quan không chứng minh toàn bộ nhóm đã đạt. |
| `AC-C3-10` | UC-MM-03–05 | `MM-AC-01`, `MM-AC-02` | Đối chiếu từng điều kiện; mã liên quan không chứng minh toàn bộ nhóm đã đạt. |
| `AC-C3-11` | UC-MM-06 | `MM-AC-03` | Quy tắc kèo/thu phí đã đổi; không suy ra đạt từ ca cho thiết kế cũ. Cần bằng chứng đúng điều kiện hiện hành. |
| `AC-C3-12` | UC-MM-07, UC-MM-10 | `MM-AC-04`, `MM-AC-06` | Quy tắc kèo/thu phí đã đổi; không suy ra đạt từ ca cho thiết kế cũ. Cần bằng chứng đúng điều kiện hiện hành. |
| `AC-C3-13` | UC-MM-08 | `MM-AC-05` | Quy tắc kèo/thu phí đã đổi; không suy ra đạt từ ca cho thiết kế cũ. Cần bằng chứng đúng điều kiện hiện hành. |
| `AC-C3-14` | UC-MM-09 | `WAL-AC-01`, `WAL-AC-05` | Quy tắc kèo/thu phí đã đổi; không suy ra đạt từ ca cho thiết kế cũ. Cần bằng chứng đúng điều kiện hiện hành. |
| `AC-C3-15` | UC-MM-11–12, UC-MM-15 | `MM-AC-03`, `MM-AC-04` | Quy tắc kèo/thu phí đã đổi; không suy ra đạt từ ca cho thiết kế cũ. Cần bằng chứng đúng điều kiện hiện hành. |
| `AC-C3-16` | UC-MM-13–14 | `WAL-AC-01`, `WAL-AC-05` | Quy tắc kèo/thu phí đã đổi; không suy ra đạt từ ca cho thiết kế cũ. Cần bằng chứng đúng điều kiện hiện hành. |
| `AC-C3-17` | UC-BK-01–02 | `AC-SRC-043`, `CO-AC-02` | Đối chiếu từng điều kiện; mã liên quan không chứng minh toàn bộ nhóm đã đạt. |
| `AC-C3-18` | UC-BK-03–04 | `AC-SRC-035`, `AC-SRC-036`, `AC-SRC-037`, `WAL-AC-03` | Đối chiếu từng điều kiện; mã liên quan không chứng minh toàn bộ nhóm đã đạt. |
| `AC-C3-19` | UC-BK-05–07 | `AC-SRC-039`, `AC-SRC-040`, `AC-SRC-041`, `AC-SRC-042` | Đối chiếu từng điều kiện; mã liên quan không chứng minh toàn bộ nhóm đã đạt. |
| `AC-C3-20` | UC-OWN-01–03 | `CO-AC-01`, `CO-AC-02`, `CO-AC-05` | Đối chiếu từng điều kiện; mã liên quan không chứng minh toàn bộ nhóm đã đạt. |
| `AC-C3-21` | UC-OWN-04–05 | `CO-AC-03`, `CO-AC-04` | Đối chiếu từng điều kiện; mã liên quan không chứng minh toàn bộ nhóm đã đạt. |
| `AC-C3-22` | UC-OWN-06–12 | `AC-SRC-044`, `AC-SRC-045` | Đối chiếu từng điều kiện; mã liên quan không chứng minh toàn bộ nhóm đã đạt. |
| `AC-C3-23` | UC-WAL-01–02 | `WAL-AC-01`, `WAL-AC-02` | Đối chiếu từng điều kiện; mã liên quan không chứng minh toàn bộ nhóm đã đạt. |
| `AC-C3-24` | UC-WAL-03–04 | `WAL-AC-01`, `WAL-AC-03`, `WAL-AC-04` | Đối chiếu từng điều kiện; mã liên quan không chứng minh toàn bộ nhóm đã đạt. |
| `AC-C3-25` | UC-TRN-01–02 | `TRN-AC-01`, `TRN-AC-02` | Đối chiếu từng điều kiện; mã liên quan không chứng minh toàn bộ nhóm đã đạt. |
| `AC-C3-26` | UC-TRN-03–04 | `TRN-AC-03`, `TRN-AC-04`, `TRN-AC-05`, `TRN-AC-13` | Đối chiếu từng điều kiện; mã liên quan không chứng minh toàn bộ nhóm đã đạt. |
| `AC-C3-27` | UC-TRN-05–06 | `TRN-AC-06`, `TRN-AC-07` | Đối chiếu từng điều kiện; mã liên quan không chứng minh toàn bộ nhóm đã đạt. |
| `AC-C3-28` | UC-TRN-07–09 | `TRN-AC-08`, `TRN-AC-14` | Đối chiếu từng điều kiện; mã liên quan không chứng minh toàn bộ nhóm đã đạt. |
| `AC-C3-29` | UC-TRN-10–11, UC-TRN-14 | `TRN-AC-11`, `TRN-AC-12` | Đối chiếu từng điều kiện; mã liên quan không chứng minh toàn bộ nhóm đã đạt. |
| `AC-C3-30` | UC-TRN-12–13 | `TRN-AC-02`, `TRN-AC-04`, `TRN-AC-09` | Đối chiếu từng điều kiện; mã liên quan không chứng minh toàn bộ nhóm đã đạt. |
| `AC-C3-31` | UC-MSG-01–03 | `MSG-AC-01`, `MSG-AC-02` | Đối chiếu từng điều kiện; mã liên quan không chứng minh toàn bộ nhóm đã đạt. |
| `AC-C3-32` | UC-MSG-04–06 | `MSG-AC-03`, `AC-SRC-082` | Đối chiếu từng điều kiện; mã liên quan không chứng minh toàn bộ nhóm đã đạt. |
| `AC-C3-33` | UC-NTF-01 | `NTF-AC-01`, `NTF-AC-02`, `NTF-AC-03`, `NTF-AC-04`, `NTF-AC-05` | Đối chiếu từng điều kiện; mã liên quan không chứng minh toàn bộ nhóm đã đạt. |
| `AC-C3-34` | UC-RPT-01 | `AC-SRC-024`, `AC-SRC-027` | Đối chiếu từng điều kiện; mã liên quan không chứng minh toàn bộ nhóm đã đạt. |
| `AC-C3-35` | UC-ADM-01–08 | `AC-SRC-001`, `AC-SRC-002`, `AC-SRC-033`, `AC-SRC-111`, `WAL-AC-07` | Đối chiếu từng điều kiện; mã liên quan không chứng minh toàn bộ nhóm đã đạt. |
| `AC-C3-36` | UC-PAR-01–02 | Chưa có mã tương ứng trong ma trận lịch sử | Chưa có ánh xạ lịch sử đầy đủ; không ghi nhận đã được kiểm chứng. |
| `AC-C3-37` | UC-MED-01, UC-LOC-01 | Chưa có mã tương ứng trong ma trận lịch sử | Chưa có ánh xạ lịch sử đầy đủ; không ghi nhận đã được kiểm chứng. |
| `AC-C3-38` | UC-RT-01 | `AC-SRC-064`, `AC-SRC-066`–`AC-SRC-070`, `AC-SRC-078` | 17 bài giao diện local kiểm tra phần giao diện; quyền, ràng buộc và bất biến trình độ cần xét bằng chứng API riêng. |
| `AC-C3-39` | UC-RT-02 | `AC-SRC-066`, `AC-SRC-072`, `AC-SRC-077`, `AC-SRC-079` | Giao diện lịch sử và modal đã hồi quy; ca bất biến cơ sở dữ liệu được ánh xạ mã nguồn, chưa chạy lại trong đợt khôi phục. |
| `AC-C3-40` | UC-RT-03 | `AC-SRC-073`–`AC-SRC-076` | Các bài giao diện kiểm tra hiển thị Player/Admin; không thay thế chạy API kiểm quyền và ngưỡng tổng hợp. |

Bảng đối chiếu giữ được lịch sử kiểm định mà không đồng nhất thiết kế cũ với phạm vi mới. Kết quả chạy bổ sung chỉ được ghi nhận khi có phiên bản, ca kiểm thử và đầu ra thực tế tương ứng.


### F.2. Kiểm chứng đánh giá sau trận sau khi khôi phục giao diện

Phạm vi đánh giá giao lưu được xác nhận ngày 16/12/2026. Bảy ca TC-RT-01–TC-RT-07 trong hồ sơ cũ được đối chiếu lại về phạm vi, không sửa hồi tố kết quả chạy hoặc tự gán đạt cho hành vi chưa kiểm chứng. Bảng F.2 phân biệt mã ca nghiệp vụ, mã nhóm điều kiện hiện hành và bằng chứng của đợt bổ sung.

**Bảng F.2. Đối chiếu kiểm chứng chức năng đánh giá sau trận**

| Ca hoặc nhóm kiểm chứng | Điều kiện liên quan | Bằng chứng và giới hạn |
| --- | --- | --- |
| TC-RT-01, TC-RT-02 | AC-C3-38, AC-C3-39 | API đã có kiểm thử gửi và chống trùng trong mã nguồn; giao diện gửi/nhận phản hồi lặp đã hồi quy với API mô phỏng. Chưa chạy lại bộ API trong đợt khôi phục. |
| TC-RT-03, TC-RT-04 | AC-C3-38 | Có mã kiểm thử chặn tự đánh giá, ngoài trận, chưa hoàn tất và dữ liệu sai; không ghi nhận kết quả chạy mới từ việc chỉ đọc mã. |
| TC-RT-05, TC-RT-06 | AC-C3-39, AC-C3-40 | Có kiểm thử danh sách, quyền tổng hợp và bất biến; giao diện lịch sử, phân trang, lỗi và quyền hiển thị đã hồi quy. Bất biến DB cần kết quả API riêng. |
| TC-RT-07 | AC-C3-38 | Cấu hình local giữ tắt tự điều chỉnh bậc. Ca cũ cố ý bật điều chỉnh không chứng minh yêu cầu mới; chưa ghi nhận đạt cho ca nghiệp vụ này. |
| RT-UI-MODERN-390, RT-UI-MODERN-1280 | AC-C3-38, AC-C3-39 | Hai bài Playwright đạt ở 390 px và 1280 px, kiểm tra chuyển từ trang trận sang kèo mới, mở modal và không tràn ngang; API mô phỏng. |
| Bộ giao diện đầy đủ của đợt bổ sung | Phần giao diện của AC-C3-38–AC-C3-40 | 15 bài hiện có và 2 bài mới đạt, tổng 17/17; không quy đổi thành 17 ca nghiệp vụ độc lập. |
| Kiểm tra với PostgreSQL local | Quyền đọc trận và danh sách chưa đánh giá | Hai buổi mẫu, mỗi buổi ba người chưa đánh giá; không chứa thông tin đăng nhập trong phụ lục. Chỉ xác minh đọc dữ liệu, không giả định đã gửi qua backend thật. |

Những bằng chứng trên bổ sung cho kết quả lịch sử ngày 13/12/2026. Việc người phụ trách sản phẩm chốt giao diện không thay thế phiếu UAT có chữ ký; độ phủ, tỷ lệ tự động hóa và truy vết toàn hệ thống chỉ được cập nhật khi có lượt thống kê cùng phạm vi, phiên bản và đơn vị đếm.

**PHỤ LỤC G. HỒ SƠ CI/CD VÀ TRIỂN KHAI**

### G.1. Liên kết môi trường triển khai và kho lưu trữ

| Hạng mục | Đường dẫn (URL) | Ghi chú xác minh |
| --- | --- | --- |
| Website triển khai (HTTPS) | https://smashpro.cloud | Nginx 1.22.1 + TLS Let's Encrypt trên VPS iNET (Debian 12) |
| Kiểm tra sẵn sàng (Readiness) | https://smashpro.cloud/health/ready | Trả về HTTP 200, kiểm tra PostgreSQL timeout 2.000 ms, `Cache-Control: no-store` |
| Kiểm tra tiến trình (Liveness) | https://smashpro.cloud/health | Trả về HTTP 200 xác nhận tiến trình HTTP đang hoạt động |
| Kho mã nguồn và lịch sử CI/CD | https://github.com/tahnhuy/badminton-platform/actions/workflows/ci.yml | Pipeline 7 chặng tự động |
| Lịch sử triển khai `production` | https://github.com/tahnhuy/badminton-platform/deployments/production | 8 bản ghi GitHub Deployment chính thức tính tới 16/12/2026 |
| Kho ảnh container (`ghcr.io`) | https://github.com/tahnhuy/badminton-platform/pkgs/container/badminton-platform | Ảnh Multi-stage Docker đóng gói tự động từ nhánh `main` |

### G.2. Danh mục tệp cấu hình Pipeline-as-Code và vận hành VPS

| Nhóm cấu hình | Đường dẫn trong repository | Vai trò chính |
| --- | --- | --- |
| Pipeline CI/CD chính | `.github/workflows/ci.yml` | Điều phối 7 chặng từ kiểm tra bảo mật, kiểm thử 4 shard tới triển khai tự động |
| Đóng gói container | `Dockerfile`, `.dockerignore` | Build 3 tầng trên `node:22-bookworm-slim`, cài `ffmpeg`, chạy `USER node`, tích hợp `HEALTHCHECK` |
| Quét bảo mật và phụ thuộc | `scripts/check-security-audit.mjs`, `.gitleaksignore` | Quét Gitleaks, chặn lỗ hổng Critical/High chưa phân loại và chặn tĩnh nhánh `unzipper` |
| Cổng độ phủ mã nguồn | `backend/scripts/merge-coverage.mjs`, `backend/vitest.config.ts` | Gộp bản đồ độ phủ 4 shard và chặn ngưỡng dòng lệnh cốt lõi `>= 70%` |
| Kiểm tra sức khỏe dịch vụ | `backend/src/routes/health/healthRoutes.ts` | Cung cấp `/health` và `/health/ready` kèm phiên bản `REVISION` |
| Cảnh báo và trích xuất số liệu | `scripts/send-discord-alert.mjs`, `scripts/collect-cicd-evidence.mjs` | Gửi cảnh báo Discord kèm thời lượng chạy và tổng hợp lịch sử từ GitHub API |
| Kịch bản vận hành VPS | `scripts/server/deploy.sh`, `rollback.sh`, `smashpro-backup`, `nginx-smashpro.conf` | Triển khai nguyên tử qua symlink `current`, giữ tối đa 5 bản, rollback 1 lệnh và cấu hình Nginx |
| Thu thập nhật ký và giám sát uptime | `docs/guides/log-tap-trung-vector-better-stack.md` | Hướng dẫn cấu hình dịch vụ `smashpro-vector` đẩy nhật ký backend và Nginx về Better Stack, giám sát `/health/ready` mỗi 3 phút và trang trạng thái công khai |

### G.3. Tóm tắt số liệu vận hành tính tới Run #50 (16/12/2026)

Trong giai đoạn `23/11/2026 – 16/12/2026`, pipeline ghi nhận **46 lượt hoàn tất** (41 thành công, 5 thất bại; không tính 4 lượt hủy do concurrency), đạt **89,13%** toàn kỳ và **91,67%** (22/24 lượt) tính từ lần chạy đầu tiên của pipeline 7 chặng (Run #25 – #50). Hệ thống thực hiện **10 lượt** đẩy thành công lên nhánh `main`, trong đó 9/9 lượt có chặng triển khai đều triển khai thành công và 8 lượt được ghi nhận thành bản ghi GitHub Deployment `production`; lượt chốt Run #50 (commit `2db39a2`) hoàn tất toàn bộ 7 chặng trong **12,7 phút**.

**PHỤ LỤC H. HỒ SƠ THỰC NGHIỆM NGƯỜI DÙNG**

### H.1. Cấu trúc công cụ khảo sát và quy tắc ẩn danh

Khảo sát hai vòng thực hiện trên cùng bộ câu hỏi Google Forms gồm bốn phần: Phần A (`C01–C04`) ghi nhận vai trò, tần suất chơi cầu lông, thiết bị sử dụng và chức năng đã trải nghiệm; Phần B (`C05–C07`) ghi nhận kết quả thực hiện 10 kịch bản tác vụ `T01–T10` (theo 4 mức: *hoàn thành độc lập*, *hoàn thành có hỗ trợ*, *không hoàn thành*, *không được giao*) và khó khăn gặp phải; Phần C (`S01–S10`) đo thang điểm SUS tiêu chuẩn; Phần D (`C08–C11`) đo mức độ hài lòng tổng thể (CSAT) và thu thập đề xuất cải tiến. Toàn bộ thông tin cá nhân (tên, email, tài khoản liên hệ) được loại bỏ trước khi lưu trữ và tổng hợp.

### H.2. Bảng tổng hợp dữ liệu ẩn danh hai vòng thực nghiệm

| Hạng mục tổng hợp | Vòng 1 (Trước cải tiến) | Vòng 2 (Sau cải tiến) | Chênh lệch |
| --- | ---: | ---: | ---: |
| Số phiếu hợp lệ (ẩn danh) | 14 phiếu | 11 phiếu | −3 phiếu |
| Tổng lượt tác vụ thực giao (loại *"không được giao"*) | 140 lượt | 91 lượt *(loại 19 lượt không giao)* | −49 lượt |
| Số lượt hoàn thành độc lập | 67 / 140 (47,86%) | 39 / 91 (42,86%) | −5,00 điểm % |
| Số lượt hoàn thành có hỗ trợ | 61 / 140 (43,57%) | 39 / 91 (42,86%) | −0,71 điểm % |
| Tổng hoàn thành (độc lập + có hỗ trợ) | 128 / 140 (91,43%) | 78 / 91 (85,71%) | −5,71 điểm % |
| Số lượt không hoàn thành | 12 / 140 (8,57%) | 13 / 91 (14,29%) | +5,71 điểm % |
| Tổng điểm SUS / Điểm SUS trung bình | 870 / **62,14** | 860 / **78,18** | **+16,04 điểm** |
| Số phiếu hài lòng mức 4–5 (CSAT) | 13 / 14 (92,86%) | 8 / 11 (72,73%) | −20,13 điểm % |

### H.3. Đối chiếu cải tiến đã triển khai giữa hai vòng

Giữa vòng 1 và vòng 2 (giai đoạn `09/12/2026 – 13/12/2026`), nhóm thực hiện đã triển khai 6 nhóm cải tiến trải nghiệm thông qua 11 commit mã nguồn (`e4c2df4`, `70b5258`, `e5d1d2c`, `24b1cca`, `a10f37c`, `b391e11`, `9ac2bed`, `29fdc07`, `760ddbd`, `af0d629`, `53ab5ac`), chi tiết ánh xạ theo từng phản hồi được trình bày tại Bảng 8.2. Hai bảng tính dữ liệu thô đã ẩn danh của hai vòng khảo sát được lưu kèm trong bộ hồ sơ nộp của nhóm.

**PHỤ LỤC I. BÁO CÁO KIỂM TRA TRÙNG LẶP**

Tỷ lệ trùng lặp nội dung văn bản chưa được xác định do hồ sơ chưa có kết quả kiểm tra trên phiên bản báo cáo cuối.

**PHỤ LỤC J. MINH CHỨNG KẾT QUẢ NỔI BẬT**

Tại thời điểm nộp báo cáo, đề tài chưa phát sinh bài báo khoa học, giải thưởng, đăng ký sở hữu trí tuệ hoặc văn bản xác nhận đưa vào vận hành của tổ chức bên ngoài.

**PHỤ LỤC K. HƯỚNG DẪN CÀI ĐẶT VÀ SỬ DỤNG**

### K.1. Điều kiện môi trường

Mã nguồn được tổ chức thành backend và frontend riêng. Môi trường cài đặt cần Git, npm, Node.js `^20.19.0` hoặc `>=22.12.0`, Docker và Docker Compose cho PostgreSQL 16 cục bộ. Chức năng xử lý video cần FFmpeg/FFprobe; chạy E2E theo cấu hình mặc định cần Google Chrome. 

### K.2. Cài đặt môi trường phát triển

Tải mã nguồn và cài thư viện theo lockfile:

```bash
git clone https://github.com/tahnhuy/badminton-platform.git
cd badminton-platform
npm ci
npm ci --prefix backend
npm ci --prefix frontend
```

Với môi trường thiết lập lần đầu, tạo bản cấu hình từ mẫu:

```bash
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
mkdir -p private-uploads
realpath private-uploads
```

Không ghi đè tệp môi trường đã có. Cấu hình PostgreSQL trong `.env` gốc phải khớp `DATABASE_URL` và `DIRECT_URL` trong `backend/.env`; cổng host mặc định là 5433. Đặt `PRIVATE_UPLOADS_DIR` bằng đường dẫn tuyệt đối của thư mục vừa tạo, nằm ngoài `backend/uploads` và có quyền ghi. Thay `PASSWORD_PEPPER` mẫu bằng chuỗi base64 giải mã được ít nhất 32 byte, giữ ổn định khi đã có tài khoản. Có thể tạo bằng:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"
```

Thiết lập `APP_PUBLIC_URL`, các biến OTP/PIN và dịch vụ gửi email/thanh toán theo `.env.example` của phiên bản sử dụng. Thông tin xác thực được lưu trong tệp môi trường riêng. Tích hợp thanh toán SePay và gửi email Resend sử dụng cấu hình dịch vụ tương ứng.

Khởi động cơ sở dữ liệu, áp dụng migration và chạy ứng dụng:

```bash
docker compose up -d postgres
npm run db:migrate
npm run dev
```

Nếu database mới migrate còn trống và cần dữ liệu demo, chạy `npm run db:seed` trước khi khởi động ứng dụng. Không dùng seed/reset để nâng cấp database có dữ liệu cần giữ. Docker Compose hiện chỉ chạy PostgreSQL; frontend/backend chạy bằng Node.js.

**Bảng K.1. Địa chỉ môi trường local**

| Dịch vụ | Địa chỉ |
| --- | --- |
| Frontend | http://localhost:5173 |
| Backend | http://localhost:3000 |
| Liveness | http://localhost:3000/health |
| Readiness | http://localhost:3000/health/ready |

Vite chuyển tiếp `/api` và `/uploads` tới backend; API nghiệp vụ có tiền tố `/api/v1`. Kiểm tra cấu hình Vite và WebSocket khi đổi cổng hoặc sử dụng reverse proxy.

### K.3. Biên dịch và triển khai ứng dụng

```bash
npm run build --prefix backend
npm run build --prefix frontend
npm run start --prefix backend
```

Kết quả build nằm trong `backend/dist` và `frontend/dist`. Production phục vụ frontend qua web server, reverse proxy API/WebSocket đến backend và cấu hình HTTPS. Quy trình nâng cấp môi trường vận hành gồm sao lưu cơ sở dữ liệu và media, áp dụng migration, cập nhật bản build, khởi động dịch vụ và kiểm tra trạng thái sẵn sàng. Phiên bản trước được giữ để phục vụ khôi phục khi phát hành thất bại.

Có thể chạy unit độc lập bằng `npm run test:unit --prefix backend`. Kiểm thử tích hợp cần database kiểm thử riêng; Playwright sử dụng môi trường kiểm thử và tài khoản được chuẩn bị theo từng kịch bản. Không chạy kiểm thử ghi dữ liệu vào production.

### K.4. Hướng dẫn sử dụng

Người dùng truy cập `http://localhost:5173`, đăng nhập vào hệ thống và thực hiện các chức năng theo vai trò người chơi, chủ sân hoặc quản trị viên.

**Bảng K.2. Hướng dẫn các luồng sử dụng chính**

| Vai trò/nhóm chức năng | Trình tự sử dụng | Kết quả cần kiểm tra |
| --- | --- | --- |
| Người chơi — tài khoản | Đăng ký, khảo sát trình độ, xác minh email; đăng nhập và mở hồ sơ | Tài khoản được xác minh; hồ sơ và trình độ hiển thị đúng |
| Người chơi — đặt sân | Tìm cơ sở, chọn ngày/giờ, xem giá, giữ chỗ, xác nhận trả ví, mở lịch sử | Đúng sân/giờ/tiền; thanh toán thành công xác nhận lịch, không cần chủ sân duyệt |
| Người chơi — thiếu số dư | Thử thanh toán bằng tài khoản demo thiếu tiền | Không xác nhận lịch sai; thời hạn giữ chỗ không tự gia hạn |
| Người chơi — hủy lịch | Chọn lịch của mình, xem chính sách rồi xác nhận hủy | Trạng thái và hoàn tiền theo điều kiện; không hoàn lặp |
| Chủ kèo | Tạo bài tuyển N người, chọn phí, xử lý yêu cầu/lời mời rồi chốt danh sách | Chủ không chiếm suất; chốt không tự trừ ví; sân chi tiết có thể để trống |
| Người tham gia kèo | Lọc kèo, gửi yêu cầu/nhận lời mời, xem trạng thái; chủ động xác nhận trả ví hoặc trả trực tiếp | Đúng suất và nghĩa vụ phí; thiếu ví không tự mất suất; lịch sân hủy không tự hủy kèo |
| Người tổ chức giải | Player tạo giải, mở đăng ký, bốc thăm, xếp lịch, nhập kết quả và hoàn tất | Quyền giới hạn trong giải của mình; người thắng chuyển vòng đúng; không ghi nhận tiền/thành tích lặp |
| Cộng đồng | Tạo bài, thêm media, bình luận hoặc phản hồi, mở hồ sơ | Nội dung và quyền sửa/xóa đúng; bài chia sẻ tách khỏi bài tìm kèo |
| Nhắn tin | Mở hội thoại cá nhân/nhóm, gửi văn bản hoặc media, kiểm tra chưa đọc | Đúng người nhận và quyền thành viên; media riêng tư không truy cập ngoài quyền |
| Chủ sân | Quản lý cơ sở/sân, giá, lịch bảo trì, đặt hộ khách và xem doanh thu | Chỉ sửa tài nguyên thuộc quyền; lịch và giá đúng; xử lý sự cố theo chính sách |
| Quản trị viên | Quản lý tài khoản, duyệt cơ sở/hợp tác, xử lý báo cáo và xem tài chính | Đúng phân quyền, trạng thái xử lý và dữ liệu đối soát |

Quyền tổ chức giải thuộc về Player trong phạm vi giải do người đó tạo. Khi chốt kèo, hệ thống cập nhật danh sách và gửi thông báo; người tham gia chủ động xác nhận thanh toán phí.

### K.5. Xử lý sự cố trong quá trình sử dụng

| Hiện tượng | Kiểm tra và cách xử lý |
| --- | --- |
| Backend không kết nối PostgreSQL | Kiểm tra container, cổng 5433, thông tin database và biến kết nối; xác nhận migration đã chạy |
| Frontend gọi API lỗi | Kiểm tra backend đang chạy, cấu hình proxy và cookie theo môi trường |
| Upload/video không hoạt động | Kiểm tra thư mục riêng tư, quyền ghi và FFmpeg/FFprobe; không công khai media riêng tư để xử lý lỗi |
| Không nhận email hoặc nạp tiền không cập nhật | Kiểm tra cấu hình dịch vụ, outbox/webhook và log có che dữ liệu nhạy cảm; không tự cộng tiền thủ công ngoài quy trình |
| Lịch giữ chỗ hết hạn | Tra cứu lại lịch và tạo lượt giữ mới; không tiếp tục thanh toán lượt cũ |
