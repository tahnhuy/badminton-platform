# BÁO CÁO LÀM CHỦ VÀ KIỂM SOÁT VIỆC SỬ DỤNG LLM / AGENTIC AI
## Đối chiếu tiêu chí TC2.3 — Mức 5

- **Đề tài:** Tìm hiểu công nghệ PERN và xây dựng nền tảng kết nối cộng đồng cầu lông và quản lý đặt sân cầu lông — Badminton SmashPro.
- **Sinh viên:** 23110304 (trưởng nhóm), 23110226.
- **Giảng viên hướng dẫn:** Nguyễn Hữu Trung.
- **Học kỳ:** Học kỳ 1, năm học 2026–2027.
- **Ngày lập:** 13/12/2026.
- **Mốc mã nguồn đối chiếu:** `020b7fb758251da7ce78969a385c49616717b815`; 333 commit có thể truy cập từ HEAD, gồm cả merge commit. Không dùng số này để tính số phiên AI hoặc số đóng góp độc lập.

## 1. Mục đích và cơ sở minh chứng

Báo cáo tổng hợp việc sử dụng AI trong phân tích, thiết kế, lập trình, kiểm thử và vận hành SmashPro; trình bày phần nhóm đã kiểm tra, điều chỉnh và các lỗi đã ghi nhận. Cấu trúc báo cáo bám các yêu cầu Mức 5 của TC2.3: nhật ký đối chiếu được với Git; giải thích đúng 100% khi chọn ngẫu nhiên ít nhất 5 vị trí mã AI; ít nhất 5 lỗi/ảo giác có phân tích nguyên nhân và commit sửa; quy trình kiểm soát gồm review, tài liệu chính thức, giấy phép và dữ liệu nhạy cảm.

Nguồn sử dụng:

1. [Rubric CNPM v2 — TC2.3](<../../00-khung-va-rubric/Rubric_Do_An_Mon_Hoc_CNPM_v2.docx.md>), mục TC2.3 và quy tắc G3/G4.
2. [Báo cáo tiến độ tuần 1–13](<Bao-cao-tien-do-tuan-1-den-13-SmashPro.md>), đặc biệt mục “AI hỗ trợ” từng tuần.
3. Lịch sử Git và nội dung diff của các commit được dẫn trong báo cáo.
4. [Quy tắc cho AI agent](<../../../../../.agents/AGENTS.md>), [hướng dẫn prompt](<../../../../../.agents/prompt-flow.md>), [quy trình tài liệu](<../dac-ta-goc/documentation-guide.md>), mã nguồn và kiểm thử trong repository.

**Nguyên tắc diễn giải:** báo cáo tuần là nguồn kê khai công cụ, prompt và phân công AI/sinh viên; Git chứng minh nội dung đã được lưu, thời điểm commit và cách triển khai. Git không tự chứng minh tác giả từng dòng mã hay người đã phát hiện lỗi. Các commit dưới đây là minh chứng kỹ thuật liên quan, không mặc nhiên là toàn bộ đầu ra của một phiên AI. Prompt trong báo cáo là nội dung tổng hợp theo báo cáo tuần, không phải bản xuất hội thoại nguyên văn.

**Lưu ý thời gian:** số tuần là thứ tự trong báo cáo tiến độ, không phải phép chia lịch sử Git thành 13 khoảng ngày. Tuần 1–4 cùng ghi ngày nộp 13/09/2026; nhiều commit triển khai liên quan đến tuần 6–9 có ngày sớm hơn ngày nộp tương ứng. Không đổi ngày commit để làm khớp ngày báo cáo. Thiết kế Figma/Stitch cần thêm lịch sử thiết kế nếu muốn chứng minh đầy đủ ngoài Git.

## 2. Phạm vi sử dụng AI và vai trò kiểm soát

Theo báo cáo tuần, nhóm sử dụng Gemini, ChatGPT, Google Stitch và Claude. Tên model tại Phụ lục B được giữ theo kê khai gốc; repository không có đầy đủ metadata hội thoại để xác minh chính xác model cho từng phiên. Figma là công cụ chỉnh sửa thiết kế, không được tính thành một model AI.

AI hỗ trợ tạo bản nháp yêu cầu, kiến trúc, schema, API/service/repository, giao diện, dữ liệu mẫu, kiểm thử và cấu hình CI/CD. Nhóm kê khai đã rà soát phạm vi MVP, vai trò hệ thống, ràng buộc dữ liệu, phân quyền, transaction, xử lý đồng thời, giao diện và tình huống biên. Quyết định nghiệp vụ và trách nhiệm giải thích mã thuộc về nhóm; báo cáo không suy diễn rằng mọi thay đổi trong commit đều được viết thủ công.

Quy tắc trong `.agents/AGENTS.md` đặt tài liệu có thẩm quyền trước đề xuất AI: không tự tạo role, API, field hoặc business rule; không đoán quyết định TBD; không tự đánh dấu tài liệu READY khi chưa được con người chấp thuận. Luồng đã quy định là `PROJECT-BRIEF → PRD → Tech Design → Task → Implementation`.

## 3. Các lỗi được ghi nhận và cách kiểm soát đầu ra

Các trường hợp 01–07 dưới đây được mục “Sinh viên đã sửa” tuần 7 hoặc tuần 12 ghi nhận, kèm commit chứa cách xử lý/kiểm thử. Đây là lỗi kỹ thuật trong phạm vi có AI hỗ trợ theo kê khai; để xác nhận chính xác “lỗi do AI sinh”, cần bổ sung đoạn hội thoại hoặc diff đầu ra AI trước khi sửa. Phân tích nguyên nhân là phân tích kỹ thuật từ mã và mô tả, không phải kết luận về quá trình suy luận nội bộ của model.

