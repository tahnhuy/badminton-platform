# Rà soát logic Tìm bạn chơi sau bàn giao

Ngày rà soát: 11/12/2026, giờ Việt Nam. Mã được xem: `9f7ce07` trên nhánh `feat/matchmaking-redesign`. Lượt này đọc mã, đối chiếu C1–C45, đọc cấu hình local và kiểm chứng các tình huống riêng trên DB kiểm thử; chưa sửa mã chức năng hoặc thay cấu hình nghiệp vụ.

**Cập nhật sau khi người dùng đồng ý sửa:** R01–R03 đã được khắc phục/kiểm chứng local tại §5. Các mô tả ở §1–§4 là bằng chứng tại mã trước sửa, không phải trạng thái lỗi còn mở hiện tại.

## Kết luận tại bản trước sửa

Các hạng mục phát triển đã được triển khai và có các lượt kiểm tra đã ghi tại [bàn giao](23_kiem-thu-va-ban-giao.md). **Chưa thể coi tính năng đã hoàn thiện để nghiệm thu:** lượt review bổ sung tìm ra ba lỗi/điểm lệch cần sửa. Lượt 53 ca trình duyệt và các nhóm backend trước đây không bao phủ hết các tình huống bên dưới; kết quả đạt trước đó không bị thay thành bằng chứng cho các ca chưa chạy.

Không dọn dữ liệu dev/máy chủ, không chạy lại seed dev, không truy cập máy chủ và không đẩy nhánh trong lượt review này.

## 1. Phát hiện cần xử lý

### R01 — Ưu tiên cao: tự thu khoản ước tính chưa được hiển thị tại lúc đăng ký

- `backend/src/services/matchmaking/recruitment-v2-projection.ts:38` chỉ trả kiểu phí/cách thu/giá chung/phụ thu. Với chia thực tế, giá chung là null; không có mức thu trước trong dữ liệu điều kiện công khai.
- `frontend/src/features/matchmaking/utils/recruitment-presentation.ts:4` chỉ ghi “Chia chi phí thực tế”. Hộp nhận lời dùng nhãn này; người chưa được nhận không có quyền dùng bảng phí riêng để thay thế phần điều kiện công khai.
- `RecruitmentFeeMembershipService.ts:25` vẫn lấy ước tính trong DB và lưu thành báo giá người đăng ký. `RecruitmentFeeService.ts:92` coi báo giá khớp số phải trả là đủ điều kiện tạo ý định tự thu khi chốt.
- Tái hiện trên DB kiểm thử: tổng ước tính 140.000đ/2 người, người chơi đăng ký bằng dữ liệu công khai không chứa mức thu trước; chủ nhận rồi chốt, ví người chơi từ 100.000đ còn 30.000đ. Đây không phải lỗi thu trùng; lỗi là coi khoản chưa được trình bày ở thao tác đồng ý thành giá người chơi đã đồng ý.
- Hướng sửa theo nghiệp vụ đã duyệt: công khai **mức thu trước/người** và tính chất ước tính trước thao tác gửi yêu cầu/nhận lời; ràng buộc với đúng phiên bản điều kiện đã xem. Người đăng ký khi chưa biết mức phí phải chủ động trả theo C44, không tự suy ra sự đồng ý từ việc DB có số tiền. Chỉ bổ sung dữ liệu điều kiện cần thiết, không công khai bảng tiền cá nhân của cả nhóm.

### R02 — Ưu tiên vừa: thay được sân đã khai sau khi có người được nhận

