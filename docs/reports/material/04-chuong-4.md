# Tư liệu Chương 4. THIẾT KẾ HỆ THỐNG

Ngày tập hợp: 14/12/2026. Đây là chỉ dẫn biên soạn theo mẫu thầy, không phải chương báo cáo đã nghiệm thu. Các số liệu được dẫn lại từ tài liệu nội bộ, chưa kiểm chứng lại bằng chạy hệ thống.

## 4.1. Sơ đồ ngữ cảnh

**Nguồn:** [SDD-badminton-platform.md](<nguon/bao-cao/SDD-badminton-platform.md>) §2.1.

**Cách dùng và điểm cần kiểm tra:** Tác nhân và các hệ thống ngoài đúng phạm vi SmashPro.

## 4.2. Kiến trúc và sơ đồ thành phần

**Nguồn:** [SDD-badminton-platform.md](<nguon/bao-cao/SDD-badminton-platform.md>) §1, §2.2–2.3.

**Cách dùng và điểm cần kiểm tra:** Frontend, API, service/repository, cơ sở dữ liệu và phụ thuộc giữa phân hệ.

## 4.3. Thiết kế dữ liệu

**Nguồn:** [SDD-badminton-platform.md](<nguon/bao-cao/SDD-badminton-platform.md>) §3; [database-schema.md](<nguon/dac-ta-goc/database-schema.md>).

**Cách dùng và điểm cần kiểm tra:** ERD theo nhóm; giải thích ràng buộc chống đặt trùng và bảo toàn số dư.

## 4.4. Sơ đồ tuần tự của luồng chính

**Nguồn:** [SDD-badminton-platform.md](<nguon/bao-cao/SDD-badminton-platform.md>) §4.2.

**Cách dùng và điểm cần kiểm tra:** Chọn đặt sân, thanh toán ví/callback và tuyển người/chốt kèo; không dùng luồng đặt phòng học kỳ của ví dụ.

## 4.5. Sơ đồ triển khai

**Nguồn:** [SDD-badminton-platform.md](<nguon/bao-cao/SDD-badminton-platform.md>) §2.4; [Ho_So_Minh_Chung_CICD_TC2_6.md](<nguon/bao-cao/Ho_So_Minh_Chung_CICD_TC2_6.md>).

**Cách dùng và điểm cần kiểm tra:** Giữ ngày chốt môi trường và phiên bản; sơ đồ là tài liệu, không sao chép Dockerfile/workflow vào bộ material.

## 4.6. Quyết định thiết kế và đánh đổi

**Nguồn:** [SDD-badminton-platform.md](<nguon/bao-cao/SDD-badminton-platform.md>) §1.3–1.4, §9.

**Cách dùng và điểm cần kiểm tra:** Lý do chọn kiến trúc, bảo mật phiên máy chủ, tính đồng thời, giới hạn tài nguyên và nợ kỹ thuật.

## 4.7. Đối chiếu thiết kế với mã nguồn

**Nguồn:** [kiem-chung-SRS-SDD-badminton-platform.md](<nguon/bao-cao/kiem-chung-SRS-SDD-badminton-platform.md>).

**Cách dùng và điểm cần kiểm tra:** Dùng bảng kiểm chứng 5 điểm đã có, kèm mốc phiên bản; chỉ dẫn vị trí mã bằng tài liệu, không đưa mã nguồn vào material.
