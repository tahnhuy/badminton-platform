# Minh chứng cần bổ sung và điểm cần đối chiếu

Rà soát theo tài liệu nội bộ ngày **14/12/2026**. “Chưa xác minh” nghĩa là chưa tìm được minh chứng đủ trong tập nguồn đã rà, không khẳng định nhóm chưa từng thực hiện. Không tự chấm điểm hoặc tạo dữ liệu để lấp khoảng trống.

## Đối chiếu 12 nhóm hồ sơ bắt buộc — Mục 8 rubric

| STT rubric | Hồ sơ | Nguồn đã tập hợp | Phần còn phải kiểm tra/bổ sung |
| --- | --- | --- | --- |
| 1 | Phiếu đăng ký và phân công | Phân công, CSV commit phân công | Phiếu đăng ký giảng viên/sinh viên có xác nhận. |
| 2 | Theo dõi hằng tuần | Tiến độ tuần 1–13, báo cáo tuần 13 | Bản có xác nhận GVHD; tính tần suất theo sổ thực tế. |
| 3 | Cam kết sản phẩm và metric | Metrics, khung báo cáo | Mẫu 4B ký trước mốc 50% và kết luận rà soát; đây là điều kiện G1, không suy ra từ ngày tạo file. |
| 4 | Repository và quyền truy cập | Link repository/SHA trong báo cáo | Quyền hội đồng và khả năng build phiên bản nộp chưa được kiểm tra trong việc tập hợp này. |
| 5 | Nhật ký AI hoặc cam kết không dùng AI | Báo cáo kiểm soát và nhật ký rút gọn | Minh chứng prompt/đầu ra, phần sửa và nguồn AI ở các trường hợp chưa đủ căn cứ; không dùng nhánh cam kết không AI. |
| 6 | SRS/SDD và sơ đồ | Bản SRS, SDD riêng; bản kiểm chứng | Chốt cùng phiên bản, rà các quyết định mới; render sơ đồ và đánh số trong bản nộp. |
| 7 | Chất lượng, quét secret, convention | Báo cáo TC2.4, PDF, sổ PR/Sonar, convention | Đối chiếu log/artifact gốc và ngày đo; Markdown/PDF có thể khác mốc. |
| 8 | Kế hoạch, test case, test tự động, coverage, defect | Hồ sơ `nguon/kiem-thu` | Code test không sao chép theo yêu cầu; giữ tham chiếu repository. Cần UAT có người nghiệm thu và đọc đúng phạm vi CI/E2E. |
| 9 | Pipeline, lịch sử, môi trường | Hai báo cáo TC2.6 và link run | Tệp thực thi vẫn ở repository; xác minh deployment thực tế, thời gian commit→deploy, log/ảnh monitoring trước khi khẳng định đạt. |
| 10 | Thực nghiệm và cải tiến | Kế hoạch, câu hỏi, hai XLSX, so sánh trước–sau | Ẩn danh, phiên bản môi trường và tính so sánh hai mẫu; không che các chỉ số giảm. |
| 11 | Trùng lặp và tài liệu tham khảo | Chỉ dẫn nguồn tham khảo trong các báo cáo | Báo cáo kiểm tra trùng lặp thật và danh mục ngoại ngữ có vị trí vận dụng, chưa xác minh đủ. |
| 12 | Kết quả nổi bật | Chưa xác minh minh chứng độc lập | Bài báo/giải thưởng/xác nhận tổ chức/IP nếu có; nếu không có thì ghi chưa phát sinh. |

## Những số liệu và mô tả không nên trộn