- `backend/src/services/matchmaking/RecruitmentVenueService.ts:16` chỉ chặn sai trạng thái hoặc đã tới giờ; không kiểm tra giới hạn thay sân đã gắn khi có lịch sử nhận người.
- Tái hiện: tạo sân ngoài A, nhận một người, đổi sang sân ngoài B cùng tỉnh bằng đúng phiên bản; API trả 200.
- C36 trong kế hoạch §7 giữ giới hạn “không mở quyền đổi booking/sân đã gắn”; C39 cho tìm sân thay khi lịch cũ bị hủy. Hai trường hợp này cần được phân biệt.
- Hướng sửa: bổ sung kiểm tra theo C36 và ngoại lệ C39 đã duyệt; đồng bộ quyền/nội dung trên form. Nếu muốn mở rộng quyền thay sân bình thường thì đó là quyết định nghiệp vụ mới của người dùng, không tự hợp thức hóa bằng sửa tài liệu.

### R03 — Ưu tiên vừa: nhập ngày không tồn tại trong form sửa có thể thành ngày khác

- `frontend/src/features/matchmaking/components/ModernRecruitmentEdit.tsx:38` chỉ kiểm tra định dạng và `Number.isFinite(date.getTime())`.
- Phép chuyển đổi hiện tại nhận `31/02/2030 19:00` thành `03/03/2030 19:00`, vẫn vượt qua kiểm tra hợp lệ. API chỉ nhận ISO đã chuẩn hóa nên không biết ngày ban đầu người dùng nhập bị sai.
- Đã chạy trực tiếp phép chuyển đổi JavaScript này và xác nhận kết quả; chưa chạy một ca trình duyệt riêng thao tác toàn bộ form sửa cho lỗi này. Bộ chọn ngày cho phép gõ tay và chuyển nguyên văn giá trị sang form, nên việc chọn ngày bằng lịch không bao phủ lỗi nhập tay.
- Hướng sửa: kiểm tra ngày thực sự tồn tại và đối chiếu ngày/tháng/năm sau chuyển đổi, nhất quán với form tạo; báo lỗi tại trường, không tự cuộn ngày sang tháng sau. Không cần đổi nghiệp vụ hoặc schema.

## 2. Luồng đang chạy

```mermaid
flowchart TD
    A[Tạo lịch, khu vực, số tuyển, phí và nguồn sân] --> B[Tạo chưa công khai hoặc đăng bài]
    B --> C[Gửi yêu cầu hoặc lời mời: chưa giữ suất]
    C --> D[Chủ duyệt hoặc người được mời nhận lời]
    D --> E[Giữ suất, khóa lịch/tỉnh/điều khoản phí]
    E --> F[Chủ chốt: không bắt đủ người hoặc có sân]
    F --> G{Hình thức thu}
    G -->|Ví| H[Xử lý riêng từng người]
    H --> I[Thành công: giữ tiền; thiếu ví: báo hai phía, giữ suất]
    G -->|Trực tiếp| J[Chủ tự thu rồi ghi nhận]
    J --> K[Người chơi vẫn có thể chủ động trả ví]
    I --> L[Buổi diễn ra và kết thúc theo lịch]
    K --> L
    L --> M[Chia thực tế: chủ quyết toán, thiếu trả thêm, dư hoàn đúng nguồn]
    M --> N[Chủ bấm nhận phần ví đủ điều kiện]
```

Sơ đồ mô tả đường chính. R01 là lỗ hổng giữa điều kiện người chơi nhìn thấy và báo giá lưu khi nhận, chưa được coi là đã sửa.

