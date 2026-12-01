**TRƯỜNG ĐẠI HỌC CÔNG NGHỆ KỸ THUẬT TP. HỒ CHÍ MINH KHOA CÔNG NGHỆ THÔNG TIN BỘ MÔN CÔNG NGHỆ PHẦN MỀM** 

[LOGO TRƯỜNG] 

**NGUYỄN VĂN AN – 22110001 TRẦN THỊ BÌNH – 22110002** 

**ĐỀ TÀI:** 

**XÂY DỰNG HỆ THỐNG ĐẶT LỊCH PHÒNG THỰC HÀNH CHO KHOA CÔNG NGHỆ THÔNG TIN** 

**KHÓA LUẬN TỐT NGHIỆP KỸ SƯ CÔNG NGHỆ THÔNG TIN** 

**GIẢNG VIÊN HƯỚNG DẪN** 

**TS. NGUYỄN VĂN X** 

**KHÓA 2022 – 2026** 

TP. HỒ CHÍ MINH, THÁNG 12 NĂM 2026 

**TRƯỜNG ĐẠI HỌC CÔNG NGHỆ KỸ THUẬT TP. HỒ CHÍ MINH KHOA CÔNG NGHỆ THÔNG TIN BỘ MÔN CÔNG NGHỆ PHẦN MỀM** 

[LOGO TRƯỜNG] 

**NGUYỄN VĂN AN – 22110001 TRẦN THỊ BÌNH – 22110002** 

**ĐỀ TÀI:** 

**XÂY DỰNG HỆ THỐNG ĐẶT LỊCH PHÒNG THỰC HÀNH CHO KHOA CÔNG NGHỆ THÔNG TIN** 

**KHÓA LUẬN TỐT NGHIỆP KỸ SƯ CÔNG NGHỆ THÔNG TIN** 

**GIẢNG VIÊN HƯỚNG DẪN** 

**TS. NGUYỄN VĂN X** 

**KHÓA 2022 – 2026** 

TP. HỒ CHÍ MINH, THÁNG 12 NĂM 2026 

**PHIẾU NHẬN XÉT CỦA GIẢNG VIÊN HƯỚNG DẪN** 

**Lưu ý:** Cách dùng mẫu: các khung Hướng dẫn và Ví dụ minh họa chỉ để tham khảo; nhóm <mark>xóa toàn bộ các khung này trước khi nộp. Hãy thay ví dụ bằng nội dung và số liệu thật của đề</mark> tài, đồng thời giữ thứ tự chương, mục để hội đồng dễ đối chiếu với Rubric. 

**Hướng dẫn:** Trang này dành cho bản scan Phiếu nhận xét của giảng viên hướng dẫn (Mẫu 5A). Bản nộp sau khi bảo vệ bắt buộc phải có trang này, đặt ngay sau bìa phụ. 

1 

**PHIẾU NHẬN XÉT CỦA GIẢNG VIÊN PHẢN BIỆN** 

**Hướng dẫn:** Trang này dành cho bản scan Phiếu nhận xét của giảng viên phản biện (Mẫu <mark>5B), có chữ ký xác nhận nhóm đã chỉnh sửa báo cáo theo yêu cầu của hội đồng. Nếu hội</mark> đồng không yêu cầu chỉnh sửa, giảng viên phản biện vẫn ký xác nhận báo cáo đạt yêu cầu. 

2 

# **LỜI CẢM ƠN** 

Chúng em xin chân thành cảm ơn TS. Nguyễn Văn X đã hướng dẫn nhóm trong suốt học kỳ, từ lúc chọn đề tài, xác định sản phẩm cam kết cho đến khi hoàn thiện báo cáo. Những buổi trao đổi hằng tuần giúp chúng em sớm nhận ra các yêu cầu chưa rõ và kịp thời điều chỉnh kế hoạch. 

Chúng em xin cảm ơn quý thầy cô Khoa Công nghệ Thông tin, Trường Đại học Công nghệ Kỹ thuật TP. Hồ Chí Minh đã truyền thụ cho chúng em kiến thức nền tảng để thực hiện đề tài. Chúng em cũng xin cảm ơn các cán bộ quản lý phòng thực hành, các giảng viên và các bạn sinh viên đã dành thời gian trả lời phỏng vấn, điền phiếu khảo sát và dùng thử hệ thống. 

Báo cáo không tránh khỏi những thiếu sót. Chúng em rất mong nhận được ý kiến đóng góp của quý thầy cô để hoàn thiện sản phẩm. 

_TP. Hồ Chí Minh, ngày 10 tháng 12 năm 2026_ **Nhóm sinh viên thực hiện** 

Nguyễn Văn An – Trần Thị Bình 

3 

**TÓM TẮT** 

**Hướng dẫn:** Tóm tắt dài khoảng 150–300 từ, gồm: vấn đề cần giải quyết, cách tiếp cận, sản <mark>phẩm đã xây dựng và các kết quả chính có số liệu (KPI, metric). Không trích dẫn tài liệu và</mark> không dùng hình, bảng trong phần tóm tắt. 

Hiện nay, lịch phòng thực hành của Khoa được đặt qua email và ghi vào một bảng tính dùng chung, nên mỗi yêu cầu thường phải chờ khoảng hai ngày làm việc mới được xác nhận, và tình trạng trùng lịch vẫn xảy ra. Đề tài xây dựng hệ thống đặt lịch phòng thực hành trên nền web cho ba nhóm người dùng: sinh viên, giảng viên và cán bộ quản lý phòng. Trước khi xác định năm KPI nghiệp vụ, nhóm đã khảo sát 42 sinh viên, phỏng vấn 6 người thuộc ba bên liên quan và so sánh ba giải pháp hiện có. Hệ thống có kiến trúc ba lớp (React, Spring Boot và PostgreSQL) và được triển khai tự động lên môi trường staging công khai qua một pipeline sáu chặng. Thực nghiệm với 12 người dùng cho thấy tỷ lệ hoàn thành tác vụ đạt 92%, và điểm SUS tăng từ 71 lên 82 sau một vòng cải tiến. Thời gian cho một lần đặt lịch giảm xuống còn 2,6 phút, và trong bốn tuần chạy thử không còn lịch trùng. Độ phủ dòng lệnh của các mô-đun cốt lõi đạt 76%. 

4 

**ABSTRACT** 

**Hướng dẫn:** Bản tiếng Anh của phần tóm tắt, cùng nội dung và số liệu với bản tiếng Việt. 

Laboratory bookings in the Faculty are currently made by email and entered in a shared spreadsheet, so a request usually takes about two working days to be confirmed, and double bookings still occur. This project builds a web-based laboratory booking system for three groups of users: students, lecturers and laboratory staff. Before fixing five business KPIs, we surveyed 42 students, interviewed six people from three stakeholder groups and compared three existing solutions. The system uses a three-tier architecture with React, Spring Boot and PostgreSQL, and a six-stage pipeline deploys it automatically to a public staging environment. In a test with 12 users, the task completion rate reached 92%, and the SUS score rose from 71 to 82 after one round of improvement. The time needed for one booking fell to 2.6 minutes, and no double bookings occurred during the four-week trial. Line coverage of the core modules reached 76%. 

5 

**MỤC LỤC** 

Nhấn chuột phải vào vùng này và chọn Update Field (hoặc nhấn F9) để cập nhật. 

6 

**DANH MỤC HÌNH** 

Nhấn chuột phải vào vùng này và chọn Update Field (hoặc nhấn F9) để cập nhật. 

7 

**DANH MỤC BẢNG** 

Nhấn chuột phải vào vùng này và chọn Update Field (hoặc nhấn F9) để cập nhật. 

8 

**DANH MỤC CHỮ VIẾT TẮT** 

**Hướng dẫn:** Chỉ liệt kê chữ viết tắt thực sự dùng trong báo cáo, xếp theo thứ tự chữ cái. <mark>Không lạm dụng chữ viết tắt và từ tiếng Anh thông dụng; không viết tắt cụm từ dài hoặc cụm</mark> từ ít xuất hiện. 

