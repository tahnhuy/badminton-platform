# Kế hoạch rút gọn báo cáo SmashPro

Báo cáo gốc là `BaoCao_Final_v4.docx` (228 trang; nội dung chương 1–9 gồm 151 trang, từ trang 1 đến trang 151).
Báo cáo sau khi sửa sẽ là `BaoCao_Final_v5.docx`, tạo bằng cách sao chép v4. File v4 được giữ nguyên.
Mục tiêu là làm cho báo cáo tập trung vào nội dung chính, dự kiến còn khoảng **103–105 trang**. Không bắt buộc phải dưới 100 trang.
Lập ngày 20/12/2026.

---

## 1. Nguyên tắc rút gọn

1. **Cắt chữ thừa chứ không đẩy sang phụ lục.** Chỉ có hai ngoại lệ, vì đây đúng là dữ liệu tra cứu và phụ lục tương ứng đã có sẵn: cột mã AC cũ (Phụ lục F) và, nếu nhóm muốn giữ, Bảng 7.3 (Phụ lục G).
2. **Mỗi quy tắc chỉ nói đầy đủ ở một chỗ.** Chỗ đó là Bảng 3.1 cho quy tắc nghiệp vụ, Bảng 4.2 cho ràng buộc dữ liệu, chương 7 cho CI/CD. Các chỗ khác chỉ dẫn mã hoặc mục, không chép lại.
3. **Chương 3 viết ở mức nghiệp vụ, chương 4 viết ở mức kỹ thuật.** Bảng đặc tả 3.3–3.7 chỉ ghi điều người dùng thấy được. Khóa, giao dịch và cơ chế chống xử lý lặp thuộc về sơ đồ tuần tự của chương 4.
4. **Bỏ giọng phòng thủ và nhật ký.** Xóa các câu kiểu "không khẳng định…", "chưa đủ cơ sở…", "quyết định ngày…", "lượt CI số…". Khi cần nêu giới hạn thì chỉ viết **một** câu, đặt đúng chỗ.
5. **Nhận xét sau bảng hoặc hình phải nêu ý mới**, không đọc lại số trong bảng. Vẫn giữ câu dẫn trước và câu nhận xét sau mỗi bảng, hình, đúng theo nội quy.
6. **Không cắt số liệu thật**, kể cả chỉ số chưa đạt (8,45%, 42,86%, SUS 78,18, 9 lần triển khai, 89,13%).

---

## 2. Tổng quan theo chương

| Chương | Hiện tại | Sau khi gọn | Tiết kiệm | Việc lớn nhất |
|---|---|---|---|---|
| 1. Tổng quan | 15 | ~10 | ~5 | Bảng 1.5 gộp nhóm; 1.6.1; Bảng 1.8 |
| 2. Cơ sở lý thuyết | 8 | ~6 | ~2 | 2.2.1–2.2.3 lặp Bảng 4.5 và chương 7 |
| 3. Phân tích yêu cầu | 36 | ~28 | ~7,5 | Bảng 3.2 bỏ cột mã đối chiếu |
| 4. Thiết kế | 29 | ~21 | ~8 | Gộp Bảng 4.6 + 4.7; viết lại 4.4.6 |
| 5. Xây dựng | 28 | ~12,5 | ~15,5 | 15 ảnh còn 8, ghép 2 ảnh/trang |
| 6. Kiểm thử | 13 | ~8,7 | ~4,3 | Bỏ cây thư mục, lặp mô tả CI |
| 7. CI/CD | 12 | ~8,5 | ~3,5 | Bỏ Bảng 7.3 |
| 8. Thực nghiệm | 5 | ~4,3 | ~0,7 | Bỏ công thức SUS lặp |
| 9. Kết luận | 5 | ~4,3 | ~0,7 | Thêm Bảng 9.2, rút Bảng 9.1 |
| **Tổng** | **151** | **~103–105** | **~47** | |

---

## 3. Các kiểu chữ thừa lặp lại trong toàn báo cáo

