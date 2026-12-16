# CHƯƠNG 5. XÂY DỰNG SẢN PHẨM VÀ QUẢN LÝ CHẤT LƯỢNG MÃ NGUỒN

Các thuật ngữ sử dụng trong chương: mã xác thực dùng một lần (One-Time Password – OTP); kiểm thử chấp nhận của người dùng (User Acceptance Testing – UAT); tích hợp liên tục (Continuous Integration – CI); mô hình ngôn ngữ lớn (Large Language Model – LLM); trí tuệ nhân tạo (Artificial Intelligence – AI).


## 5.1. Kết quả xây dựng so với cam kết

SmashPro được xây dựng thành ứng dụng web phục vụ Người chơi (Player), Chủ sân (Court Owner) và Quản trị viên (Admin). Frontend sử dụng React và TypeScript; backend sử dụng Express và Node.js, kết nối PostgreSQL qua Drizzle ORM. Các chức năng được tổ chức theo nghiệp vụ và tích hợp qua tài khoản, hồ sơ, ví, thông báo và dữ liệu dùng chung.

Bảng 5.1 đối chiếu các hạng mục sản phẩm với kết quả triển khai và các bộ kiểm thử tương ứng. Trạng thái triển khai thể hiện chức năng đã có trong ứng dụng; kết quả nghiệm thu người dùng được đánh giá riêng với kết quả kiểm thử tự động.

**Bảng 5.1. Kết quả xây dựng các nhóm chức năng**

| Mã | Chức năng | Trạng thái | Minh chứng |
| --- | --- | --- | --- |
| F-01 | Đăng ký, OTP, đăng nhập và phân quyền | Đã triển khai | Kiểm thử API, kiểm thử phân quyền |
| F-02 | Khảo sát trình độ và quản lý hồ sơ người chơi | Đã triển khai | Giao diện hồ sơ, kiểm thử công thức tính trình độ |
| F-03 | Bảng tin, bài viết và tương tác cộng đồng | Đã triển khai | Giao diện cộng đồng, kiểm thử bài viết và tương tác |
| F-04 | Tuyển người, chốt kèo và quản lý phí tham gia | Đã triển khai | Giao diện tìm kèo, kiểm thử tuyển người và thanh toán phí |
| F-05 | Tìm sân, đặt sân, thanh toán và hủy lịch | Đã triển khai | Giao diện đặt sân, kiểm thử đặt trùng và thanh toán |
| F-06 | Nạp, thanh toán, hoàn tiền và rút tiền qua ví | Đã triển khai | Lịch sử giao dịch, kiểm thử nạp, hoàn và rút tiền |
| F-07 | Quản lý cơ sở, giá, lịch sân và đặt hộ khách | Đã triển khai | Giao diện chủ sân, kiểm thử quản lý lịch và đặt hộ khách |
| F-08 | Đăng ký, bốc thăm, lập lịch và điều hành giải | Đã triển khai | Giao diện giải đấu, kiểm thử sơ đồ, lịch và kết quả |
| F-09 | Nhắn tin cá nhân, nhóm và gửi media | Đã triển khai | Giao diện hội thoại, kiểm thử gửi nhận và quyền truy cập |
| F-10 | Đánh giá sau trận giao lưu | Đã triển khai | Giao diện gửi điểm kỹ năng/thái độ và nhận xét; xem lịch sử; kiểm thử giao diện gửi, chống thao tác lặp, lỗi và truy cập từ kèo mới |
| F-11 | Nhận, tra cứu và đánh dấu đã đọc thông báo | Đã triển khai | Giao diện thông báo, kiểm thử sự kiện và trạng thái đọc |
| F-12 | Quản trị tài khoản, xét duyệt, cấu hình và tài chính | Đã triển khai | Giao diện quản trị, kiểm thử chức năng và phân quyền |

Các nhóm chức năng dùng chung tài khoản, dữ liệu và ví nên đánh giá hoàn thành phải xét cả luồng tích hợp. Đánh giá sau trận được mở ở cả trang trận cũ và trang kèo mới, chỉ khi trận giao lưu đã hoàn tất.

Các chức năng hợp tác chủ sân, danh mục địa phương và media dùng chung hỗ trợ các nhóm nghiệp vụ trên.

Đợt kiểm thử ngày 13/12/2026 ghi nhận 100% test pass, tỷ lệ tự động hóa 87,66% và độ phủ dòng mã cốt lõi 88,90%. Ngày 16/12/2026, CI số 50 hoàn tất kiểm định và triển khai production. Chức năng đánh giá sau trận đã được khôi phục, đạt 17/17 bài kiểm thử giao diện bổ sung (mục 6.4.4); điểm đánh giá chỉ để tham khảo, không tự nâng trình. Các kết quả này chưa thay thế xác nhận nghiệm thu UAT.

## 5.2. Giao diện và xử lý các trường hợp biên

Giao diện SmashPro được tổ chức theo bảy luồng nghiệp vụ chính: đăng ký và quản lý hồ sơ, tìm kèo và tuyển người, đặt sân, giải đấu, cộng đồng, nhắn tin và đánh giá sau trận. Các màn hình dưới đây minh họa trình tự thao tác và cách hệ thống hỗ trợ người dùng trong từng luồng.

### 5.2.1. Đăng ký và hồ sơ người chơi

Luồng đăng ký bắt đầu bằng khảo sát trình độ, tiếp theo là nhập thông tin tài khoản và xác minh email. Giao diện chia thành các bước, thể hiện tiến trình và hướng dẫn trả lời theo khả năng thực tế. Hình 5.1 minh họa bước thu thập tiểu sử và thói quen, với các lựa chọn về thời gian chơi, tần suất, đào tạo và thời gian nghỉ.

