# ULMS Whole-Ecosystem Frontend Engineering Programme

**Programme baseline:** 2026-12-30  
**Canonical product scope:** 91 atomic modules across 16 product workstreams  
**Delivery model:** parallel, dependency-governed engineering  
**Status rule:** a route, mock screen, policy helper, scaffold, documentation entry or green CI run is not a completed module.

## 1. Objective

Deliver one coherent, responsive, accessible, authenticated ULMS frontend across the full university and platform lifecycle. The frontend must be connected to real, authorized APIs and durable domain workflows; it must not simulate unfinished business operations or present fixtures as live institutional data.

The approved foundation remains React, TypeScript, Vite and Tailwind CSS, with responsive web and PWA delivery, modular workspaces, multi-card and multi-tab interfaces, dedicated specialist consoles, and Google Fonts across the ecosystem.

## 2. Scope and source of truth

The canonical atomic module catalogue is `DOCS/ULMS-91-Module-Catalog.md`. Preserve all 91 module IDs, dependencies, workstream labels and acceptance criteria. The 16 workstreams are the programme's parallel delivery lanes; they are not substitutes for the atomic module register.

The latest catalogue checkpoint recorded 91 modules In Progress, 0 Planned, 0 fully implemented and verified, and 0 production accepted. In Progress means partial or active delivery. These counts must be refreshed from the live canonical catalogue and implementation evidence before every status report; do not reuse older 75/16 snapshots as current status.

The primary development repository and this recovered companion repository have independent code histories. Do not claim code/runtime parity from mirrored documentation. Preserve each repository's unique source, tests, migrations, security boundaries and acceptance evidence. The primary repository remains the canonical source for the broad 91-module development baseline; changes in this companion must be ported or reconciled by reviewed subsystem/file batches and verified in both repositories.

## 3. Parallel workstreams

Run these lanes concurrently where dependencies permit:

1. Platform and tenant foundations — tenant provisioning, configuration, feature flags, organization hierarchy, localization and tenant context.
2. Identity and access management — OIDC/session lifecycle, MFA, RBAC, ABAC, privileged access, user lifecycle, audit and secrets.
3. Academic administration — calendar/terms, faculties, programmes, curriculum, courses, offerings, admissions, enrollment, progression and timetable.
4. Learning operations — course workspace, content, activities, assignments, assessment, gradebook, attendance and discussions.
5. Records and credentialing — student records, identity lifecycle, transcripts, credentials, verification and records governance.
6. People and workforce — student/staff profiles, faculty responsibilities, assignments, availability and workforce lifecycle.
7. Finance — fees, billing, payments, ledger, scholarships/waivers, reconciliation and financial reporting.
8. Library and knowledge services — catalogue, circulation, reservations, fines, digital resources and access governance.
9. Communications — announcements, inbox/notifications, messaging, preferences, delivery channels and consent.
10. Master Admin Console (MAC) — tenant/platform configuration, security policies, integration/provider registry, deployment control, environment configuration and isolated demo-data governance.
11. Master Admin Dashboard (MAD) — authoritative platform/service health, tenant onboarding/activity, performance, capacity, finance aggregates and alerts.
12. Integration and orchestration — adapters, webhooks, idempotency, durable events/outbox, payments and hosting/infrastructure orchestration.
13. Developer ecosystem — API gateway, credentials/scopes/quotas, SDKs and extension registry/lifecycle.
14. Offline and device capabilities — installable PWA, safe local persistence, durable synchronization, conflict resolution and Device SDK/registration.
15. Operations and reliability — workers/jobs, telemetry, health/alerts, backup/restore, deployment and incident/disaster recovery.
16. Reporting, search and data insights — report definitions/execution, analytics, secure exports and tenant/permission-aware search.

