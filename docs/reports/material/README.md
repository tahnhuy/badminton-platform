# Bộ tư liệu hoàn thiện báo cáo SmashPro

Ngày tập hợp: **14/12/2026**. Bộ tài liệu phục vụ viết báo cáo theo **BaoCao-Mau-ThayPhung.md**, đối chiếu **Rubric_Do_An_Mon_Hoc_CNPM_v2.docx.md**. Đây là tài liệu chuẩn bị biên soạn, chưa phải bản báo cáo hoàn chỉnh hoặc xác nhận đạt rubric.

## Cách sử dụng

1. Đọc [khung của thầy](00-khung-va-rubric/BaoCao-Mau-ThayPhung.md) và [rubric](00-khung-va-rubric/Rubric_Do_An_Mon_Hoc_CNPM_v2.docx.md). Giữ thứ tự chương/mục của khung thầy; bỏ ví dụ đề tài đặt phòng thực hành, tên người và số liệu giả định.
2. Mở chỉ dẫn chương tương ứng trong bảng dưới để lấy nguồn và biết phần cần kiểm tra. Riêng mục 1.6 giữ hai tiểu mục Trong phạm vi và Ngoài phạm vi.
3. Dùng các bản tập hợp trong `nguon/`; xem [danh mục nguồn](DANH-MUC-NGUON.csv) để truy về tài liệu gốc. Với thông tin phạm vi/công nghệ/schema/nghiệp vụ, đối chiếu nguồn gốc hiện hành trước khi chốt bản nộp.
4. Hoàn thiện [phần đầu, tài liệu tham khảo và phụ lục](10-phan-dau-tham-khao-phu-luc.md), rồi rà [minh chứng còn thiếu và điểm không nhất quán](11-minh-chung-can-bo-sung.md).

## Tài liệu theo khung

| Phần | Chỉ dẫn | Tiêu chí liên quan |
| --- | --- | --- |
| Chương 1 — Đề cương đề tài | [Mục 1.1–1.11](01-chuong-1.md) | TC1, TC2.2, quy trình |
| Chương 2 — Cơ sở lý thuyết và công nghệ | [Mục 2.1–2.3](02-chuong-2.md) | TC2.1, TC4 |
| Chương 3 — Phân tích nghiệp vụ và đặc tả yêu cầu | [Mục 3.1–3.5](03-chuong-3.md) | TC2.1 |
| Chương 4 — Thiết kế hệ thống | [Mục 4.1–4.7](04-chuong-4.md) | TC2.1, TC5 |
| Chương 5 — Xây dựng sản phẩm và quản lý chất lượng mã nguồn | [Mục 5.1–5.7](05-chuong-5.md) | TC2.2, TC2.3, TC2.4 |
| Chương 6 — Kiểm thử phần mềm | [Mục 6.1–6.5](06-chuong-6.md) | TC2.5 |
| Chương 7 — Triển khai CI/CD và vận hành | [Mục 7.1–7.4](07-chuong-7.md) | TC2.6 |
| Chương 8 — Thực nghiệm với người dùng và cải tiến | [Mục 8.1–8.3](08-chuong-8.md) | TC2.7, TC1 |
| Chương 9 — Kết luận và hướng phát triển | [Mục 9.1–9.4](09-chuong-9.md) | TC6, tổng hợp kết quả |
| Phần đầu, tài liệu tham khảo, phụ lục A–K | [Chỉ dẫn nguồn](10-phan-dau-tham-khao-phu-luc.md) | TC4 và hồ sơ bắt buộc |
| Chuẩn bị thuyết trình và vấn đáp | [Hồ sơ còn cần bổ sung](11-minh-chung-can-bo-sung.md) | TC3, TC5 |

## Phạm vi tập hợp

Có **61 tài liệu nguồn** thuộc Markdown, PDF, CSV và XLSX: rubric/mẫu; báo cáo yêu cầu–thiết kế; phân công/tiến độ; nhật ký AI; chất lượng; hồ sơ kiểm thử; CI/CD; thực nghiệm và dữ liệu hai vòng; tài liệu kiến trúc/nghiệp vụ/nghiên cứu liên quan.

Chỉ tập hợp tài liệu và dữ liệu minh chứng. Không sao chép mã nguồn ứng dụng, mã test, script, workflow hay cấu hình thực thi. Tài liệu gốc có thể chứa sơ đồ Mermaid, ví dụ kỹ thuật và đường dẫn mã để giải thích thiết kế; các đường dẫn là tham chiếu, không phải mã nguồn được đưa vào thư mục này.

Các bản Markdown giữ nội dung nguồn và được điều chỉnh liên kết tương đối tới bản tập hợp khi có, hoặc về nguồn trong repository. Liên kết vốn sai/thiếu ở tài liệu gốc chưa được xác nhận là hợp lệ. Bộ này dùng trong repository, không bảo đảm mọi tham chiếu hoạt động khi tách riêng folder. Các bảng tính/PDF giữ nguyên nội dung; cần ẩn danh dữ liệu khảo sát trước khi chia sẻ ra ngoài.

Không đưa `Báo Cáo TLCN final.md` vào nguồn nội dung vì đây là báo cáo khác đề tài (nền tảng học video, Spring Boot/MySQL). Các mẫu trong `template/`, bản Mẫu 5 trùng lặp và khung CNPM khác chỉ hỗ trợ tham khảo hình thức; **mẫu thầy được chỉ định vẫn quyết định cấu trúc**. Đã giữ Mẫu 5 và khung CNPM ở `00-khung-va-rubric` để tra cứu quy cách, không thay số mục của mẫu thầy.

Các bản trong `nguon/dac-ta-goc` là ảnh chụp tài liệu tại thời điểm tập hợp, không tạo nguồn quyết định mới và không được dùng để sửa ngược tài liệu chủ quản. Không có thay đổi tài liệu gốc hay mã nguồn trong lần tập hợp này. Không tải thêm tài liệu Internet, không xác minh lại website, CI hoặc số liệu bằng lượt chạy mới.

Bổ sung ngày 14/12/2026: [5 tài liệu ngoại ngữ cho mục 2.3](12-tai-lieu-ngoai-ngu-muc-2-3.md), gồm nguồn đọc trực tuyến, ánh xạ nội dung và danh mục tham khảo gợi ý.

Danh mục cho toàn đồ án: [16 tài liệu tham khảo và bảng chỉ dẫn trích dẫn](13-danh-muc-tai-lieu-tham-khao.md), gồm 1 tài liệu nội bộ tiếng Việt và 15 nguồn tiếng Anh. Mục 2.3 đã đồng bộ số tham khảo với danh mục này.
