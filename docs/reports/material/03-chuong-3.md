# CHƯƠNG 3. PHÂN TÍCH NGHIỆP VỤ VÀ ĐẶC TẢ YÊU CẦU

Các thuật ngữ sử dụng trong chương: mã xác thực dùng một lần (One-Time Password – OTP); mã số định danh cá nhân (Personal Identification Number – PIN); giao diện lập trình ứng dụng (Application Programming Interface – API); tích hợp liên tục (Continuous Integration – CI).


## 3.1. Mô hình quy trình nghiệp vụ

### 3.1.1. Tác nhân tham gia hệ thống

SmashPro phục vụ ba vai trò tài khoản: người chơi (Player), chủ sân (Court Owner) và quản trị viên (Admin). Người chơi tạo kèo được quyền quản lý kèo của mình; người tạo giải giữ quyền Người tổ chức giải đấu (Tournament Organizer) trong phạm vi giải đó. Các quyền này phụ thuộc quan hệ với tài nguyên, không hình thành vai trò tài khoản riêng.

Người chơi sử dụng hồ sơ, cộng đồng, tìm kèo, đặt sân, ví, nhắn tin và giải đấu. Chủ sân quản lý cơ sở, sân, giá, lịch và doanh thu. Quản trị viên quản lý tài khoản, xét duyệt cơ sở, xử lý vi phạm, cấu hình và tài chính toàn hệ thống. Khách chưa đăng nhập được truy cập các chức năng công khai, đăng ký tài khoản và gửi đề nghị hợp tác. Dịch vụ thanh toán và email tham gia với vai trò hệ thống bên ngoài để thông báo giao dịch nạp ví và gửi mã xác minh.

### 3.1.2. Quy trình hiện tại

Trong quy trình tìm người chơi qua Facebook hoặc Zalo, chủ kèo đăng thông tin và nhận đăng ký bằng bình luận hoặc tin nhắn. Danh sách tham gia, trình độ, số chỗ và phí được tổng hợp qua trao đổi. Việc đặt sân tiếp tục được thực hiện bằng liên hệ riêng với chủ sân. Khi lịch hoặc thành viên thay đổi, người tổ chức phải cập nhật lại cho các bên.

Hoạt động tổ chức giải cũng có thể phân tán giữa biểu mẫu đăng ký, danh sách theo dõi lệ phí, sơ đồ thi đấu và nhóm trao đổi. Việc đối chiếu nhiều nơi làm tăng khối lượng cập nhật và nguy cơ thông tin không thống nhất. Các sơ đồ quy trình dưới đây biểu diễn luồng nghiệp vụ; chúng không phải sơ đồ use case UML. UML cung cấp cơ sở phân biệt tác nhân, tương tác và hành vi hệ thống [12]. Hình 3.1 mô tả quy trình tổng quát trước khi các nghiệp vụ được kết nối trên cùng nền tảng.

```mermaid
flowchart TD
    A([Bắt đầu]) --> B[Chủ kèo đăng bài hoặc nhắn nhóm]
    B --> C[Người chơi hỏi lịch, trình độ và phí]
    C --> D[Chủ kèo tổng hợp danh sách thủ công]
    D --> E[Liên hệ chủ sân để hỏi giờ trống và giá]
    E --> F{Có khung giờ phù hợp?}
    F -- Không --> G[Đổi sân hoặc trao đổi lại lịch]
    G --> E
    F -- Có --> H[Xác nhận lịch và thỏa thuận thanh toán]
    H --> I[Thông báo lại cho người tham gia]
    I --> J{Có thay đổi?}
    J -- Có --> K[Đối chiếu lại danh sách, lịch và tiền]
    K --> I
    J -- Không --> L[Tham gia buổi chơi]
    L --> M([Kết thúc])
```

**Hình 3.1. Quy trình tìm người và đặt sân hiện tại**

Điểm nghẽn nằm ở các vòng đối chiếu thủ công khi lịch hoặc thành viên thay đổi. Quy trình đề xuất cần lưu trạng thái chung để các bên tra cứu cùng một kết quả.

### 3.1.3. Quy trình đặt sân đề xuất

Người chơi tìm sân theo khu vực, xem thông tin cơ sở, giá và lịch trống. Sau khi chọn khung giờ, hệ thống kiểm tra điều kiện đặt và tạo lượt giữ chỗ. Người chơi chủ động thanh toán bằng ví; thanh toán hợp lệ chuyển lịch sang đã xác nhận mà không cần chủ sân duyệt. Hệ thống tự giải phóng chỗ chưa thanh toán quá hạn và cập nhật trạng thái theo thời gian. Luồng chính và các trường hợp không đủ điều kiện được thể hiện ở Hình 3.2.

```mermaid
flowchart TD
    A([Bắt đầu]) --> B[Người chơi chọn sân, ngày và giờ]
    B --> C[Hệ thống kiểm tra lịch trống, giá và giới hạn đặt]
    C --> D{Đủ điều kiện?}
    D -- Không --> E[Thông báo xung đột hoặc dữ liệu không hợp lệ]
    E --> B
    D -- Có --> F[Hệ thống giữ chỗ và ghi giá tại thời điểm đặt]
    F --> G{Người chơi xác nhận thanh toán trong hạn?}
    G -- Không --> H[Hủy hoặc hết hạn: giải phóng chỗ]
    G -- Có --> I{Ví đủ số dư?}
    I -- Không --> J[Thông báo thiếu tiền, cho phép nạp ví]
    J --> G
    I -- Có --> K[Hệ thống trừ ví và xác nhận lịch trong cùng giao dịch]
    K --> L{Hủy hợp lệ trước giờ chơi?}
    L -- Có --> M[Hệ thống hủy lịch và xử lý hoàn tiền]
    L -- Không --> N[Hệ thống cập nhật đang diễn ra, hoàn tất theo lịch]
    H --> O([Kết thúc])
    M --> O
    N --> O
```

**Hình 3.2. Quy trình đặt sân trên SmashPro**

Chủ sân có thể tạo lịch hộ khách có tài khoản hoặc khách vãng lai. Với khách có tài khoản, người nhận lịch thanh toán trong thời gian giữ chỗ. Lịch khách vãng lai được xác nhận theo luồng riêng, không tạo giao dịch thu hoặc hoàn qua ví của người chơi.

### 3.1.4. Quy trình tuyển người và tổ chức buổi chơi

Chủ kèo nhập thời gian, khu vực, khoảng trình độ, số người cần tuyển và cách tính phí. Người chơi gửi yêu cầu hoặc nhận lời mời; hệ thống kiểm tra điều kiện trước khi ghi nhận suất. Chủ kèo chủ động chốt danh sách, kể cả khi chưa đủ số người dự kiến hoặc chưa có chi tiết sân.

Việc tham gia và thanh toán được tách riêng. Chấp nhận lời mời, duyệt thành viên hoặc chốt danh sách không tự trừ ví. Sau buổi chơi, chủ quyết toán nếu áp dụng chia chi phí thực tế, xử lý khoản thừa hoặc thiếu và chủ động nhận phần tiền ví đủ điều kiện. Hình 3.3 thể hiện các bước được hệ thống hỗ trợ và tự động hóa.

