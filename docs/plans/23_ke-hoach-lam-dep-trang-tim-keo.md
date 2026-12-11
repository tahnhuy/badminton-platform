# Kế hoạch làm đẹp trang Tìm kèo từ ảnh tham khảo

- Ngày lập: **12/12/2026**, giờ Việt Nam.
- Trạng thái: **ĐƯỢC NGƯỜI DÙNG CHO TRIỂN KHAI 12/12/2026 — đã áp dụng bản sửa theo ảnh tham khảo mới; kiểm chứng kỹ thuật đạt, chờ người dùng đánh giá thẩm mỹ; chưa push.**
- Nhánh làm việc hiện tại: `feat/matchmaking-discovery-ui`; kế thừa mốc kế hoạch `b88bbae`. Đã fetch/pull develop `dae14b0` bằng fast-forward; remote chưa chứa 11 commit local nên nhánh mới giữ cả các sửa đã kiểm thử, không bỏ chúng hoặc sửa lịch sử develop.
- Yêu cầu mới nhất: **làm giao diện trước** theo kế hoạch này. Người dùng không muốn tự trừ ví; yêu cầu thu tiền được ghi nhận để đặc tả/sửa ở đợt riêng sau, chưa thay code thu phí trong đợt giao diện.
- Chỉ làm local. Sau khi được cho tiếp tục: thực hiện tuần tự, kiểm tra/review và commit từng giai đoạn; không yêu cầu duyệt lại các bước thường lệ. Hỏi khi phát sinh quyết định mới. Chỉ push khi người dùng đồng ý rõ ràng sau kiểm thử.
- Ảnh người dùng gửi là **tham khảo thẩm mỹ**, không phải thiết kế bắt buộc. Chữ, số liệu, trạng thái và chức năng trong ảnh không tự trở thành yêu cầu.

## 1. Tài liệu sở hữu và phạm vi

- Tiến độ/nghiệp vụ đã xử lý: [kế hoạch 23](23_thiet-ke-lai-tim-keo.md), đặc biệt §25–§32.
- Hành vi: [Matchmaking PRD](../features/matchmaking/matchmaking/prd.md), các bổ sung §16; kỹ thuật tại [Tech Design §25](../features/matchmaking/matchmaking/tech-design.md).
- Giao diện, thành phần dùng chung, màu/chữ/bo góc: [frontend.md](../architecture/frontend.md); công nghệ tại [tech-stack.md](../architecture/tech-stack.md).
- Kịch bản nghiệp vụ hiện tại: [kiểm thử và bàn giao local](23_kiem-thu-va-ban-giao.md). Giữ nguyên ghi chú riêng `split-bill-manual.md` và tệp kiểm thử riêng của người dùng.

Tài liệu này là kế hoạch công việc và tiêu chí đánh giá. Người dùng đã cho triển khai theo hướng đề xuất; đặc tả trình bày được ghi ở PRD §16.17/Tech Design §25.20. Thay đổi nghiệp vụ phải được xử lý riêng; phần thu ví hiện tại chưa được thay thế bằng quy trình mới.

**Phạm vi chính:** `/matchmaking` — phần đầu trang, bộ lọc, hàng kết quả/sắp xếp/tải lại, thẻ trong danh sách, phân trang và các trạng thái tải/rỗng/lỗi. Đường mở form, chi tiết, quản lý và thao tác menu giữ nguyên.

**Phạm vi bảo vệ:** form tạo/sửa, Cập nhật sân, trang chi tiết/quản lý, Kèo của tôi, Cộng đồng, quyền và thanh toán chỉ kiểm tra hồi quy khi dùng chung thành phần. Chưa thiết kế lại đồng loạt các trang này trong đợt làm đẹp danh sách. Không thay backend/API/DB, seed, dữ liệu hay thư viện theo kế hoạch hiện tại.

## 2. Cơ sở thiết kế

### Hiện trạng đã đối chiếu với mã

