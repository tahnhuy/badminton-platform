# KHUNG BÁO CÁO ĐỒ ÁN MÔN HỌC CÔNG NGHỆ PHẦN MỀM

> Trạng thái: Khung soạn thảo, chưa phải báo cáo hoàn chỉnh.
>
> Nguồn xây dựng: [Đề cương, cam kết và sổ tiến độ – Mẫu 4/4B/4C](<../../template/Mau-4-DeCuong-DoAn.docx.md>), [Quy định trình bày – Mẫu 5](<../../template/Mau-5-TrinhBay-BaoCao.docx.md>), [Báo cáo mẫu](<../../template/BaoCao-Mau.docx.md>). Đối chiếu thêm [Rubric CNPM v2](<Rubric_Do_An_Mon_Hoc_CNPM_v2.docx.md>).
>
> Thay `[Điền ...]` bằng thông tin thực tế; lặp bảng theo số lượng chức năng. Không sao chép thông tin cá nhân, công nghệ hoặc số liệu giả định của báo cáo mẫu. Ngưỡng Mức 5 là mốc tham chiếu; ngưỡng cam kết lấy từ Mẫu 4B đã thống nhất với giảng viên. Không tự xác nhận kết quả khi chưa có minh chứng.

## Cách sử dụng khung

- Điền thông tin đề tài, mục tiêu và phạm vi đã đăng ký trước khi viết nội dung chi tiết.
- Viết theo mạch: vấn đề → cơ sở lý thuyết → giải pháp → thực nghiệm → bàn luận → kết luận.
- Mỗi nhận định về kết quả cần dẫn tới bảng số liệu, báo cáo chạy hoặc minh chứng cụ thể.
- Khi dùng cho dự án trong repository này, đối chiếu phạm vi với `PROJECT-BRIEF.md` và tài liệu kiến trúc/PRD/Tech Design có thẩm quyền; báo cáo không thay thế các tài liệu đó.
- Khi xuất bản nộp, bỏ hướng dẫn soạn thảo và tạo lại mục lục, danh mục hình/bảng theo bản cuối cùng; dùng mẫu trình bày chính thức của Khoa/Trường.

# PHẦN ĐẦU BÁO CÁO

## Trang bìa và trang phụ bìa

- Trường: **TRƯỜNG ĐẠI HỌC CÔNG NGHỆ KỸ THUẬT TP. HỒ CHÍ MINH**
- Khoa: **KHOA CÔNG NGHỆ THÔNG TIN**; Bộ môn: **CÔNG NGHỆ PHẦN MỀM**
- Logo: `[Chèn logo chính thức]`
- Loại báo cáo/Học phần: `[Điền thông tin]`
- Tên đề tài: **[Điền tên đề tài đã đăng ký]**
- Giảng viên hướng dẫn: `[Điền học vị, họ tên]`
- Sinh viên thực hiện, MSSV, lớp: `[Điền thông tin từng thành viên]`
- Khóa/Năm học: `[Điền thông tin]`
- Địa điểm, tháng/năm: `[Điền thông tin]`

## Phiếu nhận xét của giảng viên hướng dẫn

`[Chèn Phiếu nhận xét Mẫu 5A; phần nhận xét và xác nhận do giảng viên thực hiện. Đặt ngay sau bìa phụ.]`

## Phiếu nhận xét của giảng viên phản biện

`[Chèn Phiếu nhận xét Mẫu 5B; bản sau bảo vệ có chữ ký xác nhận đã sửa hoặc xác nhận không cần sửa.]`

## Lời cảm ơn

`[Điền lời cảm ơn phù hợp.]`

## Tóm tắt bằng tiếng Việt (150–300 từ)

`[Tóm tắt bài toán, đối tượng sử dụng, mục tiêu, phương pháp, sản phẩm, kết quả đo lường chính và giới hạn. Chỉ điền kết quả sau khi có minh chứng.]`

## Abstract (150–300 từ)

`[Bản tiếng Anh có cùng nội dung và số liệu với tóm tắt tiếng Việt. Cả hai bản không dùng trích dẫn, hình hoặc bảng.]`

## Mục lục

1. Chương 1. Đề cương đề tài
2. Chương 2. Cơ sở lý thuyết và công nghệ
3. Chương 3. Phân tích nghiệp vụ và đặc tả yêu cầu
4. Chương 4. Thiết kế hệ thống
5. Chương 5. Xây dựng sản phẩm và quản lý chất lượng mã nguồn
6. Chương 6. Kiểm thử phần mềm
7. Chương 7. Triển khai CI/CD và vận hành
8. Chương 8. Thực nghiệm với người dùng và cải tiến
9. Chương 9. Kết luận và hướng phát triển
10. Tài liệu tham khảo
11. Phụ lục A–K và hồ sơ minh chứng

`[Tạo mục lục tự động từ tiêu đề khi xuất DOCX/LaTeX; cập nhật số trang theo bản cuối.]`

## Danh mục hình

`[Tạo từ hình thực tế; tên hình đặt dưới hình, đánh số theo chương.]`

## Danh mục bảng

`[Tạo từ bảng thực tế; tên bảng đặt trên bảng, đánh số theo chương.]`

## Danh mục ký hiệu và chữ viết tắt

`[Chỉ liệt kê từ thực sự sử dụng, xếp theo thứ tự chữ cái.]`

| Viết tắt | Tên đầy đủ | Giải thích trong đề tài |
| --- | --- | --- |
| `[Điền]` | `[Điền]` | `[Điền]` |

# CHƯƠNG 1. ĐỀ CƯƠNG ĐỀ TÀI

> Tiêu chí chính: TC1; quy trình Bước 1–3. Trình bày lại đề cương được duyệt theo Mẫu 4 và cam kết theo Mẫu 4B; bản scan có chữ ký đặt tại Phụ lục A.

## 1.1. Thông tin chung của đề tài

| Mục | Nội dung |
| --- | --- |
| Tên đề tài tiếng Việt/Tiếng Anh | `[Điền đúng tên đăng ký]` |
| Loại đồ án/Học phần/Mã đề tài | `[Điền]` |
| Ngành/Chuyên ngành | `[Điền]` |
| Giảng viên hướng dẫn | `[Điền]` |
| Sinh viên, MSSV, email, vai trò | `[Điền từng thành viên]` |
| Thời gian thực hiện | `[Ngày bắt đầu, ngày kết thúc, tổng số tuần]` |
| Mốc 50% thời gian/Ngày ký cam kết | `[Điền ngày thực tế; không xác nhận khi chưa ký]` |
| Repository/Phiên bản bàn giao | `[Điền URL và commit/tag; tình trạng cấp quyền hội đồng]` |
| Môi trường triển khai | `[Điền loại môi trường và URL nếu có]` |