```mermaid
flowchart TD
    A([Bắt đầu]) --> B[Chủ tạo và công bố bài tuyển người]
    B --> C[Người chơi xin tham gia hoặc nhận lời mời]
    C --> D[Hệ thống kiểm tra suất, trình độ, lịch và quan hệ chặn]
    D --> E{Hợp lệ và được chấp nhận?}
    E -- Không --> F[Thông báo kết quả, không giữ suất]
    E -- Có --> G[Hệ thống ghi nhận thành viên và giữ suất]
    G --> H[Chủ chủ động chốt danh sách]
    H --> I[Hệ thống tạo buổi chơi, không tự thu tiền]
    I --> J{Hình thức trả phí?}
    J -- Ví --> K[Thành viên xác nhận trả phần phí của mình]
    K --> L{Thanh toán thành công?}
    L -- Không --> M[Giữ suất, thông báo lỗi để người chơi xử lý]
    M --> K
    L -- Có --> N[Hệ thống ghi nhận tiền ví giữ tại sàn]
    J -- Trực tiếp --> O[Chủ ghi nhận khoản đã thu ngoài]
    N --> P[Buổi chơi diễn ra và kết thúc]
    O --> P
    P --> Q[Chủ quyết toán nếu chia chi phí thực tế]
    Q --> R[Hoàn phần thừa đúng nguồn, người chơi chủ động trả phần thiếu]
    R --> S[Chủ xác nhận nhận phần tiền ví đủ điều kiện]
    S --> T([Kết thúc])
```

**Hình 3.3. Quy trình tuyển người, thu phí và hoàn tất buổi chơi**

Trước giờ bắt đầu, chủ có thể mở tuyển bù mà vẫn giữ buổi chơi và các thành viên đã nhận. Người rút hoặc bị loại mất quyền nhóm chat liên kết; lịch sử trao đổi và tài chính vẫn được lưu. Lịch đặt sân gắn với kèo là thông tin tùy chọn; hủy lịch đặt sân không tự động hủy buổi chơi.

### 3.1.5. Quy trình tổ chức giải đấu

Người chơi tạo giải chuyên nghiệp đơn hoặc đôi, thiết lập khoảng trình độ, lệ phí, thời gian và số sân ảo. Người tham dự đáp ứng điều kiện được đăng ký và trả lệ phí bằng ví. Sau khi đóng đăng ký, ban tổ chức xếp hạt giống, bốc thăm và sinh lịch, sau đó điều hành trận đấu và nhập kết quả.

Hệ thống kiểm tra điểm set, chuyển người thắng sang vòng tiếp theo và công bố thông tin cho người theo dõi. Khi giải hoàn tất, hệ thống ghi thành tích, cập nhật điểm phong độ và chuyển lệ phí đủ điều kiện cho ban tổ chức đúng một lần. Quy trình được thể hiện ở Hình 3.4.

```mermaid
flowchart TD
    A([Bắt đầu]) --> B[Ban tổ chức tạo giải và mở đăng ký]
    B --> C[Người chơi hoặc đội đôi gửi đăng ký]
    C --> D[Hệ thống kiểm tra trình độ, suất và số dư]
    D --> E{Đủ điều kiện?}
    E -- Không --> F[Từ chối đăng ký, không thu tiền]
    E -- Có --> G[Thu lệ phí, xác nhận đăng ký]
    G --> H[Đóng đăng ký]
    H --> I{Có ít nhất hai đăng ký?}
    I -- Không --> J[Hủy giải và hoàn lệ phí]
    I -- Có --> K[Xếp hạt giống, bốc thăm và sinh lịch sân ảo]
    K --> L[Ban tổ chức bắt đầu trận và nhập kết quả]
    L --> M[Hệ thống kiểm tra điểm và chuyển người thắng]
    M --> N{Đã có người thắng chung kết?}
    N -- Không --> L
    N -- Có --> O[Ban tổ chức xác nhận hoàn tất giải]
    O --> P[Hệ thống ghi thành tích, cập nhật phong độ và chuyển lệ phí]
    P --> Q([Kết thúc])
    J --> Q
```

**Hình 3.4. Quy trình tổ chức giải chuyên nghiệp**

Người đăng ký được rút và hoàn lệ phí trong thời hạn cho phép. Sau khi đóng đăng ký, người vắng mặt được xử lý bằng kết quả bỏ cuộc theo quy định, không tự rút để nhận hoàn tiền. Nhãn sân trong giải phục vụ lập lịch, không tạo booking sân thật.

## 3.2. Quy tắc nghiệp vụ

Các quy tắc trong Bảng 3.1 xác định điều kiện xử lý về quyền, lịch, thành viên và tiền. Những quy tắc này phải được bảo đảm cả khi nhiều người thao tác đồng thời.

**Bảng 3.1. Quy tắc nghiệp vụ chính**

