# Social Feed — Technical Design

## Bảng tin và danh sách kèo theo code hiện tại — 2026-11-08

Bảng tin luôn loại bài tìm kèo có recruitment.status = MATCHED, kể cả includeEnded=true. GROUP mở tuyển lại về OPEN được xuất hiện lại nếu thỏa các bộ lọc khác. includeEnded chỉ bỏ điều kiện đã kết thúc/qua giờ, không bỏ điều kiện loại MATCHED. Bài vẫn truy cập qua đường dẫn trực tiếp nếu có quyền; không xóa bài, reaction hoặc comment. Đây là hành vi working tree được người dùng yêu cầu đồng bộ vào tài liệu, thay thế mô tả cũ cho rằng includeEnded có thể trả mọi kèo đã kết thúc.

“Kèo của bạn” gồm cả kèo làm chủ và kèo đã được nhận tham gia, hiển thị vai trò và trạng thái thực tế, không chỉ kèo OPEN.

---

## Ảnh hưởng từ giải đấu và trình độ — 2026-11-08

Theo [PROJECT-BRIEF.md](../../../PROJECT-BRIEF.md), quyết định ngày 2026-11-08: chỉ giải chuyên nghiệp là cơ sở nâng trình; giải phong trào không tính rank và người tham gia không cần tài khoản. Thành tích giải chuyên nghiệp phải được lưu/hiển thị trên Social và trang cá nhân. Hình thức hiển thị, quyền công khai và xử lý kết quả sửa/hủy còn TBD; chưa có API/schema mới được duyệt. Các yêu cầu dùng rating để tự nâng trình được thay thế; lịch sử dữ liệu không bị xóa trong lần cập nhật tài liệu này.

---

## Tách Cộng đồng và Tìm đối thủ — 2026-11-22

Theo `docs/plans/17_tach-cong-dong-va-tim-doi-thu.md`:

- Cộng đồng (`/feed`) cố định `type=FREE`; Tìm đối thủ (`/matchmaking`) dùng cùng `GET /posts` với `type=MATCH_FINDING` và các bộ lọc recruitment.
- `GET /posts` thêm `sort=newest|upcoming` (tùy chọn). `upcoming` sắp theo `matchmaking_requests.start_at` tăng dần, tie-break `posts.id`, thực hiện trước `LIMIT/OFFSET`; bỏ trống giữ `published_at DESC, id DESC`.
- Bài `FREE` hiển thị cảm xúc và bình luận. Bài `MATCH_FINDING` không nhận tương tác xã hội mới: `PUT /posts/:id/reaction`, `POST /posts/:id/comments` và `GET /posts/:id/comments` trả `409 SOCIAL_INTERACTION_NOT_ALLOWED` sau khi kiểm tra visibility (bài không có quyền vẫn `404 SOCIAL_POST_NOT_FOUND`). Dữ liệu cảm xúc/bình luận cũ được giữ trong DB; `DELETE /posts/:id/reaction`, xóa bình luận cũ và Admin hide vẫn được phép để dọn dẹp/kiểm duyệt mà không mở lại việc tạo tương tác.
- `GET /matchmaking-requests` nhận thêm `role=host|member`; bỏ trống giữ phạm vi chủ-hoặc-thành-viên hiện có. `role` được áp dụng trước khi đếm và phân trang.

---

## Chặn và thông báo tương tác — 2026-11-23

- Chặn hai chiều ẩn bài `FREE` và bài `MATCH_FINDING` của cặp người chơi khỏi feed, chi tiết qua link, comments, reactions, media và link thông báo (404 trung tính `SOCIAL_POST_NOT_FOUND`). Feed lọc tác giả bị chặn trong SQL trước `COUNT`/`LIMIT` để phân trang đúng.
- Ngoại lệ: bài `MATCH_FINDING` gắn với membership `PENDING`/`ACCEPTED` hiện có của người xem vẫn đọc được; nó không xuất hiện lại trong feed khám phá.
- Comment/reaction của người bị chặn trên bài của người thứ ba vẫn hiển thị bình thường (không ẩn toàn cục).
- Reaction của người khác trên bài `FREE` tạo `SOCIAL_POST_REACTED` cho chủ bài trong cùng transaction; tối đa một thông báo cho mỗi cặp (bài, người thả). Comment vẫn dùng `SOCIAL_POST_COMMENTED`.