| Mã | Lỗi và ảnh hưởng | Phân tích nguyên nhân | Cách xử lý và commit minh chứng | Kiểm chứng có thể đối chiếu |
|---|---|---|---|---|
| 01 | Hold đã hết hạn vẫn chặn đặt lại cùng khung giờ (tuần 7). | Trạng thái lưu còn `PENDING_PAYMENT` trong khi hạn giữ chỗ đã qua; nếu chỉ lọc thời gian ở truy vấn mà không chuyển trạng thái thì exclusion constraint vẫn chặn ghi. | Giải phóng hold hết hạn trong luồng ghi trước khi tạo booking mới; commit `6fa98cf6` (29/09/2026). Commit gộp triển khai và xử lý, không có bản commit riêng của lỗi trước sửa. | `backend/src/__tests__/booking-write.test.ts`: ca “releases an elapsed hold so the slot can be rebooked immediately” tại commit. |
| 02 | Hold hết hạn vẫn bị tính vào hạn mức booking active (tuần 7). | Đếm theo status mà không đồng nhất với thời hạn hiệu lực; đọc hạn mức rồi ghi riêng cũng có thể gây vượt hạn khi đặt đồng thời. | Loại hold hết hạn khỏi hạn mức; khóa dòng player trong transaction tạo booking. Commit `6fa98cf6`. | Cùng tệp kiểm thử: “does not count elapsed holds toward the active-booking limit”; đọc thêm transaction trong service tại commit. |
| 03 | `refundStatus` luôn trả `NONE` (tuần 7). | DTO không phản ánh trạng thái thanh toán/hoàn tiền gắn với booking bị hủy. | Dựng trạng thái trả về từ dữ liệu payment; commit `6fa98cf6`, hàm `refundStatusFrom` và ánh xạ booking summary tại phiên bản đó. | `booking-write.test.ts`: “reports refund status from the payment on a cancelled paid booking”, kỳ vọng `PENDING`. |
| 04 | Ngày không tồn tại có thể gây phản hồi 500 thay vì 400 (tuần 7). | Chuỗi đúng định dạng chưa chắc là ngày lịch hợp lệ; thiếu kiểm tra biên trước khi truy vấn/xử lý ngày có thể đẩy lỗi vào tầng máy chủ. | Bổ sung kiểm tra ngày đầu vào và phản hồi lỗi yêu cầu; commit `6fa98cf6`. | `backend/src/__tests__/booking-availability.test.ts`: “returns 400 for an impossible calendar date instead of a server error” tại commit. |
| 05 | Tìm sân theo khung giờ có truy vấn N+1 (tuần 7). | Đọc giá và lịch chiếm chỗ riêng cho từng sân khiến số truy vấn tăng theo số kết quả. | Lấy pricing và occupied intervals theo tập court ID, gom bằng Map trước khi tính lịch trống; commit `6fa98cf6`, `filterCourtsByWindow`. | Đọc service và repository tại commit; chưa có kết quả benchmark trước/sau trong báo cáo này, không công bố mức tăng tốc. |
| 06 | OTP còn hạn bị cleanup; giới hạn gửi bị tính sai trên máy UTC+7 (tuần 12). | `pg` serialize tham số Date theo offset máy chủ, PostgreSQL bỏ offset khi ghi/so sánh `timestamp without time zone` vốn được quy ước UTC. | Cấu hình `pg.defaults.parseInputDatesAsUTC`, truyền ISO UTC ở truy vấn challenge; commit `60879aa1` (29/11/2026). | Diff `backend/src/db/index.ts`, `backend/src/repositories/auth/AuthChallengeRepository.ts`; các ca hồi quy trong `backend/src/__tests__/email-otp-pin.test.ts`. |
| 07 | Gửi lại OTP vẫn giữ hạn mã cũ; chưa tách hạn mã và hạn phiên đăng ký (tuần 12). | Dùng chung hoặc tái sử dụng expiry cũ làm mã mới hết hạn sớm, gây nhầm quyền resend khi mã hết hạn nhưng phiên còn hiệu lực. | Gia hạn TTL mỗi lần gửi, giới hạn bởi hạn phiên; phiên hết hạn trả `AUTH_REGISTRATION_EXPIRED` (410). Commit `60879aa1`. | `backend/src/services/auth/AuthService.ts`, repository challenge và `email-otp-pin.test.ts` trong diff commit. |

Hai trường hợp bổ sung cho thấy việc tiếp tục rà soát sau triển khai; không tự gán chúng thành lỗi do AI khi chưa có dữ liệu nguồn:

- **Đồng ý thu phí tìm kèo:** `e5d1d2c0` (11/12/2026) ghi nhận số tiền đồng ý và thời điểm chấp thuận, giữ báo giá đã nhận; kiểm thử trường hợp không đồng ý phải chủ động thanh toán, báo giá sai bị từ chối và không tạo membership dở dang. Minh chứng: `backend/src/__tests__/matchmaking-v2-consent.test.ts`. Phải đọc cùng các thay đổi tiếp theo khi giải thích hành vi hiện tại.
- **Cleanup dữ liệu legacy:** `ba6c6981` (13/12/2026) chặn xóa khi còn video hoặc cảm xúc bình luận; kiểm tra lại manifest trước khi xóa để tránh dữ liệu mới xuất hiện sau preview. Minh chứng: `backend/src/__tests__/matchmaking-cleanup.test.ts`. Đây là kiểm soát phụ thuộc dữ liệu và thay đổi đồng thời, không phải bằng chứng đã thực hiện cleanup trên production.

**Trạng thái kiểm thử:** báo cáo này đối chiếu mã kiểm thử và diff lịch sử; không chạy lại suite ứng dụng. Sự tồn tại của test không tương đương kết quả test pass. Kết quả thực thi phải gắn với SHA và log tương ứng khi nộp minh chứng.

## 4. Quy trình kiểm soát đầu ra AI

### 4.1. Quy trình đã được quy định trong repository

1. **Chuẩn bị ngữ cảnh:** đọc Project Brief, quy trình tài liệu và các đặc tả có thẩm quyền; xác định rõ role, phạm vi, điều kiện nghiệm thu và quyết định còn TBD.
2. **Yêu cầu đầu ra có giới hạn:** dùng prompt theo `.agents/prompt-flow.md`, chỉ rõ tài liệu tham chiếu; AI tạo bản nháp, nhóm quyết định nội dung được chấp nhận.
3. **Review thiết kế và diff:** đối chiếu yêu cầu, schema, API contract, status/lifecycle, quyền sở hữu và phân quyền. Không sửa tài liệu có thẩm quyền chỉ để hợp thức hóa mã AI đã viết.
4. **Kiểm tra tính đúng:** xác minh transaction, thứ tự khóa, idempotency của payment/callback, validation tại biên, dữ liệu nhạy cảm và thông báo lỗi. Bổ sung kiểm thử khi hành vi thay đổi.
5. **Xác minh và cập nhật tài liệu:** chạy các kiểm tra phù hợp; chỉ ghi pass khi có kết quả thực chạy. Tài liệu sở hữu phải được cập nhật khi hành vi đã được chấp thuận thay đổi.
6. **Lưu dấu vết:** gắn task, file, commit và kết quả kiểm chứng với nhật ký. Theo quy định repository, thay đổi tài liệu dùng chung/schema cần PR được thành viên còn lại review; chỉ có merge commit chưa chứng minh đã có review hợp lệ.

### 4.2. Checklist áp dụng cho lần bàn giao tiếp theo

Checklist sau chuẩn hóa việc bổ sung bằng chứng Mức 5; không được hiểu rằng tất cả mục đã được thực hiện trong mọi tuần trước đây.