- `MatchmakingPage.tsx` dùng phần tiêu đề khá đơn giản; nội dung chính giới hạn `max-w-275`.
- `MatchDiscoveryCard.tsx` chuyển bài mới sang `ModernRecruitmentCard.tsx`.
- `ModernRecruitmentCard.tsx` hiện phục vụ cả danh sách và chi tiết; bản danh sách vẫn có nhiều hàng, khối nền và giải thích thu tiền, nên một kèo chiếm nhiều chiều cao.
- Dữ liệu đã có ảnh bài đăng, nhưng component hiện chỉ hiển thị ảnh khi `detail=true`.
- Bộ lọc đã được tinh gọn, tự áp dụng; tải lại/xóa lọc có chức năng khác nhau và đã được sửa. Thiết kế mới phải giữ các kết quả này.
- Đã có Tailwind, Radix, lucide, Motion và đồ họa `CourtRallyArt`. Có thể làm đợt này bằng công cụ hiện có.

### Hướng đề xuất để triển khai sau kiểm thử logic

| Nguồn tham khảo | Phần lấy làm định hướng | Cách áp dụng |
|---|---|---|
| Ảnh danh sách ngang | Ảnh thu nhỏ, thông tin ở giữa, phí/chủ bài/thao tác bên cạnh | Bố cục chính trên máy tính, cỡ chữ dễ đọc và ít hàng hơn hiện tại |
| Ảnh nhiều nhóm thẻ | Không khí thể thao, cách phối ảnh/màu và phân cấp thông tin | Dùng cho nhịp thị giác; giữ một danh sách chính với cách sắp xếp hiện có |
| Ảnh có phần đầu trang và cột lịch | Đồ họa chuyển động cầu lông, tiêu đề nổi bật, thao tác rõ | Thiết kế phần đầu trang vừa phải; ưu tiên diện tích cho danh sách |

Không lấy số liệu cộng đồng, xếp hạng minh họa, dấu xác minh, yêu thích, tuyển gấp, gợi ý cá nhân, định vị gần bạn, cột lịch thống kê hoặc bộ lọc đơn/đôi từ ảnh làm yêu cầu. Các chức năng đó cần yêu cầu và dữ liệu riêng. Không thêm dãy lọc nhanh hoặc nhiều nhóm kết quả trong đợt này.

## 3. Bố cục đích đề xuất

Thứ tự đọc: **phần đầu trang → bộ lọc → số kết quả/sắp xếp/tải lại → danh sách → phân trang**.

### Phần đầu trang

- Tiêu đề và mô tả ngắn, minh họa cầu lông bên phải, nền xanh nhẹ có chiều sâu.
- Một điểm nhấn hành động chính là **Tìm đồng đội**; **Kèo của tôi** là hành động phụ. Giữ nhãn trang/menu hiện có cho đến khi có yêu cầu đổi tên riêng.
- Tận dụng hoặc điều chỉnh cách bố trí đồ họa hiện có; không sao chép ảnh chụp tham khảo làm nền. Trước tiên đánh giá chất lượng ở giai đoạn 1; nếu cần minh họa mới hoặc phụ thuộc mới thì nêu phương án trước khi bổ sung.
- Mục tiêu tham khảo ở máy tính khoảng 220–260px; điện thoại rút gọn. Đây là định hướng cân đối, không khóa chiều cao hoặc dùng kích thước này làm quy tắc nghiệp vụ.

### Bộ lọc và hàng kết quả

- Một khối trắng nổi nhẹ, các trường cân đối, cùng hệ biểu tượng/cỡ chữ.
- Giữ tỉnh/thành, phường/xã, trình độ và hộp ngày giờ hiện có; giữ tìm địa phương không dấu.
- Khu vực/trình độ tự lọc; ngày giờ xác nhận trong hộp chọn. Giữ URL, sắp xếp, trang và cách xóa/tải lại hiện hành.
- Một hàng kết quả/sắp xếp/tải lại; xóa lọc chỉ xuất hiện khi có điều kiện cần xóa. Giữ hai cách sắp xếp Sắp diễn ra/Mới đăng.

### Thẻ danh sách

