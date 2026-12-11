# Dọn dữ liệu Tìm bạn chơi trên máy chủ

Hướng dẫn theo mã nhánh `feat/matchmaking-redesign`, ngày 11/12/2026. Chỉ chuẩn bị lệnh; trợ lý chưa truy cập hoặc chạy trên máy chủ. Đường dẫn, service và tên DB bên dưới theo [hướng dẫn CI/CD](cicd-github-actions-tong-quan.md) và [cấu hình PostgreSQL](deploy-inet-debian12-matbao.md); cần đối chiếu máy chủ thực tế trước khi chạy.

## Review cách xóa hiện tại

- Công cụ chỉ chọn `flow_version=1`, bài `MATCH_FINDING`, tạo trước mốc cắt. Không đặt lại DB, không suy bài Cộng đồng thành bài tìm người, không xóa buổi v2.
- Xem trước ghi tập ID và dấu nhận diện dữ liệu. Thực hiện chỉ lấy đúng các ID đó, kiểm tra lại phụ thuộc/nội dung dưới khóa, xóa các dòng con được phép rồi xóa yêu cầu/bài/trận liên quan trong cùng giao dịch. Dữ liệu đổi thì dừng/hoàn tác; chạy lại tập đã xóa trả 0, không tự quét thêm bài.
- Có đặt sân/tiền, đánh giá, kết quả, nhóm trò chuyện, ảnh, báo cáo, trận giải hoặc liên kết không rõ thì bị chặn. Không tự gỡ phụ thuộc, xóa sổ ví/tin nhắn hoặc tệp trên đĩa. Các bảng dùng chung chỉ xóa đúng ID được chọn, không dùng TRUNCATE.
- Local đã xóa 30 kèo, còn 46 có phụ thuộc. Máy chủ có tập/số lượng riêng; không tải tệp xem trước local lên để áp dụng.
- CLI kiểm tra tệp sao lưu tồn tại/không rỗng, **không tự sao lưu hoặc chứng minh phục hồi được**. Lượt local đã thử phục hồi và đối chiếu dữ liệu ngoài tập dọn của 86 bảng bằng bước kiểm chứng riêng; không mô tả CLI mặc định như có sẵn bước đối chiếu 86 bảng.
- Công cụ khóa các bảng bị xóa; để tránh ứng dụng/tiến trình nền đổi dữ liệu khi bảo trì, dừng service khi sao lưu, tạo tệp xem trước cuối và áp dụng. Không chạy một đợt CD khác trong cửa sổ này.

## 1. Mã mới phải được triển khai trước

Sau khi người dùng kiểm thử và cho phép đẩy/hợp nhất, CI/CD hiện có đưa mã mới lên máy chủ. Chỉ đẩy nhánh tính năng chưa làm máy chủ nhận phiên bản mới; workflow deploy sau khi main được cập nhật và các kiểm tra đạt. Theo tài liệu `deploy.sh` sẽ sao lưu và chạy `node dist/db/migrate.js`, gồm 0049/0050, trước khi chuyển phiên bản. Kiểm tra nhật ký triển khai, không mặc định chạy lại di trú thủ công.

Bằng tài khoản `smashpro`:

```bash
cd /srv/smashpro/current/backend
test -f dist/scripts/matchmaking-cleanup.js
node --check dist/scripts/matchmaking-cleanup.js
```

Gói CD chỉ mang `dist` và dependency production. Lệnh dọn là `node dist/scripts/matchmaking-cleanup.js`; `npm run matchmaking:cleanup` gọi `tsx src/...` nên không phải lệnh cho gói máy chủ hiện tại. `.env` tại thư mục backend phải trỏ đúng cấu hình dùng thật; công cụ ưu tiên `DATABASE_URL`, rồi `DIRECT_URL`.

## 2. Chọn mốc, tạo thư mục riêng và dừng dịch vụ