- [ ] Ghi ngày, công cụ/model, prompt chính hoặc mã phiên hội thoại.
- [ ] Xác định file/hàm/hunk do AI đề xuất, phần chấp nhận và phần sinh viên sửa; kèm diff trước/sau.
- [ ] Đối chiếu nghiệp vụ, schema, API, quyền truy cập, transaction, đồng thời và trạng thái biên.
- [ ] Đối chiếu API/thư viện với tài liệu chính thức đúng phiên bản; lưu URL, phiên bản, nội dung cần xác minh và kết luận. Báo cáo tuần chưa có sổ đối chiếu đầy đủ, vì vậy chưa xác nhận bước này đã hoàn thành xuyên suốt.
- [ ] Kiểm tra nguồn và giấy phép đoạn mã/tài sản/dependency được đưa vào; lưu nguồn, license, yêu cầu attribution và quyết định chấp nhận. Không mặc định mã AI sinh có giấy phép phù hợp; repository chưa cung cấp sổ rà soát đầy đủ cho bước này.
- [ ] Loại secret, cookie/token phiên, dữ liệu tài khoản, thông tin liên hệ và dữ liệu người dùng thật khỏi prompt; dùng dữ liệu tổng hợp/đã che. Quy định không lộ dữ liệu trong API không thay thế bằng chứng vệ sinh prompt; cần lưu bản prompt đã che để đối chiếu.
- [ ] Chạy kiểm thử phù hợp và lưu lệnh, SHA, môi trường, kết quả; không đưa log có secret vào tài liệu.
- [ ] Ghi người thực hiện, người review, PR/commit, lỗi phát hiện và cách sửa; chỉ ghi nhận thông tin thực tế.

## 5. Chuẩn bị chứng minh năng lực làm chủ khi vấn đáp

Hội đồng cần chọn ngẫu nhiên ít nhất 5 vị trí đã xác nhận có AI hỗ trợ và chấm mức giải thích đúng. Danh sách sau là gợi ý ôn tập có thể kiểm tra từ Git, chưa phải biên bản vấn đáp hoặc xác nhận đạt 100%.

| Vị trí tham chiếu | Nội dung sinh viên cần tự giải thích |
|---|---|
| `6fa98cf6`: `backend/src/services/booking/booking.service.ts`, luồng tạo booking | Tại sao phải xử lý hold hết hạn trước ghi; vai trò khóa player và exclusion constraint; lỗi 409 khi tranh chấp. |
| Cùng commit, `toBookingSummary`/`refundStatusFrom` | Quan hệ booking/payment/refund; vì sao không thể gán mặc định `NONE` cho mọi đơn hủy. |
| Cùng commit, `filterCourtsByWindow` | N+1 phát sinh ở đâu; truy vấn theo tập ID và Map thay đổi số truy vấn như thế nào; điều kiện đủ khung giờ. |
| `60879aa1`: `AuthChallengeRepository` và `db/index.ts` | Khác biệt giữa thời điểm UTC và biểu diễn giờ địa phương; kiểu timestamp và tham số Date ảnh hưởng cleanup ra sao. |
| `60879aa1`: `AuthService` | Hạn OTP và hạn phiên đăng ký khác nhau thế nào; resend, verify và cleanup phải đồng nhất ra sao. |
| `e5d1d2c0`: `RecruitmentFeeMembershipService` và test consent | Chấp thuận số tiền, kiểm soát phiên bản, snapshot báo giá và điều kiện tự động thu tiền. |

Mẫu ghi nhận khi thực sự vấn đáp: `ngày — người hỏi — SHA/file/hàm — đã xác nhận nguồn AI — câu hỏi — câu trả lời — đúng/chưa đúng — nhận xét`. Tỷ lệ đúng = số vị trí giải thích đúng / số vị trí được chọn × 100%; chưa có phiên vấn đáp nên chưa có tỷ lệ để công bố.

## 6. Đối chiếu mức đáp ứng TC2.3 Mức 5

| Điều kiện rubric | Minh chứng hiện có | Phần cần hoàn thiện |
|---|---|---|
| Nhật ký đầy đủ, đối chiếu Git | Phụ lục B tổng hợp đủ 13 tuần; có công cụ, prompt, phần AI và sinh viên; commit đối chiếu có ngày thật. | Nhật ký hiện ở mức tuần, chưa phải từng lần sử dụng; bổ sung hội thoại, file/hunk và người review cụ thể. |
| Giải thích đúng 100%, chọn ngẫu nhiên ≥5 vị trí | Mục 5 cung cấp vị trí và nội dung cần giải thích. | Cần biên bản kiểm tra thực tế; không tự công bố đạt. |
| ≥5 lỗi/ảo giác tự phát hiện, phân tích và commit sửa | Mục 3 có 7 lỗi được báo cáo tuần kê khai và Git chứa cách xử lý/kiểm thử. | Bổ sung đầu ra AI ban đầu, người phát hiện và dấu vết sửa để xác nhận nguồn AI của từng lỗi; commit gộp không thể hiện toàn bộ chuỗi trước/sau. |
| Quy trình kiểm soát hệ thống | Quy tắc agent, prompt flow và quy trình tài liệu; checklist tại mục 4. | Bổ sung hồ sơ thực hiện đối chiếu tài liệu chính thức, giấy phép và lọc dữ liệu nhạy cảm; checklist đề xuất không thay thế bằng chứng đã làm. |

**Kết luận:** nguồn hiện có cho thấy nhóm đã kê khai việc sử dụng AI và nhiều hoạt động rà soát, sửa lỗi có thể đối chiếu với mã nguồn. Báo cáo được tổ chức theo Mức 5, nhưng chưa đủ căn cứ xác nhận đạt 4,5–5,0 điểm trước khi hoàn thiện các bằng chứng còn thiếu và kiểm tra vấn đáp. Cách trình bày này giữ nhất quán với quy tắc G4: không biến suy luận từ commit thành khẳng định về nguồn gốc AI.

## Phụ lục B. Nhật ký sử dụng AI tổng hợp tuần 1–13

Phụ lục này kế thừa kê khai trong báo cáo tiến độ. Các commit là điểm đối chiếu liên quan theo nội dung, có thể sớm hơn ngày nộp; không phải thời điểm chính xác sử dụng AI. Mục kiểm chứng dưới mỗi tuần là cách tra cứu bằng chứng, không phải xác nhận đã chạy kiểm thử trong lần lập báo cáo này. Việc gán toàn bộ file của một commit cho AI sẽ vượt quá dữ liệu hiện có.

### B.1. Tuần 1

- **Ngày giờ nộp báo cáo nguồn:** 16:20 13/09/2026.
- **Công cụ / Model:** Gemini (`Gemini 3.1 Pro`)
- **Prompt:** Phân tích yêu cầu, xác định phạm vi và các role của hệ thống.
- **AI tạo ra:** Phân tích yêu cầu, `PROJECT-BRIEF.md`, phạm vi MVP.
- **Sinh viên đã sửa:** Điều chỉnh role, loại bỏ các chức năng ngoài MVP.

**Commit/tệp đối chiếu liên quan:**

- `37eda280 | 2026-09-13 | chore: initialize project`

**Cách kiểm chứng:** đọc phạm vi file bằng `git show --stat <SHA>`; đọc diff bằng `git show <SHA> -- <đường-dẫn>`; đối chiếu mục công việc/kết quả của tuần tương ứng trong báo cáo nguồn. Chưa có dữ liệu đủ chi tiết để gán từng hunk cho AI hoặc sinh viên.

