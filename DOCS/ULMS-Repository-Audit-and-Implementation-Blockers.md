# ULMS Repository Audit and Implementation Blockers

**Audit date:** 2026-11-28  
**Repository:** `helloinnovators4/ulms`  
**Baseline inventory:** default branch `main` at commit `f398fee63dcfe92cf5ad84ea067367d11aee9f0b` (historical snapshot)  
**Follow-up implementation branches:** `implementation/tenant-safe-mongodb-foundation-2026-11-28`, `implementation/oidc-auth-tenant-membership-2026-11-28`, `implementation/deny-by-default-authorization-2026-11-28`, `implementation/trusted-request-tenant-context-2026-11-28`, `implementation/tenant-membership-schema-migrations-2026-11-28`, `implementation/append-only-audit-evidence-2026-11-28`, `implementation/security-event-instrumentation-2026-11-28`, and `implementation/platform-authentication-audit-2026-11-28`.  
**Scope:** Tracked repository inventory, source/configuration review, numbered requirements documents, implementation-vs-requirement gap analysis, and follow-up security/data-access implementation.  
**Baseline verification:** Initial implementation audit run [46183053713](https://github.com/helloinnovators4/ulms/actions/runs/46183053713) passed install, docs:check, lint, typecheck, tests, and build. Subsequent phase-specific verification is recorded in each implementation update below. No live database, issuer, deployment, or production environment was available for verification.

## Executive result

The repository is a starter workspace plus requirements and architecture documentation. It is **not** a complete University Learning Management System and must not be deployed as one. The existing requirements baseline names 69 original requirements, while DOC-073 through DOC-122 provide 50 detailed requirement documents. The implementation currently contains a small React shell and a NestJS API foundation. Follow-up branches add MongoDB connection lifecycle management, restricted tenant-scoped collection operations, database-aware readiness, configurable OIDC JWT verification, a bearer authentication guard, and active tenant membership checks. These are security/data-access primitives, not a complete identity or authorization system. Full login/session/MFA/revocation lifecycle, RBAC/ABAC, resource-level authorization, domain schemas and workflows, integrations, MAC/MAD, AI, offline, and production operations remain unimplemented.

## Inventory and review coverage

The initial recursive Git tree snapshot reported **86 tracked files**: 55 documentation files (DOC-073 through DOC-122 plus the documentation index and four baseline/audit documents) and 31 application/configuration/workspace files. This is a historical baseline count, not a current post-remediation inventory. The 50 numbered documents were individually inspected. The root/workspace manifests, CI workflow, API and web source/configuration, tenant/authentication guards, tenant-scoped data-access code and tests, and repository README were inspected. This is a repository-source audit, not a live runtime or deployed-environment audit.

## Confirmed fixes made during this pass

- Replaced the web package's placeholder test command with Vitest and added a React render test for the existing shell.
- Extracted the shell into `apps/web/src/App.tsx` so it can be tested without bootstrapping the browser entry point.
- Updated CI to run workspace lint, typecheck, all workspace tests, and builds.
- Replaced the workspace lint alias with an ESLint command and added a flat configuration for TypeScript, browser, Node, and test globals.
- Declared Jest types explicitly for API test compilation.
- Corrected the audit inventory arithmetic (86 total = 55 documentation + 31 application/configuration/workspace files).
- Added a restricted MongoDB tenant-scoped collection boundary and later removed the superseded standalone tenant-filter helper to avoid duplicate security abstractions.
- Added configurable OIDC JWT verification, a bearer authentication guard, active tenant membership lookup, duplicate-membership denial, and tests; the provider remains unselected/unconfigured.
- Used the GitHub Actions typecheck failure to find and fix a missing request type annotation in the tenant guard test.
- Added explicit API bootstrap rejection handling: startup failures now emit a diagnostic and set a nonzero process exit code.

The workflow for `f398fee63dcfe92cf5ad84ea067367d11aee9f0b` passed install, lint, typecheck, tests, and build. The audit refresh at `d18142c40290e15232fe2bb22ac6537a45979eee` passed CI in [workflow run 46160997485](https://github.com/helloinnovators4/ulms/actions/runs/46160997485). A later startup-error-handling fix at `363b7bc9b56c72e4ca4b5d2e075aca9079403305` passed install, lint, typecheck, tests, and build in [workflow run 46160890437](https://github.com/helloinnovators4/ulms/actions/runs/46160890437).

## Findings

### P0 — Product is not implemented

The React UI is a single foundation screen. The API exposes liveness/readiness health endpoints and contains security/data-access foundations, not a complete application. The implementation branches include the MongoDB driver and connection lifecycle, a restricted tenant-scoped collection wrapper, configurable OIDC JWT verification, bearer authentication, active membership verification, deny-by-default authorization, trusted request-scoped tenant context, and a versioned tenant-membership schema migration with strict validation and tenant-local indexes. Domain-wide schema/index/migration governance beyond membership, transaction/outbox support, provider configuration and live issuer integration, login/session/revocation/MFA lifecycle, institution-approved RBAC/ABAC policies, complete audit coverage and privileged/platform audit, academic domain services, and tenant business API routes remain absent.

**Disposition:** Do not expose tenant data routes or describe the system as functional, secure, complete, or production-ready.

### P0 — Tenant isolation is not enforced end-to-end

Follow-on branches add provider-neutral OIDC JWT verification using issuer/audience/JWKS configuration, bearer authentication, and a tenant-context guard that treats `X-Tenant-ID` only as a requested scope. The guard verifies active membership for the authenticated subject. Phase 04 binds ordinary tenant repository construction to a trusted request-scoped context; Phase 05 adds strict membership schema validation and tenant-local unique indexes. The superseded HS256-only guard and standalone tenant-filter helper were removed to avoid competing security paths. Guards remain registered but are not applied globally or to tenant routes. Institutional policy grants, live provider integration, resource loading, and end-to-end tenant isolation remain incomplete. Do not expose tenant data routes until provider integration, reviewed policies, request-scope integration, and cross-tenant tests are complete.

**Disposition:** Keep tenant data endpoints absent until a real OIDC provider is configured and integration-tested, trusted request-scoped context is propagated into all repositories, and deny-by-default RBAC/ABAC is enforced. Add negative tests for every operation, aggregation/join, worker, export, and administrative path before domain routes are enabled.

### P1 — CI and dependency reproducibility remain incomplete

The workflow runs install with `--no-frozen-lockfile`, and no `pnpm-lock.yaml` is tracked. Dependency resolution is therefore not reproducible from a committed lockfile. CI also lacks dependency/security scanning, accessibility checks, integration/contract tests, and release/deployment gates. The workflow passed on `363b7bc9b56c72e4ca4b5d2e075aca9079403305`, and the audit-refresh commit `d18142c40290e15232fe2bb22ac6537a45979eee` also passed CI. CI still uses `--no-frozen-lockfile` because no lockfile is committed, so dependency resolution is not yet reproducible.

**Disposition:** Generate and commit a lockfile from a runnable pnpm environment, then require frozen installs and verify CI. Add security checks and domain-level test suites before release.

### P1 — Explicit stack and product requirements are missing

- Tailwind CSS and a shared design-token/component system are absent.
- PWA manifest, service worker, IndexedDB, offline sync, and device bridge are absent.
- An explicit versioned migration runner, strict `tenant_memberships` schema validation, and tenant-local membership uniqueness/lookup indexes are implemented. Domain-wide schemas, migrations, controlled indexes, MongoDB replica-set transactions, and transactional outbox remain absent.
- REST/OpenAPI contracts, WebSockets, durable workers/events, and provider adapters are absent.
- MAC (Master Admin Console), MAD (Master Admin Dashboard), Cloud & Hosting OS, AI Gateway, governed agents, marketplace, partner/developer platforms, and SDKs are not implemented.
- Production hosting, object storage, monitoring, backups, restore/DR, and operational runbooks are not configured.

### P1 — Verification depth is insufficient

The repository has unit tests for health/configuration, authentication, membership, authorization, trusted context, and the tenant-membership migration plan, plus one frontend shell render test. There are no verified live MongoDB migration, replica-set, contract, end-to-end, tenant-isolation, accessibility, performance, recovery, or security integration tests. The API has separate liveness and MongoDB readiness endpoints; readiness pings the configured database.

### P2 — Architecture and delivery decisions remain open

The requirements documents correctly leave important choices unresolved, including identity provider, tenant storage model, event transport, queue, object storage, search/analytics, hosting topology, supported locales, data residency, retention, and RPO/RTO. Institution-specific academic rules, jurisdictional obligations, scale, and budget are also not established. These must be decided explicitly rather than guessed.

## Required implementation order

1. Establish a reproducible toolchain: generate/commit pnpm lockfile, run lint/typecheck/tests/build, and repair all resulting failures.
2. Implement authentication/session management and verified tenant membership; add deny-by-default RBAC/ABAC.
3. Extend the Phase 05 versioned migration/index governance beyond `tenant_memberships`; implement tenant-owned repositories and live isolation/migration tests for every operation type.
4. Extend Phase 07's guard instrumentation to platform/OIDC events and future domain mutations; add privilege-separated database roles, immutable external evidence, retention/legal hold, and security/operational telemetry.
5. Deliver a vertical slice: institution structure → term → course offering → enrollment → learner/instructor course experience.
6. Add assessment, grading, communications, integrations, offline/device, MAC/MAD, AI/agents, marketplace, and hosting platform only behind their documented controls and acceptance gates.
7. Verify deployment, backups/restores, recovery, performance, accessibility, security, and operational ownership before production.

## Audit limitations

The GitHub connection allowed repository inventory, file reads/commits, and GitHub Actions status/log inspection, but not a local checkout or shell execution. GitHub Actions ran dependency installation, lint, typecheck, tests, and build successfully for commits `363b7bc9b56c72e4ca4b5d2e075aca9079403305` and `d18142c40290e15232fe2bb22ac6537a45979eee`. No vulnerability scan, database exercise, browser test, or deployed-infrastructure verification was performed. Findings above distinguish source-observed absence from unexecuted behavior; no claim is made that all runtime defects have been discovered or fixed.

## Phase 06 implementation update — tenant audit evidence foundation

Branch `implementation/append-only-audit-evidence-2026-11-28` adds a tenant-scoped audit event contract and `AuditEventService`, sourcing actor/tenant/membership only from the verified request context and generating event IDs/timestamps server-side. MongoDB persistence exposes only an `insertOne` path after checking attribution against trusted context. Migration `202611280002` creates a strict `tenant_audit_events` collection and indexes; SHA-256 digests detect event-field changes when verified. Unit tests cover attribution, validation, digest tampering, schema migration, and legacy preflight.

This is a foundation only. SHA-256 is unkeyed and does not protect against an administrator who can rewrite both record and digest. Application append-only code does not replace collection-level database privileges; runtime update/remove access must be denied and verified separately. Existing routes and domain mutations are not automatically instrumented. Platform/MAC/MAD events, audit reads/exports/access logging, retention/legal hold, reason taxonomy, SIEM, external WORM storage, HMAC/hash chain, and transaction/outbox coupling remain outstanding. No live MongoDB privilege or tamper test has been run. GitHub Actions [run 46185958331](https://github.com/helloinnovators4/ulms/actions/runs/46185958331) passed install, docs:check, lint, typecheck, tests, and build on commit `71e09f92ab1ee5967fb47516eea208d2ed5526d8`.

## Acceptance status

**Overall: NOT COMPLETE / NOT PRODUCTION READY.** The work completed in this pass improves testability and CI configuration, but does not close the product, security, persistence, or operational blockers listed above.


## Implementation update — tenant-safe MongoDB foundation

The implementation branch `implementation/tenant-safe-mongodb-foundation-2026-11-28` adds the native MongoDB driver, NestJS-managed connection lifecycle, production startup failure when `MONGODB_URI` is absent, safe database-name validation, shutdown cleanup, and a database-aware readiness endpoint separate from liveness. It adds a restricted tenant-scoped collection wrapper for `find`, `findOne`, `countDocuments`, `insertOne`, `updateOne`, and `deleteOne`; the raw MongoDB handle is private. Tenant predicates are composed with caller filters using `$and`; inserts stamp the verified tenant; update operations cannot replace or mutate tenant ownership. Aggregation, bulk writes, and unscoped operations are deliberately not exposed through this wrapper.

Unit tests cover tenant filter composition, conflicting client tenant filters, insert stamping, tenant mutation attempts, replacement updates, unavailable database behavior, and liveness/readiness semantics. These are code-level controls only. Subsequent phases add OIDC verification, active membership checks, deny-by-default authorization, trusted tenant context, and the first versioned tenant-membership schema/index migration. Production database provisioning, domain-wide migrations/index governance, approved policy grants, transactions/outbox, and end-to-end tenant isolation remain outstanding. Therefore, no tenant data route is enabled and no claim of complete tenant isolation or production readiness is made. CI passed on implementation commit `56d44c6cef1f8fbfb1f5f1a148b3071471cdef49` in [workflow run 46176316155](https://github.com/helloinnovators4/ulms/actions/runs/46176316155): install, docs:check, lint, typecheck, tests, and build.


## Implementation update — OIDC identity and tenant membership boundary

The follow-on implementation branch adds provider-neutral JWT verification configured by `OIDC_ISSUER`, `OIDC_AUDIENCE`, and `OIDC_JWKS_URI`. It permits RS256/ES256 only, validates issuer/audience/expiry/subject, uses JWKS caching/rate limiting/timeout, and requires HTTPS outside localhost development. A bearer guard clears pre-existing request identity and populates it only after successful verification. Tenant selection is requested through `X-Tenant-ID`; access is granted only after a tenant-scoped active membership lookup verifies status, role-ID structure, and optional validity dates.

The identity provider is not selected or provisioned. The guards are registered but are not globally applied and no tenant routes are enabled. RBAC/ABAC, resource-level authorization, login/session/revocation/MFA flows, domain-wide schema/index/migration governance beyond the tenant-membership collection, and live issuer/database integration tests remain outstanding. A membership role ID is context, not an authorization grant. CI passed on implementation commit `96ca535e6dbd871c18a810a046ad1632e739e7f6` in [workflow run 46177603189](https://github.com/helloinnovators4/ulms/actions/runs/46177603189): install, docs:check, lint, typecheck, tests, and build.


## Historical initial implementation acceptance snapshot — 2026-11-28

- **Documentation reconciliation:** PR #1 — canonical/supplemental ID and 733-row source traceability reconciliation; CI run 46175321373 passed.
- **MongoDB foundation:** PR #2 — MongoDB lifecycle, restricted tenant-scoped collection operations, liveness/readiness; CI run 46176316155 passed.
- **OIDC/membership boundary:** PR #3 — configurable asymmetric JWT/JWKS verification, tenant membership checks, removal of superseded HS256 and tenant-filter helpers; CI run 46177603189 passed.
- At this historical snapshot, the first three pull requests were open and unmerged. PR #2 depended on PR #1; PR #3 depended on PR #2.
- **Tenant-facing routes remain disabled.** OIDC provider selection/configuration, RBAC/ABAC, trusted request-context repository construction, real issuer/database integration tests, and full cross-tenant security testing are required before enabling them.
- **No production-readiness claim.** No live database, external identity provider, infrastructure deployment, security penetration test, backup/restore exercise, or disaster-recovery test has been performed.


## Implementation update — deny-by-default authorization foundation

The follow-on branch `implementation/deny-by-default-authorization-2026-11-28` adds a provider-neutral authorization policy contract, default-empty policy source, deny-by-default evaluator, deny-overrides semantics, role intersection, ABAC attribute predicates, and an opt-in resource-level NestJS guard. The guard requires a verified subject, active membership context, a server-supplied resource descriptor, and exact tenant agreement. No institutional role or permission grants are invented or seeded. The guard is registered but not global and no tenant routes are enabled. CI passed in [run 46183053713](https://github.com/helloinnovators4/ulms/actions/runs/46183053713); unit tests do not replace live provider/database and route-level integration tests.

Trusted request-scoped tenant context propagation and replacing string-based tenant repository construction remain outstanding. The default policy source grants nothing; a reviewed institutional policy catalogue and governed persistent policy provider are required before protected business operations can be enabled.


### Phase 03 verification evidence

GitHub Actions run [46183053713](https://github.com/helloinnovators4/ulms/actions/runs/46183053713) passed all workflow steps on implementation commit `883769ea95ed5587040ee63c05583fb70536899c`: dependency installation, documentation integrity, lint, typecheck, tests, and build. This verifies the repository checks only; no live policy store, identity provider, database, tenant routes, or production environment was exercised.


## Implementation update — Phase 04 trusted request-scoped tenant context

Branch: `implementation/trusted-request-tenant-context-2026-11-28` (dependent on Phase 03 / PR #4).

- Added request-scoped `TenantRequestContext` containing verified actor, tenant, membership, and immutable role IDs.
- Tenant membership guard clears stale context and establishes it only after successful membership verification.
- `MongoDatabaseService.tenantCollection` now accepts the context object and refuses access before establishment; arbitrary tenant-ID strings are no longer accepted.
- Replaced generic repository use for membership selection with a dedicated read-only query requiring actor, requested tenant, and ACTIVE status and limiting results to two.
- Authorization guard verifies request snapshots against the same context and resource tenant.
- Updated API security guide and implementation records; added context lifecycle and guard tests.
- No tenant-owned routes are enabled. Policy source remains empty and deny-by-default. No institution-specific roles or MAC/MAD privileges are invented.

GitHub Actions run [46183762731](https://github.com/helloinnovators4/ulms/actions/runs/46183762731) passed install, docs:check, lint, typecheck, tests, and build on commit `74d54b3197c21b4013eda8c982d8ede347044d50`. Live OIDC, MongoDB replica-set, concurrent request-scope, route-ordering, and cross-tenant integration tests remain outstanding.


## Implementation update — Phase 05 tenant-membership schema and migrations

Branch: `implementation/tenant-membership-schema-migrations-2026-11-28` (dependent on Phase 04 / PR #5).

- Added shared MongoDB database-name validation for application and migration processes.
- Added explicit `pnpm db:migrate` command; schema changes are not run implicitly during API startup.
- Added migration history with a unique version key and migration `202611280001`.
- Added strict JSON Schema validation for tenant membership records and preflight checks for malformed legacy records.
- Added preflight detection for duplicate active memberships per tenant/actor and duplicate membership IDs within a tenant; no records are automatically deleted, merged, or rewritten.
- Added tenant/actor/status lookup index, unique tenant/membership index, and unique partial active-membership index.
- Added unit tests for migration creation, legacy preflight, duplicate detection, index configuration, migration history/idempotency, and database-name validation.
- Updated README, documentation index, Phases 01/02/04, and architecture/threat-model descriptions to distinguish membership-specific migration coverage from still-missing domain-wide governance.

GitHub Actions [run 46184646853](https://github.com/helloinnovators4/ulms/actions/runs/46184646853) passed install, docs:check, lint, typecheck, tests, and build on commit `9eb3425c8383905e7eb5c82df15b93fb3b7191b8`. No live MongoDB server, replica-set index build, migration concurrency, backup/restore, or production rollout has been exercised. The migration is not yet run against any institution's database. No tenant business routes are enabled.


## Phase 07 implementation update — tenant security-event instrumentation

Branch `implementation/security-event-instrumentation-2026-11-28` instruments successful tenant membership selection and authorization allow/deny/context-mismatch/missing-requirement decisions. Each event is appended synchronously through the trusted-context audit service. If evidence persistence fails, tenant context is cleared or authorization is not granted; the guard returns service unavailable rather than silently dropping the event. Tests cover authorization allow/deny evidence, missing policy metadata, membership selection, context mismatch, and fail-closed persistence behavior. GitHub Actions [run 46186664275](https://github.com/helloinnovators4/ulms/actions/runs/46186664275) passed install, docs:check, lint, typecheck, tests, and build on commit `088104782ea21ea8bc6a42d7d08156878bd81d96`.

Coverage remains deliberately bounded. OIDC authentication and failed membership selection occur before trusted tenant context exists and are not written into the tenant-scoped collection. No tenant business routes are enabled, so domain mutation events are not yet covered. MAC/MAD and platform administration, exports, integrations, audit reads, retention/legal hold, external immutable evidence, database privilege separation, and transactional outbox coupling remain outstanding. This is partial CL-008 / SUPP-DOC-095 evidence, not a complete audit programme.


## Phase 08 implementation update — platform authentication audit context

Branch `implementation/platform-authentication-audit-2026-11-28` adds a platform-scoped `platform_audit_events` collection, separate from tenant audit records, with migration `202611280003`, strict schema validation, legacy-data preflight, duplicate event-ID detection, and unique/time/actor indexes. The OIDC guard records successful authentication only after JWT verification, attributing the event to the verified subject. Missing/malformed bearer headers and invalid/expired tokens produce failure events without attributing an unverified actor. Raw bearer tokens, authorization headers, JWT claims, request bodies, and arbitrary metadata are not persisted.

The request identity is attached only after successful-authentication evidence is persisted. Failure to persist success or failure evidence returns service unavailable and prevents the guard from continuing. Recognized JWKS availability/rate-limit/timeout failures are distinguished from invalid credentials and propagate as service-unavailable errors. The platform audit service is registered in the API module and migration runner; migration remains explicit.

The event digest is unkeyed SHA-256, not a signature or administrator-resistant tamper control. Runtime insert-only database privileges, separate migration credentials, platform audit query/read/export controls, retention/legal hold, SIEM/alerting, privileged MAC/MAD event coverage, failed membership-selection evidence, and live database/identity-provider tests remain outstanding. The OIDC guard is opt-in and no protected tenant routes are enabled. This is partial CL-003 / CL-008 / SUPP-DOC-095 evidence; no production-readiness claim is made.


## Phase 09 implementation update — failed tenant membership selection audit

Branch `implementation/failed-tenant-selection-audit-2026-11-28` adds platform-scoped failure evidence after OIDC authentication for missing/malformed tenant selectors, unavailable membership, and membership lookup outages. Events attribute only the verified JWT subject and include a bounded reason code and safe request correlation ID. Caller-controlled tenant selector values and tenant identifiers are excluded. Membership denial remains externally generic to prevent tenant enumeration; lookup infrastructure failure returns service unavailable. Failure evidence is synchronously persisted and failure to persist it fails closed.

The platform schema is expanded through new migration `202611280004`; existing migration `202611280003` remains immutable. Tests cover guard behavior, event contract, privacy exclusions, schema evolution, and migration registration. Final CI verification is pending. This does not complete CL-008 or platform/MAC/MAD audit coverage.


## Phase 09 hardening note — request correlation and audit digest boundary

The Phase 09 branch disables client-supplied Fastify request-ID headers and generates correlation IDs server-side. The MongoDB append boundary now verifies canonical platform and tenant audit event digests before insert, in addition to validating event attribution and shape. This prevents an internal caller from inserting a structurally valid event with a stale or fabricated digest through the application persistence API. It does not prevent a database administrator from rewriting both event and unkeyed digest; database privilege separation and external immutable evidence remain outstanding.


## Configuration contract reconciliation — 2026-11-28

The repository audit found that `.env.example` still documented a superseded HS256 `AUTH_JWT_SECRET` contract even though the active OIDC verifier accepts RS256/ES256 and requires `OIDC_ISSUER`, `OIDC_AUDIENCE`, and `OIDC_JWKS_URI`. The template and API runtime configuration guide have been corrected to the active OIDC and MongoDB configuration contract. The obsolete HS256 variable has been removed. The API remains opt-in for OIDC routes; no institution provider has been selected or integration-tested.

The audit also identified that MongoDB driver connection errors could be attached as causes and then printed by startup/migration error handlers. Connection failures are now rethrown with generic messages without preserving driver diagnostics that may contain URI details. A regression test checks that URI credentials do not appear in the API startup error.

The Phase 09 platform audit extension is recorded above and in the Phase 09 implementation document. CI is still the verification authority for the latest head; no live database or production privilege test is claimed.


## Separate migration identity implementation — Phase 10

The migration CLI now requires `MONGODB_MIGRATION_URI` and no longer reuses the API runtime `MONGODB_URI`. The runtime and migration connection identities are explicitly documented separately in `.env.example`, the API runtime guide, and the repository README. This is a code/configuration separation control, not database privilege enforcement. The deployment must still provision distinct MongoDB principals and prove that runtime credentials cannot update/remove audit evidence; no live role verification is claimed. CL-026 tracks this remaining work.


## Request-scope isolation verification — Phase 11

The prior audit identified that unit tests alone did not prove NestJS request-scoped context isolation under concurrent HTTP requests. Phase 11 adds a Fastify/Nest HTTP-level concurrency test with deliberately interleaved requests and distinct actor/tenant/membership/role values, using the actual request-scoped context and tenant guard. The test uses test identity and mocked dependencies; it does not substitute for live OIDC/MongoDB, multi-process, production load, or full tenant-route tests. CL-027 tracks the remaining integration evidence.
