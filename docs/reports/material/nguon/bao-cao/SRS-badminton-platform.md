# ĐẶC TẢ YÊU CẦU PHẦN MỀM (SRS)

**Hệ thống:** Nền tảng cầu lông SmashPro  
**Phiên bản:** 3.0 — ngày 12/12/2026

Tài liệu quy định phạm vi, hành vi và chất lượng cần đáp ứng của hệ thống. Thiết kế thực hiện các yêu cầu được trình bày trong [Đặc tả thiết kế phần mềm (SDD)](<SDD-badminton-platform.md>).

## Mục lục

- [1. Giới thiệu](#1-giới-thiệu)
- [2. Mô tả tổng quan](#2-mô-tả-tổng-quan)
- [3. Yêu cầu chức năng](#3-yêu-cầu-chức-năng)
- [4. Quy tắc nghiệp vụ](#4-quy-tắc-nghiệp-vụ)
- [5. Yêu cầu phi chức năng](#5-yêu-cầu-phi-chức-năng)
- [6. Giao diện ngoài và dữ liệu nghiệp vụ](#6-giao-diện-ngoài-và-dữ-liệu-nghiệp-vụ)

## 1. Giới thiệu

### 1.1. Mục đích và đối tượng sử dụng

SRS là cơ sở thống nhất yêu cầu giữa người sử dụng, người phân tích, nhóm thiết kế, phát triển và kiểm thử. Mỗi ca sử dụng xác định mục đích và kết quả chấp nhận được; các luồng trọng yếu quy định thêm điều kiện, thao tác và cách xử lý ngoại lệ.

### 1.2. Bối cảnh

Hoạt động tìm bạn chơi, tuyển thêm người, trao đổi, đặt sân và tổ chức giải thường được quản lý trên nhiều kênh riêng. Người chơi khó tìm lịch và trình độ phù hợp; chủ sân cần kiểm soát lịch, giá và doanh thu; người tổ chức giải cần theo dõi đăng ký, lệ phí, lịch thi đấu và kết quả nhất quán.

SmashPro tập hợp các hoạt động này trên cùng nền tảng, với ba nghiệp vụ chính là tìm kèo, đặt sân và giải đấu; hồ sơ, cộng đồng, nhắn tin và ví hỗ trợ các nghiệp vụ đó.

### 1.3. Mục tiêu

| Mã | Mục tiêu | Kết quả mong muốn |
|---|---|---|
| G1 | Kết nối người chơi | Tìm kèo theo khu vực, thời gian, trình độ và suất trống; xin tham gia và mời người. |
| G2 | Đặt sân thuận tiện | Xem giá, lịch trống, giữ chỗ và thanh toán; không có lịch hiệu lực chồng nhau trên cùng sân. |
| G3 | Quản lý tiền nhất quán | Thanh toán, hoàn tiền và tra cứu số dư rõ ràng; thao tác lặp không thu hoặc hoàn hai lần. |
| G4 | Tổ chức giải xuyên suốt | Quản lý từ đăng ký, bốc thăm, xếp lịch tới kết quả và thành tích. |
| G5 | Phân biệt trình độ và đánh giá | Trình độ từ khảo sát và thi đấu; đánh giá kỹ năng, thái độ chỉ là thông tin tham khảo. |
| G6 | Hỗ trợ vận hành | Chủ sân quản lý cơ sở; quản trị viên quản lý tài khoản, duyệt, vi phạm, cấu hình và tài chính. |

### 1.4. Phạm vi

**Trong phạm vi:**

- Tài khoản, xác minh email, khảo sát trình độ và hồ sơ người chơi.
- Bảng tin cộng đồng, bình luận, cảm xúc và chia sẻ thành tích.
- Tuyển người, xin tham gia, mời, chốt và tuyển bù; sân tùy chọn; phí cố định hoặc chia thực tế; thanh toán chủ động, hoàn phí và nhận tiền sau buổi.
- Tìm sân, xem giá và lịch trống, giữ chỗ, trả ví, hủy và hoàn tiền.
- Chủ sân quản lý cơ sở, sân, ảnh, giá, lịch, bảo trì, tiêu chuẩn, đặt hộ khách và doanh thu; tiếp nhận cơ sở nhập sẵn.
- Ví, nạp tiền qua SePay, ngân hàng, PIN và yêu cầu rút tiền.
- Giải chuyên nghiệp đơn, đôi: đăng ký, lệ phí, hạt giống, bốc thăm, sân ảo, lịch, kết quả, phong độ và bảng xếp hạng thành tích.
- Đánh giá người chơi sau trận giao lưu, lịch sử và điểm tổng hợp tham khảo. API hỗ trợ gửi đánh giá; giao diện sau trận cung cấp lịch sử đã gửi, không có biểu mẫu gửi mới.
- Nhắn tin riêng, nhóm, ảnh, video, tệp, trực tuyến, đang nhập và chặn người dùng.
- Thông báo, báo cáo vi phạm, quản trị và đề nghị hợp tác chủ sân.

Hệ thống đã triển khai và vận hành trên iNET. GitHub Actions tự động triển khai phiên bản mới sau khi các bước kiểm tra backend và frontend thành công.

**Ngoài phạm vi:** giải phong trào; dời trận đã bắt đầu; đánh giá cơ sở sân; vai trò siêu quản trị; phân hệ hoàn tiền độc lập cho chủ sân; kết bạn, theo dõi, chia sẻ lại bài, bảng tin cá nhân hóa, câu lạc bộ cố định và gọi thoại hoặc video. Giải dùng nhãn sân ảo, không đặt sân thật để xếp lịch giải. Đính kèm video không phải chức năng gọi video.

### 1.5. Thuật ngữ

| Thuật ngữ | Ý nghĩa |
|---|---|
| Kèo | Bài tuyển thêm người cho một buổi chơi theo thời gian, khu vực và trình độ. |
| Chủ kèo | Người chơi tạo và quản lý kèo; không chiếm suất trong số cần tuyển thêm. |
| Buổi chơi | Hoạt động được hình thành khi chủ chốt danh sách. |
| Ban tổ chức | Người chơi tạo giải và có quyền quản lý trong phạm vi giải của mình. |
| Ví sàn | Tài khoản tiền nội bộ để thanh toán, nhận hoàn và rút tiền. |
| Số dư khả dụng | Số dư ví trừ tiền đang được giữ cho yêu cầu chưa hoàn tất. |
| Trình độ tạm thời | Bậc trình độ từ khảo sát khi chưa đủ dữ liệu thi đấu. |
| Điểm phong độ | Điểm 0–100 phản ánh thi đấu giải chuyên nghiệp, chỉ chủ hồ sơ xem chi tiết. |
| Đánh giá | Điểm kỹ năng, thái độ và nhận xét của người cùng trận; không quyết định bậc trình độ. |
| Hạt giống / BYE | Vị trí ưu tiên trong nhánh / suất miễn vòng đầu khi số đăng ký không đủ lũy thừa hai. |

## 2. Mô tả tổng quan

### 2.1. Tác nhân và quyền hạn

| Tác nhân | Phạm vi quyền |
|---|---|
| Khách (K) | Trang công khai, đăng ký, đăng nhập, gửi đề nghị hợp tác và đọc danh mục công khai. |
| Người chơi (P) | Hồ sơ, cộng đồng, tìm kèo, đặt sân, ví, nhắn tin, đánh giá và tham gia giải. |
| Ban tổ chức (O) | Quyền của người chơi tạo giải: quản lý đăng ký, nhánh, lịch và kết quả giải của mình; không phải vai trò tài khoản riêng. |
| Chủ sân (C) | Quản lý cơ sở và sân thuộc quyền, đặt hộ khách, giá, lịch, doanh thu, ví và tài khoản. |
| Quản trị viên (A) | Quản lý tài khoản, xét duyệt, báo cáo, cấu hình và tài chính; không nhập kết quả thay ban tổ chức. |
| Hệ thống (H) | Chuyển trạng thái theo thời gian, xử lý hết hạn, hoàn tiền và thông báo. |
| SePay | Cung cấp thông báo giao dịch nạp ví. |
| Dịch vụ email | Gửi OTP và thông báo hợp tác. |

Quyền sở hữu đối tượng phải được kiểm tra cùng vai trò. Đăng nhập đúng vai trò không cho phép sửa dữ liệu của người khác. Giải và bảng xếp hạng yêu cầu đăng nhập; giải nháp chỉ ban tổ chức và quản trị viên được xem.

### 2.2. Sơ đồ chức năng theo tác nhân

**Hình 2.1. Sơ đồ chức năng tổng quát theo tác nhân**

```mermaid
flowchart LR
    K([Khách]) --> PUB["Trang công khai, tài khoản<br/>và đề nghị hợp tác"]
    P([Người chơi]) --> CORE["Tìm kèo, đặt sân, ví<br/>và tham gia giải"]
    P --> COM["Hồ sơ, cộng đồng, đánh giá<br/>nhắn tin và thông báo"]
    P -.->|"Tạo giải"| O([Ban tổ chức])
    O --> ORG["Đăng ký, hạt giống, nhánh đấu<br/>lịch, kết quả và hoàn tất giải"]
    C([Chủ sân]) --> OWN["Cơ sở, sân, ảnh, giá, lịch<br/>đặt hộ khách, doanh thu và tài khoản"]
    A([Quản trị viên]) --> ADM["Người dùng, xét duyệt, vi phạm<br/>cấu hình và tài chính"]
    H([Hệ thống]) --> AUTO["Hết hạn, chuyển trạng thái<br/>xử lý hoàn và gửi thông báo"]
```

### 2.3. Quy trình nghiệp vụ tổng thể

**Hình 2.2. Luồng trải nghiệm chính của Người chơi**

```mermaid
flowchart TD
    A[Đăng ký, khảo sát, xác thực OTP] --> B[Đăng nhập Người chơi]
    B --> C[Cộng đồng: bài chia sẻ, kết quả giải, tương tác]
    B --> D[Tìm hoặc tạo kèo: lịch, khu vực, số cần tuyển, phí]
    D --> E[xin tham gia hoặc mời, chấp nhận giữ suất]
    E --> F[Chủ chốt danh sách, tạo buổi chơi]
    F --> G[Người chơi chủ động trả ví hoặc chủ ghi nhận thu trực tiếp]
    F --> H[Trao đổi nhóm chat, có thể mở tuyển bù trước giờ]
    G --> I[Buổi kết thúc, quyết toán nếu chia thực tế]
    I --> J[Hoàn phần thừa theo nguồn, chủ bấm nhận phần ví đủ điều kiện]
    B --> K[Tìm sân, giữ chỗ, tự xác nhận trả ví]
    K --> L[Đặt sân xác nhận, chơi hoặc hủy theo chính sách]
    B --> M[Xem hoặc tổ chức giải chuyên nghiệp]
    M --> N[Đăng ký trả lệ phí, bốc thăm, xếp lịch, nhập kết quả]
    N --> O[Hoàn tất, điểm thành tích và trình độ, chia sẻ kết quả]
```

Đặt sân và thu phí người chơi là hai nghiệp vụ riêng. Chủ kèo tự trả lịch đặt sân của mình; thiếu thông tin sân hoặc hủy lịch đặt sân không tự hủy kèo. Chốt, nhận lời và tác vụ nền không phải sự đồng ý trừ ví.

### 2.4. Môi trường vận hành và ràng buộc

Hệ thống sử dụng trình duyệt web và đã vận hành tại `https://smashpro.cloud` trên máy chủ iNET. Giao diện và API dùng cùng tên miền qua HTTPS. Môi trường chạy dùng Node.js 22 và PostgreSQL 16.

Tệp được lưu trên máy chủ; nội dung riêng tư chỉ được tải khi có quyền. Thời gian lịch đặt và hoạt động nghiệp vụ sử dụng `Asia/Ho_Chi_Minh`. Tiến trình nền hoạt động cùng backend nên việc dừng backend làm gián đoạn xử lý định kỳ cho tới khi hoạt động trở lại.

Các giới hạn được nêu là giá trị mặc định nếu không có quy định khác. Tham số cho phép cấu hình chỉ được quản trị viên thay đổi trong giới hạn hợp lệ; hệ thống không tự giả định đã đạt các mục tiêu chưa được đo.

## 3. Yêu cầu chức năng

### 3.1. Quy ước đặc tả

Mỗi ca sử dụng có mã `UC-<nhóm>-<số>`. Các tiêu chí trong một dòng lần lượt là AC1, AC2, …; mã đầy đủ của tiêu chí là mã UC kèm số AC. Cột tác nhân sử dụng ký hiệu tại §2.1. Tiêu chí mô tả hành vi người dùng có thể nhận biết và kết quả cần bảo đảm.

### 3.2. Xác thực và tài khoản

**Bảng 3.1. Ca sử dụng nhóm xác thực và tài khoản**

| Mã | Ca sử dụng | Tiêu chí chấp nhận (AC) | Tác nhân |
|---|---|---|---|
| UC-AUTH-01 <a id="uc-auth-01"></a> | Đăng ký tài khoản | 1) Email đã được sử dụng phải bị từ chối. 2) Người đăng ký cung cấp thông tin cá nhân, mật khẩu và hoàn thành khảo sát trình độ; hệ thống gửi mã OTP 6 số qua email. 3) Tài khoản chỉ được tạo sau khi xác minh OTP hợp lệ; OTP hết hạn hoặc sai quá giới hạn không được chấp nhận. 4) Bộ câu hỏi hoặc biểu mẫu đăng ký đã hết hiệu lực phải được tải lại. 5) Đăng ký không yêu cầu mã PIN rút tiền; người dùng thiết lập PIN khi sử dụng chức năng ngân hàng hoặc đặt lại PIN. | K |
| UC-AUTH-02 <a id="uc-auth-02"></a> | Đăng nhập | 1) Email hoặc mật khẩu sai phải nhận thông báo chung, không tiết lộ email có tồn tại. 2) Sai liên tiếp 5 lần làm tài khoản bị khóa đăng nhập 15 phút. 3) Tài khoản bị đình chỉ hoặc ngừng hoạt động không được đăng nhập. 4) Đăng nhập thành công cho phép truy cập vùng chức năng đúng vai trò; trường hợp bắt buộc đổi mật khẩu được dẫn đến màn hình đổi mật khẩu. | P, C, A |
| UC-AUTH-03 <a id="uc-auth-03"></a> | Đăng xuất và kết thúc phiên | 1) Đăng xuất làm phiên hiện tại mất hiệu lực. 2) Phiên đã đăng xuất không được sử dụng để truy cập chức năng cần đăng nhập. 3) Khi quản trị viên đặt lại mật khẩu tài khoản, các phiên cũ của tài khoản đó phải mất hiệu lực. | P, C, A |
| UC-AUTH-04 <a id="uc-auth-04"></a> | Đặt lại mật khẩu đã quên | 1) Người dùng yêu cầu mã OTP qua email. 2) Chỉ sau khi xác minh OTP hợp lệ mới được đặt mật khẩu mới; quyền đặt lại chỉ dùng một lần. 3) Cho phép yêu cầu gửi lại mã theo giới hạn; tối đa 10 yêu cầu trong 15 phút theo địa chỉ IP. | K |
| UC-AUTH-05 <a id="uc-auth-05"></a> | Đổi mật khẩu | 1) Đổi mật khẩu chủ động yêu cầu xác minh OTP email và nhập đúng mật khẩu hiện tại. 2) Tài khoản bị yêu cầu đổi mật khẩu lần đầu phải nhập mật khẩu hiện tại và mật khẩu mới; trường hợp này không yêu cầu OTP. 3) Trước khi hoàn tất đổi mật khẩu bắt buộc, người dùng bị hạn chế truy cập các chức năng khác. | P, C, A |
| UC-AUTH-06 <a id="uc-auth-06"></a> | Quản lý mã PIN rút tiền | 1) Người dùng thiết lập hoặc đặt lại PIN theo luồng xác minh email khi được yêu cầu. 2) PIN không được hiển thị lại dưới dạng có thể đọc. 3) Yêu cầu rút tiền có PIN không đúng phải bị từ chối. | P, C |

