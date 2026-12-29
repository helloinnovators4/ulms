# ULMS

University Learning Management System workspace. This repository is being built incrementally; documentation does not imply that planned capabilities are implemented or production-ready.

## Workspace

- `apps/web`: React + TypeScript + Vite client.
- `apps/api`: NestJS + TypeScript HTTP API foundation.
- `DOCS/`: requirements, architecture, threat model, and implementation audit.

## Prerequisites

- Node.js 20.19.0 or newer (required by the pinned MongoDB Node.js driver 7.10.0).
- pnpm 9.15.0 (the package manager version is pinned in the root manifest).

## Commands

- `pnpm install`
- `pnpm dev`
- `pnpm build`
- `pnpm typecheck`
- `pnpm test`
- `pnpm db:migrate` (explicit database schema migration; requires the separate `MONGODB_MIGRATION_URI`)

The API exposes health endpoints, protected platform administration, read-only tenant demo-fixture routes, and a bounded tenant-scoped academic Gradebook workflow. Implemented academic routes cover assessment setup and moderation/publication, weighted course results, immutable snapshots, institutional result release, staff-authorized student history, and currently released student-result history. These are bounded academic foundations, not a complete student records lifecycle, transcript service, or production-ready tenant application. A bounded authenticated student self-service released-results workspace is implemented through Phases 69–71; it does not constitute a complete student portal or records lifecycle. Security foundations now include configurable OIDC JWT verification, active tenant membership checks, deny-by-default authorization, trusted request-scoped tenant context, tenant-scoped MongoDB access, explicit versioned tenant-membership, tenant-audit, and platform-authentication-audit schema migrations, and separate tenant/platform audit event foundations with unkeyed SHA-256 integrity digests. The membership-selection and authorization guards emit synchronous tenant audit events; the OIDC guard emits platform authentication success/failure events, and failed tenant selection emits privacy-safe platform evidence using verified actor attribution. Request correlation IDs are server-generated, and platform/tenant audit digests are verified at the MongoDB append boundary. Request identity is established only after authentication evidence persistence. These security boundaries fail closed if evidence persistence fails; academic Gradebook operations have dedicated authorization and tenant audit evidence; business-domain workflows outside this bounded academic vertical slice remain unimplemented and are not represented as delivered. The digest is not tamper-proof against a database administrator, and runtime database role provisioning is not included. Run `pnpm db:verify-audit-privileges` with the deployed runtime and migration credentials after role provisioning; a passing live check is required and is not implied by CI. These foundations and the bounded Gradebook vertical slice are not a complete identity/session lifecycle, institution-specific authorization policy, complete academic persistence/domain lifecycle, or production-ready tenant service. Run `pnpm db:migrate` explicitly against the intended database with the separate `MONGODB_MIGRATION_URI` before relying on the membership or audit schemas. Do not deploy this starter as a production service.


The security implementation is tracked in [DOCS/README.md](DOCS/README.md), including reconciled Phases 09–14, Phase 39 accurate privileged inventory read outcomes, and Phase 40 bounded MAC platform audit reads. The current web client exposes MAC demo-data governance, authorization policies, platform audit events, tenant test fixtures, the MAD operations overview, and staff-facing Academic Gradebook workflows including institutional release and released-only student history. These workspaces require configured OIDC, platform grants/MFA where applicable, and live API/database dependencies. Student self-service is limited to identity-bound, currently released results; institutional identity proofing, correction, transfer, duplicate resolution, re-link approval, appeals, and transcript issuance remain outstanding. Demo fixtures remain isolated test data and are not automatically seeded into production. The repository remains an implementation foundation, not a production-ready ULMS.

## Student identity lifecycle boundary

Phases 69–71 provide tenant-bound identity linking and authenticated self-service for currently released results; Phase 72 adds audited identity-link revocation with audit-failure rollback. This is a partial foundation, not institutional identity proofing or a complete student records lifecycle. Identity proofing is planned as Phase 73 and remains blocked on institution-approved evidence classes, assurance levels, reviewer/approver roles, legal basis, retention/deletion, exceptions and audit visibility. No biometric collection, government-ID requirement, verification vendor, retention duration or cross-tenant identity matching is assumed. See [the Phase 73 decision record](DOCS/ULMS-Phase-73-Institutional-Student-Identity-Proofing-Policy.md).


## Web application, PWA and offline capability boundary