### B.2. Tuần 2

- **Ngày giờ nộp báo cáo nguồn:** 16:21 13/09/2026.
- **Công cụ / Model:** Gemini (`Gemini 3.1 Pro`)
- **Prompt:** Đề xuất kiến trúc, business rules và cấu trúc tài liệu cho dự án PERN.
- **AI tạo ra:** Architecture docs, business rules, conventions.
- **Sinh viên đã sửa:** Review và chỉnh sửa các quyết định chưa phù hợp; giữ các vấn đề chưa thống nhất ở TBD.

**Commit/tệp đối chiếu liên quan:**

- `5478320e | 2026-09-13 | chore: update conventions and folder structure`
- `b752583a | 2026-09-13 | docs: add architecture specifications, business rules matrix, and tournament management documentation`
- `ca120b5d | 2026-09-13 | docs: add architecture documentation and admin user management feature specifications`

**Cách kiểm chứng:** đọc phạm vi file bằng `git show --stat <SHA>`; đọc diff bằng `git show <SHA> -- <đường-dẫn>`; đối chiếu mục công việc/kết quả của tuần tương ứng trong báo cáo nguồn. Chưa có dữ liệu đủ chi tiết để gán từng hunk cho AI hoặc sinh viên.

### B.3. Tuần 3

- **Ngày giờ nộp báo cáo nguồn:** 16:16 13/09/2026.
- **Công cụ / Model:** ChatGPT, Gemini (`Gemini 3.1 Pro High + GPT-5.6 Luna`)
- **Prompt:** Thiết kế database dựa trên requirements và business rules đã thống nhất.
- **AI tạo ra:** `database-schema.md`, các bảng, quan hệ và constraints.
- **Sinh viên đã sửa:** Review độc lập, sửa FK, unique/index, constraint và các integrity rules.

**Commit/tệp đối chiếu liên quan:**

- `71836db9 | 2026-09-13 | feat: add Drizzle ORM configuration, database migrations, and schema definitions for backend`
- `b752583a | 2026-09-13 | docs: add architecture specifications, business rules matrix, and tournament management documentation`

**Cách kiểm chứng:** đọc phạm vi file bằng `git show --stat <SHA>`; đọc diff bằng `git show <SHA> -- <đường-dẫn>`; đối chiếu mục công việc/kết quả của tuần tương ứng trong báo cáo nguồn. Chưa có dữ liệu đủ chi tiết để gán từng hunk cho AI hoặc sinh viên.

### B.4. Tuần 4

- **Ngày giờ nộp báo cáo nguồn:** 16:18 13/09/2026.
- **Công cụ / Model:** ChatGPT, Gemini (`Gemini 3.1 Pro High + GPT-5.6 Luna`)
- **Prompt:** Xây dựng PostgreSQL bằng Docker, tích hợp Drizzle ORM và custom migration runner.
- **AI tạo ra:** Project foundation, PostgreSQL Docker, Drizzle schema, migrations, migration runner.
- **Sinh viên đã sửa:** Kiểm tra cấu trúc project, migration, transaction, environment và khả năng chạy migration.

**Commit/tệp đối chiếu liên quan:**

- `37eda280 | 2026-09-13 | chore: initialize project`
- `71836db9 | 2026-09-13 | feat: add Drizzle ORM configuration, database migrations, and schema definitions for backend`

**Cách kiểm chứng:** đọc phạm vi file bằng `git show --stat <SHA>`; đọc diff bằng `git show <SHA> -- <đường-dẫn>`; đối chiếu mục công việc/kết quả của tuần tương ứng trong báo cáo nguồn. Chưa có dữ liệu đủ chi tiết để gán từng hunk cho AI hoặc sinh viên.

### B.5. Tuần 5

- **Ngày giờ nộp báo cáo nguồn:** 12:47 19/10/2026.
- **Công cụ / Model:** Google Stitch (`Stitch`)
- **Prompt:** Thiết kế giao diện các màn hình chính cho nền tảng cầu lông theo 3 role Player, Court Owner, Admin. Bám sát vào các module/chức năng của tài liệu đã gửi.
- **AI tạo ra:** Bộ giao diện các màn hình chính, design system, component dùng chung, flow và các trạng thái màn hình.
- **Sinh viên đã sửa:** Kiểm tra tính nhất quán, đối chiếu nghiệp vụ, chỉnh màu/typography/spacing. Dùng Figma để bổ sung trạng thái, responsive, accessibility và loại bỏ nội dung ngoài MVP.

**Commit/tệp đối chiếu liên quan:**

- `8edc6e74 | 2026-09-16 | docs: add initial screen inventory and UI context documentation for the badminton platform`

**Cách kiểm chứng:** đọc phạm vi file bằng `git show --stat <SHA>`; đọc diff bằng `git show <SHA> -- <đường-dẫn>`; đối chiếu mục công việc/kết quả của tuần tương ứng trong báo cáo nguồn. Commit inventory chỉ minh chứng tài liệu màn hình; chưa thay thế lịch sử Figma/Stitch hoặc bản thiết kế gốc. Chưa có dữ liệu đủ chi tiết để gán từng hunk cho AI hoặc sinh viên.

### B.6. Tuần 6

- **Ngày giờ nộp báo cáo nguồn:** 15:51 25/10/2026.
- **Công cụ / Model:** ChatGPT, Gemini (`Gemini 3.1 Pro High, GPT 6.1 Sol`)
- **Prompt:** Xây dựng chức năng authentication gồm đăng ký, đăng nhập, đăng xuất, đổi mật khẩu, quản lý phiên, khóa tài khoản và phân quyền theo vai trò. Tiếp tục xây dựng module quản lý người dùng và quản lý sân dành cho Admin, bao gồm API, giao diện, validation, phân trang, bộ lọc, thống kê và luồng duyệt hồ sơ chủ sân.
- **AI tạo ra:** Schema authentication, session/lockout, API và middleware phân quyền; frontend auth flow; module Admin quản lý người dùng; module Admin quản lý cơ sở/sân; modal, bảng dữ liệu, bộ lọc và thống kê.
- **Sinh viên đã sửa:** Kiểm tra lại schema và migration; rà soát luồng session, lockout và phân quyền; bổ sung validation và xử lý lỗi; chỉnh quy tắc không cho Admin tự khóa/khóa Admin khác; kiểm tra transaction khi tạo người dùng; sửa UI responsive, modal và thông báo; chạy build backend/frontend và kiểm tra migration trên PostgreSQL.

**Commit/tệp đối chiếu liên quan:**

- `a3022497 | 2026-09-27 | feat(auth): implement backend authentication and authorization`
- `b4809319 | 2026-09-27 | feat(auth): implement frontend authentication foundation and UI screens (AUTH-15, AUTH-16, AUTH-17, AUTH-18)`
- `440dab33 | 2026-09-22 | feat(admin): thêm màn quản lý người dùng và gia cố API`
- `37d0288d | 2026-09-25 | feat(admin): hoàn thiện quản lý cơ sở & sân và chuẩn hóa tài liệu task`