### 3.3. Hồ sơ và trình độ

**Bảng 3.2. Ca sử dụng nhóm hồ sơ và trình độ**

| Mã | Ca sử dụng | Tiêu chí chấp nhận (AC) | Tác nhân |
|---|---|---|---|
| UC-PRF-01 <a id="uc-prf-01"></a> | Khảo sát trình độ ban đầu | 1) Khảo sát gồm 16 câu thuộc 4 bước; mọi câu đều bắt buộc. 2) Điểm tổng hợp dựa trên sáu nhóm tiêu chí và quy tắc tại BR-SK-02 đến BR-SK-04. 3) Kết quả là một trong 7 bậc trình độ và được ghi nhận là trình độ tạm thời. 4) Khảo sát chỉ thực hiện một lần trong quá trình đăng ký. 5) Kết quả phải gắn với phiên bản bộ câu hỏi đã sử dụng. | K, P |
| UC-PRF-02 <a id="uc-prf-02"></a> | Xem và sửa hồ sơ của mình | 1) Họ tên hợp lệ có từ 2 đến 50 ký tự; người chơi có thể đổi ảnh đại diện. 2) Số điện thoại được quản lý riêng theo UC-PRF-04. 3) Chỉ chủ hồ sơ được xem điểm phong độ chi tiết của mình. | P |
| UC-PRF-03 <a id="uc-prf-03"></a> | Xem hồ sơ người chơi khác | 1) Hiển thị họ tên, ảnh đại diện, bậc trình độ, trạng thái tạm thời và thông tin thành tích được phép công bố. 2) Không công bố email, số điện thoại và điểm phong độ chi tiết. 3) Hồ sơ không tồn tại hoặc không còn hoạt động không được hiển thị. | P |
| UC-PRF-04 <a id="uc-prf-04"></a> | Quản lý số điện thoại liên hệ | 1) Chỉ chủ hồ sơ được xem và sửa số điện thoại liên hệ của mình. 2) Số điện thoại có thể để trống. | P |

### 3.4. Cộng đồng

**Bảng 3.3. Ca sử dụng nhóm cộng đồng**

| Mã | Ca sử dụng | Tiêu chí chấp nhận (AC) | Tác nhân |
|---|---|---|---|
| UC-SOC-01 <a id="uc-soc-01"></a> | Đăng bài chia sẻ | 1) Nội dung tối đa 2.000 ký tự; có thể đính kèm ảnh hoặc video, không trộn hai loại trong cùng bài. 2) Mặc định mỗi người đăng tối đa 10 bài tự do trong ngày. 3) Gửi lại cùng một yêu cầu đăng bài không tạo bản sao. 4) Khi chức năng bảng tin bị tắt, hệ thống không cho đăng bài mới. | P |
| UC-SOC-02 <a id="uc-soc-02"></a> | Sửa hoặc xóa bài của mình | 1) Chỉ tác giả được chỉnh sửa bài của mình và bài đã sửa có dấu hiệu nhận biết. 2) Bài bị xóa không còn xuất hiện trên bảng tin. 3) Người khác không được sửa hoặc xóa bài của tác giả. | P |
| UC-SOC-03 <a id="uc-soc-03"></a> | Bày tỏ cảm xúc trên bài viết | 1) Hỗ trợ thích, yêu thích, vui, ngạc nhiên, buồn và tức giận. 2) Mỗi người có tối đa một cảm xúc trên một bài; chọn loại khác sẽ thay thế loại trước. 3) Người dùng có thể gỡ cảm xúc của mình. | P |
| UC-SOC-04 <a id="uc-soc-04"></a> | Bình luận và trả lời | 1) Giới hạn gửi bình luận mặc định là 10 lần mỗi phút. 2) Cho phép trả lời bình luận, thêm, đổi và gỡ cảm xúc trên bình luận. 3) Người viết được xóa bình luận của mình; quản trị viên có thể ẩn nội dung vi phạm. 4) Có thể xem thêm bình luận và các câu trả lời theo từng trang. | P |
| UC-SOC-05 <a id="uc-soc-05"></a> | Xem bảng tin và bài của tôi | 1) Danh sách có phân trang, ưu tiên bài xuất bản mới hơn. 2) Không hiển thị bài đã xóa, bị ẩn, chưa xuất bản hoặc bị loại theo quan hệ chặn hai chiều. 3) Bảng tin gồm bài chia sẻ và kết quả giải; bài tìm kèo được trình bày trong khu vực riêng. 4) Người chơi có thể lọc và xem các bài do mình đăng. | P |
| UC-SOC-06 <a id="uc-soc-06"></a> | Chia sẻ kết quả giải đấu | 1) Chỉ ban tổ chức hoặc người đạt nhóm bốn hạng đầu được chia sẻ kết quả khi giải đã hoàn tất. 2) Mỗi người chỉ tạo một bài kết quả cho mỗi giải. 3) Bài thể hiện thông tin giải và thành tích liên quan, đồng thời tuân thủ quy tắc sửa, xóa và báo cáo của bảng tin. | P, O |

### 3.5. Tìm kèo và tổ chức buổi chơi

**Bảng 3.4. Ca sử dụng nhóm tìm kèo và tổ chức buổi chơi**