---

## 1. Metadata

```text
Status: Ready
Owner: Tech Lead
PRD: docs/features/social/prd.md
Scope: Posts (free and the content part of match-finding posts), post images, reactions, comments, feed query, author edit/delete, Admin hiding, quotas, private media storage shared with Messaging
Decision Status: Approved (human owner, final Phase 2 review, 2026-10-31)
```

Ready. Explicitly approved by the human owner on 2026-10-31 after the final Phase 2 review; not implemented.

## 2. Context

The Social PRD defines the feed and interactions. Recruitment for match-finding
posts is owned by Matchmaking (Matchmaking Tech Design §24). This design adds a
`social` capability to the monolith and a private media store that Messaging
reuses.

## 3. Technical Problem

- A match-finding post spans two modules but must be created, deleted and read
  consistently without two sources of truth.
- Images must be visible only to signed-in Players who may see the post, and hidden
  content must never be reachable, while the current `/uploads` is public static.
- Per-Player quotas must survive restarts and concurrent requests without in-memory
  state.
- The feed must be stable while new posts are published.

## 4. Goals

- One transaction creates a match-finding post and its recruitment.
- Authorized media download with permission re-checked on every request.
- DB-backed quotas, idempotent create retries.
- Stable feed ordering and pagination with `asOf`.

## 5. Non-Goals

- Real-time push, full-text search, ranking, recommendations.
- Malware scanning; automatic moderation.
- Changing avatar storage (stays public `/uploads`).

## 6. Upstream References

- PRD: [prd.md](prd.md)
- Brief: `PROJECT-BRIEF.md` §3.1, §5, §7
- Rules/config: `docs/business-rules-config-matrix.md` §3.12, §3.14, §7, §8.9
- Schema: `docs/architecture/database-schema.md` §13.1–§13.2, §13.9 (Ready target delta)
- Conventions: `docs/architecture/conventions.md` (API, pagination, errors)
- Tech stack: `docs/architecture/tech-stack.md` (File Storage, Real-Time, Rate limiting)
- Matchmaking: [Tech Design §24](../matchmaking/matchmaking/tech-design.md)

## 7. Proposed Technical Design

### 7.1 Layout

`routes/social/`, `controllers/social/`, `services/social/`,
`repositories/social/`, `validation/social.ts`. Shared private media:
`shared/storage/private-media.ts` (filesystem) and `repositories/media/` (rows),
consumed by Social and Messaging through `contracts/PrivateMediaService.ts`.
Frontend: `frontend/src/features/social/`.

### 7.2 Creating posts

- Free post: validate (§8 limits), lock the author's `USERS` row, check
  `SOCIAL_FREE_POSTS_PER_DAY`, store media (§7.4), insert `POSTS` (`published_at =
  now`) and `POST_IMAGES`, commit.
- Match-finding post: same transaction calls `RecruitmentPort.createForPost`
  (Matchmaking validates recruitment fields, open-post limit, schedule and lead
  time and inserts the recruitment with `post_id`). `published_at` is NULL unless
  the request asks to publish immediately, in which case Matchmaking's publish
  guards run in the same transaction. A post row never commits without its
  recruitment, and the reverse.

### 7.3 Visibility rule (single function)

`canView(post, viewer)`: viewer is an authenticated Player; `deleted_at` and
`hidden_at` are NULL; the author is not in a block relationship with the viewer
(either direction), except that a `MATCH_FINDING` post tied to the viewer's
PENDING/ACCEPTED membership stays readable; and either `published_at` is set, or
the viewer is the host, or the viewer has a PENDING/ACCEPTED membership row
(invitee context only, as limited by Matchmaking §24.9). Every read path (feed,
detail, comments, reactions, media) uses this function. Feed pagination also
excludes blocked authors in SQL so `total` and page boundaries stay correct
(2026-11-23). Unavailable posts return `404 SOCIAL_POST_NOT_FOUND` with no hint
of the reason. Admin evidence access goes through Report Management only.