The ten principal AI product domains are an integrated delivery priority within this programme: ULMS AI Lecturer & Classroom, AI Curriculum & Discovery, AI Exams & Assessment, AI Admissions, AI Programme Matching, AI Essay Coach, AI Career Intelligence, AI Student Support, AI Research Intelligence and AI Institutional Intelligence. Build them on shared ULMS Intelligence Core capabilities, not as disconnected chat demos. Keep the broader AI portfolio and shared services mapped to the canonical AI architecture and research register.

## 4. Frontend completion contract

Every module must have a traceable frontend/API/security/acceptance record. Depending on the module, the contract includes:

- A discoverable workspace and stable deep link, with role-appropriate navigation and clear institutional context.
- Responsive layouts for mobile, tablet and desktop; accessible headings, landmarks, labels, keyboard interaction, focus handling, status announcements and WCAG 2.2 AA verification.
- Loading, empty, success, validation, permission-denied, stale-data, conflict, offline and recoverable-error states.
- Runtime-validated API requests and responses; stale-request protection; pagination and bounded data access where needed.
- Real authenticated API integration, trusted tenant context, RBAC/ABAC enforcement and server-side authorization. Hiding a button is never an authorization boundary.
- Durable persistence, optimistic concurrency, idempotency and transactional audit/outbox behavior for consequential mutations.
- Human review and explicit institutional policy controls for consequential academic, identity, financial and AI decisions.
- Unit/contract tests, component/accessibility tests, API integration tests, replica-set tenant-isolation/transaction tests where applicable, and browser E2E on the exact candidate commit.
- Documentation and module catalogue status updated with commit, CI and acceptance evidence.

Do not label a module complete until its whole user-facing workflow, API/domain lifecycle, authorization, tenant isolation, persistence, observability and required acceptance tests pass. Production acceptance additionally requires deployment and operational evidence.

## 5. Shared experience architecture

Build and reuse a single design system and application shell rather than parallel one-off implementations:

- Shared tokens, typography (Google Fonts), navigation, workspace tabs, cards, tables, forms, dialogs, status/feedback components and error boundaries.
- Role-aware workspaces for students, lecturers, faculty, registrars, finance, library, institutional leadership, developers and platform operators.
- Consistent tenant/institution/campus context and permission-aware actions.
- Searchable module catalogue with truthful delivery status and links to the real workspace.
- Common notification, activity, profile, preferences, help and support surfaces.
- Accessible responsive dashboards and data visualizations with explicit source/freshness metadata.
- PWA installation/update UX separated from offline-data claims. Never cache credentials or imply that protected academic/financial/identity workflows work offline unless their security and synchronization contracts are accepted.

## 6. MAC and MAD boundary

MAC is the privileged control plane: it configures and governs tenants, platform configuration, security, integrations, infrastructure and deployment. Sensitive values are references to a managed secret store, never displayed as plaintext. Environment configuration changes require scoped authorization, approval, audit, versioning, drift detection and verified provider synchronization.

MAD is the read-oriented operational visibility plane. It must report source-attributed, freshness-aware health, onboarding, service, capacity, finance and alert data. Unknown or stale telemetry must not be presented as healthy. MAC and MAD share identity, authorization, audit, tenant context and platform services.

Demo data remains synthetic, explicitly isolated and non-production. Production seeding is disabled and prohibited by default.

## 7. AI frontend boundary

AI products must use the shared Intelligence Core, model/provider gateway, tenant-aware knowledge retrieval, consent/access controls, evaluation and safety governance. The UI must identify generated content, cite retrieved institutional sources where available, expose uncertainty and provenance, and route consequential decisions to authorized human review. AI must not silently alter official academic, identity or financial records.

## 8. Execution sequence and parallelism

Work in parallel across all 16 lanes, subject to dependency gates:

- **Foundation lane:** shared shell/design system, identity/session, trusted tenant context, permissions, API contracts, audit, telemetry and MongoDB-native persistence.
- **Domain lanes:** implement complete vertical slices in each workstream, reusing shared components and contracts.
- **Cross-domain lane:** integrate academic lifecycle, student records, people, finance, library, communications, reporting and AI through versioned APIs/events.
- **Control-plane lane:** MAC/MAD, integrations, hosting/deployment, secrets, operations and recovery.
- **Experience lane:** accessibility, responsive behavior, PWA/device lifecycle, localization, search and role navigation.
- **Acceptance lane:** continuously test exact candidate commits, tenant boundaries, concurrency, failure/recovery, browser workflows and deployment readiness.

A dependency may block a specific mutation or production capability, but must not stop independent frontend/API work in other lanes. Where backend services are not ready, expose a clearly labelled, non-mutating capability boundary rather than a fake successful workflow.

## 9. Repository delivery and reconciliation

For each delivery batch:

1. Inspect both repositories' current mainline, open PRs, branch state and latest exact-head CI before editing.
2. Identify the authoritative implementation and unique value in each repository; compare files semantically, not by path alone.
3. Preserve security hardening, tests, migrations, lockfiles, workflows and historical acceptance evidence.
4. Make small, reviewable, dependency-aware changes on a named branch and open a PR where repository access permits.
5. Run the relevant install, lint, typecheck, unit/contract, build, API, replica-set and browser checks. Report unavailable checks explicitly.
6. Reconcile approved changes to the other repository; fetch both resulting files and verify content/behavior parity.
7. Update the canonical module catalogue, frontend coverage matrix, live acceptance register, roadmap and parity register in the same delivery batch.
8. Report commits, PRs, CI runs, verified behavior, remaining blockers and exact module status. Never infer completion from implementation presence alone.

## 10. Immediate engineering priorities

- Reconcile the current primary/companion frontend trees and verify which implementation is authoritative for each workspace.
- Inspect the live React application shell, workspace routing, module catalogue data and coverage/acceptance tests before changing navigation or adding duplicate screens.
- Prioritize missing or partial end-to-end frontend vertical slices across the 91-module catalogue, while continuing existing work in parallel.
- Close API-backed route wiring, role navigation, shared UI migration, responsive/accessibility gaps and honest loading/error/permission states.
- Complete MAC environment/configuration and provider synchronization controls; complete MAD telemetry and operational visibility.
- Integrate the ten principal AI products through the shared Intelligence Core.
- Complete browser E2E, real replica-set acceptance and deployment verification; retain zero-complete status until the full contract is evidenced.

## 11. Current execution record

This document establishes the programme contract and workstream structure. It does not itself implement frontend features, run CI, prove repository parity or change any module's status. The next engineering record must identify actual changed files, commits, exact-head test results and accepted workflows. No completion is claimed by this programme document.

## 12. Execution checkpoint — finance frontend integrity (2026-12-30)

The primary development repository contains a dedicated apps/web/src/FinanceWorkspace.tsx connected to the authenticated /finance/fee-schedules API, including draft creation and version-checked publish/retire actions, alongside the student ledger workspace. Its API implementation is in services/api/src/finance/fee-schedule.controller.ts and fee-schedule.service.ts.

This delivery batch strengthens the frontend response contract rather than adding simulated transactions:
- apps/web/src/finance-fee-schedule-contract.mjs validates tenant/program/term identity, ISO date-only ranges, canonical timestamps, currency shape, fee-line bounds and uniqueness, safe integer arithmetic, total consistency, and lifecycle provenance.
- apps/web/src/finance-fee-schedule-contract.d.mts provides the TypeScript type guard contract.
- apps/web/src/finance-fee-schedule-contract.test.mjs covers valid drafts, malformed identity/date/currency fields, invalid amounts/offsets, duplicate lines, total mismatches, canonical timestamps and lifecycle provenance.
- apps/web/src/FinanceWorkspace.tsx now uses the shared strict validator for list and mutation responses.