| Mã | Ca sử dụng | Tiêu chí chấp nhận (AC) | Tác nhân |
|---|---|---|---|
| UC-MM-01 <a id="uc-mm-01"></a> | Tạo bài tuyển người | 1) Chủ nhập thời gian, thời lượng 1–1.440 phút, khu vực, khoảng trình độ và số người cần tuyển lớn hơn 0; số tuyển không bao gồm chủ. 2) Chọn phí cố định hoặc chia chi phí thực tế và hình thức thu qua ví hoặc trực tiếp. 3) Phí cố định cần mức chung; chi phí thực tế có thể chưa có bảng ước tính ban đầu. 4) Chi tiết sân là tùy chọn. 5) Bài chỉ được công bố khi chủ xác nhận xuất bản; số kèo mở mặc định tối đa 3. | P |
| UC-MM-02 <a id="uc-mm-02"></a> | Tìm và lọc kèo | 1) Có thể lọc theo khu vực, thời gian, trình độ và số suất còn lại. 2) Suất đã nhận chỉ tính người được chấp nhận, không tính chủ và yêu cầu đang chờ. 3) Không nhận thêm người sau giờ bắt đầu, khi đóng tuyển hoặc đã hết suất. | P |
| UC-MM-03 <a id="uc-mm-03"></a> | Xin tham gia hoặc hủy yêu cầu đang chờ | 1) Người chơi gửi yêu cầu tham gia kèo còn tuyển và đáp ứng điều kiện. 2) Không gửi yêu cầu giữa hai người có quan hệ chặn hoặc khi lịch cam kết xung đột. 3) Người gửi có thể hủy yêu cầu còn chờ. 4) Yêu cầu đang chờ chưa giữ suất tham gia. | P |
| UC-MM-04 <a id="uc-mm-04"></a> | Mời người chơi | 1) Chỉ chủ kèo được mời người đáp ứng điều kiện tham gia. 2) Người nhận được chấp nhận hoặc từ chối lời mời. 3) Chấp nhận chỉ thành công khi còn suất và lịch không xung đột. 4) Lời mời hết hạn hoặc không còn hiệu lực không được chấp nhận. | P |
| UC-MM-05 <a id="uc-mm-05"></a> | Duyệt yêu cầu tham gia | 1) Chỉ chủ kèo được chấp nhận hoặc từ chối yêu cầu gửi đến. 2) Chấp nhận phải kiểm tra lại suất trống, trình độ và lịch cam kết. 3) Yêu cầu được chấp nhận giữ một suất; yêu cầu bị từ chối không giữ suất. | P |
| UC-MM-06 <a id="uc-mm-06"></a> | Chốt danh sách buổi chơi | 1) Chỉ chủ kèo được chốt trước giờ bắt đầu; không bắt buộc đủ số tuyển hoặc đã có sân. 2) Chốt ghi nhận danh sách được nhận và tạo buổi chơi. 3) Chốt không thu tiền hoặc tự trừ ví của thành viên. 4) Các yêu cầu chưa được nhận được xử lý theo trạng thái tuyển của kèo. | P |
| UC-MM-07 <a id="uc-mm-07"></a> | Rút hoặc loại thành viên | 1) Trước giờ bắt đầu, thành viên chưa từng trả phí được tự rút. 2) Thành viên đã từng trả phí không được tự rút. 3) Chủ loại người đã trả phí phải phát sinh nghĩa vụ hoàn theo đúng nguồn đã thu. 4) Rút hoặc bị loại làm mất quyền truy cập nhóm chat của kèo; lịch sử tin nhắn được giữ. | P |
| UC-MM-08 <a id="uc-mm-08"></a> | Bổ sung hoặc thay đổi sân | 1) Chủ có thể chưa chọn sân, nhập sân ngoài hoặc gắn lịch đặt sân hợp lệ của mình. 2) Sân được chọn phải phù hợp điều kiện thời gian và quyền sở hữu lịch đặt. 3) Thay đổi sân giữ lịch sử liên kết; hủy lịch đặt sân không tự hủy buổi chơi. | P |
| UC-MM-09 <a id="uc-mm-09"></a> | Chủ động thanh toán phí tham gia | 1) Thành viên chỉ xác nhận trả ví cho phần phí của chính mình. 2) Chủ ghi nhận khoản thu trực tiếp; người chơi vẫn có thể chủ động trả ví khi bài chọn thu trực tiếp. 3) Thiếu số dư làm thanh toán thất bại nhưng giữ nguyên suất tham gia. 4) Yêu cầu thanh toán lặp không thu hai lần; chốt, duyệt hoặc đến giờ không thay thế xác nhận trả tiền. | P |
| UC-MM-10 <a id="uc-mm-10"></a> | Tạo nhóm chat buổi chơi | 1) Chủ kèo tạo nhóm chat gắn với buổi và danh sách thành viên hợp lệ. 2) Thành viên rút hoặc bị loại bị gỡ quyền nhóm; các nhóm độc lập không bị ảnh hưởng. | P |
| UC-MM-11 <a id="uc-mm-11"></a> | Tự chuyển trạng thái buổi chơi | 1) Kèo chưa chốt khi đến giờ bắt đầu được đánh dấu hết hạn. 2) Kèo đã chốt bắt đầu và hoàn tất theo thời gian của buổi. 3) Không tự hủy vì thiếu chi tiết sân hoặc thiếu người và không tự thu phí khi đến giờ. 4) Việc tuyển bù không làm mất những người đã được nhận. 5) Hệ thống xử lý định kỳ và quét bù khi hoạt động trở lại. | H |
| UC-MM-12 <a id="uc-mm-12"></a> | Mở tuyển bù và chốt bổ sung | 1) Chủ có thể mở lại tuyển trước giờ bắt đầu khi điều kiện kèo cho phép. 2) Mở tuyển bù giữ nguyên buổi chơi và danh sách thành viên đã được nhận. 3) Rút hoặc loại thành viên không tự động mở tuyển. 4) Chốt bổ sung cập nhật danh sách mà không tự trừ ví. | P |
| UC-MM-13 <a id="uc-mm-13"></a> | Lập và quyết toán chi phí thực tế | 1) Chủ lập bảng ước tính hoặc chi thực tế cho mô hình chia chi phí thực tế. 2) Số người chia gồm chủ và thành viên, có thể ghi thêm người ngoài hệ thống. 3) Chia theo đồng nguyên, phần dư do chủ chịu. 4) Chỉ quyết toán sau giờ kết thúc; khoản thừa tạo nghĩa vụ hoàn theo nguồn thu, khoản thiếu do thành viên chủ động trả. | P |
| UC-MM-14 <a id="uc-mm-14"></a> | Hoàn phí và nhận tiền buổi chơi | 1) Hoàn phí phải gắn với khoản thu gốc, không vượt số còn được hoàn. 2) Tiền thu trực tiếp được hoàn trực tiếp; không cộng ví thay cho khoản trả ngoài. 3) Chủ chỉ nhận tiền ví sau giờ kết thúc, kèo không bị hủy và chi phí thực tế đã được quyết toán nếu áp dụng. 4) Số được nhận phải trừ khoản đã nhận và nghĩa vụ hoàn còn tồn; nhận lặp không cộng ví hai lần. | P |
| UC-MM-15 <a id="uc-mm-15"></a> | Sửa hoặc hủy kèo | 1) Chỉ chủ được sửa hoặc hủy khi trạng thái và thời gian cho phép. 2) Thay đổi có ảnh hưởng tới người tham gia phải tuân thủ điều kiện khóa thông tin và thông báo liên quan. 3) Hủy kèo xử lý nghĩa vụ hoàn phí; việc hủy lịch đặt sân liên quan tuân thủ chính sách đặt sân riêng. 4) Lịch sử thành viên, thu và hoàn phí được giữ để tra cứu. | P |

### 3.6. Đặt sân

**Bảng 3.5. Ca sử dụng nhóm đặt sân**

| Mã | Ca sử dụng | Tiêu chí chấp nhận (AC) | Tác nhân |
|---|---|---|---|
| UC-BK-01 <a id="uc-bk-01"></a> | Tìm cơ sở và sân | 1) Tìm theo khu vực và các tiêu chí hỗ trợ trong danh sách sân. 2) Xem thông tin cơ sở, sân, ảnh đã duyệt và tiêu chuẩn được công bố. 3) Chỉ sân đủ điều kiện hoạt động được phép nhận đặt mới. | P |
| UC-BK-02 <a id="uc-bk-02"></a> | Xem giá và khung giờ trống | 1) Xem lịch khả dụng theo sân và ngày; tự làm mới mỗi 8 giây khi màn hình hoạt động. 2) Khung giờ không đủ bảng giá hoặc bị khóa không được chọn để đặt. 3) Giá được tính theo các khoảng giá bao phủ thời gian đã chọn. | P |
| UC-BK-03 <a id="uc-bk-03"></a> | Tạo lịch đặt và giữ chỗ | 1) Thời lượng mặc định 60–180 phút, bước 5 phút, đặt trước tối đa 7 ngày. 2) Tạo thành công giữ chỗ ở trạng thái chờ thanh toán trong 10 phút. 3) Không tạo lịch chồng thời gian với lịch còn hiệu lực hoặc khóa bảo trì. 4) Giá tại thời điểm tạo được giữ cho lịch đặt đó; vượt giới hạn lịch hoạt động phải bị từ chối. | P |
| UC-BK-04 <a id="uc-bk-04"></a> | Thanh toán lịch đặt bằng ví | 1) Chỉ người có quyền thanh toán lịch đặt được xác nhận trả tiền. 2) Thành công trừ ví đúng số tiền và chuyển lịch đặt sang đã xác nhận; doanh thu chủ sân theo BR-WL-07. 3) Thiếu số dư không xác nhận lịch đặt và cho phép chuyển sang nạp ví. 4) Yêu cầu lặp không thu hai lần. 5) Không thanh toán hoặc mở lại lịch đã hết hạn; khoản tiền đến muộn phải được xử lý hoàn theo quy tắc. | P |
| UC-BK-05 <a id="uc-bk-05"></a> | Hủy lịch đặt sân | 1) Lịch chưa thanh toán được hủy và nhả chỗ mà không phát sinh hoàn tiền. 2) Lịch đã thanh toán được hoàn 100% về ví nếu cấu hình cho hủy và còn trong hạn cho phép. 3) Mặc định người chơi chỉ hủy trước giờ bắt đầu; lịch đang diễn ra không được tự hủy. | P |
| UC-BK-06 <a id="uc-bk-06"></a> | Xem lịch đặt của tôi | 1) Chỉ xem lịch thuộc quyền của mình. 2) Lọc trạng thái, ngày, khu vực, từ khóa, sắp tới hoặc đã qua. 3) Có phân trang và sắp theo thời điểm tạo, thời điểm chơi hoặc số tiền. | P |
| UC-BK-07 <a id="uc-bk-07"></a> | Tự chuyển trạng thái lịch đặt | 1) Đến giờ bắt đầu, lịch đã xác nhận chuyển sang đang diễn ra. 2) Đến giờ kết thúc, lịch đang diễn ra chuyển sang hoàn tất. 3) Lịch chưa trả tiền quá hạn bị hết hạn và nhả chỗ. 4) Chu kỳ xử lý mặc định 60 giây; có quét bù sau khi khởi động. | H |

### 3.7. Quản lý cơ sở của chủ sân

**Bảng 3.6. Ca sử dụng nhóm quản lý cơ sở của chủ sân**

