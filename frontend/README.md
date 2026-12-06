# Frontend SmashPro

Frontend dùng React, TypeScript và Vite. Hướng dẫn này giúp người mới tìm đúng nơi phát triển chức năng và hiểu phần giao diện mới đang cùng tồn tại với CSS cũ.

Tài liệu chi tiết và quy ước chính thức nằm trong [kiến trúc frontend](../docs/architecture/frontend.md), [coding conventions](../docs/architecture/conventions.md) và [tech stack](../docs/architecture/tech-stack.md). [Kế hoạch chuyển đổi](../docs/architecture/plans/refactor_FE_add_lib/frontend-modernization-review-plan.md) ghi các màn đã chuyển và phần còn lại.

## Tìm code ở đâu

| Vị trí | Nội dung |
| --- | --- |
| `src/app/` | Router, providers toàn ứng dụng và đường dẫn trang chủ theo vai trò |
| `src/features/<capability>/` | Trang, component, hook, service và kiểu dữ liệu riêng của từng chức năng |
| `src/components/ui/` | Primitive shadcn/Radix như Button, Input, Dialog, DropdownMenu |
| `src/components/common/` | UI ghép dùng chung: PageContainer/PageHeader, ContentPanel, DataTable, FilterToolbar, ConfirmDialog |
| `src/shared/` | HTTP client, auth guard, hook và utility dùng chung; `shared/utils/cn.ts` ghép class |
| `src/index.css` | Entry CSS: Tailwind, token thiết kế và vài mặc định phần tử trong `base` |
| `public/` | Asset tĩnh được phục vụ trực tiếp |
| `e2e/` | Test Playwright và fixture được bảo trì |
| `dist/` | Kết quả sinh bởi `npm run build`; sửa giao diện trong `src/` |

## CSS và giao diện hiện tại

`main.tsx` import `index.css` một lần. File này nạp Tailwind CSS v4 và `tw-animate-css`, khai báo token màu/font/bo góc/đổ bóng, ánh xạ token semantic của component và đặt vài mặc định phần tử (màu `body`, con trỏ của nút, thanh cuộn) trong `@layer base`.

Thứ tự layer hiện có:

```text
theme → base → components → utilities
```

Layer quyết định ưu tiên CSS: class Tailwind (utilities) luôn thắng các mặc định trong `base`. Lớp `legacy` và các biến CSS cũ (`--bg-app`, `--text-primary`…) đã bỏ ở đợt giao diện 2 (2026-11-30).

Giao diện đã chuyển dùng class Tailwind ngay trong component, với token như `bg-background`, `bg-card`, `text-foreground`, `text-muted-foreground`, `bg-primary`, `border-border`. Primitive dùng Radix/shadcn; icon phổ thông dùng lucide, chuyển động dùng Motion và thông báo nổi dùng Sonner. Ví dụ cách ghép trang có sẵn ở `components/common/page-layout.tsx`; các biến thể nút ở `components/ui/button-variants.ts`.

Token chung trong `index.css` tác động nhiều màn. Bố cục hoặc style riêng của một trang nằm trong class của component tương ứng; thêm biến thể dùng chung ở component khi có nhu cầu tái sử dụng. Giá trị động như vị trí chat nổi, độ rộng cột hoặc zoom ảnh vẫn có thể đi qua style/CSS variable/Motion theo quy ước hiện có.

## Phần giao diện cũ

Đợt giao diện 2 (2026-11-30) chuyển nốt hai trang đặt sân (`SelectDatePage`, `FacilityDetailPage`), xóa các trang placeholder, bỏ `@layer legacy` cùng biến CSS cũ và thay `Icons.tsx` bằng lucide (logo quả cầu nằm ở `components/common/shuttlecock-icon.tsx`). Mọi file giao diện giờ dựng bằng class Tailwind và token; `check:ui` kiểm tra các file trong `ui-check.config.json`. Không thêm file CSS hay biến CSS kiểu cũ.

## Khi làm một trang hoặc chức năng mới

1. Đọc PRD/Tech Design của chức năng và phần thiết kế trong `frontend.md`; đặt code riêng ở `features/<capability>/` và ghép route tại `app/router.tsx`.
2. Dùng lại primitive ở `components/ui/` và UI chung ở `components/common/`. UI chỉ phục vụ một chức năng ở trong feature; hook/utility thật sự dùng chung ở `shared/`.
3. Viết giao diện bằng Tailwind và token hiện có. Khi sửa một màn cũ, kiểm tra các consumer trước khi xóa CSS hoặc component cũ.
4. Giữ phần trình bày tách khỏi service/API, quyền và xử lý nghiệp vụ. Chọn thư viện theo nhu cầu chức năng; việc thư viện đã cài không có nghĩa mọi form/data hook hiện tại phải viết lại.
5. Theo quy ước DS01, thêm file UI đã dựng lại vào `ui-check.config.json` và kiểm tra responsive, bàn phím/focus, loading/error/empty của phần thay đổi.

## Chạy và kiểm tra

Thiết lập môi trường/backend theo [README gốc](../README.md). Từ thư mục gốc, `npm run dev` khởi động cả backend và frontend. Các lệnh dưới đây chạy trong thư mục `frontend/`:

```bash
npm run dev       # Chỉ chạy Vite frontend
npm run build     # TypeScript và build production
npm run lint      # Oxlint và check:ui
npm run check:ui  # Kiểm tra quy ước giao diện DS01
```

`check:ui` hiện kiểm tra các file trong danh sách `migrated` và phát hiện stylesheet CSS mới ngoài danh sách cho phép; nó không tự bao phủ mọi file UI mới. Hướng dẫn này mô tả cấu trúc và cách làm hiện tại; nguồn quy ước chi tiết vẫn là các tài liệu liên kết ở đầu file.
