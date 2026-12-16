# CHƯƠNG 6. KIỂM THỬ PHẦN MỀM

Chương này trình bày kế hoạch kiểm thử, chiến lược phân tầng, ma trận truy vết yêu cầu, kết quả thực thi tự động và quy trình quản lý lỗi (defect) của nền tảng SmashPro. Mục tiêu của hoạt động kiểm thử là xác minh tính đúng đắn của các luồng nghiệp vụ cốt lõi, bảo đảm toàn vẹn dữ liệu trong các thao tác đồng thời và duy trì độ ổn định của hệ thống trước mỗi lần phát hành.

---

## 6.1. KẾ HOẠCH KIỂM THỬ

Hoạt động kiểm thử được hoạch định ngay từ giai đoạn phân tích thiết kế nhằm xây dựng bộ kiểm chứng lặp lại được, cô lập với dữ liệu vận hành và bao phủ cả các luồng hợp lệ lẫn các tình huống lỗi [19]. Kế hoạch kiểm thử chi tiết được lưu trữ tại Phụ lục F.

### 6.1.1. Mục tiêu và nguyên tắc thực hiện

Nhóm thực hiện áp dụng bốn nguyên tắc kỹ thuật xuyên suốt quá trình kiểm thử:

1. **Cô lập môi trường dữ liệu và dịch vụ ngoài:** Mọi bài kiểm thử có thao tác ghi hoặc xóa chỉ thực thi trên cơ sở dữ liệu kiểm thử riêng (`badminton_test`, cổng `5433`) được cấu hình trong `backend/vitest.config.ts`. Luồng thanh toán sử dụng cổng giả lập (`PAYMENT_PROVIDER=MOCK`), tệp phương tiện riêng tư được lưu tại thư mục tạm của hệ điều hành, không tác động tới cơ sở dữ liệu phát triển hay môi trường triển khai thực tế.
2. **Kiểm chứng trực tiếp trên PostgreSQL thật:** Các bài kiểm thử tầng tích hợp và API chạy trực tiếp trên PostgreSQL 16 thay vì cơ sở dữ liệu giả lập trong bộ nhớ, nhằm kiểm tra chính xác ràng buộc loại trừ chống đặt trùng khung giờ, khóa giao dịch đồng thời và bất biến số dư ví điện tử [17].
3. **Giữ nguyên tiêu chuẩn kiểm định:** Không lược bỏ điều kiện khẳng định (assertion), không bỏ qua ca kiểm thử lỗi và không hạ cấp kiểm tra phân quyền để làm vượt qua quy trình kiểm định tự động.
4. **Phân tách rõ số ca kiểm thử và số tệp mã kiểm thử:** Tỷ lệ tự động hóa được thống kê dựa trên danh mục ca kiểm thử nghiệp vụ thống nhất, không dùng số lượng tệp kiểm thử thay cho số lượng ca kiểm thử.

### 6.1.2. Phạm vi, môi trường và tiêu chí vào/ra

- **Phạm vi chức năng:** Bao phủ các phân hệ cốt lõi gồm Xác thực và phân quyền (Người chơi – Player, Chủ sân – Court Owner, Quản trị viên – Admin), Hồ sơ người chơi và khảo sát trình độ, Bảng tin cộng đồng, Ghép kèo (Matchmaking), Đặt sân thời gian thực (Booking), Thanh toán và ví điện tử (bao gồm Chia tiền sân – Split Bill theo cơ chế người chơi chủ động thanh toán phần của mình), Quản lý cơ sở sân của Chủ sân, Giải đấu (Tournaments), Nhắn tin thời gian thực (Messaging), Đánh giá sau trận giao lưu (kỹ năng, thái độ, lịch sử và tổng hợp theo quyền; không áp dụng cho trận giải đấu và chỉ mang tính tham khảo), Thông báo và Quản trị hệ thống.
- **Phạm vi phi chức năng:** Tập trung kiểm chứng kiểm soát phiên và phân quyền truy cập, chống giả mạo yêu cầu liên trang (CSRF), giới hạn tần suất yêu cầu (rate limit), xử lý tranh chấp đặt sân đồng thời, độ trễ truyền tin WebSocket và hiệu năng cơ sở của các API tra cứu sân [13], [14], [17].
- **Môi trường thực thi:**
  - *Môi trường cục bộ:* Node.js 22, PostgreSQL 16 (Docker, cổng `5433`), Vitest `5.1.2`, Supertest `7.3.0` và Playwright `1.63.0` với các cấu hình chạy phân hoạch theo nhóm chức năng.
  - *Môi trường tích hợp liên tục (GitHub Actions):* Luồng chính `.github/workflows/ci.yml` thực thi kiểm định bảo mật, phân tích tĩnh, biên dịch, 4 nhánh (shard) kiểm thử backend song song trên PostgreSQL 16 (bao gồm Unit, Integration, API và phi chức năng) cùng cổng kiểm tra độ phủ; luồng kiểm thử trình duyệt `.github/workflows/e2e-nightly.yml` được tách riêng và tạm tắt lịch chạy tự động trên CI, chuyển sang chạy cục bộ theo từng nhóm cấu hình Playwright để tránh sai lệch môi trường trình duyệt và giữ thời gian pipeline phát hành dưới 15 phút.
