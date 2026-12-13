# Kế hoạch 23 — Phân tích và thiết kế lại Tìm kèo cùng các trang liên quan

- Ngày lập: **10/12/2026**, giờ Việt Nam.
- Đợt tiếp theo ngày **12/12/2026**: đã lập [kế hoạch làm đẹp trang Tìm kèo](23_ke-hoach-lam-dep-trang-tim-keo.md) từ ảnh tham khảo. **Chưa triển khai giao diện; trước mắt chờ người dùng kiểm thử logic theo yêu cầu mới nhất.** Các sửa chức năng/local đã hoàn thành được ghi tại §25–§32; hướng làm đẹp tiếp theo tại §33.
- Trạng thái hiện tại: **Đã tinh gọn đăng/tìm người, bỏ phụ thu cố định và kiểm chứng local theo người dùng duyệt 11/12/2026**, nhánh `feat/matchmaking-post-simplification`; phạm vi/kiểm chứng tại §25. Đợt thiết kế lại trước đã hợp nhất vào develop; các ghi nhận commit/di trú/dọn ở phần dưới là lịch sử.
- Giai đoạn 1–3: nghiệp vụ, bản mẫu tiếng Việt và thiết kế kỹ thuật đã được người dùng duyệt. Phần ghi nhận ban đầu “chưa sửa code” bên dưới là lịch sử phân tích, được thay bởi ủy quyền triển khai giai đoạn 4.
- Giao diện mới đã được nối vào ứng dụng: form lịch/khu vực/số tuyển/phí, thẻ buổi chơi, quản lý, bốn nhóm Kèo của tôi và bảng chi phí. Đã chạy kiểm tra tích hợp và rà soát các phát hiện; báo cáo/kịch bản tại [bàn giao local](23_kiem-thu-va-ban-giao.md).
- Mục đích: dùng làm tài liệu làm việc xuyên suốt các lượt trao đổi tiếp theo. Chỉ các quyết định ghi rõ đã xác nhận tại §7 được duyệt về định hướng; các đề xuất còn lại tiếp tục chờ trao đổi.
- Phạm vi hiện tại: **chỉ làm local**, MM-32–MM-42 đã triển khai/kiểm chứng; MM-43 đã bàn giao báo cáo và kịch bản kiểm thử local. Đã áp dụng di trú 0049 và bổ sung 0050 giữ dữ liệu trên dev; đã thực hiện tập dọn local được cho phép tại §24. Chưa đẩy mã.
- Ủy quyền thực hiện tiếp: người dùng xác nhận làm hết kế hoạch **chỉ ở local**, ưu tiên trải nghiệm tìm/đăng bài tìm người chơi. Mỗi giai đoạn hoàn thành phải kiểm tra, tự rà soát, cập nhật tài liệu rồi ghi một bản Git riêng; cuối đợt gửi báo cáo và kịch bản kiểm thử cho người dùng. **Chỉ đẩy nhánh lên GitHub sau khi người dùng kiểm thử và đồng ý rõ ràng.** Không chạy thao tác dọn dữ liệu hiện có chỉ vì được phép phát triển/ghi bản Git.
- Nguyên tắc người dùng yêu cầu: có vướng mắc logic hoặc cần quyết định mới thì nêu phương án và đề xuất để người dùng chọn; **không tự ý quyết định, không coi im lặng là đồng ý**.
- Cách bàn giao lên máy chủ được người dùng làm rõ: mã lên GitHub rồi triển khai qua quy trình tự động của dự án. **Không trực tiếp truy cập/thao tác máy chủ.** Đã đọc `.github/workflows/ci.yml`: yêu cầu hợp nhất chỉ kiểm tra; cập nhật `main` hoặc chạy tay trên `main` sẽ triển khai sau khi kiểm tra hai phía đạt, gửi gói và gọi `/srv/smashpro/deploy.sh`. Theo hướng dẫn CD hiện có, tệp này sao lưu rồi chạy nâng cấp cấu trúc bằng `node dist/db/migrate.js`, chuyển phiên bản và khởi động lại; chưa truy cập để xác minh tệp thực tế trên máy chủ. Không mặc định yêu cầu người dùng chạy lại bước đã tự động. Trợ lý chuẩn bị tệp nâng cấp/công cụ và gửi lệnh cho phần cần chạy thủ công, đặc biệt dọn kèo cũ; không gắn công cụ dọn vào quy trình tự động. Việc ghi bản Git/đẩy mã vẫn theo yêu cầu riêng.
- Phân tích mới từ bài tuyển người thực tế tại **§12**: đã chọn bỏ bước chọn loại kèo bắt buộc, tuyển theo số người cần thêm (C14); một mức giá chung theo C33, với phụ thu tối đa tùy chọn, giữ cách chia thực tế cuối buổi (C15–C16). Thu tiền/quyền tham gia được làm rõ bởi C17–C23; C25 đã bỏ điều kiện số người tối thiểu để chốt; tuyển bù và thiết kế dữ liệu vẫn còn phần chưa duyệt.
- Làm rõ hai tình huống tại **§12.7**: tạo bài từ booking đã có và tìm người trước rồi lập bảng chia chi phí thực tế sau buổi chơi, kể cả sân ngoài hệ thống. Đây là yêu cầu đang phân tích; không tự coi là duyệt thay thế luồng chia tiền booking/trừ ví hiện tại.
- Yêu cầu tại **§12.8 / C17–C23**: thu từng người, thất bại báo cả chủ/người chơi, có thể trả trực tiếp để chủ xác nhận. Người chưa trả giữ suất và chủ quyết định loại/tuyển bù; tiền ví giữ đến sau buổi, không chuyển cho chủ ngay; xác nhận đã trả trực tiếp cũng khóa tự rút. Split Bill thu trước là tùy chọn, không coi khoản ước tính là phí cuối cùng.

**Cách đọc sau review:** §7 là bảng quyết định đã xác nhận; §13 tổng hợp hướng hiện hành và các câu hỏi còn mở. §3–§4 và phần kiểm tra code trong §11–§12 mô tả hiện trạng/chứng cứ, không phải mọi quy tắc đích. Các phương án cũ đã được chọn hoặc thay thế được ghi rõ; không dùng chúng để phủ định C18–C23. Các phần phân tích lịch sử giữ nguyên để đối chiếu; phần nghiệp vụ và thiết kế đã được người dùng duyệt tại §19.4. Triển khai theo Brief/PRD/Tech Design và ủy quyền local ghi ở đầu tài liệu.

## 1. Cơ sở và giới hạn phân tích

> Đợt tinh gọn tiếp theo được duyệt ngày 11/12/2026 ở §25; mục này và các phần cũ giữ vai trò phân tích lịch sử.

Đã đọc tài liệu nghiệp vụ và mã nguồn, xem giao diện bằng hai tài khoản Player có dữ liệu hiện hữu, gồm vai trò chủ kèo và thành viên. Đợt rà soát tập trung có **23 lượt xem trang/hộp thoại**, ở desktop 1280 px và điện thoại 390 px; không ghi nhận tràn ngang toàn trang trong các lượt đó.

Đã xem danh sách, bộ lọc, form tạo kèo đơn/đôi/giao lưu, hoạt động cá nhân, quản lý kèo, tab yêu cầu tham gia, bảng mời người chơi, form sửa kèo, danh sách trận và chi tiết trận. Không gửi lời mời, duyệt/loại thành viên, chốt/hủy/rút kèo hoặc thực hiện giao dịch tài chính để kiểm chứng nghiệp vụ ghi dữ liệu. Các nhận xét về những thao tác này dựa trên code và tài liệu, không phải kết quả kiểm thử đầu cuối.

Chưa có trận do tài khoản kiểm tra làm chủ đang ở trạng thái chờ đặt sân; trang đặt sân chia tiền được phân tích qua mã nguồn. Số ID, số lượng và trạng thái dữ liệu demo bên dưới là ví dụ tại thời điểm rà soát, không phải fixture cố định cho nghiệm thu.

Tài liệu tham chiếu:

- [Project Brief](../../PROJECT-BRIEF.md): phạm vi và các quyết định nghiệp vụ.
- [Quy tắc nghiệp vụ và cấu hình](../business-rules-config-matrix.md).
- [Kiến trúc frontend và DS01](../architecture/frontend.md).
- [Matchmaking PRD](../features/matchmaking/matchmaking/prd.md): đọc cả các bổ sung đã được xác nhận, đặc biệt mục chốt kèo ngày 08/11 và Split Bill ngày 20/11; không dùng riêng luồng invitation-only lịch sử.
- [Matchmaking Tech Design](../features/matchmaking/matchmaking/tech-design.md).
- [Kế hoạch tách Cộng đồng và Tìm đối thủ](17_tach-cong-dong-va-tim-doi-thu.md).
- [Booking PRD](../features/booking/player-booking/prd.md), [Messaging PRD](../features/messaging/prd.md).

Kế hoạch này không thay thế các nguồn nghiệp vụ trên. Khi có thay đổi được duyệt về hành vi/API/schema, cần cập nhật đúng tài liệu sở hữu trong đợt triển khai tương ứng.

## 2. Mục tiêu trải nghiệm

Người tìm kèo cần trả lời nhanh: chơi ở đâu, lúc nào, hợp trình độ không, còn bao nhiêu chỗ, chi phí thế nào, và mình đã có chỗ hay mới gửi yêu cầu.

Chủ kèo cần biết: còn thiếu bao nhiêu người, có yêu cầu nào cần xử lý, khi nào được chốt, sân đã sẵn sàng chưa, và bước tiếp theo là gì.

Thành viên đã được nhận cần một nơi theo dõi lịch, sân, người chơi, chi phí và chat, thay vì tự phân biệt nhiều trang có tên gần giống nhau.

Ba tầng hiện có cần được trình bày rõ:

1. **Bài tìm kèo:** nội dung công khai để tìm người, có tiêu đề/mô tả/ảnh.
2. **Kèo tuyển người:** quản lý chỗ, yêu cầu, lời mời và thao tác chốt danh sách.
3. **Trận đã hình thành:** theo dõi sân, lịch, đội hình và chi phí sau khi chốt.

Gửi yêu cầu hoặc gửi lời mời chưa giữ chỗ. Được duyệt/chấp nhận giữ chỗ, nhưng chủ kèo vẫn cần chủ động chốt. Với thiết kế thu phí mới, cần thể hiện riêng **đã được nhận / đã chốt danh sách / đã thanh toán**, vì C18 cho phép một số người trả thành công còn người khác chưa trả. Theo C21, người đã được nhận nhưng chưa trả vẫn giữ suất sau chốt, chủ quyết định loại và có tuyển bù không; không tự loại do thất bại thanh toán. Thanh toán sân là khoản riêng.

## 3. Bản đồ trang hiện tại

| Trang/thành phần | Chức năng và điểm vào |
|---|---|
| `/matchmaking` | Khám phá, lọc và xem kèo; vào hoạt động cá nhân; mở form đăng kèo |
| Form `PostComposer` | Tạo bài tìm kèo, tạo chưa công khai hoặc công khai; sửa nội dung bài |
| `/posts/:postId` với bài `MATCH_FINDING` | Xem thông tin buổi chơi; xin tham gia; hành động theo quan hệ với kèo |
| `/matchmaking/activity` | Kèo tham gia, yêu cầu đã gửi, lời mời nhận được |
| `/matchmaking/activity?section=created` | Kèo đã tạo và lời mời đã gửi |
| `/matchmaking/requests/:requestId` | Quản lý người chơi, duyệt yêu cầu, mời, sửa và chốt kèo |
| `/matchmaking/matches` | Danh sách trận đã hình thành và điểm vào đánh giá hiện hữu |
| `/matchmaking/matches/:matchId` | Chi tiết trận, sân, đội hình, chi phí và thao tác theo trạng thái |
| `/matchmaking/matches/:matchId/book` | Chủ kèo chọn sân đúng lịch, xem chia tiền và xác nhận |
| Trang liên quan | Hồ sơ người chơi, nhóm chat, booking, ví và thông báo — chỉ xét các điểm giao với luồng tìm kèo |

Đã chốt gom các điểm vào cá nhân thành một khu **Kèo của tôi**, gồm Cần xử lý, Đang tuyển, Sắp chơi và Lịch sử; giữ các đường dẫn cũ tương thích (§7, C2). Chưa chốt URL chính, cấu trúc route/redirect, ánh xạ trạng thái hoặc cách phân chia vai trò trong từng phần. Bảng trên vẫn mô tả hiện trạng để đối chiếu trước/sau.

## 4. Phân tích từng màn và hướng đề xuất

### 4.1. Danh sách Tìm đối thủ

**Hiện có:** lọc tỉnh/thành, phường/xã, trình độ, ngày, khoảng giờ, loại kèo, còn chỗ và bao gồm kèo đã kết thúc; sắp xếp sắp diễn ra/mới đăng; bộ lọc lưu trên URL; 10 kèo mỗi trang. Mặc định chỉ kèo còn chỗ. Khu vực/trình độ tự áp dụng; ngày giờ và bộ lọc khác có bước áp dụng. Thẻ có lịch, sân, trình độ, số chỗ, ghi chú chi phí và tác giả; không có reaction/bình luận.

**Vấn đề:**

- Ở 390 × 844 px, bộ lọc và các thanh công cụ chiếm gần hết vùng nhìn đầu; chưa thấy thẻ kèo đầu tiên.
- Thẻ desktop khá cao, khó quét nhiều lựa chọn cùng lúc.
- Hai vị trí “Xóa bộ lọc” bị lặp. Cách tự lọc và bấm áp dụng đang dùng song song.
- Chưa tìm theo tiêu đề/tên sân. Đây là khả năng bổ sung cần chốt, không mặc định nằm trong đợt UI.

**Đề xuất để thảo luận:** mobile dùng tóm tắt bộ lọc và một nút mở sheet; desktop giữ thanh lọc gọn. Thẻ ưu tiên lịch, địa điểm, trình độ, chỗ còn lại; tác giả và mô tả là thông tin phụ. Chỉ giữ một vị trí xóa bộ lọc chính. Chưa tự đổi cơ chế lấy dữ liệu, sort, pagination hoặc điều kiện lọc.

### 4.2. Tạo và sửa kèo

**Hiện có:** tiêu đề, nội dung, tối đa 4 ảnh; Đơn/Đôi/Giao lưu; lịch, khoảng trình độ, ghi chú chi phí, sân khai báo tùy chọn. Giao lưu có sức chứa, mức tối thiểu, thời lượng và người đi cùng không tài khoản. Có xem trước, tạo chưa công khai và công khai. Sửa nội dung bài và sửa thông tin tuyển người nằm ở hai form khác nhau.

**Vấn đề:**

- Nội dung/ảnh đứng trước thông tin tổ chức buổi chơi; vùng nhập dài đẩy lịch và điều kiện xuống dưới.
- Form nhiều trường, nút hoàn tất nằm cuối vùng cuộn. Cần xem lại cách dùng trên điện thoại.
- Chưa khai báo sân thì cũng chưa có trường riêng cho khu vực mong muốn chơi. Đã chốt bổ sung tỉnh/thành bắt buộc, phường/xã tùy chọn cho trường hợp này (§7, C3); thiết kế dữ liệu/API còn cần phân tích.
- Đơn/đôi chỉ giải thích thời lượng do hệ thống xác định, chưa cho biết ngay thời lượng thực tế.
- “Đăng lên bảng tin”, “Chỉnh sửa kèo” và “Sửa thông tin kèo” chưa làm rõ đích đến hoặc nhóm dữ liệu được sửa.

**Hướng đã chốt về form:** một form chia nhóm, không dùng wizard (C5). Đưa lịch, khu vực và số người lên trước; nút hoàn tất dễ tiếp cận nhưng không che trường nhập/bàn phím. Thứ tự chi tiết trước đây mới là đề xuất, chưa phải quyết định giữ bộ chọn loại kèo. Phân tích mới tại §12 đề xuất Lịch → Khu vực (bắt buộc tỉnh)/sân chi tiết (tùy chọn) → Trình độ/số người cần tuyển → Phí tham gia → Nội dung thêm/ảnh; đã chọn bỏ loại kèo bắt buộc, tuyển thêm N người (C14), chủ tự chốt không buộc số người tối thiểu (C25). Cách lưu dữ liệu và quyền sửa phí còn phải thiết kế. Phân biệt rõ sửa nội dung và sửa lịch/điều kiện. Giữ validation và việc khóa trường theo nghiệp vụ hiện hành, trừ thay đổi được duyệt riêng.

**Bổ sung đã chốt:** người tạo được gom người trước và thêm sân sau, nhưng kèo chưa có sân vẫn cần chọn tỉnh/thành để thể hiện địa bàn muốn chơi; không bắt buộc phường/xã. C36 đã khóa tỉnh từ lần nhận đầu; cách lưu/kế thừa khu vực và chuyển đổi dữ liệu cũ còn phải thiết kế. C38 không bắt khai sân chi tiết. Không tự suy ra địa điểm hay thêm giá trị mặc định cho dữ liệu thiếu.

**Phần phí theo C15–C19/C33–C35:** một mức giá chung hoặc chia thực tế, hình thức thu ví/trực tiếp, phụ thu có điều kiện; công cụ Split Bill tính khoản thu trước chỉ mở khi chủ chọn dùng. Không đưa mọi trường tính chi phí vào form mặc định. Chi tiết số người chia, công thức và lúc mở công cụ vẫn cần thiết kế (§13).

### 4.3. Chi tiết bài tìm kèo

**Hiện có:** desktop có thông tin/thành viên bên trái và khối hành động bên phải; người xem có thể xin tham gia, xem yêu cầu hoặc trả lời lời mời theo quyền. Sân khai báo có chú thích chưa xác minh. Mobile đưa khối hành động lên trước phần thông tin.

**Vấn đề:**

- Từ Tìm đối thủ mở `/posts/:id` thì tab Cộng đồng sáng lên.
- Mobile thấy “Xin tham gia” trước khi đọc đầy đủ lịch, địa điểm, trình độ, chi phí.
- Số chỗ trên thẻ tính cả chủ kèo, còn danh sách công khai chỉ liệt kê người được nhận thêm; ví dụ thẻ có 1/2 chỗ nhưng chi tiết ghi “Đã xác nhận 0”. Cần diễn đạt rõ cách đếm.
- Trang chi tiết làm mới khi quay lại tab hoặc có thao tác; không cập nhật định kỳ như trang trận. Chưa kiểm thử đồng thời nhiều người trong đợt này.

**Đề xuất để thảo luận:** đầu trang là tóm tắt buổi chơi, tình trạng tham gia của tôi và hành động phù hợp. Mobile đọc được thông tin quyết định trước CTA. Trình bày riêng “tổng chỗ đã có”, “người có tài khoản” và “người đi cùng” khi cần. Giữ nhận diện Tìm đối thủ khi xem bài tìm kèo mà không ảnh hưởng bài Social thường.

### 4.4. Hoạt động của tôi

**Hiện có:** hai nhóm Kèo tham gia/Kèo đã tạo; lời mời, yêu cầu đã gửi, danh sách kèo và liên kết Các trận của tôi. Một số danh sách cập nhật định kỳ khoảng 5 giây khi trang hiển thị.

**Vấn đề:**

- Việc cần xử lý, kèo sắp chơi và lịch sử đang xếp trong cùng luồng dài, mỗi phần có phân trang riêng.
- Thẻ dùng tên chủ kèo và lịch thay cho tiêu đề bài; khó nhận ra kèo quen thuộc.
- Kèo đã chốt vẫn có câu “Còn thiếu 0 người để tạo trận”. Trạng thái “Đã ghép trận” ở đây khác nhãn “Đã chốt kèo” ở chi tiết.
- Người dùng phải phân biệt thêm danh sách kèo và danh sách trận; đã chọn hợp nhất điểm vào thành Kèo của tôi (§7, C2), còn cần chốt cách phân nhóm.

**Đề xuất để thảo luận:** ưu tiên Cần xử lý → Sắp chơi → Lịch sử; giữ phân biệt vai trò chủ kèo/thành viên. Tiêu đề kèo là nhận diện chính nếu API có dữ liệu. Tóm tắt yêu cầu/lời mời đang chờ, không để toàn bộ lịch sử lấn át công việc hiện tại. Mọi thay đổi nhóm/lọc/sort hoặc API phải được chốt riêng.

**Cấu trúc đã chốt:** một khu Kèo của tôi với bốn phần **Cần xử lý / Đang tuyển / Sắp chơi / Lịch sử**. Cần xử lý là danh sách nhắc việc nên kèo có thể đồng thời nằm ở phần tiến trình tương ứng (C6). Đang tuyển gồm kèo đang mở; Sắp chơi gồm đã chốt/chờ sân/đã xác nhận/đang chơi, với nhãn Đang chơi rõ ràng; Lịch sử gồm kết thúc/hủy/hết hạn. Trình bày bằng tab hay bố cục khác, danh mục việc cần xử lý cụ thể, chống trùng kèo/trận trong cùng phần, sort/pagination và đường dẫn mới vẫn cần thiết kế.

### 4.5. Quản lý kèo, duyệt và mời người chơi

**Hiện có:** ba tab Đã xác nhận/Yêu cầu tham gia/Lời mời đã gửi; duyệt hoặc từ chối; tìm người theo tên, xem hồ sơ, hiện cả người ngoài khoảng trình độ và gửi lời mời. Chủ kèo chốt khi đủ điều kiện, sửa thông tin, thêm sân, hủy kèo, tạo/mở nhóm chat. Giờ bắt đầu, loại kèo và sức chứa bị khóa từ lần đầu có thành viên xác nhận, kể cả sau khi người đó rút.

**Vấn đề:**

- Tóm tắt lịch, tiến độ chỗ và nút chốt nằm sau danh sách thành viên; nhóm đông sẽ phải cuộn nhiều.
- Cần phân biệt rõ đủ người, đủ tối thiểu và đã chốt; lời mời đang chờ không được tính là giữ chỗ.
- Nút loại/rút chưa phản ánh đầy đủ lịch sử thanh toán booking; có thể chỉ biết bị chặn sau khi gửi thao tác.
- Theo code, tìm ứng viên chưa loại phản hồi cũ và chưa có trạng thái đang gửi để khóa từng nút mời; đây là rủi ro cần tái hiện, chưa kết luận lỗi đã xảy ra.
- Danh sách lời mời trong chi tiết lấy tối đa 50 lời mời đang chờ của tài khoản rồi lọc theo kèo. Cần kiểm tra trường hợp nhiều lời mời trước khi kết luận đầy đủ/rỗng.

**Đề xuất để thảo luận:** tóm tắt kèo và bước tiếp theo ở đầu; người chơi/yêu cầu/lời mời phía dưới. Giữ ba tab nhưng làm rõ badge chờ xử lý. Giải thích trực tiếp vì sao chưa chốt hoặc không được rút/loại. Bảo vệ response cũ, chống gửi lặp và đổi cách tải lời mời là thay đổi logic, chưa được duyệt triển khai.

### 4.6. Danh sách trận và chi tiết trận

**Hiện có:** trạng thái, lịch, sân, đội hình hoặc danh sách nhóm, người thanh toán, chia tiền và booking. Chủ kèo có thể chọn sân hoặc liên kết booking phù hợp khi chờ sân. Có rời trận và điểm vào đánh giá sau trận.

**Vấn đề đã đối chiếu dữ liệu thật:**

- Trận **#76** trả `externalCourt` có tên/địa chỉ, nhưng UI chỉ xét `court`/`facility` nên báo “Chưa có sân”. Phần đầu lại nói sân và lịch đã được xác nhận.
- Cùng trận hiện **5/4 người**: API dùng `requiredPlayers` là mức tối thiểu của GROUP, UI hiển thị như sức chứa tối đa. Không được tự kết luận đây là vượt số chỗ.
- Thông điệp “chỉ có thể rời trước giờ bắt đầu” thiếu điều kiện thanh toán; thao tác rút/loại cần phản ánh đúng quyền hiện tại. Chưa thử rút khỏi trận đã trả tiền để tránh thay đổi dữ liệu.
- Khi chưa có dữ liệu booking/chia tiền, phần chi phí vẫn khẳng định chủ kèo thanh toán toàn bộ; cần phân biệt chưa có thông tin với phương thức thanh toán đã xác định.
- Đánh giá sau trận vẫn hiện, trong khi Brief ghi hoãn khỏi MVP. Đã chọn ẩn chức năng gửi đánh giá mới và giữ lịch sử trong hồ sơ (§7, C4); chưa triển khai, không xóa dữ liệu lịch sử.

**Đề xuất để thảo luận:** dùng tóm tắt lịch–sân–thành viên–chi phí nhất quán với kèo gốc; phân biệt sân khai báo và booking hệ thống. Với GROUP, hiển thị số người hiện có và mức tối thiểu riêng; chỉ dùng dạng x/y chỗ khi có sức chứa đúng. Hành động chính theo trạng thái và quyền; thông điệp phải phân biệt rút thành viên với chủ kèo hủy toàn bộ.

### 4.7. Chọn sân và chia tiền

**Theo mã hiện tại:** chỉ chủ kèo đủ điều kiện được đặt sân; ngày/giờ/thời lượng lấy từ kèo và không đổi tại đây. Tìm sân đúng khung giờ, xem trước tổng tiền/phần chia; liệt kê người thiếu ví; nhắc nạp, kiểm tra lại rồi xác nhận. Trận chờ sân còn có lựa chọn liên kết booking đã thanh toán.

**Điểm cần phân tích tiếp:**

- Phân biệt “Đặt sân và chia tiền” với “Liên kết booking đã thanh toán”, tránh tạo kỳ vọng cả hai đều trừ ví thành viên.
- Giải thích trước xác nhận về người bị trừ ví, số tiền, điều kiện khóa rút/loại và cách xử lý thất bại.
- Kiểm tra dialog bằng bàn phím, focus, Escape, nội dung dài và mobile; phần xác nhận chia tiền hiện dùng khung dialog tự dựng.
- Trở lại từ ví phải giữ đủ ngữ cảnh để tiếp tục; chưa giả định đã có cơ chế này.

Không thay quy tắc tài chính chỉ vì đổi bố cục. Đối với **booking hiện có**, giao dịch chia tiền sân vẫn nguyên tử theo code/tài liệu cho tới khi có quyết định thay thế. Đối với **thu phí tham gia mới**, C18 đã chọn thành công/thất bại riêng từng người; không áp dụng nhầm quy tắc booking “thiếu một người thì không thu ai”. Quyết định giữ hay thay luồng chia booking trước buổi vẫn mở (§13.3).

## 5. Danh mục ưu tiên và ranh giới thay đổi

| Mã | Vấn đề | Mức ưu tiên đề xuất | Phân loại/phạm vi cần chốt |
|---|---|---|---|
| MK-01 | Sân khai báo bị hiện thành chưa có sân | Cao | Mapping/trình bày dữ liệu hiện có |
| MK-02 | GROUP hiển thị 5/4 người | Cao | Diễn đạt mức tối thiểu và sức chứa; xem dữ liệu API đủ chưa |
| MK-03 | Quyền và thông điệp rút/loại chưa phản ánh thanh toán | Cao | Đồng bộ UI với nghiệp vụ; có thể cần dữ liệu khả năng thao tác từ API |
| MK-04 | Tab Cộng đồng sáng khi xem bài tìm kèo | Vừa | Nhận diện điều hướng theo loại bài, giữ bài Social thường |
| MK-05 | Bộ lọc mobile che kết quả đầu | Vừa | Bố cục/responsive |
| MK-06 | Form dài, thông tin quan trọng xuống dưới | Vừa | Đã chọn một form chia nhóm, không dùng wizard; bố cục chi tiết còn thiết kế |
| MK-07 | Hoạt động cá nhân khó phân biệt việc cần làm/lịch sử | Vừa | Đã chốt khu Kèo của tôi; grouping/filter/API chi tiết còn phải chốt |
| MK-08 | Thuật ngữ, đếm chỗ và thông điệp không đồng nhất | Vừa | Nội dung/trình bày; không đổi trạng thái nghiệp vụ |
| MK-09 | Kèo chưa có sân thiếu khu vực mong muốn | Đã chốt hướng bổ sung | Tỉnh/thành bắt buộc, phường/xã tùy chọn; PRD/API/schema và dữ liệu cũ còn cần thiết kế |
| MK-10 | Tìm ứng viên/lời mời/cập nhật nhiều người | Cần tái hiện | Logic dữ liệu; không lẫn vào thay giao diện |
| MK-11 | Đánh giá sau trận còn trong UI | Đã chốt hướng xử lý | Ẩn gửi mới, giữ lịch sử trong hồ sơ; không đổi điểm phong độ giải đấu |
| MK-12 | Mô hình tuyển thêm N người và giá có cấu trúc | Đã chốt hướng C14–C16 | Thay đổi nghiệp vụ/API/dữ liệu, không chỉ bố cục; điều kiện chốt/mô hình trận còn mở |
| MK-13 | Thu phí qua ví từng người và xác nhận thu trực tiếp | Đã chốt hướng C17–C18 | Chức năng mới; tách thu phí tham gia khỏi trả tiền booking, tránh thu trùng/retry trừ hai lần |
| MK-14 | Split Bill thu trước tùy chọn và quyết toán thực tế | Đã chốt hướng C19 | Không bắt buộc booking hoặc thu trước; chưa chọn công thức, tập người chia và xử lý chênh lệch |
| MK-15 | Rút/hủy/hoàn theo khoản đã trả | Đã chốt hướng C20 | Khóa tự rút sau trả ví; chủ hủy hoàn đủ phí tham gia; chi tiết thu trực tiếp/đích tiền còn mở |

Đã chốt phạm vi làm lại UI/sửa lỗi và các hướng sản phẩm ghi rõ tại §7, gồm C14–C20 bổ sung sau. Bảng này chưa phải thiết kế kỹ thuật hoặc task sẵn sàng triển khai; phần phí là nghiệp vụ mới cần thiết kế, không phải chỉ sửa lỗi cũ. Tìm theo tên, đổi cơ chế cập nhật và các rủi ro MK-10 chưa được duyệt bổ sung. Wizard không thuộc hướng đã chọn.

## 6. Nguyên tắc cho thiết kế tiếp theo

- Theo DS01 và các primitive/shared component hiện có; chưa đề xuất thư viện mới.
- Dữ liệu thật; không thêm số liệu, bản đồ, khoảng cách, điểm phù hợp hoặc chi phí tính sẵn khi hệ thống chưa có nguồn dữ liệu.
- Mỗi màn nêu rõ trạng thái hiện tại, việc cần làm tiếp và một hành động chính phù hợp vai trò.
- Desktop tận dụng chiều ngang; mobile ưu tiên thấy kèo/thông tin quyết định sớm, CTA không che bởi tab dưới, chat hoặc bàn phím.
- Có loading, rỗng, lỗi, hết hạn, đủ người/chưa chốt và dữ liệu thay đổi trong lúc thao tác.
- Quyền truy cập và giao dịch do backend kiểm soát; ẩn/khóa nút frontend không thay thế kiểm tra backend.
- Không đổi service/API, retry/cache/polling/realtime, validation, sort, pagination, quyền hoặc nghiệp vụ chỉ vì đang dựng lại giao diện. Các quyết định sản phẩm tại §7, kể cả C14–C20, không tự duyệt mọi phương án kỹ thuật; tác động và lựa chọn còn thiếu phải được ghi rõ, trình người dùng chốt.
- Không seed/reset DB dev để làm đẹp hoặc kiểm tra UI; artifact thử nghiệm đặt ngoài Git.

## 7. Quyết định đã xác nhận và các điểm còn mở

### 7.1. Các lựa chọn đã chốt — 10/12/2026