- Không có sân vẫn tạo/chốt/chơi/kết thúc được; khu vực tỉnh/thành bắt buộc, phường/xã tùy chọn. Chọn lịch đã đặt phải đúng chủ, đã thanh toán và khớp lịch/tỉnh; sân ngoài không cần thanh toán đặt sân trên web.
- Số tuyển là số khách tuyển thêm, không tính chủ/người có sẵn. Chờ duyệt hoặc lời mời chưa giữ suất. Chốt được với 0 khách.
- Điều khoản khóa từ lần nhận đầu, không mở lại chỉ vì người đó rời. Được đổi số tuyển trước giờ nhưng không thấp hơn số đã được nhận; không tự đổi mẫu số chia.
- Chốt chỉ tạo ý định thu; tiến trình xử lý ví từng người sau đó. Thiếu ví không tự loại và không tự thu lại vì vừa nạp ví. Thu trực tiếp không tạo bút toán ví.
- Người chưa trả được tự rút trước giờ. Người đã trả bị khóa tự rút; chủ loại trước giờ sẽ trả suất và tạo đủ nghĩa vụ hoàn theo nguồn. Không tự mở tuyển bù sau khi loại.
- Mở/chốt tuyển bổ sung giữ cùng buổi và lịch sử người cũ. Đến giờ mà chưa chốt lượt bổ sung vẫn giữ người đã nhận; không tự thu lượt chưa chốt. Buổi chưa từng chốt tới giờ thì hết hạn.
- Bảng chia thực tế dùng số người chủ khai, gồm chủ/người ngoài; lúc lưu/quyết toán không được ít hơn số thành viên còn trong buổi cộng chủ. Tổng 100.000đ/3 chia khách 33.333đ, chủ 33.334đ. Thiếu phải chủ động trả, dư hoàn đúng nguồn.
- Chủ chỉ bấm nhận sau giờ kết thúc, buổi không hủy, đã quyết toán nếu chia thực tế; phần cần hoàn và đã nhận bị loại khỏi số được nhận. Không bắt có sân hay tất cả khách trả hết.

## 3. Kiểm tra gán cứng và cấu hình

Các giá trị “local hiện có” dưới đây đọc trực tiếp từ bảng cấu hình, không suy từ mặc định trong mã. Chưa đọc cấu hình máy chủ.

