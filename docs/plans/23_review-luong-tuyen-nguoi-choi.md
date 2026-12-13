# Rà soát luồng tuyển người chơi đến sau buổi — 12/12/2026

Bản review ban đầu chỉ đối chiếu mã. Cập nhật sau đó theo yêu cầu 12/12/2026: bỏ hoàn toàn tự thu ví, tham chiếu PRD §16.19 và Tech Design §25.22. Dữ liệu thử được tạo bằng SQL theo yêu cầu người dùng; lựa chọn A tiếp theo giữ nguyên giới hạn 3 kèo hoạt động. Không chạy seed, dọn dữ liệu, nâng cấu trúc hoặc thao tác máy chủ.

## 1. Luồng đang hoạt động

| Bước | Hành vi hiện tại |
|---|---|
| Tạo bài | Chọn lịch, tỉnh/thành, số người tuyển thêm, trình độ và cách tính phí. Có thể chỉ khai khu vực, nhập sân ngoài hoặc liên kết lịch sân hợp lệ của chủ. Phí tham gia và tiền đặt sân độc lập. |
| Công khai/chưa công khai | Bài công khai xuất hiện ở Tìm bạn chơi khi còn tuyển. Bài chưa công khai vẫn có thể mời người; vẫn tính vào hạn mức bài hoạt động. |
| Xin tham gia/mời | Đang chờ không giữ suất và chưa phải khoản phải trả. Chủ duyệt yêu cầu, hoặc người được mời nhận lời, mới được nhận vào buổi. |
| Đã nhận | Tăng số người được nhận, tạo dòng phí cá nhân và giữ báo giá lúc người chơi đồng ý. Chủ không chiếm suất tuyển. Nhận người đầu tiên khóa các điều khoản lịch/tỉnh/phí theo luồng hiện hành. |
| Chốt | Có hộp xác nhận. Chủ được chốt dù chưa đủ người, kể cả chưa nhận ai; yêu cầu đang chờ đóng. Tạo trận trên cùng buổi, không bắt buộc đặt sân qua web. Thu tiền hiện hành xem mục 2. |
| Trước giờ | Chưa từng trả phí thì được tự rút; đã từng trả thì liên hệ chủ loại/hoàn. Chủ loại người trước giờ, trả lại suất và ghi khoản hoàn đúng nguồn. Tuyển bổ sung do chủ mở; không tự mở lại. Có thể tạo nhóm trò chuyện sau khi chốt. |
| Tuyển bổ sung | Chốt bổ sung chỉ xét người mới, không thu lại người đã trả. Đến giờ mà lượt bổ sung chưa chốt vẫn giữ người đã nhận; không tự thu lượt đó. |
| Đến giờ | Tác vụ nền chạy mỗi 60 giây khi backend hoạt động. Chưa từng chốt thì hết hạn. Đã chốt thì đóng tuyển và đưa trận vào đang diễn ra; không ép có sân trên hệ thống hoặc đủ số tuyển. |
| Hết giờ | Trận tự chuyển sang hoàn thành theo giờ bắt đầu + thời lượng. Đây là trạng thái theo lịch, không phải bằng chứng mọi người đã tới sân. Bài tuyển vẫn có thể mang trạng thái MATCHED; không đồng nhất trạng thái bài tuyển với trạng thái trận. |
| Sau buổi | Phí cố định giữ đúng mức đã đăng, không phụ thu. Chia thực tế cần chủ nhập/lưu bảng chi phí rồi xác nhận quyết toán. Thiếu phải trả chủ động, thừa hoàn theo nguồn. Tiền thu qua ví chỉ về ví chủ khi chủ bấm nhận và đủ điều kiện. |

Nguồn chính: [vòng đời](../../backend/src/services/matchmaking/RecruitmentLifecycleService.ts), [tác vụ nền](../../backend/src/services/matchmaking/MatchmakingExpiryService.ts), [quyền thao tác](../../backend/src/services/matchmaking/MatchmakingRequestService.ts).

## 2. Thu tiền hiện tại — người chơi chủ động trả

| Lựa chọn | Cách xử lý |
|---|---|
| Chủ tự thu trực tiếp | Chốt không tự trừ ví. Chủ nhận tiền mặt/chuyển khoản bên ngoài rồi xác nhận đã thu. Người chơi vẫn có thể chủ động trả ví và xác nhận số tiền trên web. |
| Thu qua ví, có mức đã được đồng ý | Chốt chỉ báo danh sách; người chơi mở bảng phí, bấm trả ví và xác nhận số tiền mới trừ tiền. Đăng ký/nhận lời không cấp quyền tự thu. |
| Chia thực tế chưa biết tiền, không thu trước | Chưa có số tiền để thu. Sau buổi chủ lập bảng thực chi, quyết toán rồi người chơi chủ động trả hoặc chủ xác nhận thu trực tiếp. |
| Chia thực tế có thu trước | Khoản dự kiến được chia theo số người khai độc lập với số tuyển. Người chơi tự xác nhận trả khoản dự kiến; không tự thu khi chốt, cả với người đã xem mức phí từ đầu. |