Chạy từng bước và kiểm tra kết quả; nếu một lệnh lỗi thì dừng, không chuyển sang lệnh xóa. Các biến dưới dùng trong cùng phiên shell tài khoản `smashpro`:

```bash
cd /srv/smashpro/current/backend
umask 077
cleanup_run_dir=$(mktemp -d /srv/smashpro/cleanup-XXXXXX)
cleanup_cutoff='2026-12-11T00:00:00+07:00'
printf 'Thu muc dot don: %s\n' "$cleanup_run_dir"
test -f /usr/local/sbin/smashpro-backup
sudo systemctl stop smashpro
sudo /usr/local/sbin/smashpro-backup
```

Mốc trên là ví dụ bảo thủ giống lượt local: không gồm dữ liệu tạo sau 00:00 ngày 11/12. Nếu muốn mốc khác, chọn thời điểm thật của đợt chuyển đổi và xem lại tập ID; không tự coi ngày hiện tại hoặc mọi kèo trên máy chủ đều là dữ liệu thử. Chưa có lệnh xóa ở bước này.

`smashpro-backup` là công cụ quản trị trong hướng dẫn CD, cần xác nhận đã được cài trên máy chủ và xem đường dẫn bản sao lưu nó trả về. Nếu chưa có công cụ, quản trị viên dùng quy trình sao lưu ở hướng dẫn triển khai; không tiếp tục chỉ với một tệp rỗng. Service được dừng ở đây gồm API, WebSocket và worker trong một tiến trình theo cấu hình dự án.

## 3. Quản trị viên thử phục hồi và cấp quyền đọc đúng tệp dump

Bước này cần người có quyền Docker/DB quản trị. Tài khoản `smashpro` chỉ có sudo giới hạn trong thiết kế CD; không cấp thêm quyền Docker chỉ để chạy dọn.

Trong shell quản trị, thay hai đường dẫn bằng kết quả thật từ bước 2. Ví dụ DB/user `smashpro`, service Docker `postgres` theo hướng dẫn dự án:

```bash
(
set -eu
cleanup_run_dir='/srv/smashpro/cleanup-THAY_MA_DOT'
cleanup_source_dump='/srv/smashpro-backups/THAY_THU_MUC/database.dump'
cleanup_check_db="smashpro_cleanup_check_$(date +%Y%m%d%H%M%S)"
test -s "$cleanup_source_dump"
cd /srv/smashpro-infra
docker compose exec -T postgres createdb -U smashpro "$cleanup_check_db"
docker compose exec -T postgres pg_restore -U smashpro -d "$cleanup_check_db" --exit-on-error --no-owner --no-privileges < "$cleanup_source_dump"
docker compose exec -T postgres psql -U smashpro -d "$cleanup_check_db" -v ON_ERROR_STOP=1 -c "SELECT (SELECT count(*) FROM users) AS users, (SELECT count(*) FROM posts WHERE type='FREE') AS community_posts, (SELECT count(*) FROM facilities) AS facilities, (SELECT count(*) FROM tournaments) AS tournaments;"
install -o smashpro -g smashpro -m 600 "$cleanup_source_dump" "$cleanup_run_dir/database.dump"
)
```

Chỉ tiếp tục khi phục hồi/kiểm tra thành công. Tên DB tạm được tạo riêng, không phục hồi đè lên DB đang phục vụ. `pg_restore --list` đơn thuần không thay thế việc thử phục hồi. Nếu DB/user/service thực tế khác thì chỉnh đúng thông tin đã xác minh; không dùng `badminton_db` local để đoán DB production.

Thư mục sao lưu gốc theo hướng dẫn có quyền riêng tư cho quản trị; bản `database.dump` cấp riêng cho chủ ứng dụng ở thư mục 0700 giúp `--backup-file` đọc được mà không mở quyền toàn bộ kho sao lưu. Không sao chép các tệp mật khẩu vào tài liệu hoặc chat.