Primary repository commits in this batch: 8ce19ea1e14c0bb4b44637c064a49492e30469d5, a14de00b1b0557ee93e3fe9e409544c7f8818b81, 5d587b89ea3f853786d4cddfa60b94a6ed4e2127, f92f7d9acf25c60b824321c16586a8b698a0115c, 07d271cd548bc2739334dff5ef51a27a0ba82861, and 5bb177d1b7f369fb0868e077c266d39b1ede91e5.

The recovered companion repository has a different frontend tree: its inspected apps/web/src/App.tsx uses PlannedWorkspace as the fallback for unhandled workspace routes, and its current tree inventory/source inspection did not identify a matching FinanceWorkspace.tsx. This is a concrete frontend parity gap, not permission to copy the primary implementation blindly. The companion requires a native finance workspace aligned to its own API, authorization, tenant-context and UI architecture.

At this checkpoint, the finance validator change is committed but its exact-head CI/build/test and CodeQL workflows are still running. No finance module completion, cross-repository parity, or live finance acceptance is claimed. Keep FIN-001 through FIN-007 In Progress until each end-to-end criterion is evidenced.

## 13. Execution checkpoint — student ledger frontend integrity (2026-12-30)

A second finance frontend slice now validates the student ledger response against the API's append-only ledger invariants. The new apps/web/src/student-ledger-contract.mjs and declaration file validate tenant/account binding, canonical timestamps, entry identifiers, supported entry types, safe positive minor-unit amounts, unique entry/idempotency identifiers, exact balance arithmetic, and one-time compensating reversals that follow their original entries. The contract tests cover malformed/cross-tenant records, duplicate identifiers, arithmetic mismatches, valid reversals and out-of-order/repeated reversals.

StudentLedgerWorkspace now uses the strict contract and sequence guards for list reads, ledger selection and entry mutations. Tenant-context changes and session expiry invalidate outstanding requests and clear protected state; unmount invalidates requests without scheduling state updates. Mutation responses remain revision-checked and the API remains authoritative.

Relevant primary commits: a82b46cd580c5425500702b801e5bcf1b74f4413, 3da6c1a3864e3762f208fb26853bf44a835be5f5, 55bfab10688e0c1bb32ae72e6cb28d63a10b2edf, 0376cba002e071ba32d577f47ce3e12cde9e49b0, 9a5f053535a6a888a39c16e99fe17fdc1b469461, 68aa92707e447ed3d06be65226bef4379e151a1c, 474f880de8cf0817a124e24c83f9ff777153da77, 56c8bd5d6e3b8e33e5e8391d89fd883aed84900e, 0aeb567d5afe691f56c86bf6850ca8e3b1243ff9 and 4227ca1d7d8f17bb57159e2c263e789ce252b0ef.

An intermediate attempt exposed a TypeScript unused-import failure before the request-sequence guards were fully wired; the implementation was corrected and the latest candidate is undergoing a fresh exact-head CI, build, test and CodeQL run. Governance passed for the latest candidate. Do not mark the finance workstream complete until the latest run is green and browser/API acceptance is demonstrated.
## 13. Execution checkpoint — finance ledger and list-response hardening (2026-12-30)

The primary repository now validates student-ledger responses through apps/web/src/student-ledger-contract.mjs. The contract checks tenant/account identity, currency, canonical timestamps, entry ownership, immutable entry identifiers, idempotency-key uniqueness, bounded safe-integer amounts, arithmetic balance reconciliation, and one-time compensating reversals that must follow their original entry.

StudentLedgerWorkspace now rejects stale list, account-detail and mutation responses after tenant-context changes or session expiry. The test suite covers valid ledgers, malformed identity and entries, duplicate IDs, balance mismatches, valid and invalid reversals, list bounds, tenant invalidation, and revision-checked authenticated posting.

Fee schedule list responses now use isFinanceFeeScheduleList to enforce a 1–100 result limit, item-count bounds, unique schedule IDs, valid schedule records, and a single tenant across the returned page.

