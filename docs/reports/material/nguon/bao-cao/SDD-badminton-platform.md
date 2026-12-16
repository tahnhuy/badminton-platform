# ĐẶC TẢ THIẾT KẾ PHẦN MỀM (SDD)

**Hệ thống:** Nền tảng cầu lông SmashPro  
**Phiên bản:** 3.0 — ngày 12/12/2026

Tài liệu quy định kiến trúc, trách nhiệm thành phần, mô hình dữ liệu, tương tác, thuật toán và cơ chế bảo đảm chất lượng để đáp ứng [Đặc tả yêu cầu phần mềm (SRS)](<SRS-badminton-platform.md>). Tên bảng, API và trạng thái trong thiết kế là các hợp đồng kỹ thuật; quyền và hành vi nghiệp vụ tuân theo mã UC, BR và NFR tương ứng.

## Mục lục

- [1. Kiến trúc và lựa chọn công nghệ](#1-kiến-trúc-và-lựa-chọn-công-nghệ)
- [2. Sơ đồ ngữ cảnh, thành phần và triển khai](#2-sơ-đồ-ngữ-cảnh-thành-phần-và-triển-khai)
- [3. Thiết kế dữ liệu (ERD)](#3-thiết-kế-dữ-liệu-erd)
- [4. Thiết kế hành vi (sơ đồ trạng thái và tuần tự)](#4-thiết-kế-hành-vi-sơ-đồ-trạng-thái-và-tuần-tự)
- [5. Thiết kế thuật toán](#5-thiết-kế-thuật-toán)
- [6. Thiết kế API, bảo mật, đồng thời và tiến trình nền](#6-thiết-kế-api-bảo-mật-đồng-thời-và-tiến-trình-nền)
- [7. Thiết kế giao diện](#7-thiết-kế-giao-diện)
- [8. Truy vết yêu cầu và thiết kế](#8-truy-vết-yêu-cầu-và-thiết-kế)
- [9. Quyết định và giới hạn thiết kế](#9-quyết-định-và-giới-hạn-thiết-kế)

---

## 1. Kiến trúc và lựa chọn công nghệ

### 1.1. Động lực kiến trúc

Thiết kế xuất phát từ các yêu cầu quyết định hình dạng hệ thống:

**Bảng 1.1. Động lực kiến trúc và hệ quả thiết kế**

| Động lực | Hệ quả thiết kế |
|---|---|
| Không được trùng sân, không được trừ tiền hai lần (NFR-04, NFR-05) | Đưa bất biến xuống PostgreSQL (ràng buộc loại trừ, CHECK, chỉ mục duy nhất từng phần) và xử lý nghiệp vụ tiền trong giao dịch CSDL kèm khóa chống lặp |
| Nhiều phân hệ cùng đổi một tập dữ liệu (kèo, lượt đặt sân, ví, chat) | Quy ước thứ tự khóa dòng và giao dịch tường minh; giao tiếp liên phân hệ qua giao diện (hợp đồng giữa phân hệ) để tránh phụ thuộc vòng |
| Triển khai trên một máy chủ và phối hợp nghiệp vụ tập trung | Backend đơn thể, máy khách–máy chủ, tiến trình nền trong Node, không thêm hạ tầng ngoài |
| Cập nhật gần thời gian thực ở hai nơi khác nhau về độ trễ chấp nhận | Slot sân dùng thăm dò định kỳ 8 giây; chat và giải đấu dùng WebSocket |
| Hai thuật toán là trọng tâm của đề tài | Cài thuật toán thành hàm thuần, tất định, có kiểm thử riêng, tách khỏi lớp truy cập dữ liệu |

### 1.2. Phong cách kiến trúc và phân công trách nhiệm

Hệ thống sử dụng kiến trúc máy khách–máy chủ với backend đơn thể phân lớp. Các phân hệ chia sẻ PostgreSQL để những thay đổi liên quan lịch, thành viên và tiền có thể hoàn tất trong một giao dịch.

- **Giao diện:** React và TypeScript; Vite đóng gói ứng dụng. Thành phần hiển thị tách khỏi truy cập API; trạng thái dữ liệu máy chủ được quản lý bằng TanStack Query và các cơ chế truy vấn theo chức năng.
- **Máy chủ ứng dụng:** Node.js và Express xử lý HTTP, WebSocket, điều phối nghiệp vụ và tác vụ nền. Xác thực, kiểm quyền, kiểm dữ liệu và xử lý lỗi là các cơ chế dùng chung.
- **Dữ liệu:** PostgreSQL 16 lưu trạng thái nghiệp vụ và sổ cái; Drizzle cung cấp truy vấn có kiểu và quản lý thay đổi lược đồ bằng migration.

**Bảng 1.2. Trách nhiệm các lớp phía máy chủ**

| Lớp | Trách nhiệm | Ranh giới |
|---|---|---|
| Tiếp nhận yêu cầu | Định tuyến, xác thực, kiểm vai trò, dữ liệu đầu vào và giới hạn tần suất | Không quyết định quy tắc nghiệp vụ |
| Điều khiển | Chuyển yêu cầu HTTP sang lệnh ứng dụng và định dạng phản hồi | Không truy cập dữ liệu trực tiếp |
| Dịch vụ nghiệp vụ | Kiểm quyền sở hữu, quy tắc và trạng thái; xác định giao dịch và kết quả | Không phụ thuộc cách trình bày giao diện |
| Truy cập dữ liệu | Truy vấn tham số hóa, khóa và ghi dữ liệu trong ngữ cảnh giao dịch | Không tự quyết định quyền hoặc chính sách nghiệp vụ |
| Giao diện giữa phân hệ | Quy định dữ liệu và thao tác phối hợp giữa các năng lực | Tránh truy cập tùy tiện dữ liệu do phân hệ khác quản lý |

Luồng xử lý chuẩn: tiếp nhận → kiểm dữ liệu và phiên → kiểm quyền, trạng thái nghiệp vụ → khóa và cập nhật dữ liệu → hoàn tất giao dịch → phát sự kiện hoặc trả kết quả. Giao diện chỉ thông báo thành công sau khi có kết quả xác nhận.

### 1.3. Lựa chọn công nghệ và phân tích phương án thay thế

Bảng dưới phân tích các lựa chọn thiết kế hiện hành, phương án thay thế và hạn chế được chấp nhận.

**Bảng 1.3. Lựa chọn, phương án đối chiếu và đánh đổi được chấp nhận**

| Hạng mục / hiện hành | Phương án đối chiếu | Lý do lựa chọn | Hạn chế / đánh đổi chấp nhận |
|---|---|---|---|
| Khối đơn thể, máy khách–máy chủ | Tách dịch vụ triển khai độc lập | Đặt sân, ví, kèo và chat dùng giao dịch trong cùng PostgreSQL; nhóm nhỏ không cần điều phối giao dịch phân tán | Các phần dùng chung tiến trình, phải tách ranh giới mã tốt, khó mở rộng riêng từng nghiệp vụ |
| PostgreSQL | CSDL tài liệu hoặc lưu lịch bằng tệp | Khóa ngoại, CHECK, UNIQUE, giao dịch và EXCLUDE đáp ứng tiền và chống trùng lịch | Phụ thuộc SQL/PostgreSQL, cần migration và vận hành CSDL |
| Chống trùng bằng EXCLUDE | Chỉ kiểm SELECT rồi INSERT hoặc chỉ khóa trong bộ nhớ | Bất biến vẫn giữ khi nhiều yêu cầu/tiến trình cùng ghi | Lỗi ràng buộc phải chuyển thành lỗi nghiệp vụ; cần phần mở rộng btree_gist |
| Phiên đục lưu CSDL | JWT truy cập/làm mới | Cần kiểm lại tài khoản mỗi yêu cầu và thu hồi phiên tức thời | Tra CSDL cho phiên; cần dọn phiên và bảo vệ cookie |
| CSRF bằng cookie và header | Token CSRF lưu trong phiên máy chủ | Không thêm trạng thái CSRF riêng; tương thích cookie phiên và một origin | Cần header đúng trên yêu cầu ghi, cấu hình cookie/proxy đúng |
| HMAC-SHA-256 rồi bcrypt cost 12 | Chỉ bcrypt trực tiếp hoặc đổi thuật toán băm | Tiền băm giữ ý nghĩa mật khẩu dài; kết hợp bcryptjs và khóa bí mật pepper | Phải quản lý pepper; đổi thuật toán cần lộ trình chuyển hash, không chỉ đổi tên hàm |
| Ví nội bộ và nạp SePay | Gọi cổng ngoài cho từng booking/lệ phí | Lệnh trả tiền và hoàn gắn được với giao dịch CSDL; webhook nạp xử lý riêng, chống lặp | Phải kiểm toán sổ cái, giữ tiền/đối soát; không đồng nhất tiền sổ sách với tiền ngân hàng |
| Người chơi xác nhận trả phí từng người | Tự thu ví khi chốt hoặc đặt sân trừ ví cả nhóm | Bảo đảm quyền chủ động thanh toán: chốt không là đồng ý chi tiền, thiếu ví vẫn giữ suất | Có khoản chưa trả cần nhắc và trao đổi; chủ ghi nhận tiền ngoài phải chịu trách nhiệm xác nhận |
| Thăm dò slot mỗi 8 giây | Đẩy slot bằng WebSocket | Thăm dò có cơ chế xử lý đơn giản; ghi lượt đặt sân vẫn có CSDL chống trùng | Tăng lượt đọc, dữ liệu có thể chậm một chu kỳ; không hứa giữ slot chỉ từ màn hình |
| WebSocket cho chat/giải, REST đồng bộ | Chỉ thăm dò toàn bộ lịch sử | Đẩy sự kiện, hiện diện và đang nhập kịp thời; seq hỗ trợ lấy bù | Phải quản lý kết nối lại, tín hiệu duy trì kết nối, quyền đăng ký; bộ đẩy trong tiến trình chưa hỗ trợ phân tán |
| setInterval trong tiến trình | Hàng đợi ngoài hoặc bộ lập lịch riêng | Không thêm dịch vụ hạ tầng; trạng thái việc nằm trong CSDL và quét bù | Dừng máy chủ là dừng lịch; không cam kết đúng hạn khi lỗi; cần phối hợp khóa khi chạy nhiều bản |
| Thông báo CSDL và thăm dò | Push trình duyệt hoặc gửi email mọi sự kiện | Dùng lại phiên, lưu được chưa đọc; email dành OTP và hợp tác | Thông báo chỉ hiện khi mở ứng dụng và có độ trễ thăm dò |
| Tệp cục bộ riêng tư | Kho đối tượng ngoài hoặc ghi nhị phân vào CSDL | Dùng lại kiểm quyền tải; ảnh/video không cần dịch vụ ngoài mới | Phải sao lưu cả tệp và CSDL, quản lý tệp mồ côi; không mở rộng ngang tự động |
| Drizzle và migration SQL | SQL thủ công toàn bộ hoặc ORM sinh lớp truy cập | Lược đồ TypeScript gần kiểu ứng dụng, vẫn dùng được SQL và ràng buộc đặc thù | Ràng buộc sinh/loại trừ có thể ở migration; phải kiểm cả migration lẫn lược đồ, không chỉ kiểu TS |
| Zod tại biên API | Kiểm tra thủ công trong controller hoặc chỉ TypeScript | Biên HTTP có dữ liệu ngoài kiểu; kiểm nhiều lỗi theo trường trước khi gọi nghiệp vụ | Không thay kiểm quyền, giao dịch hay ràng buộc CSDL; cần giữ hợp đồng form/API đồng bộ |
| Vitest + Supertest, Playwright | Chỉ kiểm hàm đơn vị hoặc kiểm tay | Kiểm được hàm thuần, hợp tác với CSDL, hợp đồng HTTP và luồng trình duyệt | Bộ tích hợp cần CSDL riêng; E2E tốn thời gian và dữ liệu ổn định; không lấy số file thay độ phủ |
| React, Tailwind, Radix, TanStack Query | CSS/thành phần tự viết toàn bộ hoặc bộ giao diện nguyên khối | Dùng lại thành phần truy cập được, token thiết kế và truy vấn dữ liệu hiện hữu | Cần kiểm phiên bản, token và hành vi bộ nhớ đệm; thư viện không tự bảo đảm đúng nghiệp vụ |
| Backend phân lớp theo năng lực | Mỗi tính năng tự chứa đủ lớp hoặc toàn bộ trong tuyến API | Route/controller mỏng; service điều phối; repository giữ truy vấn; contracts giao tiếp liên phần | Một thay đổi có thể chạm nhiều thư mục; ranh giới không phải mọi chỗ đều tự được cưỡng chế bằng công cụ |
| Xử lý video qua ffprobe/ffmpeg | Nhận tệp thô không kiểm nội dung hoặc dùng dịch vụ chuyển mã ngoài | Kiểm metadata, tạo poster và chuẩn hóa trước lưu riêng tư | Cần hai chương trình ngoài Node, giới hạn thời gian/tài nguyên và hàng đợi xử lý |


### 1.4. Hạn chế của kiến trúc đã chấp nhận

- Tiến trình nền và bộ giới hạn tốc độ (`express-rate-limit`, kho trong bộ nhớ) chỉ đúng với một instance. Chạy nhiều bản cần chuyển sang kho dùng chung.
- Hệ thống tệp cục bộ ràng buộc dữ liệu tệp vào một máy chủ; cần sao lưu cùng CSDL.
- Triển khai qua GitHub Actions lên iNET có khoảng dừng dịch vụ để sao lưu, chạy migration và khởi động bản phát hành mới; không cam kết cập nhật không gián đoạn.

---

## 2. Sơ đồ ngữ cảnh, thành phần và triển khai

### 2.1. Sơ đồ ngữ cảnh

**Hình 2.1. Sơ đồ ngữ cảnh hệ thống (mức 1)**

```mermaid
flowchart TB
    PL([Người chơi])
    CO([Chủ sân])
    AD([Quản trị viên])
    VI([Khách])

    SYS["<b>Badminton Platform</b><br/>React SPA + Express API<br/>+ PostgreSQL"]

    SEP[(SePay<br/>chuyển khoản ngân hàng)]
    RES[(Resend<br/>dịch vụ email)]
    FS[(Hệ thống tệp<br/>/uploads, private-uploads)]

    PL -- "REST + WebSocket<br/>(HTTPS, cookie phiên)" --> SYS
    CO -- "REST" --> SYS
    AD -- "REST" --> SYS
    VI -- "Đăng ký, hợp tác, đọc danh mục sân" --> SYS
    SEP -- "webhook giao dịch vào/ra<br/>(ký HMAC)" --> SYS
    SYS -- "gửi OTP, thông báo email" --> RES
    SYS <-- "ảnh, video, poster, tệp đính kèm" --> FS
```

### 2.2. Sơ đồ thành phần và các lớp

**Hình 2.2. Sơ đồ thành phần (kiến trúc phân lớp)**

```mermaid
flowchart TB
    subgraph FE["Trình duyệt: ứng dụng React"]
        NAV["Định tuyến và phiên người dùng"]
        VIEW["Màn hình theo nghiệp vụ và vai trò"]
        UI["Thành phần giao diện dùng chung"]
        DATA["Truy vấn, bộ nhớ đệm và làm mới dữ liệu"]
        HTTP["Giao tiếp HTTP"]
        NAV --> VIEW
        VIEW --> UI
        VIEW --> DATA --> HTTP
    end
    subgraph BE["Máy chủ ứng dụng: Node.js và Express"]
        EDGE["Tiếp nhận: phiên, quyền, dữ liệu đầu vào, giới hạn tần suất"]
        CTRL["Điều khiển yêu cầu và phản hồi"]
        DOMAIN["Dịch vụ nghiệp vụ và giao dịch"]
        REPO["Truy cập dữ liệu qua Drizzle"]
        PORT["Hợp đồng phối hợp giữa các phân hệ"]
        SOCKET["Kênh WebSocket có xác thực"]
        JOB["Tác vụ định kỳ"]
        EXT["Tích hợp ngân hàng và email"]
        EDGE --> CTRL --> DOMAIN --> REPO
        DOMAIN --> PORT
        DOMAIN --> EXT
        JOB --> DOMAIN
        DOMAIN --> SOCKET
    end
    DB[("PostgreSQL 16")]
    FILE[("Tệp công khai và vùng tệp riêng tư")]
    HTTP -->|"HTTPS /api/v1"| EDGE
    VIEW -.->|"Cập nhật trực tiếp, cookie phiên"| SOCKET
    REPO --> DB
    DOMAIN --> FILE
```

**Bảng 2.1. Phân công trách nhiệm các thành phần nghiệp vụ**

| Thành phần | Dữ liệu và trách nhiệm chính | Phối hợp |
|---|---|---|
| Tài khoản và hồ sơ | Phiên, OTP, vai trò, hồ sơ và khảo sát ban đầu | Cung cấp danh tính, trạng thái và trình độ cho nghiệp vụ |
| Tuyển người và buổi chơi | Điều kiện tuyển, lời mời, danh sách chốt, tuyển bù và sân của kèo | Gọi phí để thu, hoàn; gọi nhắn tin để đồng bộ quyền nhóm |
| Đặt sân | Lịch khả dụng, giá tại thời điểm đặt, giữ chỗ và vòng đời lịch | Phối hợp ví, doanh thu chủ sân và thông báo |
| Ví và tài chính | Số dư, tiền giữ, sổ cái, nạp, rút, hoàn và đối soát | Cung cấp thao tác tiền trong giao dịch của nghiệp vụ |
| Phí tham gia | Bảng phí, phần từng người, nghĩa vụ thu, hoàn và nhận | Phân biệt tiền ví với xác nhận tiền trực tiếp |
| Giải đấu | Đăng ký, đội, nhánh, sân ảo, lịch và kết quả | Phối hợp lệ phí, phong độ, thành tích và nhóm giải |
| Đánh giá | Điểm kỹ năng, thái độ, nhận xét và tổng hợp theo quyền | Đọc thành viên trận; không điều khiển bậc trình độ |
| Cộng đồng và nhắn tin | Bài, bình luận, cảm xúc, hội thoại, thành viên và tin | Dùng nội dung riêng tư và cập nhật trực tiếp |
| Nội dung riêng tư | Kiểm tệp, video, ảnh xem trước và quyền tải | Kiểm quyền theo bài hoặc hội thoại tham chiếu |
| Chủ sân và quản trị | Hồ sơ cơ sở, giá, ảnh, xét duyệt, báo cáo và cấu hình | Phối hợp quyền, kiểm toán và các giao dịch liên quan |

### 2.3. Quan hệ phụ thuộc giữa các phân hệ

Sơ đồ rút ra từ các lệnh `import` giữa các thư mục `services/` và hợp đồng giữa phân hệ. Mũi tên chấm là phụ thuộc thông qua giao diện trong hợp đồng giữa phân hệ.

**Hình 2.3. Phụ thuộc chính giữa các phân hệ nghiệp vụ**

```mermaid
flowchart TB
    MM["Tuyển người và buổi chơi"]
    FEE["Phí tham gia"]
    BK["Đặt sân"]
    PAY["Ví và thanh toán"]
    OWN["Chủ sân và doanh thu"]
    TRN["Giải đấu"]
    SK["Phong độ và thành tích"]
    RATE["Đánh giá tham khảo"]
    MSG["Nhắn tin và nhóm"]
    SOC["Cộng đồng"]
    NTF["Thông báo"]
    MED["Nội dung riêng tư"]
    MM -->|"Phần phí và nghĩa vụ hoàn"| FEE
    FEE -->|"Người trả xác nhận, hoàn, nhận tiền"| PAY
    MM -->|"Liên kết lịch đặt hợp lệ"| BK
    BK -->|"Trả tiền và hoàn tiền"| PAY
    PAY -->|"Kết chuyển doanh thu"| OWN
    OWN -->|"Quản lý lịch, giá và sân"| BK
    MM -->|"Đồng bộ thành viên nhóm"| MSG
    TRN -->|"Lệ phí và hoàn"| PAY
    TRN --> SK
    TRN --> MSG
    TRN -->|"Thẻ kết quả"| SOC
    SOC -->|"Nội dung bài tìm kèo"| MM
    RATE -->|"Đọc người cùng trận"| MM
    SOC --> MED
    MSG --> MED
    MM --> NTF
    TRN --> NTF
    BK --> NTF
    PAY --> NTF
    RATE --> NTF
```

### 2.4. Thiết kế triển khai và phát hành

Hệ thống đã vận hành trên Cloud Server iNET, hệ điều hành Debian 12, tại `https://smashpro.cloud`. Nginx kết thúc HTTPS, phục vụ giao diện tĩnh và chuyển tiếp API, tệp tải lên, WebSocket tới backend. Backend chạy dưới systemd; PostgreSQL 16 chạy bằng Docker Compose, chỉ mở cổng dữ liệu trên loopback.

Quy trình phát hành qua GitHub Actions chỉ triển khai từ nhánh `main` khi push hoặc chạy thủ công, sau khi các bước kiểm tra backend và frontend thành công. Gói phát hành được dựng từ đúng mã định danh commit đã kiểm tra, chuyển qua SSH và triển khai theo các bước: khóa lượt triển khai → kiểm tra gói và môi trường → chuẩn bị bản phát hành → dừng dịch vụ → sao lưu dữ liệu, tệp và cấu hình → migration → chuyển liên kết bản hiện hành → khởi động → kiểm tra HTTP và kết nối CSDL.

Tệp tải lên và dữ liệu bền vững tách khỏi thư mục bản phát hành. Thay phiên bản ứng dụng không được tự tạo lại hoặc đặt lại dữ liệu nghiệp vụ. Khi có lỗi migration hoặc kiểm tra khởi động, cần giữ bản sao lưu và xác định bước đã hoàn tất trước khi phục hồi; không mặc nhiên giả định việc đổi lại ứng dụng sẽ đảo được migration.

**Hình 2.4. Sơ đồ triển khai (phát triển, CI và môi trường vận hành)**

```mermaid
flowchart TB
    subgraph DEV["Máy phát triển"]
        BR["Trình duyệt: 5173"]
        VITE["Vite: proxy /api sang 3000"]
        EXP["Express: REST, WebSocket, 11 tác vụ nền"]
        PG[("PostgreSQL 16: Docker Compose, cổng mặc định 5433")]
        FSL[("Ảnh công khai và tệp riêng tư trên đĩa")]
        BR --> VITE
        VITE --> EXP
        EXP --> PG
        EXP --> FSL
    end
    subgraph ACTIONS["GitHub Actions: Node 22"]
        CI_BUILD["PR và push main: migration, build, test, coverage; lint và build giao diện"]
        CI_E2E["Hằng đêm 02:00 giờ Việt Nam: Playwright"]
        CI_PG[("PostgreSQL dịch vụ riêng của mỗi tác vụ CI, cổng 5433")]
        CI_BUILD --> CI_PG
        CI_E2E --> CI_PG
    end
    CD["CD: dựng gói đúng SHA, chuyển SSH, gọi deploy.sh"]
    CI_BUILD -->|"backend và frontend đạt; main push hoặc chạy thủ công"| CD
    subgraph PROD["Cloud Server iNET: Debian 12"]
        NG["Nginx HTTPS: giao diện; proxy /api và /uploads, hỗ trợ WebSocket"]
        APP["Express Node 22: systemd; current trỏ bản phát hành"]
        DB[("PostgreSQL 16: Docker Compose, loopback 5433")]
        FILES[("Tệp tải lên và bản sao lưu")]
        RELEASE["deploy.sh: khóa, cài phụ thuộc, dừng, sao lưu, migration, đổi current, khởi động, kiểm tra"]
        NG --> APP
        APP --> DB
        APP --> FILES
        RELEASE --> APP
    end
    CD --> RELEASE
    CLIENT["Trình duyệt: smashpro.cloud"] --> NG
    SEPAY["SePay: webhook cần URL truy cập được"]
    RESEND["Resend: email OTP và hợp tác"]
    SEPAY -.-> EXP
    EXP -.-> RESEND
    SEPAY -.-> NG
    APP -.-> RESEND
```

---

## 3. Thiết kế dữ liệu (ERD)

Các sơ đồ dữ liệu chia theo nhóm nghiệp vụ, bổ sung nhóm phí, hợp tác và đánh giá. Các sơ đồ thể hiện thực thể, khóa và quan hệ phục vụ các nghiệp vụ; mỗi sơ đồ chỉ chọn các cột cần thiết để đọc quan hệ. Từ điển nghiệp vụ được trình bày tại SRS §6.3–6.4.

### 3.1. Định danh, cơ sở sân và đặt sân

**Hình 3.1. ERD nhóm định danh, cơ sở sân và lượt đặt sân**

```mermaid
erDiagram
    USERS ||--o| PLAYER_PROFILES : "có hồ sơ"
    USERS ||--o| COURT_OWNER_PROFILES : "có hồ sơ"
    SKILL_LEVELS ||--o{ PLAYER_PROFILES : "xếp bậc"
    USERS ||--o{ AUTH_SESSIONS : "có phiên"
    USERS ||--o{ FACILITIES : "sở hữu"
    FACILITIES ||--o{ COURTS : "gồm"
    COURTS ||--o{ COURT_PRICINGS : "có bảng giá"
    COURTS ||--o{ COURT_SLOT_BLOCKS : "bị khóa bảo trì"
    USERS ||--o{ BOOKINGS : "đặt"
    COURTS ||--o{ BOOKINGS : "được đặt"
    BOOKINGS ||--|{ BOOKING_PRICING_DETAILS : "chụp giá"
    COURT_PRICINGS ||--o{ BOOKING_PRICING_DETAILS : "nguồn giá"
    BOOKINGS ||--o{ PAYMENTS : "thanh toán"
    PAYMENTS ||--o| PAYMENT_REFUNDS : "hoàn"
    BOOKINGS ||--o{ BOOKING_COST_SHARES : "chia tiền"
    PAYMENTS ||--o{ BOOKING_COST_SHARES : "thuộc"
    USERS ||--o{ BOOKING_COST_SHARES : "trả phần"

    USERS {
        bigint id PK
        varchar email UK
        varchar role "PLAYER, COURT_OWNER, ADMIN"
        varchar status
        boolean must_change_password
    }
    PLAYER_PROFILES {
        bigint user_id PK
        varchar full_name
        bigint skill_level_id FK
        numeric skill_rating "0-100, chỉ chủ hồ sơ thấy"
    }
    SKILL_LEVELS {
        bigint id PK
        varchar code UK
        int rank UK "1-7"
    }
    AUTH_SESSIONS {
        bigint id PK
        bigint user_id FK
        varchar token_hash UK
        timestamp expires_at
        timestamp revoked_at
    }
    FACILITIES {
        bigint id PK
        bigint owner_id FK
        varchar name
        varchar status "ACTIVE, SUSPENDED, PENDING_APPROVAL, REJECTED"
        time opening_time
        time closing_time
    }
    COURTS {
        bigint id PK
        bigint facility_id FK
        varchar status
    }
    COURT_PRICINGS {
        bigint id PK
        bigint court_id FK
    }
    COURT_SLOT_BLOCKS {
        bigint id PK
        bigint court_id FK
        varchar status "ACTIVE, RELEASED"
    }
    BOOKINGS {
        bigint id PK
        bigint player_id FK
        bigint court_id FK
        date booking_date
        time start_time
        time end_time
        decimal total_amount
        varchar status
        varchar booking_code UK
        timestamp expires_at
        tstzrange booking_range "cột sinh, EXCLUDE chồng thời gian"
    }
    BOOKING_PRICING_DETAILS {
        bigint id PK
        bigint booking_id FK
        bigint court_pricing_id FK
        decimal amount
    }
    PAYMENTS {
        bigint id PK
        bigint booking_id FK "hoặc registration_id"
        decimal amount
        varchar provider
        varchar status
    }
    PAYMENT_REFUNDS {
        bigint payment_id PK,FK
        varchar status
    }
    BOOKING_COST_SHARES {
        bigint id PK
        bigint booking_id FK
        bigint payment_id FK
        bigint player_id FK
        decimal amount
        boolean is_host
    }
```

### 3.2. Ví sàn và dòng tiền

**Hình 3.2. ERD nhóm ví và tài chính**

```mermaid
erDiagram
    USERS ||--o| WALLET_ACCOUNTS : "tạo ví khi cần"
    USERS ||--o{ WALLET_LEDGER_ENTRIES : "có bút toán"
    USERS ||--o{ WALLET_HOLDS : "bị giữ tiền"
    USERS ||--o{ WALLET_TOP_UPS : "nạp"
    USERS ||--o{ WALLET_BANK_ACCOUNTS : "liên kết"
    USERS ||--o{ WALLET_PAYOUT_REQUESTS : "yêu cầu rút"
    WALLET_BANK_ACCOUNTS ||--o{ WALLET_PAYOUT_REQUESTS : "nhận tiền"
    WALLET_HOLDS o|--o{ WALLET_PAYOUT_REQUESTS : "giữ cho"
    BOOKINGS ||--o| OWNER_EARNING_SETTLEMENTS : "kết chuyển doanh thu"
    WALLET_LEDGER_ENTRIES o|--o| OWNER_EARNING_SETTLEMENTS : "bút toán cộng ví"
    USERS ||--o{ FINANCE_AUDIT_EVENTS : "thao tác bởi Quản trị viên"

    WALLET_ACCOUNTS {
        bigint user_id PK
        decimal balance "CHECK >= 0"
    }
    WALLET_LEDGER_ENTRIES {
        bigint id PK
        bigint user_id FK
        varchar entry_type
        decimal amount "khác 0"
        decimal balance_after "CHECK >= 0"
        varchar reference_type
        bigint reference_id
        varchar idempotency_key "duy nhất theo user_id"
    }
    WALLET_HOLDS {
        bigint id PK
        bigint user_id FK
        decimal amount
        varchar status "HELD, CAPTURED, RELEASED"
    }
    WALLET_TOP_UPS {
        bigint id PK
        bigint user_id FK
        decimal amount
        varchar provider
        varchar txn_ref UK
        varchar provider_transaction_id "duy nhất theo provider"
        timestamp expires_at
        varchar status "PENDING, SUCCESS, FAILED, EXPIRED"
    }
    WALLET_BANK_ACCOUNTS {
        bigint id PK
        bigint user_id FK
        varchar bank_code
        varchar account_number
    }
    WALLET_PAYOUT_REQUESTS {
        bigint id PK
        bigint user_id FK
        bigint bank_account_id FK
        bigint hold_id FK
        timestamp expires_at
        decimal amount
        varchar status "PENDING, APPROVED, REJECTED, PAID, FAILED"
    }
    OWNER_EARNING_SETTLEMENTS {
        bigint id PK
        bigint booking_id FK
        bigint owner_id FK
        bigint ledger_entry_id FK
        varchar status
        varchar mode
    }
    FINANCE_AUDIT_EVENTS {
        bigint id PK
        bigint actor_id FK
    }
    BOOKINGS {
        bigint id PK
    }
```

### 3.3. Cộng đồng, Tìm kèo, Nhắn tin và báo cáo

**Hình 3.3. ERD nhóm Cộng đồng, Tìm kèo, Nhắn tin**

```mermaid
erDiagram
    USERS ||--o{ POSTS : "đăng"
    POSTS ||--o{ POST_IMAGES : "kèm ảnh"
    POSTS ||--o{ POST_VIDEOS : "kèm video"
    MEDIA_FILES ||--o{ POST_VIDEOS : "video riêng tư"
    POST_COMMENTS ||--o{ POST_COMMENTS : "trả lời"
    POST_COMMENTS ||--o{ COMMENT_REACTIONS : "cảm xúc"
    USERS ||--o{ COMMENT_REACTIONS : "thả"
    MEDIA_FILES ||--o{ POST_IMAGES : "tệp ảnh"
    POSTS ||--o{ POST_COMMENTS : "có bình luận"
    POSTS ||--o{ POST_REACTIONS : "có cảm xúc"
    USERS ||--o{ POST_COMMENTS : "viết"
    USERS ||--o{ POST_REACTIONS : "thả"
    POSTS ||--o| MATCHMAKING_REQUESTS : "bài tìm kèo"
    USERS ||--o{ MATCHMAKING_REQUESTS : "là chủ kèo"
    SKILL_LEVELS ||--o{ MATCHMAKING_REQUESTS : "min và max trình độ"
    BOOKINGS ||--o| MATCHMAKING_REQUESTS : "gắn sân"
    MATCHMAKING_REQUESTS ||--o{ MATCHMAKING_INVITATIONS : "Xin tham gia và Mời tham gia"
    MATCHMAKING_REQUESTS ||--o| MATCHMAKING_BILLS : "bảng phí"
    MATCHMAKING_BILLS ||--o{ MATCHMAKING_FEE_SHARES : "phần phí"
    MATCHMAKING_BILLS ||--o{ MATCHMAKING_FEE_OPERATIONS : "thu hoàn nhận"
    MATCHMAKING_FEE_SHARES o|--o{ MATCHMAKING_FEE_OPERATIONS : "nghĩa vụ"
    WALLET_LEDGER_ENTRIES o|--o| MATCHMAKING_FEE_OPERATIONS : "bút toán ví"
    MATCHMAKING_REQUESTS ||--o{ MATCHMAKING_BOOKING_LINKS : "lịch sử sân"
    BOOKINGS ||--o{ MATCHMAKING_BOOKING_LINKS : "được gắn"
    USERS ||--o{ MATCHMAKING_INVITATIONS : "tham gia"
    MATCHMAKING_REQUESTS ||--o| MATCHMAKING_MATCHES : "chốt thành"
    MATCHES ||--o| MATCHMAKING_MATCHES : "liên kết"
    BOOKINGS ||--o| MATCHES : "sân của trận"
    MATCHES ||--o{ MATCH_PLAYERS : "người chơi"
    USERS ||--o{ MATCH_PLAYERS : "tham gia"
    MATCHES ||--o{ MATCH_GAMES : "các set"
    MATCHMAKING_REQUESTS ||--o| MATCHMAKING_REQUEST_CONVERSATIONS : "nhóm chat"
    CONVERSATIONS ||--o| MATCHMAKING_REQUEST_CONVERSATIONS : "thuộc kèo"
    CONVERSATIONS ||--o{ CONVERSATION_MEMBERS : "thành viên"
    USERS ||--o{ CONVERSATION_MEMBERS : "tham gia"
    CONVERSATIONS ||--o{ MESSAGES : "chứa"
    MESSAGES ||--o{ MESSAGE_ATTACHMENTS : "đính kèm"
    MESSAGES ||--o{ MESSAGE_REACTIONS : "cảm xúc"
    USERS ||--o{ USER_BLOCKS : "chặn"
    USERS ||--o{ REPORTS : "báo cáo"
    POSTS ||--o{ REPORTS : "là đối tượng"
    MESSAGES ||--o{ REPORTS : "là đối tượng"

    POSTS {
        bigint id PK
        bigint author_id FK
        varchar type "FREE, MATCH_FINDING, TOURNAMENT_RESULT"
        text body "tối đa 2000 ký tự"
        timestamp published_at
        bigint tournament_id FK
    }
    MATCHMAKING_REQUESTS {
        bigint id PK
        bigint player_id FK
        bigint post_id FK
        smallint flow_version "2 cho kèo mới"
        int recruitment_count
        boolean recruitment_open
        varchar province_code FK
        varchar ward_code FK
        varchar fee_model "FIXED, ACTUAL"
        varchar collection_method "WALLET, DIRECT"
        varchar venue_source "NONE, EXTERNAL, BOOKING"
        int version
        int closure_revision
        timestamp terms_locked_at
        timestamp start_at
        int duration_minutes
        varchar status "OPEN, MATCHED, CANCELLED, EXPIRED"
        bigint booking_id FK "tùy chọn"
    }
    MATCHMAKING_INVITATIONS {
        bigint id PK
        bigint request_id FK
        bigint created_by FK
        bigint player_id FK
        varchar kind "INVITE, APPLY"
        varchar status
        timestamp expires_at
    }
    MATCHES {
        bigint id PK
        varchar match_type
        timestamp scheduled_at
        varchar status "PENDING_COURT, CONFIRMED, IN_PROGRESS, COMPLETED, CANCELLED"
        bigint booking_id FK "duy nhất"
    }
    MATCH_PLAYERS {
        bigint id PK
        bigint match_id FK
        bigint player_id FK
    }
    MATCH_GAMES {
        bigint id PK
        bigint match_id FK
        int game_no
    }
    CONVERSATIONS {
        bigint id PK
        varchar type "DIRECT, GROUP"
        varchar status "ACTIVE, DISSOLVED"
        varchar system_kind "NULL hoặc TOURNAMENT"
        bigint last_seq
    }
    CONVERSATION_MEMBERS {
        bigint conversation_id PK,FK
        bigint user_id PK,FK
        varchar state "ACTIVE, LEFT"
    }
    MESSAGES {
        bigint id PK
        bigint conversation_id FK
        bigint seq
    }
    REPORTS {
        bigint id PK
        bigint reporter_id FK
        varchar status "đúng một đối tượng bị báo cáo"
    }
    MEDIA_FILES {
        bigint id PK
        varchar kind "IMAGE, FILE, VIDEO"
    }
    POST_IMAGES {
        bigint id PK
    }
    POST_COMMENTS {
        bigint id PK
        bigint reply_to_id FK
    }
    POST_VIDEOS {
        bigint id PK
        bigint post_id FK
        bigint media_id FK
    }
    COMMENT_REACTIONS {
        bigint comment_id PK,FK
        bigint user_id PK,FK
        varchar type
    }
    POST_REACTIONS {
        bigint post_id PK,FK
        bigint user_id PK,FK
    }
    MATCHMAKING_MATCHES {
        bigint id PK
    }
    MATCHMAKING_REQUEST_CONVERSATIONS {
        bigint request_id PK,FK
        bigint conversation_id FK,UK
    }
    MESSAGE_ATTACHMENTS {
        bigint id PK
    }
    MESSAGE_REACTIONS {
        bigint message_id PK,FK
        bigint user_id PK,FK
    }
    USER_BLOCKS {
        bigint blocker_id PK,FK
        bigint blocked_id PK,FK
    }
```

### 3.4. Giải đấu

**Hình 3.4. ERD nhóm Giải đấu**

```mermaid
erDiagram
    USERS ||--o{ TOURNAMENTS : "tạo (Ban tổ chức)"
    SKILL_LEVELS ||--o{ TOURNAMENTS : "điều kiện min và max"
    CONVERSATIONS ||--o| TOURNAMENTS : "nhóm chat của giải"
    TOURNAMENTS ||--o{ TOURNAMENT_TEAMS : "có đội đôi"
    USERS ||--o{ TOURNAMENT_TEAMS : "đội trưởng"
    TOURNAMENT_TEAMS ||--o{ TEAM_INVITATIONS : "mời đồng đội"
    TOURNAMENT_TEAMS ||--o{ TOURNAMENT_TEAM_PLAYERS : "thành viên"
    USERS ||--o{ TOURNAMENT_TEAM_PLAYERS : "tham gia đội"
    TOURNAMENTS ||--o{ TOURNAMENT_REGISTRATIONS : "có đăng ký"
    USERS ||--o{ TOURNAMENT_REGISTRATIONS : "đăng ký đơn"
    TOURNAMENT_TEAMS ||--o| TOURNAMENT_REGISTRATIONS : "đăng ký đôi"
    TOURNAMENT_REGISTRATIONS ||--o{ PAYMENTS : "lệ phí"
    TOURNAMENTS ||--o{ TOURNAMENT_MATCHES : "nhánh đấu"
    MATCHES ||--|| TOURNAMENT_MATCHES : "trận tương ứng"
    TOURNAMENT_REGISTRATIONS ||--o{ TOURNAMENT_MATCHES : "hai bên và người thắng"
    TOURNAMENT_MATCHES ||--o| TOURNAMENT_MATCHES : "next_match_id"
    TOURNAMENTS ||--o{ TOURNAMENT_RANKING_POINTS : "điểm xếp hạng"
    USERS ||--o{ TOURNAMENT_RANKING_POINTS : "nhận điểm"
    TOURNAMENT_MATCHES ||--o{ SKILL_RATING_EVENTS : "sinh sự kiện điểm"
    USERS ||--o{ SKILL_RATING_EVENTS : "đổi điểm"
    TOURNAMENTS ||--o{ SKILL_LEVEL_CHANGES : "gây đổi bậc"
    USERS ||--o{ SKILL_LEVEL_CHANGES : "đổi bậc"
    TOURNAMENTS ||--o{ POSTS : "bài kết quả"

    TOURNAMENTS {
        bigint id PK
        bigint creator_id FK
        varchar match_type "SINGLES, DOUBLES"
        varchar competition_type "PROFESSIONAL"
        numeric entry_fee
        int participant_limit "2-128"
        int court_count "1-20"
        varchar status
        bigint draw_seed
        int version "khóa lạc quan"
    }
    TOURNAMENT_TEAMS {
        bigint id PK
        bigint tournament_id FK
        bigint captain_id FK
        varchar status "FORMING, FULL, REGISTERED, DISBANDED"
    }
    TEAM_INVITATIONS {
        bigint id PK
        bigint team_id FK
        bigint inviter_id FK
        bigint invitee_id FK
        varchar status
    }
    TOURNAMENT_TEAM_PLAYERS {
        bigint id PK
        bigint team_id FK
        bigint player_id FK
        varchar role "CAPTAIN, MEMBER"
    }
    TOURNAMENT_REGISTRATIONS {
        bigint id PK
        bigint tournament_id FK
        bigint player_id FK "đơn"
        bigint team_id FK "đôi"
        varchar status
        int seed_no
        numeric paid_amount
    }
    TOURNAMENT_MATCHES {
        bigint id PK
        bigint tournament_id FK
        bigint match_id FK
        bigint registration1_id FK
        bigint registration2_id FK
        bigint winner_registration_id FK
        bigint next_match_id FK
        int round_index
        int match_index
        varchar resolution "UNRESOLVED, WINNER_DECLARED, RETIRED, WALKOVER, NONE"
        varchar court_label
    }
    TOURNAMENT_RANKING_POINTS {
        bigint id PK
        bigint player_id FK
        bigint tournament_id FK
        varchar placement
        numeric points
    }
    SKILL_RATING_EVENTS {
        bigint id PK
        bigint player_id FK
        bigint tournament_match_id FK
        numeric rating_before
        numeric rating_after
    }
    SKILL_LEVEL_CHANGES {
        bigint id PK
        bigint player_id FK
        bigint tournament_id FK
        varchar reason
    }
    MATCHES {
        bigint id PK
    }
    PAYMENTS {
        bigint id PK
    }
    CONVERSATIONS {
        bigint id PK
    }
    SKILL_LEVELS {
        bigint id PK
    }
    USERS {
        bigint id PK
    }
    POSTS {
        bigint id PK
    }
```

### 3.5. Bất biến được bảo đảm ở lớp cơ sở dữ liệu

**Bảng 3.1. Các ràng buộc CSDL quan trọng**

| Bất biến | Cơ chế |
|---|---|
| Hai lượt đặt sân hiệu lực không chồng thời gian trên một sân | `EXCLUDE USING gist (court_id WITH =, booking_range WITH &&) WHERE status IN (...)` |
| Số dư ví không âm; bút toán khác 0 | CHECK |
| Mỗi thao tác tiền chỉ ghi một lần | Chỉ mục duy nhất từng phần theo (`user_id`, `idempotency_key`) |
| Một giao dịch ngân hàng chỉ cộng ví một lần | Chỉ mục duy nhất theo (`provider`, `provider_transaction_id`) |
| Thanh toán thuộc đúng một đối tượng (lượt đặt sân hoặc đăng ký giải) | CHECK `chk_payment_target` |
| Kèo có số tuyển dương, khu vực, mô hình phí và nguồn sân hợp lệ; ràng buộc hình dạng trận phụ thuộc phiên bản dữ liệu | CHECK theo flow_version |
| Một lượt đặt sân gắn tối đa một kèo, một trận | Chỉ mục duy nhất |
| Một người một đăng ký giải `CONFIRMED`; một đội đang hoạt động mỗi giải; hạt giống duy nhất | Chỉ mục duy nhất từng phần |
| Đăng ký đơn có `player_id`, đăng ký đôi có `team_id`, không đồng thời | CHECK `chk_tournament_registration_type` |
| Vị trí trận trong nhánh duy nhất | `uq_tournament_match_position` |
| Mỗi báo cáo đúng một đối tượng | CHECK `chk_report_target` |
| Mỗi cặp người dùng một hội thoại 1-1 | `uq_conversations_direct_pair` |
| Bài kết quả giải gắn đúng một giải, mỗi tác giả một bài | CHECK + chỉ mục duy nhất |

---



### 3.6. Dữ liệu bổ sung: hợp tác, cơ sở và phí

Các nhóm dữ liệu dưới đây tách thông tin đề nghị và xét duyệt khỏi thông tin đang có hiệu lực; tách bảng phí, phần phí từng người và nhật ký thao tác tiền để bảo toàn lịch sử.

**Hình 3.5. ERD bảng phí và lịch sử liên kết sân **

```mermaid
erDiagram
    MATCHMAKING_REQUESTS ||--o| MATCHMAKING_BILLS : "một bảng phí"
    MATCHMAKING_BILLS ||--o{ MATCHMAKING_FEE_SHARES : "phần từng đối tượng"
    MATCHMAKING_BILLS ||--o{ MATCHMAKING_FEE_OPERATIONS : "thu hoàn nhận"
    MATCHMAKING_INVITATIONS o|--o| MATCHMAKING_FEE_SHARES : "phần thành viên"
    MATCHMAKING_FEE_SHARES o|--o{ MATCHMAKING_FEE_OPERATIONS : "thu hoặc hoàn"
    MATCHMAKING_FEE_OPERATIONS o|--o{ MATCHMAKING_FEE_OPERATIONS : "hoàn của thu gốc"
    WALLET_LEDGER_ENTRIES o|--o| MATCHMAKING_FEE_OPERATIONS : "bút toán nếu dùng ví"
    MATCHMAKING_REQUESTS ||--o{ MATCHMAKING_BOOKING_LINKS : "lịch sử"
    BOOKINGS ||--o{ MATCHMAKING_BOOKING_LINKS : "lượt đặt sân liên kết"
    MATCHMAKING_BILLS {
        bigint id PK
        bigint request_id FK
        decimal estimate_court
        decimal estimate_shuttle
        decimal estimate_other
        int estimate_count
        decimal actual_court
        decimal actual_shuttle
        decimal actual_other
        int actual_count
        boolean precollect_enabled
        int version
        timestamp finalized_at
    }
    MATCHMAKING_FEE_SHARES {
        bigint id PK
        bigint bill_id FK
        varchar subject_kind "HOST, MEMBER, EXTERNAL"
        varchar subject_key
        bigint membership_id FK
        bigint player_id FK
        decimal quoted_amount
        decimal final_amount
        timestamp first_paid_at
        timestamp excluded_at
    }
    MATCHMAKING_FEE_OPERATIONS {
        bigint id PK
        bigint bill_id FK
        bigint share_id FK "null khi payout"
        varchar operation_kind "CHARGE, REFUND, PAYOUT"
        varchar source "WALLET, DIRECT"
        decimal amount
        varchar status "PENDING, SUCCEEDED, FAILED, CANCELLED"
        bigint parent_operation_id FK
        bigint ledger_entry_id FK
        varchar business_key UK
        varchar client_request_id
        varchar request_hash
        uuid claim_token
        timestamp claimed_until
    }
    MATCHMAKING_BOOKING_LINKS {
        bigint id PK
        bigint request_id FK
        bigint booking_id FK
        timestamp linked_at
        timestamp unlinked_at
        timestamp booking_cancelled_at
    }
```

Các ràng buộc đáng chú ý: một bill/kèo; một share/subject và một share/membership; operation gắn đúng bill/share; REFUND có parent_operation_id, PAYOUT không có share; DIRECT không có ledger; WALLET SUCCEEDED bắt buộc ledger. business_key và cặp actor/clientRequestId duy nhất. Liên kết lượt đặt sân đang hiệu lực duy nhất theo kèo và lượt đặt sân, giữ được nhiều dòng lịch sử sau thay/hủy.

**Hình 3.6. ERD bổ sung chủ sân, ảnh và địa phương**

```mermaid
erDiagram
    USERS o|--o{ OWNER_PARTNERSHIP_REQUESTS : "tài khoản tạo ra"
    ADMINISTRATIVE_PROVINCES ||--o{ ADMINISTRATIVE_WARDS : "gồm"
    ADMINISTRATIVE_PROVINCES o|--o{ FACILITIES : "địa phương"
    FACILITIES ||--o{ FACILITY_IMAGES : "ảnh hiệu lực"
    MEDIA_FILES ||--o{ FACILITY_IMAGES : "ảnh và thumbnail"
    USERS o|--o{ BOOKINGS : "created_by_owner_id"
    OWNER_PARTNERSHIP_REQUESTS {
        bigint id PK
        varchar email
        varchar contact_name
        varchar phone
        varchar facility_name
        varchar province_code FK
        varchar ward_code FK
        varchar status "PENDING, CONTACTED, APPROVED, REJECTED"
        bigint created_user_id FK
        bigint processed_by FK
        timestamp processed_at
    }
    FACILITY_IMAGES {
        bigint id PK
        bigint facility_id FK
        bigint media_id FK
        bigint thumb_media_id FK
        int position
    }
    BOOKINGS {
        bigint id PK
        bigint created_by_owner_id FK
        varchar guest_name
        varchar guest_phone
    }
```

Đề nghị hợp tác chỉ có một hồ sơ mở/email; APPROVED phải có created_user_id, REJECTED có lý do. Tạo tài khoản chủ sân không đồng thời duyệt cơ sở. Ảnh đề xuất được lưu trong dữ liệu xét duyệt, không thay facility_images trước khi Quản trị viên duyệt. Phường/xã có quan hệ cặp province_code/ward_code; các trường địa chỉ cũ phục vụ tương thích, không tạo thêm danh mục quận/huyện mới.

---

### 3.7. Dữ liệu đánh giá người chơi sau trận

**Hình 3.7. ERD đánh giá sau trận chỉ dùng tham khảo**

```mermaid
erDiagram
    USERS ||--o{ PLAYER_RATINGS : "người gửi"
    USERS ||--o{ PLAYER_RATINGS : "người nhận"
    MATCHES ||--o{ PLAYER_RATINGS : "trận đã hoàn thành"
    MATCH_PLAYERS ||--o{ PLAYER_RATINGS : "khóa ghép người gửi cùng trận"
    MATCH_PLAYERS ||--o{ PLAYER_RATINGS : "khóa ghép người nhận cùng trận"
    PLAYER_RATINGS {
        bigint id PK
        bigint rater_id FK
        bigint rated_player_id FK
        bigint match_id FK
        int skill_rating "kỹ năng 1-5, tham khảo"
        int attitude_rating "thái độ 1-5, tham khảo"
        text comment
        timestamp created_at
    }
```

UNIQUE uq_player_rating áp dụng (rater_id, rated_player_id, match_id); CHECK điểm 1–5 và không tự đánh giá. Hai khóa ngoại ghép (match_id, rater_id) và (match_id, rated_player_id) tới match_players bảo đảm cùng trận. Trạng thái COMPLETED và loại trừ trận giải do Dịch vụ đánh giá kiểm tra, được kiểm tra trước khi ghi đánh giá.

Khóa duy nhất trên người gửi, người nhận và trận ngăn đánh giá trùng. Yêu cầu lặp trả trạng thái đã đánh giá; chỉ bản ghi mới tạo thông báo. Đánh giá được tổng hợp để hiển thị tham khảo, không tham gia thuật toán phong độ hoặc điều chỉnh bậc.

## 4. Thiết kế hành vi (sơ đồ trạng thái và tuần tự)

### 4.1. Sơ đồ trạng thái

**Hình 4.1. Vòng đời lượt đặt sân: tự đặt, đặt hộ tài khoản và khách vãng lai**

```mermaid
stateDiagram-v2
    [*] --> PENDING_PAYMENT : Người chơi tự đặt hoặc chủ đặt hộ Người chơi
    [*] --> CONFIRMED : Chủ đặt cho khách vãng lai, không thu ví
    PENDING_PAYMENT --> CONFIRMED : Người trả xác nhận thanh toán ví
    PENDING_PAYMENT --> EXPIRED : Hết hạn giữ chỗ
    PENDING_PAYMENT --> CANCELLED : Hủy, không hoàn vì chưa thanh toán
    CONFIRMED --> CANCELLED : Hủy hợp lệ theo cấu hình
    CONFIRMED --> IN_PROGRESS : Đến giờ bắt đầu
    IN_PROGRESS --> COMPLETED : Đến giờ kết thúc
    EXPIRED --> [*]
    CANCELLED --> [*]
    COMPLETED --> [*]
```

Đặt sân khách vãng lai không có expires_at và không sinh hoàn ví do không có khoản trả ví. Đặt sân có thanh toán bị hủy hợp lệ tạo yêu cầu hoàn; không suy ra “CONFIRMED luôn đã trả ví”.

**Hình 4.2. Vòng đời kèo và trạng thái tuyển độc lập**

```mermaid
stateDiagram-v2
    [*] --> OPEN : Tạo kèo, bài chưa công khai tới khi publish
    OPEN --> MATCHED : Chủ chốt, đóng tuyển, không tự thu
    OPEN --> EXPIRED : Đến giờ mà chưa chốt
    OPEN --> CANCELLED : Chủ hủy
    MATCHED --> MATCHED : Mở tuyển bù hoặc chốt bổ sung trước giờ
    MATCHED --> MATCHED : Rút hoặc loại người, giữ buổi
    MATCHED --> CANCELLED : Chủ hủy buổi
    EXPIRED --> [*]
    CANCELLED --> [*]
```

recruitment_open là cờ độc lập: có thể true khi MATCHED để tuyển bù. Đến giờ đóng tuyển, chỉ hết hạn yêu cầu đang chờ; người đã nhận giữ suất. trận có vòng đời riêng, kèo không thêm trạng thái COMPLETED.

**Hình 4.3. Vòng đời trận của kèo **

```mermaid
stateDiagram-v2
    [*] --> CONFIRMED : Chủ chốt, sân và số người không chặn
    CONFIRMED --> IN_PROGRESS : Đến giờ chơi
    IN_PROGRESS --> COMPLETED : Hết thời lượng
    CONFIRMED --> CANCELLED : Chủ hủy buổi hợp lệ
    CANCELLED --> [*]
    COMPLETED --> [*]
```

Đối với buổi tuyển người hiện hành, thiếu chi tiết sân hoặc hủy lịch đặt sân liên kết không tự hủy buổi. PENDING_COURT chỉ sử dụng khi đọc lịch sử tương thích.

**Hình 4.4. Vòng đời của giải đấu**

```mermaid
stateDiagram-v2
    [*] --> DRAFT : Người chơi tạo giải, trở thành Ban tổ chức
    DRAFT --> OPEN_FOR_REGISTRATION : Ban tổ chức mở đăng ký
    OPEN_FOR_REGISTRATION --> REGISTRATION_CLOSED : Ban tổ chức đóng hoặc tự đóng tại registration_end
    OPEN_FOR_REGISTRATION --> CANCELLED : đóng đăng ký mà dưới 2 đăng ký
    REGISTRATION_CLOSED --> READY : bốc thăm + xếp lịch
    READY --> IN_PROGRESS : trận đầu tiên bắt đầu
    IN_PROGRESS --> COMPLETED : chung kết có kết quả, Ban tổ chức hoàn tất hoặc tự hoàn tất sau 3 ngày
    DRAFT --> CANCELLED : Ban tổ chức hủy
    REGISTRATION_CLOSED --> CANCELLED : Ban tổ chức hoặc Quản trị viên hủy
    READY --> CANCELLED : Ban tổ chức hoặc Quản trị viên hủy
    IN_PROGRESS --> CANCELLED : Quản trị viên hủy hoặc tự hủy sau 14 ngày chưa xong
    COMPLETED --> [*]
    CANCELLED --> [*]
```

### 4.2. Sơ đồ tuần tự

Sơ đồ tuần tự thể hiện tác nhân, thành phần chịu trách nhiệm và ranh giới giao dịch. Sự kiện tới giao diện được phát sau khi dữ liệu đã hoàn tất ghi nhận.

**Hình 4.5. Đăng nhập và kiểm tra CSRF cho các yêu cầu sau đó**

```mermaid
sequenceDiagram
    autonumber
    actor U as Người dùng
    participant FE as React SPA
    participant MW as Middleware (csrf, rate-limit)
    participant AC as Bộ điều khiển tài khoản
    participant AS as Dịch vụ tài khoản
    participant AR as Kho dữ liệu tài khoản
    participant DB as PostgreSQL

    U->>FE: Nhập email, mật khẩu
    FE->>MW: POST /api/v1/auth/login
    MW->>MW: Giới hạn 20 lần/15 phút/IP, bỏ qua CSRF (tuyến API công khai)
    MW->>AC: login
    AC->>AS: login(email, password)
    AS->>AR: findUserByEmail
    AR->>DB: SELECT users
    alt Không có user hoặc đã xóa mềm
        AS->>AS: dummyVerify (cân bằng thời gian)
        AS-->>FE: 401 AUTH_INVALID_CREDENTIALS
    else Đang bị khóa
        AS-->>FE: 429 AUTH_ACCOUNT_LOCKED + Retry-After
    else Sai mật khẩu
        AS->>AR: recordFailedLogin (ngưỡng 5, khóa 15 phút)
        AS-->>FE: 401 AUTH_INVALID_CREDENTIALS
    else Đúng mật khẩu
        AS->>AR: resetLoginLockout
        AS->>AS: kiểm tra trạng thái SUSPENDED/DEACTIVATED
        AS->>AR: createLoginSession(userId, role)
        AR->>DB: INSERT auth_sessions (chỉ lưu SHA-256 của token)
        AS-->>AC: token thô + csrfToken + thông tin user
        AC-->>FE: 200, Set-Cookie sid (HttpOnly), csrf_token
    end
    Note over FE,MW: Yêu cầu ghi tiếp theo
    FE->>MW: POST /api/v1/... + Cookie sid, csrf_token + Header X-CSRF-Token
    MW->>MW: So sánh hằng thời gian cookie và header
    alt Không khớp
        MW-->>FE: 403 AUTH_CSRF_TOKEN_INVALID
    else Khớp
        MW->>AC: authenticate: tra phiên theo băm, kiểm tra trạng thái tài khoản
    end
```

**Hình 4.6. Đặt sân, giữ chỗ và thanh toán bằng Ví sàn**

```mermaid
sequenceDiagram
    autonumber
    actor P as Người chơi
    participant FE as React SPA
    participant BS as Dịch vụ đặt sân
    participant PS as Dịch vụ thanh toán
    participant WS as Dịch vụ ví
    participant OE as Dịch vụ doanh thu chủ sân
    participant DB as PostgreSQL

    loop mỗi 8 giây
        FE->>BS: GET /courts/:id/availability
        BS-->>FE: slot trống và giá
    end
    P->>FE: Chọn sân, ngày, giờ
    FE->>BS: POST /bookings
    BS->>BS: kiểm tra cấu hình, thời lượng, cửa sổ ngày, giờ mở cửa, bảng giá
    BS->>DB: INSERT bookings (PENDING_PAYMENT, expires_at = now + 10 phút) + pricing details
    alt Trùng khung giờ
        DB-->>BS: vi phạm ex_bookings_court_no_overlap
        BS-->>FE: lỗi xung đột
    else Thành công
        BS-->>FE: 201 lượt đặt sân + thời hạn giữ chỗ
    end
    P->>FE: Bấm thanh toán
    FE->>PS: POST /bookings/:id/payment
    PS->>DB: BEGIN
    PS->>DB: khóa users (người chơi, chủ cơ sở) theo ID tăng dần, rồi khóa lượt đặt sân
    PS->>PS: kiểm tra chủ lượt đặt sân, PENDING_PAYMENT, chưa quá hạn
    PS->>WS: Ghi nợ PAYMENT, khóa booking-payment:id
    WS->>DB: UPDATE wallet_accounts, INSERT wallet_ledger_entries
    PS->>DB: INSERT payments (WALLET, SUCCESS)
    PS->>BS: Xác nhận lịch trong cùng giao dịch
    BS->>DB: UPDATE bookings CONFIRMED
    PS->>OE: Kết chuyển doanh thu trong giao dịch
    OE->>DB: cộng ví chủ sân (OWNER_EARNING) nếu bật tự cộng
    PS->>DB: COMMIT
    PS-->>FE: 200
    PS->>PS: sau commit, phát BookingConfirmed trên bus nội bộ để kích hoạt thông báo
```

**Hình 4.7. Nạp ví qua SePay (webhook an toàn khi gọi lặp)**

```mermaid
sequenceDiagram
    autonumber
    actor P as Người chơi
    participant FE as React SPA
    participant TS as Dịch vụ nạp ví
    participant SP as SePay
    participant DB as PostgreSQL

    P->>FE: Nhập số tiền cần nạp
    FE->>TS: POST /wallet/top-ups
    TS->>DB: INSERT wallet_top_ups (PENDING, txn_ref = TOPUP-...)
    TS-->>FE: mã QR chuyển khoản + nội dung chứa TOPUP-...
    P->>SP: Chuyển khoản ngân hàng kèm nội dung
    SP->>TS: POST /payments/sepay/bank-webhook (thân thô + chữ ký)
    TS->>TS: xác minh chữ ký HMAC trên thân thô
    alt Chữ ký sai
        TS->>DB: ghi cảnh báo cho Quản trị viên
        TS-->>SP: 401 PAYMENT_SIGNATURE_INVALID
    else Hợp lệ, transferType = in
        TS->>TS: tìm TOPUP-... trong nội dung hoặc code, đọc số tiền
        TS->>DB: BEGIN, khóa dòng wallet_top_ups theo txn_ref
        alt Không thấy hoặc lệch số tiền
            TS->>DB: ghi cảnh báo, rollback
            TS-->>SP: lỗi (PAYMENT_AMOUNT_MISMATCH / WALLET_TOP_UP_NOT_FOUND)
        else Đã SUCCESS
            TS-->>SP: success (không cộng lần hai)
        else PENDING
            TS->>DB: cộng ví (TOP_UP, khóa wallet-topup:id)
            TS->>DB: UPDATE wallet_top_ups SUCCESS, lưu provider_transaction_id
            TS-->>SP: success
        end
    end
    loop thăm dò trang ví
        FE->>TS: GET /wallet
        TS-->>FE: số dư mới
    end
```

**Hình 4.8. Chốt danh sách và người chơi chủ động trả ví**

```mermaid
sequenceDiagram
    autonumber
    actor H as Chủ kèo
    actor P as Thành viên
    participant RL as Dịch vụ vòng đời kèo
    participant FS as Dịch vụ phí tham gia
    participant WS as Dịch vụ ví
    participant DB as PostgreSQL
    H->>RL: POST close
    RL->>DB: Khóa và kiểm quyền, thời gian, lịch
    RL->>DB: Tạo hoặc dùng lại trận CONFIRMED, ghi lượt chốt
    RL->>DB: MATCHED, đóng tuyển và yêu cầu chờ, ghi thông báo
    RL->>DB: COMMIT, không ghi nợ ví
    P->>FS: GET fees, xem phần còn phải trả
    P->>FS: POST fees/shareId/payments, xác nhận tiền và phiên bản
    FS->>DB: BEGIN, khóa, kiểm chủ share và clientRequestId
    FS->>WS: debit ví chính người gọi, khóa mm-fee:operationId
    alt Đủ tiền
        WS->>DB: Ghi PAYMENT
        FS->>DB: operation SUCCEEDED, firstPaidAt, COMMIT
    else Thiếu ví
        FS->>DB: operation FAILED, giữ suất, COMMIT
    end
```

Thu DIRECT dùng POST fees/:shareId/receipts do chủ xác nhận, không tạo bút toán ví. Đường đặt sân chia chi phí cũ trả MATCHMAKING_LEGACY_SPLIT_UNAVAILABLE khi tạo thanh toán mới; chỉ trả lại kết quả đã thành công trong trường hợp replay hợp lệ.

**Hình 4.9. Rút/loại thành viên và nghĩa vụ hoàn phí**

```mermaid
sequenceDiagram
    autonumber
    actor A as Thành viên hoặc chủ
    participant RL as Dịch vụ vòng đời kèo
    participant FS as Dịch vụ phí tham gia
    participant CH as RecruitmentChatPort
    participant DB as PostgreSQL
    A->>RL: withdraw hoặc DELETE members/playerId
    RL->>DB: BEGIN, khóa users, kèo, đọc lại danh sách
    RL->>RL: Kiểm quyền và trước giờ bắt đầu
    alt Tự rút và đã có firstPaidAt
        RL->>DB: ROLLBACK
        RL-->>A: MATCHMAKING_INVITATION_NOT_WITHDRAWABLE
    else Tự rút chưa trả hoặc chủ loại
        RL->>DB: WITHDRAWN, đánh dấu rời trận nếu có
        RL->>FS: exclude, hủy lệnh thu chờ, reserveRefunds theo nguồn
        RL->>CH: Gỡ thành viên khỏi nhóm trong cùng giao dịch
        RL->>DB: COMMIT, trả suất ngay, không tự mở tuyển
        RL-->>A: Đã rời, trạng thái hoàn nếu có
    end
```

Hoàn WALLET được tiến trình nền xử lý; hoàn DIRECT chờ chủ trả ngoài và xác nhận. Tình trạng hoàn chưa xong không giữ lại suất của người đã bị loại. Chủ có thể chủ động mở tuyển bù trước giờ bằng POST reopen.

**Hình 4.10. Bốc thăm và xếp lịch tự động**

```mermaid
sequenceDiagram
    autonumber
    actor O as Ban tổ chức
    participant FE as React SPA
    participant BR as Dịch vụ nhánh đấu
    participant GEN as buildBracket (hàm thuần)
    participant SC as Dịch vụ lịch thi đấu
    participant SG as generateSchedule (hàm thuần)
    participant DB as PostgreSQL

    O->>FE: Xem gợi ý hạt giống, chỉnh số hạt giống
    FE->>BR: GET /tournaments/:id/seeds, PUT /tournaments/:id/seeds
    O->>FE: Bấm bốc thăm
    FE->>BR: POST /tournaments/:id/draw {version}
    BR->>DB: BEGIN, khóa giải, kiểm tra Ban tổ chức và version
    BR->>DB: đọc đăng ký CONFIRMED kèm bậc và điểm phong độ
    alt Chưa có hạt giống nào
        BR->>BR: gợi ý theo bậc, điểm phong độ, bộ sinh có hạt là ID giải
    end
    BR->>BR: drawSeed = số ngẫu nhiên, tạo bộ sinh ngẫu nhiên có hạt giống
    BR->>GEN: buildBracket(entries, rng)
    GEN-->>BR: bracketSize, byeCount, danh sách trận + liên kết trận kế
    BR->>DB: INSERT matches, tournament_matches, match_players, gán next_match_id
    BR->>SC: autoScheduleInTransaction
    SC->>SG: generateSchedule(trận, courtCount, thời lượng, nghỉ, khung giờ)
    SG-->>SC: court_label và giờ cho từng trận
    SC->>DB: UPDATE matches.scheduled_at, tournament_matches.court_label
    BR->>DB: thông báo người tham gia, UPDATE tournaments READY, draw_seed, ranking_rank_sum
    BR->>DB: COMMIT
    BR-->>FE: status READY
```

**Hình 4.11. Nhập kết quả, hoàn tất giải và cập nhật trình độ**

```mermaid
sequenceDiagram
    autonumber
    actor O as Ban tổ chức
    participant FE as React SPA
    participant MS as Dịch vụ kết quả trận
    participant TS as Dịch vụ giải đấu
    participant FEE as Dịch vụ lệ phí giải
    participant RK as Dịch vụ xếp hạng
    participant SR as Dịch vụ phong độ
    participant HUB as Bộ đẩy WebSocket
    participant DB as PostgreSQL

    O->>FE: Bắt đầu trận
    FE->>MS: POST .../matches/:mid/start
    MS->>DB: matches IN_PROGRESS, giải READY → IN_PROGRESS nếu là trận đầu
    O->>FE: Nhập tỉ số từng set
    FE->>MS: PUT .../matches/:mid/result
    MS->>MS: validateSets: 21 điểm cách 2, trần 30-29, 2 set thắng
    alt Tỉ số sai luật
        MS-->>FE: lỗi kèm lý do từng set
    else Hợp lệ
        MS->>DB: BEGIN, khóa giải và trận
        MS->>DB: ghi match_games, resolution, người thắng
        MS->>DB: đưa người thắng vào trận kế tiếp, ghi lại danh sách người chơi
        MS->>DB: COMMIT
        MS->>HUB: publish tournament.updated (scope MATCH)
        HUB-->>FE: tải lại bracket và lịch
    end
    O->>FE: Hoàn tất giải sau trận chung kết
    FE->>TS: POST /tournaments/:id/complete {version}
    TS->>DB: BEGIN, khóa advisory replay, khóa giải
    TS->>TS: chung kết đã có người thắng?
    TS->>FEE: creditOrganizer (một lần)
    TS->>DB: giải COMPLETED
    TS->>RK: writeForTournament (điểm xếp hạng)
    TS->>SR: replayInTransaction (phát lại mọi trận theo thứ tự hoàn tất)
    SR->>DB: ghi skill_rating_events, cập nhật điểm phong độ, skill_level_changes
    TS->>DB: COMMIT
    TS-->>FE: status COMPLETED
```

**Hình 4.12. Kết nối WebSocket và đẩy cập nhật**

```mermaid
sequenceDiagram
    autonumber
    actor U as Người chơi
    participant FE as React SPA
    participant HUB as Bộ đẩy WebSocket
    participant DB as PostgreSQL
    participant SV as Dịch vụ nhắn tin và giải đấu

    FE->>HUB: GET /api/v1/ws/messaging (Upgrade, Cookie sid)
    HUB->>DB: tra phiên theo băm token, kiểm tra user ACTIVE và cờ MESSAGING_ENABLED
    alt Phiên không hợp lệ
        HUB-->>FE: đóng kết nối mã 1008
    else Hợp lệ
        HUB-->>FE: kết nối mở
    end
    loop mỗi 25 giây khi tab hiển thị
        FE->>SV: POST /presence/heartbeat (REST)
    end
    FE->>HUB: tournament.watch {tournamentId} (tối đa 5)
    HUB->>HUB: canWatchTournament (không DRAFT, hoặc là Ban tổ chức)
    SV->>HUB: sau commit: message.created / conversation.member_changed / tournament.updated
    HUB-->>FE: đẩy sự kiện cho các kết nối liên quan
    Note over FE,HUB: Mất kết nối: FE gọi REST sync theo afterSeq để lấy tin còn thiếu
```

---

### 4.3. Trạng thái phí và yêu cầu ví

**Hình 4.13. Trạng thái thao tác phí kèo**

```mermaid
stateDiagram-v2
    [*] --> PENDING : Lệnh thu được xác nhận hoặc tạo nghĩa vụ hoàn
    PENDING --> SUCCEEDED : Thu hoặc hoàn thành công, lưu tham chiếu
    PENDING --> FAILED : Thu thiếu ví hoặc hoàn hết lượt thử
    PENDING --> CANCELLED : Hủy lệnh thu cũ đang chờ
    FAILED --> PENDING : Chủ thử lại hoàn WALLET hợp lệ
    SUCCEEDED --> [*]
    CANCELLED --> [*]
```

Thu WALLET mới thực hiện ngay từ lệnh chủ động của người trả; thiếu ví trả operation FAILED, muốn trả lại phải có lệnh xác nhận hợp lệ mới. Worker không chuyển CHARGE chờ thành SUCCEEDED. Với REFUND DIRECT, chủ xác nhận đã trả ngoài; tiến trình nền chỉ hoàn WALLET. PAYOUT được ghi thành công cùng bút toán cộng ví chủ. Các nhóm thu/hoàn/nhận cùng dùng bảng operation nhưng có kiểm quyền và chuyển trạng thái riêng.

**Hình 4.14. Hết hạn yêu cầu nạp/rút ví**

```mermaid
flowchart TD
    A[Yêu cầu có expires_at, mặc định 15 phút] --> B{Nạp hay rút?}
    B -- Nạp --> C[PENDING]
    C --> D[SUCCESS nếu webhook và điều kiện hợp lệ]
    C --> E[EXPIRED nếu quá hạn]
    B -- Rút --> F[PENDING hoặc APPROVED, có hold]
    F --> G[PAID khi Quản trị viên xác nhận chi hợp lệ]
    F --> H[FAILED khi quá hạn, nhả hold]
    F --> I[REJECTED khi bị từ chối, nhả hold]
```

Bộ xử lý hết hạn ví kiểm tra lại dòng rút dưới khóa, giải phóng hold trong cùng giao dịch. Các lệnh xử lý nạp/rút kiểm expires_at ngay tại thời điểm xử lý, không chỉ dựa vào việc tiến trình nền đã quét hay chưa. Giao dịch đến muộn không được mở lại yêu cầu hết hạn tùy tiện; đối soát theo luồng quản trị và chính sách dịch vụ tương ứng.

### 4.4. Tiếp nhận hợp tác và cơ sở nhập sẵn

**Hình 4.15. Xử lý đề nghị hợp tác chủ sân**

```mermaid
stateDiagram-v2
    [*] --> PENDING : Gửi biểu mẫu công khai hợp lệ
    PENDING --> CONTACTED : Quản trị viên đánh dấu đã liên hệ
    PENDING --> APPROVED : Quản trị viên duyệt, tạo tài khoản chủ
    CONTACTED --> APPROVED : Quản trị viên duyệt, tạo tài khoản chủ
    PENDING --> REJECTED : Từ chối có lý do
    CONTACTED --> REJECTED : Từ chối có lý do
    APPROVED --> [*]
    REJECTED --> [*]
```

Dịch vụ hợp tác chủ sân tạo tài khoản COURT_OWNER qua dịch vụ quản trị, ghi created_user_id/người xử lý và email outbox trong giao dịch. Form không cho email tài khoản hiện hữu chuyển vai trò; duyệt hợp tác không tự duyệt cơ sở/sân.

Tiếp nhận cơ sở nhập sẵn được xử lý riêng với đăng ký hợp tác. Chủ gửi yêu cầu cho cơ sở chưa xác nhận; quản trị viên duyệt người tiếp nhận. Chủ kiểm danh sách sân, giá và giờ trước khi xác nhận bản chụp. Cần ít nhất một sân; sân ACTIVE phải có giá hợp lệ. Bản chụp đã thay đổi bị từ chối và phải tải lại. Luồng này không cho chuyển nhượng tùy ý cơ sở đang vận hành.

---

### 4.5. Thiết kế đánh giá người chơi

**Hình 4.16. Tiếp nhận đánh giá sau trận giao lưu**

```mermaid
sequenceDiagram
    autonumber
    actor P as Người chơi
    participant API as Cổng API đánh giá
    participant RS as Dịch vụ đánh giá
    participant DB as PostgreSQL
    P->>API: POST /matches/matchId/ratings
    API->>API: Xác thực PLAYER, CSRF và dữ liệu đầu vào
    API->>RS: Gửi danh sách đánh giá
    RS->>DB: BEGIN, đọc trận và người tham gia
    RS->>RS: Kiểm COMPLETED, không phải trận giải, cùng trận, khác người gửi
    RS->>DB: Khóa tài khoản và hồ sơ theo thứ tự, ghi chống trùng
    RS->>DB: Ghi thông báo cho các đánh giá mới
    RS->>DB: COMMIT
    RS-->>API: Danh sách đã tạo và đã đánh giá trước đó
    API-->>P: Kết quả gửi đánh giá
```

Dịch vụ tiếp nhận từ một đến ba đối tượng trong một yêu cầu. Mỗi điểm kỹ năng và thái độ là số nguyên 1–5; nhận xét tối đa 500 ký tự. Khóa ghép với danh sách người tham gia bảo đảm cả người gửi và người nhận thuộc đúng trận. Trận giải bị từ chối bằng mã `RATING_DISABLED`; trận chưa hoàn tất không được gửi đánh giá.

API tổng hợp trả số lượng, trung bình làm tròn hai chữ số và phân bố điểm. Dưới ba lượt, người xem khác không phải quản trị viên không nhận trung bình và phân bố; chủ hồ sơ và quản trị viên xem theo quyền. Không có lượt thì điểm trung bình là null. Người chơi chỉ đọc lịch sử đã gửi của mình; quản trị viên được tra cứu lịch sử gửi hoặc nhận. Lịch sử thay đổi trình độ phục vụ quản trị được đọc riêng, không phát sinh thay đổi khi tra cứu.

Giao diện sau trận dẫn tới `/ratings/given` và hiển thị lịch sử; không có biểu mẫu gửi mới. API gửi vẫn kiểm quyền và điều kiện độc lập với khả năng hiển thị giao diện. Đánh giá chỉ tham khảo; tính phong độ và đổi bậc thuộc §5.3.

---

## 5. Thiết kế thuật toán

Sinh nhánh đấu và xếp lịch được thiết kế tất định, tách khỏi truy cập dữ liệu. Dịch vụ điều phối chuẩn bị đầu vào, kiểm điều kiện và lưu kết quả trong giao dịch. Cùng dữ liệu đầu vào và hạt ngẫu nhiên phải cho cùng kết quả, phục vụ tái lập lịch và nhánh đấu.

### 5.1. Thuật toán sinh nhánh đấu, hạt giống và BYE


**Đầu vào:** danh sách đăng ký `CONFIRMED` (mỗi mục có `registrationId`, `skillRank`, `skillRating`, `seedNo` hoặc rỗng) và bộ sinh ngẫu nhiên khởi tạo từ `draw_seed`.
**Đầu ra:** `bracketSize`, `byeCount`, `totalRounds`, các ô `slots`, danh sách trận kèm liên kết trận kế tiếp (`nextMatchRoundIndex`, `nextMatchIndex`, `nextRegistrationSlot`).

**Các bước:**

1. `bracketSize` = lũy thừa của 2 nhỏ nhất không nhỏ hơn số đăng ký N; `byeCount = bracketSize − N`; `totalRounds = log2(bracketSize)`.
2. **Thứ tự vị trí hạt giống** `seedPositions(size)`: bắt đầu từ `[1]`; với mỗi `size = 2, 4, ..., bracketSize`, thay mỗi hạt giống `s` bằng cặp `(s, size + 1 − s)`. Với size 8 kết quả là `1, 8, 4, 5, 2, 7, 3, 6`. Cách này tách hạt giống 1 và 2 về hai nửa nhánh khác nhau, hạt 1–4 ở bốn tứ nhánh khác nhau, và chúng chỉ gặp nhau muộn nhất có thể.
3. **Thứ tự bốc thăm** `orderForDraw`: các đăng ký có `seedNo` (do Ban tổ chức đặt hoặc do hệ thống gợi ý) xếp theo `seedNo` tăng dần và nhận hạt giống 1..k; các đăng ký còn lại được xáo trộn Fisher–Yates bằng bộ sinh có hạt giống rồi nhận các hạt giống tiếp theo. Nếu không có hạt giống nào, dùng thứ tự gợi ý: bậc trình độ giảm dần, hòa thì điểm phong độ giảm dần, vẫn hòa thì thứ tự ngẫu nhiên ổn định theo hạt ID giải ở gợi ý của dịch vụ.
4. **Điền ô:** ô thứ `i` nhận đăng ký có hạt giống `seedPositions[i]`; hạt giống lớn hơn N cho ô trống, tức **BYE**. Vì các hạt giống thấp nhất đứng cạnh hạt giống cao nhất, BYE tự động rơi vào các hạt giống cao.
5. **Dựng vòng 0:** mỗi cặp ô liền kề `(2j, 2j+1)` có đủ hai bên thì tạo một trận; có một ô trống thì bên còn lại **đi tiếp không cần trận** (BYE).
6. **Dựng các vòng sau:** ghép liên tiếp các nguồn (trận hoặc đăng ký được BYE) cho đến khi còn một trận (chung kết); gắn `nextMatch` và vị trí `registration1`/`registration2` cho từng trận nguồn.

**Độ phức tạp:** O(N log N) do sắp xếp; sinh nhánh O(bracketSize). **Tính chất:** cùng đầu vào và cùng `draw_seed` cho cùng nhánh; `draw_seed` được lưu để tái lập.

**Ví dụ (N = 6, hạt giống 1–6):** `bracketSize = 8`, `byeCount = 2`, `totalRounds = 3`. Các ô: `[1, BYE, 4, 5, 2, BYE, 3, 6]`. Hạt 1 và 2 được BYE. Vòng 0 chỉ còn hai trận: hạt 4 gặp hạt 5, hạt 3 gặp hạt 6. Vòng 1: hạt 1 gặp người thắng (4 gặp 5), hạt 2 gặp người thắng (3 gặp 6). Vòng 2 là chung kết.

**Hình 5.1. Lưu đồ thuật toán sinh nhánh**

```mermaid
flowchart TD
    A([Bắt đầu: danh sách đăng ký, draw_seed]) --> B{Số đăng ký N >= 2?}
    B -- Không --> X([Từ chối: cần ít nhất 2 đăng ký])
    B -- Có --> C[size = lũy thừa 2 nhỏ nhất >= N<br/>bye = size - N, rounds = log2 size]
    C --> D{Có đăng ký đã gán seedNo?}
    D -- Có --> E[Xếp theo seedNo tăng dần = hạt 1..k<br/>phần còn lại xáo Fisher-Yates bằng RNG có hạt giống]
    D -- Không --> F[Xếp theo bậc giảm dần,<br/>hòa: điểm phong độ, hòa: ngẫu nhiên có hạt giống]
    E --> G
    F --> G[Tính seedPositions size<br/>vd. size 8: 1,8,4,5,2,7,3,6]
    G --> H[Ô i nhận đăng ký có hạt = seedPositions i<br/>hạt > N cho ô trống = BYE]
    H --> I[Vòng 0: cặp ô liền kề đủ 2 bên → tạo trận<br/>có ô trống → bên kia đi tiếp]
    I --> J[Vòng k+1: ghép các nguồn liên tiếp<br/>gắn nextMatch và registration slot]
    J --> K{Còn hơn 1 nguồn?}
    K -- Có --> J
    K -- Không --> L([Trả về BracketPlan])
```

### 5.2. Thuật toán xếp lịch tự động trên sân ảo


**Bài toán:** gán cho mỗi trận chưa đấu một nhãn sân "Sân 1..k" và giờ bắt đầu sao cho (1) hai trận không chồng thời gian trên cùng sân, (2) không vận động viên nào đấu hai trận chồng nhau và luôn nghỉ ít nhất `rest` phút giữa hai trận, (3) trận chỉ bắt đầu sau khi cả hai trận nguồn kết thúc cộng thời gian nghỉ, (4) mọi trận nằm trọn trong khung giờ mỗi ngày, tràn thì sang ngày kế.

**Phương pháp:** xếp lịch tham lam theo danh sách (greedy list scheduling), duyệt trận theo thứ tự (vòng, chỉ số trận). Với mỗi trận:

1. `ready = max(from, kết thúc của các trận nguồn + rest, thời điểm rảnh của các vận động viên đã biết)`.
2. Với mỗi sân `c`: `start_c = fitDailyWindow(max(courtFree[c], ready))`, trong đó `fitDailyWindow` dời giờ bắt đầu về đầu khung giờ nếu sớm hơn, hoặc sang đầu khung giờ ngày hôm sau nếu trận không vừa phần còn lại của ngày.
3. Chọn sân có `start` sớm nhất; hòa thì chọn sân số nhỏ nhất. Cập nhật `courtFree`, thời điểm kết thúc của trận và thời điểm rảnh của vận động viên.
4. Trận **đã cố định** (đang đấu, đã đấu, đã bị hủy/vắng mặt) giữ nguyên sân và giờ; trận đang diễn ra được coi là bận ít nhất đến `from`; trận không diễn ra không chiếm sân.

Giờ được tính theo `Asia/Ho_Chi_Minh` (UTC+7, không có giờ mùa hè). **Độ phức tạp:** O(M · k) với M trận, k sân. Phát hiện xung đột khi Ban tổ chức sửa tay chỉ cảnh báo, không chặn lưu.

**Ví dụ (8 người, 2 sân, 45 phút/trận, nghỉ 15 phút, khung 08:00–21:00):**

**Bảng 5.1. Kết quả xếp lịch ví dụ**

| Trận | Vòng | Sân | Bắt đầu | Lý do |
|---|---|---|---|---|
| 1 | 0 | Sân 1 | 08:00 | Sân trống từ đầu |
| 2 | 0 | Sân 2 | 08:00 | Sân 1 đang bận, Sân 2 trống |
| 3 | 0 | Sân 1 | 08:45 | Sân 1 rảnh sau trận 1 |
| 4 | 0 | Sân 2 | 08:45 | Sân 2 rảnh sau trận 2 |
| 5 (bán kết 1) | 1 | Sân 1 | 09:30 | Cần sau trận 1, 2 (kết thúc 08:45) + 15 phút = 09:00; Sân 1 rảnh lúc 09:30 |
| 6 (bán kết 2) | 1 | Sân 2 | 09:45 | Cần sau trận 3, 4 (kết thúc 09:30) + 15 phút = 09:45 |
| 7 (chung kết) | 2 | Sân 1 | 10:45 | Cần sau bán kết 2 (kết thúc 10:30) + 15 phút |

### 5.3. Thuật toán điểm phong độ và điều chỉnh bậc trình độ


**Trạng thái mỗi người chơi:** điểm phong độ `R ∈ [0, 100]`, số trận đã tính điểm, bậc hiện tại, cờ tạm thời.

**Khởi tạo:** `R` bằng điểm khảo sát `S`, kẹp vào dải điểm của bậc được xếp (dải của bậc r là `[min_r, min_{r+1})`); không có khảo sát thì lấy trung điểm dải.

**Cập nhật sau mỗi trận (kiểu Elo):**

- Xác suất kỳ vọng của một bên: `E = 1 / (1 + 10^((R_đối − R) / D))`, với `D = 15` (hệ số tỷ lệ). `R` của một bên đôi là trung bình hai người.
- Thay đổi điểm: `ΔR = K · (S − E)`, trong đó `S = 1` nếu thắng, `0` nếu thua. Mỗi người dùng cùng kỳ vọng của bên nhưng K theo số trận tạm thời của chính mình; vì vậy đồng đội có thể nhận ΔR khác nhau. Kết quả được kẹp vào `[0, 100]`.
- `K = 3` thông thường; `K = 6` cho 6 trận đầu (giai đoạn tạm thời); trận đôi nhân thêm hệ số `0,8`.
- Mọi thay đổi trong một trận tính từ điểm **trước trận** rồi mới áp dụng, nên thứ tự người chơi trong trận không ảnh hưởng kết quả.

**Điều chỉnh bậc (cuối mỗi giải, cho người đã thi đấu):** lặp đến khi ổn định:
- Lên một bậc khi `R ≥ min_{bậc kế} + h`.
- Xuống một bậc khi `R < min_{bậc hiện tại} − h`.
- `h = 3` là **vùng đệm** chống dao động quanh ranh giới; bậc thấp nhất không xuống, bậc cao nhất không lên.

**Tính lại tất định:** Dịch vụ phong độ phát lại toàn bộ trận của mọi giải đã hoàn tất theo thứ tự hoàn tất, dưới khóa tư vấn PostgreSQL, nên sửa kết quả trong 48 giờ cho ra cùng trạng thái như thể kết quả đúng ngay từ đầu. Bảng `skill_rating_events` là bộ nhớ đệm có thể dựng lại; `skill_level_changes` chỉ thêm.

**Ví dụ (cả hai đã có trên 6 trận, `K = 3`):** A có `R = 58` (bậc 4, dải 45–60), B có `R = 66` (bậc 5, dải 60–70). `E_A = 1 / (1 + 10^((66−58)/15)) = 0,2265`.
- Nếu A thắng: `ΔA = 3 · (1 − 0,2265) = +2,32` nên `R_A = 60,32`; `ΔB = 3 · (0 − 0,7735) = −2,32` nên `R_B = 63,68`.
- Cuối giải, A có `R = 60,32` chưa đạt `60 + 3 = 63` nên **vẫn ở bậc 4**: vùng đệm ngăn A lên bậc chỉ vì vượt ranh giới 60 một chút.
- Nếu bậc 5 có `R = 57,1`, người đó vẫn ở bậc 5 (chưa dưới `60 − 3 = 57`); tại `R = 56,9` thì xuống bậc 4.

**Hình 5.2. Lưu đồ cập nhật điểm phong độ**

```mermaid
flowchart TD
    A([Giải COMPLETED hoặc sửa kết quả trong 48 giờ]) --> B[Lấy khóa tư vấn replay]
    B --> C[Khởi tạo lại trạng thái từ điểm khảo sát]
    C --> D[Duyệt các giải theo thứ tự hoàn tất]
    D --> E[Duyệt các trận của giải theo thứ tự]
    E --> F[Tính R mỗi bên: đơn = R, đôi = trung bình]
    F --> G["E = 1 / (1 + 10^((R_đối - R) / 15))"]
    G --> H[K = 3, hoặc 6 nếu 6 trận đầu, nhân 0,8 nếu đôi]
    H --> I["R_mới = clamp(R + K × (S - E), 0, 100)"]
    I --> J{Còn trận?}
    J -- Có --> E
    J -- Không --> K[Cuối giải: xét lại bậc cho người đã đấu<br/>lên nếu R >= min kế + 3, xuống nếu R < min hiện tại - 3]
    K --> L{Còn giải?}
    L -- Có --> D
    L -- Không --> M[Ghi skill_rating_events, skill_level_changes,<br/>cập nhật player_profiles, thông báo đổi bậc]
    M --> N([Kết thúc, nhả khóa khi COMMIT])
```

### 5.4. Thuật toán bổ trợ

**Bảng 5.2. Các thuật toán bổ trợ**

| Thuật toán | Mô tả ngắn |
|---|---|
| Hạng thành tích | Duyệt các trận đã có kết quả theo vòng tăng dần; người thua ở vòng nào nhận hạng của vòng đó (chung kết thua = á quân, bán kết = đồng hạng 3, tứ kết, vòng 16...); người thắng chung kết là vô địch |
| Điểm xếp hạng thành tích | `điểm = điểm cơ sở(hạng) × (bậc trung bình của giải ÷ 4) × min(1, N/8)`; điểm cơ sở: vô địch 100, á quân 70, bán kết 50, tứ kết 30, còn lại 10. Bảng xếp hạng cộng 4 giải tốt nhất trong 12 tháng, tách đơn/đôi |
| Kiểm tra tỉ số | Set kết thúc hợp lệ: thắng 21 và thua ≤ 19, hoặc thắng 22–30 cách đúng 2, hoặc 30–29; set 3 chỉ khi 1–1; trận bỏ cuộc giữ set đang đánh dở |
| Khảo sát trình độ | Tính K, R, X, P, A, T từ 16 câu; `S = 0,40K + 0,20R + 0,15X + 0,10P + 0,10A + 0,05T` (trừ 15 nếu quay lại sau nghỉ dài); bậc = min(bậc theo S, trần G1, trần G2) |
| Chia chi phí | Đồng nguyên: q = tổng div N, dư = tổng mod N; người thường q, chủ q+dư. Ví dụ 100.000đ/3: hai người 33.333đ, chủ 33.334đ. Hàm chia theo xu cũ chỉ phục vụ lịch sử |

---


## 6. Thiết kế API, bảo mật, đồng thời và tiến trình nền

### 6.1. Danh mục API theo phân hệ

Tiền tố chung là `/api/v1`. Mỗi điểm vào quy định quyền đọc hoặc ghi; xác thực phiên được kết hợp với vai trò và quyền sở hữu đối tượng. Các thao tác thay đổi dữ liệu cần kiểm tra CSRF theo §6.2, trừ trường hợp công khai hoặc webhook được bảo vệ riêng.

Phản hồi lỗi có dạng `{ "error": { "code": "...", "message": "...", "details": [] } }`. Mã HTTP sử dụng 400 cho dữ liệu không hợp lệ, 401 cho thiếu phiên, 403 cho thiếu quyền, 404 cho đối tượng không tồn tại hoặc không được phép lộ, 409 cho xung đột trạng thái và 429 cho vượt giới hạn. Danh sách dùng `page`, `limit` và trả `meta` chứa `page`, `limit`, `total`, `totalPages`.

Đối với lệnh ghi có phiên bản, máy khách phải gửi phiên bản đã xem. Lệnh tài chính có khóa chống lặp; cùng khóa và dữ liệu trả kết quả đã ghi, dữ liệu khác phải bị từ chối thay vì diễn giải thành khoản thu mới.

**Bảng 6.1. Nhóm API chính**

| Nhóm | Gốc đường dẫn | Điểm vào tiêu biểu | Xác thực |
|---|---|---|---|
| Xác thực | `/auth` | `POST /register`, `/register/verify`, `/login`, `/logout`, `GET /me`, `/skill-survey`, `POST /password/forgot`, `/password/reset`, `/password/change` | Công khai và phiên |
| Danh mục trình độ | `/skill-levels` | `GET /` | Công khai |
| Hồ sơ | `/players` | `GET/PATCH /me`, `/me/skill-survey`, `/me/skill-rating`, `POST /me/avatar`, `GET /:id`, `/:id/tournaments`, `/me/contact` | Phiên |
| Cộng đồng | `/posts`, `/comments`, `/admin/posts`, `/admin/comments` | `GET/POST /posts`, `PATCH/DELETE /posts/:id`, `PUT/DELETE /posts/:id/reaction`, `GET/POST /posts/:id/comments` | Phiên |
| Tìm kèo | `/matchmaking-requests`, `/matchmaking-applications`, `/matchmaking-invitations`, `/matches` | Tạo/sửa/publish, Apply/Invite, close/reopen/withdraw, court/chat/cancel; fees, bill, bill/finalize, earnings và thu/hoàn | Người chơi và quyền theo kèo/phần phí. API chia chi phí cũ chỉ phục vụ tương thích, không tạo thanh toán mới |
| Đặt sân | `/courts`, `/facilities`, `/bookings` | `GET /courts`, `/courts/:id/availability`, `POST /bookings`, `GET /bookings/my-bookings`, `POST /bookings/:id/payment`, `/bookings/:id/cancel` | Công khai (đọc), Người chơi |
| Ví và thanh toán | `/wallet`, `/payments` | `GET /wallet`, `/wallet/entries`, `POST /wallet/top-ups`, `/wallet/withdrawals` (Người chơi), `/wallet/owner-payouts` (chủ sân), `/wallet/bank-accounts`; `POST /payments/sepay/bank-webhook` | Phiên; webhook ký chữ ký |
| Chủ sân | `/owner` | `GET/POST /facilities`, `POST /facilities/:id/courts`, `/courts/:id/pricings`, `/courts/:id/block-slots`, `/bookings/:id/cancel`, `/courts/:id/standard-claims`, `/courts/:id/bookings`, deletion-requests/resubmit/reviews, image-changes | Chủ sân |
| Giải đấu | `/tournaments`, `/tournament-rankings` | Đọc danh sách/chi tiết/nhánh/lịch/xếp hạng; tạo, đăng ký, đội, bốc thăm, xếp lịch, kết quả, chia sẻ | Mọi điểm vào yêu cầu phiên; thao tác nghiệp vụ Người chơi và quyền Ban tổ chức; Quản trị viên qua API quản trị |
| Nhắn tin | `/conversations`, `/messages`, `/blocks`, `/presence`, `/media` | Hội thoại 1-1 và nhóm, `GET/POST /conversations/:id/messages`, `/sync`, `/read`, `/typing`, cảm xúc, chặn | Người chơi |
| Thông báo | `/notifications` | `GET /`, `/unread`, `POST /:id/read` | Phiên |
| Báo cáo | `/reports` | `POST /` | Phiên |
| Quản trị | `/admin/*` | `users`, `facilities`, `standards`, `reports`, `wallet`, `finance` (các điểm vào tài chính), `tournaments`, `configs`, `dashboard`, `global-search` | Quản trị viên |
| Hợp tác | `/owner-requests`, `/admin/owner-requests` | Công khai availability và gửi đề nghị; Quản trị viên list/detail/pending-count/note/contact/approve/reject | Công khai có giới hạn tốc độ; quản trị yêu cầu Quản trị viên |
| Đánh giá người chơi sau trận | `/matches/:matchId/ratings`, `/users/:userId` | POST ratings; GET ratings/pending; GET ratings/summary, ratings, skill-adjustments | Gửi/pending: PLAYER và cùng trận giao lưu COMPLETED. Tổng hợp và lịch sử: PLAYER hoặc ADMIN theo quyền; skill-adjustments: ADMIN. giao diện cung cấp lịch sử; API gửi có kiểm quyền |
| Sức khỏe | `/health` | `GET /health` | Công khai |

Các lệnh phí dùng expectedVersion của bill và clientRequestId để kiểm soát phiên bản/chống lặp; không nhầm với version của kèo khi chỉnh điều khoản.

| Phương thức và đường dẫn (sau /api/v1) | Quyền / tác động |
|---|---|
| GET /matchmaking-requests/:id/fees | Chủ xem tổng hợp; thành viên xem phần của mình theo quyền đọc |
| POST /matchmaking-requests/:id/fees/:shareId/payments | Thành viên xác nhận trả ví chính mình; amount phải đúng phần còn thiếu |
| POST /matchmaking-requests/:id/fees/:shareId/receipts | Chủ ghi nhận thu DIRECT, không sửa số dư ví |
| PUT /matchmaking-requests/:id/bill | Chủ lưu thực chi ACTUAL và số người chia |
| POST /matchmaking-requests/:id/bill/finalize | Chủ quyết toán sau giờ kết thúc, chống ghi đè |
| POST /matchmaking-requests/:id/refunds/:operationId/confirm | Chủ xác nhận hoàn DIRECT |
| POST /matchmaking-requests/:id/refunds/:operationId/retry | Chủ yêu cầu thử lại REFUND WALLET thất bại |
| POST /matchmaking-requests/:id/earnings | Chủ nhận đúng số đủ điều kiện, ghi MATCHMAKING_EARNING |
| POST /matchmaking-requests/:id/reopen | Chủ mở tuyển bù trước giờ; giữ trận hiện có |

### 6.2. Thiết kế bảo mật

**Hình 6.1. Chuỗi xử lý một yêu cầu ghi**

```mermaid
flowchart LR
    R([Yêu cầu HTTP]) --> J[express.json<br/>hoặc raw cho webhook]
    J --> C[csrfProtection<br/>POST/PUT/PATCH/DELETE có sid]
    C --> A[authenticate<br/>tra phiên, kiểm tra trạng thái tài khoản,<br/>chặn khi must_change_password]
    A --> RL[requireRole<br/>RBAC]
    RL --> V[validate: Zod<br/>body, query, params]
    V --> CT[Controller]
    CT --> SV[Service: quyền theo ngữ cảnh,<br/>quy tắc nghiệp vụ, giao dịch]
    SV --> DB[(Ràng buộc PostgreSQL)]
    SV -. lỗi .-> E[errorHandler<br/>JSON thống nhất, không lộ chi tiết]
```

**Bảng 6.2. Mối đe dọa và biện pháp bảo mật**

| Mối đe dọa | Biện pháp |
|---|---|
| Đánh cắp phiên qua XSS | Token phiên chỉ nằm trong cookie `HttpOnly`; không dùng `localStorage` |
| Lộ cơ sở dữ liệu | Chỉ lưu SHA-256 của token phiên, token đặt lại mật khẩu; mật khẩu băm bcrypt có pepper; OTP lưu dạng HMAC và so sánh hằng thời gian |
| CSRF | Double-submit cookie + header; một origin; không bật CORS mở |
| Dò mật khẩu | Khóa tài khoản 5 lần/15 phút, giới hạn tốc độ theo IP, xác minh giả khi email không tồn tại để cân bằng thời gian |
| Leo thang đặc quyền | RBAC (`requireRole`) cộng quyền theo ngữ cảnh: Ban tổ chức chỉ quản lý giải của mình (kiểm `creator_id`), người trả chỉ thanh toán lượt đặt sân thuộc quyền mình; chủ lượt đặt sân hoặc chủ sân hủy theo quyền và chính sách; chủ kèo mới chốt |
| Giả mạo webhook | Xác minh chữ ký HMAC trên thân thô; so khớp số tiền và mã tham chiếu; ghi cảnh báo cho Quản trị viên khi sai lệch |
| Trừ tiền lặp, webhook lặp | Khóa chống lặp trong sổ cái, chỉ mục duy nhất theo giao dịch nhà cung cấp, thao tác lặp trả lại kết quả cũ |
| Lộ tệp riêng tư | Thư mục ngoài vùng tĩnh, kiểm quyền từng yêu cầu tải; bằng chứng báo cáo có kiểm quyền riêng |
| Tiêm SQL | Truy vấn tham số hóa qua Drizzle; SQL thô chỉ dùng cho phần cú pháp/biểu thức do mã kiểm soát; không nối trực tiếp đầu vào người dùng thành SQL. |
| Lộ chi tiết lỗi | Bộ xử lý lỗi tập trung trả `{ error: { code, message, details } }`, không trả stack trace |
| Thao tác quản trị trái phép | Ghi `admin_action_audits`, `finance_audit_events`, `system_config_audit`, `facility_status_audits` |
| Cấu hình thiếu bí mật ở production | Zod kiểm tra biến môi trường khi khởi động và thoát nếu thiếu (`PASSWORD_PEPPER`, `RESEND_API_KEY`, `OTP_HMAC_SECRET`, `WITHDRAWAL_PIN_PEPPER`) |

### 6.3. Thiết kế đồng thời và toàn vẹn giao dịch

1. **Bất biến ở CSDL trước, mã ứng dụng sau.** Ràng buộc loại trừ chống trùng sân; CHECK số dư; chỉ mục duy nhất từng phần cho đăng ký, đội, lời mời.
2. **Một giao dịch cho một thay đổi nghiệp vụ có tiền.** Trong lượt đặt sân: trừ ví, tạo thanh toán, xác nhận và kết chuyển doanh thu cùng commit hoặc rollback. Trong phí: lệnh của chính người trả gắn operation và bút toán trong một giao dịch; không trừ ví cả nhóm khi chốt.
3. **Thứ tự khóa toàn cục** để tránh deadlock. Một giao dịch chỉ được khóa tài nguyên có hạng không nhỏ hơn hạng của mọi khóa đã giữ; nhiều dòng cùng bảng khóa theo khóa chính tăng dần.

   **Bảng 6.3. Thứ tự khóa tài nguyên**

   | Hạng | Tài nguyên | Hạng | Tài nguyên |
   |---|---|---|---|
   | 10 | `users` (ID tăng dần) | 70 | `courts`, `court_slot_blocks`, `court_pricings` |
   | 15 | `auth_sessions`, `auth_login_lockouts` | 80 | `bookings` |
   | 20 | `player_profiles` | 85 | `payments` |
   | 30 | `matchmaking_requests` | 90 | `conversations` |
   | 40 | `matchmaking_invitations` | 95 | `conversation_members`, `messages`, cảm xúc, hiện diện |
   | 50 | `matches`, `match_players` | 100 | `posts` |
   | 55 | `match_booking_cancellation_jobs` | 105 | `post_comments`, `post_reactions` |
   | 60 | `facilities` | | |
   | 65 | khóa tư vấn `court:<id>:<ngày>` | | |

4. **Tập thành viên không biết trước:** chụp danh sách, khóa theo thứ tự, đọc lại; nếu tập đã đổi thì hủy lượt xử lý hiện tại và thử lại với danh sách mới.
5. **Khóa lạc quan** bằng cột `version` của giải đấu: các thao tác chuyển trạng thái (mở, đóng, bốc thăm, hủy, hoàn tất) gửi kèm phiên bản, sai phiên bản trả xung đột. Bảng `bookings` cũng có cột `version`.
6. **Rút và loại thành viên:** kiểm dấu đã từng trả phí khi tự rút. Chủ loại người đã trả phải tạo nghĩa vụ hoàn và trả suất trong cùng giao dịch. Thanh toán lịch đặt sân riêng của chủ không thay thế trạng thái thanh toán phí của thành viên.
7. **Sự kiện sau commit:** thông báo thời gian thực (WebSocket, bus sự kiện lượt đặt sân) chỉ phát sau khi commit; phát thất bại không làm hoàn tác dữ liệu (best effort), máy khách đồng bộ bù qua REST.
8. **Tiến trình nền an toàn khi chạy lặp:** các bước được viết an toàn khi gọi lặp; bộ quét giải đấu dùng `pg_try_advisory_lock`; các bộ quét kèo, hoàn tiền, email và lượt đặt sân nhận lô bằng `FOR UPDATE SKIP LOCKED`.
9. **Tính lại điểm phong độ** dưới khóa tư vấn `pg_advisory_xact_lock` để hai lần tính không chồng nhau.

### 6.4. Tiến trình nền

**Bảng 6.4. Phân công tác vụ nền**

| Tác vụ | Chu kỳ | Nhiệm vụ |
|---|---|---|
| `booking-state` | 60 giây (quét bù sau 5 giây) | Hết hạn giữ chỗ, `CONFIRMED` → `IN_PROGRESS` → `COMPLETED` |
| `matchmakingScheduler` | 60 giây (quét bù 5 giây) | Hết hạn lời mời và yêu cầu; OPEN chưa chốt hết hạn; MATCHED đóng tuyển, bắt đầu rồi hoàn thành trận theo giờ; giữ người đã nhận khi tuyển bù; xử lý phí chờ. Giữ tương thích với dữ liệu lịch sử |
| `matchmaking-fees` | 5 giây | Xử lý hoàn phí ví tối đa 50 operation/lượt; lệnh thu ví cũ đang chờ bị hủy, không tự thu |
| `wallet-request-expiry` | 30 giây, chạy ngay khi khởi động | Nạp PENDING quá hạn → EXPIRED; rút PENDING/APPROVED quá hạn → FAILED, giải phóng hold |
| `refund` | 60 giây | Xử lý tối đa 20 yêu cầu hoàn tiền mỗi lượt |
| `owner-earning` | 5 phút (quét bù 15 giây), chỉ khi `OWNER_EARNING_JOB_ENABLED` | Kết chuyển các lượt đặt sân chưa có khoản doanh thu |
| `tournament` | 60 giây (quét bù 10 giây) | Đóng đăng ký đến hạn, hết hạn lời mời đội, tự hoàn tất và tự hủy, nhắc trước 30 phút, tạo và khóa nhóm chat giải |
| `email-outbox` | 15 giây (cấu hình được) | Gửi email trong hàng đợi |
| `auth-cleanup` | 60 phút | Xóa thử thách OTP hết hạn và email đã gửi quá 30 ngày |
| `avatar-cleanup` | 60 phút | Dọn ảnh đại diện không còn được tham chiếu |
| `private-media-cleanup` | 60 phút | Dọn tệp riêng tư mồ côi |

### 6.5. Cấu hình, nhật ký và lỗi

Biến môi trường được kiểm tra kiểu và điều kiện khi khởi động. Thiếu cấu hình bắt buộc hoặc đường dẫn lưu trữ riêng tư không hợp lệ phải làm khởi động thất bại, tránh nhận yêu cầu trong trạng thái thiếu bảo vệ.

Tham số nghiệp vụ lưu trong `system_configs`, có kiểu, giá trị mặc định và giới hạn hợp lệ. Chỉ quản trị viên được thay các tham số cho phép; `system_config_audit` ghi người thực hiện, thời điểm, giá trị trước và sau. Tham số nội bộ không được tự mở thành quyền cấu hình.

Nhật ký có mức thông tin, cảnh báo và lỗi. Lỗi trả cho máy khách dùng mã ổn định và thông báo có thể xử lý, không trả dấu vết ngăn xếp, mật khẩu, OTP, khóa bí mật hoặc thông tin ngân hàng đầy đủ.

### 6.6. Tích hợp và phát hành liên tục

GitHub Actions kiểm tra migration, biên dịch và kiểm thử backend với CSDL thử riêng; kiểm tra quy chuẩn và đóng gói giao diện. Quy trình triển khai chỉ bắt đầu khi cả hai nhóm kiểm tra thành công và đáp ứng điều kiện nhánh tại §2.4. Kiểm thử trình duyệt định kỳ được tổ chức độc lập với bước triển khai.

CSDL kiểm thử tách khỏi dữ liệu vận hành. Lệnh phát hành không được chạy dữ liệu mẫu hoặc đặt lại cơ sở dữ liệu. Sao lưu trước migration và kiểm tra ứng dụng sau khởi động là hai điểm kiểm soát của quy trình triển khai.

### 6.7. Tính toán phí, hoàn và chủ nhận tiền

Với tổng thực chi T đồng, N người chia: q = T div N, r = T mod N; phần chủ q+r, mỗi người còn lại q. N ít nhất bằng chủ và thành viên hiện tại; người ngoài hệ thống được tổng hợp riêng. ACTUAL chỉ quyết toán sau giờ kết thúc, không ghi đè bill đã quyết toán. So phần đã thu ròng với final_amount: thừa tạo REFUND theo từng thu gốc; thiếu chỉ gửi thông báo để người chơi tự trả.

Khoản ví chủ được nhận = thu WALLET thành công − hoàn WALLET thành công − PAYOUT thành công − nghĩa vụ hoàn WALLET đang PENDING/FAILED. Điều kiện: request MATCHED, đã hết giờ, ACTUAL đã quyết toán, số nhận dương và bằng số được phép tại phiên bản hiện tại. Thành phần quyết toán ghi PAYOUT và bút toán MATCHMAKING_EARNING trong cùng giao dịch; DIRECT không được cộng ví. Tác vụ chỉ xử lý REFUND, hủy lệnh CHARGE lịch sử đang chờ, không thu tiền thay người chơi.


### 6.8. Thiết kế media ảnh/video

Thành phần tiếp nhận nội dung xử lý ảnh hoặc video cho Social/Matchmaking/Messaging; ảnh và video không trộn cùng nội dung. MEDIA_VIDEO_UPLOAD_ENABLED, MEDIA_VIDEO_MAX_MB, MEDIA_VIDEO_MAX_COUNT, MEDIA_VIDEO_MAX_MINUTES là tham số cấu hình, mặc định true/100/2/5. Tắt gửi mới không làm mất quyền đọc dữ liệu đã có.

Thành phần xử lý video dùng ffprobe đọc metadata và ffmpeg xử lý video/poster, có giới hạn xử lý đồng thời và hàng đợi. Môi trường chạy luồng video phải có hai chương trình này (có thể chỉ định FFMPEG_PATH/FFPROBE_PATH). Hai chương trình phải có trong môi trường chạy chức năng video.

media_files hỗ trợ VIDEO cùng duration_seconds, kích thước và poster_storage_key; post_videos liên kết riêng để giữ bất biến ảnh cũ trong post_images. Tin nhắn dùng attachment có loại media tương ứng. Tệp và poster ở vùng riêng tư; đọc qua API kiểm quyền theo bài/hội thoại. Không dùng URL lưu trữ trực tiếp để bỏ qua kiểm quyền.


## 7. Thiết kế giao diện

### 7.1. Tổ chức và nguyên tắc tương tác

Giao diện tổ chức theo ba vùng người chơi, chủ sân và quản trị viên, cùng các trang công khai. Sau đăng nhập, tài khoản được đưa tới trang phù hợp vai trò. Truy cập vùng khác quyền bị chặn; máy chủ vẫn kiểm quyền độc lập với định tuyến trình duyệt.

Trạng thái phiên trên giao diện phản ánh phiên được xác thực ở máy chủ. Dữ liệu từ API được quản lý theo khóa truy vấn, phân trang và cơ chế làm mới phù hợp. Thành phần hiển thị tách khỏi giao tiếp HTTP; không sao chép quy tắc tài chính thành quyết định chỉ nằm ở trình duyệt.

Các màn hình dùng thành phần và mã thiết kế chung về màu, chữ, khoảng cách, trạng thái điều khiển. Bố cục phải hỗ trợ chiều rộng 390 px và 1280 px. Trạng thái đang tải, rỗng, không đủ quyền và lỗi phải phân biệt với trạng thái thành công.

### 7.2. Bản đồ màn hình theo vai trò

**Bảng 7.1. Các vùng giao diện chính**

| Vùng | Đường dẫn tiêu biểu | Nội dung |
|---|---|---|
| Công khai | `/`, `/sign-in`, `/register`, `/register/verify`, `/register/result`, `/forgot-password`, `/hop-tac` | Trang đích, đăng nhập, đăng ký + khảo sát, đề nghị hợp tác |
| Đã đăng nhập mọi vai trò | `/tournaments`, `/tournaments/rankings`, `/tournaments/:id` | Đọc giải và xếp hạng; DRAFT theo quyền |
| Người chơi: lịch sử đánh giá | `/ratings/given` | Lịch sử đánh giá đã gửi; sau trận chỉ có liên kết xem, không có biểu mẫu gửi mới. Điểm tổng hợp còn ở hồ sơ |
| Người chơi: Cộng đồng và hồ sơ | `/feed`, `/posts/mine`, `/posts/:postId`, `/profile`, `/profile/contact`, `/notifications`, `/messages`, `/messages/:conversationId`, `/settings/blocks` | Bảng tin, hồ sơ, thông báo, chat, chặn |
| Người chơi: đặt sân và ví | `/courts`, `/courts/:courtId`, `/facilities/:facilityId`, `/bookings`, `/bookings/new`, `/bookings/:bookingId/pending`, `/bookings/:bookingId`, `/wallet` | Tìm sân, đặt, chờ thanh toán, lịch sử, ví |
| Người chơi: Tìm kèo | `/matchmaking`, `/matchmaking/activity`, `/matchmaking/requests/:requestId`, `/matchmaking/requests/:requestId/fees`, `/matchmaking/invitations`, `/matchmaking/matches`, `/matchmaking/matches/:matchId`, `/matchmaking/matches/:matchId/book` | Tìm/quản lý kèo, hoạt động, phí, tuyển bù, trận; đường đặt sân chia tiền cũ không tạo thanh toán mới |
| Người chơi: giải đấu | `/tournaments/new`, `/tournaments/mine`, `/tournaments/join/:token`, `/tournaments/:id/manage` | Tạo giải, giải của tôi, tham gia qua link, bảng điều khiển Ban tổ chức |
| Chủ sân | `/owner`, `/owner/facilities`, `/owner/pricing`, `/owner/schedule`, `/owner/wallet`, `/owner/account`, `/owner/notifications` | Tổng quan, cơ sở, giá, lịch, ví, tài khoản |
| Quản trị viên | `/admin/dashboard`, `/admin/users`, `/admin/courts`, `/admin/approvals`, `/admin/standards`, `/admin/tournaments`, `/admin/reports`, `/admin/configs`, `/admin/finance`, `/admin/partnership-requests`, `/admin/notifications` | Quản trị toàn nền tảng |

### 7.3. Hành vi giao diện đáng chú ý

`/matchmaking/invitations` chuyển sang Hoạt động của tôi; các URL `/admin/wallet/*` chuyển sang `/admin/finance/*`. URL tương thích không đồng nghĩa một màn hình chức năng độc lập.

**Bảng 7.2. Hành vi giao diện đáng chú ý**

| Hành vi | Cơ chế |
|---|---|
| Slot sân cập nhật liên tục | Truy vấn lịch sân làm mới mỗi 8 giây; hiển thị cờ "dữ liệu cũ" khi gọi lỗi |
| Đếm ngược giữ chỗ | Màn hình chờ thanh toán đếm từng giây từ `expires_at` |
| Thiếu số dư | Đặt sân dẫn sang nạp ví; phí kèo trả thất bại giữ suất, người chơi có thể nạp rồi chủ động trả lại hoặc trả trực tiếp |
| Giải đấu thời gian thực | Gửi `tournament.watch` qua WebSocket, nhận `tournament.updated` rồi tải lại; không có socket thì làm mới 30 giây |
| Chat | Kênh nhắn tin giữ kết nối, gửi tín hiệu duy trì kết nối 25 giây khi tab hiển thị, tự đồng bộ bù khi kết nối lại |
| Nhập tỉ số | Ba hàng set, set 3 chỉ bật khi 1–1, báo lỗi từng set ngay, hiển thị người thắng trước khi xác nhận |

---

### 7.4. Thiết kế tương tác nghiệp vụ

- Chi phí buổi chơi: tách đã nhận, đã chốt, đã trả và đã hoàn; người chơi xem phần của mình, chủ xem tổng hợp. Trước xác nhận trả ví phải thấy số tiền; lỗi thiếu ví giữ suất. Chốt không hiển thị như một lần thanh toán.
- Chủ lập bảng thực chi và quyết toán sau giờ; chủ bấm nhận phần ví đủ điều kiện, không dùng trạng thái trận COMPLETED để suy ra đã trả hết.
- Chủ sân có thao tác tạo lượt đặt sân REGISTERED/GUEST trên lịch; dữ liệu khách vãng lai chỉ dành cho quyền vận hành phù hợp.
- Cộng đồng có Bài chia sẻ/Kết quả giải và Bài của tôi; bình luận hỗ trợ trả lời và cảm xúc. Media dùng poster video, không tự phát ở danh sách.

## 8. Truy vết yêu cầu và thiết kế

Bảng ánh xạ từng ca sử dụng và phạm vi AC sang thành phần, mô hình dữ liệu, hành vi hoặc thuật toán chịu trách nhiệm. Các AC được đánh số theo từng UC trong SRS. Mỗi thao tác còn phải tuân theo cơ chế bảo mật và giao dịch tại §6.

**Bảng 8.1. Truy vết ca sử dụng đến thiết kế**

| Ca sử dụng | Tiêu chí | Thiết kế đáp ứng |
|---|---|---|
| [UC-AUTH-01](<SRS-badminton-platform.md#uc-auth-01>) — Đăng ký tài khoản | AC1–AC5 | §6.2; Hình 4.5 |
| [UC-AUTH-02](<SRS-badminton-platform.md#uc-auth-02>) — Đăng nhập | AC1–AC4 | §6.2; Hình 4.5 |
| [UC-AUTH-03](<SRS-badminton-platform.md#uc-auth-03>) — Đăng xuất và kết thúc phiên | AC1–AC3 | §6.2; Hình 4.5 |
| [UC-AUTH-04](<SRS-badminton-platform.md#uc-auth-04>) — Đặt lại mật khẩu đã quên | AC1–AC3 | §6.2; Hình 4.5 |
| [UC-AUTH-05](<SRS-badminton-platform.md#uc-auth-05>) — Đổi mật khẩu | AC1–AC3 | §6.2; Hình 4.5 |
| [UC-AUTH-06](<SRS-badminton-platform.md#uc-auth-06>) — Quản lý mã PIN rút tiền | AC1–AC3 | §6.2; Hình 4.5 |
| [UC-PRF-01](<SRS-badminton-platform.md#uc-prf-01>) — Khảo sát trình độ ban đầu | AC1–AC5 | Hình 3.1; §5.3–5.4; §6.2; §7.2 |
| [UC-PRF-02](<SRS-badminton-platform.md#uc-prf-02>) — Xem và sửa hồ sơ của mình | AC1–AC3 | Hình 3.1; §5.3–5.4; §6.2; §7.2 |
| [UC-PRF-03](<SRS-badminton-platform.md#uc-prf-03>) — Xem hồ sơ người chơi khác | AC1–AC3 | Hình 3.1; §5.3–5.4; §6.2; §7.2 |
| [UC-PRF-04](<SRS-badminton-platform.md#uc-prf-04>) — Quản lý số điện thoại liên hệ | AC1–AC2 | Hình 3.1; §5.3–5.4; §6.2; §7.2 |
| [UC-SOC-01](<SRS-badminton-platform.md#uc-soc-01>) — Đăng bài chia sẻ | AC1–AC4 | §3.3, §6.8, §7.2 |
| [UC-SOC-02](<SRS-badminton-platform.md#uc-soc-02>) — Sửa hoặc xóa bài của mình | AC1–AC3 | §3.3, §6.8, §7.2 |
| [UC-SOC-03](<SRS-badminton-platform.md#uc-soc-03>) — Bày tỏ cảm xúc trên bài viết | AC1–AC3 | §3.3, §6.8, §7.2 |
| [UC-SOC-04](<SRS-badminton-platform.md#uc-soc-04>) — Bình luận và trả lời | AC1–AC4 | §3.3, §6.8, §7.2 |
| [UC-SOC-05](<SRS-badminton-platform.md#uc-soc-05>) — Xem bảng tin và bài của tôi | AC1–AC4 | §3.3, §6.8, §7.2 |
| [UC-SOC-06](<SRS-badminton-platform.md#uc-soc-06>) — Chia sẻ kết quả giải đấu | AC1–AC3 | §3.3, §6.8, §7.2 |
| [UC-MM-01](<SRS-badminton-platform.md#uc-mm-01>) — Tạo bài tuyển người | AC1–AC5 | §3.3, §3.6, §6.1 |
| [UC-MM-02](<SRS-badminton-platform.md#uc-mm-02>) — Tìm và lọc kèo | AC1–AC3 | §3.3, §3.6, §6.1 |
| [UC-MM-03](<SRS-badminton-platform.md#uc-mm-03>) — Xin tham gia hoặc hủy yêu cầu đang chờ | AC1–AC4 | §3.3, §3.6, §6.1 |
| [UC-MM-04](<SRS-badminton-platform.md#uc-mm-04>) — Mời người chơi | AC1–AC4 | §3.3, §3.6, §6.1 |
| [UC-MM-05](<SRS-badminton-platform.md#uc-mm-05>) — Duyệt yêu cầu tham gia | AC1–AC3 | §3.3, §3.6, §6.1 |
| [UC-MM-06](<SRS-badminton-platform.md#uc-mm-06>) — Chốt danh sách buổi chơi | AC1–AC4 | Hình 4.2, 4.3, 4.8 |
| [UC-MM-07](<SRS-badminton-platform.md#uc-mm-07>) — Rút hoặc loại thành viên | AC1–AC4 | Hình 4.9; §6.3 |
| [UC-MM-08](<SRS-badminton-platform.md#uc-mm-08>) — Bổ sung hoặc thay đổi sân | AC1–AC3 | Hình 3.5; §6.1 |
| [UC-MM-09](<SRS-badminton-platform.md#uc-mm-09>) — Chủ động thanh toán phí tham gia | AC1–AC4 | Hình 4.8, 4.13; §6.7 |
| [UC-MM-10](<SRS-badminton-platform.md#uc-mm-10>) — Tạo nhóm chat buổi chơi | AC1–AC2 | §3.3, §3.6, §6.1 |
| [UC-MM-11](<SRS-badminton-platform.md#uc-mm-11>) — Tự chuyển trạng thái buổi chơi | AC1–AC5 | Hình 4.2, 4.3; §6.4 |
| [UC-MM-12](<SRS-badminton-platform.md#uc-mm-12>) — Mở tuyển bù và chốt bổ sung | AC1–AC4 | Hình 4.2, 4.8 |
| [UC-MM-13](<SRS-badminton-platform.md#uc-mm-13>) — Lập và quyết toán chi phí thực tế | AC1–AC4 | §6.7; Hình 3.5 |
| [UC-MM-14](<SRS-badminton-platform.md#uc-mm-14>) — Hoàn phí và nhận tiền buổi chơi | AC1–AC4 | §6.7; Hình 4.13 |
| [UC-MM-15](<SRS-badminton-platform.md#uc-mm-15>) — Sửa hoặc hủy kèo | AC1–AC4 | §3.3, §3.6, §6.1 |
| [UC-BK-01](<SRS-badminton-platform.md#uc-bk-01>) — Tìm cơ sở và sân | AC1–AC3 | Hình 3.1, 4.1, 4.6; §6.3–6.4 |
| [UC-BK-02](<SRS-badminton-platform.md#uc-bk-02>) — Xem giá và khung giờ trống | AC1–AC3 | Hình 3.1, 4.1, 4.6; §6.3–6.4 |
| [UC-BK-03](<SRS-badminton-platform.md#uc-bk-03>) — Tạo lịch đặt và giữ chỗ | AC1–AC4 | Hình 3.1, 4.1, 4.6; §6.3–6.4 |
| [UC-BK-04](<SRS-badminton-platform.md#uc-bk-04>) — Thanh toán lịch đặt bằng ví | AC1–AC5 | Hình 3.1, 4.1, 4.6; §6.3–6.4 |
| [UC-BK-05](<SRS-badminton-platform.md#uc-bk-05>) — Hủy lịch đặt sân | AC1–AC3 | Hình 3.1, 4.1, 4.6; §6.3–6.4 |
| [UC-BK-06](<SRS-badminton-platform.md#uc-bk-06>) — Xem lịch đặt của tôi | AC1–AC3 | Hình 3.1, 4.1, 4.6; §6.3–6.4 |
| [UC-BK-07](<SRS-badminton-platform.md#uc-bk-07>) — Tự chuyển trạng thái lịch đặt | AC1–AC4 | Hình 3.1, 4.1, 4.6; §6.3–6.4 |
| [UC-OWN-01](<SRS-badminton-platform.md#uc-own-01>) — Đăng ký cơ sở và sân | AC1–AC3 | §3.1, §3.6, §4.1, §4.4, §6.1 |
| [UC-OWN-02](<SRS-badminton-platform.md#uc-own-02>) — Quản lý sân, giờ mở cửa và bảng giá | AC1–AC2 | §3.1, §3.6, §4.1, §4.4, §6.1 |
| [UC-OWN-03](<SRS-badminton-platform.md#uc-own-03>) — Xem lịch và danh sách đặt sân | AC1–AC2 | §3.1, §3.6, §4.1, §4.4, §6.1 |
| [UC-OWN-04](<SRS-badminton-platform.md#uc-own-04>) — Khóa sân để bảo trì | AC1–AC3 | §3.1, §3.6, §4.1, §4.4, §6.1 |
| [UC-OWN-05](<SRS-badminton-platform.md#uc-own-05>) — Hủy lịch do sự cố sân | AC1–AC2 | §3.1, §3.6, §4.1, §4.4, §6.1 |
| [UC-OWN-06](<SRS-badminton-platform.md#uc-own-06>) — Đề nghị xác minh tiêu chuẩn sân | AC1–AC2 | §3.1, §3.6, §4.1, §4.4, §6.1 |
| [UC-OWN-07](<SRS-badminton-platform.md#uc-own-07>) — Tiếp nhận cơ sở nhập sẵn | AC1–AC4 | §3.1, §3.6, §4.1, §4.4, §6.1 |
| [UC-OWN-08](<SRS-badminton-platform.md#uc-own-08>) — Xem doanh thu và rút tiền | AC1–AC3 | §3.1, §3.6, §4.1, §4.4, §6.1 |
| [UC-OWN-09](<SRS-badminton-platform.md#uc-own-09>) — Đặt sân hộ khách | AC1–AC4 | Hình 3.1, 4.1; §6.1–6.3; §7.2 |
| [UC-OWN-10](<SRS-badminton-platform.md#uc-own-10>) — Quản lý ảnh cơ sở | AC1–AC4 | §3.1, §3.6, §4.1, §4.4, §6.1 |
| [UC-OWN-11](<SRS-badminton-platform.md#uc-own-11>) — Yêu cầu xóa hoặc nộp lại sân | AC1–AC3 | §3.1, §3.6, §4.1, §4.4, §6.1 |
| [UC-OWN-12](<SRS-badminton-platform.md#uc-own-12>) — Quản lý tài khoản chủ sân | AC1–AC3 | §6.1–6.2; §7.2 |
| [UC-WAL-01](<SRS-badminton-platform.md#uc-wal-01>) — Xem ví và lịch sử | AC1–AC2 | Hình 3.2, 4.7, 4.14; §6.4 |
| [UC-WAL-02](<SRS-badminton-platform.md#uc-wal-02>) — Nạp tiền vào ví | AC1–AC5 | Hình 3.2, 4.7, 4.14; §6.4 |
| [UC-WAL-03](<SRS-badminton-platform.md#uc-wal-03>) — Quản lý ngân hàng và rút tiền | AC1–AC5 | Hình 3.2, 4.7, 4.14; §6.4 |
| [UC-WAL-04](<SRS-badminton-platform.md#uc-wal-04>) — Hoàn tiền về ví | AC1–AC2 | Hình 3.2, 4.7, 4.14; §6.4 |
| [UC-TRN-01](<SRS-badminton-platform.md#uc-trn-01>) — Tạo giải chuyên nghiệp | AC1–AC4 | Hình 3.4, 4.4; §6.1 |
| [UC-TRN-02](<SRS-badminton-platform.md#uc-trn-02>) — Mở và đóng đăng ký | AC1–AC3 | Hình 3.4, 4.4; §6.1 |
| [UC-TRN-03](<SRS-badminton-platform.md#uc-trn-03>) — Đăng ký giải đơn | AC1–AC5 | Hình 3.4, 4.4; §6.1 |
| [UC-TRN-04](<SRS-badminton-platform.md#uc-trn-04>) — Lập đội đôi và mời đồng đội | AC1–AC4 | Hình 3.4, 4.4; §6.1 |
| [UC-TRN-05](<SRS-badminton-platform.md#uc-trn-05>) — Xếp hạt giống và bốc thăm | AC1–AC4 | Hình 4.10, 5.1; §5.1 |
| [UC-TRN-06](<SRS-badminton-platform.md#uc-trn-06>) — Xem và chỉnh lịch thi đấu | AC1–AC3 | Hình 4.10; §5.2 |
| [UC-TRN-07](<SRS-badminton-platform.md#uc-trn-07>) — Bắt đầu trận và nhập kết quả | AC1–AC4 | Hình 4.11; §5.4 |
| [UC-TRN-08](<SRS-badminton-platform.md#uc-trn-08>) — Sửa kết quả | AC1–AC2 | Hình 4.11; §5.3 |
| [UC-TRN-09](<SRS-badminton-platform.md#uc-trn-09>) — Hoàn tất giải | AC1–AC4 | Hình 4.11, 5.2; §5.3 |
| [UC-TRN-10](<SRS-badminton-platform.md#uc-trn-10>) — Theo dõi nhánh, lịch và kết quả | AC1–AC3 | Hình 4.12 |
| [UC-TRN-11](<SRS-badminton-platform.md#uc-trn-11>) — Xem bảng xếp hạng và trình độ | AC1–AC3 | §5.3–5.4; Hình 5.2 |
| [UC-TRN-12](<SRS-badminton-platform.md#uc-trn-12>) — Hủy giải | AC1–AC3 | Hình 3.4, 4.4; §6.1 |
| [UC-TRN-13](<SRS-badminton-platform.md#uc-trn-13>) — Loại đăng ký khỏi giải | AC1–AC2 | Hình 3.4, 4.4; §6.1 |
| [UC-TRN-14](<SRS-badminton-platform.md#uc-trn-14>) — Trao đổi trong nhóm giải | AC1–AC2 | Hình 3.4, 4.4; §6.1 |
| [UC-MSG-01](<SRS-badminton-platform.md#uc-msg-01>) — Nhắn tin riêng | AC1–AC2 | Hình 3.3, 4.12; §6.8 |
| [UC-MSG-02](<SRS-badminton-platform.md#uc-msg-02>) — Tạo và quản lý nhóm | AC1–AC2 | Hình 3.3, 4.12; §6.8 |
| [UC-MSG-03](<SRS-badminton-platform.md#uc-msg-03>) — Gửi tệp đính kèm | AC1–AC3 | Hình 3.3, 4.12; §6.8 |
| [UC-MSG-04](<SRS-badminton-platform.md#uc-msg-04>) — Cảm xúc, thu hồi và ẩn tin | AC1–AC2 | Hình 3.3, 4.12; §6.8 |
| [UC-MSG-05](<SRS-badminton-platform.md#uc-msg-05>) — Xem trực tuyến, đang nhập và chưa đọc | AC1–AC2 | Hình 3.3, 4.12; §6.8 |
| [UC-MSG-06](<SRS-badminton-platform.md#uc-msg-06>) — Chặn người dùng | AC1–AC2 | Hình 3.3, 4.12; §6.8 |
| [UC-NTF-01](<SRS-badminton-platform.md#uc-ntf-01>) — Nhận và đọc thông báo | AC1–AC3 | §6.1, §6.4, §7.2 |
| [UC-RPT-01](<SRS-badminton-platform.md#uc-rpt-01>) — Gửi báo cáo vi phạm | AC1–AC3 | §3.3, §6.2 |
| [UC-ADM-01](<SRS-badminton-platform.md#uc-adm-01>) — Quản lý tài khoản | AC1–AC3 | §6.1–6.5; §7.2 |
| [UC-ADM-02](<SRS-badminton-platform.md#uc-adm-02>) — Duyệt cơ sở, sân và tiêu chuẩn | AC1–AC3 | §6.1–6.5; §7.2 |
| [UC-ADM-03](<SRS-badminton-platform.md#uc-adm-03>) — Xử lý báo cáo vi phạm | AC1–AC2 | §6.1–6.5; §7.2 |
| [UC-ADM-04](<SRS-badminton-platform.md#uc-adm-04>) — Quản lý tài chính | AC1–AC5 | §6.1–6.5; §7.2 |
| [UC-ADM-05](<SRS-badminton-platform.md#uc-adm-05>) — Quản lý cấu hình | AC1–AC3 | §6.1–6.5; §7.2 |
| [UC-ADM-06](<SRS-badminton-platform.md#uc-adm-06>) — Xem tổng quan vận hành | AC1 | §6.1–6.5; §7.2 |
| [UC-ADM-07](<SRS-badminton-platform.md#uc-adm-07>) — Hủy giải vi phạm | AC1 | §6.1–6.5; §7.2 |
| [UC-ADM-08](<SRS-badminton-platform.md#uc-adm-08>) — Tìm kiếm dữ liệu quản trị | AC1–AC3 | §6.1–6.5; §7.2 |
| [UC-RT-01](<SRS-badminton-platform.md#uc-rt-01>) — Gửi đánh giá người cùng trận | AC1–AC5 | Hình 3.7, 4.16; §4.5 |
| [UC-RT-02](<SRS-badminton-platform.md#uc-rt-02>) — Xem lịch sử và tổng hợp đánh giá | AC1–AC4 | Hình 3.7, 4.16; §4.5 |
| [UC-RT-03](<SRS-badminton-platform.md#uc-rt-03>) — Tra cứu đánh giá phục vụ quản trị | AC1–AC3 | Hình 3.7, 4.16; §4.5 |
| [UC-PAR-01](<SRS-badminton-platform.md#uc-par-01>) — Gửi đề nghị hợp tác | AC1–AC4 | Hình 3.6, 4.15; §4.4 |
| [UC-PAR-02](<SRS-badminton-platform.md#uc-par-02>) — Xử lý đề nghị hợp tác | AC1–AC4 | Hình 3.6, 4.15; §4.4 |
| [UC-MED-01](<SRS-badminton-platform.md#uc-med-01>) — Đính kèm video | AC1–AC5 | §6.8; Hình 3.3 |
| [UC-LOC-01](<SRS-badminton-platform.md#uc-loc-01>) — Chọn khu vực hành chính | AC1–AC3 | Hình 3.6; §6.1 |

## 9. Quyết định và giới hạn thiết kế

### 9.1. Quyết định thiết kế nghiệp vụ

Các quyết định dưới đây xác định ranh giới giữa các cơ chế có thể bị nhầm lẫn khi thiết kế. Phương án kỹ thuật và đánh đổi được trình bày tại §1.3.

**Bảng 9.1. Quyết định và phạm vi ảnh hưởng**

| Mã | Quyết định | Lý do | Thiết kế liên quan |
|---|---|---|---|
| QD-01 | Chốt danh sách không thu tiền; thành viên chủ động xác nhận trả ví. | Chấp nhận tham gia chưa phải ủy quyền chi tiền; thiếu ví vẫn giữ suất. | Hình 4.8; §6.3, §6.7 |
| QD-02 | Tách phí tham gia khỏi thanh toán lịch đặt sân. | Lịch đặt thuộc người đặt; chi phí buổi có thể gồm sân ngoài, cầu và các khoản khác. | Hình 3.5; §6.7 |
| QD-03 | Tách trạng thái buổi với trạng thái tuyển bổ sung. | Mở tuyển bù phải giữ danh sách, buổi và khoản đã thu. | Hình 4.2–4.3 |
| QD-04 | Giải dùng sân ảo và lịch độc lập với đặt sân. | Ban tổ chức bố trí địa điểm; thuật toán không tạo giữ chỗ hoặc thanh toán sân thật. | Hình 3.4, 4.10; §5.2 |
| QD-05 | Đánh giá kỹ năng, thái độ chỉ tham khảo. | Thông tin chủ quan không quyết định bậc trình độ; bậc dùng khảo sát và kết quả thi đấu. | Hình 3.7, 4.16; §5.3 |
| QD-06 | Phân biệt khách có tài khoản và khách vãng lai khi đặt hộ. | Khách có tài khoản chủ động trả ví; khách vãng lai không có nghĩa vụ thanh toán ví tự động. | Hình 3.1; §6.1, §7.2 |
| QD-07 | Đề xuất thay ảnh tách khỏi ảnh đang hiệu lực. | Chủ gửi thay đổi nhưng thông tin đã duyệt vẫn công bố trong thời gian chờ. | Hình 3.6; §7.2 |
| QD-08 | Khởi tạo ví khi cần; tối đa một ví mỗi tài khoản. | Không yêu cầu mọi tài khoản đã có dòng ví ngay từ lúc tạo. | Hình 3.2; §6.3 |

### 9.2. Giới hạn triển khai và vận hành

- Tác vụ nền, bộ đẩy WebSocket và giới hạn tần suất có trạng thái trong tiến trình. Mở rộng nhiều bản máy chủ cần thiết kế phối hợp trước khi triển khai.
- Tệp trên đĩa yêu cầu sao lưu cùng dữ liệu tham chiếu; không tự đồng bộ giữa nhiều máy.
- Chu kỳ thăm dò và tác vụ là nhịp danh nghĩa khi máy chủ hoạt động; không phải cam kết độ trễ tối đa khi mất mạng, dừng dịch vụ hoặc quá tải.
- Khoản thu trực tiếp được chủ xác nhận; hệ thống lưu nhật ký nhưng không xác minh việc giao tiền ngoài nền tảng.
- Lịch sử tương thích được giữ để tra cứu, không cho phép tạo lại luồng trừ ví cả nhóm.
- Giao diện đánh giá sau trận hiện cung cấp xem lịch sử; gửi đánh giá là khả năng của API có kiểm quyền. Điểm đánh giá không tham gia tính phong độ hoặc xét bậc theo thiết kế nghiệp vụ.

### 9.3. Lịch sử thay đổi thiết kế quan trọng

**Bảng 9.2. Thay đổi và lý do**

| Mốc | Thay đổi | Lý do và ảnh hưởng |
|---|---|---|
| 16/09/2026 | Phiên đăng nhập lưu tại máy chủ. | Kiểm tra lại trạng thái tài khoản và hỗ trợ thu hồi phiên. |
| 25/09/2026 | Cùng tên miền; thăm dò lịch sân; tác vụ trong tiến trình; tệp cục bộ. | Giữ triển khai đơn giản, bảo vệ phiên và kiểm quyền tệp. |
| 08/11/2026 | Đánh giá chỉ tham khảo. | Tách thông tin nhận xét khỏi cơ chế điều chỉnh trình độ. |
| 25/11/2026 | Giải chuyên nghiệp dùng sân ảo, ví và điểm phong độ. | Tách giải khỏi đặt sân thật, phân biệt phong độ với thành tích. |
| 30/11/2026 | Danh mục hành chính thống nhất. | Các chức năng kiểm cùng cặp tỉnh, thành phố và phường, xã. |
| 04–06/12/2026 | Tìm sân theo cơ sở và ảnh có xét duyệt. | Công bố thông tin địa điểm nhất quán trong khi xử lý thay đổi. |
| 06/12/2026 | Xem giải và xếp hạng yêu cầu đăng nhập. | Đồng bộ phạm vi quyền đọc giữa API và giao diện. |
| 09/12/2026 | Chủ đặt hộ khách có tài khoản hoặc vãng lai. | Phân biệt nghĩa vụ trả ví và thông tin liên hệ khách. |
| 10–11/12/2026 | Tuyển thêm người, sân tùy chọn, tuyển bù và phí riêng. | Tách danh sách, buổi chơi và quyết toán; giữ lịch sử thành viên. |
| 12/12/2026 | Thành viên chủ động xác nhận trả ví. | Chốt danh sách không ủy quyền chi tiền; khoản chưa trả không tự mất suất. |
| 12/12/2026 | Ảnh và video riêng tư dùng chung cho bài, kèo và nhắn tin. | Thống nhất kiểm quyền nội dung và xử lý ảnh xem trước. |