**Cách kiểm chứng:** đọc phạm vi file bằng `git show --stat <SHA>`; đọc diff bằng `git show <SHA> -- <đường-dẫn>`; đối chiếu mục công việc/kết quả của tuần tương ứng trong báo cáo nguồn. Chưa có dữ liệu đủ chi tiết để gán từng hunk cho AI hoặc sinh viên.

### B.7. Tuần 7

- **Ngày giờ nộp báo cáo nguồn:** 20:54 01/11/2026.
- **Công cụ / Model:** ChatGPT, Gemini (`Gemini 4 Argon, GPT 6.1 Sol`)
- **Prompt:** Hoàn thiện luồng đặt sân cho Player gồm tìm sân, xem lịch trống, giữ chỗ chờ thanh toán, lịch sử và hủy đơn, worker chuyển trạng thái và seam thanh toán. Đồng thời rà soát và cập nhật module authentication: gia cố bảo mật, đồng bộ invariant mật khẩu với Admin, tái cấu trúc backend và cải thiện giao diện các trang auth.
- **AI tạo ra:** API và service booking, availability, worker trạng thái, cấu hình booking, migration `booking_code`, seed Google Places; các trang và component booking phía frontend; phần gia cố auth, giao diện auth mới và điều hướng theo vai trò.
- **Sinh viên đã sửa:**
  - Sửa lỗi exclusion constraint chặn nhầm khung giờ do hold hết hạn.
  - Sửa giới hạn booking active đang tính cả hold hết hạn; thêm khóa dòng player khi đặt đồng thời.
  - Sửa lỗi validate giờ khi đặt trong ngày (làm tròn bước 5 phút, cho trễ 1 phút).
  - Sửa `refundStatus` luôn trả về `NONE`.
  - Validate ngày không hợp lệ trả 400 thay vì 500.
  - Bỏ truy vấn N+1 khi tìm sân theo khung giờ.
  - Rà soát transaction trong auth: đặt lại mật khẩu, tạo session, lockout đồng thời.
  - Sửa UI responsive cho header, sidebar và trang thanh toán.
  - Chạy test, E2E, build backend/frontend và migration trên PostgreSQL.

**Commit/tệp đối chiếu liên quan:**

- `6fa98cf6 | 2026-09-29 | feat(booking): hoàn thiện luồng đặt sân player và sửa các lỗi tiềm ẩn`
- `d0af0a9d | 2026-10-06 | feat(booking): hoàn thiện luồng đặt sân player, seam thanh toán và UI responsive`
- `b56db6f0 | 2026-09-27 | fix(auth): siết chặt invariant mật khẩu admin và gia cố luồng xác thực`
- `3cfda8c5 | 2026-10-04 | refactor(backend): adopt layer-first architecture and capability structure - Migrate auth and skill-levels modules to routes/, controllers/, services/, and repositories/ - Reorganize repositories into capability folders (user/, facility/, booking/, auth/, skill-levels/) - Move CourtRepository into facility domain - Extract and consolidate Zod validation schemas under validation/ - Unify auth, csrf, error, and rate-limit middleware in middleware/ - Relocate session-cookie helpers to utils/ - Remove legacy src/modules/ directory - Fix dynamic test date calculation in booking availability test - Verify 174/174 unit and integration tests pass`

**Cách kiểm chứng:** đọc phạm vi file bằng `git show --stat <SHA>`; đọc diff bằng `git show <SHA> -- <đường-dẫn>`; đối chiếu mục công việc/kết quả của tuần tương ứng trong báo cáo nguồn. Chưa có dữ liệu đủ chi tiết để gán từng hunk cho AI hoặc sinh viên.

### B.8. Tuần 8

- **Ngày giờ nộp báo cáo nguồn:** 16:41 08/11/2026.
- **Công cụ / Model:** ChatGPT, Gemini (`Gemini 4 Argon, GPT 6.1 Sol`)
- **Prompt:** Hoàn thiện module ghép trận gồm tạo và quản lý yêu cầu, tìm ứng viên, gửi và phản hồi lời mời, đăng ký tham gia, quản lý thành viên và theo dõi trạng thái trận. Xây dựng module đánh giá sau trận theo hai tiêu chí kỹ năng và thái độ, quản lý lịch sử đánh giá và tổng hợp điểm. Triển khai một phần module thanh toán gồm khởi tạo giao dịch, xác nhận thanh toán giả lập và đồng bộ trạng thái với đơn đặt sân.
- **AI tạo ra:**
  - API, service, repository và validation cho yêu cầu ghép trận, lời mời, đăng ký tham gia và quản lý thành viên.
  - Giao diện tạo yêu cầu, danh sách lời mời, quản lý người tham gia và chi tiết trận.
  - API gửi đánh giá, danh sách người cần đánh giá, lịch sử đánh giá và tổng hợp điểm.
  - Giao diện đánh giá kỹ năng, thái độ và xem lịch sử đánh giá.
  - Service khởi tạo thanh toán, API xác nhận thanh toán giả lập và cấu trúc payment provider.
  - Mã xử lý cập nhật trạng thái giao dịch và đơn đặt sân; các trường hợp kiểm thử cho ghép trận, đánh giá và thanh toán.
- **Sinh viên đã sửa:**
  - Rà soát điều kiện tham gia, quyền quản lý yêu cầu và các thao tác với lời mời, thành viên.
  - Điều chỉnh xử lý trạng thái ghép trận và kiểm tra tính nhất quán với thông tin đặt sân.
  - Rà soát điều kiện đánh giá; ngăn tự đánh giá, đánh giá trùng và đánh giá người không đủ điều kiện.
  - Điều chỉnh validation điểm kỹ năng, thái độ và nội dung nhận xét.
  - Rà soát transaction và khóa dữ liệu khi xác nhận thanh toán để hạn chế sai lệch khi có thao tác đồng thời.
  - Bổ sung kiểm tra chủ sở hữu đơn, thời hạn giữ chỗ và xử lý yêu cầu xác nhận thanh toán lặp lại.
  - Kiểm tra giao diện, điều chỉnh hiển thị trạng thái và thông báo lỗi trong các luồng ghép trận, đánh giá và thanh toán.

**Commit/tệp đối chiếu liên quan:**

- `db5d634e | 2026-10-10 | feat(matchmaking): implement invitation-only matchmaking flow`
- `45d2114f | 2026-10-15 | feat(ratings): implement player ratings and automatic skill adjustment`
- `1ec97727 | 2026-10-20 | fix(payments): enforce atomic and idempotent booking payments`

**Cách kiểm chứng:** đọc phạm vi file bằng `git show --stat <SHA>`; đọc diff bằng `git show <SHA> -- <đường-dẫn>`; đối chiếu mục công việc/kết quả của tuần tương ứng trong báo cáo nguồn. Chưa có dữ liệu đủ chi tiết để gán từng hunk cho AI hoặc sinh viên.