## 1.2. Bối cảnh và tính cấp thiết

`[Mô tả quy trình hiện tại, ai gặp vấn đề, ảnh hưởng ở mức nào và ý nghĩa thực tiễn của đề tài. Dẫn số liệu khảo sát/phỏng vấn, không suy đoán.]`

## 1.3. Khảo sát/phỏng vấn bên liên quan

### 1.3.1. Mục tiêu, đối tượng và phương pháp khảo sát

`[Nêu thời gian, cách chọn mẫu, số người tiếp cận, số phản hồi hợp lệ, tiêu chí loại phản hồi và giới hạn mẫu. Mốc Mức 5: ≥ 3 bên liên quan thực hoặc ≥ 30 phiếu khảo sát, có dữ liệu và biên bản.]`

### 1.3.2. Công cụ và kết quả khảo sát

| Câu hỏi/Vấn đề | Số phản hồi hợp lệ | Kết quả | Nhận định | Minh chứng |
| --- | --- | --- | --- | --- |
| `[Điền]` | `[Điền]` | `[Điền số lượng và tỷ lệ]` | `[Điền]` | `[Điền]` |

### 1.3.3. Chân dung người dùng và nhu cầu ưu tiên

| Nhóm người dùng | Mục tiêu | Khó khăn hiện tại | Nhu cầu | Căn cứ khảo sát |
| --- | --- | --- | --- | --- |
| `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` |

## 1.4. Khảo sát và so sánh giải pháp hiện có

`[Mốc Mức 5: so sánh ≥ 3 giải pháp. Chọn tiêu chí liên quan trực tiếp tới bài toán, ghi nguồn và thời điểm khảo sát.]`

| Tiêu chí | Giải pháp 1 | Giải pháp 2 | Giải pháp 3 | Định hướng của đề tài |
| --- | --- | --- | --- | --- |
| `[Điền]` | `[Điền kèm nguồn]` | `[Điền kèm nguồn]` | `[Điền kèm nguồn]` | `[Điền]` |

### 1.4.1. Khoảng trống và phát biểu bài toán

`[Tổng hợp điều chưa được giải quyết phù hợp với nhóm người dùng; giải thích vì sao phạm vi đề tài có thể xử lý khoảng trống đó.]`

## 1.5. Mục tiêu và KPI nghiệp vụ

`[Nêu mục tiêu tổng quát, các mục tiêu cụ thể và sản phẩm đầu ra tương ứng; liên kết từng mục tiêu với KPI bên dưới.]`

| Mã KPI | Mục tiêu liên quan | Chỉ số và công thức | Giá trị ban đầu | Ngưỡng cam kết | Phương pháp đo | Minh chứng xác nhận |
| --- | --- | --- | --- | --- | --- | --- |
| KPI-01 | `[Điền]` | `[Điền]` | `[Điền/chưa đo]` | `[Điền]` | `[Điền]` | `[Điền]` |
| KPI-02 | `[Điền]` | `[Điền]` | `[Điền/chưa đo]` | `[Điền]` | `[Điền]` | `[Điền]` |
| KPI-03 | `[Điền]` | `[Điền]` | `[Điền/chưa đo]` | `[Điền]` | `[Điền]` | `[Điền]` |
| KPI-04 | `[Điền]` | `[Điền]` | `[Điền/chưa đo]` | `[Điền]` | `[Điền]` | `[Điền]` |
| KPI-05 | `[Điền]` | `[Điền]` | `[Điền/chưa đo]` | `[Điền]` | `[Điền]` | `[Điền]` |

`[Mốc Mức 5: ≥ 5 KPI nghiệp vụ định lượng được chốt ở Bước 3 và duy trì nhất quán tới bảo vệ. Phân biệt KPI nghiệp vụ với metric kỹ thuật như coverage hoặc số lần deploy.]`

## 1.6. Đối tượng và phạm vi đề tài

### 1.6.1. Đối tượng nghiên cứu và người dùng mục tiêu

`[Điền nghiệp vụ, đối tượng nghiên cứu và các nhóm người dùng.]`

### 1.6.2. Trong phạm vi

`[Liệt kê chức năng, nền tảng, dữ liệu và môi trường đã thống nhất; bảo đảm khối lượng phù hợp thời gian và số sinh viên theo G9.]`

### 1.6.3. Ngoài phạm vi

`[Nêu phần không thực hiện, phân biệt với phần cam kết nhưng chưa hoàn thành.]`

## 1.7. Phương pháp thực hiện và công nghệ dự kiến

`[Mô tả quy trình phát triển, khảo sát, phân tích, thiết kế, xây dựng, kiểm thử và đánh giá; công cụ quản lý công việc và cách phối hợp. Tóm tắt công nghệ đã xác nhận và phương án cân nhắc; lập luận chi tiết ở Chương 2.]`

## 1.8. Sản phẩm cam kết và bộ metric đánh giá

`[Tóm tắt Mẫu 4B: ngày ký trước mốc 50%, mô tả sản phẩm cuối cùng, môi trường/URL cam kết. Ngưỡng tham chiếu dưới đây lấy từ Mẫu 4, không phải ngưỡng đã ký hay kết quả thực đo.]`

| Mã | Chức năng cốt lõi | Tiêu chí chấp nhận | Ưu tiên | Khối lượng/Trọng số |
| --- | --- | --- | --- | --- |
| F-01 | `[Điền]` | `[AC-...]` | `[Điền]` | `[Điền]` |