| Mã | Quy tắc |
| --- | --- |
| BR-BK-01 | Lịch đặt sân được xác nhận theo thanh toán hợp lệ; không có bước chủ sân duyệt từng booking. |
| BR-BK-02 | Hai lịch còn hiệu lực trên cùng sân không được chồng thời gian; hai khoảng chạm biên được phép liền nhau. |
| BR-BK-04 | Giá được tính theo các khoảng giá bao phủ giờ đặt và lưu tại thời điểm tạo; thay bảng giá không đổi giá của lịch đã tạo. |
| BR-BK-05 | Lượt giữ chỗ chưa thanh toán hết hạn sau 10 phút theo cấu hình mặc định và phải giải phóng khung giờ. |
| BR-BK-06 | Hủy booking phải đúng quyền, công tắc và hạn cho phép; mặc định trước giờ bắt đầu. Booking đã trả ví được hoàn 100% khi đủ điều kiện; khách vãng lai không phát sinh hoàn ví. |
| BR-WL-01 | Mỗi người dùng có tối đa một ví; số dư không âm, số dư khả dụng bằng số dư trừ các khoản đang giữ. |
| BR-WL-02 | Sổ giao dịch chỉ ghi thêm, lưu loại giao dịch, số tiền và số dư sau thay đổi để đối soát. |
| BR-WL-03 | Một yêu cầu tài chính không được ghi nhận hai lần khi gửi lại; một thông báo giao dịch nạp tiền cũng chỉ cộng ví một lần. |
| BR-WL-05 | Rút tiền yêu cầu xác minh PIN và giữ trước số tiền; từ chối hoặc thất bại phải giải phóng khoản giữ theo quy định. |
| BR-MM-01 | Số cần tuyển không gồm chủ kèo; yêu cầu đang chờ không giữ suất, thành viên được nhận giữ một suất; không nhận vượt số tuyển. |
| BR-MM-02 | Chủ kèo chốt thủ công trước giờ bắt đầu; không bắt buộc đủ người hoặc có sân; chốt không thu tiền. |
| BR-MM-03 | Trước giờ bắt đầu, người chưa từng trả phí được tự rút; người đã từng trả không tự rút. Chủ loại người đã trả phải hoàn đủ theo nguồn thu. |
| BR-MM-04 | Rút hoặc loại thành viên đồng thời gỡ quyền nhóm chat của kèo, giữ nguyên lịch sử tin nhắn. |
| BR-MM-05 | Thông tin sân là tùy chọn; booking và phí tham gia là hai nghiệp vụ riêng; hủy booking không tự hủy kèo. |
| BR-MM-06 | Không nhận người có lịch cam kết xung đột; quan hệ chặn hai chiều không cho phép xin tham gia hoặc mời giữa hai người. |
| BR-MM-08 | Chia chi phí theo đồng nguyên; chủ chịu phần dư. Với 100.000 đồng chia ba người, hai người trả 33.333 đồng, chủ chịu 33.334 đồng. |
| BR-MM-09 | Không tự trừ ví khi nhận lời, duyệt, chốt hoặc đến giờ. Thành viên chủ động trả phí của mình; thiếu số dư không làm mất suất. |
| BR-MM-10 | Khoản hoàn gắn với khoản thu gốc và đúng nguồn: tiền ví hoàn ví, tiền thu ngoài hoàn trực tiếp. |
| BR-MM-11 | Chủ chỉ nhận phần tiền ví đủ điều kiện sau giờ kết thúc, khi buổi không hủy và đã quyết toán nếu chia thực tế; không nhận phần phải hoàn hoặc đã nhận. |
| BR-MM-12 | Tuyển bù giữ nguyên buổi và thành viên đã nhận; rút hoặc loại không tự mở tuyển; đến giờ không tự thu phí. |
| BR-TR-01 | Giải chuyên nghiệp theo thể thức loại trực tiếp, hỗ trợ đơn và đôi; người tạo giải có quyền ban tổ chức trong giải của mình. |
| BR-TR-04 | Thu lệ phí khi xác nhận đăng ký, giữ ở sàn đến khi hoàn tất; rút hợp lệ, bị loại hoặc giải hủy được hoàn 100%; chuyển lệ phí cho ban tổ chức đúng một lần. |
| BR-TR-05 | Kiểm tra khoảng trình độ khi đăng ký, lập đội hoặc nhận lời mời đồng đội; một người không có hai đăng ký được xác nhận trong cùng giải. |
| BR-TR-07 | Mỗi trận thắng hai trong tối đa ba set; set thắng ở 21 điểm, cách hai điểm, tối đa 30 điểm. |
| BR-TR-08 | Sau bốc thăm không bốc lại hoặc đổi hạt giống; không dời trận đã bắt đầu. Chỉnh lịch tay gây xung đột phải hiển thị cảnh báo. |
| BR-TR-09 | Chỉ sửa kết quả khi trận tiếp theo chưa bắt đầu; sau khi giải hoàn tất, thời hạn sửa là 48 giờ và không làm thay đổi giao dịch tiền. |
| BR-SK-05 | Khảo sát trình độ thực hiện một lần, kết quả gắn với phiên bản câu hỏi và tham số tại thời điểm đăng ký. |
| BR-SK-06 | Điểm phong độ trong khoảng 0–100, điều chỉnh qua kết quả giải chuyên nghiệp; kết quả giao lưu không làm thay đổi bậc trình độ. |
| BR-SC-01 | Bài chia sẻ tối đa 2.000 ký tự, mặc định tối đa 10 bài/người/ngày; bảng tin cộng đồng tách khỏi khu vực tìm kèo. |
| BR-RT-01 | Chỉ Người chơi tham gia cùng trận giao lưu đã hoàn tất được gửi đánh giá; không tự đánh giá, không đánh giá người ngoài trận hoặc trận giải đấu. |
| BR-RT-02 | Điểm kỹ năng và thái độ là số nguyên 1–5; nhận xét tùy chọn tối đa 500 ký tự; mỗi lần gửi 1–3 người khác nhau. |
| BR-RT-03 | Mỗi bộ trận–người gửi–người nhận chỉ ghi một đánh giá; gửi lại không tạo bản ghi hoặc thông báo thứ hai. Đánh giá đã gửi không được sửa/xóa. |
| BR-RT-04 | Đánh giá giao lưu không tự thay đổi bậc trình độ. Người chơi xem lịch sử đã gửi của mình; chi tiết đánh giá nhận thuộc quyền quản trị. Tổng hợp cho Người chơi khác đã đăng nhập ẩn điểm khi chưa đủ 3 đánh giá; chủ hồ sơ và Admin được xem đầy đủ. Khách và Chủ sân không có quyền truy cập API tổng hợp này. |
| BR-MS-02 | Mỗi cặp người chơi có một hội thoại riêng; chỉ thành viên có quyền mới được đọc, gửi và tải tệp trong hội thoại. |

Các quy tắc về lịch, suất và tiền cần được kiểm tra lại trong đường ghi có giao dịch; kiểm tra trên giao diện chỉ hỗ trợ người sử dụng và không bảo vệ được thao tác đồng thời.

## 3.3. Yêu cầu chức năng

Yêu cầu được mô tả theo nhu cầu của tác nhân và kết quả có thể kiểm chứng. Bảng 3.2 trình bày các nhóm chức năng chính; mã UC gắn với từng nghiệp vụ giúp truy vết sang các ca kiểm thử tại Chương 6. Tiêu chí chấp nhận (Acceptance Criteria – AC) bao gồm điều kiện thực hiện, kết quả mong đợi và trường hợp bị từ chối; cách đặc tả gắn yêu cầu với kiểm chứng dựa trên cơ sở kỹ nghệ yêu cầu [19]. Bảng 3.2 gán mã AC-C3-01–AC-C3-40 cho 40 nhóm điều kiện chấp nhận hiện hành, đồng thời giữ các mã đối chiếu đã dùng ở Chương 6. Một nhóm chỉ được chấp nhận khi thỏa toàn bộ điều kiện trong ô tương ứng; có thể cần nhiều ca kiểm thử để kiểm chứng một nhóm. Bảng ánh xạ được trình bày tại Phụ lục F.

**Bảng 3.2. Yêu cầu chức năng và tiêu chí chấp nhận**