- **Tiêu chí bắt đầu và kết thúc:** Quá trình kiểm thử tự động bắt đầu sau khi mã nguồn vượt qua bước biên dịch TypeScript, kiểm tra quy ước mã nguồn và khởi tạo lược đồ cơ sở dữ liệu sạch. Một phiên bản được chấp nhận khi đạt các mục tiêu chất lượng: độ phủ dòng lệnh các mô-đun cốt lõi đạt tối thiểu `70%`, tỷ lệ ca kiểm thử tự động hóa đạt tối thiểu `70%`, `100%` bài kiểm thử trên lượt chạy CI cuối đạt kết quả pass và không còn lỗi mức Blocker hoặc Critical mở. Về kiểm thử chấp nhận người dùng (UAT), bộ 14 kịch bản nghiệm thu đã được biên soạn sẵn nhưng chưa tổ chức ký xác nhận chính thức với đại diện người dùng ngoài.

---

## 6.2. CÁC TẦNG KIỂM THỬ

Hệ thống SmashPro triển khai chiến lược kiểm thử gồm bốn tầng bổ trợ nhau: kiểm thử đơn vị (Unit), kiểm thử tích hợp và API (Integration/API), kiểm thử hệ thống (System gồm E2E/UI và phi chức năng) và kiểm thử chấp nhận (Acceptance) [11], [18].

### 6.2.1. Tổ chức mã nguồn kiểm thử

Toàn bộ kho mã nguồn duy trì **236 tệp kiểm thử tự động**, gồm **148 tệp** ở backend (`20` tệp Unit thuần không sử dụng cơ sở dữ liệu được quản lý tại `backend/src/__tests__/unit-suite-paths.ts` và `128` tệp Integration/API/phi chức năng) cùng **88 tệp** đặc tả Playwright tại `frontend/e2e/`. Cấu trúc thư mục kiểm thử tiêu biểu được minh họa dưới đây:

```text
badminton-platform/
├── backend/src/
│   ├── __tests__/
│   │   ├── unit-suite-paths.ts        # 20 bộ Unit thuần
│   │   ├── auth-endpoints.test.ts     # Xác thực, RBAC, CSRF
│   │   ├── booking-write.test.ts      # Đặt sân, hủy, hoàn tiền
│   │   ├── booking-lock-order.test.ts # Đặt sân đồng thời
│   │   ├── matchmaking-*.test.ts      # Ghép kèo, chống trùng
│   │   ├── wallet-ledger.test.ts      # Sổ cái ví, idempotency
│   │   ├── ratings.test.ts            # Đánh giá sau trận
│   │   ├── bracketGenerator.test.ts   # Sinh nhánh đấu, BYE
│   │   ├── scheduleGenerator.test.ts  # Xếp lịch thi đấu
│   │   ├── vnpay-signature.test.ts    # Chữ ký thanh toán
│   │   ├── skill-survey-engine.test.ts# Tính điểm trình độ
│   │   └── performance-baseline.test.ts # Hiệu năng cơ sở
│   └── services/tournaments/          # Unit test xếp hạng giải
└── frontend/e2e/
    ├── sign-in.spec.ts                # Đăng nhập, phiên
    ├── booking-flow.spec.ts           # Luồng đặt sân
    ├── booking-match-e2e.spec.ts      # Đặt sân & chia tiền kèo
    ├── ratings-ui.spec.ts             # Giao diện đánh giá
    ├── admin-finance.spec.ts          # Quản trị tài chính
    └── *-ui.spec.ts                   # Giao diện & responsive
```

