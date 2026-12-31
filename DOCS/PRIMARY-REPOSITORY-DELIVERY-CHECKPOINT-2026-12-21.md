# Cross-repository delivery checkpoint — 2026-12-21

This companion-repository note records verified primary-repository changes so that repository reconciliation does not silently lose context.

## Primary repository baseline

- Repository: https://github.com/developulms/ulms
- Primary main after ACA-008 merge and audit refresh: `1b17f01c4871a55979ebf0f7c0ed22d6986c502b`
- Canonical 91-module catalogue: 44 In progress, 47 Planned, 0 verified complete, 0 accepted.
- The catalogue status is not a measure of merged PRs or code volume.

## Verified primary delivery increments

- MAD-004 resource-utilization/capacity policy foundation is merged. It evaluates bounded observations and thresholds; it does not yet ingest telemetry, persist metric history or deliver a complete MAD UI.
- MAC-005 synthetic demo-data lifecycle foundation is merged. Production seeding remains prohibited; synthetic datasets must remain isolated to non-production environments. Full browser lifecycle and replica-set acceptance remain open.
- ACA-008 timetable delivery PR #846 is merged at `8d5563140495a69942f2e9833b5664af3909e6bf`. It includes a responsive timetable workspace, tenant-scoped timetable API, strict migration 0052, deterministic room/staff/cohort conflict detection, and focused tests. ACA-008 remains Planned because registry validation, deeper academic dependencies, replica-set HTTP negative/race tests, browser E2E and WCAG 2.2 acceptance remain outstanding.
- OFF-005 device enrollment policy PR #861 is open and draft. It adds a deterministic pending-enrollment, independent-approval, suspension/reactivation/revocation policy with optimistic version checks. At this checkpoint, some exact-head checks were still running. It is not merged and OFF-005 remains Planned.

## Primary repository snapshot

The latest measured primary tree contains 947 blobs: 283 under `apps/web/`, 236 under `services/api/src/`, 156 under `services/api/test/`, 240 under `docs/` and 59 migration files. The path comparison measured 92 shared paths, 855 primary-only paths and 403 companion-only paths. Path counts do not prove semantic parity.

## Reconciliation rules

1. Preserve the companion repository's earlier OIDC/JWT, trusted tenant context, tenant-scoped MongoDB, audit, Gradebook, MAC/MAD and PWA foundations.
2. Compare subsystem behavior, contracts, authorization, migrations and tests before porting code in either direction.
3. Do not copy entire trees or treat path overlap as functional equivalence.
4. Keep module status evidence-gated. A policy helper, frontend shell, API slice, merged PR or green CI does not complete a whole module.
5. Keep the approved ULMS frontend direction, MAC control-plane and MAD operational-plane responsibilities, MongoDB-native data foundation and 91-module catalogue aligned across repositories.

## Outstanding platform acceptance

Production readiness remains unclaimed. Required evidence includes live identity-provider integration, complete tenant-isolation coverage across HTTP/workers/events, replica-set transaction and rollback tests, full user journeys, worker/outbox reliability, telemetry/SLOs, backup/restore drills, accessibility and operational signoff.


## Follow-up delivery — later 2026-12-21

- Primary main now includes documentation audit commit `d282927340017a030b6cba527d376b77903c55d7`.
- OFF-005 PR #861 passed all six exact-head checks and was squash-merged as `ecf830029c96193bdd1b235131d8ee7a768fc7e7`. This is a policy increment only; OFF-005 remains Planned pending registry persistence, proof-of-possession, authorization, audit/outbox, device UI/SDK, replica-set and browser acceptance.
- LRN-001 PR #862 passed all six exact-head checks and was squash-merged as `34db7c07b5431777a8380ad8b4c2918a4b6bc00f`. It adds a fail-closed course-workspace capability policy, focused tests and acceptance documentation. LRN-001 remains Planned pending authoritative course/enrollment/instructor integration, API enforcement, responsive workspace UI, replica-set negative tests, browser E2E and WCAG 2.2 acceptance.
- The primary canonical catalogue remains 91 total / 44 In progress / 47 Planned / 0 verified complete / 0 accepted. These PR merges do not change whole-module acceptance counts.
- Reconciliation remains subsystem-by-subsystem. This checkpoint does not copy primary implementation into the companion repository or claim semantic parity.