Các quyết định dưới đây được tích lũy qua nhiều vòng trao đổi. Các nhãn 1A/2A/3A chỉ có nghĩa trong đúng vòng được ghi, không coi lần chọn mới là thay thế toàn bộ lần cũ. Yêu cầu **chưa sửa code** tiếp tục áp dụng.

| Mã | Chủ đề | Quyết định đã xác nhận | Giới hạn |
|---|---|---|---|
| C1 — 1A | Phạm vi | Làm lại giao diện và sửa lỗi đã xác định; chức năng mới bàn riêng | C2–C4 là các mục được chốt riêng; không mở rộng sang tính năng khác. Mọi thay đổi logic vẫn phải được trình cụ thể trước khi sửa |
| C2 — 2A | Khu cá nhân | Gom thành **Kèo của tôi**, gồm Cần xử lý, Đang tuyển, Sắp chơi và Lịch sử; giữ đường dẫn cũ tương thích | Chưa chốt URL chính, grouping, điều kiện trạng thái, sort/pagination hoặc route/redirect |
| C3 — 3A | Kèo chưa có sân | **Bắt buộc tỉnh/thành, phường/xã tùy chọn**; cho phép thêm sân sau | Đây là bổ sung chức năng đã được chọn riêng dù C1 chưa mở rộng tính năng chung. Chưa duyệt schema/API, xử lý dữ liệu cũ hoặc đồng bộ khu vực với sân |
| C4 — 4A | Đánh giá sau trận | **Ẩn chức năng gửi đánh giá mới; giữ lịch sử để xem trong hồ sơ** | Chỉ nói về người chơi chấm kỹ năng/thái độ sau trận giao lưu; không xóa dữ liệu, không đổi điểm phong độ/nâng trình qua giải đấu |
| C5 — vòng hỏi tiếp, 1A | Form tạo kèo | **Một form chia nhóm**, đưa lịch/khu vực/số người lên trước; nút hoàn tất dễ tiếp cận | Không dùng wizard; chưa chốt bố cục chi tiết |
| C6 — vòng hỏi tiếp, 2A | Phân nhóm Kèo của tôi | Cần xử lý là danh sách nhắc việc, được trùng kèo với phần tiến trình; Đang tuyển = kèo mở; Sắp chơi = đã chốt/chờ sân/đã xác nhận/đang chơi; Lịch sử = kết thúc/hủy/hết hạn | Đang diễn ra có nhãn Đang chơi. Chưa chốt danh mục nhắc việc cụ thể, chống trùng kèo/trận trong một phần hoặc URL/sort/pagination |
| C7 — yêu cầu bảo toàn server | Dữ liệu đã deploy | Người dùng xác nhận server có dữ liệu user và Social cần giữ | Không reset toàn bộ DB server, không chạy seed tạo lại tài khoản/Social. Chưa có quyền xóa dữ liệu module khác; cách xử lý từng loại bài và dữ liệu liên quan cần kiểm kê |
| C8 — dev xử lý như server | Quy trình nâng cấp | **Dev cũng giữ dữ liệu và áp dụng cùng migration/công cụ chuyển đổi dự kiến cho server, để người dùng xem xét trước** | Thay thế phương án dev reset còn server migration. Không reset/seed lại DB dev đang dùng; DB test tự động cô lập không phải bản dev dùng để người dùng duyệt |
| C9 — làm rõ Social cần giữ | Nội dung Cộng đồng | Người dùng muốn giữ Social ở trang Cộng đồng, không cần giữ bài tìm kèo | Bài `MATCH_FINDING` có thể đưa vào phương án dọn có chọn lọc; chưa cho phép thực thi xóa hoặc tự xóa booking/tiền/chat/giải liên quan. Trang Cộng đồng có cả tab kết quả giải, cần nêu rõ phụ thuộc khi chốt phạm vi |
| C10 — xác định bằng ảnh `/feed` | Bảo vệ trang Cộng đồng | Người dùng chỉ rõ trang Cộng đồng trong ảnh: **không đụng giao diện hoặc dữ liệu trang này**; phần tìm kèo được phép thao tác trong phạm vi đang thiết kế | Giữ bài chia sẻ/kết quả giải, tác giả, ảnh/file, comment/reaction, trạng thái và quyền xem. Không đổi component dùng chung nếu làm thay đổi trang này mà chưa hỏi. Đây là ranh giới phạm vi, không hủy yêu cầu chưa sửa code hoặc cho phép xóa tài chính/chat/giải |
| C11 — hướng đơn giản seed | Tìm kèo | Người dùng đổi hướng từ seed ít kèo sang **không cần seed Tìm kèo**; dùng tài khoản tạo kèo qua giao diện sau khi sửa code | Không tạo lại kèo mẫu mặc định hoặc giữ luồng horizon matchmaking để lấp danh sách. Chưa sửa seed, chưa dọn kèo hiện hữu |
| C12 — phạm vi giữ khi đơn giản seed | User, sân, Cộng đồng, giải đấu | Giữ tài khoản, sân/cơ sở và bài chia sẻ Cộng đồng hiện có; **phần giải đấu không đụng vào** | Bảo toàn dữ liệu/phần giải đấu, gồm các phụ thuộc trận/đội/phí/phong độ/thành tích/bài kết quả. Seed tối giản cho các module khác mới là hướng phân tích, không cho phép xóa các module còn lại hoặc reset DB |
| C13 — cách dọn dữ liệu hiện hữu | Công cụ và vận hành | Chốt hướng **script dọn riêng**, kiểm tra trên dev trước; đưa lên cùng backend rồi chạy trên server qua SSH, dùng kết nối DB của chính môi trường đó; xem trước và thực hiện là hai bước riêng | Không gộp dọn test vào migration tự chạy khi deploy, không reset DB hoặc seed lại kèo. Người dùng hiện chỉ yêu cầu cập nhật doc; chưa viết/chạy script, chưa truy cập server hoặc duyệt cách xử lý booking/ví/chat/Rating còn mở |
| C14 — §12 câu 1A | Mô hình tạo bài | **Tuyển thêm N người cho buổi chơi, bỏ chọn Đơn/Đôi/Giao lưu bắt buộc** | Chốt hướng sản phẩm; C25 đã cho chủ tự chốt không buộc số người; cách lưu loại kèo, xử lý nhóm có sẵn, tạo trận và migration chưa thiết kế. Không tự đổi backend thành GROUP |
| C15 — §12 câu 2A, điều chỉnh bởi C33 | Giá công bố | **Giá cơ bản theo người/buổi**, có phụ thu tối đa tùy chọn kèm điều kiện. Ban đầu chọn chung/nam–nữ, sau đó **C33 bỏ nam–nữ, chỉ còn một mức chung** | Không bắt min–max hoặc mặc định phụ thu 5.000đ; C32 khóa giá/cách thu bài từ lần nhận đầu. Không thêm giới tính hồ sơ để áp giá |
| C16 — chọn theo đề xuất tại §12.6 | Chưa biết số tiền khi đăng | Giữ lựa chọn **Chia thực tế cuối buổi**, không bắt nhập giá cơ bản trong cách tính này | Chưa chọn công thức chia, tập người chịu phí, khoản được chia hoặc cơ chế thu tiền; không đồng nghĩa thu qua ví |
| C17 — yêu cầu thu phí vãng lai | Hình thức thu tiền | Khi tạo bài tuyển vãng lai có phí, chủ bài được chọn **thu qua ví hoặc thu trực tiếp**. Hướng thu ví là thu khi chốt; trả thành công mới ghi nhận đã thanh toán. Thu trực tiếp do chủ bài tự thu | C18/C21 làm rõ thu từng người và suất chưa trả; C20/C22/C23 làm rõ rút, giữ tiền, trả trực tiếp. Cách thu phụ phí và thiết kế chi tiết chưa chốt |
| C18 — trả lời câu 1, làm rõ mục đích hỗ trợ thu tiền | Thu riêng từng người và chuyển cách trả | **Ai thu ví thành công thì ghi nhận người đó; thất bại báo cho cả người chơi và chủ kèo**, không rollback khoản thành công của người khác chỉ vì một người thiếu tiền. Người chơi có thể trả trực tiếp/chuyển khoản ngoài, **chủ kèo xác nhận đã thanh toán**. Ứng dụng hỗ trợ thu và giảm đăng ký rồi không đi | Thay phương án thu tất cả hoặc không thu ai cho phí tham gia mới. C21 giữ suất người chưa trả, C22 giữ tiền đến sau buổi. Xác nhận ngoài hệ thống không tạo giao dịch ví giả; chi tiết hoàn khoản trả ngoài còn mở |
| C19 — trả lời câu 2A kèm bổ sung | Split Bill tùy chọn để tính thu trước | Kèo chưa rõ phí **không bắt buộc cọc/thu trước**. Chủ muốn thu trước có thể chủ động mở công cụ **Split Bill**, nhập thông số tính khoản thu trước mỗi người; không dùng thì không phát sinh thu trước. Vẫn áp dụng được với sân ngoài hệ thống | Đây là tính và thu trước theo lựa chọn, không tự đổi thành cọc phạt hoặc giá cuối cùng. C26 đã chọn chia đều theo số người chủ khai; ai ứng tiền, cách thu khoản ước tính và quyết toán chênh lệch sau buổi còn mở; không tự xóa lựa chọn chia thực tế cuối buổi C16 |
| C20 — trả lời câu 3A | Rút sau trả phí qua ví và chủ hủy | Thành viên đã trả phí tham gia qua ví **khóa tự rút**, xử lý xin hủy/hoàn theo quy tắc riêng; **chủ hủy toàn bộ thì hoàn đủ phí tham gia đã thu** | Không mặc định mất tiền trong mọi lý do hủy. C23 mở rộng khóa sang trả trực tiếp đã được chủ xác nhận. Thời hạn rút người chưa trả, thu trước ước tính và chi tiết hoàn khoản trả ngoài còn mở. Không thay chính sách booking/giải đấu |
| C21 — §13.3 R1A và bổ sung quyền chủ | Suất người chưa trả và loại/tuyển bù | Người đã được nhận nhưng chưa thanh toán **vẫn giữ suất**, hiển thị chưa trả; **chủ kèo quyết định khi nào loại người chưa trả và có tuyển bù hay không**. Không tự đặt hạn hoặc tự loại do thiếu tiền/thất bại thanh toán | C24 cho phép loại người đã trả trước giờ chơi kèm hoàn đủ phí; giới hạn loại người chưa trả, tăng số tuyển và cơ chế mở tuyển lại sau chốt còn mở. Không tự tuyển người thay, không vượt số suất hoặc xóa lịch sử tiền |
| C22 — §13.3 R2A | Giữ tiền ví đến sau buổi | Hệ thống ghi nhận/giữ khoản phí đã thu qua ví, **chuyển cho chủ sau buổi**, hỗ trợ hoàn khi chủ hủy theo C20 | Đã chọn thời điểm sản phẩm, chưa chọn mốc xác nhận buổi hợp lệ hoặc cấu trúc kỹ thuật giữ/chuyển; không tự chuyển ngay, không áp dụng giữ tiền cho chuyển khoản ngoài |
| C23 — §13.3 R3A | Đã thu trực tiếp và tự rút | Khi **chủ xác nhận đã nhận tiền trực tiếp/chuyển khoản ngoài**, người chơi cũng **khóa tự rút như đã trả ví**. Tiền ngoài được chủ hoàn ngoài, ứng dụng ghi nhận; không tự hoàn ví | C24 đã cho phép chủ loại trước giờ chơi kèm hoàn đủ; quyền sửa/hủy xác nhận, cách xác nhận đã hoàn và luồng xin hủy còn mở; không coi khoản ngoài là tiền đang được hệ thống giữ |
| C24 — chọn A về loại người đã trả | Quyền chủ loại và hoàn phí | **Chủ được loại người đã trả phí trước giờ chơi, nhưng phải hoàn đủ phí tham gia đã thu của người đó**. Trả qua ví thì hoàn qua hệ thống; trả trực tiếp thì chủ hoàn trực tiếp và ứng dụng ghi nhận | Không cho giữ phí chỉ vì chủ loại, không mở quyền loại sau giờ bắt đầu. C31 đã chọn loại/trả suất ngay, theo dõi nghĩa vụ hoàn riêng; xác nhận hoàn trực tiếp và xử lý hoàn lỗi còn cần thiết kế. Không tự đổi chính sách booking/giải đấu |
| C25 — §14.3 câu 1A kèm làm rõ | Chủ tự quyết định chốt | **Không buộc đủ N hoặc có tối thiểu một người được nhận**; chủ kèo muốn chốt thì chốt, có thể chốt khi chưa có người được nhận. Giữ phân biệt chốt danh sách với trả tiền và có sân | Thay đề xuất tối thiểu một người tại §14.3; không suy ra bỏ kiểm soát quyền chủ, thời gian/trạng thái hợp lệ, trùng lịch, số suất tối đa hoặc yêu cầu khu vực. Cách mở tuyển bù/giữ cùng buổi và tương thích Match còn phải thiết kế |
| C26 — §14.3 câu 2A | Split Bill chia đều | **Tổng chi phí chủ nhập chia đều cho số người chủ khai**, có thể gồm chủ và người ngoài ứng dụng. Thu ví chỉ từ tài khoản hệ thống, khoản ngoài ghi đúng nguồn; công cụ vẫn tùy chọn | Không lấy số người đang tuyển làm mẫu số mặc định, không mở chia tỷ lệ/giờ khác nhau. Số người chia phải hợp lệ khi dùng công cụ; cách thu phần ước tính, quyết toán thiếu/thừa, ai ứng và xác nhận tham dự còn phải thiết kế |
| C27 — §14.3 câu 3 | Chủ chủ động nhận tiền | Theo mốc sau buổi đã chọn ở C22, **chỉ chuyển phí ví cho chủ khi chủ chủ động bấm xác nhận/nhận tiền**, không tự chuyển theo lịch | Không tự chuyển trước buổi hoặc khoản cần hoàn; kiểm tra đúng chủ, khoản được nhận và không chuyển trùng. Chưa chọn cách xác định buổi hợp lệ/mốc mở thao tác, xử lý chủ không bấm hay buổi bị hủy/lỗi |
| C28 — chọn hướng đề xuất tại §15 | Hướng thẩm mỹ | **A — thể thao hiện đại**, dải xanh đậm gọn, điểm nhấn nét sân, thẻ phân cấp rõ, hiệu ứng tinh tế; tận dụng thư viện/DS01 hiện có | Chốt hướng, chưa chốt từng bố cục desktop/mobile. Không đổi theme toàn ứng dụng hoặc tác động Cộng đồng, không thêm thư viện/hiệu ứng phô trương |
| C29 — yêu cầu chuẩn bị triển khai theo giai đoạn | Nhánh và phạm vi bắt đầu | Đọc frontend/thư viện, tạo nhánh, cập nhật plan và trình phạm vi giai đoạn 1; **sau đó người dùng đã trả lời “ok tiến hành” cho phạm vi §16.3** | Giai đoạn 1 đang thực hiện ở plan/PRD, không tự giải quyết TBD hoặc code. Chưa hoàn tất toàn bộ giai đoạn, chưa commit/push |
| C30 — giai đoạn 1 D1A | Tuyển bù sau chốt | Chủ mở tuyển bù **cùng buổi**, giữ hiệu lực người cũ; chốt bổ sung và **chỉ thu người mới**, không chốt lại toàn danh sách hoặc thu lại người đã trả | Giữ giới hạn suất/lịch sử/quyền chat; không tự mở tuyển hoặc tạo buổi mới. Chưa thay API/status/code |
| C31 — giai đoạn 1 D2A | Thời điểm loại và hoàn phí | **Loại và trả suất ngay**, nghĩa vụ hoàn đủ được theo dõi riêng; không chờ hoàn xong mới tuyển bù. Khoản còn phải hoàn không được chuyển cho chủ | Ghi nhận tiến trình hoàn theo đúng nguồn; không coi bấm loại là đã hoàn. Giữ quyền được hoàn/lịch sử, không giữ người đó ở danh sách chỉ vì chờ hoàn |
| C32 — giai đoạn 1 D3A | Khóa giá công bố/hình thức thu của bài | **Khóa giá cơ bản và hình thức thu của bài từ lần nhận người đầu**, phụ thu chỉ theo điều kiện đã công bố | Vẫn cho từng người trả trực tiếp thay ví theo C18; không khóa quyết toán Split Bill thực tế. Cách tính/thu chênh lệch và thay lịch/tỉnh/số tuyển chưa được chọn bởi quyết định này |
| C33 — bỏ phân giá theo giới | Một mức phí chung | **Bỏ giá nam–nữ, chỉ một mức chung/người/buổi**, giữ phụ thu tối đa tùy chọn và cách chia thực tế đã chọn | Thay phần nam–nữ của C15; không thêm giới tính hồ sơ, không hỏi người chơi chọn mức theo giới, không ảnh hưởng ví/trực tiếp |
| C34 — giai đoạn 1 D4A | Quyết toán chênh lệch Split Bill | Chủ nhập thực chi, hệ thống tính chênh lệch; **thiếu thì người chơi chủ động trả thêm**, không tự trừ ví; **thừa hoàn theo nguồn đã thu**, không chuyển phần cần hoàn cho chủ | Ghi rõ khoản trả ngoài, không tạo hoàn ví giả; hoàn chênh lệch phải được thiết kế và đồng bộ phạm vi Payments, không tự thay chính sách booking/giải |
| C35 — giai đoạn 1 D5A | Điều kiện chủ bấm nhận tiền | Chỉ nhận **sau giờ kết thúc theo lịch, kèo không bị hủy và đã quyết toán nếu dùng Split Bill**. Chủ vẫn phải bấm mới chuyển, loại khoản đang cần hoàn/đã chuyển | Không nhận sớm bằng lời khai hoặc tự chuyển vì hết giờ. Trường hợp buổi không diễn ra/chủ không bấm vẫn cần xử lý; không thay quyết định giữ tiền C22/C27 |
| C36 — giai đoạn 1 D6a chọn 1A | Lịch và tỉnh sau nhận người | **Khóa ngày, khung giờ và tỉnh từ lần nhận người đầu**; vẫn cho bổ sung sân trong tỉnh đã chọn nếu chủ muốn | Không bắt cập nhật sân theo C38, quyền đổi sân trước giờ theo C46; lịch/phí/tỉnh vẫn khóa. Giữ tỉnh tìm người theo C3 |
| C37 — giai đoạn 1 D6b chọn 2A | Thay số người cần tuyển | Chủ được **tăng/giảm trước giờ chơi**, không giảm thấp hơn số người đang giữ suất; không tự đổi phí/thu thêm hoặc chạy lại Split Bill | Mẫu số Split Bill do chủ khai riêng; giữ danh sách và tiền đã có. Không tự kick người để hợp với số tuyển mới |
| C38 — làm rõ web hỗ trợ kết nối, giảm ràng buộc sân | Cập nhật sân là tùy chọn | Chủ có thể **tự đặt sân ngoài và chơi bình thường, không bắt cập nhật sân lên web**. Không tự hủy/hoàn, giữ kèo chờ xác nhận hoặc chặn bắt đầu/kết thúc/nhận tiền chỉ vì thiếu địa điểm. Có cập nhật thì dùng để hỗ trợ thông tin | Thay hướng cũ “đến giờ chưa có sân thì hủy”, không chọn A tự hủy/B chờ chủ xác nhận đã hỏi trước. Không thêm chứng minh sân/booking. Tỉnh và lịch vẫn theo C3/C36, tiền theo C20–C35; booking thật đã gắn rồi hủy giữ kèo theo C39 |
| C39 — giai đoạn 1 D7b chọn A | Booking hủy vẫn giữ kèo | **Booking đã gắn bị hủy không tự hủy kèo**; chủ tự tìm sân ngoài/booking khác hoặc quyết định hủy kèo. Hủy/hoàn tiền booking xử lý riêng theo chính sách Booking | Không tự hoàn phí tham gia hoặc đổi chính sách booking/giải; không giữ booking đã hủy như đang hiệu lực, không ép cập nhật sân mới và không xóa lịch sử tiền/liên kết để thay sân |
| C40 — giai đoạn 1 D7c chọn A | Thanh toán sân và thu người trong luồng mới | **Chủ thanh toán booking bình thường**, thu người chơi bằng **phí tham gia/Split Bill mới**. Không đưa cách đặt sân trừ ví đồng loạt cả nhóm cũ vào UI Tìm kèo mới; giữ lịch sử cũ | Không tự xóa booking/cost shares/giao dịch cũ hoặc thay chính sách booking/giải. Endpoint/consumer, tương thích và nâng cấp dữ liệu thiết kế ở giai đoạn 3, không tự thu trùng hoặc sửa code ngay |
| C41 — giai đoạn 3, câu 1A | Phạm vi chia chi phí | **Chủ kèo nhập tổng chi phí, thu và hoàn từng người; các khoản bạn bè ứng hộ tự đối trừ bên ngoài** | Không thêm tính hoàn ứng nhiều người hoặc tự chuyển tiền cho người ứng hộ |
| C42 — giai đoạn 3, câu 2A | Phần lẻ khi chia | **Chia theo đồng nguyên; chủ chịu phần lẻ**. Ví dụ 100.000đ/3: hai người 33.333đ, chủ 33.334đ; hiển thị rõ | Không chia lẻ 0,01đ cho phí mới hoặc làm tròn lên từng người khiến tổng vượt thực chi; dữ liệu ví cũ giữ nguyên |
| C43 — giai đoạn 3, tuyển bù đến giờ chọn A | Người mới chưa chốt bổ sung khi đến giờ | **Giữ người đã được nhận, buổi tiếp tục; không tự thu tiền lượt mới**. Sau đó người chơi chủ động trả hoặc chủ xác nhận thu trực tiếp | Chỉ áp dụng buổi đã từng chốt; buổi chưa từng chốt vẫn hết hạn theo quy tắc đã có. Không tự loại người hoặc tự chốt/thu khi đến giờ |
| C44 — giai đoạn 4, người dùng chọn A | Bật thu trước sau khi đã nhận người | **Cho chủ bật và tính khoản thu trước; người đăng ký lúc chưa biết mức phí phải chủ động thanh toán, không tự trừ ví họ** | Giữ báo giá người chơi đã đồng ý tại lúc đăng ký/nhận lời; chủ duyệt không ghi đè. Việc tính khoản mới không tự là quyền thu ví |
| C45 — giai đoạn 4, người dùng chọn B | Trả ví ở bài chọn tự thu trực tiếp | **Người chơi vẫn được chủ động thanh toán bằng ví**; khoản ví được giữ và chủ nhận sau buổi theo điều kiện hiện hành | Bài chọn trực tiếp không tự tạo lượt trừ ví khi chốt. Thu trực tiếp và thu ví vẫn tuần tự hóa để không thu hai lần |
| C46 — sau review, người dùng đồng ý hướng sửa A | Đổi sân linh hoạt trước giờ | **Chủ được đổi sân trước giờ chơi trong cùng tỉnh/thành**, giữ lịch/điều khoản phí đã khóa và thông báo người đã được nhận | Thay giới hạn đổi sân đã gắn ở C36 cho v2; giữ lịch sử liên kết sân cũ, không tự hủy lịch đặt sân cũ. Hai cấu hình 60 phút/3 buổi chưa thay |
| C47 — người dùng duyệt 11/12 | Đăng và tìm người đơn giản | **Ưu tiên lịch/sân/trình/suất/giá, form tạo mặc định tự thu trực tiếp**, công cụ thu trước và quản lý tiền mở theo nhu cầu | Giữ chọn ví chủ động, điều kiện đồng ý mức phí, các bộ lọc và toàn bộ luồng tham gia/thu/hoàn; chưa thêm lọc giá |
| C48 — người dùng chọn B 11/12 | Bỏ phụ thu cố định | **Bỏ tạo/sửa/xác nhận thêm phụ thu ở cả bài mới và cũ; giữ lịch sử đã phát sinh** | Không xóa/tính lại số cuối, giao dịch, phần còn phải trả/hoàn cũ. Chia thực tế vẫn quyết toán thiếu/thừa |
| C49 — người dùng chọn A 11/12 | Bộ lọc gọn và phản hồi rõ | **Tự áp dụng khu vực/trình độ; ngày giờ Áp dụng trong hộp chọn; bỏ Tìm kèo, khung chip và hướng dẫn dài** | Một nút xóa khi khác mặc định, giữ sắp xếp; tải lại cùng truy vấn có trạng thái chờ. Không đổi điều kiện lọc/DB |

Với C4, trước triển khai cần liệt kê các điểm gửi mới trong danh sách trận, chi tiết trận, dialog và điều hướng liên quan. Cách xem lịch sử trong hồ sơ phải giữ quyền riêng tư hiện hành. Chưa chốt có khóa endpoint gửi đánh giá ở backend hay chỉ gỡ thao tác gửi khỏi UI; không tự sửa API theo lựa chọn ẩn giao diện.

Chủ kèo vẫn chốt thủ công; yêu cầu/lời mời đang chờ chưa giữ chỗ. **Phân biệt hiện trạng với đích thiết kế:** khóa rút theo thanh toán booking vẫn là rule đang chạy; C20 bổ sung hướng khóa theo phí tham gia cho luồng mới. C24 đã chốt quyền chủ loại người đã trả trước giờ chơi kèm hoàn đủ; cách thay mốc booking cũ và chuyển đổi dữ liệu hiện hữu còn mở. Booking, nhóm chat và quyền chủ hủy vẫn phải được thiết kế đồng bộ; không suy diễn thu phí mới thành đổi chính sách giải đấu hoặc mất lịch sử tài chính.

### 7.2. Phần việc còn lại sau khi chốt nghiệp vụ chính

| Nhóm | Phần cần cụ thể hóa | Giai đoạn/ràng buộc |
|---|---|---|
| Q1 — Bố cục và luồng | Mẫu thẻ/bộ lọc, form một màn, chi tiết/quản lý và bốn phần Kèo của tôi | Giai đoạn 2 theo A/DS01; không tự chuyển wizard hoặc đổi nghiệp vụ để thuận tiện bố cục |
| Q2 — Dữ liệu và trạng thái | API/schema/ánh xạ tiến trình, lưu tỉnh/sân tùy chọn, giữ lịch sử và chuyển đổi dữ liệu | Giai đoạn 3; C36 đã khóa lịch/tỉnh, C38/C39 bỏ cascade vì sân. Phạm vi dọn có phụ thuộc phải duyệt riêng, không reset |
| Q3 — Đánh giá/phạm vi chưa yêu cầu | Trình bày lịch sử theo C4 và rà các lỗi đã ghi | Giai đoạn 2–4 theo phạm vi đã chọn. Khóa API Rating, tìm theo tên hoặc thay polling chưa được chọn thì không tự thêm |
| Q4 — Thu/hoàn/quyền tham gia | Hợp đồng và xử lý kỹ thuật cho các quyền C18–C39, kết quả từng người, tiền giữ/hoàn/nhận, nguồn ngoài và tránh thu trùng | Giai đoạn 3–4; các lựa chọn D1–D7 đã trả lời không còn là TBD. Không thêm hệ thống duyệt/tranh chấp hoặc sửa lịch sử xác nhận ngoài khi chưa được yêu cầu |
| Q5 — Split Bill và booking | Cách thể hiện/ghi nhận chi phí, đối chiếu khoản đã trả, hợp đồng ví/booking và tương thích cũ theo C40 | Giai đoạn 2–3; chia đều C26, quyết toán C34, gate nhận C35 đã chốt; không thêm lựa chọn trừ ví cả nhóm cũ vào UI mới hoặc xóa lịch sử |

Q1–Q5 là phần việc thiết kế/triển khai đã định theo giai đoạn, không dùng để hỏi lại nghiệp vụ chính đã chọn. Nếu thực sự phát sinh quyền/logic mới thì nêu phương án và hỏi trước; các tên field/API, khóa giao dịch và lịch worker do người triển khai thiết kế theo đặc tả. Không tự đánh dấu Ready, triển khai code hoặc duyệt thực thi dọn dữ liệu vì đã có bản nháp giai đoạn 1.

## 8. Năm giai đoạn thực hiện và trạng thái

**Đã hoàn thành chuẩn bị theo C29:** đọc tài liệu frontend và manifest thư viện; tạo nhánh `feat/matchmaking-redesign` từ `develop`; cập nhật plan theo hướng A. Đây là công việc chuẩn bị, không thêm một giai đoạn nền mới.

| Giai đoạn | Phạm vi và đầu ra | Trạng thái |
|---|---|---|
| **1 — Hoàn thiện đặc tả nghiệp vụ** | Hợp nhất các quyết định thành hai luồng, bảng quyền/tiền, ánh xạ và tiêu chí nghiệm thu | **Đã được người dùng duyệt**; PRD §16 sở hữu nghiệp vụ hiện hành |
| **2 — Thiết kế giao diện và tương tác** | Bố cục desktop/mobile theo hướng A cho danh sách, form, chi tiết/quản lý, Kèo của tôi và chi phí; mô tả trạng thái/hiệu ứng/accessibility, đối chiếu thư viện có sẵn | **Bản mẫu đã được người dùng duyệt** tại §18; phần tích hợp ứng dụng được thực hiện ở giai đoạn 4 |
| **3 — Thiết kế kỹ thuật và nâng cấp dữ liệu** | API/schema/transaction/ví/thông báo/tiến trình nền, kế hoạch migration và xử lý tương thích; cập nhật Tech Design/schema/task sở hữu theo phạm vi được duyệt | **Đã được người dùng duyệt để triển khai** tại §19; chưa tự chạy thay đổi dữ liệu |
| **4 — Triển khai theo từng luồng hoàn chỉnh** | Backend và frontend cho tuyển người/lịch/sân → thu trực tiếp/ví → rút/loại/hoàn/nhận tiền → Split Bill/Kèo của tôi; kiểm chứng và cập nhật tài liệu trong từng phần | **Đã có mã MM-32–MM-42, đang rà soát/kiểm tra**; chưa dọn dữ liệu hoặc thao tác máy chủ |
| **5 — Kiểm thử tổng thể và bàn giao** | Kiểm tra luồng, cạnh tranh giao dịch, lỗi/hoàn, responsive/reduced motion, bảo toàn dữ liệu; lint/build/kiểm tra phù hợp, tổng hợp kết quả và hạn chế | Chưa bắt đầu; kiểm thử theo §9, không tự deploy/commit/push |

**Hạng mục dữ liệu đi kèm, không phải reset để làm UI:** giai đoạn 3 thiết kế migration/công cụ dọn theo §11.8, sau đó chỉ viết/chạy trong phạm vi được phép. Dùng cùng quy trình ở dev/server, có xem trước và kiểm kê phụ thuộc; dữ liệu booking/ví/chat/Rating chưa chốt không tự xử lý. Không tự chạy server vì đã được phép phát triển code.

Chuẩn bị nhánh và bản nháp nghiệp vụ đã hoàn thành. Người dùng yêu cầu tiếp tục, giai đoạn 2 đã có bản mẫu để review tại §18. Giai đoạn 3 đã có bản nháp kỹ thuật tại §19; chưa thực thi di trú, dọn dữ liệu hoặc triển khai mã chức năng sản phẩm.

## 9. Tiêu chí kiểm chứng dự kiến khi triển khai

