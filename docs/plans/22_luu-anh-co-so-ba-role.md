# Kế hoạch 22 — Hoàn thiện lưu ảnh cơ sở cho Player, Chủ sân và Admin

- Ngày lập: 2026-12-05.
- Trạng thái: Bản kế hoạch theo yêu cầu người dùng; chưa triển khai hoặc xác minh trên VPS trong phiên này.
- Phạm vi: ảnh ở cấp **cơ sở**; không thêm ảnh riêng từng sân.
- Kế thừa: [Kế hoạch 20](20_thiet-ke-lai-trang-san.md), [bàn giao kế hoạch 20](20_ban-giao.md), [kiến trúc frontend](../architecture/frontend.md), [schema](../architecture/database-schema.md), PRD/Tech Design của Chủ sân và đặt sân, [hướng dẫn deploy](../guides/deploy-inet-debian12-matbao.md).

## 1. Mục tiêu và hiện trạng

Người chơi xem được ảnh cơ sở; Chủ sân gửi và thay đổi bộ ảnh của cơ sở mình; Admin xem, duyệt và tạo cơ sở kèm ảnh. File tồn tại qua restart/redeploy, được kiểm quyền khi đọc và nằm trong quy trình backup.

Repo đã có nền tảng này từ kế hoạch 20:

- `facility_images` liên kết cơ sở với ảnh gốc đã chuẩn hóa, thumbnail và thứ tự; migration `0048_facility_images_amenities` đã có trong journal.
- `FacilityImageService` dùng lại `PrivateMediaService`, lưu file ở `PRIVATE_UPLOADS_DIR` và trả URL `/api/v1/media/:id`.
- Chủ sân đã có API tạo cơ sở kèm ảnh, gửi đề xuất đổi ảnh, rút đề xuất và giao diện `FacilityMediaPanel`.
- Admin đã có luồng tạo cơ sở kèm ảnh và duyệt/từ chối `IMAGE_CHANGE`.
- Player đã có ảnh bìa, gallery và lightbox ở luồng tìm sân/chi tiết cơ sở.

Đây là kế hoạch rà soát, hoàn thiện và triển khai phần còn thiếu; không viết lại hạ tầng đã có. Hiện trạng code không chứng minh bản đang chạy trên VPS đã có đủ migration, quyền thư mục và cấu hình proxy.

## 2. Quy tắc ảnh và cách hiển thị

- Mỗi cơ sở có 3–10 ảnh khi tạo mới hoặc gửi bộ ảnh thay thế; ảnh đầu tiên là ảnh bìa.
- Chấp nhận JPEG, PNG, WebP; tối đa 5 MiB mỗi file. Backend kiểm tra nội dung, giải mã và mã hóa lại, loại metadata; không chỉ tin tên file/MIME do trình duyệt gửi.
- Tạo thumbnail khoảng 800 px theo cạnh dài; danh sách/gallery dùng thumbnail, lightbox mới tải bản gốc đã chuẩn hóa.
- Chủ sân đổi ảnh phải được Admin duyệt. Trong lúc chờ hoặc khi bị từ chối, bộ ảnh đang được duyệt tiếp tục hiển thị.
- Người chơi chỉ xem bộ ảnh được phép công bố theo trạng thái cơ sở; không thấy ảnh đề xuất chưa được duyệt.
- Cơ sở cũ chưa có ảnh dùng giao diện dự phòng trung thực; không tự gán ảnh minh họa thành ảnh thực tế, không chặn đặt sân chỉ vì thiếu ảnh.
- Ảnh thuộc cơ sở được dùng chung khi hiển thị các sân con; không thêm trường, bảng, API hoặc form upload ảnh riêng cho `courts`.

### Horizontal Slide — cập nhật theo yêu cầu 2026-12-05