Ví không đủ tiền: vẫn giữ suất, thông báo để trả lại chủ động hoặc thu trực tiếp; nạp tiền không tự thu lại. Thanh toán thành công khóa tự rút. Chọn trực tiếp không có nghĩa là hệ thống thực hiện chuyển khoản ngân hàng hộ chủ.

Với chia thực tế, chủ nhập tiền sân/cầu/khoản khác và số người chia, gồm chủ và người ngoài hệ thống nếu có. Phần lẻ chủ chịu. Ví dụ 100.000đ / 3: hai người 33.333đ, chủ 33.334đ. Tiền bạn bè ứng hộ tự đối trừ bên ngoài.

Tiền ví đủ điều kiện nhận = đã thu − đã hoàn − đã nhận − khoản dành hoàn. Chủ phải bấm nhận; cách chia thực tế còn cần quyết toán trước. Khoản chủ đã thu trực tiếp không được cộng thêm vào ví chủ.

Nguồn: [thu/hoàn/nhận](../../backend/src/services/matchmaking/RecruitmentFeeService.ts), [bảng thực chi](../../backend/src/services/matchmaking/RecruitmentBillService.ts), [xác nhận thanh toán trên UI](../../frontend/src/features/matchmaking/components/RecruitmentFees.tsx).

## 3. Những điểm chưa trọn vẹn

| Mức | Phát hiện | Hệ quả / hướng cần xem xét |
|---|---|---|
| Đã sửa | Tự thu ví khi chốt | Đã bỏ tạo/xử lý thu tự động, ngừng lệnh cũ và đổi thông báo/lời hướng dẫn theo PRD §16.19. Thanh toán ví luôn do chính người chơi xác nhận. |
| Cao | Đường sau trận/đánh giá chưa nối đủ | ModernRecruitmentActions có nút Xem thông tin trận; MatchDetailPage lại chuyển trận V2 về trang yêu cầu. Nhấn nút quay về màn vừa xem. RatingModal và useRatingPending hiện không có consumer trong frontend; trang Đánh giá đã gửi là lịch sử. Backend có API đánh giá trận hoàn thành, nhưng chưa thể mô tả UI này là luồng gửi đánh giá hoàn chỉnh. |
| Vừa | Thiếu xử lý người đăng ký nhưng không tới | Không có điểm danh. Sau giờ bắt đầu, rút/loại đều bị chặn. Bảng chia thực tế yêu cầu số người chia ít nhất bằng chủ + mọi người đã nhận còn trong buổi. Nếu có người vắng thì chưa có cách rõ ràng loại họ khỏi phần chia sau giờ; cần người dùng chốt cách xử lý trước khi sửa. |
| Vừa | Trạng thái cuối chưa rõ trên trang kèo mới | Trận có thể đã hoàn thành nhưng badge trang kèo vẫn là Đã chốt danh sách. Nên hiển thị giai đoạn buổi chơi và việc tiền còn cần làm riêng, tránh người dùng tưởng chốt là xong. |

Nguồn đường đi vòng: [nút xem trận](../../frontend/src/features/matchmaking/components/ModernRecruitmentActions.tsx), [chuyển hướng trận V2](../../frontend/src/features/matchmaking/pages/MatchDetailPage.tsx). Quyền đánh giá backend: [RatingService](../../backend/src/services/ratings/RatingService.ts). Không suy rằng chỉ cần hết giờ là đã xác thực người tham gia thực tế.

Mục tự thu ví đã được người dùng yêu cầu sửa và triển khai riêng. Các điểm còn lại là kết quả rà soát, chưa được triển khai; cần quyết định riêng trước khi sửa. Không tự thêm quy tắc phạt, giữ tiền hoặc điểm danh.

## 4. Dữ liệu local và cách thử

Đúng tài khoản chủ: `chatok111111@gmail.com`, ID 6. Hạn mức hiện tại là 3 bài còn hoạt động, gồm cả bài đã chốt mà trận chưa kết thúc. Tài khoản đã có bài 52 (luồng cũ) và 143, nên chỉ còn một suất tạo mới. Người dùng chọn A: giữ hạn mức, dùng 143 và 144; không tăng cấu hình hoặc sửa bài cũ.