Commits for the ledger/list hardening include 0aeb567d5afe691f56c86bf6850ca8e3b1243ff9, 94b06a7101d3eebdd5c1c9a17b5708cb5b182115, 3276f57096d63558c1e99ad3d40daeeff502c2c7, 4dab0c60c88ed880ae036046e31c99f83d43aca3, ea346e7daf2eb3f191a5e0ea467c4d7b0612d946, ac0c1bb10738eca02c0656a52ea513257638ef15, and dcb5db14959d2b671b7e71a954ec462a042b30f4.

CI for the latest fee-schedule list-contract head is running. An earlier head passed TypeScript and workspace build but its web test run exposed the case-sensitive assertion mismatch; CodeQL passed on that earlier head. Do not mark the latest head green until its own CI and CodeQL runs finish.

The recovered companion repository still lacks a matching dedicated finance workspace in its inspected frontend tree. This batch is currently implemented in developulms/ulms; cross-repository finance parity and live acceptance remain outstanding.


## Execution checkpoint — admissions list identity hardening (2026-12-30)

The primary repository's admissions contract now rejects duplicate persisted identifiers in both intake-list and application-list responses. This prevents duplicate records from being rendered as separate admissions entities when a server response is malformed. The list validators continue to enforce record schemas and bounded page limits.

Regression tests cover valid single-record lists, duplicate intake IDs, duplicate application IDs, and invalid page limits. Changes are committed as:
- Contract: 4def3fd5a2b7ced06734aacf5d1d20dffa714a23
- Tests: 1aacffe948b8c26f23754bc8eefa2373b79f6b71

The preceding primary head d651fdb0cd3ab865110ff842c1b1f1061ab66214 completed ULMS CI successfully and CodeQL successfully. The admissions hardening commits have their own CI/CodeQL runs queued or in progress; they are not yet acceptance-verified. These frontend contracts are defense-in-depth and do not replace server-side authorization, tenant scoping, uniqueness constraints, or audit enforcement.

No production deployment or end-to-end institutional admissions acceptance is claimed. Companion-repository code parity remains a separate reconciliation task.


### Companion repository reconciliation update — admissions contract

The admissions list identity guard and its regression test were also applied to the recovered companion repository:
- `helloinnovators4/ulms` contract commit: a0541eb5d899dd95cd588a539795a7723c8ee8c3
- Companion regression-test commit: 73c73de56c431c77f8c9f4c8ca27ba8302001fa9

This is a bounded admissions-contract parity update, not full repository parity. The companion repository did not report a matching workflow run for this test commit, so its test execution is not independently verified. Finance workspace parity and the wider frontend reconciliation remain open.


## Execution checkpoint — student-record tenant/session race protection (2026-12-30)

The primary repository's StudentRecordsWorkspace now invalidates outstanding profile reads and writes when the active tenant changes or the session expires. It clears the displayed profile and draft, resets loading/saving state, and requires the operator to reload in the correct institution. A mutation sequence guard prevents an older save response from updating the workspace after invalidation or a newer operation. Existing tenant/student response binding, optimistic expectedVersion, and unique requestId remain in place.

A focused workspace regression test checks event invalidation, stale mutation protection, and the tenant-bound versioned write contract. Primary implementation and test commits are recorded in the latest repository history (checkpoint head ccead10edc569b2f49ec8b381d287f7f7698697e). Its repository governance check passed; CI and CodeQL were still running at the time this note was written.

The recovered companion repository's StudentRecordsWorkspace is a different composite registrar/student-enrolment workspace, not the same individual-profile editor. This change has therefore not been blindly copied into that distinct implementation. A separate review and test plan is needed to validate tenant/session invalidation across its registrar and learner tabs. No full records workflow acceptance or production deployment is claimed.


## Follow-up execution evidence — 2026-12-31

