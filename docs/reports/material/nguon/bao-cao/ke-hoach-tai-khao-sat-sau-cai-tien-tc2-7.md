# Hồ sơ tái khảo sát sau cải tiến — TC2.7

Ngày lập: 12/12/2026. Phạm vi lịch sử: các commit trong nhánh hiện tại từ 09/12 đến hết 12/12/2026, giờ Việt Nam. Trạng thái: chuẩn bị thu thập, chưa có kết quả vòng sau trong tài liệu này.

Đây là hướng dẫn cho tối thiểu 15 người thực sự trải nghiệm và tự điền [form sau cải tiến](<../../../../../scripts/google-forms/tao-feedback-sau-cai-tien.gs>). ND01–ND15 là vị trí dự kiến tuyển, không phải danh sách người đã tham gia. Không có đáp án SUS định sẵn; điểm cuối chỉ tính từ phản hồi thật. Người phụ trách thực nghiệm điền tên, ngày và phiên bản triển khai trước khi tổ chức.

## 1. Căn cứ và mốc ban đầu

- Dữ liệu gốc: [Excel trước cải tiến](<Đánh giá trải nghiệm nền tảng cầu lông (Responses).xlsx>), 14 phản hồi từ 03–09/12/2026, đánh số theo thứ tự dòng dữ liệu, không tính dòng tiêu đề.
- Công cụ và phương pháp: [bộ câu hỏi trước cải tiến](<../khao-sat-va-nghien-cuu/bo-cau-hoi-feedback-sau-trai-nghiem.md>), [hướng dẫn tạo form](<../../../../../scripts/google-forms/README.md>).
- Ngưỡng đánh giá: [rubric TC2.7](<../../00-khung-va-rubric/Rubric_Do_An_Mon_Hoc_CNPM_v2.docx.md#tc27-thực-nghiệm-với-người-dùng-thực-tế-và-cải-tiến-theo-phản-hồi--5-điểm>).

| Chỉ số vòng trước | Toàn bộ 14 phiếu | Tạm loại phiếu 10 và 14 để phân tích độ nhạy |
| --- | --- | --- |
| SUS trung bình | 62,14/100 | 62,08/100, n=12 |
| CSAT, chọn 4–5 ở C08 | 13/14 = 92,86% | 12/12 = 100% |
| Hoàn thành độc lập theo C05, tính thô | 67/140 = 47,86% | 62/120 = 51,67% |
| Hoàn thành tính cả hỗ trợ theo C05, tính thô | 128/140 = 91,43% | 108/120 = 90,00% |

Phiếu 10 khai chỉ xem người khác thao tác và chưa có trải nghiệm thuộc nhóm mục tiêu; không đưa vào mẫu đánh giá sau sử dụng. Phiếu 14 chọn đồng thời trực tiếp thao tác và chỉ xem demo: cần xác minh, chưa quyết định tính hợp lệ. Cột n=12 là phân tích tạm thời, chưa chứng minh 12 người riêng biệt hoặc mẫu số tác vụ đúng. Một số phiếu khai nhóm chức năng hạn chế nhưng trả lời cả 10 tác vụ; phải đối chiếu việc giao tác vụ, không tự suy ra đã thực hiện hết. Không sửa dữ liệu gốc để hợp thức hóa tỷ lệ.

Dữ liệu vòng trước không có mã người: không mặc định ND01 ở vòng sau chính là phiếu 1 vòng trước. Chỉ ghép cặp khi có liên kết được xác minh; nếu không, so sánh tổng hợp hai mẫu và công bố khác biệt.

## 2. Phản hồi trước và cải tiến có bằng chứng commit

Commit chứng minh thay đổi trong mã nguồn, chưa chứng minh đã triển khai lên URL khảo sát. Trước phiên phải xác nhận môi trường đang chạy phiên bản chứa các commit cần đánh giá; nếu chưa có, hoãn tác vụ tương ứng. Không dùng commit tài liệu hoặc commit merge như một vòng cải tiến độc lập.

| Phản hồi/nhu cầu trong Excel | Thay đổi có thể tái đánh giá | Commit, ngày | Phạm vi kết luận |
| --- | --- | --- | --- |
| Phiếu 1, 3, 4, 6, 8, 11: đăng ký khó, nhiều bước hoặc yêu cầu PIN sớm | Chuyển thiết lập PIN sang lúc thêm tài khoản ngân hàng đầu tiên; bổ sung xác nhận mật khẩu | `e4c2df48`, 09/12 | Đã thay đổi luồng; chưa suy ra dễ hơn nếu chưa đo |
| Phiếu 2: muốn thấy số dư ví cạnh tên | Số dư ví và lối vào thao tác ví trên thanh tiêu đề | `e4c2df48`, 09/12 | Đo khả năng tìm số dư khi đặt sân |
| Phiếu 9: chủ sân chưa thêm được khoảng giờ đã đặt | Đặt sân hộ người có tài khoản hoặc khách vãng lai; chọn giờ bằng bấm/kéo lịch | `e4c2df48`, 09/12 | Đo đúng quyền chủ sân, phân biệt thanh toán hai loại khách |
| Phiếu 3: form tuyển người chưa hợp lý, cần xác định sân thuận tiện | Làm lại trải nghiệm tuyển người và vòng đời phí; đơn giản nhập địa điểm, chọn booking, bộ lọc và bố cục tìm kèo | `70b52583`, `e5d1d2c0`, 11/12; `24b1ccaa`, 12/12 | Không khẳng định đã nhúng Google Maps theo đề xuất |
| Phiếu 2: quản lý bài viết của mình | Trang Bài viết của tôi, lọc tác giả và lối vào | `9ac2bed4`, 12/12 | Đo tìm lại, sửa/xóa bài của chính người dùng |
| Phiếu 2: muốn đăng video nhóm chơi | Video cho bài viết, tin nhắn và kèo; xem trước, phát/tua; chỉnh viewport chat | `29fdc07e`, 12/12 | Kiểm tra policy và định dạng được hỗ trợ trước phiên |
| Phiếu 3, 5, 12, 13: tìm chức năng, giá/trạng thái hoặc thao tác điện thoại chưa thuận tiện | Bộ lọc lịch đặt và kèo cá nhân; liên kết booking với kèo; cải thiện hộp thoại mời người chơi | `b391e111`, 12/12 | Đo tác vụ cụ thể; chưa kết luận mọi khó khăn đã được khắc phục |

Các thay đổi bổ sung trong kỳ: trả lời/cảm xúc bình luận (`1eda99ab`, 10/12), hồ sơ người dùng Admin (`0713c212`, 10/12). Không xem đây là phản hồi đã được giải quyết trực tiếp nếu chưa có bằng chứng liên hệ. Chưa đủ căn cứ từ các commit nêu trên để xác nhận đã bổ sung loại cầu thi đấu, thông tin thái độ chủ sân hoặc xem hồ sơ từ bảng xếp hạng như phiếu 2 đề xuất.

## 3. Chuẩn bị phiên thực nghiệm

- Tuyển tối thiểu 15 người thuộc nhóm mục tiêu, không chỉ bạn cùng lớp. Ưu tiên mời lại người vòng trước; tuyển thêm vì mẫu cũ chỉ có 14 phiếu và có phiếu không hợp lệ. Vai trò, thiết bị bên dưới là chỉ tiêu dự kiến, thay bằng thông tin thực tế khi xác nhận.
- Ghi người điều phối, ngày/giờ, URL, commit/phiên bản đã triển khai và danh sách cải tiến thực sự có trên môi trường. Không thu tiền thật; dùng sân/tài khoản/số dư thử nghiệm đã chuẩn bị.
- Chốt dữ liệu, giới hạn thời gian và tiêu chí thành công từng tác vụ trước phiên. Cùng tác vụ giữa hai vòng phải giữ điều kiện và cách hỗ trợ tương đương; công bố chênh lệch nếu không giữ được.
- Cho người tham gia đọc đề bài trung lập, không chỉ vị trí nút hoặc gợi ý đánh giá tích cực trước lượt độc lập. Nếu cần hỗ trợ, ghi nội dung và chuyển kết quả sang có hỗ trợ.
- T01–T10 dùng đúng mã trong form. BT01–BT06 là bài đo bổ sung, ghi ở biên bản riêng, không tự gán sang C05 hoặc trộn vào mẫu số tác vụ so sánh vòng trước.
- Không đưa ngưỡng điểm mong muốn vào lời mời hoặc hướng dẫn trả lời SUS. Việc chọn mức cao/thấp phải dựa trên trải nghiệm của người tham gia.

## 4. Danh mục tác vụ và điều kiện thành công

| Mã | Đề bài giao người tham gia | Tiêu chí quan sát thành công |
| --- | --- | --- |
| T01 | Tìm sân phù hợp điều kiện khu vực, ngày và khoảng giờ do điều phối giao; cho biết giá | Tìm đúng sân, khung trống và giá tương ứng |
| T02 | Đặt sân theo dữ liệu được giao, thanh toán bằng số dư thử và tìm xác nhận | Đúng sân/giờ, trạng thái thanh toán và booking trong lịch sử |
| T03 | Tìm một kèo phù hợp và gửi yêu cầu tham gia | Đúng kèo và thấy yêu cầu/trạng thái đã gửi |
| T04 | Tạo kèo theo đề bài, xử lý ứng viên thử nghiệm và chốt danh sách | Đúng dữ liệu và danh sách; giải thích đúng phí/cách thu đang hiển thị |
| T05 | Gửi tin cho tài khoản đối tác rồi tìm lại nội dung đã trao đổi | Người nhận thấy đúng tin; người gửi tìm lại được |
| T06 | Tìm giải thử nghiệm và đăng ký theo kịch bản có điều kiện hợp lệ | Có bản ghi đăng ký đúng giải/hạng mục |
| T07 | Tra cứu lịch, sơ đồ và kết quả của giải đã chuẩn bị | Chỉ đúng trận, thời gian và kết quả được yêu cầu |
| T08 | Tạo giải thử nghiệm, sinh sơ đồ và xếp lịch | Cấu hình đúng và lưu được sơ đồ/lịch hợp lệ |
| T09 | Đổi giá hoặc lịch một sân mình quản lý theo đề bài | Lưu đúng thay đổi và kiểm tra lại được |
| T10 | Tra cứu booking hoặc doanh thu theo khoảng thời gian được giao | Tìm đúng bản ghi/số liệu và điều kiện lọc |
| BT01 | Đăng ký tài khoản mới, xác minh và vào hệ thống | Không bị yêu cầu thiết lập PIN rút tiền khi đăng ký; ghi thời gian/lỗi/hỗ trợ |
| BT02 | Trước lúc đặt sân, tìm và đọc số dư ví; sau đó kiểm tra biến động | Đọc đúng số dư và phân biệt tiền sân với phí kèo nếu có |
| BT03 | Từ lịch của chủ sân, thêm booking cho khách thử nghiệm được chỉ định | Đúng khách/sân/giờ; phân biệt khách tài khoản cần thanh toán với khách vãng lai |
| BT04 | Đăng bài, vào Bài viết của tôi, tìm lại rồi sửa/xóa bài được giao | Đúng bài của mình, thao tác được và thấy kết quả |
| BT05 | Đăng/gửi video thử nghiệm rồi mở và tua video từ tài khoản có quyền | Video hợp lệ gửi/phát được; lỗi hoặc giới hạn được ghi đúng |
| BT06 | Tìm lại booking/kèo cá nhân bằng bộ lọc, rồi mở và kiểm tra thông tin | Đúng bản ghi, bộ lọc và thông tin; ghi khó khăn trên điện thoại nếu có |

## 5. Phân công dự kiến cho 15 người

Mỗi người tự trả lời C01–C11 và S01–S10 sau phiên. Chỉ điền vai trò/kinh nghiệm thật ở C01–C02, thiết bị thực dùng ở C03 và chức năng tự thao tác ở C04. Với C05, mọi T01–T10 ngoài danh sách thực sự được giao phải chọn “Không được giao tác vụ này”. C07/C09/C10 mô tả bằng lời riêng; không sao chép câu trả lời từ tài liệu này.

| Mã dự kiến | Đối tượng/thiết bị dự kiến | Tác vụ giao | Trọng tâm ghi nhận thực tế |
| --- | --- | --- | --- |
| ND01 | Người chơi mới, điện thoại | T01, T02; BT01, BT02 | Các bước đăng ký, xác minh, tìm số dư và đặt sân |
| ND02 | Người chơi mới, máy tính | T01, T03; BT01 | Tự bắt đầu sử dụng và tìm kèo phù hợp |
| ND03 | Người chơi, điện thoại | T01, T02; BT02, BT06 | Giá, xác nhận booking và tìm lịch đã đặt |
| ND04 | Người chơi, máy tính | T02, T03; BT06 | Tìm lại booking và kèo của mình bằng bộ lọc |
| ND05 | Người thường tuyển vãng lai, điện thoại | T03, T04 | Nhập địa điểm, điều kiện tuyển, xử lý yêu cầu |
| ND06 | Người thường tổ chức buổi chơi, máy tính | T04, T05; BT06 | Liên kết lịch sân, phí tham gia và mời người chơi |
| ND07 | Người chơi tham gia kèo, điện thoại | T03, T05 | Hiểu trạng thái yêu cầu, phí và xác nhận thanh toán khi được giao |
| ND08 | Người chơi dùng cộng đồng, máy tính | T05; BT04 | Tìm trang bài viết cá nhân, sửa/xóa đúng bài |
| ND09 | Người chơi dùng cộng đồng, điện thoại | T05; BT04, BT05 | Đăng video, tìm lại bài, thao tác trên màn hình nhỏ |
| ND10 | Người chơi dùng nhắn tin, điện thoại | T05; BT05 | Gửi/xem video và giữ ô nhập khi mở bàn phím |
| ND11 | Người chơi có tham gia giải, điện thoại | T06, T07 | Đăng ký, tìm lịch và kết quả giải; kiểm tra hồi quy |
| ND12 | Người có kinh nghiệm tổ chức giải, máy tính | T06, T07, T08 | Tạo giải, sơ đồ, lịch và tính nhất quán điều hướng |
| ND13 | Người trực tiếp quản lý sân, máy tính | T09, T10; BT03 | Đặt hộ khách có tài khoản; tra cứu đúng booking |
| ND14 | Người trực tiếp quản lý sân, điện thoại | T09, T10; BT03 | Đặt khách vãng lai, chọn giờ và kiểm tra lịch |
| ND15 | Người vừa chơi vừa quản lý sân, máy tính | T01, T02, T10; BT02, BT06 | Phân biệt thao tác theo vai trò, số dư và bộ lọc |

Một người kiêm vai trò vẫn chỉ tính một người. Nếu không tuyển được chủ sân/người tổ chức thật, không gán vai trò đó cho bạn học để tăng số lượng; điều chỉnh kế hoạch và công bố cơ cấu mẫu thực tế. Tác vụ mới hoặc bổ sung cần thống kê riêng khi không có mốc vòng trước tương đương.

## 6. Phiếu quan sát dùng cho từng người

Sao chép bảng này cho mỗi phiên, thêm một dòng cho mỗi tác vụ được giao; không điền thành công mặc định.

| Mã người | Ngày/giờ | Phiên bản/URL | Thiết bị | Mã tác vụ | Kết quả độc lập/có hỗ trợ/thất bại | Thời gian giây | Hỗ trợ cụ thể/lỗi | Người quan sát |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| … | Chưa thu | Chưa xác nhận | Chưa thu | … | Chưa đo | Chưa đo | Chưa thu | Chưa phân công |

Lưu danh sách mã người và đặc điểm thuộc nhóm mục tiêu; thông tin liên hệ hoặc bảng đối chiếu danh tính lưu riêng có hạn chế truy cập. Nếu người tham gia gửi form ẩn danh, chỉ liên kết phản hồi với biên bản bằng phương pháp đã thống nhất và xác minh được; không suy đoán từ điểm hoặc thứ tự dòng.

## 7. Bảng thu điểm SUS thật cho 15 người

Điền giá trị 1–5 nguyên gốc từ S01–S10 của mỗi phiếu hợp lệ. Dấu “—” nghĩa là chưa thu, không phải 0 hoặc 3. Không điền hộ câu thiếu.

| Mã | S01 | S02 | S03 | S04 | S05 | S06 | S07 | S08 | S09 | S10 | SUS /100 | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ND01 | — | — | — | — | — | — | — | — | — | — | — | Chưa thu |
| ND02 | — | — | — | — | — | — | — | — | — | — | — | Chưa thu |
| ND03 | — | — | — | — | — | — | — | — | — | — | — | Chưa thu |
| ND04 | — | — | — | — | — | — | — | — | — | — | — | Chưa thu |
| ND05 | — | — | — | — | — | — | — | — | — | — | — | Chưa thu |
| ND06 | — | — | — | — | — | — | — | — | — | — | — | Chưa thu |
| ND07 | — | — | — | — | — | — | — | — | — | — | — | Chưa thu |
| ND08 | — | — | — | — | — | — | — | — | — | — | — | Chưa thu |
| ND09 | — | — | — | — | — | — | — | — | — | — | — | Chưa thu |
| ND10 | — | — | — | — | — | — | — | — | — | — | — | Chưa thu |
| ND11 | — | — | — | — | — | — | — | — | — | — | — | Chưa thu |
| ND12 | — | — | — | — | — | — | — | — | — | — | — | Chưa thu |
| ND13 | — | — | — | — | — | — | — | — | — | — | — | Chưa thu |
| ND14 | — | — | — | — | — | — | — | — | — | — | — | Chưa thu |
| ND15 | — | — | — | — | — | — | — | — | — | — | — | Chưa thu |

**Cách tính:** SUS từng người = `[(S01−1)+(5−S02)+(S03−1)+(5−S04)+(S05−1)+(5−S06)+(S07−1)+(5−S08)+(S09−1)+(5−S10)] × 2,5`. SUS của vòng là trung bình điểm từng người có đủ 10 câu hợp lệ, không phải phần trăm hài lòng. Câu chẵn có nội dung tiêu cực nên phải đảo điểm; chọn toàn bộ 5 sẽ được 50 điểm.

Nếu nhập bảng trên vào Sheets với mã ở cột A, S01–S10 ở B–K, công thức tại L2 có thể dùng: `=IF(COUNT(B2:K2)=10,((B2-1)+(5-C2)+(D2-1)+(5-E2)+(F2-1)+(5-G2)+(H2-1)+(5-I2)+(J2-1)+(5-K2))*2.5,"")`. Chỉ dùng sau khi kiểm tra 10 giá trị là số nguyên 1–5. Tùy locale của Sheets, dấu phân cách tham số có thể là `;` và số thập phân dùng dấu phẩy. Điểm trung bình dùng `AVERAGE` trên các ô SUS hợp lệ; không điền 0 cho người chưa tham gia.

Không loại phiếu chỉ vì điểm SUS thấp hoặc chọn lặp một mức; xử lý theo bằng chứng về điều kiện tham gia và chất lượng dữ liệu đã quy định. Việc đạt ngưỡng chỉ được xác định sau khi thu và tính đủ phản hồi hợp lệ.

## 8. Bảng so sánh và kiểm tra TC2.7 mức 5

| Điều kiện/chỉ số | Trước cải tiến | Sau cải tiến | Minh chứng cần bổ sung |
| --- | --- | --- | --- |
| Người dùng đúng nhóm mục tiêu | 14 phiếu thô; cần xác minh mẫu hợp lệ | Chưa thu, mục tiêu tuyển ≥15 người | Danh sách mã người, nguồn tuyển, biên bản; tối thiểu 10 người thực đúng nhóm, không chỉ bạn cùng lớp |
| Hoàn thành độc lập | C05 tính thô 47,86%; chưa xác minh mẫu số | Chưa đo | Số lượt đạt/tổng lượt được giao hợp lệ, yêu cầu ≥90% theo chỉ số chính đã chốt |
| Hoàn thành tính cả hỗ trợ | C05 tính thô 91,43% | Chưa đo | Báo cáo bổ sung, tách khỏi chỉ số độc lập |
| SUS trung bình | 62,14/100 toàn mẫu; 62,08/100 ở mẫu tạm n=12 | Chưa đo | Mẫu hợp lệ và điểm từng người; ngưỡng ≥80 |
| CSAT | 92,86% toàn mẫu; 100% ở mẫu tạm n=12 | Chưa đo | Tỷ lệ C08=4–5; không tự quy đổi thành SUS |
| Vòng cải tiến đã triển khai và đo lại | Có phản hồi gốc và commit cải tiến | Chưa có số liệu vòng sau trong hồ sơ này | Phiên bản triển khai, ngày đo lại, bảng so sánh định lượng trước–sau |

Báo cáo chênh lệch SUS bằng điểm, tỷ lệ bằng điểm phần trăm; kèm cỡ mẫu, cơ cấu vai trò, thiết bị, cách xử lý phiếu và khác biệt điều kiện. Không so sánh trực tiếp tỷ lệ tác vụ khi hai vòng có mẫu số/phạm vi khác nhau; cần tách tập tác vụ tương đương hoặc nêu rõ không đủ dữ liệu so sánh.

SUS ≥80 là mục tiêu đánh giá, không phải đầu vào để soạn câu trả lời. Nếu kết quả thật chưa đạt, ghi nhận đúng hạn chế, tiếp tục cải tiến và đo lại; không sửa phản hồi để đủ điểm. Rubric cho phép CSAT/NPS tương đương, nhưng cần có cách diễn giải/ngưỡng thay thế được thống nhất, không dùng CSAT cao để tự tuyên bố SUS đạt.
