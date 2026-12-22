# ULMS global ecosystem research refresh — 2026-12-22

**Purpose:** Additive research update for the unified ULMS ecosystem. This record supplements, and does not replace, the 91-module catalogue, per-repository implementation evidence, or existing architecture decisions.

## 1. Evidence boundary

The companion repository `helloinnovators4/ulms` currently records 91 atomic modules: **57 In progress, 34 Planned, 0 fully implemented and verified** in `DOCS/ULMS-91-Module-Catalog.md`. These are catalogue labels, not completed-module counts. Every in-progress module remains partial until its own end-to-end acceptance criteria are met. The repository README explicitly states that ULMS is not production-ready.

The development repository `developulms/ulms` is the current broad programme baseline. Its live main branch was re-read on 2026-12-22: 91 atomic modules, **64 In progress, 27 Planned, 0 fully implemented and verified**. The companion repository remains at 57/34/0. Keep these repository-specific counts separate; do not copy statuses between repositories or claim code parity based on mirrored documentation.

## 2. Global research findings and architecture implications

### 2.1 Higher-education interoperability

Prioritize standards-based, versioned adapters rather than point-to-point coupling:

- **1EdTech Edu-API** for higher-education enterprise data exchange across organizations, courses, enrollments and outcomes.
- **LTI 1.3 / LTI Advantage** for secure external learning-tool launches, context and role exchange, deep linking, and assignment/grade services.
- **QTI** for portable assessment items, tests and results.
- **Caliper Analytics** for interoperable learning activity events.
- **CASE** for competencies and academic standards.
- **Common Cartridge** for portable course content.
- **Open Badges 3.0 and Comprehensive Learner Record** for portable, verifiable achievements.
- **OneRoster** only where partner systems require the K–12 roster/grade exchange model; it is not a substitute for higher-education Edu-API.

ULMS implications: define canonical internal domain models; map them through versioned adapter contracts; preserve institution-owned identifiers, provenance, consent/authorization, idempotency, retries and audit evidence. Avoid treating external standards as the internal database schema.

### 2.2 European higher-education mobility and credentials

Evaluate European Student Card Initiative and Erasmus Without Paper for cross-institution mobility exchanges; the European Commission describes EWP as a network connecting participating higher-education institutions to exchange mobility-student data. Evaluate European Learning Model, European Digital Credentials and Europass for portable learner records and credentials. Add a provider-neutral EUDI Wallet relying-party adapter separate from ordinary OIDC sessions: EU rules require Member States to provide wallets by the end of 2026, while the Commission's current rollout information says wallets are being rolled out throughout 2027. Therefore plan for phased, country-specific availability rather than assuming universal live wallet access on 1 January 2027. Use selective disclosure and explicit user consent. Use institution-controlled adapters and jurisdiction-aware data governance. Do not claim conformance or certification without the relevant implementation and external validation.

### 2.3 Learning-platform architecture benchmarks

- **Moodle:** modular core plus plugin architecture; benchmark activity lifecycle, extension governance, course and role workflows. Review GPL obligations before source reuse.
- **Canvas:** benchmark course, assignment, grading and developer API workflows. Review AGPL obligations before source reuse.
- **Open edX:** benchmark documented service APIs, independently deployable applications, React micro-frontends, learner LMS and authoring Studio separation, and event-driven service communication.
- **Sakai:** benchmark university course-site, assessment and collaboration requirements; inspect component licence before reuse.
- **Frappe Education / ERPNext:** benchmark integrated admissions, student/teacher administration, fee, scheduling and attendance lifecycles; verify component licensing and maturity before reuse.
- These are capability and architecture references, not a mandate to replace ULMS's approved React/TypeScript + NestJS/Fastify + native MongoDB design.

### 2.4 Security, privacy and data architecture

