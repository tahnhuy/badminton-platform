# Kế hoạch 25 — Bổ sung video cho bài viết, tin nhắn và đăng kèo

- **Ngày lập:** 12/12/2026.
- **Trạng thái:** IMPLEMENTED — người dùng cho triển khai ngày 12/12/2026; mặc định 100 MB / 2 video / 5 phút, Admin chỉnh được ba giới hạn khi bật gửi video.
- **Yêu cầu đã xác nhận:** người dùng muốn gửi video tại bài viết, tin nhắn và đăng kèo; một công tắc trong cấu hình Admin bật/tắt gửi video đồng thời cho cả ba khu vực.
- **Bối cảnh cập nhật:** server 1 core CPU, RAM 2 GB, ổ đĩa 20 GB theo ảnh người dùng cung cấp; dự án môn học, ưu tiên đủ dùng và triển khai gọn.
- **Quyết định triển khai:** mặc định 100 MiB/video, 2 video/lần, 5 phút/video; Admin chỉnh cả ba. MP4 H.264/AAC hoặc không audio; ảnh hoặc video riêng; FFmpeg/ffprobe kiểm tra, stream-copy bỏ metadata và tạo poster, không chuyển mã.
- **Phạm vi được ủy quyền:** cập nhật kế hoạch và triển khai; MP4 H.264/AAC, ảnh hoặc video riêng, FFmpeg/ffprobe kiểm tra/remux/tạo poster, không chuyển mã.

## 1. Mục tiêu và phạm vi

Cho người dùng chọn video từ thiết bị, xem trước, gửi và phát trong nội dung có quyền xem. Áp dụng đồng nhất tại:

| Khu vực | Luồng phải bao phủ |
| --- | --- |
| Bài viết | Tạo/xem/sửa/xóa bài chia sẻ; bài kết quả giải ở những thao tác hiện cho sửa nội dung; Bảng tin, chi tiết và Bài viết của tôi |
| Đăng kèo | Form tạo bài tìm người chơi, bản nháp, hiển thị bài/thẻ khám phá và chi tiết kèo ở các vị trí đang dùng ảnh |
| Tin nhắn | Hội thoại trực tiếp/nhóm, trang Tin nhắn và cửa sổ chat nổi; gửi lại, trích dẫn, thu hồi, đồng bộ realtime |

Giữ các quy tắc ảnh, tài liệu, đăng bài, tham gia kèo, thanh toán và quyền hiện có. Không mở rộng sang video avatar, ảnh cơ sở, bình luận, gọi video, livestream hay chỉnh sửa/cắt ghép video. Không thêm dịch vụ lưu trữ hoặc hàng đợi mới trong lần lập kế hoạch này.

## 2. Hiện trạng đã đối chiếu trong repository

| Thành phần | Hiện trạng và điểm cần thay đổi |
| --- | --- |
| Media dùng chung | `media_files.kind` và contract chỉ nhận `IMAGE`/`FILE`; state hiện là `READY`/`MISSING`. Chưa có metadata video |
| Lưu tệp | Kho private local filesystem; storage key chỉ cho đuôi ảnh và PDF/DOCX/XLSX/TXT; có ghi atomic và dọn orphan |
| Bài viết/kèo | Dùng quan hệ `post_images`, vị trí 1–4; parser ảnh dùng memory storage, tối đa 4 ảnh, 5 MB/ảnh |
| Tin nhắn | Có `message_attachments`; ảnh và tài liệu đã được hỗ trợ. Giới hạn hiện tại: tối đa 4 ảnh hoặc 1 tài liệu, không trộn hai nhóm |
| Download | `GET /api/v1/media/:id` kiểm tra quyền và stream toàn bộ tệp với HTTP 200; loại ngoài IMAGE được trả dạng tải xuống. Chưa có xử lý Range trong controller |
| Frontend | `PostComposer`, `RecruitmentComposer`, `ConversationRoomPane`, `MessageBubble`, các thẻ bài viết/kèo đang tách xử lý ảnh hoặc tài liệu |

Nguồn code chính:

- Backend: `contracts/PrivateMediaService.ts`, `services/media/PrivateMediaService.ts`, `shared/storage/private-media-storage.ts`, `controllers/media/MediaController.ts`, `middleware/private-image-upload.middleware.ts`, `middleware/message-upload.middleware.ts`.
- Persistence: `db/schema/media.ts`, `db/schema/social.ts`, `db/schema/messaging.ts`, repository Social/Media/Messaging tương ứng.
- Quyền: `services/social/post-media-access.ts`, các resolver media/report và kiểm tra membership Messaging hiện có.
- Tài liệu: [Schema DB](../architecture/database-schema.md), [Frontend](../architecture/frontend.md), [Social PRD](../features/social/prd.md), [Social Tech Design](../features/social/tech-design.md), [Messaging PRD](../features/messaging/prd.md), [Messaging Tech Design](../features/messaging/tech-design.md), [Matchmaking PRD](../features/matchmaking/matchmaking/prd.md), [Matchmaking Tech Design](../features/matchmaking/matchmaking/tech-design.md).

## 3. Quyết định triển khai theo ủy quyền 12/12/2026

Theo yêu cầu triển khai và điều chỉnh của người dùng: dùng các giá trị dưới đây; cả ba giới hạn video đều chỉnh được trong Admin.

| Quyết định | Đề xuất cho đợt đầu | Lý do/ảnh hưởng |
| --- | --- | --- |
| Định dạng | MP4, video H.264, âm thanh AAC hoặc không có âm thanh | Giới hạn một tập định dạng đầu ra/đầu vào rõ ràng; phải kiểm chứng trình duyệt mục tiêu |
| Dung lượng | Tối đa **100 MiB/video** (104.857.600 byte; UI ghi 100 MB) | Mức đề xuất cho demo, đủ rộng cho clip ngắn; lưu xuống đĩa theo luồng, không buffer cả video vào RAM |
| Thời lượng | Đề xuất tối đa **5 phút/video** | Nới cho nhu cầu môn học; dung lượng vẫn là giới hạn độc lập, không đảm bảo mọi clip 5 phút đều vừa 100 MB |
| Số lượng | Tối đa **2 video** cho một bài viết/kèo hoặc một tin nhắn | Cùng một chính sách cho cả ba khu vực; tổng dữ liệu video tối đa 200 MiB/lần gửi |
| Kết hợp media | Văn bản + tối đa 4 ảnh **hoặc** tối đa 2 video; tin nhắn giữ thêm lựa chọn 1 tài liệu hiện có, không trộn các nhóm | Nếu muốn ảnh và video cùng nội dung, phải điều chỉnh thiết kế quan hệ/thứ tự và các test tương ứng |
| Bài có nền màu | Giữ quy tắc kết hợp nền/media hiện có; không tự mở video + nền | Rà validation hiện tại trước khi cập nhật UI |
| Phát | Người dùng bấm phát, có controls/tua/toàn màn hình; không autoplay, không tải trước toàn bộ video | Tránh nhiều video cùng tải/phát khi cuộn feed/chat |
| MOV/HEVC/WebM | Chưa nhận trong đợt đầu; thông báo rõ khi chọn định dạng chưa hỗ trợ | Nếu cần nhận video trực tiếp từ camera iPhone, phải duyệt thêm chuyển mã và tài nguyên vận hành |

Áp dụng phương án đầu tiên trong cả ba nhóm: MP4 H.264, không trộn ảnh-video, FFmpeg/ffprobe không chuyển mã. MOV/HEVC để ngoài đợt này. Không dùng MIME/đuôi `.mp4` để kết luận codec tương thích.

### 3.1. Cơ sở chọn mức 100 MB × 2 video