| Kiểu | Ví dụ | Xử lý |
|---|---|---|
| Một quy tắc nói 4–5 lần | "Chốt kèo không trừ ví" xuất hiện ở 1.6.1, đoạn dưới Hình 3.3, Bảng 3.1, 3.2, 3.4, nhận xét ERD 4.4, Hình 4.8, Bảng 4.5–4.7, mục 5.2 | Giữ ở Bảng 3.1 (BR-MM-…); chỗ khác dẫn mã hoặc bỏ |
| Mô tả CI/CD ở nhiều chương | 2.2.3, 4.5 (3 đoạn sau Hình 4.11), 6.1.2, đoạn sau Bảng 6.3, chương 7 | Chỉ chương 7 mô tả; các chỗ khác còn 1 câu dẫn sang chương 7 |
| Chương 3 và chương 4 trùng nhau | Bảng 3.3–3.7 ghi "khóa sân theo ngày", "khóa chống lặp", "chữ ký trên nội dung gốc" | Chương 3 đổi sang lời nghiệp vụ ("kiểm tra lịch trống", "không trừ tiền hai lần") |
| Giọng phòng thủ, nhật ký | 1.6.1 "quyết định ngày 12/12…"; 4.4 "không khẳng định tuân thủ đầy đủ UML"; 5.5.2 "nhánh báo cáo đã được gộp lịch sử…"; 9.2 "minh chứng công nhận bên ngoài…" | Xóa |
| Văn xuôi đọc lại bảng | Sau Bảng 7.2 (liệt kê từng Run #); sau Bảng 8.3; đoạn sau mỗi sơ đồ tuần tự | Còn 1–2 câu nêu ý mới |
| Trang trống do hình nhảy trang | Trang 26, 28, 30 (BPMN); trang 60, 62, 65, 67, 69, 72, 74 (chương 4) | Thu nhỏ hình, đặt hình ngay sau câu dẫn |

---

## 4. Chi tiết từng chương

Số trang trong bảng là số trang in trong bản v4. Mỗi mục trích vài chữ đầu của đoạn để dễ tìm.

### Chương 1. Tổng quan (15 → ~10)

| Trang | Vị trí | Vấn đề | Hành động | Tiết kiệm |
|---|---|---|---|---|
| 1 | Câu sau Bảng 1.1 "Phạm vi thời gian và môi trường trên là căn cứ…" | Phòng thủ | Đổi thành 1 câu nhận xét trung tính | 0,05 |
| 3 | "Tỷ lệ được tính theo số câu trả lời nhất quán…" | Chi tiết thừa (đã có ở Phụ lục D) | Rút còn 1 mệnh đề | 0,1 |
| 3 | "Các bên liên quan gồm người chơi…" | Lặp mục 3.1.1 | Còn 2 câu | 0,1 |
| 4 | "Thông tin tính năng được đối chiếu từ…" và ô ALOBO "…chưa đủ cơ sở…" | Phòng thủ | Đưa trích dẫn vào câu dẫn bảng; viết lại ô ALOBO | 0,15 |
| 4 | "Mục tiêu tổng quát của đề tài là…" | Lặp với đoạn cuối 1.2 | Gộp còn 1 câu | 0,1 |
| 5 | Bảng 1.4, cột "Hiện trạng" | Số 18/42 (42,86%) lặp 3 lần với Bảng 1.2 | Ô chỉ ghi số % ngắn | 0,3 |
| 6 | "Các điều chỉnh về chốt kèo… 12/12/2026… 16/12/2026" | Nhật ký (đã có ở 1.10) | Xóa | 0,1 |
| 6–7 | 1.6.1, 11 gạch đầu dòng | Lặp Bảng 3.2, Hình 3.5, Bảng 5.1 | Mỗi phân hệ 1 dòng (mẫu B) | 0,7 |
| 7–8 | 1.6.2, các vế "…vẫn thuộc phạm vi đề tài" | Dài dòng | Giữ 7 mục, bỏ vế giải thích | 0,15 |
| 8 | 1.7, 4 đoạn | Lặp chương 5, 7, 9 (CI #50, 2db39a2e, AI) | Còn 2 đoạn (mẫu C) | 0,4 |
| 9 | "Sản phẩm cam kết", 6 gạch đầu dòng | Lặp Bảng 5.10 | Mỗi gạch 1 dòng | 0,15 |
| 9–12 | **Bảng 1.5** (24 dòng) và câu sau bảng | Cột "Cách kiểm chứng" dẫn tài liệu nội bộ; câu sau bảng phòng thủ | **Gộp thành 6 nhóm** (mẫu A) | **1,7** |
| 12–13 | Bảng 1.6 (11 dòng) | Dài; ô tuần 8–9 có câu nhật ký | Gộp thành 5 giai đoạn | 0,4 |
| 14–15 | **Bảng 1.8** (9 dòng) | Cột "Người duyệt" gần như toàn ghi GVHD; dòng 3 và 9 nối nhau kiểu nhật ký | Bỏ cột Người duyệt, gộp còn 6 dòng (mẫu D) | 0,5 |
| 15 | 1.11 Bố cục | Dài dòng | Còn khoảng 5 dòng | 0,1 |

**Mẫu A – Bảng 1.5 mới**, 3 cột: Nhóm | Chỉ số và mục tiêu | Chương đối chiếu.
- **Phân tích–thiết kế:** 100% user story có AC; ≥ 4 loại sơ đồ; ≥ 5 NFR định lượng; sơ đồ khớp mã. Đối chiếu ở chương 3, 4.
- **Xây dựng và mã nguồn:** 100% chức năng cam kết; 0 Blocker/Critical; mã trùng ≤ 3%; 0 secret lộ. Đối chiếu ở chương 5.
- **Quy trình và AI:** ≥ 90% tuần có commit; ≥ 90% thay đổi qua PR có review; nhật ký AI đối chiếu được commit; ≥ 5 lỗi AI được phát hiện và sửa. Đối chiếu ở chương 5.
- **Kiểm thử:** ≥ 4 tầng; tự động hóa ≥ 70%; độ phủ ≥ 70%; 100% pass lượt CI cuối; 0 lỗi Critical tồn đọng. Đối chiếu ở chương 6.
- **CI/CD và vận hành:** ≥ 6 chặng; ≥ 90% lượt chạy thành công; ≥ 10 lần triển khai; ≤ 15 phút; có giám sát và cảnh báo. Đối chiếu ở chương 7.
- **Thực nghiệm:** ≥ 10 người; hoàn thành tác vụ ≥ 90%; SUS ≥ 80; ≥ 1 vòng đo lại. Đối chiếu ở chương 8.

Câu sau bảng: "Các ngưỡng trên bổ sung cho KPI nghiệp vụ ở mục 1.5; kết quả, kể cả chỉ số chưa đạt, được đối chiếu ở Bảng 9.2."

**Mẫu B – 1.6.1:** mỗi phân hệ viết 1 dòng. Ví dụ:
- "Tìm kèo: đăng, lọc, xin tham gia hoặc mời, duyệt và chốt danh sách; người chơi chủ động trả phí qua ví hoặc chủ kèo ghi nhận thu trực tiếp."

Bỏ các vế "không áp dụng lại…", "không duyệt thủ công từng booking".

**Mẫu C – 1.7, còn 2 đoạn:**
1. Phát triển tăng dần theo nhóm nghiệp vụ: yêu cầu → đặc tả và AC → thiết kế monolith phân lớp → xây dựng PERN/TypeScript, chú trọng giao dịch và chống xử lý lặp cho lịch, suất, tiền [19].
2. Kiểm chứng bằng Vitest, Supertest, Playwright; CI/CD tự động hóa kiểm định và triển khai; vòng phản hồi người dùng đo bằng tác vụ và SUS. AI hỗ trợ dưới sự kiểm soát của nhóm (chi tiết ở mục 5.6).

**Mẫu D – Bảng 1.8, 6 dòng (giữ ngày):**
1. Tách bảng tin khỏi tìm kèo.
2. Ví nội bộ cho thanh toán và hoàn tiền.
3. Giải phong trào và giải chuyên nghiệp; trình độ thay đổi theo kết quả giải chuyên nghiệp.
4. Khảo sát 16 câu, 6 nhóm tiêu chí, 7 bậc.
5. Tuyển N người, chốt khi chưa đủ, người chơi chủ động thanh toán.
6. Đánh giá sau trận giao lưu chỉ để tham khảo; chỉ mô tả trạng thái cuối, bỏ chuỗi "tạm hoãn → khôi phục".

### Chương 2. Cơ sở lý thuyết (8 → ~6)

| Trang | Vị trí | Vấn đề | Hành động | Tiết kiệm |
|---|---|---|---|---|
| 18 | 2.1.5 "Workflow tổ chức quy trình… job và step… [8]" | Lặp 2.2.3 | Xóa ở 2.1.5 | 0,1 |
| 18 | 2.1.6, đoạn 2 "SUS phản ánh cảm nhận…" | Lặp chương 8 | Còn 1 câu | 0,1 |
| 18 | 2.1.7 "SmashPro dùng sân ảo…" | Lặp 4.4.5 | Xóa, giữ câu dẫn sang 4.4.5 | 0,05 |
| 19 | 2.1.8 (2 đoạn) | Phòng thủ; quy tắc "đánh giá chỉ để tham khảo" nhắc ở 6 chỗ | Viết lại ngắn (mẫu E) | 0,3 |
| 21–23 | **2.2.1–2.2.3** (~1,7 trang) | Lặp Bảng 4.5 (PostgreSQL, WebSocket, media, VPS) và 4.5/chương 7 (job, nightly, Nginx) | **Gộp thành 1 mục, 3 đoạn** (mẫu F) | 1,0 |
| 23 | "Tài liệu PostgreSQL và OWASP tạo cơ sở…" | Đọc lại Bảng 2.2 | 1 câu nhận xét | 0,1 |

**Mẫu E – 2.1.8:** "Đánh giá trình độ ban đầu kết hợp nhiều nhóm tiêu chí thay vì một mức tự khai, tham khảo cách tiếp cận đa tiêu chí của [20]. Sau đó, kết quả giải chuyên nghiệp cập nhật điểm phong độ, còn đánh giá giao lưu chỉ mang tính tham khảo. Công thức và giới hạn được trình bày tại mục 4.4.6–4.4.7."

**Mẫu F – 2.2, gộp thành 3 đoạn:**
1. **Giao diện:** React, TanStack Query, RHF/Zod cho giao diện nhiều trạng thái; dữ liệu vẫn được kiểm tra lại ở máy chủ.
2. **Máy chủ và dữ liệu:** Express phân lớp thay vì NestJS (đánh đổi: nhóm tự giữ quy ước); PostgreSQL và Drizzle vì cần giao dịch và ràng buộc loại trừ.
3. **Kiểm thử và vận hành:** GitHub Actions tổ chức kiểm định theo các job phụ thuộc nhau [8]; VPS cho quyền kiểm soát cao hơn PaaS, đổi lại nhóm tự chịu trách nhiệm sao lưu và giám sát.

### Chương 3. Phân tích yêu cầu (36 → ~28)

| Trang | Vị trí | Vấn đề | Hành động | Tiết kiệm |
|---|---|---|---|---|
| 24 | 3.1.2, đoạn 1 "Trong quy trình tìm người chơi qua Facebook hoặc Zalo…" | Lặp mục 1.2 | 1 câu dẫn vào Hình 3.1 (mẫu G) | 0,2 |
| 24 | "Các sơ đồ quy trình dưới đây… không phải sơ đồ use case UML…" | Phòng thủ | Xóa; trích dẫn [12] chuyển sang mở đầu 3.3 | 0,1 |
| 25–31 | Hình 3.1–3.4 | Trang 26, 28, 30 trống nửa trang | Thu nhỏ hình, đặt hình ngay sau câu dẫn | ~1,0 |
| 28–32 | Đoạn sau hình: "Chủ sân có thể tạo lịch hộ…", "Việc tham gia và thanh toán được tách riêng…", "Trước giờ bắt đầu, chủ có thể mở tuyển bù…", "Người đăng ký được rút và hoàn lệ phí…" | Trùng nguyên văn BR-BK-06, BR-MM-04/05/09/11/12, BR-TR-04 | Mỗi hình chỉ giữ 1 câu về điểm nghẽn hoặc điểm được tự động hóa | 0,5 |
| 34 | BR-RT-04 (6 dòng) | Lặp AC-C3-40 và 4.4.7 | Còn 1 câu | 0,1 |
| 35 | Mở đầu 3.3 "Chức năng của SmashPro được tổ chức theo tác nhân…" | Lặp 3.1.1 (vai trò, email/SePay) | Còn 2 câu: nội dung trước, dẫn Hình 3.5 ở cuối (không mở đầu bằng "Hình 3.5…") | 0,3 |
| 37 | Đoạn "Yêu cầu được mô tả theo nhu cầu… AC-C3-01–AC-C3-40… mã đối chiếu… 91/91" | Dài dòng, nhật ký | Viết lại (mẫu H) | 0,2 |
| 37–44 | **Bảng 3.2**, cột "Mã AC hiện hành; mã đối chiếu" | Chuỗi AC-SRC-xxx dài, người đọc không dùng được | **Bỏ cột**, mã AC-C3 nhập vào cột Mã. Ánh xạ sang AC-SRC đã có ở Phụ lục F | ~3,0 |
| 44–45 | "Một dòng có thể tổng hợp…" và "Các mã AC-C3-* định danh… 181/184… MM-AC-03–05, WAL-AC-05…" | Phòng thủ, nhật ký, đặt sai chỗ | Xóa khỏi chương 3, thay bằng mẫu I. **Chuyển 1 câu về các mã AC cũ chưa kiểm chứng điều kiện mới sang mục 6.3.2** để giữ tính trung thực | 0,6 |
| 45–53 | Bước kỹ thuật trong Bảng 3.3–3.7 | Lặp sơ đồ tuần tự chương 4 | Đổi sang lời nghiệp vụ | 0,2 |
| 47–53 | Nhận xét sau Bảng 3.4, 3.6 | Lặp câu dẫn | Mỗi nhận xét 1 câu | 0,1 |
| 53, 55 | "Giá trị chu kỳ xử lý phản ánh cấu hình…" và "Các giới hạn cấu hình và yêu cầu về bất biến…" | Lặp trong chương | Giữ 1 chỗ | 0,1 |
| 54–55 | NFR-09 (Gitleaks, lint, Docker, Playwright…) | Lặp chương 7 | "Kiểm thử 4 tầng cho luồng chính; độ phủ dòng mô-đun cốt lõi ≥ 70%; CI chặn phát hành khi một bước kiểm tra chất lượng thất bại." | 0,2 |
| 55–57 | Bảng 3.9, cột "Ý nghĩa và ràng buộc" | Nói lại BR | Ghi mã BR thay cho nội dung | 0,2 |
| 57–58 | **Bảng 3.10** (14 thuộc tính, `bigint`, `varchar`…) | Mức thiết kế vật lý, trùng ERD 4.3 | Còn 6 thuộc tính nghiệp vụ (khung giờ, đơn giá, tổng tiền, trạng thái, hạn thanh toán, lý do hủy); bỏ cột kiểu dữ liệu | 0,6 |

**Bảng 3.2 mới:**
- 3 cột: **Mã** (ví dụ "UC-BK-03–04 / AC-C3-18", rộng ~17%), **Nhu cầu người dùng** (~30%), **Tiêu chí chấp nhận** (~53%).
- Giữ đủ 40 dòng và đủ điều kiện chấp nhận.
- Dòng nào đã có bảng đặc tả (AC-C3-11, 14, 18, 23, 28, 38) thì mở đầu ô bằng "Xem Bảng 3.x", chỉ ghi thêm điều kiện mà bảng đặc tả chưa có.
- Dòng nào chép lại quy tắc (AC-C3-12, 15, 16, 39, 40) thì ghi "Theo BR-MM-08, BR-MM-10…".
- Kết quả dự kiến: từ ~7,5 trang còn ~4–4,5 trang.

**Mẫu G – 3.1.2:** "Như phân tích ở mục 1.2, việc tuyển người, đặt sân và tổ chức giải hiện được thực hiện rời rạc qua bài đăng, tin nhắn và liên hệ riêng. Hình 3.1 mô tả quy trình này trước khi các nghiệp vụ được kết nối trên cùng nền tảng."

**Mẫu H – đoạn trước Bảng 3.2:** "Bảng 3.2 trình bày yêu cầu chức năng theo nhóm. Mỗi dòng gồm mã use case, nhu cầu của tác nhân và một nhóm tiêu chí chấp nhận (Acceptance Criteria – AC) từ AC-C3-01 đến AC-C3-40, nêu điều kiện thực hiện, kết quả mong đợi và trường hợp bị từ chối [19]. Một nhóm AC chỉ đạt khi thỏa toàn bộ điều kiện trong ô; 40 dòng bao phủ đủ 91 use case chi tiết. Liên kết giữa AC và ca kiểm thử được trình bày tại Chương 6 và Phụ lục F."

**Mẫu I – nhận xét sau Bảng 3.2:** "Các tiêu chí về tiền và suất tham gia luôn kèm trường hợp gửi lại yêu cầu hoặc thiếu số dư; đây là nhóm được ưu tiên kiểm thử ở Chương 6. Năm luồng tiêu biểu được đặc tả chi tiết ở các mục 3.3.1–3.3.5."

Mã BR giữ nguyên (quyết định 7).

### Chương 4. Thiết kế (29 → ~21)

| Trang | Vị trí | Vấn đề | Hành động | Tiết kiệm |
|---|---|---|---|---|
| 60–75, 81 | Câu dẫn bị tách khỏi hình, nửa trang trống | Trình bày | Đặt hình ngay sau câu dẫn; giảm chiều cao ERD | ~1,5 |
| 61 | "Thanh toán booking và lệ phí giải sử dụng số dư ví. Webhook nạp tiền…" | Lặp 4.4.2, Bảng 3.7 | 1 câu về ranh giới hệ thống | 0,1 |
| 64–65 | 4.2.3 "cookie sid HttpOnly, Secure, SameSite=Lax…" | Lặp 2.1.9 và 3.4 | 2–3 câu, giữ trích dẫn [7], [13]–[15] | 0,3 |
| 65 | "Mỗi thực thể trong các sơ đồ… không phải danh sách đầy đủ… PK… FK…" | Dài dòng | "ERD chỉ thể hiện khóa và thuộc tính chính; PK/FK/UK là khóa chính/ngoại/duy nhất." | 0,15 |
| 68 | Hình 4.4 chiếm trọn trang | Hình quá to | Thực thể dùng chung (users, matches) chỉ giữ khóa | 0,4 |
| 69 | "…ngăn việc hiểu chốt danh sách là đồng ý trừ tiền." | Lặp Hình 4.8, Bảng 4.5 | Bỏ câu | 0,1 |
| 72 | "…không khẳng định tuân thủ đầy đủ mọi ký pháp UML." | Phòng thủ | "Các sơ đồ tuần tự dùng ký pháp UML [12]." | 0,1 |
| 73–75 | Nhận xét sau Hình 4.6, 4.7, 4.8 | Lặp luồng thay thế của Bảng 3.3, 3.7 và Bảng 4.2 | Mỗi nhận xét 1 câu về ranh giới giao dịch | 0,3 |
| 76–77 | "Các giá trị D = 15, K = 6 hoặc 3… cần hiệu chỉnh" và đoạn Glicko | Phòng thủ, lặp 2.1.8 | Gộp thành 1 câu (mẫu J) | 0,25 |
| 77–81 | **4.4.6 khảo sát trình độ** (~4,5 trang) | Dài, nhiều câu phòng thủ lặp | **Viết lại còn ~2,5 trang** (mẫu K) | 1,5–1,8 |
| 81–82 | Nhận xét sau Hình 4.10 | Lặp Bảng 3.6, Bảng 4.2 | Xóa đoạn lặp. *Tùy chọn:* bỏ Hình 4.10, thêm 2 câu vào nhận xét ERD 4.4 | 0,3 / 1,3 |
| 83 | 3 đoạn sau Hình 4.11 | Lặp chương 7 | Còn 2 câu (mẫu L) | 0,5 |
| 84–85 | Bảng 4.5, hai dòng "PostgreSQL loại trừ" và "Giao dịch và khóa" | Lặp 2.2.2 (sẽ được gộp ở chương 2) | Rút chữ trong ô | 0,2 |
| 85 | "…phiên bản 2db39a2e ngày 16/12/2026… lượt CI số 50…" | Nhật ký | "Thiết kế được đối chiếu với mã nguồn tại phiên bản nộp (2db39a2)." | 0,1 |
| 85–88 | **Bảng 4.6 + Bảng 4.7** | Hai bảng chồng nhau, đường dẫn tệp chiếm ~3 trang | **Gộp thành 1 bảng ~9 dòng** (mẫu M) | 2,0 |
| 88 | "Năm nhóm sơ đồ gồm ngữ cảnh…" | Tóm tắt chung chung | Xóa | 0,15 |

**Mẫu J – cuối 4.4.5:** "Các tham số D = 15, K = 6/3, mốc sáu trận, hệ số đánh đôi 0,8 và vùng đệm 3 điểm do nhóm chọn qua mô phỏng, cần hiệu chỉnh khi có dữ liệu thực. Hệ số K lớn ở giai đoạn đầu thay cho độ lệch RD của Glicko [23]."

**Mẫu K – dàn ý mới cho 4.4.6 (~2,5 trang):**
1. Một đoạn mở: 16 câu hỏi, 6 nhóm tiêu chí, kết quả là bậc tạm thời, tham khảo [20]. Viết **một** câu duy nhất "trọng số và ngưỡng là quy tắc nhóm đề xuất, chưa hiệu chỉnh thực nghiệm" và xóa 3 câu cùng ý đang nằm ở trang 78–79.
2. Công thức K và X; công thức S kèm trích dẫn SAW [24]; trừ 15 điểm khi quay lại sau thời gian nghỉ dài.
3. Bảng 4.3 giữ lại, viết tắt nhãn lựa chọn. Bỏ hai câu ghi chú "100/3 giữ nguyên độ chính xác" và "số lượt tính cả hai bên".
4. **Bỏ Bảng 4.4**, thay bằng 1 câu: "Ngưỡng bậc 1–7 lần lượt tại 15, 30, 45, 60, 70, 80 điểm (BEGINNER → EXCELLENT)."
5. Giữ công thức G1, G2; câu "so sánh trên điểm chưa làm tròn" chỉ nói 1 lần.
6. Ví dụ tính toán giữ ca chính; ca biến thể "dưới 6 tháng" rút còn 1 câu.
7. Phần phiên bản khảo sát còn 2 câu.

**Mẫu L – sau Hình 4.11:** "Job triển khai chỉ chạy trên nhánh main sau khi các job kiểm định thành công; gói phát hành được kiểm SHA-256 trước khi chuyển qua SSH. Trình tự sao lưu, migration, đổi release và rollback được trình bày tại Chương 7."

**Mẫu M – bảng đối chiếu gộp:**
- 3 cột: **Sơ đồ | Mô-đun chính | Điểm đối chiếu**, khoảng 9 dòng.
- Cột "Mô-đun chính" chỉ ghi 1–2 thư mục, ví dụ `db/schema/`, `services/booking/`, `ci.yml` + `deploy.sh`.
- Cột "Điểm đối chiếu" lấy nội dung của Bảng 4.7, ví dụ `booking_range [)` + `ex_bookings_court_no_overlap`.
- Sau khi gộp, xóa Bảng 4.7.

**Chú ý khi viết lại chương 4:**
- Câu trong chương 4 nói PostgreSQL chỉ mở cổng trên loopback, và dẫn `docker-compose.yml` làm bằng chứng. File này là compose cho môi trường phát triển nên cổng mở trên mọi giao diện mạng. Cần ghi rõ compose production nằm trên VPS.
- Nên thêm 1 câu ở 4.1 cho biết adapter VNPay vẫn còn trong mã nhưng không được kích hoạt.

### Chương 5. Xây dựng sản phẩm (28 → ~12,5)

| Trang | Vị trí | Vấn đề | Hành động | Tiết kiệm |
|---|---|---|---|---|
| 90 | 3 đoạn sau Bảng 5.1 ("Đợt kiểm thử ngày 13/12/2026… CI số 50… 17/17… UAT") | Lặp chương 6, 7, 9 | 1 câu nhận xét, bỏ số liệu kiểm thử | 0,3 |
| 90–105 | **5.2, 15 ảnh** | Ảnh thừa | **Giữ 8 ảnh, ghép 2 ảnh mỗi trang; bỏ hẳn 7 ảnh** (xem danh sách bên dưới) | ~9 |
| 91–105 | Đoạn nhắc quy tắc sau mỗi ảnh ("Chốt không tự trừ ví…", "Giá và chỗ trống được kiểm tra lại…") | Lặp chương 3, 4 | Mỗi luồng 1 câu dẫn và 1 câu nhận xét về giao diện (mẫu N) | ~1 |
| 106 | "Log vận hành ghi thời điểm, mức độ…" | Lặp chương 7 | Xóa | 0,2 |
| 106–107 | Bảng 5.3 (tổ chức mã) | Lặp Bảng 4.1 và bảng đối chiếu chương 4 | Còn 6 dòng | 0,3 |
| 107–108 | Bảng 5.4, dòng "Backend" và "Giao dịch"; đoạn "Giới hạn quy ước về độ dài tệp…" | Lặp chương 4; phòng thủ | Bỏ 2 dòng; đoạn còn 1 câu | 0,3 |
| 108–109 | "Đợt đo ngày 16/12/2026… SonarJS… Oxlint 1.82.0…" | Chi tiết thừa | Mẫu O | 0,5 |
| 109–110 | Bảng 5.6 (6 dòng) | Bảng thừa | Gộp vào Bảng 5.5 thành 1 dòng "Cảnh báo còn lại" | 0,4 |
| 110 | 5.4.2 Gitleaks, "Kết quả quét trong repository không bao phủ…" | Lặp Bảng 5.5 và chương 7; phòng thủ | 2–3 câu, gộp vào 5.4.1 | 0,3 |
| 111 | "Kết quả đối chiếu thể hiện trong Bảng 5.7" viết 2 lần; dòng "tuần đang diễn ra"; "Sáu PR… #44, #59… Figma…"; "Hai tỷ lệ PR sử dụng hai phạm vi…" | Phòng thủ, nhật ký | Mẫu P | 0,5 |
| 112–113 | 5.6.1–5.6.2 | Dài dòng, phòng thủ | Gộp thành 1 mục (mẫu Q) | 0,5 |
| 113–114 | Bảng 5.9, câu dẫn "nguồn gốc trực tiếp… không suy ra chỉ từ commit…" và câu kết | Phòng thủ | **Giữ đủ 7 dòng**, rút chữ trong ô, bỏ 2 câu phòng thủ | 0,4 |
| 114–115 | Bảng 5.10 (tài liệu bàn giao) và đoạn môi trường (Docker, FFmpeg) | Bảng thừa; lặp chương 7 | Bỏ bảng, thay bằng 2 câu; xóa đoạn môi trường | 0,8 |
| 115–116 | Bảng 5.11: dòng "PR review thấp", "commit message chưa cụ thể"; cột kế hoạch dài | Lặp trong chương | Còn 4 dòng, cột kế hoạch ≤ 15 chữ | 0,4 |

**Ảnh mục 5.2:**

| Giữ (8 ảnh) | Bỏ hẳn (7 ảnh) |
|---|---|
| 5.1 Khảo sát trình độ | 5.2 Hồ sơ |
| 5.3 Tìm kèo | 5.4 Form tạo kèo |
| 5.6 Chọn sân, khung giờ + 5.7 Xác nhận (chung 1 trang) | 5.5 Danh sách cơ sở |
| 5.9 Nhánh đấu, BYE | 5.8 Danh sách giải |
| 5.10 Bảng tin *(có thể thay bằng ảnh chủ sân hoặc admin)* | 5.11 Bình luận |
| 5.12 Nhắn tin nhóm | 5.13 Chat cá nhân (cùng bố cục với 5.12) |
| 5.14 Đánh giá sau trận | 5.15 Lịch sử đánh giá |

**Lưu ý:** hiện chưa có ảnh nào cho chủ sân và admin, dù Bảng 5.1 có các chức năng F-06, F-07, F-12. Nên chụp 1–2 ảnh, ví dụ lịch sân của chủ sân và màn tài chính admin, để thay Hình 5.10.

**Mẫu N – mỗi luồng trong 5.2** (ví dụ đặt sân): "Luồng đặt sân gồm hai bước: chọn sân, khung giờ và xem giá tạm tính (Hình 5.6), rồi xác nhận trước khi giữ chỗ (Hình 5.7). [hai ảnh cùng một trang] Màu trạng thái phân biệt giờ trống, đã đặt và bị khóa; nút tiếp tục chỉ bật khi người dùng đồng ý chính sách hoàn tiền."

**Mẫu O – đầu 5.4.1:** "Đợt đo ngày 16/12/2026 tại commit 2db39a2e dùng ESLint kèm SonarJS (bộ quy tắc recommended, ngưỡng độ phức tạp nhận thức 15 [6]), Oxlint, jscpd và Gitleaks, cùng phiên bản với CI. Phạm vi đo không gồm dependency, đầu ra build, mã kiểm thử và migration. Kết quả tổng hợp tại Bảng 5.5."
Đoạn nhận xét sau bảng gộp luôn phần Gitleaks: 0 secret thật; 5 phát hiện đều là cảnh báo giả (biến mẫu, dữ liệu kiểm thử, định danh Figma).

**Mẫu P – 5.5.2:** "Nhóm có commit trong 13/13 tuần. Một review được tính là hợp lệ khi người khác tác giả phản hồi trước thời điểm merge. Kết quả ở Bảng 5.7: 6/71 PR toàn repository (8,45%) và 6/27 PR vào main (22,22%), thấp hơn mục tiêu 90%. Nguyên nhân là nhiều thay đổi được hợp nhất trực tiếp trong giai đoạn nước rút; hướng xử lý nêu ở Bảng 5.11."

**Mẫu Q – 5.6:**
1. Một câu nêu công cụ AI đã dùng.
2. Bảng 5.8.
3. Một đoạn: "Đầu ra AI được rà theo quyền, giao dịch, trạng thái biên và xử lý lặp; thay đổi thư viện được đối chiếu tài liệu đúng phiên bản; prompt không chứa secret hay dữ liệu cá nhân thật."
4. Bảng 5.9.
5. Một câu kết: lỗi tập trung ở thời hạn, xử lý đồng thời và ánh xạ dữ liệu; tất cả đã có kiểm thử hồi quy.

### Chương 6. Kiểm thử (13 → ~8,7)

| Trang | Vị trí | Vấn đề | Hành động | Tiết kiệm |
|---|---|---|---|---|
| 117 | 6.1.1, nguyên tắc 3 "Giữ nguyên tiêu chuẩn…" và nguyên tắc 4 "Phân tách rõ số ca…" | Phòng thủ | Xóa; ý "tách ca và tệp" đưa vào câu dẫn Bảng 6.1 | 0,3 |
| 118 | 6.1.2, gạch "Phạm vi chức năng" (11 phân hệ) | Lặp 1.6, Bảng 5.1 | "các phân hệ trong phạm vi mục 1.6" | 0,3 |
| 118 | Gạch môi trường CI "ci.yml… 4 shard… e2e-nightly…" | Lặp chương 7 và trang 124 | 1 câu dẫn sang chương 7 | 0,3 |
| 119–120 | Cây thư mục `badminton-platform/…` | 4 gạch ngay sau đã nêu lại tên tệp | Xóa cây, giữ 4 gạch | 0,7 |
| 122–123 | Bảng 6.2 (10 dòng) | Dài | Giữ 6 dòng, mỗi phân hệ 1 dòng; chỉ ghi tên tệp, bỏ đường dẫn | 0,6 |
| 124 | Đoạn sau Bảng 6.3 "Về phạm vi thực thi tự động trên GitHub Actions…" | Lặp lần thứ 3 | Xóa; giữ "các chỉ số đều đạt mục tiêu" và 1 câu dẫn sang Bảng 6.5 | 0,4 |
| 125–126 | Bảng 6.4, cột "Đánh giá" (toàn "Vượt mục tiêu") | Cột thừa | Bỏ cột | 0,2 |
| 127 | 6.5.1, vòng đời 5 trạng thái và 4 định nghĩa mức độ | Kiến thức giáo trình | 1 đoạn 3 câu | 0,4 |
| 129 | 6.5.3 SCA (mã GHSA, phiên bản, ngày) | Chi tiết thừa | Mẫu R | 0,4 |
| 129 | Đoạn kết "không còn lỗi Blocker/Critical…" (lần thứ 3 trong chương) | Lặp | 1 câu | 0,1 |
| 6.3.2 | — | Chuyển từ chương 3 sang | **Thêm 1 câu:** các mã AC cũ MM-AC-03–05 và WAL-AC-05 mô tả thiết kế trước ngày 12/12/2026, nên kết quả kiểm thử của chúng chưa xác nhận điều kiện mới | +0,1 |

**Mẫu R – 6.5.3:** "Chặng security trên CI quét lỗ hổng thư viện phụ thuộc ở mỗi lượt chạy. Hai đợt nâng cấp đã loại bỏ toàn bộ cảnh báo Critical và các cảnh báo High có bản vá, kèm 4 ca hồi quy bảo mật. Còn 3 cảnh báo gián tiếp đang được theo dõi:
- esbuild: chỉ dùng khi chạy migration.
- uuid (qua ExcelJS): nằm ngoài điều kiện kích hoạt.
- unzipper (qua ExcelJS): chỉ dùng để ghi tệp, và CI có bước quét tĩnh chặn lời gọi đọc tệp nén."

### Chương 7. CI/CD và vận hành (12 → ~8,5)

| Trang | Vị trí | Vấn đề | Hành động | Tiết kiệm |
|---|---|---|---|---|
| 130 | "Lưu ý rằng 4 nhánh kiểm thử backend…" | Phòng thủ | Đổi thành mệnh đề "(chặng 3 chạy 4 phân mảnh song song)" | 0,15 |
| 131 | Hình 7.1 chiếm trọn trang | Trùng nhãn với Bảng 7.1 | Vẽ lại theo chiều ngang, cao ~nửa trang | 0,4 |
| 133 | Bảng 7.2, 3 dòng push / triển khai / Deployment | Lặp trong bảng | Gộp thành 1 dòng | 0,2 |
| 133–134 | "Từ số liệu tại Bảng 7.2… hai điểm chính" | Đọc lại số từng Run # | Mẫu S | 0,4 |
| 134–135 | **Bảng 7.3** (SHA, mã Deployment) | Bảng thừa; số liệu đã tóm tắt ở Bảng 7.2 | **Xóa khỏi chính văn** (tùy chọn: bản 4 cột ở Phụ lục G.4) | 1,3 |
| 134 | "(lịch sử chi tiết toàn bộ 50 lượt chạy được lưu tại Phụ lục G)" | **Sai:** Phụ lục G chỉ có bản tóm tắt | Sửa câu, hoặc thêm G.4 | 0 |
| 136 | Câu mở 7.3 "Hoạt động vận hành… tuân thủ nguyên tắc…" | Dài dòng | Xóa | 0,1 |
| 136–137 | 7.3.1 ý Gitleaks; 7.3.2 ý Docker; hash đầy đủ "2db39a2e25dc…" | Lặp Bảng 7.1 và chương 5 | Mỗi ý 1 câu; bỏ hash dài | 0,35 |
| 137 | 7.3.3 bước 1–2 (đường dẫn lock, MiB, npm ci) | Chi tiết thừa | Giữ 4 bước, mỗi bước 1–2 dòng | 0,2 |
| 138 | 7.4.1 đường dẫn healthRoutes.ts, nginx conf | Chi tiết thừa | Giữ ý liveness/readiness và HTTP 503 | 0,15 |
| 139 | Hình 7.4 (thẻ Discord) | *Tùy chọn* | Bỏ hình, giữ 2 câu mô tả | 0,4 |
| 139–140 | 7.4.3, đoạn 2 và giai thoại "Missing system config" | Chi tiết thừa, nhật ký | Mẫu T | 0,3 |
| 140 | 7.4.4, điều kiện đóng sự cố 3 phút | Chi tiết thừa | Còn 1 mệnh đề | 0,1 |

**Mẫu S – thay "hai điểm" sau Bảng 7.2:** "Sau khi chia kiểm thử backend thành 4 phân mảnh song song và bỏ bước biên dịch trên máy chủ, thời gian từ commit đến production giảm từ trung bình 27,1 phút xuống trung vị 13,5 phút. Cả 5 lượt thất bại trong kỳ đều bị chặn trước chặng triển khai: 4 lượt do kiểm thử, 1 lượt do Gitleaks phát hiện mã định danh trong tài liệu, nên không lượt nào làm thay đổi phiên bản đang chạy. Số bản ghi Deployment ít hơn số lượt triển khai một lượt vì môi trường production chỉ được gắn từ ngày 01/12/2026."

**Mẫu T – 7.4.3:** "Backend ghi nhật ký JSON qua journald. Dịch vụ Vector riêng (smashpro-vector) đọc nhật ký ứng dụng và lỗi Nginx, gắn nhãn rồi gửi nén qua HTTPS về Better Stack. Vector được giới hạn bộ nhớ 256 MB và lưu vị trí đã đọc, nên khi khởi động lại không mất hay gửi trùng nhật ký. Nhờ vậy nhóm tra cứu lỗi mà không cần đăng nhập máy chủ (Hình 7.5)."

### Chương 8. Thực nghiệm người dùng (5 → ~4,3)

| Trang | Vị trí | Vấn đề | Hành động | Tiết kiệm |
|---|---|---|---|---|
| 143–144 | Công thức SUS | Lặp 2.1.6 | "tính theo công thức chuẩn (mục 2.1.6) [5]" | 0,3 |
| 144 | Đoạn liệt kê sáu nhóm vướng mắc ngay trước Bảng 8.2 | Lặp bảng; **văn xuôi và bảng không khớp nhóm** | 1 câu dẫn; sửa cho khớp Bảng 8.2 | 0,2 |
| 144 | "Các thay đổi về hạ tầng CI/CD… không được tính…" | Phòng thủ | Xóa | 0,05 |
| 146 | Nhận định 2 sau Bảng 8.3 | Đọc lại toàn bộ số | Mẫu U | 0,15 |

**Mẫu U:** "Ngược lại, tỷ lệ hoàn thành độc lập, tỷ lệ hoàn thành tính cả hỗ trợ và CSAT đều giảm và chưa đạt mục tiêu. Các luồng nhiều bước (tạo kèo kèm xác nhận phí, tạo giải, quản lý sân) vẫn cần hướng dẫn ngay trên màn hình để người dùng mới tự hoàn thành."

### Chương 9. Kết luận (5 → ~4,3)

| Trang | Vị trí | Vấn đề | Hành động | Tiết kiệm |
|---|---|---|---|---|
| 147 | "Hệ thống phục vụ đầy đủ ba vai trò…" | Lặp chương 1, 3 | Xóa | 0,1 |
| 147–148 | Bảng 9.1, cột "Kết quả đạt được" (tên tệp test, mã lỗi, %) | Dài dòng | Mỗi ô ≤ 2 dòng, giữ 1 con số chính | 0,5 |
| 148–149 | "Về chất lượng kỹ thuật… tổng hợp từ Chương 5 đến 8…" | Nhồi lại số chương 5–8 | **Thay bằng Bảng 9.2** (mẫu V) | 0 |
| 149 | Đóng góp 3 (Docker, symlink, rollback) | Lặp chương 7 | Còn 2 dòng | 0,1 |
| 149 | "Về các minh chứng công nhận bên ngoài… chưa phát sinh" | Phòng thủ | Xóa | 0,1 |
| 149–150 | Hạn chế 1–2 nhắc lại số (14/11 phiếu, 42,86%, 89,13%) | Lặp chương 7, 8 | Nêu bản chất hạn chế; số liệu để ở Bảng 9.2 | 0,3 |

**Mẫu V – Bảng 9.2. Đối chiếu mục tiêu chất lượng với kết quả** (thêm ~0,5 trang)

| Chỉ số | Mục tiêu | Kết quả | Trạng thái |
|---|---|---|---|
| Lỗi Blocker/Critical (SonarJS) | 0 | 0 | Đạt |
| Secret lộ | 0 | 0 | Đạt |
| Độ phủ mô-đun cốt lõi | ≥ 70% | 88,90% | Đạt |
| Tự động hóa ca kiểm thử | ≥ 70% | 87,66% | Đạt |
| Pass lượt CI cuối | 100% | 100% | Đạt |
| Số chặng pipeline | ≥ 6 | 7 | Đạt |
| Pipeline thành công | ≥ 90% | 89,13% toàn kỳ; 91,67% từ Run #25 | Đạt một phần |
| Triển khai tự động | ≥ 10 | 9 | Chưa đạt |
| Commit đến production | ≤ 15 phút | 12,7 phút | Đạt |
| PR có review | ≥ 90% | 8,45% (22,22% vào main) | Chưa đạt |
| Người dùng thực | ≥ 10 | 14 / 11 | Đạt |
| Hoàn thành độc lập | ≥ 90% | 42,86% | Chưa đạt |
| SUS | ≥ 80 | 78,18 | Chưa đạt |
| Vòng cải tiến có đo lại | ≥ 1 | 1 | Đạt |

Sau bảng viết 2 câu nhận xét. **Kiểm lại mọi số trong bảng với chương 5–8 trước khi chèn.**

---

## 5. Những phần không cắt

- **Chương 1:** Bảng 1.2 (khảo sát), Bảng 1.3 (so sánh giải pháp), Bảng 1.4 (6 KPI, đối chiếu 1–1 với Bảng 9.1), 1.6.2 ngoài phạm vi, Bảng 1.7 phân công.
- **Chương 2:** 2.1.4 giao dịch và chống xử lý lặp, 2.1.9 phiên và CSRF, công thức SUS, Bảng 2.1, Bảng 2.2.
- **Chương 3:** Bảng 3.1 (mọi BR); 4 sơ đồ BPMN (chỉ thu nhỏ); Hình 3.5–3.10 và Bảng 3.3–3.7; đủ 40 nhóm AC; số liệu NFR; Bảng 3.9, 3.11.
- **Chương 4:**
  - Đủ 5 loại sơ đồ: 3 ERD và Hình 4.6–4.9. Các sơ đồ này đã được kiểm khớp với mã nguồn.
  - Bảng 4.2 cùng đoạn ngay sau.
  - Công thức 4.4.5 và 4.4.6.
  - Bảng 4.5 và một bảng đối chiếu mã nguồn.
- **Chương 5:** Bảng 5.1, 5.2, số liệu của Bảng 5.5, Bảng 5.7 (8,45% / 22,22%), Bảng 5.9 (đủ 7 lỗi), Bảng 5.11 bản rút gọn.
- **Chương 6:** Bảng 6.1, 6.3–6.6; 181/184 AC; 70,55% ca âm/biên; câu nói UAT chưa ký; giới hạn của phép đo hiệu năng.
- **Chương 7:** Bảng 7.1, 7.2; 7.3.3 triển khai nguyên tử và rollback; Hình 7.2, 7.3, 7.5, 7.6.
- **Chương 8–9:** Bảng 8.1–8.3; nhận định 3 về giới hạn so sánh; Bảng 9.1 (đủ 6 KPI); mục 9.4 hướng phát triển.

---

## 6. Lỗi số liệu phát hiện khi rà, sửa luôn khi viết lại

| Vị trí | Lỗi | Hướng sửa |
|---|---|---|
| Bảng 6.6 (TEST-04) và Bảng 6.3 | Bảng 6.6 ghi "CI Run #32", Bảng 6.3 ghi "#50" | Thống nhất về lượt CI cuối |
| 6.3.1 và Bảng 6.1 | Mục 6.3.1 dùng 163 ca, Bảng 6.1 dùng 154 ca | Thêm 1 câu giải thích mẫu nào dùng cho chỉ số nào |
| Bảng 1.5 và chương 7 | Bảng 1.5 ghi "lên staging", chương 7 đo đến production | Đổi thành "production" |
| Chương 7, trang 134 | Ghi "50 lượt chạy ở Phụ lục G", nhưng Phụ lục G chỉ có tóm tắt | Sửa câu hoặc thêm G.4 |
| Chương 8, trang 144 | Văn xuôi và Bảng 8.2 không khớp nhóm vướng mắc | Sửa văn xuôi theo bảng |
| Chương 4 | Câu "PostgreSQL chỉ bind loopback" dẫn file compose dành cho môi trường phát triển | Ghi rõ compose production nằm trên VPS |

---

## 7. Cách thực hiện

1. Sao chép v4 thành **`BaoCao_Final_v5.docx`**. v4 giữ nguyên.
2. Làm lần lượt từng chương, xong cả 9 chương mới xuất PDF để nhóm duyệt một lần (quyết định 8).
3. Thứ tự làm, ưu tiên chương tiết kiệm nhiều trang:
   1. **Chương 5** (~15,5 trang, chủ yếu là ảnh)
   2. **Chương 3** (~7,5)
   3. **Chương 4** (~8)
   4. **Chương 1–2** (~7)
   5. **Chương 6–9** (~9)
4. Mỗi đoạn viết lại phải đối chiếu với mã nguồn và số liệu thật; bảng, hình nào cũng giữ câu dẫn và câu nhận xét.
5. Khi xong toàn bộ:
   - đánh lại số Hình và Bảng;
   - cập nhật mọi tham chiếu chéo trong văn bản;
   - sửa mục lục bằng script.
   Không dùng "Update entire table" của ONLYOFFICE.
6. Đồng bộ lại `BaoCao_Final.md` và các file chương trong repo.

---

## 8. Các quyết định đã chốt (20/12/2026)

| # | Câu hỏi | Quyết định |
|---|---|---|
| 1 | Ảnh mục 5.2 | **Giữ 10 ảnh:** 8 ảnh ở bảng chương 5 cộng thêm 5.4 (form tạo kèo) và 5.8 (danh sách giải). Bỏ 5.2, 5.5, 5.11, 5.13, 5.15. |
| 2 | Ảnh chủ sân / admin | **Chụp 2 ảnh** (lịch đặt sân của chủ sân, màn tài chính admin), thay Hình 5.10 (bảng tin). |
| 3 | Bảng 7.3 | **Bỏ hẳn**, sửa câu "50 lượt chạy ở Phụ lục G". |
| 4 | Hình 4.10 | **Giữ**, chỉ xóa đoạn nhận xét lặp. |
| 5 | Hình 7.4 (Discord) | **Bỏ**, giữ 2 câu mô tả. |
| 6 | Bảng 9.2 | **Thêm**, thay đoạn "Về chất lượng kỹ thuật…". |
| 7 | Mã BR | **Giữ nguyên** mã hiện tại. |
| 8 | Cách duyệt | **Làm hết 9 chương rồi duyệt một lần** (thay cho bước 2 ở mục 7). |

---

## 9. Kết quả thực hiện (20/12/2026)

- Đã tạo `BaoCao_Final_v5.docx` / `.pdf`. Báo cáo còn 185 trang PDF (trước là 228). Phần chính văn còn 109 trang, trước là 151.
- Số trang từng chương sau khi rút gọn:

  | Chương | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
  |---|---|---|---|---|---|---|---|---|---|
  | Số trang | 10 | 6 | 30 | 19 | 17 | 9 | 8 | 5 | 5 |

- Mục lục và danh mục hình, bảng khớp 265/265 mục. Hình và bảng đã được đánh số lại, tham chiếu chéo đã cập nhật.
- Đã rà lại toàn bộ dưới góc nhìn sinh viên đi báo cáo. Các lỗi thật đã sửa trong `post.py`. Các việc còn lại xem trong câu trả lời của phiên làm việc.
- Script dựng lại v5 từ v4 nằm trong thư mục `rut-gon-v5/` (chạy `build.sh`).