![Khảo sát trình độ trong luồng đăng ký](images/chuong-5/hinh-5-01-dang-ky.png)

**Hình 5.1. Màn hình khảo sát trình độ khi đăng ký**

Người dùng phải hoàn thành thông tin bắt buộc trước khi chuyển bước. Máy chủ kiểm tra lại câu trả lời và phiên bản khảo sát; tài khoản chỉ được tạo khi thông tin và OTP hợp lệ. Đăng ký không yêu cầu thiết lập PIN rút tiền.

Sau đăng nhập, người chơi quản lý tên và ảnh đại diện trên trang hồ sơ. Hình 5.2 thể hiện thông tin cơ bản, bậc trình độ và đánh giá đã có. Trình độ được hiển thị ở chế độ chỉ xem, không cho người dùng tự sửa. Dữ liệu liên hệ và điểm phong độ chi tiết được kiểm soát theo quyền của chủ hồ sơ.

![Hồ sơ cá nhân người chơi](images/chuong-5/hinh-5-02-ho-so.png)

**Hình 5.2. Màn hình quản lý hồ sơ người chơi**

Việc tách thông tin được phép sửa khỏi trình độ chỉ xem giúp hạn chế thay đổi hồ sơ làm sai dữ liệu đánh giá. Quyền xem dữ liệu liên hệ phải tiếp tục được kiểm tra ở API, kể cả khi giao diện đã ẩn trường.

### 5.2.2. Tìm kèo và tuyển người

Người chơi tìm buổi chơi theo khu vực, trình độ và ngày giờ. Thẻ kèo trình bày lịch, địa điểm, số chỗ và thông tin chi phí để hỗ trợ lựa chọn trước khi mở chi tiết. Hình 5.3 minh họa danh sách sau khi lọc theo ngày chơi.

![Danh sách kèo theo ngày chơi](images/chuong-5/hinh-5-03-tim-keo.png)

**Hình 5.3. Màn hình tìm và lọc kèo**

Chủ kèo mở biểu mẫu tuyển người để nhập thời gian, khu vực, số người cần tuyển thêm, khoảng trình độ và chi phí. Hình 5.4 thể hiện phần thông tin chính cùng bản xem trước. Người tạo có thể chuẩn bị bài chưa công khai hoặc đăng tìm người; thông tin sân chi tiết là tùy chọn.

![Biểu mẫu tạo bài tuyển người](images/chuong-5/hinh-5-04-tao-keo.png)

**Hình 5.4. Màn hình nhập thông tin tuyển người cho buổi chơi**

Hệ thống kiểm tra thời gian, khu vực, số tuyển và điều khoản phí trước khi ghi nhận. Chỉ chủ kèo được duyệt và chốt danh sách; chấp nhận thành viên phải kiểm tra lại suất và lịch cam kết. Chốt không tự trừ ví: người tham gia chủ động thanh toán phần phí của mình hoặc chủ ghi nhận khoản thu trực tiếp. Nếu trả ví thất bại do thiếu số dư, thành viên vẫn giữ suất.

### 5.2.3. Tìm sân và đặt lịch

Luồng đặt sân bắt đầu từ danh sách cơ sở với bộ lọc tên, địa phương, ngày giờ và tiện ích. Các thẻ cơ sở cung cấp ảnh, địa chỉ, giờ mở cửa và giá tham khảo như Hình 5.5.

![Tìm cơ sở và sân cầu lông](images/chuong-5/hinh-5-05-tim-san.png)

**Hình 5.5. Màn hình tìm cơ sở sân cầu lông**

Tại trang cơ sở, người chơi xem lịch từng sân theo ngày và chọn khoảng thời gian. Hình 5.6 minh họa lựa chọn Sân 01, từ 18:00 đến 19:00 ngày 16/12/2026; bảng đặt nhanh hiển thị cùng thông tin và số tiền tạm tính 120.000 đồng. Màu trạng thái phân biệt giờ trống, đã đặt, khóa và ngoài giờ mở bán.

![Lịch sân và bảng đặt nhanh](images/chuong-5/hinh-5-06-lich-san.png)

**Hình 5.6. Màn hình chọn sân, khung giờ và xem giá tạm tính**

Bước xác nhận tổng hợp người đặt, sân, ngày giờ, số tiền và phương thức ví. Hình 5.7 thể hiện thông tin trước khi tạo lượt giữ chỗ; nút tiếp tục chỉ khả dụng khi người dùng đồng ý quy định đặt sân và chính sách hoàn tiền.

![Xác nhận thông tin lịch đặt sân](images/chuong-5/hinh-5-07-xac-nhan-dat-san.png)

**Hình 5.7. Màn hình kiểm tra thông tin trước khi giữ chỗ và thanh toán**

Giá và chỗ trống được kiểm tra lại tại máy chủ khi tạo booking. Lượt giữ chỗ có hạn thanh toán; quá hạn phải nhả chỗ và không được mở lại bằng yêu cầu thanh toán cũ. Khi xác nhận trả ví, hệ thống kiểm tra số dư, ghi giao dịch và cập nhật booking nhất quán. Người chơi chỉ truy cập hoặc hủy lịch thuộc quyền của mình theo chính sách hiện hành.

### 5.2.4. Theo dõi và tham gia giải đấu