- Đây là mức đề xuất theo quy mô demo, chưa phải kết quả benchmark hay mức tải đồng thời được bảo đảm. CPU/RAM không quyết định trực tiếp dung lượng từng tệp nếu upload/phát theo stream; dung lượng ổ đĩa và upload đồng thời mới là phần cần theo dõi.
- Một lần gửi đầy có 200 MiB video, chưa gồm multipart, poster và tệp tạm. Với phần lưu media khả dụng giả định 10 GiB sau khi dành chỗ cho OS/app/DB/log và khoảng trống vận hành, chỉ chứa khoảng 102 video ở mức tối đa hoặc 51 lượt gửi đầy; phải đo dung lượng trống thực tế trước deploy. Không xem toàn bộ ổ 20 GB là chỗ lưu video.
- Không chuyển mã hàng loạt trên server 1 core/2 GB. Đợt đầu ưu tiên nhận video đã tương thích, probe và tạo poster nhẹ; chỉ một tác vụ probe/poster chạy tại một thời điểm, hàng chờ có giới hạn. Không giữ transaction DB trong lúc chờ xử lý.
- Không thêm quota phức tạp theo tài khoản/ngày ở đợt đầu. Vẫn giới hạn byte thực, số tệp, timeout và từ chối rõ ràng khi ổ đĩa không đủ; không xóa nội dung đã gửi để lấy chỗ.
- Mặc định tối đa 200 MiB video/request. Do Admin có thể nâng tới 200 MiB × 4 video, proxy đề xuất body limit 820 MiB; backend luôn kiểm tra theo policy hiện hành, không mặc định cho phép chạm trần này. Timeout phải kiểm tra với đường truyền demo; không cấu hình timeout vô hạn.

### 3.2. Cấu hình Admin — một công tắc video toàn hệ thống

**Yêu cầu được người dùng cho triển khai; key, default và phạm vi thực thi dưới đây là thiết kế áp dụng.**

| Cấu hình | Giá trị/thiết kế đề xuất | Phạm vi |
| --- | --- | --- |
| Bật/tắt gửi video | Key `MEDIA_VIDEO_UPLOAD_ENABLED`, boolean, mặc định `true` khi phát hành chức năng | Một công tắc duy nhất cho bài viết, tin nhắn và đăng kèo |
| Dung lượng/số lượng/thời lượng | 100 MiB, 2 video và 5 phút như mục 3; dùng policy chung | Admin chỉnh cả ba số khi bật. Trần kỹ thuật: dung lượng 1–200 MiB, số video 1–4, thời lượng 1–30 phút; parser tối đa 800 MiB video/request, proxy đề xuất 820 MiB. Đây là giới hạn triển khai để giữ multipart/persistence hữu hạn, không quota theo ngày. |

- Đặt trong trang **Cấu hình hệ thống**, nhóm media dùng chung, nhãn “Cho phép gửi video”, mô tả “Áp dụng cho bài viết, tin nhắn và đăng kèo”. Dùng registry, lưu DB, phân quyền Admin, validation, audit và cơ chế cache/invalidation cấu hình hiện có; không tạo ba cờ riêng hoặc chỉ lưu trong trình duyệt.
- Khi **bật**: cả ba khu vực cho chọn/gửi video theo cùng policy. Khi **tắt**: ẩn hoặc khóa lựa chọn thêm video tại mọi composer, chat nổi và drag/drop; báo “Admin đang tạm tắt gửi video”. Ảnh, tài liệu và gửi văn bản vẫn theo quy tắc cũ.
- Backend là nơi thực thi: kiểm tra tại mọi endpoint nhận video (tạo/sửa bài, tạo kèo qua Social, gửi tin và mọi endpoint tương thích), không chỉ khóa UI. Dùng cùng service/policy đọc config; mã lỗi tắt video được định nghĩa trong Tech Design theo chuẩn lỗi hiện có.
- Tắt chỉ chặn **video mới**: video/poster đã gửi vẫn được xem/phát theo quyền hiện hành. Sửa văn bản/giữ video đã gắn hoặc xóa video vẫn được; thay video hay thêm media mới bị chặn. Không áp cờ upload vào download, không tự xóa hoặc chuyển video lịch sử sang MISSING.
- Chính sách request đang chạy: kiểm tra trước parse/upload để từ chối sớm khi nhận biết có video và kiểm tra lại ngay trước khi gắn media vào nội dung. Nếu giá trị đọc ở lần kiểm tra cuối đã là tắt, từ chối và dọn tệp mới; request đã qua lần kiểm tra cuối có thể hoàn tất. Không hứa hủy tức thời mọi request đã bắt đầu hoặc mọi stream đang phát.
- Tái sử dụng cơ chế cung cấp capability/config cho frontend, chỉ trả policy cần thiết; không lộ API quản trị cho Player. Khi config đổi, client áp dụng theo cơ chế refresh/cache hiện có; request bị backend từ chối phải giữ bản nháp, cho bỏ video để tiếp tục gửi phần còn lại.
- Nghiệm thu bật/tắt trên **cả ba** luồng, có ít nhất hai client; thử UI cũ đang mở, request tự tạo bỏ qua UI, thêm/thay/giữ/xóa video và retry. Không làm vô hiệu việc xem video cũ khi tắt.

