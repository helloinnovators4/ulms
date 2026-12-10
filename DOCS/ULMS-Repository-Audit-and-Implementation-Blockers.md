# ULMS Repository Audit and Implementation Blockers

> **Historical snapshot warning (superseded):** The source-inspection findings below describe `main` at `f398fee63dcfe92cf5ad84ea067367d11aee9f0b` on 2026-11-28. Statements in that snapshot that authentication, authorization, migrations, academic workflows, MAC/MAD, Tailwind, or PWA foundations were absent are historical and must not be read as the current repository state. Use the current boundary and evidence recorded in the [Audit Closure and Delivery Plan](ULMS-Audit-Closure-and-Delivery-Plan.md), [Module Delivery Register](ULMS-Module-Delivery-Register.md), and [Execution Closure Register](ULMS-Execution-Closure-Register.md). The dated findings are retained as audit history rather than silently rewritten.

**Audit date:** 2026-11-28  
**Repository:** `helloinnovators4/ulms`  
**Audited branch:** default branch, `main` at commit `f398fee63dcfe92cf5ad84ea067367d11aee9f0b` at inventory time  
**Scope:** Tracked repository inventory, source/configuration review, numbered requirements documents, and implementation-vs-requirement gap analysis.  
**Verification:** Source inspection only. No checkout/build/test execution was available from the repository connection.

## Executive result

The repository is a starter workspace plus requirements and architecture documentation. It is **not** a complete University Learning Management System and must not be deployed as one. The existing requirements baseline names 69 original requirements, while DOC-073 through DOC-122 provide 50 detailed requirement documents. The implementation currently contains a small React shell and a NestJS API foundation. The implementation branch adds MongoDB connection lifecycle management, a restricted tenant-scoped collection wrapper, and database-aware readiness. It still does not implement verified authentication/membership, RBAC/ABAC, domain persistence models, academic workflows, integrations, admin, AI, offline, or production operations.

## Inventory and review coverage

The recursive Git tree reported **86 tracked files**: 55 documentation files (DOC-073 through DOC-122 plus the documentation index and four baseline/audit documents) and 31 application/configuration/workspace files. The 50 numbered documents were individually inspected. The root/workspace manifests, CI workflow, API and web source/configuration, tenant guard/filter helpers and tests, and repository README were inspected. This is a repository-source audit, not a runtime or deployed-environment audit.

## Confirmed fixes made during this pass

- Replaced the web package's placeholder test command with Vitest and added a React render test for the existing shell.
- Extracted the shell into `apps/web/src/App.tsx` so it can be tested without bootstrapping the browser entry point.
- Updated CI to run workspace lint, typecheck, all workspace tests, and builds.
- Replaced the workspace lint alias with an ESLint command and added a flat configuration for TypeScript, browser, Node, and test globals.
- Declared Jest types explicitly for API test compilation.
- Corrected the audit inventory arithmetic (86 total = 55 documentation + 31 application/configuration/workspace files).
- Normalized authenticated tenant IDs in the tenant-filter helper and added a regression test for surrounding whitespace.
- Used the GitHub Actions typecheck failure to find and fix a missing request type annotation in the tenant guard test.
- Added explicit API bootstrap rejection handling: startup failures now emit a diagnostic and set a nonzero process exit code.