Danh sách giải trình bày trạng thái, nội dung đơn/đôi, thời gian, địa điểm, trình độ, lệ phí và số đăng ký. Người chơi lọc theo điều kiện phù hợp rồi mở chi tiết để xem thể lệ và khả năng tham gia. Hình 5.8 minh họa các giải đang mở đăng ký và những lựa chọn tra cứu.

![Danh sách giải đấu chuyên nghiệp](images/chuong-5/hinh-5-08-giai-dau.png)

**Hình 5.8. Màn hình tìm kiếm và theo dõi giải đấu**

Trong trang chi tiết, thông tin, người tham gia, nhánh đấu và lịch thi đấu được tách thành các thẻ. Hình 5.9 thể hiện nhánh của giải có sáu người đăng ký: hai suất BYE vào bán kết, các trận còn lại được bố trí theo vòng và nhãn sân.

![Nhánh đấu loại trực tiếp](images/chuong-5/hinh-5-09-nhanh-dau.png)

**Hình 5.9. Màn hình nhánh đấu và các suất miễn vòng đầu**

Đăng ký phải đáp ứng hạn, suất, trình độ và số dư; giải đôi yêu cầu đội đủ hai người. Người tổ chức giải đấu (Tournament Organizer), gọi là ban tổ chức, có quyền bốc thăm, xếp lịch và nhập kết quả trong giải của mình. Máy chủ kiểm tra điểm set và điều kiện sửa kết quả trước khi chuyển người thắng; người theo dõi không có quyền điều hành giải.

### 5.2.5. Cộng đồng và tương tác bài viết

Bảng tin cộng đồng là nơi chia sẻ nội dung và thành tích, được tách khỏi khu vực tìm kèo. Hình 5.10 thể hiện khung đăng bài, bài viết cùng các lối tắt tới hồ sơ và những hoạt động liên quan. Nội dung danh sách được tải tiếp khi người dùng cuộn.

![Bảng tin cộng đồng SmashPro](images/chuong-5/hinh-5-10-cong-dong.png)

**Hình 5.10. Màn hình bảng tin cộng đồng**

Người dùng mở bình luận ngay dưới bài viết để theo dõi và trao đổi. Hình 5.11 minh họa cảm xúc, bình luận và khả năng xem phản hồi. Tác giả quản lý nội dung của mình; người khác không được sửa hoặc xóa bài của tác giả.

![Bình luận và phản hồi trên bài viết](images/chuong-5/hinh-5-11-binh-luan.png)

**Hình 5.11. Màn hình tương tác và xem bình luận bài viết**

Nội dung và tệp đính kèm được kiểm tra theo giới hạn đang áp dụng. Bài bị xóa hoặc ẩn không còn hiển thị trên bảng tin; quan hệ chặn được xét khi trả dữ liệu. Thay đổi cảm xúc được phản ánh trên giao diện và khôi phục trạng thái phù hợp nếu yêu cầu thất bại.

### 5.2.6. Nhắn tin cá nhân và nhóm

Không gian nhắn tin gồm danh sách hội thoại, bộ lọc và vùng nội dung. Khi chọn một hội thoại, người dùng xem lịch sử, tải tin cũ và soạn tin ở cùng màn hình. Hình 5.12 minh họa hội thoại nhóm với tên nhóm, số thành viên và các tin trao đổi.

![Hội thoại nhóm cầu lông](images/chuong-5/hinh-5-12-hoi-thoai-nhom.png)

**Hình 5.12. Màn hình nhắn tin nhóm**

Hội thoại cá nhân sử dụng cùng bố cục, có thông tin người nhận và trạng thái đọc. Hình 5.13 thể hiện cuộc trò chuyện cá nhân cùng các thao tác soạn tin và gửi media.

![Hội thoại cá nhân](images/chuong-5/hinh-5-13-hoi-thoai-ca-nhan.png)

**Hình 5.13. Màn hình nhắn tin cá nhân**

Quyền đọc, gửi và tải tệp được kiểm tra tại máy chủ. Khi người dùng rời nhóm liên kết kèo, quyền hội thoại cũ không tiếp tục cho phép truy cập. Tin nhắn được lưu trước khi cập nhật tới các kết nối hợp lệ; sau mất mạng, giao diện đồng bộ phần còn thiếu. Tệp không đúng định dạng hoặc vượt giới hạn bị từ chối mà không được xem là tin đã gửi thành công.

### 5.2.7. Đánh giá sau trận giao lưu

Sau khi trận giao lưu hoàn tất, người tham gia mở chức năng đánh giá từ trang trận hoặc trang quản lý kèo. Hình 5.14 minh họa hộp thoại chọn người cùng trận, hai thang điểm kỹ năng/thái độ từ 1 đến 5 và nhận xét tùy chọn tối đa 500 ký tự. Mỗi lần gửi tối đa ba người; có thể tiếp tục đánh giá những người còn lại ở lần sau.

![Hộp thoại đánh giá sau trận giao lưu với dữ liệu minh họa](images/chuong-5/hinh-5-14-danh-gia-sau-tran.png)

**Hình 5.14. Giao diện gửi đánh giá sau trận giao lưu với dữ liệu minh họa**

Giao diện yêu cầu đủ hai điểm cho người được chọn, khóa thao tác khi đang gửi và chỉ ghi nhận thành công sau phản hồi máy chủ. Khi lỗi, lựa chọn và nội dung nhập được giữ để sửa hoặc thử lại. Người đã được đánh giá chuyển sang vùng chỉ xem; gửi lại không tạo đánh giá trùng. Điểm phản hồi không tự thay đổi bậc trình độ.

