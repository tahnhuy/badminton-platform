# Product Requirements Document (PRD) - Matchmaking (Ghép trận)

> **Đợt thiết kế lại 10/12/2026 — Draft tại §16:** đã tổng hợp đầu ra giai đoạn 1 trên nhánh `feat/matchmaking-redesign`, theo C1–C43 của [kế hoạch 23](../../../plans/23_thiet-ke-lai-tim-keo.md). D1–D6 và D7a/D7b/D7c đã chốt; phần nghiệp vụ và thiết kế kỹ thuật đã được người dùng duyệt để bắt đầu giai đoạn 4. Giai đoạn 2 đã có bản mẫu tương tác để review tại §16.10; giai đoạn 3 đã có bản nháp tại Tech Design §25, bổ sung quyết định C41–C43 do người dùng chọn. MM-32 đã có mã và áp dụng cấu trúc giữ dữ liệu trên dev; các luồng chức năng mới đang triển khai, chưa dọn dữ liệu hoặc thay máy chủ.

> Cập nhật được người dùng phê duyệt 2026-11-30: địa chỉ mới chọn tỉnh/thành → phường/xã từ danh mục, lưu mã, không nhập quận/huyện mới; quận/huyện cũ giữ tham khảo. Bộ lọc mới dùng mã tỉnh/phường; đề xuất lịch sử còn hiệu lực. Phần mô tả địa chỉ tự do/quận bắt buộc bên dưới được thay thế bởi `docs/features/platform/locations/tech-design.md` và phần Administrative locations của schema toàn cục.


## Chốt kèo, thanh toán và thành viên chat — 2026-11-08

Quyết định người dùng xác nhận ngày 2026-11-08:

- **Chủ kèo bấm chốt**, không tự chốt khi đủ người. Singles/Doubles cần đủ 2/4 tài khoản; GROUP cần đạt tối thiểu và có ít nhất một thành viên đã được nhận ngoài chủ kèo. Apply/Invite được chấp nhận chỉ giữ chỗ; khi chốt mới tạo Match hoặc giữ Match của GROUP đã mở lại, chuyển MATCHED và đóng các yêu cầu đang chờ. Chốt là thao tác host, không phải thanh toán.
- Mọi kèo còn OPEN khi đến giờ bắt đầu đều EXPIRED; nếu GROUP đã có Match do mở tuyển lại thì Match bị hủy do chưa chốt lại. Không tự bắt đầu dù đã đủ tối thiểu và có sân. Quy tắc này thay thế các dòng tự tạo/bắt đầu Match cũ.
- Chủ kèo được loại thành viên khác; không được loại chính mình. Thành viên chỉ được tự rút, hoặc bị chủ kèo loại, **trước khi booking gắn với kèo được thanh toán thành công** và trước giờ bắt đầu. Sau mốc thanh toán, cả hai thao tác bị từ chối, kể cả booking được thanh toán trước khi chốt. Booking từng thanh toán thành công rồi được hoàn tiền không mặc định mở lại quyền rút/loại. Với sân ngoài hệ thống không có mốc thanh toán do hệ thống xác nhận: giữ giới hạn trước giờ bắt đầu; không tự suy đoán thanh toán bên ngoài.
- Trước mốc khóa trên: rời kèo OPEN giải phóng chỗ; rời kèo GROUP đã chốt mở lại tuyển và giữ Match; rời Singles/Doubles đã chốt hủy Match theo chính sách booking hiện hành. Không thay đổi quyền chủ kèo hủy cả kèo bằng quy tắc rút của thành viên.
- Chủ kèo có thể tạo nhóm chat từ kèo đã chốt và Match còn hoạt động. Một kèo tối đa một nhóm liên kết; tạo lại trả nhóm hiện có nếu còn khả dụng. Nhóm không tự khóa sau khi trận kết thúc.
- Khi thành viên tự rút hoặc bị loại thành công, **gỡ quyền thành viên khỏi nhóm chat liên kết**, không xóa tài khoản hay xóa hàng loạt tin nhắn cũ. Người đó không được tiếp tục đọc/gửi/nhận realtime bằng quyền thành viên cũ. Chỉ áp dụng nhóm liên kết kèo, không tác động nhóm độc lập khác. Xóa khỏi chat không đồng nghĩa xóa khỏi kèo theo chiều ngược lại. Quy tắc tự thêm lại khi quay lại kèo: TBD.

**Hiện trạng sau sửa lỗi theo yêu cầu người dùng:** working tree đã bổ sung khóa tự rút/loại theo lịch sử thanh toán booking và gỡ thành viên nhóm chat liên kết trong cùng transaction với rời kèo. Kiểm tra thanh toán dùng chung khóa booking với callback; áp dụng cả các endpoint tương thích. Nhóm độc lập và tin nhắn cũ được giữ nguyên. Tự thêm lại vào chat khi quay lại kèo vẫn TBD; thay đổi này không duyệt thiết kế ví hay đổi trạng thái Ready của các tài liệu.

Mục này thay thế các mô tả cũ mâu thuẫn về tự chốt khi đủ người, GROUP tự bắt đầu, quyền rút trước giờ chơi không xét thanh toán và việc Messaging hoàn toàn không đồng bộ với kèo. Quyết định nghiệp vụ đã được người dùng xác nhận; thiết kế kỹ thuật bổ sung còn cần hoàn thiện, không tự đổi trạng thái tài liệu thành Ready.

---

## Status and Ownership

```text
Status: Ready
Owner: PM
Fulfills: PROJECT-BRIEF.md §3.1
Scope: Player-driven invitation-only matchmaking — match request creation, browsing and direct player invitations, invitation timeout handling, group formation, owner-driven court booking, group membership, and pre-match leaving
Extension status: Social Matchmaking extension (PROJECT-BRIEF.md 2026-10-28/2026-10-31) — Ready (human-approved 2026-10-31); see §15
```

The human owner approved the Phase 1 business extension in §15 as Ready on 2026-10-31 (and its corresponding Tech Design §24, schema §13, and Tasks in Phase 2 on 2026-10-31). §15 takes precedence over the identified older invitation-only requirements; existing code still implements the previous scope until the tasks are executed.

This PRD is Ready. All original Open Questions were resolved by the human owner on 2026-09-26 (see §14 Decision Log), the original `Fulfills` reference to a non-existent `PROJECT-BRIEF.md §3.5` was corrected to `§3.1` (Decision 2026-09-26), and on 2026-10-10 the human owner reduced the MVP scope to invitation-only (see §14). It defines product behavior and business rules only. It does not define API contracts, database schema, or implementation structure.

## Authoritative References

- Project scope, roles, MVP boundaries, confirmed decisions: `PROJECT-BRIEF.md` §3.1 (Matchmaking), §5 (Out of MVP), §6 (MVP Focus), §7 (Confirmed Business Decisions)
- Documentation lifecycle and ownership: `docs/documentation-guide.md` §2.2 (MVP domains), §5.2 (PRD ownership), §6.3 (status lifecycle)
- Applicable business rules and configuration: `docs/business-rules-config-matrix.md` §1.2 (Skill Level Catalog), §3 (Matchmaking Rules), §8.1 (Configuration Semantics), §8.3 (Matchmaking Configuration)
- Global schema facts referenced (not redefined): `docs/architecture/database-schema.md` §2.3 (Matchmaking business decisions), §8 (Lifecycle Summary — Matchmaking Request and Match)
- Related capabilities referenced (not redefined): `docs/features/platform/payments-refunds/prd.md`, `docs/features/booking/player-booking/prd.md`, `docs/features/platform/authentication-authorization/prd.md`
- Global technology constraints referenced as product constraints: `docs/architecture/tech-stack.md` (in-app notification, in-process scheduled processing, HTTP polling)

## Related Documents

- Parent or related PRD: `N/A — no parent PRD`
- Tech Design: [tech-design.md](tech-design.md) (Ready, Decision Status: Approved)
- Task or issue: [tasks.md](tasks.md)
- Related feature PRDs:
  - [Player Booking PRD](../../booking/player-booking/prd.md) — the request owner creates the match booking through the Booking lifecycle and real-time confirmation rules
  - [Payments & Refunds PRD](../../platform/payments-refunds/prd.md) — financial handling for the match booking
  - [Authentication & Authorization PRD](../../platform/authentication-authorization/prd.md) — Player identity and skill level
  - [Tournament PRD](../../tournament/prd.md) — shares the Match concept; tournament matchmaking is out of this PRD

## 1. Problem

- **Who is affected:** Players who want to play badminton but do not have enough people (a partner for Singles, or three other players for Doubles) at a suitable skill level, location, and time.
- **What is difficult or unavailable today:** There is no simple way to find other Players at a suitable skill level and time and to organize a court. Players must coordinate manually over chat and phone, which produces mismatched skill levels, no-shows, and wasted court searches.
- **Why it matters within MVP:** Matchmaking is one of the three core MVP business areas (`PROJECT-BRIEF.md` §3.1, §6). It is the entry point for casual play and is the primary way Players form a match outside Tournaments.

## 2. Goals

- A Player can state a play demand (match type, time window, skill preference, and area) and create a Matchmaking Request.
- A Player can browse suitable Players and send a direct invitation to a specific Player; MVP is invitation-only and does not match Players automatically (`PROJECT-BRIEF.md` §3.1).
- An invited Player accepts or declines within the invitation deadline; acceptance commits the Player to the group.
- When the group reaches the full required player count, a Match is formed for the group.
- The request owner chooses a court and creates the booking through the Court Booking flow; Matchmaking does not select a court or create a booking automatically.
- A Match requires its full player count; if a Player leaves before the start, the Match is cancelled and Players can try again with a new request.
- Success Metrics: Directional MVP metrics are defined in §10 (no numeric targets in MVP).

## 3. Non-Goals

The following are explicitly out of scope for this PRD and for the MVP:

- Automatic compatible-player matching (the system finding and grouping compatible Players). MVP is invitation-only (`PROJECT-BRIEF.md` §3.1; `docs/business-rules-config-matrix.md` §3.3).
- ELO or dynamic MMR / skill-rating algorithms. MVP uses the approved skill-level catalog (`docs/business-rules-config-matrix.md` §1.2).
- Automatic court finding, distance/centroid-based court selection, and automatic booking creation for a Match.
- Automatic substitution / automatically filling a vacated slot in a match that is already formed or in progress (Out of MVP; `docs/architecture/database-schema.md` §10).
- Group chat inside Matchmaking. *(Still a non-goal. Since 2026-11-01, MVP Messaging provides standalone direct and group conversations that are not created, synced or locked by the recruitment lifecycle, `PROJECT-BRIEF.md` §3.4; owned by the [Messaging PRD](../../messaging/prd.md) (Ready).)*
- Tournament matchmaking (tournament participation and bracket matching belong to the Tournament module).
- Match rescheduling after a Match is confirmed (`PROJECT-BRIEF.md` §5).
- ~~Split Bill for the match booking~~ — superseded 2026-11-20: equal cost sharing is now in scope for a closed recruitment.
- An independent refund-management module (`PROJECT-BRIEF.md` §5).
- Court rating (`PROJECT-BRIEF.md` §5).

## 4. Scope

### In Scope

- Creating a Matchmaking Request for `SINGLES` or `DOUBLES`.
- Cancelling a Matchmaking Request while it is `OPEN`.
- Automatic expiration of an unmatched Request after its configured deadline.
- A Player with an `OPEN` request browsing suitable Players and sending a direct invitation to a specific Player.
- An invited Player accepting or declining within the invitation deadline (`MATCHMAKING_INVITATION_TIMEOUT_MINUTES`).
- Closing pending invitations when the request leaves OPEN; releasing accepted invitees on cancellation/expiry, or converting their membership to the formed Match.
- Forming a Match when the group (request owner plus accepted invitees) reaches the full required player count.
- The request owner choosing a court and creating the booking through the Court Booking flow; the Match is linked to that booking.
- Notifications to affected Players for invitation, group formation, cancellation, and expiration events.
- Viewing the details of a formed Match.
- A Player leaving a Match before it starts, including the cancellation consequence.
- A Player viewing their requests and their status.
- Viewing the members of the Player's group/Match and leaving it according to the pre-match leaving rule (`PROJECT-BRIEF.md` §3.1).
- Admin control through the `MATCHMAKING_*` configuration values.

### Out of Scope

- All items in §3 Non-Goals.
- Post-match rating (skill and attitude) — referenced by `PROJECT-BRIEF.md` §3.1 but owned by a separate Rating feature, not this PRD (Decision 2026-09-26, §14).
- Match result / score recording for casual matchmaking Matches. A casual Match moves to `IN_PROGRESS` at its scheduled start and to `COMPLETED` at its scheduled end; no result is recorded in MVP (Decision 2026-09-26, §14).
- Payment mechanics — the booking's financial lifecycle is owned by the Booking and Payments/Refunds capabilities; this PRD only assigns payment responsibility to the request owner (Decision 2026-09-26, §14).
- Match confirmation by Players as a separate step; accepting an invitation is the commitment (Decision 2026-10-10, §14).
- Any Admin-facing management of individual matchmaking requests or matches.
- Any direct Court Owner participation in matchmaking; the request owner selects the court through the Booking flow.

## 5. Target Users and Roles