### 7.4 Private media (shared with Messaging)

- Root: `PRIVATE_UPLOADS_DIR` (approved 2026-10-31), required in every environment
  and validated at startup in `shared/config/env.ts`. The server refuses to start
  when it is missing, not absolute, not writable (write/rename/delete probe in
  `tmp/`), or resolves (after `realpath`) inside the public `uploadsRoot` or any
  `express.static` root. There is no fallback to `/uploads`. Tests use a temporary
  directory. `.env.example` documents a value outside the repository's public
  folder, and the local directory is added to `.gitignore`.
- Deployment notes (to be carried into deployment documentation): the process user
  needs read/write/rename permission on the root; capacity must cover
  images (≤ 5 MB × 4 per post/message) and files (≤ 10 MB) with no automatic
  deletion in MVP; the root must be backed up together with the database, because
  rows reference files and report evidence must be retained.
- Upload parsing: existing `multer` memory storage with per-route limits
  (images: 5 MB each, ≤ 4 files; total parts bounded).
- Images: existing `sharp` decode with `failOn: 'warning'` and pixel limit,
  re-encode to the same format (strips EXIF/GPS), MIME/format agreement.
- Lifecycle: `database-schema.md` §13.9 (tmp → fsync → atomic rename → row in the
  content transaction; rollback deletes; GC deletes only row-less files older than
  1 hour; rows never deleted; missing file → `MISSING`).
- Download: `GET /api/v1/media/:id`. The media row is resolved to its owning content
  (post image or message attachment). Access = `canView` of the post (and the
  image not detached) or Messaging read permission. Headers: validated
  `Content-Type`, `X-Content-Type-Options: nosniff`, `Content-Disposition: inline`
  for images and `attachment` for files, `Cache-Control: private, no-store`.
  Missing or unauthorized: `404 MEDIA_NOT_FOUND`.

### 7.5 Quotas

Inside the write transaction, after locking the author's `USERS` row:

- Free posts: `count(POSTS where author, type FREE, created_at ≥ start of today in Asia/Ho_Chi_Minh)`, deleted rows included.
- Comments: `count(POST_COMMENTS where author, created_at > now() - 60 s)`, deleted included.

Exceeded → `429 SOCIAL_RATE_LIMITED` with `Retry-After` (seconds until the oldest
counted row leaves the window, or until local midnight). Idempotent replays are
resolved before the quota check, so they are never counted.

### 7.6 Feed query

`GET /posts` returns posts visible to the viewer with `published_at ≤ asOf`
ordered by `published_at DESC, id DESC`. Recruitment filters join
`matchmaking_requests`. MATCHED recruitments are always excluded, including with `includeEnded=true`.
The default additionally excludes terminal recruitments or those past `start_at`;
`includeEnded=true` disables only this additional ended/time filter. `hasOpenSlots` means status
`OPEN` and `1 + companion_count + accepted < capacity`. Edits never change
`published_at`.

### 7.7 Comment threads and display settings — 2026-12-10

- Storage: authoritative schema §13.2 (`reply_to_id`, `COMMENT_REACTIONS`). Comment DTOs include `replyToId`, `replyTo: { authorName, body } | null`, and `reactions: { counts, total, viewerReaction }`. Hidden/deleted parent content is not returned. Parent validation and comment quota run in the creation transaction; the immutable hash includes `replyToId` only for replies, preserving root-comment replay compatibility.
- Both new configuration keys are registered in the social domain; defaults/bounds are owned by matrix §8.9. Migration 0053 seeds defaults without overwriting stored Admin values and adds supporting indexes; do not rewrite applied 0052.
- The feed shows only the latest configured number of root comments. Each root offers a downward-arrow control counting all its visible descendants. Clicking opens the full popup, expands that branch, scrolls to its parent and pulses twice (no persistent ring; respects reduced motion). Ordinary popup opening uses the configured default expansion, with per-branch expand/collapse controls. Deleted/missing parents leave surviving replies at the top level.
- `loadCommentThread` requests 50 comments per page. After page 1, remaining pages load in ordered batches of at most three concurrent requests, using the same AbortSignal; results retain API page order and are deduplicated by ID. Every page must succeed before replacing displayed data. No “Load more” control; root grouping must not split parents/children across API pages.
- On `409 SOCIAL_DISABLED` from create/react, the owning comment view disables its composer, reply and reaction controls, including sibling comments and its feed/popup counterpart. Keep reading, expanding replies, deleting and reporting under their own existing server rules; disabled UI is supplementary to server checks. A reload can check availability again.