Hình 5.15 thể hiện lịch sử đánh giá đã gửi, có điểm hai chiều, nhận xét và thông tin buổi chơi. Người chơi chỉ truy cập lịch sử đã gửi của mình; quyền xem tổng hợp hoặc chi tiết đánh giá nhận được kiểm tra tại máy chủ.

![Lịch sử đánh giá đã gửi với dữ liệu minh họa](images/chuong-5/hinh-5-15-lich-su-danh-gia.png)

**Hình 5.15. Giao diện lịch sử đánh giá đã gửi với dữ liệu minh họa**

Lịch sử tách khỏi thao tác gửi mới để người chơi tra cứu mà không cần mở lại từng trận. Không có thao tác sửa/xóa đánh giá đã gửi; trạng thái không có dữ liệu được phân biệt với lỗi tải. Máy chủ từ chối gửi đánh giá cho trận chưa hoàn tất, người ngoài trận, chính người gửi hoặc trận giải đấu.

### 5.2.8. Kiểm tra dữ liệu, phân quyền và xử lý trạng thái biên

Kiểm tra tại biểu mẫu hỗ trợ sửa lỗi sớm; kiểm tra ở API, dịch vụ và cơ sở dữ liệu bảo vệ nghiệp vụ khi bỏ qua giao diện. Mỗi thao tác phải đồng thời đáp ứng vai trò và quan hệ với tài nguyên. Lỗi được phản hồi bằng mã ứng dụng và nội dung có thể xử lý, không đưa stack trace hoặc chi tiết SQL ra giao diện.

Bảng 5.2 mô tả cách giao diện và máy chủ phối hợp xử lý trạng thái rỗng, lỗi và thiếu quyền.

**Bảng 5.2. Xử lý các trường hợp biên trên giao diện**

| Tình huống | Cách xử lý |
| --- | --- |
| Danh sách rỗng hoặc không khớp bộ lọc | Hiển thị thông báo phù hợp và cho đổi/xóa bộ lọc; phân biệt chưa có dữ liệu với không tìm được kết quả. |
| Dữ liệu đang tải | Hiển thị trạng thái tải, chưa cho thực hiện thao tác phụ thuộc dữ liệu chưa sẵn sàng. |
| Một phần dữ liệu không khả dụng | Giữ phần đã tải được và thể hiện riêng phần chưa khả dụng; trang hồ sơ vẫn hiển thị thông tin cơ bản khi thống kê chưa tải được. |
| Mất mạng hoặc yêu cầu không hoàn tất | Hiển thị lỗi và cho thử lại; không suy ra nghiệp vụ thành công từ thao tác gửi ở trình duyệt; truy vấn lại trạng thái giao dịch trước khi thực hiện tiếp. |
| Booking hết hạn | Cập nhật trạng thái, từ chối thanh toán lượt cũ và yêu cầu chọn lại lịch phù hợp. |
| Ví thiếu tiền | Thông báo khoản cần trả, cho phép nạp thêm; không xác nhận booking/đăng ký giải sai; phí kèo thanh toán lỗi vẫn giữ suất. |
| Dữ liệu thay đổi trong lúc thao tác | Kiểm tra phiên bản, giá và điều kiện hiện tại; yêu cầu tải lại khi dữ liệu không còn phù hợp. |
| Không đủ quyền hoặc phiên hết hiệu lực | Từ chối ở máy chủ; giao diện hiển thị không có quyền hoặc yêu cầu đăng nhập lại. |
| Gửi lại yêu cầu tiền | Đối chiếu khóa yêu cầu và trạng thái đã xử lý, không thu hoặc hoàn hai lần. |
| Media không hợp lệ | Từ chối tệp sai định dạng, vượt giới hạn hoặc không có quyền; giữ thông tin lỗi để người dùng chọn lại. |

Log vận hành ghi thời điểm, mức độ và ngữ cảnh lỗi để phục vụ chẩn đoán. Các thao tác xét duyệt, điều chỉnh tài chính và cấu hình lưu dấu vết người thực hiện, đối tượng và thay đổi. Việc ghi log và lịch sử giao dịch được tách khỏi thông báo hiển thị, giúp truy vết lỗi mà không công khai dữ liệu nhạy cảm.

## 5.3. Tổ chức mã nguồn và quy ước lập trình

### 5.3.1. Cấu trúc mã nguồn

Backend và frontend được tách riêng. Backend tổ chức theo lớp rồi chia theo năng lực nghiệp vụ; frontend nhóm mã theo chức năng, giữ route và provider ở cấp ứng dụng. Bảng 5.3 trình bày vai trò của các vùng mã chính.

**Bảng 5.3. Tổ chức mã nguồn SmashPro**

| Vị trí | Trách nhiệm |
| --- | --- |
| `backend/src/routes/`, `controllers/` | Định tuyến và chuyển đổi yêu cầu/phản hồi HTTP. |
| `backend/src/services/`, `repositories/` | Điều phối nghiệp vụ, giao dịch và truy cập dữ liệu theo từng nhóm chức năng. |
| `backend/src/contracts/`, `validation/` | Hợp đồng liên phân hệ và schema kiểm tra đầu vào. |
| `backend/src/db/schema/`, `db/migrations/` | Mô hình lưu trữ và các bước thay đổi cơ sở dữ liệu. |
| `backend/src/middleware/`, `errors/`, `shared/` | Xác thực, kiểm quyền, xử lý lỗi, cấu hình và tiện ích dùng chung. |
| `backend/src/jobs/`, `__tests__/` | Tác vụ nền và mã kiểm thử backend. |
| `frontend/src/app/`, `features/` | Router, provider và giao diện theo phân hệ. |
| `frontend/src/components/`, `shared/` | Thành phần giao diện, hook và tiện ích dùng chung. |
| `frontend/e2e/` | Kiểm thử luồng người dùng và trạng thái giao diện. |
| `.github/workflows/`, `scripts/server/` | Tự động hóa kiểm định, phát hành, sao lưu và khôi phục. |

