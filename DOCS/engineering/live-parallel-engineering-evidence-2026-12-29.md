# ULMS companion parallel engineering — live merge evidence (2026-12-29)

This companion-native evidence log complements the primary repository's 91-module programme. It records merged implementation increments, not full module acceptance. Keep the companion architecture native; do not copy primary files wholesale.

## Mainline baseline

Inspected `helloinnovators4/ulms` main commit: `fc4eee1759b0dd9ba0c6d4efecd5a39275b4ee69`.

Merged PRs:
- [#461 — MAC platform configuration registry and strict persistence policy](https://github.com/helloinnovators4/ulms/pull/461), merge commit `80c429149a3737be9bf08341a4fccfaf08dd0d24`.
- [#457 — finance evidence policies reject revoked Proxy inputs](https://github.com/helloinnovators4/ulms/pull/457), merge commit `0b0a8a42dbdc466596d6d8b495c9b533b293a414`.
- [#456 — ACA-007 progression evidence rejects revoked proxies](https://github.com/helloinnovators4/ulms/pull/456), merge commit `0cec3e4ac2bbfdc14fe339a7043aecb4f9afedcc`.
- [#454 — FIN-006 refund transition evidence snapshots](https://github.com/helloinnovators4/ulms/pull/454), merge commit `fc4eee1759b0dd9ba0c6d4efecd5a39275b4ee69`.
- [#459 — FIN-006 persisted refund idempotency-key validation](https://github.com/helloinnovators4/ulms/pull/459), merge commit `93cdd7b6447f7c7fb14df7fe68976b4d729a3c91`.
- [#466 — OFF-002 sparse/accessor-backed array regression tests](https://github.com/helloinnovators4/ulms/pull/466), merge commit `e6cc867cf52aa813b7e45bdc13fe0fd0475e8348`.

All listed PRs had successful exact-head required checks recorded before merge. This log does not assert that every post-merge workflow was rerun.

## Cross-repository parity and gaps

- MAC has a companion-native configuration registry policy and MongoDB migration foundation. Authenticated MAC command APIs/UI, trusted platform/tenant authorization, atomic revision promotion, audit/outbox coupling and Vercel synchronization remain open.
- Finance has stronger hostile-evidence and refund-policy boundaries. Durable refund reservation, transactional ledger reversal/posting, provider callbacks and complete authenticated API/UI lifecycle remain open.
- ACA-007 has progression evidence policy hardening. Persistence, institutional approval, service wiring, appeals and complete acceptance remain open.
- OFF-002 has additional hostile-array regression coverage. Encryption/key lifecycle, trusted-device binding, authenticated consumer wiring, revocation/scope purge and browser IndexedDB synchronization acceptance remain open.
- LRN-007 attendance remains a companion implementation gap: do not claim parity until a companion-native tenant-scoped attendance session, roster, correction, transaction/audit/outbox and test lifecycle exists.

## Programme status

The canonical scope remains 91 modules across 16 workstreams. The latest inspected catalogue records 91 In Progress, 0 Planned and 0 fully verified/accepted. In Progress is not completion. Do not mark modules accepted without complete applicable service, tenant security, persistence, transaction, audit/outbox, frontend, replica-set and operational evidence.


## Companion attendance implementation source audit — 2026-12-29 (corrected against the existing academic API audit)

The search for a class named `AttendanceService` returned no matching implementation. That narrow symbol search is not sufficient by itself to conclude that no attendance-related code exists. The companion's existing academic API audit, re-verified on 29 December, establishes the actual dependency blocker:

- A partial tenant-authenticated `AcademicCalendarController` / `AcademicCalendarService` exists for calendar list/create, including transaction-bound audit on calendar creation.
- Full calendar/term lifecycle, policy pinning, immutable revision/history, cancellation/archival and term dependency integration remain incomplete.
- No canonical authenticated course-offering controller/service is registered in the companion API.
- Consequently, attendance cannot yet safely bind sessions to canonical offerings and enrollments under the companion's academic lifecycle.

The companion-native implementation sequence is therefore: finish calendar/term lifecycle and transaction-safe dependency guards; implement course/offering and enrollment ownership APIs; then add attendance sessions, roster authorization, idempotent marking, reasoned corrections and immutable history, optimistic concurrency, transaction-coupled audit/outbox, strict migration/indexes, cross-tenant HTTP tests, replica-set concurrency/rollback tests and the authenticated workspace. Reuse `apps/api` database/security conventions; do not copy primary `services/api` files or introduce a disconnected placeholder.

This is a verified prerequisite gap, not evidence that every attendance-related artifact is absent. The primary repository's separate LRN-007 policy/session increments do not establish companion parity.
