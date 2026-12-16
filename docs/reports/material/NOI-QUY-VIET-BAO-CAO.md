# Nội quy và Quy ước Viết Báo cáo Đồ án — SmashPro

> **Mục đích:** Làm chuẩn thống nhất cho **toàn bộ thành viên trong nhóm** khi biên soạn **Chương 1–9, Phần đầu và Phụ lục** theo đúng bố cục [BaoCao-Mau-ThayPhung.md](00-khung-va-rubric/BaoCao-Mau-ThayPhung.md), quy cách trình bày [Mau-5-TrinhBay-BaoCao.docx.md](00-khung-va-rubric/Mau-5-TrinhBay-BaoCao.docx.md) và kinh nghiệm trình bày từ khóa luận mẫu của Khoa.
> **Cách dùng:** Đọc kỹ file này và file chỉ dẫn chương tương ứng (`01-chuong-1.md`…`09-chuong-9.md`) trước khi bắt tay viết. Khi ghép bài giữa các thành viên, tuyệt đối giữ nguyên thuật ngữ, ngôi xưng, số trích dẫn và quy cách định dạng bên dưới.

---

## 1. Sáu nguyên tắc cốt lõi (Bắt buộc tuân thủ)

1. **Báo cáo phải tự đứng độc lập (Self-contained):** Giảng viên hướng dẫn, phản biện và hội đồng chỉ cần đọc duy nhất cuốn báo cáo là hiểu trọn vẹn bài toán, thiết kế, cách cài đặt và kết quả.
   - **CẤM** dẫn tên các tệp nháp, tệp quản lý nội bộ hay tệp kiểm kê vào chính văn (như `test-cases.csv`, `acceptance-register.csv`, `bao-cao-tc2-5.md`, `ke-hoach-kiem-thu-tc2-5-muc-5.md`, `defects.md`, `security-triage.md`, `uat.md`, `metrics.md`, `PROJECT-BRIEF.md`, `validate-test-cases.cjs`, `pr-review-register.csv`).
   - **ĐƯỢC PHÉP** nhắc tên thư mục, tệp mã nguồn hoặc tệp cấu hình kỹ thuật thật của dự án khi minh họa kiến trúc, cài đặt, kiểm thử hoặc triển khai (ví dụ: `backend/src/__tests__/`, `frontend/e2e/`, `.github/workflows/ci.yml`, `booking-lock-order.test.ts`).
   - Khi cần dẫn sang tài liệu chi tiết kèm theo, chỉ dẫn gọn bằng tên phụ lục (ví dụ: *"chi tiết xem tại Phụ lục F"*).
2. **TUYỆT ĐỐI KHÔNG nhắc tới Rubric, mã tiêu chí chấm điểm hay "Mức 5" trong nội dung báo cáo:**
   - Rubric (`TC1`, `TC2.1`…`TC2.7`, `TC6`, `Mức 5`, `ngưỡng rubric`) là **tài liệu nội bộ để nhóm tự đối chiếu ở hậu trường**, không đưa vào văn bản báo cáo.
   - Chuyển toàn bộ yêu cầu đó thành **mục tiêu kỹ thuật / tiêu chuẩn chất lượng của sản phẩm** (ví dụ: *"Nhóm đặt mục tiêu độ phủ dòng lệnh đạt tối thiểu 70% đối với các mô-đun cốt lõi"* thay vì *"đạt ngưỡng ≥ 70% của TC2.5 Mức 5"*).
3. **Không dùng nhãn kiểm toán nội bộ và giọng văn "phòng thủ":**
   - **CẤM** đưa các nhãn thô kiểu `IN_SCOPE`, `CONFLICT`, `NOT_RUN`, `PARTIAL`, `PLANNED`, `SUPERSEDED`, `CURRENT`, `EVID-01`, `DOC-01`, `meta-check` vào câu văn báo cáo.
   - Diễn đạt mọi giới hạn bằng **tiếng Việt kỹ thuật tự nhiên, rõ nghĩa** (ví dụ: *"Đợt khôi phục đánh giá sau trận được kiểm tra bổ sung tại local; kết quả này được trình bày riêng với lượt CI kiểm định trước đó"*).