| Mã | Ca sử dụng | Tiêu chí chấp nhận (AC) | Tác nhân |
|---|---|---|---|
| UC-OWN-01 <a id="uc-own-01"></a> | Đăng ký cơ sở và sân | 1) Cơ sở mới ở trạng thái chờ duyệt, chưa nhận đặt. 2) Quản trị viên duyệt thì cơ sở hoạt động; từ chối phải có lý do, chủ được sửa và nộp lại. 3) Đổi địa chỉ cơ sở đã duyệt phải qua xét duyệt; địa chỉ cũ tiếp tục có hiệu lực trong khi chờ. | C |
| UC-OWN-02 <a id="uc-own-02"></a> | Quản lý sân, giờ mở cửa và bảng giá | 1) Chủ chỉ quản lý sân thuộc cơ sở của mình; thay bảng giá không đổi giá lịch đã tạo. 2) Không được đổi giờ mở cửa làm mất khung giờ của lịch tương lai hoặc đang diễn ra. | C |
| UC-OWN-03 <a id="uc-own-03"></a> | Xem lịch và danh sách đặt sân | 1) Chỉ xem và quản lý cơ sở thuộc quyền mình. 2) Lịch đặt đủ điều kiện được xác nhận theo thanh toán, không qua bước chủ duyệt từng lịch. | C |
| UC-OWN-04 <a id="uc-own-04"></a> | Khóa sân để bảo trì | 1) Chủ đặt khoảng khóa trong tối đa 90 ngày tới theo cấu hình. 2) Từ chối nếu chồng lịch còn hiệu lực, kể cả đang diễn ra; lịch giữ chỗ đã hết hạn không chặn. 3) Chủ có thể gỡ khoảng khóa hợp lệ. | C |
| UC-OWN-05 <a id="uc-own-05"></a> | Hủy lịch do sự cố sân | 1) Chỉ hủy lịch của sân mình trong thời hạn và theo công tắc cho phép, bắt buộc nêu lý do. 2) Lịch đã trả ví được hoàn về ví người trả; tài khoản liên quan nhận thông báo. | C |
| UC-OWN-06 <a id="uc-own-06"></a> | Đề nghị xác minh tiêu chuẩn sân | 1) Chủ gửi yêu cầu kèm ảnh minh chứng. 2) Mỗi sân và tiêu chuẩn chỉ có một yêu cầu đang hoạt động; quản trị viên duyệt hoặc từ chối. | C |
| UC-OWN-07 <a id="uc-own-07"></a> | Tiếp nhận cơ sở nhập sẵn | 1) Chỉ cơ sở chưa được xác nhận mới được yêu cầu tiếp nhận; không có nhiều yêu cầu đồng thời còn hiệu lực. 2) Quản trị viên duyệt chủ tiếp nhận hợp lệ. 3) Chủ kiểm tra danh sách sân, giờ và giá trước khi xác nhận; sân hoạt động phải có giá hợp lệ. 4) Thông tin đã thay đổi trong lúc xem phải được tải lại trước khi xác nhận. | C, A |
| UC-OWN-08 <a id="uc-own-08"></a> | Xem doanh thu và rút tiền | 1) Doanh thu ghi vào ví sau thanh toán thành công khi bật tự kết chuyển; nếu tắt thì chờ quản trị viên duyệt. 2) Khi lịch được hoàn tiền, kết chuyển chờ bị từ chối hoặc khoản đã cộng được đảo khi đủ điều kiện số dư. 3) Rút tiền yêu cầu PIN, theo chế độ tự duyệt hoặc quản trị viên duyệt; quản trị viên xác nhận đã chi. | C |
| UC-OWN-09 <a id="uc-own-09"></a> | Đặt sân hộ khách | 1) Chỉ tạo trên sân mình sở hữu. 2) Khách có tài khoản được tìm theo email, phải là người chơi đang hoạt động; lịch chờ khách tự trả tiền. 3) Khách vãng lai lưu tên và điện thoại; lịch được xác nhận ngay, không có hạn chờ trả ví và không tự trừ ví. 4) Cả hai loại đều kiểm tra giá và chống trùng lịch; hủy lịch không có thanh toán ví không phát sinh hoàn ví. | C |
| UC-OWN-10 <a id="uc-own-10"></a> | Quản lý ảnh cơ sở | 1) Khi tạo hoặc nộp lại cơ sở, ảnh phải tuân thủ số lượng và định dạng cho phép. 2) Thay ảnh cơ sở đã duyệt tạo đề xuất chờ xét; ảnh đang công bố giữ nguyên đến khi đề xuất được duyệt. 3) Chủ có thể rút đề xuất còn chờ. 4) Giới hạn ảnh được lấy theo chính sách đang áp dụng. | C |
| UC-OWN-11 <a id="uc-own-11"></a> | Yêu cầu xóa hoặc nộp lại sân | 1) Yêu cầu xóa sân phải được xét duyệt và không xóa lịch sử đặt sân. 2) Quản trị viên xem xét điều kiện sân và lịch liên quan. 3) Chủ có thể nộp lại khi hợp lệ và xem lịch sử xét duyệt. | C, A |
| UC-OWN-12 <a id="uc-own-12"></a> | Quản lý tài khoản chủ sân | 1) Chủ sân xem hồ sơ và sửa số điện thoại liên hệ của mình; số gồm 7–15 chữ số, có thể bắt đầu bằng dấu +. Thay đổi có hiệu lực ngay, không cần xét duyệt. 2) Đổi mật khẩu và quản lý ngân hàng, PIN tuân thủ các quy tắc tài khoản và ví. 3) Không được sửa vai trò hoặc dữ liệu của tài khoản khác. | C |

### 3.8. Ví và thanh toán

**Bảng 3.7. Ca sử dụng nhóm ví và thanh toán**

| Mã | Ca sử dụng | Tiêu chí chấp nhận (AC) | Tác nhân |
|---|---|---|---|
| UC-WAL-01 <a id="uc-wal-01"></a> | Xem ví và lịch sử | 1) Hiển thị số dư và số dư khả dụng sau khi trừ khoản đang giữ. 2) Lịch sử thu, chi có phân trang và ưu tiên giao dịch mới hơn. | P, C |
| UC-WAL-02 <a id="uc-wal-02"></a> | Nạp tiền vào ví | 1) Tạo yêu cầu nạp với mã tham chiếu riêng và hướng dẫn chuyển khoản. 2) Thông báo ngân hàng hợp lệ chỉ cộng tiền một lần cho một giao dịch. 3) Sai số tiền hoặc tham chiếu không khớp không tự cộng ví và được ghi nhận để đối soát. 4) Quản trị viên có thể đối soát và xử lý khoản chưa khớp. 5) Yêu cầu chưa hoàn tất quá hạn được đánh dấu hết hạn; mặc định 15 phút. | P |
| UC-WAL-03 <a id="uc-wal-03"></a> | Quản lý ngân hàng và rút tiền | 1) Người dùng quản lý nhiều tài khoản ngân hàng và chọn một tài khoản mặc định. 2) Rút tiền yêu cầu PIN đúng và giữ trước số tiền cần rút. 3) Yêu cầu được tự duyệt hoặc chờ quản trị viên theo cấu hình; chỉ ghi đã chi khi quản trị viên xác nhận. 4) Từ chối hoặc thất bại phải giải phóng khoản giữ. 5) Yêu cầu chờ hoặc đã duyệt quá hạn bị thất bại và nhả tiền giữ; mặc định hạn xử lý 15 phút. | P, C |
| UC-WAL-04 <a id="uc-wal-04"></a> | Hoàn tiền về ví | 1) Khoản hoàn có trạng thái chờ, đang xử lý, thành công hoặc thất bại. 2) Xử lý định kỳ mỗi 60 giây; quản trị viên được thử lại khoản thất bại mà không hoàn trùng. | H |

### 3.9. Giải đấu

**Bảng 3.8. Ca sử dụng nhóm giải đấu**

| Mã | Ca sử dụng | Tiêu chí chấp nhận (AC) | Tác nhân |
|---|---|---|---|
| UC-TRN-01 <a id="uc-trn-01"></a> | Tạo giải chuyên nghiệp | 1) Người chơi tạo giải nháp và trở thành ban tổ chức trong phạm vi giải đó. 2) Giới hạn 2–128 đăng ký, 1–20 sân ảo, 10–180 phút mỗi trận, nghỉ 0–240 phút. 3) Khoảng trình độ và khung giờ thi đấu phải hợp lệ. 4) Lệ phí không âm và không được đổi sau khi có đăng ký đầu tiên. | P, O |
| UC-TRN-02 <a id="uc-trn-02"></a> | Mở và đóng đăng ký | 1) Chuyển trạng thái phải dựa trên phiên bản thông tin hiện tại; dữ liệu cũ yêu cầu tải lại. 2) Hệ thống tự đóng khi hết hạn đăng ký. 3) Đóng với dưới hai đăng ký làm giải bị hủy và hoàn lệ phí. | O, H |
| UC-TRN-03 <a id="uc-trn-03"></a> | Đăng ký giải đơn | 1) Chỉ đăng ký trong thời hạn, đúng loại giải, còn suất và đáp ứng khoảng trình độ. 2) Đăng ký thành công xác nhận ngay và thu lệ phí từ ví người đăng ký. 3) Thiếu số dư làm toàn bộ đăng ký thất bại và thông báo khoản cần nạp. 4) Một người chỉ có một đăng ký được xác nhận trong mỗi giải. 5) Rút trước khi đóng đăng ký được hoàn 100% lệ phí. | P |
| UC-TRN-04 <a id="uc-trn-04"></a> | Lập đội đôi và mời đồng đội | 1) Đội trưởng tạo đội và mời đúng một người đủ điều kiện bằng tìm kiếm hoặc liên kết mời. 2) Lời mời hết hạn sau 1.440 phút. 3) Đội đủ hai người mới đăng ký; đội trưởng trả lệ phí bằng ví của mình. 4) Một người chỉ thuộc một đội đang hoạt động trong một giải. | P |
| UC-TRN-05 <a id="uc-trn-05"></a> | Xếp hạt giống và bốc thăm | 1) Gợi ý hạt giống ưu tiên bậc trình độ, sau đó điểm phong độ; trường hợp hòa có thứ tự ổn định của giải. 2) Số hạt giống phải duy nhất và là số nguyên dương. 3) Cần ít nhất hai đăng ký để tạo nhánh và lịch; thành công đưa giải sang sẵn sàng. 4) Sau bốc thăm không được bốc lại hoặc đổi hạt giống. | O |
| UC-TRN-06 <a id="uc-trn-06"></a> | Xem và chỉnh lịch thi đấu | 1) Lịch tự động dùng nhãn sân ảo, tránh trùng sân và người, bảo đảm thời gian nghỉ và khung giờ mỗi ngày. 2) Cho sửa giờ và nhãn sân của trận chưa bắt đầu; xung đột được cảnh báo nhưng không chặn lưu. 3) Xếp lại tự động giữ các trận đã hoặc đang diễn ra. | O |
| UC-TRN-07 <a id="uc-trn-07"></a> | Bắt đầu trận và nhập kết quả | 1) Trận thắng hai trong tối đa ba set; điểm set theo BR-TR-07, sai phải thông báo lý do. 2) Cho ghi vắng mặt hoặc chấn thương; trường hợp chấn thương giữ các set đã đánh. 3) Người thắng được chuyển sang trận kế tiếp. 4) Trận đầu tiên bắt đầu làm giải chuyển sang đang diễn ra. | O |
| UC-TRN-08 <a id="uc-trn-08"></a> | Sửa kết quả | 1) Chỉ sửa khi trận kế tiếp chưa bắt đầu. 2) Giải đã hoàn tất chỉ sửa trong 48 giờ; không sửa kết quả làm thay người ở trận tiếp theo đã bắt đầu, điểm thành tích và trình độ được tính lại theo kết quả hợp lệ. | O |
| UC-TRN-09 <a id="uc-trn-09"></a> | Hoàn tất giải | 1) Chỉ hoàn tất khi chung kết đã có người thắng. 2) Lệ phí của đăng ký còn được xác nhận được chuyển cho ban tổ chức đúng một lần. 3) Ghi nhận thành tích và cập nhật phong độ, bậc trình độ cho người đã thi đấu. 4) Tự hoàn tất sau ba ngày nếu chung kết đã xong; tự hủy và hoàn tiền sau 14 ngày nếu chưa hoàn tất theo điều kiện thời gian của giải. | O, H |
| UC-TRN-10 <a id="uc-trn-10"></a> | Theo dõi nhánh, lịch và kết quả | 1) Yêu cầu đăng nhập; giải nháp chỉ ban tổ chức và quản trị viên được xem. 2) Người chơi nhận cập nhật trực tiếp; khi mất kênh trực tiếp, giải sẵn sàng hoặc đang diễn ra được làm mới mỗi 30 giây. 3) Người tham gia nhận nhắc trước 30 phút khi sắp tới trận của mình. | P, C, A |
| UC-TRN-11 <a id="uc-trn-11"></a> | Xem bảng xếp hạng và trình độ | 1) Bảng xếp hạng yêu cầu đăng nhập, tách đơn và đôi, có lọc bậc và phân trang. 2) Điểm tổng hợp từ bốn giải tốt nhất trong 12 tháng, theo hạng đạt được, độ mạnh và quy mô giải. 3) Người chơi nhận thông báo đổi bậc; điểm phong độ chi tiết chỉ chủ hồ sơ được xem. | P, C, A |
| UC-TRN-12 <a id="uc-trn-12"></a> | Hủy giải | 1) Ban tổ chức hủy trước khi giải diễn ra; quản trị viên hủy giải chưa kết thúc và phải nêu lý do. 2) Mọi đăng ký còn được xác nhận được hoàn 100% về ví người trả. 3) Ban tổ chức không nhận lệ phí khi giải bị hủy. | O, A |
| UC-TRN-13 <a id="uc-trn-13"></a> | Loại đăng ký khỏi giải | 1) Chỉ thực hiện trước bốc thăm và phải có lý do. 2) Hoàn toàn bộ lệ phí, thông báo và gỡ người bị loại khỏi nhóm chat giải. | O |
| UC-TRN-14 <a id="uc-trn-14"></a> | Trao đổi trong nhóm giải | 1) Nhóm được tạo khi đóng đăng ký với ít nhất hai đăng ký. 2) Nhóm chuyển chỉ đọc khi giải hủy hoặc sau 30 ngày kể từ hoàn tất. | P, O |

