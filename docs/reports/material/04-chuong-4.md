# CHƯƠNG 4. THIẾT KẾ HỆ THỐNG

Các thuật ngữ sử dụng trong chương: mã xác thực dùng một lần (One-Time Password – OTP).


## 4.1. Sơ đồ ngữ cảnh

SmashPro là nền tảng web kết nối các hoạt động cộng đồng, tìm kèo, đặt sân và tổ chức giải cầu lông. Ranh giới hệ thống bao gồm giao diện người dùng, xử lý nghiệp vụ, lưu trữ và tác vụ nền. Người chơi (Player), Chủ sân (Court Owner) và Quản trị viên (Admin) tương tác qua trình duyệt; dịch vụ thanh toán và email cung cấp khả năng tích hợp bên ngoài.

Hình 4.1 thể hiện các tác nhân và luồng thông tin chính. Người tổ chức giải đấu (Tournament Organizer), gọi là ban tổ chức trong chương này, là người chơi có quyền quản lý giải do mình tạo, không phải một loại tài khoản riêng. Quản trị viên quản lý vận hành và xử lý vi phạm, không nhập kết quả thi đấu thay ban tổ chức.

```mermaid
flowchart LR
    P[Người chơi] -->|Hồ sơ, bài viết, kèo, booking, ví, giải và tin nhắn| S[Hệ thống SmashPro]
    S -->|Kết quả xử lý, lịch, trạng thái và thông báo| P
    O[Chủ sân] -->|Cơ sở, sân, giá, lịch, đặt hộ và yêu cầu rút tiền| S
    S -->|Lượt đặt, xét duyệt, doanh thu và giao dịch| O
    A[Quản trị viên] -->|Xét duyệt, kiểm duyệt, cấu hình và điều chỉnh theo quyền| S
    S -->|Thống kê, hồ sơ, báo cáo và đối soát| A
    K[Khách] -->|Đăng ký, đăng nhập, đề nghị hợp tác| S
    S -->|Thông tin công khai và kết quả tiếp nhận| K
    S -->|Thông tin yêu cầu nạp ví| PAY[SePay]
    PAY -->|Webhook giao dịch có xác thực| S
    S -->|Yêu cầu gửi OTP và kết quả hợp tác| MAIL[Dịch vụ email Resend]
    MAIL -->|Kết quả gửi| S
```

**Hình 4.1. Sơ đồ ngữ cảnh hệ thống SmashPro**

Thanh toán booking và lệ phí giải sử dụng số dư ví. Webhook nạp tiền được đối chiếu với yêu cầu nạp trước khi cộng số dư; thông báo từ phía trình duyệt không được xem là bằng chứng hoàn tất giao dịch.

## 4.2. Kiến trúc và sơ đồ thành phần

### 4.2.1. Kiến trúc tổng thể

Hệ thống sử dụng kiến trúc máy khách–máy chủ với backend đơn thể phân lớp. Frontend React đảm nhiệm hiển thị và tương tác; Express tiếp nhận HTTP và điều phối nghiệp vụ; PostgreSQL lưu trạng thái dùng chung giữa các phân hệ. Hình 4.2 thể hiện cấu trúc thành phần và đường đi của dữ liệu.

```mermaid
flowchart TB
    subgraph FE[Ứng dụng React]
        ROUTER[Router và bảo vệ trang theo vai trò]
        UI[Các trang Player, Court Owner và Admin]
        STATE[AuthProvider và TanStack Query]
        API[API client và WebSocket client]
        ROUTER --> UI
        UI --> STATE
        UI --> API
        STATE --> API
    end
    subgraph BE[Ứng dụng Node.js và Express]
        MID[Middleware: phiên, quyền, CSRF, validation]
        CTRL[Routes và Controllers]
        SVC[Services: tài khoản, cộng đồng, kèo, booking, ví, giải và quản trị]
        PORT[Contracts giữa các phân hệ]
        REPO[Repositories và Drizzle]
        HUB[MessagingWsHub]
        JOB[Tác vụ nền: hết hạn, trạng thái, hoàn tiền và email]
        MID --> CTRL
        CTRL --> SVC
        SVC --> PORT
        SVC --> REPO
        JOB --> SVC
        HUB --> SVC
    end
    DB[(PostgreSQL)]
    FS[Hệ thống tệp: ảnh và media]
    EXT[SePay và Resend]
    API -->|HTTP JSON, multipart| MID
    API <-->|WebSocket có phiên| HUB
    REPO --> DB
    SVC --> FS
    SVC --> EXT
```

**Hình 4.2. Sơ đồ thành phần của SmashPro**

Các phân hệ dùng chung PostgreSQL nhưng không tùy ý thao tác dữ liệu do phân hệ khác quản lý. Những thao tác phối hợp được biểu diễn qua hợp đồng có kiểu, chẳng hạn thanh toán, quản lý trận và kiểm tra booking. Lớp dịch vụ sở hữu ranh giới giao dịch và truyền ngữ cảnh giao dịch cho các thành phần tham gia.

### 4.2.2. Trách nhiệm các lớp

Bảng 4.1 phân định trách nhiệm giữa giao diện, lớp xử lý nghiệp vụ và truy cập dữ liệu.

**Bảng 4.1. Trách nhiệm thành phần và lớp xử lý**

| Thành phần/lớp | Trách nhiệm |
| --- | --- |
| Trang và thành phần giao diện | Hiển thị dữ liệu, thu nhận thao tác, thể hiện trạng thái tải/lỗi và xác nhận của người dùng. |
| Quản lý dữ liệu frontend | AuthProvider quản lý trạng thái phiên phía giao diện; TanStack Query quản lý truy vấn, bộ nhớ đệm và làm mới dữ liệu. |
| Routes và middleware | Định tuyến, xác thực, phân quyền, chống CSRF, kiểm tra dữ liệu đầu vào và tiếp nhận tệp. |
| Controllers | Chuyển dữ liệu HTTP thành đầu vào dịch vụ và định dạng kết quả trả về. |
| Services | Thực thi quy tắc, kiểm tra trạng thái, điều phối giữa các phân hệ và quản lý giao dịch. |
| Repositories | Truy vấn dữ liệu, khóa bản ghi và ghi thay đổi trong ngữ cảnh giao dịch được truyền vào. |
| WebSocket hub | Quản lý kết nối, kiểm quyền theo dõi, phát sự kiện hội thoại và cập nhật giải. |
| Tác vụ nền | Xử lý hết hạn, chuyển trạng thái, hoàn tiền, chi phí kèo, email và dọn dữ liệu tạm. |

Ranh giới này giữ truy vấn cơ sở dữ liệu ngoài controller và đặt điều phối giao dịch ở service; các tác vụ nền phải dùng cùng quy tắc nghiệp vụ với yêu cầu HTTP.

### 4.2.3. Giao tiếp và bảo mật

Thiết kế giao tiếp tham khảo các nguyên tắc REST về tài nguyên và giao diện thống nhất [7]. API được tổ chức dưới tiền tố `/api/v1/`, trao đổi JSON và dùng multipart cho tệp đính kèm. HTTP phục vụ truy vấn, thao tác nghiệp vụ và khôi phục lịch sử; WebSocket phục vụ các cập nhật trực tiếp của hội thoại và giải. Trạng thái lưu trong cơ sở dữ liệu là căn cứ xử lý nghiệp vụ, còn sự kiện trực tiếp giúp giao diện cập nhật sau thay đổi.

Thiết kế bảo mật tham chiếu các nhóm yêu cầu ASVS về xác thực và kiểm soát truy cập [13]. Phiên được lưu tại máy chủ, trình duyệt giữ mã phiên trong cookie `sid` có thuộc tính `HttpOnly`, `Secure` và `SameSite=Lax`. API kiểm tra tài khoản và quyền với tài nguyên ở mỗi thao tác cần bảo vệ [15]. Các yêu cầu thay đổi dữ liệu có phiên phải gửi token chống giả mạo yêu cầu liên trang (Cross-Site Request Forgery – CSRF) hợp lệ qua `X-CSRF-Token` [14]; webhook được xác thực bằng cơ chế riêng trước khi xử lý nội dung.

