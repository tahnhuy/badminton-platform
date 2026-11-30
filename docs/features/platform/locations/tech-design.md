# Danh mục địa phương

Phạm vi được người dùng phê duyệt trong hội thoại ngày 2026-11-30: thay nhập địa phương tự do bằng lựa chọn từ danh mục; lưu mã; áp dụng tất cả form/bộ lọc liên quan. Người dùng chọn cấu trúc hiện hành tỉnh/thành → phường/xã, giữ quận/huyện cũ để tham khảo. Đây là đặc tả gọn của thay đổi đã được yêu cầu, không mở rộng quyền sửa địa chỉ hoặc thay đổi quy trình duyệt.

## Dữ liệu và nguồn

Schema duy nhất: [database-schema.md](../../../architecture/database-schema.md), phần “Administrative locations”. Snapshot thực thi `backend/src/shared/locations/catalog.json` có version `vn-2025-07`, 34 tỉnh/thành và 3.321 phường/xã/đặc khu, lấy ngày 2026-11-30 từ [Province Open API v2](https://provinces.open-api.vn/). Tên tỉnh/thành hiển thị bỏ tiền tố; tên phường/xã giữ tiền tố. Mã chuỗi giữ số 0 đầu. Việc đối chiếu tên tỉnh cũ dựa trên [Nghị quyết 202/2025/QH15](https://chinhphu.vn/?classid=1&docid=213930&pageid=27160). Snapshot lưu trong repository, không gọi dịch vụ ngoài lúc chạy. Cập nhật snapshot cần migration mới, kiểm tra số lượng/mã/quan hệ, không sửa migration đã áp dụng.

## Hợp đồng

- `GET /api/v1/locations` công khai trả `{ data: { version, source, retrievedAt, provinces: [{code,name,aliases}], wards: [{code,name,provinceCode}] } }`, cache công khai 24 giờ. Client dùng React Query với một query dùng chung.
- Các request ghi giữ `city`, `ward`, `district` để tương thích tên thuộc tính hiện có. Form gửi mã qua `city`/`ward`, `district=''`. Server nhận mã hoặc tên/bí danh đầy đủ xác định được; trả/lưu tên chuẩn và `provinceCode`/`wardCode`. Không lưu chuỗi tìm kiếm của ô chọn. Phường/xã bắt buộc khi tạo hoặc đề xuất địa chỉ mới. Quận/huyện không nhận giá trị mới.
- Các bộ lọc sân, cơ sở admin và kèo dùng `city` = mã tỉnh/thành (tên/bí danh cũ còn được tiếp nhận), `ward` = mã phường/xã. API kiểm tra ward thuộc city. Repository so sánh mã chính xác. Tham số `district` của liên kết cũ vẫn tìm trên dữ liệu lịch sử; giao diện mới không tạo bộ lọc quận/huyện.
- Đổi tỉnh/thành xóa phường/xã và bộ lọc quận/huyện cũ. Xóa bộ lọc tỉnh cũng xóa phường/xã. Tìm kiếm hỗ trợ không dấu và bí danh `HN`, `HCM`, tên tỉnh cũ; chưa chọn thì không phát sinh thay đổi giá trị. Khi danh mục lỗi, hiển thị thử lại; không mở nhập tự do.
- Chủ sân vẫn gửi đề xuất địa chỉ để admin duyệt. Chỉ cập nhật metadata không bắt buộc người dùng sửa địa chỉ cũ. Các proposal lịch sử vẫn được duyệt theo snapshot ban đầu; không coi ward cũ là mã ward hiện hành.

## Chuyển đổi và vận hành

Migration `0046_administrative_locations.sql` tạo danh mục, cột mã nullable, FK tỉnh/phường và chỉ mục; lưu bản gốc của địa chỉ cũ vào `legacy_address`. Chỉ gán mã tỉnh/thành khi khớp tên hoặc bí danh chính xác. Không gán mã phường/xã từ tên cũ vì thay đổi ranh giới có thể làm phép đối chiếu sai. Bản ghi không có `ward_code` cần xác nhận thủ công; không xóa hoặc đoán địa chỉ. Địa chỉ cũ và đề xuất đang chờ duyệt không bị chặn chỉ vì chưa được chuẩn hóa. Trigger đồng bộ tên cho địa chỉ có mã hiện hành; import lịch sử chỉ đối chiếu tỉnh và giữ ward cũ chưa xác nhận.

Chạy `npm run locations:audit --prefix backend` để lấy ID cần xác nhận, không in thông tin liên hệ. Admin thấy nhãn cần xác nhận địa chỉ; chủ sân có form đề xuất hiện hành. Kiểm tra kết quả trên test DB trước; sao lưu dev DB trước khi migrate. Không seed/reset dữ liệu dev. Thay đổi schema/shared docs vẫn phải qua PR review trước merge theo `.agents/AGENTS.md`.

## Kiểm tra

- Unit: mã duy nhất, parent hợp lệ, bí danh, từ chối tên lạ, phường sai tỉnh, cập nhật metadata không sinh district mặc định.
- API/DB: catalog công khai, tạo và duyệt địa chỉ lưu mã/tên chuẩn, filter theo mã, FK từ chối cặp sai, proposal lịch sử còn dùng được.
- Browser: chọn có tìm kiếm, gõ HN chưa làm đổi bộ lọc, đổi tỉnh xóa ward, URL/back/reload, form hợp tác, admin, kèo, 390/1280 px; lỗi danh mục và thử lại.

## Kết quả triển khai 2026-11-30

- Migration áp dụng thành công trên dev + test; `verify:migrations` xác nhận 47 migration, không có schema diff. Backup dev đã kiểm tra tại `.local-artifacts/db-backups/badminton-before-locations-20261130.dump`.
- Audit dev lưu tại `.local-artifacts/locations-audit-20261130.json`: 59 cơ sở, 25 sân ngoài hệ thống thiếu mã ward hiện hành; tất cả có province đối chiếu được. Dữ liệu gốc và quận/huyện cũ được giữ, không tự gán ward.
- Backend/frontend build, frontend lint/check:ui, 243 unit test, 105 kiểm thử API/integration của 6 suite liên quan và 72 browser test đạt. Suite owner-management chạy lại sau khi cập nhật fixture từ ward nullable sang địa chỉ hiện hành bắt buộc. Browser bao gồm mobile/desktop, lỗi danh mục và retry, chỉ áp dụng sau chọn, bàn phím, URL/back/reload. Kiểm tra thêm form hợp tác với API + DB dev thực tế ở 390/1280, không gửi form hoặc tạo dữ liệu.
- Lệnh tái kiểm tra: `npm run test:unit --prefix backend`; `npm test --prefix backend -- src/__tests__/locations-api.test.ts src/__tests__/owner-management.test.ts src/__tests__/partnership-requests.test.ts src/__tests__/admin-facilities.test.ts src/__tests__/booking-availability.test.ts src/__tests__/matchmaking-lifecycle.test.ts`; `npm run test:e2e:locations --prefix frontend`.