## 8. Behavior, State, and Flow

```text
Post: created → (published) → edited* → deleted | hidden
Comment: created → deleted | hidden
```

- Free post deletion sets `deleted_at`.
- Active match-finding post deletion: `RecruitmentPort.cancelForAuthorDeletion(bookingAction)`
  then `deleted_at`, one transaction. Terminal match-finding posts set `deleted_at` only.
- Admin hide sets `hidden_at`/`hidden_by` only.
- Edit: allowed while not deleted/hidden; replaces text/title; images by
  `keepImageIds` order + new files (removed images get `detached_at`; media kept);
  sets `edited_at`.

## 9. API Design

All under `/api/v1`, `authenticate` + `requireRole('PLAYER')` unless noted; CSRF on
mutations; global error envelope.

| Method/path | Request | Response / notes |
| --- | --- | --- |
| `GET /posts` | `page`, `limit` (≤ 50), `asOf` (ISO, default now; echoed in `meta.asOf`), `authorId` (positive int; community wall filter — excludes `MATCH_FINDING`, rejects Matchmaking-only filters, respects bidirectional block), `type`, `matchType`, `date`, `timeFrom`, `timeTo`, `city`, `district`, `skillLevelId`, `hasOpenSlots`, `includeEnded`, `sort` (`newest` default / `upcoming`) | `{ data: PostCard[], meta: { page, limit, total, totalPages, asOf } }`. `upcoming` orders by recruitment start before pagination; omitted keeps the legacy order. When `authorId` is provided without `type`, only `FREE` and `TOURNAMENT_RESULT` posts of that author are returned; if `authorId !== viewer.id` and blocked in either direction, returns an empty page (`total: 0`). Clients de-duplicate by id: deletions/hides between pages can still shift results. |
| `POST /posts` | `multipart/form-data`: `payload` JSON `{ type, body?, title?, clientRequestId, publish?, recruitment? }`, `images[]` | `201 { data: Post }`. Same `clientRequestId` + same content → `200` with the stored post; different content → `409 SOCIAL_CLIENT_ID_CONFLICT`. |
| `GET /posts/:id` | — | `{ data: PostDetail }` including recruitment projection from `RecruitmentPort` |
| `PATCH /posts/:id` | multipart: `payload { body?, title?, keepImageIds[] }`, `images[]` | Author only; `409 SOCIAL_POST_NOT_EDITABLE` if deleted/hidden |
| `DELETE /posts/:id` | `bookingAction=KEEP\|CANCEL` (active match-finding only) | `200 { data: { id, deleted: true } }`; idempotent |
| `PUT /posts/:id/reaction` | `{ type }` | Idempotent upsert |
| `DELETE /posts/:id/reaction` | — | Idempotent |
| `GET /posts/:id/comments` | `page` ≥ 1 (default 1), `limit` 1–50 (default 20) | Ascending by `created_at, id`; paginated comment DTOs including reply/reaction projection |
| `POST /posts/:id/comments` | `{ body, clientRequestId, replyToId? }` | `201`, replay `200`; parent must be active on the same visible post; reply target included in creation hash |
| `GET /posts/comment-settings` | — | `{ data: { previewLimit, repliesExpanded } }`; registered before `GET /posts/:id`; only display settings exposed |
| `PUT /comments/:id/reaction` | `{ type }` | Upsert one of six reaction types; `{ data: { counts, total, viewerReaction } }` |
| `DELETE /comments/:id/reaction` | — | Idempotent removal; same reaction summary envelope |
| `DELETE /comments/:id` | — | Comment author or post author |
| `GET /media/:id` | — | Binary; §7.4 |
| `POST /admin/posts/:id/hide` | — | `ADMIN`; idempotent |
| `POST /admin/comments/:id/hide` | — | `ADMIN`; idempotent |