### 3.10. Nhắn tin

**Bảng 3.9. Ca sử dụng nhóm nhắn tin**

| Mã | Ca sử dụng | Tiêu chí chấp nhận (AC) | Tác nhân |
|---|---|---|---|
| UC-MSG-01 <a id="uc-msg-01"></a> | Nhắn tin riêng | 1) Mặc định tối đa 20 hội thoại mới mỗi ngày và 30 tin mỗi phút. 2) Tin mới được chuyển trực tiếp; sau mất kết nối phải đồng bộ được tin còn thiếu. | P |
| UC-MSG-02 <a id="uc-msg-02"></a> | Tạo và quản lý nhóm | 1) Nhóm mặc định tối đa 50 thành viên. 2) Chủ nhóm quản lý thành viên và giải tán nhóm; thành viên có thể tự rời. | P |
| UC-MSG-03 <a id="uc-msg-03"></a> | Gửi tệp đính kèm | 1) Chỉ người có quyền trong hội thoại được đọc tệp, kể cả khi biết liên kết tải. 2) Tệp văn phòng không hợp lệ bị từ chối. 3) Video theo UC-MED-01 và quyền của hội thoại. | P |
| UC-MSG-04 <a id="uc-msg-04"></a> | Cảm xúc, thu hồi và ẩn tin | 1) Người chơi thêm hoặc gỡ cảm xúc và thu hồi tin của mình theo quyền. 2) Ẩn tin chỉ ảnh hưởng người thực hiện, không làm mất tin của người khác. | P |
| UC-MSG-05 <a id="uc-msg-05"></a> | Xem trực tuyến, đang nhập và chưa đọc | 1) Khi tab hiển thị, trình duyệt gửi tín hiệu hiện diện mỗi 25 giây. 2) Đánh dấu đã đọc cập nhật số chưa đọc của người dùng. | P |
| UC-MSG-06 <a id="uc-msg-06"></a> | Chặn người dùng | 1) Chặn có hiệu lực hai chiều đối với nhắn tin và xin tham gia, mời kèo giữa hai người. 2) Người chơi xem danh sách và bỏ chặn được. | P |

### 3.11. Thông báo

**Bảng 3.10. Ca sử dụng nhóm thông báo**

| Mã | Ca sử dụng | Tiêu chí chấp nhận (AC) | Tác nhân |
|---|---|---|---|
| UC-NTF-01 <a id="uc-ntf-01"></a> | Nhận và đọc thông báo | 1) Người dùng xem thông báo gửi cho mình. 2) Khi tab hiển thị, danh sách chưa đọc được làm mới mỗi 30 giây. 3) Có thể đánh dấu đã đọc từng thông báo. | P, C, A |

### 3.12. Báo cáo vi phạm

**Bảng 3.11. Ca sử dụng nhóm báo cáo vi phạm**

| Mã | Ca sử dụng | Tiêu chí chấp nhận (AC) | Tác nhân |
|---|---|---|---|
| UC-RPT-01 <a id="uc-rpt-01"></a> | Gửi báo cáo vi phạm | 1) Mỗi báo cáo chỉ hướng đến một người chơi, cơ sở, giải đấu, bài viết, bình luận hoặc tin nhắn. 2) Có thể đính kèm ảnh minh chứng. 3) Mặc định có năm người khác nhau báo cáo cùng đối tượng trong 24 giờ thì cảnh báo mức cao cho quản trị viên. | P, C |

### 3.13. Quản trị hệ thống

**Bảng 3.12. Ca sử dụng nhóm quản trị hệ thống**

| Mã | Ca sử dụng | Tiêu chí chấp nhận (AC) | Tác nhân |
|---|---|---|---|
| UC-ADM-01 <a id="uc-adm-01"></a> | Quản lý tài khoản | 1) Tạo tài khoản chủ sân hoặc quản trị viên; khóa, mở khóa, xóa mềm và thao tác hàng loạt theo quyền. 2) Tài khoản được bảo vệ không bị xử lý hàng loạt. 3) Thao tác phải lưu người thực hiện, thời điểm và nội dung thay đổi. | A |
| UC-ADM-02 <a id="uc-adm-02"></a> | Duyệt cơ sở, sân và tiêu chuẩn | 1) Hàng chờ thể hiện danh sách và số lượng cần duyệt. 2) Từ chối bắt buộc có lý do. 3) Duyệt hoặc từ chối cập nhật trạng thái và lưu lịch sử xét duyệt. | A |
| UC-ADM-03 <a id="uc-adm-03"></a> | Xử lý báo cáo vi phạm | 1) Chỉ người có quyền quản trị được xem báo cáo và minh chứng riêng tư. 2) Cho phép ẩn bài hoặc bình luận vi phạm. | A |
| UC-ADM-04 <a id="uc-adm-04"></a> | Quản lý tài chính | 1) Xem tổng quan dòng tiền, giao dịch và ví từng người. 2) Duyệt, từ chối hoặc đánh dấu đã chi yêu cầu rút tiền. 3) Ghi có, ghi nợ thủ công bắt buộc có lý do. 4) Thử lại hoàn tiền, đối soát và xuất báo cáo theo quyền. 5) Mọi thao tác điều chỉnh tài chính phải lưu dấu vết kiểm toán. | A |
| UC-ADM-05 <a id="uc-adm-05"></a> | Quản lý cấu hình | 1) Mỗi tham số có kiểu, mặc định và giới hạn cho phép. 2) Giá trị sai kiểu hoặc ngoài ngưỡng phải bị từ chối. 3) Mọi thay đổi phải lưu giá trị trước, sau, người và thời điểm thay đổi. | A |
| UC-ADM-06 <a id="uc-adm-06"></a> | Xem tổng quan vận hành | 1) Hiển thị chỉ số và biểu đồ về người dùng, đặt sân, doanh thu và giải đấu. | A |
| UC-ADM-07 <a id="uc-adm-07"></a> | Hủy giải vi phạm | 1) Áp dụng điều kiện hủy giải tại UC-TRN-12; quản trị viên không nhập kết quả hoặc điều hành thay ban tổ chức. | A |
| UC-ADM-08 <a id="uc-adm-08"></a> | Tìm kiếm dữ liệu quản trị | 1) Tìm nhanh các đối tượng được hỗ trợ trong phạm vi quản trị. 2) Kết quả được giới hạn theo loại và quyền truy cập. 3) Chọn kết quả dẫn đến màn hình quản lý đối tượng tương ứng. | A |

### 3.14. Đánh giá người chơi

**Bảng 3.13. Ca sử dụng nhóm đánh giá người chơi**

| Mã | Ca sử dụng | Tiêu chí chấp nhận (AC) | Tác nhân |
|---|---|---|---|
| UC-RT-01 <a id="uc-rt-01"></a> | Gửi đánh giá người cùng trận | 1) Chỉ người tham gia trận giao lưu đã hoàn tất được gửi đánh giá. 2) Người được đánh giá phải cùng trận và khác người gửi. 3) Điểm kỹ năng, thái độ là số nguyên 1–5; nhận xét tối đa 500 ký tự, mỗi yêu cầu từ một đến ba người khác nhau. 4) Mỗi người chỉ đánh giá một người khác một lần trong cùng trận; gửi lặp không tạo đánh giá trùng. 5) Không đánh giá trận giải; đánh giá chỉ tham khảo, không nâng hoặc hạ bậc trình độ. | P |
| UC-RT-02 <a id="uc-rt-02"></a> | Xem lịch sử và tổng hợp đánh giá | 1) Người chơi xem lịch sử đã gửi của mình; thông tin người chưa được đánh giá chỉ cung cấp cho người đủ quyền trong trận. 2) Hồ sơ thể hiện số đánh giá, điểm kỹ năng, thái độ tổng hợp theo quyền xem. 3) Dưới ba đánh giá, người khác không được xem điểm trung bình và phân bố; chủ hồ sơ và quản trị viên được xem theo quyền. 4) Không có đánh giá thì không hiển thị điểm trung bình giả định; giao diện sau trận dẫn đến lịch sử đã gửi, không có biểu mẫu gửi mới. | P, A |
| UC-RT-03 <a id="uc-rt-03"></a> | Tra cứu đánh giá phục vụ quản trị | 1) Quản trị viên tra cứu lịch sử đã gửi hoặc đã nhận theo quyền. 2) Lịch sử thay đổi trình độ được tra cứu riêng với nội dung đánh giá. 3) Tra cứu không tạo thay đổi điểm hoặc bậc trình độ. | A |

### 3.15. Hợp tác chủ sân

**Bảng 3.14. Ca sử dụng nhóm hợp tác chủ sân**

| Mã | Ca sử dụng | Tiêu chí chấp nhận (AC) | Tác nhân |
|---|---|---|---|
| UC-PAR-01 <a id="uc-par-01"></a> | Gửi đề nghị hợp tác | 1) Không cần đăng nhập; cung cấp tên, email, điện thoại, cơ sở, địa chỉ và số sân dự kiến 1–50. 2) Email đã có tài khoản không được dùng để tự chuyển vai trò. 3) Mỗi email tối đa một yêu cầu đang chờ hoặc đã liên hệ. 4) Có giới hạn chống gửi liên tục và email xác nhận tiếp nhận. | K |
| UC-PAR-02 <a id="uc-par-02"></a> | Xử lý đề nghị hợp tác | 1) Xem danh sách, chi tiết, ghi chú, số lượng chờ và đánh dấu đã liên hệ. 2) Duyệt tạo tài khoản chủ sân và gửi hướng dẫn thiết lập mật khẩu; cơ sở vẫn phải xét duyệt riêng. 3) Từ chối bắt buộc lý do và thông báo qua email. 4) Lưu người và thời điểm xử lý. | A |

### 3.16. Ảnh và video dùng chung

**Bảng 3.15. Ca sử dụng nhóm ảnh và video dùng chung**

| Mã | Ca sử dụng | Tiêu chí chấp nhận (AC) | Tác nhân |
|---|---|---|---|
| UC-MED-01 <a id="uc-med-01"></a> | Đính kèm video | 1) Tệp riêng tư phải kiểm tra quyền tại mỗi lần tải. 2) Mặc định tối đa 100 MiB mỗi video, hai video mỗi lần và năm phút mỗi video; giới hạn được cấu hình. 3) Không trộn ảnh và video trong một nội dung. 4) Video hợp lệ được xử lý và có ảnh xem trước; danh sách không tự phát khi cuộn. 5) Tắt gửi video mới không làm mất quyền xem video đã có. | P |

### 3.17. Danh mục khu vực

**Bảng 3.16. Ca sử dụng nhóm danh mục khu vực**