| Mã | Nhu cầu người dùng | Mã AC hiện hành; mã đối chiếu | Tiêu chí chấp nhận hiện hành |
| --- | --- | --- | --- |
| UC-AUTH-01 | Là khách, tôi muốn đăng ký tài khoản để sử dụng nền tảng. | `AC-C3-01`; `AUTH-AC-01`, `AUTH-AC-02`, `AC-SRC-087`, `AC-SRC-091` | Khi thông tin, khảo sát và OTP hợp lệ, tài khoản được tạo; email đã dùng hoặc OTP không hợp lệ bị từ chối. Đăng ký không yêu cầu PIN rút tiền. |
| UC-AUTH-02 | Là người dùng, tôi muốn đăng nhập để truy cập chức năng đúng vai trò. | `AC-C3-02`; `AC-SRC-096`, `AUTH-AC-03` | Đúng thông tin và tài khoản hoạt động thì cho đăng nhập; sai thông tin trả thông báo chung; sai liên tiếp 5 lần khóa đăng nhập 15 phút. |
| UC-AUTH-03–06 | Là người dùng, tôi muốn quản lý phiên, mật khẩu và PIN để bảo vệ tài khoản. | `AC-C3-03`; `AC-SRC-107`, `AC-SRC-109`, `AC-SRC-110`, `AC-SRC-113`, `AC-SRC-114` | Đăng xuất làm phiên mất hiệu lực; đổi/đặt lại mật khẩu tuân thủ xác minh tương ứng; PIN sai bị từ chối khi rút tiền; PIN không được hiển thị dưới dạng rõ. |
| UC-PRF-01 | Là người chơi mới, tôi muốn nhận bậc trình độ ban đầu để tìm buổi chơi phù hợp. | `AC-C3-04`; `PRF-AC-03`, `PRF-AC-04` | Hoàn thành 16 câu thì tính điểm theo sáu nhóm tiêu chí và quy tắc giới hạn, trả một trong bảy bậc tạm thời; lưu phiên bản khảo sát và không cho làm lại. Chi tiết thuật toán được trình bày tại mục 4.4.6. |
| UC-PRF-02–04 | Là người chơi, tôi muốn quản lý hồ sơ và xem hồ sơ người khác để kết nối. | `AC-C3-05`; `AC-SRC-142`, `AC-SRC-143`, `AC-SRC-145`, `PRF-AC-01`, `PRF-AC-02` | Chỉ chủ hồ sơ được sửa thông tin cá nhân; người khác xem tên, ảnh, bậc và thành tích công khai, không xem email, số điện thoại hoặc điểm phong độ chi tiết. |
| UC-SOC-01–02 | Là người chơi, tôi muốn đăng và quản lý bài chia sẻ của mình. | `AC-C3-06`; `AC-SRC-150`, `AC-SRC-152`, `AC-SRC-154` | Bài hợp lệ được xuất bản và hỗ trợ ảnh hoặc video; người khác không được sửa/xóa; bài đã xóa không xuất hiện trên bảng tin. |
| UC-SOC-03–04 | Là người chơi, tôi muốn bày tỏ cảm xúc và thảo luận trên bài viết. | `AC-C3-07`; `SOC-AC-01` | Mỗi người có tối đa một cảm xúc trên một bài; đổi loại thay cảm xúc cũ, gỡ loại bỏ cảm xúc; bình luận và trả lời được ghi nhận, phân trang và kiểm tra quyền xóa. |
| UC-SOC-05–06 | Là người chơi, tôi muốn xem bảng tin, tìm lại bài của mình và chia sẻ thành tích. | `AC-C3-08`; `SOC-AC-01`, `TRN-AC-12` | Không hiển thị nội dung bị xóa/ẩn hoặc bị loại do chặn; lọc được bài của tác giả; chỉ người có quyền chia sẻ kết quả giải đã hoàn tất, mỗi người một bài kết quả cho mỗi giải. |
| UC-MM-01–02 | Là chủ kèo, tôi muốn đăng buổi chơi; là người chơi, tôi muốn tìm kèo phù hợp. | `AC-C3-09`; `SOC-AC-01` | Bài có thời gian, khu vực, khoảng trình độ, số tuyển dương và cách tính phí; sân chi tiết tùy chọn. Bộ lọc trả đúng điều kiện; số trống không tính chủ hoặc yêu cầu đang chờ. |
| UC-MM-03–05 | Là người chơi, tôi muốn xin tham gia hoặc nhận lời mời; là chủ kèo, tôi muốn chọn thành viên. | `AC-C3-10`; `MM-AC-01`, `MM-AC-02` | Chấp nhận chỉ thành công khi còn suất, đúng trình độ, không xung đột lịch và không có quan hệ chặn; yêu cầu đang chờ có thể hủy và không giữ suất. |
| UC-MM-06 | Là chủ kèo, tôi muốn chủ động chốt danh sách để tổ chức buổi chơi. | `AC-C3-11`; `MM-AC-03` | Trước giờ bắt đầu, chủ chốt được dù chưa đủ người hoặc chưa có sân; tạo buổi chơi và danh sách, không tự trừ ví. Người khác không có quyền chốt. |
| UC-MM-07, UC-MM-10 | Là chủ kèo, tôi muốn quản lý thành viên và nhóm trao đổi. | `AC-C3-12`; `MM-AC-04`, `MM-AC-06` | Người chưa trả được tự rút trước giờ; người đã trả không tự rút. Chủ loại người đã trả tạo nghĩa vụ hoàn đúng nguồn; người rời mất quyền nhóm chat liên kết, tin nhắn cũ được giữ. |
| UC-MM-08 | Là chủ kèo, tôi muốn bổ sung địa điểm hoặc liên kết lịch sân đã đặt. | `AC-C3-13`; `MM-AC-05` | Liên kết booking phải thuộc quyền và phù hợp thời gian; có thể nhập sân ngoài hoặc bỏ liên kết; hủy booking không tự hủy kèo. |
| UC-MM-09 | Là thành viên, tôi muốn chủ động trả phí và biết trạng thái thanh toán. | `AC-C3-14`; `WAL-AC-01`, `WAL-AC-05` | Chỉ trả ví cho phần của mình sau xác nhận; chủ ghi nhận thu ngoài; thiếu tiền không mất suất; gửi lại yêu cầu không bị thu hai lần. |
| UC-MM-11–12, UC-MM-15 | Là chủ kèo, tôi muốn sửa, hủy hoặc tuyển bù để quản lý thay đổi. | `AC-C3-15`; `MM-AC-03`, `MM-AC-04` | Tuyển bù trước giờ giữ nguyên buổi và người đã nhận; sửa/hủy kiểm tra quyền, thời gian và nghĩa vụ hoàn. Kèo chưa chốt đến giờ hết hạn; kèo đã chốt diễn ra theo lịch, không tự thu phí. |
| UC-MM-13–14 | Là chủ kèo, tôi muốn quyết toán và nhận tiền sau buổi chơi. | `AC-C3-16`; `WAL-AC-01`, `WAL-AC-05` | Chia theo đồng nguyên, chủ chịu phần dư; phần thừa hoàn đúng nguồn. Chỉ nhận tiền sau giờ kết thúc, buổi không hủy và đã quyết toán nếu áp dụng; không nhận khoản phải hoàn hoặc nhận trùng. |
| UC-BK-01–02 | Là người chơi, tôi muốn tra cứu sân, giá và giờ trống trước khi đặt. | `AC-C3-17`; `AC-SRC-043`, `CO-AC-02` | Chỉ sân đủ điều kiện nhận đặt mới; giờ thiếu bảng giá hoặc bị khóa không được chọn; giá tính đủ các khoảng bao phủ thời gian đã chọn. |
| UC-BK-03–04 | Là người chơi, tôi muốn giữ chỗ và thanh toán để xác nhận lịch sân. | `AC-C3-18`; `AC-SRC-035`, `AC-SRC-036`, `AC-SRC-037`, `WAL-AC-03` | Giữ chỗ hợp lệ có hạn mặc định 10 phút và không chồng lịch; trả ví thành công xác nhận booking, thiếu tiền không xác nhận; không thanh toán lại lịch đã hết hạn. |
| UC-BK-05–07 | Là người chơi, tôi muốn xem và hủy lịch đặt của mình theo chính sách. | `AC-C3-19`; `AC-SRC-039`, `AC-SRC-040`, `AC-SRC-041`, `AC-SRC-042` | Lọc được lịch thuộc quyền; hủy chưa trả tiền nhả chỗ, hủy đã trả hợp lệ hoàn 100% về ví. Hệ thống xử lý hết hạn và chuyển trạng thái theo thời gian. |
| UC-OWN-01–03 | Là chủ sân, tôi muốn quản lý cơ sở, sân và bảng giá. | `AC-C3-20`; `CO-AC-01`, `CO-AC-02`, `CO-AC-05` | Chỉ quản lý cơ sở thuộc quyền; cơ sở mới chờ duyệt chưa nhận đặt; đổi bảng giá không đổi giá booking cũ; đổi giờ mở cửa không làm mất khung giờ booking còn hiệu lực. |
| UC-OWN-04–05 | Là chủ sân, tôi muốn khóa bảo trì và xử lý sự cố. | `AC-C3-21`; `CO-AC-03`, `CO-AC-04` | Khóa không được chồng booking còn hiệu lực; hủy do sự cố phải nêu lý do, hoàn ví cho khoản đã trả và thông báo tài khoản liên quan. |
| UC-OWN-06–12 | Là chủ sân, tôi muốn quản lý hình ảnh, thông tin công bố, doanh thu và đặt hộ khách. | `AC-C3-22`; `AC-SRC-044`, `AC-SRC-045` | Ảnh/thông tin cần duyệt không thay nội dung công bố khi còn chờ; dữ liệu doanh thu theo cơ sở thuộc quyền; đặt hộ kiểm tra sân, lịch và giá; khách vãng lai không phát sinh giao dịch ví. |
| UC-WAL-01–02 | Là người dùng, tôi muốn nạp ví và tra cứu số dư, giao dịch. | `AC-C3-23`; `WAL-AC-01`, `WAL-AC-02` | Nạp hợp lệ được ghi nhận đúng yêu cầu; cùng giao dịch nhà cung cấp chỉ cộng một lần; chỉ xem ví và lịch sử thuộc quyền. |
| UC-WAL-03–04 | Là người dùng, tôi muốn quản lý ngân hàng, rút và nhận hoàn tiền. | `AC-C3-24`; `WAL-AC-01`, `WAL-AC-03`, `WAL-AC-04` | Rút yêu cầu PIN đúng, số dư khả dụng đủ và giữ tiền; từ chối/thất bại giải phóng khoản giữ; thử lại hoàn tiền không hoàn trùng. |
| UC-TRN-01–02 | Là người tổ chức, tôi muốn tạo giải và quản lý đợt đăng ký. | `AC-C3-25`; `TRN-AC-01`, `TRN-AC-02` | Giải có cấu hình hợp lệ; người tạo quản lý trong phạm vi giải; không đổi lệ phí sau đăng ký đầu tiên; đóng đăng ký dưới hai suất thì hủy và hoàn lệ phí. |
| UC-TRN-03–04 | Là người chơi, tôi muốn đăng ký đơn hoặc cùng đồng đội tham gia giải đôi. | `AC-C3-26`; `TRN-AC-03`, `TRN-AC-04`, `TRN-AC-05`, `TRN-AC-13` | Đăng ký đúng hạn, còn suất, đủ trình độ và số dư thì thu lệ phí, xác nhận ngay; thiếu tiền không tạo đăng ký thành công. Đội đôi đủ hai người, đội trưởng trả lệ phí; mỗi người một đăng ký xác nhận trong giải. |
| UC-TRN-05–06 | Là ban tổ chức, tôi muốn bốc thăm và xếp lịch để điều hành giải. | `AC-C3-27`; `TRN-AC-06`, `TRN-AC-07` | Ít nhất hai đăng ký mới sinh nhánh; BYE và hạt giống được bố trí hợp lệ; lịch tự động tránh trùng sân/người và bảo đảm nghỉ. Không bốc lại; sửa lịch tay của trận chưa bắt đầu có cảnh báo xung đột. |
| UC-TRN-07–09 | Là ban tổ chức, tôi muốn nhập kết quả và hoàn tất giải để công bố thành tích. | `AC-C3-28`; `TRN-AC-08`, `TRN-AC-14` | Điểm set sai bị từ chối; người thắng chuyển vòng; chỉ hoàn tất khi chung kết có người thắng. Sửa kết quả theo thời hạn và trạng thái trận tiếp theo; hoàn tất không chuyển lệ phí hai lần. |
| UC-TRN-10–11, UC-TRN-14 | Là người chơi, tôi muốn theo dõi giải, thành tích và trao đổi với người tham gia. | `AC-C3-29`; `TRN-AC-11`, `TRN-AC-12` | Yêu cầu đăng nhập; giải nháp giới hạn quyền xem; kết quả cập nhật trực tiếp và có làm mới dự phòng; bảng thành tích tách đơn/đôi; nhóm giải tuân thủ quyền và trạng thái hoạt động. |
| UC-TRN-12–13 | Là ban tổ chức hoặc quản trị viên, tôi muốn xử lý hủy giải và loại đăng ký đúng quyền. | `AC-C3-30`; `TRN-AC-02`, `TRN-AC-04`, `TRN-AC-09` | Loại đăng ký trước bốc thăm phải có lý do và hoàn đủ lệ phí; ban tổ chức hủy trước khi diễn ra, Admin hủy giải chưa kết thúc có lý do; giải hủy không chuyển lệ phí cho ban tổ chức. |
| UC-MSG-01–03 | Là người chơi, tôi muốn nhắn riêng, tạo nhóm và gửi tệp. | `AC-C3-31`; `MSG-AC-01`, `MSG-AC-02` | Tin gửi được cho đúng hội thoại; mất kết nối có thể đồng bộ tin thiếu; mặc định nhóm tối đa 50 người; người ngoài không tải được tệp dù biết địa chỉ. |
| UC-MSG-04–06 | Là người chơi, tôi muốn quản lý tương tác và quyền liên hệ. | `AC-C3-32`; `MSG-AC-03`, `AC-SRC-082` | Cảm xúc, thu hồi theo quyền; ẩn tin chỉ tác động người thực hiện; đã đọc cập nhật số chưa đọc; chặn có hiệu lực hai chiều với nhắn tin và liên hệ tham gia kèo. |
| UC-NTF-01 | Là người dùng, tôi muốn nhận thông báo để theo dõi hoạt động liên quan. | `AC-C3-33`; `NTF-AC-01`, `NTF-AC-02`, `NTF-AC-03`, `NTF-AC-04`, `NTF-AC-05` | Chỉ xem thông báo gửi cho mình; đánh dấu đã đọc cập nhật trạng thái; danh sách chưa đọc làm mới theo chu kỳ khi tab hiển thị. |
| UC-RPT-01 | Là người dùng, tôi muốn báo cáo vi phạm để nền tảng xử lý. | `AC-C3-34`; `AC-SRC-024`, `AC-SRC-027` | Báo cáo gắn đúng một đối tượng hợp lệ; lưu nội dung và bằng chứng theo quyền, không cho truy cập bằng chứng ngoài phạm vi được phép. |
| UC-ADM-01–08 | Là quản trị viên, tôi muốn quản lý tài khoản, xét duyệt, vi phạm, cấu hình và tài chính. | `AC-C3-35`; `AC-SRC-001`, `AC-SRC-002`, `AC-SRC-033`, `AC-SRC-111`, `WAL-AC-07` | Người sai vai trò bị từ chối; từ chối hồ sơ và điều chỉnh tiền phải có lý do; thao tác có lịch sử; danh sách, thống kê và xuất dữ liệu tuân theo điều kiện lọc và quyền truy cập. |
| UC-PAR-01–02 | Là người đề nghị hợp tác, tôi muốn gửi thông tin cơ sở và nhận kết quả xét duyệt. | `AC-C3-36`; Chưa có mã tương ứng trong ma trận lịch sử | Hồ sơ hợp lệ được ghi nhận; quản trị viên xử lý theo trạng thái và gửi kết quả; duyệt tài khoản chủ sân không tự động duyệt cơ sở. |
| UC-MED-01, UC-LOC-01 | Là người dùng, tôi muốn sử dụng media và địa phương thống nhất khi nhập liệu. | `AC-C3-37`; Chưa có mã tương ứng trong ma trận lịch sử | Media được kiểm tra định dạng, dung lượng và quyền của tài nguyên cha; tắt tải mới vẫn giữ quyền xem media cũ. Tỉnh/thành phố và phường/xã phải là tổ hợp hợp lệ. |
| UC-RT-01 | Là người chơi, tôi muốn đánh giá người cùng trận giao lưu để ghi nhận trải nghiệm sau buổi chơi. | `AC-C3-38`; `AC-SRC-064`, `AC-SRC-066`–`AC-SRC-070`, `AC-SRC-078` | Chỉ gửi khi trận giao lưu đã hoàn tất, người gửi và người nhận cùng tham gia, không tự đánh giá. Mỗi lần có 1–3 người khác nhau; hai điểm nguyên 1–5 và nhận xét không quá 500 ký tự. Gửi lại không ghi trùng; không thay đổi bậc trình độ. |
| UC-RT-02 | Là người chơi, tôi muốn biết người chưa đánh giá và xem lịch sử đã gửi để tiếp tục khi cần. | `AC-C3-39`; `AC-SRC-066`, `AC-SRC-072`, `AC-SRC-077`, `AC-SRC-079` | Danh sách tách người chưa đánh giá và đã gửi; có thể gửi lần lượt rồi tiếp tục sau. Lịch sử chỉ trả đánh giá đã gửi của tài khoản hiện tại, có phân trang; không cho sửa/xóa nội dung đã gửi. |
| UC-RT-03 | Là người xem hồ sơ hoặc quản trị viên, tôi muốn xem thông tin đánh giá đúng quyền. | `AC-C3-40`; `AC-SRC-073`–`AC-SRC-076` | Người chơi khác đã đăng nhập chỉ xem tổng hợp của hồ sơ đủ điều kiện; dưới 3 đánh giá phải ẩn điểm trung bình và phân bố. Chủ hồ sơ và Admin được xem tổng hợp đầy đủ; chi tiết nhận xét đánh giá nhận chỉ Admin được truy cập. Khách và Chủ sân không được truy cập API tổng hợp. |

