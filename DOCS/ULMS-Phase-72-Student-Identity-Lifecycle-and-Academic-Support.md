# Phase 72 — Student Identity Lifecycle and Academic Support

**Status:** MERGED — PARTIAL IDENTITY-LIFECYCLE FOUNDATION. PR [#166](https://github.com/helloinnovators4/ulms/pull/166) merged as `8d846c7d08e25f08ff49a95cf6ad86255097025a` on 2026-11-30. Exact-head CI runs [46447693314](https://github.com/helloinnovators4/ulms/actions/runs/46447693314) and [46447890806](https://github.com/helloinnovators4/ulms/actions/runs/46447890806) passed all six required gates; post-merge main CI run [46448079430](https://github.com/helloinnovators4/ulms/actions/runs/46448079430) also passed all six gates.  
**Delivery mapping:** DOC-052 Student Records and Enrolment; DOC-057 Grading, Results, and Transcripts.  
**Depends on:** Phase 69 tenant-scoped student identity binding, Phase 70 student results workspace and Phase 71 self-service authorization hardening.

## Objective

Complete the institutional lifecycle around student-account identity links and provide a governed support path for academic-result disputes and corrections without mutating immutable published result snapshots.

## Implemented in this increment

- Adds an additive schema migration `202611300010` that strengthens `tenant_student_identity_links` validation for consistent ACTIVE versus REVOKED states.
- Requires a revocation timestamp, revoking actor and bounded reason for every REVOKED link; ACTIVE links cannot retain revocation fields.
- Preflights existing link records and blocks the migration if historical records violate the new lifecycle constraints; it does not silently rewrite records.
- Adds `POST /academic/gradebook/students/:studentResourceId/identity-links/revoke` with a separately authorized `academic.records.student-identity.revoke` action.
- Requires explicit target actor, membership and a non-empty reason of at most 500 characters; caller-supplied tenant, status and revocation metadata are rejected.
- Uses a tenant-scoped compare-and-update of the active link; successful revocation records status, time, actor and reason.
- Writes a tenant audit event; if audit persistence fails, the service attempts an exact-match rollback and returns service unavailable if rollback cannot be confirmed.
- Adds migration-runner, lifecycle-validator, authorization, validation, no-active-link and audit-rollback regression tests.

## Remaining planned scope

1. Institutional identity proofing and evidence capture before first account-to-student link.
2. Controlled correction of erroneous identity links with reason, approver, provenance and audit.
3. Unlink/revoke operations that preserve historical evidence and immediately block self-service access.
4. Student transfer and re-link workflows with tenant/programme/period scope validation.
5. Duplicate-account and duplicate-student resolution with explicit conflict handling.
6. Audited re-link approval and separation of requester, verifier and approver where policy requires.
7. Student-initiated result correction/appeal requests with submission timestamp, deadline, status, assigned office and immutable decision history.
8. Correction outcomes must flow through governed assessment moderation, snapshot supersession and institutional release; never edit a previously released snapshot in place.
9. Tenant-scoped authorization, bounded pagination, privacy-safe responses, audit integrity and retry/idempotency behavior.
10. Accessible student and staff interfaces, clear state transitions and operational reporting.

## Acceptance gates

- Identity proofing standards and accepted evidence types approved by each institution.
- Policy actions, separation-of-duties rules, retention, privacy and appeal deadlines provisioned and tested.
- Concurrency, duplicate handling, audit failure and rollback behavior covered by regression tests.
- MongoDB replica-set integration tests exercise transaction, unique-index and migration behavior.
- End-to-end tests prove revoked/unlinked/transfer-pending identities cannot access student results.
- Student and staff workflows pass accessibility and institutional user acceptance.
- Module completion counts remain unchanged until the full DOC-052/DOC-057 acceptance criteria are met.

## Module accounting

| Measure | Count |
|---|---:|
| Specified functional/platform modules | 32 |
| Complete modules | 0 |
| Foundation-only modules | 7 |
| Not started | 25 |
| Outstanding to complete | 32 |

This merged increment implements only the revocation slice of Phase 72. It is not a completed identity lifecycle or a production-readiness claim. Identity proofing, correction, transfer, re-link approval, duplicate resolution and student correction/appeal workflows remain outstanding.