The workflow for `f398fee63dcfe92cf5ad84ea067367d11aee9f0b` passed install, lint, typecheck, tests, and build. The audit refresh at `d18142c40290e15232fe2bb22ac6537a45979eee` passed CI in [workflow run 46160997485](https://github.com/helloinnovators4/ulms/actions/runs/46160997485). A later startup-error-handling fix at `363b7bc9b56c72e4ca4b5d2e075aca9079403305` passed install, lint, typecheck, tests, and build in [workflow run 46160890437](https://github.com/helloinnovators4/ulms/actions/runs/46160890437).

## Findings

### P0 — Product is not implemented

The React UI is a single foundation screen. The API exposes a health endpoint and contains helper code, not a complete application. The implementation branch now includes the MongoDB driver, connection lifecycle, and a restricted tenant-scoped collection wrapper for find/findOne/count/insertOne/updateOne/deleteOne. Schema/index/migration governance, transaction/outbox support, tenant membership verification, authentication/session management, MFA, RBAC/ABAC, audit persistence, academic domain services, and domain API routes remain absent.

**Disposition:** Do not expose tenant data routes or describe the system as functional, secure, complete, or production-ready.

### P0 — Tenant isolation is not enforced end-to-end

The tenant guard still trusts `request.user.tenantId`, and no authentication strategy or active-membership verifier currently populates that identity. The implementation branch adds a restricted collection wrapper that composes every supported filter with an immutable tenant predicate, stamps tenant IDs on insert, prevents tenant mutation/replacement updates, and omits aggregate/bulk/raw collection methods. It does not yet provide a complete application-wide repository boundary: any code granted the database service can request a scoped wrapper with a supplied tenant ID, and no authenticated tenant context currently proves that ID. Do not expose tenant routes until verified identity, active membership, authorization, and mandatory scoped repository construction are implemented.

**Disposition:** Keep tenant data endpoints absent until a verified authentication strategy and active-membership authorization produce the tenant context consumed by the scoped repository. Add negative tests for every operation, aggregation/join, worker, export, and administrative path before domain routes are enabled.

### P1 — CI and dependency reproducibility remain incomplete

The workflow runs install with `--no-frozen-lockfile`, and no `pnpm-lock.yaml` is tracked. Dependency resolution is therefore not reproducible from a committed lockfile. CI also lacks dependency/security scanning, accessibility checks, integration/contract tests, and release/deployment gates. The workflow passed on `363b7bc9b56c72e4ca4b5d2e075aca9079403305`, and the audit-refresh commit `d18142c40290e15232fe2bb22ac6537a45979eee` also passed CI. CI still uses `--no-frozen-lockfile` because no lockfile is committed, so dependency resolution is not yet reproducible.

**Disposition:** Generate and commit a lockfile from a runnable pnpm environment, then require frozen installs and verify CI. Add security checks and domain-level test suites before release.

### P1 — Explicit stack and product requirements are missing

- Tailwind CSS and a shared design-token/component system are absent.
- PWA manifest, service worker, IndexedDB, offline sync, and device bridge are absent.
- MongoDB native replica-set operations, transactions, migrations, controlled indexes, and transactional outbox are absent.
- REST/OpenAPI contracts, WebSockets, durable workers/events, and provider adapters are absent.
- MAC (Master Admin Console), MAD (Master Admin Dashboard), Cloud & Hosting OS, AI Gateway, governed agents, marketplace, partner/developer platforms, and SDKs are not implemented.
- Production hosting, object storage, monitoring, backups, restore/DR, and operational runbooks are not configured.

### P1 — Verification depth is insufficient

The repository has a few unit tests for health/configuration/tenant helper behavior and now one frontend shell render test. There are no verified integration, contract, end-to-end, tenant-isolation, authorization, migration, accessibility, performance, recovery, or security tests. The API health endpoint is liveness-only and does not verify dependencies.

### P2 — Architecture and delivery decisions remain open

The requirements documents correctly leave important choices unresolved, including identity provider, tenant storage model, event transport, queue, object storage, search/analytics, hosting topology, supported locales, data residency, retention, and RPO/RTO. Institution-specific academic rules, jurisdictional obligations, scale, and budget are also not established. These must be decided explicitly rather than guessed.

## Required implementation order

1. Establish a reproducible toolchain: generate/commit pnpm lockfile, run lint/typecheck/tests/build, and repair all resulting failures.
2. Implement authentication/session management and verified tenant membership; add deny-by-default RBAC/ABAC.
3. Implement MongoDB connection/configuration, migration/index governance, tenant-owned repositories, and isolation tests for every operation type.
4. Add durable audit and security/operational telemetry.
5. Deliver a vertical slice: institution structure → term → course offering → enrollment → learner/instructor course experience.
6. Add assessment, grading, communications, integrations, offline/device, MAC/MAD, AI/agents, marketplace, and hosting platform only behind their documented controls and acceptance gates.
7. Verify deployment, backups/restores, recovery, performance, accessibility, security, and operational ownership before production.

## Audit limitations

The GitHub connection allowed repository inventory, file reads/commits, and GitHub Actions status/log inspection, but not a local checkout or shell execution. GitHub Actions ran dependency installation, lint, typecheck, tests, and build successfully for commits `363b7bc9b56c72e4ca4b5d2e075aca9079403305` and `d18142c40290e15232fe2bb22ac6537a45979eee`. No vulnerability scan, database exercise, browser test, or deployed-infrastructure verification was performed. Findings above distinguish source-observed absence from unexecuted behavior; no claim is made that all runtime defects have been discovered or fixed.

## Acceptance status

**Overall: NOT COMPLETE / NOT PRODUCTION READY.** The work completed in this pass improves testability and CI configuration, but does not close the product, security, persistence, or operational blockers listed above.


## Implementation update — tenant-safe MongoDB foundation

The implementation branch `implementation/tenant-safe-mongodb-foundation-2026-11-28` adds the native MongoDB driver, NestJS-managed connection lifecycle, production startup failure when `MONGODB_URI` is absent, safe database-name validation, shutdown cleanup, and a database-aware readiness endpoint separate from liveness. It adds a restricted tenant-scoped collection wrapper for `find`, `findOne`, `countDocuments`, `insertOne`, `updateOne`, and `deleteOne`; the raw MongoDB handle is private. Tenant predicates are composed with caller filters using `$and`; inserts stamp the verified tenant; update operations cannot replace or mutate tenant ownership. Aggregation, bulk writes, and unscoped operations are deliberately not exposed through this wrapper.

Unit tests cover tenant filter composition, conflicting client tenant filters, insert stamping, tenant mutation attempts, replacement updates, unavailable database behavior, and liveness/readiness semantics. These are code-level controls only. The implementation does not yet provide an authentication strategy, active membership verification, RBAC/ABAC, a tenant-context provider, production database provisioning, migrations/index governance, transactions/outbox, or end-to-end tenant isolation. Therefore, no tenant data route is enabled and no claim of complete tenant isolation or production readiness is made. CI passed on implementation commit `56d44c6cef1f8fbfb1f5f1a148b3071471cdef49` in [workflow run 46176316155](https://github.com/helloinnovators4/ulms/actions/runs/46176316155): install, docs:check, lint, typecheck, tests, and build.


---

## Superseding repository status refresh — 2026-11-30

**Current audited branch:** `main`  
**Current audited commit:** `a87ec83c33bf4f2ffe69133ad8b94306654cf7cb`  
**Latest verified workflow:** [ULMS CI run 46430830453](https://github.com/helloinnovators4/ulms/actions/runs/46430830453) — completed successfully on the current main commit.  
**Latest merged implementation:** Phase 67 — Institutional Release UI Retry and Scope Integrity, PR [#155](https://github.com/helloinnovators4/ulms/pull/155), merge commit `7d5d4ae6f74d15faf0f5314bd3c05e491fa35e4d`. Documentation closure PR [#156](https://github.com/helloinnovators4/ulms/pull/156) is also included in the current main history.  
**Open pull requests at refresh time:** 0.

This section supersedes the historical inventory, implementation state, and sequencing statements above wherever they conflict. The original 2026-11-28 audit is retained as historical evidence rather than silently rewritten.

### Current repository inventory

The recursive Git tree at the audited main commit contains **305 tracked files**:

| Area | Tracked files |
|---|---:|
| `DOCS/` | 135 |
| `apps/api/` | 139 |
| `apps/web/` | 22 |
| Root/workspace/configuration and other paths | 9 |
| **Total** | **305** |

The earlier 86-file inventory is obsolete and must not be used as the current repository size.

### Current implementation evidence

The repository has progressed materially beyond the original starter state. Verified source and merged implementation records now include:

- OIDC JWT/JWKS authentication and active tenant-membership selection, with fail-closed request-scoped tenant context.
- Deny-by-default authorization foundations, tenant-scoped MongoDB access, explicit versioned migrations, and tenant/platform audit evidence.
- MAC privileged administration foundations, approval/grant lifecycle controls, governed synthetic demo-data management, authorization-policy management, and bounded platform audit reads.
- MAD read-only operational overview foundations.
- Academic gradebook foundations: trusted course roster and student identity projection, assessment setup and score entry, independent moderation, publication, weighted results, versioned grading schemes, immutable result snapshots, and integrity-verified history.
- Institutional result-release governance with immutable release events, RELEASE/SUPERSEDE/REVOKE transitions, idempotency, cursor-paginated history, predecessor-chain integrity, and a staff-facing Gradebook release workspace.
- Phase 67 client hardening: exact-intent idempotency-key reuse on retry and rejection of stale asynchronous results after tenant/course scope changes.

These are implementation foundations and bounded workflows, not evidence that the full named product modules are complete.

### Authoritative module delivery position

The canonical module delivery register remains the authority for product-module counts:

| Measure | Current value |
|---|---:|
| Specified functional/platform modules | **32** |
| Complete modules | **0** |
| Foundation-only modules | **7** |
| Not started as deliverable modules | **25** |
| Outstanding to complete | **32** |

Completion remains **0%** under the register's conservative module-level definition. Implementation phases and technical foundations do not count as completed product modules. The 7 foundation-only modules must not be relabelled as built or complete.

### Current quality and operational gaps

1. **Dependency reproducibility:** the root tree does not contain a committed `pnpm-lock.yaml`; CI still installs with `--no-frozen-lockfile`. A successful build is not equivalent to a reproducible dependency graph.
2. **Live database acceptance:** no live replica-set, transaction, migration, index, runtime-role, backup/restore, or disaster-recovery exercise is evidenced by the repository CI run.
3. **Security assurance:** CI's six gates are dependency installation, documentation check, lint, typecheck, tests, and build. They do not establish that dependency vulnerability scanning, penetration testing, threat-model validation, or production secrets/privileged-role controls have passed.
4. **End-to-end product acceptance:** the full institution lifecycle, admissions, academic structure, learning delivery, student self-service, transcript issuance, finance, HR, library, communications, reporting, and other not-started modules remain undelivered.
5. **Frontend platform scope:** responsive application foundations exist, but the complete approved modular interface, design system, PWA/offline synchronization, IndexedDB durability, device bridge, accessibility, and browser-level acceptance remain separate delivery requirements.
6. **Production readiness:** the root README continues to correctly prohibit production deployment. CI success and merged phases do not remove this restriction.

### Recommended next implementation boundary

Phase 68 now implements a staff-authorized released-only student history read model and Gradebook panel in the review branch: it returns only the exact current effective release, verifies snapshot and release-event integrity, suppresses unreleased, revoked, superseded, and peer-student data, and rejects stale tenant/student UI responses. The next student-facing increment must first specify and implement trusted account-to-student linking/proofing and a student-principal authorization model. Do not infer identity from OIDC subject, email, name, or student number; do not enable self-service until an institutionally governed link, lifecycle/revocation controls, tenant isolation, audit, privacy tests, and an appropriate student-facing UI are implemented and accepted.

Transcript generation and issuance should follow only after the institution's transcript template, grading/credit policy, holds/fees, signatures, verification disclosures, and issuance authority are explicitly configured. Do not invent institutional policy or mark DOC-057 complete on the strength of a released-results screen.

### Verification limits

This refresh verifies GitHub repository metadata, the recursive tracked-file inventory, current source/documentation files, open-PR state, and the current main-commit CI result. It does **not** claim a local checkout, a fresh local test run, live database connectivity, browser automation, deployed-environment acceptance, or exhaustive line-by-line audit of all 305 tracked files. Those remain explicit verification work rather than assumed successes.


---

## Superseding repository status refresh — Phase 68 merged (2026-11-30)

**Application implementation commit audited:** `85a9567bc815e1700befa0b969f868d4907078e9` (Phase 68 implementation).  
**Subsequent documentation closure:** PR [#159](https://github.com/helloinnovators4/ulms/pull/159) merged as `41b3ab0dae6a2dae4a2446f15355afc267f6b3e8`; it synchronizes status/audit/navigation documents without changing application source. Its post-merge main CI run [46438954896](https://github.com/helloinnovators4/ulms/actions/runs/46438954896) passed.  
**Latest merged implementation:** Phase 68 — Student Released-Result History Read Model, PR [#158](https://github.com/helloinnovators4/ulms/pull/158).  
**Exact-head CI:** push run [46438140891](https://github.com/helloinnovators4/ulms/actions/runs/46438140891) and pull-request run [46438155666](https://github.com/helloinnovators4/ulms/actions/runs/46438155666) both passed dependency installation, `docs:check`, lint, typecheck, tests and production build. The post-merge `main` CI run is tracked separately and must pass before this refresh is treated as fully closed.  
**Open pull requests after merge:** 0 at the time of this refresh.

### Current tracked-file inventory

The recursive main-branch Git tree contains **306 tracked files**:

| Area | Tracked files |
|---|---:|
| `DOCS/` | 136 |
| `apps/api/` | 139 |
| `apps/web/` | 22 |
| Root/workspace/configuration and other paths | 9 |
| **Total** | **306** |

The previous 305-file inventory remains historically correct for its earlier commit and is superseded by this 306-file snapshot.

### Phase 68 implementation evidence

- New tenant-scoped staff-authorized endpoint: `GET /academic/gradebook/students/{studentResourceId}/released-result-history`.
- Dedicated deny-by-default permission: `academic.records.student-released-results.read`.
- Only the exact current institutional RELEASED snapshot is returned; unreleased, revoked and superseded snapshots are excluded.
- Snapshot hashes, release-state provenance and release-event integrity are verified before results are returned.
- Peer student rows and internal student-resource IDs are excluded.
- Cursor pagination remains bounded to 100 candidate snapshots per page.
- The Gradebook staff workspace adds a released-results panel, validates response shape, supports continuation, and clears/rejects stale results after tenant/student scope changes.
- PR [#158](https://github.com/helloinnovators4/ulms/pull/158) merged as `85a9567bc815e1700befa0b969f868d4907078e9`.

### Canonical module delivery position at the Phase 68 snapshot — historical

The following count and statements are preserved as the Phase 68 historical snapshot; the module count remains unchanged, but the identity/self-service status is superseded by the Phase 69–72 update below.

| Measure | Current value |
|---|---:|
| Specified functional/platform modules | **32** |
| Complete modules | **0** |
| Foundation-only modules | **7** |
| Not started as deliverable modules | **25** |
| Outstanding to complete | **32** |

At the Phase 68 snapshot, the work was staff-facing only. It did not complete DOC-052 or DOC-057 and student self-service had not yet been implemented. The later Phase 69–72 correction below supersedes this historical statement.

### Remaining identity and academic-record boundaries

1. **At the Phase 68 snapshot, student self-service was not yet implemented.** Phases 69–71 subsequently added bounded identity-bound self-service for currently released results; see the superseding correction below. Institutional proofing and lifecycle governance remain outstanding. Do not infer identity from OIDC subject, email, display name or student number.
2. **Transcript issuance remains disabled.** Approved institutional transcript templates, credit/GPA/CGPA policy, programme/period aggregation, holds, signatures, issuance/revocation/reissue authority and verification disclosures remain unimplemented.
3. **Student notifications and acknowledgement** for release/revocation require institutional policy and delivery-channel decisions.
4. **Live production acceptance** remains separate: replica-set transaction rehearsals, migrations/index validation, backup/restore, runtime-role checks, secrets controls, security testing, observability and disaster recovery are not established by CI.
5. **Product module completion** remains 0/32 under the conservative module-level acceptance definition.

### Verification limits

This refresh verifies the main-branch Git tree, file counts, merged PR metadata, exact-head push and pull-request CI runs, and the repository's implementation/documentation records. It does not claim production deployment, live replica-set acceptance, institution-specific policy approval, penetration testing, backup/restore rehearsal, browser E2E acceptance, or completion of all 32 product modules.

---

## Superseding repository status refresh — Phases 69–72 and current main (2026-11-30)

**Current audited main commit:** `58e9a7e71b28953eed841e0672887bc2e0916755`.  
**Latest main CI:** [run 46462662892](https://github.com/helloinnovators4/ulms/actions/runs/46462662892) completed successfully on this exact commit. The workflow's six gates are dependency installation, `docs:check`, lint, typecheck, tests and production build.  
**Open pull requests:** 0 at the time of this refresh.  
**Duplicate PR hygiene:** PR [#168](https://github.com/helloinnovators4/ulms/pull/168) was closed without merge after reconciliation showed its proposed changes were already superseded by merged work. No duplicate changes were applied to `main`.

### Current tracked-file inventory

The recursive `main` Git tree contains **316 tracked files**:

| Area | Tracked files |
|---|---:|
| `DOCS/` | 140 |
| `apps/` (API, web and related application paths) | 167 |
| Root/workspace/configuration and other paths | 9 |
| **Total** | **316** |

This supersedes the historical 305- and 306-file snapshots above. The counts are a Git-tree inventory, not a claim that every file has undergone a line-by-line audit.

### Student identity and released-results status — correction to earlier historical text

The older Phase 68 status below is historical and no longer describes current `main`. The subsequent increments are merged:

- **Phase 69 — tenant-scoped student identity binding:** PR [#162](https://github.com/helloinnovators4/ulms/pull/162), merge commit `d48d11d5b0ca78188756994322fddbfc2d8fdea1`. Adds strict identity-link storage, authorized linking, and an authenticated self-service released-results API that resolves the student from the verified actor and active student membership.
- **Phase 70 — student released-results workspace:** PR [#163](https://github.com/helloinnovators4/ulms/pull/163), merge commit `5e804d4e7fe305ad37050f7929a3c2f82bafa3bd`. Adds the student-facing workspace for effective released results, release/version context, bounded continuation, tenant-scope clearing and stale-response suppression.
- **Phase 71 — student self-service authorization hardening:** PR [#164](https://github.com/helloinnovators4/ulms/pull/164), merge commit `d27bdca415f94663d4f8cd640f4ad365f4aa473c`. Requires a verified student role and a distinct self-read policy action, separate from staff access.
- **Phase 72 — student identity lifecycle and academic support:** PR [#166](https://github.com/helloinnovators4/ulms/pull/166), merge commit `8d846c7d08e25f08ff49a95cf6ad86255097025a`. Adds strict ACTIVE/REVOKED lifecycle validation and separately authorized identity-link revocation with a bounded reason, audit evidence and audit-failure rollback. This is only the revocation slice of Phase 72.

Accordingly, **student self-service released-results access is implemented as a bounded foundation and workspace**, not disabled. It remains dependent on institutionally governed identity proofing, link correction, transfer, duplicate resolution, re-link approval and policy provisioning. Revocation prevents the revoked link from resolving as an active student identity. The platform must not infer identity from email, display name, student number or an unverified external claim.

### Remaining academic and institutional acceptance boundaries

1. Identity proofing standards, evidence types, approver roles, separation of duties, correction, transfer, duplicate resolution and re-link approval require institution-approved policy and implementation.
2. Student correction/appeal workflows, deadlines, assigned-office handling and immutable decisions remain outstanding; approved outcomes must flow through moderation, snapshot supersession and institutional release rather than editing a released snapshot in place.
3. Transcript issuance remains unimplemented pending approved templates, credit/GPA/CGPA rules, programme/period aggregation, holds, signatures, issuance/revocation/reissue authority and verification disclosures.
4. Student release/revocation notifications and acknowledgement require institution-approved policy and delivery-channel decisions.
5. Live MongoDB replica-set migration/transaction/index validation, backup/restore and disaster-recovery rehearsal, production runtime-role and secret controls, penetration/security testing, observability and browser/institutional end-to-end acceptance remain separate from CI.
6. The approved full ULMS interface, PWA/offline synchronization, accessibility and cross-browser acceptance remain broader platform delivery requirements.

### Canonical module delivery position — unchanged

| Measure | Current value |
|---|---:|
| Specified functional/platform modules | **32** |
| Complete modules | **0** |
| Foundation-only modules | **7** |
| Not started as deliverable modules | **25** |
| Outstanding to complete | **32** |

Phases 69–72 add meaningful academic/student foundations but do not satisfy full-module acceptance for DOC-052 or DOC-057. No module completion is inferred from merged PRs or CI success.

### Verification limits

This refresh verifies the current main branch SHA, recursive tracked-file counts, current phase documents, relevant source files, merged PR state, open-PR count and successful main CI run. It does not claim a full line-by-line review of all 316 files, live replica-set acceptance, institution-specific policy approval, penetration testing, backup/restore rehearsal, production deployment or completion of all 32 modules. Those remain explicit work items.

## Whole-tree audit refresh — post Phase 72 and demo-fixture hardening (2026-11-30)

**Audited main commit:** `00243eece70c78402c005945d0fc9a4dac228a8d`. **Main-branch CI:** [run 46499470500](https://github.com/helloinnovators4/ulms/actions/runs/46499470500) completed successfully on that exact commit; the run passed dependency installation, `docs:check`, lint, typecheck, tests and build. PR [#177](https://github.com/helloinnovators4/ulms/pull/177) also passed all six gates in [run 46499269048](https://github.com/helloinnovators4/ulms/actions/runs/46499269048) before merge.

The complete recursive Git tree contains **317 tracked files** (not truncated): 141 under `DOCS/`, 142 Markdown files repository-wide, 167 `apps/` paths including directories, 157 application source files and 72 files matching the spec/test filename convention. One GitHub Actions workflow is tracked. No pnpm/npm/yarn lockfile is present; CI therefore still uses `pnpm install --no-frozen-lockfile` and dependency resolution is not reproducible from a committed lockfile.

PR [#173](https://github.com/helloinnovators4/ulms/pull/173) and PR [#175](https://github.com/helloinnovators4/ulms/pull/175) are merged, as are the audit refreshes in PR [#176](https://github.com/helloinnovators4/ulms/pull/176). The exact mainline CI evidence above covers the code state through PR #177. The canonical delivery register remains 32 modules, 0 complete, 7 foundation-only and 25 not started. The 157 source files were inventoried and scanned for common markers; this does not equal a semantic, line-by-line security review of every source line. Live replica-set operations, institution-specific policy approval, penetration testing, backup/restore rehearsal, production deployment, browser E2E and full institutional acceptance remain unverified.

## Current mainline continuation — Phase 87 (2026-12-02)

The repository advanced through Phase 86 (PR #232, merge `2514d104bcddb2a7a4dabc42e8c732def120bbeb`), with exact-head PR and push CI passing both standard verification and three-member MongoDB replica-set jobs. Enrollment eligibility and roster reads in Gradebook score/submission transactions now receive the same ClientSession.

The remaining enrollment lifecycle gap is unchanged and explicitly material: no authoritative withdrawal/transfer/suspension/archive write service or shared transaction serialization protocol was found in the current recursive source tree. The resource schema's `ACTIVE | ARCHIVED` status enum is not an institution-approved lifecycle state machine. Phase 87 documents the decision dependencies and proposed per-enrollment coordination protocol; it is **DECISION REQUIRED / BLOCKED**, not implemented. Do not infer policy or claim concurrent lifecycle races are closed. Module accounting remains **32 specified / 0 complete / 7 foundation-only / 25 not started (0%)**. See the [Execution Closure Register](ULMS-Execution-Closure-Register.md) and [Phase 87 contract](ULMS-Phase-87-Enrollment-Lifecycle-Coordination-Contract.md).

## Superseding application-foundation and repository evidence — 2026-12-01

The earlier 2026-11-30 configuration snapshot is historical. On audited main `d271ea160651fc264e7c79622a53cfa9134da674`, Tailwind CSS and PWA support are no longer absent: PR #187 adds Tailwind 4.3.5 and initial responsive shell utilities; PR #188 adds a static-only PWA manifest/service worker; PR #190 adds generated-artifact verification. The PWA build verifier asserts manifest identity/display/scope/icon, service-worker presence, API/auth navigation fallback exclusions, and absence of runtime caching strategies. Exact-head CI [46570224386](https://github.com/helloinnovators4/ulms/actions/runs/46570224386) and post-merge main CI [46570203630](https://github.com/helloinnovators4/ulms/actions/runs/46570203630) passed all six gates.

Current complete recursive tree after PR #201: 347 entries / 330 tracked files; 146 files under `DOCS/`; 147 Markdown files; 186 `apps/` paths including directories; 163 application source files; 73 spec/test-convention files; one GitHub Actions workflow. A genuine pnpm 9.15.0 `pnpm-lock.yaml` is now tracked and CI uses `pnpm install --frozen-lockfile`; TOOL-001 is VERIFIED CLOSED by PR [#201](https://github.com/helloinnovators4/ulms/pull/201). Exact-head push CI [46578985504](https://github.com/helloinnovators4/ulms/actions/runs/46578985504) and PR CI [46578993870](https://github.com/helloinnovators4/ulms/actions/runs/46578993870) passed all six gates.

Updated acceptance boundaries: WEB-001 remains open for complete design-system/component migration and responsive/accessibility/browser acceptance. PWA-001 remains open for HTTPS deployment, real-browser installability, Cache Storage/network inspection, update/rollback and device/browser acceptance. OFFLINE-001 remains open because IndexedDB, durable offline writes, tenant-aware partitioning, replay/idempotency, conflict resolution and recovery are not implemented. DEVICE-001 remains open. Do not describe the PWA static shell as offline academic workflow support. Module counts remain 32 / 0 / 7 / 25.

## Offline/device design contract baseline — 2026-12-01

[ULMS Offline Synchronization and Device Security Contract](ULMS-Offline-Synchronization-and-Device-Security-Contract.md) defines the required security, data classification, idempotency, conflict, tenant partitioning, cleanup and device-trust gates. This is a planning/contract artifact only. No authenticated offline cache, IndexedDB mutation queue, background sync or Device SDK is present. OFFLINE-001 and DEVICE-001 remain open; implementation must not proceed beyond static shell until decisions and gates in the contract are satisfied.


## Superseding repository verification — PR #194 (2026-12-01)

**Current main commit:** `af5e5b81b510febd901223d0bf9507ea8e3992da` (PR [#194](https://github.com/helloinnovators4/ulms/pull/194)). **Post-merge CI:** [run 46572313887](https://github.com/helloinnovators4/ulms/actions/runs/46572313887) completed successfully on that exact commit. All six gates passed: dependency installation, `docs:check`, lint, typecheck, tests and production build. **Open pull requests:** 0 at this check; no eligible mergeable PR was waiting.

PR #194 reconciles the root README and module-delivery snapshot with the static-shell PWA and offline/device contract boundaries established through PR #193. This is documentation and cross-cutting foundation work, not completion of any functional/platform module. The conservative module position remains **32 specified / 0 complete / 7 foundation-only / 25 not started (0%)**.

At the time of this historical audit snapshot, the green CI result established repository build/test gates only. The lockfile/frozen-install gate was still open at that point; this was subsequently closed by PR #201. WEB-001, PWA-001, OFFLINE-001, DEVICE-001, production MongoDB replica-set acceptance and production readiness remain separate acceptance gates.


## Superseding repository verification — PR #196 (2026-12-01)

**Current main commit:** `165d4c721fe483146ec46be319d4172e221990cd` (PR [#196](https://github.com/helloinnovators4/ulms/pull/196)). **Post-merge main CI:** [run 46575938058](https://github.com/helloinnovators4/ulms/actions/runs/46575938058) completed successfully on that exact commit. All six gates passed: dependency installation, `docs:check`, lint, typecheck, tests and production build. PR #196 exact-head CI runs [46575814147](https://github.com/helloinnovators4/ulms/actions/runs/46575814147) and [46575799917](https://github.com/helloinnovators4/ulms/actions/runs/46575799917) also passed all six gates. The open-PR query returned zero immediately before preparing this follow-up.

PR #196 refreshed the repository audit history and reconciled the module, audit-closure and execution registers through PR #195. This is documentation/governance maintenance, not completion of any functional/platform module. The conservative module position remains **32 specified / 0 complete / 7 foundation-only / 25 not started (0%)**.

The green CI result establishes repository build/test gates only. It does not establish a reproducible frozen dependency install (no package-manager lockfile is tracked; TOOL-001 remains open), full responsive/accessibility/browser acceptance (WEB-001), real-browser PWA lifecycle acceptance (PWA-001), offline academic workflows (OFFLINE-001), Device SDK/Local Bridge implementation (DEVICE-001), production MongoDB replica-set acceptance, or production readiness. No local package-manager execution, browser automation, live database exercise or deployment acceptance is claimed.

## Current implementation evidence update — 2026-12-01

- PR [#198](https://github.com/helloinnovators4/ulms/pull/198) makes the grade-assessment status type and MongoDB workflow validator derive from one canonical status list. Exact-head checks and post-merge CI passed all six gates.
- PR [#199](https://github.com/helloinnovators4/ulms/pull/199), merge commit `d148298b76300150da7528b14e39aff31985e091`, serializes draft score writes against assessment submission with MongoDB transactions and a shared parent-assessment write. Exact-head CI runs [46578028185](https://github.com/helloinnovators4/ulms/actions/runs/46578028185), [46578034494](https://github.com/helloinnovators4/ulms/actions/runs/46578034494), and post-merge main CI [46578175019](https://github.com/helloinnovators4/ulms/actions/runs/46578175019) passed all six gates.
- Remaining boundaries: no live replica-set concurrency acceptance; enrollment-registry mutation is not transaction-coupled to assessment submission; audit append remains post-commit rather than atomic with score/submission writes. These are not represented as closed.
- Canonical module accounting remains **32 specified / 0 complete / 7 foundation-only / 25 not started (0%)**.


## Superseding repository verification — Phase 75/76 and governance reconciliation (2026-12-01)

**Latest verified mainline increments:**
- PR [#206](https://github.com/helloinnovators4/ulms/pull/206) merged as `1f6e94bcd5670b60e0c88c379521b6f05edaeb06`. Exact-head CI [46581103902](https://github.com/helloinnovators4/ulms/actions/runs/46581103902) passed frozen install, `docs:check`, lint, typecheck, tests and production build. Draft-score and assessment-submission SUCCESS audit events now participate in the same MongoDB transactions as their business mutations.
- PR [#207](https://github.com/helloinnovators4/ulms/pull/207) merged as `46bd755c3a7e5ce1490e871d4356d41973704c3c`; exact-head CI [46581747564](https://github.com/helloinnovators4/ulms/actions/runs/46581747564) passed all six gates. It reconciles Phase 75 merge status and TOOL-001 closure evidence across core delivery records.
- PR [#208](https://github.com/helloinnovators4/ulms/pull/208) merged as `b02edf31046bbdebb61c5a0adb5d264b37e775cf`; exact-head CI [46581865229](https://github.com/helloinnovators4/ulms/actions/runs/46581865229) passed all six gates. It adds score/submission audit-failure propagation tests; these are mocked service-boundary tests, not live MongoDB rollback proof.
- PR [#209](https://github.com/helloinnovators4/ulms/pull/209) merged as `06159de2b848608a61abde9d4c78bd736bdaf575`; exact-head CI [46582009527](https://github.com/helloinnovators4/ulms/actions/runs/46582009527) passed all six gates. It reconciles module mappings with the canonical source-ID register: DOC-056 Assessment and Examination Management; DOC-057 Grading, Results, and Transcripts.

**Current acceptance boundary:** TOOL-001 is VERIFIED CLOSED: pnpm 9.15.0 lockfile is tracked and CI requires frozen installation. WEB-001, PWA-001, OFFLINE-001 and DEVICE-001 remain open. Live MongoDB replica-set rollback/concurrency/failover, enrollment-lifecycle coordination, production deployment and production readiness remain unverified. The canonical module inventory remains **32 specified / 0 complete / 7 foundation-only / 25 not started (0%)**. No module is promoted to complete by these cross-cutting, test-only or integrity-hardening increments.



## Superseding repository verification — Phases 76–78 (2026-12-01)

The following increments supersede the previous PR #206–#209 snapshot:

- PR [#210](https://github.com/helloinnovators4/ulms/pull/210), merged as `3365be61b269e0661d53afe20d9a8029d1f682b2`, documents Phase 76 audit-failure propagation tests. CI [46582228622](https://github.com/helloinnovators4/ulms/actions/runs/46582228622) passed all six gates.
- PR [#211](https://github.com/helloinnovators4/ulms/pull/211), merged as `a572f91b612f72acdf4a5da5d9f84d8efec9e1fe`, marks pre-lockfile TOOL-001 statements as historical and reconciles current repository audit evidence. CI [46582341028](https://github.com/helloinnovators4/ulms/actions/runs/46582341028) passed all six gates.
- PR [#212](https://github.com/helloinnovators4/ulms/pull/212), merged as `098824056b857752d45898e30aeab07121cd5d5c`, adds real MongoDB 7 single-node replica-set rollback acceptance. CI [46582707862](https://github.com/helloinnovators4/ulms/actions/runs/46582707862) passed the standard verify job and the replica-set integration job.
- PR [#213](https://github.com/helloinnovators4/ulms/pull/213), merged as `f043b8e96d6ce875e6707119dcc9d4e08931a86a`, reconciles Phase 77 evidence across the core delivery documents. CI [46582993635](https://github.com/helloinnovators4/ulms/actions/runs/46582993635) passed both jobs.
- PR [#214](https://github.com/helloinnovators4/ulms/pull/214), merged as `2d0dcf18b02529ef6c8505e203448b3c60c9854d`, adds five concurrent real-service Gradebook score/submission race attempts on the MongoDB replica set. CI [46583249154](https://github.com/helloinnovators4/ulms/actions/runs/46583249154) passed both standard and integration jobs.
- PR [#215](https://github.com/helloinnovators4/ulms/pull/215), merged as `3a57c49d2445c72e4697725ae22d8ce7859c6e78`, reconciles Phase 78 implementation and acceptance evidence across the delivery documents. CI [46583545397](https://github.com/helloinnovators4/ulms/actions/runs/46583545397) passed both jobs.
- PR [#218](https://github.com/helloinnovators4/ulms/pull/218), merged as `1d21ff3db0bf68c64bdfb684146fdcd6b512c090`, upgrades the integration environment to a three-member MongoDB 7 replica set and verifies a tenant score + SUCCESS audit transaction after primary election. Exact-head CI [46698126476](https://github.com/helloinnovators4/ulms/actions/runs/46698126476) passed both standard and integration jobs.
- PR [#220](https://github.com/helloinnovators4/ulms/pull/220), merged as `9728412507c7b4f47b46f8c2daf96a2e400fa8a2`, stabilizes the election acceptance test by directly polling a surviving member after primary stepdown. Exact-head push CI [46700003661](https://github.com/helloinnovators4/ulms/actions/runs/46700003661) and PR CI [46700018561](https://github.com/helloinnovators4/ulms/actions/runs/46700018561) passed both jobs; the three MongoDB integration tests passed.

**Current acceptance boundary:** TOOL-001 remains VERIFIED CLOSED. Real MongoDB transaction rollback and five concurrent Gradebook score/submission races are verified on a single-node replica set; three-node primary election and a successful tenant transaction after election are also verified in CI. An already in-flight transaction retry through primary loss, production-topology/load, enrollment-lifecycle write coordination, WEB-001, PWA-001, OFFLINE-001, DEVICE-001, production deployment and production readiness remain open. Canonical module accounting remains **32 specified / 0 complete / 7 foundation-only / 25 not started (0%)**. These integrity and test increments do not complete DOC-056 or DOC-057.



## Phase 81 implementation under CI — transient transaction retry

The Phase 81 branch adds an integration test using MongoDB's CI-only `failCommand` failpoint to inject one labelled transient write conflict during the transaction-bound audit insert. It asserts a repeated transaction callback, one committed tenant-scoped score, and exactly one SUCCESS audit event. MongoDB test commands are enabled only in the ephemeral three-member CI processes; production runtime settings are unchanged. This narrows the open transaction-recovery gap but does **not** close actual in-flight primary-loss, network-partition, unknown-commit-result, or production-topology acceptance. PR [#222](https://github.com/helloinnovators4/ulms/pull/222) merged as `8c5ed155ebae5840f16546cb3ada86424ae0ab7f`; exact-head push CI [46710694726](https://github.com/helloinnovators4/ulms/actions/runs/46710694726) and PR CI [46710733383](https://github.com/helloinnovators4/ulms/actions/runs/46710733383) passed both jobs. Module counts remain **32 / 0 / 7 / 25 (0%)**.


## Phase 82 implementation under CI — actual primary stepdown during transaction

The Phase 82 branch adds a three-member replica-set integration test that steps down the exact primary after the tenant-scoped score write and before the transaction-bound audit insert. It waits for a surviving member to report a new primary and then exercises the original session's audit insert, asserting callback retry, score persistence, exactly one SUCCESS audit event, and all members healthy. This is a stronger fault injection than Phase 81's labelled transient write conflict, PR [#224](https://github.com/helloinnovators4/ulms/pull/224) merged as `dcfb79e5ac13392a7fd81493938532dfba5544b6`; exact-head PR CI [46715217593](https://github.com/helloinnovators4/ulms/actions/runs/46715217593) passed both standard and three-member integration jobs. This closes the bounded three-member primary-stepdown callback-retry acceptance only; it does not close all primary-loss failure modes. Network partitions, process crashes, unknown commit results and production-like load/topology remain separate open gates. Counts remain **32 / 0 / 7 / 25 (0%)**.


## Phase 83 implementation under CI — unknown commit result

The Phase 83 branch adds a CI-only failCommand test that returns one error-code 2 BadValue response labelled `UnknownTransactionCommitResult` for `commitTransaction`. It verifies commit retry without replaying the transaction callback, then asserts the tenant-scoped score and exactly one matching SUCCESS audit event. This is bounded evidence for the driver's labelled commit-retry path; it does not simulate a lost network acknowledgement after the server has committed. PR [#226](https://github.com/helloinnovators4/ulms/pull/226) merged as `4c5b885f98b0327b72e2b07d0fbd139df7ae1dcc`; exact-head PR CI [46716832449](https://github.com/helloinnovators4/ulms/actions/runs/46716832449) passed both jobs. Production network partitions, process crashes, lost acknowledgements, topology/load and operational readiness remain open. Module counts remain **32 / 0 / 7 / 25 (0%)**.


## Phase 84 implementation under CI — commit connection loss

The Phase 84 branch adds a disposable-CI failCommand test that drops the connection for one commitTransaction command, then verifies the MongoDB driver's commit retry without transaction callback replay and checks exactly-once score + SUCCESS audit persistence. The failpoint closes the connection before command execution; it does not simulate a lost acknowledgement after the server has already committed. PR [#228](https://github.com/helloinnovators4/ulms/pull/228) merged as `351a33a3ffe66b40745363512b0891bceea90b97`; exact-head PR CI [46717753590](https://github.com/helloinnovators4/ulms/actions/runs/46717753590) passed both jobs. Post-commit response loss, arbitrary partitions, process crashes, topology/load and production operations remain open. Counts remain **32 / 0 / 7 / 25 (0%)**.


## Phase 85 implementation under CI — post-commit acknowledgement loss

A test-only loopback TCP proxy now forwards MongoDB wire-protocol frames and drops the server response matching the first `commitTransaction` request only after the backend has produced that response. The transaction then reconnects and retries commit; the test asserts a single callback execution, persisted tenant-scoped score, and exactly one SUCCESS audit event. This directly addresses the remaining lost-acknowledgement gap left by Phases 83 and 84, PR [#230](https://github.com/helloinnovators4/ulms/pull/230) merged as `66d719f15f7bd43b37bb08596be4ff488aa90193`; exact-head PR CI [46719352388](https://github.com/helloinnovators4/ulms/actions/runs/46719352388) and push CI [46719336200](https://github.com/helloinnovators4/ulms/actions/runs/46719336200) passed both jobs. It does not prove resilience to arbitrary network partitions, process crashes, sustained load or production topology. Counts remain **32 / 0 / 7 / 25 (0%)**.


## Phase 86 implementation and remaining enrollment lifecycle blocker (2026-12-01)

PR [#232](https://github.com/helloinnovators4/ulms/pull/232) merged as `2514d104bcddb2a7a4dabc42e8c732def120bbeb`. Exact-head PR CI [46721449999](https://github.com/helloinnovators4/ulms/actions/runs/46721449999) and push CI [46721435644](https://github.com/helloinnovators4/ulms/actions/runs/46721435644) passed both `verify` and `mongo-replica-set`. The institutional-resource lookup and bounded enrollment roster query accept optional ClientSession arguments; Gradebook score eligibility and assessment submission now use their enclosing transaction sessions. This makes those reads transaction-snapshot-aware and preserves the tenant-scoped active-resource filters and bounded roster limit.

**Still open:** no complete authoritative enrollment lifecycle write service/shared serialization protocol has been verified for withdrawal, transfer, suspension or archive against Gradebook operations. A session-aware read does not prevent a lifecycle writer that does not participate in the same serialization protocol from racing. Implement the lifecycle service and shared coordination protocol, then add replica-set race tests for both winning orders. DOC-056 and DOC-057 remain FOUNDATION ONLY. Production-like topology/load, production operations, WEB-001, PWA-001, OFFLINE-001, DEVICE-001 and institutional acceptance remain open. Module accounting remains **32 specified / 0 complete / 7 foundation-only / 25 not started (0%)**.


## Superseding repository verification — 2026-12-10 (PRs #235–#240)

Canonical main is now `8fc1a07d7ee537d02297cb6fc1169467c4ef3b71`. The recursive Git tree is complete (not truncated). The current main commit has five completed successful checks: ULMS `verify`, three-member `mongo-replica-set`, CodeQL JavaScript/TypeScript analysis, high-severity pnpm lockfile vulnerability audit, and repository-governance document verification. PR #235 (Phase 88), #236 (Phase 89), #237 (repository comparison/reconciliation), #238 (Node.js 20.19.0 CI baseline), #239 (security/governance workflows), and #240 (security/dependency status record) are merged. Exact merge commits and evidence are recorded in the README and [Recovered Repository Comparison and Consolidation Audit](ULMS-Recovered-Repository-Comparison-and-Consolidation-Audit.md).

The workflow security controls are repository automation only. GitHub rulesets API returned an empty list. The connected integration received HTTP 403 reading branch protection, so required-status-check enforcement, review requirements and bypass policy remain UNVERIFIED. The GitHub dependency-review API also returned HTTP 403; the repository uses a passing pnpm registry lockfile audit as a separate dependency-vulnerability signal, not as proof that GitHub dependency graph review is enabled.

**Still open:** enrollment lifecycle write service/shared serialization and three-member race tests; complete identity-provider/MFA/session lifecycle acceptance; runtime MongoDB role provisioning and live audit privilege verification; production topology/load, backups/restore, monitoring, incident response, deployment and disaster recovery; full responsive/accessibility/browser acceptance; PWA browser/HTTPS acceptance; authenticated offline synchronization; Device SDK/Local Bridge; full MAC/MAD operations; all remaining academic and institutional domains. Canonical module accounting remains **32 specified / 0 complete / 7 foundation-only / 25 not started (0%)**. The develop repository's 91-module catalogue remains a separate inventory pending semantic reconciliation, not the canonical count.

## Security audit continuation — Phases 91–92 (2026-12-10)

PR #244 merged as `4d8910ea86a15bc773abee7970416707489149f9` and makes the verified `TenantRequestContext` membership snapshot runtime-private with ECMAScript `#verified`. Tests demonstrate that an ordinary forged `verified` property cannot alter trusted context accessors.

PR #245 merged as `a0b2a6f811df7336d02419ce13f81d37d3e9df61` and makes `MongoDatabaseService` native client/database handles runtime-private, removes public getters and rejects test injection unless `NODE_ENV=test`. Tests cover runtime non-exposure and production-mode setter rejection.

Both exact-head PRs passed ULMS verification, the three-member MongoDB replica-set integration job, CodeQL, dependency audit and governance. Current main commit `a0b2a6f811df7336d02419ce13f81d37d3e9df61` passed all five checks.

**Residual risks and acceptance gates:** inventory every direct `MongoClient` construction and raw `Collection` access; verify the repository factory is the only permitted tenant-scoped entry point; test tenant context propagation and cross-tenant denial across request handlers, background workers, queues, scheduled jobs, caches, object storage, search, exports and analytics; verify actual runtime/migration MongoDB roles against a production-like deployment; complete OIDC/JWKS rotation, MFA, revocation and session lifecycle tests; and complete production topology, backups/restore, monitoring, incident response, deployment and disaster recovery acceptance. The encapsulation changes reduce exposed object capabilities but do not alone prove end-to-end tenant isolation or production readiness.

Canonical module accounting remains **32 specified / 0 complete / 7 foundation-only / 25 not started (0%)**. The develop repository's 91-module catalogue remains a separate inventory pending semantic reconciliation.

## MongoDB construction and migration entrypoint hardening — Phases 93–94

**Phase 93 — merged:** PR [#247](https://github.com/helloinnovators4/ulms/pull/247), merge `afac80a4bb10c162f199f9768526300deeb6ceea`, adds a production-source test that limits direct `MongoClient` construction to the runtime persistence service, the migration CLI and the audit-privilege verifier. Exact-head CI, three-member replica-set integration, CodeQL, dependency audit and governance passed. The main-branch workflows triggered by this merge were still running at the latest check.

**Phase 94 — implementation added; checks pending:** a source regression test restricts production references to `runSchemaMigrations` to the migration CLI and runner definition, preventing alternate production entrypoints from bypassing the singleton migration lock. The approved operational policy remains documented in [MongoDB Schema Migration Operations Policy](ULMS-MongoDB-Schema-Migration-Operations-Policy.md).

**Residual acceptance:** static source guards do not prove runtime least privilege, detect all dynamic/indirect access, or prove tenant isolation. Continue inventorying raw `Db` and `Collection` usage; verify actual runtime/migration MongoDB principals and role grants in the deployment environment; test concurrent migration exclusion, failover and abandoned-lock recovery; and run cross-tenant negative tests across all request and asynchronous execution paths. Production deployment, backup/restore, monitoring, incident response and disaster recovery remain open. Module accounting remains **32 specified / 0 complete / 7 foundation-only / 25 not started (0%)**.