4. **Source Code of Truth — Đối chiếu mã nguồn thật và trung thực số liệu:**
   - Mọi thông tin về công nghệ, phiên bản thư viện, lược đồ cơ sở dữ liệu, API, kiến trúc, luồng kiểm thử và CI/CD đều phải đối chiếu trực tiếp với mã nguồn thật trong repository, không chép mù từ tài liệu cũ nếu mã nguồn đã thay đổi.
   - Không làm đẹp số liệu và không che giấu chỉ số chưa đạt (ví dụ: tỷ lệ build xanh toàn kỳ `86,67%`, số lần deploy production `4` bản ghi chính thức, SUS vòng 2 đạt `78,18` và tỷ lệ hoàn thành tác vụ giảm). Trình bày bình tĩnh, khách quan kèm phân tích nguyên nhân ngắn gọn.
5. **Thể hiện chiều sâu kỹ thuật, không chỉ liệt kê số đếm:**
   - Ngoài bảng tổng hợp số liệu, cần giải thích ngắn gọn **bản chất kỹ thuật** của các mô-đun trọng tâm (ví dụ: ràng buộc loại trừ chống đặt trùng khung giờ trên PostgreSQL, sổ cái ví điện tử nguyên tử, thuật toán sinh nhánh giải đấu, xác thực phiên máy chủ kết hợp CSRF, triển khai nguyên tử và rollback).
6. **Viết như bản tổng kết cuối cùng trên phiên bản mã nguồn mới nhất:**
   - Toàn bộ báo cáo được trình bày ở góc nhìn **sản phẩm đã hoàn chỉnh** tại phiên bản nộp cuối cùng, mô tả trực tiếp trạng thái hiện hành của mã nguồn — **không** viết theo kiểu nhật ký thay đổi (*"trước đây từng làm A, ngày X bỏ, ngày Y khôi phục lại B"*, *"kết quả lịch sử vs hồi quy bổ sung"*).
   - **Chỉ ghi mốc thời gian** ở những mục bản chất cần theo dõi theo tiến trình thời gian (như kế hoạch/tiến độ Chương 1, lịch sử chạy CI/CD Chương 7, hai vòng thực nghiệm trước–sau Chương 8).

---

## 2. Văn phong, ngôi xưng và bố cục đoạn văn

- **Ngôi xưng:** Dùng nhất quán **"nhóm thực hiện"** hoặc **"nhóm"** (khi nói về quá trình làm) và **"hệ thống" / "nền tảng SmashPro"** (khi nói về phần mềm). **Không** dùng *"em"*, *"chúng em"*, *"tôi"*, *"chúng tôi"*.
- **Ngoại lệ cho user story:** Được dùng mẫu “Là [tác nhân], tôi muốn [nhu cầu] để [mục đích]” trong bảng đặc tả. “Tôi” ở đây là lời của tác nhân, không phải ngôi xưng của người viết báo cáo.
- **Giọng văn:** Học thuật, mạch lạc, súc tích, trực diện; không dùng văn nói, không cảm thán, không dùng từ quảng cáo (*"hoàn hảo"*, *"tối ưu tuyệt đối"*).
- **Không dùng emoji / biểu tượng trang trí** (`✅`, `❌`, `⚠️`…) trong nội dung báo cáo và trong bảng.
- **Nhịp trình bày chuẩn cho từng mục:**
  1. **Mở mục:** 1 đoạn ngắn (2–3 câu) giới thiệu mục tiêu/nội dung chính.
  2. **Nội dung chính:** Bảng gọn, sơ đồ/cây thư mục rõ nét và giải thích kỹ thuật theo nhóm chức năng.
  3. **Dẫn chiếu bảng/hình:** Trước mỗi bảng hoặc hình luôn có câu dẫn chiếu (ví dụ: *"Cấu trúc các tầng kiểm thử được tổng hợp tại Bảng 6.1."*).
  4. **Nhận xét sau bảng/hình:** 1 đoạn ngắn rút ra kết luận kỹ thuật quan trọng, không đọc lặp lại từng ô trong bảng.