Trong đó, nhóm kiểm thử kỹ thuật trọng tâm tập trung vào bốn bài toán có rủi ro cao nhất của hệ thống:
- **Thuật toán thuần túy (Unit):** Kiểm chứng độc lập các bộ xử lý không phụ thuộc cơ sở dữ liệu như sinh nhánh giải đấu (`bracketGenerator.test.ts`), xếp lịch thi đấu (`scheduleGenerator.test.ts`), tính điểm khảo sát trình độ (`skill-survey-engine.test.ts`) và xác thực chữ ký thanh toán (`vnpay-signature.test.ts`).
- **Toàn vẹn giao dịch và đồng thời (Integration/API):** Kiểm chứng các kịch bản hai người chơi đặt cùng một khung giờ song song (`booking-lock-order.test.ts`), đối soát sổ cái ví nguyên tử và chống lặp yêu cầu bằng khóa idempotency (`wallet-ledger.test.ts`).
- **Bảo mật truy cập:** Kiểm tra chặt chẽ cơ chế phiên máy chủ, từ chối nâng quyền qua payload đăng ký, kiểm soát CSRF và phân quyền giữa ba vai trò hệ thống (`auth-endpoints.test.ts`, `auth-middleware.test.ts`).
- **Tương tác đầu–cuối trên trình duyệt (E2E/UI):** Phân hoạch bộ Playwright thành bốn cấu hình chạy nối tiếp (kiểm thử giao diện giả lập, các luồng cốt lõi chạy với backend và cơ sở dữ liệu thật, nhóm đặc tả mở rộng và luồng giải đấu trực tiếp) nhằm cân bằng tốc độ kiểm định và độ tin cậy trên dữ liệu thật [11].

### 6.2.2. Tổng hợp các tầng kiểm thử

Trên danh mục **154 ca kiểm thử nghiệp vụ chính thức**, phân bổ theo từng tầng kiểm thử được tổng hợp tại Bảng 6.1.

**Bảng 6.1. Các tầng kiểm thử đã triển khai của hệ thống SmashPro**

| Tầng kiểm thử | Công cụ và hạ tầng | Số ca kiểm thử | Tự động hóa | Quy mô mã kiểm thử |
| --- | --- | ---: | --- | --- |
| Unit (thuần, không CSDL) | Vitest `5.1.2` | 5 | 5/5 (100,00%) | 20 tệp (232 ca thực thi độc lập) |
| Integration / API (kèm bảo mật và đồng thời) | Vitest `5.1.2`, Supertest `7.3.0`, PostgreSQL 16 | 132 | 121/132 (91,67%) | 128 tệp backend |
| System (E2E/UI và phi chức năng) | Playwright `1.63.0`, kịch bản đo hiệu năng và WebSocket | 16 | 9/16 (56,25%) | 88 tệp Playwright và kịch bản hiệu năng |
| Acceptance (UAT thủ công) | Bộ 14 kịch bản nghiệm thu | 1 | 0/1 (0,00% — thủ công) | Kịch bản kiểm thử thủ công |
| **Tổng cộng (phạm vi chính)** | **4 tầng kiểm thử** | **154** | **135/154 (87,66%)** | **236 tệp kiểm thử tự động** |

Số liệu tại Bảng 6.1 cho thấy tỷ lệ tự động hóa đạt **87,66%** (135/154 ca), vượt mục tiêu `70%` đề ra. Các ca còn lại gồm 12 ca đã có mã kiểm thử nhưng mới xác minh một phần điều kiện kỳ vọng, 6 ca đang ở kế hoạch bổ sung tách riêng và 1 cổng nghiệm thu thủ công. Trọng tâm tự động hóa nằm ở tầng Integration/API (132 ca) do đặc thù nghiệp vụ của SmashPro đặt yêu cầu cao về tính nhất quán giao dịch trên PostgreSQL.