| Vùng | Nội dung và nguyên tắc |
|---|---|
| Ảnh | Ảnh đầu tiên theo thứ tự của bài, dùng cơ chế ảnh có quyền hiện có. Không có ảnh/lỗi ảnh thì dùng minh họa cầu lông trung tính; không giả ảnh sân thật |
| Thông tin chính | Tên buổi, ngày/giờ, địa điểm hoặc khu vực; sau đó trình độ và số người còn tuyển |
| Thông tin phụ | Lời nhắn ngắn, chủ bài/avatar và trạng thái thực. Không lặp giải thích dài ở mọi thẻ |
| Phí | Phí cố định ghi đúng số tiền; chia thực tế ghi đúng cách tính; nếu có thu trước phải ghi rõ đó là khoản thu trước, không phải phí cuối |
| Thao tác | Giữ đường xem chi tiết/quản lý và menu theo đúng quyền. Không thêm nút tham gia bỏ qua bước xem/xác nhận hiện tại |

- Máy tính: ảnh nhỏ bên trái, thông tin ở giữa, phí/chủ bài/thao tác ở bên phải. Mục tiêu khoảng 180–220px/thẻ khi nội dung thông thường; cho phép giãn với nội dung dài.
- Điện thoại: một cột, ảnh nhỏ, thông tin xuống dòng; phí và nút xem có vùng bấm rõ. Không ép nguyên hàng máy tính vào màn hình hẹp.
- Ngày giờ, số tiền và số người phải đọc được, không bị cắt. Tiêu đề/lời nhắn có thể giới hạn dòng hợp lý; giữ toàn văn ở chi tiết.
- Bài mới hiển thị **số người tuyển thêm**, không đưa chủ kèo vào mẫu số. Giữ cách diễn giải bài cũ theo dữ liệu cũ, không đổi nghĩa để đồng bộ hình thức.
- Tách phần trình bày danh sách khỏi bản chi tiết bằng component/biến thể rõ ràng; dùng lại formatter, menu, callback và quyền hiện có. Trang chi tiết không tự bị thu nhỏ theo thẻ danh sách.

### Nhịp thị giác và hiệu ứng

- Dùng màu/kiểu chữ/bo góc theo DS01. Tăng tương phản tiêu đề, phí và nút chính; nền danh sách yên, thẻ trắng, bóng/viền nhẹ.
- Hiệu ứng xuất hiện và phản hồi khoảng 150–250ms; chỉ tạo nhịp ở nhóm đầu màn hình, không bắt người dùng chờ cả danh sách lần lượt hiện.
- Rê chuột thay đổi viền/bóng nhẹ, không làm bố cục xê dịch. Tôn trọng giảm chuyển động.
- Hình ảnh có kích thước dự phòng; khung chờ giống bố cục thẻ thật để giảm nhảy trang. Không thêm hiệu ứng lặp nặng để trang có vẻ sôi động.

## 4. Giai đoạn 0 — người dùng kiểm thử logic trước

**Cập nhật 12/12/2026:** người dùng cho làm giao diện trước, thu tiền sửa riêng sau. Phần kiểm thử bên dưới vẫn là lộ trình nghiệm thu nghiệp vụ, không chặn đợt giao diện và không được coi là đã đạt toàn bộ.

Ưu tiên kiểm tra theo [bàn giao local](23_kiem-thu-va-ban-giao.md); bảng sau là lộ trình thử gọn, không thay thế quy tắc ở PRD:

| Ưu tiên | Nhóm thử | Điểm cần phản hồi |
|---|---|---|
| 1 | Tạo bài chỉ có khu vực; có địa chỉ sân ngoài; chọn lịch đã đặt trên hệ thống | Đúng mức bắt buộc/tùy chọn; tự điền và bỏ/đổi liên kết không làm mất nháp hoặc hủy sân |
| 1 | Phí cố định/chia thực tế; thu trực tiếp/qua ví; có/không thu trước | Hiểu đúng số tiền, không có phụ thu mới, không tự đổi phí theo giá đặt sân |
| 1 | Xin tham gia, nhận lời mời, duyệt/từ chối, chủ chốt khi chưa đủ người | Chờ duyệt không giữ suất; chốt không bị ép đủ số người; đúng quyền và điều kiện đã thống nhất |
| 1 | Thu ví thành công/thiếu tiền, trả ví chủ động khi chủ thu trực tiếp, xác nhận thu trực tiếp | Không tự thu khi thiếu sự đồng ý mức tiền; lỗi không làm mất suất hoặc tạo thu trùng |
| 2 | Rút, chủ loại/hoàn, tuyển bổ sung và chốt lượt mới | Trả suất/hoàn đúng nguồn, không tự mở tuyển; người được nhận ở lượt chưa chốt không bị tự thu |
| 2 | Chia thực tế sau buổi, chênh lệch thiếu/thừa, nhận tiền | Phần lẻ đúng quy tắc đã chọn; chủ bấm nhận và không nhận khoản còn phải hoàn |
| 2 | Lọc/xóa lọc/tải lại, Kèo của tôi, mở bài trực tiếp/tải lại/quay lại | Đúng kết quả, URL và tab điều hướng; quyền không đổi giữa các điểm vào |

- Dùng dữ liệu local hiện có và hai tài khoản/cửa sổ để thử chủ/thành viên; không reset hoặc seed lại để tạo tình huống.
- Các tình huống tài chính/sau giờ dùng tài khoản thử, số tiền thử trong local; không sửa trực tiếp số dư hoặc trạng thái bằng SQL để ép kết quả.
- Người dùng gửi phản hồi kèm bước thao tác, vai trò tài khoản, mã bài/URL, kết quả thực tế và mong muốn; có ảnh/lỗi hiển thị nếu cần. Không gửi mật khẩu/token trong báo lỗi.
- Phân biệt lỗi thực thi, đề nghị đổi nghiệp vụ và yêu cầu trình bày. Nghiệp vụ chưa rõ phải hỏi với phương án trước khi sửa; không sửa kèm vào đợt thẩm mỹ.
- Khi người dùng cho tiếp tục: xử lý/chốt các thay đổi ảnh hưởng giao diện trước, cập nhật tài liệu sở hữu và mốc mã tham chiếu. Sau đó mới bắt đầu giai đoạn 1.

## 5. Năm giai đoạn triển khai giao diện dự kiến

Thực hiện tuần tự theo ủy quyền mới. Mỗi giai đoạn kiểm tra/review rồi commit local; không dùng 88 ca lịch sử làm bằng chứng cho mã mới.

| Giai đoạn | Trạng thái | Bằng chứng/bản Git |
|---|---|---|
| 1 — Đặc tả | DONE | `6cb8b31`: kiểm kê consumer, đặc tả và review trước sửa |
| 2 — Khung/đầu trang/lọc | DONE | `8679f2a`: build/lint, 14 ca danh sách; API local thật ở 390/768/1280/1440px, đã xem ảnh |
| 3 — Thẻ/ảnh | DONE | `a806622`: build/lint; 25 ca hồi quy ban đầu và 4 ca ảnh/phí bổ sung đạt; đã xem thẻ 390/1280px. Giữ nguyên consumer chi tiết/menu |
| 4 — Đa thiết bị/trạng thái/hiệu ứng | DONE | `04ceb27`: build/lint, 25 ca danh sách đạt; 390/768/1280/1440px, chữ lớn, giảm chuyển động, khung chờ/rỗng/lỗi/thử lại, phân trang. API thật có bài cũ và ảnh đã được xem |
| 5 — Review/bàn giao | DONE | 99/99 ca giao diện mô phỏng đạt trên bốn tệp; build/lint/check:ui 369 tệp đạt. Đã review diff, API thật và bàn giao; commit tài liệu cuối đợt |

### Giai đoạn 1 — chốt cấu trúc và đặc tả trình bày

1. Rà lại yêu cầu sau đợt người dùng kiểm thử, ghi những thay đổi đã được đồng ý và các điểm còn chờ.
2. Chốt thứ tự thông tin, khung phần đầu trang, bố cục thẻ máy tính/điện thoại và cách thể hiện hai mô hình phí.
3. Xác định thành phần dùng chung/cần tách; kiểm kê consumer của `ModernRecruitmentCard`, `MatchDiscoveryCard` và `MatchPostCard` để bảo vệ chi tiết/Cộng đồng.
4. Đánh giá đồ họa hiện có và hình dự phòng; ghi lựa chọn thiết kế cụ thể, đưa vấn đề cần quyết định cho người dùng nếu có.
5. Cập nhật đặc tả trình bày trong PRD/Tech Design theo hướng đã được xác nhận; không tự đánh dấu Ready cho đề xuất chưa được duyệt.