|**Chữ viết tắt**|**Ý nghĩa**|
|---|---|
|AC|Acceptance Criteria – tiêu chí chấpnhận|
|CI/CD|Continuous Integration/Continuous Delivery – tích hợp liên tục và<br>chuyểngiao liên tục|
|ERD|EntityRelationshipDiagram – sơ đồ thực thể kết hợp|
|GVHD|Giảngviên hướngdẫn|
|GVPB|Giảngviênphản biện|
|KPI|KeyPerformance Indicator – chỉ số đo lườnghiệuquả|
|LLM|Large Language Model – mô hình ngôn ngữ lớn|
|NFR|Non-functional Requirement –yêu cầuphi chức năng|
|PR|Pull Request –yêu cầugộpmã|
|SDD|Software Design Description – tài liệu thiết kếphần mềm|
|SRS|Software Requirements Specification – đặc tảyêu cầuphần mềm|
|SUS|System UsabilityScale – thangđo khả năngsử dụnghệthống|
|UAT|User Acceptance Testing– kiểm thử chấpnhận người dùng|



9 

**CHƯƠNG 1. ĐỀ CƯƠNG ĐỀ TÀI** 

**Hướng dẫn:** Chương này trình bày lại đề cương đã được giảng viên hướng dẫn duyệt (Mẫu <mark>4) và Bản cam kết sản phẩm cuối cùng cùng bộ metric đánh giá đã chốt trước mốc 50% thời gian (Mẫu 4B). Hội đồng dùng chương này để chấm tiêu chí TC1 và để đối chiếu các chương</mark> sau với mục tiêu, phạm vi đã thống nhất. Bản scan có chữ ký đặt ở Phụ lục A. 

## **1.1. THÔNG TIN CHUNG CỦA ĐỀ TÀI** 

**Bảng 1.1. Thông tin chung của đề tài** 

|**Mục**|**Nội dung**|
|---|---|
|Tên đề tài (tiếng Việt)|Xây dựng hệ thống đặt lịch phòng thực hành cho Khoa Công<br>nghệThôngtin|
|Tên đề tài (tiếng Anh)|Building a Laboratory Booking System for the Faculty of<br>Information Technology|
|Loại đồ án|Khóa luận tốt nghiệp|
|Giảngviên hướngdẫn|TS. Nguyễn Văn X|
|Thời gian thực hiện|01/09/2026 – 15/12/2026 (15 tuần); mốc 50% thời gian:<br>23/10/2026|
|Sinh viên thực hiện|Nguyễn Văn An(22110001),Trần ThịBình(22110002)|
|Repository|https://github.com/to-chuc/ten-repo (đã cấp quyền cho hội<br>đồng)|
|Môi trườngtriển khai|https://staging.ten-mien.example|



## **1.2. BỐI CẢNH VÀ TÍNH CẤP THIẾT** 

**Hướng dẫn:** Mô tả bài toán thực tế: ai đang gặp vấn đề, vấn đề xảy ra ở đâu và ảnh hưởng <mark>đến mức nào. Mỗi nhận định cần dựa trên dữ liệu khảo sát hoặc phỏng vấn ở Mục 1.3, không</mark> dựa trên suy đoán. 

**Ví dụ minh họa (số liệu giả định):** Khoa hiện có 8 phòng thực hành dùng chung cho các <mark>học phần và các nhóm nghiên cứu. Giảng viên đặt phòng bằng cách gửi email cho cán bộ quản lý; cán bộ ghi lịch vào một bảng tính dùng chung rồi trả lời từng email. Theo số liệu nhóm thu thập trong tháng 8/2026, trung bình mỗi yêu cầu đặt phòng phải chờ 2 ngày làm việc mới được xác nhận, và có 6 lần hai lớp bị xếp vào cùng một phòng trong cùng một ca. Sinh viên muốn mượn phòng để làm đồ án thì hầu như không biết phòng nào còn trống. Vì vậy, Khoa cần một hệ thống cho phép xem lịch trống theo thời gian thực, đặt và duyệt lịch</mark> trực tuyến, đồng thời tự động phát hiện lịch trùng. 

1 

**1.3. KHẢO SÁT NHU CẦU VÀ CÁC BÊN LIÊN QUAN** 

**Hướng dẫn:** Mức 5 của TC1 yêu cầu phỏng vấn hoặc khảo sát ít nhất 3 bên liên quan thực <mark>tế, hoặc thu về từ 30 phiếu khảo sát trở lên, kèm biên bản và dữ liệu. Ghi rõ thời gian, hình thức, số người tham gia và nơi lưu minh chứng (Phụ lục D). Thông tin cá nhân của người</mark> tham gia phải được ẩn danh. 

**Bảng 1.2. Tổng hợp khảo sát các bên liên quan** 

|**Bên liên quan**|**Hình thức và số**<br>**lượng**|**Nhu cầu chính**|**Minh chứng**|
|---|---|---|---|
|Cán bộ quản lý<br>phòng thực hành|Phỏng vấn 2 người,<br>tháng 8/2026|Duyệt nhanh, không trùng<br>lịch, có báo cáo sử dụng<br>phòng|Biên bản PV-01,<br>PV-02|
|Giảng viên|Phỏng vấn 3 người,<br>tháng8/2026|Đặt lịch theo học kỳ, nhận<br>thôngbáo khi được duyệt|Biên bản PV-03<br>đến PV-05|
|Văn phòng Khoa|Phỏng vấn 1 người,<br>tháng9/2026|Thống kê mức sử dụng<br>phòngtheo tháng|Biên bản PV-06|
|Sinh viên|Khảo sát trực<br>tuyến,42phiếu|Xem phòng trống, mượn<br>phònglàm đồ án|Dữ liệu khảo sát<br>KS-01|



## **1.4. PHÂN TÍCH CÁC GIẢI PHÁP HIỆN CÓ** 

**Hướng dẫn:** So sánh ít nhất 3 giải pháp hiện có (sản phẩm thương mại, mã nguồn mở hoặc <mark>cách làm thủ công hiện tại) theo cùng một bộ tiêu chí, sau đó nêu rõ khoảng trống mà đề tài giải quyết. Không cần chứng minh giải pháp của nhóm tốt hơn ở mọi tiêu chí; điều quan</mark> trọng là lựa chọn của nhóm phải hợp lý so với nhu cầu đã khảo sát. 

**Bảng 1.3. So sánh các giải pháp hiện có** 

|**Tiêu chí**|**A. Email và**<br>**bảng tính (hiện**<br>**tại)**|**B. Lịch trực**<br>**tuyến dùng**<br>**chung**|**C. Phần mềm**<br>**đặt phòng mã**<br>**nguồn mở**|**Đề tài**|
|---|---|---|---|---|
|Xem phòng trống theo<br>thờigian thực|Không|Có|Có|Có|
|Duyệt theo vai trò|Thủ công|Không|Có|Có|
|Tự động phát hiện lịch<br>trùng|Không|Một phần|Có|Có|
|Đặt lịch lặp theo học<br>kỳ|Không|Có|Một phần|Có|
|Thống kê mức sử<br>dụng phòng|Thủ công|Không|Có|Có|
|Đăng nhập bằng tài<br>khoản của Trường|Không áp dụng|Không|Cần tùy biến|Có|



2 

**Ví dụ minh họa (số liệu giả định):** Giải pháp C đáp ứng phần lớn tiêu chí nhưng phải tùy <mark>biến nhiều mới dùng được tài khoản của Trường và quy trình duyệt hai cấp. Đề tài tập trung</mark> giải quyết chính khoảng trống này. 

## **1.5. MỤC TIÊU VÀ KPI NGHIỆP VỤ** 

**Hướng dẫn:** Chốt ít nhất 5 KPI nghiệp vụ định lượng ngay ở Bước 3 của quy trình và giữ <mark>nhất quán đến khi bảo vệ (Mức 5 của TC1). Mỗi KPI có mã, cách đo, giá trị hiện trạng và giá</mark> trị mục tiêu. Chương 9 báo cáo kết quả đạt được của từng KPI. 

**Ví dụ minh họa (số liệu giả định):** Mục tiêu tổng quát của đề tài là xây dựng và đưa vào <mark>chạy thử hệ thống đặt lịch phòng thực hành trực tuyến, giúp rút ngắn thời gian xử lý yêu cầu</mark> và loại bỏ lịch trùng. Các KPI cụ thể được nêu trong Bảng 1.4. 

**Bảng 1.4. KPI nghiệp vụ của đề tài** 