---

## 6.3. TRUY VẾT TEST CASE VỚI ACCEPTANCE CRITERIA

Để bảo đảm các yêu cầu chức năng và phi chức năng của hệ thống đều được kiểm chứng đầy đủ, nhóm thực hiện lập ma trận truy vết liên kết trực tiếp từng tiêu chí chấp nhận (Acceptance Criteria – AC) với ca kiểm thử và tệp mã nguồn tương ứng [19]. Toàn bộ ma trận chi tiết được lưu tại Phụ lục F.

### 6.3.1. Độ phủ tiêu chí chấp nhận và tỷ trọng ca âm, ca biên

- **Độ phủ truy vết:** Trong tổng số **184 tiêu chí chấp nhận** của hệ thống, có **181 / 184 AC (98,37%)** đã được ánh xạ trực tiếp tới ca kiểm thử tương ứng. Ba tiêu chí còn lại thuộc nhóm điều kiện xác minh tổng thể ở mức hệ thống (áp dụng sạch toàn bộ migration, độ phủ mã lỗi toàn cục và kiểm tra kỹ thuật tổng hợp), đã được kiểm chứng thông qua các bước tự động trên pipeline CI thay vì tách thành ca nghiệp vụ riêng lẻ.
- **Tỷ trọng ca âm và ca biên:** Trên toàn bộ **163 ca kiểm thử** đã thiết kế, có **48 ca dương (29,45%)**, **71 ca âm (43,56%)** và **44 ca biên (26,99%)**. Tổng tỷ trọng ca âm và ca biên chiếm **70,55%**, tập trung kiểm chứng các tình huống từ chối truy cập trái phép, sai định dạng dữ liệu, vượt quyền vai trò, đặt trùng khung giờ, số dư bằng 0, chữ ký webhook không hợp lệ và các giới hạn về số lượng người chơi/đội tham gia giải đấu.

### 6.3.2. Ma trận truy vết tiêu biểu

Bảng 6.2 trích dẫn một số liên kết truy vết tiêu biểu đại diện cho các phân hệ chính của hệ thống SmashPro.

**Bảng 6.2. Trích ma trận truy vết tiêu biểu giữa yêu cầu, Acceptance Criteria và ca kiểm thử**

| Phân hệ / Yêu cầu | Mã AC | Mã ca kiểm thử | Loại ca | Tệp kiểm thử tự động |
| --- | --- | --- | --- | --- |
| Xác thực — Đăng ký qua OTP không tự đăng nhập | `AC-SRC-087`, `AUTH-AC-01` | `TC-AUTH-01` | Ca dương (API) | `backend/src/__tests__/auth-endpoints.test.ts` |
| Xác thực — Chặn nâng quyền qua payload đăng ký | `AC-SRC-091`, `AUTH-AC-02` | `TC-AUTH-05` | Ca âm (Bảo mật) | `backend/src/__tests__/auth-endpoints.test.ts` |
| Xác thực — Đăng nhập, duy trì phiên và đăng xuất | `AC-SRC-096`, `AC-SRC-107` | `TC-AUTH-06` | Ca dương (E2E) | `frontend/e2e/sign-in.spec.ts` |
| Ghép kèo — Xin tham gia ngoài khoảng trình độ | `MM-AC-01` | `TC-MM-01` | Ca biên (API) | `backend/src/__tests__/matchmaking-applications.test.ts` |
| Đặt sân — Tạo giữ chỗ kèm giá chụp và hạn giữ | `AC-SRC-035` | `TC-BK-01` | Ca dương (API) | `backend/src/__tests__/booking-write.test.ts` |
| Đặt sân — Hai người chơi đặt cùng slot đồng thời | `AC-SRC-036` | `TC-BK-02` | Ca biên (Đồng thời) | `backend/src/__tests__/booking-lock-order.test.ts` |
| Ví điện tử — Ghi có/ghi nợ nguyên tử, chống âm số dư | `WAL-AC-01` | `TC-WAL-01` | Ca biên (API) | `backend/src/__tests__/wallet-ledger.test.ts` |
| Giải đấu — Tạo giải đúng quyền và khóa theo trạng thái | `TRN-AC-01` | `TC-TRN-01` | Ca âm (API) | `backend/src/__tests__/tournament-core.test.ts` |
| Đánh giá — Gửi, chống trùng và kiểm tra cùng trận | `AC-C3-38`, `AC-SRC-064`, `AC-SRC-066`–`AC-SRC-070` | `TC-RT-01`–`TC-RT-04` | Ca dương/âm/biên (API) | `backend/src/__tests__/ratings.test.ts` |
| Đánh giá — Danh sách, lịch sử, quyền hiển thị và giao diện kèo | `AC-C3-39`, `AC-C3-40`, `AC-SRC-072`–`AC-SRC-079` | `TC-RT-05`, `TC-RT-06` | Ca quyền/biên (API, UI) | `backend/src/__tests__/ratings.test.ts`; `frontend/e2e/ratings-ui.spec.ts` |
| Quản trị — Khóa tài khoản, chặn tác động Admin khác | `AC-SRC-033`, `AC-SRC-111` | `TC-ADM-02` | Ca âm (API) | `backend/src/__tests__/admin-users.test.ts` |