Ảnh đại diện được phục vụ qua đường dẫn công khai. Media riêng tư được lưu ngoài thư mục tĩnh và chỉ tải qua API kiểm quyền của bài viết hoặc hội thoại. Tác vụ nền hoạt động cùng backend; mỗi lượt xử lý phải kiểm tra trạng thái đã hoàn thành để tránh tác động lặp khi chạy lại.

## 4.3. Thiết kế dữ liệu

### 4.3.1. Nhóm tài khoản, sân, booking và ví

Dữ liệu được tổ chức theo các nhóm quan hệ để phục vụ truy vấn và kiểm soát toàn vẹn. Hình 4.3 thể hiện các thực thể chính liên quan người sử dụng, cơ sở, booking và tài chính. Mỗi thực thể trong các sơ đồ thực thể–quan hệ (Entity Relationship Diagram – ERD) đều hiển thị khóa chính, khóa ngoại liên quan và những thuộc tính nghiệp vụ chính được chọn để giải thích quan hệ; đây không phải danh sách đầy đủ mọi cột trong cơ sở dữ liệu. PK (Primary Key) là khóa chính, FK (Foreign Key) là khóa ngoại và UK (Unique Key) là khóa duy nhất. Các thực thể dùng chung được lặp lại cùng những thuộc tính cần thiết để từng sơ đồ có thể được đọc độc lập; tên bảng và thuộc tính tương ứng với mô hình lưu trữ.

```mermaid
erDiagram
    users ||--o| player_profiles : "có hồ sơ"
    users ||--o{ facilities : "sở hữu"
    facilities ||--o{ courts : "gồm"
    courts ||--o{ court_pricings : "có bảng giá"
    users ||--o{ bookings : "đặt sân"
    courts ||--o{ bookings : "được đặt"
    bookings ||--o{ booking_pricing_details : "lưu giá"
    court_pricings ||--o{ booking_pricing_details : "được tham chiếu"
    bookings |o--o{ payments : "có thanh toán"
    payments ||--o| payment_refunds : "có yêu cầu hoàn"
    users ||--o| wallet_accounts : "có ví"
    users ||--o{ wallet_ledger_entries : "có bút toán"
    users ||--o{ wallet_holds : "có khoản giữ"
    users ||--o{ wallet_top_ups : "có yêu cầu nạp"
    users {
        bigint id PK
        varchar email
        varchar role
        varchar status
    }
    facilities {
        bigint id PK
        bigint owner_id FK
        varchar status
    }
    courts {
        bigint id PK
        bigint facility_id FK
        varchar status
    }
    bookings {
        bigint id PK
        bigint player_id FK
        bigint court_id FK
        date booking_date
        time start_time
        time end_time
        decimal total_amount
        varchar status
        timestamp expires_at
    }
    payments {
        bigint id PK
        bigint booking_id FK
        bigint registration_id FK
        decimal amount
        varchar status
    }
    wallet_accounts {
        bigint user_id PK,FK
        decimal balance
    }
    wallet_ledger_entries {
        bigint id PK
        bigint user_id FK
        decimal amount
        decimal balance_after
        varchar idempotency_key
    }
    player_profiles {
        bigint user_id PK,FK
        varchar full_name
        bigint skill_level_id FK
        numeric skill_rating
    }
    court_pricings {
        bigint id PK
        bigint court_id FK
        time start_time
        time end_time
        decimal price
        date valid_from
        date valid_to
    }
    booking_pricing_details {
        bigint id PK
        bigint booking_id FK
        bigint court_pricing_id FK
        time start_time
        time end_time
        decimal price
        decimal amount
    }
    payment_refunds {
        bigint payment_id PK,FK
        varchar status
        integer attempts
        varchar reason
        timestamp completed_at
    }
    wallet_holds {
        bigint id PK
        bigint user_id FK
        decimal amount
        varchar status
        varchar reference_type
        bigint reference_id
    }
    wallet_top_ups {
        bigint id PK
        bigint user_id FK
        decimal amount
        varchar provider
        varchar txn_ref UK
        varchar status
        timestamp expires_at
    }
```

**Hình 4.3. ERD nhóm tài khoản, đặt sân và ví**

`bookings` lưu ngày, giờ, giá và thời hạn tại thời điểm đặt. `booking_pricing_details` lưu các khoảng giá được áp dụng, giúp giải thích tổng tiền mà không phụ thuộc bảng giá sau này. `payments` có thể gắn với booking hoặc đăng ký giải; ràng buộc kiểm tra yêu cầu đúng một đích thanh toán.

`wallet_accounts` lưu số dư; `wallet_ledger_entries` lưu lịch sử biến động và số dư sau giao dịch. Các khoản giữ trong `wallet_holds` được dùng để tính số dư khả dụng. Yêu cầu nạp và giao dịch nhà cung cấp được lưu riêng để đối soát và chống cộng tiền lặp.

### 4.3.2. Nhóm tìm kèo, buổi chơi và chi phí

Thiết kế tách bài tuyển người, quyết định nhận thành viên, buổi chơi và các khoản thu/hoàn. Hình 4.4 biểu diễn quan hệ giữa các đối tượng này. `matchmaking_invitations` lưu cả lời mời và yêu cầu tham gia, được phân biệt bằng loại bản ghi; trạng thái được nhận mới giữ suất.

```mermaid
erDiagram
    matches ||--o{ player_ratings : "có đánh giá"
    users ||--o{ player_ratings : "gửi"
    users ||--o{ player_ratings : "nhận"
    users ||--o{ posts : "đăng bài"
    posts ||--o| matchmaking_requests : "gắn bài tuyển"
    users ||--o{ matchmaking_requests : "làm chủ"
    matchmaking_requests ||--o{ matchmaking_invitations : "nhận yêu cầu và lời mời"
    users ||--o{ matchmaking_invitations : "tham gia"
    matchmaking_requests ||--o{ matchmaking_matches : "liên kết buổi"
    matches ||--o{ matchmaking_matches : "được liên kết"
    matches ||--o{ match_players : "có người chơi"
    users ||--o{ match_players : "có mặt"
    matchmaking_requests ||--o| matchmaking_bills : "có bảng phí"
    matchmaking_bills ||--o{ matchmaking_fee_shares : "chia phần phí"
    matchmaking_invitations |o--o| matchmaking_fee_shares : "gắn phần thành viên"
    matchmaking_bills ||--o{ matchmaking_fee_operations : "ghi thu hoàn nhận"
    matchmaking_fee_shares |o--o{ matchmaking_fee_operations : "phát sinh thao tác"
    wallet_ledger_entries |o--o| matchmaking_fee_operations : "tham chiếu bút toán"
    matchmaking_requests ||--o{ matchmaking_booking_links : "lưu lịch sử sân"
    bookings ||--o{ matchmaking_booking_links : "được liên kết"
    matchmaking_requests {
        bigint id PK
        bigint player_id FK
        bigint post_id FK
        integer recruitment_count
        boolean recruitment_open
        integer closure_revision
        varchar fee_model
        varchar collection_method
        varchar venue_source
    }
    matchmaking_bills {
        bigint id PK
        bigint request_id FK
        integer version
        timestamptz finalized_at
    }
    matchmaking_fee_shares {
        bigint id PK
        bigint bill_id FK
        bigint membership_id FK
        bigint player_id FK
        varchar subject_kind
        decimal quoted_amount
        decimal final_amount
    }
    users {
        bigint id PK
        varchar email
        varchar role
        varchar status
    }
    posts {
        bigint id PK
        bigint author_id FK
        bigint hidden_by FK
        bigint tournament_id FK
        varchar type
        varchar title
        text body
    }
    matchmaking_invitations {
        bigint id PK
        bigint request_id FK
        bigint created_by FK
        bigint player_id FK
        bigint decided_by FK
        varchar kind
        varchar status
        integer closed_revision
    }
    matchmaking_matches {
        bigint id PK
        bigint matchmaking_request_id FK
        bigint match_id FK
        varchar status
        timestamp matched_at
    }
    matches {
        bigint id PK
        bigint court_id FK
        bigint booking_id FK
        varchar match_type
        timestamp scheduled_at
        varchar status
    }
    match_players {
        bigint id PK
        bigint match_id FK
        bigint player_id FK
        integer team_no
        varchar status
    }
    matchmaking_fee_operations {
        bigint id PK
        bigint bill_id FK
        bigint share_id FK
        bigint parent_operation_id FK
        bigint ledger_entry_id FK
        bigint created_by FK
        bigint confirmed_by FK
        varchar operation_kind
        varchar source
        decimal amount
        varchar status
    }
    wallet_ledger_entries {
        bigint id PK
        bigint user_id FK
        decimal amount
        decimal balance_after
        varchar idempotency_key
    }
    matchmaking_booking_links {
        bigint id PK
        bigint request_id FK
        bigint booking_id FK
        bigint linked_by FK
        timestamptz linked_at
        timestamptz unlinked_at
        timestamptz booking_cancelled_at
    }
    bookings {
        bigint id PK
        bigint player_id FK
        bigint court_id FK
        date booking_date
        time start_time
        time end_time
        decimal total_amount
        varchar status
        timestamp expires_at
    }
    player_ratings {
        bigint id PK
        bigint match_id FK
        bigint rater_id FK
        bigint rated_player_id FK
        integer skill_rating
        integer attitude_rating
        text comment
        timestamp created_at
    }
```