| Tiêu chí | Metric | Ngưỡng tham chiếu Mức 5 | Ngưỡng cam kết | Nguồn minh chứng |
| --- | --- | --- | --- | --- |
| TC2.1 | User story/use case có AC | 100% | `[Điền]` | `[Điền]` |
| TC2.1 | Số loại sơ đồ thiết kế | ≥ 4 | `[Điền]` | `[Điền]` |
| TC2.1 | NFR có ràng buộc định lượng | ≥ 5 | `[Điền]` | `[Điền]` |
| TC2.2 | Chức năng cốt lõi cam kết hoạt động | 100% | `[Điền]` | `[Điền]` |
| TC2.2 | Môi trường sản phẩm | Production có người dùng thật | `[Điền]` | `[Điền]` |
| TC2.3 | AI Usage Log | Đầy đủ, đối chiếu được với commit | `[Điền]` | `[Điền]` |
| TC2.4 | Lỗi lint trên 1000 dòng mã | 0 | `[Điền]` | `[Điền]` |
| TC2.4 | Issue Blocker/Critical phân tích tĩnh | 0 | `[Điền]` | `[Điền]` |
| TC2.4 | Tỷ lệ mã trùng lặp | ≤ 3% | `[Điền]` | `[Điền]` |
| TC2.4 | Tỷ lệ tuần có commit | ≥ 90% | `[Điền]` | `[Điền]` |
| TC2.4 | Thay đổi qua PR có review | ≥ 90% | `[Điền]` | `[Điền]` |
| TC2.4 | Secret/khóa API lộ trong repository | 0 | `[Điền]` | `[Điền]` |
| TC2.5 | Độ phủ dòng lệnh mô-đun cốt lõi | ≥ 70% | `[Điền]` | `[Điền]` |
| TC2.5 | Test case được tự động hóa | ≥ 70% | `[Điền]` | `[Điền]` |
| TC2.5 | Test pass lần CI cuối | 100% | `[Điền]` | `[Điền]` |
| TC2.5 | Defect Critical/Blocker còn tồn | 0 | `[Điền]` | `[Điền]` |
| TC2.5 | Số tầng kiểm thử | ≥ 4 | `[Điền]` | `[Điền]` |
| TC2.6 | Số chặng pipeline | ≥ 6 | `[Điền]` | `[Điền]` |
| TC2.6 | Tỷ lệ pipeline thành công | ≥ 90% | `[Điền]` | `[Điền]` |
| TC2.6 | Triển khai tự động trong kỳ | ≥ 10 | `[Điền]` | `[Điền]` |
| TC2.6 | Thời gian commit → staging | ≤ 15 phút | `[Điền]` | `[Điền]` |
| TC2.6 | Giám sát sau triển khai | Monitoring và cảnh báo | `[Điền]` | `[Điền]` |
| TC2.7 | Người dùng thuộc nhóm mục tiêu | ≥ 10 | `[Điền]` | `[Điền]` |
| TC2.7 | Tỷ lệ hoàn thành tác vụ | ≥ 90% | `[Điền]` | `[Điền]` |
| TC2.7 | SUS hoặc CSAT/NPS tương đương | ≥ 80 với SUS | `[Điền]` | `[Điền]` |
| TC2.7 | Vòng cải tiến có đo trước–sau | ≥ 1 | `[Điền]` | `[Điền]` |

`[Mỗi metric cần cách đo, phạm vi, mẫu số, thời điểm và công cụ. Nếu điều chỉnh ngưỡng so với đề cương, ghi lý do và ngày thống nhất trong Mẫu 4B; thay đổi sau ký phải được GVHD đồng ý và ghi vào sổ tiến độ.]`

## 1.9. Kế hoạch thực hiện và phân công công việc

| Tuần | Thời gian | Công việc | Sản phẩm/Mốc | Người phụ trách |
| --- | --- | --- | --- | --- |
| `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` |

`[Kế hoạch phải có mốc ký cam kết trước 50% thời gian, thực nghiệm vòng 1, cải tiến và đo lại, hoàn thiện báo cáo.]`

| Thành viên | Nhiệm vụ chính | Sản phẩm bàn giao | Tỷ lệ đóng góp dự kiến |
| --- | --- | --- | --- |
| `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` |

## 1.10. Theo dõi tiến độ và thay đổi so với đề cương

`[Tổng hợp số lần báo cáo/tổng số tuần; tối thiểu 1 lần/tuần, dẫn Mẫu 4C có xác nhận tại Phụ lục C. Dưới 0,5 lần/tuần áp dụng G2.]`

| Nội dung điều chỉnh | Lý do | Ngày thống nhất | Người duyệt | Minh chứng |
| --- | --- | --- | --- | --- |
| `[Điền hoặc ghi không có]` | `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` |

## 1.11. Kế hoạch sử dụng LLM/Agentic AI

`[Khai báo công cụ, phạm vi hỗ trợ và quy trình kiểm soát: review, đối chiếu tài liệu chính thức, kiểm tra giấy phép, bảo vệ dữ liệu nhạy cảm, ghi AI Usage Log. Đối chiếu việc sử dụng thực tế ở Mục 5.7 và Phụ lục B; chỉ dùng cam kết không sử dụng khi đúng thực tế.]`

## 1.12. Bố cục báo cáo và tài liệu tham khảo dự kiến

`[Giới thiệu mối liên hệ giữa 9 chương. Liệt kê tài liệu dự kiến theo chuẩn thống nhất, hướng tới ít nhất 5 tài liệu ngoại ngữ chất lượng; danh mục cuối chỉ giữ nguồn thực sự được sử dụng và dẫn chiếu.]`

# CHƯƠNG 2. CƠ SỞ LÝ THUYẾT VÀ CÔNG NGHỆ

> Tiêu chí chính: TC2.1, TC4 (10 điểm).

## 2.1. Cơ sở lý thuyết liên quan trực tiếp tới bài toán

`[Trình bày khái niệm, mô hình, thuật toán hoặc nguyên lý thực sự được áp dụng; giải thích áp dụng ở đâu và dẫn tài liệu.]`

## 2.2. Các phương án giải quyết

| Vấn đề cần quyết định | Phương án | Ưu điểm | Hạn chế/Chi phí | Mức phù hợp |
| --- | --- | --- | --- | --- |
| `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` |

## 2.3. Lựa chọn kiến trúc và công nghệ

| Thành phần | Công nghệ/Phiên bản | Vai trò | Lý do chọn | Đánh đổi | Tài liệu tham khảo |
| --- | --- | --- | --- | --- | --- |
| `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` |

`[Không sao chép danh sách công nghệ của báo cáo mẫu. Chỉ ghi lựa chọn đã được xác nhận của đề tài; quyết định chưa chốt ghi rõ chưa xác định.]`

## 2.4. Vận dụng tài liệu và tổng kết chương

`[Nêu cách cơ sở lý thuyết dẫn tới lựa chọn giải pháp. Mốc Mức 5 của TC4: vận dụng ≥ 5 tài liệu ngoại ngữ chất lượng; dẫn tài liệu tại đúng luận điểm sử dụng.]`

# CHƯƠNG 3. PHÂN TÍCH NGHIỆP VỤ VÀ ĐẶC TẢ YÊU CẦU

> Tiêu chí chính: TC2.1. Đặc tả đủ yêu cầu trong phạm vi, 100% use case/user story có AC; ít nhất 5 NFR định lượng theo mốc Mức 5.

## 3.1. Tác nhân và sơ đồ Use Case tổng quát

`[Mô tả trách nhiệm, quyền hạn và ranh giới của từng tác nhân; chèn sơ đồ.]`

## 3.2. Yêu cầu chức năng

