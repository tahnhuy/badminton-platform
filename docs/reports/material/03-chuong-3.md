# Tư liệu Chương 3. PHÂN TÍCH NGHIỆP VỤ VÀ ĐẶC TẢ YÊU CẦU

Ngày tập hợp: 14/12/2026. Đây là chỉ dẫn biên soạn theo mẫu thầy, không phải chương báo cáo đã nghiệm thu. Các số liệu được dẫn lại từ tài liệu nội bộ, chưa kiểm chứng lại bằng chạy hệ thống.

## 3.1. Mô hình quy trình nghiệp vụ

**Nguồn:** [SRS-badminton-platform.md](<nguon/bao-cao/SRS-badminton-platform.md>) §2.1–2.3, §3.18.

**Cách dùng và điểm cần kiểm tra:** Chọn đặt sân, tuyển người/chốt kèo và tổ chức giải; giữ luồng ngoại lệ và phân quyền.

## 3.2. Quy tắc nghiệp vụ

**Nguồn:** [SRS-badminton-platform.md](<nguon/bao-cao/SRS-badminton-platform.md>) §4; [business-rules-config-matrix.md](<nguon/dac-ta-goc/business-rules-config-matrix.md>); [PROJECT-BRIEF.md](<nguon/dac-ta-goc/PROJECT-BRIEF.md>).

**Cách dùng và điểm cần kiểm tra:** Không mô tả chốt kèo tự trừ ví cả nhóm; không biến chủ sân thành người duyệt từng booking.

## 3.3. Yêu cầu chức năng

**Nguồn:** [SRS-badminton-platform.md](<nguon/bao-cao/SRS-badminton-platform.md>) §3; [acceptance-register.csv](<nguon/kiem-thu/acceptance-register.csv>).

**Cách dùng và điểm cần kiểm tra:** Dùng use case và AC thực tế; tỷ lệ AC có test không phải tỷ lệ use case có AC.

## 3.4. Yêu cầu phi chức năng

**Nguồn:** [SRS-badminton-platform.md](<nguon/bao-cao/SRS-badminton-platform.md>) §5; [metrics-mapping.md](<nguon/kiem-thu/metrics-mapping.md>).

**Cách dùng và điểm cần kiểm tra:** Nêu ngưỡng định lượng và nguồn kết quả; chưa có đo thì để trạng thái chưa kiểm chứng.

## 3.5. Từ điển dữ liệu

**Nguồn:** [SRS-badminton-platform.md](<nguon/bao-cao/SRS-badminton-platform.md>) §6.3–6.4; [database-schema.md](<nguon/dac-ta-goc/database-schema.md>).

**Cách dùng và điểm cần kiểm tra:** Diễn giải dữ liệu nghiệp vụ và trạng thái; schema gốc vẫn là nguồn quyết định cấu trúc.