Ma trận truy vết tại Bảng 6.2 giúp nhóm nhanh chóng xác định chính xác tập bài kiểm thử cần chạy lại mỗi khi có thay đổi nghiệp vụ, bảo đảm mọi yêu cầu chức năng và phi chức năng của hệ thống đều có kiểm chứng tương ứng.

---

## 6.4. KẾT QUẢ KIỂM THỬ

Phần này tổng hợp kết quả thực thi kiểm thử trên pipeline CI, kết quả đo độ phủ mã nguồn trên các mô-đun cốt lõi và kết quả các bộ kiểm thử bổ trợ.

### 6.4.1. Tổng hợp kết quả so với mục tiêu chất lượng

Bảng 6.3 đối chiếu các chỉ số chất lượng kiểm thử thực đo của hệ thống SmashPro so với mục tiêu nhóm đã đặt ra.

**Bảng 6.3. Kết quả kiểm thử tổng hợp so với mục tiêu đề ra**

| Chỉ số | Mục tiêu | Kết quả thực đo | Mốc ghi nhận |
| --- | --- | --- | --- |
| Độ phủ dòng lệnh của các mô-đun cốt lõi | ≥ 70% | **88,90%** | 5.663 / 6.370 dòng trên 116 tệp nguồn (độ phủ nhánh 74,24%) |
| Tỷ lệ ca kiểm thử được tự động hóa | ≥ 70% | **87,66%** | 135 / 154 ca kiểm thử thuộc phạm vi chính |
| Tỷ lệ bài kiểm thử đạt (pass) ở lượt CI cuối | 100% | **100%** | CI Run #50 ngày `16/12/2026`, nhánh `main` (commit `2db39a2`), tổng thời gian 12 phút 41 giây |
| Số lỗi mức Critical / Blocker còn tồn | 0 | **0** | 0 lỗi Blocker/Critical mở tại mốc chốt phiên bản |

Toàn bộ các chỉ số chính tại Bảng 6.3 đều đạt và vượt mục tiêu. Về phạm vi thực thi tự động trên GitHub Actions, luồng chính `.github/workflows/ci.yml` chạy trọn vẹn chặng quét bảo mật, phân tích tĩnh, biên dịch, **4 nhánh kiểm thử backend** trên PostgreSQL 16 (bao gồm Unit, Integration, API và phi chức năng) và cổng kiểm tra độ phủ `coverage-gate`. Bộ kiểm thử giao diện Playwright được tách khỏi pipeline phát hành chính (tạm tắt lịch chạy đêm tự động trên `.github/workflows/e2e-nightly.yml`) và thực thi cục bộ theo từng cấu hình phân hoạch khi kiểm tra tính năng nhằm tránh nhiễu do giới hạn tài nguyên runner trình duyệt, đồng thời giữ thời gian phản hồi của pipeline phát hành chính ở mức dưới 15 phút.

### 6.4.2. Độ phủ mã nguồn theo mô-đun cốt lõi

