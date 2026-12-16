# Tư liệu Chương 7. TRIỂN KHAI CI/CD VÀ VẬN HÀNH

Ngày tập hợp: 14/12/2026. Đây là chỉ dẫn biên soạn theo mẫu thầy, không phải chương báo cáo đã nghiệm thu. Các số liệu được dẫn lại từ tài liệu nội bộ, chưa kiểm chứng lại bằng chạy hệ thống.

## 7.1. Pipeline CI/CD

**Nguồn:** [Bao_Cao_Trien_Khai_CICD_TC2_6.md](<nguon/bao-cao/Bao_Cao_Trien_Khai_CICD_TC2_6.md>); [Ho_So_Minh_Chung_CICD_TC2_6.md](<nguon/bao-cao/Ho_So_Minh_Chung_CICD_TC2_6.md>) §2.

**Cách dùng và điểm cần kiểm tra:** Diễn giải các chặng và điều kiện triển khai bằng tài liệu; các shard là nhánh chạy song song, không tự đếm thành chặng nghiệp vụ mới.

## 7.2. Số liệu vận hành pipeline

**Nguồn:** [Ho_So_Minh_Chung_CICD_TC2_6.md](<nguon/bao-cao/Ho_So_Minh_Chung_CICD_TC2_6.md>) §3–4.

**Cách dùng và điểm cần kiểm tra:** Toàn kỳ 26/30 lượt hoàn tất xanh = 86,67%; 7/7 giai đoạn nâng cấp là mẫu riêng. Không đồng nhất push main thành công với deploy production.

## 7.3. Quản lý secret, phiên bản và rollback

**Nguồn:** [Bao_Cao_Trien_Khai_CICD_TC2_6.md](<nguon/bao-cao/Bao_Cao_Trien_Khai_CICD_TC2_6.md>); [Bao_Cao_Chat_Luong_Ma_Nguon_TC2_4.md](<nguon/bao-cao/Bao_Cao_Chat_Luong_Ma_Nguon_TC2_4.md>) §2.

**Cách dùng và điểm cần kiểm tra:** Mô tả quản lý bí mật và phát hành; không đưa giá trị secret hoặc cấu hình thực thi vào bộ tài liệu.

## 7.4. Giám sát sau triển khai

**Nguồn:** [Ho_So_Minh_Chung_CICD_TC2_6.md](<nguon/bao-cao/Ho_So_Minh_Chung_CICD_TC2_6.md>) §1, §4; [Bao_Cao_Trien_Khai_CICD_TC2_6.md](<nguon/bao-cao/Bao_Cao_Trien_Khai_CICD_TC2_6.md>).

**Cách dùng và điểm cần kiểm tra:** Health/ready, log và cảnh báo là các bằng chứng khác nhau; cần ảnh/log xác nhận nếu tuyên bố monitoring hoạt động.
