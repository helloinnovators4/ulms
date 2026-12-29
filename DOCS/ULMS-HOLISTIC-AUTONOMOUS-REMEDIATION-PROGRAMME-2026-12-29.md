# ULMS Holistic Autonomous Remediation Programme
**Baseline date:** 2026-12-29  
**Programme scope:** both ULMS repositories; all 91 modules; all 16 workstreams; full product, platform, security, operations, documentation and deployment lifecycle.

## 1. Purpose and operating rules

This document establishes an evidence-led remediation programme. It does not declare implementation or acceptance merely because a policy file, UI route, interface, test stub, migration, workflow or documentation page exists.

- Preserve all existing work, including unique code, migrations, tests, documentation, branch history and open pull requests.
- Reconcile `developulms/ulms` and `helloinnovators4/ulms` semantically, not by wholesale directory replacement.
- Keep the 91-module catalogue and 16 workstreams as the programme's scope baseline. Do not silently drop, rename, duplicate or reclassify modules.
- Work in parallel across independent workstreams; serialize shared contracts, migrations, schema changes and dependency-sensitive changes.
- Make changes on dedicated branches and reviewable pull requests. Do not force-push, delete branches, close PRs, merge unreviewed changes, or alter production data/secrets as a shortcut.
- A green CI result is necessary but not sufficient for module acceptance.
- Never report a capability as complete without linked code, tests, runtime evidence, security evidence and documentation.

## 2. Baseline evidence snapshot

The 2026-12-29 scan observed:
- Primary repository main: `d1ef0eeae5cb1bb03f8538fbb95d4189e6b02c36`.
- Companion repository main: `ffc8f09bd4d77efad96691d32e0ddad6c08fe30d`.
- Recursive mainline trees: 1,316 tracked paths in the primary and 566 in the companion; neither tree response was truncated.
- 102 shared paths: 43 byte-identical blobs and 59 different blobs; 1,214 primary-only and 464 companion-only paths.
- Both frontend module catalogues contain 91 unique IDs and matching high-level status totals, but five records differ: LRN-007, PPL-001, COM-002, OFF-002 and OPS-001.
- The observed open-PR inventory was 51 in the primary and 27 in the companion; all 78 were marked draft at scan time. Recheck live state before acting.
- Branch inventory was 1,381 primary and 481 companion branches. This is an inventory finding, not authorization to delete branches.
- Selected implementation PR heads had successful inspected CI checks; this does not establish full module acceptance.
- The primary tree contains substantive application and policy foundations, but finance, analytics, records, developer SDK, offline/device and cross-domain integration require operational proof.
- Deployment workflows observed for Vercel/shared hosting deploy the static frontend and check the app shell; they do not prove authenticated API, worker, OIDC or MongoDB production readiness.

These are time-stamped observations. Re-run checks against current heads before making changes or drawing current-state conclusions.

## 3. Workstream execution register

Each workstream must maintain: scope and module IDs; source files; API contracts; data ownership; UI surfaces; dependencies; security controls; unit/integration/E2E tests; migration/rollback plan; observability; documentation; acceptance evidence; and parity disposition in both repositories.