| Bài | Mục đích | Lịch và dữ liệu |
|---|---|---|
| 143 — đã có, không sửa | Phí cố định/thu qua ví | 12/12/2026, 12:00–14:00; dùng trạng thái và số tiền thực có trên bài khi thử, không tạo lại hoặc giả thanh toán. |
| 144 — tạo bằng SQL | Tìm người trước, chia thực tế | 14/12/2026, 19:00–21:00; tuyển thêm 3, khu vực Hồ Chí Minh, chưa có sân, chưa biết phí, chưa thu trước; mặc định chủ tự thu trực tiếp. Yêu cầu tuyển 79, bảng phí 3. |

Bài 144 là dữ liệu V2: post công khai + yêu cầu tuyển + bảng phí + phần chủ; không tạo người tham gia, đặt sân, trò chuyện hoặc giao dịch tiền. Đã xác minh chủ ID 6, 0 người được nhận, 0 giao dịch. SQL có kiểm tra đích DB localhost/badminton_db, tài khoản, hạn mức, lịch, trình độ; transaction hoàn tác nếu lỗi và clientRequestId ngăn tạo trùng. File SQL đã chạy nằm ở `.local-artifacts/sql/mm-local-test-20261212.sql`, ngoài Git; không phải migration/seed triển khai.

Thử với cửa sổ chủ dùng tài khoản của bạn và cửa sổ người chơi dùng tài khoản thử hiện có:

1. Mở bài 144, kiểm tra nhãn Chia thực tế/Chưa xác định số tiền, số tuyển 3 và không bị ép khai sân. Trước khi nhận ai có thể sửa lịch/phí để thử biến thể khác.
2. Người chơi xin tham gia; chủ kiểm tra mục Yêu cầu, duyệt. Chờ duyệt chưa giữ suất; đã nhận mới giảm số còn tuyển.
3. Chủ chốt bằng hộp xác nhận; mọi hình thức thu đều không tự trừ ví. Thử mở bảng phí, chỉ có nghĩa vụ tiền khi đã xác định được số tiền.
4. Trước giờ có thể thử rút, loại, tuyển bổ sung; đã trả cần chủ loại/hoàn. Không thực hiện thanh toán chỉ để kiểm tra giao diện nếu không muốn phát sinh giao dịch thử.
5. Khi tới/hết giờ, backend đang chạy mới tự chuyển trạng thái. Sau buổi vào Xem chi phí, nhập/lưu bảng thực chi, kiểm tra phần lẻ rồi quyết toán. Kiểm tra khoản thiếu/thừa và nguồn hoàn; tiền ví cần chủ bấm nhận.
6. Đánh giá sau trận hiện là khoảng trống UI đã nêu, chưa dùng làm tiêu chí đạt cho bản này.

**Giới hạn kiểm chứng:** đã đối chiếu mã, SELECT xác minh dữ liệu và GET API/feed/chi tiết từ tài khoản thử khác; kiểm tra lối Xin tham gia mà không gửi. Không chốt hộ, tạo thành viên, chạy tác vụ thu tiền, đổi số dư, ép thời gian/trạng thái để giả hoàn thành hoặc kiểm thử giao dịch trên DB local của người dùng. Không sửa mã ứng dụng trong lượt review này.

## 5. Thay đổi thu tiền theo yêu cầu mới — 12/12/2026

Đã bỏ tạo và thực hiện lệnh thu ví tự động; CHARGE cũ còn chờ chuyển ngừng xử lý bởi worker, giữ hoàn/nhận/lịch sử. Thông báo chốt phân biệt người đã được nhận và người đang chờ bị đóng yêu cầu, chống trùng theo lượt. Không thêm nút nhắc thu riêng, thời hạn trả, tự loại hoặc thay chính sách rút. Đường đặt sân chia ví nhóm cũ ngừng tạo giao dịch; giữ đọc/phát lại lịch sử. Không chạy SQL đổi số dư hoặc các bài 52/143/144 trên DB của người dùng. Các khoảng trống đánh giá/điểm danh/nhãn sau buổi ở mục 3 vẫn nằm ngoài thay đổi này.

Kiểm chứng thay đổi: 60 ca backend/111 ca trình duyệt đạt (có 2 ca API thật trên DB thử tách biệt); build hai phía và lint/check:ui đạt. Không cần di trú mới. Kịch bản thử tay tại [bàn giao](23_kiem-thu-va-ban-giao.md#kiểm-thử-cơ-chế-trả-phí-chủ-động--12122026).