Cấu trúc này giữ phần dùng chung ở đầu mối riêng và đặt điều phối theo nghiệp vụ; thay đổi một chức năng cần rà cả hợp đồng giữa các lớp thay vì chỉ sửa route.

### 5.3.2. Quy ước lập trình

Bảng 5.4 xác định quy ước phân chia trách nhiệm, đặt tên và bảo vệ dữ liệu khi lập trình.

**Bảng 5.4. Quy ước lập trình và quản lý dữ liệu**

| Nội dung | Quy ước áp dụng |
| --- | --- |
| Đặt tên | Biến và hàm dùng camelCase; component, class, type và interface dùng PascalCase; hằng số dùng UPPER_SNAKE_CASE. |
| React | Hook bắt đầu bằng `use`; tách xử lý API khỏi thành phần trình bày; tái sử dụng thành phần dùng chung. |
| Backend | Controller không chứa điều phối nghiệp vụ; service kiểm tra quyền, trạng thái và giao dịch; repository phụ trách truy vấn. |
| API | Tiền tố `/api/v1/`, đường dẫn theo tài nguyên; mã lỗi và hợp đồng phản hồi nhất quán. |
| Cơ sở dữ liệu | Định danh dùng snake_case; thay đổi qua migration; truy vấn có tham số và giữ ràng buộc toàn vẹn. |
| Giao dịch | Xác định rõ đơn vị nguyên tử; truyền ngữ cảnh giao dịch và tuân thủ thứ tự khóa của nghiệp vụ. |
| Cấu hình | Đọc biến môi trường qua đầu mối tập trung; kiểm tra kiểu và điều kiện trước khi chạy. |
| Kiểm thử | Tên ca mô tả hành vi và kết quả; dữ liệu kiểm thử được tách khỏi dữ liệu ứng dụng. |

Giới hạn quy ước về độ dài tệp và hàm lần lượt là 1.000 và 50 dòng. Đây là mục tiêu tổ chức mã; mức tuân thủ không được suy ra chỉ từ kết quả build hoặc lint. Các phần xử lý lớn được ưu tiên tách theo trách nhiệm khi bảo trì, đồng thời giữ nguyên hành vi đã kiểm chứng.

## 5.4. Phân tích tĩnh và quét secret

### 5.4.1. Phạm vi công cụ và kết quả

Đợt đo ngày 16/12/2026 thực hiện trên mã nguồn tại commit `2db39a2e`, sử dụng ESLint 9.39.5 kết hợp SonarJS 4.2.3 trên 935 tệp TypeScript/TSX, Oxlint 1.97.0, jscpd 4.0.5 và Gitleaks 8.24.2 cùng phiên bản với CI. SonarJS dùng bộ quy tắc recommended, có thông tin kiểu và ngưỡng độ phức tạp nhận thức 15; mức nghiêm trọng được ánh xạ theo metadata của quy tắc SonarJS, không suy ra từ nhãn error của ESLint. Phân tích SonarJS và jscpd không bao gồm dependency, đầu ra build, mã kiểm thử và migration; vẫn bao gồm seed, script và helper trong vùng mã nguồn. jscpd nhận đoạn trùng từ 5 dòng và 50 token, mở giới hạn kích thước để bao phủ cả tệp trên 1.000 dòng. Lint có kiểm tra mã test.

Script lint backend đã chạy đạt với Oxlint 1.97.0 và TypeScript 7.0.2. Script lint frontend dùng bản cài local Oxlint 1.82.0 và UI guard; phép đo JSON bổ sung bằng Oxlint 1.97.0 ghi nhận cùng 99 cảnh báo và không có lỗi, giúp giữ nhất quán khi so sánh với đợt đo trước.

Bảng 5.5 tổng hợp kết quả đo theo công cụ và ngưỡng chất lượng đã đặt ra.

**Bảng 5.5. Kết quả phân tích tĩnh và quét secret**

| Metric | Công cụ | Ngưỡng cam kết | Kết quả đợt đo |
| --- | --- | --- | --- |
| Số lỗi lint trên 1.000 dòng mã | Oxlint | 0 | 0 lỗi backend và frontend; chỉ số lỗi chuẩn hóa bằng 0. |
| Số issue Blocker/Critical | ESLint/SonarJS | 0 | 0 Blocker, 0 Critical. |
| Tỷ lệ dòng mã trùng lặp | jscpd | ≤3% | 2.847/107.309 dòng = 2,65%; có 246 đoạn trùng, tỷ lệ token trùng 2,21%. |
| Số secret thật được xác nhận | Gitleaks | 0 | 0; năm phát hiện trên tệp được theo dõi được phân loại là cảnh báo giả. |

Không có issue nghiêm trọng không đồng nghĩa toàn bộ mã không còn vấn đề. Bảng 5.6 trình bày các cảnh báo còn lại để xác định khối lượng cải thiện.

**Bảng 5.6. Phân bố issue và cảnh báo còn lại**