Một dòng có thể tổng hợp nhiều trường hợp sử dụng; các mã AC liên quan giúp xác định nhóm kiểm chứng, không biến một ca kiểm thử thành bằng chứng bao phủ toàn bộ dòng.

Các mã AC-C3-* định danh điều kiện hiện hành của báo cáo, không thay số các AC lịch sử hoặc được cộng vào tỷ lệ truy vết 181/184 đã thống kê. Mã đối chiếu chỉ liên kết điều kiện cùng nội dung, không xác nhận bao phủ toàn bộ nhóm. Các mã MM-AC-03–05 và WAL-AC-05 còn mô tả thiết kế trước ngày 12/12/2026: tự tạo trận khi đủ người, khóa thành viên theo booking hoặc trừ ví cả nhóm. Vì vậy, kết quả kiểm thử các mã cũ không xác nhận điều kiện mới về chốt thủ công, người chơi chủ động trả phí hoặc hoàn đúng nguồn. Phần chưa có bằng chứng tương ứng được ghi rõ tại Phụ lục F, không ghi nhận là đã kiểm chứng.

### 3.3.1. Đặc tả luồng đặt sân và thanh toán

Người chơi đăng nhập, chọn một sân đang hoạt động, ngày và khung giờ khả dụng. Hệ thống kiểm tra dữ liệu, giới hạn lịch hoạt động, bảng giá và xung đột, sau đó tạo lượt giữ chỗ kèm hạn thanh toán. Khi người chơi xác nhận trả ví, hệ thống kiểm tra quyền, thời hạn và số dư, trừ tiền và xác nhận lịch trong cùng giao dịch.