- Bộ ảnh cơ sở có nhiều ảnh hiển thị bằng **Horizontal Slide**: mỗi lần xem một ảnh trong khung, chuyển ảnh bằng hiệu ứng trượt ngang. Áp dụng tại thẻ cơ sở trong kết quả tìm sân, gallery chi tiết và các vùng xem bộ ảnh của Chủ sân/Admin (ảnh hiện tại, hồ sơ, đề xuất và lightbox).
- Mũi tên nằm bên trong sát hai mép trái/phải của khung ảnh, căn giữa theo chiều dọc; đủ tương phản trên ảnh và có vùng bấm tối thiểu 44 × 44 px. Hiện khi có thể chuyển ảnh, dùng được trên cả desktop và mobile, không phụ thuộc hover.
- **Ảnh đầu:** ẩn hoàn toàn mũi tên trái. **Ảnh giữa:** hiện cả hai mũi tên. **Ảnh cuối:** ẩn hoàn toàn mũi tên phải. Không quay vòng từ cuối về đầu hoặc từ đầu về cuối.
- Bộ chỉ có một ảnh ẩn cả hai mũi tên; không có ảnh thì hiện giao diện dự phòng, không hiện điều khiển slide. Các trường hợp này vẫn được hỗ trợ cho dữ liệu cũ dù bộ ảnh mới yêu cầu 3–10 ảnh.
- Mở bộ ảnh từ ảnh đầu/ảnh bìa; hiển thị vị trí `i / N`. Khi mở lightbox từ ảnh đang xem, giữ đúng ảnh đó; đóng trả focus về phần tử đã mở.
- Mobile hỗ trợ vuốt ngang, desktop hỗ trợ nút mũi tên; phím trái/phải chuyển ảnh khi focus ở vùng xem ảnh, không chiếm phím của toàn trang. Vuốt tại ảnh đầu/cuối cũng dừng ở biên.
- Tôn trọng reduced motion: chuyển ảnh ngay hoặc giảm hiệu ứng; không tự chạy slide. Giữ tỷ lệ khung ảnh ổn định, không gây nhảy bố cục hoặc cuộn ngang toàn trang.
- Nút chuyển ảnh trong thẻ cơ sở không kích hoạt link vào chi tiết hay đặt sân; bố trí nút và link hợp lệ, không lồng button trong link. Không dùng thao tác vuốt để vô tình mở trang chi tiết.
- Giữ thứ tự ảnh từ API, không thay ảnh bìa khi người dùng chuyển slide. Khi thay cơ sở/bộ ảnh, đồng bộ lại vị trí để không vượt số ảnh.
- Dùng chung thành phần xem ảnh cho ba role, truyền vào đúng bộ ảnh được phép xem. Bộ ảnh cũ và bộ ảnh đề xuất trong màn hình duyệt có vị trí slide độc lập, nhãn rõ ràng.
- Form chọn/sắp xếp ảnh vẫn giữ các thao tác sửa bộ ảnh của `ImageSetField`; Horizontal Slide áp dụng phần xem trước bộ ảnh, không thay thế hoặc làm mất khả năng chọn bìa, sắp xếp và bỏ ảnh nháp.

## 3. Phạm vi từng role

| Role | Luồng cần hoàn thiện và kiểm thử | Giới hạn quyền |
| --- | --- | --- |
| Player | Xem ảnh bìa trong kết quả tìm sân; xem gallery, phóng to/đóng ảnh, chuyển ảnh; xử lý ảnh thiếu/lỗi | Không tải lên, sửa, xóa hay duyệt ảnh; không đọc ảnh đang chờ duyệt |
| Chủ sân | Chọn 3–10 ảnh khi tạo/gửi lại hồ sơ; xem trước, bỏ ảnh nháp, đổi thứ tự/chọn ảnh bìa; bổ sung/đổi ảnh cơ sở đã duyệt; xem trạng thái, lý do từ chối và rút đề xuất | Chỉ thao tác cơ sở thuộc mình; không tự xuất bản ảnh; không sửa bộ ảnh của cơ sở khác |
| Admin | Tạo cơ sở trực tiếp kèm bộ ảnh; xem ảnh trong hồ sơ tạo cơ sở; so sánh ảnh hiện tại/đề xuất; duyệt hoặc từ chối với lý do theo validation hiện hành | API kiểm tra role; quyết định đúng review còn chờ và đúng cơ sở; không duyệt lại review đã xử lý |

Không tự thêm quyền Admin sửa trực tiếp bộ ảnh của cơ sở đã tồn tại nếu luồng hiện hành chưa hỗ trợ. Nếu phát sinh nhu cầu này, ghi rõ đề xuất riêng trước khi mở rộng API/quy tắc duyệt.