| Nhóm | Kết quả |
| --- | ---: |
| SonarJS Major | 444 |
| SonarJS Minor | 581 |
| Tổng issue SonarJS | 1.025 |
| Lỗi parser SonarJS | 0 |
| Cảnh báo Oxlint frontend | 99 |
| Cảnh báo Oxlint backend | 0 |

Các cảnh báo frontend tập trung vào cập nhật state trong effect, dependency của hook, tính thuần và tính bất biến. Ngưỡng độ phức tạp nhận thức trong cấu hình SonarJS là 15. Độ phức tạp nhận thức phản ánh khó khăn khi đọc luồng điều khiển và được sử dụng để ưu tiên rà soát các hàm phức tạp, tách biệt với kết quả kiểm thử hành vi [6].

Bộ kiểm tra giao diện đạt trên phạm vi 378 tệp UI; còn một stylesheet theo cấu trúc cũ. Các số liệu là kết quả của phạm vi đo xác định, không bao gồm kết luận cho hạ tầng máy chủ hoặc toàn bộ thư viện bên ngoài.

### 5.4.2. Quét secret và quản lý cấu hình

Ngày 16/12/2026, Gitleaks 8.24.2 quét rõ phạm vi lịch sử từ HEAD tại `2db39a2e`, gồm 271 commit, không có phát hiện; lượt kiểm tra cùng phạm vi không dùng tệp ignore cũng không có phát hiện. Quét bản xuất các tệp được Git theo dõi tại cùng commit có 5 cảnh báo: biến mẫu rỗng và tên biến kế tiếp trong tệp môi trường, mật khẩu giả trong kiểm thử giao diện, hai định danh cố định trong kiểm thử và định danh tài liệu Figma. Cả 5 được đối chiếu là cảnh báo giả; không có secret thật được xác nhận.

Cấu hình chạy được tách qua biến môi trường và có tệp mẫu phục vụ cài đặt. Mật khẩu, mã xác thực dịch vụ và khóa triển khai không được đưa vào mã nguồn. Kết quả quét trong repository không bao phủ tệp bị bỏ qua, dữ liệu trên máy chủ hoặc mọi nhánh từ xa; phạm vi này được giữ thống nhất khi diễn giải chỉ số không lộ secret.

## 5.5. Quy trình làm việc với Git

### 5.5.1. Tổ chức thay đổi và review

Nhóm sử dụng các nhánh chức năng hoặc sửa lỗi, tích hợp qua nhánh `develop` rồi đưa phiên bản phát hành lên `main`. Tên nhánh thể hiện công việc, chẳng hạn `feature/booking-availability` hoặc `fix/payment-idempotency`. Commit hướng đến một mục đích thống nhất; tiêu đề nêu thao tác và hành vi thay đổi, tránh trộn cập nhật nghiệp vụ với định dạng không liên quan.

Pull Request trình bày vấn đề, phạm vi, ảnh hưởng tới schema/cấu hình và kết quả kiểm chứng. Thay đổi kiến trúc chung, cơ sở dữ liệu và quy tắc nền tảng phải được thành viên còn lại review trước khi hợp nhất. CI kiểm tra yêu cầu tích hợp; review của con người xem xét tính đúng nghiệp vụ, quyền truy cập, giao dịch và khả năng bảo trì.

### 5.5.2. Kết quả theo dõi lịch sử

Tính đến ngày 16/12/2026, nhóm duy trì commit trong cả 13 tuần đã hoàn tất; tuần hiện tại ghi nhận thêm 27 commit. Kết quả thống kê Git và review được tổng hợp trong Bảng 5.7.

Review hợp lệ được tính khi một người khác tác giả gửi APPROVED, CHANGES_REQUESTED hoặc COMMENTED trước thời điểm merge. Yêu cầu review chưa có phản hồi, tự review và review sau merge không được tính. Kết quả đối chiếu thể hiện trong Bảng 5.7.

**Bảng 5.7. Kết quả theo dõi hoạt động Git và review**

| Chỉ số/phạm vi | Số lượng | Tỷ lệ |
| --- | --- | ---: |
| Tuần có commit trong cửa sổ 13 tuần hoàn tất | 13/13 tuần | 100% |
| Commit trong tuần đang diễn ra, 13/12–16/12/2026 tại thời điểm chốt | 27 commit | Không tính vào tỷ lệ tuần hoàn tất |
| PR đã merge có review hợp lệ, toàn repository | 6/71 PR | 8,45% |
| PR đã merge có review hợp lệ, nhánh đích main | 6/27 PR | 22,22% |

Sáu PR có review trước merge là #44, #59, #69, #72, #75 và #77. Đã kiểm tra review của toàn bộ 71 PR đã merge; PR #79 vào `develop` và #80 vào `main` làm tăng mẫu số nhưng không có review hợp lệ trước merge. PR #78 đã đóng mà không merge nên không tính. Nhánh báo cáo đã được gộp lịch sử khi xử lý cảnh báo Figma; khi đối chiếu phân công cần giữ liên kết PR và minh chứng công việc, không dùng số commit sau gộp để suy ra khối lượng đóng góp.

Hai tỷ lệ PR sử dụng hai phạm vi khác nhau, không thay thế lẫn nhau. Chúng cũng chưa tương đương tỷ lệ khối lượng thay đổi đi qua PR có review. Với kết quả hiện có, tiêu chí review chưa đạt ngưỡng mục tiêu 90%; cải thiện cần được thực hiện ở các thay đổi tiếp theo thay vì ghi nhận review bổ sung sau merge thành review lịch sử.

## 5.6. Sử dụng và kiểm soát LLM/Agentic AI