|**Mã**|**KPI**|**Cách đo**|**Hiện trạng**|**Mục tiêu**|
|---|---|---|---|---|
|KPI-01|Thời gian từ khi gửi yêu<br>cầu đến khi được xác<br>nhận|Nhật ký hệ thống|2 ngày làm<br>việc|≤ 4 giờ làm<br>việc|
|KPI-02|Số lần trùng lịch mỗi<br>tháng|Báo cáo lịch trùng|6 lần|0 lần|
|KPI-03|Thời gian thao tác cho<br>một lần đặt lịch|Đo khi thực<br>nghiệm người dùng|Chưa đo|≤ 3 phút|
|KPI-04|Tỷ lệ yêu cầu đặt phòng<br>gửiqua hệthống|Thống kê trong 4<br>tuần chạythử|0%|≥ 80%|
|KPI-05|Thời gian lập báo cáo sử<br>dụng phònghằngtháng|Phỏng vấn cán bộ<br>quản lý|1 ngày|≤ 15 phút|



## **1.6. ĐỐI TƯỢNG VÀ PHẠM VI ĐỀ TÀI** 

**Hướng dẫn:** Phân định rõ phần làm và phần không làm. Phạm vi phải nhất quán với mục tiêu, với khối lượng công việc và với số sinh viên đã đăng ký (quy tắc G9 của Rubric). 

## **1.6.1. Trong phạm vi** 

- Đặt, sửa và hủy lịch phòng thực hành; đặt lịch lặp theo tuần trong một học kỳ. 

- Quy trình duyệt hai cấp: cán bộ quản lý phòng duyệt, văn phòng Khoa theo dõi và thống kê. 

- Tự động phát hiện lịch trùng và gửi thông báo qua email. 

- Báo cáo mức sử dụng phòng theo tuần và theo tháng. 

3 

## **1.6.2. Ngoài phạm vi** 

- Quản lý thiết bị trong phòng và quy trình sửa chữa thiết bị. 

- Ứng dụng di động riêng (hệ thống chỉ hỗ trợ trình duyệt trên điện thoại). 

- Kết nối với hệ thống đăng ký học phần của Trường. 

## **1.7. PHƯƠNG PHÁP THỰC HIỆN** 

**Hướng dẫn:** Trình bày quy trình phát triển (ví dụ Scrum với sprint 1 tuần), cách quản lý <mark>công việc, công cụ và cách nhóm phối hợp với giảng viên hướng dẫn. Lý do chọn công nghệ</mark> được trình bày chi tiết ở Chương 2. 

**Ví dụ minh họa (số liệu giả định):** Nhóm làm theo Scrum với sprint dài 1 tuần. Backlog <mark>được quản lý trên GitHub Projects; mỗi user story có tiêu chí chấp nhận trước khi được đưa vào sprint. Cuối mỗi sprint, nhóm cập nhật Sổ theo dõi tiến độ (Mẫu 4C) và trao đổi với giảng viên hướng dẫn về kết quả, vướng mắc và kế hoạch tuần tiếp theo. Theo quy ước của nhóm, thay đổi mã nguồn được gộp vào nhánh chính qua Pull Request và cần ít nhất một</mark> thành viên khác review; tỷ lệ tuân thủ thực tế được báo cáo ở Mục 5.5. 

## **1.8. SẢN PHẨM CAM KẾT VÀ BỘ METRIC ĐÁNH GIÁ** 

**Hướng dẫn:** Tóm tắt Bản cam kết sản phẩm cuối cùng và bộ metric đánh giá (Mẫu 4B) mà <mark>nhóm và giảng viên hướng dẫn đã ký trước mốc 50% thời gian. Nếu không có bản cam kết đúng hạn, đồ án không đủ điều kiện bảo vệ (quy tắc G1). Ngưỡng mặc định lấy theo Mục 5 của Rubric; nhóm và giảng viên hướng dẫn có thể điều chỉnh cho phù hợp với đặc thù đề tài</mark> nhưng phải ghi rõ lý do. 

**Ví dụ minh họa (số liệu giả định):** Bản cam kết được ký ngày 20/10/2026, trước mốc 50% <mark>thời gian (23/10/2026). Sản phẩm cuối cùng gồm 12 chức năng cốt lõi (F-01 đến F-12), triển</mark> khai trên môi trường staging công khai. Bộ metric đã cam kết được nêu trong Bảng 1.5. 

**Bảng 1.5. Bộ metric đánh giá đã cam kết** 

|**Tiêu chí**|**Metric**|**Ngưỡng cam kết**|**Nguồn minh chứng**|
|---|---|---|---|
|TC2.1|Tỷ lệ user story có acceptance<br>criteria|100%|Backlog, SRS|
|TC2.1|Số loại sơ đồ thiết kế|≥ 4|SDD,Chương4|
|TC2.1|Số yêu cầu phi chức năng định<br>lượng|≥ 5|SRS, Mục 3.4|
|TC2.2|Tỷ lệ chức năng cốt lõi hoạt<br>động|100% (12/12)|Biên bản demo, UAT|
|TC2.2|Môi trườngsảnphẩm|Stagingcôngkhai|URL triển khai|



4 

|**Tiêu chí**|**Metric**|**Ngưỡng cam kết**|**Nguồn minh chứng**|
|---|---|---|---|
|TC2.3|AI Usage Log|Đủ các mục, đối<br>chiếu được với<br>commit|Phụ lục B|
|TC2.4|Số lỗi lint trên 1000 dòngmã|0|Báo cáo linter|
|TC2.4|Số issue Blocker/Critical từ<br>phân tích tĩnh|0|Báo cáo SonarQube|
|TC2.4|Tỷlệmã trùnglặp|≤ 3%|Báo cáo SonarQube|
|TC2.4|Tỷ lệ thay đổi đi qua Pull<br>Request có review|≥ 90%|Lịch sử Pull Request|
|TC2.5|Độ phủ dòng lệnh của mô-đun<br>cốt lõi|≥ 70%|Báo cáo coverage|
|TC2.5|Tỷ lệ test case được tự động<br>hóa|≥ 70%|Báo cáo chạy test|
|TC2.6|Số chặngtrong pipeline|≥ 6|Tệpcấu hình CI/CD|
|TC2.6|Thời gian từ commit đến khi<br>lên staging|≤ 15 phút|Log pipeline|
|TC2.7|Số người dùng thuộc nhóm<br>mục tiêu|≥ 10|Danh sách ẩn danh|
|TC2.7|Điểm SUS|≥ 80|Phiếu SUS|



## **1.9. KẾ HOẠCH THỰC HIỆN VÀ PHÂN CÔNG CÔNG VIỆC** 

**Hướng dẫn:** Kế hoạch ghi theo tuần, có mốc ký bản cam kết (trước 50% thời gian) và mốc <mark>thực nghiệm người dùng. Nhóm có từ hai sinh viên trở lên phải phân công công việc rõ ràng</mark> cho từng thành viên ngay từ đầu (Bước 2 của quy trình). 

**Bảng 1.6. Kế hoạch thực hiện theo tuần** 

|**Tuần**|**Công việc chính**|**Sảnphẩm hoặc mốc**|
|---|---|---|
|1–2|Khảo sát, phỏng vấn các bên liên quan; so<br>sánh cácgiảipháphiện có|Biên bản phỏng vấn, dữ liệu<br>khảo sát|
|3–4|Đặc tả yêu cầu, viết user story và acceptance<br>criteria|SRS phiên bản 1.0|
|5–6|Thiết kế kiến trúc, dữ liệu và giao diện;<br>dựng pipeline CI|SDD phiên bản 1.0; pipeline<br>build và test|
|7|Chốt sản phẩm cuối cùng và bộ metric|Bản cam kết (Mẫu 4B) có<br>chữ ký|
|8–11|Xây dựng các chức năng F-01 đến F-12; viết<br>kiểm thử tựđộng|Bản phát hành trên staging|
|12|Thực nghiệm người dùng vòng 1|Biên bản thực nghiệm, điểm<br>SUS|
|13|Cải tiến theophản hồi và đo lại|Báo cáo so sánh trước – sau|



5 

|**Tuần**|**Công việc chính**|**Sảnphẩm hoặc mốc**|
|---|---|---|
|14–15|Hoàn thiện báo cáo, kiểm tra trùng lặp,<br>|Báo cáo và hồ sơ minh|
||chuẩn bịbảo vệ|chứng|



**Bảng 1.7. Phân công công việc** 

|**Thành viên**|**Nhiệm vụ chính**|**Sảnphẩm bàngiao**|
|---|---|---|
|Nguyễn Văn An|Backend, cơ sở dữ liệu, pipeline CI/CD|API, lược đồ dữ liệu, tệp<br>cấu hìnhpipeline|
|Trần Thị Bình|Frontend, kiểm thử, thực nghiệm người<br>dùng|Giao diện, bộ test E2E,<br>báo cáo thực nghiệm|