- **Player:** creates, cancels, and views Matchmaking Requests; browses suitable Players and sends, accepts, or declines direct invitations within the invitation deadline; views group/Match members; receives invitation and group notifications; views formed Match details; leaves a Match before it starts. The request owner additionally chooses a court and creates the booking through the Booking flow.
- **Court Owner:** `N/A` directly. Courts are selected by the request owner through the Booking flow. Court Owner supervision, slot blocking, and court-side cancellation of the resulting booking are governed by the Booking module.
- **Admin:** `N/A` directly. Admin influences Matchmaking only by managing the `MATCHMAKING_*` configuration values in the configuration matrix. Admin does not participate in playing business (`PROJECT-BRIEF.md` §4).
- **Contextual permission:** `N/A — Matchmaking requires only the Player role; no contextual permission is involved.`

No new system role is introduced. The system roles remain Player, Court Owner, and Admin.

## 6. User Journey

### 6.1 Normal journey — create a request and invite Players

1. A signed-in Player opens the Matchmaking area and creates a Matchmaking Request.
2. The Player selects the match type (`SINGLES` or `DOUBLES`), a preferred date and time window, a skill preference, and an area.
3. The system creates the request as `OPEN` with an expiration deadline derived from `MATCHMAKING_REQUEST_EXPIRATION_MINUTES`.
4. The Player browses suitable Players and sends direct invitations to specific Players.
5. Each invited Player accepts or declines within `MATCHMAKING_INVITATION_TIMEOUT_MINUTES`; an unanswered invitation becomes `EXPIRED` and the sender is notified and may invite someone else.
6. When the request owner plus the accepted invitees reach the full required player count (2 for `SINGLES`, 4 for `DOUBLES`), the group forms a Match and the request becomes `MATCHED`. For `DOUBLES`, the Players are split into two teams at random, with no partner preference.
7. The request owner chooses a court and slot and creates the booking through the Court Booking flow. On success, the Match is linked to the booking and becomes `CONFIRMED`.
8. The Players meet and play at the booked time. The Match becomes `IN_PROGRESS` at its scheduled start and `COMPLETED` at its scheduled end; no result is recorded in MVP (Decision 2026-09-26, §14).

### 6.2 Alternative journey — invitation declined or times out

1. The owner sends one or more invitations while the request is `OPEN`.
2. An invitee declines, or an invitation reaches its deadline without a response.
3. The invitation becomes `DECLINED`/`EXPIRED`; the sender is notified and may invite another Player. The request remains `OPEN`.

### 6.3 Alternative journey — Player cancels an open request

1. A Player is waiting with an `OPEN` request.
2. The Player cancels the request.
3. The request becomes `CANCELLED`, its pending invitations are closed, and any accepted invitees are released with a notification.

### 6.4 Alternative journey — Player leaves before the Match starts

1. A Player is part of a Match that has not started.
2. The Player chooses to leave.
3. A Match requires exactly its full player count (2 for `SINGLES`, 4 for `DOUBLES`); MVP has no substitutes or automatic backfill.
4. If leaving drops the Match below its full required count, the old Match is `CANCELLED`. Remaining Players must create/use a new Matchmaking Request and form a new Match; no automatic replacement is performed (Out of MVP).
5. After the Match has started, a Player cannot leave through the normal leave flow.

### 6.5 Alternative journey — request expires with a partial group

1. A Player's request stays `OPEN` without reaching the full player count.
2. Its expiration deadline is reached.
3. The request becomes `EXPIRED`; pending invitations are closed and Players who already accepted are released with a notification. The Player may create a new request.

## 7. Functional Requirements

- The Player can create a Matchmaking Request for `SINGLES` or `DOUBLES`.
- The Player can specify a preferred date and time window, a skill preference (minimum and maximum skill level), and an area.
- The system rejects a request whose preferred start is fewer than `MATCHMAKING_MIN_LEAD_TIME_MINUTES` (default 60) in the future.
- The system creates the request as `OPEN` with an expiration deadline.
- A Player can hold at most one `OPEN` request per match type at a time.
- The Player can cancel a Matchmaking Request while it is `OPEN`; the request becomes `CANCELLED`, its pending invitations are closed, and accepted invitees are released with a notification.
- The system expires an `OPEN` request when its deadline is reached; the request becomes `EXPIRED` and its pending invitations are closed.
- A Player with an `OPEN` request can browse suitable Players and send a direct invitation to a specific Player.
- The candidate list defaults to Players within the request's skill range, but the owner may invite Players outside it; an out-of-range invitee is shown with a skill-mismatch warning (skill is not hard-enforced).
- An invited Player can accept or decline the invitation; the sender is notified of the response.
- A Player cannot hold overlapping owner/accepted-group reservations or active Matches; check request creation, acceptance, formation and booking linkage.
- Each invitation has its own deadline of `MATCHMAKING_INVITATION_TIMEOUT_MINUTES`; an unanswered invitation becomes `EXPIRED`.
- An invitation is only valid while the sender's request is `OPEN`; when the request is matched, cancelled, or expired, its pending invitations become `CANCELLED` or `EXPIRED` accordingly.
- Acceptance binds the invited Player to the sender's group; acceptance is the Player's commitment and no separate confirmation step is required.
- When the group reaches the full required player count (2 for `SINGLES`, 4 for `DOUBLES`), the group forms a Match and the involved request becomes `MATCHED`; a request never returns to `OPEN`.
- For `DOUBLES`, the system assigns the matched Players into two teams at random; no partner preference is supported in MVP.
- The system forms a Match only when the full required number of Players is available; the Match is created without a court.
- The request owner can create a booking for the Match through the Court Booking flow; on success, the Match is linked to that booking and becomes `CONFIRMED`.
- Matchmaking does not select a court, does not use distance/centroid, and does not create a booking automatically.
- The Player can view the details of a formed Match.
- The Player can leave a Match before it starts; a Match requires exactly its full player count, so if leaving drops the Match below that count it is `CANCELLED` and the remaining Players must rematch with a new request. MVP has no substitutes or automatic backfill.
- The Player cannot leave a started Match through the normal leave flow.
- A casual Match becomes `IN_PROGRESS` at its scheduled start and `COMPLETED` at its scheduled end; no result is recorded in MVP.
- The system applies no penalty, cooldown, or active-request limit for cancelling a request or leaving a Match in MVP.
- The system sends in-app notifications for invitation received, invitation response, group formation (Match ready), Match cancellation, and request expiration.
- The system applies `MATCHMAKING_ENABLED` as the feature gate.

## 8. Business Rules

- Source reference: `docs/business-rules-config-matrix.md` §3 (Matchmaking Rules) and §8.3 (Matchmaking Configuration); `docs/architecture/database-schema.md` §2.3 (Matchmaking business decisions).
- Match types: `SINGLES` requires 2 Players; `DOUBLES` requires 4 Players. *(Superseded by the approved extension (§15): a casual group post type is added.)*
- Request lifecycle: `OPEN → MATCHED | CANCELLED | EXPIRED`. A request does not return to `OPEN`. *(Superseded by the approved extension (§15) for preparation before publishing and casual-group slot reopening; new states are not yet decided.)*
- One request can produce at most one successful Match.
- A Player can hold at most one `OPEN` request per match type at a time.
- MVP is invitation-only: there is no automatic compatibility matching. *(Superseded by the approved extension (§15): feed + Apply/Invite; automatic matching remains excluded.)*
- Skill is a default candidate filter with a mismatch warning, not a hard invitation rule.
- A request's preferred start must be at least `MATCHMAKING_MIN_LEAD_TIME_MINUTES` (default 60) in the future.
- Before booking, the commitment covers the preferred window; after booking, the commitment covers the booking start/end. Duration is snapshotted on request creation.
- Direct invitation lifecycle: `PENDING → ACCEPTED | DECLINED | CANCELLED | EXPIRED`; accepted invitees may withdraw before formation (`WITHDRAWN`).
- Each invitation has its own deadline of `MATCHMAKING_INVITATION_TIMEOUT_MINUTES` (default 15), capped by the request's snapshotted `expires_at` (`docs/business-rules-config-matrix.md` §3.5, §8.1).
- A direct invitation is scoped to the sender's `OPEN` request; when the request is matched, cancelled, or expired, its pending invitations are closed.
- Acceptance of a direct invitation binds the invited Player to the sender's group and is the Player's commitment; there is no separate confirmation step.
- When the group reaches the full required player count, a Match is formed and the request becomes `MATCHED`.
- The Match is created without a court; the request owner chooses a court and creates the booking through the Court Booking flow.
- Court selection uses no distance/centroid logic, and Matchmaking creates no booking automatically.
- The request owner is the booking owner and performs the booking. The booking amount is split equally across the owner and every accepted Player. The owner confirms once; Matchmaking checks all wallet balances, debits each equal share, confirms the booking and links it. If any member lacks funds, nothing is booked or debited and the owner sees the list of members with the amount each needs to top up. The booking's financial lifecycle follows the Booking and Payments/Refunds rules, with refunds returned to each share payer.
- If the request expires before the group is full, the request becomes `EXPIRED`, pending invitations are closed, and accepted invitees are released with a notification; no automatic replacement group is created.
- For `DOUBLES`, the matched Players are assigned into two teams at random; MVP supports no partner preference.
- Before the Match starts, a Player may leave. A Match requires exactly its full required count (2 for `SINGLES`, 4 for `DOUBLES`); with no substitutes or automatic backfill in MVP, leaving below that count cancels the old Match and remaining Players must form a new Match with a new request. *(Unchanged for Singles/Doubles. Casual group posts follow §15.)*
- After the Match starts, a Player cannot leave through the normal leave flow.
- A casual Match becomes `IN_PROGRESS` at its scheduled start and `COMPLETED` at its scheduled end; no result is recorded in MVP.
- MVP applies no penalty, cooldown, or active-request limit for cancelling a request or leaving a Match; no no-show enforcement is applied automatically.
- Request expiration is governed by `MATCHMAKING_REQUEST_EXPIRATION_MINUTES` (default 30 minutes); invitation expiration is governed by `MATCHMAKING_INVITATION_TIMEOUT_MINUTES` (default 15 minutes).
- Configuration changes apply to new entities only; an already-created request or invitation keeps its established/snapshotted deadline (`docs/business-rules-config-matrix.md` §8.1).
- Matchmaking availability is gated by `MATCHMAKING_ENABLED`.

### 8.1 Readiness review decisions (Human owner, 2026-10-10)

Status: Ready; all 21 review choices approved, with 12B and no invitee activity
requirement. The authoritative detailed rules are business-rules §3.

- Discover non-deleted Players with profiles by name/skill, including those not
  currently active; no OPEN request or availability is required. Account access
  controls still apply when responding. Show an optional skill-mismatch warning.
- Area is selected city/district context, not a constraint on the eventual court.
- Owners may invite more people than seats; valid acceptances fill seats first.
  Reinvitation creates new history. Accepted invitees may withdraw before the
  group is full, releasing their time without cancelling the request.
- Owner requests and accepted partial groups reserve the preferred window.
  Members can view the partial group's progress and resulting Match.
- Booking stays on the same day, fits within the accepted window and uses the
  duration established on request creation. It may be outside the requested area.
- A group without a booked court is cancelled at preferred start; no member is
  trapped in a PENDING_COURT group after the deadline.
- Leaving cancels the Match and automatically requests linked-booking
  cancellation under Booking policy; Payment owns refund. Cancellation of the
  booking also cancels the Match. Failures/policy refusal are visible to owner.
- Disabling Matchmaking stops new requests/invitations while existing journeys
  and cleanup continue. Tournament Matches retain their own lifecycle.

## 9. UI/UX Behavior

- Entry points: the Matchmaking area of the Player experience, with a request-creation entry point, a list of the Player's requests with their current status, a suitable-Players browse and direct-invitation entry point, an inbox of received invitations with accept/decline actions, and a view of the Player's formed Matches and group members.
- Important states:
  - Loading (submitting a request, loading candidates, loading Match details).
  - Empty (no candidate Players; no active request; no invitations; no Matches).
  - Waiting (`OPEN` request waiting for invitees; group not yet full).
  - Success (request created; invitation accepted; Match formed; booking confirmed; Match details available).
  - Error (request creation fails; a requested change conflicts with the current state, such as cancelling a request that is no longer `OPEN`).
  - Cancelled (request cancelled by the Player; Match cancelled after a Player leaves).
  - Expired (request expired before a Match formed; invitation expired before a response).
  - Invitation (pending sent/received invitations; accepted, declined, cancelled, or expired invitations; and the "waiting for more players" group state).
- User feedback:
  - Clear status display for each request, invitation, and Match.
  - Clear indication of the required player count and how many are still needed.
  - A visible countdown for each pending invitation's deadline.
  - In-app notifications for invitation received, invitation response, group formation, Match cancellation, and request expiration.
  - A clear message that a cancelled/expired request cannot be reopened and that a new request is required.
- Content requirements: show match type, required player count, preferred playing time and date, skill preference, area, the selected court/venue and price once booked, and the request owner/payer.
- Accessibility or content requirements: N/A — no accessibility requirement is approved for this scope; follow existing platform UI conventions.

## 10. Success Metrics

- Directional MVP metrics (no numeric targets are set for MVP; Decision 2026-09-26, §14):
  - Request-to-match rate.
  - Invitation-acceptance rate.
  - Average time from request creation to a formed Match.
  - Average time from Match formation to a booked court.
  - Cancelled/expired-match rate by reason (request expired, Player leaving).