| Mã | Ca sử dụng | Tiêu chí chấp nhận (AC) | Tác nhân |
|---|---|---|---|
| UC-LOC-01 <a id="uc-loc-01"></a> | Chọn khu vực hành chính | 1) Chọn tỉnh, thành phố và phường, xã từ danh mục thống nhất. 2) Phường, xã phải thuộc tỉnh, thành phố đã chọn; tổ hợp sai bị từ chối. 3) Các chức năng có địa chỉ sử dụng cùng mã khu vực, cho phép để trống cấp phường, xã khi nghiệp vụ không bắt buộc. | K, P, C, A |

### 3.18. Luồng các ca sử dụng trọng yếu

**Bảng 3.17. Đăng nhập (UC-AUTH-02)**

| Thành phần | Đặc tả |
|---|---|
| Tiền điều kiện | Người dùng đã có tài khoản. |
| Kích hoạt | Tác nhân chọn chức năng và gửi xác nhận thao tác. |
| Luồng chính | 1. Nhập email và mật khẩu. 2. Hệ thống kiểm tra thông tin và trạng thái tài khoản. 3. Nếu hợp lệ, hệ thống đăng nhập và chuyển tới vùng chức năng phù hợp. |
| Luồng thay thế và ngoại lệ | Sai thông tin: thông báo chung; quá số lần: khóa tạm và báo thời gian thử lại; tài khoản hạn chế: từ chối; bắt buộc đổi mật khẩu: chuyển sang UC-AUTH-05. |
| Hậu điều kiện | Được thiết lập phiên truy cập đúng vai trò hoặc nhận thông báo từ chối. |

**Bảng 3.18. Đặt và thanh toán sân (UC-BK-03, UC-BK-04)**

| Thành phần | Đặc tả |
|---|---|
| Tiền điều kiện | Người chơi đã đăng nhập; sân có giá và nhận đặt trong khung giờ chọn. |
| Kích hoạt | Tác nhân chọn chức năng và gửi xác nhận thao tác. |
| Luồng chính | 1. Chọn sân, ngày, giờ và thời lượng. 2. Xem giá. 3. Xác nhận tạo lịch giữ chỗ. 4. Xem thời hạn thanh toán. 5. Chủ động trả bằng ví. 6. Hệ thống kiểm tra lại hiệu lực và số dư. 7. Xác nhận lịch và ghi giao dịch để tra cứu. |
| Luồng thay thế và ngoại lệ | Sân vừa được người khác đặt: từ chối và yêu cầu chọn lại; thiếu tiền: giữ trạng thái chờ trong hạn và cho nạp ví; hết hạn: nhả chỗ, không mở lại; gửi lặp: trả kết quả phù hợp mà không thu thêm. |
| Hậu điều kiện | Lịch được xác nhận sau thanh toán, hoặc không phát sinh trừ tiền nếu thao tác không thành công. |

**Bảng 3.19. Xin tham gia và chốt kèo (UC-MM-03, UC-MM-05, UC-MM-06)**

| Thành phần | Đặc tả |
|---|---|
| Tiền điều kiện | Kèo còn tuyển, chưa đến giờ; người gửi đáp ứng điều kiện. |
| Kích hoạt | Tác nhân chọn chức năng và gửi xác nhận thao tác. |
| Luồng chính | 1. Người chơi gửi yêu cầu. 2. Chủ xem và duyệt. 3. Hệ thống kiểm tra lại suất, lịch và trình độ. 4. Yêu cầu được nhận giữ một suất. 5. Chủ xác nhận chốt. 6. Hệ thống ghi nhận danh sách buổi và thông báo. |
| Luồng thay thế và ngoại lệ | Không còn suất, xung đột lịch hoặc không đủ điều kiện: từ chối nhận; người gửi hủy khi còn chờ; chủ có thể chốt khi chưa đủ số tuyển hoặc chưa có sân. Chốt không thu tiền. |
| Hậu điều kiện | Danh sách đã nhận và buổi chơi phản ánh đúng quyết định chủ kèo. |

**Bảng 3.20. Thanh toán, hoàn phí và chủ nhận tiền (UC-MM-09, UC-MM-14)**

| Thành phần | Đặc tả |
|---|---|
| Tiền điều kiện | Có phần phí hợp lệ; người thực hiện có quyền với thao tác tương ứng. |
| Kích hoạt | Tác nhân chọn chức năng và gửi xác nhận thao tác. |
| Luồng chính | 1. Thành viên xem phần phí và xác nhận trả ví; hoặc chủ ghi nhận thu trực tiếp. 2. Hệ thống xác nhận nguồn thu. 3. Khi phát sinh hoàn, xác định khoản thu gốc và số còn được hoàn. 4. Sau buổi, chủ xem khoản được nhận. 5. Hệ thống trừ các nghĩa vụ hoàn và khoản đã nhận trước khi trả ví chủ. |
| Luồng thay thế và ngoại lệ | Thiếu tiền: không thu, vẫn giữ suất; tiền trực tiếp chỉ hoàn theo nguồn trực tiếp; chi phí thực tế chưa quyết toán hoặc kèo hủy: không nhận tiền; thay đổi đồng thời: tải lại số hiện hành. |
| Hậu điều kiện | Mỗi khoản thu, hoàn hoặc nhận có kết quả rõ ràng và không được ghi hai lần. |

**Bảng 3.21. Chủ sân đặt hộ khách (UC-OWN-09)**

| Thành phần | Đặc tả |
|---|---|
| Tiền điều kiện | Chủ đã đăng nhập và sở hữu sân cần đặt. |
| Kích hoạt | Tác nhân chọn chức năng và gửi xác nhận thao tác. |
| Luồng chính | 1. Chọn sân và khung giờ. 2. Chọn khách có tài khoản hoặc khách vãng lai. 3. Với tài khoản, nhập email người chơi đang hoạt động; với khách vãng lai, nhập tên và điện thoại. 4. Xác nhận giá và tạo lịch. 5. Hệ thống tạo lịch chờ khách trả ví hoặc lịch khách vãng lai được xác nhận ngay. |
| Luồng thay thế và ngoại lệ | Tài khoản không hợp lệ: từ chối; trùng lịch hoặc thiếu giá: từ chối; khách vãng lai không bị tự trừ ví và không có hoàn ví khi chưa có khoản trả ví. |
| Hậu điều kiện | Lịch đúng loại khách được tạo nếu giá và thời gian còn hợp lệ. |

**Bảng 3.22. Đăng ký và trả lệ phí giải (UC-TRN-03, UC-TRN-04)**

| Thành phần | Đặc tả |
|---|---|
| Tiền điều kiện | Giải còn đăng ký, chưa hết hạn và người chơi hoặc đội đáp ứng điều kiện. |
| Kích hoạt | Tác nhân chọn chức năng và gửi xác nhận thao tác. |
| Luồng chính | 1. Xem thông tin giải và lệ phí. 2. Giải đôi: tạo đội, mời và có đủ hai người. 3. Người đăng ký hoặc đội trưởng xác nhận. 4. Hệ thống kiểm tra suất, thời hạn, trình độ và ví. 5. Xác nhận đăng ký và thông báo kết quả. |
| Luồng thay thế và ngoại lệ | Thiếu ví, hết suất, trùng đăng ký hoặc ngoài trình độ: từ chối; rút hợp lệ trước đóng đăng ký: hoàn đủ cho người trả; sau đóng đăng ký: không tự rút. |
| Hậu điều kiện | Đăng ký và thanh toán cùng thành công; nếu thất bại không mất lệ phí. |

**Bảng 3.23. Bốc thăm và xếp lịch (UC-TRN-05, UC-TRN-06)**

| Thành phần | Đặc tả |
|---|---|
| Tiền điều kiện | Người thực hiện là ban tổ chức; đăng ký đã đóng và có ít nhất hai đăng ký hợp lệ. |
| Kích hoạt | Tác nhân chọn chức năng và gửi xác nhận thao tác. |
| Luồng chính | 1. Xem gợi ý hạt giống. 2. Điều chỉnh thứ tự hợp lệ. 3. Xác nhận bốc thăm. 4. Hệ thống sinh nhánh, suất miễn vòng nếu cần và lịch trên sân ảo. 5. Ban tổ chức xem lịch và sửa giờ hoặc nhãn sân của trận chưa bắt đầu. |
| Luồng thay thế và ngoại lệ | Dữ liệu đã thay đổi: yêu cầu tải lại; đã bốc thăm: không cho bốc lại; sửa tay gây xung đột: cảnh báo để ban tổ chức quyết định. |
| Hậu điều kiện | Nhánh và lịch được tạo nhất quán, giải chuyển sang sẵn sàng. |

**Bảng 3.24. Nhập kết quả và hoàn tất giải (UC-TRN-07, UC-TRN-09)**

| Thành phần | Đặc tả |
|---|---|
| Tiền điều kiện | Ban tổ chức quản lý giải; trận ở trạng thái phù hợp. |
| Kích hoạt | Tác nhân chọn chức năng và gửi xác nhận thao tác. |
| Luồng chính | 1. Bắt đầu trận. 2. Nhập điểm từng set hoặc kết quả vắng mặt, chấn thương. 3. Hệ thống kiểm tra và xác nhận người thắng. 4. Tiếp tục đến chung kết. 5. Ban tổ chức xác nhận hoàn tất. 6. Hệ thống ghi thành tích, tính phong độ và chuyển lệ phí đủ điều kiện. |
| Luồng thay thế và ngoại lệ | Điểm sai: chỉ rõ set cần sửa; chưa có người thắng chung kết: từ chối hoàn tất; sửa kết quả chỉ trong điều kiện UC-TRN-08; hoàn tất lặp không trả lệ phí hai lần. |
| Hậu điều kiện | Người thắng được chuyển vòng; khi hoàn tất, thành tích, trình độ và lệ phí được xử lý nhất quán. |

### 3.19. Danh mục yêu cầu

| Nhóm | Số ca sử dụng |
|---|---|
| Xác thực và tài khoản | 6 |
| Hồ sơ và trình độ | 4 |
| Cộng đồng | 6 |
| Tìm kèo và tổ chức buổi chơi | 15 |
| Đặt sân | 7 |
| Quản lý cơ sở của chủ sân | 12 |
| Ví và thanh toán | 4 |
| Giải đấu | 14 |
| Nhắn tin | 6 |
| Thông báo | 1 |
| Báo cáo vi phạm | 1 |
| Quản trị hệ thống | 8 |
| Đánh giá người chơi | 3 |
| Hợp tác chủ sân | 2 |
| Ảnh và video dùng chung | 1 |
| Danh mục khu vực | 1 |
| Tổng | 91 |

Mỗi ca sử dụng trong danh mục đều có tiêu chí chấp nhận. Truy vết từ ca sử dụng đến thiết kế nằm tại SDD §8.

## 4. Quy tắc nghiệp vụ

Mỗi quy tắc có mã định danh độc lập để sử dụng trong các ca sử dụng. Các quy tắc về tiền, lịch và quyền truy cập phải được bảo đảm cả khi có thao tác đồng thời.

**Bảng 4.1. Quy tắc đặt sân (BK)**