**Đầu ra:** đặc tả bố cục/nhãn/trạng thái, sơ đồ thành phần và danh sách tiêu chí kiểm tra, đủ rõ để viết mã. Ghi một commit tài liệu local; chưa đổi nghiệp vụ hoặc triển khai phần chưa đủ cơ sở.

### Giai đoạn 2 — phần đầu trang, khung trang và bộ lọc

1. Tạo khối đầu trang riêng cho Tìm kèo, dùng hình cầu lông/màu nhấn theo lựa chọn giai đoạn 1.
2. Cân chỉnh bề rộng nội dung, khoảng cách, vị trí Tìm đồng đội/Kèo của tôi; ưu tiên thấy kết quả đầu tiên sớm.
3. Tinh chỉnh hình thức bộ lọc và hàng kết quả/sắp xếp/tải lại, giữ toàn bộ điều kiện, URL và cách áp dụng hiện hành.
4. Kiểm tra máy tính/điện thoại, bàn phím, nút mở form và điều hướng Kèo của tôi.

**Đầu ra/điều kiện xong:** khung trang có dấu ấn thể thao, bộ lọc gọn và chức năng cũ còn đúng. Build/lint, các ca lọc/điều hướng phù hợp đạt; review và commit local.

### Giai đoạn 3 — thẻ kèo gọn và hình ảnh

1. Triển khai phần trình bày riêng cho thẻ danh sách bài mới theo mục 3; giữ đầu vào dữ liệu và handler hiện có.
2. Thêm ảnh bài/ảnh dự phòng qua cơ chế ảnh hiện có; xử lý không ảnh, ảnh lỗi và ảnh dọc/ngang.
3. Nhấn lịch/địa điểm/trình/số tuyển/phí; rút gọn lời nhắn và giải thích phụ theo đặc tả đã chốt.
4. Giữ phí cố định, chia thực tế, thu trước, trạng thái và các hành động theo vai trò. Không dùng trạng thái/số liệu giả để làm đẹp.
5. Rà lại bản chi tiết, quản lý và bài cũ để chắc rằng việc tách thẻ không đổi luồng khác; gỡ phần trình bày bị thay thế khi đã kiểm đủ consumer.

**Đầu ra/điều kiện xong:** đọc và so sánh kèo nhanh, ảnh rõ vai trò, hành động đúng đích/quyền; kiểm tra các trường hợp dữ liệu/thẻ và hồi quy chi tiết đạt. Review và commit local.

### Giai đoạn 4 — màn hình hẹp, hiệu ứng và trạng thái dữ liệu

1. Hoàn thiện 390px, 768px, 1280px và màn hình rộng; xử lý tên/địa chỉ dài, chữ lớn và khả năng bấm.
2. Đồng bộ khung chờ, rỗng, lỗi tải đầu/lỗi tải lại, 0/1/nhiều kết quả và trang cuối có ít bài.
3. Áp dụng hiệu ứng ngắn, trạng thái đang tải và giảm chuyển động; giữ focus/giá trị lọc khi cập nhật dữ liệu.
4. Kiểm tra ảnh tải chậm, hiển thị ổn định và ảnh dự phòng; không tự đổi cơ chế tải danh sách/phân trang để phục vụ hiệu ứng.

**Đầu ra/điều kiện xong:** ít dữ liệu vẫn cân đối; màn hình hẹp không tràn ngang, không che thao tác; thao tác bàn phím/giảm chuyển động đạt. Review và commit local.

### Giai đoạn 5 — kiểm tra tổng thể và bàn giao