- Numeric targets are TBD — product metric target needs decision; this is a measurement target only and does not affect implementation.

## 11. Constraints

- Must preserve the three system roles; no new role is introduced (`PROJECT-BRIEF.md` §2).
- Must keep all `PROJECT-BRIEF.md` §5 out-of-MVP items out of scope, including Match rescheduling and automatic Match replacement.
- Must use the approved invitation-only rules (`docs/business-rules-config-matrix.md` §3) and must not introduce automatic matching, ELO/MMR, or a complex ranking algorithm.
- Must preserve the request and Match lifecycles defined by `docs/business-rules-config-matrix.md` §3 and `docs/architecture/database-schema.md` §8.
- Must preserve configuration defaults and snapshot semantics owned by `docs/business-rules-config-matrix.md` §8.1 and §8.3; these are not redefined here.
- The match booking is created by the request owner through the existing Booking module and follows real-time booking rules; the normal `Player → Pending → Owner approval/rejection` flow must not be introduced (`PROJECT-BRIEF.md` §7).
- Notifications are in-app only (`docs/architecture/tech-stack.md`).
- Time-based behavior uses in-process scheduled processing for MVP (`docs/architecture/tech-stack.md`); this is a product constraint on deadline handling, not an implementation choice in this PRD.
- Split Bill for the match booking is in scope (updated 2026-11-20); equal shares are debited automatically when the owner places the booking.
- Must not define API contracts, database fields, or implementation component structure in this PRD.

## 12. Risks

- Risk: Too few Players accept invitations, so groups rarely reach full count.
  Mitigation: fast invitation flow, clear candidate browsing, and short per-invitation deadlines; the request-to-match metric measures this.
- Risk: An invitation goes unanswered and blocks a slot.
  Mitigation: each invitation has its own deadline (`MATCHMAKING_INVITATION_TIMEOUT_MINUTES`) so the owner can invite someone else quickly.
- Risk: A Player joins a group but does not show up, wasting the court and the other Players' time.
  Mitigation: acceptance is an explicit commitment. MVP does not enforce no-show automatically; trust is handled later through reporting/rating.
- Risk: A Player joins a group but the request expires before the group is full.
  Mitigation: accepted invitees are released with a notification; Players can create a new request immediately.
- Risk: The request owner cannot find or book a suitable court after the group is full.
  Mitigation: the Match is created without a court and the owner books through the normal Booking flow, which shows real-time availability; failures surface as normal Booking errors.
- Risk: Concurrent acceptance and request cancellation/expiry produce an inconsistent group.
  Mitigation: accept and request-close must be evaluated atomically; acceptance is only valid while the request is `OPEN` (business rule, enforced outside this PRD).
- Risk: The booking owner cannot complete payment before the booking hold expires.
  Mitigation: the booking follows the normal Booking payment timeout and slot release rules; a released hold is a clean failure and the group can book again.
- Risk: No-show and mismatched skill remain quality problems.
  Mitigation: skill preference is shown during request creation and browsing; post-match ratings handle trust later (separate Rating feature).

## 13. Dependencies

- Player account, authentication, and skill-level data (`docs/features/platform/authentication-authorization/prd.md`).
- Skill-level catalog (`docs/business-rules-config-matrix.md` §1.2).
- Facility, court, pricing, and slot availability data maintained by Court Owner and Admin modules.
- Booking module, for the request owner's court booking and the resulting booking lifecycle (`docs/features/booking/player-booking/prd.md`).
- Payments and refunds capability, for financial handling of the match booking (`docs/features/platform/payments-refunds/prd.md`).
- Notification capability, for in-app matchmaking notifications.
- System configuration values owned by `docs/business-rules-config-matrix.md` §8.3 and system configuration management.

## 14. Decision Log

All original Open Questions were resolved by the human owner on 2026-09-26. On 2026-10-04 the human owner approved adding a direct-invitation path. On 2026-10-10 the human owner reduced the MVP scope to invitation-only: no automatic matching, no automatic court selection, no separate confirmation step, manual court booking by the request owner, and a per-invitation timeout. Rows marked `SUPERSEDED` were replaced by the 2026-10-10 decisions.

| Question or behavior | Authority/owner | Decision | Decided on | Status |
| --- | --- | --- | --- | --- |
| `Fulfills` referenced `PROJECT-BRIEF.md §3.5`, but the brief has no §3.5. Which section(s) should this PRD fulfill? | Human owner | Correct `Fulfills` to `PROJECT-BRIEF.md §3.1` (Matchmaking). | 2026-09-26 | RESOLVED |
| Exact skill-range compatibility rule. | Human owner | Two requests are compatible when their skill ranges intersect (non-empty intersection). | 2026-09-26 | SUPERSEDED (2026-10-10: automatic matching removed; skill is a browsing preference) |
| Number of concurrent `OPEN` requests a Player may hold. | Human owner | At most one `OPEN` request per match type at a time. | 2026-09-26 | RESOLVED |
| Financial responsibility for the match booking. | Human owner | The request owner creates the booking and confirms one equal split. Matchmaking debits every member's wallet share atomically; if any wallet is short, it books nothing and lists the members who need to top up. Refunds go back to each payer. The booking's financial lifecycle stays with the Booking and Payments/Refunds capabilities. | 2026-11-20 | RESOLVED (owner confirmed 2026-11-20: split equally, host places, show insufficient-wallet list) |
| Behavior when `MATCHMAKING_CONFIRMATION_REQUIRED` is `false`. | Human owner | The Match becomes `CONFIRMED` directly after the court and booking hold are obtained; the `WAITING_FOR_CONFIRMATION` wait is skipped. | 2026-09-26 | SUPERSEDED (2026-10-10: confirmation step removed) |
| Whether a matched Player may explicitly decline during confirmation. | Human owner | Yes; an explicit decline cancels the Match the same way as a confirmation timeout. | 2026-09-26 | SUPERSEDED (2026-10-10: confirmation step removed) |
| Distance compatibility basis. | Human owner | Distance is evaluated pairwise between matched Players; the Match is valid only when every pair is within both Players' maximum distance. The court search uses the group centroid. | 2026-09-26 | SUPERSEDED (2026-10-10: no distance/centroid; owner books manually) |
| `MATCHMAKING_REQUEST_EXPIRATION_MINUTES` application. | Human owner | `expires_at` is snapshotted at request creation per §8.1; the request expires if it is still `OPEN` at its deadline. | 2026-09-26 | RESOLVED |
| Ownership of post-match rating (skill and attitude). | Human owner | Owned by a separate Rating feature, outside this PRD. | 2026-09-26 | RESOLVED |
| Team assignment for `DOUBLES`. | Human owner | The four Players are assigned into two teams at random; no partner preference in MVP. | 2026-09-26 | RESOLVED |
| How a casual Match reaches `IN_PROGRESS` / `COMPLETED` and whether results are recorded. | Human owner | A casual Match becomes `IN_PROGRESS` at its scheduled start and `COMPLETED` at its scheduled end; no result is recorded in MVP. | 2026-09-26 | RESOLVED |
| No-show handling for a casual Match. | Human owner | No automatic no-show enforcement in MVP; trust is handled later through reporting/rating. | 2026-09-26 | RESOLVED |
| Penalties, cooldowns, or active-request limits for cancelling, leaving, or failing to confirm. | Human owner | None in MVP; Players can create a new request immediately. | 2026-09-26 | RESOLVED |
| Matchmaking notification events. | Human owner | Events: request/invitation events, group formation, Match cancellation (with reason), and request expiration. No separate confirmation reminders in MVP. | 2026-09-26 | RESOLVED (2026-10-10: confirmation events removed) |
| Product success metrics and targets. | Human owner | Use the directional metrics in §10 with no numeric targets in MVP. | 2026-09-26 | RESOLVED |
| Whether Matchmaking supports direct invitations per `PROJECT-BRIEF.md` §3.1, or automatic matching only. | Human owner | Add a direct-invitation path: a Player with an `OPEN` request can browse suitable Players and send invitations; the recipient accepts or declines; acceptance binds the invited Player to the sender's group, and a Match forms once the full player count is reached. | 2026-10-04 | RESOLVED (2026-10-10: invitation-only) |
| Invitation timeout source and lifecycle. | Human owner | Invitations are scoped to the sender's `OPEN` request; lifecycle `PENDING → ACCEPTED / DECLINED / CANCELLED / EXPIRED`. No invitation-specific configuration value is introduced. | 2026-10-04 | SUPERSEDED (2026-10-10: dedicated invitation timeout added) |
| MVP scope: automatic matching or invitation-only? | Human owner | Invitation-only; the automatic compatibility-matching engine is removed from MVP. | 2026-10-10 | RESOLVED |
| Court selection and booking. | Human owner | Matchmaking does not select a court or use distance/centroid. The request owner chooses a court and creates the booking through the Court Booking flow; the Match is linked to that booking and becomes `CONFIRMED`. | 2026-10-10 | RESOLVED |
| Separate player confirmation step. | Human owner | Removed. Accepting a direct invitation is the Player's commitment; `MATCH_CONFIRMATIONS` and the confirmation-timeout configuration are removed. | 2026-10-10 | RESOLVED |
| Invitation timeout. | Human owner | Each invitation has its own deadline `MATCHMAKING_INVITATION_TIMEOUT_MINUTES` (default 15), capped by the request's snapshotted `expires_at`. | 2026-10-10 | RESOLVED |
| Request expiry with a partial group. | Human owner | The request becomes `EXPIRED`; pending invitations are closed and accepted invitees are released with a notification. No automatic replacement group. | 2026-10-10 | RESOLVED |
| Skill when inviting. | Human owner | Skill is a default candidate filter with a skill-mismatch warning; it is not hard-enforced, so the owner may invite an out-of-range Player. | 2026-10-10 | RESOLVED |
| Overlapping Matches. | Human owner | A Player cannot be committed to two Matches whose playing intervals overlap; an overlapping acceptance or group formation is rejected (`MATCHMAKING_SCHEDULE_CONFLICT`). | 2026-10-10 | RESOLVED |
| Minimum lead time for a request. | Human owner | A request's preferred start must be at least `MATCHMAKING_MIN_LEAD_TIME_MINUTES` (default 60) in the future; otherwise it is rejected (`MATCHMAKING_START_TOO_SOON`). | 2026-10-10 | RESOLVED |

### Review approval record — 2026-10-10

Human owner approved choices 1A–21A except 12B, with invitees not required to be
active. PRD readiness explicitly reaffirmed. Detailed resolved behavior is §8.1
and business-rules §3; no implementation is claimed by this approval.

## Output Rules

This PRD does not contain database schema, SQL, migrations, indexes, or field definitions; API endpoints, request/response payloads, status-code contracts, or API versioning; framework, library, provider, infrastructure, or file-structure decisions; or controllers, services, repositories, component designs, or implementation code.

## 15. Social Matchmaking extension — Ready (human-approved 2026-10-31)

Fulfills: `PROJECT-BRIEF.md` §3.1, §7 (Social và Matchmaking). Detailed rules: `docs/business-rules-config-matrix.md` §3.12. This section records business rules confirmed by the human owner on 2026-10-31. It does not confirm statuses, schema, API or technology (configuration keys: `docs/business-rules-config-matrix.md` §8.9), and is Ready for business scope only, approved by the human owner on 2026-10-31.

### 15.1 Confirmed directions

- Match-finding posts are visible on a feed to signed-in Players. A Player may Apply; the host approves or rejects. The host may also Invite. Apply and Invite share one membership, slot and schedule-conflict model. Reactions/comments never create membership or take a slot.
- A host may prepare a post before publishing and invite Players during that stage. A pending invitation never holds a slot; a slot is deducted only after acceptance. An unpublished post accepts no Apply and may become full through invitations alone (preserving the current invitation-only journey).
- `SINGLES`/`DOUBLES` keep 2/4 players and produce one Match. A casual group post produces one multi-player Match without teams.
- Singles/Doubles are full only when every slot is filled. A casual group post is full when every slot is filled or when the host closes recruitment early after reaching the minimum (and having at least 1 accepted registered Player member).
- Only a casual group host may declare companions without an account; Singles/Doubles require 2/4 registered Players. Companions take slots but are not Match participants, conversation members or rating subjects.
- The court is either a host-declared external court (shown as not verified) or the host's CONFIRMED booking linked before or after gathering players. No court by the start time cancels the post. Cancellation of a linked booking cancels the Match.
- Withdrawal before full releases the slot. After full: Singles/Doubles — leaving cancels the Match (current rule). Casual group — a non-host leaving reopens the slot for manual replacement until the start time; the Match takes place only at or above the minimum.
- The host leaving cancels the post/Match; host ownership is not transferred.

### 15.2 Sections superseded by the approved extension