- **Riêng Chương 9 (Kết luận và hướng phát triển):** Viết thật gọn, mạch lạc, tách rõ 4 phần: (1) Kết quả đạt được so với mục tiêu/KPI, (2) Đóng góp và kết quả nổi bật, (3) Ưu điểm và hạn chế thực tế, (4) Hướng phát triển đánh số cụ thể (`1, 2, 3…`). Không lặp lại lý thuyết hay chi tiết kỹ thuật đã nêu ở các chương trước.

---

## 3. Quy ước thuật ngữ và tên gọi thống nhất

Toàn nhóm dùng chung đúng một cách viết cho các khái niệm sau:

| Khái niệm | Cách viết chuẩn trong báo cáo | Lưu ý |
| --- | --- | --- |
| Tên sản phẩm | **SmashPro** (hoặc *nền tảng SmashPro*) | Không gọi lẫn là `badminton-platform` trong chính văn (chỉ dùng khi nhắc tên repository) |
| 3 vai trò hệ thống | **Người chơi (Player)**, **Chủ sân (Court Owner)**, **Quản trị viên (Admin)** | Mở ngoặc tiếng Anh ở lần đầu xuất hiện trong chương |
| Quyền tổ chức giải | **Người tổ chức giải đấu (Tournament Organizer)** | Là quyền ngữ cảnh của Người chơi trong giải do mình tạo, không phải vai trò hệ thống thứ tư |
| Tiền tố API | `/api/v1/` | Nhất quán giữa Chương 3, 4, 5, 6 |
| Cơ chế xác thực | **Phiên máy chủ (opaque server-side session)** qua cookie `sid` (`HttpOnly; Secure; SameSite=Lax`) kết hợp chống CSRF (`X-CSRF-Token`) | Không viết nhầm thành JWT access/refresh token |
| Chia tiền sân | **Chia tiền sân (Split Bill)** — người chơi chủ động thanh toán phần chi phí của mình | Không mô tả theo thiết kế cũ là tự động trừ ví cả nhóm khi chốt kèo |
| Đánh giá sau trận | **Đánh giá sau trận** | Áp dụng cho trận giao lưu hoàn tất để tham khảo (kỹ năng, thái độ, lịch sử), không áp dụng cho giải đấu và không tự nâng trình |
| Kiểm thử | **ca kiểm thử (test case)**, **ca dương**, **ca âm**, **ca biên**, **kiểm thử hồi quy** | Tách bạch *số ca kiểm thử* với *số tệp mã kiểm thử* |
| Mức độ lỗi | **Blocker**, **Critical**, **Major**, **Minor** | Giữ thống nhất 4 mức độ nghiêm trọng |

---

## 4. Quy cách trình bày Word, số liệu, bảng/hình và trích dẫn

### 4.1. Quy cách trình bày (theo Mẫu 5 của Khoa)
- **Phông chữ & cỡ chữ:** Unicode **Times New Roman**; nội dung chính cỡ **13**, giãn dòng **1,5 lines**, canh đều hai bên; nội dung trong bảng cỡ **12**, bảng canh giữa trang.
- **Đánh số Bảng và Hình:** Đánh số theo chương (`Bảng 3.1`, `Hình 4.2`, `Bảng 6.1`…).
  - Tên **Bảng** in đậm đặt **phía trên** bảng.
  - Tên **Hình** in đậm đặt **phía dưới** hình. Ảnh chụp màn hình và sơ đồ phải đủ nét để đọc được chữ khi in.
  - Chỗ cần chèn ảnh thật chưa chụp đánh dấu thống nhất: `_[Chèn Hình X.Y: mô tả nội dung ảnh cần chụp]_`.
- **Số liệu và ngày tháng (chuẩn tiếng Việt):**
  - Dấu phẩy `,` cho phần thập phân (`88,90%`, `11,9 phút`, `78,18 điểm`, `20,33 ms`).
  - Dấu chấm `.` cho hàng nghìn (`5.663 / 6.370 dòng`, `2.000 ms`).
  - Ngày tháng ghi `dd/mm/yyyy` (`13/12/2026`).
- **Chữ viết tắt:** Lần đầu xuất hiện viết đầy đủ kèm viết tắt trong ngoặc — ví dụ: *Tiêu chí chấp nhận (Acceptance Criteria – AC)*, *Thang đo mức độ khả dụng hệ thống (System Usability Scale – SUS)*.