| Mã yêu cầu | Nhóm chức năng | Tác nhân | Mô tả | Ưu tiên | Tiêu chí chấp nhận |
| --- | --- | --- | --- | --- | --- |
| FR-01 | `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` | AC-01 |

`[Liệt kê đầy đủ yêu cầu trong phạm vi; đặc tả chi tiết tại Mục 3.3. Mốc Mức 5: 100% user story/use case có acceptance criteria.]`

## 3.3. Đặc tả Use Case/User Story

### 3.3.1. UC-01 — [Tên chức năng]

| Thuộc tính | Nội dung |
| --- | --- |
| Yêu cầu liên quan | `[FR-..., BR-...]` |
| Mục tiêu, tác nhân | `[Điền]` |
| Tiền điều kiện, kích hoạt | `[Điền]` |
| Luồng chính | `[Điền từng bước]` |
| Luồng thay thế | `[Điền]` |
| Luồng lỗi, ngoại lệ | `[Điền]` |
| Hậu điều kiện | `[Điền]` |
| Tiêu chí chấp nhận | `[AC-...: điều kiện đầu vào, hành động, kết quả mong đợi đo/kiểm tra được]` |

`[Lặp mục này cho toàn bộ chức năng trong phạm vi.]`

## 3.4. Yêu cầu phi chức năng

| Mã | Nhóm chất lượng | Yêu cầu định lượng | Điều kiện đo | Cách kiểm chứng |
| --- | --- | --- | --- | --- |
| NFR-01 | Hiệu năng | `[Điền ngưỡng]` | `[Điền tải, dữ liệu, môi trường]` | `[Điền]` |
| NFR-02 | Khả năng phục vụ đồng thời | `[Điền ngưỡng]` | `[Điền]` | `[Điền]` |
| NFR-03 | Bảo mật | `[Điền điều kiện đạt đo được]` | `[Điền]` | `[Điền]` |
| NFR-04 | Độ tin cậy/Khôi phục | `[Điền ngưỡng]` | `[Điền]` | `[Điền]` |
| NFR-05 | Khả dụng/Tương thích | `[Điền ngưỡng]` | `[Điền]` | `[Điền]` |

`[Các nhóm trên là gợi ý để điền theo đề tài. Mốc Mức 5: ≥ 5 NFR có ràng buộc định lượng.]`

## 3.5. Quy tắc nghiệp vụ và từ điển dữ liệu nghiệp vụ

| Mã quy tắc | Nội dung | Điều kiện áp dụng | Ngoại lệ | Nguồn xác nhận |
| --- | --- | --- | --- | --- |
| BR-01 | `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` |

`[Giải thích thuật ngữ và trạng thái nghiệp vụ. Nếu tài liệu nguồn đã tồn tại, tóm tắt và dẫn chiếu đúng phiên bản.]`

## 3.6. Mô hình quy trình và trạng thái nghiệp vụ

`[Chèn activity/BPMN và state diagram nếu phù hợp; giải thích chuyển trạng thái, điều kiện và ngoại lệ.]`

## 3.7. Tổng kết chương

`[Tổng hợp yêu cầu làm đầu vào thiết kế; dẫn phiên bản SRS và các quyết định còn chưa chốt.]`

# CHƯƠNG 4. THIẾT KẾ HỆ THỐNG

> Tiêu chí chính: TC2.1. Mốc Mức 5: ≥ 4 loại sơ đồ, khớp mã nguồn khi đối chiếu.

## 4.1. Thiết kế kiến trúc tổng thể

### 4.1.1. Sơ đồ ngữ cảnh (Context)

`[Ranh giới hệ thống, tác nhân và hệ thống bên ngoài.]`

### 4.1.2. Sơ đồ thành phần (Component)

`[Trách nhiệm từng thành phần và quan hệ phụ thuộc.]`

## 4.2. Thiết kế dữ liệu

### 4.2.1. ERD và/hoặc sơ đồ lớp

`[Thực thể, quan hệ, bội số và ràng buộc; đối chiếu schema/migration thực tế.]`

### 4.2.2. Từ điển dữ liệu

| Thực thể/Trường | Ý nghĩa | Kiểu dữ liệu | Ràng buộc | Nguồn thiết kế |
| --- | --- | --- | --- | --- |
| `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` |

## 4.3. Thiết kế xử lý — sơ đồ tuần tự

`[Chèn sequence diagram cho luồng cốt lõi và luồng lỗi quan trọng; giải thích giao dịch, kiểm tra quyền và xử lý đồng thời khi có.]`

## 4.4. Thiết kế giao diện

`[Tổ chức màn hình theo tác nhân/luồng; mỗi hình có mục đích, thao tác và yêu cầu liên quan. Mô tả trạng thái tải, rỗng, lỗi, dữ liệu không hợp lệ và responsive.]`

## 4.5. Thiết kế API, bảo mật và xử lý ngoại lệ

`[Tóm tắt hợp đồng API, xác thực, phân quyền, validation, log và lỗi theo thiết kế thực tế; dẫn tài liệu chi tiết.]`

## 4.6. Sơ đồ triển khai (Deployment)

`[Mô tả các nút chạy, kết nối và môi trường thực tế. Phân biệt thiết kế dự kiến với cấu hình đã triển khai.]`

## 4.7. Truy vết và đối chiếu thiết kế với mã nguồn

| Yêu cầu | Use Case/AC | Sơ đồ/Thành phần | Vị trí mã nguồn | Test case | Kết quả đối chiếu |
| --- | --- | --- | --- | --- | --- |
| FR-01 | UC-01/AC-01 | `[Điền]` | `[Điền đường dẫn và phiên bản]` | TEST-01 | `[Chưa kiểm tra/khớp/lệch]` |

`[Ghi thay đổi thiết kế, lý do, ngày và báo cáo tiến độ liên quan; đối chiếu tối thiểu 5 điểm ngẫu nhiên theo cách đo rubric.]`

## 4.8. Tổng kết chương

`[Tóm tắt cách thiết kế đáp ứng yêu cầu và những đánh đổi chính.]`

# CHƯƠNG 5. XÂY DỰNG SẢN PHẨM VÀ QUẢN LÝ CHẤT LƯỢNG MÃ NGUỒN

> Tiêu chí chính: TC2.2 (10 điểm), TC2.3 (5 điểm), TC2.4 (10 điểm).

## 5.1. Môi trường và hướng dẫn cài đặt

`[Yêu cầu hệ thống, phiên bản công cụ, lấy mã nguồn, cấu hình mẫu không chứa secret, khởi tạo dữ liệu, build, chạy và kiểm tra. Dẫn README có thể tái lập.]`

## 5.2. Tổ chức mã nguồn và quy ước lập trình

