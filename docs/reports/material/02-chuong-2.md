# Tư liệu Chương 2. CƠ SỞ LÝ THUYẾT VÀ CÔNG NGHỆ

Ngày tập hợp: 14/12/2026. Đây là chỉ dẫn biên soạn theo mẫu thầy, không phải chương báo cáo đã nghiệm thu. Các số liệu được dẫn lại từ tài liệu nội bộ, chưa kiểm chứng lại bằng chạy hệ thống.

## 2.1. Các khái niệm và mô hình nền tảng

**Nguồn:** [SDD-badminton-platform.md](<nguon/bao-cao/SDD-badminton-platform.md>) §1, §4–6; [bao-cao-cong-thuc-danh-gia-trinh-do.md](<nguon/khao-sat-va-nghien-cuu/bao-cao-cong-thuc-danh-gia-trinh-do.md>); [bao-cao-cong-thuc-nang-trinh.md](<nguon/khao-sat-va-nghien-cuu/bao-cao-cong-thuc-nang-trinh.md>).

**Cách dùng và điểm cần kiểm tra:** Kiến trúc client–server/monolith, phân lớp, transaction, đồng thời, idempotency, giải đấu; phân biệt nghiên cứu thuật toán với kết quả thực nghiệm.

## 2.2. Công nghệ sử dụng và lý do lựa chọn

**Nguồn:** [tech-stack.md](<nguon/dac-ta-goc/tech-stack.md>); [SDD-badminton-platform.md](<nguon/bao-cao/SDD-badminton-platform.md>) §1.3.

**Cách dùng và điểm cần kiểm tra:** PERN, TypeScript, Drizzle, Zod, Vitest/Supertest, Playwright; trình bày lý do và đánh đổi đúng công nghệ đã xác nhận.

## 2.3. Tổng hợp tài liệu ngoại ngữ đã vận dụng

Trong quá trình tổng hợp cơ sở lý thuyết và hoàn thiện báo cáo, năm tài liệu ngoại ngữ được lựa chọn để phân tích thiết kế dữ liệu, bảo mật, kiểm thử, triển khai và đánh giá tính dễ sử dụng của SmashPro. Bảng 2.1 trình bày nội dung liên quan và vị trí sử dụng trong báo cáo. Việc đối chiếu này phục vụ phân tích và đánh giá sản phẩm hiện có, không khẳng định cả năm tài liệu đã được sử dụng ngay từ đầu quá trình phát triển.

**Bảng 2.1. Tổng hợp tài liệu ngoại ngữ và nội dung vận dụng trong báo cáo SmashPro**

