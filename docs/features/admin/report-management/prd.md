# Product Requirements Document (PRD)

## Status and Ownership

```text
Status: Ready
Owner: Platform Team
Fulfills: PROJECT-BRIEF.md §4
Scope: Admin Report Management
```

## Authoritative References
- Project scope, roles, MVP boundaries: `PROJECT-BRIEF.md`
- Documentation lifecycle and ownership: `docs/documentation-guide.md`
- Applicable business rules/configuration: `docs/business-rules-config-matrix.md` §7
- Database Schema reference: `docs/architecture/database-schema.md` §3.25

## Related Documents
- Tech Design: `docs/features/admin/report-management/tech-design.md`
- Task or issue: `docs/features/admin/report-management/tasks.md`

## 1. Problem
Users can report Players, Facilities, and Tournaments for violations, but there is no interface for Admins to review and manage these reports, leaving issues unaddressed.

## 2. Goals
- Provide an interface for Admins to view all user-submitted reports.
- Enable Admins to review reports and apply the report-management behavior approved by Product.

## 3. Non-Goals
- Automated report resolution (e.g., auto-banning based on report thresholds).
- Implementing a separate system for user appeals within the MVP.

## 4. Scope

### In Scope
- View list of reports.
- Filter reports by target type (Player, Facility, Tournament), status, reason and report time (added 2026-12-09: reason code and the shared time-range filter).
- Review the report's current state and target.
- Update a report from `OPEN` to `RESOLVED` after review.

### Out of Scope
- Automated moderation workflows.
- Granular moderation tracking beyond the report's status.

## 5. Target Users and Roles
- Admin: Reviews reports and applies approved report-management actions.
- Player: Submits reports or is the target.
- Court Owner: Owner of reported facilities.

## 6. User Journey
1. Admin navigates to Report Management.
2. Admin selects a report requiring review.
3. Admin views the details, reason code, and the reported target.
4. Admin reviews the report and, where applicable, uses the relevant moderation capability.
5. Admin applies the approved report-resolution action, if one exists.

## 7. Functional Requirements
- The system MUST allow an Admin to view a list of reports.
- The system MUST allow an Admin to filter reports by target type (Player, Facility, Tournament) and by status (`OPEN`, `RESOLVED`). It also allows filtering by reason code and by an inclusive date range of the report time (added 2026-12-09).
- The system MUST display the target of the report (Player, Facility, or Tournament).
- The system MUST present the report's current state.
- Report lifecycle is `OPEN → RESOLVED`. `RESOLVED` is terminal in the MVP.

## 8. Business Rules
- Source reference: `docs/business-rules-config-matrix.md` §7
- Feature rule: A report targets exactly one of: Player, Facility, Tournament.
- Feature rule: A report cannot have zero targets or multiple targets.
- Feature rule: Multiple targets require separate Reports.
- Feature rule: A Player cannot report themselves.
- Feature rule: `REPORT_ENABLED` is configurable.

## 9. UI/UX Behavior
- Entry points: Admin portal navigation.
- Important states: List view with filters for target types and statuses.
- User feedback: In-product confirmation and error feedback after a supported action.

## 10. Success Metrics
- N/A — no product metric is required for this scope.

## 11. Constraints
- Each report must have exactly one target: Player, Facility, or Tournament.
- Reporting is available only when `REPORT_ENABLED` is enabled.

## 12. Risks
- Large volume of reports becoming unmanageable.
- Mitigation: Provide filtering suitable for the approved report workflow.

## 13. Dependencies
- Admin Authentication.

## 14. Decisions

| Question or unresolved behavior | Authority/owner | Impact | Status |
| --- | --- | --- | --- |
| What report statuses are supported? | Product | Low | DECIDED: `OPEN` and `RESOLVED`; `RESOLVED` is terminal in MVP. |
| Does resolving a report require a resolution note/comment? | Product | Low | DECIDED: No; no resolution-note field or separate note workflow is added in MVP. |
| What actions and state transitions constitute report resolution? | Product | High | DECIDED: Admin review may transition `OPEN → RESOLVED`; no automatic moderation action is performed. |
| Must moderation actions outside Report Management be linked to a report? | Product | Medium | DECIDED: No linkage in MVP; moderation remains in the owning Admin feature. |

## 15. Social Matchmaking extension — Ready (human-approved 2026-10-31)

This business extension is Ready, approved by the human owner on 2026-10-31 (along with the Phase 2 technical design in [tech-design.md](tech-design.md) and tasks `RP-07`–`RP-09` in [tasks.md](tasks.md)). Implementation remains pending.
Fulfills: `PROJECT-BRIEF.md` §3.1, §3.4, §4. Rules: `docs/business-rules-config-matrix.md` §3.13, §3.14, §7.

Confirmed by the human owner on 2026-10-31:

- Report targets add post, comment and message; a message report may point to the specific image/file attachment. Each report still has exactly one target.
- Admin may hide posts and comments. Admin hiding a match-finding post never cancels the post/Match or its booking; existing members retain authorized management access. Author deletion instead follows the cancellation flow owned by Matchmaking PRD §15.
- For a reported message, Admin sees only that message and its reported attachment, never the whole conversation.
- No automatic moderation (unchanged).
- Reason codes for post, comment and message reports (approved 2026-10-31): `SPAM`, `HARASSMENT`, `INAPPROPRIATE_CONTENT`, `SCAM`, `PRIVACY_VIOLATION`, `OTHER` (description required). Authoritative list and labels: `docs/business-rules-config-matrix.md` §7. Existing reason codes for other targets are unchanged.

Affected by this approval: §1, §4 In Scope, §7 target filters/display, §8 and §11 target lists, §14 "no automatic moderation action" (unchanged) and "moderation remains in the owning Admin feature" (post/comment hiding is owned by the [Social PRD](../../social/prd.md), decided 2026-10-31 in Phase 2; Report Management links to it).

- Evidence, approved 2026-10-31: hidden content and attachments are not permanently deleted automatically in MVP. Content linked to a report is kept at least 180 days after the report becomes `RESOLVED` (a minimum, not a deletion commitment). Hidden content is not reachable through normal posts/conversations; evidence access is limited to report handling.