## **1.10. THEO DÕI TIẾN ĐỘ VÀ CÁC THAY ĐỔI SO VỚI ĐỀ CƯƠNG** 

**Hướng dẫn:** Tóm tắt số lần báo cáo tiến độ với giảng viên hướng dẫn. Yêu cầu tối thiểu là 1 <mark>lần/tuần; dưới 0,5 lần/tuần sẽ bị giảm một mức ở TC2.2 và TC2.4 (quy tắc G2). Mọi thay đổi</mark> về thiết kế hoặc phạm vi phải được ghi lại kèm lý do và người duyệt. 

**Ví dụ minh họa (số liệu giả định):** Trong 15 tuần, nhóm báo cáo tiến độ 16 lần (khoảng 1,07 lần/tuần). Các thay đổi so với đề cương được ghi trong Bảng 1.8. 

**Bảng 1.8. Nhật ký thay đổi so với đề cương** 

|**Ngày**|**Thay đổi**|**Lý do**|**Người**<br>**duyệt**|
|---|---|---|---|
|06/10/202<br>6|Bỏ chức năng đặt lịch qua ứng<br>dụngnhắn tin|Không có API chính thức; ưu<br>tiên thôngbáoqua email|GVHD|
|03/11/202<br>6|Thay hàng đợi gửi email bằng<br>tác vụ chạynền theo lịch|Giảm số thành phần phải vận<br>hành|GVHD|



## **1.11. BỐ CỤC CỦA BÁO CÁO** 

**Hướng dẫn:** Giới thiệu ngắn nội dung của từng chương còn lại. 

**Ví dụ minh họa (số liệu giả định):** Ngoài chương này, báo cáo còn 8 chương. Chương 2 <mark>trình bày cơ sở lý thuyết và công nghệ. Chương 3 và Chương 4 lần lượt trình bày phân tích nghiệp vụ và thiết kế hệ thống. Chương 5 mô tả sản phẩm đã xây dựng, cách quản lý chất lượng mã nguồn và cách nhóm kiểm soát việc dùng AI. Chương 6 và Chương 7 lần lượt dành cho kiểm thử và triển khai CI/CD. Chương 8 báo cáo kết quả thực nghiệm với người dùng.</mark> Chương 9 đối chiếu kết quả với các KPI đã cam kết và nêu hướng phát triển. 

6 

**CHƯƠNG 2. CƠ SỞ LÝ THUYẾT VÀ CÔNG NGHỆ** 

**Hướng dẫn:** Chỉ trình bày kiến thức thực sự dùng trong đề tài, có dẫn nguồn; tránh chép lại <mark>giáo trình. Mức 5 của TC4 yêu cầu sử dụng và vận dụng ít nhất 5 tài liệu ngoại ngữ chất lượng (sách chuyên khảo, bài báo khoa học, tiêu chuẩn ISO/IEEE, tài liệu kỹ thuật chính</mark> thức), đồng thời tóm tắt và phản biện được khi hội đồng hỏi. 

## **2.1. CÁC KHÁI NIỆM VÀ MÔ HÌNH NỀN TẢNG** 

**Hướng dẫn:** Ví dụ: mô hình chất lượng phần mềm, user story và acceptance criteria, kiến <mark>trúc phân lớp, CI/CD, thang đo SUS. Với mỗi khái niệm, nêu lý do đề tài cần dùng đến khái</mark> niệm đó. 

**Ví dụ minh họa (số liệu giả định):** Nhóm dùng mô hình chất lượng sản phẩm của ISO/IEC <mark>25010 [6] để chọn các yêu cầu phi chức năng ở Mục 3.4, tập trung vào hiệu năng, bảo mật và khả năng sử dụng. User story được viết theo cấu trúc của Cohn [4]; mỗi story kèm tiêu chí chấp nhận dạng Given–When–Then. Khả năng sử dụng được đo bằng thang SUS [3], và</mark> điểm SUS được diễn giải theo nghiên cứu của Bangor và cộng sự [2]. 

## **2.2. CÔNG NGHỆ SỬ DỤNG VÀ LÝ DO LỰA CHỌN** 

**Hướng dẫn:** Với mỗi thành phần, nêu lý do chọn công nghệ và các phương án đã cân nhắc. Đây cũng là nội dung hội đồng thường hỏi khi chấm TC2.1 và TC5. 

**Bảng 2.1. Công nghệ sử dụng và lý do lựa chọn** 

|**Thành phần**|**Công nghệ**|**Lý do lựa chọn**|**Phương án đã cân**<br>**nhắc**|
|---|---|---|---|
|Giao diện|React|Nhóm đã có kinh nghiệm; có<br>nhiều thư viện hiển thịlịch|Vue, Angular|
|Dịch vụ<br>backend|Spring Boot|Hỗ trợ tốt xác thực, giao<br>dịch và kiểm thử tích hợp|Node.js với NestJS|
|Cơ sở dữ liệu|PostgreSQL|Có ràng buộc loại trừ để<br>chặn lịch trùng ngay ở tầng<br>dữ liệu|MySQL|
|CI/CD|GitHub Actions|Gắn sẵn với repository; có<br>hạn mức miễnphí đủ dùng|GitLab CI, Jenkins|
|Triển khai|Docker trên<br>máychủ ảo|Đóng gói nhất quán giữa môi<br>trườnglocal và staging|Dịch vụ PaaS|



## **2.3. TỔNG HỢP TÀI LIỆU NGOẠI NGỮ ĐÃ VẬN DỤNG** 

**Hướng dẫn:** Bảng này giúp hội đồng thấy rõ tài liệu nào được vận dụng vào phần nào của đề tài. 

7 

**Bảng 2.2. Tài liệu ngoại ngữ đã vận dụng** 

|**Tài liệu**|**Nội dung vận dụng**|**Vị trí trong báo cáo**|
|---|---|---|
|[7]|Quy trình kỹ thuật yêu cầu; phân loại yêu<br>cầu chức năngvàphi chức năng|Chương 3|
|[6]|Mô hình chất lượng sản phẩm làm khung<br>choyêu cầuphi chức năng|Mục 3.4|
|[4]|Cấu trúc user storyvà tiêu chí chấpnhận|Mục 3.3|
|[5]|Thiết kếpipeline triển khai và cách rollback|Chương7|
|[3], [2]|Thangđo SUS và cách diễngiải điểm|Chương8|



8 

**CHƯƠNG 3. PHÂN TÍCH NGHIỆP VỤ VÀ ĐẶC TẢ YÊU CẦU** 

**Hướng dẫn:** Chương này là phần chính của tiêu chí TC2.1. Mức 5 yêu cầu: 100% user story <mark>hoặc use case có acceptance criteria; có mô hình quy trình nghiệp vụ, quy tắc nghiệp vụ và từ điển dữ liệu đầy đủ; có ít nhất 5 yêu cầu phi chức năng với ràng buộc định lượng. Tài liệu</mark> SRS đầy đủ nằm trong hồ sơ minh chứng; chương này trình bày các nội dung chính. 

## **3.1. MÔ HÌNH QUY TRÌNH NGHIỆP VỤ** 

**Hướng dẫn:** Vẽ quy trình hiện tại (as-is) và quy trình đề xuất (to-be) bằng BPMN hoặc sơ đồ hoạt động UML, chỉ rõ bước nào được hệ thống tự động hóa. 



<!-- Start of picture text -->
[Chèn hình tại đây]<br><!-- End of picture text -->

**Hình 3.1. Quy trình đặt và duyệt lịch phòng thực hành đề xuất (to-be)** 

## **3.2. QUY TẮC NGHIỆP VỤ** 

**Bảng 3.1. Quy tắc nghiệp vụ** 

|**Mã**|**Quy tắc**|
|---|---|
|BR-01|Trong cùng một khoảng thời gian, mỗi phòng chỉ có một lịch được<br>duyệt.|
|BR-02|Mỗi sinh viên được đặt phòng tối đa 4 giờ mỗi tuần, và giảng viên phải<br>xác nhận mục đích sử dụng.|
|BR-03|Yêu cầu chưa được duyệt sau 24 giờ sẽ tự động chuyển lên văn phòng<br>Khoa.|
|BR-04|Lịch học theo thời khóa biểu được ưu tiên hơn lịch mượn phòng đột<br>xuất.|



## **3.3. YÊU CẦU CHỨC NĂNG** 