`[Mô tả phân lớp/mô-đun, trách nhiệm, quy ước đặt tên, xử lý lỗi và quản lý cấu hình; dẫn coding convention.]`

## 5.3. Kết quả cài đặt theo nhóm chức năng

| Chức năng cam kết | Kết quả cài đặt | Minh chứng chạy thực tế | Ngoại lệ/Ca biên đã xử lý | Hạn chế còn lại |
| --- | --- | --- | --- | --- |
| `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` |

`[Bổ sung ảnh màn hình thực tế có chú thích; phân biệt ảnh thiết kế với ảnh sản phẩm đã chạy.]`

## 5.4. Mức độ hoàn thành so với cam kết

| Hạng mục ở Bước 3 | Khối lượng/Trọng số đã thống nhất | Người phụ trách | Kết quả nghiệm thu | Minh chứng | Phần chưa hoàn thành |
| --- | --- | --- | --- | --- | --- |
| `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` |

`[Công bố cách tính tỷ lệ chức năng hoạt động và tỷ lệ khối lượng hoàn thành. Mốc Mức 5: 100% chức năng chính hoạt động, ≥ 100% khối lượng cam kết, demo không lỗi, môi trường production hoặc staging công khai có người dùng thực theo mô tả TC2.2. Nêu rõ loại môi trường; bảng metric Mục 5 của rubric dùng mốc production có người dùng thật.]`

## 5.5. Quản lý Git, review và tiến độ

`[Dẫn repository, lịch sử commit, Pull Request có review và nhật ký tuần. Nêu khoảng thời gian, mẫu số và cách đếm.]`

## 5.6. Chất lượng mã nguồn và bảo mật mã nguồn

| Metric | Mốc tham chiếu Mức 5 | Kết quả thực đo | Công cụ/Phạm vi/Ngày đo | Minh chứng |
| --- | --- | --- | --- | --- |
| Lỗi lint trên 1000 dòng mã | 0 | `[Điền]` | `[Điền]` | `[Điền]` |
| Issue Blocker/Critical phân tích tĩnh | 0 | `[Điền]` | `[Điền]` | `[Điền]` |
| Tỷ lệ mã trùng lặp | ≤ 3% | `[Điền]` | `[Điền]` | `[Điền]` |
| Tuần có commit | ≥ 90% | `[Điền]` | `[Điền]` | `[Điền]` |
| Thay đổi qua PR có review | ≥ 90% | `[Điền]` | `[Điền]` | `[Điền]` |
| Secret/Khóa API lộ trong repository | 0 | `[Điền]` | `[Điền]` | `[Điền]` |

## 5.7. Sử dụng và kiểm soát LLM/Agentic AI

### 5.7.1. Phạm vi sử dụng AI

`[Khai báo đúng công cụ, mục đích, phần AI hỗ trợ và trách nhiệm của từng thành viên. Đưa nhật ký đầy đủ vào phụ lục.]`

| Ngày/Người dùng | Công cụ | Nhiệm vụ/Prompt chính | Đầu ra AI/Vị trí mã | Phần sinh viên sửa | Cách kiểm chứng | Commit/PR |
| --- | --- | --- | --- | --- | --- | --- |
| `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` |

### 5.7.2. Lỗi/ảo giác của AI đã phát hiện và sửa

| Mã | Đề xuất sai của AI | Nguyên nhân | Cách phát hiện | Cách sửa và kiểm tra lại | Commit minh chứng |
| --- | --- | --- | --- | --- | --- |
| AI-ERR-01 | `[Điền trường hợp có thật]` | `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` |

`[Mốc Mức 5: ≥ 5 trường hợp có phân tích nguyên nhân và commit sửa; giải thích đúng 100% khi được hỏi ngẫu nhiên ≥ 5 vị trí mã do AI sinh.]`

### 5.7.3. Quy trình kiểm soát đầu ra AI

`[Mô tả review, đối chiếu tài liệu chính thức, kiểm thử, kiểm tra giấy phép và bảo vệ dữ liệu nhạy cảm trong prompt. Nếu thực sự không dùng AI, thay phần nhật ký bằng cam kết không sử dụng kèm Git và tiến độ nhất quán; không dùng cam kết này khi đã có AI hỗ trợ.]`

## 5.8. Nợ kỹ thuật và tài liệu bàn giao

| Hạn chế/Nợ kỹ thuật | Ảnh hưởng | Ưu tiên | Hướng xử lý | Tài liệu bàn giao liên quan |
| --- | --- | --- | --- | --- |
| `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` |

# CHƯƠNG 6. KIỂM THỬ PHẦN MỀM

> Tiêu chí chính: TC2.5 (5 điểm).

## 6.1. Kế hoạch kiểm thử

`[Mục tiêu, phạm vi, mô-đun cốt lõi, môi trường/dữ liệu, người thực hiện, công cụ, tiêu chí bắt đầu/kết thúc và cách lưu kết quả.]`

## 6.2. Chiến lược và các tầng kiểm thử

`[Mô tả các tầng đã thực hiện: unit, integration, API, E2E/UI, phi chức năng. Mốc Mức 5: ≥ 4 tầng; bao phủ luồng chính, ca âm, ca biên, quyền truy cập và tình huống lỗi phù hợp.]`

## 6.3. Bộ test case và truy vết yêu cầu

| Mã test | FR/UC/AC/NFR | Tầng | Tiền điều kiện/Dữ liệu | Các bước | Kết quả mong đợi | Thực tế/Trạng thái | Minh chứng |
| --- | --- | --- | --- | --- | --- | --- | --- |
| TEST-01 | `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` | `[Chưa chạy]` | `[Điền]` |

## 6.4. Kết quả kiểm thử và độ phủ

| Metric | Mốc tham chiếu Mức 5 | Kết quả thực đo | Cách tính/Phạm vi | Báo cáo/CI run |
| --- | --- | --- | --- | --- |
| Coverage dòng lệnh mô-đun cốt lõi | ≥ 70% | `[Điền]` | `[Điền]` | `[Điền]` |
| Test case tự động hóa | ≥ 70% | `[Điền]` | `[Điền]` | `[Điền]` |
| Test pass lần CI cuối | 100% | `[Điền]` | `[Điền]` | `[Điền]` |
| Defect Critical/Blocker còn tồn | 0 | `[Điền]` | `[Điền]` | `[Điền]` |

## 6.5. Quản lý lỗi và kiểm thử hồi quy

| Defect | Mức độ | Test/Yêu cầu liên quan | Nguyên nhân | Commit sửa | Regression test | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- |
| BUG-01 | `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` |

## 6.6. Đánh giá đáp ứng NFR và giới hạn kiểm thử