**Hình 4.4. ERD nhóm tìm kèo, chi phí và đánh giá sau trận**

`recruitment_count` biểu diễn số người tuyển thêm, không tính chủ. `recruitment_open` biểu diễn còn nhận thêm người, độc lập với việc đã có buổi chơi. `closure_revision` ghi nhận lần chốt để phân biệt thành viên và thông báo trong các đợt tuyển bù.

Mỗi kèo có tối đa một bảng phí. Phần phí có thể thuộc chủ, thành viên hoặc người ngoài hệ thống; khoản thu, hoàn và nhận tiền được lưu thành các thao tác riêng có tham chiếu. Tiền ví liên kết bút toán tài chính, còn tiền trực tiếp được ghi nhận theo nguồn thu ngoài. Cách tách này cho phép giữ nguyên danh sách khi thanh toán thất bại và ngăn việc hiểu chốt danh sách là đồng ý trừ tiền.

### 4.3.3. Nhóm giải đấu, đăng ký và kết quả

Hình 4.5 mô tả dữ liệu giải chuyên nghiệp. Đăng ký đơn gắn với một người chơi, đăng ký đôi gắn với đội. `tournament_matches` bổ sung thông tin vòng, vị trí, nguồn người tham dự và nhãn sân cho bản ghi trận dùng chung trong `matches`.

```mermaid
erDiagram
    users ||--o{ tournaments : "tổ chức"
    tournaments ||--o{ tournament_teams : "có đội đôi"
    tournament_teams ||--o{ tournament_team_players : "gồm thành viên"
    users ||--o{ tournament_team_players : "thuộc đội"
    tournaments ||--o{ tournament_registrations : "nhận đăng ký"
    users |o--o{ tournament_registrations : "đăng ký đơn"
    tournament_teams |o--o{ tournament_registrations : "đăng ký đôi"
    tournament_registrations |o--o{ payments : "đích thanh toán"
    tournaments ||--o{ tournament_matches : "gồm các trận"
    matches ||--o{ tournament_matches : "bổ sung dữ liệu giải"
    tournament_registrations |o--o{ tournament_matches : "tham dự hoặc thắng"
    tournament_matches |o--o{ tournament_matches : "chuyển vòng"
    tournaments ||--o{ tournament_ranking_points : "ghi thành tích"
    users ||--o{ tournament_ranking_points : "nhận điểm"
    tournaments {
        bigint id PK
        bigint creator_id FK
        varchar match_type
        integer participant_limit
        integer court_count
        decimal entry_fee
        varchar status
        integer version
    }
    tournament_registrations {
        bigint id PK
        bigint tournament_id FK
        bigint player_id FK
        bigint team_id FK
        bigint payer_id FK
        integer seed_no
        varchar status
    }
    tournament_matches {
        bigint id PK
        bigint tournament_id FK
        bigint match_id FK
        bigint registration1_id FK
        bigint registration2_id FK
        bigint winner_registration_id FK
        bigint next_match_id FK
        integer round_index
        integer match_index
        varchar court_label
    }
    users {
        bigint id PK
        varchar email
        varchar role
        varchar status
    }
    tournament_teams {
        bigint id PK
        bigint tournament_id FK
        bigint captain_id FK
        varchar name
        varchar status
    }
    tournament_team_players {
        bigint id PK
        bigint team_id FK
        bigint tournament_id FK
        bigint player_id FK
        varchar role
        timestamp joined_at
        timestamp left_at
    }
    payments {
        bigint id PK
        bigint booking_id FK
        bigint registration_id FK
        decimal amount
        varchar status
    }
    matches {
        bigint id PK
        bigint court_id FK
        bigint booking_id FK
        varchar match_type
        timestamp scheduled_at
        varchar status
    }
    tournament_ranking_points {
        bigint id PK
        bigint player_id FK
        bigint tournament_id FK
        varchar match_type
        varchar placement
        numeric points
        timestamp completed_at
    }
```

**Hình 4.5. ERD nhóm giải đấu và thành tích**

Đăng ký có điều kiện loại trừ: đơn có người chơi và không có đội; đôi có đội và không có người chơi trực tiếp tại trường đăng ký. Các chỉ mục duy nhất giới hạn đăng ký đang xác nhận và số hạt giống trong cùng giải. Mỗi vị trí trận được xác định bằng giải, vòng và chỉ số trận. Nhãn sân là dữ liệu lập lịch của giải, không tạo booking sân thật.

### 4.3.4. Ràng buộc và chỉ mục

Bảng 4.2 tổng hợp các ràng buộc và cơ chế phối hợp nhằm bảo vệ dữ liệu khi ghi đồng thời.

**Bảng 4.2. Các ràng buộc dữ liệu quan trọng**

| Đối tượng | Cơ chế bảo vệ | Mục đích |
| --- | --- | --- |
| Lịch sân | Cột khoảng thời gian sinh tự động và GiST exclusion trên sân, khoảng thời gian, trạng thái còn hiệu lực | Ngăn hai booking chồng nhau, kể cả khi ghi đồng thời. |
| Booking và bảo trì | Khóa theo sân/ngày và kiểm tra chéo khoảng chiếm chỗ | Không tạo lịch hoặc khóa bảo trì đè lên tài nguyên đang được sử dụng. |
| Ví | CHECK số dư không âm; khóa tài khoản ví khi thay đổi | Giữ nhất quán số dư với giao dịch. |
| Đánh giá giao lưu | UNIQUE trận/người gửi/người nhận; CHECK điểm nguyên 1–5 và không tự đánh giá; khóa ngoại tới thành viên trận; trigger bất biến | Chống gửi trùng, người ngoài trận và sửa/xóa lịch sử đánh giá. |
| Bút toán | Chỉ mục duy nhất theo người dùng và khóa lũy đẳng khác rỗng | Không ghi hai lần cùng yêu cầu tài chính. |
| Yêu cầu nạp | Mã tham chiếu duy nhất; chỉ mục duy nhất theo nhà cung cấp và mã giao dịch | Không cộng ví lặp từ webhook. |
| Thành viên kèo | Chỉ mục duy nhất theo kèo/người với trạng thái đang chờ hoặc được nhận | Không có nhiều yêu cầu hoạt động cho cùng người trong một kèo. |
| Bảng phí | Một bảng cho mỗi kèo; định danh phần phí duy nhất trong bảng | Không tạo trùng nghĩa vụ phí của cùng đối tượng. |
| Đăng ký giải | CHECK đơn/đôi; chỉ mục duy nhất cho đăng ký xác nhận và hạt giống | Bảo đảm đúng đối tượng tham gia và cấu trúc nhánh. |