## 4. Các bước thực hiện

### B1 — Đối chiếu hiện trạng

- Đọc lại PRD/Tech Design và code của ba role, media resolver, cleanup job, schema và migration.
- Lập danh sách phần đã chạy đúng, phần thiếu và lỗi tái hiện được theo từng role.
- Kiểm tra môi trường deploy thực tế: phiên bản code, migration đã áp dụng, biến môi trường, quyền file, Nginx và quy trình backup. Không in secret vào log/báo cáo.
- Chỉ bổ sung migration nếu có thiếu hụt thực sự; không tạo lại bảng hoặc migration 0048.

### B2 — Backend và lưu trữ

- Dùng lại middleware upload, `FacilityImageService`, repository và media resolver hiện có.
- Kiểm tra multipart `payload` + `images`, thứ tự giữ ảnh cũ/thêm ảnh mới, ảnh bìa và giới hạn 3–10 sau khi ghép bộ ảnh.
- Chặn tham chiếu ảnh của cơ sở khác hoặc ảnh không thuộc bộ được phép giữ.
- Giữ tính nhất quán transaction khi thay bộ ảnh và xử lý review; lỗi không được công bố bộ ảnh dở dang.
- Kiểm tra file tạm/file mồ côi sau upload lỗi, rollback và rút/từ chối đề xuất. Tuân thủ vòng đời media/cleanup hiện có; không xóa file còn được tham chiếu.
- Kiểm tra resolver cho cả bản gốc và thumbnail: Player không đọc ảnh chờ duyệt, Chủ sân khác không đọc ảnh riêng của đề xuất, người chưa đăng nhập không đọc được media.

### B3 — Giao diện ba role

- Xây dựng hoặc điều chỉnh thành phần xem ảnh dùng chung theo đặc tả Horizontal Slide ở mục 2; tích hợp vào các vùng xem ảnh của cả ba role.
- Tái sử dụng `ImageSetField`, các hàm `image-set`, `AuthorizedImage`, gallery/lightbox và Radix Dialog; không thêm thư viện.
- Chủ sân/Admin: hiển thị giới hạn trước khi chọn ảnh; lỗi theo file/bộ ảnh; trạng thái đang gửi; giữ bản nháp khi request lỗi; ngăn gửi lặp trong lúc đang xử lý.
- Chủ sân: thể hiện rõ ảnh đang hiển thị và bộ ảnh chờ duyệt; cập nhật sau gửi, rút hoặc quyết định của Admin.
- Admin: xem đủ ảnh và thứ tự của hồ sơ/đề xuất; phân biệt bộ cũ và bộ mới; refresh dữ liệu sau quyết định.
- Player: ảnh bìa/gallery cập nhật sau khi duyệt; xử lý cache theo cơ chế hiện có để không tiếp tục hiển thị bộ cũ; ảnh lỗi không làm hỏng tìm sân/đặt sân.
- Kiểm tra bàn phím, focus khi đóng lightbox, nhãn ảnh/nút, trạng thái tải/lỗi và responsive 390/1280 px.

### B4 — Cấu hình deploy

| Hạng mục | Việc cần làm |
| --- | --- |
| Thư mục ảnh | Xác minh `PRIVATE_UPLOADS_DIR=/srv/smashpro-data/private-uploads`, có `media/`, `tmp/`, backend ghi/đổi tên/xóa được; nằm ngoài public root |
| Giới hạn Nginx | Đổi `client_max_body_size 50m` thành `60m` để chứa 10 file × 5 MiB và overhead multipart; kiểm tra cấu hình trước khi reload |
| Truy cập ảnh | Giữ proxy `/api/`; không thêm alias/root công khai vào thư mục ảnh riêng tư |
| Persistence | Deploy giữ nguyên thư mục media và database; không ghi ảnh vào thư mục build, ổ tạm hoặc xóa chúng khi cập nhật source |
| Database | Backup trước khi migrate; chỉ chạy migration chưa áp dụng; không seed/reset dữ liệu thật |
| Backup | Bao gồm database và file media trong cùng đợt backup nhất quán; lưu bản ngoài VPS, thử restore vào môi trường riêng |
| Tài nguyên | Kiểm tra ổ đĩa và RAM khi xử lý bộ 10 ảnh; theo dõi lỗi upload, dung lượng và file tạm; không tự tăng giới hạn ảnh |

