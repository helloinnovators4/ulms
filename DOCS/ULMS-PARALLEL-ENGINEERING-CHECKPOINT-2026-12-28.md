# ULMS Parallel Engineering Checkpoint — 2026-12-28

## Purpose and evidence boundary

This checkpoint coordinates the 91-module ULMS programme across both connected repositories. It is a programme-control record, not a declaration that code has been implemented, tested, deployed or accepted. The repository trees, default branches, README files, catalogue headers and existing 2026-12-27 checkpoint were inspected through the connected GitHub accounts on 2026-12-28. The module count below is the latest dated catalogue snapshot inspected (2026-12-26), not a newly recomputed row-by-row status audit.

## Canonical programme accounting

- Scope: 91 unique atomic modules across 16 workstreams.
- Latest dated canonical catalogue snapshot inspected: 91 In progress, 0 Planned, 0 fully implemented and verified.
- Live/production acceptance: 0 verified in the 2026-12-27 checkpoint; no newer acceptance evidence was established in this checkpoint.
- The older 12 In progress / 79 Planned figure is superseded and must not be reported as current.
- In progress means partial or active delivery at varying maturity. It does not mean complete.
- Do not silently renumber, merge, delete or promote modules. Preserve IDs, dependencies, workstream labels, acceptance criteria and status semantics.
- Refresh the live-acceptance register and exact-head evidence before any status promotion.

## Repository operating model

Both repositories are accessible with write permission through their respective connected GitHub accounts. Both use `main` as the default branch. They are not byte-identical and must not be reconciled by wholesale tree copying:

- `developulms/ulms`: `apps/web`, `services/api`, `packages/`, `infra/`, lower-case `docs/`.
- `helloinnovators4/ulms`: `apps/web`, `apps/api`, `DOCS/` and additional companion-specific implementation and historical acceptance evidence.

Reconcile contracts, behavior, security boundaries, migrations, tests and acceptance evidence. Retain repository-specific implementation where architectures differ. Update the canonical source and its documented mirror together when changing catalogue or shared programme records.

## Sixteen concurrent workstreams

1. Application shell — authenticated lifecycle, navigation, responsive behavior, accessibility and deep links.
2. Authentication and identity — OIDC/session lifecycle, memberships, MFA, revocation and provisioning.
3. Master Admin Console — tenant governance, privileged configuration, secrets, environment management, integrations and deployment.
4. Master Admin Dashboard — evidence-backed platform/service health, tenant activity, capacity, finance metrics and alerts.
5. Admissions — applicant lifecycle, eligibility, review, offers and student handoff.
6. Academic administration — hierarchy, calendar, programmes, curriculum, courses, enrolment and timetable.
7. Gradebook and results — assessment, grading, moderation, publication, appeals, transcripts and progression.
8. Learning and assessment — course spaces, content, activities, assignments, feedback and interoperability.
9. Finance — fees, billing, payments, receipts, refunds, ledger and reconciliation.
10. Library — catalogue, holdings, digital resources, circulation, reservations, fines and licensing.
11. Student services — advising, support, cases and cross-domain workflows.
12. Staff and faculty — appointments, teaching assignments, workload and faculty services.
13. Communication — notices, audience authorization, templates, preferences, consent and durable delivery.
14. Reporting and analytics — authorized reporting, lineage, scheduled exports and privacy-safe aggregation.
15. PWA and offline — installability, approved local data, encryption, durable synchronization, conflicts and recovery.
16. Device SDK and integrations — device trust/revocation, SDK contracts, adapters, webhooks, APIs and observability.

A workstream may contain modules at different maturity levels. Report status at the atomic module level and preserve the distinction between foundations, partial workflows, verified modules and production acceptance.

## Parallel execution lanes

### Platform, tenancy and identity
- Enforce authenticated tenant context across HTTP, workers, event consumers, caches, search, files and exports.
- Complete OIDC session lifecycle, MFA enrollment/recovery, identity provisioning and least-privilege RBAC/ABAC.
- Give privileged workers scoped non-human identities and immutable audit attribution.
- Verify HTTP plus MongoDB replica-set cross-tenant negative tests.

### MongoDB, audit and reliability
- Use the official MongoDB driver and replica-set production assumptions.
- Verify tenant-scoped repositories, unique indexes, versioned migrations and transaction boundaries.
- Complete transactional outbox/inbox delivery, idempotency, bounded retries, dead-letter and replay controls.
- Test rollback, transient transaction retry, concurrency, failover and restore procedures.

### Academic, learning and records
- Integrate admissions-to-student handoff, curriculum/prerequisites, course offering, timetable, attendance and assessment.
- Complete moderation, appeals, result publication/revocation, progression, transcript and graduation lifecycle.
- Connect learning content, activities, assignments, feedback and discussions to authenticated tenant-safe persistence.