Kiểu khoảng và ràng buộc loại trừ của PostgreSQL cho phép bảo vệ điều kiện không chồng lấn ngay tại cơ sở dữ liệu [16]. Giao dịch và khóa kiểm soát tương tác giữa các yêu cầu đồng thời [17]. Khoảng booking được tạo theo ngày, giờ và múi giờ `Asia/Ho_Chi_Minh`, dùng biên `[bắt đầu, kết thúc)`. Ràng buộc chống chồng lấn áp dụng cho `PENDING_PAYMENT`, `CONFIRMED` và `IN_PROGRESS`. Vì điều kiện chỉ mục không tự thay đổi theo đồng hồ, lượt giữ chỗ quá hạn phải được chuyển trạng thái trước khi tạo lượt mới. Cơ chế này được phối hợp giữa tác vụ nền và đường ghi booking.

## 4.4. Sơ đồ tuần tự của luồng chính

### 4.4.1. Giữ chỗ và thanh toán booking

Các sơ đồ tuần tự vận dụng ký pháp tương tác UML [12]; sơ đồ ngữ cảnh, thành phần và triển khai trong chương được giản lược để giải thích kiến trúc, không khẳng định tuân thủ đầy đủ mọi ký pháp UML. Hình 4.6 phân biệt giao dịch tạo lượt giữ chỗ với giao dịch thanh toán. Máy chủ kiểm tra lại trạng thái tại thời điểm thanh toán, không sử dụng trực tiếp giá hoặc kết luận lịch trống từ giao diện làm căn cứ ghi tiền.

```mermaid
sequenceDiagram
    actor P as Người chơi
    participant UI as Giao diện
    participant API as Booking/Payment API
    participant BK as BookingService
    participant PAY as PaymentService
    participant WAL as WalletService
    participant DB as PostgreSQL
    P->>UI: Chọn sân và khung giờ
    UI->>API: Tạo booking
    API->>BK: Kiểm tra yêu cầu và tạo giữ chỗ
    BK->>DB: BEGIN, khóa cơ sở và sân/ngày
    BK->>DB: Kiểm giá, bảo trì, hết hạn và lịch hiệu lực
    alt Không còn chỗ hoặc sai điều kiện
        BK->>DB: ROLLBACK
        BK-->>UI: Từ chối và yêu cầu chọn lại
    else Đủ điều kiện
        BK->>DB: Ghi booking PENDING_PAYMENT và giá, COMMIT
        BK-->>UI: Mã booking, số tiền và hạn thanh toán
        P->>UI: Xác nhận trả ví
        UI->>API: Thanh toán booking
        API->>PAY: createBookingPayment
        PAY->>DB: BEGIN, khóa người liên quan và booking
        PAY->>DB: Kiểm quyền, trạng thái, hạn và thanh toán trước đó
        PAY->>WAL: Trừ ví với khóa lũy đẳng trong giao dịch
        WAL->>DB: Khóa ví, kiểm khả dụng, ghi số dư và ledger
        alt Thiếu tiền hoặc điều kiện không còn hợp lệ
            PAY->>DB: ROLLBACK
            PAY-->>UI: Thanh toán thất bại
        else Hợp lệ
            PAY->>DB: Ghi payment SUCCESS
            PAY->>BK: confirmBookingInTransaction
            BK->>DB: Xác nhận booking và dữ liệu thông báo
            PAY->>DB: Xử lý kết chuyển chủ sân theo cấu hình
            PAY->>DB: COMMIT
            PAY-->>UI: Kết quả thanh toán và mã booking
        end
    end
```

**Hình 4.6. Sơ đồ tuần tự giữ chỗ và thanh toán booking bằng ví**

Yêu cầu lặp được kiểm tra theo trạng thái booking và payment đã thành công để trả lại kết quả, không trừ ví lần nữa. Lịch quá hạn không được mở lại. Trường hợp xác nhận phát sinh tín hiệu phải hoàn được xử lý theo nhánh hoàn tiền thay vì kết chuyển doanh thu.

### 4.4.2. Nạp ví qua webhook

Luồng nạp ví ở Hình 4.7 tách việc khởi tạo yêu cầu khỏi ghi nhận chuyển khoản. Chữ ký được kiểm tra trên nội dung webhook gốc trước khi phân tích và đối chiếu giao dịch.

```mermaid
sequenceDiagram
    actor P as Người dùng
    participant UI as Giao diện ví
    participant API as Wallet/Payment API
    participant TOP as WalletTopUpService
    participant SEP as SePay
    participant WAL as WalletService
    participant DB as PostgreSQL
    P->>UI: Tạo yêu cầu nạp
    UI->>API: Gửi số tiền và mã yêu cầu
    API->>TOP: createTopUp
    TOP->>DB: Ghi yêu cầu PENDING và mã tham chiếu
    TOP-->>UI: Thông tin chuyển khoản
    P->>SEP: Chuyển khoản theo thông tin nạp
    SEP->>API: Webhook nội dung gốc, chữ ký và thời gian
    API->>TOP: handleSepayBankWebhook
    TOP->>TOP: Kiểm chữ ký, loại giao dịch, tham chiếu và số tiền
    alt Chữ ký hoặc nội dung không hợp lệ
        TOP-->>API: Từ chối và ghi nhận lỗi
        API-->>SEP: Phản hồi lỗi
    else Hợp lệ
        TOP->>DB: BEGIN, tìm và khóa yêu cầu nạp
        alt Yêu cầu đã SUCCESS
            TOP->>DB: Kết thúc giao dịch không ghi thêm tiền
        else Yêu cầu PENDING còn hiệu lực, khớp số tiền
            TOP->>WAL: credit với khóa wallet-topup
            WAL->>DB: Cộng số dư và ghi ledger
            TOP->>DB: Cập nhật SUCCESS và mã giao dịch, COMMIT
        end
        TOP-->>SEP: Xác nhận tiếp nhận
        UI->>API: Tải lại ví và trạng thái nạp
        API-->>UI: Số dư và kết quả hiện tại
    end
```

**Hình 4.7. Sơ đồ tuần tự xử lý webhook nạp ví SePay**

Yêu cầu sai nhà cung cấp, hết hạn hoặc không khớp số tiền không được cộng ví. Chỉ mục và khóa lũy đẳng bảo vệ cả trường hợp webhook được gửi lại hoặc xử lý đồng thời.

### 4.4.3. Chốt danh sách và chủ động trả phí kèo

Hình 4.8 thể hiện hai thao tác độc lập. Chốt cập nhật danh sách, buổi chơi và thông báo; trả phí chỉ được thực hiện khi chính thành viên gửi xác nhận cho phần phí của mình.