1. **Platform and tenant foundations (6 modules):** tenant provisioning/suspension/deletion lifecycle; immutable trusted tenant context; tenant-scoped repositories and indexes; cross-tenant denial tests; platform configuration and environment-variable lifecycle; auditability.
2. **Identity and access management (8):** OIDC/IdP integration; authentication/session lifecycle; RBAC and ABAC; MFA; privileged/system-worker identities; secret handling; session revocation; security audit and tenant isolation.
3. **Academic administration (8):** institutions, faculties, departments, programmes, curriculum, academic years/terms, calendars, governance and approval workflows; versioning and tenant-owned academic rules.
4. **Learning operations (8):** course delivery, enrolment, content, attendance, assessments, submissions, grading workflows and learning progress; role-aware UI/API and offline-safe boundaries.
5. **Grades and academic records (5):** authoritative grade lifecycle, moderation, appeals, results publication, transcript generation, immutable snapshots, corrections and records retention.
6. **Student, staff and faculty (5):** identity-linked profiles, appointments, responsibilities, affiliations, lifecycle, consent, data access and audit.
7. **Finance and payments (7):** fee schedules, invoices, ledgers, payment intents/attempts, provider webhooks, idempotency, receipts, reconciliation, awards, refunds, settlement and accounting controls.
8. **Library services (5):** catalogue, holdings, circulation, loans, returns, renewals, reservations, fines, digital entitlements and integrations.
9. **Communication and notices (5):** announcements, targeting/audience resolution, preferences, templates, durable queues, retries, delivery receipts, in-app/email channels and audit.
10. **Master Admin Console (5):** privileged platform control plane; tenant lifecycle; provider integrations; environment configuration; policy and secret references; deployment orchestration; demo-data isolation; approvals and complete audit. No privileged infrastructure controls in ordinary institutional interfaces.
11. **Master Admin Dashboard (5):** trustworthy cross-tenant platform health, tenant onboarding, service/worker status, capacity, reliability, financial/operational metrics, alerts and drill-down authorization; visibility must be backed by real telemetry.
12. **Integration and orchestration (5):** adapter contracts, webhooks, signature verification, retries, dead-letter/replay controls, event durability, provider lifecycle and reconciliation.
13. **Developer ecosystem (4):** public/internal API contracts, versioning, API credentials, scopes, SDK packages, examples, extension registry, compatibility, sandboxing and developer documentation.
14. **Offline and device capabilities (5):** PWA install/update, device registration/trust/revocation, IndexedDB boundaries, durable sync queue, conflict resolution, replay/idempotency, offline permissions and ULMS Device SDK.
15. **Operations and reliability (6):** CI/CD, Vercel and shared-hosting adapters, API/worker deployment, environment promotion, secrets, backups, restore drills, monitoring, SLOs, incident response, DR and supply-chain security.
16. **Reporting, search and data insights (4):** tenant-scoped analytics, metric definitions, secure exports, cross-domain search, access controls, retention, provenance, freshness and reproducible reports.

## 4. Cross-cutting engineering gates

### Architecture and contracts
- Define a single canonical contract for each domain API, event, schema and permission model.
- Maintain compatibility adapters where the two repositories use different layouts (`services/api` versus `apps/api`).
- Require schema ownership, migration ordering, indexes, transaction boundaries and rollback plans.
- Use the official MongoDB Node driver and replica-set transaction semantics; test against a real replica-set topology, including Atlas acceptance when credentials/network access are available.

### Security and privacy
- Derive tenant context only from trusted authenticated server-side identity, never from untrusted request fields.
- Enforce tenant scope in HTTP, background jobs, event consumers, exports, search, caches and integrations.
- Apply least privilege, RBAC/ABAC, MFA for privileged operations, secret redaction, audit trails and secure webhook verification.
- Keep demo data synthetic and isolated from production; no automatic production seeding.
- Verify authorization at service and data boundaries, not only in the UI.

### Reliability and events
- Make writes and outbox records atomic where required.
- Provide idempotent consumers, bounded retries, dead-letter handling, replay controls, observability and operational ownership.
- Test crash/restart, duplicate delivery, ordering assumptions, partial failure and recovery.
- Do not claim exactly-once delivery; document and implement the actual delivery semantics.

### Frontend and accessibility
- Connect every workspace to authenticated APIs and meaningful loading, empty, error, permission-denied and success states.
- Preserve the approved modular, multi-card, multi-tab, responsive web/PWA direction and Google Fonts requirement.
- Test keyboard navigation, focus, contrast, screen readers, responsive breakpoints and mobile touch workflows.
- Do not present placeholder data as live institutional data.