## 4. Tạo bản xem trước cuối và kiểm tra tập xóa

Quay lại shell `smashpro` ở bước 2, giữ nguyên `cleanup_run_dir` và `cleanup_cutoff`:

```bash
cd /srv/smashpro/current/backend
NODE_ENV=production node dist/scripts/matchmaking-cleanup.js --before "$cleanup_cutoff" --out "$cleanup_run_dir/preview.json"
node -e 'const fs=require("node:fs");const p=JSON.parse(fs.readFileSync(process.argv[1],"utf8"));console.log(JSON.stringify({target:p.target,cutoff:p.cutoff,eligible:p.eligible.map(r=>({requestId:r.requestId,postId:r.postId,matchIds:r.matchIds})),blocked:p.blocked},null,2))' "$cleanup_run_dir/preview.json"
```

Kiểm tra `target.host/port/database`, mốc cắt, từng ID được phép và lý do bị chặn. Số máy chủ không cần giống local 30/46. Chỉ `eligible` được đề xuất xóa; `blocked` sẽ giữ. Nếu tập không đúng ý thì dừng, không chỉnh JSON/dấu nhận diện để bỏ qua chặn. Tệp đầu ra không ghi đè tệp đã tồn tại; khi lập đợt mới chọn tên/thư mục mới.

## 5. Thực hiện sau khi đã xem và đồng ý tập máy chủ

Ví dụ dưới xác nhận DB `smashpro` theo cấu hình triển khai trong repo. Chỉ dùng tên đó khi `target.database` ở bước 4 thực sự là `smashpro`; nếu khác phải đối chiếu cấu hình trước khi thay tham số.

```bash
NODE_ENV=production node dist/scripts/matchmaking-cleanup.js --apply "$cleanup_run_dir/preview.json" --confirm-database smashpro --backup-file "$cleanup_run_dir/database.dump"
```

Công cụ trả số kèo đã dọn. Gặp lỗi thì dừng kiểm tra; giao dịch xóa được hoàn tác khi lỗi xảy ra trong giao dịch. Nếu chưa thể tiếp tục bảo trì, kiểm tra trạng thái giao dịch rồi khởi động lại service bằng `sudo systemctl start smashpro`; không để dịch vụ dừng vô thời hạn chỉ vì đang chờ xử lý lỗi. Không tự xóa phụ thuộc hoặc chạy seed/reset để vượt lỗi.

## 6. Kiểm tra sau dọn rồi bật dịch vụ

```bash
NODE_ENV=production node dist/scripts/matchmaking-cleanup.js --before "$cleanup_cutoff" --out "$cleanup_run_dir/after.json"
node -e 'const fs=require("node:fs");const p=JSON.parse(fs.readFileSync(process.argv[1],"utf8"));console.log(JSON.stringify({target:p.target,eligible:p.eligible.length,blocked:p.blocked.length},null,2))' "$cleanup_run_dir/after.json"
sudo systemctl start smashpro
systemctl status smashpro --no-pager
curl -fsS http://127.0.0.1:3000/health
```

Đối chiếu tài khoản, bài Cộng đồng/bình luận/cảm xúc, sân, giải, đặt sân, sổ ví, tin nhắn với kiểm kê/sao lưu trước dọn; kiểm tra tạo kèo mới và các trang liên quan. `/health` chỉ là kiểm tra tiến trình HTTP, không chứng minh dữ liệu đã khớp. Giữ tệp xem trước, kết quả kiểm tra và bản sao lưu ở nơi riêng tư, ngoài Git. Dọn DB tạm kiểm chứng sau khi hoàn tất theo quy trình quản trị, không xóa nhầm DB đang dùng.

Các kèo bị chặn còn nguyên sau lệnh. Muốn xử lý tiếp cần quyết định riêng với các lịch sử liên quan; công cụ này không làm trang tìm người sạch mọi bản ghi bằng cách xóa lan sang lịch sử được bảo vệ.
