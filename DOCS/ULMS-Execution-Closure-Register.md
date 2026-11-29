# ULMS Execution Closure Register

**Status:** Active closure backlog; not a declaration of completion  
**Authority:** DOC-001–DOC-122 consolidated pack, Master Documentation Audit, Repository Audit and Implementation Blockers, and Audit Closure and Delivery Plan.  
**Rule:** Work is complete only when its acceptance evidence is linked here. A document existing is not proof that its capability is implemented.

## Status vocabulary

- **OPEN** — work has not been demonstrated complete.
- **DECISION REQUIRED** — authorized product/architecture owner must decide; do not guess.
- **BLOCKED** — cannot safely proceed until the listed dependency is resolved.
- **IN PROGRESS** — active implementation with evidence to be added.
- **VERIFIED** — acceptance criteria passed and evidence linked.

No item is marked VERIFIED in this initial register because this file records the starting closure state.

## Work packages

| ID | Priority | Work package | Required output / acceptance evidence | Dependencies | Initial status |
|---|---|---|---|---|---|
| CL-001 | P0 | Canonical glossary and scope | Approved glossary; measurable definitions for autonomous operation, tenant boundary, platform vs institution authority; all conflicting usages inventoried and corrected | Product/architecture approval | DECISION REQUIRED |
| CL-002 | P0 | Architecture decision register | ADRs for identity provider, tenant isolation/storage model, database, event/queue, object storage, search/analytics, hosting, residency/locales, retention, RPO/RTO; owner, rationale, consequences, revisit trigger per ADR | Authorized decision owners | DECISION REQUIRED |
| CL-003 | P0 | Identity and session architecture | Approved identity/session flows, service identities, MFA/privileged access policy, token issuer/rotation/revocation, account recovery, session lifecycle; threat review | CL-002 | BLOCKED |
| CL-004 | P0 | Tenant and authorization model | Tenant boundary and data classification; platform-vs-institution roles; RBAC/ABAC rules; cross-tenant negative tests; privileged MAC policy and MAD tenant-aware visibility | CL-001, CL-002 | BLOCKED |
| CL-005 | P0 | Data model and migration baseline | Reviewed entity schemas, indexes, constraints, migration strategy, data ownership, retention/deletion, tenant keys and migration tests | CL-002, CL-004 | BLOCKED |
| CL-006 | P0 | API and service contracts | Versioned API specs, error conventions, auth requirements, idempotency, pagination, rate limits, contract tests | CL-003–CL-005 | BLOCKED |
| CL-007 | P0 | Requirement traceability | Requirement → design → code → tests → defects → acceptance evidence → approver mapping; no unowned critical requirement | DOC-001–122 content stabilized | OPEN |
| CL-008 | P0 | Security/privacy control implementation | Threat/control mapping; secrets handling, audit trails, privacy/consent, data access/export/deletion, vulnerability and dependency policy; test evidence | CL-003–CL-006 | BLOCKED |
| CL-009 | P1 | Core academic domain vertical slice | Select and approve first end-to-end academic workflow; schema, API, UI, authorization, audit, tests, and operational behavior shipped together | CL-004–CL-006; product priority | DECISION REQUIRED |
| CL-010 | P1 | MAC platform administration | Platform-only privileged route and UI; tenant provisioning/lifecycle and policy/config operations; approval gates; immutable audit evidence; deny institution-admin access tests | CL-003–CL-008 | BLOCKED |
| CL-011 | P1 | MAD operational dashboard | Service/tenant health, onboarding status, resource and operational metrics, alerting; aggregation and tenant visibility controls; no unauthorized tenant data exposure tests | CL-004, CL-008, telemetry decisions | BLOCKED |
| CL-012 | P1 | Observability and operations | SLOs with numeric targets/windows; logs/metrics/traces; alerts; runbooks; incident response; service ownership; capacity and cost monitoring | CL-002 | DECISION REQUIRED |
| CL-013 | P1 | Backup, recovery, and continuity | Approved RPO/RTO, backup encryption/access, restore rehearsal, failover and recovery evidence, accountable owners | CL-002, CL-005, CL-012 | BLOCKED |
| CL-014 | P1 | CI/CD and release gates | Build/test/security/accessibility gates; migration safety; environment separation; deployment approval; rollback test; release evidence record | CL-007, CL-008, CL-012 | OPEN |
| CL-015 | P1 | Test strategy and quality evidence | Unit, integration, contract, E2E, tenant-isolation, accessibility, security, performance, resilience, migration and restore tests; defect severity/retest rules | CL-004–CL-006, CL-009 | OPEN |
| CL-016 | P1 | Hosting and infrastructure | Approved hosting per workload, network/TLS/domain boundaries, IaC, scaling, provider limits/exit, cost ownership, operational owners | CL-002, CL-012 | DECISION REQUIRED |
| CL-017 | P2 | Integration and extension governance | Provider/extension trust boundaries, scopes, lifecycle, review, versioning, sandboxing, revocation, audit and compatibility evidence | CL-002, CL-008 | OPEN |
| CL-018 | P2 | AI/agent governance | Approved data-use boundaries, provider governance, tool permissions, human approval, evaluation, monitoring, incident handling and disablement controls | CL-008, policy approval | DECISION REQUIRED |
| CL-019 | P2 | Accessibility, localization, and offline safety | Numeric accessibility acceptance, locale/time rules, offline data policy, sync conflict behavior, logout/account-switch cleanup, server validation for official records | CL-001, CL-002, CL-009 | OPEN |
| CL-020 | P2 | Service lifecycle and ownership | Named accountable roles for product, academic, engineering, security, privacy, data, operations and support; review cadence, deprecation/export/archive procedures | Governance approval | DECISION REQUIRED |
| CL-021 | P0 | Source/document consistency sweep | Cross-reference all 122 canonical DOC documents and all 106 supplemental source sections; record every contradiction/ambiguity with source ID, canonical ID (where applicable), disposition, and linked change; rerun after edits | CL-001, CL-002 | OPEN |
| CL-022 | P0 | Acceptance and release decision | Evidence-based go/no-go with approvers, unresolved risks, exceptions, rollback readiness and explicit scope | CL-007, CL-008, CL-013–CL-015, CL-020–CL-021 | BLOCKED |