Không cần thêm S3/Cloudinary/CDN cho mô hình một VPS hiện tại. Nếu sau này chạy nhiều backend trên các máy khác nhau, cần kế hoạch lưu trữ dùng chung riêng.

### B5 — Kiểm thử và phát hành

- Backend: 2/3/10/11 ảnh; file vượt 5 MiB; file giả ảnh/hỏng; sai thứ tự/tham chiếu; thiếu quyền; duyệt/từ chối/rút đề xuất; request lặp và rollback.
- Kiểm tra quyền tải cả original/thumbnail trước và sau duyệt; cơ sở chưa có ảnh, không được công bố hoặc bị hạn chế phải theo resolver/trạng thái hiện hành.
- E2E Chủ sân → Admin → Player: gửi bộ ảnh A, duyệt và xem A; đề xuất B nhưng Player vẫn thấy A; từ chối B vẫn thấy A; gửi lại và duyệt B thì Player thấy B, đúng ảnh bìa/thứ tự.
- Kiểm thử Horizontal Slide ở 390/1280 px cho cả ba role: 0/1/2/10 ảnh; ảnh đầu chỉ có mũi tên phải, ảnh giữa có hai mũi tên, ảnh cuối chỉ có mũi tên trái; không vòng lặp; vuốt/phím/bấm dừng ở biên; lightbox mở đúng ảnh; reduced motion; chuyển ảnh trong thẻ không điều hướng; vị trí hợp lệ sau đổi bộ ảnh.
- Kiểm thử riêng Admin tạo cơ sở trực tiếp kèm ảnh và Chủ sân gửi lại hồ sơ bị từ chối.
- Chạy test media/facility hiện có, bổ sung test cho thiếu hụt thực tế; chạy lint, TypeScript và E2E liên quan. Mock để thử lỗi; dùng backend/database test riêng cho tích hợp, không reset database dev/production.
- Smoke test qua HTTPS/Nginx trên môi trường deploy: bộ 10 ảnh gần giới hạn, ảnh còn sau restart/redeploy, kiểm quyền bằng ba role; thử restore database + media ở môi trường riêng.
- Cập nhật hướng dẫn deploy thành `60m` và tài liệu sở hữu hành vi nếu implementation có thay đổi; shared docs/schema qua review PR theo quy định repo.

## 5. Điều kiện hoàn tất

- [ ] Đã đối chiếu code và môi trường deploy, phân biệt phần có sẵn với phần bổ sung.
- [ ] Player xem đúng ảnh đã duyệt; không đọc được ảnh đề xuất.
- [ ] Chủ sân tạo/gửi lại hồ sơ, đổi/rút đề xuất và nhận lý do từ chối đúng quyền.
- [ ] Admin tạo cơ sở kèm ảnh, duyệt/từ chối và so sánh bộ ảnh đúng quy trình.
- [ ] Bộ ảnh cũ được giữ trong lúc chờ/từ chối; bộ mới xuất bản đồng bộ sau duyệt.
- [ ] Horizontal Slide hoạt động ở các vùng xem ảnh của ba role; mũi tên ẩn đúng biên, không quay vòng, hỗ trợ vuốt và bàn phím.
- [ ] Không phát sinh upload hoặc dữ liệu ảnh riêng cho từng sân.
- [ ] Upload đủ 10 ảnh hợp lệ qua Nginx; file được giữ qua restart/redeploy.
- [ ] Test liên quan, lint, TypeScript và kiểm tra responsive đạt; có kết quả thực chạy.
- [ ] Backup/restore database cùng media đã được xác minh; tài liệu phản ánh cấu hình cuối cùng.

## 6. Bàn giao dự kiến

Ghi ngắn gọn các file/luồng đã bổ sung, migration nếu có, thay đổi deploy, kết quả test thực chạy và phần chưa xác minh. Log, trace, screenshot và báo cáo từng lần chạy đặt ở `/tmp` hoặc thư mục artifact được ignore; không đưa vào Git. Không commit/push hay thay đổi VPS chỉ từ yêu cầu lập file kế hoạch này.
