# ULMS parallel engineering programme checkpoint — 2026-12-29

This is the companion repository's native checkpoint for the 91-module programme across 16 workstreams. It records a live baseline and acceptance controls; it does not declare modules complete.

## Programme controls

- Preserve all 91 canonical modules and all 16 workstreams. Continue active and planned/partial work in parallel.
- Keep implementations native to this repository's apps/api and DOCS/ conventions; reconcile behavior with developulms/ulms without wholesale copying.
- The latest inspected canonical 91-module register records 91 In Progress, 0 Planned and 0 fully verified. In Progress means partial/active delivery, not completion.
- Do not infer completion from scaffolds, routes, mocks, documentation or isolated green unit tests.

## Parallel work lanes

1. Platform/tenant foundations; 2. identity/access; 3. academic administration; 4. learning operations; 5. grades/records; 6. student/staff/faculty; 7. finance/payments; 8. library; 9. communications; 10. MAC; 11. MAD; 12. integrations/orchestration; 13. developer APIs/SDKs; 14. offline/device; 15. operations/reliability/deployment; 16. analytics/reporting/search.

Advance each lane from policy/scaffold foundations toward authenticated domain services, tenant-scoped MongoDB persistence, controlled migrations/indexes, transaction-coupled audit/outbox, idempotency/concurrency/recovery, accessible frontend journeys, telemetry/runbooks and replica-set acceptance.

## Acceptance gates

A module remains In Progress until applicable evidence proves complete lifecycle behavior, authentication and authorization, immutable tenant scoping, durable persistence, audit/event coupling, failure recovery, unit/contract/replica-set tests, frontend acceptance, operational readiness and synchronized documentation. Production claims additionally require live authenticated deployment and end-to-end evidence. External credentials and tenant policy decisions remain explicit dependencies.

## Repository reconciliation

Refresh open PR base ancestry, stacked dependencies, review threads and exact-head CI before promotion. Preserve drafts where review or acceptance is incomplete. Record exact commits, changed paths, test evidence and workflow IDs. Explicitly classify whether each primary increment has companion parity, is blocked by architecture differences, or is intentionally primary-only.

## Verified baseline at initial checkpoint

Companion main head inspected: ffc8f09bd4d77efad96691d32e0ddad6c08fe30d. Primary main head inspected: 2a0a56256490a52e73e58d7db3e258116a6ebffc. Tree-entry counts and open-PR counts are inventory signals only, not completion measures.
## Live follow-up — 2026-12-29 00:20 UTC

A fresh GitHub read after this checkpoint confirmed additional parallel implementation branches and exposed a necessary distinction between the checkpoint baseline and current repository activity.

### Newly observed primary implementation PRs

- #1330 — MAC configuration snapshot proxy-boundary rejection.
- #1329 — finance payment-event history detachment and validation.
- #1328 — financial-award evidence boundary hardening.
- #1327 — LRN-007 attendance identifier type guards.
- #1326 — LIB-001 catalogue subject/schema alignment.
- #1325 — FIN-006 persisted refund idempotency-key validation.

All six were open and draft at the time of this follow-up. They are focused increments, not module acceptance.

### Newly observed companion implementation PRs

- #460 — finance prior payment-event snapshot/validation parity.
- #459 — FIN-006 persisted refund idempotency-key validation parity.

Both were open and draft at the time of this follow-up. Companion PR #460 provides a direct parity signal for primary PR #1329; the other new primary changes still require explicit companion parity review.

### Execution controls

- Keep both repositories moving in parallel; do not treat the companion as a passive mirror.
- For each new primary change, record whether companion parity is required, already implemented, blocked by architecture differences, or intentionally primary-only.
- Review exact PR heads, diffs, required checks and base ancestry before merging or declaring acceptance.
- Prioritize security-sensitive evidence snapshots, proxy/accessor rejection, identifier validation, persisted idempotency and cross-tenant authorization boundaries across every affected workstream.
- The observed open-PR inventory remains subject to refresh; PR counts are workload signals, not completion metrics.