1. Chạy build/lint/check:ui; cập nhật và chạy kiểm thử liên quan đến danh sách, bộ lọc, menu, ảnh, đường dẫn, vai trò và hiển thị phí.
2. Kiểm tra hồi quy các consumer dùng chung và form mở từ trang. Ưu tiên hành vi/request/quyền; không viết test chỉ lặp lại tên class hoặc cách chia component.
3. Kiểm tra bằng API/dữ liệu local thật; dùng API mô phỏng riêng cho trạng thái khó dựng. Không seed/reset dev hoặc ghi giao dịch thật chỉ để chụp ảnh.
4. Xem lại hình ảnh giao diện ở các kích thước; chỉ lưu ảnh/log tạm ngoài Git, không thêm bộ ảnh minh họa vào mã nguồn.
5. Review toàn bộ diff, cập nhật kế hoạch/đặc tả/bàn giao, ghi đúng các kiểm tra thực sự đã chạy và giới hạn còn lại.
6. Commit local cuối đợt; gửi tổng hợp thay đổi, mã commit và kịch bản người dùng kiểm thử. Chờ đồng ý rõ ràng trước push; không thao tác máy chủ.

**Đầu ra/điều kiện xong:** bản giao diện local có bằng chứng kiểm tra, danh sách ảnh hưởng rõ, không còn lỗi chặn đã biết chưa xử lý. Trạng thái triển khai xong không thay thế nghiệm thu của người dùng.

## 6. Các tệp dự kiến liên quan

| Tệp/khu vực | Dự kiến |
|---|---|
| `frontend/src/features/matchmaking/pages/MatchmakingPage.tsx` | Ghép phần đầu trang, lọc, hàng kết quả và danh sách |
| `components/MatchDiscoveryFilters.tsx`, `DiscoverySkillField.tsx` trong tính năng | Chỉ chỉnh trình bày, giữ draft/áp dụng/URL hiện hành |
| `components/MatchDiscoveryCard.tsx`, `ModernRecruitmentCard.tsx`, `MatchPostCard.tsx` | Rà consumer, tách bản danh sách, giữ bản chi tiết và nhánh cũ |
| Thành phần đầu trang/thẻ mới trong `features/matchmaking/` | Chỉ tạo khi có consumer; tên tệp chốt ở giai đoạn 1 |
| `components/common/AuthorizedImage.tsx`, `court-rally-art.tsx`, thành phần dùng chung | Ưu tiên sử dụng lại; nếu phải sửa thì kiểm tra tất cả consumer bị ảnh hưởng |
| `features/matchmaking/utils/recruitment-presentation.ts` | Dùng lại định dạng hiện hành; chưa có yêu cầu đổi công thức hoặc cách tính |
| `frontend/ui-check.config.json` | Đăng ký mọi tệp được làm lại; không thêm ngoại lệ không có lý do |
| `frontend/e2e/matchmaking-list-ui.spec.ts`, `matchmaking-redesign.spec.ts`, `social.spec.ts` | Cập nhật kiểm thử theo phần thay đổi, bảo vệ consumer chung |
| PRD, Tech Design, kế hoạch 23 và bàn giao local | Cập nhật đúng kết quả/tiêu chí đã xác nhận, không sao chép thêm một bộ quy tắc nghiệp vụ |

Danh sách trên là dự kiến, không phải quyền sửa mọi tệp dùng chung. Không đổi `PlayerHeader`, header Cộng đồng hoặc toàn bộ hệ thống thiết kế chỉ để làm đẹp một trang.

## 7. Ma trận nghiệm thu giao diện

