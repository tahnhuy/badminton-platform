# Product Requirements Document (PRD)

## Status and Ownership

```text
Status: Ready
Owner: Platform Team
Fulfills: PROJECT-BRIEF.md §4
Scope: Admin Court Management
```

## Authoritative References
- Project scope, roles, MVP boundaries: `PROJECT-BRIEF.md`
- Documentation lifecycle and ownership: `docs/documentation-guide.md`
- Applicable business rules/configuration: `docs/business-rules-config-matrix.md`
- Database Schema reference: `docs/architecture/database-schema.md` §3.5, §3.6

## Related Documents
- Tech Design: `docs/features/admin/court-management/tech-design.md`
- Tasks: `docs/features/admin/court-management/tasks/`
- Design Reference: Figma Screen A04 (`Badminton SmashPro` / `Facility / Court Management List`)

## 1. Problem
Platform administrators need comprehensive oversight and operational control over all registered badminton facilities and courts across the ecosystem. This ensures facilities meet safety and BWF standards, helps track platform growth, and allows enforcement of platform policies through suspension or deactivation when violations occur.

## 2. Goals
- Enable Admins to view all registered facilities and courts with owner contact and court counts sourced from stored data (no inferred Grade/surface/thickness).
- Provide high-level operational KPI summary cards backed by stored data (Total facilities excluding disabled, Total active courts, Active facilities, Suspended facilities), each stating its scope.
- Provide multi-dimensional search and filtering (keyword, canonical city/region, operational status (`ACTIVE`, `SUSPENDED`, `DISABLED`), and sorting). Revised 2026-12-09: the review states `PENDING_APPROVAL` and `REJECTED` are no longer list filters; they are handled in the approvals queue.
- Enable Admins to export facility lists to Excel for auditing and reporting.
- Enable Admins to moderate facility and court operational statuses (`ACTIVE` vs. `SUSPENDED`) and re-evaluate / reactivate eligible facilities.
- Enable Admins to deactivate facilities or courts (with atomic cascade to child courts).

## 3. Non-Goals
- Dedicated business intelligence (BI) or complex financial analytics suite (summary KPI cards provide snapshot statistics only).
- Independent refund management for facility cancellations (handled by the Booking feature).
- Direct court rating administration.
- A general facility/court operational status state machine beyond the Owner-submission approval review (operational status transitions remain strictly `ACTIVE ↔ SUSPENDED`; a Court Owner may submit new facilities/courts for Admin approval — see §4 and §14).

## 4. Scope

### In Scope
- **Operational KPI Cards**: Total facilities count excluding soft-deleted records (with normalized distinct city coverage), total active courts, active facilities count and active rate, suspended facilities count, and the number of unconfirmed sample records inside the total. No fabricated or estimated metrics (no Grade, floor/surface breakdown, or operational notes derived from court count).
- **Data Source Label**: Facilities or courts imported from Google Places or created by demo seed show `Dữ liệu nhập mẫu (chưa xác nhận)` until a real confirmation timestamp exists. Source and confirmation are separate concepts.
- **Search & Filters Toolbar**: Quick search by club name, owner name, address, or facility code (`#FAC-...`), canonical city/region dropdown, operational status dropdown including `Đã vô hiệu hóa`, and court-count sorting. There is no BWF/surface filter until verified standard claims exist.
- **Data Table View**: Facility rows including facility code, owner contact, total/active court counts, operational status, disabled marker, and unconfirmed-data marker.
- **Facility Moderation Actions**:
  - Suspend facility (`SUSPENDED`) due to safety or policy violation.
  - Re-evaluate / Reactivate facility (`ACTIVE`) upon compliance verification.
  - Deactivate facility (soft-delete with cascade to courts).