| Current section | Change direction |
| --- | --- |
| §2 Goals, §4 In Scope, §6.1 | Add feed, Apply, preparation before publishing, casual group posts, external court and booking before gathering. |
| §3 Non-Goals "Group chat inside Matchmaking" | Conversations live in standalone MVP Messaging, decoupled from recruitment (decision 2026-11-01; [Messaging PRD](../../messaging/prd.md), Ready). |
| §6.4, §7 leaving, §8 leaving | Singles/Doubles unchanged; casual group follows §15.1. |
| §7/§8 match types and "invitation-only" | Add casual group type; discovery becomes feed + Apply/Invite. |
| §7 "at most one OPEN request per match type" | Replaced by at most 3 open match-finding posts per Player (§15.3). |
| §7/§8 request expiry (`MATCHMAKING_REQUEST_EXPIRATION_MINUTES`, 30) and invitation timeout (15) | Post recruits until start or close; Apply/Invite default 24 hours (§15.3). |
| §7 notification events | Extended per §15.3. |
| §8.1 booking stays inside the accepted window / after formation | Booking may be linked at creation; external court allowed. |
| §9 UI/UX entry points | Feed, post detail, applicant management, unpublished post management. |

### 15.3 Detailed rules confirmed 2026-10-31

Authoritative wording: `docs/business-rules-config-matrix.md` §3.12 and §3.14. Summary:

- A post recruits until its start time or until recruitment closes. Pending Apply/Invite expire after a configurable timeout (default 24 hours), capped at the start time or the close of recruitment. Closed requests are not restored when a casual group reopens.
- Casual group: 3–12 slots; host minimum from 2 to the total; companions count toward capacity and minimum, but forming or starting a Match always requires at least 1 accepted registered Player member (`accepted >= 1`); at least one open slot when publishing. Singles and Doubles cannot declare companions.
- At most 3 open match-finding posts per Player (configurable); free posts are not limited.
- A pending Apply reserves no window; conflicts are checked on sending and on approval. Confirmed participation auto-closes the Player's overlapping pending Applies/Invites and notifies those affected.
- Out-of-range skill on Apply is a warning; the host decides.
- Feed, posts and comments: signed-in Players only. Accepted members visible to any Player; applicants and management data host-only. An unpublished post shows invitees only what they need to respond.
- Withdrawal is allowed any time before start, without penalty; casual groups re-check the minimum.
- When the host actively cancels or leaves, the host chooses to keep the booking or request its cancellation under the Booking policy. A casual group below its minimum at start is cancelled, the booking is kept and the host is told it remains valid.
- Once any member is accepted, start time, post type and capacity are locked; adding an external court or linking a booking stays allowed while there is no court. Author deletion of an active match-finding post first goes through cancellation, with booking handled by the host-choice policy. Admin hiding only hides content, never cancels the post/Match or booking, and preserves existing members’ authorized management access.
- Notifications are added for Apply received/approved/rejected, invitations, membership changes, post cancelled or closed, comments on one's own post, recruitment reopened, closed for insufficient players and linked booking cancelled. Reactions on a free post notify its author at most once per post per reactor (Social/Notifications, updated 2026-11-23); match-finding posts do not accept new reactions.

- Court already set: the only allowed change is from a host-declared external court to the host's CONFIRMED booking at the same location covering the whole post time; members are notified. A different location or replacing a linked booking is not allowed. Linking never cancels any booking.
- Configuration keys and semantics: `docs/business-rules-config-matrix.md` §8.9. `MATCHMAKING_MATCH_DURATION_MINUTES` (90) stays the default for posts without a linked booking and never overrides a linked booking's duration.

- Casual group duration (approved 2026-10-31): the host enters 60–180 minutes, default 90. When a booking is linked, the post time must lie entirely within the booking. The time of a post that already has members is never changed automatically.

No business decision remains open for this extension. The human owner approved it as Ready on 2026-10-31 (with API, schema, statuses and technology approved in [tech-design.md](tech-design.md) §24 and `docs/architecture/database-schema.md` §13 in Phase 2 on 2026-10-31).

## Ratings host alignment — approved 2026-10-15

Ratings RT-05 composes the shared rating view into existing casual Match Details/History; Matchmaking retains ownership of those pages and casual-only list/detail endpoints. Ratings owns the component, rules and APIs. Do not move casual pages into `features/ratings/` or widen casual endpoints to serve Tournament Matches. Completed retained participants enable rating; cancelled/expired/withdrawn groups never do. After all targets are rated, retain a read-only viewing entry. Ratings-given history is a separate Player route (`/ratings/given`, RT-07). See Ratings PRD §15 and Tech Design §23 for approved behavior.

## 16. Thiết kế lại Tìm kèo — đặc tả nghiệp vụ giai đoạn 1

```text
Status: Ready — người dùng duyệt ngày 10/12/2026 để triển khai giai đoạn 4 theo C1–C43; chưa dọn/xóa dữ liệu hoặc triển khai máy chủ
Owner: PM / người dùng dự án
Fulfills: PROJECT-BRIEF.md §3.2 Matchmaking, §7 Confirmed Business Decisions
Decision source: docs/plans/23_thiet-ke-lai-tim-keo.md §7, C1–C43
Stage: 4 — người dùng đã duyệt đặc tả và thiết kế ngày 10/12/2026, bắt đầu triển khai; chưa dọn dữ liệu hoặc triển khai máy chủ
Branch: feat/matchmaking-redesign
```

### 16.1. Phạm vi và cách đọc

Đây là nơi mô tả WHAT/WHY của đợt làm lại, không định nghĩa bảng dữ liệu, API, enum hoặc cách giữ tiền. Hướng đã xác nhận được ghi theo C; những đề xuất chưa được chọn phải giữ `[TBD]`. Các mô tả dưới đây không phải kết quả kiểm thử code mới.

Mục tiêu: giúp người chơi tìm buổi chơi phù hợp và giúp chủ kèo tuyển người, tổ chức danh sách, thu phí thuận tiện, giảm đăng ký rồi không đi. Không bảo đảm người chơi sẽ đến, không thêm phạt/vắng/điểm uy tín hoặc trọng tài tranh chấp. Giữ Player/Court Owner/Admin và quyền chủ kèo theo ngữ cảnh, không thêm vai trò hệ thống mới.

Hai nhu cầu cùng dùng mô hình tuyển thêm người, không tạo lại bộ chọn loại kèo bắt buộc:

- **Vãng lai có giá công bố:** chủ có sân hoặc khu vực, lịch và **một mức phí chung/người/buổi**, phụ thu tối đa tùy chọn nếu có; tuyển thêm N người, thu qua ví hoặc trực tiếp. C33 đã bỏ giá nam–nữ; không thêm giới tính hồ sơ hoặc bước chọn mức giá theo giới.
- **Tìm bạn chơi trước:** có lịch/khu vực, có thể chưa có sân/phí; gom người, thêm sân ở trong hoặc ngoài hệ thống, chia chi phí thực tế; chủ có thể dùng Split Bill để tính khoản thu trước nếu muốn.

Nguồn sân, cách tính phí và hình thức thu là ba lựa chọn độc lập. Sân ngoài không bắt buộc có booking; booking có sẵn không tự quyết định mức phí hay cách thu. Một nhóm đã có sân vẫn có thể chia thực tế, không buộc giá cố định.

**Thanh toán booking và thu người chơi — D7cA/C40:** trong luồng Tìm kèo mới, chủ thanh toán booking theo luồng bình thường của Booking, rồi thu người chơi bằng phí tham gia hoặc Split Bill mới. Không đưa thêm lựa chọn đặt sân và trừ ví đồng loạt cả nhóm của luồng cũ vào UI Tìm kèo mới. Giữ lịch sử chia tiền booking/giao dịch/hoàn cũ; cách chuyển đổi endpoint/consumer ở thiết kế kỹ thuật, không tự xóa dữ liệu hoặc đổi quyền trừ ví. Thanh toán sân ngoài vẫn do nhóm tự thu xếp; không bắt chủ phải đặt sân trên hệ thống để dùng thu phí.

**Định hướng kết nối đã làm rõ ở C38:** người chơi có thể tự thống nhất/đặt sân ngoài và đi chơi dù không cập nhật sân lên web. Chi tiết sân là thông tin hỗ trợ, không phải bằng chứng bắt buộc để chốt, bắt đầu, kết thúc hoặc nhận tiền. Không tự hủy, tự hoàn hoặc giữ kèo chờ chủ xác nhận chỉ vì thiếu trường sân. Khu vực tìm người theo C3/C36 vẫn áp dụng; không bắt buộc người dùng chứng minh việc đi chơi qua booking hoặc ảnh/xác nhận sân.

**Ranh giới:** không sửa trang/dữ liệu Cộng đồng, User, sân hoặc giải đấu để phục vụ đợt làm lại; không thay phong độ/thành tích giải. Chỉ ẩn gửi đánh giá sau trận mới và giữ lịch sử theo C4; việc khóa endpoint Rating chưa được chọn. Giữ đường dẫn cũ tương thích; chưa định nghĩa URL chính mới.

### 16.2. Khái niệm người dùng cần phân biệt

| Khái niệm | Ý nghĩa trong thiết kế mới |
|---|---|
| Số người cần tuyển thêm | Số suất tuyển qua bài, không phải số người thi đấu đồng thời hoặc tổng nhóm. Chủ không chiếm một suất tuyển mới |
| Chờ duyệt/lời mời đang chờ | Chưa giữ suất, chưa được tính đã tham gia hoặc đã trả |
| Đã được nhận | Giữ một suất; có thể vẫn chưa trả tiền. Chủ quyết định loại người chưa trả, không tự loại vì thiếu ví |
| Chốt danh sách | Chủ quyết định dừng tuyển/chốt buổi, không buộc đủ N hoặc có tối thiểu một người khác; có thể chưa có sân hoặc còn người chưa trả |
| Đã thanh toán | Ví đã thu thành công hoặc chủ đã xác nhận nhận tiền ngoài; không suy ra từ chốt hoặc từ booking của chủ đã trả |
| Phí tham gia | Giá buổi chơi công bố cho mỗi người, có thể gồm sân/cầu, khác khoản đặt sân |
| Khoản thu trước theo Split Bill | Khoản tính từ chi phí ước tính, không tự là giá cuối cùng hoặc cọc mất khi bỏ buổi |
| Buổi kết thúc / tiền đã hoàn tất | Hai tiến trình riêng: buổi hết giờ không tự chứng minh mọi người đã trả, đã hoàn hoặc chủ đã nhận tiền |

Các nhãn trên là ngôn ngữ sản phẩm, không tự tạo trạng thái lưu trữ mới. Tuyển thêm N vẫn cần giới hạn nhận người và kiểm tra trùng lịch; C25 bỏ điều kiện tối thiểu để chốt, không bỏ quyền chủ/thời gian hợp lệ/quy tắc bảo toàn tiền.

### 16.3. Luồng A — tuyển vãng lai có giá công bố

```mermaid
flowchart TD
    A["Chủ tạo bài: lịch, sân/khu vực, số người tuyển, phí, cách thu"] --> B["Đăng bài / mời người chơi"]
    B --> C["Xin tham gia / nhận lời mời: chưa giữ suất khi còn chờ"]
    C --> D["Được nhận: giữ suất, chưa đồng nghĩa đã trả"]
    D --> E["Chủ chốt, không buộc đủ N hoặc số người tối thiểu"]
    E --> F{"Hình thức thu"}
    F -->|"Ví"| G["Thu riêng từng người theo mức phí đã đồng ý"]
    G -->|"Thành công"| H["Đã trả, hệ thống giữ tiền; khóa tự rút"]
    G -->|"Thất bại"| I["Báo chủ và người chơi; vẫn giữ suất"]
    I --> J["Trao đổi / nạp tiền / trả trực tiếp"]
    F -->|"Trực tiếp"| K["Chủ tự thu, xác nhận đã nhận tiền"]
    J -->|"Đã trả trực tiếp"| K
    K --> L["Đã trả ngoài; khóa tự rút, không tạo giao dịch ví"]
    H --> M["Buổi diễn ra và kết thúc"]
    L --> M
    M --> N["Chủ bấm nhận khoản phí ví đủ điều kiện sau buổi"]
```

Các nhánh thất bại/hủy/loại vẫn tuân bảng quyền §16.5; sơ đồ không buộc phải trả xong mọi người mới được chốt. Một người trả thất bại không hủy kết quả đã thu của người khác. Chốt khi chưa có người được nhận không tự phát sinh thu tiền.

**Tuyển bù sau chốt — đã chọn D1A/C30:** chủ mở tuyển bù trên cùng buổi, giữ hiệu lực danh sách cũ. Người mới được nhận rồi chủ chốt bổ sung; chỉ thu phần của người mới, không chốt lại cả danh sách hoặc thu lại người cũ đã trả. Tiếp tục giữ giới hạn suất, thông báo thất bại và lựa chọn trả trực tiếp theo C18/C21. **C43 đã chọn:** đến giờ chơi mà người mới được nhận chưa được chốt bổ sung thì giữ họ trong buổi đã từng chốt, không tự thu tiền; người chơi chủ động trả sau hoặc chủ xác nhận thu ngoài. Không hủy cả buổi hoặc đưa người cũ về chưa chốt. Buổi chưa từng chốt vẫn hết hạn theo quy tắc hiện có. Không tự tạo buổi khác, mất lịch sử tiền hoặc làm người cũ trở về chưa chốt.

**Giá công bố — đã chọn D3A/C32:** khóa giá cơ bản và hình thức thu của bài từ lần nhận người đầu tiên, phụ thu chỉ theo điều kiện đã công bố. Vẫn cho từng người trả trực tiếp thay ví; không khóa thao tác quyết toán Split Bill thực tế. Không dùng sửa mô tả để thay giá đã cam kết.

