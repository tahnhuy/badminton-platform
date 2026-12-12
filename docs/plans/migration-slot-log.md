# Migration slot log

Quy ước:

- Mỗi PR chỉ thêm một migration.
- Số migration phải nối tiếp số lớn nhất đã áp dụng; không tái sử dụng số đã dùng.
- File `.sql` đã áp dụng là bất biến; sửa bằng migration mới.
- Mỗi migration mới phải cập nhật `meta/_journal.json`, snapshot tương ứng và file này.
- Snapshot mới nhất phải đại diện đúng schema Drizzle hiện tại; `npm run verify:migrations` phải PASS.

## Trạng thái baseline — 2026-11-15

| Số | File | Trạng thái | Ghi chú |
| --- | --- | --- | --- |
| 0000–0014 | `0000_*` … `0014_recruitment_membership_foundation.sql` | Applied | Lịch sử cũ; snapshot có đủ 0000–0014 |
| 0015 | `0015_messaging_foundation.sql` | Applied | Có journal entry; snapshot lịch sử không còn, snapshot 0017 đại diện schema hiện tại |
| 0016 | `0016_messaging_v2_actions_and_group_owner.sql` | Applied | Có journal entry; snapshot lịch sử không còn |
| 0017 | `0017_matchmaking_request_conversations.sql` | Applied | Đã thêm journal entry + `0017_snapshot.json` trong INF-00 |
| **0018** | **`0018_wallet_ledger.sql`** | **Applied in test DB; code committed pending** | WAL-01: wallet accounts, ledger entries, holds |
| **0019** | **`0019_wallet_top_ups.sql`** | **Applied in test DB** | WAL-02: wallet top-up intent |
| **0020** | **`0020_payment_refunds.sql`** | **Applied in test DB** | WAL-04: refund intents/worker |
| **0021** | **`0021_wallet_payouts.sql`** | **Applied in test DB** | WAL-05/06: bank accounts + payout requests |
| **0022** | **`0022_classy_tarantula.sql`** | **Applied in test DB** | RP-05: report targets + evidence tables + `REPORT_ENABLED` seed |
| **0023** | **`0023_overrated_phantom_reporter.sql`** | **Applied in test DB** | SC-09: `SYSTEM_CONFIG_AUDIT`; seed tournament/team keys; `PLAYER_SKILL_ADJUSTMENT_ENABLED=false` |
| **0024** | **`0024_dashboard_indexes.sql`** | **Applied in dev + test DB** | AD-01: 9 dashboard supporting indexes; snapshot 0024 |
| **0025** | **`0025_plain_sister_grimm.sql`** | **Applied in dev + test DB** | FIN-01: `finance_audit_events`, Owner earning entry types, finance indexes |
| **0026** | **`0026_owner_earning_settlements.sql`** | **Applied in test DB** | FIN-15: `owner_earning_settlements`, seed `OWNER_EARNING_AUTO_CREDIT_ENABLED`, backfill |
| **0027** | **`0027_wallet_auto_approve_payouts_config.sql`** | **Applied in dev + test DB (verified 2026-11-22)** | Seed `WALLET_AUTO_APPROVE_PAYOUTS=true` |
| **0028** | **`0028_mighty_aqueduct.sql`** | **Applied in dev + test DB (verified 2026-11-22)** | Booking cost shares / split booking |
| **0029** | **`0029_finance_provider_transaction.sql`** | **Applied in dev + test DB** | Finance repair: unique provider transaction identity; no duplicate evidence in dev preflight |
| **0030** | **`0030_post_backgrounds.sql`** | **Có trong develop (PR #22)** | Nền bài viết (ghi bổ sung 2026-11-22 khi merge; chưa được đăng ký trước đó) |
| **0031** | **`0031_post_background_constraint.sql`** | **Có trong develop (PR #22)** | Ràng buộc nền bài viết (ghi bổ sung 2026-11-22 khi merge) |
| **0032** | **`0032_player_skill_surveys.sql`** | **Applied in dev + test DB** (branch `feat/skill-survey`, chưa merge) | AUTH-29: 7 bậc trình độ, `skill_survey_versions` (+ trigger bất biến, 1 ACTIVE), `player_skill_surveys`, `player_profiles.is_skill_tentative`, nạp survey version 1; snapshot 0032. Ban đầu tạo là `0029`, đổi thành `0032` khi merge develop (develop đã dùng `0029`–`0031`) |
| **0033** | **`0033_email_otp_withdrawal_pin.sql`** | **Có trong develop** | Xác minh email OTP, PIN rút tiền (ghi bổ sung 2026-11-25 khi merge) |
| **0034** | **`0034_password_change_otp.sql`** | **Có trong develop** | OTP đổi mật khẩu (ghi bổ sung khi merge) |
| **0035**–**0039** | **`0035_amazing_callisto.sql` … `0039_late_peter_parker.sql`** | **Có trong develop** | Quản lý sân, thông số mặt sân, tiếp nhận cơ sở (ghi bổ sung khi merge) |
| **0040** | **`0040_tournament_professional.sql`** | **Applied in dev + test DB (as `0033_…` before renumbering; dev history row renamed)** | TRN-01 professional tournaments schema |
| **0041** | **`0041_skill_rating_ranking.sql`** | **Applied in dev + test DB** (dev backup `~/db-backups/badminton_db_before_0034_*.dump`) | TRN-14/18: `player_profiles.skill_rating`, `rated_match_count`, `skill_level_changes`, `skill_rating_events`, `tournament_ranking_points`, seed `SKILL_RATING_*`, `TOURNAMENT_RANKING_*` |
| **0042** | **`0042_tournament_ranking_field.sql`** | **Applied in dev + test DB (2026-11-25)** | TRN-18: exact draw snapshot; populated legacy backfill + constraints verified; dev backup `~/db-backups/badminton_db_before_0035_20261125_172228.dump` |
| **0043**–**0044** | **`0043_wallet_request_timeout.sql`, `0044_court_deletion_reviews.sql`** | **Có trong develop (PR #46)** | Hạn yêu cầu ví, duyệt xoá sân (ghi bổ sung 2026-11-28 khi merge) |
| **0045** | **`0045_owner_partnership_requests.sql`** | **Nhánh `feat/owner-partnership-request`** | OPR-01: bảng `owner_partnership_requests`; ban đầu tạo là `0043`, đổi thành `0045` khi merge develop |
| 0046 | `0046_administrative_locations.sql` | Applied in dev + test DB (2026-11-30) | Current province/ward catalog, reference codes, exact province backfill; original address preserved |
| 0047 | `0047_booking_slot_step.sql` | Có trong develop (PR #53) | Seed `BOOKING_SLOT_STEP_MINUTES` (ghi bổ sung 2026-12-03) |
| 0048 | `0048_facility_images_amenities.sql` | Applied in test DB (2026-12-03), nhánh `refactor/ui-wave-2` | Plan 20 F1: `facility_images`, `facilities.amenities`/`rules`, review kind `IMAGE_CHANGE`; additive |
| 0049 | `0049_matchmaking_redesign_foundation.sql` | Đã áp dụng test + dev, `feat/matchmaking-redesign`, MM-32 | Bốn bảng phí/lịch sử sân và dữ liệu kèo phiên bản 2; người dùng duyệt ngày 10/12/2026; đã sao lưu, thử trên bản sao và giữ dữ liệu cũ |
| 0050 | `0050_matchmaking_precollect_consent.sql` | Đã áp dụng test + dev, R01 | Cột xác nhận tự thu nullable; backup/phục hồi/bản sao và 85 bảng cũ đối chiếu giữ nguyên |
| 0056 | `0056_social_author_feed_index.sql` | Nhánh `feat/social-my-posts` (Plan 24) | Partial index `posts_author_published_idx` trên `(author_id, published_at DESC, id DESC)` cho tường bài viết cá nhân (`0051`–`0055` đã dùng trong journal trước đó) |
| 0057 | Chưa dùng — số kế tiếp | — | Kiểm tra lại trước khi đăng ký |

## Lịch sử cấp số

| Ngày | Số | Task/PR | Người giữ số | Ghi chú |
| --- | --- | --- | --- | --- |
| 2026-11-25 | 0040–0042 | Merge develop | taidangdev | Tournament migrations `0033`/`0034`/`0035` renumbered to `0040`/`0041`/`0042` because develop had taken `0033`–`0039`; snapshot 0042 regenerated from develop 0039 + merged schema (`verify:migrations` OK) |
| 2026-11-25 | 0035 | Tournament review fixes | Codex | `0035_tournament_ranking_field.sql`; snapshot 0035; exact draw sum/count, legacy unfinished-field backfill |
| 2026-11-15 | 0018 | WAL-01 wallet ledger | Tech Lead | `0018_wallet_ledger.sql`; snapshot 0018 |
| 2026-11-15 | 0019 | WAL-02 wallet top-up | Tech Lead | `0019_wallet_top_ups.sql`; snapshot 0019 |
| 2026-11-15 | 0020 | WAL-04 payment refunds | Tech Lead | `0020_payment_refunds.sql`; snapshot 0020 |
| 2026-11-15 | 0021 | WAL-05/06 wallet payouts | Tech Lead | `0021_wallet_payouts.sql`; snapshot 0021 |
| 2026-11-16 | 0022 | RP-05 report targets + evidence | Tech Lead | `0022_classy_tarantula.sql`; snapshot 0022 |
| 2026-11-18 | 0023 | SC-09/SC-06 system config audit + seed | Tech Lead | `0023_overrated_phantom_reporter.sql`; snapshot 0023 |
| 2026-11-19 | 0024 | AD-01 Admin Dashboard supporting indexes | Tech Lead | `0024_dashboard_indexes.sql`; snapshot 0024 |
| 2026-11-19 | 0025 | FIN-01 Admin Finance schema/audit/indexes | Tech Lead | `0025_plain_sister_grimm.sql`; snapshot 0025 |
| 2026-11-19 | 0026 | FIN-15 Owner earning switch | Tech Lead | `0026_owner_earning_settlements.sql`; snapshot 0026 |
| 2026-11-19 | 0027 | FIN-15 Payout auto-approval config | Tech Lead | `0027_wallet_auto_approve_payouts_config.sql`; snapshot 0027 |
| 2026-11-22 | 0032 | AUTH-29 registration skill survey | taidangdev | `0032_player_skill_surveys.sql`; snapshot 0032; first created as `0029`, renumbered when merging develop (which had taken `0029`–`0031`) |
| 2026-11-25 | 0034 | TRN-14/TRN-18 skill rating and ranking | taidangdev | `0034_skill_rating_ranking.sql`; snapshot 0034; hand-added config seed |
| 2026-11-25 | 0033 | TRN-01 professional tournaments schema | taidangdev | `0033_tournament_professional.sql`; snapshot 0033; hand-added backfill of `tournament_team_players.tournament_id` and legacy value normalisation |

| 2026-11-27 | 0045 | OPR-01 Court Owner partnership requests | taidangdev | `0045_owner_partnership_requests.sql`; snapshot 0045; additive; first created as `0043`, renumbered when merging develop (PR #46 took `0043`–`0044`) |
| 2026-12-03 | 0048 | Plan 20 F1 facility images, amenities, rules | taidangdev | `0048_facility_images_amenities.sql`; snapshot 0048; additive; `verify:migrations` OK |
| 2026-11-22 | 0029 | Finance correctness follow-up | Finance repair | `0029_finance_provider_transaction.sql`; snapshot 0029 |

## Lưu ý môi trường dev

Ghi chú lịch sử từ INF-00: DB dev từng có checksum `0011` khác file sau khi merge `feat/social`; fresh DB đã PASS 0000–0017. Không sửa migration đã áp dụng hoặc cập nhật hash thủ công để bỏ qua khác biệt.

Kiểm chứng hiện tại (2026-11-25): runner đã đối chiếu thành công toàn bộ checksum 0000–0034 và áp dụng 0035 trên `badminton_db` sau khi sao lưu; không cần reset DB dev cho lần cập nhật này.

2026-11-30: Codex giữ số 0046 cho danh mục địa phương theo yêu cầu người dùng; journal và snapshot 0046 được tạo bằng Drizzle, migration kiểm tra khớp schema. Backup dev đã kiểm tra: `.local-artifacts/db-backups/badminton-before-locations-20261130.dump`. Audit dev: 59 facilities + 25 external courts cần xác nhận ward, không có province chưa đối chiếu. Shared docs/schema cần teammate PR review trước merge.

2026-12-11: giữ số 0050 cho sửa R01 — thêm `matchmaking_fee_shares.precollect_consent_at` nullable, không backfill sự đồng ý từ báo giá cũ. Chưa áp dụng tại lúc đăng ký số; sẽ ghi kết quả sau kiểm chứng.

0050 đã kiểm chứng ngày 11/12/2026: sao lưu `.local-artifacts/db-backups/mm-before-0050-20261211.dump` (629.198 byte), phục hồi `mm0050_rehearsal_20261211_1240`, áp dụng/chạy lại cả bản sao và dev. 85 bảng cũ khớp dữ liệu; cột mới NULL không được backfill thành quyền thu. 51 di trú không lệch schema. Chưa thao tác máy chủ.

2026-12-11: Merge develop vào `fix/admin-owner-wallet-review`: giữ migration 0049–0053 của nhánh hiện tại, đổi hai migration matchmaking từ develop thành `0054_matchmaking_redesign_foundation.sql` và `0055_matchmaking_precollect_consent.sql`. Snapshot 0054–0055 kết hợp schema hai nhánh; `verify:migrations` PASS, 56 migrations, không lệch schema. Đây là thay đổi metadata/file trong Git; chưa chạy migration trên DB. Các ghi chú áp dụng 0049/0050 matchmaking phía trên là lịch sử trên develop trước khi đổi số. Số kế tiếp trên nhánh hợp nhất là 0056.


2026-12-11, 20:22 giờ Việt Nam — người dùng cho chạy nâng cấp DB local sau khi phát hiện lỗi đặt sân thiếu `bookings.created_by_owner_id`. Đã sao lưu/phục hồi vào `local_upgrade_rehearsal_20261211202046`, kiểm tra hash nội dung trùng hoàn toàn rồi chỉ đổi tên hai dòng lịch sử 0049/0050 Tìm kèo thành 0054/0055, giữ nguyên ID/hash/ngày áp dụng. Áp dụng đúng 5 tệp còn thiếu 0049_owner_created_bookings–0053_comment_display_config_indexes; 0054/0055 được bỏ qua. Bản sao và dev đều đủ 56 migration; chạy lại không áp dụng thêm. Nội dung các cột cũ của 85 bảng không đổi; hai cấu hình bình luận được thêm đúng migration, lịch sử di trú được đối chiếu riêng. Bản sao thử đúng lịch Sân 02 ngày 12/12, 12:00–14:00, giá 160.000đ: tạo và trả ví thành công. DB dev không tạo lịch/thu tiền để thử; ví người dùng vẫn 1.700.000đ, 306 lịch đặt và 735 bút toán. Bản sao lưu cuối `.local-artifacts/db-backups/before-develop-upgrade-local-20261211202228.dump`, 625.435 byte, quyền 0600. Chỉ `badminton_db` local được nâng, không thay SQL/hash trong Git, không seed/reset hoặc thao tác máy chủ; `badminton_test` cũ chưa xử lý trong lượt này.

2026-12-12: giữ slot 0057 cho `0057_private_video_media` (media kind VIDEO, metadata/poster key, post_videos); sau 0056 Social author feed. Migration sinh bằng Drizzle; không rename hoặc backfill dữ liệu ảnh cũ. Kiểm thử dùng database badminton_test_video_20261212 riêng; không sửa lịch sử DB test cũ.

0057 đã được kiểm chứng 12/12/2026: backup dev 664.313 byte tại `.local-artifacts/db-backups/before-video-0057-20261212.dump`; phục hồi/diễn tập trên `badminton_video_rehearsal_20261212` trước khi nâng dev local. Hai tên 0049/0050 Matchmaking trong lịch sử thực tế vẫn chưa đổi: chỉ rename thành 0054/0055 khi SHA-256 trùng hoàn toàn, giữ ID/hash/applied_at; sau đó áp dụng 0056/0057. Cả rehearsal và dev, 86 bảng/cột cũ giữ nguyên count/content hash. Không reset/seed dev hoặc tác động server từ xa. `verify:migrations` qua: 58 migrations, không lệch schema.
