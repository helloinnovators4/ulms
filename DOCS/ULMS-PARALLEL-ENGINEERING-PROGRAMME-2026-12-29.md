# ULMS parallel engineering programme checkpoint — 2026-12-29

## Purpose

This is the companion repository's native execution checkpoint for the 91-module ULMS programme across 16 workstreams. It complements the primary repository register without asserting identical source layout, history or implementation state.

## Verified baseline at this checkpoint

- Companion repository: `helloinnovators4/ulms`.
- Companion `main` head inspected: `ffc8f09bd4d77efad96691d32e0ddad6c08fe30d`, dated 2026-12-28 06:02 UTC.
- Primary repository: `developulms/ulms`; inspected `main` head: `2a0a56256490a52e73e58d7db3e258116a6ebffc`, dated 2026-12-28 12:22 UTC.
- Recursive tree inspections returned 602 entries for this companion and 1,393 for primary. These counts do not measure module completion.
- The canonical programme scope is 91 unique modules in 16 workstreams. The latest inspected primary 91-module frontend acceptance register records 91 In Progress, 0 Planned and 0 verified. The status is not a claim that all 91 modules are implemented.
- Open PRs observed: 21 in this companion and 43 in primary. Counts include stacked, draft, documentation and potentially stale-base work.

## Verified companion implementation evidence

Four companion implementation PRs remain open and draft at the time of inspection:

- #454 — FIN-006 refund transition evidence hardening.
- #455 — LIB-001 tenant-bound catalogue input policy.
- #456 — ACA-007 progression evidence hardening.
- #457 — finance evidence proxy hardening.

The observed exact-head workflow runs for these four heads completed successfully for ULMS CI, CodeQL, dependency audit and repository governance. This is focused policy/security evidence only. It does not establish full domain service integration, durable persistence, complete lifecycle, frontend acceptance or module completion.

The companion architecture is native to `apps/api` and `DOCS/`. Primary-only `services/api` implementations must not be copied wholesale into this repository. Implement equivalent behavior through companion service, tenant-context, persistence and audit abstractions, with independent tests.

## Parallel work programme

Maintain parallel execution across all 16 workstreams:

1. Platform and tenant foundations.
2. Identity and access management.
3. Academic administration.
4. Learning operations.
5. Grades and academic records.
6. Student, staff and faculty services.
7. Finance and payments.
8. Library services.
9. Communications and notices.
10. Master Admin Console (MAC).
11. Master Admin Dashboard (MAD).
12. Integration and orchestration.
13. Developer APIs and SDK ecosystem.
14. Offline synchronization and device trust.
15. Operations, reliability and deployment.
16. Analytics, reporting and cross-domain search.

Each lane must advance partial implementation toward complete operational workflows while preserving dependencies and shared platform contracts. Continue multiple lanes concurrently; do not make module order a serial blocker.

## Immediate companion priorities

- Refresh open PR base ancestry and identify stacked dependencies, stale bases, superseded drafts, review threads and exact-head workflow evidence.
- Continue native `apps/api` implementation from policy-only foundations into service/controller integration, authenticated authorization, tenant-scoped MongoDB persistence, transaction-coupled audit/outbox and idempotent lifecycle operations.
- Extend three-member MongoDB replica-set tests for tenant isolation, rollback, concurrent transitions, retry and primary failover.
- Continue companion-native MAC/MAD, academic, learning, finance, library, people, communications and offline capabilities.
- Reconcile accepted behavior into the canonical 91-module catalogue, workstream records, frontend traceability and live-acceptance register without copying incompatible primary-only files.
- Keep draft PRs draft until required review and exact-head acceptance gates pass. A green focused workflow is not permission to claim a module complete.

## Module acceptance gate

Keep each module In Progress until applicable evidence demonstrates: complete domain lifecycle; authenticated API and authorization; verified tenant context; durable persistence and controlled migrations/indexes; audit/outbox coupling; idempotency, concurrency and recovery; unit, contract and real replica-set tests; frontend journeys and accessibility; telemetry/runbooks; synchronized documentation; and live authenticated acceptance for any production claim.

External provider credentials, tenant-owned policy choices and infrastructure availability must be explicit dependencies. Never represent a simulated provider, mock database or policy-only function as production acceptance.

## Parity and integrity rules

- Preserve the companion's `apps/api` and `DOCS/` conventions.
- Reconcile behavior and evidence with `developulms/ulms` while keeping implementations native.
- Do not overwrite repository history or bulk-copy source trees.
- Do not promote modules based solely on policy helpers, route presence, documentation or green unit tests.
- Do not claim all 91 modules complete. The verified baseline remains 0 fully verified modules.
- Record exact commits, changed paths, test evidence and workflow run identifiers for each new increment.

## Scope of this checkpoint

This document records the current observed baseline and a parallel execution plan. It is not a code-delivery claim for all workstreams and does not claim production deployment or module acceptance.