Nếu lịch đã bị chiếm hoặc khóa bảo trì, hệ thống từ chối và yêu cầu chọn lại. Nếu thiếu tiền, người chơi có thể nạp thêm nhưng thời hạn giữ chỗ không tự gia hạn. Nếu hết hạn, chỗ được giải phóng; khoản thanh toán đến muộn không được mở lại booking và phải được xử lý hoàn. Khi thành công, người chơi xem được mã đặt, khung giờ, số tiền và trạng thái xác nhận.

### 3.3.2. Đặc tả luồng chốt kèo và thu phí

Chủ kèo xem các thành viên đã được nhận và chủ động chốt trước giờ bắt đầu. Hệ thống kiểm tra quyền và điều kiện, tạo buổi chơi hoặc cập nhật danh sách phù hợp, sau đó gửi thông báo. Chốt không tạo giao dịch trừ ví thành viên.

Thành viên xem khoản phí của mình và xác nhận trả ví; chủ kèo ghi nhận khoản thu trực tiếp khi nhận tiền ngoài. Yêu cầu thanh toán được kiểm tra lại theo nghĩa vụ phí hiện tại. Khi thiếu số dư hoặc phát sinh lỗi, hệ thống thông báo để xử lý và giữ suất tham gia. Sau giờ kết thúc, chủ quyết toán nếu chia thực tế, hoàn phần thừa và chủ động nhận phần tiền ví còn đủ điều kiện.

### 3.3.3. Đặc tả luồng nhập kết quả và hoàn tất giải

Ban tổ chức bắt đầu trận, nhập điểm các set hoặc ghi nhận vắng mặt/chấn thương. Hệ thống kiểm tra kết quả, xác định người thắng và đưa sang trận tiếp theo. Điểm không hợp lệ phải được chỉ rõ để sửa; kết quả không được thay đổi nếu vi phạm điều kiện của trận kế tiếp.

Khi chung kết có người thắng, ban tổ chức xác nhận hoàn tất. Hệ thống ghi nhận thứ hạng, tính phong độ, cập nhật bậc theo quy tắc và chuyển lệ phí đủ điều kiện. Thao tác gửi lại không được tạo thêm giao dịch tiền hoặc ghi nhận thành tích trùng.

### 3.3.4. Đặc tả luồng đánh giá sau trận giao lưu

Người tham gia mở trận cũ hoặc trang quản lý kèo mới. Khi trạng thái trận tại máy chủ là đã hoàn tất, giao diện tải danh sách người chưa đánh giá, cho chọn người, nhập hai điểm kỹ năng/thái độ và nhận xét tùy chọn. Gửi thành công cập nhật phần đã đánh giá và lịch sử; khi lỗi, dữ liệu nhập được giữ để xử lý và gửi lại.

