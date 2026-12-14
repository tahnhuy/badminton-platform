# Tư liệu Chương 5. XÂY DỰNG SẢN PHẨM VÀ QUẢN LÝ CHẤT LƯỢNG MÃ NGUỒN

Ngày tập hợp: 14/12/2026. Đây là chỉ dẫn biên soạn theo mẫu thầy, không phải chương báo cáo đã nghiệm thu. Các số liệu được dẫn lại từ tài liệu nội bộ, chưa kiểm chứng lại bằng chạy hệ thống.

## 5.1. Kết quả xây dựng so với cam kết

**Nguồn:** [metrics.md](<nguon/bao-cao/metrics.md>); [SRS-badminton-platform.md](<nguon/bao-cao/SRS-badminton-platform.md>); [uat.md](<nguon/kiem-thu/uat.md>).

**Cách dùng và điểm cần kiểm tra:** Đối chiếu từng chức năng với nghiệm thu, tránh dùng tự chấm Đạt làm UAT có xác nhận.

## 5.2. Giao diện và xử lý các trường hợp biên

**Nguồn:** [SDD-badminton-platform.md](<nguon/bao-cao/SDD-badminton-platform.md>) §7; [frontend.md](<nguon/dac-ta-goc/frontend.md>); [test-cases.csv](<nguon/kiem-thu/test-cases.csv>).

**Cách dùng và điểm cần kiểm tra:** Chọn màn hình và trạng thái rỗng/lỗi/tải/thiếu quyền; ảnh trong bản nộp cần đúng phiên bản, đánh số và dẫn chiếu.

## 5.3. Tổ chức mã nguồn và quy ước lập trình

**Nguồn:** [conventions.md](<nguon/dac-ta-goc/conventions.md>); [Bao_Cao_Chat_Luong_Ma_Nguon_TC2_4.md](<nguon/bao-cao/Bao_Cao_Chat_Luong_Ma_Nguon_TC2_4.md>) §3.

**Cách dùng và điểm cần kiểm tra:** Mô tả bằng bảng và sơ đồ tài liệu; không đưa tệp thực thi.

## 5.4. Phân tích tĩnh và quét secret

**Nguồn:** [Bao_Cao_Chat_Luong_Ma_Nguon_TC2_4.md](<nguon/bao-cao/Bao_Cao_Chat_Luong_Ma_Nguon_TC2_4.md>) §1–2; [sonar-critical-register.csv](<nguon/chat-luong/sonar-critical-register.csv>).

**Cách dùng và điểm cần kiểm tra:** Giữ phạm vi công cụ, số mẫu và thời điểm; không coi mọi cảnh báo SonarJS là Blocker/Critical.

## 5.5. Quy trình làm việc với Git

**Nguồn:** [Bao_Cao_Chat_Luong_Ma_Nguon_TC2_4.md](<nguon/bao-cao/Bao_Cao_Chat_Luong_Ma_Nguon_TC2_4.md>) §3; [pr-review-register.csv](<nguon/chat-luong/pr-review-register.csv>); [Bao-cao-tien-do-tuan-1-den-13-SmashPro.md](<nguon/bao-cao/Bao-cao-tien-do-tuan-1-den-13-SmashPro.md>).

**Cách dùng và điểm cần kiểm tra:** Tách tỷ lệ PR có review theo toàn repository và main; không đổi mẫu số để kết luận đạt ngưỡng.

## 5.6. Sử dụng và kiểm soát LLM/Agentic AI

**Nguồn:** [Bao_Cao_Kiem_Soat_Su_Dung_AI_TC2_3.md](<nguon/bao-cao/Bao_Cao_Kiem_Soat_Su_Dung_AI_TC2_3.md>); [Nhat_Ky_Su_Dung_AI_TC2_3_Rut_Gon.md](<nguon/bao-cao/Nhat_Ky_Su_Dung_AI_TC2_3_Rut_Gon.md>).

**Cách dùng và điểm cần kiểm tra:** Nhật ký có đối chiếu commit; không suy ra nguồn gốc AI chỉ từ commit hoặc tự xác nhận kết quả vấn đáp.

## 5.7. Tài liệu kỹ thuật và nợ kỹ thuật

**Nguồn:** [Bao_Cao_Chat_Luong_Ma_Nguon_TC2_4.md](<nguon/bao-cao/Bao_Cao_Chat_Luong_Ma_Nguon_TC2_4.md>) §4; [SDD-badminton-platform.md](<nguon/bao-cao/SDD-badminton-platform.md>) §9.

**Cách dùng và điểm cần kiểm tra:** Tách việc đã làm, nợ còn lại, tác động và kế hoạch xử lý.