Phép đo độ phủ sử dụng bộ thu thập `@vitest/coverage-v8` (`5.1.2`) cấu hình cố định tại `backend/vitest.config.ts`, bao phủ toàn bộ các lớp `services`, `repositories`, `controllers`, `routes`, `validation` của năm nhóm mô-đun cốt lõi cùng các middleware bảo mật (`auth`, `csrf`, `rate-limit`). Trên CI, kịch bản `backend/scripts/merge-coverage.mjs` hợp nhất dữ liệu độ phủ từ 4 nhánh chạy song song và áp dụng cổng chặn tự động `--min-lines 70`: nếu độ phủ dòng giảm xuống dưới `70%`, quá trình đóng gói phát hành sẽ tự động dừng lại. Kết quả độ phủ chi tiết được trình bày tại Bảng 6.4.

**Bảng 6.4. Độ phủ mã nguồn chi tiết theo từng nhóm mô-đun cốt lõi**

| Mô-đun cốt lõi | Số tệp nguồn | Dòng đã phủ / Tổng dòng | Độ phủ dòng (%) | Nhánh đã phủ / Tổng nhánh | Độ phủ nhánh (%) | Đánh giá |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| Tournaments (Giải đấu, nhánh, lịch, điểm) | 28 | 1.664 / 1.703 | 97,71% | 1.166 / 1.428 | 81,65% | Vượt mục tiêu |
| Booking (Đặt sân và giữ chỗ) | 12 | 667 / 722 | 92,38% | 409 / 519 | 78,81% | Vượt mục tiêu |
| Matchmaking & Match (Ghép kèo và trận đấu) | 29 | 1.657 / 1.879 | 88,19% | 1.188 / 1.631 | 72,84% | Vượt mục tiêu |
| Auth & Security Middleware (Xác thực, CSRF, Rate limit) | 22 | 879 / 1.052 | 83,56% | 519 / 706 | 73,51% | Vượt mục tiêu |
| Payments & Wallet (Ví, thanh toán, Webhook) | 25 | 796 / 1.014 | 78,50% | 530 / 851 | 62,28% | Vượt mục tiêu |
| **Tổng cộng mô-đun cốt lõi** | **116** | **5.663 / 6.370** | **88,90%** | **3.812 / 5.135** | **74,24%** | **Đạt (+18,90%)** |

Cả năm nhóm mô-đun cốt lõi đều vượt mốc `70%` độ phủ dòng, đạt tổng cộng **88,90%**. Trong đó, phân hệ Giải đấu đạt độ phủ cao nhất (`97,71%`) nhờ logic thuật toán có thể kiểm thử toàn diện trên nhiều cấu hình số đội; phân hệ Thanh toán và Ví đạt `78,50%` do còn một số nhánh xử lý lỗi phản hồi đặc thù từ cổng thanh toán ngoài ít phát sinh trong môi trường giả lập.

### 6.4.3. Kết quả kiểm thử bổ trợ (Unit độc lập, E2E/UI và Phi chức năng)

Ngoài lượt chạy CI backend, kết quả thực thi các bộ kiểm thử đơn vị độc lập, giao diện đầu–cuối và phi chức năng được tổng hợp tại Bảng 6.5.

**Bảng 6.5. Kết quả các bộ kiểm thử bổ trợ**

