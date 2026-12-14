# Tư liệu Chương 6. KIỂM THỬ PHẦN MỀM

Ngày tập hợp: 14/12/2026. Đây là chỉ dẫn biên soạn theo mẫu thầy, không phải chương báo cáo đã nghiệm thu. Các số liệu được dẫn lại từ tài liệu nội bộ, chưa kiểm chứng lại bằng chạy hệ thống.

## 6.1. Kế hoạch kiểm thử

**Nguồn:** [ke-hoach-kiem-thu-tc2-5-muc-5.md](<nguon/kiem-thu/ke-hoach-kiem-thu-tc2-5-muc-5.md>); [bao-cao-tc2-5.md](<nguon/kiem-thu/bao-cao-tc2-5.md>) §1.

**Cách dùng và điểm cần kiểm tra:** Mục tiêu, phạm vi, môi trường, tiêu chí vào/ra và giới hạn.

## 6.2. Các tầng kiểm thử

**Nguồn:** [test-levels-and-suites.md](<nguon/kiem-thu/test-levels-and-suites.md>); [automation-summary.md](<nguon/kiem-thu/automation-summary.md>).

**Cách dùng và điểm cần kiểm tra:** Tách unit/integration/API/E2E/phi chức năng; số tệp không thay cho số test case.

## 6.3. Truy vết test case với acceptance criteria

**Nguồn:** [traceability.md](<nguon/kiem-thu/traceability.md>); [test-cases.csv](<nguon/kiem-thu/test-cases.csv>); [acceptance-register.csv](<nguon/kiem-thu/acceptance-register.csv>); [trace-links.csv](<nguon/kiem-thu/trace-links.csv>).

**Cách dùng và điểm cần kiểm tra:** Nêu mẫu số trong phạm vi và các AC chưa ánh xạ/CONFLICT; dùng test-case-tc2-5.xlsx để tra cứu.

## 6.4. Kết quả kiểm thử

**Nguồn:** [bao-cao-tc2-5.md](<nguon/kiem-thu/bao-cao-tc2-5.md>) §3–4; [coverage-by-file.csv](<nguon/kiem-thu/coverage-by-file.csv>); [run-notes.md](<nguon/kiem-thu/run-notes.md>).

**Cách dùng và điểm cần kiểm tra:** 88,90% độ phủ dòng cốt lõi là số ghi trong báo cáo, không phải kết quả chạy mới. Pass CI không tự chứng minh E2E đã chạy toàn bộ.

## 6.5. Quản lý defect

**Nguồn:** [defects.md](<nguon/kiem-thu/defects.md>); [security-triage.md](<nguon/kiem-thu/security-triage.md>); [test-case-gaps.md](<nguon/kiem-thu/test-case-gaps.md>).

**Cách dùng và điểm cần kiểm tra:** Giữ severity, trạng thái, phiên bản sửa và bằng chứng regression; không nhầm lỗ hổng phụ thuộc với defect nghiệp vụ.
