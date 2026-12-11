# Tìm bạn chơi — kiểm thử và bàn giao local

Ngày: 11/12/2026, giờ Việt Nam. Nhánh: `feat/matchmaking-redesign`.

**Cập nhật sau review bổ sung:** R01–R03 đã sửa và kiểm chứng local theo C46, kết quả tại [rà soát logic §5](23_ra-soat-logic-sau-ban-giao.md#5-kết-quả-sửa-theo-người-dùng-đồng-ý). Các lượt kiểm tra cũ dưới đây giữ đúng phạm vi lịch sử; bằng chứng mới ở cuối tài liệu.

Phạm vi được duyệt: phát triển, kiểm tra, rà soát và ghi bản Git tại local. Người dùng đã yêu cầu dọn local ngày 11/12/2026: đã xóa 30 kèo đủ điều kiện, giữ 46 kèo có phụ thuộc; kết quả ở cuối tài liệu. Chưa đẩy nhánh hoặc triển khai/dọn máy chủ. Người dùng kiểm thử và đồng ý rồi mới đẩy mã. Nghiệp vụ tại [PRD §16](../features/matchmaking/matchmaking/prd.md#16-thiết-kế-lại-tìm-kèo--đặc-tả-nghiệp-vụ-giai-đoạn-1), kỹ thuật tại [Tech Design §25](../features/matchmaking/matchmaking/tech-design.md#25-thiết-kế-lại-tìm-kèo--thiết-kế-được-duyệt-10122026), tiến độ tại [kế hoạch 23](23_thiet-ke-lai-tim-keo.md).

## Các giai đoạn và bản Git local

| Giai đoạn | Kết quả | Bản Git |
|---|---|---|
| 1 — Nghiệp vụ | Các lựa chọn C1–C45, PRD và kế hoạch đã ghi nhận | `fb04f37` |
| 2 — Bản mẫu | Bản mẫu tiếng Việt, bố cục và hướng thị giác đã duyệt | `5f32788` |
| 3 — Thiết kế | Bảng phí, quyền, API, nâng cấu trúc và ranh giới dữ liệu | `46d0f7b` |
| 4 — Chức năng thật | Giao diện, dịch vụ, di trú, kiểm thử và công cụ dọn | `70b5258` |
| 5 — Rà soát/bàn giao | Bằng chứng, kịch bản và hướng dẫn vận hành trong bản tài liệu hiện tại | Bản Git bàn giao kế tiếp |

Các hạng mục phát triển local đã được triển khai; ba phát hiện của review bổ sung đã được sửa, chờ người dùng kiểm tra. Nghiệm thu của người dùng, đẩy nhánh/hợp nhất và triển khai chưa diễn ra; tập dọn local đã được thực hiện theo yêu cầu riêng; không dùng trạng thái này để tự thực hiện các bước đó.

## Những gì đã thay đổi

| Phần | Kết quả |
|---|---|
| Tìm bạn chơi | Thẻ ưu tiên lịch, khu vực, trình độ, số tuyển và phí; lọc theo khu vực/ngày/giờ/trình; bỏ lọc loại đơn/đôi ở luồng mới |
| Hẹn một buổi chơi | Lịch/khu vực → số người cần tuyển thêm → phí → lời nhắn/ảnh; xem trước, thao tác cố định cuối form, giữ nội dung khi lỗi; tiếng Việt, giờ 24 tiếng |
| Sân | Chọn lịch đã thanh toán để điền thông tin, tự nhập sân ngoài hoặc chưa cập nhật; địa phương vẫn bắt buộc; sân không quyết định hiệu lực buổi chơi |
| Người chơi | Gửi yêu cầu/lời mời chưa giữ suất; được nhận mới giữ suất; chốt không cần đủ người hoặc tối thiểu một khách; tuyển bổ sung trên cùng buổi |
| Điều khoản | Lịch/tỉnh/phí khóa từ lần nhận người đầu tiên; đổi số tuyển không đổi mẫu số chia; người rời rồi vẫn giữ lịch sử khóa |
| Chi phí | Một phí chung hoặc chia thực tế; thu trước là tùy chọn; số người chia gồm chủ và người ngoài tự khai. Đợt tinh gọn 11/12 bỏ tạo/sửa/xác nhận phụ thu, giữ khoản đã phát sinh |
| Thu tiền | Thu ví từng người khi chủ chốt; thiếu ví báo hai phía và giữ suất. Chủ có thể xác nhận thu trực tiếp; bài thu trực tiếp vẫn cho người chơi chủ động trả ví |
| Hoàn/nhận | Đã trả thì khóa tự rút; chủ loại trước giờ sẽ trả suất và tạo nghĩa vụ hoàn đúng nguồn. Chủ bấm nhận sau buổi, không lấy phần còn phải hoàn |
| Kèo của tôi | Cần xử lý / Đang tuyển / Sắp chơi / Lịch sử, lọc chủ/thành viên, phân trang máy chủ; phân biệt chờ duyệt và lời mời; hủy yêu cầu từ danh sách |
| Lịch sử | Kèo cũ vẫn đọc và quản lý theo nhánh cũ; đường tạo cũ yêu cầu tải lại. Ẩn gửi đánh giá mới trong luồng tìm người; giữ lịch sử và API đánh giá |
| Dữ liệu | Một di trú bổ sung `0049`, bốn bảng mới; không đặt lại DB. Bỏ tạo kèo/đánh giá giao lưu trong bộ mẫu, giữ bước giải đấu. Công cụ dọn riêng, mặc định chỉ xem trước |

## Cách mở để kiểm tra

Dùng dữ liệu local hiện có, hai tài khoản Người chơi trong hai cửa sổ hoặc một cửa sổ ẩn danh. Không chạy lại dữ liệu mẫu để chuẩn bị kiểm tra.

Từ thư mục gốc, mở hai terminal:

```bash
npm run dev --prefix backend
```

```bash
npm run dev --prefix frontend
```

Mở địa chỉ Vite hiển thị, đăng nhập, vào `/matchmaking`. Khởi động lại tiến trình đang dùng mã cũ nếu vẫn thấy form “Loại kèo & sức chứa”. Kèo cũ vẫn có thông tin cũ; phải dùng nút **Hẹn một buổi chơi** để kiểm tra form mới.

Buổi chơi đặt thời gian đủ xa theo cấu hình hiện hành. Dùng tài khoản thử và số tiền nhỏ khi kiểm tra ví local; không sửa số dư/sổ ví bằng SQL. Các ca sau giờ kết thúc có thể kiểm tra theo lịch thực; bộ kiểm thử tự động mô phỏng thời gian trên DB kiểm thử riêng để không cần đợi hoặc sửa dev.

## Kịch bản người dùng kiểm thử

Gọi A là chủ, B/C là bạn chơi. Chỉ ghi nhận thu/hoàn trực tiếp sau khi thực sự thu/hoàn trong buổi thử của nhóm.

| Mã | Thao tác | Kết quả cần thấy |
|---|---|---|
| T01 | A mở form ở máy tính và điện thoại 390 px | Không còn loại kèo/sức chứa/tối thiểu/giá nam nữ; không chữ “booking”; nút cuối form bấm được, không bị nút trò chuyện che, không tràn ngang |
| T02 | Nhập ngày, 22:00–00:00, khu vực, tuyển thêm 3, phí chung; để sân chưa cập nhật | Hợp lệ, buổi 2 tiếng qua ngày; lời hẹn hiển thị phí/người/buổi và tuyển thêm không tính chủ |
| T03 | A chọn lịch sân đã thanh toán thuộc mình; sau đó thử tự nhập sân ngoài | Lịch có sẵn điền đúng ngày giờ/khu vực. Sân ngoài cho nhập tên/địa chỉ; không bắt đặt qua web |
| T04 | Tạo chưa công khai, mở lại quản lý và mời B; sau đó công khai | Chủ xem được, B nhận lời đúng điều kiện đang xem; công khai không tạo buổi hoặc bảng phí thứ hai |
| T05 | B xin tham gia, kiểm tra “Kèo của tôi”, hủy rồi đăng ký lại | Chờ duyệt chưa chiếm suất; hủy có xác nhận. Khi A duyệt mới tăng số được nhận |
| T06 | Hai người tranh suất cuối; gửi lời mời đang chờ khi đã đủ | Chỉ một người được nhận; lời mời/yêu cầu đang chờ không giữ chỗ vượt số tuyển |
| T07 | Sau lần nhận đầu, B rời rồi A sửa lịch/phí/tỉnh; thử tăng/giảm số tuyển | Điều khoản đã khóa vẫn khóa; số tuyển sửa được trước giờ nhưng không thấp hơn số khách đang được nhận; không tự đổi mẫu số chia |
| T08 | A chốt khi không có khách hoặc chưa đủ số tuyển | Chốt được trước giờ; không yêu cầu sân, không tạo giao dịch tiền bằng 0 |
| T09 | Thu qua ví: B đủ tiền, C thiếu, A chốt | B bị trừ đúng một lần, tiền chưa vào ví A; C giữ suất, C và A được báo lỗi. C nạp thêm không tự bị trừ; C chủ động trả hoặc A ghi thu trực tiếp |
| T10 | A chọn tự thu trực tiếp, chốt, B bấm Thanh toán bằng ví | Không ai bị tự trừ lúc chốt. B chủ động trả ví thành công, tiền được giữ đến sau buổi. A không thể xác nhận thu trùng khoản đã trả |
| T11 | B đã trả, tự rút; A loại B trước giờ | B không tự rút được. A loại sẽ trả suất ngay, không tự mở tuyển; nghĩa vụ hoàn đúng nguồn. B còn xem phần tiền riêng, không xem đội hình/nhóm riêng tư cũ |
| T12 | A mở tuyển bổ sung, nhận C, chốt bổ sung; thử tới giờ chưa chốt người bổ sung | Giữ cùng buổi/trận, không thu lại người cũ. Người bổ sung đã nhận vẫn được chơi khi chưa chốt lượt mới; không tự thu lượt mới, trả chủ động hoặc ghi thu ngoài |
| T13 | Chia thực tế, ban đầu chưa biết phí; nhận B rồi bật khoản thu trước | B được thông báo/nhìn thấy mức phải trả; không tự trừ ví B vì lúc đăng ký chưa biết giá. Đổi số tuyển không tự thay số người chia |
| T14 | Sau buổi, A nhập tổng thực chi 100.000đ, số người chia 3, lưu và quyết toán | Khách mỗi người 33.333đ; chủ 33.334đ, hiển thị phần lẻ. Dư tạo hoàn đúng nguồn, thiếu phải chủ động thanh toán; không tự lấy thêm ví |
| T15 | Tạo phí chung 70.000đ; thử thêm/sửa/xác nhận phụ thu qua giao diện và API, cả bài cũ; mở lịch sử đã chốt 75.000đ | Không có trường/nút phụ thu; API từ chối tạo nghĩa vụ mới. Bảng phí cũ vẫn là 75.000đ, khoản đã thu/còn thiếu/hoàn giữ nguyên, không tính lại về 70.000đ |
| T16 | A bấm nhận trước giờ kết thúc; sau buổi chưa quyết toán thực chi; sau đủ điều kiện bấm nhận hai lần | Hai trường hợp đầu bị chặn. Khi đủ điều kiện chỉ nhận phần ví còn được nhận, không gồm thu ngoài/hoàn đang chờ và không cộng trùng |
| T17 | Hủy lịch đặt sân đã gắn; hoặc vẫn chơi sân ngoài và không cập nhật web | Buổi v2 tiếp tục, không tự hủy/hoàn phí tham gia chỉ vì lịch sân bị hủy; không bắt có sân trên web mới kết thúc hoặc nhận tiền |
| T18 | A hủy buổi trước giờ, có người trả ví và người trả ngoài | Buổi đóng, hoàn đủ phí tham gia từng nguồn; lịch đặt sân và chính sách hoàn sân xử lý riêng, không tính tiền sân vào phí lần nữa |
| T19 | Chuyển bốn nhóm Kèo của tôi và bộ lọc vai trò | Mỗi buổi một dòng trong mỗi nhóm, không trùng Đang tuyển/Sắp chơi trước giờ; có lời mời, chờ duyệt, khoản phải thu/trả/hoàn; lịch sử còn tra được |
| T20 | Mở `/feed`, bài chia sẻ, bình luận, cảm xúc, hồ sơ, sân, giải và kèo cũ | Cộng đồng vẫn chỉ là bài chia sẻ, không đổi giao diện thành form tuyển; dữ liệu và lịch sử cũ vẫn xem được; lịch sử đánh giá không mất |
| T21 | Tắt mạng khi đăng hoặc xác nhận tiền, bật lại và thử lại; hai tab cùng thao tác | Không mất nội dung/ảnh; không tạo bài/thu/hoàn/nhận trùng. Dữ liệu đổi ở tab khác phải tải lại, không báo thành công giả |

## Kiểm tra tự động đã thực hiện

Chạy trên `badminton_test` hoặc DB tạm dành cho bộ mẫu, không đặt lại `badminton_db`. Các lượt có phần giao nhau; không cộng các số dưới thành tổng ca độc lập.

| Nhóm | Bằng chứng đạt |
|---|---|
| Tạo/sửa/thành viên/tiến trình/phí/danh sách/công cụ dọn | 8 tệp, 42 ca ở lượt tích hợp; các ca bổ sung phí và danh sách được chạy lại bên dưới |
| Chuyển đường tạo cũ và bài đăng/đăng ký lịch sử | 4 tệp, 66 ca |
| Vòng đời kèo cũ | 31 ca đạt trong lượt tập trung; lỗi còn lại của lượt đó là kỳ vọng 403 thay vì hợp đồng giấu tài nguyên 404 ở ca mới, đã sửa và chạy lại đạt |
| Phí, di trú và phép tính tiền, kể cả C45 và thử hoàn lại | 3 tệp, 26 ca |
| Bốn nhóm cá nhân, yêu cầu đang chờ, nhiệm vụ thu trực tiếp | 4 ca |
| Dữ liệu mẫu đơn giản | 1 ca thực sự tạo và kiểm tra DB tạm; không kèo mẫu, có giải đấu |
| Trình duyệt | 53 ca, gồm API thật và các ca giả lập biên, 390/1280 px; Cộng đồng, lời mời và đường dẫn lịch sử |
| Chất lượng mã | Biên dịch backend/frontend, lint và DS01 đạt; kiểm tra di trú 50 tệp, không phát sinh chênh schema |

Chạy lại nhóm kiểm tra tính năng từ thư mục gốc:

```bash
npm test --prefix backend -- matchmaking-v2 matchmaking-redesign-schema matchmaking-cleanup matchmaking-fee-money
```

Bộ trình duyệt tìm người hiện chạy riêng tại 3195/5195, tái sử dụng cấu hình proxy kiểm thử có sẵn, không dừng hoặc dùng máy chủ phát triển ở 3000/5173. Không chạy cùng lúc với bộ core cũng dùng cặp cổng kiểm thử này. Trong terminal tại thư mục `frontend`, chạy:

```bash
npx playwright test --config playwright.matchmaking.config.ts
```

Lệnh trình duyệt này tự mở máy chủ kiểm thử và làm mới **DB kiểm thử**, không phải DB dev. Không chạy đồng thời với lượt Vitest tích hợp khác dùng cùng `badminton_test`.

Frontend còn cảnh báo lint có sẵn và cảnh báo đồng bộ ảnh/chọn trình độ trong effect; không có lỗi lint. Vite còn cảnh báo gói lớn của ứng dụng hiện có; không thêm thư viện trong đợt này. Chưa kiểm tra mọi trang ngoài phạm vi hoặc thử trên máy chủ thật. Trước hợp nhất vẫn cần người cùng nhóm xem các tài liệu dùng chung/schema theo quy định dự án.

## Dữ liệu được bảo vệ và phát hiện khi đối chiếu

Đọc local sau triển khai: 48 tài khoản, 138 bài đăng (61 bài chia sẻ Cộng đồng, 76 bài tìm người cũ, 1 bài kết quả giải), 59 cơ sở sân, 246 sân con, 23 giải, 735 bút toán ví; chưa có buổi v2 do người dùng tự tạo. So với bản sao lưu trước 0049, nội dung toàn bộ hàng của users/posts/post_comments/post_reactions/facilities/courts/wallet_ledger_entries khớp; 148 bình luận và 474 cảm xúc giữ nguyên. Không chỉ đối chiếu số hàng.

**Điểm cần biết:** hai giải ID 6 và 13 khác bản sao lưu ở trạng thái `OPEN_FOR_REGISTRATION → REGISTRATION_CLOSED`, phiên bản 2→3, thời điểm cập nhật và liên kết nhóm 26/27; thời điểm lưu là 10/12/2026 23:28 giờ Việt Nam, trước lượt đối chiếu này, phù hợp tiến trình đóng đăng ký/tạo nhóm tự động đang có. Chưa khẳng định nguyên nhân chỉ bằng dấu thời gian. Không có giải bị xóa/khởi tạo lại và mã nghiệp vụ giải/bộ mẫu giải không đổi trong đợt này; không tự sửa ngược các trạng thái đó. Bản sao lưu cũ vẫn được giữ.

## Dọn kèo cũ và cách chạy về sau

Quy trình máy chủ đầy đủ theo cấu trúc CI/CD hiện có: [Dọn dữ liệu tìm kèo trên máy chủ](../guides/don-du-lieu-tim-keo-may-chu.md). Có lệnh dừng dịch vụ, sao lưu/thử phục hồi, quyền đọc tệp, xem trước, thực hiện và kiểm tra sau dọn. Các lệnh bên dưới là mẫu rút gọn, không thay bước sao lưu/kiểm chứng.

**Đã thực hiện xóa tập được phép trên local, chưa thao tác máy chủ.** Sau yêu cầu “dọn đi”, 30 kèo đủ điều kiện đã xóa; 46 kèo có phụ thuộc giữ lại. Mốc cắt 11/12/2026 00:00 +07. Có tiền, đặt sân, nhóm chat, đánh giá/kết quả, ảnh/tệp, báo cáo hoặc liên kết chưa rõ thì chặn; không tự gỡ phụ thuộc cho xóa hết. Muốn xử lý 46 kèo này cần phân tích/duyệt phạm vi riêng, không tự xóa lịch sử tiền hoặc nhóm.

Ở local, từ thư mục gốc, lệnh dưới **chỉ xem trước**; chọn tên tệp mới nếu tệp đã tồn tại:

```bash
npm run matchmaking:cleanup --prefix backend -- --before 2026-12-11T00:00:00+07:00 --out /tmp/matchmaking-cleanup-preview.json
```

Công cụ đọc kết nối hiện tại từ môi trường backend; phải kiểm tra `target` trong tệp trước thao tác. `eligible` là tập được đề xuất, `blocked` là các kèo không được xóa. Tệp chứa dấu nhận diện phụ thuộc, không chứa mật khẩu kết nối. Không sửa nội dung tệp để bỏ qua chặn.

**Sau khi người dùng duyệt cụ thể tập dọn**, đã sao lưu và thử phục hồi thành công trên DB tạm, người vận hành tự chạy. Mẫu local dưới đây không được chạy chỉ vì đã đồng ý phát triển:

```bash
npm run matchmaking:cleanup --prefix backend -- --apply /tmp/matchmaking-cleanup-preview.json --confirm-database badminton_db --backup-file /duong-dan/ban-sao-luu-da-kiem-tra.dump
```

Công cụ chỉ kiểm tra tệp sao lưu tồn tại/không rỗng, không chứng minh khả năng phục hồi. Nếu dữ liệu/phụ thuộc đổi sau xem trước, giao dịch dừng và hoàn tác. Chạy lại tập đã xóa không quét thêm buổi mới. Không xóa tệp ảnh trên đĩa, tài khoản, sân, bài chia sẻ, giải, sổ ví hay tin nhắn.

Sau khi người dùng test và cho phép đẩy nhánh, mã lên GitHub theo quy trình hiện có; yêu cầu hợp nhất chạy kiểm tra, cập nhật main mới kích hoạt triển khai. Quy trình đóng gói hiện tại chỉ mang `dist`, nên người vận hành tại thư mục backend của phiên bản đã triển khai dùng:

```bash
node dist/scripts/matchmaking-cleanup.js --before THOI_DIEM_ISO_CO_MUI_GIO --out /duong-dan/matchmaking-cleanup-preview.json
```

Nếu tập máy chủ đã được xem xét/duyệt, sao lưu đã thử phục hồi và ứng dụng đang ở cửa sổ bảo trì phù hợp:

```bash
node dist/scripts/matchmaking-cleanup.js --apply /duong-dan/matchmaking-cleanup-preview.json --confirm-database TEN_DB_MAY_CHU --backup-file /duong-dan/ban-sao-luu-da-kiem-tra.dump
```

Thay các giá trị mẫu bằng môi trường thật; không dùng tệp xem trước local cho máy chủ. Di trú cấu trúc là `node dist/db/migrate.js`, đã nằm trong hướng dẫn quy trình triển khai hiện có; kiểm tra nhật ký triển khai trước khi cân nhắc chạy tay. Không chạy seed/reset khi nâng cấp. Trợ lý chưa truy cập hoặc chạy bất kỳ lệnh nào trên máy chủ, và không gắn công cụ dọn vào quy trình tự động.


## Bổ sung sau sửa R01–R03

| Mã | Thao tác | Kết quả cần thấy |
|---|---|---|
| T22 | Tạo chia thực tế, thu trước 140.000đ/2 người; B xin hoặc nhận lời | Trước khi đồng ý hiện 70.000đ/người và cách thu. B xác nhận đúng mức; chủ chốt mới thu một lần. Nếu B đăng ký khi chưa xác nhận khoản đó hoặc điều khoản thay đổi trước duyệt thì phải chủ động trả |
| T23 | Form sửa gõ 31/02, 29/02 năm không nhuận, 31/04; sau đó 29/02/2032 | Ngày sai báo lỗi và không gửi yêu cầu; ngày nhuận hợp lệ lưu đúng ngày, không cuộn sang tháng khác |
| T24 | Sau nhận B, chủ đổi sân trong cùng tỉnh trước giờ; thử đổi bằng tài khoản khác hoặc sau giờ | Chủ đổi được, B được thông báo, lịch/phí giữ nguyên; lịch đặt sân cũ không tự hủy. Người khác/sau giờ bị chặn; gắn lịch sân ngoài tỉnh hoặc sai giờ bị chặn |

Bằng chứng mới: lượt chức năng cuối 4 tệp/35 ca đạt, hồi quy 7 tệp/55 ca đạt; 56 ca trình duyệt đạt, thêm 1 ca API thật kiểm tra khoản ước tính, xác nhận và trừ đúng một lần qua hai lượt xử lý. Các lượt có giao nhau, không cộng thành tổng độc lập. Di trú 0050 đã áp dụng local/test sau sao lưu/phục hồi và đối chiếu dữ liệu cũ 85 bảng; bản mẫu ban đầu không thay thế bằng chứng này.

**Thay đổi DB bổ sung:** một cột nullable `matchmaking_fee_shares.precollect_consent_at`, không thêm bảng. Bản ghi v2 cũ chưa có dấu này phải chủ động thanh toán; không suy ra quyền tự thu từ giá ước tính từng lưu. Chưa dọn dữ liệu hoặc triển khai máy chủ. Khi được duyệt đẩy/hợp nhất về sau, 0050 chạy qua runner nâng cấu trúc hiện có; không chạy seed/reset.


## Kết quả dọn local đã thực hiện

Ngày 11/12/2026, sau khi người dùng yêu cầu “dọn đi”, đã sao lưu và thử phục hồi/dọn trên DB tạm rồi áp dụng đúng tập 30 kèo vào `badminton_db`. Đã xóa 30 bài tìm người/yêu cầu tuyển, 33 lời mời/đơn tham gia, 9 liên kết trận, 9 trận và 24 dòng người chơi thuộc tập đó. Không chạy seed/reset và không xóa tệp trên đĩa.

So sánh dữ liệu ngoài tập dọn của 86 bảng trong cùng giao dịch: không đổi. Giữ 48 tài khoản, 61 bài Cộng đồng, 59 cơ sở sân, 23 giải, 735 bút toán; giữ lịch sân, tin nhắn, đánh giá và các dữ liệu ngoài tập. Bản sao lưu ngoài Git: `.local-artifacts/db-backups/mm-before-cleanup-20261211.dump` (629.343 byte), đã phục hồi kiểm tra. Chạy lại tập dọn trả 0; xem trước sau dọn có 0 đủ điều kiện và 46 bị chặn.

46 kèo còn lại: 41 có đánh giá; 3 có nhóm trò chuyện (23, 54, 74); 2 có lịch sân/tiền sân (26, 76). Chưa tự xóa/gỡ các phụ thuộc này, chưa thao tác máy chủ hoặc push. Trạng thái chưa dọn ở các phần ghi nhận lịch sử phía trên chỉ áp dụng trước yêu cầu dọn local mới.


## Tinh gọn đăng/tìm người và ngừng phụ thu — 11/12/2026

Đã triển khai local trên `feat/matchmaking-post-simplification`, theo PRD §16.12/Tech Design §25.13 và lựa chọn B của người dùng. Form mặc định tự thu trực tiếp, lựa chọn ví mở chủ động; chia thực tế chưa biết phí không cần tính thu trước. Gỡ khai/sửa/xác nhận phụ thu, chặn phía API cả với bài cũ. Giữ số cuối và lịch sử tiền đã phát sinh. Thẻ ưu tiên lịch/sân/trình/suất/giá; chi tiết có nút Xem chi phí riêng, trang phí trực tiếp giữ nguyên. Chưa push.

| Ca bổ sung | Thao tác | Kỳ vọng |
|---|---|---|
| T25 | Mở form tạo, đăng phí chung; mở lựa chọn thu rồi đổi sang ví | Mặc định tự thu trực tiếp; chọn ví tường minh, không có phụ thu. Sửa bài cũ không đổi cách thu |
| T26 | Đăng chia thực tế không bật thu trước; rồi thử nhánh có thu trước và đồng ý khoản đó | Đăng được khi chưa biết phí; chỉ tự thu khoản đã được đồng ý, dữ liệu đổi/mất mạng không sinh thu trùng |
| T27 | Mở chi tiết buổi, quản lý người; mở/thu gọn Xem chi phí và vào trang phí riêng | Người chơi là nội dung chính; các thao tác tiền vẫn đầy đủ, đúng quyền, không mất lịch sử |
| T28 | Bài cũ đã quyết toán 75.000đ trên giá gốc 70.000đ; thử khai hoặc xác nhận thêm phụ thu | Giữ 75.000đ và giao dịch/phần thiếu/hoàn đã phát sinh; từ chối nghĩa vụ mới, phát lại cùng quyết toán không tạo thêm |

Bằng chứng cuối: 40 ca backend/4 tệp và 68 ca trình duyệt đạt; có luồng API thật, kiểm tra 390/1280px, build hai phía và lint/check:ui. Chạy trên PostgreSQL tạm độc lập cổng 5543 với mã sao chép từ workspace, chỉ đổi kết nối trong bộ chạy test; không đụng DB local/test hiện có. Đã rà soát ảnh form/thẻ điện thoại. DB local đọc lại: 49 tài khoản, 61 bài Cộng đồng, 59 cơ sở sân, 23 giải, 47 yêu cầu tuyển, 735 bút toán; không thêm di trú, không seed/reset/dọn dữ liệu. Log/ảnh ở `/tmp/mm-simple-*`, không đưa vào Git.


## Cập nhật DB local sau lỗi đặt sân — 11/12/2026, 20:22

Người dùng đã cho chạy migration. Đã thử phục hồi/nâng cấp trên bản sao, đổi tên lịch sử hai migration Tìm kèo sau khi đối chiếu hash, áp dụng 5 tệp 0049–0053 còn thiếu và bỏ qua 0054/0055 đã có. DB local đủ 56 migration; chạy lại không có thao tác mới, dữ liệu cột cũ của 85 bảng không đổi. Mẫu tạo lịch/thu ví 160.000đ đã đạt trên bản sao; API lịch sân thật trả 200. DB dev không tạo lịch hoặc trừ tiền thử, ví người dùng trong ảnh còn 1.700.000đ. Sao lưu cuối `.local-artifacts/db-backups/before-develop-upgrade-local-20261211202228.dump`, 625.435 byte. Không seed/reset hoặc thao tác máy chủ; chi tiết ở kế hoạch §26 và sổ migration. Đây là cập nhật sau các ghi nhận chưa nâng DB ở đợt kiểm thử giao diện trước.


## Bộ lọc gọn theo lựa chọn A — 11/12/2026

Đã bỏ khung Đang lọc, dòng hướng dẫn dài và nút Tìm kèo. Khu vực/trình độ tự lọc, ngày giờ Áp dụng trong hộp riêng; Esc/Hủy bỏ phần chưa xác nhận. Chỉ có một nút Xóa bộ lọc cạnh số kết quả khi khác mặc định, giữ sắp xếp và về trang đầu. Tải lại giữ URL và có biểu tượng quay/trạng thái chờ, kết thúc cả khi lỗi liên tiếp; banner lỗi không thêm nút tải lại trùng. Điều kiện còn chỗ mặc định vẫn hiển thị ở số buổi còn tuyển và ô chọn trong hộp lọc.

70 ca trình duyệt mô phỏng được kiểm chứng qua các lượt, gồm lượt cuối 3/3 ca bố cục/chọn/xóa 390/1280px và tải lại chậm/lỗi liên tiếp; build/lint đạt. Đã xem ảnh và kiểm tra chọn/xóa/tải lại bằng API local thật với tài khoản thử; các request trả 200, không tạo bài/đặt sân/thu tiền. Không thay API/backend/DB; shared hook chỉ thêm cờ refreshing, giữ loading/abort/polling cũ. Phạm vi và kết quả ở kế hoạch §27, PRD §16.13, Tech Design §25.14; log/ảnh ngoài Git. Chỉ commit local, chưa push.

## Sửa tải lịch sân đã đặt — 11/12/2026

Form tạo và hộp cập nhật sân gửi limit=100 vượt giới hạn API 50, gây 400. Hai nơi dùng chung hook tải từng trang 50 lịch, thêm nút Tải thêm lịch đặt sân; nối không trùng, thử lại đúng trang lỗi và giữ lịch đã chọn. Hộp cập nhật vẫn hiện nhãn lịch đang gắn nếu chưa tải đến trang chứa lịch đó. Không thay backend, điều kiện lịch, phí hoặc DB.

13/13 ca trình duyệt mô phỏng đạt; build/lint/check:ui đạt. API local thật xác nhận limit=100 trả 400, limit=50 trả 200; tài khoản thử không có lịch nên form hiện trạng thái rỗng đúng dữ liệu. Các trường hợp có lịch, tự điền và nhiều trang đã kiểm tra bằng API mô phỏng. Không tạo lịch/thu tiền thử. Thử thủ công: mở form → Lịch đặt sân của tôi → chọn lịch đã thanh toán sắp tới, kiểm tra ngày/giờ/khu vực được điền và phí tham gia không bị đổi; thử lại tại Cập nhật sân. Chi tiết ở kế hoạch §28 và Tech Design §25.15; chỉ commit local, chưa push.

## Chọn lịch tự tải khi cuộn và gõ tìm — 11/12/2026

Thay cách dùng nút Tải thêm ở mục trước: mở ô mới tải, cuộn gần cuối tự lấy đợt kế tiếp (20 lịch/đợt), gõ tìm toàn bộ lịch đủ điều kiện qua API. Có/không dấu, mã/ngày/giờ/địa chỉ đều tìm được; giữ lịch đã chọn khi tìm hoặc đổi nguồn sân, không tự đổi phí. Không hiện phân trang hoặc nút Tải thêm. Khi lỗi có Thử lại đúng đợt, không lặp tự động hoặc hiện nhầm kết quả truy vấn trước.

Kiểm chứng: 16/16 ca giao diện, 18/18 ca API đặt sân trên PostgreSQL tạm tách biệt, build hai phía và lint/check:ui đạt. API local thật và trạng thái rỗng qua UI bằng tài khoản thử đạt; dữ liệu có lịch và phân trang kiểm tra bằng API thử/mô phỏng. Không tạo lịch/thu tiền hoặc đổi cấu trúc DB local. Kế hoạch §29, PRD §16.14, Tech Design §25.16 và Booking §9.4 ghi hợp đồng mới; log ngoài Git, chưa push.

Thử thủ công: mở ô chọn lịch → gõ tên sân không dấu hoặc mã/ngày → chọn kết quả, kiểm tra tự điền và phí giữ nguyên. Nếu có hơn 20 lịch, cuộn gần cuối để thấy lịch tiếp theo mà không bấm nút. Gõ từ khóa không khớp phải hiện thông báo riêng, lịch đã chọn vẫn giữ; Esc đóng ô và trả focus. Thử cả form tạo, Cập nhật sân và màn hình điện thoại.

## Chọn giờ/phút và tự định dạng — 11/12/2026

Form tạo dùng TimeField cho bắt đầu/kết thúc; form sửa dùng cùng thành phần cho bắt đầu. Bấm đồng hồ → chọn giờ/phút → Chọn giờ; Esc/đóng không áp dụng nháp. Gõ/dán 1900 → 19:00, 9:30 → 09:30; thiếu/sai không gửi và không bị đổi thành giờ hợp lệ khác. Mọi phút 00–59, riêng kết thúc 24:00 chỉ có phút 00; qua nửa đêm và khóa giờ theo lịch sân/điều khoản giữ nguyên. Giữ validation/focus của form và thời lượng bằng phút khi sửa.

Bộ 19 ca giao diện chính đạt; đã kiểm tra thêm thao tác xóa phần giờ và trả focus về lỗi (ban đầu ca mới dựng selection khi input chưa focus, đã sửa đúng thao tác người dùng rồi kiểm tra lại). Build/lint/check:ui đạt. Giao diện local thật bằng tài khoản thử kiểm tra gõ/chọn phút lẻ ở 390/1280px đạt; xem ảnh và thêm khoảng cách hộp chọn với mép màn hình. Không gửi bài/thu tiền, không đổi API/DB hoặc phụ thuộc. Chi tiết ở kế hoạch §30, PRD §16.15, Tech Design §25.17; log/ảnh `/tmp/mm-time-*`, ngoài Git. Chỉ commit local, chưa push.

Thử thủ công: gõ 1900 vào Bắt đầu và chọn 21 giờ 37 phút tại Kết thúc; kiểm tra 19:00–21:37. Đổi giờ trong hộp rồi Esc phải giữ giờ cũ; nhập 25:00/21:67/thiếu phút phải bị chặn đăng. Chọn kết thúc 24 giờ phải khóa phút 00. Chọn lịch sân đã đặt thì cả hai đồng hồ bị khóa. Thử giờ bắt đầu trong form sửa.

## Địa điểm gọn và chọn sân trực tiếp — 12/12/2026

Bỏ chọn nguồn sân ở form tạo/Cập nhật sân. Mặc định khu vực + một ô Tên sân hoặc địa chỉ (nếu có), hoặc bấm Chọn sân đã đặt trên hệ thống mở thẳng tìm kiếm/cuộn tự tải. Chọn xong hiện thẻ tên/địa chỉ/lịch/khu vực, Đổi lịch/Bỏ liên kết; không hiện hai ô chọn lồng nhau. Form tạo chỉ khóa lịch khi đã liên kết, tự điền tỉnh/phường đúng danh mục kể cả tải chậm. Bỏ liên kết giữ lịch/khu vực và nhập tay, không hủy đặt sân. Cập nhật sân giữ lịch/khu vực và quy tắc khớp lịch hiện hành; thông tin EXTERNAL cũ không sửa vẫn giữ hai trường, không cắt nội dung dài.

84/84 ca giao diện mô phỏng, 2/2 ca kiểm tra bổ sung bỏ liên kết, build/lint/check:ui đạt. API lịch cá nhân thật tại local trả 200; đã xem form 390/1280px. Ảnh thẻ liên kết sử dụng bản dữ liệu trình duyệt mô phỏng, không ghi DB; không gửi bài, tạo/hủy sân hoặc thu tiền. Hai dịch vụ local ban đầu tắt, môi trường kiểm tra tạm không khởi động job nền và đã đóng sau thử. PRD §16.16, Tech Design §25.18, kế hoạch §31; chưa push.

Thử thủ công: (1) chọn khu vực, để địa điểm trống và đăng → chỉ khai khu vực; (2) thêm tên/địa chỉ → hiển thị địa điểm; (3) chọn trực tiếp lịch đã trả → tự điền/khóa lịch, hiện địa chỉ đúng; (4) Đổi lịch vẫn tìm/gõ/cuộn được; (5) Bỏ liên kết → giữ thông tin hiện tại, chỉnh tay được, không hủy sân; (6) mở Cập nhật sân ở bài cũ và lưu không sửa → giữ tên/địa chỉ cũ. Phí không tự đổi ở các bước này.

## Chi tiết kèo chọn đúng tab — 12/12/2026

Đã bỏ gán cứng mọi `/posts/` vào Cộng đồng. Header/thanh điện thoại lấy cùng tab từ loại bài đã tải: MATCH_FINDING thuộc Tìm đối thủ, các loại khác giữ Cộng đồng; chờ/lỗi không đoán loại, đổi trang không giữ ngữ cảnh cũ. Giữ URL, quyền, request và thao tác tham gia hiện hành.

88/88 ca giao diện, build/lint/check:ui đạt; 4 ca mới có mở trực tiếp, tải lại, lịch sử trình duyệt, chờ/lỗi/thử lại và 390/1280px. Local thật xác nhận bài 143 chọn Tìm đối thủ và bài FREE chọn Cộng đồng ở cả hai kích thước; chỉ đăng nhập/đăng xuất phiên thử riêng, không ghi nội dung hoặc tài chính. Kế hoạch §32, Tech Design §25.19 và frontend.md ghi quy tắc; chưa push.

Thử thủ công: mở `/posts/143` hoặc một bài tuyển người từ danh sách → Tìm đối thủ sáng; tải lại vẫn đúng. Mở bài chia sẻ → Cộng đồng sáng. Dùng Quay lại/Tiến tới trên trình duyệt và thử ở điện thoại; chỉ một tab được đánh dấu sau khi tải xong bài.

## Giao diện danh sách Tìm bạn chơi — 12/12/2026

Nhánh local `feat/matchmaking-discovery-ui`, theo [kế hoạch giao diện](23_ke-hoach-lam-dep-trang-tim-keo.md). Phần đầu trang có minh họa sân/cầu, bộ lọc nổi nhẹ; thẻ V2 ngang trên máy tính và xuống dòng trên điện thoại, có ảnh bài hoặc biểu tượng khi chưa có ảnh. Lịch/địa điểm/trình/số tuyển/phí được phân cấp rõ. Đường xem/quản lý, menu, form và chi tiết giữ nguyên. Khung chờ theo thẻ, tải lại có trạng thái và trả focus bàn phím khi phù hợp; hỗ trợ chữ lớn và giảm chuyển động.

**Phạm vi thu tiền:** yêu cầu không tự trừ ví được ghi nhận nhưng làm sau theo chỉ đạo mới. Giao diện này chưa thay cơ chế chốt/thu/hoàn; không coi việc hoàn tất UI là nghiệm thu quy trình thu tiền mới.

Kiểm thử tay đề nghị:

1. Mở `/matchmaking`, kiểm tra tiêu đề, hai nút chính và bộ lọc ở máy tính/điện thoại. Nếu dữ liệu local chỉ có kèo đã qua giờ, kết quả mặc định rỗng là đúng; trong Ngày giờ bỏ Chỉ kèo còn chỗ và bật Bao gồm kèo đã kết thúc để xem bài cũ. Không cần chạy lại seed.
2. Chọn khu vực/trình độ, đổi Sắp diễn ra/Mới đăng, tải lại và xóa lọc. Kiểm tra URL, kết quả và trạng thái tải; ngày giờ chỉ áp dụng sau xác nhận, Esc giữ lựa chọn trước đó.
3. Xem thẻ có/không ảnh, tên dài và ba kiểu phí: cố định, chia thực tế chưa biết tiền, chia thực tế có thu trước. Khoản thu trước phải được ghi riêng, không được hiểu là phí cuối. Số còn tuyển không tính chủ.
4. Dùng tài khoản chủ và tài khoản khác: nút xem/quản lý phải tới đúng trang; menu sửa/xóa/báo cáo đúng quyền. Mở chi tiết rồi quay lại, tab Tìm đối thủ vẫn đúng. Bài chia sẻ Cộng đồng giữ nguyên giao diện và tab.
5. Bấm Tìm đồng đội mở form hiện có; thử chọn khu vực hoặc sân đã đặt, kiểm tra tự điền/khóa và bỏ liên kết như trước. Đóng form không gửi bài. Đây là kiểm tra lối vào form, không yêu cầu chốt hoặc thu tiền.
6. Thử 390/768/1280/1440px, phóng chữ lớn và dùng bàn phím. Không có tràn ngang, nút xem/menu bấm được; thử Tải lại bằng Enter và đóng hộp ngày giờ bằng Esc. Bật giảm chuyển động để kiểm tra giao diện tĩnh.

Kiểm chứng cuối: 99/99 ca giao diện mô phỏng trên bốn tệp đạt; build/lint/check:ui 369 tệp đạt. Bộ UI_ONLY không chạy backend hoặc reset DB. Chưa chạy lại kiểm thử nghiệp vụ backend trong đợt chỉ sửa trình bày này; còn cảnh báo lint/bundle sẵn có ngoài phạm vi. Đã kiểm tra API local thật qua đăng nhập/đọc danh sách/mở rồi đóng form; ở chế độ xem kèo đã kết thúc có một bài thật kèm ảnh. Đã xem ảnh 390/768/1280px và kiểm tra 1440px; không gửi bài, tạo/hủy đặt sân hay ghi giao dịch. Các trạng thái biên dùng API mô phỏng, không seed/reset dữ liệu. Tài liệu riêng của người dùng không bị sửa; log/ảnh nằm ngoài Git.

### Sửa theo phản hồi hình minh họa — 12/12/2026

Bỏ hình hai người bị từ chối và biểu tượng quả cầu của bản đầu; ảnh đang dùng là một người chơi minh họa bán hiện thực hòa trong nền xanh/lưới sân, theo ảnh tham khảo mới. Hero toàn chiều ngang, chữ/nút căn với danh sách; bộ lọc nằm riêng bên dưới, không chồng lên hero. Khung rỗng gọn hơn; điện thoại có dải hình bên dưới chữ/nút. Giữ chức năng và dữ liệu hiện hành.

Kiểm thử thêm: xem 390/768/1280/1800px, ảnh tải thành công, đầu/vợt không bị cắt, chữ/nút không bị che và bộ lọc không đè lên hình. Bấm Tìm đồng đội và Kèo của tôi phải đi đúng luồng; lọc/xóa/tải lại/ngày giờ vẫn như trước. Với tài khoản kiểm thử local, API trả 0 bài còn tuyển và một bài ngày 11/12 đã hết hạn khi bật xem lịch sử; không tạo dữ liệu để làm đầy danh sách. Lỗi khác người dùng nhắc chưa có bước tái hiện, đã hỏi làm rõ; không coi đây là đã xác định hoặc sửa mọi lỗi chưa được mô tả.

Kiểm chứng bản sửa: 103/103 ca giao diện mô phỏng, build/lint/check:ui 369 tệp đạt. API local thật, ảnh và form mở/đóng đã kiểm tra; log/ảnh ngoài Git. Chưa push, chưa sửa cơ chế tự trừ ví hoặc DB. Chờ người dùng đánh giá thẩm mỹ bản sửa, không coi số ca đạt là đã được người dùng duyệt thiết kế.

**Nối nền theo phản hồi tiếp theo:** nền xanh nhạt chung bao phủ giới thiệu/lọc/kết quả, ảnh hòa dần ở cạnh dưới; không còn ranh giới banner với phần danh sách, đáy trang chuyển nhẹ vào footer. Giữ ảnh và mọi thao tác. 29 ca danh sách + 4 ca hero, build/lint/check:ui và API local thật đạt; đã xem 390/768/1280/1800px, rỗng/có kết quả. Kiểm thử tay: cuộn từ đầu trang xuống danh sách/đáy trang, kiểm tra nền không đứt đoạn, thẻ trắng rõ chữ và các ô lọc vẫn bấm được. Chưa push.

## Kiểm thử cơ chế trả phí chủ động — 12/12/2026

PRD §16.19 thay các bước tự thu khi chốt ở kịch bản lịch sử bên trên. Dùng hai tài khoản chủ/người tham gia:

1. Tạo bài phí cố định, chọn Thu qua ví; người chơi xin và chủ duyệt. Kiểm tra không trừ ví lúc xin/duyệt.
2. Chủ bấm chốt, đọc hộp xác nhận không trừ ví. Người được nhận nhận thông báo đã chốt; người đang chờ chỉ được báo yêu cầu đã đóng. Số dư và lịch sử thu chưa thay đổi, kể cả sau khi tác vụ nền chạy.
3. Người chơi mở Xem chi phí → Thanh toán bằng ví. Kiểm tra số tiền ở hộp xác nhận; Hủy không trừ ví. Xác nhận mới trừ đúng số còn phải trả. Tải lại/bấm lặp không thu hai lần.
4. Thử ví thiếu: báo thất bại, giữ suất, thông báo hai bên. Nạp thêm không tự thu; người chơi tự trả lại hoặc chủ xác nhận đã thu trực tiếp. Chủ không được bấm trả ví thay người khác.
5. Lặp với chia thực tế có thu trước, bật thu trước muộn, tuyển bổ sung và bài chọn trực tiếp. Không trường hợp nào chốt/đến giờ tự thu. Chưa xác định phí thì chưa có số tiền để trả.
6. Sau buổi chia thực tế quyết toán; thiếu chủ động trả, thừa hoàn đúng nguồn. Trước giờ thử chủ loại người đã trả để kiểm tra hoàn ví vẫn chạy. Chủ chỉ nhận tiền đủ điều kiện sau buổi như cũ.
7. Bài cũ: lệnh CHARGE đang chờ ngừng xử lý; giao dịch thành công giữ lịch sử. Đường chia ví cả nhóm cũ báo ngừng hỗ trợ, không giữ sân/trừ tiền; thanh toán đặt sân thông thường vẫn do chính người đặt xác nhận.

Không đổi dữ liệu test local hiện có để chạy hồi quy; dùng DB tách biệt cho giao dịch tự động.

Kết quả: 60/60 ca backend và 111/111 ca trình duyệt đạt; trong đó 2 ca trình duyệt gọi API/DB test thật. Xác minh ví giữ nguyên sau chốt/tác vụ nền, mở hoặc hủy hộp thanh toán không trừ tiền, xác nhận mới trừ đúng một lần. Lệnh thu cũ/hoàn/đối soát được kiểm tra tích hợp. Build hai phía, lint/check:ui 371 tệp và kiểm tra diff đạt; cảnh báo lint/bundle hiện có không chặn build. Tất cả giao dịch thử chạy trên DB tách biệt; không thay bài thử và số dư của người dùng bằng SQL.