### 5.6.1. Công cụ và phạm vi sử dụng

Nhóm sử dụng ChatGPT, Gemini, Claude và Google Stitch để hỗ trợ các công việc phân tích, thiết kế, triển khai và kiểm thử. Figma phục vụ chỉnh sửa thiết kế giao diện. AI tạo đề xuất và bản nháp; sinh viên chịu trách nhiệm chọn phương án, kiểm tra nghiệp vụ, sửa lỗi và giải thích kết quả.

Bảng 5.8 phân định công việc AI hỗ trợ và phần sinh viên phải trực tiếp kiểm soát.

**Bảng 5.8. Phạm vi AI hỗ trợ và trách nhiệm kiểm soát**

| Công việc | Nội dung hỗ trợ | Trách nhiệm của sinh viên |
| --- | --- | --- |
| Phân tích yêu cầu | Tổng hợp chức năng, tác nhân và tình huống sử dụng. | Xác nhận phạm vi, ba vai trò và quyền theo tài nguyên; loại đề xuất không phù hợp. |
| Thiết kế | Đề xuất phân lớp, schema, API và giao diện. | Kiểm tra quan hệ, trạng thái, hợp đồng, ràng buộc dữ liệu và tính nhất quán giữa các phân hệ. |
| Lập trình | Sinh khung xử lý, truy vấn, thành phần giao diện và tích hợp. | Rà soát quyền, transaction, thứ tự khóa, phản hồi lỗi và hành vi thực tế. |
| Kiểm thử | Đề xuất dữ liệu, ca kiểm thử và tình huống lỗi. | Kiểm tra kết quả mong đợi, dữ liệu biên và tính độc lập; không coi test do AI tạo là đúng mặc định. |
| Triển khai và tài liệu | Đề xuất workflow, script và mô tả kỹ thuật. | Kiểm tra môi trường, sao lưu, migration, khôi phục và nội dung khớp triển khai. |

AI hỗ trợ nhiều giai đoạn nhưng không thay thế người xác nhận yêu cầu và kiểm chứng dữ liệu; quyền, giao dịch và thay đổi trạng thái là các điểm cần review trực tiếp.

### 5.6.2. Quy trình kiểm soát đầu ra

Đầu ra AI được xem xét theo yêu cầu và hành vi cần đạt. Các nội dung trọng tâm gồm quyền truy cập, kiểm tra đầu vào, trạng thái biên, dữ liệu đồng thời và xử lý lặp. Đề xuất thay đổi thư viện hoặc API phải được đối chiếu với tài liệu chính thức đúng phiên bản; việc đưa mã, tài sản hoặc dependency vào sản phẩm phải xét nguồn và giấy phép.

Prompt không được chứa secret, cookie phiên, thông tin xác thực hoặc dữ liệu cá nhân thật; ví dụ phục vụ phân tích cần dùng dữ liệu tổng hợp hoặc đã ẩn danh. Khi lưu kết quả, nhật ký cần phân biệt phần AI đề xuất, phần sinh viên sửa và bằng chứng kiểm thử. Lịch sử commit cung cấp điểm đối chiếu của thay đổi, không tự xác định tác giả từng dòng mã.

### 5.6.3. Các lỗi được phát hiện trong phần việc có AI hỗ trợ

Bảng 5.9 trình bày bảy trường hợp có phân tích kỹ thuật và commit chứa cách xử lý. Đây là các lỗi ghi nhận trong phần việc có AI hỗ trợ; nguồn gốc trực tiếp của từng lỗi không được suy ra chỉ từ commit. Một số sửa lỗi nằm cùng commit triển khai chức năng.

**Bảng 5.9. Các lỗi được phát hiện, nguyên nhân và cách xử lý**

| STT | Lỗi và cách kiểm tra | Nguyên nhân kỹ thuật | Cách xử lý | Commit |
| --- | --- | --- | --- | --- |
| 1 | Giữ chỗ hết hạn vẫn chặn khung giờ; kiểm tra ca đặt lại cùng sân/giờ. | Trạng thái vẫn là PENDING_PAYMENT nên còn nằm trong ràng buộc loại trừ. | Chuyển lượt giữ quá hạn sang hết hiệu lực trong đường ghi trước khi tạo booking mới. | `6fa98cf6` |
| 2 | Giữ chỗ quá hạn vẫn chiếm hạn mức booking hoạt động; kiểm tra tạo lịch khi còn bản ghi cũ. | Đếm theo trạng thái mà chưa thống nhất điều kiện thời hạn; đọc và ghi rời rạc có thể vượt hạn khi đồng thời. | Loại giữ chỗ quá hạn khỏi hạn mức và khóa người đặt trong giao dịch. | `6fa98cf6` |
| 3 | Booking hủy luôn hiển thị refundStatus là NONE; đối chiếu trạng thái sau hủy booking đã trả. | Dữ liệu trả về không ánh xạ trạng thái payment/refund. | Dựng trạng thái hoàn từ dữ liệu thanh toán khi tạo kết quả lịch đặt. | `6fa98cf6` |
| 4 | Ngày không tồn tại gây lỗi 500; kiểm tra truy vấn lịch bằng ngày sai. | Chấp nhận chuỗi đúng định dạng nhưng chưa kiểm tra giá trị ngày thực. | Kiểm tra ngày trước truy vấn và trả lỗi yêu cầu 400. | `6fa98cf6` |
| 5 | Tìm sân phát sinh truy vấn N+1; rà luồng tính giá và khoảng chiếm chỗ. | Tải dữ liệu riêng cho từng sân trong danh sách. | Truy vấn theo tập ID, nhóm bằng Map rồi tính khả dụng. | `6fa98cf6` |
| 6 | OTP còn hạn bị dọn hoặc giới hạn gửi tính sai trên máy UTC+7; kiểm tra cleanup và thời hạn mã. | Tham số Date được serialize theo múi giờ máy chủ, không thống nhất quy ước UTC của timestamp. | Chuẩn hóa tham số ngày UTC và cách truyền thời điểm ở repository. | `60879aa1` |
| 7 | Gửi lại OTP không gia hạn đúng; kiểm tra gửi lại khi mã hết hạn nhưng phiên đăng ký còn hiệu lực. | Dùng lại hạn cũ và chưa tách hạn mã với hạn phiên đăng ký. | Tính lại hạn mã trong giới hạn phiên; phiên hết hạn trả trạng thái kết thúc tương ứng. | `60879aa1` |

