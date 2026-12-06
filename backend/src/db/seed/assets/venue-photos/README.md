# Ảnh địa điểm cho seed

Cập nhật ngày 2026-12-06. Bộ ảnh có **132 ảnh JPEG cho 49/54 địa điểm Google Places được import**. File nguồn có 58 địa điểm; 4 địa điểm thiếu giờ mở cửa không được import. Cùng 3 cơ sở demo ACTIVE, bộ seed có 57 cơ sở ACTIVE. Hai cơ sở demo chờ duyệt/bị từ chối không nằm trong số 57 này.

Danh mục [facility-photo-sources.json](../../data/facility-photo-sources.json) lưu tên, địa chỉ, Google place ID, file ảnh, trang nguồn và URL ảnh gốc. Các ảnh được ghép theo place ID, không phụ thuộc thứ tự bản ghi hoặc ID trong database. Nguồn công khai mô tả ảnh của địa điểm; đây không phải xác nhận từ chủ sân. Không thay đổi tên, địa chỉ hay giờ hoạt động để khớp nguồn ảnh.

Ảnh tải về được giữ nguyên watermark, chuyển JPEG và thu nhỏ tối đa 1200 px, quality 82. Seed đọc file local, không gọi mạng và không hotlink. Các trang nguồn không cung cấp giấy phép tái sử dụng chung như bộ Pexels; danh mục nguồn không phải giấy phép sử dụng ảnh.

## Cách seed dùng ảnh

- Cơ sở import có ảnh: ảnh theo địa điểm đứng đầu, ảnh đầu tiên làm ảnh bìa. Nếu chưa đủ 3 ảnh, bổ sung ảnh minh họa Pexels để giữ chính sách upload hiện hành. Có 13 địa điểm cần ảnh minh họa bổ sung.
- Năm cơ sở chưa có ảnh phù hợp: tiếp tục dùng ảnh minh họa Pexels, ghi `note` trong danh mục.
- Năm cơ sở demo hư cấu và các đề xuất đổi ảnh phục vụ kiểm thử tiếp tục dùng bộ Pexels có giấy phép tại [facility-photos/ATTRIBUTION.md](../facility-photos/ATTRIBUTION.md).

Các ảnh minh họa bổ sung không phải ảnh chụp tại cơ sở. Không coi toàn bộ gallery là ảnh thực tế đã xác minh.

## Năm địa điểm cần ảnh từ chủ sân hoặc nguồn rõ hơn

| Địa điểm | Kết quả tìm kiếm |
|---|---|
| Sân cầu Tân bình, Phan Thúc Duyện | Nguồn cùng tên trên Sportnet là sân ở Dĩ An; đã loại ảnh đó. Chưa xác định được album tại đúng địa chỉ seed. |
| VNB Sports, 39 Đường số 65 | [Nguồn chính thức](https://shopvnb.com/vnb-q7) xác định đây là cửa hàng. Chưa có ảnh sân đúng địa điểm để thay thế. |
| Trung tâm văn hóa TDTT Bình Tân, 5 Bùi Tư Toàn | [Nguồn tổng hợp](https://thegioicaulong.com.vn/san-cau-long-quan-binh-tan) gắn tên này với 565 Kinh Dương Vương; không gán album khi địa chỉ chưa khớp. |
| Dạy cầu lông cơ bản, nâng cao Tân Bình, Tân Phú, Hẻm 158 Hoàng Hoa Thám | Bản ghi lớp dạy cầu lông; chưa xác định được sân và ảnh riêng. URL seed là Street View, không phải ảnh sân trong nhà. |
| TTDT Tân Bình, 9 Phạm Văn Hai | [Nguồn tổng hợp](https://thegioicaulong.com.vn/san-cau-long-quan-tan-binh) khớp địa chỉ nhưng chưa có album lấy được. Một số nguồn khác gắn cùng tên với 448 Hoàng Văn Thụ; không lấy ảnh chi nhánh đó. |

## Bổ sung ảnh sau này

Thêm JPEG vào thư mục này và ghi nguồn vào entry có place ID tương ứng trong danh mục. Thứ tự `photos` quyết định ảnh bìa. Không đưa ảnh sân khác vào entry chỉ vì tên gần giống. Khi có ảnh thật cho entry đang thiếu, xóa `note` cũ. Cập nhật số lượng trong tài liệu này khi thay bộ ảnh.

Các thay đổi được dùng trong lần chạy seed kế tiếp. Không reset database đang có dữ liệu chỉ để cập nhật ảnh.

Kiểm tra tài nguyên độc lập với database:

```sh
cd backend
npm run test:unit -- src/__tests__/seed-facility-photos.test.ts
```