```mermaid
sequenceDiagram
    actor H as Chủ kèo
    actor P as Thành viên
    participant API as Recruitment API
    participant LIFE as RecruitmentLifecycleService
    participant FEE as RecruitmentFeeService
    participant WAL as WalletService
    participant DB as PostgreSQL
    H->>API: Chốt danh sách
    API->>LIFE: close
    LIFE->>DB: BEGIN, khóa người, kèo và thành viên liên quan
    LIFE->>LIFE: Kiểm chủ kèo, thời gian và xung đột lịch
    LIFE->>DB: Đóng yêu cầu chờ, ghi phiên chốt và phần phí
    LIFE->>DB: Tạo hoặc giữ buổi chơi, cập nhật MATCHED
    LIFE->>DB: Ghi thông báo, COMMIT
    LIFE-->>H: Danh sách đã chốt, không trừ ví
    P->>API: Xác nhận trả phí của mình
    API->>FEE: Ghi nhận trả ví cùng phiên bản bảng phí
    FEE->>DB: BEGIN, khóa kèo, bảng phí và phần phí
    FEE->>FEE: Kiểm người trả, số còn nợ và yêu cầu lặp
    FEE->>WAL: Trừ ví của thành viên
    WAL->>DB: Kiểm số dư, ghi ledger nếu đủ tiền
    alt Không đủ số dư
        FEE->>DB: Ghi FAILED, thông báo và COMMIT, không đổi thành viên
        FEE-->>P: Chưa trả được, giữ nguyên suất
    else Thành công
        FEE->>DB: Ghi khoản thu và liên kết ledger, COMMIT
        FEE-->>P: Đã trả phí, tiền chưa chuyển cho chủ
    end
```

**Hình 4.8. Sơ đồ tuần tự chốt kèo và trả phí tham gia**

Bảng phí có phiên bản và mã yêu cầu của máy khách để phát hiện dữ liệu cũ và thao tác lặp. Phần tiền đã thu được theo dõi riêng với phần có thể nhận sau buổi; nghĩa vụ hoàn được trừ trước khi xác định số chuyển cho chủ.

### 4.4.4. Hoàn tất giải và ghi nhận kết quả

Hình 4.9 mô tả kết thúc một giải sau khi chung kết đã có người thắng. Các thay đổi về trạng thái, thành tích, phong độ và lệ phí được phối hợp trong giao dịch, sau đó thông tin được cập nhật cho người theo dõi.

```mermaid
sequenceDiagram
    actor O as Ban tổ chức
    participant API as Tournament API
    participant T as TournamentService
    participant F as TournamentFeeService
    participant R as TournamentRankingService
    participant S as SkillRatingService
    participant DB as PostgreSQL
    O->>API: Xác nhận hoàn tất với phiên bản hiện tại
    API->>T: complete
    T->>DB: BEGIN, khóa tính lại phong độ, khóa giải và kiểm quyền
    T->>DB: Kiểm trạng thái, phiên bản và người thắng chung kết
    alt Chưa đủ điều kiện
        T->>DB: ROLLBACK
        T-->>O: Từ chối hoàn tất
    else Đủ điều kiện
        T->>F: Kết chuyển lệ phí đủ điều kiện trong giao dịch
        F->>DB: Ghi tiền theo khóa chống lặp
        T->>DB: Ghi thông báo và cập nhật giải COMPLETED
        T->>R: Ghi điểm thành tích của giải
        R->>DB: Lưu thứ hạng và điểm xếp hạng
        T->>S: Tính lại phong độ theo lịch sử hợp lệ
        S->>DB: Ghi phong độ, bậc và lịch sử
        T->>DB: COMMIT
        T-->>O: Giải hoàn tất
    end
```

**Hình 4.9. Sơ đồ tuần tự hoàn tất giải đấu**

Điểm xếp hạng thành tích tách khỏi điểm phong độ. Điểm phong độ dùng xét bậc trình độ và chỉ chủ hồ sơ được xem chi tiết; thành tích phục vụ bảng xếp hạng và công bố kết quả.

### 4.4.5. Thiết kế thuật toán giải đấu

Thuật toán sinh nhánh chọn kích thước `B` là lũy thừa nhỏ nhất của 2 không nhỏ hơn số đăng ký `N`, số suất BYE bằng `B − N`. Các đăng ký được sắp theo hạt giống và thứ tự bốc thăm; vị trí hạt giống được phân bổ đối xứng qua các nhánh. Suất BYE cho đăng ký đi tiếp mà không tạo một trận thực đấu. Mỗi trận lưu nguồn đăng ký, trận kế tiếp và vị trí đưa người thắng vào.

Thuật toán xếp lịch duyệt theo vòng và chỉ số trận. Với mỗi sân ảo, hệ thống tìm thời điểm sớm nhất đáp ứng lịch sân, kết thúc trận nguồn, thời gian nghỉ và khung giờ trong ngày. Nếu nhiều sân cho cùng thời điểm, sân có số thứ tự nhỏ hơn được chọn. Các trận đã bắt đầu hoặc đã kết thúc được giữ khi xếp lại; phương pháp tham lam có độ phức tạp `O(M × C)` với `M` trận và `C` sân.

Điểm phong độ được cập nhật theo xác suất thắng kỳ vọng:

$$
E = \frac{1}{1 + 10^{(R_o-R)/15}},\qquad
R' = \min(100,\max(0,R + K(S-E)))
$$

Trong đó, `S` bằng 1 khi thắng và 0 khi thua. Hệ số `K` mặc định bằng 6 trong sáu trận đầu và bằng 3 sau đó; trận đôi sử dụng trung bình hai phía và hệ số điều chỉnh 0,8. Bậc được xét lại sau giải với vùng đệm 3 điểm để giảm dao động tại ranh giới. Bộ sinh ngẫu nhiên có hạt và các hàm tính thuần giúp tái lập kết quả khi cùng dữ liệu đầu vào.

### 4.4.6. Thiết kế thuật toán đánh giá trình độ ban đầu

Khi đăng ký, người chơi thực hiện khảo sát một lần để nhận bậc trình độ tạm thời. Phiên bản 1 gồm 16 câu thuộc sáu nhóm tiêu chí; câu hỏi về quay lại sau nghỉ dài được ẩn nếu tổng thời gian chơi dưới sáu tháng. Thuật toán tổng hợp điểm tự đánh giá và áp dụng giới hạn theo năng lực nền tảng, kinh nghiệm. Kết quả hỗ trợ tìm kèo và kiểm tra điều kiện tham gia giải; đây là ước lượng ban đầu từ thông tin tự khai, không phải chứng nhận năng lực thi đấu.

**Chuẩn hóa điểm thành phần**

Các thành phần đều nằm trong khoảng 0–100. Chín câu kỹ thuật gồm giao cầu, phông cầu, đập cầu, cầu lưới, thủ cầu, tạt cầu, trái tay, bộ pháp và phối hợp đánh đôi. Mỗi câu nhận giá trị `q_i` từ 0 đến 3, tương ứng chưa làm được, làm được khi cầu dễ, ổn định khi giao lưu và ổn định khi bị ép tốc độ cao. Điểm kỹ thuật và kinh nghiệm được tính như sau:

$$
K = \frac{\sum_{i=1}^{9}q_i}{27}\times100,\qquad
X = 0{,}70Y + 0{,}30F
$$

Trong đó, `Y` là điểm thời gian chơi thực tế, không tính các giai đoạn nghỉ; `F` là điểm tần suất chơi mỗi tuần. Các lựa chọn được quy đổi theo thứ tự trong Bảng 4.3. Những tỷ lệ như `100/3` được giữ nguyên độ chính xác khi tính toán.

**Bảng 4.3. Chuẩn hóa điểm thành phần khảo sát trình độ**

| Thành phần | Các lựa chọn theo thứ tự từ thấp đến cao | Điểm quy đổi tương ứng |
| --- | --- | --- |
| Y — Thời gian chơi | Dưới 6 tháng; 6 tháng–dưới 1 năm; 1–dưới 2 năm; 2–dưới 4 năm; 4–dưới 7 năm; từ 7 năm | 0; 20; 40; 60; 80; 100 |
| F — Tần suất mỗi tuần | Dưới 1 buổi; 1 buổi; 2–3 buổi; từ 4 buổi | 0; 100/3; 200/3; 100 |
| R — Duy trì pha cầu | Dưới 5 lượt; 5–9; 10–14; 15–19; từ 20; từ 20 và thường chủ động kết thúc bằng tấn công | 0; 20; 40; 60; 80; 100 |
| P — Thể lực | Hụt hơi trước 20 phút; trụ được 20–40 phút; khoảng 1 giờ nhưng tụt sức ở ván 3; giữ phong độ qua 3 ván; nhiều trận liên tục vẫn giữ chất lượng | 0; 25; 50; 75; 100 |
| A — Thành tích cao nhất | Chưa đạt giải; nội bộ; quận/huyện hoặc sinh viên; tỉnh/thành phố; quốc gia hoặc chuyên nghiệp | 0; 25; 50; 75; 100 |
| T — Quá trình huấn luyện | Chưa học; tự học; học lớp/HLV dưới 6 tháng; học có giáo trình từ 6 tháng; từng ở đội tuyển/lớp năng khiếu | 0; 25; 50; 75; 100 |