**Hướng dẫn:** Viết user story theo mẫu “Là <vai trò>, tôi muốn <chức năng> để <giá trị>”. Mỗi story có acceptance criteria kiểm chứng được và được truy vết tới test case ở Chương 6. 

**Bảng 3.2. Ví dụ user story và acceptance criteria** 

|**Mã**|**User story**|**Acceptance criteria**|
|---|---|---|
|US-03|Là giảng viên, tôi muốn đặt lịch<br>|Given phòng còn trống ở mọi buổi,<br>|
||lặp hằng tuần cho cả học kỳ để<br>|When giảng viên chọn lặp 15 tuần, Then<br>|
||không phải đặt lại từng buổi.|hệ thống tạo 15 lịch chờ duyệt. Given có<br>buổi bị trùng, When giảng viên gửi yêu|



9 

|**Mã**|**User story**|**Acceptance criteria**|
|---|---|---|
|||cầu, Then hệ thống liệt kê các buổi trùng<br>và khôngtạo lịch nào.|
|US-07|Là cán bộ quản lý phòng, tôi<br>muốn duyệt nhiều yêu cầu cùng<br>lúc để xử lý nhanh vào đầu học<br>kỳ.|Given các yêu cầu không trùng nhau,<br>When cán bộ chọn và duyệt, Then mọi<br>yêu cầu chuyển sang trạng thái đã duyệt<br>và người gửi nhận email trong vòng 1<br>phút.|



## **3.4. YÊU CẦU PHI CHỨC NĂNG** 

**Bảng 3.3. Yêu cầu phi chức năng định lượng** 

|**Mã**|**Nhóm**|**Yêu cầu**|
|---|---|---|
|NFR-01|Hiệu năng|95% yêu cầu tra cứu lịch có thời gian phản hồi ≤<br>500 ms với 200 người dùngđồngthời.|
|NFR-02|Khả dụng|Hệ thống hoạt động ≥ 99% thời gian trong giờ hành<br>chính của 4 tuần chạythử.|
|NFR-03|Bảo mật|Không lưu mật khẩu và token ở dạng rõ; mọi API,<br>trừ API đăngnhập,đềuyêu cầu xác thực.|
|NFR-04|Bảo mật|Kết quả quét thư viện phụ thuộc ở lần build cuối<br>khôngcó lỗ hổngtừ mức High trở lên.|
|NFR-05|Khả năng sử dụng|Người dùng mới hoàn thành một lần đặt lịch trong ≤<br>3phút mà khôngcần hướngdẫn.|
|NFR-06|Tương thích|Giao diện hiển thị đúng trên màn hình có chiều rộng<br>từ 360px trở lên.|



## **3.5. TỪ ĐIỂN DỮ LIỆU** 

**Bảng 3.4. Trích từ điển dữ liệu của thực thể Booking** 

|**Thuộc tính**|**Kiểu dữ liệu**|**Mô tả và ràng buộc**|
|---|---|---|
|id|UUID|Khóa chính|
|room_id|UUID|Khóa ngoại tới Room;bắt buộc|
|time_range|tstzrange|Khoảng thời gian sử dụng; không giao với<br>lịch đã duyệt khác của cùng phòng|
|status|enum|PENDING, APPROVED, REJECTED,<br>CANCELLED|
|requested_by|UUID|Khóa ngoại tới User;ngườigửiyêu cầu|



10 

**CHƯƠNG 4. THIẾT KẾ HỆ THỐNG** 

**Hướng dẫn:** Mức 5 của TC2.1 yêu cầu ít nhất 4 loại sơ đồ thiết kế (ví dụ: ngữ cảnh, thành <mark>phần, ERD hoặc lớp, tuần tự, triển khai), và các sơ đồ phải khớp 100% với mã nguồn khi hội</mark> đồng đối chiếu ngẫu nhiên. Mỗi sơ đồ cần có tên và được dẫn chiếu trong nội dung. 

## **4.1. SƠ ĐỒ NGỮ CẢNH** 



**Hình 4.1. Sơ đồ ngữ cảnh của hệ thống đặt lịch phòng thực hành** 

## **4.2. KIẾN TRÚC VÀ SƠ ĐỒ THÀNH PHẦN** 

**Ví dụ minh họa (số liệu giả định):** Hệ thống chia thành ba lớp: giao diện React, dịch vụ <mark>Spring Boot và cơ sở dữ liệu PostgreSQL (Hình 4.2). Dịch vụ backend gồm các mô-đun Booking, Room, Approval, Notification và Report; mỗi mô-đun có lớp controller, service và</mark> repository riêng. 



**Hình 4.2. Sơ đồ thành phần của hệ thống** 

## **4.3. THIẾT KẾ DỮ LIỆU** 



**Hình 4.3. Sơ đồ thực thể kết hợp (ERD)** 

11 

## **4.4. SƠ ĐỒ TUẦN TỰ CỦA LUỒNG CHÍNH** 

_[Chèn hình tại đây]_ 

**Hình 4.4. Sơ đồ tuần tự của luồng đặt lịch lặp theo học kỳ** 

## **4.5. SƠ ĐỒ TRIỂN KHAI** 

_[Chèn hình tại đây]_ 

**Hình 4.5. Sơ đồ triển khai trên môi trường staging** 

## **4.6. QUYẾT ĐỊNH THIẾT KẾ VÀ ĐÁNH ĐỔI** 

**Hướng dẫn:** Ghi lại các quyết định kiến trúc quan trọng, phương án đã cân nhắc và lý do chọn. Mọi thay đổi thiết kế trong quá trình làm phải được ghi nhận trong báo cáo tiến độ. 

**Bảng 4.1. Các quyết định thiết kế chính** 

|**Quyết định**|**Phương án đã**<br>**cân nhắc**|**Lý do chọn**|**Đánh đổi chấp**<br>**nhận**|
|---|---|---|---|
|Chặn lịch trùng bằng<br>ràng buộc loại trừ<br>của PostgreSQL|Kiểm tra ở<br>tầng service|Bảo đảm đúng cả khi có<br>nhiều yêu cầu đồng thời|Phụ thuộc vào<br>PostgreSQL|
|Một ứng dụng duy<br>nhất, chia mô-đun rõ<br>ràng|Microservices|Nhóm 2 người, thời gian<br>15 tuần; dễ triển khai và<br>kiểm thử|Khó mở rộng riêng<br>từng mô-đun|



## **4.7. ĐỐI CHIẾU THIẾT KẾ VỚI MÃ NGUỒN** 

**Bảng 4.2. Đối chiếu sơ đồ thiết kế với mã nguồn** 

|**Sơ đồ**|**Vị trí trong mã nguồn**|
|---|---|
|Sơ đồ thành phần (Hình 4.2)|backend/src/main/java/…/booking, approval,<br>notification,report|
|ERD(Hình 4.3)|backend/src/main/resources/db/migration|
|Sơ đồ triển khai(Hình 4.5)|deploy/docker-compose.staging.yml|



12 

# **CHƯƠNG 5. XÂY DỰNG SẢN PHẨM VÀ QUẢN LÝ CHẤT LƯỢNG MÃ NGUỒN** 

**Hướng dẫn:** Chương này phục vụ các tiêu chí TC2.2 (mức độ hoàn thiện sản phẩm), TC2.3 <mark>(làm chủ và kiểm soát việc dùng LLM/Agentic AI) và TC2.4 (chất lượng mã nguồn). Mọi số</mark> liệu phải lấy từ công cụ đo và có minh chứng trong phụ lục hoặc repository. 

## **5.1. KẾT QUẢ XÂY DỰNG SO VỚI CAM KẾT** 

**Bảng 5.1. Trạng thái các chức năng cốt lõi đã cam kết (trích)** 

|**Mã**|**Chức năng**|**Trạng**<br>**thái**|**Minh chứng**|
|---|---|---|---|
|F-01|Đăng nhập bằng tài khoản của<br>Trường|Hoạt động|Video demo, test E2E-01|
|F-03|Đặt lịch lặptheo học kỳ|Hoạt động|Test E2E-04,US-03|
|F-07|Duyệt nhiềuyêu cầu cùnglúc|Hoạt động|Test E2E-09, US-07|
|F-12|Báo cáo mức sử dụng phòng<br>hằngtháng|Hoạt động|Ảnh chụp màn hình, test<br>API-21|



**Ví dụ minh họa (số liệu giả định):** Nhóm hoàn thành 12/12 chức năng cốt lõi đã cam kết <mark>(100%). Hệ thống chạy trên môi trường staging công khai từ ngày 10/11/2026 và được 3 cán</mark> bộ quản lý phòng dùng thử trong 4 tuần. 

