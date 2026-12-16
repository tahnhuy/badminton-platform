# Năm tài liệu ngoại ngữ cho mục 2.3

Số trích dẫn dùng chung với [danh mục tài liệu tham khảo toàn báo cáo](13-danh-muc-tai-lieu-tham-khao.md); số thứ tự trong bảng chỉ là thứ tự trình bày.

Ngày tra cứu: **14/12/2026**. Các liên kết dưới đây đã được mở để kiểm tra nội dung. Đây là nguồn gốc/tài liệu chính thức có thể đọc trực tuyến miễn phí. Các mô tả là diễn giải ngắn; không sao chép toàn văn và không kèm mã nguồn.

## Bảng tổng hợp đưa vào mục 2.3

| STT | Tài liệu và nguồn đọc | Nội dung liên quan | Vị trí vận dụng đề xuất trong SmashPro |
| --- | --- | --- | --- |
| 1 | J. Brooke, “SUS: A ‘quick and dirty’ usability scale,” 1996. [Bản toàn văn do AHRQ lưu trữ](https://digital.ahrq.gov/sites/default/files/docs/survey/systemusabilityscale%2528sus%2529_comp%255B1%255D.pdf) | Thang đo SUS đánh giá cảm nhận về tính dễ sử dụng; khảo sát sau trải nghiệm và tổng hợp điểm. | §8.1 thiết kế khảo sát, §8.3 tính và so sánh SUS trước–sau; đối chiếu 10 câu hỏi hiện có. Điểm SUS không phải phần trăm tác vụ thành công; ngưỡng 80 ở đây lấy từ rubric, không gán cho Brooke. |
| 2 | PostgreSQL Global Development Group, *PostgreSQL 16 Documentation*, §8.17 “Range Types,” đặc biệt §8.17.10 “Constraints on Ranges.” [Tài liệu chính thức](https://www.postgresql.org/docs/16/rangetypes.html#RANGETYPES-CONSTRAINT) | Biểu diễn khoảng thời gian, biên khoảng và ràng buộc loại trừ cho các khoảng chồng lấn. | §2.1 cơ sở lý thuyết; §4.3 giải thích mô hình thời gian đặt sân và ràng buộc chống trùng. Đối chiếu schema/SDD; không coi chỉ dẫn này là bằng chứng mọi lỗi đồng thời đã được loại bỏ. |
| 3 | OWASP Foundation, *Application Security Verification Standard*, version 5.0.0, 2025. [Trang chính thức và bản tải](https://asvs.owasp.org/) | Khung yêu cầu để thiết kế, phát triển và kiểm thử an toàn ứng dụng web/dịch vụ web. | §3.4 yêu cầu bảo mật; §4.6 quyết định thiết kế; §6.1 và §6.4 tiêu chí kiểm thử. Chọn yêu cầu thực sự liên quan đến phiên, quyền truy cập và kiểm tra đầu vào; ghi rõ mã và phiên bản khi trích dẫn, không tuyên bố tuân thủ toàn bộ ASVS. |
| 4 | Microsoft, “Best Practices,” *Playwright Documentation*. [Tài liệu chính thức](https://playwright.dev/docs/best-practices) | Kiểm thử hành vi người dùng nhìn thấy, cô lập ca kiểm thử và kiểm soát dữ liệu/phụ thuộc ngoài. | §6.1 chiến lược và §6.2 E2E/UI; giải thích lựa chọn luồng đặt sân, xin tham gia kèo, giải đấu. Đối chiếu hồ sơ test hiện có trước khi viết các nguyên tắc này đã được áp dụng ở toàn bộ bộ test. |
| 5 | GitHub, “Understanding GitHub Actions,” *GitHub Docs*. [Tài liệu chính thức](https://docs.github.com/en/actions/get-started/understand-github-actions) | Khái niệm workflow, event, job, step, runner và tự động hóa build/test/deploy; phụ thuộc giữa job. | §2.2 lý do chọn nền tảng CI/CD; §7.1 giải thích pipeline. Liên hệ các chặng của SmashPro; tài liệu lý thuyết không thay lịch sử run/deploy để chứng minh tỷ lệ xanh và thời gian triển khai. |

## Danh mục tham khảo gợi ý

Số thứ tự dưới đây là tạm thời; đổi lại theo thứ tự trích dẫn trong báo cáo cuối. Các trang tài liệu sống không ghi năm xuất bản khi chưa xác định được; giữ ngày truy cập.

[5] J. Brooke, “SUS: A ‘quick and dirty’ usability scale,” in *Usability Evaluation in Industry*, P. W. Jordan, B. Thomas, B. A. Weerdmeester, and I. L. McClelland, Eds. London, U.K.: Taylor & Francis, 1996, pp. 189–194. [Online]. Available: https://digital.ahrq.gov/sites/default/files/docs/survey/systemusabilityscale%2528sus%2529_comp%255B1%255D.pdf. [Accessed: Dec. 14, 2026].

[16] PostgreSQL Global Development Group, “8.17. Range Types,” *PostgreSQL 16 Documentation*. [Online]. Available: https://www.postgresql.org/docs/16/rangetypes.html. [Accessed: Dec. 14, 2026].

[13] OWASP Foundation, *Application Security Verification Standard*, ver. 5.0.0, May 2025. [Online]. Available: https://asvs.owasp.org/. [Accessed: Dec. 14, 2026].

[11] Microsoft, “Best Practices,” *Playwright Documentation*. [Online]. Available: https://playwright.dev/docs/best-practices. [Accessed: Dec. 14, 2026].

[8] GitHub, “Understanding GitHub Actions,” *GitHub Docs*. [Online]. Available: https://docs.github.com/en/actions/get-started/understand-github-actions. [Accessed: Dec. 14, 2026].

## Khi chuyển sang bản báo cáo

Bảng trên là ánh xạ đề xuất theo những chức năng và phương pháp được tài liệu nội bộ mô tả. Nhóm cần đọc các phần tương ứng, đối chiếu với sản phẩm/hồ sơ rồi ghi việc vận dụng cụ thể ở chương liên quan và dẫn nguồn tại đó. Việc tìm đủ 5 liên kết chưa tự chứng minh đã vận dụng cả 5 trong quá trình phát triển; không ghi hồi tố rằng đã dùng từ đầu nếu không có căn cứ. Có thể vận dụng ngay khi phân tích, đánh giá và hoàn thiện báo cáo, với cách diễn đạt đúng thời điểm.

Danh mục chung đã được soạn tại [13-danh-muc-tai-lieu-tham-khao.md](13-danh-muc-tai-lieu-tham-khao.md). Khi ghép báo cáo, dùng các số chung ở đó; mục 2.3 trong tài liệu Chương 2 đã được đồng bộ.