### 4.2. Trích dẫn tài liệu tham khảo (chuẩn IEEE — dùng chung toàn nhóm)
Toàn bộ báo cáo dùng chung **20 số trích dẫn** theo [13-danh-muc-tai-lieu-tham-khao.md](13-danh-muc-tai-lieu-tham-khao.md): **[1]–[4] là tài liệu tiếng Việt**, **[5]–[20] là tài liệu tiếng Anh**. Danh mục được sắp lại theo ngôn ngữ và tác giả/tổ chức ngày 16/12/2026; mọi dẫn chiếu trong chương và bản tổng hợp phải cập nhật cùng bộ số này.

| Chương | Số trích dẫn sử dụng | Chủ đề tương ứng |
| --- | --- | --- |
| Chương 1 | `[1]`, `[2]`, `[4]`, `[10]`, `[19]` | Quy trình công nghệ phần mềm (SWEBOK v4), Facebook Groups, Zalo và ALOBO |
| Chương 2 | `[5]`, `[7]`, `[8]`, `[9]`, `[11]`, `[13]`, `[15]`, `[16]`, `[17]`, `[19]`, `[20]` | Lý thuyết REST, CI/CD, Session, PostgreSQL Range/Transaction, SWEBOK, đánh giá trình độ cầu lông; mục 2.3 dùng cố định 5 nguồn `[5]`, `[8]`, `[11]`, `[13]`, `[16]` |
| Chương 3 | `[12]`, `[13]`, `[14]`, `[19]` | UML 2.5.1, bảo mật OWASP ASVS/CSRF, đặc tả yêu cầu |
| Chương 4 | `[7]`, `[12]`, `[13]`, `[14]`, `[15]`, `[16]`, `[17]` | Kiến trúc REST, UML, bảo mật phiên/CSRF, ràng buộc PostgreSQL & đồng thời |
| Chương 5 | `[6]` | Độ phức tạp nhận thức (Cognitive Complexity — SonarSource) |
| Chương 6 | `[11]`, `[13]`, `[14]`, `[17]`, `[18]`, `[19]` | Playwright, OWASP ASVS/CSRF, Transaction Isolation, Vitest, SWEBOK |
| Chương 7 | `[8]`, `[9]` | GitHub Actions, Continuous Delivery (Humble & Farley) |
| Chương 8 | `[5]` | Thang đo SUS (Brooke, 1996) |
| *Lưu ý `[3]`* | *Không chèn `[3]` vào giữa các chương kỹ thuật* | `[3]` là bộ quy định/biểu mẫu nội bộ của Khoa |

---

## 5. Các điểm giao thoa bắt buộc đồng bộ giữa các thành viên

Khi chia chương cho nhiều người viết, **4 cặp mục sau bắt buộc phải thống nhất dữ liệu trước khi chốt bản cuối**:

1. **Mục 1.5 (KPI nghiệp vụ) ↔ Mục 9.1 (Kết quả đạt được):** Dùng chung đúng một bảng mã KPI (mã, chỉ số, mục tiêu). Mục 9.1 chỉ đối chiếu đúng các KPI đã đặt ở Mục 1.5.
2. **Chương 3 (Yêu cầu chức năng & AC) ↔ Chương 6 (Ma trận truy vết):** Thống nhất tên phân hệ, ký hiệu yêu cầu và mã AC (`AC-SRC-*`, `AUTH-AC-*`, `MM-AC-*`, `WAL-AC-*`, `TRN-AC-*`).
3. **Mục 4.5 (Sơ đồ triển khai) ↔ Chương 7 (CI/CD & vận hành):** Khớp cùng hạ tầng triển khai thực tế (`https://smashpro.cloud`, VPS iNET, Nginx, Docker/GHCR, PostgreSQL 16, endpoint `/health/ready`).
4. **Mục 1.6 (Phạm vi) ↔ Mục 5.1 & Chương 9 (Hạn chế / Hướng phát triển):** Giữ nhất quán quyết định thanh toán ngày `12/12/2026` và bổ sung ngày `16/12/2026` (Split Bill người chơi chủ động trả; đánh giá sau trận giao lưu đã khôi phục, không tự nâng trình).