Nếu chọn booking đã có, lấy lịch/địa điểm từ booking hợp lệ của chủ. Đặt ngoài thì chủ có thể khai sân hoặc không cập nhật; nếu khai, hiển thị chủ cung cấp/chưa xác minh; nếu không, dùng “Chưa cập nhật sân”, không khẳng định chưa đặt sân thực tế. Không tự lấy tổng booking chia cho số đang tuyển để đặt phí. Khu vực tìm người vẫn bắt tỉnh/thành, phường/xã tùy chọn. **C38 thay hướng cũ “đến giờ chưa có sân thì hủy”**; đây là thay đổi nghiệp vụ cần sửa luồng/worker sau khi được phép triển khai, code hiện tại chưa đổi.

**Thay thông tin — đã chọn D6a/D6b:** khóa ngày, khung giờ và tỉnh từ lần nhận người đầu (C36), vẫn cho bổ sung sân trong tỉnh nếu chủ muốn. Chủ được tăng/giảm số suất trước giờ chơi nhưng không giảm dưới số đang được giữ (C37); không tự đổi phí, thu thêm hoặc tính lại Split Bill. C46 cho chủ đổi sân trước giờ trong cùng tỉnh/thành, giữ lịch/phí đã khóa và thông báo người đã được nhận.

### 16.4. Luồng B — tìm người, thêm sân và chia chi phí

```mermaid
flowchart TD
    A["Đăng tìm người: lịch, khu vực, số người cần thêm; chưa rõ phí"] --> B["Apply/Invite, chủ nhận người và tự quyết định chốt"]
    B --> C["Tự thống nhất/đặt sân; cập nhật lên web nếu muốn"]
    C --> D{"Chủ có muốn tính thu trước?"}
    D -->|"Không"| E["Không bắt nhập chi phí hoặc thu tiền trước"]
    D -->|"Có"| F["Mở Split Bill, nhập khoản chi và số người chia"]
    F --> G["Chia đều tổng cho số người chủ khai; công bố khoản ước tính"]
    G --> H["Thu trước theo cách đã chọn, ghi nhận đúng nguồn"]
    E --> I["Buổi chơi diễn ra"]
    H --> I
    I --> J["Nhập sân, cầu và chi phí thực tế; đối chiếu khoản đã trả"]
    J --> K["Tính phần còn phải trả hoặc cần hoàn, không thu lại khoản cũ"]
    K --> L["Thiếu: người chơi chủ động trả thêm; thừa: hoàn theo nguồn đã thu"]
    L --> M["Sau giờ kết thúc, kèo không hủy, đã quyết toán: chủ bấm nhận khoản đủ điều kiện"]
```

Split Bill chỉ là công cụ chủ động mở khi cần; không dùng thì không bắt nhập thông số/thu trước. Chia đều theo số người chủ khai, có thể gồm chủ và người ngoài app. Không buộc bạn bên ngoài đăng ký tài khoản chỉ để đếm vào mẫu số; không tự coi người ngoài có ví hoặc quyền chat.

**C44 được người dùng chọn A trong giai đoạn 4:** chủ có thể bật và tính thu trước sau khi đã nhận người. Người đăng ký khi chưa biết mức phí phải chủ động thanh toán; việc chủ bật công cụ không cấp quyền tự trừ ví họ. Giữ mức phí đã đồng ý tại thao tác đăng ký/nhận lời, không để chủ duyệt sau ghi đè báo giá của người chơi.

**C45 được người dùng chọn B:** bài chọn tự thu trực tiếp vẫn cho người chơi chủ động trả bằng ví. Khoản này được giữ và chủ nhận sau buổi theo điều kiện hiện hành; hình thức trực tiếp không tự tạo lệnh trừ ví khi chốt. Xác nhận thu trực tiếp và trả ví cùng dùng số còn phải trả, không thu hai lần.

**C41/C42 đã chọn khi thiết kế kỹ thuật:** chủ là đầu mối tổng hợp chi phí, thu và hoàn từng người; khoản bạn bè ứng hộ tự đối trừ ngoài hệ thống, không thêm tính hoàn ứng nhiều người. Chia theo số đồng nguyên: các người khác chịu phần nguyên bằng nhau, chủ chịu phần lẻ; 100.000đ/3 là 33.333đ, 33.333đ và 33.334đ cho chủ. Bảng chia phải hiện rõ và cộng đúng tổng thực chi; không đổi dữ liệu ví cũ.

**Quyết toán đã chọn D4A/C34:** chủ nhập thực chi, hệ thống tính phần chênh lệch sau đối chiếu khoản đã thu/đã ứng. Thiếu thì người chơi chủ động thanh toán thêm hoặc trả trực tiếp để chủ xác nhận, không tự trừ ví khoản bổ sung. Thừa thì hoàn theo nguồn đã thu: ví qua hệ thống, trực tiếp do chủ hoàn ngoài và ghi nhận. Không chuyển khoản cần hoàn cho chủ hoặc thu lại phần đã trả. Cách biểu diễn nhiều người ứng, phần lẻ và tiến trình hoàn lỗi cần cụ thể hóa ở thiết kế tiếp theo; không tự biến thành chia theo tỷ lệ khác.

**Điều kiện nhận đã chọn D5A/C35:** chỉ mở quyền nhận phí ví sau giờ kết thúc theo lịch, kèo không bị hủy và đã quyết toán nếu dùng Split Bill. Chủ vẫn phải bấm thì mới chuyển, không tự chuyển vì hết giờ; loại phần còn cần hoàn và khoản đã chuyển khỏi số được nhận. Không mở quyền nhận sớm bằng một nút tự khai buổi đã kết thúc. Việc chủ không bấm không tự cho phép hệ thống chuyển thay.

C38 làm rõ không thêm điều kiện phải có booking, phải cập nhật sân ngoài hoặc xác minh địa điểm vào quyền nhận tiền. Không tự đổi kèo thành đã hủy chỉ vì không cập nhật sân rồi chặn nhận/hoàn phí. Các quy tắc tiền đã được người dùng chọn vẫn giữ; việc thiếu địa điểm trên web tự nó không chứng minh buổi không diễn ra.

**Booking bị hủy — đã chọn D7bA/C39:** booking có thật đã gắn với buổi bị hủy thì xử lý hủy/hoàn tiền booking theo chính sách của Booking; buổi/kèo vẫn giữ để chủ tự tìm sân ngoài hoặc booking khác, hoặc chủ tự hủy kèo. Không tự hoàn phí tham gia hay hủy danh sách chỉ vì booking bị hủy. Hiển thị đúng booking đã hủy, không giữ nhãn đặt sân còn hiệu lực hoặc ép chủ cập nhật sân thay thế. Không xóa lịch sử booking/liên kết/tiền cũ để gắn sân mới; quy tắc lịch/tỉnh C36 và tiền C20–C35 vẫn áp dụng.

C40 tách nguồn trả: tiền chủ đã trả cho booking không phải khoản phí thành viên đã nộp cho chủ; hủy/hoàn booking cũng không phải hoàn phí tham gia. Không dùng một khoản làm căn cứ ghi đã thu/đã hoàn cả hai phía, và không thu thêm một lần tiền sân theo cách cũ trên cùng nghĩa vụ đã thu bằng phí/Split Bill mới.

Ví dụ minh họa cách tính, không là giá mặc định: sân 240.000đ + cầu 80.000đ = 320.000đ, chủ khai bốn người chia thì mỗi người chịu 80.000đ. Nếu chủ ứng toàn bộ, ba người còn lại trả chủ tổng 240.000đ; chủ vẫn chịu phần 80.000đ của mình. Nếu mỗi người đã trả 60.000đ tiền sân, chỉ còn 20.000đ/người; không thu lại 80.000đ. Khoản ví cần hoàn không được đồng thời chuyển cho chủ.

### 16.5. Bảng quyền và nghĩa vụ đã xác nhận

Các hành động phải đúng chủ/thành viên và thời gian/trạng thái hợp lệ; không suy ra quyền ngoài kèo từ bảng này.

| Tình huống/hành động | Quyền và kết quả đã chốt | Phần cần hoàn thiện |
|---|---|---|
| Player xin vào/chủ mời | Giữ luồng Apply/Invite; đang chờ chưa giữ suất | Điều kiện trình độ/trùng lịch còn theo phạm vi hiện hành nếu chưa có thay đổi riêng |
| Chủ chốt | Không buộc đủ N/tối thiểu một người; chốt khác trả tiền. Tuyển bù giữ cùng buổi/người cũ, chốt bổ sung và chỉ thu người mới theo C30 | Chi tiết kỹ thuật vòng đời ở giai đoạn 3, không tự quay lại chốt toàn bộ |
| Thu ví thành công/thất bại | Kết quả từng người; thất bại báo chủ và người chơi, vẫn giữ suất | Thử lại chỉ phần chưa trả, không trừ hai lần; chưa tự chọn lịch tự thu lại |
| Chủ xác nhận trả trực tiếp | Được xác nhận nhận tiền, kể cả bài ban đầu chọn ví; ghi đúng nguồn ngoài | Sửa/hủy xác nhận và nhận thông báo hoàn ngoài: D2/D7 |
| Thành viên đã trả ví/đã xác nhận trả ngoài muốn tự rút | Khóa tự rút; xin hủy/hoàn theo quy tắc riêng | Luồng xin hủy chưa được chốt ở D7, không tự phạt hoặc hoàn vô điều kiện |
| Người đã được nhận chưa trả | Vẫn giữ suất, chủ quyết định loại và tuyển bù; không tự loại do thiếu tiền | Thời hạn tự rút chưa trả kế thừa trước giờ chơi; thay mốc booking cũ phải được thiết kế rõ |
| Chủ loại người chưa trả | Chủ được quyết định; không phát sinh hoàn khoản chưa từng thu; chủ chọn tuyển bù cùng buổi theo C30 | Giới hạn thao tác sau giờ bắt đầu chưa được mở rộng |
| Chủ loại người đã trả trước giờ chơi | Loại và trả suất ngay theo C31; phải hoàn đủ phí theo nguồn, theo dõi nghĩa vụ hoàn riêng | Hoàn lỗi/hoàn ngoài còn phải ghi tiến trình; không đánh dấu hoàn xong hoặc chuyển khoản cần hoàn cho chủ |
| Chủ hủy toàn bộ | Hoàn đủ phí tham gia đã thu; hoàn ví qua hệ thống, hoàn ngoài do chủ thực hiện | Booking xử lý riêng theo chính sách sở hữu; không cộng hai lần khoản hoàn |
| Chủ nhận tiền | Sau giờ kết thúc theo lịch, kèo không hủy và đã quyết toán nếu dùng Split Bill; chủ bấm mới chuyển, không tự chuyển hoặc chuyển phần cần hoàn/đã chuyển | D5 đã chọn C35; buổi không diễn ra và ngoại lệ ở D7 còn mở |
| Người rời/được loại | Giữ nguyên lịch sử tiền và các nghĩa vụ hoàn; quyền chat theo thành viên hiện hành | Không xóa tin nhắn cũ/nhóm độc lập; tự thêm lại quyền chat khi quay lại chưa được chọn |
| Chủ sửa giá/hình thức thu của bài đã có người được nhận | Khóa theo C32; một mức giá chung theo C33, không đổi cam kết cho người cũ | Không chặn trả ngoài thay ví từng người hoặc quyết toán Split Bill; không tự trừ ví phần cần trả thêm theo C34 |
| Split Bill thực tế khác khoản thu trước | Chủ khai thực chi, hệ thống đối chiếu; thiếu phải chủ động trả thêm, thừa hoàn theo nguồn trước khi chủ nhận phần thuộc diện hoàn | Không coi mọi phần đã thu là tiền chủ được nhận; C41 không mở cơ chế hoàn ứng nhiều người; xử lý khoản ứng hộ bên ngoài |
| Chủ sửa ngày/giờ/tỉnh sau lần nhận đầu | Khóa theo C36; được bổ sung sân trong tỉnh đã chọn nhưng việc cập nhật là tùy chọn | Đổi sân trước giờ theo C46; giữ timezone/kiểm tra lịch và lịch sử liên kết sân cũ |
| Chủ sửa số suất cần tuyển trước giờ chơi | Được tăng/giảm theo C37, không thấp hơn số đang giữ; không tự đổi giá hoặc mẫu số Split Bill | Giữ danh sách/tiền cũ; các giới hạn kỹ thuật trong thiết kế tiếp theo không thay quyền được chọn |
| Đến giờ hoặc kết thúc mà chưa cập nhật sân | Không tự hủy, tự hoàn, buộc chờ xác nhận hoặc chặn tiến trình chỉ vì thiếu địa điểm theo C38 | Booking gắn rồi hủy cũng giữ kèo theo C39; tiền booking xử lý riêng |
| Booking đã gắn bị hủy | Giữ kèo, danh sách và phí tham gia theo C39; chủ tự tìm sân khác hoặc tự hủy kèo. Hủy/hoàn tiền booking theo chính sách Booking | Không áp dụng tiếp cascade hủy buổi của code cũ; không thay chính sách booking/giải hoặc xóa lịch sử tiền |
| Chủ thanh toán booking cho kèo mới | Dùng thanh toán booking bình thường của chủ; thu người qua phí tham gia/Split Bill mới theo C40 | UI kèo mới không thêm lựa chọn chia booking trừ ví đồng loạt; lịch sử chia booking cũ vẫn xem/đối chiếu được |