| Điều kiện | Thực tế | Đánh giá |
|---|---|---|
| Tạo/công khai hoặc đổi lịch phải cách giờ chơi ít nhất 60 phút | Local `MATCHMAKING_MIN_LEAD_TIME_MINUTES=60`; cấu hình cho phép 0 trở lên | Không gán chết, nhưng cản tạo/công khai tuyển gấp. Chốt/mở tuyển bù bài đã công khai chỉ cần trước giờ, không đều chịu mốc 60 phút. Đã hỏi người dùng giữ hay nới |
| Tối đa 3 buổi của chủ | Local `MATCHMAKING_MAX_OPEN_POSTS_PER_PLAYER=3` | Có cấu hình. Đếm cả bài mở và trận còn hoạt động của buổi đã chốt, không chỉ bài đang tuyển; dòng lỗi “bài đang mở” chưa diễn đạt đủ. Đã hỏi người dùng chọn giới hạn |
| Hạn lời mời | Local 15 phút; mặc định mã là 1.440 phút | Không gán chết 15 phút. Thời điểm hết hạn còn bị chặn bởi giờ bắt đầu |
| Hạn yêu cầu xin tham gia | Local 1.440 phút, còn bị chặn bởi giờ bắt đầu | Có cấu hình, không giữ suất khi đang chờ |
| Hết hạn yêu cầu cũ sau 30 phút | Cấu hình cũ còn trong DB, đã đánh dấu ngừng dùng | Không ép buổi v2 hết hạn sau 30 phút; buổi chưa chốt hết hạn khi tới giờ |
| Nhóm 3–12 người, thời lượng mặc định 90 phút | Các cấu hình cũ còn phục vụ lịch sử | Không áp vào số tuyển/thời lượng buổi mới. Đã thử tuyển 30 người khi cấu hình cũ tối đa 12 và chốt 0 khách thành công. Cần mô tả rõ phạm vi cũ trên màn cấu hình để tránh hiểu nhầm |
| Thời lượng 1–1.440 phút | Gán trong kiểm tra đầu vào và CHECK DB hiện có | Giới hạn cấu trúc đã được thiết kế giữ; không phải ép phải chơi 90 phút. Nới hơn 24 giờ cần thay cả schema và form, không chỉ đổi một con số |
| Phải còn ít nhất 1 suất khi công khai lần đầu | Kiểm tra trong `RecruitmentService.publish` | Khác điều kiện chốt. Cần tuyển người thì phải còn suất; chốt vẫn được khi chưa có khách |
| Trùng lịch, quyền chủ, thành viên, số tiền còn phải trả, phiên bản điều kiện | Kiểm tra thật từ dữ liệu | Cần giữ để không nhận quá suất, thu trùng hoặc sửa dữ liệu của người khác; không phải giá trị mẫu |
| Lịch/tỉnh/phí khóa sau nhận người; rút/loại/hủy trước giờ | Quy tắc cố định trong nghiệp vụ đã duyệt | Đúng C24/C32/C36. Sân ngoài không phải ngoại lệ để bỏ bảo toàn tiền hoặc quyền người dùng |
| Một mức phí chung, số đồng nguyên, phần lẻ do chủ chịu | Nghiệp vụ đã chốt | Không giá nam nữ; không tự cộng phụ thu tối đa vào khoản thu trước |
| Số tuyển mặc định 3; số chia lúc tạo mặc định 4 | Giá trị điền ban đầu, sửa được | Không tự đồng bộ mẫu số theo số tuyển. Trình độ ban đầu lấy từ dữ liệu danh mục, khu vực không cố định TP.HCM |
| “70.000đ” | Ví dụ/hướng dẫn nhập, không phải giá tự tính cho mọi buổi | Không có mức tiền bắt buộc chung cho tất cả bài |
| Tiêu đề 120, lời nhắn 2.000 ký tự; 4 ảnh, mỗi ảnh 5 MB | Kiểm tra gán trong form và giới hạn nội dung/tệp hiện có | Giới hạn đầu vào; nên gom hằng dùng chung để tránh lệch giữa form, lớp xử lý và máy chủ, không nhất thiết biến thành cấu hình quản trị |
| Giới hạn số nguyên và tiền theo kiểu lưu trữ | Số tuyển tối đa 2.147.483.647; số tiền tối đa 999.999.999.999đ | Giới hạn kỹ thuật, không phải khuyến khích tuyển/thu tới mức này; chưa tự thêm trần nghiệp vụ mới |
| Xử lý phí mỗi 5 giây, tối đa 50 khoản/lượt, quyền nhận việc 2 phút; lỗi kỹ thuật tối đa 5 lần | Các số gán trong mã tiến trình; khoảng thử lại tăng theo số lần | Thông số vận hành, nên gom hằng có tên. Không nhầm với thiếu tiền: thiếu ví không tự thử lại theo lịch này |
| Làm mới bảng phí 5 giây | Chỉ khi có thao tác ví đang chờ và trang đang hiển thị | Không tự tạo lệnh thu, không phải thời hạn người chơi phải trả |
| Chọn lịch sân tải tối đa 100 dòng | Hai form chọn lịch hiện lấy trang đầu, chưa có tìm kiếm/phân trang tiếp | Giới hạn truy vấn đã thành giới hạn lựa chọn trên UI. Chủ có hơn 100 lịch sắp tới sẽ khó chọn lịch ngoài trang đầu; nên hoàn thiện tìm/phân trang, không tự coi tối đa 100 là quy tắc được đặt sân |
| Giờ Việt Nam UTC+7, mã mô hình 2, giá trị lưu GROUP | Quy ước thời gian và tương thích lưu trữ | Không phải bắt người dùng chọn đánh đôi/giao lưu; mã GROUP giữ tương thích lịch sử trong khi nghiệp vụ mới dùng số tuyển |

## 4. Bằng chứng và giới hạn review