---

## 6. Checklist kiểm tra ngầm theo từng chương (Chỉ dùng nội bộ, không viết vào báo cáo)

- **Chương 1 (Đề cương):** Đủ bối cảnh, khảo sát nhu cầu thực tế (không trộn với khảo sát trải nghiệm Chương 8), so sánh ≥ 3 giải pháp hiện có (không lấy ví dụ YouTube/Udemy), bảng KPI định lượng có mục tiêu rõ ràng (Mục 1.5), phân định rõ Trong phạm vi (1.6.1) / Ngoài phạm vi (1.6.2), kế hoạch – phân công và các thay đổi so với đề cương ban đầu.
- **Chương 2 (Cơ sở lý thuyết & công nghệ):** Trình bày khái niệm cốt lõi gắn trực tiếp với hệ thống (monolith phân lớp, giao dịch, đồng thời, thuật toán nhánh giải đấu/trình độ), lý do chọn công nghệ PERN/TypeScript/Drizzle/Zod kèm phương án thay thế, bảng 5 tài liệu ngoại ngữ mục 2.3 khớp mã `[5], [8], [11], [13], [16]`.
- **Chương 3 (Phân tích & đặc tả):** Mô hình quy trình nghiệp vụ, bảng quy tắc nghiệp vụ, user story kèm AC đầy đủ, ≥ 5 yêu cầu phi chức năng có con số định lượng, từ điển dữ liệu ngắn gọn cho các thực thể chính.
- **Chương 4 (Thiết kế hệ thống):** Đủ ≥ 4 loại sơ đồ (ngữ cảnh, thành phần, ERD, tuần tự, triển khai — render ảnh rõ nét từ Mermaid), phân tích quyết định thiết kế & đánh đổi, bảng đối chiếu thiết kế với mã nguồn thật (Mục 4.7).
- **Chương 5 (Xây dựng & quản lý chất lượng):** Đối chiếu kết quả xây dựng với cam kết, ảnh chụp màn hình thật kèm xử lý trạng thái rỗng/lỗi/thiếu quyền (Mục 5.2), tổ chức mã nguồn, phân tích tĩnh SonarJS (`0` Blocker/Critical) + Oxlint + quét secret Gitleaks, quy trình Git/PR, quy trình sử dụng và kiểm soát AI có dẫn chứng commit, danh mục nợ kỹ thuật.
- **Chương 6 (Kiểm thử):** Đánh giá giao lưu thuộc phạm vi hiện hành từ 16/12/2026; kết quả bổ sung 17/17 bài giao diện dùng API mô phỏng phải tách khỏi số liệu CI/coverage ngày 13/12/2026, không cộng trực tiếp bài giao diện vào ca nghiệp vụ. Đủ 4 tầng kiểm thử; tự động hóa `135/154 = 87,66%`; độ phủ dòng mô-đun cốt lõi `88,90%` (`5.663/6.370` dòng trên `116` tệp); truy vết `181/184` AC (`98,37%`), `70,55%` ca âm/biên; CI Run #32 (`13/12/2026`, `c06f1a6`) pass `100%` (tách rõ CI backend với Playwright E2E nightly/local); tách riêng lỗi ứng dụng với SCA, `0` lỗi Blocker/Critical mở; nêu trung thực UAT chưa ký xác nhận.
- **Chương 7 (CI/CD):** Đủ các chặng pipeline thật trong `.github/workflows/ci.yml` (không đếm 4 shard thành 4 chặng); build xanh toàn kỳ `26/30 = 86,67%` (nêu tách chuỗi `7/7` giai đoạn sau nâng cấp); `6` lần đẩy lên nhánh chính với `4` bản ghi deploy production; thời gian triển khai `11,9 phút` (`≤ 15 phút`); quản lý bí mật (không lộ giá trị), phiên bản, rollback nguyên tử và giám sát sau triển khai.
- **Chương 8 (Thực nghiệm):** 10 tác vụ, vòng 1 có `14` người, vòng 2 có `11` người; công bố đủ chỉ số tăng và giảm (SUS `62,14 → 78,18`; độc lập `47,86% → 42,86%`; có hỗ trợ `91,43% → 85,71%`; CSAT `92,86% → 72,73%`); không trộn cải tiến CI/CD vào cải tiến UX; ẩn danh dữ liệu phụ lục H.
- **Chương 9 (Kết luận):** Khớp KPI Mục 1.5; không tự khẳng định kết quả nổi bật khi chưa có minh chứng độc lập; hạn chế thẳng thắn; hướng phát triển không viết như đã hoàn thành.