Số lượt pha cầu tính cả hai bên: người chơi đánh và đối phương đánh lại là hai lượt. Thành tích chỉ tính khi đạt giải Nhất, Nhì hoặc Ba.

**Tổng hợp điểm và quy đổi bậc**

Điểm tổng hợp trước điều chỉnh được tính theo trọng số của phiên bản khảo sát:

$$
S_{raw} = 0{,}40K + 0{,}20R + 0{,}15X + 0{,}10P + 0{,}10A + 0{,}05T
$$

Gọi `B = 1` nếu người chơi trả lời có với điều kiện nghỉ liên tục trên sáu tháng và mới chơi lại chưa đến ba tháng; các trường hợp khác, kể cả khi câu hỏi bị ẩn, có `B = 0`. Điểm sau điều chỉnh là:

$$
S = \max(0,S_{raw}-15B)
$$

Kỹ thuật và khả năng duy trì pha cầu chiếm tổng cộng 60% trọng số, thể hiện ưu tiên của thiết kế đối với năng lực chơi trực tiếp. Các trọng số là tham số của phiên bản khảo sát, chưa phải trọng số được hiệu chỉnh bằng dữ liệu thực nghiệm.

Bảng 4.4 xác định `Band(s)`, tức thứ hạng của bậc chứa điểm `s`, từ 1 đến 7.

**Bảng 4.4. Quy đổi điểm khảo sát thành bậc trình độ**

| Thứ hạng | Mã bậc | Khoảng điểm S |
| --- | --- | --- |
| 1 | BEGINNER | 0 ≤ S < 15 |
| 2 | WEAK | 15 ≤ S < 30 |
| 3 | AVERAGE_MINUS | 30 ≤ S < 45 |
| 4 | AVERAGE | 45 ≤ S < 60 |
| 5 | AVERAGE_PLUS | 60 ≤ S < 70 |
| 6 | GOOD | 70 ≤ S < 80 |
| 7 | EXCELLENT | 80 ≤ S ≤ 100 |

Các dải điểm tăng không đều ở các bậc cao; thuật toán phải so sánh trên điểm chưa làm tròn để tránh đổi bậc tại ranh giới.

**Giới hạn theo năng lực nền tảng và kinh nghiệm**

Tổng điểm cao có thể che khuất một kỹ năng nền tảng còn yếu. Vì vậy, giới hạn `G1` sử dụng bậc kỹ thuật và hai mức tham chiếu được gán trực tiếp cho đáp án duy trì pha cầu, thể lực:

$$
G_1 = \min(Band(K),Ref_R,Ref_P)+1
$$

`Ref_R` lần lượt bằng 1, 2, 3, 4, 5, 6 theo sáu lựa chọn R; `Ref_P` lần lượt bằng 2, 3, 4, 5, 6 theo năm lựa chọn P trong bảng chuẩn hóa. Đây là các mức tham chiếu riêng của đáp án, không phải `Band(R)` và `Band(P)`. Quy tắc cho phép bậc cuối cao hơn tối đa một bậc so với mức nền tảng thấp nhất.

Giới hạn `G2` bằng 3 (`AVERAGE_MINUS`) nếu thời gian chơi dưới sáu tháng, bằng 4 (`AVERAGE`) nếu từ sáu tháng đến dưới một năm, và bằng 7 nếu từ một năm trở lên. Thứ hạng được gán cuối cùng là:

$$
L = \min(Band(S),G_1,G_2)
$$

Các giới hạn chỉ điều chỉnh bậc được gán, không thay đổi điểm S. Việc so sánh ngưỡng sử dụng giá trị chưa làm tròn; điểm trả về được làm tròn đến hai chữ số thập phân.

**Ví dụ tính toán**

Một người chơi có tổng chín câu kỹ thuật bằng 18/27, chơi từ 2 đến dưới 4 năm và 2–3 buổi/tuần, duy trì 15–19 lượt cầu, giữ phong độ qua ba ván, từng đạt giải nội bộ và học có giáo trình từ sáu tháng. Người này không thuộc trường hợp quay lại sau nghỉ dài. Khi đó:

$$
K = \frac{18}{27}\times100 \approx 66{,}67,\qquad
X = 0{,}70\times60+0{,}30\times\frac{200}{3}=62
$$

$$
S = 0{,}40\times\frac{200}{3}+0{,}20\times60+0{,}15\times62
+0{,}10\times75+0{,}10\times25+0{,}05\times75
\approx61{,}72
$$

Bậc theo điểm là 5 (`AVERAGE_PLUS`). Với `Band(K) = 5`, `Ref_R = 4` và `Ref_P = 5`, ta có `G1 = min(5, 4, 5) + 1 = 5`. Thời gian chơi trên một năm nên `G2 = 7`; kết quả cuối là `L = min(5, 5, 7) = 5`. Nếu giữ nguyên các câu trả lời còn lại nhưng khai chỉ chơi dưới sáu tháng, `Y = 0`, `X = 20` và `S ≈ 55,42`; bậc theo điểm là 4 nhưng `G2 = 3`, nên bậc cuối bị giới hạn ở `AVERAGE_MINUS`.

**Lưu phiên bản và liên hệ với điểm phong độ**

Bộ câu hỏi, điểm đáp án, trọng số, mức trừ và các quy tắc giới hạn thuộc định nghĩa phiên bản trong `skill_survey_versions`. Kết quả người chơi trong `player_skill_surveys` gắn với phiên bản đã trả lời; định nghĩa sau công bố được giữ bất biến để tái lập kết quả cũ. Các tham số khảo sát hiện chưa được chỉnh qua trang cấu hình hệ thống của admin; thay đổi cần phát hành phiên bản khảo sát mới.

Bậc khảo sát ban đầu có trạng thái tạm thời. Khi khởi tạo điểm phong độ cho quá trình tính kết quả giải, hệ thống kẹp điểm khảo sát vào dải điểm của bậc đã gán; trường hợp không có khảo sát sử dụng trung điểm dải. Sau đó áp dụng thuật toán cập nhật phong độ tại mục 4.4.5. Các ký hiệu K, R, S trong mục khảo sát chỉ có ý nghĩa cục bộ, khác với hệ số K, điểm phong độ R và kết quả trận S trong công thức giải đấu.

### 4.4.7. Thiết kế luồng đánh giá sau trận giao lưu

Hình 4.10 mô tả luồng gửi đánh giá dùng chung cho trang trận cũ và trang quản lý kèo mới. Trạng thái tại máy chủ quyết định quyền gửi; thời điểm trên đồng hồ trình duyệt không thay thế điều kiện trận đã hoàn tất.