The web client includes the initial Tailwind CSS responsive shell foundation and an installable static-shell PWA. The service worker precaches versioned static build assets only, excludes `/api` and `/auth` from navigation fallback, has no runtime data cache, and presents prompt-based updates. The production build verifies the generated manifest, icon, service worker and static-only cache boundary. This does not mean authenticated university data or academic workflows work offline.

The offline synchronization and Device SDK security contract is documented in [DOCS/ULMS-Offline-Synchronization-and-Device-Security-Contract.md](DOCS/ULMS-Offline-Synchronization-and-Device-Security-Contract.md). IndexedDB-backed authenticated data, durable mutation queues, background synchronization, conflict resolution, and the ULMS Device SDK/Local Bridge are not implemented. They remain blocked on explicit institutional/product/security decisions and acceptance. Credentials must not be persisted in browser offline storage; official academic, financial and identity records must not use generic last-write-wins synchronization.

**Current acceptance status (2026-12-01):** TOOL-001 is VERIFIED CLOSED: `pnpm-lock.yaml` is committed and CI requires `pnpm install --frozen-lockfile` (PR #201). WEB-001 remains open for complete design-system/component migration and responsive/accessibility/browser acceptance. PWA-001 remains open for HTTPS deployment, real-browser installability, Cache Storage/network inspection, update/rollback and device/browser acceptance. OFFLINE-001 remains open because IndexedDB-backed authenticated data, durable offline writes, tenant-aware partitioning, replay/idempotency, conflict resolution and recovery are not implemented. DEVICE-001 remains open. Phase 74 hardens Gradebook score/submission concurrency through transactional serialization. Phase 75 (PR #206, merge commit `1f6e94bcd5670b60e0c88c379521b6f05edaeb06`) moves score and submission SUCCESS audit events into the same MongoDB transactions as their business mutations; exact-head CI passed all six gates. Phase 76 (PR #208, merge commit `b02edf31046bbdebb61c5a0adb5d264b37e775cf`) adds explicit audit-failure propagation tests for both transactions; its exact-head CI passed all six gates. Phase 77 (PR #212, merge commit `098824056b857752d45898e30aeab07121cd5d5c`) verifies actual MongoDB replica-set transaction rollback; both standard and integration CI jobs passed. Phase 78 (PR #214, merge commit `2d0dcf18b02529ef6c8505e203448b3c60c9854d`) adds five concurrent real-service score/submission race checks on that replica set; both CI jobs passed. Phase 79 (PR #218, merge commit `1d21ff3db0bf68c64bdfb684146fdcd6b512c090`) upgrades CI to a three-member MongoDB 7 replica set and verifies a tenant score + SUCCESS audit transaction after primary election; exact-head CI [46698126476](https://github.com/helloinnovators4/ulms/actions/runs/46698126476) passed both standard and integration jobs. The CI suite verifies rollback, five concurrent score/submission races and post-election transaction recovery. Phase 80 (PR #220, merge commit `9728412507c7b4f47b46f8c2daf96a2e400fa8a2`) stabilizes the three-node election test by polling a surviving member directly; exact-head push CI [46700003661](https://github.com/helloinnovators4/ulms/actions/runs/46700003661) and PR CI [46700018561](https://github.com/helloinnovators4/ulms/actions/runs/46700018561) passed all jobs. An in-flight transaction retry during primary loss, production-topology/load, enrollment-lifecycle coordination, production deployment and production readiness remain open. The static-shell PWA is not offline academic workflow support. The repository is not production-ready.


**Phase 81 transaction-retry acceptance:** PR [#222](https://github.com/helloinnovators4/ulms/pull/222), merge `8c5ed155ebae5840f16546cb3ada86424ae0ab7f`, adds a CI-only transient write-conflict injection to verify the driver's transaction callback retry and atomic score + SUCCESS audit persistence. Exact-head push CI [46710694726](https://github.com/helloinnovators4/ulms/actions/runs/46710694726) and PR CI [46710733383](https://github.com/helloinnovators4/ulms/actions/runs/46710733383) passed both jobs. This is not proof of recovery through actual primary loss or network partition; those acceptance gates remain open. See [Phase 81](DOCS/ULMS-Phase-81-Transient-Transaction-Retry-Acceptance.md).


**Phase 82 in-flight failover acceptance:** PR [#224](https://github.com/helloinnovators4/ulms/pull/224), merge `dcfb79e5ac13392a7fd81493938532dfba5544b6`, steps down the active three-node replica-set primary after the score write and before the audit insert, then checks callback retry and atomic score/audit persistence. Exact-head PR CI [46715217593](https://github.com/helloinnovators4/ulms/actions/runs/46715217593) passed both required jobs. Other failure modes and production readiness remain open. Other failure modes and production readiness remain open. See [Phase 82](DOCS/ULMS-Phase-82-In-Flight-Transaction-Primary-Stepdown-Recovery.md).


**Phase 83 unknown-commit-result acceptance:** PR [#226](https://github.com/helloinnovators4/ulms/pull/226), merge `4c5b885f98b0327b72e2b07d0fbd139df7ae1dcc`, injects a CI-only labelled `UnknownTransactionCommitResult` response once at commit. Exact-head PR CI [46716832449](https://github.com/helloinnovators4/ulms/actions/runs/46716832449) passed both jobs; commit retry occurs without replaying the score + audit transaction callback. A lost network acknowledgement after the server commits remains a separate acceptance item. See [Phase 83](DOCS/ULMS-Phase-83-Unknown-Transaction-Commit-Result-Retry.md).


**Phase 84 commit connection-loss acceptance:** PR [#228](https://github.com/helloinnovators4/ulms/pull/228), merge `351a33a3ffe66b40745363512b0891bceea90b97`, adds a CI-only failpoint that drops the connection on one commitTransaction command and verifies commit retry without replaying the transaction callback. Exact-head PR CI [46717753590](https://github.com/helloinnovators4/ulms/actions/runs/46717753590) passed both jobs. This does not prove loss of an acknowledgement after the server has committed. See [Phase 84](DOCS/ULMS-Phase-84-Commit-Retry-After-Connection-Loss.md).


**Phase 85 post-commit acknowledgement-loss test (merged):** PR [#230](https://github.com/helloinnovators4/ulms/pull/230), merge `66d719f15f7bd43b37bb08596be4ff488aa90193`; exact-head PR CI [46719352388](https://github.com/helloinnovators4/ulms/actions/runs/46719352388) and push CI [46719336200](https://github.com/helloinnovators4/ulms/actions/runs/46719336200) passed both jobs. a test-only loopback TCP proxy forwards the commit command to MongoDB and drops the corresponding response after the backend has produced it. The integration test checks commit retry without callback replay and exactly-once score + SUCCESS audit persistence. This remains a bounded CI acceptance test, not production network-chaos acceptance. See [Phase 85](DOCS/ULMS-Phase-85-Post-Commit-Acknowledgement-Loss.md).


**Phase 86 Gradebook consistency increment (merged):** PR [#232](https://github.com/helloinnovators4/ulms/pull/232), merge commit `2514d104bcddb2a7a4dabc42e8c732def120bbeb`; exact-head PR CI [46721449999](https://github.com/helloinnovators4/ulms/actions/runs/46721449999) and push CI [46721435644](https://github.com/helloinnovators4/ulms/actions/runs/46721435644) passed both required jobs. Active enrollment eligibility and assessment submission roster reads now use the MongoDB transaction session. This does not close concurrent withdrawal/transfer/archive coordination; that lifecycle write protocol and its replica-set race tests remain open. DOC-056/DOC-057 remain foundation-only; module accounting remains 32 / 0 / 7 / 25 (0%). The repository is not production-ready.


## Enrollment lifecycle coordination status (2026-12-02)

Phase 86 (PR #232) binds Gradebook eligibility and roster reads to their MongoDB business transaction sessions. This does not serialize concurrent enrollment withdrawal, transfer, suspension or archive mutations. The repository does not yet contain an authoritative enrollment lifecycle write service or shared serialization protocol. Phase 87 records the required institution-approved lifecycle decisions, proposed per-enrollment transaction coordination design, and three-member replica-set race/fault acceptance criteria. This is a decision/design contract, not an implemented lifecycle workflow. See [DOCS/ULMS-Phase-87-Enrollment-Lifecycle-Coordination-Contract.md](DOCS/ULMS-Phase-87-Enrollment-Lifecycle-Coordination-Contract.md) and [DOCS/ULMS-Execution-Closure-Register.md](DOCS/ULMS-Execution-Closure-Register.md). Module status remains **32 specified / 0 complete / 7 foundation-only / 25 not started (0%)**. Do not deploy this starter as a production service.


## Phase 88 — Gradebook assessment audit atomicity (merged)

Phase 88 was merged through PR [#235](https://github.com/helloinnovators4/ulms/pull/235) as `24e4fe4c5888db31e24b477335602ba85d82ef5e`. Exact-head docs, lint, typecheck, tests, build and three-member MongoDB replica-set transactional audit rollback checks passed, as did post-merge main CI. Assessment creation, opening, moderation, reopening after rejection and publication are transaction-coupled with their corresponding SUCCESS audit evidence. Grading-scheme and course-result snapshot mutation boundaries remain separate review items. See [Phase 88 contract](DOCS/ULMS-Phase-88-Gradebook-Assessment-Lifecycle-Audit-Atomicity.md).


## Phase 89 — MongoDB driver SRV validation security remediation (merged)

Phase 89 was merged through PR [#236](https://github.com/helloinnovators4/ulms/pull/236) as `fd6f65faeaf7b1a08624ef80d6f3c629af2ff3ba`. The API MongoDB Node.js driver is pinned to 7.10.0, the root/API Node.js engine baseline is >=20.19.0, and the pnpm lockfile and runtime adapter configuration were updated. Both exact-head PR and push CI runs passed. Post-merge main CI run [48609951914](https://github.com/helloinnovators4/ulms/actions/runs/48609951914) completed successfully; production runtime inventory and deployment verification remain outstanding. See [Phase 89 contract](DOCS/ULMS-Phase-89-MongoDB-Driver-SRV-Validation-Security-Remediation.md).


## CI security and dependency baseline (2026-12-10)

The canonical repository now runs:
- ULMS CI on Node.js 20.19.0 with frozen-lockfile install, documentation checks, lint, typecheck, tests, build, and a three-member MongoDB replica-set transactional audit rollback test.
- CodeQL analysis for JavaScript/TypeScript on pull requests, main pushes, and a weekly schedule.
- A pnpm lockfile vulnerability audit that fails on high-severity findings.
- A repository-governance check that verifies the canonical README, DOCS register, recovered-repository audit, Phase 89 remediation record, and CI workflow remain present.

The December 10 dependency remediation upgraded Vite to 6.4.6 and Vitest to 3.2.7 and pinned Rollup to 4.59.0 and Tinypool to 2.1.2. The exact-head dependency audit, CodeQL, governance, docs, lint, typecheck, tests, build, and three-member MongoDB integration checks passed before merge. The merge commit is `d0a3f3ecb948ee6197654a8a9ea13ff3a91aed10`; post-merge CI/CodeQL runs must be independently checked before claiming main-branch post-merge success.

The dependency audit uses the pnpm registry audit endpoint rather than GitHub's dependency-review API because the latter returned HTTP 403 in this repository. Branch-protection/ruleset configuration is still not verified. These improvements do not establish production readiness; deployment topology, secrets, identity provider/MFA, database role provisioning, backups/recovery, monitoring, and operational acceptance remain open.



## Tenant-scoped MongoDB cursor hardening — Phase 90

PR [#242](https://github.com/helloinnovators4/ulms/pull/242) merged as `5af6eb639fe5b286872edb442af8f398f1588704`. The tenant-scoped repository now hides the native MongoDB cursor, raw collection and captured tenant ID in ECMAScript private fields, and exposes only the safe cursor operations ULMS uses. This closes the discovered `FindCursor.filter()` tenant-predicate replacement path. Exact-head checks and post-merge ULMS CI, three-member MongoDB replica-set integration, CodeQL, dependency audit and governance checks all passed. See [Phase 90](DOCS/ULMS-Phase-90-Tenant-Scoped-Cursor-Encapsulation.md).

This is a security foundation, not complete tenant-isolation or production-readiness acceptance. The canonical module count remains 32 specified / 0 complete / 7 foundation-only / 25 not started.

## Runtime-private tenant context and MongoDB handles — Phases 91–92

- **Phase 91 — tenant request context runtime privacy:** PR [#244](https://github.com/helloinnovators4/ulms/pull/244), merge `4d8910ea86a15bc773abee7970416707489149f9`, replaces TypeScript-only privacy with ECMAScript `#verified` for the verified actor/tenant/membership/role snapshot. Tests prove forged ordinary runtime properties cannot alter the trusted state.
- **Phase 92 — MongoDB handle runtime privacy:** PR [#245](https://github.com/helloinnovators4/ulms/pull/245), merge `a0b2a6f811df7336d02419ce13f81d37d3e9df61`, stores the MongoDB client/database in ECMAScript private fields, removes handle getters, and restricts injection setters to `NODE_ENV=test`.
- Exact-head PR checks for both changes passed ULMS verification, three-member MongoDB replica-set integration, CodeQL, dependency audit and governance. Current main commit `a0b2a6f811df7336d02419ce13f81d37d3e9df61` passed all five checks.
- These are cross-cutting security improvements, not module completions. Canonical module accounting remains **32 specified / 0 complete / 7 foundation-only / 25 not started (0%)**.
- Remaining acceptance includes end-to-end tenant propagation across requests/workers/caches/storage/search/exports/analytics, full direct-driver/raw-collection inventory, production least-privilege MongoDB role verification, identity/MFA/session lifecycle acceptance, and production operational controls.

## Phase 93 — MongoDB client construction boundary guard (MERGED)

PR [#247](https://github.com/helloinnovators4/ulms/pull/247) merged on 2026-12-10 as `afac80a4bb10c162f199f9768526300deeb6ceea`. The new production-source regression test restricts direct `new MongoClient(...)` construction to the application `MongoDatabaseService`, the locked schema-migration CLI and the audit-privilege verifier. Exact-head ULMS CI (including the three-member MongoDB replica-set integration job), CodeQL, dependency audit and repository governance all passed before merge.

The guard is intentionally narrow: it detects direct constructor placement in production TypeScript under `apps/api/src`, not indirect factories, raw `Db`/`Collection` access or runtime dynamic construction. Post-merge main CI and security/governance workflows subsequently completed successfully. Production readiness is not inferred from CI checks.
## Phase 94 — locked schema migration entrypoint guard (MERGED)

A new regression test in `apps/api/src/database/schema-migration-entrypoint-boundary.spec.ts` enforces the existing MongoDB migration operations policy: production code may reference `runSchemaMigrations` only from the locked `database/migrate.ts` CLI and its defining `database/schema-migration-runner.ts`. This prevents a future worker, deployment hook or second CLI from silently bypassing the database-wide singleton migration lock. The test scans production TypeScript under `apps/api/src` and excludes test files. See [Phase 94](ULMS-Phase-94-Locked-Schema-Migration-Entrypoint-Guard.md).

This static guard complements, but does not replace, the database lock and production-like acceptance for concurrent attempts, failover, process termination and operator recovery. It is cross-cutting hardening, not a functional module completion.
Canonical functional-module accounting remains **32 specified / 0 complete / 7 foundation-only / 25 not started (0%)**. Phases 93–96 are merged and their required CI/security checks passed. Production-like lock recovery and operational acceptance remain open.


## MongoDB persistence boundary — Phases 93–95

Phase 93 (PR [#247](https://github.com/helloinnovators4/ulms/pull/247), merge `afac80a4bb10c162f199f9768526300deeb6ceea`) restricts direct MongoClient construction to reviewed database and operational entrypoints. Phase 94 (PR [#248](https://github.com/helloinnovators4/ulms/pull/248), merge `5293270ba65ef7a51689c28c874d79d29b5080c0`) restricts production migration-runner references to the locked migration CLI and runner definition. Exact-head checks passed; post-merge MongoDB replica-set and CodeQL checks were still running at the latest recorded check. Phase 95 (PR [#249](https://github.com/helloinnovators4/ulms/pull/249), merge `2dd402656c8bed7940fc9d8e06aaf3ae50681545`) adds a source-level guard against importing raw MongoDB database/client/collection handles outside the API database layer while preserving approved type-only imports. Phase 96 (PR [#250](https://github.com/helloinnovators4/ulms/pull/250), merge `0efeabc13866cdd1817b39c8306ad983bb2e3d35`) upgrades that guard to TypeScript AST analysis. Exact-head and post-merge CI/security checks passed. See [Phase 95](DOCS/ULMS-Phase-95-MongoDB-Driver-Import-Boundary-Guard.md) and [Phase 96](DOCS/ULMS-Phase-96-AST-Based-MongoDB-Driver-Loading-Boundary-Guard.md). These static guards do not establish production readiness or complete tenant isolation.


## MongoDB driver loading boundary — Phase 96

Phase 96 upgrades the MongoDB driver boundary regression test to TypeScript AST analysis. In addition to unsafe static imports, it rejects driver re-exports, TypeScript import-equals, literal dynamic imports and CommonJS require calls outside the API database layer. Only approved type-only `Document`, `Filter` and `ClientSession` imports remain allowed. See [Phase 96](DOCS/ULMS-Phase-96-AST-Based-MongoDB-Driver-Loading-Boundary-Guard.md). This remains a static source guard, not proof of tenant isolation or production readiness.


## Phase 97 — bounded tenant-scoped cursor materialization (review pending)

The tenant-scoped MongoDB cursor now defaults `toArray()` to 200 records and rejects explicit limits outside 1–500. This closes an unbounded materialization path in the generic tenant repository while preserving the Gradebook's explicit 200-row page and 201-row look-ahead. Regression tests cover the default, valid explicit limits and invalid/excessive limits. See [Phase 97](DOCS/ULMS-Phase-97-Bounded-Tenant-Scoped-Cursor-Materialization.md). This is cross-cutting hardening, not a functional module completion.


## Frontend Phase 99 — complete workspace navigation (review pending)

The React application now has a shared ULMS header and grouped, searchable workspace navigation for the canonical DOC-049–DOC-080 catalogue. Existing MAC, MAD, tenant fixture, gradebook and student released-results screens remain connected. Other module destinations clearly show their delivery status and do not simulate unfinished business workflows or live data. The shell includes responsive mobile navigation, active-route semantics, keyboard skip navigation and reduced-motion handling. This is a frontend foundation, not completion of the 32 functional modules. See [Phase 99](DOCS/ULMS-Frontend-Phase-99-Complete-Workspace-Shell.md).


## Frontend Phase 100 — shared accessible UI primitives (review pending)

The web client now has reusable `PageHeader`, `SectionCard`, `MetricCard`, `StatusBadge`, `FeedbackPanel`, `DataTable` and `FormField` primitives. The planned-workspace view has been migrated as the first consumer. Component tests cover semantic hierarchy, status and feedback announcements, form error association, and accessible table empty states. This is the start of the shared design system, not a complete screen migration. See [Phase 100](DOCS/ULMS-Frontend-Phase-100-Shared-UI-Primitives.md).


## Frontend Phase 101 — accessible tabs and responsive dashboard layouts (review pending)

Added keyboard-operable tabsets, responsive dashboard grids, split workspace composition and accessible progress cards. The existing MAD now uses shared page/card/metric/feedback/status components and separates demo-data governance from administrative audit aggregates into tabs while retaining its authenticated API loading and read-only security boundary. See [Phase 101](DOCS/ULMS-Frontend-Phase-101-Accessible-Tabs-and-Dashboard-Layouts.md).

The existing student released-results workspace has also been migrated to the shared page/card/status/feedback/form/table components. Official released result snapshots now use accessible data tables while retaining the authenticated self-service API, tenant membership header, strict payload validation, request-race protection, cursor paging, and omission of enrollment identifiers from rendered results.


## Frontend Phase 102 — gradebook workspace migration (merged; CI passed)

The existing gradebook page and academic scope controls now use shared accessible page, section, form and feedback components. The established assessment, roster, draft scoring, independent moderation, weighted results, immutable snapshots and institutional release workflows remain in place. See [Phase 102](DOCS/ULMS-Frontend-Phase-102-Gradebook-Workspace-Migration.md).


## Frontend Phase 103 — gradebook data tables (merged; exact-head CI passed)

Course assessments, active enrolments and weighted course results now use the shared accessible data-table component, with explicit workflow statuses and empty states. See [Phase 103](DOCS/ULMS-Frontend-Phase-103-Gradebook-Data-Tables.md).


## Frontend Phase 104 — shareable workspace routes (in review)

All canonical workspace destinations can now be opened with a validated `?workspace=` URL. Workspace selection updates browser history and back/forward navigation restores the selected destination. Unknown workspace identifiers safely fall back to MAC. This is navigation infrastructure only; it does not mark planned workspaces or functional modules complete. See [Phase 104](DOCS/ULMS-Frontend-Phase-104-Shareable-Workspace-Routes.md).


## Phase 98 — raw MongoDB collection access boundary (review pending)

A new AST-based source regression test scans production TypeScript under `apps/api/src` and rejects direct `collection()` calls outside `apps/api/src/database/`, including literal bracket notation. Database-layer persistence methods and schema migrations remain the approved raw-driver boundary. The guard complements (and does not replace) the MongoDB driver import/loading checks. It is static analysis and does not detect computed property names, reflection, aliases, runtime JavaScript outside the scanned tree, or incorrect tenant predicates inside the privileged database layer. Exact-head CI and review are pending. See [Phase 98](DOCS/ULMS-Phase-98-Raw-MongoDB-Collection-Access-Boundary.md).

## Whole-ecosystem frontend engineering programme

The parallel frontend delivery contract for all 91 atomic modules and 16 workstreams is documented in [ULMS Whole-Ecosystem Frontend Engineering Programme](DOCS/ULMS-WHOLE-ECOSYSTEM-FRONTEND-ENGINEERING-PROGRAMME.md). It defines the frontend completion contract, shared experience architecture, MAC/MAD boundaries, AI integration, dependency-governed parallel execution, repository reconciliation and evidence-based acceptance. The programme document is a delivery plan, not a claim that implementation or production acceptance is complete.

## Recovered repository reconciliation

The original repository is being reconciled with the 91-module development repository. See [the reconciliation record](DOCS/ULMS-Recovered-Repository-Reconciliation-2026-12-11.md); the 32-module delivery register and 38 workspace destinations are distinct from the 91 atomic-module catalogue.


## Reconciled 91-module programme and whole-project frontend

The current canonical atomic module inventory is mirrored in [DOCS/ULMS-91-Module-Catalog.md](DOCS/ULMS-91-Module-Catalog.md); the older [docs/modules/catalog.md](docs/modules/catalog.md) is retained as a dated historical snapshot. The complete module-to-workspace traceability record is [docs/frontend/91-module-frontend-coverage-matrix.md](docs/frontend/91-module-frontend-coverage-matrix.md), with the historical Phase 122 catalogue guard and acceptance rules in [docs/frontend/91-module-coverage-phase-122.md](docs/frontend/91-module-coverage-phase-122.md).

These documents are shared with `developulms/ulms` and preserve the 91 atomic module IDs and 16 workstreams. Their status counts are dated snapshots, not proof of completed workflows. The current implementation must be checked against code, API contracts, authorization, tenant isolation, tests and acceptance evidence. The full programme remains incomplete; this repository must not be described as production-ready on the basis of documentation, routes, scaffolds or green CI alone.

The two repositories are maintained as one ULMS product with independent code histories. See [the dual-repository parity register](DOCS/REPOSITORY-PARITY-REGISTER.md) for verified differences, synchronization rules and outstanding reconciliation batches.


## Global ecosystem research and implementation audit — 2026-12-22

The current 91-module global research and evidence-based implementation audit is mirrored at [DOCS/ULMS-GLOBAL-ECOSYSTEM-RESEARCH-AND-IMPLEMENTATION-AUDIT-2026-12-22.md](DOCS/ULMS-GLOBAL-ECOSYSTEM-RESEARCH-AND-IMPLEMENTATION-AUDIT-2026-12-22.md), alongside the [global standards and architecture crosswalk](DOCS/ULMS-GLOBAL-ECOSYSTEM-STANDARDS-CROSSWALK-2026-12-22.md). The recovered repository's local 91-module catalogue mirror remains 75 In progress and 16 Planned. Primary development mainline `developulms/ulms` is now at `3c0d3e202bc1119cc73ded118ba6941b08d1d758` after PR #993 merged the partial ANA-004 tenant-safe search policy and PR #997 merged the partial ANA-003 secure-export policy. Primary catalogue status is 91 In progress / 0 Planned / 0 fully accepted / 0 verified complete. ANA-004 still needs a search backend, durable index worker, IAM-004 adapter, API and frontend; ANA-003 still needs durable export jobs, outbox/worker, encrypted artifact storage, COM-003 delivery, API and frontend. Both are partial, not production-ready or accepted. The companion catalogue remains 75/16 and no primary-only source code has been ported. Preserve this repository's architecture-specific API, security, migration and replica-set acceptance history during subsystem reconciliation.


## Cross-repository status checkpoint — 22 December 2026

The primary development repository `developulms/ulms` has 91 modules marked In progress and 0 Planned; 0 modules are fully accepted or verified complete. PR #993 (ANA-004), PR #997 (ANA-003), PR #1001 (OPS-003/MAD-001) and PR #1007 (OPS-002) added partial policy foundations, not complete production services. PR #1006 synchronized OPS-003 strict-input research documentation. Primary code baseline is `9dd518e02d35ec9c695affef1be3af895ed74ae9` after PR #1008 global research synchronization and PR #1009 PPL-004/FIN-002 module documentation. The PPL-004 and FIN-002 source policies/tests are present on primary mainline but remain partial; no complete workflows are claimed. This recovered repository retains its independent 91-row catalogue at 75 In progress / 16 Planned and its architecture-specific Gradebook, identity, security, migration and replica-set acceptance evidence. Documentation parity does not imply source-code or runtime parity.




## Primary/companion checkpoint — post-PR #1009 (22 December 2026)

- Primary mainline baseline: `9dd518e02d35ec9c695affef1be3af895ed74ae9`. PR #1008 merged the refreshed 16-workstream global ecosystem research crosswalk and synchronized README/catalogue/roadmap. PR #1009 merged PPL-004 and FIN-002 module specifications and architecture/acceptance documentation after exact-head CI, CodeQL, dependency review and governance passed.
- The primary catalogue remains **91 In progress / 0 Planned / 0 fully accepted / 0 verified complete**. PPL-004 staff assignment/availability and FIN-002 balanced-ledger policies already exist on primary mainline as partial policy foundations; PR #1009 documents their boundaries and acceptance work. Neither is a production workflow.
- The companion catalogue remains **75 In progress / 16 Planned**. This update is documentation parity only; no primary source-code port or runtime parity is claimed.
- PR #344 merged the preceding OPS-002/OPS-003 parity checkpoint at `f3f8f52e65f6a206746b6ad2bd6ce3f4bbb346fc`.


Primary repository PR #1010 merged a partial FIN-002 linked reversal policy. The companion repository is not yet source-code equivalent for this increment; see the parity register. Primary module status remains 91 In progress / 0 Planned / 0 accepted / 0 verified; companion catalogue remains 75 In progress / 16 Planned.


## Primary/companion checkpoint — post-PR #1012 and #1014 (22 December 2026)

- Primary mainline baseline: `5301c5105bce8ab647c4eb0b111004b6309ac917` after PR #1012 merged PPL-001 and PR #1014 merged the expanded global standards/regulatory crosswalk.
- Primary PPL-001 now includes a tenant-scoped student profile API, migration 0055, authenticated student self-service workspace, optimistic/idempotent updates and transactional outbox events. Exact-head CI completed the API build/typecheck and 1,180 passing tests with zero failures and zero skips, including the three-member MongoDB replica-set HTTP acceptance test; CodeQL, dependency review, API image build and governance passed.
- PPL-001 remains partial: browser E2E, canonical permission catalogue/grant lifecycle, field-level privacy, consent/legal-basis controls, retention and full records lifecycle remain outstanding.
- Primary global research now covers Edu-API, LTI, QTI 3.0/3.0.1, CASE, Caliper, Common Cartridge, Open Badges 3.0, CLR, OIDC, EUDI Wallet, GDPR, WCAG 2.2, EU AI Act education high-risk use cases, PCI DSS, MongoDB transactions/change streams and OpenTelemetry.
- Primary catalogue remains **91 In progress / 0 Planned / 0 fully accepted / 0 verified complete**. Companion catalogue remains **75 In progress / 16 Planned**.
- This companion update is documentation parity only. PPL-001 source code, migration 0055 and its tests have **not** been ported here. Do not claim source-code or runtime parity.

## Global ecosystem research parity refresh — 2026-12-25

The global ecosystem research and implementation audit at [DOCS/ULMS-GLOBAL-ECOSYSTEM-RESEARCH-AND-IMPLEMENTATION-AUDIT-2026-12-22.md](DOCS/ULMS-GLOBAL-ECOSYSTEM-RESEARCH-AND-IMPLEMENTATION-AUDIT-2026-12-22.md) now includes the 25 December comparative platform architecture and zero-trust refresh. The addendum covers Moodle Workplace multi-tenancy, Open edX modular services, Frappe Education/ERPNext institutional workflows, NIST zero-trust implementation guidance, 1EdTech interoperability, OWASP ASVS 5.0.0, GDPR and WCAG 2.2. See [the research parity update PR #395](https://github.com/helloinnovators4/ulms/pull/395).

The live primary development baseline is `developulms/ulms` main at `06d004ee73a11fbc9606f04b6bbe26182062eff5`: 91 unique atomic modules, 91 In progress, 0 Planned and 0 fully implemented/verified. The companion catalogue on this repository's current mainline remains an independently maintained historical 75 In progress / 16 Planned snapshot; the open catalogue synchronization work must not be confused with module acceptance. A 25 December recursive-tree comparison recorded 1,292 primary entries and 567 companion entries, with 115 shared paths, 1,177 primary-only paths and 452 companion-only paths. Preserve both repositories' unique source, tests, migration histories and acceptance evidence; reconcile by module and reviewed file rather than bulk copying.

At the 25 December audit, 67 primary and 12 companion pull requests were open; all were drafts. Exact-head checks and dependency stacks must be reviewed individually. No draft is promoted, merged or counted as accepted by this documentation update. The research refresh does not claim source/runtime parity, standards certification, legal compliance or production readiness.