- Companion PR #486 (Vitest registration for the currency and finance input test files) was merged after all inspected exact-head checks passed. Merge commit: `ab95d0ec30255ee6515fda45e9a65a44b2b05f65`. Fresh post-merge CI, CodeQL, dependency audit, repository governance and frontend hosting validation runs were queued and remain pending verification.
- The corresponding primary-repository PR #1372 contains the same two-file Vitest registration correction. Its initial CI run reported two "No test suite found" failures. The exact PR-head files were inspected and both import Vitest's `it`; the failed CI job was re-run against that head and is queued/in progress. Do not merge until the rerun and all required checks pass.
- Companion PR #484 (module-aware navigation) remains open and unmerged because its CI verification run failed. Rebase/revalidation against current mainline is required before merge.

This update records repository maintenance only. It does not mark any of the 91 atomic modules or 16 workstreams complete, and it does not claim production deployment or full frontend acceptance.


## Superseding execution update — 2026-12-31 (latest verified state)

This section supersedes earlier statements above about PR #1372 and the related test-runner fix.

- Primary PR #1372 was merged after all six exact-head checks completed successfully: CI workspace install/typecheck/build, frontend hosting/PWA/container validation, CodeQL, dependency review and required governance. Merge commit: `de9629260a5cfaba12f1edb81a889ffdeb2e4ee9`. The two test files use Node's built-in `node:test`, matching the primary web package's `node --test src/*.test.mjs` script.
- Companion PR #486's merge commit `ab95d0ec30255ee6515fda45e9a65a44b2b05f65` has completed post-merge CodeQL, build/PWA/container validation, canonical-register verification, general verification and MongoDB replica-set checks successfully. The dependency-audit check was cancelled, not passed; do not describe the entire post-merge workflow set as green.
- Companion PR #484 remains open and unmerged. Its exact-head verification run `52811623152` failed in the Vitest workspace: Vitest reported no test suite in `currency-minor-units.test.mjs` and `finance-fee-schedule-input.test.mjs`. The companion workspace uses `vitest run --environment jsdom`, so its tests require Vitest suite registration. The MongoDB replica-set job, CodeQL, dependency audit, build/PWA/container validation and canonical-register checks passed on that head. The observed failing files were not present in the PR head's Git tree when re-inspected, so the failure's source/reproducibility must be reconciled before changing code or rerunning; do not assume the primary repository's Node-runner fix applies.
- No production deployment, full browser acceptance, provider-account connectivity, or completion of all 91 modules is claimed. Continue all 16 workstreams and record module status only against explicit implementation and acceptance evidence.


## Student portal navigation hardening — 2026-12-31

The student portal's destination resolver previously returned a workspace target directly from the supplied `destination.view` string. It now uses a fixed eight-destination learner allowlist and returns no route for malformed, unknown, prototype-related or privileged platform destinations. Extra caller-supplied fields cannot change a registered route. The React navigation component omits unresolved destinations rather than rendering a clickable fallback. The regression suite checks the student results anchor target and confirms that platform-only destinations (MAC, MAD, platform operations, identity, tenant lifecycle, developer and hosting) are not reachable through this resolver.

Primary repository: PR #1373 passed all six exact-head checks (CodeQL, required governance documents, dependency review, TypeScript/JavaScript analysis, workspace install/typecheck/build and PWA/container validation) and was squash-merged. Merge commit: `a5618d1cb89b70360296da0368235b74acc61ec6`.

Recovered companion repository: equivalent code and Vitest regression coverage are submitted in PR #487. At this checkpoint, TypeScript/JavaScript analysis and canonical-register checks passed; Vitest, replica-set and PWA/container checks were still running. Its dependency audit failed on existing high-severity advisories affecting transitive `ws` and `js-yaml` dependencies (17 total findings: 4 high, 11 moderate, 2 low). The dependency audit is not caused by the navigation change, but remains a required security gate; PR #487 is not merged until the complete required check set is green.

This change is frontend navigation defense-in-depth only. Backend authorization, trusted tenant context and service enforcement remain authoritative. It does not mark the student-services workstream complete or imply that planned student services are integrated.