| Điểm cần đối chiếu | Căn cứ | Cách xử lý khi viết |
| --- | --- | --- |
| Báo cáo khác đề tài | `Báo Cáo TLCN final.md` nói về học video, Spring Boot/MySQL | Đã loại khỏi nguồn nội dung; không đưa công nghệ, đối tượng hay số liệu của tài liệu đó vào SmashPro. |
| Hai khung có cách chia mục khác nhau | `Khung_Bao_Cao_Do_An_CNPM.md` và mẫu thầy | Giữ số mục của mẫu thầy theo yêu cầu; khung CNPM chỉ hỗ trợ checklist. |
| Tự thu ví cả nhóm ở tài liệu cũ | Metrics, một số đoạn Brief/báo cáo kiểm thử mô tả Split Bill cũ; thay đổi xác nhận 12/12 ở đầu Brief và SRS/SDD mới mô tả người chơi chủ động trả | Ghi nhận thay đổi có thời điểm; không khôi phục mô tả tự trừ ví khi chốt hoặc hủy kèo chỉ vì booking hủy. |
| Đánh giá sau trận | Báo cáo phân công/metrics và SRS mô tả cả lịch sử; Brief ghi hoãn/ẩn gửi mới | Tách tính năng lịch sử, đích áp dụng hiện tại và phần ngoài phạm vi nghiệm thu; không gộp vào tỷ lệ hoàn thành chưa được chốt. |
| Tiến độ tuần 13 chưa có kết quả đo lại | Nguồn tiến độ lập trước báo cáo TC2.7 ngày 14/12 | Giữ ghi nhận lịch sử; kết quả chương 8 lấy từ báo cáo mới và bảng dữ liệu tương ứng. |
| SUS tăng nhưng tác vụ/CSAT giảm | Báo cáo TC2.7: SUS 62,14→78,18; độc lập 47,86%→42,86%; có hỗ trợ 91,43%→85,71%; CSAT 92,86%→72,73% | Chỉ kết luận SUS tăng trong mẫu; chưa đạt ngưỡng SUS ≥80 và hoàn thành độc lập ≥90%. Mẫu 14/11 chưa chứng minh đo ghép cặp hay cùng điều kiện. |
| CI xanh toàn kỳ và sau nâng cấp | Hồ sơ TC2.6: 26/30=86,67% toàn kỳ; 7/7=100% ở giai đoạn nâng cấp | Công bố cả cửa sổ đo; không lấy 7/7 thay cho toàn kỳ để khẳng định ≥90% toàn kỳ. |
| Push main, deploy và Deployment record | Hồ sơ TC2.6 có 6 push main thành công, 4 Deployment production record; một run ghi CI-only | Chỉ tính deploy có bằng chứng triển khai; chưa đủ căn cứ tuyên bố ≥10 deploy. |
| Pass CI và độ phủ E2E | Báo cáo TC2.5 có inventory test, coverage backend và run CI | Kiểm tra job nào thật sự chạy trong run được dẫn; không coi toàn bộ inventory E2E đã pass chỉ vì pipeline xanh. |
| Tỷ lệ truy vết và AC | 181/184 AC được ánh xạ test, so với yêu cầu rubric 100% use case có AC | Đây là hai metric khác nhau; không dùng 98,37% để tự kết luận use case có AC đạt 100%. |
| Nguồn gốc lỗi AI và năng lực vấn đáp | Báo cáo TC2.3 tự nêu thiếu hội thoại/diff đầu ra AI và chưa có phiên vấn đáp | Không quy mọi lỗi đã sửa thành ảo giác AI; chỉ công bố năng lực giải thích sau buổi kiểm tra thực tế. |
| Điểm mục tiêu và nghiệm thu | `metrics.md` có mức 1–5 và kết luận tự đánh giá | Không chuyển thành điểm hội đồng, KPI đo thực hay biên bản UAT. |

## Chuẩn bị TC3, TC5 và kiểm tra hình thức

- Chuẩn bị slide theo mạch vấn đề → yêu cầu/thiết kế → demo → chất lượng/kiểm thử → vận hành → thực nghiệm → hạn chế; thời lượng theo quy định thực tế của bộ môn.
- Chọn luồng demo theo [hướng dẫn](nguon/kiem-thu/demo-guide-main-flows.md), kiểm tra môi trường và phiên bản; không đánh dấu “demo không lỗi” khi chưa diễn tập.
- Dùng [kiểm chứng SRS/SDD](nguon/bao-cao/kiem-chung-SRS-SDD-badminton-platform.md), báo cáo AI, test, CI/CD làm bộ câu hỏi: chức năng làm gì, vì sao chọn, nguồn dữ liệu/tham số, lỗi biên và ảnh hưởng nếu bỏ thành phần. Kết quả trả lời do buổi vấn đáp xác nhận.
- Đánh số và dẫn chiếu toàn bộ hình/bảng; kiểm tra chính tả, mục lục, hai bản tóm tắt, tài liệu tham khảo và phụ lục. Đính kèm kết quả kiểm tra trùng lặp đúng bản cuối.

Bộ material giúp tìm và sử dụng tài liệu; không thay các minh chứng có chữ ký, lượt chạy kiểm định, dữ liệu thực nghiệm hay quyền truy cập hội đồng. Các việc trên chỉ được ghi nhận để nhóm hoàn thiện báo cáo, không thực hiện sửa mã hoặc chạy lại hệ thống trong nhiệm vụ này.