`[So sánh từng NFR với số đo và điều kiện chạy; ghi rõ phần chưa kiểm thử, rủi ro và phạm vi có thể kết luận.]`

# CHƯƠNG 7. TRIỂN KHAI CI/CD VÀ VẬN HÀNH

> Tiêu chí chính: TC2.6 (5 điểm).

## 7.1. Môi trường triển khai và cách truy cập

`[URL, loại môi trường, phiên bản/commit đang chạy, thành phần hạ tầng và cách hội đồng truy cập. Cấp tài khoản demo qua kênh phù hợp, không ghi mật khẩu/secret vào báo cáo công khai.]`

## 7.2. Pipeline CI/CD

`[Chèn sơ đồ pipeline, giải thích trigger, từng chặng, điều kiện chặn triển khai và dẫn tệp cấu hình thực tế. Mốc Mức 5: ≥ 6 chặng gồm build, lint/phân tích tĩnh, test, quét bảo mật/phụ thuộc, đóng gói Docker và triển khai tự động. Đây là mốc rubric, không tự xác nhận lựa chọn hạ tầng cho dự án.]`

## 7.3. Kết quả chạy pipeline và triển khai

| Metric | Mốc tham chiếu Mức 5 | Kết quả | Khoảng thời gian/Cách tính | Minh chứng |
| --- | --- | --- | --- | --- |
| Tỷ lệ build xanh | ≥ 90% | `[Điền]` | `[Điền]` | `[Điền]` |
| Số lần triển khai tự động trong kỳ | ≥ 10 | `[Điền]` | `[Điền]` | `[Điền]` |
| Thời gian commit → staging | ≤ 15 phút | `[Điền]` | `[Điền]` | `[Điền]` |

## 7.4. Quản lý cấu hình, secret, phiên bản và rollback

`[Mô tả cách đang áp dụng, lịch sử phiên bản và quy trình rollback; bổ sung minh chứng thử khôi phục nếu có.]`

## 7.5. Giám sát và xử lý sự cố

`[Mô tả health check, log tập trung, monitoring, cảnh báo và hướng dẫn xử lý sự cố. Nêu rõ phần đã chạy và phần chưa triển khai.]`

# CHƯƠNG 8. THỰC NGHIỆM VỚI NGƯỜI DÙNG VÀ CẢI TIẾN

> Tiêu chí chính: TC2.7 (5 điểm), TC1, TC4.

## 8.1. Mục tiêu, người tham gia và thiết kế thực nghiệm

`[Nêu câu hỏi đánh giá, tiêu chí chọn người dùng đúng đối tượng, cách thu thập, thời điểm và chỉ số xác định trước. Mốc Mức 5: ≥ 10 người dùng thực, không chỉ bạn cùng lớp; có danh sách ẩn danh và biên bản. Phân biệt khảo sát nhu cầu ở Chương 1 với thực nghiệm sử dụng sản phẩm ở chương này.]`

## 8.2. Kịch bản tác vụ

| Mã tác vụ | Nhóm người dùng | Nhiệm vụ | Điều kiện ban đầu | Tiêu chí thành công | Chỉ số thu thập |
| --- | --- | --- | --- | --- | --- |
| TASK-01 | `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` |

## 8.3. Dữ liệu và kết quả thực nghiệm

| Mã người dùng ẩn danh | Tác vụ | Thành công/Thất bại | Thời gian | Lỗi/Khó khăn | Phản hồi |
| --- | --- | --- | --- | --- | --- |
| P-01 | TASK-01 | `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` |

`[Tổng hợp task success rate theo số lượt tác vụ thành công/tổng lượt hợp lệ; ghi cách xử lý lượt bỏ dở. Nếu dùng SUS, đính kèm bộ câu hỏi và cách tính. Mốc Mức 5: tỷ lệ hoàn thành ≥ 90%, SUS ≥ 80 hoặc CSAT/NPS tương đương với thang đo và căn cứ quy đổi được giải thích rõ.]`

## 8.4. Cải tiến theo phản hồi và đo lại

| Vấn đề | Minh chứng trước cải tiến | Thay đổi đã triển khai | Commit/Phiên bản | Kết quả đo lại | Chênh lệch |
| --- | --- | --- | --- | --- | --- |
| `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` |

`[Mốc Mức 5: ≥ 1 vòng cải tiến có so sánh định lượng trước–sau. Nêu khác biệt mẫu, tác vụ hoặc môi trường có thể ảnh hưởng tới phép so sánh.]`

## 8.5. Đối chiếu mục tiêu và KPI đã cam kết

| Mục tiêu/KPI | Giá trị ban đầu | Ngưỡng cam kết Bước 3 | Kết quả cuối | Đạt/Chưa đạt | Minh chứng/Giải thích |
| --- | --- | --- | --- | --- | --- |
| KPI-01 | `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` |

## 8.6. Bàn luận và giới hạn của kết quả

`[Phân tích nguyên nhân đạt/chưa đạt, giá trị thực tiễn, đánh đổi, sai lệch chọn mẫu, độ tin cậy và khả năng khái quát. Kết luận trong phạm vi số liệu đã thu thập.]`

# CHƯƠNG 9. KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN

## 9.1. Kết quả đạt được

`[Đối chiếu từng KPI tại Mục 1.5 và metric cam kết tại Mục 1.8 với kết quả cuối, trạng thái đạt/chưa đạt và minh chứng. Kết luận ngắn gọn, không bổ sung bàn luận mới.]`

### 9.1.1. Về kiến thức và phương pháp

`[Nêu kiến thức thực sự vận dụng và cách vận dụng.]`

### 9.1.2. Về kỹ năng và quá trình thực hiện

`[Nêu kỹ năng phân tích, thiết kế, lập trình, kiểm thử, vận hành và phối hợp; gắn với minh chứng.]`

### 9.1.3. Về sản phẩm và mức hoàn thành mục tiêu

`[Tổng hợp kết quả từ bảng KPI và nghiệm thu; không bổ sung kết quả chưa có ở phần nội dung.]`

## 9.2. Ưu điểm, hạn chế và nguyên nhân

`[Đánh giá dựa trên kiểm thử và thực nghiệm; phân biệt hạn chế sản phẩm, giới hạn nghiên cứu và phần ngoài phạm vi.]`

## 9.3. Hướng phát triển

`[Đề xuất theo mức ưu tiên và tính khả thi, xuất phát từ hạn chế đã phân tích.]`

## 9.4. Kết quả nổi bật — TC6 (tối đa 5 điểm)

| Kết quả có thật | Đóng góp của sinh viên | Minh chứng hợp lệ | Liên hệ với đề tài |
| --- | --- | --- | --- |
| `[Điền hoặc ghi chưa có]` | `[Điền]` | `[Điền]` | `[Điền]` |