| Nhóm | Các tình huống tối thiểu | Tiêu chí |
|---|---|---|
| Dữ liệu | 0, 1, 2 và nhiều bài; trang cuối ít bài | Không số liệu giả/nhóm trống; danh sách dễ đọc ở mọi mật độ |
| Nội dung | Tiêu đề/địa chỉ dài, không mô tả, có/không ảnh, ảnh lỗi | Không tràn ngang hoặc che thông tin cốt lõi; ảnh dự phòng ổn định |
| Phí | Cố định dương/0; chia thực tế có/không thu trước | Nhãn đúng nghĩa, không suy ra giá cuối từ khoản thu trước hoặc giá đặt sân |
| Người/trạng thái | Chủ, người xem, thành viên, chờ duyệt; đang tuyển/chốt/bổ sung/hủy/hết hạn theo dữ liệu | Đúng nhãn, số người, menu và hành động; chưa duyệt không chiếm suất |
| Lọc/điều hướng | Chọn/xóa/áp dụng/hủy ngày giờ, tải lại, đổi sắp xếp/trang, mở bài/quay lại | Giữ hành vi và URL; tab Tìm đối thủ đúng ở bài tuyển; không giữ nhầm điều kiện nháp |
| Thiết bị | 390/768/1280px, màn hình rộng, bàn phím, chữ lớn, giảm chuyển động | Không che nút, vùng bấm đủ lớn, focus rõ, nội dung đầy đủ |
| Hồi quy | Form tạo/sửa, Cập nhật sân, chi tiết/quản lý, Kèo của tôi, bài cũ/Cộng đồng theo consumer | Không thay quy tắc hoặc làm mất dữ liệu ngoài phạm vi |

## 8. Việc làm ngay và các điểm phải hỏi khi phát sinh

**Ngay lúc lập tài liệu:** chỉ ghi kế hoạch và mốc tham chiếu; không sửa mã, chạy DB/seed, thêm thư viện hoặc bắt đầu tạo giao diện.

**Đang thực hiện theo yêu cầu mới:** giao diện trước; yêu cầu bỏ tự trừ ví được ghi nhận nhưng chưa triển khai. Không gọi chốt/thu/hoàn trong kiểm tra local chỉ đọc của đợt này.

Những vấn đề phải hỏi nếu phát sinh: đổi quyền/hành động; đổi cách thu/hiển thị nghĩa vụ tiền; thêm tiêu chí lọc hoặc nhóm dữ liệu mới; đổi nhãn chức năng chưa được thống nhất; thay nguồn ảnh hoặc thêm phụ thuộc vượt công cụ hiện có. Các lựa chọn thông thường về căn lề/khoảng cách trong đặc tả đã duyệt được xử lý khi triển khai, không tạo thêm vòng duyệt thường lệ.

## 9. Kết quả bàn giao — 12/12/2026

Hoàn tất năm giai đoạn tại local theo yêu cầu mới. Bộ hồi quy 99/99 ca đạt (bốn tệp Tìm người chơi/Cộng đồng, cấu hình UI_ONLY; không chạy backend/reset DB của bộ e2e). Build/lint/check:ui 369 tệp đạt; còn cảnh báo lint/bundle sẵn có ngoài phạm vi, không có lỗi chặn. API local thật được kiểm tra riêng với tài khoản sẵn có: danh sách mặc định rỗng đúng điều kiện, bật xem đã kết thúc có một bài thật kèm ảnh; lối vào form hoạt động, không ghi nội dung/tài chính. Đã xem bố cục 390/768/1280px, kiểm tra thêm 1440px; biên nội dung/phí/ảnh, nhiều trang và giảm chuyển động dùng API mô phỏng.

Đã review thay đổi từ `b88bbae`: không có mã backend, API, thư viện hoặc DB thay đổi. Giữ consumer chi tiết/Cộng đồng, menu, quyền, form và nguồn dữ liệu. Log/ảnh chỉ ở `/tmp`; không commit kết quả chạy thử hoặc sửa ghi chú riêng. [Kịch bản người dùng kiểm thử](23_kiem-thu-va-ban-giao.md) nằm trong mục Giao diện danh sách Tìm bạn chơi ở cuối tài liệu bàn giao. Chưa push, chưa thao tác máy chủ. Cơ chế tự trừ ví vẫn cần sửa ở đợt nghiệp vụ sau; không phải kết quả đã triển khai của đợt UI này.

## 10. Sửa theo phản hồi giao diện — 12/12/2026

**ĐÃ ÁP DỤNG, CHỜ NGƯỜI DÙNG ĐÁNH GIÁ.** Người dùng phản hồi bản đầu chưa đẹp và yêu cầu hình người đang đánh cầu. Kết quả kiểm thử kỹ thuật ở §9 không thay thế nghiệm thu thẩm mỹ. Giữ các mốc kiểm tra cũ là lịch sử, kiểm tra lại phần sửa này.