| STT | Tài liệu và nguồn đọc | Nội dung liên quan | Nội dung vận dụng khi phân tích và đánh giá SmashPro |
| --- | --- | --- | --- |
| 1 | J. Brooke, “SUS: A ‘quick and dirty’ usability scale,” 1996. [Bản toàn văn do AHRQ lưu trữ](https://digital.ahrq.gov/sites/default/files/docs/survey/systemusabilityscale%2528sus%2529_comp%255B1%255D.pdf) | Thang đo SUS đánh giá cảm nhận về tính dễ sử dụng; khảo sát sau trải nghiệm và tổng hợp điểm. | §8.1 thiết kế khảo sát, §8.3 tính và so sánh SUS trước–sau; đối chiếu 10 câu hỏi hiện có. Điểm SUS không phải phần trăm tác vụ thành công; ngưỡng 80 ở đây lấy từ rubric, không gán cho Brooke. |
| 2 | PostgreSQL Global Development Group, *PostgreSQL 16 Documentation*, §8.17 “Range Types,” đặc biệt §8.17.10 “Constraints on Ranges.” [Tài liệu chính thức](https://www.postgresql.org/docs/16/rangetypes.html#RANGETYPES-CONSTRAINT) | Biểu diễn khoảng thời gian, biên khoảng và ràng buộc loại trừ cho các khoảng chồng lấn. | §2.1 cơ sở lý thuyết; §4.3 giải thích mô hình thời gian đặt sân và ràng buộc chống trùng. Đối chiếu schema/SDD; không coi chỉ dẫn này là bằng chứng mọi lỗi đồng thời đã được loại bỏ. |
| 3 | OWASP Foundation, *Application Security Verification Standard*, version 5.0.0, 2025. [Trang chính thức và bản tải](https://asvs.owasp.org/) | Khung yêu cầu để thiết kế, phát triển và kiểm thử an toàn ứng dụng web/dịch vụ web. | §3.4 yêu cầu bảo mật; §4.6 quyết định thiết kế; §6.1 và §6.4 tiêu chí kiểm thử. Chọn yêu cầu thực sự liên quan đến phiên, quyền truy cập và kiểm tra đầu vào; ghi rõ mã và phiên bản khi trích dẫn, không tuyên bố tuân thủ toàn bộ ASVS. |
| 4 | Microsoft, “Best Practices,” *Playwright Documentation*. [Tài liệu chính thức](https://playwright.dev/docs/best-practices) | Kiểm thử hành vi người dùng nhìn thấy, cô lập ca kiểm thử và kiểm soát dữ liệu/phụ thuộc ngoài. | §6.1 chiến lược và §6.2 E2E/UI; giải thích lựa chọn luồng đặt sân, xin tham gia kèo, giải đấu. Đối chiếu hồ sơ test hiện có trước khi viết các nguyên tắc này đã được áp dụng ở toàn bộ bộ test. |
| 5 | GitHub, “Understanding GitHub Actions,” *GitHub Docs*. [Tài liệu chính thức](https://docs.github.com/en/actions/get-started/understand-github-actions) | Khái niệm workflow, event, job, step, runner và tự động hóa build/test/deploy; phụ thuộc giữa job. | §2.2 lý do chọn nền tảng CI/CD; §7.1 giải thích pipeline. Liên hệ các chặng của SmashPro; tài liệu lý thuyết không thay lịch sử run/deploy để chứng minh tỷ lệ xanh và thời gian triển khai. |


Các nguồn được sử dụng theo từng mục đích cụ thể. Tài liệu PostgreSQL làm cơ sở giải thích cách biểu diễn và ngăn chồng lấn thời gian đặt sân; OWASP ASVS hỗ trợ rà soát yêu cầu bảo mật. Hướng dẫn Playwright và GitHub Actions cung cấp cơ sở trình bày chiến lược kiểm thử và tổ chức pipeline. Tài liệu của Brooke là căn cứ phương pháp cho phần khảo sát SUS và cách diễn giải kết quả trước–sau. Kết quả thực tế của hệ thống được trình bày riêng ở các chương tương ứng và phải đi kèm minh chứng nội bộ.

### Tài liệu tham khảo cho mục 2.3

Số tham khảo dưới đây dùng trong phạm vi bản thảo mục này; khi ghép báo cáo, đánh số lại thống nhất với danh mục chung. Ngày truy cập: **14/12/2026**.

[1] J. Brooke, “SUS: A ‘quick and dirty’ usability scale,” in *Usability Evaluation in Industry*, P. W. Jordan, B. Thomas, B. A. Weerdmeester, and I. L. McClelland, Eds. London, U.K.: Taylor & Francis, 1996, pp. 189–194. [Online]. Available: https://digital.ahrq.gov/sites/default/files/docs/survey/systemusabilityscale%2528sus%2529_comp%255B1%255D.pdf. [Accessed: Dec. 14, 2026].

[2] PostgreSQL Global Development Group, “8.17. Range Types,” *PostgreSQL 16 Documentation*. [Online]. Available: https://www.postgresql.org/docs/16/rangetypes.html. [Accessed: Dec. 14, 2026].

[3] OWASP Foundation, *Application Security Verification Standard*, ver. 5.0.0, May 2025. [Online]. Available: https://asvs.owasp.org/. [Accessed: Dec. 14, 2026].

[4] Microsoft, “Best Practices,” *Playwright Documentation*. [Online]. Available: https://playwright.dev/docs/best-practices. [Accessed: Dec. 14, 2026].

[5] GitHub, “Understanding GitHub Actions,” *GitHub Docs*. [Online]. Available: https://docs.github.com/en/actions/get-started/understand-github-actions. [Accessed: Dec. 14, 2026].