`[Có thể gồm công bố, giải thưởng, xác nhận của đơn vị sử dụng, sở hữu trí tuệ, đóng góp mã nguồn mở, kết quả vượt xa KPI hoặc giải pháp có tính mới được ghi nhận. Không tự quy đổi thành điểm khi chưa được hội đồng đánh giá.]`

# TÀI LIỆU THAM KHẢO

`[Dùng một chuẩn trích dẫn thống nhất, khuyến nghị IEEE. Chỉ liệt kê nguồn đã trích dẫn, sử dụng hoặc bàn luận. Chia hai nhóm: tài liệu tiếng Việt và tài liệu tiếng nước ngoài; trong mỗi nhóm xếp theo chữ cái tên tác giả tiếng Việt hoặc họ tác giả nước ngoài, đánh số liên tục [1], [2]… và dẫn bằng số tương ứng trong nội dung.]`

### Tài liệu tiếng Việt

`[Điền thông tin thư mục đầy đủ.]`

### Tài liệu tiếng nước ngoài

`[Điền ít nhất 5 tài liệu chất lượng thực sự vận dụng để đối chiếu Mức 5; ưu tiên sách, bài báo, tiêu chuẩn, tài liệu kỹ thuật chính thức.]`

`[Bảng sau dùng để kiểm tra nguồn khi soạn thảo; chuyển thành danh mục tài liệu theo chuẩn đã chọn khi nộp.]`

| Mã | Thông tin thư mục | Ngôn ngữ | Vị trí vận dụng | Nội dung đã vận dụng |
| --- | --- | --- | --- | --- |
| [1] | `[Điền]` | `[Điền]` | `[Chương/Mục]` | `[Điền]` |

`[Mốc Mức 5 của TC4: ≥ 5 tài liệu ngoại ngữ chất lượng có vận dụng, trùng lặp ≤ 20% ngoài trích dẫn hợp lệ, 0 lỗi chính tả/định dạng và 100% hình/bảng được đánh số, chú thích, dẫn chiếu.]`

# PHỤ LỤC VÀ HỒ SƠ MINH CHỨNG

## Phụ lục A. Đề cương, đăng ký và bản cam kết có chữ ký

`[Phiếu đăng ký của giảng viên/sinh viên, bảng phân công; bản scan đề cương Mẫu 4 và cam kết Mẫu 4B có chữ ký, ngày ký trước mốc 50%, kết luận rà soát Bộ môn.]`

## Phụ lục B. Nhật ký sử dụng AI

`[Nhật ký đầy đủ theo Mục 5.7, tệp/commit, phần sinh viên sửa và cách kiểm chứng; chỉ thay bằng cam kết không sử dụng AI khi đúng thực tế.]`

## Phụ lục C. Sổ theo dõi tiến độ hằng tuần

| Tuần | Ngày | Nội dung đã làm/Link minh chứng | Vướng mắc | Kế hoạch tuần tiếp theo | Xác nhận GVHD |
| --- | --- | --- | --- | --- | --- |
| `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` | `[Điền]` | `[Giảng viên xác nhận]` |

`[Chèn bản Mẫu 4C có xác nhận; bảng soạn thảo không thay thế xác nhận thực tế.]`

## Phụ lục D. Biên bản khảo sát và phỏng vấn

`[Bộ câu hỏi, biên bản, dữ liệu đã ẩn danh, cách làm sạch và kết quả tổng hợp; dẫn tới Mục 1.3.]`

## Phụ lục E. Báo cáo chất lượng mã nguồn

`[Coding convention, phân tích tĩnh, quét secret, báo cáo Git/PR và nợ kỹ thuật. SRS/SDD và sơ đồ đầy đủ dẫn từ Chương 3–4 theo đường dẫn và phiên bản bàn giao.]`

## Phụ lục F. Hồ sơ kiểm thử

`[Test plan, test case, mã nguồn test tự động, kết quả chạy, coverage, defect và trạng thái.]`

## Phụ lục G. CI/CD và vận hành

`[Tệp pipeline, lịch sử run/deploy, URL môi trường, phiên bản, minh chứng monitoring/alert và hướng dẫn rollback.]`

## Phụ lục H. Thực nghiệm người dùng

`[Danh sách ẩn danh, biên bản, kịch bản tác vụ, dữ liệu thô, bảng điểm SUS/CSAT/NPS, phản hồi và số đo trước–sau cải tiến.]`

## Phụ lục I. Kiểm tra trùng lặp và nguồn gốc nội dung

`[Báo cáo kiểm tra trùng lặp, tài liệu ngoại ngữ đã vận dụng, nguồn và giấy phép mã nguồn/tài nguyên bên ngoài.]`

## Phụ lục J. Kết quả nổi bật

`[Chỉ đính kèm minh chứng có thật: xác nhận sử dụng, chứng nhận, bài báo, PR được chấp nhận hoặc số liệu liên quan.]`

## Phụ lục K. Hướng dẫn cài đặt và sử dụng

`[Yêu cầu môi trường, phiên bản công cụ, lấy mã từ repository, cấu hình mẫu, chuẩn bị cơ sở dữ liệu, build, chạy và kiểm tra. Dẫn README và commit/tag bàn giao; không ghi secret hoặc mật khẩu công khai.]`

`[Hướng dẫn truy cập môi trường demo, nhận tài khoản thử qua kênh phù hợp và thực hiện chức năng chính theo từng vai trò; có ảnh minh họa rõ chữ.]`

## Checklist soạn thảo: ma trận đối chiếu rubric và hồ sơ nộp

| Tiêu chí | Điểm tối đa | Phần báo cáo đáp ứng | Minh chứng cần liên kết | Trạng thái |
| --- | --- | --- | --- | --- |
| TC1 | 10 | Chương 1, Mục 8.5, Chương 9 | Khảo sát, so sánh giải pháp, KPI đã chốt | `[Điền]` |
| TC2.1 | 10 | Chương 3–4 | SRS/SDD, AC, NFR, sơ đồ, truy vết mã | `[Điền]` |
| TC2.2 | 10 | Mục 5.3–5.5, 7.1 | Cam kết, nghiệm thu, sản phẩm, Git | `[Điền]` |
| TC2.3 | 5 | Mục 5.7, Phụ lục B | AI Usage Log/cam kết đúng thực tế | `[Điền]` |
| TC2.4 | 10 | Mục 5.2, 5.5–5.6, 5.8 | Convention, Git/PR, phân tích tĩnh, quét secret | `[Điền]` |
| TC2.5 | 5 | Chương 6 | Test plan/case, mã test, coverage, defect | `[Điền]` |
| TC2.6 | 5 | Chương 7 | Pipeline, lịch sử run/deploy, URL | `[Điền]` |
| TC2.7 | 5 | Chương 8 | Người dùng thực, tác vụ, số đo, cải tiến | `[Điền]` |
| TC3 | 10 | Buổi bảo vệ | Slide, kịch bản, demo trực tiếp | `[Điền]` |
| TC4 | 10 | Toàn báo cáo, tài liệu tham khảo | Trích dẫn, hình/bảng, báo cáo trùng lặp | `[Điền]` |
| TC5 | 15 | Buổi bảo vệ | Khả năng giải thích và trả lời thực tế | `[Điền]` |
| TC6 | 5 | Mục 9.4, Phụ lục J | Kết quả nổi bật có minh chứng | `[Điền]` |
| **Tổng** | **100** | | | |