---

## 7. Bảng theo dõi tiến độ biên soạn toàn báo cáo

| Phần / Chương | Tệp biên soạn | Người phụ trách | Trạng thái | Ghi chú |
| --- | --- | --- | --- | --- |
| Phần đầu & Tài liệu tham khảo | [10-phan-dau-tham-khao-phu-luc.md](10-phan-dau-tham-khao-phu-luc.md) | *(phân công)* | Chưa ghép bản cuối | Viết Tóm tắt VN/EN và danh mục hình/bảng sau khi xong 9 chương |
| Chương 1 — Đề cương đề tài | [01-chuong-1.md](01-chuong-1.md) | *(phân công)* | Chưa viết | Cần chốt bảng KPI Mục 1.5 và bảng so sánh ≥ 3 giải pháp Mục 1.4 |
| Chương 2 — Cơ sở lý thuyết & công nghệ | [02-chuong-2.md](02-chuong-2.md) | *(phân công)* | Chưa viết | Mục 2.3 đã có sẵn bảng 5 tài liệu ngoại ngữ |
| Chương 3 — Phân tích & đặc tả yêu cầu | [03-chuong-3.md](03-chuong-3.md) | *(phân công)* | Chưa viết | Tư liệu SRS đầy đủ; cần tóm gọn và đồng bộ mã AC với Chương 6 |
| Chương 4 — Thiết kế hệ thống | [04-chuong-4.md](04-chuong-4.md) | *(phân công)* | Chưa viết | Cần xuất ảnh rõ nét từ sơ đồ Mermaid trong SDD |
| Chương 5 — Xây dựng & chất lượng mã nguồn | [05-chuong-5.md](05-chuong-5.md) | *(phân công)* | Chưa viết | Cần chụp bổ sung ảnh giao diện thật ở phiên bản nộp |
| Chương 6 — Kiểm thử phần mềm | [06-chuong-6.md](06-chuong-6.md) | *(đã biên soạn)* | **Đã viết hoàn chỉnh** | Đã đối chiếu trực tiếp mã nguồn và biên tập sạch theo nội quy mới |
| Chương 7 — Triển khai CI/CD & vận hành | [07-chuong-7.md](07-chuong-7.md) | *(đã biên soạn)* | **Đã viết hoàn chỉnh** | Đã đối chiếu `.github/workflows/ci.yml`, `Dockerfile`, `healthRoutes.ts`, `scripts/server/*` và đồng bộ trích dẫn `[8], [9]`; chừa 3 placeholder ảnh (Hình 7.2–7.4) |
| Chương 8 — Thực nghiệm & cải tiến | [08-chuong-8.md](08-chuong-8.md) | *(đã biên soạn)* | **Đã viết hoàn chỉnh** | Đã đối chiếu 11 commit cải tiến UX, đồng bộ trích dẫn `[5]` và công bố trung thực 4 chỉ số; cần ẩn danh 2 tệp Excel cho Phụ lục H |
| Chương 9 — Kết luận & hướng phát triển | [09-chuong-9.md](09-chuong-9.md) | *(đã biên soạn)* | **Đã viết hoàn chỉnh** | Đã đối chiếu 6 KPI Mục 1.5 (`KPI-01`–`KPI-06`) và cập nhật đúng tình trạng khôi phục đánh giá sau trận ngày `16/12/2026` |
| Phụ lục A–K | [10-phan-dau-tham-khao-phu-luc.md](10-phan-dau-tham-khao-phu-luc.md) | *(phân công)* | Đang tập hợp | Còn thiếu bản ký Mẫu 4/4B/4C, biên bản khảo sát nhu cầu và báo cáo kiểm tra trùng lặp |