Máy chủ xác thực phiên, chống CSRF, kiểm tra cùng trận, trạng thái hoàn tất, dữ liệu điểm và điều kiện không tự đánh giá. Trận giải đấu bị từ chối. Giao dịch chỉ phát thông báo cho đánh giá mới được ghi; yêu cầu lặp không tạo bản ghi trùng. Nội dung sau gửi là bất biến; cấu hình điều chỉnh trình độ từ rating được giữ tắt.

## 3.4. Yêu cầu phi chức năng

Yêu cầu bảo mật được tham chiếu theo OWASP ASVS [13]; bảo vệ yêu cầu dùng cookie cần xét cơ chế chống giả mạo yêu cầu liên trang (Cross-Site Request Forgery – CSRF) [14]. Các yêu cầu phi chức năng trong Bảng 3.3 xác định ràng buộc để đánh giá tính an toàn, nhất quán, khả năng cập nhật và bảo trì. Giá trị chu kỳ xử lý phản ánh cấu hình thiết kế, không đồng nghĩa với thời gian hoàn tất tối đa khi tiến trình hoặc dịch vụ gặp sự cố.

**Bảng 3.3. Yêu cầu phi chức năng**

| Mã | Nhóm | Yêu cầu và ràng buộc |
| --- | --- | --- |
| NFR-01 | Bảo mật phiên | Mã phiên ngẫu nhiên 32 byte, cơ sở dữ liệu chỉ lưu băm SHA-256; cookie có HttpOnly, Secure, SameSite=Lax. Player/Court Owner: hạn nhàn rỗi 7 ngày, tối đa 30 ngày; Admin: 60 phút, tối đa 480 phút. |
| NFR-02 | Bảo vệ tài khoản | Khóa đăng nhập 15 phút sau 5 lần sai liên tiếp; giới hạn đăng nhập theo IP mặc định 20 lần/15 phút. Mật khẩu được tiền xử lý HMAC-SHA-256 với pepper rồi băm bcrypt cost 12. |
| NFR-03 | Chống CSRF | Các yêu cầu thay đổi dữ liệu có phiên phải mang X-CSRF-Token hợp lệ; chỉ miễn cho luồng công khai trước đăng nhập và webhook có cơ chế xác thực tương ứng. |
| NFR-04 | Toàn vẹn lịch sân | Không có hai lịch còn hiệu lực chồng thời gian trên cùng sân, kể cả khi tạo đồng thời; kiểm tra được bằng ca tranh chấp khung giờ và đối chiếu dữ liệu. |
| NFR-05 | Toàn vẹn tiền | Số dư không âm; thay đổi tiền và nghiệp vụ liên quan nằm trong giao dịch cơ sở dữ liệu; gửi lại cùng yêu cầu không tạo bút toán thứ hai; sổ giao dịch chỉ ghi thêm. |
| NFR-06 | Cập nhật dữ liệu | Lịch sân làm mới mỗi 8 giây khi màn hình hoạt động; thông báo chưa đọc mỗi 30 giây; giải đang diễn ra cập nhật qua WebSocket, dự phòng 30 giây khi không có kết nối trực tiếp. |
| NFR-07 | Xử lý tự động | Quét trạng thái booking, buổi chơi và hoàn tiền mặc định mỗi 60 giây; xử lý phí kèo mỗi 5 giây. Khi khởi động lại có quét bù; xử lý lại không nhân đôi tác động tài chính. |
| NFR-08 | Tin cậy vận hành | Lỗi trong một lượt xử lý nền phải được ghi nhận và không làm dừng máy chủ; dữ liệu đủ để tiếp tục xử lý sau khi dịch vụ hoạt động trở lại. |
| NFR-09 | Khả năng kiểm thử | Có kiểm thử đơn vị, tích hợp, API và đầu cuối cho luồng chính; mục tiêu độ phủ dòng lệnh mô-đun cốt lõi ≥70%. CI yêu cầu đạt quét Gitleaks, không có dependency Critical hoặc High chưa được phân loại, lint, kiểm tra kiểu, migration, build, test backend và coverage trước phát hành; đóng gói Docker cũng phải thành công. Playwright chạy trong workflow hằng đêm riêng, không chặn job deploy hiện tại. |
| NFR-10 | Quy mô hỗ trợ | Giải tối đa 128 đăng ký và 20 sân ảo; mỗi kết nối theo dõi tối đa 5 giải; nhóm chat mặc định tối đa 50 thành viên; danh sách dài có phân trang. |
| NFR-11 | Tương thích | Môi trường Node.js 22, PostgreSQL 16; giao diện sử dụng được ở chiều rộng 390 px và 1280 px. |
| NFR-12 | Tính xác định | Cùng đầu vào và hạt ngẫu nhiên phải cho cùng kết quả bốc thăm, xếp lịch và tính phong độ; thay đổi kết quả hợp lệ phải tính lại theo thứ tự xử lý lịch sử. |
| NFR-13 | Dữ liệu riêng tư | Media riêng tư không được phục vụ trực tiếp như tệp công khai; mỗi lần tải phải kiểm quyền; hồ sơ công khai không lộ email, số điện thoại và điểm phong độ chi tiết. |

Các giới hạn cấu hình và yêu cầu về bất biến dữ liệu là hai nhóm khác nhau: chu kỳ quét có thể thay đổi, còn điều kiện không đặt trùng và không ghi tiền lặp phải được giữ ở mọi cấu hình hợp lệ.

## 3.5. Từ điển dữ liệu

### 3.5.1. Các đối tượng dữ liệu nghiệp vụ

Bảng 3.4 xác định ý nghĩa và ràng buộc chính của các đối tượng được trao đổi trong quy trình. Mối quan hệ và cấu trúc lưu trữ chi tiết được trình bày ở Chương 4.

**Bảng 3.4. Từ điển dữ liệu nghiệp vụ**