### B.9. Tuần 9

- **Ngày giờ nộp báo cáo nguồn:** 10:41 16/11/2026.
- **Công cụ / Model:** ChatGPT, Gemini (`Gemini 4 Argon, GPT 6.1 Sol`)
- **Prompt:** Hoàn thiện nốt module thanh toán gồm ví ảo, nạp tiền qua VietQR/SePay, thanh toán đơn đặt sân bằng số dư ví, hoàn tiền durable, payout và đối soát; hoàn thiện hồ sơ người chơi gồm tên, avatar, hồ sơ công khai, điểm đánh giá và thống kê; hoàn thiện module chủ sân gồm quản lý cơ sở/sân, bảng giá, lịch sân, khóa khung giờ và hủy booking kèm hoàn tiền, thông báo. Bổ sung kiểm thử và xử lý các trường hợp biên, đồng thời cập nhật tài liệu trạng thái task.
- **AI tạo ra:**
  - Service, repository, migration và validation cho ví, ledger, nạp tiền SePay, thanh toán booking, hoàn tiền, payout và đối soát.
  - API và service cho hồ sơ người chơi, avatar, hồ sơ công khai, đọc tổng hợp đánh giá và thống kê.
  - API, service và validation cho quản lý cơ sở/sân, bảng giá, lịch sân, khóa khung giờ và hủy booking của chủ sân.
  - Giao diện ví, nạp tiền, trạng thái thanh toán/hoàn tiền, hồ sơ người chơi, dashboard chủ sân và modal hủy booking.
  - Cấu trúc payment provider, xử lý xác nhận thanh toán idempotent, refund worker và các trường hợp kiểm thử cho thanh toán, hồ sơ và chủ sân.
- **Sinh viên đã sửa:**
  - Rà soát điều kiện thanh toán, quyền sở hữu đơn, thời hạn giữ chỗ và trạng thái booking trước khi cho phép trả tiền hoặc hoàn tiền.
  - Điều chỉnh thứ tự khóa và phạm vi transaction khi xác nhận thanh toán, hủy booking và tạo refund để tránh sai lệch khi có thao tác đồng thời.
  - Kiểm tra và bổ sung xử lý yêu cầu xác nhận thanh toán lặp, callback trùng, giao dịch terminal và trường hợp thanh toán muộn.
  - Rà soát luồng nạp/rút ví, đối soát giao dịch và quyền duyệt payout của Admin; bổ sung thông báo lỗi rõ ràng khi thiếu cấu hình hoặc giao dịch không hợp lệ.
  - Rà soát hồ sơ người chơi: điều kiện cập nhật, kiểm tra ảnh tải lên, trạng thái thiếu dữ liệu đánh giá và việc đồng bộ tên/avatar với header.
  - Rà soát quyền quản lý cơ sở/sân, điều kiện hủy booking của chủ sân, trạng thái hoàn tiền và nội dung thông báo gửi người chơi.
  - Kiểm tra giao diện, điều chỉnh hiển thị trạng thái và thông báo lỗi trong các luồng thanh toán, hồ sơ và chủ sân.

**Commit/tệp đối chiếu liên quan:**

- `9034adb8 | 2026-10-23 | feat(court-owner): add facility management, pricing and maintenance scheduling`
- `1ec97727 | 2026-10-20 | fix(payments): enforce atomic and idempotent booking payments`

**Cách kiểm chứng:** đọc phạm vi file bằng `git show --stat <SHA>`; đọc diff bằng `git show <SHA> -- <đường-dẫn>`; đối chiếu mục công việc/kết quả của tuần tương ứng trong báo cáo nguồn. Chưa có dữ liệu đủ chi tiết để gán từng hunk cho AI hoặc sinh viên.

### B.10. Tuần 10

- **Ngày giờ nộp báo cáo nguồn:** 14:40 22/11/2026.
- **Công cụ / Model:** ChatGPT, Gemini (`gpt 6.1 sol, germini 3.8`)
- **Prompt:** Hoàn thiện chức năng nhắn tin cá nhân và nhóm theo thời gian thực; triển khai một phần trang mạng xã hội gồm bảng tin, bài đăng, reaction, bình luận và liên kết tìm kèo. Kết nối SePay test mode, hoàn thiện thanh toán booking và hoàn tiền vào ví, bổ sung đặt sân chia tiền cho các thành viên. Hoàn thiện thông báo, báo cáo vi phạm, cấu hình hệ thống, thông báo Admin, Dashboard Admin, giao diện cơ bản quản lý tài chính, ví chủ sân và luồng Admin duyệt yêu cầu thêm/chỉnh sửa sân từ Owner. Bổ sung kiểm thử, xử lý trường hợp biên và cập nhật tài liệu trạng thái task.
- **AI tạo ra:**
  - API, service, repository và xử lý WebSocket cho hội thoại, tin nhắn, thành viên nhóm, media và chặn người dùng.
  - Giao diện nhắn tin, bảng tin Social, chi tiết bài đăng, reaction, bình luận và kết nối với Matchmaking.
  - Các phần tích hợp SePay test mode, thanh toán/hoàn tiền qua ví và đặt sân chia tiền.
  - API và giao diện thông báo, báo cáo vi phạm, cấu hình hệ thống và Dashboard Admin.
  - Service, API và giao diện cơ bản quản lý tài chính, đối soát, xuất Excel và ví Court Owner.
  - Giao diện xét duyệt yêu cầu cơ sở/sân, lịch sử duyệt và thông báo kết quả.
  - Các trường hợp kiểm thử cho phân quyền, trạng thái nghiệp vụ, yêu cầu lặp và thao tác đồng thời.
- **Sinh viên đã sửa:**
  - Rà soát quyền đọc/gửi tin nhắn, quản lý thành viên nhóm và nhận sự kiện realtime; kiểm tra hành vi khi rời nhóm, bị loại hoặc chặn người dùng.
  - Điều chỉnh giao diện Social, cách hiển thị bài tìm kèo và các liên kết sang hồ sơ, chi tiết kèo, nhắn tin.
  - Kiểm tra cấu hình SePay test mode, nội dung giao dịch và cập nhật trạng thái từ webhook; phân biệt phạm vi thử nghiệm với triển khai thực tế.
  - Rà soát điều kiện thanh toán, thời hạn giữ chỗ, hủy booking và hoàn tiền; kiểm tra yêu cầu lặp và tình huống thanh toán/hủy đồng thời.
  - Kiểm tra cách chia tiền sân, số dư từng thành viên và khả năng rollback khi một thành viên không đủ tiền.
  - Rà soát nội dung thông báo, liên kết điều hướng, quyền xem bằng chứng báo cáo và điều kiện xử lý của Admin.
  - Kiểm tra validation cấu hình hệ thống, bộ lọc Dashboard, dữ liệu tài chính và lịch sử biến động ví chủ sân.
  - Rà soát luồng gửi duyệt, từ chối, chỉnh sửa và gửi lại yêu cầu cơ sở/sân; điều chỉnh trạng thái, lý do và thông báo trên giao diện.
  - Đối chiếu code với tài liệu, cập nhật tiến độ và phân biệt rõ phần đã hoàn thành, phần giao diện cơ bản và phần còn tiếp tục triển khai.