Error codes: `SOCIAL_DISABLED` (409), `SOCIAL_POST_NOT_FOUND` (404),
`SOCIAL_COMMENT_NOT_FOUND` (404), `MEDIA_NOT_FOUND` (404), `SOCIAL_FORBIDDEN`
(403, author-only action by another Player on a visible post),
`SOCIAL_POST_NOT_EDITABLE` (409), `SOCIAL_CLIENT_ID_CONFLICT` (409),
`SOCIAL_RATE_LIMITED` (429), `SOCIAL_CONTENT_EMPTY`, `SOCIAL_CONTENT_TOO_LONG`,
`SOCIAL_IMAGE_INVALID`, `SOCIAL_IMAGE_LIMIT`, `SOCIAL_REACTION_INVALID` (400, used
as field codes inside `VALIDATION_FAILED` when several fields fail),
`SOCIAL_INTERACTION_NOT_ALLOWED` (409, reaction/comment on a `MATCH_FINDING` post;
checked after visibility so an unauthorized viewer still gets 404). Recruitment
errors pass through with their `MATCHMAKING_*` codes.

## 10. Data Model / Schema Delta

Authoritative: `docs/architecture/database-schema.md` §13.1, §13.2, §13.9.
Rationale: separate post/recruitment tables keep one owner per rule (T1);
independent `deleted_at`/`hidden_at` avoid a combined status that would conflate
author deletion and moderation (T3); `client_request_id` supports idempotent
retries (T6); `POST_IMAGES.detached_at` preserves evidence after edits (B6).

## 11. Security

- Player role at the route; contextual author/host checks in the service.
- Court Owner and Admin get `403 AUTH_FORBIDDEN_ROLE` on Player routes; Admin uses
  only the hide routes and Report Management.
- Media: never static; permission per request; `nosniff`; sanitized file names.
- Text rendered as plain text by the frontend (no HTML).
- Identifiers of hidden/deleted content are not echoed in errors.

## 12. Failure Handling / Edge Cases

| Case | Detection | Expected behavior | Recovery/visibility |
| --- | --- | --- | --- |
| Recruitment validation fails during match-finding creation | `RecruitmentPort` throws | Whole transaction rolls back, media files deleted | Error returned; draft kept client-side |
| Crash after file rename, before commit | Orphan file without row | GC removes after 1 hour | Log |
| Image decode fails | `sharp` error | `400 SOCIAL_IMAGE_INVALID` | Per-file message |
| Duplicate submit | `client_request_id` unique | Return stored resource | — |
| Post deleted between pages | Feed shift | Possible duplicates/skips | Client de-duplicates; `asOf` limits insertions |
| Comment on hidden post | `canView` false | `404 SOCIAL_POST_NOT_FOUND` | — |
| Author deletes active match-finding post with `CANCEL` while MM-20 blocked | Matchmaking rejects | `409 MATCHMAKING_BOOKING_ACTION_UNAVAILABLE`, nothing changes | UI offers only `KEEP` |

## 13. Concurrency / Idempotency

- Quota: author `USERS` row lock, count and insert in one transaction.
- Reactions: PK upsert; concurrent toggles converge.
- Creation replay: unique `(author_id, client_request_id)`; persist an
  immutable SHA-256 `creation_hash` of the canonical initial payload: post type,
  trimmed body/title, publish intent, complete normalized recruitment fields
  (time/duration, type/capacity/minimum/companions, skill range, area, cost,
  external court or booking and confirmation fields), and ordered image hashes.
  Compare against this original hash, never the post after edits. Comments also
  store an immutable creation hash including target post ID and trimmed body.
  Authorize current access before returning replay content. Lock actor USERS
  then the relevant resource in global order and recheck the idempotency key
  after waiting, before quota or insertion; simultaneous identical requests
  return one stored result and count once.