### Finance, library, people and student services
- Complete balanced immutable ledger, settlement, refund/reversal, provider callbacks and reconciliation.
- Complete staff/faculty lifecycle, effective-dated responsibilities and workload.
- Complete library holdings, circulation, reservations, fines and digital entitlements.
- Do not let previews or calculators create financial postings without authorized transactional persistence.

### MAC, MAD, integrations and operations
- Complete persistent versioned platform/tenant configuration and guarded MAC administration.
- Integrate vault-backed secret references, workload identity, rotation/revocation and controlled Vercel synchronization/drift handling.
- Implement provider-neutral deployment adapters and execution/rollback lifecycle without exposing privileged infrastructure controls to institutional users.
- Drive MAD from authoritative telemetry, tenant lifecycle and audited operational events.

### Communications, analytics, offline and developer ecosystem
- Complete audience authorization, consent/preferences and durable notification delivery.
- Add lineage, authorization, privacy-safe aggregation and secure export delivery to analytics.
- Complete device-bound offline partitions, encryption, idempotent replay, conflict UI and device revocation; PWA installability alone is not offline acceptance.
- Complete developer API contracts, SDK compatibility, extension registry and lifecycle governance.

### Frontend and documentation
- Connect workspaces to real authenticated APIs; distinguish loading, empty, unavailable, unauthorized and failed states.
- Remove false-success behavior and do not simulate academic, financial or administrative transactions.
- Preserve the approved modular, multi-card, multi-tab responsive web/PWA direction and system-wide Google Fonts requirement.
- Verify keyboard, screen reader, zoom/reflow, mobile and WCAG 2.2 AA behavior.
- Keep the Visual Architecture collection distinct from the 91 Modules Programme visuals while linking both.
- Synchronize module catalogues, frontend traceability, acceptance evidence and repository parity without erasing repository-specific truth.

## Delivery and merge controls

- Work in parallel only where shared contracts and dependencies permit.
- Before modifying an existing branch, inspect its exact head, diff, dependency stack, supersession, mergeability and exact-head workflows.
- Keep incomplete or stacked work in draft; do not merge dependent work before its base.
- Merge only independently reviewable changes whose required exact-head checks pass and whose dependencies are satisfied.
- Do not force-push, discard, close or overwrite unique work before reconciling its changes.
- A PR description, merged PR, screen, policy function, scaffold or green CI run is not proof of whole-module completion.
- After merge, verify mainline workflows and update both repositories' evidence records.

## Atomic module acceptance gate

A module may be marked complete only when its scope, domain model, API contract, persistence/migrations/indexes, tenant and authorization controls, audit/events, idempotency/concurrency/failure recovery, unit/contract/integration tests, replica-set tests where applicable, browser/device E2E, accessibility, telemetry, runbook and synchronized documentation pass. Exact-head CI must pass. Production acceptance additionally requires live authenticated deployment and operational evidence.

## Immediate execution order

1. Refresh exact mainline SHAs, catalogues, live-acceptance registers, open PRs, branch stacks and workflow conclusions in both repositories.
2. Reconcile duplicate, superseded and stacked branches before starting overlapping edits.
3. Continue shared security, tenant-context, MongoDB, audit/outbox and migration foundations in parallel with independent domain slices.
4. Connect partial domain services to authenticated APIs, persistence, audit/outbox and frontend journeys.
5. Close replica-set concurrency, rollback, retry and cross-tenant acceptance gaps.
6. Complete institutional journeys across admissions, academics, learning, records, finance, library, people, student services and communications.
7. Complete MAC/MAD, provider execution, offline/device and developer lifecycle integrations.
8. Reconcile each accepted increment into both repositories' catalogues, frontend traceability and live-acceptance evidence.

## Explicit non-claims

This checkpoint does not claim that all 91 modules are complete, that a live authenticated deployment exists, that external identity/provider accounts are configured, or that production MongoDB backup/restore and disaster recovery are accepted. External credentials, institutional policy decisions and live infrastructure acceptance remain dependent on their authorized owners and environments.

## References

- Development repository: https://github.com/developulms/ulms
- Companion repository: https://github.com/helloinnovators4/ulms
- Development canonical catalogue: https://github.com/developulms/ulms/blob/main/docs/modules/catalog.md
- Companion canonical catalogue: https://github.com/helloinnovators4/ulms/blob/main/DOCS/ULMS-91-Module-Catalog.md
- Companion previous checkpoint: https://github.com/helloinnovators4/ulms/blob/main/DOCS/ULMS-PARALLEL-ENGINEERING-CHECKPOINT-2026-12-27.md
- Development whole-project frontend acceptance issue: https://github.com/developulms/ulms/issues/641