| Mã | Quy tắc |
|---|---|
| BR-BK-01 | Đặt sân theo thời gian thực; không có luồng chủ sân duyệt từng lịch đặt sân |
| BR-BK-02 | Hai lịch đặt sân đang hiệu lực trên cùng một sân không được chồng thời gian; hai khoảng chạm biên (19:00–20:00 và 20:00–21:00) hợp lệ |
| BR-BK-03 | Mặc định 60–180 phút, bước thời lượng 5 phút, đặt trước 7 ngày; LIMITED tối đa 5 lịch đặt sân hoạt động, UNLIMITED bỏ giới hạn. Đặt sân GUEST do chủ tạo không áp giới hạn active của tài khoản chủ |
| BR-BK-04 | Giá lịch đặt sân là tổng các khoảng giá bao phủ khung giờ, được chụp lại; đổi bảng giá không đổi lịch đặt sân cũ; khung giờ thiếu giá là không khả dụng |
| BR-BK-05 | Vòng đời: `PENDING_PAYMENT` → `CONFIRMED` → `IN_PROGRESS` → `COMPLETED`; nhánh `EXPIRED` (quá 10 phút chưa thanh toán) và `CANCELLED` |
| BR-BK-06 | Hủy khi công tắc tương ứng cho phép và chưa qua hạn cấu hình; mặc định trước giờ bắt đầu. Chưa trả ví hoặc khách vãng lai không hoàn ví; đã trả ví hoàn 100%. Chủ hủy có lý do và thông báo cho tài khoản liên quan |
| BR-BK-07 | Thanh toán đến sau khi lịch đặt sân đã hết hạn: không mở lại lịch đặt sân, hoàn tiền |
| BR-BK-08 | Khóa bảo trì tối đa 90 ngày, không được chồng lịch đặt sân hiệu lực |

**Bảng 4.2. Quy tắc Ví sàn (WL)**

| Mã | Quy tắc |
|---|---|
| BR-WL-01 | Mỗi người dùng có tối đa một ví, được khởi tạo khi sử dụng; số dư không âm; số dư khả dụng = số dư trừ các khoản đang giữ (`HELD`) |
| BR-WL-02 | Sổ cái chỉ ghi thêm, không sửa hoặc xóa; mỗi giao dịch ghi số dư sau thay đổi và phân biệt nạp, thanh toán, hoàn, rút, nhận doanh thu và điều chỉnh quản trị. |
| BR-WL-03 | Cùng một yêu cầu tài chính của một người chỉ được ghi nhận một lần; gửi lại không làm phát sinh bút toán thứ hai. |
| BR-WL-04 | Một giao dịch nhà cung cấp chỉ cộng ví một lần |
| BR-WL-05 | Rút tiền yêu cầu PIN, giữ trước số tiền; Quản trị viên từ chối thì nhả khoản giữ |
| BR-WL-06 | Ghi có/ghi nợ thủ công của Quản trị viên bắt buộc có lý do và để lại dấu vết kiểm toán |
| BR-WL-07 | Doanh thu lịch đặt sân được cộng vào ví chủ sân ngay sau khi thanh toán thành công (mặc định); nếu tắt tự cộng thì chờ Quản trị viên duyệt; khi lịch đặt sân hoàn tiền, khoản cộng bị từ chối hoặc đảo lại nếu ví chủ sân còn đủ số dư |

**Bảng 4.3. Quy tắc Tìm kèo (MM)**

| Mã | Quy tắc |
|---|---|
| BR-MM-01 | N là số tuyển thêm, không gồm chủ; PENDING chưa giữ suất, ACCEPTED giữ một suất; không nhận vượt N |
| BR-MM-02 | Chủ chốt thủ công trước giờ; không buộc đủ người hoặc có sân; chốt không thu tiền |
| BR-MM-03 | Trước giờ: người chưa trả tự rút; đã từng trả không tự rút; chủ loại tạo nghĩa vụ hoàn đủ theo nguồn |
| BR-MM-04 | Rút/loại đồng thời gỡ quyền nhóm chat, giữ tin nhắn cũ |
| BR-MM-05 | Chưa có sân, sân ngoài hoặc lịch đặt sân trên hệ thống độc lập cách tính và hình thức thu; lịch sử liên kết được giữ; hủy lịch đặt sân không tự hủy kèo |
| BR-MM-06 | Không nhận/chốt người có lịch cam kết xung đột; chặn hai chiều với chủ không xin tham gia/mời |
| BR-MM-07 | Phí cố định có một mức chung không tạo phụ thu mới; Chia chi phí thực tế theo bảng ước tính hoặc thực chi, số người chia gồm chủ và thành viên, có thể gồm người ngoài |
| BR-MM-08 | Tiền phí theo đồng nguyên; q=floor(tổng/số người), mỗi người thường trả q, chủ chịu q + phần dư |
| BR-MM-09 | Không tự trừ ví ở nhận lời, duyệt, chốt, đến giờ hoặc tác vụ nền; thành viên xác nhận mới trả ví chính mình; thiếu tiền giữ suất; bài thu trực tiếp vẫn cho tự trả ví |
| BR-MM-10 | Thu trực tiếp do chủ xác nhận; hoàn đúng nguồn thu, không cộng ví cho tiền trả ngoài; có tham chiếu thu gốc và chống lặp |
| BR-MM-11 | Tiền ví giữ tại sàn, chủ chủ động nhận sau giờ kết thúc khi kèo không hủy; chia thực tế phải quyết toán, trừ nghĩa vụ hoàn và phần đã nhận |
| BR-MM-12 | Chủ có thể mở tuyển bù sau khi chốt; buổi chơi và người đã nhận được giữ nguyên. Rút hoặc loại không tự mở tuyển; đến giờ không tự thu tiền. |
| BR-MM-13 | Kèo chưa chốt hết hạn khi đến giờ; buổi đã chốt bắt đầu và hoàn tất theo lịch, không bị chặn vì chưa có chi tiết sân. |
| BR-MM-14 | Lịch sử thu, chi và buổi chơi được giữ để tra cứu; không tạo khoản thanh toán trừ ví cả nhóm. Kết quả giao lưu và đánh giá không dùng để nâng trình độ. |

**Bảng 4.4. Quy tắc giải đấu (TR)**

| Mã | Quy tắc |
|---|---|
| BR-TR-01 | Giải chuyên nghiệp theo thể thức loại trực tiếp, hỗ trợ đơn và đôi. |
| BR-TR-02 | Giới hạn: 2–128 đăng ký, 1–20 sân, 10–180 phút/trận, nghỉ 0–240 phút, giờ bắt đầu < giờ kết thúc |
| BR-TR-03 | Vòng đời: `DRAFT` → `OPEN_FOR_REGISTRATION` → `REGISTRATION_CLOSED` → `READY` → `IN_PROGRESS` → `COMPLETED`; `CANCELLED` từ các trạng thái chưa kết thúc |
| BR-TR-04 | Lệ phí trừ ví ngay khi đăng ký; hoàn 100% khi rút (trước khi đóng đăng ký), bị loại hoặc giải hủy; tiền giữ ở sàn đến khi giải `COMPLETED` rồi cộng vào ví Ban tổ chức đúng một lần |
| BR-TR-05 | Điều kiện trình độ [min, max]; kiểm tra khi đăng ký, tạo đội, nhận lời mời; không kiểm tra lại sau đó |
| BR-TR-06 | Sau khi đóng đăng ký không tự rút; vắng mặt thì Ban tổ chức ghi `WALKOVER`, không hoàn phí; bỏ cuộc do chấn thương ghi `RETIRED` |
| BR-TR-07 | Mỗi trận tối đa 3 set thắng 2; set thắng ở 21 điểm cách 2, kéo dài tới trần 30–29 |
| BR-TR-08 | Nhánh và hạt giống khóa sau bốc thăm, không bốc lại; trận đã bắt đầu không dời; xung đột lịch chỉ cảnh báo |
| BR-TR-09 | Sửa kết quả khi trận kế tiếp chưa bắt đầu; sau khi hoàn tất chỉ sửa trong 48 giờ, và không đổi tiền |
| BR-TR-10 | Sau thời điểm kết thúc giải ba ngày, tự hoàn tất nếu chung kết đã có kết quả; sau 14 ngày, tự hủy và hoàn tiền nếu chưa đủ điều kiện hoàn tất. |
| BR-TR-11 | Một người chỉ một đăng ký `CONFIRMED` trong một giải; một người chỉ ở một đội đang hoạt động trong một giải; số hạt giống duy nhất |
| BR-TR-12 | Đội đôi mời đúng một đồng đội; lời mời hết hạn sau 1440 phút |
| BR-TR-13 | Điểm phong độ chỉ chủ hồ sơ thấy; người khác chỉ thấy bậc trình độ |
| BR-TR-14 | Điểm xếp hạng thành tích tách đơn/đôi, không ảnh hưởng bậc trình độ |

**Bảng 4.5. Quy tắc trình độ (SK)**

| Mã | Quy tắc |
|---|---|
| BR-SK-01 | Danh mục 7 bậc: Mới chơi, Yếu, Trung bình yếu, Trung bình, Trung bình khá, Khá, Giỏi |
| BR-SK-02 | Khảo sát 16 câu gồm 6 nhóm tiêu chí với trọng số: Kỹ thuật 40%, Độ ổn định 20%, Kinh nghiệm 15%, Thể lực 10%, Thành tích 10%, Đào tạo 5% |
| BR-SK-03 | Ngưỡng bậc theo điểm S: 15, 30, 45, 60, 70, 80; trần G1 (điểm yếu nhất + 1 bậc) và G2 (thời gian chơi dưới 6 tháng tối đa Trung bình yếu, dưới 1 năm tối đa Trung bình) |
| BR-SK-04 | Người đã quay lại sau nghỉ trên 6 tháng bị trừ 15 điểm |
| BR-SK-05 | Khảo sát thực hiện một lần; mỗi kết quả gắn phiên bản câu hỏi và tham số tại thời điểm trả lời; phiên bản đã phát hành không được sửa. |
| BR-SK-06 | Điểm phong độ R ∈ [0, 100] khởi đầu từ điểm khảo sát; sau mỗi trận giải chuyên nghiệp, R đổi theo kỳ vọng kiểu Elo; bậc xét lại cuối mỗi giải với vùng đệm ±3 |

**Bảng 4.6. Quy tắc xác thực, Cộng đồng, Nhắn tin**

| Mã | Quy tắc |
|---|---|
| BR-AU-01 | Khóa tài khoản 15 phút sau 5 lần sai liên tiếp |
| BR-AU-02 | Phiên: Người chơi và Chủ sân nhàn rỗi 7 ngày, tối đa 30 ngày; Quản trị viên nhàn rỗi 1 giờ, tối đa 8 giờ; giá trị chụp lại khi tạo phiên |
| BR-AU-03 | Chủ sân do Quản trị viên tạo phải đổi mật khẩu trước khi dùng chức năng khác |
| BR-SC-01 | Bài viết tối đa 2000 ký tự; mỗi người tối đa 10 bài tự do/ngày; 10 bình luận/phút |
| BR-SC-02 | Loại bài: `FREE`, `MATCH_FINDING`, `TOURNAMENT_RESULT`; bài kết quả giải phải gắn một giải; mỗi tác giả một bài kết quả cho mỗi giải |
| BR-MS-01 | Nhóm chat tối đa 50 thành viên; 20 hội thoại 1-1 mới/ngày; 30 tin/phút |
| BR-MS-02 | Mỗi cặp người dùng chỉ một hội thoại 1-1 |
| BR-RP-01 | Mỗi báo cáo đúng một đối tượng; 5 người báo cáo khác nhau trong 24 giờ kích hoạt cảnh báo mức cao |

---


**Bảng 4.7. Quy tắc đánh giá người chơi**

| Mã | Quy tắc |
|---|---|
| BR-RT-01 | Chỉ đánh giá người khác cùng trận giao lưu đã hoàn tất; không áp dụng trận giải. |
| BR-RT-02 | Mỗi cặp người gửi, người nhận và trận chỉ có một đánh giá; kỹ năng và thái độ là số nguyên 1–5. |
| BR-RT-03 | Đánh giá chỉ tham khảo và hiển thị, không nâng hoặc hạ trình độ. |
| BR-RT-04 | Dưới ba đánh giá, người khác không xem điểm trung bình hoặc phân bố; chủ hồ sơ và quản trị viên xem theo quyền. |