Tiền trả booking của chủ không tự chứng minh thành viên đã trả phí; hướng mới phải tách hai tín hiệu này. Quy tắc đang chạy chặn cả rút/loại sau booking đã trả không đáp ứng C24, nên không thể chỉ đổi nhãn nút rồi coi hoàn thành.

Loại/trả suất và hoàn là hai tiến trình khác nhau theo D2A/C31. Người đã bị loại không tiếp tục là thành viên chỉ vì đang chờ hoàn; phần tiền còn phải hoàn vẫn được giữ lại và theo dõi đến khi hoàn thành, không biến thành tiền chủ được nhận. Hoàn ngoài do chủ thực hiện và ghi nhận theo đúng nguồn, không tạo hoàn ví cho khoản hệ thống chưa thu.

### 16.6. Yêu cầu trình bày và giao tiếp

- Danh sách/thẻ ưu tiên lịch, khu vực/sân, trình độ, suất còn tuyển và phí có đơn vị; không hiển thị chưa có giá thành miễn phí.
- Một form chia nhóm, không wizard. Hướng A thể thao hiện đại theo C28/DS01; thiết kế trực quan thuộc giai đoạn 2.
- Kèo của tôi có Cần xử lý/Đang tuyển/Sắp chơi/Lịch sử theo C6; nhiệm vụ cần xử lý có thể đồng thời xuất hiện trong nhóm tiến trình. Danh sách không nhân đôi cùng một buổi vì có cả bài và trận.
- Người chơi/chủ phân biệt được: được nhận, đã chốt, chưa trả, đã trả ví, chủ xác nhận trả ngoài, khoản đang hoàn/chưa nhận. Đây là yêu cầu thông tin, không tự định nghĩa enum.
- Thông báo lỗi thu gửi cả chủ và người liên quan; xác nhận ngoài không giả làm xác nhận của ngân hàng/ứng dụng. Thành công/hoàn/nhận tiền chỉ hiển thị theo kết quả thực tế, không suy đoán từ thao tác bấm.
- Rời/kick không được xóa tiền đã thu hoặc khiến người bị ảnh hưởng không biết khoản hoàn còn đang xử lý; chi tiết quyền xem giao dịch thuộc thiết kế tiếp theo.

### 16.7. Đối chiếu quyết định và phần thay thế cần thiết kế

| Nhóm | Nguồn quyết định | Thay đổi so với phạm vi cũ |
|---|---|---|
| Tuyển người/chốt | C14, C21, C25, C30 | Tuyển thêm N, chủ tự chốt không mức tối thiểu; tuyển bù cùng buổi, giữ hiệu lực người cũ, chốt bổ sung chỉ thu người mới |
| Lịch/địa điểm/suất | C3, C36–C39 và nhu cầu §12.7 của plan | Khóa lịch/tỉnh từ lần nhận đầu; số suất được thay nhưng không dưới số đang giữ; sân tùy chọn, booking hủy không tự hủy kèo; tiền booking tách riêng |
| Giá/thu phí | C15–C18, C23, C32–C33 | C33 thay phần nam–nữ bằng một mức chung; ví/trực tiếp, kết quả từng người; khóa giá/cách thu bài từ lần nhận đầu, giữ ngoại lệ trả ngoài từng người |
| Chia chi phí/đặt sân | C16, C19, C26, C34, C40 | Split Bill mới tùy chọn, chia đều theo số người chủ khai; chủ thanh toán booking bình thường, không thêm cách trừ ví cả nhóm cũ vào UI mới; giữ lịch sử cũ |
| Rút/loại/hủy/nhận | C20–C24, C27, C31, C35 | Khóa tự rút sau trả ví/ngoài; loại/trả suất ngay kèm hoàn đủ; giữ tiền tới sau lịch kết thúc, kèo không hủy, đã quyết toán nếu dùng Split Bill; chủ bấm mới chuyển |
| Trải nghiệm/bảo toàn | C2, C4–C13, C28 | Kèo của tôi, ẩn gửi sao mới/giữ lịch sử; UI A; không seed kèo, không đụng Cộng đồng/giải, dev/server nâng cấp tại chỗ |

Trước triển khai cần cập nhật đúng `PROJECT-BRIEF.md` §3.2, business-rules matrix, Matchmaking Tech Design, schema và Tasks; phần thu/giữ/hoàn/chuyển phải đồng bộ với PRD/Tech Design Payments, phần chat với Messaging, phần sân với Booking. Lượt giai đoạn 1 hiện chỉ sửa PRD này và plan, chưa sửa shared Brief/schema, không tự thay phạm vi Ready của module tiền/booking/giải. Chuyển cho chủ trong phạm vi này là nghiệp vụ ví nội bộ cần thiết kế; không tự tạo kênh payout ngân hàng hoặc thay luồng rút tiền Admin hiện hữu.

### 16.8. Trạng thái quyết định và các điểm còn thiếu

| Mã | Cần chốt | Phương án đề xuất để người dùng xem | Ảnh hưởng |
|---|---|---|---|
| **D1 — đã chọn A / C30** | Tuyển bù và thu người mới sau chốt | Chủ mở tuyển bù trong cùng buổi; giữ hiệu lực người cũ, chốt bổ sung/chỉ thu người mới; không mở lại toàn danh sách | Cập nhật luồng A/bảng quyền và MM-R15, không hỏi lại |
| **D2 — đã chọn A / C31** | Loại người đã trả, khi nào trả suất | Loại/trả suất ngay, theo dõi nghĩa vụ hoàn riêng; không chuyển phần còn phải hoàn cho chủ. Hoàn ngoài do chủ thực hiện/ghi nhận, không tự coi đã hoàn vì bấm loại | Cập nhật bảng quyền và MM-R08/MM-R16, không hỏi lại |
| **D3 — đã chọn A / C32** | Đổi phí công bố/hình thức thu của bài sau nhận người | Khóa từ lần nhận đầu, phụ thu theo điều kiện đã công bố. Vẫn giữ trả trực tiếp thay ví từng người theo C18 và quyết toán Split Bill thực tế | Cập nhật luồng A/bảng quyền và MM-R17, không hỏi lại |
| **D4 — đã chọn A / C34** | Thu trước và quyết toán Split Bill | Chủ nhập thực chi, hệ thống đối chiếu; thiếu phải chủ động trả/xác nhận trả thêm, không tự trừ ví; thừa hoàn đúng nguồn đã thu, không chuyển phần cần hoàn cho chủ | Không hỏi lại; cơ chế hoàn chênh lệch mới phải đồng bộ tài liệu Payments trước triển khai, không thay chính sách booking/giải |
| **D5 — đã chọn A / C35** | Thời điểm sớm nhất cho chủ bấm nhận | Sau giờ kết thúc theo lịch, kèo không hủy, đã quyết toán nếu dùng Split Bill; chủ bấm mới chuyển. Không có nhận sớm theo lời khai, không tự chuyển hoặc chuyển phần cần hoàn | Không hỏi lại gate; trường hợp không diễn ra/chủ không bấm vẫn thuộc D7 |
| **D6 — đã chọn / C33/C36/C37** | Giá chung, lịch/tỉnh và số suất | Một giá chung; khóa lịch/tỉnh từ lần nhận đầu, được bổ sung sân trong tỉnh; tăng/giảm số tuyển trước giờ nhưng không dưới số đang giữ. Không tự đổi phí hoặc chạy lại Split Bill | Không hỏi lại các lựa chọn này; cập nhật bảng quyền và MM-R21/MM-R22 |
| **D7a — đã chọn hướng riêng / C38** | Thiếu cập nhật sân/đặt ngoài | Sân chi tiết là tùy chọn; không tự hủy, hoàn hoặc buộc xác nhận chỉ vì không cập nhật sân; người dùng có thể tự đặt và chơi bên ngoài | Không chọn A tự hủy hoặc B giữ chờ xác nhận của đề xuất trước; phải bỏ cả hai ràng buộc đó trong thiết kế mới |
| **D7b — đã chọn A / C39** | Booking thực sự gắn kèo rồi bị hủy | Giữ kèo để chủ tự tìm sân ngoài/booking khác hoặc quyết định hủy kèo; tiền booking xử lý riêng theo chính sách Booking, không tự hủy kèo/hoàn phí tham gia | Cập nhật luồng/bảng quyền/MM-R24; chưa đổi code cancellation/reconciliation |
| **D7c — đã chọn A / C40** | Luồng đặt sân trừ ví cả nhóm cũ trong Tìm kèo mới | Chủ thanh toán booking bình thường, thu người bằng phí tham gia/Split Bill mới; UI Tìm kèo mới không đưa thêm lựa chọn chia booking trừ ví cả nhóm cũ, lịch sử cũ giữ | MM-R25; endpoint/consumer và tương thích tài chính phải thiết kế ở giai đoạn 3, không xóa dữ liệu hoặc coi code cũ đã đổi |
| D7 — ranh giới phần còn lại | Xin hủy, xác nhận ngoài và tương thích | Tự rút đã khóa; nếu chủ đồng ý loại thì hoàn theo C24/C31. Chưa có yêu cầu thêm hệ thống duyệt xin hủy/tranh chấp hoặc chức năng sửa lịch sử xác nhận ngoài, không tự đưa vào bản mới. Chuyển đổi code/dữ liệu cũ thuộc giai đoạn 3 và phạm vi dọn phải được duyệt riêng | Nếu thiết kế tiếp theo thực sự cần đổi quyền/logic ngoài các C đã chọn thì hỏi trước; không tự chọn quy tắc mới hoặc dùng reset/dọn để né tương thích |

Đối chiếu `backend/src/db/schema/users.ts` cho thấy hồ sơ hiện không có giới tính. Sau đó người dùng chọn bỏ phân giá theo giới (C33), nên không còn nhu cầu thêm field hoặc chọn giá nam/nữ; đây không còn là câu hỏi chặn giai đoạn 1.

D1–D6 và D7a/D7b/D7c đã có đáp án C30–C40, không còn để các câu đã trả lời như TBD. Bản nháp luồng/quyền/tiêu chí nghiệp vụ chính đã đủ để trình review đầu ra giai đoạn 1 và làm căn cứ thiết kế giao diện tiếp theo. Điều này không đánh dấu Ready hoặc cho phép triển khai từ Draft. C41–C43 đã chốt thêm phạm vi thu/hoàn, phần lẻ chủ chịu và lượt tuyển bù đến giờ; hợp đồng, cấu trúc, khóa giao dịch, tiến trình nền và tương thích mã/dữ liệu là việc giai đoạn 3 đã định trong kế hoạch; nếu phát sinh quyết định nghiệp vụ mới thì tiếp tục hỏi trước.

**Kết quả nhóm vừa hỏi:** D6a chọn A, D6b chọn A; D7a bỏ cập nhật sân bắt buộc; D7b chọn A giữ kèo khi booking hủy; D7c chọn A chủ trả booking bình thường và thu người qua luồng mới. Không hỏi lại đã đến sân/đòi chứng minh sân hoặc lặp các lựa chọn đã được xác nhận.

### 16.9. Tiêu chí nghiệm thu nghiệp vụ dự kiến

Chỉ các quy tắc đã được chọn mới là cơ sở kiểm chứng; các nhánh phụ thuộc D chưa có đáp án không được tự điền kỳ vọng.