## Live repository refresh — 28 December 2026, 07:49 UTC+3

### Exact-head pull-request evidence

Primary repository `developulms/ulms`:

- PR #1305 — communication-preference patch snapshot: all five observed exact-head workflows (ULMS CI, CodeQL, Dependency Review, API container image and Repository governance) completed successfully at `3a919d73225ecc347aa90f5e472c380dea859e57`. Draft; not merged.
- PR #1306 — FIN-007 supported ISO 4217 currency validation: all five observed exact-head workflows completed successfully at `70342810e00ee28b69549955390fe31febab972d`. Draft; not merged.
- PR #1307 — COM-002 persisted membership recipient-boundary validation: all five observed exact-head workflows completed successfully at `4dbfab5313446e4d65a5a1a6b366db9775a56044`. Draft; not merged.
- PR #1308 — tiered tenant-isolation architecture decision: governance, dependency review and CodeQL passed; ULMS CI was still in progress at `e822ac3a1036fbdbff53f3213df27a23b35580a0`. Its recorded base SHA `89d18d341f0b079fce1a86ea98277fefc8bc9516` is older than the current base observed on PRs #1305–#1307 (`b476fef595cb714efe08da4443cec6f0cfca8768`); GitHub reported mergeable=false. Reconcile/rebase before merge.
- PR #1309 — FIN-004 fee-schedule input/lifecycle hardening: governance, dependency review and API container image passed; ULMS CI and CodeQL were still in progress at `4f5c7afc48f54e741022f753dc7adf18bd3bfa29`. Its recorded base SHA is likewise `89d18d341f0b079fce1a86ea98277fefc8bc9516`, older than the current `b476fef595cb714efe08da4443cec6f0cfca8768` base; GitHub reported mergeable=false. Reconcile/rebase and re-run exact-head checks before merge.

All five PRs above remain drafts. Passing checks on #1305–#1307 do not complete COM-002, FIN-007 or the communications-preference lifecycle. Their PR descriptions explicitly retain outstanding service integration, authorization, transactional persistence, tenant/replica-set tests and authenticated browser acceptance.

The primary repository's earlier PR #448 (MAD missing-overview readiness fallback) is closed and superseded by PR #449; do not treat the closed PR as active work or duplicate it.

### Companion repository reconciliation

The current open companion PR search returned:

- #448 — MAC tenant-policy input normalization hardening.
- #449 — FIN-002 bounded proxy-safe student-ledger policy on current main.
- #450 — mirror of the tiered tenant-isolation architecture decision.
- #446 — finance ledger rebase predecessor; inspect for supersession before any promotion.
- #425, #439, #424 and older documentation/parity PRs remain open drafts; reconcile them against current main and newer checkpoint records rather than bulk-merging historical snapshots.

The primary and companion repositories remain distinct implementations. Shared concepts and acceptance evidence should be mirrored, but path-level or architecture-level parity must be demonstrated, not assumed.

### Cross-cutting branch hygiene and next actions

1. Preserve the green exact-head results on #1305–#1307; keep the PRs draft until required review and integration acceptance are satisfied.
2. Reconcile #1308 and #1309 against current main before any merge attempt; do not force-push or merge their stale-base heads.
3. Continue finance work across fee schedules, student ledger, refunds and reconciliation while preserving balanced-ledger, immutable posting, authorization, idempotency and replica-set acceptance boundaries.
4. Continue communications across preferences, recipient resolution, dispatch-time revalidation, consent, receipts and retries; a recipient resolver increment alone is not COM-002 acceptance.
5. Continue MAC/MAD, academic/records, library/offline, student/staff, analytics and device/integration lanes in parallel, resolving stacked branches and duplicate implementations first.
6. Re-run the 91-row catalogue and live-acceptance audit from current main in both repositories. The latest inspected catalogue snapshot remains 91 In progress / 0 Planned / 0 verified; this is a dated snapshot, not evidence that every module has been independently re-audited today.

No production deployment, live authenticated end-to-end acceptance, replica-set acceptance, or module completion is claimed by this refresh.


## Subsequent execution update — 28 December 2026

### Offline privacy hardening merged to both main branches

- Primary PR #1310 merged successfully as `e8a8e49b2f7436a1747265c01ca010a62a984873`.
- Companion PR #451 merged successfully as `ce204aa272702457daa31f0953de9ad2dba13b79`.
- Both increments reject email-address and phone-like contact strings inside otherwise allowlisted offline-cache text values. The canonical tenant/subject-scoped IndexedDB implementation remains unchanged; no competing storage adapter was introduced.
- Exact-head PR workflows observed before merge: all four reported checks succeeded in each repository (CI, CodeQL, dependency audit/review, repository governance). The changes remain defense-in-depth, not a complete PII classifier or approval to cache regulated personal/academic/financial data.