- Lock order: §24.7 of the Matchmaking Tech Design (approved 2026-10-31).

## 14. Performance

- Feed index (§13.2) supports the default order; filters on recruitment use its
  indexes on `start_at`, `match_type`, `status` (added with §13.3).
- `limit` ≤ 50; card projection batched by post ids; counts of reactions/comments
  computed per page with grouped queries.
- Feed polling is not required; the client refreshes on demand and when the page
  becomes visible.

## 15. Events / Notifications

- Root comment, or reply whose parent author differs from the post author, by another Player → notify post author; type `SOCIAL_POST_COMMENTED`;
  resource `POST`; dedup key `post-comment:<commentId>:<recipientId>`; same
  transaction as the comment (NTF-02).
- Reaction by another Player → notify post author; type `SOCIAL_POST_REACTED`;
  resource `POST`; dedup key `post-reaction:<postId>:<reactorId>`; same
  transaction as the reaction (added 2026-11-23). Changing the reaction type,
  removing it and reacting again does not notify again. Only `FREE` and `TOURNAMENT_RESULT` posts accept
  new reactions, so `MATCH_FINDING` posts never produce this event.

- Reply → notify the immediate parent author (not self), type `SOCIAL_COMMENT_REPLIED`; resource `COMMENT` points to the new reply; dedup `comment-reply:<replyId>:<parentAuthorId>`. If parent author = post author, suppress the generic post-comment notification for that recipient. A different post owner still receives their generic notification.
- Comment reaction → notify comment author (not self), type `SOCIAL_COMMENT_REACTED`; resource `COMMENT` points to the reacted comment; dedup `comment-reaction:<commentId>:<reactorId>`. No new notification on type changes, removal or re-addition. Reply/reaction notifications use the interaction transaction. Lock all actor/recipient USERS rows first in ascending order, then post, then comment; notification inserts retain deterministic recipient/dedup order.
- COMMENT notification navigation rechecks comment/post visibility and resolves to `/posts/:postId#comment-:commentId`; the full view opens the ancestor path and scrolls to the comment.

## 16. Testing Considerations

- Unit: limits, trim, reaction mapping, `canView`, quota window boundaries
  (midnight in `Asia/Ho_Chi_Minh`, 60 s).
- Integration: match-finding create atomicity (recruitment failure leaves no post or
  file row); author deletion goes through cancellation; Admin hide keeps recruitment.
- API: every route's role, CSRF, 404 masking, idempotent replay vs conflict.
- Media: unauthorized and hidden-post downloads return 404; detached images remain
  available to report evidence only; GC never deletes a file with a row.
- Concurrency: parallel posts at quota edge produce exactly the limit; replay of a
  successful post is not counted.

## 17. Migration / Rollout

- Migration with §13.1/§13.2 tables (shared with Matchmaking backfill, §24.11).
- `PRIVATE_UPLOADS_DIR` added to `.env.example`; startup fails clearly when absent
  in production.
- Rollout behind `SOCIAL_FEED_ENABLED` (default `true` per matrix §8.9); the frontend
  hides entry points when disabled.

## 18. Alternatives Considered

- Polymorphic reactions/comments on recruitment rows: rejected (T1).
- Public static images with random names: rejected (signed-in and hidden-content rules).
- `express-rate-limit` for quotas: rejected (in-memory, per IP).

## 19. Observability / Monitoring

- Log quota rejections (user id, quota key), media `MISSING` events, GC deletions
  count. No content in logs.

## 20. Acceptance / Verification Considerations