## **5.2. GIAO DIỆN VÀ XỬ LÝ CÁC TRƯỜNG HỢP BIÊN** 

**Hướng dẫn:** Trình bày các màn hình chính theo luồng nghiệp vụ, không cần liệt kê mọi màn <mark>hình. Nêu cách hệ thống kiểm tra dữ liệu, phân quyền, ghi log và xử lý trạng thái biên như dữ</mark> liệu rỗng, mất mạng hoặc hết thời gian chờ. 

_[Chèn hình tại đây]_ 

**Hình 5.1. Màn hình lịch phòng theo tuần** 

## **5.3. TỔ CHỨC MÃ NGUỒN VÀ QUY ƯỚC LẬP TRÌNH** 

**Ví dụ minh họa (số liệu giả định):** Mã nguồn được tổ chức theo mô-đun nghiệp vụ. Nhóm <mark>dùng quy ước Google Java Style cho backend và một cấu hình ESLint, Prettier dùng chung</mark> cho frontend; các quy ước được ghi trong tệp CONTRIBUTING.md của repository. 

13 

## **5.4. PHÂN TÍCH TĨNH VÀ QUÉT SECRET** 

**Bảng 5.2. Kết quả phân tích tĩnh và quét secret ở lần build cuối** 

|**Metric**|**Công cụ**|**Cam kết**|**Kếtquả**|
|---|---|---|---|
|Số lỗi lint trên 1000 dòngmã|Checkstyle,ESLint|0|0|
|Số issue mức Blocker/Critical|SonarQube|0|0|
|Tỷlệmã trùnglặp|SonarQube|≤ 3%|2,1%|
|Số secret hoặc khóa API lộ trong<br>repository|gitleaks|0|0|



## **5.5. QUY TRÌNH LÀM VIỆC VỚI GIT** 

**Hướng dẫn:** Báo cáo tỷ lệ tuần có commit và tỷ lệ thay đổi đi qua Pull Request có review; <mark>mô tả quy tắc đặt tên nhánh và commit message. Số liệu phải lấy từ lịch sử Git, không ước</mark> lượng. 

**Ví dụ minh họa (số liệu giả định):** Trong 15 tuần, có 14 tuần có commit (93%). Có 118/124 <mark>thay đổi (95%) được gộp qua Pull Request có ít nhất một lượt review. Commit message theo</mark> quy ước Conventional Commits. 

## **5.6. SỬ DỤNG VÀ KIỂM SOÁT LLM/AGENTIC AI** 

**Hướng dẫn:** Sinh viên được phép dùng LLM và Agentic AI; điều hội đồng đánh giá là mức <mark>độ làm chủ. Trình bày công cụ đã dùng, phạm vi sử dụng, quy trình kiểm soát đầu ra (checklist review, đối chiếu tài liệu chính thức, kiểm tra giấy phép mã nguồn, không đưa dữ liệu nhạy cảm vào prompt) và các lỗi của AI mà nhóm tự phát hiện. Mức 5 yêu cầu nêu được ít nhất 5 lỗi hoặc ảo giác của AI, kèm phân tích nguyên nhân và commit sửa lỗi. Nhật ký đầy đủ đặt ở Phụ lục B và phải đối chiếu được với lịch sử commit; nếu kê khai mâu thuẫn với lịch sử Git hoặc với phần trả lời vấn đáp, tiêu chí TC2.3 bị chấm 0 điểm (quy tắc G4). Nếu</mark> không dùng AI, thay mục này bằng Bản cam kết không sử dụng AI. 

**Ví dụ minh họa (số liệu giả định):** Nhóm dùng một trợ lý lập trình để sinh khung mã, viết <mark>test mẫu và rà soát tài liệu. Trước khi tạo Pull Request, một thành viên đọc lại từng đoạn mã</mark> do AI sinh ra theo checklist. Một số lỗi tiêu biểu được nêu trong Bảng 5.3. 

**Bảng 5.3. Một số lỗi của AI đã phát hiện và sửa** 

|**STT**|**Lỗi của AI**|**Cách phát hiện**|**Nguyên nhân**|**Commit**<br>**sửa**|
|---|---|---|---|---|
|1|Gợi ý một phương thức<br>đã bị loại bỏ của thư viện<br>xác thực|Build báo cảnh báo<br>deprecated; đối<br>chiếu tài liệu chính<br>thức|Dữ liệu huấn luyện<br>cũ hơn phiên bản<br>thư viện đang dùng|a1b2c3d|



14 

|**STT**|**Lỗi của AI**|**Cách phát hiện**|**Nguyên nhân**|**Commit**<br>**sửa**|
|---|---|---|---|---|
|2|Câu truy vấn kiểm tra<br>trùng lịch bỏ sót trường<br>hợp hai khoảng thời gian<br>chạm nhau ở biên|Test đơn vị với dữ<br>liệu biên|Prompt không nêu<br>rõ quy ước khoảng<br>đóng – mở|e4f5a6b|
|3|Sinh cấu hình CORS chấp<br>nhận mọi origin|Review Pull<br>Request theo<br>checklist bảo mật|Mã mẫu chỉ phù hợp<br>với môi trường phát<br>triển|c7d8e9f|



**Lưu ý:** Bảng trên chỉ là ví dụ. Nhóm cần liệt kê đầy đủ các lỗi thực tế đã gặp, mỗi lỗi có commit sửa tương ứng. 

## **5.7. TÀI LIỆU KỸ THUẬT VÀ NỢ KỸ THUẬT** 

**Hướng dẫn:** Mô tả README, hướng dẫn cài đặt, sơ đồ triển khai và danh mục nợ kỹ thuật kèm kế hoạch xử lý. 

**Bảng 5.4. Danh mục nợ kỹ thuật** 

|**STT**|**Nội dung**|**Mức ảnh hưởng**|**Kế hoạch xử lý**|
|---|---|---|---|
|1|Mô-đun Report chưa có cache; truy<br>vấn chậm khi dữ liệu dài hơn 1 năm|Trung bình|Thêm bảng tổng hợp<br>theo tháng|
|2|Chưa có kiểm thử hiệu năng tự động<br>trong pipeline|Thấp|Thêm chặng kiểm thử<br>tải sau khi lên staging|



15 

**CHƯƠNG 6. KIỂM THỬ PHẦN MỀM** 

**Hướng dẫn:** Chương này phục vụ tiêu chí TC2.5. Mức 5 yêu cầu: có kế hoạch kiểm thử rõ <mark>ràng; triển khai ít nhất 4 tầng kiểm thử, chọn trong các tầng unit, integration, API, E2E/UI và phi chức năng; độ phủ dòng lệnh của mô-đun cốt lõi từ 70% trở lên; từ 70% test case được tự động hóa; 100% test pass ở lần chạy CI cuối; không còn defect mức Critical/Blocker khi bảo</mark> vệ; test case truy vết được tới acceptance criteria và bao phủ cả ca âm, ca biên. 

## **6.1. KẾ HOẠCH KIỂM THỬ** 

**Ví dụ minh họa (số liệu giả định):** Kế hoạch kiểm thử xác định phạm vi (12 chức năng cốt <mark>lõi và 6 yêu cầu phi chức năng), môi trường (CI và staging), tiêu chí bắt đầu, tiêu chí kết thúc</mark> và vai trò của từng thành viên. Tài liệu đầy đủ đặt ở Phụ lục F. 

## **6.2. CÁC TẦNG KIỂM THỬ** 

**Bảng 6.1. Các tầng kiểm thử đã triển khai** 

|**Tầng**|**Công cụ**|**Số test case**|**Tự động hóa**|
|---|---|---|---|
|Unit|JUnit 5,Vitest|186|100%|
|Integration|SpringBoot Test,Testcontainers|42|100%|
|API|Postman,Newman|64|100%|
|E2E/UI|Playwright|28|100%|
|Phi chức năng|k6 (hiệu năng), OWASP ZAP (bảo<br>mật)|6|4/6|
|Kiểm thử thủ công|Kịch bản viết sẵn|20|0%|



**Ví dụ minh họa (số liệu giả định):** Tổng cộng có 346 test case, trong đó 324 test case được tự động hóa (93,6%). 

## **6.3. TRUY VẾT TEST CASE VỚI ACCEPTANCE CRITERIA** 

**Bảng 6.2. Ví dụ ma trận truy vết** 