## 4. Thiết kế kỹ thuật dự kiến

### 4.1. Schema và tương thích dữ liệu

- Mở rộng media kind với `VIDEO`; cập nhật check constraint và toàn bộ contract/type/mapping liên quan. Không gán video thành `FILE` để bỏ qua validation.
- Lưu metadata cần thiết: thời lượng, kích thước khung hình và liên kết poster nếu dùng. Định nghĩa đơn vị, nullable và constraint trong thiết kế schema trước khi sinh migration.
- Giữ `post_images` chỉ chứa ảnh; thêm `post_videos` làm nguồn liên kết duy nhất cho video bài viết/kèo. Không rename/backfill bảng ảnh lịch sử. Metadata duration_seconds/width/height và poster_storage_key nằm trong media_files, nullable cho media cũ.
- Bảo toàn ID media, thứ tự, soft-delete, quan hệ báo cáo và quyền tải của ảnh lịch sử. Nếu đổi tên bảng phải cập nhật cả raw SQL, test fixture, seed và resolver quyền.
- `message_attachments` tiếp tục liên kết media dùng chung; xác minh giới hạn vị trí và mọi nhánh IMAGE/FILE trước khi mở VIDEO.
- Đã đăng ký slot 0057 theo [migration-slot-log.md](migration-slot-log.md); migration sinh bằng Drizzle và kiểm tra không lệch schema.
- Cập nhật schema authoritative cùng migration; thay đổi tài liệu dùng chung đi qua PR được thành viên còn lại review trước merge theo `.agents/AGENTS.md`.

### 4.2. Nhận và kiểm tra video

- Giữ auth/CSRF/kiểm tra quyền ở đúng boundary. Áp dụng giới hạn body/file/parts trước khi xử lý tệp lớn.
- Không tăng parser ảnh dùng `memoryStorage()` lên 100 MB và coi là hoàn tất. Video upload vào thư mục tạm private với giới hạn tổng byte, số tệp, thời gian và cleanup khi ngắt kết nối.
- Kiểm tra loại container, codec, track, thời lượng, độ phân giải và dung lượng thực phía server; từ chối tệp giả MIME, hỏng, không giải mã được hoặc vượt giới hạn. Không tải URL bên ngoài do người dùng cung cấp để probe.
- Dùng FFmpeg/ffprobe binary theo phương án triển khai đã nêu; không thêm npm package. Timeout probe/poster 30 giây, stream-copy 90 giây; xử lý tối đa một pipeline/process, hàng chờ tối đa 4 request tính cả pipeline đang chạy. Thiếu binary trả 503; hướng dẫn cài trong docs/guides/video-runtime.md.
- Giới hạn kích thước khung hình, số track, thời gian probe/tạo poster và số tiến trình xử lý đồng thời. Loại metadata nhạy cảm bằng pipeline đã duyệt; không tuyên bố file an toàn chỉ vì probe thành công.
- Probe/remux/tạo poster trước transaction DB; chỉ giữ transaction ngắn để gắn media và nội dung. Giữ cơ chế staging/rollback: lỗi file, DB hoặc commit phải dọn cả video và poster; tệp sót được GC thu hồi.
- Đợt đầu không tự thêm trạng thái PROCESSING/FAILED. Nếu cần xử lý nền/chuyển mã, lập riêng thiết kế job, trạng thái bền vững, retry/idempotency và trải nghiệm chờ trước khi triển khai.

