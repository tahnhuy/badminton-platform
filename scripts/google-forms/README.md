# Tạo Google Forms khảo sát cầu lông

## Khảo sát trải nghiệm sau cải tiến

Dùng [tao-feedback-sau-cai-tien.gs](tao-feedback-sau-cai-tien.gs), chạy hàm **taoFeedbackSauCaiTien**. Script tạo một form mới tên **Đánh giá trải nghiệm nền tảng cầu lông — Sau cải tiến**; giữ nguyên nội dung, đáp án, thứ tự, bảng T01–T10 và CSAT C08 của script vòng trước. S01–S10 gộp thành một bảng một lựa chọn mỗi dòng, bắt buộc đủ 10 dòng và cho phép nhiều dòng chọn cùng mức. Chỉ đổi lời dẫn/thông báo theo vòng và làm rõ hướng dẫn đọc SUS, tác vụ không được giao. Không thêm câu mã người, chọn vòng hoặc gợi ý mức điểm cần đạt.

1. Tạo dự án mới tại [Google Apps Script](https://script.google.com/), dán toàn bộ file vào `Code.gs` và lưu.
2. Kiểm tra mô tả dữ liệu sân mẫu, hạn chế nạp/rút và số dư thử nghiệm có còn đúng với môi trường vòng sau; sửa lời mô tả nếu điều kiện đã thay đổi và ghi thay đổi trong hồ sơ phiên.
3. Chọn **taoFeedbackSauCaiTien**, nhấn **Run / Chạy**, cấp quyền Google Forms. Không cần Deploy.
4. Lấy **Link chỉnh sửa** từ Execution log. Xem trước đủ 4 phần, thử bảng tác vụ trên điện thoại và chọn “Không được giao tác vụ này” cho dòng ngoài phiên.
5. Trong Google Forms, chọn nơi lưu câu trả lời riêng cho vòng sau nếu cần xuất Excel; không gộp lẫn dữ liệu vòng trước. Xuất bản, kiểm tra quyền truy cập bằng cửa sổ ẩn danh, rồi gửi link trả lời.

Script tạo bản nháp chưa xuất bản. Khóa ID/trạng thái riêng là `SMASHPRO_FEEDBACK_AFTER_V2_GRID_FORM_ID` và `SMASHPRO_FEEDBACK_AFTER_V2_GRID_STATUS`; chạy lại trả về form đã tạo, không thêm câu hỏi hoặc sửa form trước cải tiến. Nếu lần tạo dở dang, script báo lỗi kèm link bản nháp; dùng dự án mới để dựng lại, không xóa phản hồi cũ. Tên hằng/hàm trợ giúp riêng để tránh xung đột với script vòng trước. Bản bảng SUS dùng khóa V2_GRID mới: chạy trong dự án từng tạo bản V1 sẽ tạo form mới, giữ form và phản hồi cũ. Khi xuất dữ liệu, SUS là 10 cột theo dòng bảng; nhận diện S01–S10 trong tiêu đề cột thay vì dựa vào vị trí cố định.

### Thu thập để so sánh trước–sau

- Mời lại người tham gia vòng trước khi có thể; ghi số người quay lại và người mới. Không thể ghép cặp đáng tin cậy chỉ từ file Excel vòng trước vì không thu mã người; khi thiếu liên kết xác minh được, báo cáo so sánh tổng hợp hai mẫu.
- Chốt ngày, phiên bản/commit triển khai, môi trường và danh sách cải tiến thực tế trước khi thu. Giữ kịch bản, thiết bị, dữ liệu ban đầu và quy tắc hỗ trợ tương đương; ghi rõ mọi khác biệt. Không cần giới thiệu kết quả mong đợi hoặc ngưỡng SUS cho người trả lời.
- Giao tác vụ theo vai trò, quan sát và ghi kết quả/thời gian theo [hướng dẫn thực nghiệm](../../docs/research/bo-cau-hoi-feedback-sau-trai-nghiem.md#chuẩn-bị-và-quan-sát-tác-vụ). C05 là tự báo cáo để đối chiếu; tác vụ không được giao không thuộc mẫu số, tác vụ đã giao nhưng thất bại vẫn thuộc mẫu số.
- Kiểm tra người chỉ xem demo, lựa chọn mâu thuẫn, phiếu trùng hoặc câu trả lời tác vụ lệch với quan sát. Giữ dữ liệu gốc và nhật ký xử lý; không tự loại phiếu chỉ vì điểm thấp hoặc chọn cùng một mức ở tất cả câu SUS.
- Tính SUS từng người bằng `(tổng câu lẻ − 5 + 25 − tổng câu chẵn) × 2,5`, rồi lấy trung bình mẫu hợp lệ; CSAT là tỷ lệ chọn 4–5 ở C08. Báo cáo tỷ lệ hoàn thành độc lập riêng với tỷ lệ có tính hỗ trợ. So sánh trước–sau kèm cỡ mẫu, thay đổi SUS bằng điểm và thay đổi tỷ lệ bằng điểm phần trăm.

Đã kiểm tra cú pháp, mô phỏng tạo/chạy lại/lỗi dở dang và đối chiếu nội dung 10 dòng SUS và thang điểm với script trước. Chưa chạy tạo form trong tài khoản Google; cần kiểm tra hiển thị và quyền truy cập thực tế trước khi phát hành. API tạo bản nháp theo [tài liệu FormApp chính thức](https://developers.google.com/apps-script/reference/forms/form-app#create(String,Boolean)).

## Khảo sát trải nghiệm trước cải tiến

Dùng [tao-feedback-truoc-cai-tien.gs](tao-feedback-truoc-cai-tien.gs) cho [bộ câu hỏi feedback đã chốt](../../docs/research/bo-cau-hoi-feedback-sau-trai-nghiem.md): 4 phần, 11 câu phản hồi và 10 câu SUS. Có link https://smashpro.cloud/ và thông báo dữ liệu sân mẫu, chưa thể nạp/rút ví, liên hệ admin để được cấp số dư dùng thử. Không có câu xác nhận, mã người tham gia, chọn vòng hoặc số lần sử dụng.

1. Mở [script.google.com](https://script.google.com/), tạo dự án mới dành riêng cho khảo sát feedback.
2. Thay toàn bộ mã trong `Code.gs` bằng nội dung `tao-feedback-truoc-cai-tien.gs`, lưu lại.
3. Chọn hàm **taoFeedbackTruocCaiTien**, nhấn **Run / Chạy** và cấp quyền Google Forms khi được yêu cầu. Không cần Deploy.
4. Lấy **Link chỉnh sửa** trong **Execution log / Nhật ký thực thi**. Script tạo bản nháp chưa xuất bản; mở để xem trước, kiểm tra nội dung và bảng tác vụ trên điện thoại.
5. Nhấn **Publish / Xuất bản** trong Google Forms, kiểm tra quyền người trả lời rồi chia sẻ link trả lời. Thử bằng cửa sổ ẩn danh trước khi gửi rộng rãi; chính sách tài khoản Workspace có thể giới hạn truy cập ngoài tổ chức.

Script tắt thu email, giới hạn một phản hồi mỗi tài khoản, xáo trộn câu hỏi và công khai tổng hợp. Các đáp án “Chỉ chọn mục này” được hướng dẫn bằng chữ, không tự chặn tổ hợp checkbox mâu thuẫn. Bảng tác vụ yêu cầu một đáp án mỗi dòng, cho phép nhiều dòng chọn cùng cột.

Chạy lại trong cùng dự án chỉ trả về form đã tạo, không ghi đè chỉnh sửa thủ công hoặc tạo trùng. ID và trạng thái lưu riêng bằng khóa `SMASHPRO_FEEDBACK_BEFORE_V1_FORM_ID`/`SMASHPRO_FEEDBACK_BEFORE_V1_STATUS`. Nếu lỗi giữa chừng, script giữ bản nháp và báo chưa hoàn tất ở lần chạy lại; mở link đã ghi để kiểm tra, hoặc dùng dự án mới để tạo lại. Không tự xóa form hay phản hồi cũ. Sửa Markdown sau này không tự cập nhật script hoặc form.

Đã kiểm tra cú pháp và mô phỏng tạo/chạy lại cục bộ. Chưa chạy trong tài khoản Google; cần xác nhận cấp quyền, hiển thị và xuất bản thực tế trên Google Apps Script.

## Khảo sát nhu cầu ban đầu

Script [tao-khao-sat.gs](tao-khao-sat.gs) chứa sẵn 22 câu hỏi và 6 phần từ [bộ câu hỏi](../../docs/research/bo-cau-hoi-khao-sat-nhu-cau.md). Không cần tải file Markdown lên Google hoặc cài thư viện. Đây là bản dữ liệu chụp tại thời điểm viết; sửa Markdown sau này không tự cập nhật script hay form đã tạo.

## Cách chạy

1. Mở [Google Apps Script](https://script.google.com/) bằng tài khoản muốn sở hữu form, chọn **Dự án mới / New project**.
2. Mở `Code.gs`, xóa mã mẫu và dán **toàn bộ** nội dung `tao-khao-sat.gs` vào. Lưu dự án.
3. Chọn hàm **taoKhaoSat** trên thanh công cụ, nhấn **Chạy / Run**.
4. Khi Google yêu cầu, chọn **Xem lại quyền / Review permissions**, chọn tài khoản và cho phép script tạo, quản lý Google Forms. Không cần Deploy, bật Google Forms API hoặc tạo API key. Nếu tài khoản trường học/công ty chặn cấp quyền, cần tài khoản được quản trị viên cho phép chạy Apps Script.
5. Đợi lần chạy hoàn tất. Mở **Nhật ký thực thi / Execution log**, lấy **Link chỉnh sửa**. Nếu lần chạy đầu chỉ hoàn tất bước cấp quyền, nhấn Run lại.
6. Mở form, dùng **Xem trước / Preview** để kiểm tra các nhánh. Script tạo **bản nháp chưa xuất bản**, không tự phát hành khảo sát.
7. Trong giao diện Google Forms, nhấn **Xuất bản / Publish**. Kiểm tra quyền người trả lời và chọn **Bất kỳ ai có đường liên kết / Anyone with the link** nếu muốn khảo sát công khai và tài khoản cho phép. Lấy liên kết trả lời để gửi khảo sát. Thử mở liên kết bằng cửa sổ ẩn danh để xác nhận không yêu cầu đăng nhập.

Script tắt thu email và tắt giới hạn một câu trả lời mỗi tài khoản. Chính sách Google Workspace vẫn có thể hạn chế quyền truy cập ngoài tổ chức; hãy kiểm tra quyền người trả lời trong giao diện trước khi chia sẻ.

## Nội dung được tạo

- Giới thiệu rồi vào câu hỏi phân nhóm ngay, không có câu xác nhận tham gia.
- Văn bản ngắn/dài, chọn một, chọn nhiều, dropdown, thang 1–5 và bảng một lựa chọn mỗi dòng.
- Các nhánh ở C01, C10, C13; chỉ người từng dự hoặc tổ chức giải trả lời phần giải đấu. Người chơi trả lời 15–17 câu; chỉ quản lý sân 10 câu; kiêm hai vai trò 20–22 câu; nhóm chưa chơi hoặc nhóm khác 5 câu (tính cả câu góp ý tùy chọn).
- Đáp án “Khác” dùng ô nhập tự do có sẵn của Google Forms.
- C06, C12, C19 giới hạn tối đa 3 lựa chọn.
- Câu bắt buộc và tùy chọn, mô tả, thanh tiến trình và thông báo sau khi gửi.

Các lựa chọn như “Không gặp vấn đề nào” có hướng dẫn chọn riêng, nhưng script không tự chặn chọn chung với đáp án khác. Google Forms không có quy tắc checkbox dựng sẵn cho tổ hợp loại trừ này; cần rà soát khi tổng hợp dữ liệu như hướng dẫn trong bộ câu hỏi.

## Chạy lại và xử lý lỗi

**Bản rút gọn dùng khóa lưu ID riêng `BADMINTON_SURVEY_SHORT_V2_FORM_ID`.** Nếu đã tạo form 43 câu bằng bản script trước, thay toàn bộ `Code.gs` bằng mã mới và chạy `taoKhaoSat`: script sẽ tạo một form rút gọn mới, giữ nguyên form cũ và dữ liệu trả lời. Dùng liên kết mới cho các đợt khảo sát tiếp theo.

Chạy lại bản rút gọn trong cùng dự án Apps Script chỉ in lại link form rút gọn đã tạo; không tạo bản trùng, không thêm câu hỏi và không ghi đè chỉnh sửa thủ công. Muốn tạo một bản mới, dùng dự án Apps Script mới rồi dán lại mã.

Nếu quá trình tạo lỗi giữa chừng hoặc hết thời gian, link bản nháp đã được ghi vào nhật ký và ID được giữ trong thuộc tính dự án. Lần chạy tiếp theo báo bản chưa hoàn tất thay vì tạo trùng hoặc tiếp tục thêm câu hỏi. Mở bản nháp để kiểm tra; muốn dựng lại từ đầu, chạy mã trong dự án Apps Script mới. Script không tự xóa form cũ hoặc dữ liệu trả lời.

## Kiểm tra trước khi gửi khảo sát

Thử các trường hợp: người chơi chưa dự giải; người chơi đã dự giải; người tổ chức giải; chỉ quản lý sân; vừa chơi vừa quản lý sân; người chưa chơi có dự định; người không thuộc các nhóm trên. Kiểm tra C13 ở cả hai đáp án. Thử chọn 4 đáp án ở một câu giới hạn 3 và kiểm tra hiển thị bảng trên điện thoại.

Mã đã được kiểm tra cú pháp và điều hướng bằng môi trường mô phỏng cục bộ. Việc cấp quyền, tạo form và hiển thị thực tế cần được xác nhận khi chạy trên tài khoản Google của bạn.

## Tài liệu Google

- [Forms Service](https://developers.google.com/apps-script/reference/forms).
- [Tạo form và chọn trạng thái xuất bản](https://developers.google.com/apps-script/reference/forms/form-app).
- [Điều hướng qua PageBreakItem](https://developers.google.com/apps-script/reference/forms/page-break-item).
- [Giới hạn số lựa chọn checkbox](https://developers.google.com/apps-script/reference/forms/checkbox-validation-builder).