- Apply **zero-trust** principles: no implicit trust based on network location; continuously evaluate identity, device, resource and context; least privilege for users and service identities.
- Enforce trusted tenant context across HTTP, WebSocket, repository, cache, storage, worker, event, webhook and device paths. Re-authorize delayed work when consumed.
- MongoDB multi-tenant layout must be selected by tenant scale, isolation and operational requirements. Shared collections with `tenantId` require strict application-layer enforcement; separate databases can offer stronger isolation at additional operational cost. Do not use one collection per tenant in one database as the default.
- Use replica-set transactions for workflows requiring multi-document atomicity; keep transaction callbacks bounded and retry-safe. Validate deployed roles, rollback, failover, backup/restore and tenant-isolated recovery.
- Maintain a jurisdiction-aware GDPR control matrix: lawful basis, purpose limitation, minimization, accuracy, retention, rights handling, processors, international transfers and breach response.
- Assess each AI use case separately under the EU AI Act. For consequential academic, admissions, finance or security workflows, require human oversight, explainability/provenance, contestability, scoped data access and audit. Agents cannot self-grant privileges or bypass policy.

### 2.5 Accessibility, PWA and offline operation

- Adopt **WCAG 2.2** as the accessibility target across all role-based workspaces; combine automated checks with keyboard, screen-reader, zoom/reflow and manual testing.
- Treat PWA installability/static-shell caching separately from offline business capability.
- Keep authenticated API responses and sensitive learner data out of generic service-worker caches.
- Durable offline writes require tenant/subject partitioning, stable mutation IDs, idempotent replay, explicit conflict states, permission revalidation, expiry/deadline handling and user-visible sync status.
- Do not use generic last-write-wins for official academic, identity or financial records. Provide foreground retry where Background Sync is unsupported.

## 3. Whole-ecosystem workstreams to advance in parallel

Continue active delivery while starting independent planned work behind stable contracts:

1. Platform and tenant foundations: tenant provisioning saga, configuration registry, feature flags, organization hierarchy and localization.
2. Identity and access: complete session lifecycle, MFA enrollment/recovery, RBAC/ABAC coverage, privileged-grant lifecycle, identity provisioning, audit and secret-vault integration.
3. Academic administration: calendar/terms, curriculum, catalog, cohorts, enrollment, progression, timetable and room scheduling.
4. Learning operations: course workspace, content, activities, assignments, assessment/exams, gradebook, attendance and collaboration.
5. Grades and records: grade entry/review, publication, records lifecycle, transcript issuance and verifiable credentials.
6. People: student profiles, staff/faculty profiles, responsibilities, assignments, availability and documents.
7. Finance: fees, billing/ledger, payments, receipts, scholarships/waivers, refunds and reconciliation.
8. Library: catalog/holdings, digital resources, circulation, reservations and fines.
9. Communications: notices, audience targeting, delivery, templates and preferences.
10. MAC: tenant administration, configuration, security policies, integration/infrastructure governance and demo-data lifecycle.
11. MAD: platform health, tenant onboarding/activity, service performance, capacity, financial metrics and alerts.
12. Integrations: provider adapters, webhooks, payment/hosting orchestration and standards-based exchange.
13. Developer ecosystem: API products, keys, quotas, SDKs, documentation, sandbox and webhooks.
14. AI and automation: governed AI gateway, retrieval, agent tool grants, human approval and audit.
15. Analytics and reporting: governed metrics, data lineage, dashboards, exports and institutional reporting.
16. Operations, offline and device: observability, SLOs, backup/restore, PWA, durable synchronization and Device SDK.

Workstreams must be parallelized by dependency and ownership, not by creating conflicting changes to shared contracts or the same files. Prioritize security, tenant isolation, identity, persistence and audit dependencies before exposing dependent workflows.

## 4. Acceptance and repository governance

A module is verified complete only when its required UI, API, persistence, authorization, tenant isolation, audit/events, migration, tests, documentation and operational acceptance are present. A screen, route, scaffold, policy helper, draft PR or green unit-test job is not sufficient.