### 4.3. API và phát video có kiểm tra quyền

- Mở rộng multipart endpoint tạo/sửa bài và gửi tin hiện có; quy định rõ trường video, điều kiện loại trừ với images/file và nội dung chỉ có video. Giữ client cũ gửi ảnh hoạt động.
- Response bài giữ `images` và thêm `videos` gồm id/url/posterUrl/position/durationSeconds/width/height. PATCH dùng keepVideoIds, không truyền thì giữ hiện trạng. Tin nhắn giữ attachments, thêm kind VIDEO, posterUrl và durationSeconds; trích dẫn video có attachmentKind VIDEO.
- Mở rộng media endpoint hiện có để phục vụ video `inline`, MIME chính xác và kiểm tra quyền trên **mỗi** request, kể cả Range và poster.
- Hỗ trợ một byte range hợp lệ: 206, `Accept-Ranges`, `Content-Range`, `Content-Length` chính xác; range không thỏa trả 416 sau khi kiểm tra quyền. Định nghĩa cách xử lý malformed/multiple ranges và HEAD trong Tech Design, không tự thêm multipart-range streaming.
- Đọc theo đoạn từ ổ đĩa, không nạp toàn bộ video vào RAM cho mỗi lần phát/tua. Đóng stream khi client hủy.
- Giữ private/no-store và chống lộ thông tin: media không tồn tại/không có quyền vẫn theo quy tắc 404 hiện hành. Không đặt video/poster trong public static.
- Quyền video/poster kế thừa nội dung cha: bài ẩn/xóa/chặn, kèo riêng/bản nháp, thành viên chat bị gỡ, tin thu hồi, nhóm giải tán và quyền Admin xem báo cáo. Rà điều kiện nhiều access resolver dùng phép OR để không mở quyền nhầm.
- Không xóa vật lý media đang cần giữ làm bằng chứng báo cáo; cleanup bám chính sách hiện hành.

### 4.4. Giao diện bài viết và đăng kèo

- Bổ sung chọn video, preview, xóa khỏi bản nháp và lỗi dễ hiểu; upload theo lần submit hiện tại, giữ cơ chế chống trùng/retry đang có.
- Nếu dùng upload progress, xác định cách bổ sung progress qua transport dùng chung; không báo phần trăm giả khi transport hiện tại chưa cung cấp. Có trạng thái đang gửi và khóa gửi lặp.
- Tái sử dụng player private media dùng chung; rà `AuthorizedImage` và cách auth hiện tại trước khi chọn native video URL hay blob. Không tải cả video thành blob chỉ để render như ảnh.
- Trong feed/thẻ kèo, hiển thị poster + nút phát/thời lượng, tránh tải hàng loạt video. Trong chi tiết, cho phát/tua; chọn bố cục phù hợp video dọc/ngang, giữ tỉ lệ.
- Sửa bài giữ hoặc bỏ video theo thao tác rõ ràng; submit lỗi giữ bản nháp và tệp đang chọn. Không thay luật ai được sửa bài/kèo.
- Rà cả composer Social, form `RecruitmentComposer`, bài kết quả giải được sửa và các card mới/cũ. Không giả định sửa một `SocialPostCard` là đủ cho discovery của Matchmaking.
- Thu hồi object URL preview khi bỏ tệp/đóng form/unmount; dừng phát khi đóng hộp thoại. Đảm bảo keyboard, nhãn điều khiển, focus, trạng thái lỗi và responsive 390/1280px.

### 4.5. Giao diện và realtime tin nhắn