- Danh sách: bộ lọc/URL/sort/pagination theo phạm vi đã chốt; trạng thái rỗng/lỗi; mobile thấy kết quả sớm theo bố cục được duyệt.
- Kèo của tôi: đủ bốn phần đã chọn, ánh xạ đúng theo thiết kế được duyệt, không mất dữ liệu/quyền xem và đường dẫn cũ vẫn truy cập được.
- Nâng cấp dữ liệu: dev đang có dữ liệu chạy đúng cùng migration/công cụ chuyển đổi dự kiến dùng trên server; không reset để che lỗi nâng cấp. Đối chiếu tài khoản, ID, Social và file trước/sau; bản ghi chưa đủ nguồn xác định không được đoán hoặc tự xóa. Chỉ triển khai server sau khi người dùng xem và cho phép.
- Script dọn: xem trước không ghi DB/file hoặc gọi dịch vụ gây tác dụng phụ; báo rõ DB đích, tập ID/số lượng và dữ liệu bị chặn do phụ thuộc chưa chốt. Chế độ thực hiện chỉ xử lý phạm vi đã duyệt; đối chiếu bảo toàn User, sân, Cộng đồng và giải đấu trước/sau. Kiểm tra chạy lại không xóa nhầm kèo mới do người dùng vừa tạo.
- Tạo/sửa: tuyển thêm N người theo C14, khu vực/sân và khung giờ, chưa công khai/công khai, ảnh, giờ Việt Nam, giá chung/chia thực tế và trường khóa theo thiết kế được duyệt; kiểm tra tương thích kèo cũ nếu còn hiển thị, không bắt form mới phải giữ bộ chọn đơn/đôi/giao lưu.
- Kèo chưa có sân: tỉnh/thành bắt buộc, phường/xã tùy chọn; kiểm tra thêm sân sau và dữ liệu cũ theo phương án được người dùng chốt, không tự gán khu vực.
- Sân ngoài/cập nhật tùy chọn: kèo đã chốt không có sân trên web vẫn theo lịch bình thường, không bị worker hủy/giữ chờ hoặc chặn nhận tiền vì thiếu địa điểm; “Chưa cập nhật sân” không đồng nghĩa chưa đặt sân. Kiểm tra cả tạo trận, xử lý tới giờ, hủy quá hạn và hoàn thành, không chỉ ẩn trường nhập.
- Tham gia: xin vào/hủy yêu cầu, mời/chấp nhận/từ chối, ngoài trình độ, đủ chỗ và trùng lịch; phân biệt giữ chỗ với chốt danh sách.
- Quản lý: đúng chủ kèo/thành viên/người xem; chốt, rút/loại, hủy; giới hạn sau thanh toán và đồng bộ quyền nhóm chat theo nghiệp vụ đã duyệt.
- Trận: đúng sân khai báo/booking, số người/mức tối thiểu/sức chứa, trạng thái, đội hình và chi phí; xử lý trường dữ liệu chưa có.
- Đánh giá: không còn thao tác gửi mới trên các màn thuộc phạm vi đã chốt; lịch sử vẫn xem được trong hồ sơ theo quyền riêng tư hiện hành; điểm phong độ qua giải đấu không đổi. Kiểm chứng API nếu sau này được duyệt khóa gửi mới ở backend.
- Đặt sân nếu thuộc phạm vi: preview, thiếu ví, dữ liệu thay đổi, lỗi xác nhận và liên kết booking; giao dịch ghi dữ liệu chỉ chạy trên DB test cô lập.
- Thu phí tham gia: từng người thành công/thất bại độc lập; thông báo đúng cả chủ và người thất bại; retry chỉ thu phần chưa trả; không rollback người đã trả chỉ vì người khác thiếu ví. Phân biệt giao dịch nguyên tử từng khoản với thu nguyên tử toàn bộ booking hiện có.
- Thu trực tiếp: đúng chủ kèo mới được xác nhận; nguồn tiền ghi rõ do chủ xác nhận, không hiển thị là thanh toán ví; kiểm tra xung đột thu ví đang chạy với xác nhận trực tiếp để không thu hai lần, lịch sử sửa/xác nhận có thể đối chiếu.
- Split Bill: không dùng thì không bắt nhập thông số hoặc thu tiền; dùng thì tính theo dữ liệu chủ cung cấp và công thức đã duyệt; không thu lại khoản sân/cầu đã trả; quyết toán khoản thu trước, hoàn thiếu/thừa theo thiết kế được duyệt, kể cả sân ngoài.
- Rút/hoàn: khóa tự rút của người đã trả ví hoặc đã được chủ xác nhận thu trực tiếp theo C20/C23; thời hạn rút người chưa trả còn mở; chủ loại người đã trả trước giờ chơi phải hoàn đủ theo C24; chủ hủy hoàn đủ phí tham gia đã thu, ghi rõ tiến trình/lỗi hoàn và nguồn trả ngoài, không đánh dấu hoàn thành khi mới gửi yêu cầu.
- Suất/loại/tiền sau buổi: người chưa trả vẫn giữ suất cho tới khi chủ loại hợp lệ; không tự loại hoặc vượt số tuyển khi tuyển bù. Người được chủ xác nhận trả trực tiếp cũng khóa tự rút; nguồn hoàn vẫn ngoài hệ thống. Tiền phí thu ví chưa chuyển cho chủ trước buổi, việc chuyển sau buổi/hoàn có thể chạy lại mà không ghi tiền hai lần theo thiết kế được duyệt.
- Giao diện: 390/1280 px tối thiểu, kiểm tra thêm 320/1024 px ở bố cục có nguy cơ; bàn phím/focus/dialog, reduced motion, không tràn ngang hoặc che CTA.
- Chạy lint/build và các kiểm tra phù hợp phần thực sự thay đổi; phân biệt UI mock với backend thật. Không suy ra nghiệm thu nghiệp vụ từ ảnh chụp hoặc build thành công.

## 10. Nhật ký quyết định

| Ngày | Nội dung | Trạng thái |
|---|---|---|
| 10/12/2026 | Người dùng yêu cầu đưa phân tích vào một file `.md`, cùng phân tích và chuẩn bị làm lại Tìm kèo cùng các trang con; chưa sửa code | Đã xác nhận |
| 10/12/2026 | Ghi nhận hiện trạng, phát hiện và hướng đề xuất trong kế hoạch này | Draft; chờ trao đổi thiết kế |
| 10/12/2026 | Người dùng yêu cầu các vướng mắc logic phải được hỏi kèm phương án phù hợp; không tự ý quyết định | Đã xác nhận; áp dụng xuyên suốt |
| 10/12/2026 | Người dùng chọn các phương án đề xuất 1A/2A/3A/4A, cập nhật kế hoạch; chưa sửa code | Đã chốt định hướng C1–C4 tại §7.1; thiết kế chi tiết còn Draft |
| 10/12/2026 | Vòng hỏi tiếp: chọn 1A (một form chia nhóm), 2A (nhắc việc được trùng với nhóm tiến trình); yêu cầu phân tích seed/reset, mô tả luồng đổi khu vực và rà lại Rating | C5–C6 đã xác nhận; seed/reset và các phương án ở §11 mới là phân tích, chưa duyệt thực hiện |
| 10/12/2026 | Người dùng xác nhận server đã có user và Social cần giữ | C7: bảo toàn dữ liệu server. Đề xuất reset tại §11.1 chỉ còn cân nhắc cho DB dev/demo cô lập được chỉ định, không áp dụng toàn bộ DB server |
| 10/12/2026 | Người dùng yêu cầu dev phải xử lý giống server để xem xét | C8 thay thế đề xuất tách dev reset/server migration: cả hai nâng cấp tại chỗ, giữ dữ liệu; chưa sửa code hoặc chạy chuyển đổi |
| 10/12/2026 | Người dùng làm rõ giữ Social ở trang Cộng đồng; bài tìm kèo không cần giữ; yêu cầu phân tích tình huống trước khi chọn phương án | C9; kiểm tra phụ thuộc chỉ đọc tại §11.6, chưa dọn dữ liệu |
| 10/12/2026 | Người dùng gửi ảnh `/feed`, yêu cầu trang này không bị đụng tới, cho phép thao tác phần tìm kèo và hỏi việc chung bảng bài viết | C10: bảo toàn giao diện/dữ liệu Cộng đồng; xác định loại bài bằng `posts.type`, không suy đoán từ nội dung |
| 10/12/2026 | Người dùng yêu cầu phân tích seed tối giản: không seed Tìm kèo, tự tạo bằng tài khoản; giữ User/sân/bài chia sẻ Cộng đồng, không đụng giải đấu | C11–C12: chốt hướng và ranh giới; phân tích tại §11.7, chưa sửa code/seed hoặc dọn dữ liệu |
| 10/12/2026 | Sau khi làm rõ sửa seed không tự xóa dữ liệu và script sẽ chạy trên server qua SSH, người dùng yêu cầu cập nhật doc | C13: ghi quy trình vận hành tại §11.8; chỉ cập nhật tài liệu, chưa có script hoặc thao tác ghi DB |
| 10/12/2026 | Người dùng chọn tuyển thêm N người, giá chung/nam–nữ với phụ thu tối đa tùy chọn, giữ chia thực tế cuối buổi | C14–C16; chưa duyệt mọi quy tắc chốt hoặc hợp đồng dữ liệu |
| 10/12/2026 | Người dùng yêu cầu bài vãng lai có phí được chọn thu qua ví khi chốt hoặc thu trực tiếp | C17; tiền tham gia tách khỏi booking, không bắt buộc sân hệ thống |
| 10/12/2026 | Người dùng chọn thu ví thành công riêng từng người, thất bại báo chủ/người chơi; trả trực tiếp được chủ xác nhận. Không bắt buộc thu trước nhưng có Split Bill tính thu trước tùy chọn. Chọn khóa tự rút sau trả ví và hoàn đủ khi chủ hủy | C18–C20; review và hợp nhất hướng hiện hành tại §13, chỉ sửa tài liệu |
| 10/12/2026 | Người dùng chọn R1A: người chưa trả giữ suất, chủ quyết định loại/tuyển bù; R2A: giữ tiền ví đến sau buổi; R3A: xác nhận thu trực tiếp cũng khóa tự rút | C21–C23; cập nhật bảng quyết định, luồng và câu hỏi còn mở, không sửa code |
| 10/12/2026 | Người dùng chọn A: chủ được loại người đã trả trước giờ chơi, phải hoàn đủ phí theo nguồn đã thanh toán | C24; cập nhật quyền loại/hoàn và phần review, vẫn chỉ sửa kế hoạch |
| 10/12/2026 | Người dùng làm rõ chốt không ràng buộc cứng số người, chọn chia đều Split Bill, và chỉ chuyển tiền khi chủ bấm | C25–C27; bỏ mức tối thiểu một người trong đề xuất, giữ mốc sau buổi C22 và không tự chuyển; chỉ cập nhật tài liệu |
| 10/12/2026 | Người dùng chọn hướng UI đề xuất, yêu cầu đọc frontend/thư viện, tách nhánh và cập nhật plan; trình giai đoạn 1 để duyệt trước khi làm | C28–C29; đã tạo feat/matchmaking-redesign từ develop, cập nhật năm giai đoạn và phạm vi trình duyệt §16.3, chưa code |
| 10/12/2026 | Người dùng duyệt phạm vi giai đoạn 1 bằng “ok tiến hành” | Bắt đầu giai đoạn 1; viết PRD §16 Draft với hai sơ đồ, bảng quyền, ánh xạ C và MM-R01–MM-R14; D1–D7 chưa được chọn, không đánh dấu hoàn tất/Ready |
| 10/12/2026 | Người dùng chọn theo đề xuất cho D1/D2/D3 | C30–C32: tuyển bù cùng buổi/chỉ thu người mới; loại/trả suất ngay và theo dõi hoàn riêng; khóa giá/cách thu bài sau lần nhận đầu. Cập nhật PRD và MM-R01–MM-R17, tiếp tục D4–D7 |
| 10/12/2026 | Người dùng bỏ giá nam–nữ, giữ một mức chung và chọn theo đề xuất cho quyết toán/điều kiện nhận | C33–C35; D4/D5 đã chọn A, phần giá theo giới D6 đã bỏ; cập nhật PRD tới MM-R20. Còn lịch/tỉnh/suất và ngoại lệ/chuyển đổi |
| 10/12/2026 | Người dùng chọn 1A khóa lịch/tỉnh, 2A thay số tuyển trong giới hạn đang giữ; làm rõ sân ngoài không cần cập nhật, web chủ yếu kết nối nên bỏ ràng buộc sân chi tiết | C36–C38; bỏ hướng tự hủy/chờ xác nhận chỉ vì thiếu sân, cập nhật PRD tới MM-R23; D7b về booking thật bị hủy chưa được chọn |
| 10/12/2026 | Người dùng chọn A cho booking đã gắn bị hủy | C39: giữ kèo, chủ tự tìm sân khác hoặc hủy kèo; tiền booking xử lý riêng, PRD thêm MM-R24. Chưa sửa code/cancellation worker |
| 10/12/2026 | Người dùng chọn A cho cách đặt sân/thu tiền trong luồng mới | C40: chủ thanh toán booking bình thường, thu người qua phí/Split Bill mới, giữ lịch sử chia booking cũ. Tổng hợp đầu ra giai đoạn 1 với MM-R01–MM-R25 để review; chưa Ready hoặc sang giai đoạn 2 |

Các lượt tiếp theo cập nhật quyết định và phạm vi ngay trong file này; không ghi đề xuất của trợ lý thành quyết định đã được người dùng chấp thuận.

## 11. Phân tích bổ sung: seed, thêm sân khác khu vực và Rating

### 11.1. Kiểm tra bộ seed và dữ liệu local

Người dùng cho biết dự án đang phát triển, dữ liệu chủ yếu để test; bản đã deploy cũng chủ yếu do thành viên nhóm thử nghiệm. Sau đó xác nhận **server đã có user và Social cần giữ** (C7), và **dev phải xử lý giống server để xem xét** (C8). Vì vậy cả DB dev đang dùng và DB server phải nâng cấp trên dữ liệu hiện hữu, không reset/tái tạo. **Chưa có lệnh xóa DB hoặc sửa seed**. Chưa kết nối hay kiểm tra dữ liệu server đã deploy.

Đã đọc `backend/src/db/seed/{index,reset}.ts`, các bước matchmaking/rating/horizon/verify và thực hiện truy vấn trên **DB local `badminton_db` trong transaction READ ONLY**; không chạy app/worker, không gọi seed/reset hoặc dịch vụ ghi dữ liệu cho đợt kiểm tra bổ sung này.

| Kiểm tra local | Kết quả tại thời điểm rà soát |
|---|---|
| Quy mô | 48 người dùng, 76 kèo, 306 booking, 23 giải đấu |
| Khu vực kèo có sân | 74 kèo có sân đều dùng mã phường `26884` — Phường Gò Vấp |
| Đối chiếu cơ sở cùng tên/địa chỉ | 52 kèo lệch mã phường so với cơ sở: 22 Hoàng Thành, 19 Phúc Thịnh, 11 Tân Bình Pro |
| Kèo chưa có sân | 2 kèo chưa có mã tỉnh/thành độc lập; hiện schema đang gắn mã địa phương vào sân khai báo |
| Trạng thái thiếu để demo | 0 trận `PENDING_COURT`, 0 lời mời `PENDING` tại thời điểm kiểm tra; không suy ra seed chưa từng tạo lời mời chờ vì chúng có hạn |
| Đánh giá sau trận | 301 lượt; đều gắn trận COMPLETED, không có lượt nào gắn trận giải đấu |
| Điều chỉnh trình độ từ chấm sao | `PLAYER_SKILL_ADJUSTMENT_ENABLED=false`; 0 dòng `player_skill_adjustments` |
| Phong độ từ giải đấu | `SKILL_RATING_ENABLED=true`; 26 sự kiện phong độ và 4 dòng lịch sử đổi bậc |

Nguồn lệch phường đã xác định: helper `createRecruitment` trong `steps/06-matchmaking.ts` gán cứng `ward: 'Phường Gò Vấp'` cho mọi `spec.venue`; các bước horizon dùng lại helper này. Bộ kiểm tra `99-verify.ts` đã có kiểm tra sổ ví, đối soát, thời gian, ảnh và độ phủ lịch, nhưng chưa kiểm tra tính nhất quán phường giữa kèo và cơ sở cùng nguồn.

**Hướng đã điều chỉnh theo C8:** sửa nguồn seed để các DB trống trong tương lai không sinh lại dữ liệu sai, đồng thời thiết kế công cụ chuyển đổi có kiểm kê cho dữ liệu đã tồn tại ở cả dev và server. Không dùng seed tạo mới để thay thế việc nâng cấp DB dev đang dùng. Bộ seed đã chia module và dùng dịch vụ nghiệp vụ cho nhiều luồng nên không cần xóa toàn bộ cấu trúc. Khu vực thiếu/sai phải được xử lý bằng cùng quy tắc xác định nguồn dữ liệu, không vá từng ID local hoặc đoán theo tên sân.

Theo C11, **không đưa các tình huống Tìm kèo vào seed ứng dụng mới**. Những tình huống chưa có sân, đủ người/chưa chốt, chờ sân, thiếu ví, đã trả, kết thúc/hủy/hết hạn sẽ được tạo bằng tài khoản để kiểm tra luồng; fixture của kiểm thử tự động cô lập vẫn có thể cần và không đồng nghĩa seed demo. Đề xuất lấp lịch kèo liên tục trước đây không còn áp dụng. Horizon hiện kết thúc cứng ở `2027-01-31`; không tự đổi horizon giải đấu vì C12 bảo vệ phần giải đấu.

Reset hiện tại không chỉ xóa kèo: `reset.ts` sao lưu DB, **DROP SCHEMA public CASCADE**, tạo lại rồi chạy migrations và seed. Không chạy lại nguyên seed hiện tại để mong sửa lỗi vì sẽ tái tạo cùng dữ liệu phường sai và chấm sao. Không xóa hay sửa lịch sử migration để thay cho migration mới của thay đổi schema.

Trình tự hiện hành là quy trình nâng cấp chung ở §11.5; đề xuất tái tạo DB dev/demo trước đây đã được thay thế bởi C8. CD hiện không chạy seed/reset, và seed từ chối `NODE_ENV=production`; giữ các bảo vệ đó. Công cụ reset DB không tự sao lưu toàn bộ file upload.

### 11.2. Nếu thêm sân khác khu vực muốn chơi

**Hiện trạng:** khu vực độc lập cho kèo chưa có sân chưa tồn tại; API thêm sân khai báo hiện chỉ thêm lần đầu khi chưa có booking, trước giờ chơi và kèo/trận còn hợp lệ. Sân khai báo đã tồn tại thì không cho thay sang sân khác. Vì vậy “thêm sân lần đầu khác khu vực mong muốn” không được đồng nhất với mở quyền đổi một sân/booking đã chốt.

Luồng A ban đầu (cho đổi khu vực theo sân sau xác nhận) cần làm rõ tác động đến người đã nhận tham gia; chưa đủ để duyệt triển khai. Ví dụ kèo tuyển ở TP.HCM nhưng sân đầu tiên được thêm ở Đồng Nai:

1. Chủ kèo chọn sân; hệ thống đối chiếu tỉnh/thành bằng mã danh mục, không so chuỗi tên.
2. Nếu khác tỉnh/thành, hiển thị rõ khu vực cũ → mới, sân/địa chỉ và số thành viên bị ảnh hưởng; chưa lưu khi chưa xác nhận.
3. **Đề xuất thu hẹp:** chưa có thành viên được nhận thì cho chủ kèo xác nhận đổi; đã có thành viên được nhận thì không cho đổi tỉnh/thành trong luồng này. Thêm sân trong tỉnh/thành đã thống nhất vẫn theo quy tắc được duyệt. Phường/xã đã chọn có được thay tự do hay cần xác nhận cũng cần chốt.
4. Nếu người dùng muốn vẫn cho đổi tỉnh/thành khi có thành viên, cần thiết kế riêng việc thông báo, thành viên chấp nhận lại hay được rút, xử lý người không phản hồi, chốt kèo và booking. Không tự thêm cơ chế này, không coi thông báo đơn thuần là sự đồng ý.
5. Mọi cập nhật được duyệt phải lưu khu vực và sân nhất quán; không tự đổi lịch, slot hoặc thanh toán. Không mở quyền thay booking đã trả hoặc hoàn tiền từ việc đổi địa điểm.

Cách xử lý lời mời/yêu cầu đang chờ khi thay tỉnh, người nhận thông báo, phương án phường/xã và điều kiện có thành viên là **quyết định còn mở**, không phải quy tắc mới đã chốt.

### 11.3. Rà lại phần đánh giá

Cần phân biệt ba loại thông tin đang cùng xuất hiện:

- **Chấm sao sau trận giao lưu:** kỹ năng/thái độ 1–5 do người chơi đánh giá lẫn nhau (`player_ratings`).
- **Điểm phong độ giải chuyên nghiệp:** điểm 0–100 tính từ kết quả giải, dùng điều chỉnh bậc (`skill_rating_events`, `skill_level_changes`).
- **Điểm thành tích/xếp hạng:** tính theo thành tích giải để vinh danh, không dùng thay điểm phong độ hay sao.

Vướng mắc đã xác định:

1. Brief ghi hoãn Post-match Ratings, nhưng UI còn nút gửi, backend còn POST tạo rating cho trận giao lưu và seed vẫn tạo dữ liệu mới. Ẩn UI đơn thuần chưa thực hiện đầy đủ việc ngừng nhận đánh giá mới.
2. Rating PRD có nhiều lớp lịch sử: phần bổ sung 08/11 giữ sao tham khảo, phần cũ nói tự nâng trình; Brief lại ghi hoãn tính năng. Cần đồng bộ phần có hiệu lực để không triển khai theo mô tả cũ.
3. Cơ chế nâng trình cũ từ sao vẫn có code và được gọi trong đường tạo rating, nhưng cấu hình local đang tắt, số dòng điều chỉnh cũ là 0. Chưa có bằng chứng nó đang làm đổi bậc cùng cơ chế giải đấu. Không gọi đây là lỗi đang cộng điểm hai lần.
4. Công thức sao cũ chỉ ánh xạ tới rank 6 trong khi danh mục hiện có 7 bậc; comment config đã ghi rủi ro giảm bậc người Giỏi nếu bật lại. Không bật lại để dùng chung với cơ chế giải đấu.
5. Profile đặt sao kỹ năng bên cạnh bậc và phong độ dễ gây hiểu sai sao quyết định trình độ; giữ phần lịch sử đồng nghĩa phải diễn đạt và duy trì quyền riêng tư riêng.
6. Nếu chặn `RatingService.createRatings` mà giữ nguyên `steps/07-ratings.ts` và lời gọi trong `15-horizon-matchmaking.ts`, seed sẽ hỏng. Vì vậy frontend/backend/seed/tài liệu phải được xử lý cùng một đợt khi người dùng chốt phạm vi.

**Phương án cần chọn sau phân tích:**

- **R1 — Giữ quyết định C4:** ngừng gửi mới ở UI và backend, bỏ tạo rating mới trong seed chính; vẫn có phần lịch sử trong hồ sơ và API đọc theo quyền hiện hành. Cần fixture lịch sử riêng nếu thực sự muốn demo, không lách API đang khóa để tạo sao mới.
- **R2 — Đề xuất thu gọn giao diện sản phẩm:** ngừng luồng chấm sao trong sản phẩm ở đợt này, seed chính không tạo sao, profile tập trung khảo sát/bậc/phong độ/thành tích. Dữ liệu cũ vẫn được giữ trong DB dev/server; việc còn cần API/màn lịch sử hay không phải được chốt. Không reset hay xóa bảng/migration để thực hiện phương án này.

R2 phù hợp hơn nếu không có lịch sử người dùng thật cần sử dụng và muốn tránh duy trì một tính năng đang hoãn chỉ để hiển thị dữ liệu giả. Đây là **đề xuất xem xét lại**, không tự thay thế C4. Cả hai phương án đều giữ nguyên phong độ và điểm thành tích từ giải đấu, chưa phải ủy quyền xóa module/schema hoặc reset dữ liệu.

### 11.4. Bảo toàn User và Social trên server đã deploy

**Ràng buộc đã xác nhận:** giữ dữ liệu tài khoản và Social hiện hữu. Cả dev và server cập nhật bằng migration và chuyển đổi dữ liệu có chọn lọc; không dùng `db:reset`, không DROP/TRUNCATE kèm CASCADE và không xuất vài bảng rồi reset để nhập lại một cách mặc định.

Qua schema, “giữ User và Social” phải xét ít nhất:

- User: giữ nguyên ID, email, hash mật khẩu, role/status, xác minh email, hồ sơ Player/Owner, avatar, khảo sát và các danh mục/version mà khảo sát tham chiếu, PIN rút tiền nếu có. Giữ các bí mật cấu hình liên quan như pepper; không ghi đè bằng mật khẩu/PIN seed. Phiên đăng nhập/OTP có vòng đời riêng, không tự bảo đảm phiên còn hiệu lực chỉ vì giữ tài khoản.
- Social: nội dung và ID bài, tác giả, ảnh, bình luận, reaction, trạng thái xóa/ẩn/kiểm duyệt và dữ liệu chặn ảnh hưởng quyền xem. Giữ các bản ghi media và file ảnh thực tế trong upload/private storage, không chỉ bảng `posts`.
- `posts` hiện chứa `FREE`, `MATCH_FINDING`, `TOURNAMENT_RESULT`. Người dùng đã làm rõ bài tìm kèo không cần giữ (C9); bài Cộng đồng được giữ. Trang Cộng đồng có hai tab bài chia sẻ và kết quả giải. Bài kết quả liên quan tournament qua FK và constraint; không tự xóa giải khi dọn kèo. Cho phép lập phương án dọn bài tìm kèo không đồng nghĩa được xóa dữ liệu liên quan ngay.
- Chưa được yêu cầu xóa chat, ví, booking, thanh toán, thành tích hoặc lịch sử khác. Giữ nguyên trong lúc phân tích; không coi yêu cầu giữ hai nhóm dữ liệu là cho phép xóa phần còn lại.

**Hướng hiện hành theo C8:** dev và server dùng cùng đường nâng cấp trên dữ liệu hiện hữu, bằng cùng migration và công cụ chuyển đổi đã kiểm kê, có thể chạy lại mà không nhân bản hoặc ghi đè dữ liệu cần giữ. Seed hiện tại cần DB trống và tạo lại tài khoản nên không chạy nguyên lệnh đó trên cả hai DB hiện hữu. Seed bổ sung nếu cần phải có phạm vi module và nhận diện bản ghi tin cậy, được người dùng chốt; không suy đoán dữ liệu demo chỉ qua tên/email.

Trước thực thi: backup toàn DB, upload/private storage và cấu hình cần phục hồi; thử khôi phục thành một bản sao cô lập; chạy thử migration/chuyển đổi trên bản sao; đối chiếu ID, nội dung, mật khẩu/hồ sơ và khả năng xem ảnh/quyền truy cập; báo trước/sau và danh sách bản ghi định cập nhật/xóa để người dùng duyệt. Chỉ dọn dữ liệu test của module khác nếu người dùng xác nhận phạm vi riêng. Hiện chưa có quyền hoặc thao tác truy cập/thay đổi server.

### 11.5. Dev là lần chạy trước của quy trình nâng cấp server

Người dùng phải xem được việc nâng cấp trên dữ liệu đang có ở dev, không chỉ xem ứng dụng sau một lần cài DB mới. Cùng bộ mã nâng cấp và quy tắc bảo toàn được dùng cho cả dev và server; URL kết nối và cấu hình môi trường khác nhau. Không yêu cầu ID hay số bản ghi của hai DB giống nhau, không hardcode theo các ID tìm thấy ở local, và không tuyên bố đã kiểm chứng server khi mới chạy dev.

Trình tự khi được cho phép thực hiện:

1. Kiểm kê DB dev hiện hữu, lập danh sách dữ liệu cần giữ và các trường/bản ghi dự kiến đổi; phần xóa chưa được duyệt thì không thực hiện.
2. Backup DB và file của dev; chuẩn bị khả năng phục hồi. Bản sao cô lập chỉ để thử và kiểm tra phục hồi, không thay cho lần nâng cấp dev mà người dùng cần xem.
3. Chạy cùng migration/công cụ chuyển đổi dự kiến cho server, có chế độ xem trước thay đổi; dữ liệu không xác định được nguồn cần được báo để xử lý theo quyết định đã chốt, không tự gán.
4. Đối chiếu trước/sau: giữ ID và thông tin tài khoản, hash mật khẩu, hồ sơ/khảo sát, bài viết, comment, reaction, ảnh/file, quyền xem và các quan hệ liên quan. Báo riêng trường bổ sung và dữ liệu nghiệp vụ đã chuyển đổi.
5. Người dùng xem UI/luồng trên dev với dữ liệu đã nâng cấp. Vấn đề phát hiện ở đây phải được giải quyết trong quy trình có thể dùng cho server, không bằng sửa tay DB dev.
6. Sau khi người dùng cho phép triển khai server, kiểm kê và backup chính DB server; chạy xem trước trên dữ liệu server rồi áp dụng cùng bản nâng cấp đã kiểm chứng. Khác biệt dữ liệu chưa được bao phủ phải được báo trước khi tiếp tục.

Hiện chỉ cập nhật kế hoạch, chưa thực hiện bất kỳ bước ghi dữ liệu nào. Việc dùng DB test tự động cô lập trong kiểm thử vẫn tách biệt với DB dev đang giữ dữ liệu; không được lấy kết quả seed DB trống làm bằng chứng thay thế cho nâng cấp dev/server.

### 11.6. Phân biệt nội dung Cộng đồng cần giữ với dữ liệu tìm kèo có thể dọn

Sau khi người dùng làm rõ C9, đã đọc lại `FeedPage.tsx`, schema User/Social/Matchmaking/Media/Rating và đường xóa bài, rồi kiểm kê DB local trong transaction READ ONLY. Chưa kiểm tra DB server; số lượng sau không đại diện server.

| Loại bài | Nơi hiển thị chính | Tổng bản ghi local | Phụ thuộc tương tác local |
|---|---|---:|---|
| `FREE` | Cộng đồng → Bài chia sẻ | 61 (59 đang công khai, không xóa/ẩn) | 148 comment, 474 reaction; 0 dòng ảnh bài tại thời điểm kiểm tra |
| `TOURNAMENT_RESULT` | Cộng đồng → Kết quả giải | 1 | Có FK tới giải đấu; chưa có comment/reaction/ảnh |
| `MATCH_FINDING` | Tìm đối thủ | 76 | Không có comment/reaction/ảnh trong mẫu local; gắn dữ liệu kèo/trận |

User và các bảng bài viết đang dùng chung không có nghĩa xóa bài tìm kèo phải xóa User hoặc bài chia sẻ. Có thể xác định phạm vi theo `posts.type` và các ID liên quan. Phải giữ cả bài Cộng đồng bị ẩn/xóa mềm và dữ liệu kiểm duyệt theo phạm vi bảo toàn, không chỉ sao chép những bài đang thấy trên màn hình. Không suy ra server không có ảnh chỉ vì local đang có 0 dòng ảnh bài.

Chuỗi phụ thuộc local của dữ liệu tìm kèo: **76 request → 177 lượt Apply/Invite → 55 trận → 301 rating**, cùng **3 nhóm chat liên kết**, **2 booking có 8 dòng chia tiền**. Bảng `matches` còn có **29 trận thuộc giải đấu**, vì vậy không được xóa/truncate toàn bảng `matches` khi dọn tìm kèo. Notification dùng resource ID không có FK nên cũng cần kiểm kê để tránh liên kết chết. Report và bằng chứng có thể trỏ tới bài hoặc tin nhắn cần dọn.

Các vấn đề phải được tách riêng:

1. **Nguồn seed sai địa điểm:** helper gán cùng phường cho mọi sân; sửa nguồn này để không tái sinh lỗi. Dọn dữ liệu cũ không tự sửa helper.
2. **Thiếu khu vực cho kèo chưa có sân:** cần thiết kế khu vực kèo độc lập, validation và migration; seed lại theo schema cũ vẫn thiếu.
3. **Sai hiển thị dữ liệu đã có:** frontend bỏ qua `externalCourt`, hiển thị mẫu số GROUP như sức chứa, active tab sai. Xóa/seed lại không sửa các lỗi UI này.
4. **Dọn dữ liệu có liên kết:** chỉ xóa `posts` sẽ bị FK chặn hoặc để phần nghiệp vụ chưa được xử lý nếu dùng xóa mềm. Chạy luồng xóa bài hiện hữu cũng không phải công cụ dọn test thuần túy: nó gọi hủy kèo, có thể phát sinh thông báo và tác vụ hủy booking/hoàn tiền theo trạng thái.

**Hướng hiện hành theo C11–C13:** giữ nguyên User, sân, Cộng đồng và giải đấu; lập phạm vi dọn dữ liệu tìm kèo có chọn lọc bằng script riêng. Sau khi làm lại chức năng, dùng tài khoản để tự tạo kèo qua UI, không seed lại kèo mẫu. Không reset toàn DB, không tạo lại tài khoản/Social. Tách rõ ba nhóm trước khi thực hiện:

- Bài tìm kèo và dữ liệu tuyển người chưa có giao dịch: xác định toàn bộ bản ghi con, media/report/notification trước khi dọn.
- Kèo/trận đã có booking hoặc chia tiền: phải chốt giữ booking và lịch sử, hay hủy/hoàn theo nghiệp vụ; không xóa giao dịch ví, tự trả số dư hoặc biến booking chia tiền thành booking cá nhân bằng suy đoán. Rating có trigger chống xóa nên cần thiết kế chuyển đổi bảo trì riêng nếu được duyệt, không tắt bảo vệ toàn hệ thống để xóa hàng loạt.
- Chat và giải đấu: chưa có quyền xóa nhóm/tin nhắn hoặc giải. Bài kết quả giải thuộc trang Cộng đồng và phụ thuộc dữ liệu giải; việc dọn tìm kèo không bao gồm các trận giải dùng chung bảng.

Dev áp dụng đúng quy trình và phạm vi sẽ dùng cho server, với kiểm kê/xem trước/backup/đối chiếu bảo toàn. Chưa có lựa chọn cuối cho dọn vật lý hay giữ lịch sử, tài chính/chat/Rating hoặc cách bổ sung seed có thể chạy lại trên DB đã có User/Social.

**Ranh giới được làm rõ bằng ảnh trang `/feed` (C10):** bảng `posts` dùng chung cho bài Cộng đồng và tìm kèo, còn `type` phân biệt `FREE` / `TOURNAMENT_RESULT` / `MATCH_FINDING`. Bài ở Cộng đồng dù nội dung viết “tìm kèo”, “solo” hoặc “tìm người” vẫn phải được giữ nếu là `FREE`; không lọc xóa bằng từ khóa trong nội dung, tên tác giả hoặc thời gian đăng. Bảo toàn trang bao gồm giao diện Feed và các phần dùng chung ảnh hưởng nó. Widget “Kèo đang tìm người” bên phải lấy dữ liệu matchmaking: nội dung tự thay đổi khi dữ liệu kèo thay đổi, nhưng không sửa bố cục/logic Feed để phục vụ việc thiết kế lại Tìm kèo. Nếu cách xử lý widget hoặc thay đổi điều hướng dùng chung cần khác hiện trạng, phải trình người dùng trước.

### 11.7. Hướng seed tối giản, không tạo dữ liệu Tìm kèo

Người dùng muốn sử dụng tài khoản để tạo dữ liệu qua chức năng ứng dụng, thay vì sinh nhiều kịch bản demo; không seed Tìm kèo, giữ User/sân/Cộng đồng và không đụng giải đấu. Yêu cầu cuối là phân tích phương án nên lượt này vẫn chỉ cập nhật tài liệu.

Phân biệt ba việc:

1. **Đơn giản mã seed:** thay đổi dữ liệu sẽ được tạo khi khởi tạo DB mới. Không làm biến mất dữ liệu đang có.
2. **Nâng cấp dev/server:** migration và công cụ chuyển đổi giữ dữ liệu hiện hữu theo C8; không gọi lại seed cần DB trống.
3. **Dọn dữ liệu Tìm kèo cũ:** công cụ và phạm vi riêng, có kiểm kê phụ thuộc như §11.6; không đồng nghĩa xóa Social, giải đấu, giao dịch ví hoặc mọi dòng trong bảng `matches`.

Ảnh hưởng đã kiểm tra trong code:

- `index.ts` đang gọi cả `seedMatchmaking` (bước 06), `seedRatings` (07) và `seedHorizonMatchmaking` (15). Bước 15 dùng helper bước 06, tạo trận quá khứ/kèo tương lai/chat/booking chia tiền và gọi lại seed rating. Không thể bỏ riêng một lời gọi rồi coi đã ngừng seed kèo.
- `context.ts` có `completedMatches` chỉ phục vụ chuỗi seed matchmaking/rating; cần kiểm tra và dọn consumer khi thực sự bỏ chuỗi này.
- `99-verify.ts` yêu cầu kèo liên tục, trận đã chơi từng ngày và các số lượng demo cá nhân; `demo-seed.test.ts` kiểm tra bộ demo đầy đủ. Cần điều chỉnh tiêu chí theo phạm vi seed mới, vẫn giữ kiểm tra không sinh kèo/rating và kiểm tra bảo toàn giải đấu/tài chính, không bỏ kiểm chứng toàn bộ.
- Bước 10 và 16 tạo giải dùng User và hỗ trợ ví; bước 10 gọi `ensureFunds` khi đăng ký có phí. Không phụ thuộc trực tiếp bước 06/07/15, nhưng không được xóa helper ví hoặc dữ liệu nền mà giải đấu đang cần.
- Bước 17 tạo thêm bài Social và chat; bước 11/18 cũng tạo nội dung/báo cáo/giao dịch demo. Vì vậy muốn các module này hoàn toàn do người dùng thao tác phải rà cả tác dụng phụ, không chỉ bỏ bước 08 hoặc 09. Chưa chốt cách cắt các bước này.

**Kiến trúc đề xuất để thảo luận, chưa triển khai:** seed khởi tạo DB trống chỉ giữ nền cần thiết (User/hồ sơ/khảo sát, cơ sở/sân/giá/ảnh/tiện ích, danh mục/cấu hình), và phần seed giải đấu hiện hữu cùng phụ thuộc cần thiết. Không tạo kèo/lời mời/đánh giá/chat kèo hoặc booking chia tiền cho kèo. Các kịch bản booking, chat, báo cáo, nạp/rút và giao dịch demo dày đặc có thể bỏ khỏi seed mặc định sau khi chốt phạm vi; không suy ra được phép xóa dữ liệu hiện có. Social hiện hữu không bị ghi đè hoặc seed lại. Việc có tiếp tục tạo bài Social mẫu trên DB hoàn toàn mới cần chốt riêng; dữ liệu/bài kết quả do seed giải đấu tạo vẫn thuộc phần giải đấu được bảo vệ.

Với dev/server đang dùng, không tạo lại tài khoản hay sân đã tồn tại. Kiểm tra luồng mới bằng chính tài khoản hiện có; ví hiện hữu giữ nguyên, cách cấp tiền test nếu cần phải rõ ràng và không sửa trực tiếp số dư. Việc bỏ seed tìm kèo không thay thế sửa các lỗi UI/logic; dữ liệu tạo qua UI giúp kiểm chứng đúng luồng hiện tại nhưng không thay kiểm thử tự động cho các tình huống cạnh tranh/lỗi.

Các điểm còn cần người dùng chốt trước khi thực hiện: có bỏ seed mặc định cho booking/chat/báo cáo/tài chính demo hay chỉ bỏ riêng matchmaking/rating; phạm vi dọn dữ liệu cũ; cách xử lý kèo đã trả tiền và chat/rating liên quan. Không đụng dữ liệu giải đấu hoặc các dòng dùng chung thuộc giải khi dọn tìm kèo.

### 11.8. Script dọn dữ liệu: chạy dev trước, server qua SSH

**Đã thống nhất cách vận hành, chưa triển khai:** sửa file seed chỉ thay đổi những lần tạo dữ liệu sau; muốn dọn dữ liệu đang có phải chủ động chạy công cụ dọn. Không chạy lại toàn bộ seed hoặc reset DB để thực hiện việc này.

Ba phần thay đổi được tách rõ:

| Phần | Mục đích | Khi nào có tác động |
|---|---|---|
| Đơn giản bộ seed | Ngừng sinh kèo/lời mời/trận/đánh giá mẫu theo phạm vi đã chốt | Khi seed được chạy trên DB khởi tạo phù hợp; sửa file không tự thay DB hiện hữu |
| Script dọn riêng | Xử lý dữ liệu tìm kèo cũ và phụ thuộc thuộc tập đã duyệt | Chỉ khi chủ động chạy chế độ thực hiện trên đúng DB đích |
| Migration | Thay đổi cấu trúc hoặc chuyển đổi dữ liệu gắn với thiết kế mới, ví dụ khu vực kèo độc lập | Khi triển khai migration đã được chốt; không chứa lệnh dọn toàn bộ dữ liệu demo một cách tự động |

Quy trình dự kiến sau khi người dùng cho phép viết và chạy công cụ:

1. **Dev:** viết script và kiểm chứng trên dữ liệu hiện hữu, theo cùng phạm vi/quy tắc bảo toàn sẽ dùng cho server. Không hardcode ID local hoặc thay thế bằng reset.
2. **Chuẩn bị server:** đưa script đã kiểm chứng lên cùng backend. Chạy thủ công qua SSH trong môi trường thực thi phù hợp của backend, dùng cấu hình kết nối DB server; không cần mở PostgreSQL công khai chỉ để chạy script. Lệnh và đường dẫn cụ thể sẽ được ghi khi công cụ tồn tại và môi trường đã được xác minh.
3. **Backup:** sao lưu DB và file upload/private storage; có cách phục hồi trước khi thực hiện. Khi dọn thực tế cần kiểm soát các tiến trình ghi/worker để không thay đổi tập bản ghi trong lúc xử lý.
4. **Xem trước:** chỉ đọc và in báo cáo DB đích, loại dữ liệu, ID/số lượng dự kiến xử lý, các liên kết và trường hợp chưa đủ quyết định. Không xóa file, gửi thông báo, hủy booking hoặc gọi dịch vụ làm thay đổi số dư trong bước này.
5. **Thực hiện:** chỉ xử lý tập dữ liệu đã được kiểm tra và duyệt. Tập dọn phải có ranh giới nhận diện rõ ràng để không cuốn theo kèo mới được tạo sau lần xem trước. Phần có phụ thuộc tài chính/chat/Rating chưa chốt thì báo và chưa xử lý; không tự bỏ ràng buộc hoặc chọn phương án thay người dùng.
6. **Đối chiếu:** kiểm tra dữ liệu tìm kèo theo kết quả dự kiến và bảo toàn User, sân, bài chia sẻ/kết quả giải, comment/reaction/media, phần giải đấu và những dữ liệu khác ngoài phạm vi. Đảm bảo không còn liên kết chết thuộc tập đã xử lý.

Script không chạy tự động khi backend khởi động, không gắn vào seed hoặc CD/migration để mỗi lần deploy đều dọn dữ liệu. Chạy dev trước không đồng nghĩa được tự chạy server; sau khi người dùng xem dev và cho phép mới thực hiện server. Sau đợt dọn được duyệt, không seed lại Tìm kèo; dùng tài khoản tạo qua ứng dụng.

**Tình trạng thực tế khi cập nhật mục này:** chỉ sửa file kế hoạch; chưa viết script, chưa sửa seed/source/schema, chưa chạy chế độ xem trước/thực hiện và chưa kết nối server. Cách xử lý các booking chia tiền, giao dịch ví, nhóm chat và Rating hiện hữu vẫn cần chốt trước khi lập tập dọn cuối cùng.

## 12. Phân tích lại từ bài tuyển người thực tế — chứng cứ và diễn tiến quyết định

Các mục dưới giữ cả hiện trạng code, phương án đã thảo luận và quyết định sau khi được chọn. C14–C20 tại §7 và tổng hợp §13 xác định hướng hiện hành; phần đề xuất/chi tiết chưa duyệt vẫn được ghi rõ.

### 12.1. Bằng chứng và giới hạn tham khảo

Người dùng cung cấp ảnh form hiện tại và ba bài tuyển người thực tế. Không sao chép số điện thoại hoặc thông tin liên hệ cá nhân từ các ảnh vào kế hoạch.

| Mẫu bài người dùng gửi | Thông tin giúp quyết định tham gia | Điều form hiện tại chưa thể hiện đúng |
|---|---|---|
| Tuyển thêm vài suất ca 22–24h, trình TB–TB+, phí chia đều cuối buổi | Giờ bắt đầu/kết thúc, địa điểm, trình độ, cách chia phí | Chưa biết số tiền ngay lúc đăng là trường hợp hợp lệ; không nên ép nhập một giá cố định |
| Nhóm đánh hai sân, tuyển khách ca 9–11h hoặc 10–12h; nam 70k/nữ 60k; chơi thêm có phụ phí | Suất cần tuyển, ca chơi, mức phí theo người, chính sách cầu/phụ phí | Nhóm đã tồn tại; đánh đôi không đồng nghĩa tổng cả buổi chỉ bốn người; phí tham gia không chỉ là tiền sân |
| Nhóm nhiều sân, có sẵn thành viên, giới hạn người mỗi sân; nam 55–60k/nữ 50k, có lịch hằng tuần | Số người cần thêm, trình độ, phí/range, sân và thời gian cụ thể | Cần phân biệt số người tuyển mới với tổng người của nhóm; không nên bắt người tạo mô hình hóa mọi thành viên bên ngoài |

Tham khảo công khai bổ sung ngày 10/12/2026:

- [Bản tổng hợp bài tuyển sân Thành Thái](https://tuyenvanglai.com/k/5ebfb135-ad63-430e-8116-6741776a0ceb): nhóm đã có hai cặp và tuyển thêm ba người, ca 10–12h, phí nam/nữ khác nhau. Trang ghi rõ tổng hợp từ bài đăng công khai; không coi đây là đã xác minh bài gốc Facebook.
- [Bản tổng hợp tuyển sân Tam Anh](https://tuyenvanglai.com/k/9e989f97-54c8-4f49-bebe-d18ea47fb09d): lịch hai giờ, tuyển vãng lai/cố định, phí nam/nữ khác nhau. Cùng giới hạn nguồn tổng hợp như trên.
- [Bài tuyển sân Đại Phát](https://tuyenvanglai.com/k/f348455a-ded9-4b6d-ab23-e5741012d560): nội dung nêu hai sân và phí gồm sân, cầu, nước. Chỉ dùng để tham khảo cấu trúc thông tin; nhãn thời gian tương đối trên trang không thống nhất với ngày trong nội dung nên không dùng để xác nhận lịch còn hiệu lực.

Đây là các ví dụ định tính, không phải khảo sát đại diện thị trường. Không suy ra bắt buộc phải xây CLB, lịch lặp, quản lý nhiều sân, phân giới tính hoặc thu phí từ mọi chi tiết của bài Facebook.

### 12.2. Vấn đề gốc: một trận và một buổi tuyển người đang bị gộp

Hiện tại `SINGLES` bắt buộc hai người, `DOUBLES` bốn người; hai loại này lấy thời lượng từ cấu hình. `GROUP` có tổng sức chứa, mức tối thiểu để chốt, người đi cùng và thời lượng riêng. Các giá trị này tham gia duyệt người, kiểm tra trùng lịch, chốt/tạo trận và đặt sân; không chỉ là nhãn trên form.

Trong các bài thực tế, chủ bài thường cần **tuyển thêm N người cho một buổi chơi**, nhóm có thể đã có thành viên và nhiều sân. Một buổi đánh đôi có bảy hoặc tám người thay phiên vẫn hoàn toàn hợp lý. Vì vậy bộ chọn “Đơn · Tổng 2 / Đôi · Tổng 4 / Giao lưu” đang buộc người tạo chọn mô hình kỹ thuật trước khi nói nhu cầu.

**Đã chọn theo câu 1A (C14):** bỏ bộ chọn ba loại bắt buộc khỏi luồng tạo chính; thay “sức chứa” bằng câu hỏi **“Bạn cần tuyển thêm bao nhiêu người?”**. Đây là thay đổi hướng nghiệp vụ, không phải chỉ xóa một khối giao diện. Chưa quyết định bỏ loại kèo khỏi dữ liệu hay giữ hình thức đơn/đôi dưới dạng tùy chọn.

Ví dụ: nhóm đã có sáu người và chỉ cần thêm ba người thì bài mới nên ghi “Cần thêm 3 người”; khi đã duyệt một tài khoản thì ghi “Còn 2 suất”. Không bắt chủ kèo khai sáu tài khoản hoặc nhập tổng nhóm chín người chỉ để diễn đạt nhu cầu này. Chủ kèo không chiếm một suất tuyển mới trong cách diễn đạt đề xuất, khác công thức tổng chỗ hiện hành.

**Không được bỏ kiểm soát số chỗ:** hệ thống vẫn cần giới hạn tuyển, duyệt người trong giao dịch và chống nhận quá số lượng. Yêu cầu đang chờ/lời mời chưa chấp nhận không tự được tính là một người đã nhận. Không suy ra đánh đơn/đôi từ con số tuyển, và không ngầm chuyển mọi kèo sang `GROUP` để né thiết kế.

Các điểm đã được làm rõ sau phân tích này:

- C25 cho chủ tự chốt, không buộc số người tối thiểu hoặc đủ N; C30 tuyển bù cùng buổi, chỉ chốt/thu người mới.
- C26/C34 chia đều theo số người chủ khai, có thể gồm người ngoài app; không buộc tạo tài khoản hoặc đưa người ngoài vào ví/chat.
- C32 khóa giá/cách thu bài từ lần nhận đầu; C36 khóa lịch/tỉnh; C37 cho sửa số tuyển trong giới hạn người đang giữ suất.
- C38/C39/C40 làm sân tùy chọn, booking hủy giữ kèo, chủ trả booking bình thường và thu người bằng luồng mới. Mô hình dữ liệu/ánh xạ Match, hợp đồng quyền chat và chuyển đổi code cũ thuộc giai đoạn 3, không hỏi người dùng đặt tên enum/bảng.

### 12.3. Phí tham gia cần có cấu trúc và tách khỏi giao dịch tiền sân

**Đính chính hiện trạng:** code đã có trường riêng `costNote`, không chỉ có nội dung bài viết. Tuy nhiên đó vẫn là ghi chú tự do, chưa có số tiền, đơn vị và phương thức phí rõ ràng. Để người tạo tự viết giá trong mô tả hoặc ghi chú chưa giải quyết được việc so sánh/hiển thị nhất quán.

| Cách tính gặp trong bài thực tế | Hướng nhập đề xuất | Cách hiển thị đề xuất |
|---|---|---|
| Giá chung đã biết | Số tiền theo VND/người/buổi | 70.000đ/người/buổi |
| Giá nam/nữ khác nhau trong bài tham khảo | Đã cân nhắc nhưng người dùng bỏ theo C33 | Sản phẩm mới chỉ có một mức chung; không triển khai phân giá theo giới |
| Chia thực tế cuối buổi | Chọn cách chia, ghi rõ khoản nào được chia; ước tính nếu có | Chia thực tế cuối buổi · chưa chốt số tiền |
| Khoảng giá hoặc chơi thêm tính phụ phí | Cần quyết định có cấu trúc hóa ngay hay ghi chú rõ trong đợt đầu | Phải ghi rõ dự kiến/phụ phí, không biến thành một giá chắc chắn |

Hướng hiện hành theo C33 là một mức giá chung, giữ phụ thu tối đa tùy chọn và chia thực tế theo C15–C16; bộ trường/schema chưa thiết kế. Min–max và phân giá theo giới là phương án đã cân nhắc, không thuộc form mới. Không mặc định thiếu giá bằng 0đ, miễn phí hoặc “chủ kèo thanh toán”; không thêm field giới tính hoặc bước chọn giá theo giới.

Đề xuất phần phí gồm: **cách tính → số tiền nếu có → ghi chú bao gồm sân/cầu/nước/phụ phí**. Ghi chú vẫn cần cho điều kiện phụ; không dùng nó thay số tiền và cách tính chính. Với giá chia sau, “chia” cần làm rõ chia cho người tham gia thực tế hay chỉ người qua ứng dụng; chưa tự đặt công thức.

**Hai khoản khác nhau:**

- **Phí tham gia buổi chơi:** thông tin chủ kèo công bố, có thể gồm sân/cầu/nước và các mức khác nhau. Theo C17–C18, có thể thu qua ví hoặc trực tiếp; đề xuất ban đầu chỉ hiển thị thông tin/trả trực tiếp đã được thay thế.
- **Chia tiền đặt sân qua hệ thống:** hiện tính từ giá booking thực tế, chia đều cho chủ kèo và tài khoản đã được nhận. `costNote` không quyết định số tiền ví. Nhóm đã có bên ngoài không tự trở thành người có ví để chia.

C17–C18 đã đưa thu phí tham gia qua ví vào hướng sản phẩm. Nếu phí đã bao gồm sân mà đồng thời mời chia tiền booking thì có nguy cơ trả tiền sân hai lần. Trước triển khai cần chốt cách phối hợp/khấu trừ và quyết định giữ hay thay luồng chia booking; không chỉ thêm một câu ghi chú rồi coi xong. Thu phí tham gia riêng từng người không thay quy tắc nguyên tử của booking hiện có khi chưa được duyệt.

### 12.4. Form và các trang bị ảnh hưởng

Đề xuất giữ một form chia nhóm theo C5, ưu tiên thông tin quyết định tham gia:

1. Ngày chơi, giờ bắt đầu và **giờ kết thúc**; hệ thống có thể tính thời lượng nếu thiết kế được duyệt. Việc cho đơn/đôi tự chọn thời lượng là thay đổi quy tắc hiện tại, không tự triển khai.
2. Sân đã có hoặc khu vực muốn chơi; giữ yêu cầu tỉnh/thành khi chưa có sân theo C3.
3. Khoảng trình độ và **số người cần tuyển thêm**.
4. Phí tham gia: cách tính, mức phí, ghi chú khoản bao gồm/phụ phí và hình thức thu. Split Bill tính thu trước chỉ mở khi chủ chọn dùng (C19), không ép thêm một bảng chi phí vào form mặc định.
5. Tiêu đề tùy chọn, nội dung thêm và ảnh; thu gọn vùng nhập mặc định. Tự gợi ý tiêu đề nếu chọn là đề xuất, không tự tạo lịch hoặc giá thiếu.

Ví dụ thông tin tóm tắt: “Tuyển thêm 3 người · 19–21h · Sân X · TB–TB+ · 70.000đ/người/buổi, gồm sân và cầu”. Không đưa tổng sức chứa nhóm hay số người thi đấu đồng thời vào vị trí số suất cần tuyển.

| Trang/luồng | Cần phân tích đồng bộ nếu đổi mô hình |
|---|---|
| Danh sách và bộ lọc Tìm kèo | Hiển thị số suất còn tuyển, khoảng giờ và phí có đơn vị; xem lại bộ lọc loại kèo. Lọc theo giá cần quy tắc cho chia sau/giá khác nhau nên chưa tự bổ sung |
| Chi tiết và xem trước bài | Cùng một cách đếm suất, phí/bao gồm/phụ phí trước nút xin tham gia |
| Sửa kèo, duyệt, mời, chốt, hủy/rút | Quyền sửa, giới hạn tuyển, điều kiện chốt và thông báo thay đổi; không chỉ đổi form tạo |
| Kèo của tôi và chi tiết trận | Thống nhất nhận diện buổi chơi, số người qua ứng dụng và tiến trình sau chốt |
| Đặt sân/chia tiền | Xác định ai trả, trả khoản nào, tránh thu trùng sân với phí tham gia |
| API/schema/migration và dọn dữ liệu | Phải có thiết kế được duyệt trước; việc sẽ dọn kèo cũ không thay thế hợp đồng dữ liệu hợp lệ |

**Ngoài phạm vi tự bổ sung:** lịch lặp hằng tuần, nhiều ca trong một bài, hệ quản trị CLB/thành viên cố định, phân sân và quản lý dụng cụ. Thu ví trong phạm vi C17–C19 là yêu cầu mới đã có; không tự mở rộng sang thu phụ phí chưa được đồng ý, cọc phạt bắt buộc, xử phạt vắng hoặc bảo đảm mọi người sẽ đến. Một bài cho một buổi/khung giờ là hướng đơn giản để cân nhắc, chưa dùng để phủ định các nhu cầu khác khi người dùng chưa chọn.

Cộng đồng, User, sân và giải đấu tiếp tục theo C7–C13; không thay component dùng chung làm ảnh hưởng form đăng Social hoặc sửa Feed để thực hiện các đề xuất này.

### 12.5. Các lựa chọn đã trình và trạng thái trả lời

1. **Mô hình tạo bài — đã chọn A (C14):** tuyển thêm N người cho buổi chơi, bỏ chọn đơn/đôi/giao lưu bắt buộc. Phương án B trước đó là giữ hình thức nhưng tách số người tuyển. Cần thiết kế lại điều kiện chốt, không ngầm giữ hoặc bỏ quy tắc cũ.
2. **Mức phí — đã chọn theo đề xuất tại §12.6 (C15–C16):** một mức giá cơ bản chung theo C33, phụ thu tối đa tùy chọn kèm điều kiện; giữ lựa chọn riêng chia thực tế cuối buổi. Không bắt nhập min–max, không mặc định phụ thu 5.000đ.
3. **Thanh toán — được làm rõ bằng C17–C20:** chủ bài có thể chọn thu qua ví/trực tiếp; thiếu tiền xử lý riêng từng người, có thể trả ngoài để chủ xác nhận. Split Bill tính thu trước là tùy chọn cho chủ; chi tiết hình thức thu của khoản ước tính/quyết toán sau buổi vẫn cần chốt, không tự suy ra từ lựa chọn cho phí vãng lai.

Các câu hỏi về chốt khi chưa tuyển đủ, người có sẵn, giới hạn sửa và tránh thu trùng tại §12.2–12.3 vẫn đang mở; lựa chọn ba định hướng trên không tự giải quyết các quy tắc đó. Chỉ ghi thành quyết định C mới sau khi người dùng trả lời, và tiếp tục hỏi phần phụ thuộc trước khi lập kế hoạch triển khai.

**Kết quả lượt phân tích:** chỉ cập nhật file kế hoạch này; chưa sửa code/seed/schema, chưa chạy script hay thao tác dữ liệu dev/server.

### 12.6. Giá cơ bản và phụ thu — đã chọn hướng, chi tiết còn mở

Người dùng nêu ví dụ phụ thu thêm 5.000đ nếu hao cầu. Đây là **khoản phát sinh có điều kiện**, không nhất thiết là khoảng giá chưa biết. Không áp dụng mức 5.000đ cho mọi kèo hoặc tự coi đó là trần thu đã được duyệt.

| Phương án | Điểm phù hợp | Hạn chế |
|---|---|---|
| Một giá với nhãn “tham khảo” | Ít trường nhập | Không nói rõ có thể tăng bao nhiêu hoặc vì sao; người tham gia khó biết số tiền cần chuẩn bị |
| Giá từ min đến max | Phù hợp khi chủ kèo thực sự chỉ ước lượng được một khoảng | Hai ô giá; vẫn cần giải thích điều kiện áp dụng giá cao. Phương án này không được chọn thay giá cơ bản/phụ thu |
| Giá cơ bản + phụ thu có điều kiện | Diễn tả đúng ví dụ giá buổi chơi đã biết, có thể thêm ít tiền do hao cầu | Cần chủ kèo công bố số tiền/đơn vị/điều kiện; phải chốt đây là khoản cố định phát sinh hay mức tối đa |

**Đã chọn theo đề xuất (C15):** giá cơ bản theo VND/người/buổi, chỉ một mức chung theo C33; thêm mục phụ thu tối đa tùy chọn kèm điều kiện, chỉ mở khi cần. Ví dụ minh họa: “70.000đ/người/buổi; có thể phụ thu tối đa 5.000đ/người nếu hao cầu”. Chủ kèo tự nhập trần công bố; không tự mặc định con số 5.000đ hoặc biến ghi chú ước tính của dữ liệu cũ thành trần cam kết.

Ví dụ một mức chung 70.000đ/người với phụ thu tối đa 5.000đ/người nếu hao cầu: không bắt nhập lại min–max. Không cộng khoản phụ thu có điều kiện như thể chắc chắn phát sinh hoặc tự trừ ví. Ví dụ giá nam/nữ trước đây không còn áp dụng vì C33 đã bỏ phân giá theo giới.

**Đã chọn thêm theo đề xuất (C16):** giữ cách “Chia thực tế cuối buổi” bên cạnh một mức giá chung, không bắt nhập giá cơ bản cho lựa chọn này. C17–C18 bổ sung thu ví/trực tiếp; C19 bổ sung công cụ thu trước tùy chọn khi chủ muốn dùng. C26 chia đều, C32 khóa phí công bố, C34 đã chọn quyết toán thiếu/thừa; hình thức ghi nhận khoản ứng và tránh thu trùng sân vẫn cần thiết kế; chưa triển khai.

### 12.7. Hai tình huống thực tế: có sân trước và chia chi phí sau buổi chơi

**Yêu cầu người dùng đang đề nghị phân tích:** tuyển vãng lai có phí công bố và sân/khu vực; nếu đã đặt sân trên ứng dụng thì chọn booking để tự điền lịch và địa điểm. Trường hợp tìm bạn chơi trước, chưa có sân/chưa biết phí, cần khu vực mong muốn và có thể đặt sân sau ở bất cứ đâu; kết thúc buổi chủ kèo nhập tiền sân/tiền cầu thực tế để chia. Không bắt buộc booking qua ứng dụng. Chưa coi câu hỏi “bạn thấy vậy đúng không” là ủy quyền triển khai hoặc phê duyệt mọi quy tắc phụ thuộc.

#### Đối chiếu với code và tài liệu hiện tại

| Khả năng | Thực tế đã kiểm tra | Khoảng cách với nhu cầu mới |
|---|---|---|
| Chọn booking lúc tạo bài và tự điền | `PostComposer` chỉ gửi sân `EXTERNAL`; `RecruitmentService.normalizeDraft` chủ động từ chối `court.kind = BOOKING` | Chưa có luồng tạo từ booking; không chỉ thiếu nút trên giao diện |
| Gắn booking đã trả tiền | `MatchBookingLinkService` hỗ trợ sau khi đã hình thành trận `PENDING_COURT`; booking phải của chủ kèo, còn hiệu lực, đã trả tiền, đúng toàn bộ khung giờ, chưa gắn trận khác, không thuộc giải | Có nền để tái sử dụng kiểm tra, nhưng chưa hỗ trợ gắn trước khi chốt hay lấy booking làm nguồn điền form |
| Không đặt sân trên ứng dụng | Có khai báo sân ngoài; có thể thêm sân trước giờ chơi; sân ngoài giúp kèo đã chốt chuyển từ chờ sân sang xác nhận | Không bắt buộc booking là hướng đã có. Khu vực độc lập khi chưa có sân vẫn chưa triển khai (C3) |
| Chia tiền hiện có | `MatchBookingSplitService` lấy giá sân từ hệ thống, chia cho chủ kèo và tài khoản đã được nhận, kiểm tra/trừ ví tất cả ngay lúc đặt | Đây là trả tiền booking trước buổi chơi; không phải bảng chi phí thực tế cuối buổi |
| Nhập tiền sân/cầu thực tế sau buổi | Chưa có API/UI/bảng dữ liệu cho chi phí từng khoản, người ứng tiền và khoản mỗi người còn phải trả sau buổi | Là chức năng mới cần thiết kế; không thể chỉ đổi nhãn `costNote` hoặc thêm tiền cầu vào API đặt sân |
| Lưu phần tiền mỗi người | `booking_cost_shares` bắt buộc liên kết booking/payment, chỉ có PAID/REFUNDED và được tạo sau giao dịch ví thành công | Không phù hợp để giả làm bảng nợ/chia chi phí của buổi chơi ở sân ngoài |

Nguồn kiểm tra: `frontend/src/features/social/components/PostComposer.tsx`, `frontend/src/features/matchmaking/components/match-detail/BookingPicker.tsx`, `frontend/src/features/booking/pages/BookingDetailPage.tsx`, `backend/src/services/matchmaking/RecruitmentService.ts`, `MatchBookingLinkService.ts`, `MatchBookingSplitService.ts`, `RecruitmentLifecycleService.ts`, `backend/src/routes/matchmaking/matchRoutes.ts`, `backend/src/db/schema/bookings.ts`. Nhận xét dựa trên đọc mã nguồn, chưa thao tác tạo/gắn booking hoặc giao dịch để kiểm thử.

Project Brief §3.2 đã xác định booking tùy chọn và sân ngoài; đồng thời quy định chia tiền sân/trừ ví khi đặt (bổ sung 20/11/2026). Chia thực tế sau buổi là mở rộng khác về thời điểm, nguồn chi phí và người nhận tiền; nếu thay luồng cũ phải cập nhật Brief/PRD/Tech Design theo quyết định được duyệt. Không tự sửa tài liệu sở hữu trong lượt phân tích này.

#### Luồng đề xuất để người dùng xem xét

**Tình huống A — đã có sân, tuyển vãng lai:**

1. Tạo bài và chọn booking đã có, hoặc tự khai báo sân ngoài nếu đặt bằng điện thoại/kênh khác.
2. Với booking hợp lệ của chủ kèo, lấy ngày, giờ bắt đầu/kết thúc, cơ sở, sân và địa chỉ từ dữ liệu server. Hiển thị liên kết booking để kiểm tra; không cho sửa lịch/địa chỉ lệch booking khi vẫn giữ liên kết. Nếu muốn lịch khác cần đổi nguồn, cách thao tác cụ thể chưa chốt.
3. Chủ kèo khai số người cần tuyển, trình độ và một mức phí tham gia chung, phụ thu nếu có theo C14–C15. **Không tự lấy tổng tiền booking làm giá mỗi người**, cũng không suy ra giá tham gia chỉ bằng chia số người đang tuyển vì nhóm có thể đã có thành viên.
4. Người chơi xem điều kiện rồi xin tham gia; chủ kèo duyệt/chốt. Thu theo hình thức đã chọn và xử lý từng người theo C17–C18; tách danh sách được nhận khỏi tình trạng đã trả. Phí tham gia tách khỏi việc booking của chủ kèo đã được thanh toán như thế nào.

**Tình huống B — tìm người trước, chưa có sân và chưa rõ tổng phí:**

1. Nhập lịch mong muốn, khu vực theo C3, trình độ, số người cần tuyển; chọn “Chia chi phí thực tế sau buổi”, không bắt giá cố định và không hiển thị miễn phí.
2. Gom người, thống nhất rồi chốt; bổ sung sân qua booking hệ thống hoặc khai báo sân ngoài. Nếu chủ muốn thu trước, chủ động mở Split Bill và nhập thông số tính theo C19; không dùng thì vẫn chia sau buổi. C26 đã chọn chia đều theo số người chủ khai; thời điểm thu và đồng ý khoản thu trước/quyết toán còn mở. Nếu thời gian thực tế cần đổi so với bài đã có người thì phải có quy tắc thay đổi được duyệt, không âm thầm sửa lịch cam kết.
3. Đi chơi; sau buổi lập bảng tiền sân, tiền cầu và khoản khác nếu được hỗ trợ, kèm người đã ứng từng khoản và người thực tế chịu phí.
4. Hiển thị tổng, phần mỗi người và **còn phải trả sau khi trừ khoản đã thanh toán**, gồm khoản thu trước tùy chọn nếu có. Tính toán không tự đồng nghĩa trừ ví. C18 đã cho phép chủ xác nhận thu trực tiếp; hình thức và quy tắc thu/hoàn của phần quyết toán thực tế vẫn phải thiết kế riêng.

**Hai chiều phải độc lập:** đã có sân/chưa có sân là tình trạng địa điểm; giá công bố/chia thực tế là cách tính phí. Nhóm đã có sân vẫn có thể chia thực tế; tuyển vãng lai chưa chốt sân vẫn có thể công bố giá dự kiến. Không biến hai tình huống thành hai loại kèo bắt buộc mới hoặc tự khóa cách tính phí theo nguồn sân.

#### Các điểm logic cần giải quyết rõ

- **Code hiện tại khác hướng mới C38:** kèo `PENDING_COURT` bị hủy khi tới giờ và có các tác vụ hủy quá hạn. C38 đã bỏ yêu cầu phải bổ sung sân trước giờ chơi trong luồng mới; không giữ chờ xác nhận, tự hủy hoặc đòi chứng minh đã đặt ngoài vì thiếu trường địa điểm. Code chưa được sửa; phải cập nhật mọi nhánh tiến trình/worker liên quan khi triển khai, không chỉ thay form.
- **Booking trả trước và quyền rút:** code hiện khóa rút/loại thành viên nếu booking liên kết đã thanh toán thành công. Tạo bài từ booking chủ kèo đã trả trước có thể khiến mọi người mới được duyệt bị khóa rút ngay, dù chưa trả phí vãng lai. Cần duyệt lại mốc khóa/quy tắc hủy cho trường hợp này; không tự mở khóa hoặc áp đặt quy tắc cũ lên luồng mới mà không nêu tác động.
- **Không tính lại khoản đã trả:** nếu bốn người đã được trừ ví mỗi người 60.000đ tiền sân, sau buổi thêm 80.000đ tiền cầu chia đều, mỗi người chỉ còn trả 20.000đ tiền cầu. Bảng tổng có thể là 80.000đ/người nhưng không được thu thêm toàn bộ 80.000đ. Quy tắc này cần xét cả nguồn trả trực tiếp và nguồn trả qua ví.
- **Chi phí khác với hoàn ứng:** nếu chủ kèo ứng toàn bộ sân 240.000đ và cầu 80.000đ, bốn người kể cả chủ chia đều thì mỗi người chịu 80.000đ; ba người còn lại hoàn cho chủ tổng 240.000đ. Chủ không thu lại 320.000đ từ ba người rồi mặc định bản thân không chịu phí. Nếu nhiều người ứng tiền thì cần xác định người nhận hoàn ứng tương ứng, không mặc định mọi khoản đều về chủ kèo.
- **Danh sách trả tiền khác danh sách tuyển:** chủ kèo, người đã có trong nhóm, người được duyệt qua app và người thực sự đến có thể khác nhau. Lời mời/yêu cầu chưa nhận không tính phí. Cần chốt người ngoài hệ thống, người không đến, người chơi một phần buổi và khoản chịu do hủy muộn; không tự chia theo số tài khoản được duyệt hoặc số suất cần tuyển.
- **Bảng chi phí và quyền sửa:** ai được nhập, chứng từ/ghi chú cần gì, người tham gia xác nhận ra sao, có được sửa sau khi người khác trả không, xử lý khoản tranh chấp thế nào đều chưa quyết định. Chủ kèo nhập số tiền không phải quyền tự trừ ví thành viên.
- **Hoàn thành buổi khác hoàn tất tiền:** buổi đã kết thúc theo lịch có thể chưa có bảng chia hoặc còn người chưa trả. Không tự đặt thêm trạng thái Match hoặc gọi tất cả là đã thanh toán chỉ vì Match chuyển COMPLETED.
- **Hủy bài và hủy sân:** tạo từ booking đã trả vẫn cần lựa chọn giữ booking hay hủy theo nghiệp vụ; không tự hủy booking cá nhân khi chủ chỉ ngừng tuyển, cũng không tự thay quy tắc hoàn tiền booking hiện có.

#### Trạng thái các câu hỏi đã trình ở bước phân tích hai tình huống

1. **Thu tiền theo loại khoản:** C17–C18 đã chọn ví/trực tiếp cho phí vãng lai; C19 cho phép tính thu trước tùy chọn. Cách thu phần quyết toán thực tế sau buổi chưa được chọn; không tự trừ ví chỉ vì chủ nhập chi phí.
2. **Luồng chia tiền sân trước khi đặt hiện có:** A — trong luồng Tìm kèo mới, chủ ứng tiền đặt sân rồi chia cuối buổi (đề xuất nếu ưu tiên đúng cách đi chơi người dùng vừa mô tả); B — giữ thêm lựa chọn chia tiền sân trước bằng ví, cuối buổi chia phần còn lại. Cả hai chưa được chọn; không xóa lịch sử/giao dịch cũ trong bất kỳ phương án nào.
3. **Người được chia phí:** A — danh sách thực tế đi chơi, gồm chủ kèo và có thể có người ngoài app, chủ kèo khai để mọi người xem (đề xuất về phạm vi người chịu phí); B — chỉ chủ kèo và tài khoản đã được nhận qua app, đơn giản hơn nhưng không bao phủ nhóm có sẵn. Cách xác nhận tham dự, người vắng và nguyên tắc chia đều/khác nhau vẫn cần chốt sau lựa chọn này.

Phần đã được chọn sau đó được cập nhật theo C17–C20; phần còn mở không tự trở thành quyết định. Tiếp tục bảo toàn User/sân/Cộng đồng/giải đấu; chưa sửa source/seed/schema, chưa viết script/migration, chưa chạy giao dịch hoặc truy cập server.

### 12.8. Kiểm tra điều kiện rút và yêu cầu thu phí khi chốt

#### Điều kiện đang thực thi, không phải quy tắc mới

Đã đọc `RecruitmentLifecycleService.withdrawLocked`, `finalizeMemberDeparture`, `leaveMatch`, `removeMember`, `cancelLocked`, `BookingPaymentGuardService`, UI `RecruitmentActions`/`MatchActions`, và các test `matchmaking-payment-lock.test.ts`. Chỉ đọc code/test, chưa chạy test hoặc giao dịch dev/server trong lượt này.

| Tình huống của thành viên đã được nhận | Backend hiện xử lý |
|---|---|
| Chưa đến giờ chơi, kèo OPEN còn hiệu lực, chưa có booking từng thanh toán | Cho rút, trả suất; nếu có trận do GROUP mở tuyển lại thì cập nhật người rời |
| Đã chốt, trận còn chờ sân/xác nhận, trước giờ chơi, booking chưa từng trả thành công | Cho rút; GROUP mở tuyển lại và giữ trận, đơn/đôi hủy kèo/trận theo mô hình cũ |
| Booking gắn với request hoặc Match đã từng thanh toán thành công | Chặn thành viên rút và chặn chủ loại thành viên; trả lỗi 409, toàn bộ thay đổi trong giao dịch được rollback |
| Đến hoặc qua giờ bắt đầu, trạng thái hết hạn/hủy/kết thúc | Không cho rút theo luồng bình thường; alias leave có nhánh xử lý quá hạn chờ sân trước khi trả kết quả |
| Sân khai báo ngoài, không có booking hệ thống | Không có tín hiệu trả tiền từ sân ngoài để khóa; vẫn xét thời gian/trạng thái như các dòng trên |
| Chủ kèo muốn rời/hủy | Đi qua luồng hủy cả kèo trước giờ chơi, không phải quyền rút của một thành viên; vẫn có thể hủy sau thanh toán, xử lý booking/hoàn riêng |

`BookingPaymentGuardService` coi booking đã từng trả nếu `paidAt` tồn tại hoặc payment có trạng thái SUCCESS / REFUND_PENDING / REFUNDED / REFUND_FAILED. Vì vậy hoàn tiền không tự mở quyền rút; việc còn được thao tác còn phụ thuộc trạng thái kèo. Test hiện có kiểm tra cả các nhánh này, booking cũ ở Match và race giữa thanh toán với rút/loại. Không tuyên bố test đã chạy trong lượt phân tích.

**Điểm lệch với nhu cầu mới:** điều kiện khóa đang dựa vào tiền **booking của cả kèo**, không phải phí tham gia từng người đã trả. Booking do chủ ứng một mình cũng khóa mọi thành viên; ngược lại, chủ đã trả tiền sân ngoài thì code không biết để khóa. `close()` hiện chỉ kiểm tra danh sách/điều kiện chốt/trùng lịch và tạo trận, không thu phí tham gia.

**Lệch UI:** `RecruitmentActions` cho hiện nút rút theo trạng thái OPEN/MATCHED và trước giờ; `MatchActions` hiện nút rời theo trạng thái PENDING_COURT/CONFIRMED, chưa kiểm tra đầy đủ khóa thanh toán. Vì vậy thấy nút không đồng nghĩa được rút; backend vẫn từ chối. Khi sửa cần UI dùng quyền đủ điều kiện và lý do khóa, không nới backend cho khớp nút.

#### Thu vãng lai qua ví hoặc trực tiếp — yêu cầu C17

Người dùng muốn thu khi chốt nhằm giảm bỏ kèo; đây là thu **phí tham gia**, không phải chia tiền booking. Hình thức này phải dùng được kể cả khi sân đã được chủ đặt ở ngoài ứng dụng. Thu tiền có thể tăng cam kết nhưng không bảo đảm người chơi sẽ đến; không tự phát sinh phạt, mất tiền hoặc điểm uy tín.

- **Qua ví:** chủ công bố phí, người chơi thấy số tiền và điều kiện trước khi đồng ý. Theo C18, kiểm tra số dư khả dụng và thu riêng từng người khi chốt; ai thành công ghi nhận người đó, thất bại báo cả chủ/người chơi để trao đổi hoặc trả trực tiếp. Không rollback khoản đã thu của người khác vì một người thiếu tiền. Không thu lại phần đã trả hoặc trừ khoản đổi giá chưa được đồng ý; việc thử lại còn phải thiết kế.
- **Trực tiếp:** chủ tự thu; C18 cho phép chủ xác nhận người chơi đã trả, kể cả bài ban đầu chọn ví. Ghi rõ khoản ngoài do chủ xác nhận, không tạo giao dịch ví giả hoặc tự xác nhận đã thu chỉ vì chốt. Theo C23, xác nhận đã thu khóa tự rút; hoàn khoản ngoài do chủ hoàn ngoài. Quyền sửa xác nhận, luồng xin hủy và cách xác nhận đã hoàn còn cần chốt.
- **Phụ thu có điều kiện:** không thu ngay mức tối đa khi chưa biết hao cầu thực tế; cách thu khoản phát sinh qua ví hoặc trực tiếp cần được duyệt riêng.
- **Đích tiền và hoàn:** C20 chọn chủ hủy toàn bộ thì hoàn đủ phí tham gia đã thu; C22 giữ phí ví đến sau buổi rồi chuyển cho chủ, C23 xác định khoản trả ngoài do chủ hoàn ngoài. Mốc xác nhận buổi, chuyển sau buổi, ghi nhận hoàn ngoài và trường hợp hủy khác/vắng/mất sân vẫn cần chốt. Không dùng cơ chế trả tiền cho Court Owner để mặc định trả tiền cho người tuyển.
- **Booking đã trả:** không thu lại tiền sân qua chia booking nếu phí tham gia đã gồm sân. Nếu bỏ hoặc đổi khóa rút dựa trên booking thì phải bảo toàn người đã thanh toán theo cơ chế cũ; không tự áp dụng hồi tố lên giao dịch hiện hữu.

Hướng mới đã chọn C20/C23: người đã trả phí vãng lai qua ví hoặc được chủ xác nhận thu trực tiếp bị khóa tự rút, có luồng xin hủy/hoàn riêng; chủ hủy hoàn đủ phí tham gia đã thu. Việc chủ đã trả booking không tự chứng minh thành viên đã trả phí. C24 cho phép chủ loại người đã trả trước giờ chơi kèm hoàn đủ; tiến trình hoàn và chuyển đổi rule booking cũ vẫn cần chốt; chưa thay thế rule hiện hành trong Brief hoặc backend.

#### Chưa có sân/chưa biết phí, kể cả sân ngoài

Không phụ thuộc booking để thực hiện bảng chi phí sau buổi. Sau khi thống nhất sân ngoài, chủ khai địa điểm/lịch, bổ sung chi phí thật và người ứng như §12.7. Sân ngoài là thông tin do chủ khai, không hiển thị đã được hệ thống xác minh hoặc đã trả tiền chỉ dựa trên lời khai.

Các phương án cam kết trước buổi đã thảo luận, sau đó được làm rõ bằng C19:

| Phương án | Luồng | Đánh đổi |
|---|---|---|
| A — không bắt buộc thu trước (đã chọn kèm bổ sung C19) | Mặc định tìm người/cập nhật sân/chơi/chia thực tế; chủ muốn thu trước có thể mở Split Bill để tính khoản thu mỗi người | Không dùng công cụ thì không phát sinh thu trước; khoản thu nếu dùng là ước tính cần đối chiếu thực tế |
| B — thiết kế cọc cam kết/phạt riêng (chưa chọn) | Cọc với chính sách giữ/hoàn/vắng riêng | Không tự thêm chỉ vì C19 có công cụ tính thu trước; thu trước theo chi phí không đồng nghĩa cọc mất khi bỏ buổi |

Thời điểm dùng công cụ Split Bill và điều kiện cần có sân/lịch chưa được chốt. Chủ kèo nhập tiền sân ngoài không phải quyền tự trừ ví hoặc bằng chứng booking đã thanh toán. Đặt sân hệ thống cũng không tự quyết định hình thức thu phí giữa nhóm; khoản thu trước cần được công bố/đồng ý và không tự coi là giá cuối cùng.

#### Kết quả trả lời ba câu hỏi thu phí/rút kèo

1. **Thu ví nếu có người thiếu tiền — đã chọn C18/C21:** xử lý riêng từng người; thu thành công giữ nguyên, thất bại báo cả chủ/người chơi; người chơi có thể trả trực tiếp để chủ xác nhận. Không chọn phương án không thu ai nếu một người thiếu tiền. Người chưa trả vẫn giữ suất và chủ quyết định loại/tuyển bù; không tự giải phóng suất.
2. **Kèo chưa rõ phí/sân ngoài — đã chọn C19:** không bắt buộc cọc/thu trước; bổ sung Split Bill tùy chọn để chủ nhập thông số và tính thu trước nếu muốn. Không tự coi là cọc phạt.
3. **Rút sau thu ví — đã chọn 3A/C20:** khóa tự rút, xin hủy/hoàn theo quy tắc riêng; chủ hủy toàn bộ hoàn đủ phí tham gia đã thu. Không mặc định chủ được giữ tiền trong mọi lý do hủy.

Sau đó C21–C23 đã chọn giữ suất chưa trả, giữ tiền ví đến sau buổi và khóa tự rút sau xác nhận thu trực tiếp. C24 đã cho phép chủ loại người đã trả trước giờ chơi kèm hoàn đủ. Còn phải chốt tiến trình hoàn, mốc cụ thể chuyển tiền sau buổi, thu phụ phí, người ngoài app và cơ chế quyết toán/hoàn. Tổng hợp tại §13. **Chỉ cập nhật kế hoạch; chưa sửa code/seed/schema, chưa chạy test, giao dịch hoặc kết nối server.**

## 13. Review và tổng hợp hướng hiện hành sau C18–C24

### 13.1. Luồng sản phẩm đã thống nhất về hướng

Mục đích là giúp chủ kèo tuyển người, tổ chức buổi chơi và thu tiền thuận tiện, giảm đăng ký rồi không đến. Không tự mở rộng thành nền tảng bảo đảm tham dự, xử phạt, điểm uy tín hoặc cơ chế tranh chấp nhiều cấp.

| Tình huống | Chủ kèo làm gì | Tiền được hiểu thế nào |
|---|---|---|
| Tuyển vãng lai có giá | Khai sân/khu vực, lịch, số người tuyển, một mức phí chung và phụ thu tùy chọn; chọn thu ví/trực tiếp | Thu phí tham gia theo giá đã công bố; độc lập với booking và người đã trả tiền sân |
| Thu ví theo luồng chốt | Thu riêng từng người; thất bại thông báo chủ và người chơi để trao đổi/nạp tiền/chọn trả trực tiếp | Thành công của A không bị hủy vì B thiếu tiền; trả trực tiếp được chủ xác nhận và ghi đúng nguồn |
| Người đã được nhận chưa trả | Giữ suất, ghi rõ chưa trả; chủ quyết định loại và có tuyển bù hay không | Không tự loại/đặt hạn và không coi là đã thanh toán; người được tuyển bù phải theo giới hạn suất hợp lệ |
| Người đã trả và giữ/chuyển tiền | Khóa tự rút với trả ví hoặc trả trực tiếp đã được chủ xác nhận; phí ví giữ đến sau buổi rồi chuyển cho chủ | Tiền trả trực tiếp nằm ngoài hệ thống; chủ được loại trước giờ chơi kèm hoàn đủ theo C24; tiến trình hoàn và mốc chuyển sau buổi còn mở |
| Tìm người, chưa rõ tổng phí | Có lịch/khu vực, tự đặt sân ngoài hoặc qua hệ thống, cập nhật địa điểm nếu muốn; chia thực tế sau buổi | Không bắt giá cố định, không bắt booking, không mặc định miễn phí và không bắt thu trước |
| Chủ muốn thu trước cho nhóm chia chi phí | Chủ động dùng công cụ Split Bill, nhập thông số để tính số tiền mỗi người cần trả trước | Là khoản thu theo ước tính, cần đối chiếu với chi phí thật; không mặc định cọc phạt hoặc số tiền cuối cùng |
| Chủ hủy kèo đã thu phí tham gia | Hủy theo quyền và quy tắc được thiết kế; hoàn đủ phí tham gia đã thu theo C20 | Trả qua ví và trả ngoài có nguồn hoàn khác nhau; không giả lập hoàn ví cho khoản ứng dụng chưa từng thu |

**Ba điều cần thể hiện riêng trên UI:** người đã được nhận vào danh sách; kèo đã chốt hay còn tuyển; người đã trả/chưa trả/thử trả chưa thành công. Đây là mô tả thông tin sản phẩm, không tự tạo enum/API mới. Theo C21, chưa trả sau chốt vẫn giữ suất cho tới khi chủ loại hợp lệ; không đồng nhất chốt danh sách với toàn bộ đã trả.

**Split Bill là công cụ tùy chọn:** không dùng thì không bắt nhập thông số hoặc tạo yêu cầu thu trước. Khi dùng, các thông số như tiền sân dự kiến, tiền cầu dự kiến, số người chia là ví dụ để thảo luận; C26 đã chọn chia đều theo số người chủ khai, không tự lấy số người đang tuyển làm mẫu số. Giới hạn trường và quyết toán vẫn cần thiết kế. Tổng tiền booking chỉ có thể là nguồn chi phí khi thực sự liên quan, không phải điều kiện bắt buộc.

### 13.2. Các điểm đã sửa hoặc phát hiện qua review

| Điểm rà soát | Kết quả và xử lý trong kế hoạch |
|---|---|
| Phương án “thiếu một người thì không thu ai” còn nằm ở phần cũ | Đã thay bằng C18 đối với **phí tham gia**; giữ mô tả nguyên tử như hiện trạng của **booking**, không gộp hai loại giao dịch |
| Đề xuất chỉ công bố phí/thu trực tiếp ở §12.3 mâu thuẫn yêu cầu thu ví | Đã sửa thành thu ví/trực tiếp theo C17–C18, cập nhật chỗ ghi chưa chọn hoặc ngoài phạm vi |
| Chọn 2A dễ bị hiểu thành cấm thu trước | Đã ghi rõ không bắt buộc thu trước, nhưng có công cụ tính thu trước theo lựa chọn C19; không tự đổi thành cọc phạt |
| Danh sách được duyệt và danh sách đã trả dễ bị gộp | Đã tách ý nghĩa ở mục tiêu, luồng và kiểm chứng; C21 giữ suất người chưa trả để chủ quyết định loại/tuyển bù, không tự loại hoặc coi đã thanh toán |
| Xác nhận trả trực tiếp dễ bị ghi như giao dịch ví | Đã yêu cầu phân biệt nguồn do chủ xác nhận, không tạo tiền/giao dịch ví giả; cần lịch sử để đối chiếu và chống thu lặp |
| Đổi cách trả có thể đồng thời với ví đang xử lý | Cần thiết kế điều phối để một khoản chỉ được ghi nhận/thu một lần; thử lại không thu người đã trả và không tự hoàn/đảo giao dịch đang chạy bằng suy đoán |
| Chọn 3A nhưng phần cũ còn ghi toàn bộ hoàn/rút chưa chọn | Đã ghi C20: khóa tự rút sau trả ví, chủ hủy hoàn đủ; các tình huống khác tiếp tục để mở |
| R1/R2/R3 của vòng review đã được trả lời | Đã ghi C21–C23 và cập nhật trạng thái: quyền chủ với người chưa trả; giữ tiền ví sau buổi; xác nhận thu trực tiếp cũng khóa tự rút. Không hỏi lại các lựa chọn này |
| Quyền loại người có thể bị hiểu thành quyền giữ tiền của người đã trả | Tách người chưa trả (chủ có quyền loại theo C21) khỏi người đã trả (chủ được loại trước giờ chơi kèm hoàn đủ theo C24); không mặc định kick là mất phí hoặc tự hoàn/chuyển tiền |
| Booking của chủ đã trả vẫn khóa mọi thành viên trong code | Ghi thành điểm cần thay/giữ theo quyết định cụ thể; không mô tả code hiện tại đã đáp ứng rule phí tham gia mới |
| Mục tiêu/mã ưu tiên/lộ trình/tiêu chí kiểm chứng chỉ phản ánh bản UI ban đầu | Đã cập nhật C14–C20, MK-12–MK-15, Q4–Q5 và kiểm chứng tiền/thu trực tiếp/Split Bill/rút hoàn |
| Kế hoạch pha trộn hiện trạng, đề xuất cũ và hướng đã chọn | Thêm cách đọc ở đầu, cập nhật trạng thái trả lời tại §12.5–§12.8 và nhật ký; §7/§13 là điểm xem nhanh trong file, không thay tài liệu sở hữu |

**Kết luận review cập nhật sau C40:** nghiệp vụ chính đã tổng hợp xong tại PRD §16 để trình review giai đoạn 1. Chưa đủ để triển khai tiền/API/dữ liệu vì chưa có thiết kế kỹ thuật giai đoạn 3; không tự đánh dấu Ready. Q1–Q5/§11 là phần việc tiếp theo theo phạm vi, không ghi các quyết định đã chốt như câu hỏi còn mở.

### 13.3. Kết quả R1–R3 và những quyết định còn mở

**Đã chọn:**

- **R1A / C21:** người đã được nhận nhưng chưa trả vẫn giữ suất, chủ quyết định khi nào loại người chưa trả và có tuyển bù không. Không tự đặt hạn/loại, không tuyển thêm vượt số suất chỉ vì một người chưa trả.
- **R2A / C22:** tiền phí thu qua ví được hệ thống ghi nhận/giữ, chuyển cho chủ sau buổi. Mốc cụ thể xác nhận buổi hợp lệ và kỹ thuật giữ/chuyển vẫn phải thiết kế.
- **R3A / C23:** chủ xác nhận đã thu trực tiếp thì cũng khóa tự rút như ví; hoàn khoản ngoài do chủ hoàn ngoài và ứng dụng ghi nhận.

Thu thành công mới ghi nhận **đã thanh toán**, không phải điều kiện duy nhất để ở lại danh sách sau chốt. Người chưa trả tiếp tục giữ suất theo C21. Khi chủ loại một người chưa trả, cần thiết kế giải phóng suất, cập nhật thành viên/quyền chat và lựa chọn tuyển bù; không mặc định tự mở tuyển, tự hủy cả buổi hoặc xóa giao dịch cũ. Giới hạn thời gian loại và quy tắc mở tuyển lại vẫn cần duyệt.

**Đã chọn A / C24 — chủ được loại người đã trả trước giờ chơi, phải hoàn đủ phí:**

- Phí trả ví được hoàn qua hệ thống; phí trả trực tiếp do chủ hoàn trực tiếp và ứng dụng ghi nhận đúng nguồn.
- Không cho chủ giữ phí vì đã loại người chơi; không mở quyền loại sau giờ bắt đầu.
- C31 đã chọn loại/trả suất ngay, theo dõi nghĩa vụ hoàn riêng; xử lý hoàn lỗi và cách xác nhận hoàn ngoài còn phải thiết kế. Không đánh dấu đã hoàn chỉ vì chủ gửi yêu cầu loại.

C21 điều chỉnh người chưa trả, C24 điều chỉnh người đã trả. C20/C23 khóa **tự rút**, còn C24 cho phép **chủ loại kèm nghĩa vụ hoàn**; hai quyền này không mâu thuẫn. Chi phí/booking đã thanh toán theo cơ chế cũ phải được xử lý tương thích, không tự hoàn thêm tiền booking ngoài khoản phí tham gia hoặc ghi tiền hoàn hai lần.

**Rà soát sau C40:** các mục chốt, tuyển bù, phí, lịch/tỉnh, số tuyển, quyết toán, nhận tiền và sân/booking đã có đáp án tại PRD §16.8; không hỏi lại. Thiết kế UI/kỹ thuật theo §8, chưa thêm tính năng xin hủy/tranh chấp hoặc sửa lịch sử ngoài yêu cầu. Phạm vi dọn booking/ví/chat/Rating vẫn phải được duyệt riêng, không tự thực hiện.

**Phạm vi thực tế sau review:** chỉ sửa file kế hoạch này; chưa sửa source/seed/schema, chưa viết/chạy công cụ dọn, chưa chạy test nghiệp vụ hoặc giao dịch, chưa truy cập server, chưa commit/push.

**Điều chỉnh sau review C36–C38:** lịch/tỉnh và số tuyển đã được chọn; sân chi tiết là tùy chọn để hỗ trợ người dùng. Thiếu cập nhật sân không chứng minh buổi không diễn ra và không tạo thêm việc cần xử lý bắt buộc. Đổi wording khi cần thành “Chưa cập nhật sân”, không ép quy trình xác nhận địa điểm/booking. Các mô tả `PENDING_COURT`/hủy vì thiếu sân ở phần hiện trạng vẫn là chứng cứ code cũ, không là quy tắc đích.

## 14. Rà soát mức sẵn sàng phát triển và phạm vi thay đổi

### 14.1. Kết luận tại thời điểm người dùng yêu cầu review

**Chưa sẵn sàng triển khai toàn bộ.** C1–C27 xác nhận hướng sản phẩm và nhiều quy tắc quan trọng, nhưng chưa phải đặc tả hành vi/API/dữ liệu đầy đủ. Phạm vi đã mở rộng từ sửa UI sang tuyển theo số người, thu phí qua ví, giữ/chuyển tiền sau buổi, hoàn phí và chia chi phí độc lập booking. Không thể triển khai đúng chỉ bằng sửa frontend.

Đủ căn cứ để hoàn thiện thiết kế luồng, phác thảo form/trang, phân tích hợp đồng và lập các phần việc. Chưa tự bắt đầu code hoặc đánh dấu Ready. Các chi tiết trình bày theo DS01 và kỹ thuật như tên hàm/bảng, khóa giao dịch, chống thu lặp, API hay migration thuộc trách nhiệm thiết kế của người triển khai; không cần biến mỗi chi tiết đó thành một câu hỏi lựa chọn sản phẩm.

| Nhóm | Đã rõ | Còn thiếu trước phần triển khai tương ứng |
|---|---|---|
| Giao diện | Form chia nhóm, ưu tiên lịch/sân/người/phí; khu Kèo của tôi bốn phần; các lỗi mapping/điều hướng đã ghi | Bản thiết kế cho máy tính/điện thoại tại §18; trình tự hành động, hợp đồng và đường dẫn dự kiến tại §19 |
| Tuyển người | Tuyển thêm N người; chủ chốt; chưa trả vẫn giữ suất; chủ loại/tuyển bù; đã trả bị loại phải hoàn đủ trước giờ chơi | C25 bỏ minimum, C30 tuyển bù cùng buổi, C36 khóa lịch/tỉnh, C37 cho thay số tuyển trong giới hạn đang giữ; rút chưa trả/ngoại lệ còn phải mô tả |
| Thu/giữ/chuyển tiền | Ví/trực tiếp; kết quả riêng từng người; trả ngoài do chủ xác nhận; ví giữ tới sau buổi; chủ hủy hoàn đủ | Mốc xác định buổi hợp lệ và chuyển tiền; luồng xin hủy, hoàn khi loại, hoàn lỗi/hoàn trực tiếp, thay xác nhận ngoài và phụ thu |
| Split Bill | Tùy chọn, tính khoản thu trước nếu chủ muốn; vẫn chia thực tế được, không bắt booking | C26 đã chọn chia đều theo số người chủ khai có thể gồm người ngoài app; người ứng tiền, cách thu và quyết toán thiếu/thừa còn mở; giữ hay thay chia booking đang có |
| Dữ liệu và seed | Không seed Tìm kèo; giữ User/sân/Cộng đồng/giải đấu; dev nâng cấp cùng cách server; script dọn riêng | Tập dữ liệu cũ cần xử lý, booking/ví/chat/Rating liên quan và phương án chuyển đổi tương thích; chưa có script/migration hoặc cho phép thực thi |
| Tài liệu và kiểm chứng | Có kế hoạch, chứng cứ đọc code và tiêu chí kiểm chứng ở §9 | Cập nhật đúng Brief/PRD/Tech Design/schema/task theo thiết kế mới được chốt; triển khai rồi kiểm chứng các luồng/tiền/cạnh tranh trên DB test cô lập |

**Chứng cứ đối chiếu lại:** `RecruitmentService` còn bắt loại SINGLES/DOUBLES/GROUP và dùng `costNote`; `close()`/`rosterSufficient()` còn kiểm tra quy mô theo loại; `removeMember()` vẫn đi chung luồng rút và bị chặn bởi tiền booking. Tạo từ booking chưa được hỗ trợ ở form/service tạo; `MatchBookingLinkService` chỉ gắn booking sau hình thành trận. `MatchBookingSplitService` còn chia/trừ ví cả nhóm khi đặt sân; `booking_cost_shares` phụ thuộc booking/payment. `MatchmakingExpiryService` tự kết thúc trận theo lịch, chưa phải bằng chứng buổi thực sự diễn ra để tự chọn mốc chuyển tiền phí mới. Hạ tầng ví có debit/credit/hold/release/capture nhưng chưa đồng nghĩa đã có nghiệp vụ thu phí tuyển người/hoàn/chuyển cho chủ.

### 14.2. Những phần dự kiến thay đổi khi được cho phép triển khai

| Phần | Thay đổi theo hướng đã chọn | Giới hạn |
|---|---|---|
| Danh sách Tìm kèo | Bộ lọc/thẻ gọn hơn; ưu tiên lịch, sân/khu vực, trình độ, suất còn tuyển và phí có đơn vị | Không tự thêm tìm theo tên, lọc giá hoặc đổi sort/phân trang chưa chốt |
| Tạo/sửa kèo | Bỏ chọn loại bắt buộc; nhập số người cần thêm; lịch/khu vực/sân lên trước; giá chung, phụ thu, chia thực tế và hình thức thu | Chủ tự chốt C25, lịch/tỉnh/giá khóa C32/C36, số tuyển theo C37; sân chi tiết tùy chọn C38; không ảnh hưởng form đăng Social |
| Nguồn sân | Hỗ trợ chọn booking hợp lệ để lấy lịch/địa chỉ; tự khai sân ngoài hoặc tìm người theo khu vực rồi thêm sân | Không tự lấy tiền booking làm phí mỗi người hoặc xác minh lời khai sân ngoài; điều kiện gắn/hủy/đổi nguồn cần đặc tả |
| Chi tiết/quản lý | Thống nhất nhận diện kèo; quản lý yêu cầu/lời mời/thành viên, thu từng người, xác nhận trả ngoài, loại người và tuyển bù | Tách được nhận/chốt/đã trả; giữ quyền chat đúng thành viên; không tự tuyển bù hoặc vượt suất |
| Kèo của tôi/chi tiết buổi | Gom Cần xử lý/Đang tuyển/Sắp chơi/Lịch sử; phản ánh lịch, sân và tiến trình thanh toán đúng | Giữ đường dẫn cũ tương thích, không tạo trạng thái tùy tiện; lịch sử tiền không bị xóa khi người rời |
| Phí qua ví và trực tiếp | Thu từng người, báo thất bại, chống thu lại khoản đã trả; giữ phí ví rồi chuyển sau buổi; phân biệt khoản chủ xác nhận ngoài | Là nghiệp vụ mới; không dùng nguyên trạng cơ chế thu booking hoặc tự thu phụ phí chưa được đồng ý |
| Split Bill | Công cụ tùy chọn tính thu trước và đối chiếu chi phí thực tế; dùng được cho sân ngoài | C26 chia đều theo số người chủ khai; quyết toán thiếu/thừa còn mở; không mặc định khoản thu trước là cọc phạt |
| Rút/loại/hủy/hoàn | Khóa tự rút sau trả ví hoặc chủ xác nhận trả ngoài; chủ loại người đã trả trước giờ phải hoàn đủ; chủ hủy hoàn đủ | Chưa tự thay chính sách booking/giải; tiến trình hoàn/giải phóng suất cần thiết kế |
| Rating và dữ liệu | Ẩn gửi đánh giá mới, giữ lịch sử theo C4; bỏ seed Tìm kèo; thiết kế nâng cấp và dọn chọn lọc | Chưa chốt khóa API Rating; không sửa phong độ/thành tích giải, reset DB hoặc chạy dọn server |

Backend/API/schema, thông báo và các tiến trình nền sẽ phải thay đổi theo luồng đã duyệt, kèm kiểm thử phù hợp; đây không phải một đợt chỉ làm đẹp giao diện. Không đổi công nghệ hoặc thêm thư viện chỉ để thực hiện các yêu cầu này.

### 14.3. Ba quyết định nền tảng — đã được người dùng trả lời

Đã ghi C25–C27; không hỏi lại các lựa chọn này hoặc các hướng thu/rút/loại/hoàn đã chọn.

1. **Chốt — C25:** chủ tự quyết định, không buộc đủ N hoặc tối thiểu một người được nhận. Đề xuất một người tối thiểu đã được thay thế. Chốt vẫn là thao tác chủ trên kèo có thời gian/trạng thái hợp lệ, không tự hiểu thành bỏ mọi validation hoặc tự đặt sân. Cách mở tuyển bù/giữ cùng buổi còn cần thiết kế, không dùng hành vi đơn/đôi cũ tự hủy cả kèo bằng suy đoán.
2. **Split Bill — C26:** chia đều tổng khoản chi cho số người chủ khai, gồm chủ/người ngoài app nếu có; ứng dụng chỉ thu ví từ tài khoản và ghi nhận khoản ngoài đúng nguồn. Không thêm chia tỷ lệ hoặc theo giờ từng người ở đợt này. Quyết toán thiếu/thừa và người ứng vẫn cần đặc tả; kiểm tra mẫu số hợp lệ là validation của công cụ, không phải điều kiện tối thiểu để chốt kèo.
3. **Chuyển phí sau buổi — C27:** chủ chủ động bấm xác nhận/nhận thì mới chuyển, không tự chuyển vì đã hết giờ theo lịch. Tiếp tục giữ mốc sau buổi C22; không có quyền nhận trước buổi hoặc nhận khoản cần hoàn. Mốc mở nút và xử lý trạng thái ngoại lệ vẫn cần thiết kế.

Ba hướng nền tảng đã được chọn; còn hoàn thiện các quy tắc thứ cấp ở §13.3 và phạm vi xử lý dữ liệu tại §11. Không coi các lựa chọn này là tự duyệt toàn bộ thiết kế, đánh dấu Ready hoặc tự bắt đầu code. Lượt cập nhật chỉ sửa kế hoạch; không chạy test nghiệp vụ, không sửa source/seed/schema hoặc thao tác DB/server.

## 15. Rà soát thẩm mỹ và hiệu ứng — đề xuất thiết kế chưa chốt

### 15.1. Cách xem và bằng chứng hiện trạng

Người dùng thấy UI đơn giản, chưa cuốn hút và muốn phân tích bố cục/hiệu ứng trước khi làm lại. Đã đọc DS01, token thực tế `frontend/src/index.css`, `RouteTransition`, Button/Dialog/Tabs/Skeleton, và các màn/component Matchmaking. Chạy riêng Vite để xem **frontend hiện tại với API mô phỏng theo fixture UI**, không chạy backend/worker hoặc kết nối DB. Không gọi thao tác tạo bài/thu tiền/duyệt/loại thực tế.

Đã xem tám tổ hợp màn/kích thước: danh sách, form tạo, quản lý kèo và hoạt động cá nhân trạng thái rỗng, ở **1280 × 900** và **390 × 900**. Ảnh và số đo chỉ lưu tạm ngoài Git tại `/tmp/smashpro-matchmaking-design-review/`. Không coi số đo/không có lỗi JavaScript trong các màn mô phỏng là nghiệm thu nghiệp vụ hoặc bằng chứng dữ liệu server. Phân tích chi tiết trận/thanh toán bổ sung dựa trên code và lần rà soát trước.

| Điểm hiện tại | Bằng chứng/ảnh hưởng |
|---|---|
| Phân cấp thị giác chưa rõ | Khối lọc, thẻ kèo và khối quản lý lặp nền trắng, viền mảnh, bo góc/đổ bóng tương tự; ít điểm nhấn riêng cho khu tìm người chơi |
| Thẻ rộng nhưng thông tin chính nhỏ | Mẫu desktop có thẻ rộng 1052 px, cao 310 px; lịch/sân/trình độ/phí chủ yếu cùng cỡ chữ/tông muted. Badge loại, trạng thái, chỗ còn lại và dòng tổng chỗ lặp thông tin |
| Mobile ưu tiên bộ lọc quá nhiều | Mẫu 390 × 900: đầu thẻ thứ nhất ở khoảng y=857 px, phía sau gần một màn lọc/thanh công cụ; chưa quét được nội dung kèo ngay |
| Form giống composer Social | Mẫu desktop: dialog cao 828 px, vùng mô tả rỗng chiếm phần lớn nửa trên; lịch/phí/sân bị đẩy xuống, vùng bên phải dưới preview trống nhiều |
| Quản lý thiếu khối tổng quan đầu | Danh sách người chơi đứng trước khối lịch/tiến độ/hành động chốt; nhiều khung trắng nối tiếp nên cảm giác như form quản trị |
| Trang cá nhân rỗng có nhiều khối riêng | Lời mời/yêu cầu/kèo đều có khung rỗng; tốn chiều cao nhưng chưa tạo cảm giác một nơi quản lý buổi chơi thống nhất |

### 15.2. Hiệu ứng hiện có và phần còn thiếu

- **Đã có nền tảng:** `RouteTransition` mờ/trượt 8 px trong 280 ms khi đổi đường dẫn trong app; không chạy lại chỉ vì đổi query lọc/tab. Menu chính có nền chọn chuyển động. Dialog Radix có overlay mờ, zoom khi mở và các biến thể sheet; primitive hỗ trợ reduced motion.
- **Nút hiện tại:** biến thể mặc định chủ yếu đổi màu; biến thể `brand` đã có gradient nhẹ, phản hồi hover/nhấn. Các nút ở danh sách hiện chủ yếu dùng mặc định/outline. Không kết luận toàn bộ dự án thiếu hiệu ứng.
- **Danh sách kèo:** `MatchDiscoveryCard` chưa có hiệu ứng vào lần lượt hoặc phản hồi hover cho cả thẻ; helper `staggerClass` có sẵn nhưng luồng danh sách này chưa dùng. Skeleton hiện là khối chờ tổng quát, chưa giống cấu trúc thẻ kèo thật.
- **Tab và thông tin:** nhiều nơi đổi màu/viền là chính; chưa có chuyển động riêng giúp người dùng theo dõi việc chuyển nhóm hoặc trạng thái trong khu Tìm kèo.
- **Nhận định:** thêm nhiều animation không tự giải quyết khoảng trắng, thông tin chìm hoặc form dài. Cần thiết kế lại phân cấp/thông tin trước, sau đó dùng chuyển động để làm rõ thao tác.

### 15.3. Hướng thị giác A đã được chọn, chi tiết còn thiết kế

**Ưu tiên: thể thao hiện đại, có chiều sâu, gọn để tìm buổi chơi.** Giữ nhận diện xanh SmashPro và DS01; không đổi theme toàn ứng dụng. Dùng token xanh rừng cho một vùng nhận diện gọn, trắng/ngà cho nội dung và lime hiện có làm điểm nhấn trang trí tiết chế. Không dùng xanh thương hiệu để ngầm biểu thị mọi khoản đã trả; trạng thái tiền phải có chữ/biểu tượng rõ.

| Khu vực | Hướng đề xuất để dựng mẫu |
|---|---|
| Đầu danh sách | Dải giới thiệu thấp, tên trang/ý chính/nút đăng kèo nổi bật; có thể dùng nét sân/vợt/cầu dạng vector hiện có. Không dùng hero lớn đẩy kết quả xuống sâu |
| Bộ lọc | Desktop gọn theo hàng; mobile là tóm tắt lựa chọn + nút mở lọc. Bố cục giảm chiều cao không tự đổi cơ chế áp dụng lọc, URL, sort hoặc phân trang |
| Thẻ kèo | Phân khu rõ: lịch/khung giờ dễ quét; tiêu đề, sân, trình độ ở nội dung; suất còn tuyển và phí có đơn vị nổi bật; tác giả/mô tả là lớp phụ. Ảnh chỉ dùng khi có ảnh thật hợp lệ, không tạo ảnh sân giả để lấp thẻ |
| Form một màn | Tiêu đề form gọn; lịch–sân/khu vực–số người–phí trước; nội dung/ảnh phụ xuống cuối. Desktop có tóm tắt vừa đủ; mobile không dành cả màn đầu cho mô tả. Vẫn một form chia nhóm, không wizard |
| Chi tiết/quản lý | Khối tổng quan buổi chơi và bước cần làm ở đầu; dưới là người/yêu cầu/lời mời. Làm rõ được nhận, chưa trả, đã trả, đang hoàn; nút loại/hủy tách khỏi hành động chính |
| Kèo của tôi | Bốn phần đã chọn theo C6; thẻ và trạng thái dùng chung ngôn ngữ với danh sách; rỗng có minh họa vector nhỏ và hành động phù hợp. Số đếm nếu có phải từ dữ liệu thật |
| Chi phí và nhận tiền | Cảm giác bảng kê rõ ràng: tổng, phần từng người, nguồn đã trả, còn phải trả/hoàn; nút nhận tiền theo C27. Không dùng hiệu ứng làm khoản đang xử lý trông như đã thành công |

C28 đã chọn **A — thể thao hiện đại có dải xanh đậm/điểm nhấn nét sân**. Phương án B sáng/tối giản hơn không phải hướng được chọn. Hình khối cụ thể, bố cục, nguồn ảnh, URL và component vẫn phải được cụ thể hóa trong giai đoạn 2, không coi việc chọn phong cách là duyệt mọi thay đổi API/hành vi.

### 15.4. Hiệu ứng đề xuất và giới hạn

| Tương tác | Hiệu ứng nên cân nhắc |
|---|---|
| Vào trang/lượt kết quả đầu | Giữ chuyển trang chung; thẻ có thể hiện nhẹ theo nhịp, không cộng hai lớp chuyển động lên nhau hoặc chạy lại sau mỗi lần refresh/polling |
| Rê/nhấn thẻ và nút | Thẻ nhấc 1–2 px khi dùng chuột, nút nhấn phản hồi ngắn; vẫn có focus rõ khi dùng bàn phím, thông tin chính không phụ thuộc hover |
| Chuyển tab | Chỉ báo chọn chuyển nhẹ, vùng nội dung mờ ngắn; giữ focus, vị trí cuộn và không dựng lại toàn trang để tạo hiệu ứng |
| Mở form/bộ lọc | Desktop fade/scale nhẹ; mobile sheet trượt ngắn nếu chọn mẫu đó. Nút hoàn tất dễ tiếp cận, không che bàn phím, thanh điều hướng hoặc nút chat |
| Thêm/xóa ảnh hoặc mở trường phụ | Hiện/ẩn ngắn giúp thấy thay đổi, tránh nhảy bố cục đột ngột; không đổi validation/giá trị nhập do animation |
| Thu tiền, loại, hoàn | Phản hồi đang xử lý và kết quả rõ; chỉ hiện thành công khi có kết quả backend, không giả lập tiền đã nhận bằng animation lạc quan |

Mục tiêu chuyển động thao tác khoảng 150–300 ms; ưu tiên opacity/transform, tôn trọng `prefers-reduced-motion`, không dùng loop trang trí trong danh sách/form, parallax hoặc confetti cho việc trả/hoàn tiền. Không thêm thư viện: dự án đã có Motion/Radix/Tailwind và các thành phần nền cần thiết. Không sửa animation/global token/shared component theo cách làm thay đổi trang Cộng đồng đã được bảo vệ.

**Bước thiết kế ở giai đoạn 2 theo hướng A đã chọn:** phác thảo danh sách, thẻ kèo và form tạo desktop/mobile để xem cùng nhau trước khi mở rộng sang quản lý/chi phí. Tiêu chí: nhìn được thông tin kết quả sớm trên mobile, lịch/suất/phí dễ quét, chuyển động không cản đọc/thao tác, nội dung dài vẫn ổn và giảm chuyển động có bản tĩnh. Bản mẫu mới đã được dựng ở giai đoạn 2, xem §18; UI sản phẩm chưa thay đổi.

## 16. Chuẩn bị nhánh, thư viện và phạm vi giai đoạn 1 trình duyệt

### 16.1. Nhánh và ranh giới lượt chuẩn bị

- Nhánh mới: **`feat/matchmaking-redesign`**, tạo từ nhánh local **`develop`**; không pull/merge hoặc đổi lịch sử Git.
- File kế hoạch đã có ở working tree trước khi tạo nhánh và được giữ lại trên nhánh mới, không bỏ nội dung đã trao đổi.
- Thực tế thay đổi: nhánh và file kế hoạch này. Chưa stage/commit/push, chưa thay runtime source, dependency, migration, seed hoặc dữ liệu.
- Người dùng **đã duyệt phạm vi giai đoạn 1 dưới đây** bằng “ok tiến hành”. Chỉ bắt đầu công việc đặc tả đó; không dùng ủy quyền tuần tự của các đợt UI lịch sử để tự triển khai phạm vi khác.

### 16.2. Tài liệu frontend và thư viện đã đối chiếu

Đã đối chiếu `docs/architecture/frontend.md`, `docs/architecture/tech-stack.md`, `frontend/README.md`, kế hoạch frontend hiện hữu và `frontend/package.json`; xem thêm primitive/token/animation trong lần rà soát §15. Danh mục dưới là thư viện được khai báo/được phép trong repo, không phải kết quả kiểm chứng mọi phiên bản đã cài ở từng môi trường.

| Nhu cầu đợt làm lại | Tận dụng hiện có | Cách dùng |
|---|---|---|
| Bố cục, màu, chữ, bo góc | Tailwind v4, token DS01 tại `index.css` | Giữ nhận diện, không đổi theme hoặc CSS toàn app để phục vụ một feature |
| Dialog/sheet/tab/menu/form control | shadcn/Radix, CVA/clsx/tailwind-merge và `cn()` | Tái sử dụng primitive; phần riêng đặt trong feature, không tự dựng lại focus trap/menu |
| Hiệu ứng | Motion, tw-animate-css, RouteTransition/stagger hiện có | Ngắn 150–300 ms khi phù hợp, reduced motion, tránh chạy lặp do refresh hoặc animate chồng |
| Icon | Lucide | Một bộ icon thống nhất; minh họa nét sân ưu tiên vector/thành phần sẵn có |
| Form và kiểm tra dữ liệu | React Hook Form, Zod, resolvers | Dùng trong form mới khi triển khai; không tự đổi rule/default để thuận tiện cho UI |
| Thông báo phản hồi | Sonner và thông báo lỗi inline | Toast cho phản hồi tạm thời; lỗi trường nhập và lỗi tiền phải còn xem được tại chỗ |
| Dữ liệu/ngày giờ | HTTP client hiện có, TanStack Query nếu đúng phạm vi; date-fns/Intl | Giữ cookie/CSRF/timezone; có thư viện không đồng nghĩa được migrate cache/polling toàn app |
| Biểu đồ/confetti | Recharts, canvas-confetti đã có | Không cần cho phạm vi Tìm kèo hiện tại; không dùng để trang trí màn thu/hoàn tiền |

Không đề xuất cài thư viện mới hoặc đổi framework. Các nguyên tắc UI-check, bàn phím, vùng bấm, responsive và kiểm chứng §9 tiếp tục áp dụng khi triển khai.

### 16.3. Giai đoạn 1 — phạm vi đã được người dùng duyệt

**Mục tiêu:** chuyển các quyết định đã trao đổi thành đặc tả nghiệp vụ nhất quán, đủ để thiết kế UI và kỹ thuật mà không phải đoán. Đây là giai đoạn hoàn thiện nghiệp vụ/tài liệu; **chưa dựng hoặc sửa giao diện chạy thật**.

Các công việc dự kiến:

1. **Hợp nhất yêu cầu:** lập bản tóm tắt hiện hành từ các quyết định đã chốt, phân biệt quyết định đã chốt với câu hỏi còn mở; loại diễn đạt mâu thuẫn hoặc đề xuất cũ không còn áp dụng. Không hỏi lại các lựa chọn đã xác nhận.
2. **Mô tả hai luồng đầu cuối:** tuyển vãng lai có sân/phí công bố; tìm người theo khu vực rồi thêm sân/chia chi phí, có Split Bill thu trước tùy chọn. Nêu bước của chủ/thành viên từ đăng bài, duyệt/mời, chốt, trả tiền đến kết thúc/nhận tiền.
3. **Lập bảng quyền và tình huống:** đã được nhận/chưa trả/đã trả ví/chủ xác nhận trả ngoài; tự rút, chủ loại, tuyển bù, chủ hủy, hoàn phí và chủ nhận tiền. Chỉ mô tả hành vi sản phẩm, chưa tự tạo API/enum/schema.
4. **Giải quyết những điểm còn thiếu theo luồng:** trình vấn đề kèm phương án đề xuất để người dùng chọn, tối đa ba câu trọng tâm mỗi lượt. Ưu tiên mở tuyển bù, đổi lịch/giá/khu vực khi đã có người, hoàn trực tiếp/hoàn lỗi và quyết toán khoản thu trước. Chưa có câu trả lời thì ghi rõ phần phụ thuộc, không tự chốt.
5. **Đầu ra review:** cập nhật bản nháp nghiệp vụ tại tài liệu feature sở hữu khi phạm vi đã được duyệt, kèm ánh xạ quyết định và tiêu chí nghiệm thu; cập nhật plan, chỉ ra điểm đủ rõ/chưa rõ để chuyển giai đoạn 2–3. Không sửa shared Brief/schema hay đánh dấu Ready trong lượt chuẩn bị hiện tại.

**Người dùng sẽ nhận được:** hai sơ đồ/luồng nghiệp vụ, bảng quyền và thu/rút/loại/hoàn/nhận tiền, danh sách quy tắc đã chốt/còn thiếu, bản nháp đặc tả và tiêu chí nghiệm thu. Không biến giai đoạn 1 thành đợt refactor thư viện, foundation UI hoặc bộ tài liệu trùng lặp với nguồn sở hữu.

**Chưa thuộc giai đoạn 1:** code frontend/backend, API/schema/migration thực thi, seed/script dọn, giao dịch ví, thao tác dữ liệu dev/server, deploy và commit/push. Thiết kế trực quan desktop/mobile theo A ở giai đoạn 2; hợp đồng kỹ thuật ở giai đoạn 3.

**Điều kiện kết thúc:** các luồng nhất quán với quyết định được duyệt; câu hỏi ảnh hưởng phần tiếp theo có đáp án hoặc phạm vi rõ; đặc tả được trình lại để xem xét. Không ghi hoàn tất chỉ vì liệt kê thêm câu hỏi. **Trạng thái hiện tại: bản nháp đầu ra đã hoàn thiện để review; D1–D6/D7a–D7c có đáp án. Chưa tự đánh dấu Ready; tiến độ giai đoạn 2 hiện tại xem §18.**

### 16.4. Kết quả giai đoạn 1 đang thực hiện

Nội dung nghiệp vụ được ghi vào đúng nơi sở hữu tại **[PRD Matchmaking §16](../features/matchmaking/matchmaking/prd.md#16-thiết-kế-lại-tìm-kèo--đặc-tả-nghiệp-vụ-giai-đoạn-1)**, không tạo thêm bản đặc tả cạnh tranh trong plan:

- Đã hợp nhất mô hình tuyển thêm N, ba tiến trình được nhận/chốt/đã trả và các hướng C1–C40.
- Đã có hai sơ đồ: tuyển vãng lai có phí, và tìm người/thêm sân/chia chi phí với thu trước tùy chọn.
- Đã có bảng quyền, ánh xạ quyết định, 25 tình huống nghiệm thu MM-R01–MM-R25 và danh sách điểm khác nghiệp vụ đang chạy.
- Đã chọn D1–D3 theo đề xuất, ghi C30–C32 và cập nhật trực tiếp vào luồng/bảng quyền/tiêu chí của PRD, không giữ ba câu này như TBD.
- Đã chọn thêm C33–C35: một mức giá chung, không cần giới tính hồ sơ; quyết toán thiếu chủ động trả thêm/thừa hoàn đúng nguồn; chỉ mở nhận sau giờ kết thúc, kèo không hủy, đã quyết toán nếu dùng Split Bill, chủ bấm mới chuyển.
- Đã chọn C36–C38: khóa lịch/tỉnh sau lần nhận đầu, số tuyển được thay nhưng không dưới số đang giữ; sân ngoài/cập nhật sân là tùy chọn, không hủy/giữ chờ/chặn tiến trình vì thiếu địa điểm.
- Đã chọn C39/D7bA: booking đã gắn bị hủy vẫn giữ kèo, tiền booking xử lý riêng, chủ tự tìm sân khác hoặc hủy kèo; không hỏi lại phần này.
- Đã chọn C40/D7cA: chủ thanh toán booking bình thường, thu người qua phí tham gia/Split Bill mới; UI mới không thêm cách trừ ví cả nhóm cũ, lịch sử cũ giữ.
- Các quyết định D1–D6/D7a–D7c đã có đáp án; không tiếp tục ghi chúng như câu hỏi chặn giai đoạn 1. Hợp đồng kỹ thuật/đối chiếu dữ liệu thuộc giai đoạn 3 đã định; phạm vi dọn vẫn phải được duyệt riêng. Không thêm tính năng duyệt xin hủy/tranh chấp hoặc sửa lịch sử xác nhận ngoài chỉ vì trước đây đã liệt kê trong nhóm D7 rộng.

**Tác động code đã đọc cho C38 (chưa sửa):** `formMatch()`/`processStart()` trong `RecruitmentLifecycleService`; `hasCourtSql()`/`rosterSufficient()` và nhãn sân/trạng thái; `cancelOverduePendingCourtMatches()` cùng tiến trình bắt đầu/hoàn thành trong repository/`MatchmakingExpiryService`. Thiết kế giai đoạn 3 phải bỏ việc dùng thiếu địa điểm làm rào tiến trình của kèo mới và không giữ minimum người cũ trái C25; bảo toàn riêng dữ liệu booking/giải. Đây là ghi nhận phụ thuộc, không đổi enum hoặc chạy worker lúc làm tài liệu.

**Tác động code đã đọc cho C39 (chưa sửa):** `MatchBookingCancellationService` hiện đồng bộ booking hủy thành hủy trận/kèo; repository còn `reconcileCancelledBookings` và đường đồng bộ trong luồng hủy booking. Không chỉ bỏ một thông báo hoặc một nhánh worker. Thiết kế tiếp theo cần tách hiệu lực booking khỏi buổi tuyển người mới, giữ lịch sử/nguồn hoàn booking và tránh tác vụ nền hủy lại buổi đã được giữ. Không tự thay chiều chủ hủy kèo → xử lý booking ngoài quyết định đã có.

Phạm vi kiểm tra lượt này: đọc tài liệu/code, đối chiếu quyết định và kiểm tra tài liệu/liên kết. Chưa sửa source/API/schema/seed/shared Brief, chưa chạy test nghiệp vụ hoặc giao dịch, chưa truy cập server, chưa commit/push. PRD §16 giữ **Draft**; Ready của các phần lịch sử không tự duyệt đợt làm lại.

**Tổng kết đầu ra giai đoạn 1 để review:** hai sơ đồ, bảng quyền, ánh xạ C1–C40, 25 tình huống MM-R01–MM-R25 và ranh giới với Booking/Payments/Messaging/Rating/dữ liệu. Hướng thể thao A đã chọn; bản mẫu desktop/mobile đã dựng ở giai đoạn 2 cho danh sách, thẻ, form, chi tiết/quản lý/Kèo của tôi/chi phí tại §18. Đầu ra giai đoạn 1 không bao gồm code sản phẩm hoặc giao dịch.

## 17. Giải thích thời điểm sửa logic và ảnh hưởng database

### 17.1. Phần nào được làm ở giai đoạn nào

- **Giai đoạn 1:** chốt hành vi/quyền/luồng và tiêu chí nghiệm thu; viết đặc tả, chưa code.
- **Giai đoạn 2:** thiết kế giao diện/tương tác desktop/mobile theo hướng A, chưa đưa logic mới vào sản phẩm thật.
- **Giai đoạn 3:** thiết kế cách triển khai backend/frontend, API và schema delta/migration; xác định chính xác bảng/cột/ràng buộc và cách bảo toàn dữ liệu. Chưa tự chạy thay đổi DB.
- **Giai đoạn 4:** sửa **code logic/chức năng thật**, kết nối frontend–backend, viết migration/công cụ theo phạm vi được duyệt và kiểm chứng từng luồng ngay khi làm. Không đợi tới giai đoạn 5 mới kiểm thử các thao tác tiền/quyền.
- **Giai đoạn 5:** kiểm thử tích hợp/hồi quy tổng thể, bàn giao; không tự deploy hoặc dọn server.

### 17.2. Hiện trạng schema đã kiểm tra

Đã đọc `backend/src/db/schema/{matchmaking,bookings,wallet,social}.ts`, `WalletService` và đối chiếu schema toàn cục; chưa chạy migration hoặc kết nối DB trong lượt giải thích này.

- `matchmaking_requests` có lịch, loại kèo, capacity/minimum/companions và `cost_note` dạng chữ. Mã khu vực hiện gắn vào sân ngoài; có `area` cũ nhưng chưa là mô hình khu vực độc lập có cấu trúc như C3. Constraint còn ép đơn hai người/đôi bốn người/GROUP có minimum, nên thay sang tuyển thêm N cần thiết kế lại dữ liệu/ràng buộc, không chỉ sửa label.
- Sân/booking vốn có thể null trong schema; C38 bỏ yêu cầu cập nhật sân chủ yếu tác động logic tạo/bắt đầu/hủy/hoàn thành và worker. Không phải bỏ rào sân là phải thêm một bảng sân mới.
- `booking_cost_shares` bắt buộc `booking_id`, `payment_id`, tài khoản người trả và chỉ lưu PAID/REFUNDED sau khi trừ ví thành công. Nó không biểu diễn đủ khoản chưa trả, thu ngoài, sân ngoài, khoản ước tính hoặc chênh lệch chi phí buổi. C40 giữ lịch sử này, không dùng làm bảng phí tham gia mới bằng cách giả booking/payment.
- `wallet_accounts`, `wallet_ledger_entries`, `wallet_holds` và dịch vụ debit/credit/hold hiện đã có. Tái sử dụng nguồn tiền/sổ ví; cách liên kết khoản thu kèo, loại giao dịch và constraint cần rà ở giai đoạn 3. Không tự tạo ví thứ hai hoặc ghi số dư riêng cho phí kèo.
- `posts` dùng chung Cộng đồng/Tìm kèo/kết quả giải; `matches` dùng cả trận giao lưu và giải. Không đổi/xóa dữ liệu dùng chung hàng loạt để đơn giản hóa việc làm lại.

### 17.3. Phương án bảng mới sơ bộ — chưa là thiết kế schema

**Có khả năng cần thêm khoảng 3–4 bảng**, tập trung vào nghiệp vụ phí buổi chơi; số lượng/tên/quan hệ chỉ chốt sau thiết kế giai đoạn 3. Các nhóm dưới giải thích dữ liệu cần lưu, không phải DDL hoặc nguồn schema cạnh tranh với `database-schema.md`:

| Nhóm dữ liệu dự kiến | Mục đích |
|---|---|
| Bảng kê/chia chi phí của buổi | Khoản ước tính/thực chi, số người chủ khai để chia đều, tổng phải chia và tình trạng quyết toán |
| Phần tiền mỗi người | Người cần trả, số phải trả, phần đã trả/cần trả thêm/cần hoàn; liên hệ với kèo và tài khoản nếu có |
| Các lần thu/hoàn/nhận và xác nhận ngoài | Ghi từng lần xử lý, nguồn ví/trực tiếp, kết quả và liên kết tới sổ ví sẵn có; không coi xác nhận ngoài là giao dịch ví và không tạo thêm sổ tiền độc lập |
| Chi tiết từng khoản chi — nếu cần tách riêng | Dòng tiền sân/cầu/khoản khác. Nếu phạm vi chỉ cần vài khoản cố định thì có thể gộp vào bảng kê thay vì thêm bảng này; chưa tự chốt |

Bảng kèo hiện có dự kiến bổ sung dữ liệu có cấu trúc cho số tuyển, khu vực, phí chung/phụ thu và cách thu, đồng thời sửa constraint/quan hệ liên quan theo tương thích. Bảng Apply/Invite, User, sân, Social, ví và booking ưu tiên tái sử dụng; không hứa không sửa bất kỳ constraint nào của ví khi nghiệp vụ mới chưa có Tech Design. Dữ liệu giải đấu và lịch sử tài chính tiếp tục được bảo vệ.

**Mức độ thay đổi:** tập trung vào một cụm chức năng, nhưng đáng kể trong cụm đó vì có thu/giữ/hoàn/chuyển và quyết toán. Không chỉ vài trường form; cũng không phải tạo lại toàn database. Không chốt số bảng bằng cách đoán ngay lúc giải thích.

**Triển khai dữ liệu:** migration nâng cấu trúc và công cụ dọn dữ liệu test là hai việc khác nhau. Dùng đường nâng cấp giữ dữ liệu ở dev rồi server; dọn chọn lọc chỉ theo phạm vi được duyệt, không reset/seed lại DB và không xóa User, sân, Cộng đồng hoặc giải đấu. Tới giai đoạn 3 sẽ có sơ đồ bảng/quan hệ, danh sách thay đổi và cách nâng cấp để review trước khi thực thi.

## 18. Giai đoạn 2 — bản mẫu giao diện để review

**Trạng thái 10/12/2026:** theo yêu cầu tiếp tục của người dùng, đã dựng bản mẫu HTML/CSS/JS độc lập tại [smashpro-matchmaking-v1](../design/smashpro-matchmaking-v1/README.md). Đây là đầu ra thiết kế **Draft**, chưa phải tính năng chạy trong sản phẩm. Nghiệp vụ vẫn sở hữu tại PRD §16; yêu cầu trình bày mới tại §16.10, không thêm quyết định nghiệp vụ C41 bằng cách dựng UI.

### 18.1. Phần giao diện đã cụ thể hóa

| Màn | Thay đổi trong thiết kế |
|---|---|
| Khám phá/thẻ | Hero xanh rừng gọn, minh họa nét sân; lịch/suất/phí dễ quét; hai cột desktop, một cột mobile; bộ lọc mobile thu gọn |
| Tạo kèo | Một form có nhóm: lịch/khu vực → số tuyển/trình → phí/cách thu → lời nhắn/ảnh tùy chọn. Không bắt chọn đơn/đôi/giao lưu; có xem trước desktop và hai lựa chọn chưa công khai/công khai |
| Chi tiết | Lịch/khu vực, phí chung hoặc chia thực tế, điều kiện phụ thu, chủ kèo; trạng thái chờ duyệt nói rõ chưa giữ suất/thu tiền |
| Quản lý | Tổng quan trước danh sách; đã nhận/yêu cầu/lời mời; trạng thái tiền có nhãn riêng; xác nhận thu trực tiếp, loại và tuyển bù là các thao tác riêng |
| Kèo của tôi | Bốn phần Cần xử lý/Đang tuyển/Sắp chơi/Lịch sử; gom việc vào cùng buổi, không coi công việc và tiến trình là hai kèo |
| Chi phí | Thu ví/thu ngoài/chưa trả; khoản chờ hoàn giữ riêng; số dự kiến thuộc chủ trước buổi; nút nhận chỉ mở sau điều kiện và chủ bấm. Có ví dụ Split Bill riêng để review |

Các trường sân không chặn luồng mẫu; một mức phí chung, phụ thu có điều kiện không bị thu trước; số chia Split Bill nhập riêng và có thể gồm chủ/người ngoài app. Các yêu cầu/lời mời chưa giữ suất. Người thu ví lỗi vẫn giữ suất; loại trả suất ngay nhưng giữ nghĩa vụ hoàn, không tự mở tuyển bù.

### 18.2. Trình bày và tương tác

**Điều chỉnh ngôn ngữ theo yêu cầu mới nhất:** toàn bộ chữ hiển thị dùng tiếng Việt, gồm nhãn, hướng dẫn, thông báo và nội dung xem thử. Dùng “lịch đặt sân”, “chia chi phí”, “xem thử”; giữ tên thương hiệu. Ngày theo ngày/tháng/năm, giờ 24 giờ, lịch chọn ngày và nút chọn ảnh bằng tiếng Việt. Quy tắc này áp dụng cả khi đưa vào sản phẩm; chỉ đổi cách gọi, không bỏ chức năng liên kết lịch đặt sân hoặc chia chi phí.

Dùng font/biểu tượng/thang chữ/radius/màu DS01 hiện có, không thêm thư viện. Hiệu ứng: thẻ 240ms, lệch 45ms; hover nâng 2px; hộp thoại 180ms, nút 160ms; không lặp và có bản giảm chuyển động. Form mobile cuộn trong modal, tiêu đề và hành động cố định; hai nút chưa công khai/công khai vẫn truy cập được. Chữ thông tin tối thiểu 12px, trạng thái có nội dung chữ, focus/nhãn input và Esc.

Khi triển khai thật dùng React/Tailwind, shared layout/filter, shadcn/Radix, Motion, RHF/Zod, Query và Sonner đã có. Không copy nguyên CSS hoặc dữ liệu mẫu sang sản phẩm; không chốt route/API/schema từ hash của prototype.

### 18.3. Kiểm tra và giới hạn

- Đã chạy Chrome headless/Playwright riêng cho file tĩnh: năm màn chính và form ở 320/390/1024/1280px không tràn ngang. Trên 390px, thẻ đầu xuất hiện khoảng 544px, so với 857px trong khảo sát UI cũ §15; đây là số đo bố cục mẫu, không phải benchmark ứng dụng thật.
- Đã thử bộ lọc mobile, tải/rỗng/lỗi/thử lại, booking tự điền, thu trước tùy chọn, chờ duyệt, xác nhận ngoài, loại/trả suất, mở/chốt tuyển bù, số tuyển không thấp hơn số đang giữ, hủy kèo, nhận tiền trước/sau giờ và Split Bill chưa/đã đối chiếu. Esc trả focus, reduced motion tắt hiệu ứng. Không ghi nhận lỗi JS/tài nguyên hoặc request ghi trong lượt kiểm tra; ảnh/script kiểm tra ở `/tmp`, không đưa vào Git.
- Toàn bộ chỉ thay dữ liệu minh họa trong bộ nhớ. Không gửi tin, upload ảnh, chạm backend/worker/ví/DB hoặc chạy migration/seed/dọn dữ liệu; User, sân, Cộng đồng và giải đấu giữ nguyên. Chưa kiểm thử giao dịch thật, cạnh tranh, quyền/rút kèo đầy đủ, lịch sử booking hoặc accessibility toàn diện.

### 18.4. Bước tiếp theo và dọn dữ liệu cũ

**Giai đoạn 3** thiết kế hợp đồng API/schema/transaction/worker, ràng buộc và tương thích theo nghiệp vụ đã chốt, cùng cách di chuyển từ dữ liệu cũ. **Giai đoạn 4** mới sửa logic/chức năng thật, viết migration và công cụ dọn chọn lọc; chạy dev theo phạm vi đã duyệt sau xem trước/backup, không reset cho nhanh. Dọn trên server là lần thực hiện riêng theo quy trình đã thống nhất, không được coi việc tiếp tục làm UI là lệnh xóa dữ liệu server.

Bản mẫu có hướng dẫn mở/bấm tại README; chưa commit/push/deploy và chưa tự đánh dấu tài liệu Ready.

## 19. Giai đoạn 3 — thiết kế kỹ thuật và nâng cấp dữ liệu

**Trạng thái 10/12/2026:** người dùng đã đồng ý mẫu tiếng Việt và yêu cầu tiếp tục. Đã lập bản nháp kỹ thuật cụ thể để xem xét, chưa tự đánh dấu được duyệt hoặc triển khai mã chức năng thật. Các lựa chọn bổ sung C41–C43 đều đã được hỏi bằng phương án và được người dùng chọn A; không còn giữ chúng như câu hỏi chưa trả lời.

### 19.1. Đầu ra và nơi sở hữu

| Tài liệu | Nội dung mới |
|---|---|
| [PRD §16](../features/matchmaking/matchmaking/prd.md#16-thiết-kế-lại-tìm-kèo--đặc-tả-nghiệp-vụ-giai-đoạn-1) | C41 chủ tổng hợp, ứng hộ tự đối trừ ngoài; C42 chủ chịu phần lẻ; C43 tuyển bù chưa chốt đến giờ vẫn giữ người, không tự thu. Nâng tiêu chí dự kiến lên MM-R01–MM-R28 |
| [Thiết kế kỹ thuật §25](../features/matchmaking/matchmaking/tech-design.md#25-thiết-kế-lại-tìm-kèo--giai-đoạn-3-bản-nháp-10122026) | Biểu diễn phiên bản kèo, ba tiến trình, quyền, hợp đồng giao tiếp, giao dịch/khóa, thu riêng/hoàn/nhận, đường dẫn cũ, tiến trình nền và nâng cấp dữ liệu |
| [Schema toàn cục §14](../architecture/database-schema.md#14-thay-đổi-dự-kiến-cho-tìm-kèo--bản-nháp-10122026) | Cột/ràng buộc dự kiến của kèo, dấu chốt thành viên, loại thu nhập ví và bốn bảng; đây là nơi sở hữu cấu trúc, không có nguồn cấu trúc cạnh tranh trong plan |
| [Thiết kế thanh toán](../features/platform/payments-refunds/tech-design.md#phí-tham-gia-kèo-mới--thiết-kế-dự-kiến-10122026) | Trừ tiền người chơi thật nhưng chưa cộng chủ; đúng nguồn, chống lặp, khoản phải hoàn và thu nhập vào ví; không giả giữ số dư là đã trừ |
| [Đầu việc MM-32–MM-43](../features/matchmaking/matchmaking/tasks.md#đợt-làm-lại-tìm-kèo--đầu-việc-giai-đoạn-4-bản-nháp-10122026) | Thứ tự triển khai, phụ thuộc, vùng mã và điều kiện kiểm chứng từng phần; chưa bắt đầu hoặc đánh dấu hoàn thành |
| Brief, ma trận quy tắc, kiến trúc giao diện | Ghi hướng đích đã xác nhận và bản đồ màn dự kiến, phân biệt với mã/quy tắc lịch sử, không làm tài liệu dùng chung mâu thuẫn với thiết kế mới |

### 19.2. Ảnh hưởng dữ liệu dự kiến cụ thể hơn

Dự kiến **bốn bảng mới**: bảng tính chi phí, phần từng người, các lần thu/hoàn/nhận và lịch sử gắn lịch đặt sân. Bảng lịch sử giữ được mã lịch cũ khi chủ thay sân sau khi lịch trước bị hủy; không thay bảng đặt sân hoặc xóa lịch sử. C41 chọn chủ tổng hợp nên không cần thêm bảng chi tiết hoàn ứng nhiều người. Đây là đề xuất kỹ thuật ở nơi sở hữu cấu trúc, chưa phải bảng đã tạo.

Bảng kèo bổ sung phiên bản, số tuyển/khu vực độc lập, phí có cấu trúc, mốc khóa điều khoản và tiến trình tuyển; thành viên có dấu chốt từng lượt; sổ ví thêm nhận diện thu nhập chủ kèo. Tái sử dụng ví/sổ tiền hiện có, không tạo ví thứ hai hoặc lưu số dư phí có thể chi tiêu. Các ràng buộc đơn/đôi/nhóm cũ chỉ còn áp cho dữ liệu phiên bản cũ, không dùng để chặn chủ chốt 0 người ở phiên bản mới.

### 19.3. Rà soát những điểm dễ sai

- Chốt không trừ ví cả nhóm trong một giao dịch: lưu ý định bền vững, xử lý từng người độc lập và có chống lặp; thiếu ví không tự thu lại khi nạp tiền.
- Đã nhận, đã chốt và đã trả có dấu riêng; tuyển bù không đưa người cũ về chưa chốt, không mất danh sách nếu chủ chưa chốt bổ sung khi đến giờ.
- Khoản thu trực tiếp không thành giao dịch ví. Loại người trả suất ngay, hoàn còn chờ vẫn theo dõi và không nằm trong khoản chủ nhận.
- Chia phí theo đồng nguyên, phần lẻ chủ chịu; quyết toán không tự trừ ví phần thiếu. Không bắt đặt/cập nhật sân để thu, chơi hoặc nhận phần tiền đủ điều kiện.
- Dữ liệu cũ không tự chuyển thành phí mới hoặc đoán phí từ mô tả; tiến trình hủy do thiếu sân/đặt sân và mọi đường gọi tương thích phải được phân biệt phiên bản.
- Dọn chỉ từ tập mã cũ đã xem trước/được duyệt; có tiền, trận giải, đặt sân, trò chuyện hoặc dữ liệu được bảo vệ thì kiểm kê/chặn, không xóa dây chuyền. Không thêm lệnh tự dọn khi di trú/đưa mã lên.

### 19.4. Kiểm tra và bước triển khai tiếp

Lượt này đối chiếu mã/tài liệu, tính tay công thức 100.000đ/3 và các nghĩa vụ tiền, kiểm tra mục tiêu liên kết và thay đổi tài liệu. Chưa chạy kiểm thử nghiệp vụ mới, chưa tạo/sửa bảng thật, chưa cài đường giao tiếp, chưa sửa mã phía máy chủ/giao diện sản phẩm, chưa chạy di trú/dữ liệu mẫu/công cụ dọn hoặc truy cập máy chủ. Các tài liệu dùng chung cần thành viên còn lại xem xét trước hợp nhất theo quy ước dự án.

**Người dùng đã duyệt chuyển giai đoạn 4 ngày 10/12/2026:** cho phép viết mã và nâng cấu trúc giữ dữ liệu trên môi trường phát triển; chưa dọn/xóa dữ liệu hoặc triển khai máy chủ. MM-32 đã kiểm chứng; MM-33–MM-42 đang rà soát tích hợp. **Giai đoạn 4** bắt đầu từ MM-32 rồi MM-33–MM-35, tiếp đến thu/hoàn/chia/nhận và nối giao diện theo từng phần. Kiểm chứng ngay trong mỗi đầu việc. Viết công cụ dọn nằm ở MM-42; thực hiện xóa dev/máy chủ vẫn cần tập dữ liệu cụ thể được duyệt, không phải hệ quả tự động của việc cho tiếp tục phát triển.


## 20. Tiến độ triển khai giai đoạn 4

### MM-32 — nền dữ liệu đã triển khai và kiểm chứng, 10/12/2026

- Đã viết cấu trúc kèo phiên bản 2, bốn bảng phí/lịch sử sân, dấu chốt thành viên và nhận diện thu nhập ví. Tệp nâng cấp `0049_matchmaking_redesign_foundation.sql` và snapshot/sổ đăng ký sinh bằng Drizzle; không sửa di trú đã áp dụng trước đó.
- Đã kiểm tra: bảy ca ràng buộc mới, 54 ca kèo/ví cũ, biên dịch hai phía và kiểm tra giao diện đều đạt; kiểm tra cấu trúc di trú không còn sai khác. Các cảnh báo giao diện/đóng gói hiện hữu không được sửa ngoài phạm vi.
- Đã sao lưu dev, phục hồi vào cơ sở dữ liệu tạm, nâng cấp và chạy lại; dữ liệu cũ của 81 bảng không đổi. Sau đó áp dụng dev và đối chiếu lại: 48 tài khoản, 138 bài đăng (61 bài chia sẻ Cộng đồng và 1 bài kết quả giải), 59 cơ sở sân, 23 giải đấu, 735 bút toán ví giữ nguyên. Không xóa dữ liệu, không chạy lại dữ liệu mẫu, không truy cập máy chủ.
- Chưa có đủ mã chức năng mới hoặc giao diện ứng dụng mới để thao tác toàn luồng. Tiến độ tạo/sửa và nhận/chốt/tuyển bù được cập nhật bên dưới; các phần tiền tiếp tục theo thứ tự đã duyệt.

Ảnh, nhật ký, báo cáo đối chiếu chỉ ở thư mục tạm; bản sao lưu ở `.local-artifacts/db-backups/`, không đưa vào Git. Các giai đoạn đã duyệt được ghi bản Git riêng tại local; chưa đẩy mã hoặc triển khai máy chủ.

### MM-33–MM-34 — đã có mã tạo/sửa và danh sách, đang hoàn thiện

- Đã viết tạo/sửa kèo theo số tuyển thêm, khu vực và phí có cấu trúc; gắn lịch đặt sân hợp lệ không thu thêm phí tham gia. Kiểm tra tạo/sửa và hợp đồng cũ đạt 21/21 ca; phép tính tiền nguyên đạt 6/6 ca.
- Đã viết đăng ký/nhận lời, giữ suất khi được nhận, khóa điều khoản, chốt 0 người và mở/chốt tuyển bổ sung trên cùng trận. Lượt kiểm tra mới nhất gồm danh sách mới, tạo mới và thành viên cũ đạt 25/25 ca; biên dịch backend đạt. Đây là các lượt kiểm tra có phần giao nhau, không cộng thành số ca riêng biệt.
- Báo giá lưu tại lúc người chơi đăng ký/nhận lời; chủ duyệt sau không được đổi mức người chơi đã đồng ý. Đã nối ý định thu khi chốt; C44 cho bật thu trước muộn nhưng không tự trừ ví người đăng ký khi chưa biết giá.
- Ghi nhận này thuộc lượt MM-33–MM-34 ban đầu. Các phần tiến trình, tiền và giao diện đã được triển khai ở lượt tích hợp bên dưới; không dùng trạng thái cũ để kết luận form hiện tại vẫn là bản mẫu. Chưa dọn dữ liệu hoặc triển khai máy chủ.

### Rà soát tích hợp ngày 11/12/2026 — đang thực hiện

- Các dịch vụ đã có mã: tiến trình buổi độc lập sân, thu riêng từng người, xác nhận trực tiếp, loại/rút/hủy và nghĩa vụ hoàn, chia thực chi/phần lẻ, chủ bấm nhận và đối chiếu sổ ví. Tiến trình phí kiểm tra ý định bền vững mỗi 5 giây; thiếu ví không tự thử lại.
- Form tạo và thẻ buổi phiên bản mới đã nối dữ liệu thật; bộ chọn loại kèo/sức chứa được bỏ khỏi form tạo. Kèo cũ vẫn đọc và xử lý tương thích; đường tạo cũ trả 410, bài mới qua `/posts` yêu cầu mô hình 2. Lượt gửi lại hợp lệ của bài cũ đã tồn tại vẫn được đối chiếu khóa chống lặp trước khi chặn tạo mới.
- Bốn ca trình duyệt mới đã đạt: 390/1280px, giữ nội dung/mã chống lặp khi mất mạng, thu trước tùy chọn, cùng luồng API thật tạo → nhận → chốt → ghi thu ngoài → loại → người rời xem khoản hoàn. Đã phát hiện lớp nút trò chuyện che form trên điện thoại và nâng lớp các hộp thoại tìm người chơi; cần chạy lại kiểm tra sau sửa.
- 66 ca bài đăng, nghiệp vụ lịch sử và thành viên đạt sau chuyển đường tạo cũ sang dữ liệu kiểm thử lịch sử. Các lượt kiểm tra phía trên có phần giao nhau; không cộng thành tổng ca độc lập.
- Dữ liệu mẫu không còn tạo kèo hoặc đánh giá giao lưu; giải đấu giữ nguyên bước tạo. Đang kiểm tra lại bộ mẫu trên cơ sở dữ liệu tạm riêng, không chạy lên dev.
- Công cụ dọn chỉ xem trước dev tại `localhost:5433/badminton_db`, mốc `11/12/2026 00:00 +07`: **30 kèo đủ điều kiện, 46 kèo bị chặn do phụ thuộc**. Chưa chạy thực hiện. Có ảnh, lịch/tiền sân, trò chuyện, đánh giá, kết quả hoặc báo cáo thì chặn để xem xét riêng; không tự gỡ liên kết nhằm xóa cho hết.
- C45 đã được người dùng chọn B: bài chọn tự thu trực tiếp vẫn cho người chơi chủ động trả ví; không tự trừ ví khi chốt bài này. Việc ghi bản Git theo giai đoạn và báo cáo cuối đợt thực hiện sau kiểm tra/rà soát tương ứng; chưa đẩy mã.


### Kết quả rà soát chốt giai đoạn 4 — 11/12/2026

- Giao diện mới là mã ứng dụng thật, đã kiểm tra với máy chủ/API thật; không còn form loại/sức chứa ở luồng tạo mới. Kèo lịch sử không được diễn giải lại thành điều khoản mới.
- Đã sửa các phát hiện: yêu cầu chờ duyệt bị mất điểm vào ở Kèo của tôi; phân biệt chờ duyệt/lời mời; tránh trùng nhóm tuyển bù/Sắp chơi; bổ sung nhiệm vụ thu trực tiếp cho chủ; sửa thứ tự lịch ổn định; phí riêng không cấp cho người chỉ mới xin; thu hồi quyền đội hình riêng tư khi bị loại nhưng giữ quyền khoản hoàn; lớp trò chuyện che nút; giờ qua ngày; sửa khoản thu trước tải số đã lưu; quyết toán gửi lại không thay phụ thu.
- 53/53 ca trình duyệt đạt, gồm API thật, 390/1280 px và Cộng đồng; các lượt backend, bộ mẫu, di trú, biên dịch/lint có bằng chứng chi tiết trong báo cáo bàn giao. Các ca mới về C45, hoàn lỗi thử lại trên cùng giao dịch và danh sách cần xử lý đã chạy đạt.
- Chưa dọn dev/máy chủ, chưa chạy seed dev, chưa đẩy mã. Khi đối chiếu bản sao lưu, tài khoản/bài/bình luận/cảm xúc/sân/sổ ví khớp từng hàng. Hai giải có thay đổi trạng thái/liên kết nhóm trước lượt đối chiếu; báo cáo ghi rõ, không tự hoàn nguyên hoặc tuyên bố toàn bộ dữ liệu giải giống hệt bản sao lưu.


## 21. Bàn giao giai đoạn 5 — local

Đã hoàn thành phát triển, rà soát, kiểm tra và ghi bản Git riêng cho năm giai đoạn. [Báo cáo/kịch bản kiểm thử](23_kiem-thu-va-ban-giao.md) ghi các thay đổi, bằng chứng đạt, phần chưa kiểm tra và hướng dẫn công cụ dọn. Người dùng kiểm tra từ T01–T21 trước khi quyết định cho đẩy nhánh; không còn câu hỏi nghiệp vụ mới đang chờ trả lời sau C45.

Các bản Git: nghiệp vụ `fb04f37`, giao diện mẫu `5f32788`, thiết kế `46d0f7b`, mã chức năng `70b5258`; bản bàn giao tài liệu là bước ghi tiếp theo. Working tree phải sạch sau bàn giao. Chưa đẩy nhánh, hợp nhất, triển khai, chạy lại seed dev hoặc thực hiện dọn dữ liệu hiện có. 30 kèo đủ điều kiện/46 bị chặn chỉ là kết quả xem trước, không phải số đã xóa.


## 22. Review logic sau bàn giao — 11/12/2026

Theo yêu cầu người dùng rà soát lại mã và kiểm tra gán cứng: [báo cáo review](23_ra-soat-logic-sau-ban-giao.md) ghi ba phát hiện R01–R03, luồng hiện hành, cấu hình local và thông số gán trong mã. R01 là khoản thu trước chưa hiển thị trong điều kiện đăng ký nhưng vẫn có thể được tự thu; R02 là quyền thay sân đã khai khác C36; R03 là form sửa nhận ngày không tồn tại rồi chuẩn hóa sang ngày khác.

**Đính chính mức sẵn sàng:** đủ hạng mục triển khai không đồng nghĩa đã hết lỗi hoặc sẵn sàng nghiệm thu. Cần sửa và kiểm tra hồi quy ba phát hiện, giữ bằng chứng trước đây đúng phạm vi đã chạy. Người dùng đang được hỏi riêng về mốc 60 phút và giới hạn 3 buổi; không tự thay các cấu hình đó. Lượt này không sửa mã chức năng, không dọn dữ liệu hoặc đẩy nhánh.


## 23. Sửa R01–R03 theo người dùng đồng ý — 11/12/2026

- R01: DTO công khai có khoản thu trước/người; gửi yêu cầu/nhận lời xác nhận số tiền và phiên bản. Thiếu dấu đồng ý còn hiệu lực thì không tạo/xử lý tự thu, vẫn được đăng ký và chủ động trả. Đổi điều khoản/lịch trước khi duyệt làm mất quyền tự thu của yêu cầu cũ; chủ duyệt không ghi đè báo giá gốc.
- Một cột nullable `precollect_consent_at` được bổ sung bằng 0050 để phân biệt bản ghi cũ vốn chỉ suy ra giá từ ước tính; không backfill đồng ý, không thêm bảng. Đã sao lưu, phục hồi và chạy nâng cấp hai lần trên bản sao, rồi áp dụng dev: so sánh dữ liệu cũ 85 bảng không có khác biệt. 51 di trú khớp schema.
- R02 theo A/C46: cho đổi sân trước giờ cùng tỉnh, giữ lịch/phí và lịch sử liên kết, không tự hủy lịch cũ; thông báo rõ sân mới hoặc chưa cập nhật. Có kiểm tra quyền chủ, phiên bản, sau giờ và lịch ngoài tỉnh.
- R03: tạo/sửa dùng cùng phép kiểm tra ngày thực; UI chặn 31/02, 29/02 năm không nhuận, 31/04, nhận đúng 29/02 năm nhuận. Giữ logic giờ qua ngày.
- Kiểm tra: lượt chức năng đầu 5 tệp/40 ca; lượt cuối thu tiền/nhận người/sửa 4 tệp/35 ca; hồi quy 7 tệp/55 ca; trình duyệt 56 ca và một ca API thật bổ sung xác nhận → chốt → trừ đúng một lần. Các lượt có giao nhau, không cộng thành tổng độc lập. Biên dịch/lint/kiểm tra di trú được ghi trong bàn giao.
- Không thay cấu hình 60 phút/3 buổi; không dọn/seed lại dev, không truy cập máy chủ, không đẩy nhánh. Còn giới hạn chọn 100 lịch sân đầu là việc cải thiện riêng, không được coi là đã sửa trong R01–R03.


## 24. Dọn dữ liệu local theo yêu cầu “dọn đi” — 11/12/2026

Đã thực hiện trên đúng `localhost:5433/badminton_db`, mốc cắt `11/12/2026 00:00 +07`, chỉ kèo v1 trong tập xem trước. Sao lưu `.local-artifacts/db-backups/mm-before-cleanup-20261211.dump` (629.343 byte), phục hồi vào DB tạm và thử dọn thành công trước khi áp dụng local.

Kết quả xóa: 30 yêu cầu tuyển và 30 bài `MATCH_FINDING`, 33 lời mời/yêu cầu tham gia, 9 liên kết trận, 9 trận giao lưu không có phụ thuộc được bảo vệ, 24 dòng người chơi. Không xóa bình luận/cảm xúc trong tập này vì không có dòng nào. Không xóa tệp tải lên hoặc đặt lại số ID.

Dữ liệu ngoài tập đã duyệt của 86 bảng được so sánh trong cùng giao dịch, không có khác biệt. Giữ 48 tài khoản, 61 bài chia sẻ Cộng đồng, 59 cơ sở sân, 23 giải, 735 bút toán; giữ nguyên tin nhắn, đặt sân, đánh giá và mọi kèo ngoài tập dọn. Kiểm tra chạy lại trả 0; xem trước sau dọn không còn kèo đủ điều kiện.

**Còn 46 kèo cũ được giữ có lý do:** 41 có đánh giá; 3 liên kết nhóm trò chuyện (ID 23, 54, 74); 2 có đặt sân/tiền sân (ID 26, 76). Không tự gỡ phụ thuộc hoặc đánh dấu đã dọn hết 76 kèo. Xử lý tiếp 46 kèo này cần lựa chọn riêng về lịch sử liên quan; chưa thay đổi luồng Cộng đồng/giải/tài chính. Chưa truy cập máy chủ, chạy seed/reset hoặc đẩy nhánh. Các dòng “chưa dọn” ở phần ghi nhận trước đó là lịch sử trước yêu cầu mới của người dùng.


## 25. Tinh gọn đăng/tìm người, bỏ phụ thu cố định — 11/12/2026

**Trạng thái: DONE.** Người dùng duyệt hướng tinh gọn, đổi mặc định tự thu trực tiếp và chọn B cho phụ thu. Nghiệp vụ tại PRD §16.12, kỹ thuật tại Tech Design §25.13; thay phần phụ thu cố định còn hoạt động trong các quyết định cũ. Nhánh `feat/matchmaking-post-simplification`, chỉ local, không đẩy mã hoặc thao tác máy chủ.

**Rà soát trước sửa:** form mặc định thu qua ví, hiện cả lựa chọn thu và trường phụ thu cho nhu cầu chỉ đăng tin; thẻ phân tán lịch/sân/phí, trang chi tiết mở toàn bộ quản lý tiền ngay. Mục tiêu là người đăng nhập lịch/khu vực/trình/số tuyển/phí nhanh, người xem nhận biết đúng buổi trước khi thao tác tiền.

**Phạm vi:** form có hai cách diễn đạt chi phí dễ hiểu, DIRECT mặc định, khai thu trước theo lựa chọn; thẻ ưu tiên lịch/sân/trình/suất/giá; khu chi phí có nút mở riêng và vẫn có trang phí trực tiếp. Giữ việc tải dữ liệu, đồng ý giá trước đăng ký, khóa phiên bản/mã chống trùng, quyền xem và lịch sử. Gỡ ô/nút phụ thu, chặn tạo/sửa/xác nhận thêm ở API; giữ quyết toán cũ và phần còn thiếu/hoàn. Chưa thêm lọc giá, bảng/cột, di trú hoặc phụ thuộc.

**Kiểm chứng cuối:** 4 tệp/40 ca backend đạt trên PostgreSQL tạm độc lập tại cổng 5543; bản mã thử sao chép từ workspace, chỉ đổi địa chỉ DB ở bộ chạy test, không sửa hạ tầng duy trì hoặc dùng DB local/test cũ. Bộ trình duyệt cuối 68/68 đạt, gồm mock, API thật và 390/1280px (tạo → tham gia → chốt → thu trực tiếp → loại/hoàn; xác nhận thu trước → thu ví một lần). Hai phía build, frontend lint/check:ui đạt. Hai kỳ vọng định dạng giờ mới đã chỉnh theo formatter hiện có rồi chạy lại toàn bộ, không đổi giờ của sản phẩm để khớp test. Đã xem ảnh form/thẻ điện thoại, rút gọn hàng giờ và giữ hai nút cuối cùng một hàng. Log/ảnh dưới `/tmp/mm-simple-*`, ngoài Git.

**Review:** tạo mới gửi phụ thu null; API chặn khai mới hoặc sửa điều khoản phụ thu, kể cả gọi trực tiếp. FIXED chưa quyết toán không tạo thêm nghĩa vụ; FIXED đã chốt giữ nguyên số cuối, phát lại không đổi lịch sử và vẫn thanh toán phần còn thiếu được. ACTUAL giữ nguyên công thức, mẫu số, đồng ý mức thu và thiếu/thừa. Form sửa giữ cách thu hiện có và không gửi null ghi đè điều khoản lịch sử FIXED. Khu phí vẫn tải theo quyền như trước, chỉ đổi cách mở phần trình bày; trang phí trực tiếp còn nguyên.

**DB local:** chỉ đọc đối chiếu sau thử: 49 tài khoản (gồm tài khoản thử được người dùng yêu cầu tạo ở lượt trước), 61 bài Cộng đồng, 59 cơ sở sân, 23 giải, 47 yêu cầu tuyển, 735 bút toán giữ nguyên. Di trú local cuối vẫn `0050_matchmaking_precollect_consent.sql`; không áp dụng nâng cấu trúc, seed/reset hoặc dọn dữ liệu. Hai ghi chú riêng `split-bill-manual.md` và tệp khóa không được sửa/đưa vào bản Git của đợt này. Chỉ commit local, chưa push.


## 26. Đồng bộ DB local sau hợp nhất develop — người dùng duyệt 11/12/2026

Đã hoàn thành theo yêu cầu chạy migration sau lỗi 500 tạo lịch sân: DB thiếu ba cột do 0049_owner_created_bookings chưa áp dụng, còn hai migration Tìm kèo đã đổi tên từ 0049/0050 sang 0054/0055. Đối chiếu hash xác nhận nội dung không đổi, sửa tên ghi nhận lịch sử dưới khóa; không chạy lại cấu trúc Tìm kèo hoặc sửa hash.

Đã phục hồi bản sao, áp dụng 5 migration 0049–0053 còn thiếu, đối chiếu toàn bộ cột cũ/85 bảng và chạy lại không phát sinh thay đổi. Trên bản sao, tạo và thanh toán ví đúng lịch sân trong ảnh 160.000đ thành công. Sau đó tạm dừng backend local, sao lưu mới nhất, áp dụng và đối chiếu tương tự trên dev rồi cho backend tiếp tục; không tạo lịch/thu tiền thử trên DB dev.

DB local đủ 56 migration, cuối 0055; giữ 49 tài khoản, 61 bài Cộng đồng, 59 cơ sở sân, 23 giải, 306 lịch đặt và 735 bút toán; ví người dùng trong ảnh giữ 1.700.000đ. API lịch Sân 02 ngày 12/12 trả 200. Bản sao lưu cuối `.local-artifacts/db-backups/before-develop-upgrade-local-20261211202228.dump` (625.435 byte, 0600); nhật ký `/tmp/local-db-upgrade-*`, ngoài Git. Không seed/reset, dọn dữ liệu, nâng DB test cũ, push hoặc thao tác máy chủ. Các ghi nhận “chưa áp dụng DB local” ở §25 và bàn giao trước đó là lịch sử trước ủy quyền mới này.


## 27. Thu gọn bộ lọc theo phản hồi — 11/12/2026

**Trạng thái: DONE.** Người dùng chọn A, nghiệp vụ ở PRD §16.13 và kỹ thuật §25.14. Rà soát: Tìm kèo dư khi khu vực/trình độ tự áp dụng; Xóa về mặc định nhưng vẫn render chip còn chỗ; tải lại gửi request nhưng hook không báo trạng thái chờ khi đã có dữ liệu. Bố cục có hai nút xóa, nhiều hàng thông tin lặp.

Phạm vi: một thanh lọc (điện thoại hai cột), một hàng số kết quả/sắp xếp/tải lại; bỏ dòng hướng dẫn, chip và Tìm kèo. Chỉ hiện một nút xóa cạnh số kết quả khi có điều kiện tùy chọn, giữ cách sắp xếp. Tách nháp lịch để Esc/Hủy không rò sang lần tự lọc tiếp theo. Hook tài nguyên dùng chung chỉ thêm cờ theo dõi tải lại, không đổi request/cache/abort/polling/ý nghĩa loading hiện tại. Không sửa backend, DB hoặc cách tính phí.

Đã kiểm chứng 70 ca trình duyệt mô phỏng qua các lượt (bộ chính 69/70 đạt; ca tải lại mới được sửa cách dựng độ trễ ban đầu cho StrictMode, đồng thời gỡ nút tải lại trùng ở banner lỗi, rồi kiểm tra lại thành công). Lượt cuối 3/3 ca chọn/xóa ở 390/1280px và tải lại thành công/lỗi lặp đạt; ca lịch nháp/Áp dụng/Esc cũng đạt. Build và lint/check:ui đạt. Đã xem ảnh hai kích thước, giảm padding ở màn hình hẹp và nhãn trình độ còn Tất cả.

Kiểm tra API thật tại local bằng tài khoản thử: đăng nhập qua giao diện, chọn tỉnh tự lọc trả 200, xóa về mặc định trả 200, tải lại cùng truy vấn trả 200 và giữ URL; đăng xuất sau thử. Không tạo bài, đặt sân, thu tiền hoặc reset/seed DB. Bộ mô phỏng chạy UI-only, không khởi động backend kiểm thử hay nâng DB test. Log `/tmp/mm-filter-*`, ảnh ngoài Git. Rà soát giữ nguyên điều kiện lọc/quyền/phân trang và hành vi loading cũ của hook; chỉ thêm cờ cho tải lại tường minh. Chỉ commit local, chưa push.


## 28. Sửa không tải được lịch sân đã đặt — 11/12/2026

**Trạng thái: DONE.** Form tạo và hộp cập nhật sân gửi limit=100, API Booking chỉ nhận tối đa 50 nên trả 400 trước khi đọc DB. Sửa cả hai nơi bằng hook tính năng dùng chung, limit 50/trang, tải thêm theo meta, nối không trùng, giữ lựa chọn và thử lại đúng trang thất bại. Lịch đang gắn có nhãn dù nằm ngoài trang đầu. Giữ bộ lọc lịch đã xác nhận/sắp tới và kiểm tra backend; không nâng DB hoặc nới giới hạn API. Kỹ thuật tại §25.15 của Tech Design.

Kiểm chứng: 13/13 ca trình duyệt mô phỏng đạt, gồm 390/1280px, kiểm tra giới hạn truy vấn, tự điền lịch/khu vực, trang sau, lỗi/thử lại đúng trang và hộp cập nhật sân. Build và lint/check:ui đạt (359 tệp). API local thật từ phiên đăng nhập tài khoản thử trả 400 với limit=100 và 200 với limit=50; form tải thành công và hiện trạng thái chưa có lịch đúng dữ liệu tài khoản đó. Không tạo lịch, thu tiền hoặc sửa DB. Rà soát giữ kiểm tra quyền/điều kiện lịch phía backend, dùng lại lớp HTTP hiện có và hủy yêu cầu khi đóng/đổi nguồn. Nhật ký `/tmp/mm-bookings-*`, ngoài Git; chỉ commit local, chưa push.

## 29. Tìm và chọn lịch sân bằng cuộn tự tải — 11/12/2026

**Trạng thái: DONE.** Người dùng yêu cầu bỏ nút tải thêm trong ô chọn, thay bằng cuộn tự tải và nhập chữ tìm kiếm. Làm chung cho tạo/cập nhật sân; tải khi mở, 20 lịch/đợt, gõ tìm toàn bộ lịch đủ điều kiện qua API sau 300ms, hủy yêu cầu cũ, giữ lựa chọn. Bổ sung `q` tùy chọn ở API lịch cá nhân; không đổi quyền/điều kiện lịch hoặc DB. PRD §16.14, Tech Design §25.16 và Booking §9.4 thay cách tải bằng nút ở §28.

Kiểm chứng cuối: 16/16 ca trình duyệt mô phỏng đạt, gồm nhiều trang cuộn tự tải, tìm lịch chưa tải, lỗi/thử lại đúng trang, không hiển thị kết quả cũ đến muộn, không lẫn dữ liệu khi truy vấn mới lỗi, bàn phím và 390/1280px. Giữ lựa chọn cả khi đổi nguồn rồi quay lại; giữ tự điền và phí độc lập. 18/18 ca API đặt sân đạt trên PostgreSQL tạm độc lập cổng 5543, gồm tìm không dấu/hoa thường, mã/ngày/giờ/địa chỉ, lọc trước phân trang, quyền sở hữu, trạng thái/thời gian và giới hạn đầu vào. Bản mã kiểm thử sao chép từ workspace, chỉ đổi địa chỉ DB của bộ chạy thử; không nâng/reset DB dev hoặc DB test cũ.

Build hai phía và lint/check:ui đạt (361 tệp). Đăng nhập giao diện bằng tài khoản thử có sẵn, mở ô chọn và nhập từ khóa với API local thật trả 200, trạng thái rỗng đúng dữ liệu tài khoản đó; không tạo lịch hoặc thu tiền. SQL tham số hóa, ký tự đại diện được tìm như văn bản; thứ tự có ID phụ để ổn định khi thời điểm tạo trùng. Không thêm phụ thuộc, migration, bảng/cột hoặc thao tác máy chủ. Nhật ký `/tmp/mm-lazy-*`, ngoài Git; chỉ commit local, chưa push.

## 30. Chọn giờ và tự định dạng khi nhập — 11/12/2026

**Trạng thái: DONE.** Người dùng yêu cầu tránh sai do gõ giờ dạng text: thêm bộ chọn, vẫn cho nhập và tự định dạng. Dùng chung TimeField cho bắt đầu/kết thúc ở form tạo và bắt đầu ở form sửa; HH:mm/24 tiếng, mọi phút, kết thúc 24:00 như trước. Hộp chọn có bản nháp/Chọn giờ/Esc; nhập 1900 tự thành 19:00, sai/thiếu không tự sửa thành giờ khác. Giữ khóa lịch, qua ngày, thời lượng form sửa, phí và API. PRD §16.15, Tech Design §25.17; chỉ local, chưa push.

Kiểm chứng: 19/19 ca trình duyệt chính đạt; sau bổ sung ref/onBlur của form và khoảng cách hộp chọn với mép màn hình, chạy lại 5/5 ca giờ/qua ngày/tự điền/sửa đạt. Có gõ liên tiếp, dán, sửa giữa chuỗi, xóa giờ không thành 00:00, lỗi chặn gửi và trả focus đúng ô, phút lẻ, 24:00, Esc giữ giá trị, khóa lịch và 390/1280px. Một ca thêm dựng selection trước khi focus đã sửa cách kiểm thử rồi đạt, không đổi sản phẩm để khớp kỳ vọng sai. Build/lint/check:ui đạt (362 tệp). Đăng nhập bằng tài khoản thử có sẵn trên local thật, thử gõ và bộ chọn phút lẻ ở hai kích thước; đã xem ảnh, không gửi bài/thu tiền. Giữ quyền/validation/backend/DB, không thêm thư viện; log và ảnh `/tmp/mm-time-*`, ngoài Git.

**Tinh chỉnh nhãn theo yêu cầu 11/12/2026:** nút mở form tại trang Tìm người chơi đổi từ “Hẹn một buổi chơi” thành “Tìm đồng đội”. Cập nhật các selector kiểm thử tương ứng, giữ hành động và tiêu đề form. Hai ca mở/tạo form 390/1280px và lint/check:ui đạt; chỉ commit local, chưa push.

**Sửa nút tải khu vực theo phản hồi 11/12/2026:** form tạo luôn truyền thao tác thử lại nên hiện Tải lại danh mục cả khi tải thành công. Chỉ truyền khi danh mục lỗi, thống nhất LocationFields hiện hành; giữ yêu cầu refetch, dữ liệu và lựa chọn. Hai ca form 390/1280px và lint/check:ui đạt. Không đổi nghiệp vụ/API/DB; chỉ commit local, chưa push.

## 31. Địa điểm chơi gọn, chọn sân đã đặt trực tiếp — 12/12/2026

**Trạng thái: DONE.** Người dùng duyệt bỏ chọn ba nguồn sân: mặc định khu vực + một địa điểm tùy chọn, hoặc chọn trực tiếp lịch trên hệ thống. Chỉ khóa lịch sau khi chọn, hiển thị thẻ/Đổi lịch/Bỏ liên kết, giữ các bản nháp khi bỏ. Áp dụng cả tạo và Cập nhật sân nhưng không đổi quyền/lịch/khu vực tại endpoint cập nhật. Giữ dữ liệu lịch sử khi không sửa. PRD §16.16, Tech Design §25.18; không thêm bảng/migration hoặc đổi phí. Chỉ commit local, chưa push.

Kiểm chứng: 84/84 ca trình duyệt mô phỏng đạt trên bốn tệp Tìm người chơi/Cộng đồng; lượt bổ sung 2/2 ca bỏ liên kết đạt sau chỉnh cách quan sát request đặt sân. Có ba payload suy ra, đóng ô chọn không khóa hoặc đổi dữ liệu, tự điền/khóa/bỏ/chọn lại, bản nháp nhập tay, phút/giờ/phí giữ nguyên, phường chính thức đúng tỉnh, danh mục về chậm, tìm/cuộn/thử lại, lịch sử tên/địa chỉ tổng dài hơn 200 ký tự và 390/1280px. Build/lint/check:ui đạt (364 tệp). Gỡ trạng thái và ô nhập nguồn/tên sân cũ, dùng chung component địa điểm; không sửa shared combobox, API hoặc backend.

Đã đăng nhập tài khoản thử có sẵn và kiểm tra API lịch cá nhân local trả 200; form mặc định/đóng bộ chọn giữ nhập tay và không khóa lịch. Local ban đầu tắt, nên dùng API tạm có kiểm tra đích DB local và không khởi động các job nền, cùng Vite tạm; đã đóng sau thử. Ảnh thẻ liên kết dùng bản dữ liệu mô phỏng rõ ràng trong trình duyệt, không gửi lên backend; đã xem bố cục 390/1280px. Không gửi bài, tạo/hủy lịch, thu tiền, seed/reset/migration hoặc dọn dữ liệu. Log/ảnh `/tmp/mm-venue-*`, ngoài Git; ghi chú riêng của người dùng giữ nguyên.

## 32. Chi tiết kèo giữ tab Tìm đối thủ — 12/12/2026

**Trạng thái: DONE.** Header gán cứng mọi `/posts/` vào Cộng đồng dù response là MATCH_FINDING. Sửa ngữ cảnh điều hướng dùng dữ liệu bài đã tải, có khóa pathname và cleanup; header/thanh điện thoại dùng chung tab. Giữ URL, request, quyền, nhãn và các tab khác; không tạo thêm truy vấn bài. Đặc tả sửa lỗi theo yêu cầu trực tiếp tại Tech Design §25.19 và frontend.md. Chỉ commit local, chưa push.

Kiểm chứng: 4 ca điều hướng mới đạt, rồi bộ hồi quy đầy đủ 88/88 ca giao diện Tìm người chơi/Cộng đồng đạt. Bao gồm 390/1280px, link trực tiếp/tải lại/điều hướng trong ứng dụng/lịch sử trình duyệt, chờ/lỗi/thử lại không giữ tab cũ, FREE và TOURNAMENT_RESULT vẫn thuộc Cộng đồng. Build/lint/check:ui đạt (364 tệp). Kiểm tra local thật bằng tài khoản seed đã đặt lại mật khẩu ở lượt trước: đúng bài `/posts/143` trả MATCH_FINDING và chọn Tìm đối thủ cả khi mở trực tiếp/tải lại ở hai kích thước; một bài FREE thật chọn Cộng đồng. Đăng xuất phiên thử riêng sau kiểm tra; không gửi bài, đặt sân, thu tiền, reset/seed/migration hoặc đổi dữ liệu nghiệp vụ. Giữ nguyên hai dịch vụ local đang chạy của người dùng. Log `/tmp/mm-nav-*`, ngoài Git.

## 33. Lập kế hoạch làm đẹp từ ảnh tham khảo — 12/12/2026

Người dùng yêu cầu kế hoạch chi tiết, trước mắt tiếp tục kiểm thử chức năng/nghiệp vụ. Đã ghi [kế hoạch riêng của đợt giao diện](23_ke-hoach-lam-dep-trang-tim-keo.md): mốc kiểm thử logic trước, sau đó 5 giai đoạn dự kiến gồm chốt đặc tả, phần đầu trang/bộ lọc, thẻ gọn/hình ảnh, hiển thị đa thiết bị/hiệu ứng/trạng thái, kiểm tra/bàn giao. Ảnh chỉ định hướng thẩm mỹ, số liệu/chức năng minh họa không phải yêu cầu. Giữ nghiệp vụ hiện có và các trang ngoài danh sách theo phạm vi bảo vệ.

**Trạng thái tại thời điểm lập kế hoạch: đã lập, chưa duyệt triển khai giao diện.** Xem yêu cầu triển khai mới và kết quả tại §34 bên dưới. Không đánh dấu Ready hoặc tự bắt đầu theo ủy quyền của đợt cũ. Chưa sửa mã, DB, seed hoặc thêm phụ thuộc trong lượt lập kế hoạch này; chỉ cập nhật tài liệu và commit local, chưa push.

## 34. Triển khai giao diện danh sách từ ảnh tham khảo — 12/12/2026

Người dùng cho làm giao diện trước, yêu cầu bỏ tự trừ ví xử lý sau. Đã pull `develop` bằng fast-forward: remote ở `dae14b0`, chưa có 11 commit local tại `b88bbae`. Tạo `feat/matchmaking-discovery-ui` và giữ các commit đó bằng fast-forward từ nhánh cũ, không bỏ mã đã kiểm thử hoặc sửa lịch sử develop. Không có conflict.

Đã làm phần đầu trang xanh nhẹ với đồ họa cầu lông hiện có; bộ lọc cân đối; thẻ discovery V2 riêng có ảnh đầu bài hoặc minh họa biểu tượng, lịch/địa điểm/trình/số tuyển, phí và nút xem/quản lý rõ. Giữ nhãn Tìm bạn chơi/Tìm đồng đội/Kèo của tôi. Bản chi tiết vẫn dùng ModernRecruitmentCard; nhánh legacy, menu và các consumer khác giữ nguyên. Khung chờ theo bố cục thẻ, nội dung dài xuống dòng, chuyển động đầu trang ngắn và tắt khi giảm chuyển động. Nút tải lại trả focus khi người dùng bàn phím chưa chuyển sang điều khiển khác, giữ nguyên khóa nút/request khi đang tải.

Các giai đoạn 1–4 đã commit: `6cb8b31`, `8679f2a`, `a806622`, `04ceb27`. Giai đoạn 5 hoàn tất: 99/99 ca giao diện mô phỏng, build/lint/check:ui 369 tệp đạt; API local thật và bố cục bốn kích thước đã được kiểm tra. Kết quả và nghiệm thu xem [kế hoạch giao diện](23_ke-hoach-lam-dep-trang-tim-keo.md) và [bàn giao](23_kiem-thu-va-ban-giao.md). Đợt này không sửa backend/API/DB, seed, dữ liệu hoặc thêm thư viện. Không thay cơ chế tự thu ví; không được hiểu UI mới là đã bỏ tự trừ. Chưa push hoặc thao tác máy chủ.

## 35. Sửa giao diện theo ảnh tham khảo cụ thể — 12/12/2026

Người dùng không chấp nhận thẩm mỹ bản đầu và ảnh hai người tạo thử. Đã thay bằng một người chơi minh họa bán hiện thực, tư thế vung vợt, áo xanh trắng, hòa vào nền xanh/lưới sân như hướng ảnh tham khảo mới. Tài sản `frontend/src/assets/matchmaking-hero-v2.webp` tạo bằng imagegen tích hợp, tối ưu 1920×640 khoảng 66KB; prompt nguồn đi kèm, không đưa ảnh bị từ chối vào dự án. Hình trang trí, chữ/nút vẫn HTML và giữ hành động.

Bỏ hero bo khung/nét sân/quả cầu trong vòng tròn, bỏ bộ lọc chồng lấn và thụt lề; nội dung tối đa 1440px. Điện thoại đặt dải hình dưới chữ, màn rộng hình ở bên phải; không ép người chơi vào phía sau chữ ở màn hình nhỏ. Khung rỗng giảm khoảng trống bằng className tùy chọn trên EmptyState, mặc định consumer khác giữ nguyên. Kiểm tra lại phiên bản sửa này theo kế hoạch giao diện §10; không lấy kết quả kỹ thuật trước làm nghiệm thu thẩm mỹ của người dùng.

Bản sửa đã kiểm chứng: 103/103 ca giao diện mô phỏng, build/lint/check:ui đạt; API local thật không có page error hoặc ghi nghiệp vụ, xem 390/768/1280/1800px. Phản hồi thẩm mỹ vẫn do người dùng đánh giá. Chưa push hoặc thay quy trình thu tiền/DB.

## 36. Chốt danh sách tách khỏi thanh toán — 12/12/2026

Người dùng yêu cầu thực hiện bỏ tự trừ ví mọi trường hợp, chốt báo trạng thái cho người chơi. Phạm vi nghiệp vụ được chấp thuận trực tiếp, thay yêu cầu tạm hoãn tại §34–35; đặc tả PRD §16.19, Tech Design §25.22. Không mở rộng sang đánh giá, điểm danh, hạn trả tiền hoặc quy tắc loại/rút.

Công việc: (1) bỏ auto CHARGE khi chốt và ngừng lệnh cũ trong worker, không cản REFUND; (2) báo chốt đúng người/trạng thái, giữ người chơi tự xác nhận payments và chủ ghi nhận receipts; (3) ngừng đặt sân chia ví cả nhóm cũ, giữ lịch sử/hoàn; (4) đổi toàn bộ lời hướng dẫn/kiểm thử đang mô tả tự thu; (5) kiểm thử tiền/tính lặp/hoàn trên DB tách biệt và trình duyệt, review rồi commit local. Không nâng cấu trúc/reset DB người dùng hoặc push.

**Hoàn thành và review local:** 60/60 ca máy chủ (6 bộ) đạt: phí, báo giá/đồng ý điều khoản, vòng đời, hoạt động cá nhân, tương thích chia sân cũ và đối soát tài chính. 111/111 ca trình duyệt đạt, gồm máy chủ thật cho tạo/duyệt/chốt, trả trực tiếp, trả ví chỉ sau xác nhận, dữ liệu lịch sử và 390/1280px. Build backend/frontend, lint/check:ui 371 tệp và git diff --check đạt; còn cảnh báo lint/kích thước gói sẵn có. Giao dịch hồi quy chạy trên PostgreSQL tạm riêng cổng 5543; không reset/seed/migrate DB phát triển. Không thêm bảng/migration hoặc thay cấu hình nghiệp vụ. Kịch bản thử tay tại 23_kiem-thu-va-ban-giao.md; giữ các khoảng trống sau buổi ngoài phạm vi tại review luồng. Chỉ commit local, chưa push/máy chủ.

## 37. Bỏ tự điền mức phí từ sân — 12/12/2026

Người dùng yêu cầu phí cố định chỉ do chủ nhập, bỏ cả tự điền lẫn dòng gợi ý từ tiền sân. Đã gỡ effect tính tiền sân chia số tuyển + chủ; giữ hiển thị tiền sân riêng, lịch/khu vực theo sân và cách chia thực tế. Đặc tả tại PRD §16.21 và Tech Design §25.23. Kiểm thử form 390/1280px: ô trống không tự điền và không được đăng; giữ giá chủ nhập, kể cả 0, khi đổi số tuyển, đổi sân, chuyển cách tính phí hoặc bỏ liên kết; gửi đúng baseFee. Chỉ local, chưa push; không sửa backend, DB hoặc dữ liệu.

Kiểm chứng hoàn tất: 8/8 ca trình duyệt liên quan đạt, gồm form 390/1280px, giá trống/giá 0/giá đã nhập, đổi sân/số tuyển/cách tính phí, payload phí và liên kết sân. Giao diện local với API/dữ liệu thật đã kiểm tra 390/1280px: nhập giá, đổi số tuyển/chuyển mô hình vẫn giữ giá, không gửi bài/đặt sân/thanh toán. Build frontend, lint/check:ui 376 tệp và diff check đạt; còn cảnh báo lint/bundle sẵn có. Không cần kiểm thử backend hoặc migration vì không sửa các tầng này. Đã review để commit local trên fix/matchmaking-manual-fee, chưa push.

## 38. Đồng bộ ảnh đại diện — 12/12/2026

Lỗi được người dùng báo: chủ bài có ảnh nhưng cùng người ở danh sách buổi chỉ hiện chữ. Nguyên nhân PlayerProfileButton chỉ vẽ chữ; API chi tiết/candidates bỏ avatarUrl. Bổ sung URL từ truy vấn hồ sơ hiện có, ánh xạ theo tầng quyền cũ và truyền xuống danh sách; dùng chung PersonAvatar cho tác giả và nút hồ sơ, có dự phòng khi thiếu/tải lỗi. Không tạo truy vấn từng người, không thay DB hoặc nghiệp vụ. Đặc tả PRD §16.22 / Tech Design §25.25. Kiểm tra API/ảnh thực, thiếu/lỗi ảnh, tìm người mời và hồi quy mở hồ sơ trước commit local; chưa push.

Hoàn tất kiểm chứng: 23/23 ca API/roster và đăng ký đạt trên DB thử mới tách biệt (đã dọn sau chạy); kiểm tra URL tác giả/thành viên/candidate, URL cập nhật, null và quyền PUBLIC/HOST. 14 ca trình duyệt mục tiêu và 8 ca hồi quy Cộng đồng đạt; một kỳ vọng test sửa bài cũ được bổ sung keepVideoIds: [] cho đúng API video đã có, không sửa luồng Social. Giao diện/API local thật 390/1280px đã đối chiếu cùng ảnh ở hồ sơ/chủ bài/danh sách, ảnh tải thành công; không gửi bài/mời/thu tiền. Build hai phía, lint/check:ui 377 tệp và diff check đạt; còn cảnh báo lint/bundle sẵn có. Không cần migration hoặc thay dữ liệu hồ sơ.

## 39. Thanh toán cá nhân hiển thị như theo dõi đơn — 12/12/2026

Người dùng muốn thấy ngay chưa/đã thanh toán và bấm trả. Đưa bảng phí cá nhân ra trước danh sách người chơi; thêm tóm tắt trạng thái/số tiền và Thanh toán ngay → Xác nhận thanh toán. Giữ chủ thu gọn, cùng API/quyền/thanh toán chủ động; không thêm bảng đơn hàng hoặc tự thu. Đặc tả PRD §16.23, Tech Design §25.26. Kiểm tra đủ/chưa trả, lỗi, chờ chốt, chưa biết phí, miễn phí, thu trước/quyết toán/hoàn và giao diện nhỏ trước commit local; chưa push.

Hoàn tất: 17/17 ca trình duyệt liên quan đạt, gồm 2 ca API thật trên DB thử mới tách biệt (đã dọn sau chạy), xác nhận/hủy, trạng thái đã trả/chưa trả/thu trước/thiếu sau quyết toán, phí 0, chờ chốt, chưa biết phí, hoàn và lỗi ví/phiên bản. Sau tinh chỉnh tách số đã đóng gốc/đã hoàn, chạy lại 2 ca hoàn đều đạt. Build frontend, lint/check:ui 378 tệp và diff check đạt; còn cảnh báo lint/bundle sẵn có. API/giao diện local thật 390/1280px đã xem: bảng phí cá nhân hiện sẵn và không tràn ngang, không gửi thanh toán/sửa buổi trên DB người dùng. Không thêm API/bảng/migration hoặc thay quy tắc tiền. Chỉ commit local, chưa push.

## 40. Bổ sung chặn cho công cụ dọn kèo cũ — 13/12/2026

Sau kiểm tra trên DB sao chép của máy chủ, người dùng duyệt bổ sung chặn video và cảm xúc bình luận trước khi phát hành/dọn thật. Planner giữ mọi liên kết post_videos, kể cả detached, và comment_reactions trên bình luận của bài, kể cả xóa mềm/trả lời. Apply khóa thêm hai bảng, từ chối cả manifest nếu có phụ thuộc mới sau preview; không tự gỡ liên kết hoặc mở rộng tập xóa. Đặc tả §25.27, hướng dẫn dọn máy chủ ghi kết quả bản sao và phân biệt với quyền xóa dữ liệu thật.

10/10 ca kiểm thử tích hợp đạt trên DB local thử mới tách biệt (đã dọn sau chạy), gồm giữ dữ liệu được chặn, từ chối tập đổi và bảo toàn bài FREE/media trong tập xen kèo. Lint/TypeScript, build backend, diff check đạt; còn cảnh báo Vite native loader sẵn có. Không sửa schema/seed/API/giao diện, không kết nối lại hoặc dọn dữ liệu VPS trong lượt sửa. Bàn giao trên nhánh fix/matchmaking-cleanup-dependencies để review vào develop; chưa merge main hoặc triển khai.