| Bộ kiểm thử | Kết quả thực đo | Phạm vi kiểm chứng |
| --- | --- | --- |
| Unit độc lập (không CSDL) | **232 / 232 PASS** | Thực thi toàn bộ 20 tệp thuần logic tách biệt cơ sở dữ liệu |
| Playwright E2E/UI (4 cấu hình phân hoạch) | **618 / 618 PASS** | Kiểm định cục bộ ngày `28/11/2026` (519 UI giả lập, 15 luồng cốt lõi trên backend thật, 83 đặc tả mở rộng, 1 giải đấu trực tiếp); lượt `E2E Nightly` trên `main` đạt trạng thái xanh tại Run #23 (`05/12/2026`) |
| Độ trễ nhắn tin thời gian thực (WebSocket) | **10 / 10 mẫu PASS**, tối đa **20,33 ms** | Đạt yêu cầu `≤ 2.000 ms` đo từ lúc gửi yêu cầu HTTP đến khi máy khách nhận sự kiện WebSocket |
| Hiệu năng cơ sở Search & Availability | **50 mẫu/endpoint**, 5 kết nối đồng thời, **0 lỗi** | `p95` tìm kiếm sân đạt **20,23 ms**; `p95` kiểm tra khung giờ trống đạt **16,82 ms** (trên tập dữ liệu mẫu nhỏ) |
| Cạnh tranh đặt sân đồng thời | **PASS** (2 yêu cầu song song) | Đúng 1 giao dịch nhận `201 Created`, giao dịch còn lại nhận `409 Conflict` (`BOOKING_SLOT_UNAVAILABLE`), tạo duy nhất 1 bản ghi giữ chỗ |
| Giao diện đánh giá sau trận (Playwright) | **17 / 17 PASS** | Gửi điểm kỹ năng/thái độ, chống gửi trùng, lịch sử, lỗi tải/gửi và hiển thị responsive (390 px, 1280 px) trên trang trận và trang quản lý kèo |

Các kết quả ở Bảng 6.5 cho thấy hệ thống đáp ứng tốt yêu cầu về tính đúng đắn giao diện, khả năng chống xung đột dữ liệu khi đặt sân đồng thời và độ trễ nhắn tin thời gian thực. Tuy nhiên, phép đo hiệu năng cơ sở mới dừng ở tập dữ liệu mẫu nhỏ và chưa thay thế cho kiểm thử tải quy mô lớn trên hạ tầng production.

---

## 6.5. QUẢN LÝ DEFECT

Mọi lỗi phát sinh trong quá trình phát triển và kiểm thử được quản lý tập trung theo vòng đời rõ ràng, tách biệt giữa lỗi ứng dụng với các cảnh báo bảo mật thư viện phụ thuộc (Software Composition Analysis – SCA).

### 6.5.1. Vòng đời xử lý lỗi và phân loại mức độ nghiêm trọng

Mỗi lỗi được theo dõi qua năm trạng thái tuần tự: **Open** (ghi nhận kèm bước tái hiện) → **In Progress** (phân tích nguyên nhân và sửa mã) → **Fixed** (hợp nhất bản sửa kèm kiểm thử hồi quy) → **Retested** (chạy lại bộ kiểm thử xác nhận không tái diễn) → **Closed** (đóng lỗi kèm bằng chứng thực thi). Tiêu chí phân loại mức độ nghiêm trọng gồm:

- **Blocker:** Làm gián đoạn hoàn toàn luồng nghiệp vụ cốt lõi hoặc không thể biên dịch, khởi chạy hệ thống.
- **Critical:** Gây sai lệch tài chính, thất thoát dữ liệu nghiêm trọng, vượt quyền truy cập trái phép hoặc vô hiệu hóa chức năng cốt lõi.
- **Major:** Ảnh hưởng đáng kể tới chức năng hoặc thao tác người dùng nhưng không gây hỏng dữ liệu và có thể khắc phục cục bộ.
- **Minor:** Lỗi hiển thị nhỏ, sai lệch bố cục ở độ phân giải biên hoặc sai khác nhỏ về giao diện không ảnh hưởng luồng nghiệp vụ.

### 6.5.2. Các lỗi ứng dụng đã xử lý và kiểm thử hồi quy

Bảng 6.6 tổng hợp các lỗi ứng dụng và lỗi hồi quy tích hợp tiêu biểu đã được phát hiện, khắc phục và kiểm chứng hồi quy trước khi chốt phiên bản.

**Bảng 6.6. Danh sách các lỗi ứng dụng và tích hợp đã xử lý kèm kiểm thử hồi quy**