- Bổ sung bộ chọn video dùng chung bên cạnh composer và hỗ trợ drag/drop ở chat; giữ paste ảnh và tài liệu hiện có. Không tự hứa hỗ trợ paste video từ mọi clipboard.
- Tin video hiển thị player/poster, trạng thái gửi/thất bại/gửi lại và trích dẫn bằng nhãn “Video”; cập nhật preview tin cuối và thông báo phù hợp, không lộ URL private trong notification.
- Đảm bảo chat nổi và trang Tin nhắn dùng cùng renderer/hành vi; video không vượt khung hoặc tự phát khi mở hội thoại.
- WebSocket chỉ phát metadata sau commit; dữ liệu media đi qua HTTP có kiểm tra quyền. Event/catch-up/REST đồng nhất kiểu VIDEO.
- Gửi lại sau mất kết nối dùng cơ chế idempotency hiện có; không tạo hai tin/media cho cùng lần gửi. Thu hồi, ẩn tin, block hoặc bị gỡ khỏi nhóm tuân thủ quyền hiện hành, kể cả khi tua gây request Range mới.

## 5. Các đợt triển khai và điều kiện hoàn thành

| Đợt | Công việc | Kết quả để review |
| --- | --- | --- |
| V01 — Chốt thiết kế | Duyệt mục 3; cập nhật PRD/Tech Design Social, Messaging, Matchmaking và schema dự kiến | Contract, giới hạn, công cụ, migration strategy và tiêu chí test rõ ràng; không còn quyết định chặn |
| V02 — Nền media | Migration/type/storage, probe/poster, staging/cleanup, API phát Range, quyền và công tắc Admin toàn hệ thống | Video hợp lệ lưu/phát được; lỗi không rò tệp, bộ nhớ bị chặn và quyền được kiểm chứng |
| V03 — Social/kèo | Tạo/sửa/hiển thị video ở toàn bộ entry point trong mục 1 | Ảnh cũ tương thích; video có preview/phát; không đổi luật nghiệp vụ kèo |
| V04 — Messaging | Upload/video bubble, retry/idempotency, chat nổi, realtime/catch-up | Hai client gửi/nhận/phát được; thu hồi và thay đổi membership có hiệu lực |
| V05 — Hồi quy/bàn giao | Test đầy đủ, kiểm tra tải có giới hạn, tài liệu vận hành và rollback | Báo cáo kiểm chứng, migration an toàn, danh sách giới hạn đã biết |

Người dùng đã cho triển khai ngày 12/12/2026 theo phần quyết định cập nhật. Không tự đánh dấu tài liệu READY. Mỗi đợt phải giữ ứng dụng chạy được, ưu tiên nền phát media có quyền trước khi mở picker cho người dùng.

## 6. Ma trận kiểm thử

- **Validation/probe:** video hợp lệ có/không audio; file hỏng/giả MIME/codec không hỗ trợ; ranh giới byte/thời lượng/kích thước; nhiều tệp hoặc trộn media trái quy tắc; thiếu text nhưng có video; video + nền màu.
- **Persistence/lifecycle:** tạo/sửa/bỏ video, rollback DB/commit, hết dung lượng, upload đứt, probe timeout, orphan và poster; retry không nhân bản. Migration giữ nguyên ảnh/báo cáo cũ.
- **Quyền:** người lạ, chủ bài, người bị chặn, kèo riêng/bản nháp, thành viên bị gỡ, tin thu hồi, nhóm giải tán, Admin xem báo cáo; áp dụng cả video/poster/Range/HEAD.
- **HTTP player:** GET đầy đủ, range đầu/giữa/cuối, suffix/open-ended, 206/416, HEAD, byte chính xác, seek và hủy request. Không trả nội dung dù chỉ một byte trước khi xác thực quyền.
- **E2E:** đăng bài từ Bảng tin và Bài viết của tôi; tạo kèo; sửa bài được phép; gửi chat trực tiếp/nhóm/chat nổi; xem từ tài khoản thứ hai; lỗi upload/gửi lại; scroll nhiều video; responsive và bàn phím.
- **Hồi quy:** ảnh JPEG/PNG/WebP, tài liệu tin nhắn, idempotency cũ, report evidence, đăng/chốt/thanh toán kèo, media facility không bị mở video ngoài phạm vi.
- **Trình duyệt/vận hành:** kiểm tra Chrome desktop và Safari/iOS mục tiêu thực tế trước khi tuyên bố hỗ trợ; đo RAM/CPU/ổ đĩa với upload đồng thời và phát nhiều range trong giới hạn đã duyệt.
- **Lệnh kiểm tra:** build backend/frontend; Vitest unit và integration phù hợp; Playwright; lint/UI check; verify migrations. Dùng database test riêng, không reset dev để kiểm tra UI.