|**User story**|**Acceptance criteria**|**Test case**|
|---|---|---|
|US-03|AC-03.1,AC-03.2|UT-BK-12,IT-BK-04,E2E-04|
|US-07|AC-07.1|IT-AP-02,E2E-09|



## **6.4. KẾT QUẢ KIỂM THỬ** 

**Bảng 6.3. Kết quả kiểm thử so với cam kết** 

|**Metric**|**Cam kết**||**Kếtquả**|
|---|---|---|---|
|Độ phủ dònglệnh của mô-đun cốt lõi|≥ 70%|76%||



16 

|**Metric**|**Cam kết**|**Kếtquả**|
|---|---|---|
|Tỷlệtest case được tựđộnghóa|≥ 70%|93,6%|
|Tỷlệtestpass ở lần chạyCI cuối|100%|100%|
|Số defect Critical/Blocker còn tồn|0|0|



## **6.5. QUẢN LÝ DEFECT** 

**Ví dụ minh họa (số liệu giả định):** Defect được ghi trên GitHub Issues với nhãn mức độ và <mark>trạng thái. Trong kỳ, nhóm ghi nhận 37 defect (2 Critical, 9 Major, 26 Minor). Toàn bộ defect</mark> Critical và Major đã được sửa, và mỗi defect đều có regression test đi kèm. 

17 

**CHƯƠNG 7. TRIỂN KHAI CI/CD VÀ VẬN HÀNH** 

**Hướng dẫn:** Chương này phục vụ tiêu chí TC2.6. Mức 5 yêu cầu: pipeline có ít nhất 6 chặng <mark>(build, lint hoặc phân tích tĩnh, test, quét bảo mật và thư viện phụ thuộc, đóng gói Docker, triển khai tự động); tỷ lệ build thành công từ 90% trở lên; ít nhất 10 lần triển khai tự động, trải đều theo tiến độ; thời gian từ commit đến khi lên staging không quá 15 phút; quản lý secret qua cơ chế của nền tảng; có đánh phiên bản, khả năng rollback và giám sát sau triển</mark> khai. 

## **7.1. PIPELINE CI/CD** 



<!-- Start of picture text -->
[Chèn hình tại đây]<br><!-- End of picture text -->

**Hình 7.1. Các chặng của pipeline CI/CD** 

**Bảng 7.1. Các chặng của pipeline** 

|**STT**|**Chặng**|**Công cụ**|**Điều kiện qua chặng**|
|---|---|---|---|
|1|Build|Maven,Vite|Biên dịch thành công|
|2|Lint và phân tích<br>tĩnh|Checkstyle, ESLint,<br>SonarQube|Không có issue Blocker/Critical mới|
|3|Test|JUnit, Vitest,<br>Playwright|100% test pass; độ phủ ≥ 70%|
|4|Quét bảo mật và<br>thư viện phụ<br>thuộc|gitleaks, OWASP<br>Dependency-Check|Không có secret; không có lỗ hổng<br>mức High|
|5|Đóng gói|Docker|Image đượcgắn tagtheophiên bản|
|6|Triển khai|GitHub Actions, SSH|Health check trả về trạng thái tốt sau<br>2phút|



## **7.2. SỐ LIỆU VẬN HÀNH PIPELINE** 

**Bảng 7.2. Số liệu vận hành pipeline** 

|**Metric**|**Cam kết**|**Kếtquả**|
|---|---|---|
|Tỷlệbuild thành công|≥ 90%|92%(276/300 lần chạy)|
|Số lần triển khai tựđộnglên staging|≥ 10|23|
|Thời gian trung bình từ commit đến|≤ 15 phút|11 phút|
|<br>khi lên staging|||



18 

**7.3. QUẢN LÝ SECRET, PHIÊN BẢN VÀ ROLLBACK** 

**Ví dụ minh họa (số liệu giả định):** Secret được lưu trong GitHub Actions Secrets và nạp <mark>vào container qua biến môi trường. Mỗi bản phát hành được gắn tag theo Semantic Versioning; khi health check thất bại, pipeline tự động triển khai lại image của phiên bản</mark> trước. 

## **7.4. GIÁM SÁT SAU TRIỂN KHAI** 

**Ví dụ minh họa (số liệu giả định):** Hệ thống có endpoint health check, log tập trung và cảnh báo qua email khi tỷ lệ lỗi HTTP 5xx vượt 2% trong 5 phút. 

19 

**CHƯƠNG 8. THỰC NGHIỆM VỚI NGƯỜI DÙNG VÀ CẢI TIẾN** 

**Hướng dẫn:** Chương này phục vụ tiêu chí TC2.7. Mức 5 yêu cầu: ít nhất 10 người dùng <mark>thuộc đúng nhóm đối tượng mục tiêu (không chỉ là bạn cùng lớp), có danh sách ẩn danh và biên bản; kịch bản tác vụ, phương pháp thu thập và chỉ số đo được xác định trước; tỷ lệ hoàn thành tác vụ từ 90% và điểm SUS từ 80 (hoặc CSAT/NPS tương đương); có ít nhất một vòng</mark> cải tiến đã triển khai và đo lại, kèm so sánh định lượng trước – sau. 

## **8.1. THIẾT KẾ THỰC NGHIỆM** 

**Ví dụ minh họa (số liệu giả định):** Thực nghiệm có 12 người tham gia: 3 cán bộ quản lý <mark>phòng, 4 giảng viên và 5 sinh viên năm ba, năm tư; không ai là thành viên của nhóm. Mỗi người thực hiện 5 tác vụ viết sẵn phù hợp với vai trò của mình (ví dụ: tra cứu phòng trống, đặt lịch lặp, duyệt yêu cầu), rồi điền phiếu SUS gồm 10 câu. Nhóm ghi lại thời gian thực</mark> hiện, các lỗi thao tác và số tác vụ hoàn thành. 

## **8.2. KẾT QUẢ VÒNG 1 VÀ CÁC CẢI TIẾN** 

**Ví dụ minh họa (số liệu giả định):** Ở vòng 1, tỷ lệ hoàn thành tác vụ đạt 83% (50/60 tác vụ) <mark>và điểm SUS trung bình là 71. Phần lớn lỗi thao tác xảy ra ở bước chọn lịch lặp. Nhóm đã thiết kế lại hộp thoại đặt lịch lặp, thêm phần xem trước các buổi sẽ được tạo và đánh dấu rõ</mark> những buổi bị trùng. 

## **8.3. KẾT QUẢ ĐO LẠI VÀ SO SÁNH TRƯỚC – SAU** 

**Bảng 8.1. So sánh kết quả trước và sau cải tiến** 

|**Chỉ số**|**Vòng 1**|**Vòng 2**|
|---|---|---|
|Tỷlệ hoàn thành tác vụ|83%(50/60)|92%(55/60)|
|Điểm SUS trungbình|71|82|
|Thời gian trung bình cho một lần đặt<br>lịch|4,2 phút|2,6 phút|



20 

**CHƯƠNG 9. KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN** 

**Hướng dẫn:** Phần kết luận cần ngắn gọn, không bàn luận thêm. Trình bày kết quả đạt được <mark>so với từng KPI và metric đã cam kết, những đóng góp mới, ưu nhược điểm và hướng phát triển. Kết quả nổi bật (TC6) chỉ được ghi nhận khi có minh chứng hợp lệ và sinh viên giải</mark> thích được vai trò của mình trong kết quả đó. 

## **9.1. KẾT QUẢ ĐẠT ĐƯỢC** 

**Bảng 9.1. Kết quả đạt được so với KPI đã cam kết** 

|**Mã**|**KPI**|**Mục tiêu**|**Kếtquả**|
|---|---|---|---|
|KPI-01|Thờigian xác nhậnyêu cầu|≤ 4giờ làm việc|1,5giờ làm việc|
|KPI-02|Số lần trùnglịch mỗi tháng|0|0|
|KPI-03|Thờigian cho một lần đặt lịch|≤ 3phút|2,6phút|
|KPI-04|Tỷlệ yêu cầugửiqua hệthống|≥ 80%|86%|
|KPI-05|Thờigian lậpbáo cáo tháng|≤ 15phút|5phút|



## **9.2. ĐÓNG GÓP VÀ KẾT QUẢ NỔI BẬT** 

**Hướng dẫn:** Liệt kê các kết quả có minh chứng: bài báo, giải thưởng, sản phẩm được một <mark>đơn vị sử dụng thực tế và có văn bản xác nhận, đăng ký sở hữu trí tuệ, đóng góp mã nguồn</mark> mở được chấp nhận, hoặc kết quả vượt xa metric đã cam kết. Minh chứng đặt ở Phụ lục J. 