### Deployment
- Separate frontend, API, worker and infrastructure deployment health.
- Use environment-specific configuration and secret references; never commit credentials.
- Verify post-deploy health, authenticated flows, API connectivity, worker processing, MongoDB connectivity and rollback.
- Treat Vercel, Namecheap, Bluehost and other providers as adapters; provider capability must not be confused with a connected account or completed deployment.

## 5. Repository parity and branch governance

- Keep both repositories equally updated through mapped, reviewable changes and an explicit parity register.
- Classify each path as shared contract, implementation-specific, generated, historical or intentionally divergent.
- Resolve the five catalogue record discrepancies using source/test evidence, then update both catalogue copies consistently.
- Preserve unique companion `DOCS/` material and primary `docs/` material; cross-link canonical documents instead of deleting either collection.
- Inventory all open PRs by workstream, dependency, changed paths, base/head freshness, CI, review comments and duplicate/conflict relationships.
- Reconcile useful PR changes into current branches in dependency order. Do not merge a stale omnibus PR solely to absorb its changes.
- Branch cleanup requires proving a branch is merged, superseded or safely archived; do not bulk-delete.
- Keep a machine-readable parity manifest with source SHA, target SHA, disposition, owner/workstream and verification evidence.

## 6. Module acceptance contract

A module may be marked **Accepted** only when all applicable gates pass:
1. Scope and requirements traced to the canonical module ID.
2. Production-quality implementation exists in the designated backend and frontend.
3. Tenant isolation and authorization tests pass, including negative tests.
4. Data schema, indexes, migrations and rollback are verified.
5. Unit, integration, contract and end-to-end tests pass.
6. Failure, retry, idempotency and recovery behavior is tested where applicable.
7. Accessibility, responsive behavior and PWA/offline behavior pass where applicable.
8. Observability, audit and operational runbooks exist.
9. API, UI, architecture and user documentation are synchronized.
10. Evidence is linked to exact commit SHA, CI run, environment and test report.
11. Cross-repository parity is reconciled or the divergence is explicitly justified and approved.

Allowed statuses: **Planned**, **In progress**, **Blocked**, **Implemented—unverified**, **Verified in CI**, **Accepted**. Do not use "complete" as a synonym for any status except Accepted.

## 7. Immediate execution sequence

1. Revalidate main heads, branch protections, current PR inventory and CI; refresh the baseline.
2. Build the exhaustive 91-module × 16-workstream traceability register from canonical catalogue data.
3. Fetch and review every open PR's metadata, file list, diff, review threads and CI; map dependencies and duplicate work.
4. Reconcile catalogue evidence and the two repository parity registers.
5. Complete critical shared foundations: tenant context, identity, privileged worker identity, MongoDB transaction/migration discipline and outbox semantics.
6. Operationalize missing domain services, prioritizing finance, analytics/reporting, records, developer SDK and offline/device.
7. Integrate every frontend workspace with real APIs and role-aware states.
8. Complete MAC/MAD control and observability lifecycles.
9. Complete API/worker deployment, provider adapters, backup/restore and disaster-recovery acceptance.
10. Execute module-by-module acceptance and publish evidence-linked status in both repositories.

## 8. Blockers and honest reporting

Some work requires external capabilities that repository access alone cannot provide: live Atlas credentials and network allowlisting, IdP configuration, payment-provider sandbox/live credentials, email/SMS provider credentials, hosting/Vercel account permissions, production DNS, and approved production test data. Record each as a named blocker with owner, required evidence and safe mock/test alternative. Never invent credentials, bypass access controls or claim live verification without it.

## 9. Progress log

- 2026-12-29: Initial two-repository recursive tree, module catalogue, branch, PR and selected CI audit completed. This programme document is the first remediation-control artifact; it does not itself implement or accept any module.
- Subsequent entries must include date, repository, branch, commit SHA, paths changed, tests run, outcomes, outstanding risks and corresponding PR/evidence links.