Theo ảnh tham khảo mới nhất, thay biểu tượng quả cầu và nét sân bằng một người chơi minh họa bán hiện thực, lấy thân trên ở tư thế vung vợt và hòa vào nền xanh/lưới sân, dùng imagegen tích hợp sẵn; bỏ ảnh hai người đã bị người dùng từ chối; lưu tài sản tối ưu trong dự án và không thêm thư viện. Cân đối nội dung/hình, giữ nhãn và hành động. Đặt bộ lọc thành khối riêng thẳng hàng nội dung, bỏ chồng lấn và thụt lề với phần đầu trang. Cân lại trạng thái rỗng để bớt mảng trắng lớn, dùng shared primitive. Kiểm tra bốn kích thước, ảnh tải thành công, nút/lọc/bàn phím và giảm chuyển động. Lỗi khác người dùng nói chưa có bước tái hiện cụ thể: đã hỏi, tiếp tục kiểm tra API/console và bố cục độc lập; không tự đổi điều kiện để ép có kèo.

Không sửa cơ chế thu tiền, DB/dữ liệu hoặc đẩy mã. Cập nhật bàn giao/kiểm chứng và commit local sau khi sửa.

Kiểm chứng bản sửa: 103/103 ca giao diện mô phỏng trên bốn tệp đạt; sau cân lại hình, 4/4 ca ảnh/bố cục đạt lại; build/lint/check:ui 369 tệp đạt. API local thật, form mở/đóng và bố cục 390/768/1280/1800px được kiểm tra riêng; không có page error hoặc ghi nghiệp vụ. Đã xem ảnh thực tế ở bốn kích thước. API của tài khoản kiểm thử có 0 bài còn tuyển, một bài ngày 11/12 đã hết hạn khi bật xem lịch sử; không đổi bộ lọc/dữ liệu để làm đầy kết quả. Lỗi khác ngoài hình/bố cục vẫn cần bước tái hiện từ người dùng, chưa tự nhận đã sửa một lỗi chưa xác định.

Tài sản sử dụng: `frontend/src/assets/matchmaking-hero-v2.webp` (65.820 byte, 1920×640); prompt đầy đủ và nguồn tạo bằng công cụ imagegen tích hợp tại `frontend/src/assets/matchmaking-hero-v2.prompt.txt`. Giữ ảnh bị từ chối ngoài dự án. Các consumer EmptyState khác giữ nguyên mặc định. Không thay nghiệp vụ, thu tiền, DB, seed hoặc thư viện; kiểm tra/log/ảnh ngoài Git, chỉ commit local.

## 11. Nền xanh liền mạch toàn trang — 12/12/2026

**ĐÃ ÁP DỤNG, CHỜ NGƯỜI DÙNG ĐÁNH GIÁ.** Hai mảng hero và nội dung vẫn bị tách bởi màu nền và đường mép ảnh. Dùng một nền xanh nhạt chung cho giới thiệu/bộ lọc/danh sách, thêm dải cong xanh rất nhẹ ở mép trang; bỏ nền/viền riêng của hero, làm ảnh mờ dần ở cạnh dưới để hòa vào nền chung. Giữ ảnh hiện tại, thẻ trắng, khoảng cách và chức năng. Không đưa bộ lọc đè lại vào chữ/ảnh và không thay nghiệp vụ. Kiểm tra trực quan cả khi rỗng/có thẻ, điện thoại/máy tính; chạy build/lint và các kiểm thử danh sách liên quan, chỉ commit local.

Kiểm chứng nối nền: 29/29 ca danh sách đạt, sau tinh chỉnh mép ảnh/đáy trang chạy lại 4/4 ca hero đạt; build/lint/check:ui đạt. API local thật: rỗng và có bài lịch sử, mở/đóng form; xem 390/768/1280/1800px, không tràn ngang/page error hoặc ghi nghiệp vụ. Đã xem ảnh thực tế; nền cuối trang mờ dần vào footer để không tạo mép cắt mới. Không đổi ảnh, handler, API, nghiệp vụ, DB hoặc thư viện. Chỉ commit local, chưa push.