- Kiểm tra bổ sung trên `badminton_test`: 3/3 ca đạt để **xác nhận hành vi hiện tại**, không phải xác nhận đã sửa lỗi: R01 tái hiện trừ 70.000đ; R02 thay sân sau nhận trả 200; ca kiểm soát tuyển 30/chốt 0 xác nhận giới hạn nhóm cũ không áp v2.
- Đã chạy phép chuyển đổi ngày không tồn tại của R03; có kết quả chuẩn hóa sang ngày khác. Chưa có ca UI riêng cho R03 trong lượt này.
- Tệp kiểm chứng tạm đã được loại khỏi cây mã, nhật ký ở `/tmp`; không thêm test giữ nguyên hành vi lỗi làm tiêu chí nghiệm thu lâu dài.
- Không chạy lại toàn bộ kiểm thử hoặc biên dịch vì không sửa mã chức năng. Kết quả 53 ca trình duyệt và các nhóm trước thuộc bản bàn giao, không phải kiểm tra lại mới của lượt này.
- Mã và cấu hình nghiệp vụ giữ nguyên. Hai câu hỏi về mốc tạo/công khai và số buổi đang chờ người dùng chọn; chưa coi phương án đề xuất hoặc im lặng là đồng ý.

Ưu tiên sửa R01 trước, tiếp đến R02/R03, rồi kiểm tra hồi quy các ca mới. Danh sách 100 lịch và nhãn cấu hình cũ cần được ghi nhận để hoàn thiện trải nghiệm. Chưa cần tự đặt thêm bảng dữ liệu hoặc xóa dữ liệu để giải quyết ba phát hiện chính.


## 5. Kết quả sửa theo người dùng đồng ý

- **R01 đã sửa:** thông tin công khai có `fees.precollectAmount`, hiện khoản ước tính và hình thức thu; thao tác xin/nhận lời xác nhận đúng số tiền/phiên bản. Thêm `precollect_consent_at` nullable để phân biệt sự đồng ý tự thu còn hiệu lực với giá suy ra bởi mã cũ. Thu trực tiếp không cấp quyền tự trừ ví; đổi lịch/điều khoản trước duyệt thu hồi quyền tự thu cũ, giữ báo giá. Người thiếu xác nhận vẫn đăng ký và chủ động trả được. Bản ghi/ý định đang chờ không có dấu xác nhận không được tự thu; không sửa lịch sử tiền đã ghi.
- **R02 đã xử lý theo phương án A/C46 được duyệt:** cho chủ đổi sân trước giờ trong tỉnh/thành hiện tại; lịch/phí giữ nguyên, không tự hủy lịch cũ; giữ lịch sử liên kết và báo người đã nhận rõ sân mới hoặc chưa cập nhật. Có kiểm tra chủ/phiên bản/trước giờ, lịch đặt sân mới phải đúng chủ/đã thanh toán/khớp tỉnh và lịch.
- **R03 đã sửa:** cùng phép kiểm tra ngày thực cho tạo/sửa; ca UI gõ 31/02/2030, 29/02/2030, 31/04/2030 không gửi yêu cầu; 29/02/2032 lưu đúng ngày và múi giờ.
- **Dữ liệu:** di trú 0050 chỉ thêm một cột nullable. Đã sao lưu/phục hồi, nâng cấp/chạy lại bản sao rồi dev; dữ liệu cũ 85 bảng khớp. Số kiểm kê dev: 48 tài khoản, 138 bài, 59 cơ sở sân, 23 giải, 735 bút toán; không chạy seed hoặc dọn dữ liệu.
- **Kiểm chứng mới:** 5 tệp/40 ca lượt đầu; 4 tệp/35 ca ở lượt cuối sau review điều khoản thu; 7 tệp/55 ca hồi quy; 56 ca trình duyệt gồm các ca giả lập và API thật; 1 ca API thật bổ sung khoản thu trước thấy → xác nhận → chủ chốt → chạy xử lý hai lượt vẫn chỉ trừ 70.000đ một lần. Không cộng lượt có phần giao nhau.
- Giữ hai cấu hình 60 phút/3 buổi; chưa có lựa chọn đổi riêng. Giới hạn 100 lịch sân đầu và mô tả cấu hình cũ còn là điểm cải thiện riêng, không nằm trong ba sửa chữa được duyệt. Chưa push hoặc thao tác máy chủ.