For each repository independently:
1. Recompute the 91-row catalogue and frontend traceability mirror from main.
2. Inventory unique source, tests, migrations, docs, CI workflows, branches and PRs.
3. Reconcile subsystem-by-subsystem; never wholesale overwrite either repository.
4. Preserve distinct Node/pnpm versions, workspace layouts, lockfiles and path casing (`DOCS/` versus `docs/`).
5. Require frozen-lockfile install, docs check, lint, typecheck, unit/integration tests, build, dependency/security scans and exact-head CI.
6. Verify real OIDC, tenant journeys, MongoDB replica-set, worker/event, observability and backup/restore acceptance separately from CI.
7. Keep MAC as the platform control plane and MAD as the operational visibility plane, sharing policy, authorization, audit and telemetry.
8. Keep synthetic demo data isolated and never seed production automatically.

## 5. Primary references

- 1EdTech standards portal: https://standards.1edtech.org/
- Edu-API: https://www.1edtech.org/standards/edu-api
- LTI 1.3: https://www.1edtech.org/standards/lti
- 1EdTech specifications: https://www.1edtech.org/specifications
- Open edX architecture: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html
- Open edX event bus: https://docs.openedx.org/projects/openedx-events/en/latest/concepts/event-bus.html
- Moodle architecture: https://docs.moodle.org/dev/Moodle_architecture
- NIST SP 800-207 Zero Trust Architecture: https://csrc.nist.gov/pubs/sp/800/207/final
- MongoDB multi-tenant architecture: https://www.mongodb.com/docs/atlas/build-multi-tenant-arch/
- MongoDB transactions: https://www.mongodb.com/docs/manual/core/transactions/
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- GDPR: https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/
- EU AI Act: https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689
- European Student Card Initiative: https://erasmus-plus.ec.europa.eu/european-student-card-initiative
- Erasmus Without Paper: https://erasmus-plus.ec.europa.eu/european-student-card-initiative/ewp
- EUDI Wallet policy and rollout: https://digital-strategy.ec.europa.eu/en/policies/eudi-regulation
- EU AI Act education use cases: https://ai-act-service-desk.ec.europa.eu/en/education-and-vocational-training
- GDPR principles: https://commission.europa.eu/law/law-topic/data-protection/information-and-organisations/principles-gdpr_en
- Erasmus Without Paper: https://erasmus-plus.ec.europa.eu/european-student-card-initiative/ewp

---
**Status:** Research refresh only. This document does not itself implement a product module, establish standards certification, prove repository parity, or establish production readiness.


## 6. Live repository access and delivery status — 2026-12-22

- The development repository is readable through the currently connected primary GitHub integration. A write attempt to create a branch was rejected with HTTP 403 (resource not accessible by integration). The previously advertised linked-account connection for `developulms` is not currently eligible. The development account's app installation/connection must be re-authorized before code branches, fixes or merges can be executed there.
- The recovered `helloinnovators4/ulms` connection successfully created branch `research/global-ecosystem-refresh-2026-12-22`, committed this document (commit `533f2295c2123cbd8f92d7d0b9d01fb45159f044`) and opened PR #321. This is a documentation-only change; it is not a substitute for implementing or reconciling code in the primary repository.
- The primary repository currently has 61 open draft PRs and no open non-draft PRs in the first 100 open-PR results. Several are parallel module foundations; consolidate duplicate/superseded drafts and review exact-head CI before promoting any.
- The primary main branch has 1,103 recursive tree entries at this inspection, including approximately 280 frontend source paths and 483 API/service paths. These are structural counts, not acceptance metrics.
- The latest inspected primary-main commit is `ba3587faa83082401a4c15243961134503c9a53d`. Its observed governance, CodeQL and workspace install/typecheck/build checks passed. The full unit/integration suite was not included in that commit's three observed check runs; do not infer that every test suite is green.
- PR #929 corrected three stale 63/28 module-count assertions to 64/27 and merged after its observed exact-head CodeQL, dependency-review, governance and workspace install/typecheck/build checks succeeded. The test suite itself still needs an explicit post-merge run to close the test-evidence gap.

**Immediate blocker:** restore a write-enabled GitHub app connection for `developulms`. Until then, primary-repository source changes, CI fixes, parallel module branches and merges cannot be performed through this session.