**Commit/tệp đối chiếu liên quan:**

- `60bbcf75 | 2026-11-01 | feat(messaging): implement direct and standalone group conversations, player search, and blocking (MSG-02, MSG-08)`
- `c2c0b045 | 2026-11-01 | feat(messaging): add real-time WebSocket hub, session revocation, presence, and typing (MSG-03, MSG-07)`
- `f6d123b8 | 2026-11-01 | feat(messaging): implement message sending, private media validation, reactions, read markers, and sync (MSG-04, MSG-05, MSG-06)`
- `af94e3ab | 2026-11-20 | feat(matchmaking-split-booking): đặt sân kèo và chia đều tiền qua ví`

**Cách kiểm chứng:** đọc phạm vi file bằng `git show --stat <SHA>`; đọc diff bằng `git show <SHA> -- <đường-dẫn>`; đối chiếu mục công việc/kết quả của tuần tương ứng trong báo cáo nguồn. Chưa có dữ liệu đủ chi tiết để gán từng hunk cho AI hoặc sinh viên.

### B.11. Tuần 11

- **Ngày giờ nộp báo cáo nguồn:** 15:33 29/11/2026.
- **Công cụ / Model:** ChatGPT, Gemini, Claude (`gpt 6.1 sol, gemini 3.8, claude opus 5.5`)
- **Prompt:** Triển khai giải đấu chuyên nghiệp (đơn/đôi, bốc thăm, xếp lịch, điều hành trận, realtime, chat nhóm, chia sẻ kết quả, điểm trình độ, bảng xếp hạng, phí giải trong tài chính). Hoàn thiện xác thực: OTP email khi đăng ký, quên/đổi mật khẩu, PIN rút tiền, Admin cấp mật khẩu tạm. Chuẩn hóa dữ liệu cơ sở/sân theo nguồn và kiểm duyệt, bổ sung thông số mặt sân, hồ sơ tiêu chuẩn và tiếp nhận cơ sở. Hoàn thiện ví chủ sân: hạn yêu cầu nạp/rút, xóa sân có duyệt, đối soát, xuất Excel và sửa lỗi webhook SePay. Bổ sung trang yêu cầu hợp tác chủ sân, thông báo chủ sân, lọc chặn ở Social. Đồng bộ component, giảm độ phức tạp theo TC2.4. Bổ sung kiểm thử TC2.5, coverage, CI/nightly và seed demo thống nhất; cập nhật tài liệu trạng thái task.
- **AI tạo ra:** Migration 0033–0044 và schema giải đấu, thông số sân, tiêu chuẩn sân, tiếp nhận cơ sở, yêu cầu xóa sân, hạn yêu cầu ví. API, service, repository, job và WebSocket cho giải đấu, đội đôi, lời mời, điều hành trận, xếp lịch, realtime và chat hệ thống. API và giao diện OTP email, quên/đổi mật khẩu, PIN rút tiền, mật khẩu tạm của Admin, email outbox. Giao diện giải đấu cho người chơi, ban tổ chức, khách và Admin; trang xếp hạng, hồ sơ, chia sẻ kết quả. Giao diện và API thông số mặt sân, hồ sơ tiêu chuẩn, tiếp nhận cơ sở, xóa sân có duyệt, trang hợp tác chủ sân. Trang thông báo và menu chủ sân, bộ lọc chặn ở Social. Bộ unit test độc lập, gate coverage, test tranh chấp, đo độ trễ, Playwright cô lập, workflow CI/nightly, seed demo thống nhất.
- **Sinh viên đã sửa:** Rà soát luồng giải đấu: thứ tự khóa khi hoàn tất/sửa kết quả để tránh deadlock, khôi phục hệ số bảng khi sửa xếp hạng, đánh số vị trí trong bộ lọc trình độ, giữ thu nhập chủ sân đúng loại khi nhóm dữ liệu. Kiểm tra cổng ghi theo cấu hình, quyền hủy của Admin khi giải bị tắt, chat hệ thống không cho thu hồi và người tạo không phải moderator. Rà soát đăng ký đôi: một lời mời chờ, hủy lời mời khi đóng đăng ký/hủy giải, loại người không đủ điều kiện hoặc đã ở đội khác. Kiểm tra lại OTP/PIN: bộ đếm sai PIN commit ngoài transaction rút tiền, reset thu hồi mọi session và xóa lockout, `clientRequestId` giữ khi thử lại. Đối chiếu webhook SePay và job hết hạn để không chi trả hai lần; kiểm tra mã tham chiếu mơ hồ bị từ chối. Rà soát thông số sân: chuẩn hóa độ dày "4.0" và "4", sửa lệch một ngày khi hủy hồ sơ hết hạn, chặn duyệt hồ sơ quá hạn, sửa liên kết thông báo sai trang, không liệt kê sân đã xóa mềm, escape ký tự LIKE ở bộ lọc thành phố. Kiểm tra thông báo chủ sân không lộ email/số điện thoại trong lý do nhập tay, bổ sung thông báo cho nhánh tự cộng thu nhập. Rà soát chính sách mật khẩu frontend/backend và cửa sổ phân trang.

**Commit/tệp đối chiếu liên quan:**

- `73e97e6f | 2026-11-24 | feat(auth,wallet): xác minh email bằng OTP, khôi phục mật khẩu, PIN rút tiền và admin cấp mật khẩu tạm`
- `71a98dc6 | 2026-11-25 | feat(tournament): professional tournaments — doubles, scheduling, skill rating, rankings (#41)`
- `c818e044 | 2026-11-28 | test: hoàn thiện kiểm thử TC2.5 và vá dependency có lỗ hổng (#48)`

**Cách kiểm chứng:** đọc phạm vi file bằng `git show --stat <SHA>`; đọc diff bằng `git show <SHA> -- <đường-dẫn>`; đối chiếu mục công việc/kết quả của tuần tương ứng trong báo cáo nguồn. Chưa có dữ liệu đủ chi tiết để gán từng hunk cho AI hoặc sinh viên.

### B.12. Tuần 12