- **Facility Onboarding**: Create a new facility with owner contact and initial court scale.
- **Owner Submission Review**: Review and approve or reject facilities/courts submitted by a Court Owner; an approved submission becomes ACTIVE (bookable only when both parent and court are ACTIVE and priced), a rejected submission does not.
- **Compliance Policy Banner**: Visual SLA guidelines highlighting the implications of suspension on Player booking availability.
- **Excel Export**: Download current or filtered facility dataset to Excel.
- **Court Profile Detail**: Per-court surface type/brand/model/thickness, declared condition/note, profile version, filtered list by condition/surface, and change history. Admin edits require a reason.
- **Standard Claim Review**: Queue and decide Owner-submitted court standard claims (`BWF Grade 1/2`, `EN 14904`, `DIN 18032-2`, `ASTM F2772`) with evidence and expiry; rejection requires a reason. Only verified, unexpired claims display publicly.

### Out of Scope
- Mutating or auto-cancelling active booking transactions when an Admin suspends a facility.
- Modifying payment gateway settlements.

## 5. Target Users and Roles
- **Admin**: System administrator responsible for ecosystem compliance and facility moderation.
- **Court Owner**: Registered owner of the facility; may submit new facilities/courts for Admin approval (read-only target otherwise).

## 6. User Journey
1. Admin navigates to **Quản lý cơ sở & sân** (`/admin/courts`) in the Admin portal.
2. Admin reviews top KPI cards for system-wide capacity and compliance metrics.
3. Admin filters facilities by region (e.g., TP. Hồ Chí Minh) and status (e.g., Suspended).
4. Admin reviews facility row details (court scale, operational status, owner contact info).
5. For a facility violating rules (e.g., PCCC expired or dispute), Admin suspends the facility (`SUSPENDED`).
6. For a suspended facility that has resolved its violation, Admin clicks **Thẩm định lại** (Re-evaluate) to reactivate it (`ACTIVE`).
7. Admin exports the filtered facility report to Excel.

## 7. Functional Requirements
- The system MUST allow an Admin to view a paginated list of all facilities with operational metrics.
- The system MUST return snapshot summary metrics (total facilities excluding disabled, total active courts, active facilities, active rate, suspended facilities excluding disabled, new facilities this quarter, unconfirmed sample count) with the list response.
- The system MUST support search by keyword (name, owner, address, facility code) and filtering by city, status, and court count sort.
- The system MUST allow an Admin to update facility status between `ACTIVE` and `SUSPENDED`, persisting the acting Admin and optional reason/note in a dedicated audit table.
- The system MUST allow an Admin to create a new facility with its owner contact and initial courts.
- The system MUST allow an Admin to approve or reject a facility/court submitted by a Court Owner. Approval moves the submission to `ACTIVE`; bookability additionally requires an ACTIVE parent/court, pricing and opening hours; rejection moves it to `REJECTED` and it stays non-bookable.
- The system MUST allow an Admin to update individual court status between `ACTIVE` and `SUSPENDED`.
- The system MUST allow an Admin to deactivate a facility and all its associated courts atomically.
- The system MUST allow exporting facility data to Excel.

## 8. Business Rules
- Source reference: `PROJECT-BRIEF.md` §4; `docs/business-rules-config-matrix.md` §2.4
- **Role Authorization**: Only users with the `ADMIN` role can access Admin facility endpoints and UI.
- **Status Vocabulary**: Facility and Court status values are `ACTIVE`, `SUSPENDED`, `PENDING_APPROVAL`, and `REJECTED`. Only `ACTIVE` is bookable. A Court Owner submission is created as `PENDING_APPROVAL`; Admin approval moves it to `ACTIVE` and rejection moves it to `REJECTED`. `ACTIVE ↔ SUSPENDED` is the operational transition; `PENDING_APPROVAL`/`REJECTED` are onboarding-only states.
- **Suspension SLA Policy**:
  - Setting a facility to `SUSPENDED` prevents new booking slot creation/sales on player apps (`P06/P07`).
  - Existing confirmed bookings are NOT automatically cancelled or refunded; they remain held unless an incident is approved.
  - Suspending a facility preserves individual court statuses; child courts inherit ineligibility for new bookings during facility suspension.
- **Reactivation / Re-evaluation**:
  - Reactivating a facility (`ACTIVE`) restores booking availability for all its non-suspended child courts.
- **Deactivation**:
  - Deactivation (`deleted_at`) is atomic across a facility and all its child courts.
  - Deactivation is irreversible in the MVP flow.
  - Deactivated records remain visible to Admins with clear deactivation markers, are excluded from statistics, and are selected through the separate `DISABLED` status filter. `SUSPENDED` never includes deactivated records.