## Immediate repository baseline

The repository is a starter foundation, not a production ULMS. The following are known implementation gaps and must remain visible until evidenced as complete:

- JWT verification utility exists, but it is not a complete identity provider, token issuer, user/session lookup, revocation system, or end-to-end authentication flow.
- The API has a MongoDB connection foundation and a versioned tenant-membership schema migration with strict validation and tenant-local indexes; it still has no demonstrated production database integration, domain-wide reviewed schemas/migrations/repositories, or complete academic domain workflows.
- MAC/MAD definitions are documented; the actual privileged console, operational dashboard, authorization boundaries, data feeds, and tests are not demonstrated as implemented.
- CI checks are not a substitute for domain, tenant-isolation, security, recovery, accessibility, or end-to-end acceptance evidence.
- No production deployment, infrastructure ownership, service objectives, backup/restore rehearsal, or release approval is asserted by this register.

## Evidence log

Append one entry per verified change. Each entry must include date, CL ID, commit/PR, changed paths, commands/tests and results, review/approval reference, remaining risks, and verifier. Do not convert a status to VERIFIED without evidence.

| Date | CL ID | Commit / PR | Verification evidence | Status change |
|---|---|---|---|---|
| — | — | — | Initial register; no implementation evidence recorded in this file | — |
| 2026-11-29 | CL-029 | PR [#20](https://github.com/helloinnovators4/ulms/pull/20), CI run [46226685511](https://github.com/helloinnovators4/ulms/actions/runs/46226685511) | Isolated strict demo dataset registry; deterministic demo-only institution/student/course/enrolment fixtures; MAC permission/MFA/independent approval gates; audited inventory; enabled/disabled and hidden/unhidden controls; permanent removal only after disabled+hidden; transactional mutation/audit persistence; production fail-closed; migration `202611290006`. | IN PROGRESS; Phase 21 API, Phase 22 fixture catalog, Phase 23 console shell and Phase 24 OIDC web session provider are merged with passing CI. Phase 25 workspace navigation and read-only tenant fixture consumer are merged with passing CI; institutional policy-provider integration, live MongoDB acceptance and operational bootstrap remain outstanding. |
| 2026-11-29 | CL-031 | PR [#22](https://github.com/helloinnovators4/ulms/pull/22), merge commit `00db4ee6fa1c30963eb0bd30fb44fe0854645c5a`, CI run [46230160159](https://github.com/helloinnovators4/ulms/actions/runs/46230160159) | Phase 19 out-of-band bootstrap/rotation readiness design, independent grant manager/approver, bounded grants, safe recovery, negative-path acceptance and production gates. | IN PROGRESS; design foundation merged into stacked feature branch only; no executable bootstrap, grants, routes, live IdP/MongoDB evidence. |
| 2026-11-29 | CL-032 | Phase 20 promotion PR [#24](https://github.com/helloinnovators4/ulms/pull/24), merge commit `6167822d549b3614a6a26c65db4049ff703138c2`; CI run [46232480649](https://github.com/helloinnovators4/ulms/actions/runs/46232480649) | Internal grant inventory service; grant-manager permission and recent MFA; bounded filters, explicit metadata projection, cursor pagination, derived expiry state, success/denial audit, strict migration `202611290008`, migration-runner registration, and automated tests. | IMPLEMENTED FOUNDATION; CI PASSED; no route/UI, live MongoDB/IdP/production acceptance remains open. |
| 2026-11-29 | CL-033 | Phase 22 PR [#28](https://github.com/helloinnovators4/ulms/pull/28), merge commit `586e0fd238cb2015e27934369700d0941f69bbf9`; CI run [46238250249](https://github.com/helloinnovators4/ulms/actions/runs/46238250249) | MAC-authorized and audited standard fixture template endpoint; four deterministic fictional institution/student/course/enrolment records, fresh dataset UUID, MFA and `platform.demo_data.read` gate; no automatic persistence; service/controller tests. | IMPLEMENTED FOUNDATION; CI PASSED; integrated OIDC web session, live IdP/MongoDB and production acceptance remain open. |
| 2026-11-29 | CL-034 | Phase 23 PR [#31](https://github.com/helloinnovators4/ulms/pull/31), merge commit `4432fd0776553ab2a288321458b12e27dc3234d3`; CI run [46238780992](https://github.com/helloinnovators4/ulms/actions/runs/46238780992) | Responsive MAC demo-data console shell; metadata inventory, standard fixture preview, independent approval workflow, approved enable/disable, hide/unhide and remove controls; in-memory bearer token prop, no credential persistence; web tests. | IMPLEMENTED UI FOUNDATION; CI PASSED; Phase 24 later delivers the OIDC session provider. Full navigation/platform administration workflows, live environment and production acceptance remain open. |
| 2026-11-29 | CL-036 | Phase 25 PR [#35](https://github.com/helloinnovators4/ulms/pull/35), merge commit `d00b87f35a15b4a47465ecc3bbb58127c6cd39b1`; CI run [46249691462](https://github.com/helloinnovators4/ulms/actions/runs/46249691462) | MAC/tenant workspace navigation; OIDC bearer token to tenant consumer; OIDC and active-membership guards; strict enabled/visible TEST/SANDBOX demo-registry read; tenant policy action `demo_data.consume`; tenant audit for success/denial/failure; read-only fixture response; no institutional collection writes; API/web tests; docs:check, lint, typecheck, tests and build all passed. | IMPLEMENTED FOUNDATION; broader policy-provider integration and live MongoDB/IdP acceptance remain open. |
| 2026-11-29 | CL-035 | Phase 24 PR [#34](https://github.com/helloinnovators4/ulms/pull/34), merge commit `6ceda318aeb1ae7737913af8a0291e6abffb9611`; CI run [46242258083](https://github.com/helloinnovators4/ulms/actions/runs/46242258083) | Browser OIDC Authorization Code + PKCE public-client session provider; issuer discovery; state/nonce validation; JWKS-backed RS256 ID-token signature and claim checks; memory-only access-token lifecycle; MAC console sign-in/sign-out; negative-path tests; roadmap/module/closure synchronization. | IMPLEMENTED FOUNDATION; CI PASSED; live IdP registration/acceptance, refresh-token lifecycle, upstream logout and complete MAC navigation/workflows remain open. |
| 2026-11-28 | CL-023 / CL-024 | PR [#1](https://github.com/helloinnovators4/ulms/pull/1), verified commit `30dc47ab499d5d5e8d66ac73a7508ffbb7be84c9`; [CI run 46175321373](https://github.com/helloinnovators4/ulms/actions/runs/46175321373) | Reconciled 733 extracted statements and 122 coverage rows to `DOC-001`–`DOC-016` plus `SUPP-DOC-017`–`SUPP-DOC-122`; preserved every legacy trace/source ID; source-level validation confirmed 733 unique reconciled trace IDs, 122 unique coverage rows, exact per-source count equality, and 12 zero-extraction sources assigned manual decomposition. CI passed install, docs:check, lint, typecheck, tests, and build. | Partial evidence only; CL-021 and CL-023 remain IN PROGRESS; CL-024 remains OPEN. CI does not establish semantic completeness, implementation acceptance, or production readiness. |
| 2026-11-28 | CL-005 (partial) | PR [#6](https://github.com/helloinnovators4/ulms/pull/6), commit `9eb3425c8383905e7eb5c82df15b93fb3b7191b8`; [CI run 46184646853](https://github.com/helloinnovators4/ulms/actions/runs/46184646853) passed install, docs:check, lint, typecheck, tests, and build | Adds migration `202611280001`, strict `tenant_memberships` JSON Schema validation, malformed/duplicate legacy-data preflight, tenant-local unique and lookup indexes, explicit migration history/CLI, and unit tests. | CL-005 remains BLOCKED overall. Evidence covers membership schema only; no other domain schemas, live MongoDB migration, replica-set behavior, migration approval/backup/restore, or production data remediation is verified. |
| 2026-11-28 | CL-008 (partial) / SUPP-DOC-095 | PR [#7](https://github.com/helloinnovators4/ulms/pull/7), commit `71e09f92ab1ee5967fb47516eea208d2ed5526d8`; [CI run 46185958331](https://github.com/helloinnovators4/ulms/actions/runs/46185958331) passed install, docs:check, lint, typecheck, tests, and build | Adds verified-context tenant attribution, server-generated audit IDs/timestamps, insert-only application persistence, strict audit schema migration `202611280002`, SHA-256 digest verification, and unit tests for attribution, tampering, schema preflight and migration registration. | CL-008 remains BLOCKED and SUPP-DOC-095 remains OPEN. No automatic high-risk action instrumentation, platform/MAC/MAD audit, DB update/remove privilege enforcement, HMAC/WORM/hash-chain evidence, retention/legal hold, audit access/export logging, or live MongoDB security verification. |

## Completion rule

“NO OMISSION” means every requirement and gap is assigned to a closure item, has an accountable owner, and is either verified with evidence or explicitly dispositioned as deferred/rejected with approval. It does not mean claiming that unimplemented capabilities are complete. This register is an execution control and must be updated as work proceeds.


## Verified repository controls

| Control | Evidence | Result | Scope limit |
|---|---|---|---|
| Documentation register integrity check | [CI run 46168178635](https://github.com/helloinnovators4/ulms/actions/runs/46168178635); `scripts/check-doc-register.mjs`; `pnpm docs:check` | **PASS** | Verifies unique and complete DOC-001–DOC-122 headings in the consolidated master, plus presence and index links for DOC-073–DOC-122. It does not verify requirement-level extraction, implementation, or acceptance. |
| Reconciled source provenance and repository quality gates | [CI run 46175321373](https://github.com/helloinnovators4/ulms/actions/runs/46175321373); `scripts/check-doc-register.mjs`; `pnpm docs:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` | **PASS** | Validates canonical/supplemental source namespaces, 733 unique reconciled statements, 122 coverage rows, per-source count equality, provenance, and manual-decomposition flags; all configured repository gates passed. It does not certify semantic completeness, runtime tenant isolation, domain acceptance, or production readiness. |


## Canonical/supplemental source-integrity work package

| ID | Priority | Work package | Required output / acceptance evidence | Dependencies | Initial status |
|---|---|---|---|---|---|
| CL-023 | P0 | Canonical/supplemental document identifier reconciliation | Maintain the complete 106-row crosswalk for canonical DOC-017–DOC-122 versus supplemental SUPP-DOC-017–SUPP-DOC-122; preserve every supplemental source; keep canonical detailed specifications OPEN until authored or formally dispositioned; synchronize the documentation index, traceability register, and CI checks | CL-001, CL-007, CL-021 | IN PROGRESS |

The 106-row crosswalk in [ULMS Source Identifier Reconciliation](ULMS-Source-ID-Reconciliation.md) is the sole current scope for CL-023. The earlier 50-document scope is retained only as historical context and is not an active work-package definition.


## Requirement extraction and decomposition work package

| ID | Priority | Work package | Required output / acceptance evidence | Dependencies | Initial status |
|---|---|---|---|---|---|
| CL-024 | P0 | Complete source requirement decomposition | Manually review all 122 canonical document entries and all 106 supplemental detailed source sections; resolve the 12 zero-extraction source IDs; validate all 733 captured statements; create atomic requirement IDs, priority, owner, dependencies, testable acceptance criteria, canonical/supplemental mapping, design/code/test/evidence links, and approved dispositions | CL-001, CL-007, CL-021, CL-023 | OPEN |
| CL-025 | P0 | Complete platform and tenant security-event coverage | Define and instrument bounded, privacy-safe evidence for authentication, tenant selection, authorization, platform administration, MAC/MAD actions, policy/configuration changes, support access, audit reads/exports, and security incidents; verify fail-closed behavior, DB privileges, retention, external evidence, and end-to-end coverage | CL-003, CL-004, CL-008, CL-010, CL-011 | IN PROGRESS |
| CL-026 | P0 | Enforce MongoDB runtime/migration privilege separation | Provision distinct least-privilege database principals; prove runtime audit collections permit insert but deny update/remove; restrict migration identity to controlled operations; verify effective privileges, access paths, rotation, and deployment secret separation | CL-005, CL-008, CL-014 | IN PROGRESS |
| CL-027 | P0 | Prove request-scoped tenant-context isolation | Run overlapping HTTP requests through the real Nest/Fastify request-scope lifecycle; prove actor, tenant, membership, and role context cannot cross requests; include negative/error-path and concurrency evidence | CL-004, CL-015 | IN PROGRESS |

The 12 zero-extraction source IDs and the 733-statement baseline are recorded in [Source Extraction Coverage](ULMS-Source-Extraction-Coverage.csv) and [Source Requirement Traceability](ULMS-Source-Requirement-Traceability.csv). Zero extraction is a review gap, not evidence of zero requirements. CL-024 must preserve source IDs and map supplemental requirements to canonical documents without overwriting provenance.


## Phase 05 — tenant-membership schema evidence (partial CL-005)

The Phase 05 implementation branch adds an explicit migration command (`pnpm db:migrate`) and migration `202611280001`. It creates or upgrades `tenant_memberships` with strict JSON Schema validation; checks legacy membership records and duplicate active memberships / tenant-local membership IDs before enforcing indexes; adds the tenant/actor/status lookup index and unique membership indexes; and records successful migration versions in `schema_migrations`.

This is partial evidence for CL-005 only. It does not close the domain-wide data model, migration/index governance, transactions/outbox, tenant references, replica-set tests, migration approval, backup/restore, or production data-remediation requirements. CL-005 remains BLOCKED pending its full dependency set and approved architecture decisions. Repository CI passed in run 46184646853. Live MongoDB verification remains pending.


## Phase 06 — tenant audit evidence (partial CL-008 / SUPP-DOC-095)

Phase 06 branch `implementation/append-only-audit-evidence-2026-11-28` adds:
- Trusted tenant/actor/membership attribution from request-scoped verified context.
- Server-generated event ID and timestamp; bounded action/resource/outcome fields; optional request correlation.
- A single application persistence method that validates attribution and inserts into `tenant_audit_events`; no application update/delete method.
- SHA-256 canonical event digest and verifier; strict schema migration `202611280002`; unique event and tenant/time indexes.
- Unit tests for trusted attribution, input rejection, integrity verification/tamper detection, migration schema and legacy-data preflight.

This is partial evidence only. It does not automatically instrument existing domain/authentication/authorization/admin actions, cover platform/MAC/MAD audit, provide read/export/access auditing, implement retention/legal hold or reason codes, enforce database privilege separation, use keyed/external immutable tamper evidence, or atomically couple domain writes to audit events. SHA-256 is an unkeyed digest, not tamper-proof. CL-008 remains BLOCKED and SUPP-DOC-095 remains OPEN pending complete coverage and approved governance. GitHub Actions run 46185958331 passed install, docs:check, lint, typecheck, tests, and build. Live MongoDB privilege/integration tests remain pending.


## Phase 07 — tenant security-event instrumentation (partial CL-008 / SUPP-DOC-095)

Branch `implementation/security-event-instrumentation-2026-11-28` instruments successful tenant membership selection and tenant-scoped authorization allow/deny/context-mismatch/missing-requirement decisions. Events are synchronously persisted with actor/tenant/membership from trusted context. Persistence failure clears the newly established tenant context or prevents an authorization decision from being granted; it is not silently swallowed. Tests cover membership audit emission, authorization allow/deny evidence, missing metadata, context mismatch, and fail-closed behavior. GitHub Actions [run 46186664275](https://github.com/helloinnovators4/ulms/actions/runs/46186664275) passed install, docs:check, lint, typecheck, tests, and build on commit `088104782ea21ea8bc6a42d7d08156878bd81d96`.

This does not cover OIDC authentication or failed membership selection because those occur before tenant context exists; those require a separate platform audit context. No tenant business routes are enabled, so academic/domain mutations remain unaudited. MAC/MAD, privileged platform operations, audit reads/exports, retention/legal hold, SIEM, DB privilege separation, external immutable evidence, and transactional outbox coupling remain outstanding. CL-008 remains BLOCKED and SUPP-DOC-095 remains OPEN.


## Phase 08 — platform authentication audit context (partial CL-003 / CL-008 / SUPP-DOC-095)

Branch `implementation/platform-authentication-audit-2026-11-28` introduces a separate `platform_audit_events` collection and explicit migration `202611280003`. The OIDC guard records successful authentication after verification using the verified JWT subject; missing/malformed credentials and invalid/expired tokens are recorded without attributing an unverified actor. Raw tokens, authorization headers, JWT claims, request bodies, and arbitrary metadata are excluded. The request identity is attached only after successful event persistence. Audit persistence failure fails closed with service unavailable. Recognized JWKS availability/rate-limit/timeout errors are distinguished from invalid credentials.

The phase adds migration preflight, strict schema/indexes, migration registration, service/guard/migration tests, and documentation. GitHub Actions [run 46188437898](https://github.com/helloinnovators4/ulms/actions/runs/46188437898) passed install, docs:check, lint, typecheck, tests, and build on implementation commit `e65c00ffeaa279e8052ea5570fb46f8df2b4b26f`. The canonical unkeyed SHA-256 digest has a separate verifier and tamper-detection tests; it is not administrator-resistant. No live OIDC/MongoDB or effective database privilege tests have been run. Runtime update/remove denial, migration/runtime credential separation, platform audit access/read/export, retention/legal hold, SIEM/alerting, failed tenant membership-selection evidence, MAC/MAD privileged-action coverage, and production operations remain outstanding. CL-003 and CL-008 remain BLOCKED; SUPP-DOC-095 remains OPEN.


## Phase 09 — failed tenant membership selection evidence (partial CL-008 / CL-025)

The reconciled implementation uses migration `202611290001`, preserving Phase 08 migration `202611280003` unchanged. It writes failed membership selection to the platform audit collection because trusted tenant context does not yet exist. Reason codes distinguish invalid requests, no active membership, ambiguous/invalid membership records, and lookup outages. Actor attribution is included only after successful OIDC verification; the caller-supplied tenant selector and raw request data are excluded. Evidence writes are synchronous and fail closed. The selection lookup remains constrained to verified actor, requested tenant, ACTIVE status, and at most two candidates.

PR #13's source branch reports passing CI on its latest head [run 46191545953](https://github.com/helloinnovators4/ulms/actions/runs/46191545953), commit `6ecdc65df7490f4fa6bc9ab748a8a24bea8636ab`. The combined Phase 09/10/11/12 branch requires its own CI run. Review and live MongoDB/OIDC evidence remain pending. CL-008 remains BLOCKED and CL-025 remains IN PROGRESS; no tenant business routes are enabled.

## Cross-cutting repository audit — environment and error disclosure

The stale HS256 environment template was reconciled to the actual OIDC RS256/ES256 verifier and MongoDB runtime contract. The obsolete `AUTH_JWT_SECRET` example was removed; `OIDC_ISSUER`, `OIDC_AUDIENCE`, `OIDC_JWKS_URI`, `MONGODB_URI`, and `MONGODB_DATABASE` are now documented. MongoDB connection failure wrapping no longer retains driver errors as causes, avoiding accidental credential disclosure in startup stack logs. A regression test covers the API connection-failure message. These changes improve configuration consistency and secret handling; they do not provision an OIDC provider or database roles.


## Phase 10 — separate MongoDB migration identity (partial CL-008 / CL-026)

Branch `implementation/separate-mongodb-migration-identity-2026-11-28` separates the API runtime connection setting (`MONGODB_URI`) from the migration CLI setting (`MONGODB_MIGRATION_URI`). The migration CLI requires the latter and never falls back to the runtime URI. Both identities target the approved database selected by `MONGODB_DATABASE` or a safe URI path. Configuration helper tests verify required values and supported schemes. GitHub Actions [run 46189894260](https://github.com/helloinnovators4/ulms/actions/runs/46189894260) passed install, docs:check, lint, typecheck, tests, and build on implementation commit `f502e6cd53c49fe0e9b730c4f5fde07b96e88fd0`.

This is configuration-level separation only. No MongoDB users/roles are provisioned, and no live privilege test proves that the runtime identity cannot update/remove audit records or that migration permissions are appropriately constrained. CL-026 remains IN PROGRESS and CL-008 remains BLOCKED. Do not treat distinct environment variables as proof of distinct principals; production deployment must supply genuinely separate credentials and effective least-privilege roles.


## Phase 11 — request-scoped tenant context isolation (partial CL-004 / CL-015 / CL-027)

Branch `implementation/request-scope-isolation-verification-2026-11-28` adds a NestJS/Fastify HTTP-level test using the actual request-scoped `TenantRequestContext` and `TenantContextGuard`. Two deliberately interleaved requests use different verified test actors, tenant selectors, membership IDs, and role IDs; each response must retain only its own context. This is stronger than isolated class unit tests and checks Nest request-scope propagation under concurrent HTTP handling.

The test uses a test-only identity guard and mocked membership/audit services. It does not test live OIDC/JWKS, MongoDB, multiple workers/processes, load under production concurrency, or tenant business routes. CL-027 remains IN PROGRESS until negative/error-path and production-like integration coverage is complete. CL-004 and CL-015 remain open overall.


## Phase 12 — effective MongoDB audit privilege verification (partial CL-008 / CL-026)

Branch `implementation/effective-mongodb-audit-privileges-2026-11-29` adds `pnpm db:verify-audit-privileges`. The verifier connects independently using `MONGODB_URI` and `MONGODB_MIGRATION_URI`, confirms that the connections authenticate as distinct principals, and reads MongoDB's effective authenticated-user privileges. It requires runtime `insert` access to both `tenant_audit_events` and `platform_audit_events`, and rejects effective `update` or `remove` access, including inherited database-wide, all-database, any-resource, and wildcard-action grants. Unit tests cover scoped, broad, wildcard, unrelated, and missing privileges plus principal comparison.

GitHub Actions [run 46218813546](https://github.com/helloinnovators4/ulms/actions/runs/46218813546) passed install, docs:check, lint, typecheck, tests, and build on final implementation commit `fbb6a68716d84038786f747f73f35e4b5ce2d9cf`. This command is an operational acceptance check; ordinary CI has no production database credentials and does not run it. No live MongoDB execution has yet been recorded on this branch. The verifier does not provision roles, prove migration-role least privilege, inspect secret-manager policy, or establish external immutable evidence. CL-026 remains IN PROGRESS and CL-008 remains BLOCKED until the verifier passes against each target environment and the full operational evidence is retained.


## Phase 13 — MAC/MAD privileged-action audit foundation (partial CL-008 / CL-010)

Branch `implementation/mac-mad-privileged-audit-2026-11-29` (PR [#15](https://github.com/helloinnovators4/ulms/pull/15), commit `077943a97580c5163e8d3c23311e3c1d233f64e5`) adds the bounded `platform.admin_action` event contract to the platform audit stream. It records a verified actor, closed operation and target vocabularies, target identifier, outcome, server-generated event/time, optional request correlation, and integrity digest. The digest covers the privileged operation and target fields. The MongoDB append boundary independently validates the event shape. Additive migration `202611290002` preflights existing records before extending strict validation and is registered after `202611290001`; prior migrations remain unchanged. Unit tests cover event construction, digest tampering, invalid fields, operation/target consistency, persistence failure, migration preflight, and migration order. GitHub Actions [run 46219448278](https://github.com/helloinnovators4/ulms/actions/runs/46219448278) passed dependency installation, docs:check, lint, typecheck, tests, and build on commit `077943a97580c5163e8d3c23311e3c1d233f64e5`.

This is not a MAC controller, MAD dashboard, approved platform role/permission model, step-up/MFA or dual-approval workflow, nor an administrator-resistant immutable archive. No privileged routes are enabled. CL-010 remains BLOCKED; CL-008 remains BLOCKED; SUPP-DOC-095 remains OPEN. HMAC/key custody, hash chaining, external immutable storage, audit read/export authorization, retention/legal hold, SIEM, and live MongoDB migration/privilege validation remain open.


## Phase 14 — platform administrator authorization and approval gates (partial CL-008 / CL-010)

Branch `implementation/platform-admin-authorization-2026-11-29` adds a distinct, deny-by-default platform permission model, operation-to-permission mapping, explicit time-bounded grant lookup, an opt-in NestJS platform action guard, verified OIDC MFA step-up checks, and atomic one-time approval consumption bound to requester, independent approver, operation, and target. Additive migration `202611290003` creates strict grant and approval collections with indexes and preflights existing records before modifying validators. No grants are seeded; the guard is registered but not globally enabled or attached to routes. Approval issuance, platform grant administration/revocation, production IdP claim validation, server-side target loaders, action-handler success/failure audit integration, break-glass, and live MongoDB validation remain outstanding. GitHub Actions [run 46222260830](https://github.com/helloinnovators4/ulms/actions/runs/46222260830) passed install, docs:check, lint, typecheck, tests, and build on implementation commit `f31cebfa0c723d441f072481d16a5857045e9ffd`. The following documentation-only verification record update does not alter the implementation code. CL-010 and CL-008 remain BLOCKED; DOC-095 remains OPEN.


## Phase 15 — platform approval issuance and decision state machine (partial CL-008 / CL-010)

Branch `implementation/platform-admin-approval-lifecycle-2026-11-29` adds migration `202611290004`, an additive preflighted extension for PENDING approval records and the dedicated `platform.action.approve` permission, plus an internal MFA-gated service. High-impact approval requests are bounded to ten minutes; decisions require a distinct actor with the dedicated active grant and recent configured ACR/AMR evidence; a conditional MongoDB update prevents self-approval, expiry, and repeat decisions. The existing authorization service remains responsible for one-time consumption of APPROVED records. Tests cover service authorization, state transitions, and migration preflight. No route or UI is enabled. Grant issuance/revocation, append-only approval event audit with transactional/outbox coupling, approver governance, target loaders, production IdP validation, and live MongoDB/replica-set verification remain open. CL-010 and CL-008 remain BLOCKED; DOC-095 remains OPEN.


## Phase 16 — platform administrator grant lifecycle (partial CL-008 / CL-010 / CL-025 / CL-026)

Branch `implementation/platform-admin-grant-lifecycle-2026-11-29` adds migration `202611290005` and an internal grant lifecycle service for issue, suspend, revoke, and renewal. Each operation requires the dedicated `platform.grant.manage` permission, recent configured OIDC MFA, and a separately approved, one-time high-impact operation. Issuance approvals cryptographically bind subject actor, permission, grant reference, and expiry; renewal approvals bind reference and proposed expiry. Self-directed changes and application provisioning of `platform.grant.manage` or `platform.action.approve` are prohibited. Successful grant writes/status changes and their platform audit events are persisted in a single MongoDB transaction; failed audit insertion aborts the state change. Expired ACTIVE grants remain ineffective through the validity-window check and must be explicitly revoked through the separately approved, transactionally audited revocation flow before replacement; unique grant references and the existing unique active-grant index remain enforced. Migration preflights all strict validators and duplicate references before any collMod. No route, UI, or bootstrap identity is enabled. Tests cover service authorization, transactional persistence, and migration preflight. Operational bootstrap/rotation, approval request/decision audit coupling, approver governance, trusted target loaders, production IdP validation, MongoDB replica-set migration/transaction tests, and effective privilege verification remain open. CL-008 and CL-010 remain BLOCKED; CL-025 and CL-026 remain IN PROGRESS; DOC-095 remains OPEN.


---

## Roadmap and functional-module execution snapshot — 2026-11-29

The canonical functional/platform module scope is DOC-049–DOC-080: **32 module entries**. The authoritative per-module register is [ULMS Module Delivery Register](ULMS-Module-Delivery-Register.md).

| Status | Count | Counting rule |
|---|---:|---|
| COMPLETE | 0 | No functional/platform module currently has full implementation, test, security/integration and acceptance evidence. |
| FOUNDATION ONLY | 3 | DOC-049 Institutional Identity and Tenant Management; DOC-050 Identity and Access Management; DOC-070 MAC. Enabling tenant/identity and MAC privileged-control/demo-data foundations plus a limited demo-data console UI shell exist, but the modules are incomplete. |
| NOT STARTED | 29 | No module-level implementation has been verified in the current repository snapshot. |
| TOTAL | 32 | DOC-049–DOC-080, each counted once. |
| OUTSTANDING | 32 | FOUNDATION ONLY plus NOT STARTED; all 32 still require completion. |

MAC/MAD clarifications: DOC-070 MAC is FOUNDATION ONLY. It has privileged-control services, demo-data APIs and a limited demo-data console UI shell; Phase 24 OIDC web session provider is merged with passing CI; complete navigation and full platform workflows remain outstanding. DOC-071 MAD has no dashboard implementation. Neither counts as a completed module. DOC-044/DOC-045 are interface specifications for the same MAC/MAD components and are not counted as additional modules.

## Phase execution status snapshot

| Phase range | Status at snapshot | Acceptance boundary |
|---|---|---|
| 01–08 | IMPLEMENTED FOUNDATION | PR-stack merge/release and environment-level acceptance remain separate. |
| 09 | IMPLEMENTED AND RECONCILED | One authoritative migration retained; competing variant reconciled. |
| 10–12 | IMPLEMENTED FOUNDATION | Live MongoDB effective privilege and production operational evidence remain open. |
| 13–14 | IMPLEMENTED FOUNDATION | At the end of these phases, no MAC/MAD routes were enabled and the platform-admin guard remained opt-in. Phase 21 later enables limited authenticated MAC demo-data routes; no globally enabled platform-admin guard is claimed. |
| 15 | IMPLEMENTED FOUNDATION | Approval issuance and decision state machine are delivered; request/decision/rejection/consumption success audit coupling is delivered by Phase 18. No Phase 15-specific routes/UI; later phases add limited MAC demo-data routes and console UI. Live transaction acceptance remains open. |
| 16 | IMPLEMENTED FOUNDATION | Grant lifecycle mutation audit is transactional; operational bootstrap, inventory/read APIs, target loaders and production validation remain OPEN. |
| 17 | IMPLEMENTED FOUNDATION | Isolated synthetic demo data and MAC-governed inventory/toggles/hide/remove with approval and transactional audit; Phase 21 later adds authenticated API routes and Phase 23 adds a limited console UI shell. No production seeding. |
| 18 | IMPLEMENTED FOUNDATION | Approval request, approval, rejection and one-time consumption transitions are transactionally coupled to integrity-protected audit evidence; no Phase 18-specific routes/UI; later Phase 21/23 work delivers limited MAC demo-data API and console foundations. Live MongoDB acceptance remains open. |
| 19 | DESIGN FOUNDATION MERGED INTO MAIN | PR #22 is included in the Phase 01–20 promotion; no executable bootstrap, grants, routes or operational acceptance. |
| 20 | IMPLEMENTED FOUNDATION MERGED INTO MAIN | Internal audited grant inventory/read service with recent MFA, grant-manager permission, bounded filters, explicit projection, cursor pagination, derived expiry, audited access, and strict migration `202611290008`; no routes/UI. CI run [46232480649](https://github.com/helloinnovators4/ulms/actions/runs/46232480649) passed. Live database acceptance remains open. |
| 21 | IMPLEMENTED FOUNDATION MERGED INTO MAIN | Authenticated MAC demo-data API for metadata inventory, independent approval requests/decisions, create/enable/disable/hide/unhide/remove; denied reads audited; demo-only approval scope enforced. PR #26 merge commit 93b8d6eb91faab8e7cb0d69df15d4bf3ad1b4f97; CI run [46233931980](https://github.com/helloinnovators4/ulms/actions/runs/46233931980) passed. Phase 23 later adds a limited console UI shell; tenant fixture consumer integration and live acceptance remain open. |
| 22 | IMPLEMENTED FOUNDATION MERGED INTO MAIN | Standard synthetic fixture-template endpoint with MFA and `platform.demo_data.read`, audited access, fresh dataset ID and no-persistence behavior; PR #28 and CI run [46238250249](https://github.com/helloinnovators4/ulms/actions/runs/46238250249) passed; no automatic seeding, and Phase 23 later adds a limited MAC console UI shell. |
| 23 | IMPLEMENTED UI FOUNDATION MERGED INTO MAIN | MAC demo-data console shell with metadata inventory, fixture preview and independent approval workflow; PR #31 and CI run [46238780992](https://github.com/helloinnovators4/ulms/actions/runs/46238780992) passed. |
| 24 | IMPLEMENTED FOUNDATION MERGED INTO MAIN | OIDC Authorization Code + PKCE web session provider, state/nonce handling, JWKS-backed ID-token signature/claims validation, memory-only API access token and MAC console wiring. PR #34 merge commit `6ceda318aeb1ae7737913af8a0291e6abffb9611`; CI run [46242258083](https://github.com/helloinnovators4/ulms/actions/runs/46242258083) passed docs:check, lint, typecheck, tests and build. Phase 25 adds the initial MAC/tenant workspace navigation and read-only tenant fixture consumer; institutional policy-provider integration and live acceptance remain open. |
| 25 | IMPLEMENTED FOUNDATION MERGED INTO MAIN | MAC/tenant workspace navigation; authenticated read-only tenant fixture consumer; verified active membership; enabled/visible TEST/SANDBOX registry filter; tenant policy evaluation; tenant audit evidence; no writes to institutional collections. PR #35 merged as `d00b87f35a15b4a47465ecc3bbb58127c6cd39b1`; CI run [46249691462](https://github.com/helloinnovators4/ulms/actions/runs/46249691462) passed all six stages. Policy-provider integration and live environment acceptance remain open. |

PRs #1, #23–#29 and #31–#35 are merged into `main`; PR #30 was closed as superseded by PR #31. PRs #2–#12 and #14–#21 were merged into their immediate stacked base branches; PR #22 was included in the Phase 01–20 promotion. PR #13 was closed as superseded. Phase 21 PR #26, Phase 22 PR #28 and Phase 23 PR #31 all passed docs:check, lint, typecheck, tests and build. Phase 24 PR #34 merged as `6ceda318aeb1ae7737913af8a0291e6abffb9611`; CI run [46242258083](https://github.com/helloinnovators4/ulms/actions/runs/46242258083) passed all six pipeline stages. Phase 25 PR #35 merged as `d00b87f35a15b4a47465ecc3bbb58127c6cd39b1`; CI run [46249691462](https://github.com/helloinnovators4/ulms/actions/runs/46249691462) passed all six stages. Broader MAC workflows, policy-provider integration and live environment acceptance remain outstanding. Live MongoDB/IdP/production acceptance remains outstanding.

## New closure control

| ID | Priority | Work package | Required output / acceptance evidence | Dependencies | Initial status |
|---|---|---|---|---|---|
| CL-028 | P0 | Establish and maintain evidence-based functional module delivery control | Maintain the 32-entry DOC-049–DOC-080 module inventory; prove status counts and per-module evidence; reconcile roadmap, closure register, documentation index and CI; prohibit counting foundation-only work as a completed module | CL-001, CL-006, CL-021, CL-023, CL-024 | IN PROGRESS |
| CL-029 | P1 | MAC-governed isolated demo data for autonomous testing | Isolated synthetic fixture registry; authenticated MAC API inventory; approved create/enable/disable, hide/unhide and remove; transactional audit; deterministic fixture suite; production fail-closed and no cross-write into institutional data. Phase 21 API, Phase 22 fixture catalog and Phase 23 console shell are merged and CI passed. Phase 24 OIDC web session provider is merged under PR #34 and CI passed. Phase 25 workspace navigation and read-only tenant fixture consumer are merged with passing CI; live policy-provider/MongoDB acceptance remains outstanding. | CL-003–CL-008, CL-010, CL-014, CL-015 | IN PROGRESS |
| CL-030 | P1 | Transactional platform approval lifecycle audit | Request, approval, rejection and consumption state changes each commit atomically with integrity-protected audit evidence; no-op transitions emit no success event; generic append path rejects approval events; strict migration and automated tests; CI run [46228562617](https://github.com/helloinnovators4/ulms/actions/runs/46228562617) passed | CL-008, CL-010, CL-025, CL-026 | IN PROGRESS |
| CL-031 | P1 | Governed platform administrator bootstrap and rotation readiness | Define read-only preflight, external authority, independent grant manager/approver, bounded dual-approved grants, safe rotation/recovery, negative-path tests and production acceptance gates; no executable bootstrap or grant until approved authority source and operational owners are identified | CL-008, CL-010, CL-025, CL-026, CL-030 | IN PROGRESS |
| CL-037 | P1 | Tenant-scoped authorization policy provider | Add a strict tenant-scoped policy registry and read-only policy provider filtered by trusted tenant/action/resource/effective window; preserve deny-overrides, deny-by-default and no policy-write surface. Phase 26 implementation is on branch phase-26-tenant-policy-provider; PR/CI evidence pending. | CL-004, CL-008, CL-014, CL-015, CL-036 | IN PROGRESS |
| CL-036 | P1 | MAC navigation and tenant demo-fixture consumption | Add navigable MAC and tenant test workspaces; expose a read-only tenant consumer protected by verified OIDC identity, active membership, enabled/visible MAC demo dataset state, explicit tenant policy and tenant audit. Reject malformed/sensitive fixture records, deny production consumption and never write into institutional collections. Phase 25 PR #35 is merged and CI passed; institutional policy-provider and live database acceptance remain pending. | CL-003–CL-008, CL-010, CL-014, CL-015, CL-029, CL-035 | IN PROGRESS |
| CL-035 | P1 | OIDC web session provider integration | Public-client Authorization Code + PKCE; issuer discovery; state, verifier and nonce; JWKS-backed ID-token signature and claim validation; in-memory access-token lifecycle; MAC console integration; negative-path tests and CI evidence. PR #34 merged as `6ceda318aeb1ae7737913af8a0291e6abffb9611`; CI run [46242258083](https://github.com/helloinnovators4/ulms/actions/runs/46242258083) passed. Live IdP acceptance, upstream SSO logout, refresh-token lifecycle and complete MAC workflows remain outstanding. | CL-003, CL-008, CL-010, CL-014, CL-015 | IN PROGRESS |

CL-028 is a documentation/measurement control, not an implementation of the 32 product modules. CL-029 is an internal MAC control-plane foundation and does not complete DOC-070 or any other functional module. CL-030 is an internal platform-security foundation and does not complete a functional module. CL-031 is an operational design foundation only: executable bootstrap remains unavailable until the external authority source, accountable owners and recovery path are approved and independently verified. CL-032 is an internal read-only grant inventory foundation; it does not provision grants or expose routes/UI. CL-028 through CL-037 are closure controls and do not complete any functional module. They remain open until their respective acceptance evidence is satisfied.

## Status synchronization rule

The module register is the detailed source for per-module delivery state; this closure register is the work-package/acceptance authority; the consolidated master programme is the roadmap snapshot; and DOCS/README.md is the navigation index. Update all four in the same change whenever module or phase status changes. The automated documentation check validates the module denominator and status totals. No document may claim production readiness based solely on phase completion or CI.