- **Given** a Player at 10 free posts today **When** posting again **Then** `429 SOCIAL_RATE_LIMITED` and no post/media row.
- **Given** a match-finding create whose recruitment is invalid **When** submitted **Then** no `POSTS`, recruitment or `MEDIA_FILES` row exists.
- **Given** an Admin-hidden post **When** a member opens its link or image **Then** `404`; **and** the recruitment and Match states are unchanged.
- **Given** a post edited after being reported **When** Admin views the report **Then** evidence shows the text and images captured at report time.
- **Given** a retried `POST /posts` with the same `clientRequestId` and content **Then** the same post is returned and quota is unchanged; **with** different content **Then** `409 SOCIAL_CLIENT_ID_CONFLICT`.
- **Given** a Court Owner session **When** calling `GET /posts` **Then** `403`.

## 21. Decisions and Open Questions

### 21.1 Approved (human owner, 2026-10-31)

T1 ownership and same-transaction creation; T3 independent visibility fields; T5
private storage, multer/sharp scope extension; T6 DB quotas in the write
transaction, replays not counted; B5–B8 content rules; Q2 title; Q4 gates; Q8 feed
`asOf`; Q15 one creation flow.

### 21.2 Final decisions — approved 2026-10-31

| Question | Proposal | Impact |
| --- | --- | --- |
| Global lock order | Approved 2026-10-31; Matchmaking Tech Design §24.7 / §24.13 item 1 | Concurrency design |
| — | `PRIVATE_UPLOADS_DIR` approved 2026-10-31 (§7.4) | — |

## 22. Decision Status

```text
Decision Status: Approved
Approval needed from: None — human approval recorded 2026-10-31
Approved decision/reference: §21.1
```

## Private video media — triển khai 12/12/2026

Theo kế hoạch 25, `MEDIA_VIDEO_UPLOAD_ENABLED`, `MEDIA_VIDEO_MAX_MB`, `MEDIA_VIDEO_MAX_COUNT`, `MEDIA_VIDEO_MAX_MINUTES` thuộc registry domain social và áp dụng chung toàn hệ thống, mặc định true/100/2/5; khoảng kỹ thuật 1–200 MiB, 1–4 video, 1–30 phút. Config cache/invalidation giữ cơ chế 60 giây hiện có; policy frontend đọc qua `GET /api/v1/media/video-settings` đã authenticate, không trả quyền quản trị.

Multipart Social thêm `videos`, không kết hợp `images`; PATCH thêm `keepVideoIds` (bỏ trống giữ hiện trạng), trả `videos: [{id,url,posterUrl,position,durationSeconds,width,height}]` song song `images` cũ. `post_images` giữ invariant IMAGE, liên kết VIDEO dùng `post_videos`; metadata/poster key nằm trong media_files. Bản nháp/bài ẩn/xóa/chặn dùng postVisibility cũ; report snapshot thu cả video, poster theo quyền media cha. Giữ idempotency ảnh cũ; video hash theo byte upload ban đầu. File đầu vào được stage trên đĩa; probe/remux/poster trước transaction, ghi atomic và dọn file/DB rollback theo cơ chế private media. FFmpeg/ffprobe chỉ mở file local MP4, không transcode; một pipeline/process, hàng chờ hữu hạn và timeout từng lệnh.

`GET /media/:id` với VIDEO trả inline MP4; single Range có 206/Content-Range/Accept-Ranges, range sai/multiple/không thỏa trả 416 sau kiểm tra quyền; HEAD trả metadata và không stream body. `GET /media/:id/poster` kiểm tra cùng media cha, trả JPEG. Cache private/no-store; không public static. Các lỗi mới: MEDIA_VIDEO_DISABLED (403), MEDIA_VIDEO_LIMIT/INVALID (400), MEDIA_VIDEO_BUSY/UNAVAILABLE (503), MEDIA_ATTACHMENT_MIXED (400, Social). Giữ mã lỗi ảnh/tài liệu cũ. Giới hạn được kiểm tra lúc parse và kiểm tra lại trước khi ghi video mới; ảnh và video lịch sử không bị vô hiệu khi tắt hoặc hạ giới hạn.

Nguồn công cụ: [FFprobe](https://ffmpeg.org/ffprobe.html), [FFmpeg streamcopy và tùy chọn](https://ffmpeg.org/ffmpeg.html). Triển khai runtime theo [hướng dẫn video](../../guides/video-runtime.md).