| Mã | Tình huống | Kết quả cần đạt | Nguồn |
|---|---|---|---|
| MM-R01 | Tạo bài tuyển thêm ba người | Hiển thị ba suất tuyển mới, chủ không chiếm một suất; không bắt chọn đơn/đôi/giao lưu | C14 |
| MM-R02 | Không có người được nhận hoặc chưa đủ số tuyển | Chủ vẫn chốt được nếu đúng quyền/thời gian/trạng thái, không tự thu khoản của người chưa có | C25 |
| MM-R03 | Chưa có sân khi đăng | Bắt tỉnh/thành, phường/xã tùy chọn; không bắt booking hay giá cố định khi chia thực tế | C3/C16 |
| MM-R04 | Chọn booking hợp lệ hoặc khai sân ngoài | Booking cung cấp lịch/địa chỉ; sân ngoài hiển thị chủ khai; không suy ra phí mỗi người từ tổng booking | Nhu cầu §12.7 |
| MM-R05 | A trả ví thành công, B thiếu tiền khi chốt | A được ghi nhận đã trả, B/chủ được báo lỗi của B; B vẫn giữ suất; không đảo giao dịch A chỉ vì B thất bại | C18/C21 |
| MM-R06 | B chuyển khoản ngoài và chủ xác nhận | B được ghi nhận đúng nguồn, khóa tự rút; không tạo giao dịch ví hoặc thu lại cùng khoản | C18/C23 |
| MM-R07 | Đã trả ví hoặc được xác nhận trả ngoài tự rút | Luồng tự rút bị khóa; không mặc định người đó mất tiền hoặc được hoàn ngay | C20/C23 |
| MM-R08 | Chủ loại người đã trả trước giờ | Loại/trả suất ngay, hoàn đủ theo nguồn là nghĩa vụ riêng; hoàn đang xử lý không hiển thị đã xong, khoản đó không chuyển cho chủ | C24/C31 |
| MM-R09 | Chủ hủy cả buổi đã thu phí | Hoàn đủ phí tham gia, không trả ví giả cho khoản trả ngoài, không hoàn hai lần hoặc xóa tiền cũ | C20 |
| MM-R10 | Buổi hết giờ, chủ chưa bấm nhận | Chưa tự chuyển tiền; chỉ mở nhận sau giờ kết thúc, kèo không hủy, đã quyết toán nếu dùng Split Bill; chủ bấm chỉ nhận phần đủ điều kiện | C22/C27/C35 |
| MM-R11 | Chủ không dùng / dùng Split Bill | Không dùng thì không bắt thu trước; dùng thì chia đều theo mẫu số chủ khai hợp lệ, có thể gồm người ngoài app | C19/C26 |
| MM-R12 | Bốn người đã trả mỗi người 60k sân, phát sinh 80k cầu chung | Chỉ còn 20k/người; từng người chủ động trả thêm hoặc trả ngoài có xác nhận, không tự trừ ví hoặc thu lại 80k/người | C16/C26/C34 |
| MM-R13 | Xem khu cá nhân / triển khai lại UI | Đủ bốn phần theo C6; không nhầm được nhận/chốt/đã trả; giữ đường dẫn tương thích, không ảnh hưởng Feed/giải | C2/C6/C10/C12/C28 |
| MM-R14 | Nâng cấp dữ liệu hoặc bỏ seed kèo | Không reset dev/server; giữ User/sân/Cộng đồng/giải; chưa dọn các phụ thuộc chưa được duyệt | C7–C13 |
| MM-R15 | Chủ mở tuyển bù và chốt thêm người mới | Giữ cùng buổi và hiệu lực danh sách cũ; chỉ chốt/thu phần bổ sung, không thu lại người đã trả hoặc trả suất vượt giới hạn | C30 |
| MM-R16 | Đã loại/trả suất nhưng hoàn chưa xong | Nghĩa vụ hoàn và nguồn tiền vẫn còn xem/đối chiếu được; không biến phần phải hoàn thành tiền chủ được nhận, không giữ người đó là thành viên chỉ vì chờ hoàn | C31 |
| MM-R17 | Đã có người được nhận, chủ sửa giá/cách thu bài | Giá cơ bản/hình thức thu bài bị khóa; vẫn xác nhận được trả trực tiếp thay ví từng người và quyết toán Split Bill theo phạm vi riêng | C32 |
| MM-R18 | Tạo bài có phí công bố | Một mức chung/người/buổi, phụ thu tùy chọn theo điều kiện; không có hai giá nam/nữ hoặc yêu cầu thêm giới tính vào hồ sơ | C33 |
| MM-R19 | Thu trước 80k/người, thực tế 75k/người | Ghi phần cần hoàn 5k/người, hoàn đúng nguồn đã thu; không chuyển phần cần hoàn cho chủ hoặc báo đã hoàn khi chưa thực hiện | C34 |
| MM-R20 | Chủ bấm nhận trước giờ kết thúc hoặc Split Bill chưa quyết toán | Không được nhận; hết giờ/đủ điều kiện vẫn không tự chuyển khi chủ chưa bấm, không mở nhận sớm bằng lời khai | C35 |
| MM-R21 | Đã nhận người đầu tiên rồi chủ sửa lịch/tỉnh | Khóa ngày/khung giờ/tỉnh; vẫn được bổ sung sân trong tỉnh nếu muốn. Không bắt cập nhật hoặc chứng minh đã đặt sân ngoài | C36/C38 |
| MM-R22 | Đang có ba người giữ suất, chủ thay số tuyển | Trước giờ chơi được tăng hoặc giảm tới ba; không giảm xuống hai, không tự đổi phí/thu thêm/chạy lại Split Bill | C37 |
| MM-R23 | Kèo đã chốt, chủ đặt sân ngoài nhưng không cập nhật lên web | Buổi tiếp tục theo lịch, không tự hủy/hoàn hoặc giữ chờ sân; sau buổi vẫn nhận được phần tiền đủ điều kiện C35 khi chủ bấm, không thêm kiểm tra địa điểm | C38/C35 |
| MM-R24 | Booking có thật đã gắn với kèo bị hủy | Tiền booking hủy/hoàn theo chính sách Booking; kèo/danh sách vẫn giữ, không tự hoàn phí tham gia. Chủ có thể tự tìm sân khác hoặc hủy kèo; lịch sử booking/tiền cũ còn đối chiếu được | C39 |
| MM-R25 | Chủ đặt sân cho kèo mới hoặc xem lịch sử chia booking cũ | Chủ dùng thanh toán booking bình thường, thành viên trả qua phí/Split Bill mới; không thêm lựa chọn trừ ví cả nhóm cũ vào UI mới hoặc thu trùng tiền sân. Lịch sử booking, người đã trả và hoàn cũ không bị xóa/ghi lại | C40 |
| MM-R26 | Bạn bè ứng hộ một phần tiền sân/cầu | Chủ tổng hợp chi phí thu/hoàn từng người; nhóm tự đối trừ ứng hộ ngoài hệ thống, không tạo giao dịch hoàn ứng chưa được yêu cầu | C41 |
| MM-R27 | Tổng 100.000đ chia ba người gồm chủ | Hai người 33.333đ, chủ 33.334đ; hiện phần lẻ chủ chịu và cộng đúng tổng, không đổi số thập phân của lịch sử ví | C42 |
| MM-R28 | Buổi đã chốt, tuyển bù nhận người nhưng chưa chốt bổ sung khi đến giờ | Buổi vẫn diễn ra và giữ người đã nhận; không tự thu phí lượt mới. Người chơi chủ động trả hoặc chủ xác nhận thu trực tiếp sau đó | C43 |
| MM-R29 | Chủ bật thu trước sau khi đã nhận người lúc chưa biết phí | Cho tính khoản thu trước; người chơi phải chủ động trả, không tự trừ ví vì chủ vừa nhập chi phí | C44 |
| MM-R30 | Bài chọn tự thu trực tiếp, người chơi muốn trả ví | Cho người chơi chủ động trả ví, giữ tiền đến khi chủ đủ điều kiện nhận; không tự thu khi chủ chốt và không trùng khoản chủ đã xác nhận trực tiếp | C45 |

**Đầu ra giai đoạn 1 trình review:** hai luồng, bảng quyền, ánh xạ C1–C40 và 25 tình huống nghiệm thu; D1–D6/D7a–D7c đã chọn. Chưa tự đánh dấu Ready; giai đoạn 2 tiếp tục tại §16.10, giai đoạn 3 tiếp tục tại Tech Design §25 và bổ sung MM-R26–MM-R28; giai đoạn 4 đã được người dùng cho phép. Kết quả MM-32 tại kế hoạch §20; chưa có đủ luồng thu/hoàn/nhận mới để tuyên bố toàn bộ tính năng đã chạy. Phạm vi nâng cấp/dọn dữ liệu và quyền sửa đổi khác vẫn theo kế hoạch, không tự được duyệt vì phần nghiệp vụ chính đã tổng hợp xong.

### 16.10. Thiết kế trình bày giai đoạn 2 — Bản nháp

Đã dựng [bản mẫu tương tác desktop/mobile](../../../design/smashpro-matchmaking-v1/README.md) theo yêu cầu tiếp tục ngày 10/12/2026. Mẫu cụ thể hóa hướng A/C28; không thay tiêu chí nghiệp vụ §16.9 hoặc tự đánh dấu Ready. Đây là thiết kế của luồng mới, chưa phải behavior đang chạy. Các thao tác trong mẫu không tạo dữ liệu/giao dịch thật.

| Phần trình bày | Yêu cầu cụ thể | Đối chiếu |
|---|---|---|
| Danh sách | Thẻ ưu tiên ngày/khung giờ, suất tuyển thêm, khu vực/sân, trình và phí có đơn vị; khu vực mobile nằm trong hàng tóm tắt, bộ lọc mở dạng sheet. Có tải/rỗng/lỗi/thử lại | C14, C28, §16.6 |
| Form tạo | Một form chia nhóm, lịch/khu vực và số tuyển trước nội dung; bỏ chọn loại kèo bắt buộc. Chọn booking minh họa tự điền lịch/địa chỉ; sân ngoài/chưa cập nhật sân vẫn có tỉnh và không bắt booking | MM-R01, MM-R21, MM-R23 |
| Phí trong form | Một mức chung/người/buổi, phụ thu tối đa có điều kiện tùy chọn; chia thực tế có checkbox mở thu trước/Split Bill, số người chia độc lập số tuyển; chọn ví/chủ tự thu | MM-R17–MM-R19, C26 |
| Chi tiết người xem | Phân biệt xin tham gia/chờ duyệt/được nhận; chờ không giữ suất/thu tiền. Hiển thị hình thức thu và điều kiện phụ thu; thiếu mức phí không trình bày là miễn phí | MM-R03, MM-R18 |
| Quản lý | Tổng quan trước danh sách người; phân biệt đã nhận/chốt/đã trả và nguồn tiền bằng chữ. Xác nhận thu trực tiếp có hộp thoại; loại người nêu khoản hoàn, trả suất ngay, tuyển bù do chủ mở riêng | MM-R04–MM-R08, MM-R15–MM-R17 |
| Kèo của tôi | Cần xử lý là nhóm công việc có thể giao với tiến trình; Đang tuyển/Sắp chơi/Lịch sử không nhân đôi bài và buổi; người xem có thể xem yêu cầu đang chờ | C6, §16.6 |
| Chi phí | Các tổng thu ví/thu ngoài/chưa trả riêng; khoản cần hoàn có nguồn và tiến trình. Trước giờ chỉ ghi phần dự kiến thuộc chủ; hết giờ/đã quyết toán mới mở nhận và vẫn cần chủ bấm | MM-R16, MM-R19–MM-R20 |
| Split Bill | Hiển thị ước tính, thực chi, số chia, phần mỗi người và chênh lệch sau đối chiếu. Thiếu cần chủ động trả, thừa hoàn đúng nguồn; phần chủ tự chịu và người ngoài không bị giả thành giao dịch ví | MM-R19, C26/C34 |

Trình bày theo DS01: Inter, chữ thông tin tối thiểu 12px, nhãn trang trí 11px; radius/thang chữ hiện có, trạng thái không chỉ dựa vào màu. Hiệu ứng vào thẻ 240ms/lệch 45ms, hover 2px, dialog 180ms, nút 160ms; không lặp và tắt khi giảm chuyển động. Desktop hai cột, mobile một cột; form có nhãn/lỗi/focus/thoát Esc, hành động luôn truy cập được khi cuộn.

**Ngôn ngữ đã được người dùng yêu cầu:** tất cả nội dung hiển thị dùng tiếng Việt. Gọi “lịch đặt sân”, “chia chi phí”, “xem thử”; ngày theo ngày/tháng/năm, giờ 24 giờ, lịch chọn ngày và chọn ảnh có nhãn tiếng Việt. Chỉ đổi ngôn ngữ trình bày, giữ chức năng đã chọn.

Thanh thời điểm và bộ chọn ví dụ/trạng thái là điều khiển **xem thử**, không phải chức năng người dùng tự khai để mở nhận tiền hoặc đổi giá kèo đã khóa. Hash trong mẫu không xác lập route, schema hay API mới. Các khóa/quyền/thu-hoàn/đồng bộ lịch sử và kiểm chứng kết quả thật thuộc giai đoạn 3–4; không dùng logic trong prototype làm nguồn nghiệp vụ backend.

Đã kiểm tra bố cục và tương tác mẫu ở 320/390/1024/1280px, Esc/focus và reduced motion; chi tiết/giới hạn tại README và kế hoạch §18. Chưa kiểm thử production/backend/DB hoặc hoàn/thu tiền thật. Cộng đồng, User, sân và giải đấu chưa thay đổi.

### 16.11. Sửa lỗi sau review — đã được người dùng đồng ý 11/12/2026

C46 thay phần hạn chế đổi sân của C36 đối với buổi v2: cho chủ đổi sân trước giờ chơi, trong cùng tỉnh/thành, giữ lịch và phí đã khóa, báo cho người đã được nhận. Sân mới ngoài hệ thống không cần chứng minh đặt sân; lịch trên hệ thống vẫn phải đúng chủ/đã trả/khớp lịch và tỉnh. Giữ lịch sử liên kết sân cũ, không tự hủy lịch đó.

R01: người đăng ký hoặc nhận lời phải thấy khoản thu trước dự kiến mỗi người và đồng ý đúng mức/phiên bản trước khi được xem là cho phép tự thu khi chốt. Người chưa xác nhận khoản thu trước vẫn đăng ký được, nhưng phải chủ động thanh toán sau; chủ duyệt không được ghi đè báo giá đã chụp tại lúc xin. R03: cả tạo và sửa phải từ chối ngày không tồn tại, không chuẩn hóa thành ngày khác.

### 16.12. Tinh gọn đăng và tìm người — người dùng duyệt 11/12/2026