### Kiểm tra hồ sơ: Kiểm tra đủ 12 nhóm hồ sơ theo Mục 8 của rubric

- [ ] Phiếu đăng ký giảng viên/sinh viên và phân công công việc.
- [ ] Sổ theo dõi tiến độ tuần có xác nhận giảng viên.
- [ ] Cam kết sản phẩm và metric trước mốc 50% thời gian.
- [ ] Repository đầy đủ lịch sử commit và quyền truy cập hội đồng.
- [ ] Nhật ký AI hoặc cam kết không sử dụng đúng thực tế.
- [ ] SRS/SDD kèm sơ đồ.
- [ ] Phân tích tĩnh, quét secret và coding convention.
- [ ] Kế hoạch/test case/mã test/coverage/defect.
- [ ] Cấu hình pipeline, lịch sử chạy/triển khai và link môi trường.
- [ ] Báo cáo thực nghiệm người dùng đầy đủ.
- [ ] Kiểm tra trùng lặp và danh mục tài liệu có đánh dấu ngoại ngữ.
- [ ] Minh chứng kết quả nổi bật; ghi rõ chưa có nếu không phát sinh.

### Điều kiện bảo vệ: Rà soát điều kiện bảo vệ và quy tắc chặn điểm

`[Đối chiếu trực tiếp Mục 6–7 của rubric trước khi nộp. Thiếu minh chứng thì tiêu chí tương ứng không được xếp từ Mức 4 trở lên theo rubric.]`

- [ ] G1: Có cam kết sản phẩm/metric đúng hạn và kết quả rà soát phù hợp của bộ môn.
- [ ] G2: Kiểm tra tần suất báo cáo; dưới 0,5 lần/tuần khiến TC2.2 và TC2.4 giảm mỗi tiêu chí 1 mức.
- [ ] G3–G4: Có hồ sơ AI phù hợp, kê khai khớp Git và phần giải thích.
- [ ] G5: Có kiểm thử tự động hoặc tài liệu kiểm thử thủ công; công bố đúng phần đã thực hiện.
- [ ] G6: Pipeline CI/CD chạy được tại thời điểm bảo vệ.
- [ ] G7: Có thực nghiệm với người dùng thực tế.
- [ ] G8: Hội đồng truy cập được repository và build được mã đã nộp.
- [ ] G9: Khối lượng phù hợp thời gian và số lượng sinh viên đăng ký.
- [ ] G10: Giải thích được nội dung, nguồn và đóng góp; không làm giả minh chứng/số liệu, đối chiếu các mức vi phạm V0–V4.


### Hình thức trình bày và hồ sơ nộp theo Mẫu 5

Markdown chỉ lưu bố cục và nội dung; áp dụng các định dạng sau trong bản DOCX/LaTeX/PDF:

- A4 đứng; lề trên/dưới/phải 2 cm, trái 3 cm; Times New Roman Unicode, giãn dòng 1,5; nội dung canh đều.
- Tên chương: 14, in hoa, đậm, giữa; mục mức 1: 13, in hoa, đậm; mục mức 2: 13, đậm; mục mức 3 không đánh số: 13, nghiêng; các mục canh trái. Nội dung: 13; tên khoa học in nghiêng.
- Bảng canh giữa, nội dung cỡ 12; tên bảng cỡ 11, đậm, trên bảng; chú thích bảng cỡ 10, nghiêng, dưới bảng. Tên hình cỡ 11, đậm, dưới hình. Tài liệu tham khảo cỡ 11, canh trái.
- Đánh số chương/mục bằng số Ả Rập, tối đa ba mức (ví dụ 4.2.1). Hình/bảng có tên, số theo chương và dẫn chiếu trong nội dung; ảnh rõ chữ khi in. Mã minh họa ngắn dùng phông đơn cách như Consolas 11.
- Số trang giữa chân trang: bìa không đánh số; từ phiếu nhận xét đến danh mục viết tắt dùng i, ii, iii…; nội dung từ Chương 1 bắt đầu bằng 1.
- Độ dài đồ án môn học theo quy định học phần; mốc 50–100 trang nội dung trong Mẫu 5 áp dụng cho khóa luận tốt nghiệp.

- [ ] Bìa chính và bìa phụ cùng nội dung; thông tin đề tài, sinh viên, GVHD và Bộ môn chính xác, thống nhất với cam kết.
- [ ] Đúng thứ tự phần đầu; đủ tóm tắt Việt/Anh, mỗi bản 150–300 từ.
- [ ] Mọi hình/bảng có tên, số, dẫn chiếu; cập nhật mục lục và danh mục theo bản cuối.
- [ ] Mọi kết quả có nguồn; thiếu minh chứng thì tiêu chí tương ứng không được xếp từ Mức 4 trở lên.
- [ ] Đã kiểm tra trùng lặp, chính tả và định dạng; xóa hướng dẫn, checklist soạn thảo và ô trống trước khi nộp.
- [ ] Nộp PDF theo tên `<Mã đề tài>_<MSSV1>_<MSSV2>_BaoCao.pdf`, nguồn DOCX hoặc LaTeX ZIP, hồ sơ minh chứng ZIP nếu ở ngoài repository, link Git đã cấp quyền và URL triển khai.
- [ ] Bản in trùng bản mềm, số lượng/quy cách theo Thư viện; sau bảo vệ có Mẫu 5A và Mẫu 5B với xác nhận của giảng viên phản biện ngay sau bìa phụ.

TC3 và TC5 được chấm tại buổi bảo vệ. Chuẩn bị slide, kịch bản demo và khả năng giải thích nội dung báo cáo/mã nguồn; hội đồng chọn ngẫu nhiên ít nhất 5 nội dung (ít nhất 2 trong báo cáo, 3 trong mã nguồn/minh chứng), tối đa 3 phút mỗi nội dung.