**Môi trường kiểm thử:** dùng các DB badminton_test_video_20261212 và badminton_test_video_final_20261212 riêng, không xóa/reset test DB cũ. DB dev gặp đúng hai tên lịch sử Tìm kèo cũ 0049/0050: đã chứng minh hash trùng 0054/0055, diễn tập trên bản phục hồi trước khi đổi chỉ tên hai dòng và áp dụng 0056/0057. Không sửa hash/SQL để bỏ qua lỗi; 86 bảng/cột cũ khớp count và content hash trước/sau.

## 7. Vận hành, phát hành và rollback

- Đối chiếu upload limit của Express/multer, reverse proxy/hosting, timeout và dung lượng thư mục private. Giá trị giới hạn phải đồng nhất backend/UI/hạ tầng; không đổi giới hạn ảnh/tài liệu ngoài chủ đích.
- Công cụ probe phải có hướng dẫn cài, phiên bản được duyệt, kiểm tra readiness và xử lý khi thiếu binary. Log thời gian xử lý, dung lượng và lỗi an toàn; không ghi buffer hoặc thông tin riêng tư vào log.
- Dùng công tắc Admin dùng chung ở §3.2 để rollout: ngừng nhận video mới vẫn giữ khả năng xem video đã có. Không tạo cờ riêng cho từng feature.
- Deploy schema tương thích trước khi bật writer mới. Không rollback về binary không đọc được VIDEO sau khi đã phát sinh dữ liệu; ưu tiên dừng upload mới và giữ reader tương thích. Không drop video/poster để rollback.
- Bàn giao PR gồm migration, code, test, tài liệu ngắn và kết quả xác minh. Artifact mỗi lần chạy lưu ngoài Git; không commit video thử lớn, log hoặc screenshot hàng loạt. Không commit/push/deploy nếu chưa được yêu cầu.

## 8. Tiêu chí nghiệm thu chung

1. Ba khu vực đều gửi video theo giới hạn đã duyệt, xem trước và phát/tua được bởi người có quyền.
2. Upload bị từ chối rõ ràng khi sai định dạng/codec/giới hạn; không gửi trùng hoặc mất bản nháp khi retry.
3. Mọi request video/poster đều giữ quyền của nội dung cha, không có đường public bỏ kiểm tra.
4. Ảnh, tài liệu và nội dung lịch sử hoạt động như trước; không đổi nghiệp vụ booking/matchmaking.
5. Không giữ video lớn trong RAM cho mỗi lần upload/phát; tài nguyên xử lý bị giới hạn và lỗi được dọn.
6. Một công tắc Admin bật/tắt gửi video áp dụng đồng thời cho bài viết, tin nhắn và đăng kèo; backend chặn upload mới nhưng video cũ vẫn xem được khi tắt.
7. Migration, test, tài liệu và kiểm chứng môi trường chạy hoàn tất; giới hạn chưa hỗ trợ được công bố đúng.

### Quyết định triển khai 12/12/2026

Dùng bảng `post_videos` riêng, giữ `post_images` chỉ chứa ảnh và không đổi ID/quan hệ ảnh cũ. Metadata VIDEO và poster storage key nằm trong `media_files`; poster dùng cùng quyền media cha. Policy chung thuộc domain Admin Cộng đồng nhưng mô tả rõ áp dụng toàn hệ thống. Ba giới hạn chỉnh được, mặc định 100–2–5; công tắc mặc định bật. Không thêm npm package; FFmpeg/ffprobe là runtime binary có timeout. Bài kết quả giải vẫn chỉ sửa văn bản như nghiệp vụ hiện có.

## 9. Kết quả triển khai và kiểm chứng — 12/12/2026