## 5. Yêu cầu phi chức năng

Các yêu cầu dưới đây quy định các thuộc tính chất lượng và ràng buộc phi chức năng của hệ thống.

**Bảng 5.1. Yêu cầu phi chức năng có ràng buộc định lượng**

| Mã | Nhóm | Yêu cầu và ràng buộc định lượng |
|---|---|---|
| NFR-01 | Bảo mật phiên | Token phiên là 32 byte ngẫu nhiên, chỉ lưu băm SHA-256; cookie `HttpOnly; Secure; SameSite=Lax`. Hết hạn nhàn rỗi/tuyệt đối: Người chơi và Chủ sân 7 ngày/30 ngày, Quản trị viên 60 phút/480 phút |
| NFR-02 | Chống dò mật khẩu | Khóa tài khoản 15 phút sau 5 lần sai; giới hạn theo IP: đăng nhập 20 lần/15 phút, đăng ký 10 lần/60 phút, đổi/đặt lại mật khẩu 10 lần/15 phút; mật khẩu băm bcrypt cost 12 sau bước HMAC-SHA-256 với pepper tối thiểu 32 byte |
| NFR-03 | Chống CSRF | 100% yêu cầu `POST/PUT/PATCH/DELETE` có phiên phải mang header `X-CSRF-Token` trùng cookie (so sánh hằng thời gian); chỉ webhook ký chữ ký và các route công khai trước đăng nhập được miễn |
| NFR-04 | Toàn vẹn đặt sân | 0 trường hợp hai lịch đặt sân hiệu lực chồng thời gian trên một sân, kể cả khi yêu cầu đồng thời, kể cả khi nhiều yêu cầu tạo lịch cùng thời điểm |
| NFR-05 | Toàn vẹn tài chính | Số dư ví luôn ≥ 0; sổ cái chỉ thêm; 100% thao tác trừ/hoàn/chia tiền nằm trong một giao dịch CSDL cùng thay đổi nghiệp vụ; thao tác lặp với cùng khóa idempotency không tạo bút toán thứ hai |
| NFR-06 | Độ tươi dữ liệu thời gian thực | Slot sân làm mới mỗi 8 giây (yêu cầu thiết kế 5–10 giây); thông báo chưa đọc mỗi 30 giây; giải đang diễn ra: đẩy qua WebSocket, dự phòng làm mới 30 giây khi người dùng đã đăng nhập không có socket; heartbeat WebSocket máy chủ 30 giây, hiện diện từ trình duyệt 25 giây |
| NFR-07 | Độ trễ chuyển trạng thái tự động | Trạng thái lịch đặt sân, kèo, giải đấu, hoàn tiền được quét mỗi 60 giây (kết chuyển doanh thu mỗi 5 phút, email mỗi 15 giây, xử lý phí kèo mỗi 5 giây, hết hạn yêu cầu ví mỗi 30 giây), chu kỳ quét là độ trễ danh nghĩa khi tiến trình khỏe, không phải cam kết thời gian tối đa khi nghẽn/lỗi hoặc dừng máy chủ; có quét bù 5–15 giây sau khi khởi động lại |
| NFR-08 | Độ tin cậy tiến trình nền | Lỗi của một lượt xử lý định kỳ phải được ghi nhận mà không làm dừng máy chủ; thao tác xử lý lại không tạo trùng kết quả tài chính hoặc trạng thái |
| NFR-09 | Khả năng bảo trì và kiểm thử | CI chạy trên PR/push main: kiểm migration, build và test/coverage backend, lint/build frontend; E2E theo workflow hằng đêm. Mục tiêu line coverage ≥70% chỉ cho phạm vi nghiệp vụ cốt lõi được cấu hình trong bộ đo độ phủ |
| NFR-10 | Khả năng mở rộng trong phạm vi hệ thống | Giải tối đa 128 đăng ký, 20 sân; mỗi kết nối WebSocket theo dõi tối đa 5 giải; nhóm chat tối đa 50 thành viên (cấu hình, tối đa 100); phân trang cho các danh sách theo hợp đồng API |
| NFR-11 | Tương thích | Môi trường chạy Node.js 22, PostgreSQL 16; giao diện phải sử dụng được ở chiều rộng 390 px và 1280 px |
| NFR-12 | Tính xác định của thuật toán | Với cùng đầu vào và hạt ngẫu nhiên, thuật toán bốc thăm, xếp lịch và tính điểm phong độ cho cùng kết quả; sửa kết quả thì tính lại toàn bộ lịch sử theo thứ tự hoàn tất giải |
| NFR-13 | Bảo mật dữ liệu riêng tư | Ảnh/video bài viết và tệp tin nhắn nằm ngoài thư mục tĩnh, chỉ tải qua API có kiểm quyền từng lần; email và số điện thoại không lộ trong hồ sơ công khai |

---

## 6. Giao diện ngoài và dữ liệu nghiệp vụ

### 6.1. Giao diện người dùng

Người dùng truy cập bằng trình duyệt. Mỗi vai trò có vùng chức năng riêng; thao tác tạo, sửa hoặc thanh toán phải thể hiện dữ liệu cần nhập, lỗi có thể xử lý và kết quả sau xác nhận. Các danh sách dài phải phân trang; bộ lọc phải thể hiện trạng thái đang áp dụng. Khi phiên hết hiệu lực, người dùng được yêu cầu đăng nhập lại.

Thông tin giá và số tiền phải được hiển thị trước khi xác nhận. Sau thao tác thất bại, giao diện không thông báo thành công hoặc tự giả định đã thanh toán. Thao tác không đủ quyền phải bị từ chối kể cả khi truy cập trực tiếp.

### 6.2. Giao diện với hệ thống ngoài

| Hệ thống | Thông tin trao đổi | Yêu cầu |
|---|---|---|
| SePay | Mã tham chiếu, số tiền và thông báo giao dịch ngân hàng | Thông báo phải được xác thực, đối soát với yêu cầu nạp và chống cộng trùng. |
| Dịch vụ email | OTP đăng ký, mật khẩu, PIN và thông báo hợp tác | Mã có thời hạn; không gửi dữ liệu bí mật ngoài mục đích xác minh; ghi nhận tình trạng gửi để xử lý lại khi lỗi. |
| Trình duyệt | Yêu cầu nghiệp vụ, thông báo và cập nhật trực tiếp | Kết nối bảo mật; chỉ hiển thị dữ liệu theo quyền; đồng bộ lại sau mất kết nối. |

### 6.3. Từ điển dữ liệu nghiệp vụ

| Khái niệm | Thông tin chính | Quy tắc ý nghĩa |
|---|---|---|
| Tài khoản | Email, vai trò, trạng thái, thông tin xác thực | Một vai trò hệ thống; quyền ban tổ chức phụ thuộc giải. |
| Hồ sơ người chơi | Họ tên, ảnh, liên hệ, bậc, trạng thái tạm thời | Liên hệ và điểm phong độ không thuộc hồ sơ công khai. |
| Khảo sát | Phiên bản, câu trả lời, điểm và bậc được xếp | Làm một lần, giữ kết quả tại thời điểm đăng ký. |
| Cơ sở và sân | Chủ quản lý, địa chỉ, giờ, ảnh, giá, tiêu chuẩn và trạng thái duyệt | Thông tin đề xuất chưa được duyệt không thay thông tin đang công bố. |
| Lịch đặt sân | Sân, ngày giờ, thời lượng, giá, khách, người tạo, hạn và trạng thái | Giá được giữ theo lúc tạo; khách vãng lai khác khách trả bằng tài khoản. |
| Ví và giao dịch | Số dư, khoản giữ, loại thu chi, số tiền và tham chiếu | Không âm, không ghi trùng, giữ lịch sử để đối soát. |
| Kèo và thành viên | Chủ, thời gian, khu vực, trình độ, số tuyển, danh sách và trạng thái tuyển | Chủ không tính trong số tuyển; đang chờ không giữ suất. |
| Buổi chơi | Danh sách chốt, lịch, trạng thái, sân và nhóm trao đổi | Tách trạng thái buổi với việc đang mở tuyển bổ sung. |
| Bảng phí và phần phí | Ước tính, thực chi, số người chia, phần mỗi người, thu, hoàn và nhận | Phân biệt tiền ví và tiền trực tiếp; hoàn phải theo khoản thu gốc. |
| Bài viết và bình luận | Tác giả, nội dung, ảnh hoặc video, phản hồi, cảm xúc | Phân biệt bài chia sẻ, tìm kèo và kết quả giải. |
| Giải và đăng ký | Ban tổ chức, thể thức, trình độ, lệ phí, thời hạn, người hoặc đội tham gia | Giải chuyên nghiệp; đơn gắn người, đôi gắn đội. |
| Nhánh, trận và kết quả | Vòng, vị trí, đối thủ, sân ảo, lịch, điểm set và người thắng | Người thắng chuyển vòng; suất miễn vòng không phải trận thực đấu. |
| Phong độ và thành tích | Điểm phong độ, bậc, lịch sử thay đổi và điểm xếp hạng | Phong độ ảnh hưởng bậc; điểm thành tích chỉ phục vụ xếp hạng. |
| Đánh giá sau trận | Người gửi, người nhận, trận, điểm kỹ năng, thái độ và nhận xét | Chỉ tham khảo; quyền xem tổng hợp phụ thuộc số lượng và người xem. |
| Hội thoại và tin nhắn | Thành viên, nội dung, tệp, thời điểm, trạng thái đọc | Người rời nhóm mất quyền theo phạm vi nhóm; ẩn tin chỉ ảnh hưởng bản thân. |
| Thông báo và báo cáo vi phạm | Người nhận hoặc người báo cáo, đối tượng, nội dung, trạng thái và minh chứng | Mỗi báo cáo một đối tượng; dữ liệu minh chứng phải theo quyền. |
| Đề nghị hợp tác | Liên hệ, cơ sở dự kiến, trạng thái xử lý và kết quả | Duyệt tài khoản không tự duyệt cơ sở. |
| Danh mục địa phương | Mã và tên tỉnh, thành phố; phường, xã trực thuộc | Tổ hợp địa phương phải thống nhất giữa các chức năng. |

### 6.4. Trạng thái nghiệp vụ và vòng đời dữ liệu

| Đối tượng | Các trạng thái chính |
|---|---|
| Lịch đặt sân | Chờ thanh toán → đã xác nhận → đang diễn ra → hoàn tất; nhánh hết hạn hoặc bị hủy. |
| Kèo | Đang mở → đã chốt; có thể hết hạn hoặc hủy. Kèo đã chốt có trạng thái tuyển bổ sung độc lập. |
| Yêu cầu tham gia, lời mời | Đang chờ → chấp nhận, từ chối, hủy hoặc hết hạn. |
| Giải | Nháp → mở đăng ký → đóng đăng ký → sẵn sàng → đang diễn ra → hoàn tất; hủy theo quyền và điều kiện. |
| Khoản hoàn | Chờ → đang xử lý → hoàn thành hoặc thất bại; thất bại có thể thử lại theo quyền. |
| Yêu cầu rút | Chờ → đã duyệt → đã chi; có thể bị từ chối hoặc thất bại và giải phóng tiền giữ. |

Dữ liệu liên quan đến giao dịch, xét duyệt và kết quả thi đấu phải lưu được lịch sử phục vụ tra cứu. Ẩn hoặc xóa nội dung khỏi giao diện không được làm mất nghĩa vụ tài chính còn tồn. Mô hình lưu trữ, khóa và giao dịch được quy định trong SDD.