```mermaid
sequenceDiagram
    actor P as Người chơi
    participant UI as Trang trận hoặc kèo và RatingModal
    participant API as RatingController
    participant S as RatingService
    participant DB as PostgreSQL
    P->>UI: Mở đánh giá sau buổi chơi
    UI->>API: GET danh sách chưa đánh giá
    API->>S: getPendingPlayers
    S->>DB: Kiểm trận hoàn tất, loại trận và người tham gia
    S-->>UI: Người chưa đánh giá và đánh giá đã gửi
    P->>UI: Chọn 1–3 người, nhập hai điểm và nhận xét
    UI->>API: POST đánh giá, cookie phiên và CSRF
    API->>S: createRatings với dữ liệu đã kiểm tra
    S->>DB: Bắt đầu giao dịch, kiểm quyền và khóa theo thứ tự
    S->>DB: INSERT, bỏ qua bộ khóa đã tồn tại
    S->>DB: Ghi thông báo cho bản ghi mới và xác nhận giao dịch
    Note over S,DB: Điều chỉnh trình độ từ rating đang tắt
    S-->>UI: Đánh giá mới và các người đã được đánh giá trước
    UI->>API: Tải lại danh sách và lịch sử khi cần
```

**Hình 4.10. Sơ đồ tuần tự gửi đánh giá sau trận giao lưu**

Khóa duy nhất `(rater_id, rated_player_id, match_id)` bảo vệ cả gửi lại lẫn yêu cầu đồng thời. Hai khóa ngoại ghép với thành viên trận ngăn người gửi hoặc nhận không thuộc trận; trigger không cho sửa/xóa bản ghi. Máy chủ từ chối trận chưa hoàn tất, tự đánh giá và trận giải đấu; chỉ mục và giao dịch bảo vệ dữ liệu ngay cả khi bỏ qua giao diện. API tổng hợp yêu cầu phiên đăng nhập của Player hoặc Admin. Khi Player khác xem hồ sơ đủ điều kiện, điểm trung bình và phân bố chỉ hiển thị từ 3 đánh giá; chủ hồ sơ và Admin không bị ngưỡng này che điểm. Khách và Court Owner không có quyền truy cập endpoint tổng hợp.

## 4.5. Sơ đồ triển khai

Hình 4.11 mô tả kiến trúc triển khai trên máy chủ iNET và đường phát hành qua GitHub Actions. Trình duyệt truy cập cùng tên miền cho giao diện, API và WebSocket. Nginx phục vụ frontend tĩnh và chuyển tiếp yêu cầu tới backend; systemd quản lý tiến trình Node.js; PostgreSQL 16 chạy bằng Docker Compose.

```mermaid
flowchart TB
    CLIENT[Trình duyệt người dùng]
    subgraph CI[GitHub Actions]
        SEC[Security: Gitleaks và dependency audit]
        BUILD[Lint, kiểu dữ liệu, migration và build]
        TEST[Backend test - 4 shard]
        COV[Gộp kết quả và kiểm ngưỡng coverage]
        ART[Gói release và SHA-256 tạo trong lint-and-build]
        IMG[Đóng gói ảnh Docker]
        SEND[Deploy: chờ đủ điều kiện, kiểm checksum và truyền SSH]
        BUILD --> ART
        BUILD --> TEST
        TEST --> COV
        SEC --> IMG
        BUILD --> IMG
        COV --> IMG
        SEC --> SEND
        BUILD --> SEND
        COV --> SEND
        ART --> SEND
        IMG --> SEND
    end
    subgraph VPS[Cloud Server iNET - Debian 12]
        NG[Nginx - HTTPS và reverse proxy]
        FRONT[Frontend dist của bản phát hành hiện tại]
        APP[Node.js 22 - Express và WebSocket - systemd]
        PG[(PostgreSQL 16 - Docker Compose - loopback)]
        DATA[Media và dữ liệu lưu bền]
        REL[deploy.sh - sao lưu, migration, đổi release, khởi động]
        PROBE[Health và readiness]
        NG --> FRONT
        NG -->|API và WebSocket| APP
        APP --> PG
        APP --> DATA
        APP --> PROBE
        REL --> APP
        REL --> FRONT
        REL --> PG
    end
    CLIENT -->|HTTPS - smashpro.cloud| NG
    SEND -->|SSH - gói release theo commit| REL
    SEP[SePay] -->|Webhook| NG
    APP -->|Gửi email| RES[Resend]
    SEC --> ALERT[Cảnh báo Discord]
    BUILD --> ALERT
    COV --> ALERT
    IMG --> ALERT
    SEND --> ALERT
```

**Hình 4.11. Sơ đồ triển khai và phát hành SmashPro**

Job triển khai chỉ chạy từ nhánh `main` khi push hoặc kích hoạt thủ công và các điều kiện kiểm định đã thành công. Gói phát hành và checksum SHA-256 được tạo trong job `lint-and-build`, trước khi kiểm thử backend và coverage hoàn tất. Job deploy chờ security, lint/build, coverage và đóng gói Docker thành công rồi mới tải artifact, kiểm tra SHA-256, chuyển qua SSH và thực thi script phía máy chủ. Playwright chạy trong workflow hằng đêm riêng, không nằm trong tập điều kiện này. Job đóng gói ảnh Docker là một chặng của pipeline; đường triển khai hiện tại sử dụng gói release và tiến trình systemd.

Script triển khai khóa lượt phát hành, chuẩn bị thư mục theo phiên bản, liên kết dữ liệu dùng chung, dừng ứng dụng, sao lưu và chạy migration trước khi chuyển bản hiện hành. Sau khởi động, readiness kiểm tra ứng dụng và kết nối cơ sở dữ liệu. Khôi phục mã ứng dụng phải xét tính tương thích với schema; đổi lại release không tự đảo migration.

Media, cấu hình bí mật và bản sao lưu được tách khỏi thư mục phát hành. Health check được chuyển thẳng tới backend để tránh trả nhầm trang giao diện khi dịch vụ lỗi. Cảnh báo pipeline được gửi qua Discord; log và kiểm tra sức khỏe hỗ trợ chẩn đoán sau phát hành.

## 4.6. Quyết định thiết kế và đánh đổi

Bảng 4.5 trình bày quyết định thiết kế, phương án thay thế và chi phí vận hành hoặc bảo trì đi kèm.

**Bảng 4.5. Các quyết định thiết kế chính**

| Quyết định | Phương án đối chiếu | Lý do lựa chọn | Đánh đổi chấp nhận |
| --- | --- | --- | --- |
| Backend đơn thể phân lớp | Microservices | Các nghiệp vụ lịch, thành viên và tiền cần giao dịch nhất quán; phù hợp quy mô nhóm và môi trường triển khai. | Các phân hệ dùng chung tiến trình và chu kỳ phát hành. |
| PostgreSQL và ràng buộc loại trừ | Chỉ kiểm tra lịch trống tại service | Bảo vệ lịch ngay tại cơ sở dữ liệu khi có thao tác đồng thời. | Phụ thuộc cơ chế khoảng và GiST; phải xử lý giữ chỗ hết hạn đúng trạng thái. |
| Giao dịch và khóa có thứ tự | Chỉ đọc rồi cập nhật rời rạc | Ngăn cập nhật mất dữ liệu, lệch số chỗ hoặc số dư. | Có thể phải chờ khóa hoặc thử lại khi tập dữ liệu thay đổi. |
| Phiên lưu máy chủ | Token tự chứa | Thu hồi phiên, kiểm tra trạng thái tài khoản và quyền theo dữ liệu hiện tại. | Mỗi yêu cầu xác thực cần truy cập dữ liệu phiên; dùng cookie cần bảo vệ CSRF. |
| Ví và sổ giao dịch có khóa lũy đẳng | Ghi trực tiếp số dư hoặc thu lại theo mỗi lần nhận yêu cầu | Đối soát tiền và ngăn tác động lặp. | Tăng số bảng và yêu cầu quản lý trạng thái tài chính. |
| Tách chốt kèo khỏi thanh toán | Thu tiền khi chốt danh sách | Bảo đảm người chơi xác nhận trả phần phí của mình; giữ suất khi thanh toán lỗi. | Cần theo dõi riêng thành viên, nghĩa vụ phí, khoản thu, hoàn và nhận tiền. |
| WebSocket kết hợp REST/polling | Chỉ dùng polling | Tin nhắn và giải nhận cập nhật trực tiếp, vẫn có đường tải lịch sử và đồng bộ bù. | Phải quản lý kết nối, quyền theo dõi và mất kết nối. |
| Media trên hệ thống tệp với API kiểm quyền | Lưu trữ đối tượng bên ngoài | Giảm số dịch vụ phụ thuộc và gắn quyền tải với tài nguyên nghiệp vụ. | Cần quản lý dung lượng, sao lưu và khả năng phục hồi cùng cơ sở dữ liệu. |
| Sinh nhánh có hạt và xếp lịch tham lam | Bốc thăm không tái lập, xếp tay hoàn toàn | Tái lập và kiểm thử được; tự động đáp ứng các ràng buộc thời gian và sân. | Lịch tham lam không bảo đảm tối ưu toàn cục; sửa tay có thể tạo cảnh báo xung đột. |
| Tác vụ nền trong backend | Hệ thống hàng đợi riêng | Tận dụng trạng thái bền vững, giảm thành phần vận hành. | Khi backend dừng, xử lý định kỳ tạm ngừng và phải quét bù khi hoạt động lại. |