**Ví dụ minh họa (số liệu giả định):** Các phòng thực hành của Khoa đã dùng thử hệ thống trong 4 tuần và có văn bản xác nhận của đơn vị sử dụng. 

## **9.3. HẠN CHẾ** 

**Ví dụ minh họa (số liệu giả định):** Vòng đo lại dùng cùng nhóm người tham gia với vòng 1, <mark>nên kết quả có thể bị ảnh hưởng vì người dùng đã quen với hệ thống. Pipeline chưa có chặng</mark> kiểm thử hiệu năng tự động. 

## **9.4. HƯỚNG PHÁT TRIỂN** 

**Ví dụ minh họa (số liệu giả định):** Kết nối với thời khóa biểu của Trường để tự động tạo <mark>lịch học; thêm kiểm thử tải vào pipeline; mở rộng hệ thống cho phòng hội thảo và phòng</mark> họp. 

21 

**TÀI LIỆU THAM KHẢO** 

**Hướng dẫn:** Chọn một chuẩn trích dẫn và dùng nhất quán (khuyến nghị IEEE). Chỉ liệt kê <mark>tài liệu được trích dẫn trong báo cáo. Danh mục chia thành tài liệu tiếng Việt và tài liệu tiếng nước ngoài; trong mỗi nhóm, tài liệu xếp theo thứ tự chữ cái của tên tác giả và được đánh số</mark> liên tục. 

## **Tài liệu tiếng Việt** 

- [1] <Họ và tên tác giả>, _<Tên sách>_ , <lần xuất bản>. <Nơi xuất bản>: <Nhà xuất bản>, <năm xuất bản>. 

## **Tài liệu tiếng nước ngoài** 

- [2] A. Bangor, P. T. Kortum, and J. T. Miller, “An empirical evaluation of the System Usability Scale,” _International Journal of Human–Computer Interaction_ , vol. 24, no. 6, pp. 574–594, 2008, doi: 10.1080/10447310802205776. 

- [3] J. Brooke, “SUS: A ‘quick and dirty’ usability scale,” in _Usability Evaluation in Industry_ , P. W. Jordan, B. Thomas, B. A. Weerdmeester, and I. L. McClelland, Eds. London, U.K.: Taylor & Francis, 1996, pp. 189–194. 

- [4] M. Cohn, _User Stories Applied: For Agile Software Development_ . Boston, MA, USA: AddisonWesley, 2004. 

- [5] J. Humble and D. Farley, _Continuous Delivery: Reliable Software Releases through Build, Test, and Deployment Automation_ . Upper Saddle River, NJ, USA: Addison-Wesley, 2010. 

- [6] ISO/IEC, _Systems and Software Engineering – Systems and Software Quality Requirements and Evaluation (SQuaRE) – Product Quality Model_ , ISO/IEC 25010:2023, 2023. 

- [7] I. Sommerville, _Software Engineering_ , 10th ed. Boston, MA, USA: Pearson, 2016. 

22 

**PHỤ LỤC A. ĐỀ CƯƠNG VÀ BẢN CAM KẾT CÓ CHỮ KÝ** 

**Hướng dẫn:** Chèn bản scan Đề cương (Mẫu 4) và Bản cam kết sản phẩm cuối cùng cùng bộ <mark>metric đánh giá (Mẫu 4B) có chữ ký của sinh viên và giảng viên hướng dẫn, kèm kết luận rà</mark> soát của Bộ môn. 

23 

**PHỤ LỤC B. NHẬT KÝ SỬ DỤNG AI** 

**Hướng dẫn:** Ghi lại mỗi lần dùng AI có ảnh hưởng đến sản phẩm (mã nguồn, thiết kế, tài liệu, dữ liệu kiểm thử). Mã commit giúp hội đồng đối chiếu phần kê khai với lịch sử Git. 

**Bảng B.1. Mẫu nhật ký sử dụng AI (AI Usage Log)** 

|**STT**|**Ngày**|**Công**<br>**cụ, mô**<br>**hình**|**Mục đích**<br>**và prompt**<br>**chính**|**Phần AI sinh**<br>**(tệp, commit)**|**Phần sinh**<br>**viên sửa**|**Cách kiểm**<br>**chứng**|
|---|---|---|---|---|---|---|
|1|12/09/202<br>6|<tên<br>công<br>cụ>|Sinh khung<br>lớp<br>BookingSer<br>vice từ user<br>story<br>US-03|booking/<br>BookingService.<br>java, a1b2c3d|Viết lại<br>phần kiểm<br>tra trùng<br>lịch; thêm<br>xử lý ngoại<br>lệ|Test UT-<br>BK-12;<br>review PR<br>#18|
|2|||||||
|3|||||||



## **Bản cam kết không sử dụng AI** 

**Hướng dẫn:** Chỉ dùng khi nhóm không sử dụng LLM hoặc Agentic AI. Khi đó tiêu chí <mark>TC2.3 đạt trọn 5,0 điểm nếu lịch sử Git trải đều theo tiến độ và có đủ các báo cáo tiến độ</mark> hằng tuần. 

Chúng tôi, những sinh viên ký tên dưới đây, cam kết không sử dụng LLM hoặc Agentic AI để tạo mã nguồn, thiết kế, tài liệu hay dữ liệu của đồ án “<tên đề tài>”. Lịch sử Git và Sổ theo dõi tiến độ hằng tuần là minh chứng cho quá trình thực hiện đồ án. Chúng tôi hiểu rằng nếu minh chứng mâu thuẫn với cam kết này, tiêu chí TC2.3 sẽ bị chấm 0 điểm và đồ án sẽ bị xử lý theo Mục 6 của Rubric. 

_TP. Hồ Chí Minh, ngày ..... tháng ..... năm 20....._ **Sinh viên thực hiện** _(Ký và ghi rõ họ tên)_ 

24 

**PHỤ LỤC C. SỔ THEO DÕI TIẾN ĐỘ HẰNG TUẦN** 

**Hướng dẫn:** Chèn Sổ theo dõi tiến độ (Mẫu 4C) có xác nhận của giảng viên hướng dẫn. 

25 

**PHỤ LỤC D. BIÊN BẢN KHẢO SÁT VÀ PHỎNG VẤN** 

**Hướng dẫn:** Biên bản phỏng vấn, bảng câu hỏi khảo sát và dữ liệu tổng hợp; thông tin cá nhân của người tham gia đã được ẩn danh. 

26 

**PHỤ LỤC E. BÁO CÁO CHẤT LƯỢNG MÃ NGUỒN** 

**Hướng dẫn:** Báo cáo phân tích tĩnh, báo cáo quét secret và tài liệu coding convention. 

27 

**PHỤ LỤC F. HỒ SƠ KIỂM THỬ** 

**Hướng dẫn:** Kế hoạch kiểm thử, danh sách test case, báo cáo độ phủ, danh sách defect và trạng thái của từng defect. 

28 

**PHỤ LỤC G. HỒ SƠ CI/CD VÀ TRIỂN KHAI** 

**Hướng dẫn:** Tệp cấu hình pipeline, lịch sử các lần chạy và triển khai, đường dẫn tới môi trường đã triển khai. 

29 

**PHỤ LỤC H. HỒ SƠ THỰC NGHIỆM NGƯỜI DÙNG** 

**Hướng dẫn:** Kịch bản tác vụ, danh sách người tham gia (ẩn danh), phiếu SUS, dữ liệu thu thập và các cải tiến đã thực hiện. 

30 

**PHỤ LỤC I. BÁO CÁO KIỂM TRA TRÙNG LẶP** 

**Hướng dẫn:** Báo cáo kết quả của phần mềm kiểm tra trùng lặp theo quy định của Khoa. 

31 

**PHỤ LỤC J. MINH CHỨNG KẾT QUẢ NỔI BẬT** 

**Hướng dẫn:** Bài báo, giải thưởng, văn bản xác nhận của đơn vị sử dụng, chứng nhận sở hữu trí tuệ (nếu có). 

32 

**PHỤ LỤC K. HƯỚNG DẪN CÀI ĐẶT VÀ SỬ DỤNG** 

**Hướng dẫn:** Yêu cầu về môi trường, các bước cài đặt từ repository, tài khoản dùng thử cho hội đồng và cách dùng các chức năng chính. 

33 