- V01–V05 hoàn tất trong working tree; chưa commit/push. Mặc định true/100/2/5, Admin sửa cả ba số khi bật. Dùng nhóm Cộng đồng nhưng công tắc/policy áp dụng cả bài viết, nhắn tin và đăng kèo.
- Đã kiểm tra: 291 unit test; 10 test tích hợp video/quyền và 4 test hồi quy Messaging; các suite Config Registry, Social author wall, Private Media đã qua. Migration verifier xác nhận 58 migration, không lệch schema; build hai phía và lint/UI check qua (còn các warning tồn tại trong repo).
- 94 E2E giả lập API qua; 6 ca video chạy lại sau sửa player/modal qua, có kiểm tra phát preview thật tại 390/1280px. Một E2E backend thật dùng hai phiên người dùng qua: Social upload/phát/Range, chat nhận video realtime/thu hồi và đăng kèo kèm video. Chrome desktop đã kiểm chứng; Safari/iOS chưa kiểm chứng, không tuyên bố đã hỗ trợ toàn bộ trình duyệt.
- Đã sửa player để khôi phục src sau vòng setup/cleanup của React StrictMode; nâng lớp modal Social để điều khiển video không bị chat nổi che. Trích dẫn tin video có nhãn Video, giữ quyền đọc và evidence theo media cha.
- FFmpeg/ffprobe local chạy qua runtime trong `.local-artifacts/video-runtime`, đường dẫn được cấu hình trong backend/.env (đều ngoài Git). CI/nightly có bước cài FFmpeg; hướng dẫn máy chủ tại docs/guides/video-runtime.md. Không triển khai lên máy chủ từ xa.
- DB dev local đã được sao lưu thành `.local-artifacts/db-backups/before-video-0057-20261212.dump` (664.313 byte). Phục hồi vào badminton_video_rehearsal_20261212, đổi đúng hai tên lịch sử có hash đồng nhất rồi áp dụng 0056/0057; làm tương tự trên dev sau khi diễn tập qua. Cả hai lần, 86 bảng/cột cũ khớp count và content hash trước/sau; không reset/seed dev và không đổi SQL/hash migration cũ.
- Giới hạn còn lại đúng phạm vi: MP4 H.264/AAC hoặc không audio; không MOV/HEVC/WebM, không chuyển mã, không trộn ảnh/video. Upload tiến trình dùng trạng thái đang gửi, không phần trăm giả. Các trần kỹ thuật và yêu cầu proxy/runtime được ghi ở mục 3.2 và hướng dẫn vận hành.

### Bổ sung kiểm tra ngay khi chọn video

- Cả bài viết, đăng kèo và tin nhắn kiểm tra policy, số lượng, dung lượng, container/sample description MP4 H.264/AAC và metadata thời lượng ngay khi chọn; kéo thả video vào chat dùng cùng kiểm tra. File lỗi không được thêm vào bản nháp và báo lỗi trước khi gửi.
- Trong lúc đọc metadata hiển thị trạng thái kiểm tra; giải phóng object URL khi xong hoặc hết hạn. Backend tiếp tục kiểm tra đầy đủ codec/track/dung lượng/thời lượng để chặn request bỏ qua frontend.

- Trong tin nhắn (trang đầy đủ và chat nổi), mục Video nằm trong menu dấu cộng cùng Ảnh/Tệp; vùng soạn chỉ hiển thị preview sau khi chọn video.

- Sửa responsive workspace tin nhắn: cố định shell theo visual viewport (chiều cao và offset khi mở bàn phím), khóa cuộn tài liệu trong workspace và giới hạn hàng grid để lịch sử cuộn độc lập; khôi phục cuộn trang khi rời tin nhắn. Kiểm tra resize liên tiếp 390/700/1280px, chiều cao 420–900px và giữ bản nháp.

- Bổ sung hồi quy viewport có scale khác 1: bỏ chiều cao pixel cũ và dùng `100dvh` khi zoom/giả lập responsive; đặt basis chiều cao 0 cho room/history để lịch sử dài không đẩy ô nhập khỏi khung. Ca kiểm thử thu nhỏ từ 700×900 xuống 390×480 tại scale 0.75 giữ ô nhập và bản nháp.