Các trường hợp cho thấy lỗi tập trung ở thời hạn, đồng thời và ánh xạ dữ liệu. Commit là điểm đối chiếu cách xử lý, còn kết quả kiểm thử mới xác nhận hành vi sau sửa.


## 5.7. Tài liệu kỹ thuật và nợ kỹ thuật

### 5.7.1. Tài liệu bàn giao

Tài liệu bàn giao phục vụ cài đặt, sử dụng, bảo trì và vận hành ứng dụng. Nội dung được tổ chức theo mục đích ở Bảng 5.10.

**Bảng 5.10. Thành phần tài liệu kỹ thuật bàn giao**

| Thành phần | Nội dung |
| --- | --- |
| README và hướng dẫn cài đặt | Tổng quan sản phẩm, cấu trúc, điều kiện môi trường, cài thư viện, cấu hình, migration và chạy ứng dụng. |
| Đặc tả yêu cầu và thiết kế | Tác nhân, quy tắc, ca sử dụng, tiêu chí chấp nhận, sơ đồ, dữ liệu, API và các quyết định thiết kế. |
| Hướng dẫn sử dụng/demo | Tài khoản theo vai trò, trình tự thực hiện và kết quả mong đợi của các luồng chính. |
| Hồ sơ kiểm thử | Kế hoạch, danh mục ca, truy vết yêu cầu, kết quả chạy, coverage và quản lý defect. |
| Hướng dẫn vận hành | Nginx/HTTPS, môi trường Node.js và PostgreSQL, media, CI/CD, sao lưu, migration, release và rollback. |
| Hồ sơ quá trình phát triển | Phân công, tiến độ, nhật ký AI và phản hồi người dùng trước–sau cải tiến. |

Môi trường phát triển chạy frontend và backend bằng Node.js, PostgreSQL bằng Docker Compose; chức năng video cần FFmpeg/ffprobe. Hướng dẫn vận hành phân biệt cấu hình mới với nâng cấp môi trường có dữ liệu, giữ dữ liệu lưu bền và yêu cầu sao lưu trước migration.

### 5.7.2. Nợ kỹ thuật và hướng xử lý

Bảng 5.11 sắp xếp nợ kỹ thuật theo tác động, mức ưu tiên và điều kiện hoàn tất.

**Bảng 5.11. Nợ kỹ thuật và kế hoạch xử lý**

| Nội dung | Tác động | Ưu tiên | Kế hoạch và điều kiện hoàn tất |
| --- | --- | --- | --- |
| Tỷ lệ PR có review thấp, chưa xác định được tỷ lệ theo khối lượng thay đổi | Giảm khả năng chứng minh kiểm soát chéo trước tích hợp. | Cao | Thống nhất đơn vị thay đổi, truy vết PR/review; thực hiện review trước merge cho thay đổi mới và thống kê đúng phạm vi. |
| 99 cảnh báo frontend; 444 Major và 581 Minor SonarJS | Tăng chi phí đọc, sửa và nguy cơ hồi quy ở các vùng phức tạp. | Trung bình | Ưu tiên effect, dependency, tính thuần và bất biến; xử lý theo phân hệ, chạy hồi quy, không tắt rule hàng loạt. |
| Còn stylesheet cũ và chunk frontend lớn | Khó bảo trì giao diện và có thể tăng tải ban đầu. | Trung bình | Rà nơi sử dụng, loại phần đã thay thế; đo bundle và đánh giá chia chunk/lazy loading với so sánh trước–sau. |
| Quy ước lint và script thực thi chưa hoàn toàn thống nhất | Người tiếp nhận có thể chạy sai kiểm tra hoặc hiểu sai điều kiện đạt. | Cao | Đồng bộ hướng dẫn với script hiện hành, kiểm tra lại lệnh từ môi trường cài mới. |
| Một số commit message chưa cụ thể | Khó xác định hành vi đã thay đổi khi truy vết. | Trung bình | Áp dụng tiêu đề rõ phân hệ và hành động cho thay đổi tiếp theo; giữ nguyên lịch sử đã công bố. |
| Nhật ký AI chưa đầy đủ tới từng phiên và phần mã | Chưa xác định trọn vẹn chuỗi đề xuất, review và sửa lỗi. | Cao | Gắn phiên, phạm vi mã, người review và kết quả kiểm chứng; giữ riêng bằng chứng nguồn gốc với commit triển khai. |

Ưu tiên xử lý chênh lệch phạm vi và kiểm soát thay đổi trước, sau đó giảm cảnh báo theo từng phân hệ. Điều kiện hoàn tất phải có bằng chứng hành vi và kết quả kiểm tra tương ứng.

