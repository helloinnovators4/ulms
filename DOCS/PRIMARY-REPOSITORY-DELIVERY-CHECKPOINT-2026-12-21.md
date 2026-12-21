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


## Live primary-repository recheck — 21 December 2026, 18:08 UTC+03:00

This addendum updates the primary-repository checkpoint from a live GitHub recheck. It preserves the companion repository's independent implementation and history.

### Current primary repository evidence

- Primary repository: `developulms/ulms`.
- Primary `main` observed at `16c6f41e1439e2e7719f29219d43573886a9624e`.
- Canonical catalogue independently counted from 91 rows: **45 In progress / 46 Planned / 0 accepted / 0 verified complete**.
- PR #867 (LRN-003 policy foundation) and PR #856 (MAC-005 lifecycle foundation) are merged. Neither completes its whole module.
- PR #868 (COM-005 preferences persistence/API foundation) remains open/draft and mergeable. Its exact observed head `803f6bc4c21d88b46a0424d990c58f79046b4ab3` has successful CI, governance, dependency review, CodeQL and API container-image workflows. Remaining UI, channel dispatch, consent/version history and broader acceptance are still open.
- Additional primary branches advance OFF-004 (#860), LRN-002 (#858) and MAD-005 (#857); each is partial and must remain distinct from accepted module completion.
- A documentation-only primary audit refresh is proposed in PR #869. At the time of this checkpoint, its exact-head checks were queued; it is not merged or verified.

### Companion repository state

- Companion repository: `helloinnovators4/ulms`, `main` observed at `df7ea16f9cca66e66261ccd9d9f889bc95e98bef`.
- Existing companion PR #310 remains open/draft and is based on an earlier main SHA. Do not merge it until its base and checkpoint content are reconciled against current main.
- The companion's distinct `DOCS/` structure, frontend/backend code, package tooling, migrations, tests and security evidence remain protected. This checkpoint does not port code or assert semantic parity.

### Reconciliation and acceptance rules

1. Use the primary 91-row catalogue as the canonical product-scope/status authority while retaining companion-specific implementation and evidence.
2. Do not overwrite either repository wholesale or blindly cherry-pick files across different application/toolchain structures.
3. Reconcile security boundaries, migration ordering, API contracts, tests, frontend route behavior and documentation individually.
4. Keep modules In progress until all module-specific persistence, authorization, audit/outbox, API/UI, integration, security, accessibility and acceptance gates are satisfied.
5. Keep production readiness unclaimed until live identity-provider, replica-set, tenant-negative HTTP, browser, worker recovery, backup/restore and deployment evidence is recorded.

This is a documentation-only checkpoint. No companion application code or module status was changed.


## Follow-up correction — 21 December 2026, 18:20 UTC+03:00

The earlier 18:08 addendum recorded the mainline catalogue before reconciling the already-merged ACA-008 increment. The development repository's current live research branch now corrects that stale label and synchronizes the catalogue mirrors and integrity tests.

### Corrected primary status

- `developulms/ulms` main remains at the observed baseline `16c6f41e1439e2e7719f29219d43573886a9624e`; PR #869 now carries the ACA-008 catalogue/status correction and global research update.
- Corrected primary catalogue: **91 modules / 46 In progress / 45 Planned / 0 accepted / 0 verified complete**.
- ACA-008 is In progress because PR #846 merged its timetable workspace, tenant-scoped API, MongoDB migration 0052, transactional writes/outbox and deterministic room/staff/cohort conflict detection. It remains Not verified pending authoritative resource validation, term-dependency integration, history/cancellation lifecycle, timezone/DST exceptions, replica-set race tests, cross-tenant HTTP tests, permission fixtures and accessible browser E2E.
- The current primary open-PR snapshot is **69 open / 69 draft / 0 ready**. Stacked branches require dependency-aware integration; no draft is treated as merge-ready.

### Companion repository remains independently assessed

- `helloinnovators4/ulms` main is `df7ea16f9cca66e66261ccd9d9f889bc95e98bef`; its latest observed ULMS CI, CodeQL, repository governance and dependency vulnerability audit completed successfully on that head.
- The companion has **7 open pull requests, all drafts** at this recheck. Its canonical Markdown catalogue remains **91 modules / 44 In progress / 47 Planned**; this is a repository-specific status snapshot, not evidence that it has the primary repository's newer timetable implementation.
- No timetable/schedule-named implementation paths were present in the companion main tree at this check. Do not mark ACA-008 In progress in the companion solely because the primary repository merged PR #846.
- The companion's latest main tree contains 520 entries, including 100 frontend source paths, 175 API source paths and 209 documentation paths. These counts are structural only and do not establish feature parity.
- Keep the two repositories' status evidence separate. Product scope remains the shared 91-module programme; implementation status must be supported by code and tests in the repository being assessed.

This follow-up is documentation-only. It does not port timetable code, claim semantic parity, or promote any module to accepted/verified.


## Follow-up correction — companion OFF-001 status, 21 December 2026, 18:25 UTC+03:00

The companion repository already contains a Vite-generated PWA manifest/service worker, standalone shell, static-asset precache, API/auth navigation-fallback exclusions, accessible update/offline-ready prompt and production build-artifact verifier. Its own `DOCS/ULMS-PWA-Offline-Cache-Boundary.md` explicitly records the static-shell foundation and open browser acceptance. The previous Planned label was stale. The companion's canonical catalogue, frontend traceability, live-acceptance register and catalogue integrity test now classify OFF-001 as **In progress**, producing **91 modules / 45 In progress / 46 Planned / 0 accepted / 0 verified complete**. OFF-001 remains Not verified pending browser/device installability, offline-startup E2E, update/rollback and accessibility checks. This is repository-local evidence; it does not imply parity with the primary repository or completion of OFF-002/OFF-003.