- **Ngày giờ nộp báo cáo nguồn:** 16:00 06/12/2026.
- **Công cụ / Model:** ChatGPT, Gemini, Claude (`gpt 6.1 sol, gemini 3.8, claude opus 5.5`)
- **Prompt:** Hoàn thiện quản lý ảnh, tiện ích và nội quy cơ sở cho Chủ sân/Admin; bổ sung duyệt thay đổi ảnh và cấu hình bật/tắt, số ảnh tối thiểu/tối đa. Cải thiện tìm sân, chi tiết cơ sở, đặt nhanh và lịch timeline dùng chung. Chuẩn hóa tỉnh/phường và bước thời gian đặt sân. Hoàn thiện Social với dữ liệu thật, tải tiếp khi cuộn, cảm xúc và bình luận; tối ưu giao diện nhắn tin và sửa lỗi đồng bộ. Đồng bộ giao diện xác thực, landing, footer; sửa hạn OTP và lỗi UTC. Mở rộng seed demo đến 31/01/2027, sửa đối soát dữ liệu mẫu, cập nhật kiểm thử, CI và tài liệu bàn giao.
- **AI tạo ra:** Schema/migration và API ảnh cơ sở, tiện ích, nội quy, duyệt đổi ảnh; API danh mục địa phương và lịch trống; giao diện quản lý ảnh, cấu hình Admin, tìm sân, đặt nhanh, timeline, Social, nhắn tin và xác thực; component dùng chung cho ảnh, OTP, hiệu ứng và footer; dữ liệu seed, fixture, kiểm thử hồi quy và tài liệu.
- **Sinh viên đã sửa:** Kiểm tra quyền truy cập ảnh và luồng duyệt; đồng bộ cấu hình ảnh hai phía, xử lý tắt chức năng và lỗi tải cấu hình; kiểm tra thao tác chuyển ảnh không điều hướng nhầm, focus và responsive; đối chiếu giá sân, lịch trống và khung giờ checkout; kiểm tra lựa chọn tỉnh/phường; rà soát UTC, hạn mã và hạn phiên OTP; kiểm tra không mất tin khi history/realtime/sync đến đồng thời; rà soát khôi phục cảm xúc khi lỗi, chống trùng bài và mốc thời gian đối soát seed.

**Commit/tệp đối chiếu liên quan:**

- `60879aa1 | 2026-11-29 | fix(auth): UTC-safe raw date parameters and a resendable registration session`
- `924babbb | 2026-12-04 | feat: enhance facility management, court booking and messaging UX (#56)`
- `a3abad14 | 2026-12-06 | fix: align booking rules, tournament access, and chat navigation`

**Cách kiểm chứng:** đọc phạm vi file bằng `git show --stat <SHA>`; đọc diff bằng `git show <SHA> -- <đường-dẫn>`; đối chiếu mục công việc/kết quả của tuần tương ứng trong báo cáo nguồn. Chưa có dữ liệu đủ chi tiết để gán từng hunk cho AI hoặc sinh viên.

### B.13. Tuần 13

- **Ngày giờ nộp báo cáo nguồn:** 09:56 13/12/2026.
- **Công cụ / Model:** ChatGPT, Gemini (`gpt 6.1 sol, gemini 3.8`)
- **Prompt:** Rà soát và điều chỉnh CI phục vụ triển khai; hoàn thiện CD và quy trình deploy, backup, migration, kiểm tra sức khỏe và rollback. Tổng hợp phản hồi người dùng, xác định vấn đề ưu tiên và chuẩn bị tái khảo sát. Cải tiến đăng ký, PIN, ví, đặt sân hộ khách, tìm kèo, liên kết booking, mời người chơi, bộ lọc lịch sử và quản trị. Bổ sung bài viết cá nhân, trả lời/cảm xúc bình luận, video riêng tư; cập nhật kiểm thử và tài liệu vận hành. Phân biệt kết quả đã có với mục tiêu chưa đo.
- **AI tạo ra:** Workflow CI/CD, cấu hình môi trường và tài liệu deploy; biểu mẫu thu thập phản hồi, kịch bản thực nghiệm và bảng tổng hợp kết quả; schema/migration, API và giao diện cho đặt sân hộ khách, quản lý tài khoản ngân hàng, tìm kèo, liên kết booking và mời người chơi; bộ lọc lịch sử và bảng quản trị; trang bài viết cá nhân, trả lời/cảm xúc bình luận và video riêng tư; kiểm thử hồi quy và tài liệu vận hành cho các chức năng bổ sung.
- **Sinh viên đã sửa:** Rà soát cấu hình CI/CD, điều kiện triển khai, backup và migration; tổ chức thu thập phản hồi, kiểm tra dữ liệu khảo sát và lựa chọn vấn đề ưu tiên cải tiến. Điều chỉnh thời điểm thiết lập PIN, bảo toàn lịch sử ngân hàng, phân biệt thanh toán booking tài khoản/khách vãng lai; kiểm tra xác nhận phí kèo và đồng bộ thông tin booking. Sửa xử lý phản hồi cũ, gửi lời mời lặp và bộ lọc trên điện thoại; kiểm tra quyền truy cập video, giới hạn tải, bảo toàn tệp đính kèm và các tình huống lỗi; đối chiếu kiểm thử với nghiệp vụ thực tế.

**Commit/tệp đối chiếu liên quan:**

- `e5d1d2c0 | 2026-12-11 | fix(matchmaking): require fee consent and validate recruitment changes`
- `29fdc07e | 2026-12-12 | feat(media): bổ sung video riêng tư cho bài viết, tin nhắn và tìm kèo`
- `0d4b3f7e | 2026-12-13 | ci: upgrade pipeline to 6-stage DevSecOps workflow with test sharding… (#65)`
- `ba6c6981 | 2026-12-13 | Block legacy cleanup when videos or comment reactions remain (#68)`

**Cách kiểm chứng:** đọc phạm vi file bằng `git show --stat <SHA>`; đọc diff bằng `git show <SHA> -- <đường-dẫn>`; đối chiếu mục công việc/kết quả của tuần tương ứng trong báo cáo nguồn. Chưa có dữ liệu đủ chi tiết để gán từng hunk cho AI hoặc sinh viên.

## Phụ lục C. Tra cứu và hoàn thiện hồ sơ

```bash
git log --date=iso-strict --format='%H | %ad | %an | %s'
git show --stat 6fa98cf6
git show 6fa98cf6 -- backend/src/services/booking/booking.service.ts
git show 6fa98cf6 -- backend/src/__tests__/booking-write.test.ts
git show 60879aa1 -- backend/src/repositories/auth/AuthChallengeRepository.ts
git show 60879aa1 -- backend/src/__tests__/email-otp-pin.test.ts
git show e5d1d2c0 -- backend/src/__tests__/matchmaking-v2-consent.test.ts
git show ba6c6981 -- backend/src/__tests__/matchmaking-cleanup.test.ts
```

Đọc đường dẫn tại đúng SHA khi mã đã được đổi tên/tách lớp. Khi chốt bản nộp, bổ sung bản xuất hội thoại đã che dữ liệu, diff AI/sinh viên, kết quả kiểm thử theo SHA, sổ kiểm tra tài liệu/giấy phép và biên bản vấn đáp. Không bổ sung prompt nguyên văn, người review hoặc kết quả kiểm thử theo trí nhớ nếu chưa thể xác minh.