### FIN-004 date-validation regression found and corrected

- Review of PR #1309 found the date regex had been double-escaped (`^\\\\d` in the source), which would reject valid ISO date strings.
- Corrected the source expression to the normal digit matcher (`^\\d{4}-\\d{2}-\\d{2}$`) in commit `da2e0330f75dab9ef2f266925ac710aa7b6787d6`.
- Retargeted PR #1309 from its stale base to current `main`. GitHub now reports mergeable=false after retargeting; treat it as requiring base reconciliation rather than merging.
- At the latest check, API container image and dependency review succeeded, repository governance succeeded, while ULMS CI and CodeQL were still running. No full verification or merge is claimed for FIN-004 yet.

### Current execution boundaries

- PR #1308 still requires tenant-topology branch/base reconciliation and exact-head verification.
- PR #1311 and companion #452 remain draft documentation updates; their workflow evidence must be checked on the final head before merging.
- Preserve the 91-module scope and the current dated catalogue status; the offline cache security increment does not change module completion counts.


### FIN-004 exact-head CI failure and follow-up correction — 28 December 2026

- The first exact-head CI run for FIN-004 commit `da2e0330f75dab9ef2f266925ac710aa7b6787d6` completed with 1,578/1,579 tests passing. The failing regression test exposed that retirement accepted a persisted `publishedBy` value equal to the original schedule creator, violating the independent-approver rule.
- Added a retirement-state check requiring the persisted publisher to differ from `createdBy`, committed as `cfbb85c5438ff83c834491eeae340b5819750e35` on `fix/fin-004-fee-schedule-input-boundaries`.
- Fresh exact-head workflows for `cfbb85c5438ff83c834491eeae340b5819750e35` have not yet appeared at this checkpoint. Do not merge until the full required CI/security/governance set passes and GitHub reports the PR mergeable.
- Tenant-isolation architecture PR #1308 now reports mergeable=true and its four observed exact-head workflows (CI, CodeQL, dependency review, repository governance) succeeded. It remains a draft; no merge or module acceptance is claimed.


### Additional parallel delivery merged — 28 December 2026

Primary repository merges (squash commits; exact-head required workflows passed):
- PR #1305 communication preference transaction-input snapshot hardening — merge commit `327b273bcd2cbf35c46189666c84cd5ac4b28647`.
- PR #1306 supported ISO 4217 currency validation — merge commit `1ccd7ab6bfe31aeab1d57d5aef4930b9127663bf`.
- PR #1307 tenant membership validation at the COM-002 recipient boundary — merge commit `0f222541cfd6674e66eb829ae61b23cfd5356a0c`.

Companion repository merge:
- PR #449 bounded proxy-safe FIN-002 student-account ledger policy — merge commit `f1a2f16b5348b2e12b43a7c514da51eb491ef822`; exact-head CI, lint/typecheck/build/test, CodeQL, dependency audit and governance workflows passed as reported by the repository's four workflow runs.

These merges are bounded implementation increments only. COM-002, FIN-002 and FIN-007 retain their broader integration, authorization, persistence, UI and live acceptance requirements; no full-module completion is claimed.

### Current gates
- FIN-004 PR #1309 head `cfbb85c5438ff83c834491eeae340b5819750e35`: CodeQL, dependency review, API image and governance passed; ULMS CI remains in progress at the latest poll. Do not merge until it completes successfully and mergeability is rechecked.
- Tenant-isolation architecture PR #1308 is no longer mergeable after primary `main` advanced; its base snapshot is stale and must be reconciled before merging.
- PR #1311 and companion #452 remain draft documentation branches with merge conflicts/stale bases; their workflow runs have not appeared. Do not claim parity or merge until reconciled.
- MAC credential broker #1079, REC-002 #723, OPS-001 #721 and LRN-006 #694 remain drafts. They are intentionally stacked on prerequisite feature branches and must not be merged independently of their dependency order. OPS-001 exact-head CI/CodeQL were still running at the last recorded check.


### FIN-004 exact-head verification and merge — 28 December 2026

- After the persisted-state regression was fixed in commit `cfbb85c5438ff83c834491eeae340b5819750e35`, all five exact-head workflows completed successfully: ULMS continuous integration, CodeQL, dependency review, API container image and repository governance.
- PR #1309 was marked ready, rechecked as mergeable against `main`, and squash-merged. Merge commit: `1bec49e2c47e16fc7da5c5a370f5863eb897e4c3`.
- FIN-004 remains a bounded policy increment, not full module acceptance. Service persistence/version concurrency, authoritative reference resolution, permissions, transactional audit/outbox, frontend lifecycle and live replica-set/browser acceptance remain open.