Mục tiêu chính là thay bài tuyển bằng văn bản bằng thông tin có cấu trúc để tìm đúng lịch, khu vực, trình độ, số người và chi phí. Form ưu tiên các thông tin này; lời nhắn/ảnh tùy chọn. Chi phí hỏi bằng hai lựa chọn dễ hiểu: đã có mức phí mỗi người, hoặc chia thực tế sau buổi; khoản thu trước chỉ mở khi chủ chọn dùng. Form tạo mới mặc định chủ tự thu trực tiếp; chủ có thể chủ động chọn thu qua ví. Không đổi cách thu của bài đã có, quyền tự trả ví hoặc quy tắc xác nhận trước khi tự thu.

Người dùng chọn **B: bỏ chức năng phụ thu ở cả bài mới và bài cũ, giữ lịch sử đã phát sinh**. Phí cố định chỉ có mức chung đã công bố; không tạo/sửa điều khoản phụ thu hoặc xác nhận thêm phụ thu qua ứng dụng. Chi phí phát sinh khác do nhóm tự thỏa thuận bên ngoài. Không xóa điều khoản lịch sử, phần cuối đã quyết toán, giao dịch hoặc nghĩa vụ hoàn cũ; các khoản đã xác lập vẫn được thanh toán/hoàn theo lịch sử. Chia thực tế vẫn có đối chiếu thiếu/thừa và thu trước tùy chọn như trước. Mục này thay các mô tả phụ thu cố định còn hoạt động ở §16.3/§16.5/§16.9 và các quyết định cũ tương ứng.

Thẻ khám phá ưu tiên lịch, sân/khu vực, trình độ, suất còn tuyển và giá; thông tin thu tiền nằm ở phần phụ. Chi tiết ưu tiên xin/duyệt/mời/chốt và quản lý người, có khu chi phí riêng truy cập rõ ràng; không che thông tin phí tại bước đồng ý tham gia. Giữ bộ lọc hiện hành, chưa thêm lọc theo giá vì giá cố định và khoản thu trước thực tế mang ý nghĩa khác nhau. Giữ rút/loại/hoàn/tuyển bổ sung và tiến trình không phụ thuộc sân.


### 16.13. Bộ lọc gọn, tự áp dụng — người dùng chọn A 11/12/2026

Chọn khu vực/trình độ tự cập nhật kết quả; ngày giờ và các lựa chọn khác được xác nhận bằng Áp dụng trong hộp chọn. Bỏ nút Tìm kèo, khung Đang lọc và dòng hướng dẫn dài. Chỉ có một nút Xóa bộ lọc bên số kết quả khi đã chọn điều kiện khác mặc định; trả về còn chỗ, bỏ điều kiện tùy chọn và về trang đầu, giữ cách sắp xếp đang chọn. Mặc định còn chỗ vẫn được thể hiện bằng số “buổi còn tuyển” và ô chọn trong hộp lọc.

Tải lại danh sách giữ nguyên điều kiện/sắp xếp/trang, gửi lại yêu cầu hiện hành và có trạng thái đang tải, khóa nút lúc chờ. Thành công không bắt buộc thay đổi số kết quả; thất bại báo lỗi và cho thử lại. Đóng hộp ngày giờ bằng Hủy/Esc không áp dụng nội dung chưa xác nhận khi đổi khu vực/trình độ sau đó. Giữ quy tắc lọc, quyền xem, phân trang và bộ API hiện có.

### 16.14. Chọn lịch sân bằng tìm kiếm và cuộn — người dùng yêu cầu 11/12/2026

Trong form tạo và cập nhật sân, mở ô chọn mới tải lịch; cuộn gần cuối tự tải tiếp, không có nút chuyển trang hoặc Tải thêm. Cho nhập tên sân, mã đặt sân, địa chỉ, ngày hoặc giờ để tìm trên toàn bộ lịch cá nhân đủ điều kiện, hỗ trợ tiếng Việt có/không dấu. Không yêu cầu cuộn qua mọi lịch trước khi tìm. Gõ tìm không tự thay lịch đã chọn hoặc thông tin tự điền; chỉ bấm/chọn bằng bàn phím mới đổi lịch. Phân biệt đang tải, không có lịch, không khớp từ khóa và lỗi có thể thử lại. Giữ quyền sở hữu, trạng thái/thời gian và quy tắc liên kết sân hiện hành; không đổi phí tham gia.

### 16.15. Giờ chơi có bộ chọn và định dạng nhập — người dùng yêu cầu 11/12/2026

Giờ bắt đầu/kết thúc trong form tạo và giờ bắt đầu trong form sửa có bộ chọn giờ/phút 24 tiếng. Người dùng vẫn gõ/dán được, tự chèn dấu hai chấm (`1900` → `19:00`, `9:30` → `09:30`); giá trị thiếu hoặc sai không được gửi và không bị âm thầm đổi sang giờ khác. Chọn được mọi phút 00–59, không ép bước giờ mới. Giữ quy tắc qua ngày và giá trị kết thúc 24:00 hiện hành; lịch lấy từ đặt sân hoặc bị khóa tiếp tục không sửa được. Giữ thời lượng bằng phút ở form sửa và quy tắc phí hiện có.

### 16.16. Địa điểm chơi không cần chọn loại sân — người dùng duyệt 12/12/2026

Bỏ ô chọn ba loại sân trong form tạo và Cập nhật sân. Mặc định người đăng chọn khu vực và có một ô Tên sân hoặc địa chỉ (nếu có); để trống vẫn đăng được khi đã có khu vực. Nút Chọn sân đã đặt trên hệ thống mở trực tiếp danh sách tìm kiếm/cuộn tự tải. Đóng danh sách khi chưa chọn không đổi dữ liệu hoặc khóa trường.

Chọn một lịch trong form tạo mới tự điền ngày/giờ/khu vực từ sân và hiện thẻ tên sân, địa chỉ, lịch, khu vực, thao tác Đổi lịch/Bỏ liên kết. Chỉ khi có liên kết mới khóa lịch và dùng khu vực từ sân. Bỏ liên kết không hủy đặt sân, giữ ngày giờ/khu vực đang có và nội dung nhập tay trước đó để chỉnh tiếp. Phí tham gia vẫn riêng. Cập nhật sân giữ quyền/phiên bản, lịch/khu vực hiện hành và các điều kiện của lịch sân; không mở thêm quyền đổi lịch hoặc khu vực. Lịch cũ và thông tin tên/địa chỉ cũ được giữ khi không sửa.

### 16.17. Làm đẹp trang danh sách — người dùng cho triển khai 12/12/2026

Theo kế hoạch làm đẹp từ ảnh tham khảo và phản hồi sửa 12/12/2026: toàn trang danh sách dùng một nền xanh nhạt liền mạch từ giới thiệu qua bộ lọc đến kết quả, ảnh mờ dần để không có mép cắt banner; các thẻ giữ nền trắng dễ đọc. Phần đầu trang dùng một người chơi minh họa bán hiện thực đang vung vợt, hòa vào nền xanh/lưới sân (bỏ biểu tượng vòng tròn và ảnh hai người bị từ chối); bộ lọc nằm riêng bên dưới, không chồng lên hình, giữ Tìm bạn chơi/Tìm đồng đội/Kèo của tôi; bộ lọc và hàng kết quả gọn, giữ cách áp dụng/URL hiện tại. Thẻ danh sách riêng ưu tiên ảnh bài, tên/lịch/địa điểm/trình/số tuyển, giá và hành động theo quyền; máy tính dạng ngang, điện thoại xuống dòng. Không ảnh thì dùng minh họa biểu tượng, không giả ảnh sân; trạng thái tải/rỗng/lỗi và giảm chuyển động được xử lý. Không thêm số liệu, bộ lọc đơn/đôi, gợi ý, tuyển gấp, lịch thống kê hoặc tham gia nhanh từ ảnh mẫu. Trang chi tiết và nghiệp vụ giữ nguyên.

**Ghi nhận tại thời điểm làm UI (đã được thay bằng yêu cầu triển khai §16.19):** người dùng không muốn hệ thống tự trừ ví; đã yêu cầu ưu tiên UI rồi mới sửa phần đó. Cơ chế thu hiện hành chưa được thay trong đợt này. Quy trình thay thế và tác động tới các khoản đang chờ cần được đặc tả riêng trước khi triển khai; không coi UI mới là đã bỏ tự thu.

### 16.18. Hiện sẵn hình thức thu trong form — yêu cầu người dùng 12/12/2026

Trong Chi phí buổi chơi, luôn hiện ô Hình thức thu và phần giải thích đi kèm, không đặt sau mục Thu tiền phải bấm mở. Giữ mặc định tự thu trực tiếp, lựa chọn ví, cách tính phí và các quy tắc hiện hành. Yêu cầu tại bước này chỉ đổi trình bày. Cơ chế tự thu sau đó được bỏ theo yêu cầu nghiệp vụ §16.19.

### 16.19. Người chơi chủ động thanh toán — người dùng yêu cầu 12/12/2026

Yêu cầu này thay mọi quyền tự thu ví trong luồng tìm người chơi ở các mục trước. Chốt danh sách, nhận lời, duyệt tham gia, đến giờ chơi và tác vụ nền không được trừ ví người tham gia, kể cả đã xác nhận mức phí khi đăng ký. Chốt danh sách gửi thông báo cho người được nhận để xem trạng thái và chủ động mở Chi phí buổi chơi; người đang chờ chỉ nhận thông báo yêu cầu đã đóng. Không thêm hạn trả tiền, tự loại người hoặc buộc trả mới được đi đánh.

Người chơi bấm Thanh toán bằng ví, xem số tiền và xác nhận thì hệ thống mới trừ ví của chính họ. Giữ kiểm tra quyền, phiên bản, số còn phải trả và chống thanh toán lặp. Áp dụng cả phí cố định, thu trước/chia thực tế, tuyển bổ sung và bài cũ. Thu trực tiếp do chủ ghi nhận như hiện tại; bài thu trực tiếp vẫn cho người chơi chủ động trả ví. Chốt không phải xác nhận thanh toán.

Lệnh thu ví cũ còn chờ bị ngừng xử lý, không được chạy tiếp sau cập nhật. Giao dịch đã hoàn tất và lịch sử được giữ; hoàn phí theo nguồn và chủ nhận tiền sau buổi giữ quy tắc hiện hành. Đường đặt sân chia ví cả nhóm cũ cũng ngừng tạo thanh toán mới; chủ đặt sân bằng tài khoản của mình theo luồng đặt sân thông thường. Không thay thanh toán sân/giải đấu do chính người trả xác nhận.

### 16.20. Video đính kèm bài tìm người — ủy quyền 12/12/2026

Đăng kèo cho thêm video theo cùng policy với bài viết và tin nhắn: mặc định 100 MiB/video, 2 video/lần và 5 phút/video, Admin chỉnh được ba số cùng công tắc toàn hệ thống. Chọn ảnh hoặc video, không trộn. Không đổi lịch, phí, tuyển/chốt, quyền xem kèo/bản nháp hoặc quyền sửa. Video hiển thị trong bài và chi tiết; khám phá dùng poster để tránh tự tải/phát video khi cuộn.

### 16.21. Phí cố định do chủ tự nhập — người dùng yêu cầu 12/12/2026

Bỏ tự điền và gợi ý phí từ tiền đặt sân hoặc số người cần tuyển thêm. Mức phí chung chỉ do người dùng nhập; chọn/đổi/bỏ liên kết sân, đổi số tuyển hoặc chuyển qua lại cách tính phí không ghi đè giá đã nhập. Ô phí ban đầu trống; chọn phí cố định vẫn phải nhập số tiền hợp lệ trước khi đăng, cho phép 0 khi miễn phí. Tiền sân đã thanh toán vẫn hiển thị riêng; chia thực tế và thanh toán chủ động giữ nguyên. Số tuyển thêm không được suy thành tổng số người chia tiền.

### 16.22. Ảnh đại diện nhất quán — lỗi người dùng báo 12/12/2026

Cùng một người dùng cùng ảnh hồ sơ ở chủ bài, danh sách người chơi và tìm người mời. Chỉ dùng chữ viết tắt khi chưa có ảnh hoặc ảnh không tải được; không luôn thay ảnh thật bằng chữ mặc định ở danh sách. Giữ các tầng quyền xem danh sách và hồ sơ hiện có.

### 16.23. Người chơi thấy ngay khoản thanh toán — yêu cầu 12/12/2026

Trình bày khoản phí như phần theo dõi một đơn thanh toán trên chi tiết buổi: người có quyền xem phí cá nhân thấy ngay trạng thái, mức phí, đã đóng, còn phải đóng và nút Thanh toán ngay khi được phép. Không cần mở Xem chi phí trước. Bấm nút chỉ mở xác nhận số tiền/nguồn ví; xác nhận thanh toán mới gọi thu. Thành công hiển thị đã thanh toán, thất bại giữ chưa thanh toán; không tự thử lại.

Phân biệt chờ chủ chốt, chưa biết phí, không cần thanh toán, thu trước đã đóng nhưng chưa quyết toán, còn thiếu sau quyết toán và chờ/đã hoàn. Chủ vẫn dùng bảng quản lý thu/hoàn hiện tại; người chơi trả trực tiếp cần chủ ghi nhận. Đây là thay đổi hiển thị trên dữ liệu/quyền hiện có, không thêm đơn hàng, hạn thanh toán hoặc quy tắc tự thu/loại.