| Mã lỗi | Mô tả lỗi | Mức độ | Biện pháp khắc phục | Bằng chứng kiểm thử hồi quy | Trạng thái |
| --- | --- | --- | --- | --- | --- |
| `BUG-01` | Thanh điều hướng (sidebar) che khuất thao tác ở một số màn hình quản trị | Major | Điều chỉnh bố cục và luồng điều hướng giao diện quản trị | Bộ kiểm thử UI quản trị và 2 ca quản trị tài chính chạy backend thật (`15/15` Core) đều pass | Closed |
| `BUG-02` | Bảng điều khiển quản trị gặp lỗi khi dữ liệu chuỗi thời gian bị rỗng | Major | Bổ sung kiểm tra phòng vệ cho dữ liệu chuỗi thời gian | 4 ca hồi quy trong `admin-dashboard-ui.spec.ts` pass trong bộ UI (`519/519`) | Closed |
| `INV-01` | Hiển thị lệch lịch sử điều chỉnh điểm trình độ người chơi | Minor | Đồng bộ dữ liệu truy vấn lịch sử điều chỉnh | Ca kiểm thử lịch sử trình độ trên backend thật (`15/15` Core) pass | Closed |
| `INV-02` | Tràn chiều ngang (horizontal overflow) tại màn hình đăng nhập ở độ rộng 320 px | Minor | Chỉnh sửa bố cục đáp ứng (responsive) cho màn hình hẹp | Ca kiểm thử responsive xác nhận `scrollWidth ≤ 320` trên toàn bộ kích thước kiểm tra | Closed |
| `TEST-04` | Hai tệp kiểm thử migration lệch thứ tự lược đồ mới sau khi hợp nhất tính năng | Major | Cập nhật điều kiện khẳng định khớp lược đồ cơ sở dữ liệu mới (commit `37d2fae`) | `15/15` ca migration pass; CI Run #32 trên `main` đạt `100%` | Closed |

### 6.5.3. Phân loại và kiểm soát cảnh báo thư viện phụ thuộc (SCA)

Bên cạnh lỗi ứng dụng, nhóm duy trì cơ chế quét tự động lỗ hổng thư viện phụ thuộc qua `scripts/check-security-audit.mjs` trên mỗi lượt chạy CI:

- **Các cảnh báo đã vá và đóng:** Qua hai đợt nâng cấp tương thích (`proxy-addr`, `body-parser`, `multer`, `zod`, `vite`, `vitest`, `qs`, `ip-address` ngày `28/11/2026`; `ws@8.23.2` và `react-router-dom@^7.18.7` ngày `12/12/2026`), nhóm đã bổ sung 4 ca kiểm thử hồi quy bảo mật trong `security-dependency-regression.test.ts` và loại bỏ toàn bộ cảnh báo mức Critical cũng như các cảnh báo High có bản vá tương thích.
- **Các cảnh báo phụ thuộc gián tiếp đang theo dõi có kiểm soát:**
  - *Mức Moderate (công cụ phát triển):* `drizzle-kit` kéo gián tiếp `esbuild@0.18.20` (`GHSA-67mh-4wv8-2f99`), chỉ sử dụng cục bộ khi chạy lệnh migration và không tồn tại trong môi trường runtime production.
  - *Mức Moderate (runtime):* `exceljs@4.4.0` kéo gián tiếp `uuid@8.3.2` (`GHSA-w5hq-g745-h8pq`), tuy nhiên nhánh gọi thực tế trong thư viện chỉ dùng `uuid.v4()` không truyền `buffer/offset`, nằm ngoài điều kiện kích hoạt lỗ hổng.
  - *Mức High (phụ thuộc gián tiếp đã chặn tĩnh trên CI):* `exceljs@4.4.0` kéo gián tiếp `unzipper <= 0.12.4` (`GHSA-2756-j7rr-9464`). SmashPro chỉ sử dụng ExcelJS cho thao tác **xuất tệp (write-only)** và xử lý tệp tải lên qua `yauzl@3.4.0` không giải nén ra hệ thống tệp. Kịch bản `scripts/check-security-audit.mjs` quét tĩnh mã nguồn trên mỗi lượt CI để chặn mọi lời gọi tới `unzipper` hoặc các phương thức đọc tệp nén của ExcelJS.

Tại thời điểm chốt phiên bản (`16/12/2026`), hệ thống SmashPro không còn lỗi ứng dụng nào ở mức **Blocker** hoặc **Critical** đang mở; toàn bộ các lỗi đã khắc phục đều có bài kiểm thử hồi quy xác nhận. Chi tiết danh mục ca kiểm thử, báo cáo độ phủ và nhật ký lỗi được lưu trữ tại Phụ lục F.