Các đánh đổi chủ yếu nằm ở việc giữ hệ thống vận hành gọn trong khi tăng trách nhiệm quản lý giao dịch, dữ liệu lưu bền và phục hồi sau lỗi.

## 4.7. Đối chiếu thiết kế với mã nguồn

Thiết kế được đối chiếu lại với cấu trúc và luồng xử lý tại phiên bản `2db39a2e` ngày 16/12/2026. Giao diện đánh giá sau trận đã có trong phiên bản tích hợp này; lượt CI số 50 hoàn tất kiểm định và triển khai production. Bảng 4.6 liên kết từng nhóm sơ đồ với vị trí triển khai; Bảng 4.7 trình bày năm điểm kiểm tra cụ thể về dữ liệu, giao dịch và vòng đời nghiệp vụ.

**Bảng 4.6. Ánh xạ sơ đồ với mã nguồn**

| Sơ đồ | Vị trí triển khai | Nội dung đối chiếu |
| --- | --- | --- |
| Ngữ cảnh — Hình 4.1 | `backend/src/app.ts`; `backend/src/services/payments/WalletTopUpService.ts`; `backend/src/jobs/email-outbox.job.ts` | Nhóm API theo tác nhân, tích hợp SePay và gửi email. |
| Thành phần — Hình 4.2 | `frontend/src/app/router.tsx`; `frontend/src/app/providers.tsx`; `backend/src/routes/`, `controllers/`, `services/`, `repositories/`, `contracts/`; `backend/src/index.ts` | Router, providers, phân lớp, tác vụ nền và WebSocket gắn với máy chủ HTTP. |
| ERD booking/ví — Hình 4.3 | `backend/src/db/schema/bookings.ts`, `facilities.ts`, `wallet.ts`; `backend/src/db/migrations/0003_careless_karma.sql` | Khóa, quan hệ, số dư, ledger và khoảng chống chồng lấn. |
| ERD kèo/phí — Hình 4.4 | `backend/src/db/schema/matchmaking.ts`, `matchmaking-fees.ts` | Bài tuyển, thành viên, buổi chơi, bảng phí, thao tác tiền và lịch sử booking liên kết. |
| ERD giải — Hình 4.5 | `backend/src/db/schema/tournaments.ts` | Đăng ký đơn/đôi, trận nguồn, trận kế tiếp, nhãn sân và điểm thành tích. |
| Tuần tự booking — Hình 4.6 | `backend/src/services/booking/booking.service.ts`; `backend/src/services/payments/payment.service.ts`, `WalletService.ts` | Tạo giữ chỗ, thanh toán ví và xác nhận trong giao dịch. |
| Tuần tự webhook — Hình 4.7 | `backend/src/app.ts`; `backend/src/services/payments/WalletTopUpService.ts` | Tiếp nhận raw body, xác thực, đối chiếu và cộng ví chống lặp. |
| Tuần tự kèo — Hình 4.8 | `backend/src/services/matchmaking/RecruitmentLifecycleService.ts`, `RecruitmentFeeService.ts` | Chốt không thu tiền; thành viên xác nhận trả phần phí của mình. |
| Tuần tự giải — Hình 4.9 | `backend/src/services/tournaments/TournamentService.ts`, `TournamentFeeService.ts`, `TournamentRankingService.ts`, `SkillRatingService.ts` | Điều kiện hoàn tất, lệ phí, thành tích và tính lại phong độ. |
| Đánh giá — Hình 4.4 và 4.10 | `frontend/src/features/ratings/components/RatingModal.tsx`, `features/ratings/pages/RatingsGivenPage.tsx`, `features/matchmaking/components/match-detail/MatchActions.tsx`, `features/matchmaking/components/ModernRecruitmentActions.tsx`; `backend/src/services/ratings/RatingService.ts`, `repositories/ratings/RatingRepository.ts`, `db/schema/ratings.ts`, `db/migrations/0008_ratings_two_dimensions.sql` | Hai chiều điểm, quyền cùng trận, chống trùng và lịch sử bất biến; trang kèo mới dùng lại modal/API. |
| Triển khai — Hình 4.11 | `.github/workflows/ci.yml`; `scripts/server/deploy.sh`, `nginx-smashpro.conf`, `rollback.sh`; `docker-compose.yml` | Quan hệ job, artifact, SSH, chuyển release, reverse proxy và PostgreSQL. |

Ánh xạ theo nhóm sơ đồ cho phép kiểm tra đường đi từ thiết kế đến triển khai; kết quả vẫn phụ thuộc phiên bản mã nguồn đã nêu, không suy rộng sang mọi bản phát hành.

Bảng 4.7 kiểm tra năm điểm cụ thể về ràng buộc dữ liệu, thanh toán, kèo, giải và phát hành.

**Bảng 4.7. Đối chiếu năm điểm thiết kế với xử lý hiện tại**

| Điểm kiểm tra | Thiết kế | Kết quả đối chiếu mã nguồn |
| --- | --- | --- |
| 1. Chống trùng sân | Hình 4.3, mục 4.3.4 | Migration tạo `booking_range` với biên `[)` và `ex_bookings_court_no_overlap` cho ba trạng thái còn hiệu lực; đường tạo booking khóa sân/ngày và xử lý lượt giữ quá hạn. |
| 2. Thanh toán booking | Hình 4.6 | `createWalletBookingPayment` khóa người và booking, kiểm hạn, gọi trừ ví, ghi payment rồi xác nhận booking trong cùng giao dịch; có nhánh trả kết quả thanh toán đã thành công. |
| 3. Chốt và trả phí kèo | Hình 4.8 | `close` ghi danh sách, phiên chốt, buổi chơi và thông báo; `RecruitmentFeeService` yêu cầu người trả ví là chủ phần phí và kiểm số còn phải trả trước khi trừ. |
| 4. Giải và lịch thi đấu | Hình 4.5, mục 4.4.5 | `tournament_matches` có `next_match_id`, vị trí chuyển vòng và `court_label`; bộ sinh nhánh xử lý BYE, bộ xếp lịch nhận số sân ảo và thời gian nghỉ, không tạo booking để lập lịch giải. |
| 5. Phát hành | Hình 4.11 | Job deploy tải gói đã kiểm định, kiểm checksum, truyền qua SSH và gọi script theo SHA; script sao lưu, migration, đổi release, khởi động bằng systemd và kiểm tra sau triển khai. |

Năm nhóm sơ đồ gồm ngữ cảnh, thành phần, ERD, tuần tự và triển khai mô tả các góc nhìn bổ sung của cùng hệ thống. Các sơ đồ sử dụng chung tên đối tượng và ranh giới xử lý để kết nối yêu cầu ở Chương 3 với xây dựng, kiểm thử và vận hành ở các chương tiếp theo.