- **Owner-submitted onboarding**:
  - A facility/court created by a Court Owner is created as `PENDING_APPROVAL` and is not active/bookable until an Admin approves it.
  - The Admin may approve (`ACTIVE`) or reject (`REJECTED`) a submission; a rejected facility/court does not become bookable.
  - Deactivation (`deleted_at`) and operational suspension remain distinct from the onboarding states.
  - The Owner-submission approval review is separate from owner-side maintenance slot locking, which is owned by `docs/features/court-owner/prd.md`.

### 8.1 Court Owner review revision — approved 2026-10-23

- Admin rejection requires a reason, visible to the owning Owner with retained submission history. Rejected onboarding may be edited and explicitly resubmitted on the same resource ID; each attempt is retained. Pending onboarding attempts cannot be edited silently.
- After onboarding approval, proposed facility location/address changes require Admin review. Keep the approved location live while pending/rejected. Approval applies proposed location in the same transaction as the review result without changing ACTIVE/SUSPENDED moderation status. Simple metadata/contact changes remain direct Owner edits.
- Review attempts use consolidated `COURT_OWNER_REVIEWS` (§3.33). Only Admin decides them; Owner only submits/resubmits and reads owned review history.
- Both facility and court must be ACTIVE/not deactivated to accept new bookings; existing bookings remain unchanged and visible to their Owner after suspension.

## 9. UI/UX Behavior
- **Layout & Structure**: Follows Figma Screen A04 standard layout (Sidebar, Admin Header with live status, Page Header with CTAs, 4 Bento Metric Cards, Filters Toolbar, 7-Column Data Table, Pagination, and Compliance Note Banner).
- **Confirmation Modals**:
  - Suspending a facility requires selecting/verifying reason and explicit confirmation.
  - Reactivating / Re-evaluating requires confirmation.
  - Deactivation requires a high-friction confirmation dialog.
- **Feedback**: Immediate toast notifications upon status change, deactivation, or export completion.

## 10. Success Metrics
- N/A — no product metric is required for this internal admin scope.

## 11. Constraints
- Must preserve real-time booking rules and frozen database schema invariants.
- No direct mutation of existing booking records during admin status changes.

## 12. Risks & Mitigations
- **Risk**: Suspending a facility with active customer bookings causing dispute.
- **Mitigation**: Warn Admins explicitly in the confirmation modal that active bookings remain unchanged according to platform SLA policy.

## 13. Dependencies
- Platform Admin Authentication & Authorization.

## 14. Decisions / TBD / Needs Decision

| Question or unresolved behavior | Authority/owner | Impact | Status |
| --- | --- | --- | --- |
| What happens to active Bookings when an Admin suspends a Facility? | Product | High | DECIDED: Existing Bookings remain unchanged; no automatic cancellation or refund is initiated. |
| Are there specific facility statuses to support? | Product | Medium | DECIDED: `ACTIVE` and `SUSPENDED`. |
| Should deactivating a Facility also deactivate its Courts? | Product | High | DECIDED: Yes, for new availability; existing Bookings remain unchanged. |
| Is deactivation reversible in the MVP Admin flow? | Product | Medium | DECIDED: No restore operation in this MVP flow. |
| How are facilities/courts created by Court Owners handled? | Product | Medium | DECIDED: A Court Owner may submit facilities/courts, but they require Admin approval before becoming active/bookable (source: `docs/features/court-owner/prd.md` §14 #2, 2026-09-27). |
| Are KPI cards and filters included in Admin Court Management? | Product / Design | Medium | DECIDED: Yes, matching Figma Screen A04 specifications. |


Review revision 2026-10-23: human owner approved Court Owner recommendations 1–14; review behavior synchronized with Owner PRD §14.1.

## Facility photos — approved 2026-12-03 (Plan 20)

- Admins creating a facility directly must upload 3–10 photos, like owners.
- Admins review owners' photo changes in the facility review queue, comparing current and proposed photos; rejecting requires a reason.