| Đối tượng | Thông tin chính | Ý nghĩa và ràng buộc |
| --- | --- | --- |
| Tài khoản | Định danh, email, vai trò, trạng thái | Một vai trò hệ thống; thao tác còn phụ thuộc quyền sở hữu tài nguyên. |
| Hồ sơ người chơi | Tên, ảnh, bậc, trạng thái tạm thời, liên hệ | Tách thông tin công khai với dữ liệu liên hệ và điểm phong độ riêng tư. |
| Kết quả khảo sát | Phiên bản, câu trả lời, điểm, bậc | Thực hiện một lần; giữ phiên bản và kết quả tại thời điểm trả lời. |
| Cơ sở và sân | Chủ quản lý, địa chỉ, giờ mở cửa, ảnh, tiện ích, giá | Cơ sở chờ duyệt chưa nhận đặt; thay đổi cần duyệt không ghi đè thông tin đang công bố. |
| Booking | Sân, người đặt, ngày giờ, số tiền, thời hạn, trạng thái | Một lượt sử dụng sân; giá được chụp tại thời điểm tạo và không chồng booking còn hiệu lực. |
| Khoảng bảo trì | Sân, ngày giờ, trạng thái | Chặn nhận đặt mới trong khoảng hợp lệ, không chồng booking còn hiệu lực. |
| Ví và giao dịch | Số dư, khoản giữ, số tiền, loại, tham chiếu | Phân biệt số dư và số dư khả dụng; chống ghi trùng và lưu lịch sử đối soát. |
| Đánh giá sau trận | Trận, người gửi, người nhận, điểm kỹ năng/thái độ, nhận xét, thời điểm | Một bản ghi cho mỗi trận–người gửi–người nhận; hai điểm nguyên 1–5; người gửi và nhận khác nhau, cùng thuộc trận; không sửa/xóa sau gửi. |
| Kèo | Chủ, lịch, khu vực, trình độ, số tuyển, phí | Bài tuyển thêm người; số tuyển không gồm chủ, chi tiết sân tùy chọn. |
| Yêu cầu và lời mời | Người gửi/nhận, kèo, trạng thái, thời hạn | Đang chờ không giữ suất; chấp nhận phải kiểm tra điều kiện tại thời điểm thao tác. |
| Buổi chơi và thành viên | Kèo, danh sách, thời gian, trạng thái | Hình thành sau khi chủ chốt; trạng thái buổi tách với trạng thái tuyển bù. |
| Phần phí và quyết toán | Khoản ước tính/thực chi, người chia, số phải trả, đã thu, phải hoàn | Thu và hoàn phân biệt nguồn ví/trực tiếp; số tiền nhận không gồm nghĩa vụ hoàn. |
| Bài viết và bình luận | Tác giả, nội dung, media, cảm xúc, phản hồi | Phân biệt chia sẻ và kết quả giải; kiểm tra quyền sửa/xóa và quan hệ chặn. |
| Giải và đăng ký | Ban tổ chức, đơn/đôi, trình độ, lệ phí, thời hạn, người/đội | Đăng ký gắn tài khoản, đủ điều kiện và thu lệ phí; mỗi người một đăng ký xác nhận trong giải. |
| Nhánh và trận giải | Vòng, vị trí, đối thủ, sân ảo, lịch, điểm set, người thắng | BYE không là trận thực đấu; kết quả xác định nguồn người tham gia vòng tiếp theo. |
| Phong độ và thành tích | Điểm, bậc, thứ hạng, lịch sử | Phong độ quyết định bậc; điểm thành tích phục vụ xếp hạng, tách đơn/đôi. |
| Hội thoại và tin nhắn | Thành viên, nội dung, media, thời điểm, dấu đã đọc | Quyền đọc/gửi/tải phụ thuộc thành viên; ẩn tin chỉ tác động người thực hiện. |
| Thông báo | Người nhận, sự kiện, tài nguyên đích, trạng thái đọc | Chỉ người nhận được xem; truy cập tài nguyên đích vẫn phải kiểm quyền. |
| Báo cáo vi phạm | Người báo cáo, đối tượng, lý do, bằng chứng, kết quả | Mỗi báo cáo đúng một đối tượng; bằng chứng và thao tác xử lý có kiểm soát quyền. |
| Đề nghị hợp tác | Liên hệ, cơ sở dự kiến, trạng thái, kết quả | Theo dõi xét duyệt chủ sân; duyệt tài khoản và duyệt cơ sở là các quyết định riêng. |

Các thực thể tài chính và thành viên được giữ riêng để thay đổi nội dung hiển thị không làm mất lịch sử đối soát hoặc quyền truy cập theo tài nguyên.

### 3.5.2. Các thuộc tính chính của Booking

Booking liên kết người đặt với sân và khung giờ sử dụng. Bảng 3.5 trình bày các thuộc tính quan trọng cho việc kiểm tra lịch, thanh toán, hủy và truy vết.

**Bảng 3.5. Từ điển dữ liệu Booking**

| Thuộc tính | Kiểu dữ liệu | Mô tả và ràng buộc |
| --- | --- | --- |
| id | bigint | Khóa chính của booking. |
| player_id | bigint | Tham chiếu tài khoản người đặt. |
| court_id | bigint | Tham chiếu sân được đặt. |
| booking_date | date | Ngày sử dụng sân. |
| start_time | time | Giờ bắt đầu. |
| end_time | time | Giờ kết thúc, phải sau giờ bắt đầu; khoảng sử dụng có dạng nửa kín. |
| unit_price | decimal | Giá tham chiếu được lưu tại thời điểm tạo nếu áp dụng. |
| total_amount | decimal | Tổng tiền được xác định theo các khoảng giá bao phủ lịch đặt. |
| status | varchar | Trạng thái vòng đời booking. |
| booking_code | varchar | Mã tra cứu duy nhất, được tạo khi đặt. |
| expires_at | timestamp | Hạn thanh toán của lượt giữ chỗ; không tự đổi khi cấu hình thời hạn thay đổi. |
| version | int | Phiên bản dữ liệu phục vụ kiểm soát cập nhật. |
| cancellation_reason | text | Lý do hủy; bắt buộc khi chủ sân hủy do sự cố. |
| cancelled_at | timestamp | Thời điểm hủy, có thể trống khi chưa hủy. |
| created_at, updated_at | timestamp | Thời điểm tạo và cập nhật. |

Giá, thời hạn và phiên bản được lưu cùng booking để thao tác sau đó kiểm tra trên dữ liệu đã chốt, thay vì suy lại từ cấu hình mới.

### 3.5.3. Trạng thái và vòng đời dữ liệu

Trạng thái thể hiện tiến trình xử lý của đối tượng, không chỉ phục vụ hiển thị. Mỗi lần chuyển trạng thái phải kiểm tra tác nhân, thời điểm và điều kiện nghiệp vụ tương ứng.

Các vòng đời và nhánh kết thúc chính được tổng hợp trong Bảng 3.6.

**Bảng 3.6. Trạng thái nghiệp vụ chính**

| Đối tượng | Vòng đời và các nhánh |
| --- | --- |
| Booking | PENDING_PAYMENT → CONFIRMED → IN_PROGRESS → COMPLETED; nhánh EXPIRED khi quá hạn thanh toán, CANCELLED khi hủy hợp lệ. |
| Kèo | Đang mở → đã chốt; nhánh hết hạn hoặc hủy. Sau khi chốt có thể mở tuyển bù mà không tạo lại buổi chơi. |
| Yêu cầu/lời mời | Đang chờ → chấp nhận, từ chối, hủy hoặc hết hạn; chỉ chấp nhận hợp lệ mới giữ suất. |
| Giải đấu | DRAFT → OPEN_FOR_REGISTRATION → REGISTRATION_CLOSED → READY → IN_PROGRESS → COMPLETED; nhánh CANCELLED theo quyền và điều kiện. |
| Khoản hoàn | Chờ → đang xử lý → thành công hoặc thất bại; thử lại phải chống hoàn trùng. |
| Yêu cầu rút tiền | Chờ → đã duyệt → đã chi; nhánh từ chối hoặc thất bại phải xử lý giải phóng khoản giữ. |

Lịch sử tài chính, thành viên và kết quả thi đấu được giữ để tra cứu. Việc xóa hoặc ẩn nội dung trên giao diện không được làm mất nghĩa vụ thanh toán hay hoàn tiền đang tồn tại.
