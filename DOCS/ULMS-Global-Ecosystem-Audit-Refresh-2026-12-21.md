# ULMS global ecosystem research and implementation audit — 2026-12-21 refresh

**Audit date:** 2026-12-21  
**Development repository:** `developulms/ulms`, default branch `main`  
**Audited development main commit:** `421701bc0c433a20ba3568c33c61591ec1681ec3`  
**Recovered repository:** `helloinnovators4/ulms`, default branch `main`  
**Audited recovered main commit:** `ee178c4bd5b4feafad166dc4e5326569582b4c55`

This is an additive evidence and research refresh. It does not replace the canonical module catalogue, merge either repository, or claim production acceptance.

## 1. Corrected programme status and source-of-truth discrepancies

After PR #849 merged to `developulms/ulms` main on 2026-12-21, a direct count of the canonical 91 module rows is **41 In progress, 50 Planned, 0 whole modules fully implemented and verified**. The canonical `docs/ULMS-91-Module-Catalog.md`, `docs/modules/catalog.md`, `apps/web/src/module-catalog-data.ts`, frontend traceability matrix and catalogue integrity tests now agree on 41/50. The pre-MAC-004 baseline was 39/52. IAM-001 is In progress based on existing OIDC/session implementation; MAC-004 is In progress in this repository with a tested metadata-only provider registration policy, explicit platform/tenant scope, secret-reference-only configuration, bounded capabilities and independently approved lifecycle transitions. This development-repository change does not yet include dedicated MAC permissions, durable schema migration, provider registry, MAC API/workspace, runtime connectors, hosting orchestration, audit/outbox execution or MAD health. The recovered `helloinnovators4/ulms` main catalogue remains 12/79; its parallel MAC-004 branch adds dedicated permissions, audit targets and an additive strict schema migration, with draft PR #307 still awaiting CI and merge.

The existing global audit document at `docs/research/ULMS-global-ecosystem-research-and-implementation-audit-2026-12-20.md` still states **39 In progress / 52 Planned** in its 2026-12-21 refresh section. That is an internal one-module discrepancy and must be reconciled against the catalogue and `apps/web/src/module-catalog-data.ts` before the audit document is treated as the current count.

The recovered repository's main-branch catalogue `DOCS/ULMS-91-Module-Catalog.md` still states **12 In progress / 79 Planned / 0 fully implemented and verified** (catalogue date 2026-12-19). Its open documentation PRs contain additional proposed snapshots (including 20/71 and 27/64), but those are unmerged branch states and are not mainline evidence.

**Required reconciliation rule:** never copy a status total from a PR description, historical roadmap, or companion repository into the other repository without recalculating all 91 unique module rows and checking the frontend mirror. Keep code, CI, tests, and live acceptance evidence repository-specific. A mirrored catalogue is not code parity.

## 2. What the mainline evidence supports

The development README and module catalogue describe substantial foundations and partial vertical slices in the following areas:

- **Frontend:** React, TypeScript, Vite and Tailwind workspace foundation; role/domain navigation; 91-module explorer; accessible shared components; MAC/MAD and PWA/device interface foundations.
- **Backend:** NestJS/Fastify API, OpenAPI and domain-service foundations; tenant-aware request context; academic, admissions, enrollment, gradebook and results APIs.
- **Persistence:** MongoDB-native driver boundary, versioned migrations, tenant-scoped repositories, replica-set transaction wrapper and transactional outbox/dispatcher.
- **Identity/security:** OIDC/session and tenant-membership foundations, RBAC/ABAC and privileged-access controls, MFA step-up and audit components. Provider rollout and complete operational authorization coverage remain acceptance gates.
- **Academic and learning:** academic calendar/term lifecycle, organizational hierarchy, curriculum/course/offering, admissions/enrollment, assessments, gradebook, moderation, immutable result snapshots, attendance and discussion policy/workflow foundations.
- **Institutional operations:** finance reconciliation and scholarship/waiver policy slices; student profile and notification/inbox foundations; library and communications workstreams.
- **Platform ecosystem:** MAC/MAD, configuration and tenant-governance foundations; developer API metadata, agents/approvals, analytics metric definitions, PWA and offline/device work.

These are not 40 completed modules. The canonical catalogue records every in-progress module as partial/active until its own acceptance criteria are met. The current README explicitly records **0 whole modules fully implemented and verified**. Do not equate routes, policy helpers, static UI, tests for one slice, or a draft PR with an end-to-end operational module.

## 3. Global ecosystem research findings and ULMS implications

### 3.1 Higher-education and LMS capability benchmarks

| Reference ecosystem | Research finding | ULMS application |
|---|---|---|
| Moodle | Mature course activities, role-aware teaching/learning workflows, multilingual operation and a broad plugin ecosystem. | Benchmark course authoring, activity lifecycle, gradebook, accessibility and extension governance. Reuse concepts and standards; check GPL obligations before copying source. |
| Canvas LMS | Mature course, assignment, grading and integration workflows with a large API ecosystem. | Benchmark instructor/student workflows, API ergonomics, grade exchange and integration lifecycle. Review AGPL obligations before source reuse. |
| Open edX | Separates learner LMS and authoring Studio; uses documented APIs, independently deployed applications and React micro-frontends. | Benchmark specialist workspaces, independently versioned frontend surfaces and stable service contracts without replacing the approved NestJS/MongoDB backend. |
| Sakai | Higher-education-oriented course sites, assessment, collaboration and institutional workflows. | Benchmark university teaching and collaboration requirements; evaluate exact licence and component before reuse. |
| D2L Brightspace | Its September 2026 announcement describes a transition away from LTI 1.1 toward LTI 1.3. | Treat secure modern interoperability as a baseline; avoid building new integrations around deprecated LTI 1.1. |
| Frappe Education / ERPNext | Education ERP workflows include admissions, student/teacher administration, fees, scheduling and attendance. | Benchmark operational completeness across registrar, finance and HR; verify source licensing for each component before reuse. |

Sources: MoodleDocs https://docs.moodle.org/503/en/About_Moodle ; Open edX architecture https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html ; Open edX extension points https://docs.openedx.org/projects/edx-platform/en/latest/concepts/extension_points.html ; D2L announcement https://www.d2l.com/newsroom/d2l-announces-security-enhancements-with-retirement-of-lti-1-1-support/.

### 3.2 Interoperability standards

Prioritize adapters and versioned contracts for the relevant 1EdTech standards:

- **Edu-API:** higher-education enterprise data exchange between student information systems, LMSs and campus applications (organizations, courses, enrollments and outcomes).
- **LTI 1.3 / LTI Advantage:** secure launch and identity/context exchange for external learning tools; Assignment and Grade Services, Names and Role Provisioning Services and Deep Linking where appropriate.
- **QTI 3:** portable assessment items, tests and results.
- **Caliper Analytics:** interoperable learning activity events.
- **CASE:** competencies, curriculum outcomes and academic standards.
- **Common Cartridge:** course/content portability.
- **Open Badges 3 and Comprehensive Learner Record:** portable, verifiable achievements and learner records.
- **OneRoster:** optional adapter for partners whose existing systems use the K–12 roster/grade exchange model; do not treat it as a substitute for higher-ed Edu-API.

Primary sources: 1EdTech standards directory https://standards.1edtech.org/ ; Edu-API https://www.1edtech.org/standards/edu-api ; LTI 1.3 https://www.imsglobal.org/spec/lti/v1p3 ; LTI Advantage https://standards.1edtech.org/lti/guides/implementation_guide/implementation-guide.

### 3.3 Multi-tenant security and MongoDB

The OWASP multi-tenant guidance emphasizes cross-tenant leakage, tenant impersonation, insecure background jobs, noisy-neighbor exhaustion, insecure onboarding/offboarding and audit gaps. For ULMS this means:

1. Derive tenant context from a verified principal/membership or explicitly authorized service identity. Never trust a client-supplied tenant ID as authority.
2. Enforce tenant scope in HTTP, WebSocket, repository, cache, object-storage, worker, event, webhook and device paths.
3. Classify work as tenant-scoped, global or explicitly cross-tenant; re-authorize at the consumer when delayed work executes.
4. Scope idempotency, retries, dead-letter access, quotas and audit events by tenant where effects are tenant-specific.
5. Exercise the real deployed role and connection/pooling path in cross-tenant negative tests.
6. Use MongoDB multi-document transactions only where atomicity across documents/collections is required; keep transaction callbacks bounded and retry-safe.
7. Test failover, rollback, restore and tenant-isolated recovery rather than treating replica-set connection success as full resilience acceptance.

Sources: OWASP Multi-Tenant Application Security Cheat Sheet https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html ; MongoDB Transactions https://www.mongodb.com/docs/manual/core/transactions/ ; MongoDB multi-tenant architecture https://www.mongodb.com/docs/atlas/build-multi-tenant-arch/.

### 3.4 Accessibility, PWA and offline operation

- Adopt **WCAG 2.2** as the design and test target for all role-based workspaces: keyboard operation, visible focus, target size, semantics, contrast, accessible names, error identification and assistive-technology testing.
- Treat PWA installability and offline shell caching separately from durable offline business operations.
- Keep protected API responses and sensitive learner data out of generic static caches.
- Use tenant- and subject-partitioned durable queues, stable mutation IDs, idempotent server processing, explicit conflict states and user-visible sync status.
- Background Sync is not universally supported. Provide foreground retry and a visible pending/error state when the browser lacks the capability.
- Offline writes must not silently bypass current permissions, academic deadlines, financial controls or server-side concurrency checks.

Sources: W3C WCAG 2.2 https://www.w3.org/TR/WCAG22/ ; MDN offline/background operation https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation.

### 3.5 Privacy, governance and responsible AI

Maintain a jurisdiction-aware compliance matrix rather than asserting blanket compliance. For EU deployments, assess GDPR purpose limitation, data minimization, lawful basis, retention, data-subject rights, processor/subprocessor controls, international transfers and breach handling. Assess AI Act obligations for each AI use case and deployment role; do not assume every educational AI feature has the same risk classification.

For the AI Gateway and governed agents, require purpose-bound access, least-privilege tool grants, tenant-bound retrieval, explicit human approval for consequential academic/financial/security actions, immutable decision/audit evidence, model/provider provenance, bounded execution, rate/cost limits and safe failure/revocation. Agents must not be able to grant themselves permissions or bypass institutional policy.

## 4. Parallel execution priorities — no module scope removed

Continue current delivery branches while opening work on planned modules through dependency-aware, non-conflicting slices:

1. **Identity and platform foundations:** complete IAM-001–IAM-008 and PLT-001–PLT-006 operational paths, including provider lifecycle, tenant provisioning saga, configuration persistence, authorization provisioning, audit coverage and production secret-provider integration.
2. **Academic and learning verticals:** finish calendar/term integration, timetable/room scheduling, course learning workspace, content, activities, assignments/submissions, assessment attempts, gradebook, attendance and discussions.
3. **Records and people:** grade entry, independent review, results publication, official records/transcripts, student/staff profiles, responsibilities, assignments and credential documents.
4. **Finance and institutional operations:** fee schedules, student ledger, payment adapters, receipts, waivers, refunds, settlement/reconciliation, library catalogue/holdings/circulation, notices and audience delivery.
5. **MAC/MAD and ecosystem:** tenant administration, configuration and Vercel synchronization, security policy controls, demo-data lifecycle, authoritative health/alerts, integration/provider administration, developer credentials/quotas, extension lifecycle, analytics and reporting.
6. **Offline, devices and reliability:** finish queue/server replay, conflict-resolution UI, device registration/authorization, observability, backup/restore drills, disaster recovery and regional readiness.

Every slice must identify its canonical module ID, dependencies, API/data/UI boundaries, authorization and tenant tests, migrations, audit/outbox behavior, documentation and exact-head CI evidence. Avoid duplicate work by inspecting open PRs and active branches before creating a new one. Do not merge a draft or an unverified PR simply to increase a progress count.

## 5. Dual-repository reconciliation rules

The repositories are one product but have different code histories, layouts, toolchains and documentation casing. The recovered repository has meaningful original API/security/Gradebook/replica-set work; the development repository has the broader 91-module programme and whole-project frontend. Preserve both.

- Reconcile by path and subsystem, not by replacing one tree with the other.
- Keep `DOCS/` versus `docs/` differences deliberate and case-sensitive.
- Keep Node/pnpm versions, lockfiles, scripts and CI aligned to each repository's actual workspace.
- Port behavior and tests using each repository's native conventions; do not blindly cherry-pick incompatible files.
- Keep a parity register with per-file disposition, commit references, tests and unresolved differences.
- Synchronize module catalogues only after verifying 91 unique IDs, all 16 workstreams, dependencies and the frontend mirror.
- Do not claim code parity or production readiness from a documentation mirror.

## 6. Acceptance gate and reporting format

A module may be marked **Verified** only when its module-specific acceptance criteria pass across:

- complete user journey and role-specific UI;
- authenticated API and server-side authorization;
- tenant isolation, including negative tests;
- MongoDB schema, indexes, migrations and transaction/concurrency behavior;
- audit and transactional outbox/event delivery where required;
- integration/provider behavior and idempotent failure recovery;
- automated tests, exact-head CI/security checks and accessible browser verification;
- operational monitoring, backup/restore and deployment controls where applicable;
- synchronized documentation and traceability.

The next audit must publish separate counts for Planned, In progress, Implemented-unverified, Verified, Blocked and Deferred, with commit/PR/test evidence and an explicit denominator. Until then, retain the catalogue's honest statement of **0 fully implemented and verified whole modules**.

## 7. Research references

- OWASP Multi-Tenant Application Security: https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
- MongoDB Transactions: https://www.mongodb.com/docs/manual/core/transactions/
- 1EdTech Standards: https://standards.1edtech.org/
- 1EdTech Edu-API: https://www.1edtech.org/standards/edu-api
- 1EdTech LTI 1.3: https://www.imsglobal.org/spec/lti/v1p3
- W3C WCAG 2.2: https://www.w3.org/TR/WCAG22/
- MDN PWA offline/background operation: https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation
- MoodleDocs: https://docs.moodle.org/503/en/About_Moodle
- Open edX architecture: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html
- Open edX extension points: https://docs.openedx.org/projects/edx-platform/en/latest/concepts/extension_points.html
- D2L LTI 1.1 retirement announcement (2026-09-24): https://www.d2l.com/newsroom/d2l-announces-security-enhancements-with-retirement-of-lti-1-1-support/

---
**Status:** Research/reconciliation addendum prepared on a dedicated branch. It does not change module implementation status, merge application code, or certify production readiness.


## 8. Updated standards and platform research — source check 2026-12-21

This source check confirms the following implementation priorities against current primary documentation:

### Higher-education interoperability

- **Edu-API v1.0 is Final** in the 1EdTech standards portal. It is designed to exchange core higher-education enterprise data between administration and teaching/learning systems. ULMS should define an Edu-API adapter around organizations, persons, courses, enrollments and outcomes, preserving ULMS canonical IDs and tenant authority.
- **LTI 1.3 and LTI Advantage are Final.** Use secure OAuth 2.0/JWT-based launch and service authentication for external tools. Implement Assignment and Grade Services, Names and Role Provisioning Services and Deep Linking where the product workflows require them.
- **QTI 3.0 is Final.** Prioritize portable assessment item/test import/export and results exchange for assessment and examination domains.
- **Caliper Analytics** provides common learning event vocabulary for analytics and dashboard exchange.
- **Common Cartridge** supports portable course/content packaging; **Open Badges** and **Comprehensive Learner Record** should inform verifiable achievements and learner records.
- Certification is a separate process: using a standard does not itself establish 1EdTech conformance or certification.

Primary references:
- Edu-API overview and v1.0 portal: https://www.1edtech.org/standards/edu-api and https://standards.1edtech.org/edu-api/
- 1EdTech standards catalogue: https://standards.1edtech.org/
- LTI and LTI Advantage: https://www.1edtech.org/standards/lti and https://standards.1edtech.org/lti/guides/implementation_guide/implementation-guide
- QTI and QTI 3: https://www.1edtech.org/standards/qti and https://www.1edtech.org/standards/qti/index

### Multi-tenant architecture and security

OWASP's multi-tenant security guidance calls out cross-tenant leakage, tenant impersonation, and failures at data, cache, storage and compute boundaries. ULMS must enforce trusted tenant context across HTTP, WebSockets, background jobs, event consumers, caches, object storage, provider adapters and offline/device synchronization. Tenant ID values supplied by clients remain selection hints, not authority. Test negative cross-tenant cases against the real MongoDB/HTTP and worker paths.

MongoDB Atlas documentation distinguishes database-per-tenant and shared-collection designs and warns that shared-collection tenant separation is logical and must be enforced by the application tier. ULMS should retain its tenant-scoped collection/repository strategy, verify the chosen isolation model against scale and contractual needs, and avoid treating a tenant field alone as a security boundary. Multi-document transactions should be reserved for operations requiring atomicity across documents; MongoDB supports transactions on replica sets and sharded clusters.

References:
- OWASP Multi-Tenant Application Security: https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
- MongoDB Atlas multi-tenant architecture: https://www.mongodb.com/docs/atlas/build-multi-tenant-arch/
- MongoDB transactions: https://www.mongodb.com/docs/manual/core/transactions/

### Accessibility, privacy and governance

- **WCAG 2.2 is a W3C Recommendation.** Use it as the default accessibility target for the entire responsive/PWA UI, including keyboard access, visible focus, target size, labels, contrast, status announcements and error handling.
- For EU deployments, GDPR principles require lawful, fair and transparent processing, purpose limitation, data minimisation and storage limitation, among other safeguards. Build data classification, retention schedules, consent/lawful-basis records where applicable, data-subject workflows, processor inventories and audit evidence into institutional governance.
- Assess AI Act applicability per system, intended purpose, provider/deployer role and deployment context. Do not blanket-label every AI feature as high-risk or claim compliance from a policy document alone. Educational AI that influences access, evaluation or learning outcomes needs a documented legal classification and human-oversight analysis before release.

References:
- W3C WCAG 2.2: https://www.w3.org/TR/wcag/
- European Commission GDPR principles: https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en
- European Commission AI Act: https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai

### Product architecture benchmarks

Open edX's current architecture documentation describes independently deployed applications and micro-frontends communicating through stable documented APIs. This supports ULMS's specialist workspaces and modular frontend approach. Use that architectural lesson without abandoning the approved ULMS React/Vite frontend, NestJS/Fastify domain API or MongoDB-native data foundation.

Reference: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html

### New MAC-004 implementation work

The separate development branch `feat/mac-004-provider-infrastructure-governance` begins MAC-004 in parallel with existing work. It adds a tested, immutable, metadata-only provider registration policy with explicit platform/tenant scope, secret-reference-only configuration, bounded capabilities and independently approved lifecycle transitions. It does **not** yet provide a durable provider registry, MAC API/workspace, concrete connectors, infrastructure orchestration, audit/outbox integration or MAD health telemetry. Its status remains In progress and must not be reported as operational completion until those acceptance gates pass.


### EU AI Act: education-specific classification and timing update

The European Commission's AI Act Service Desk identifies education use cases that can be high-risk under Annex III, including AI used to determine admission/access or assign learners, evaluate learning outcomes (including grading that affects summative outcomes), assess the level of education a person may access, and monitor/detect prohibited behaviour during tests. ULMS must maintain a per-feature intended-purpose and role assessment; a generic AI assistant that drafts study material is not automatically equivalent to an admissions or grading decision system.

As of this 2026-12-21 source check, the Commission's updated timeline following the 2026 AI Omnibus agreement states that Annex III high-risk obligations apply from **2 December 2027**, while Annex I product-related high-risk obligations apply from **2 August 2028**. General application began on 2 August 2026, with earlier AI literacy/prohibition and GPAI obligations already applying. ULMS should not misstate the Annex III date as August 2026.

ULMS control requirements: maintain an AI-system inventory, intended-purpose statement, provider/deployer role, risk classification rationale, data and model provenance, human-oversight and override process, learner/guardian notices where applicable, logging/retention, quality/bias monitoring, incident process and procurement/provider documentation. Admission, summative grading, placement and exam-proctoring AI must not autonomously make consequential decisions without the legally required governance and meaningful human review.

References:
- AI Act education and vocational training use cases: https://ai-act-service-desk.ec.europa.eu/en/education-and-vocational-training
- Annex III: https://ai-act-service-desk.ec.europa.eu/en/ai-act/annex-3
- Commission AI Act framework and updated timeline: https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai
- Implementation timeline: https://ai-act-service-desk.ec.europa.eu/en/ai-act/timeline/timeline-implementation-eu-ai-act


## Global ecosystem research — primary-source refresh

The following research is mapped to concrete ULMS architecture and implementation decisions. This is a prioritized source register, not a claim that every external standard is already implemented or certified.

#### 1. Higher-education and learning-platform benchmarks

- **Moodle:** its architecture uses a core plus typed plugin system, with consistent permission, configuration and upgrade handling. ULMS should preserve its own modular domain architecture while requiring every extension to have a stable contract, permission model, lifecycle, migration strategy and compatibility policy.
  - https://docs.moodle.org/dev/Moodle_architecture
- **Open edX:** documents stable APIs between core and independently deployed applications, and React micro-frontends for learner-facing functions. This validates ULMS's specialist workspace direction, but does not justify changing the approved React/Vite + NestJS/Fastify + MongoDB-native stack.
  - https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html
  - https://docs.openedx.org/en/latest/developers/concepts/platform_overview.html
- **Canvas and D2L Brightspace:** remain relevant institutional workflow and integration benchmarks. Benchmark course/assignment/gradebook, role-based workspaces, LTI launch, APIs, accessibility and administrator controls rather than copying their UI or architecture.

#### 2. Interoperability and portability

- **1EdTech Edu-API v1.0** is listed as Final and targets standardized exchange between higher-education administrative systems and teaching/learning systems. Prioritize a versioned adapter for institution/person/course/enrollment/outcome exchange, with ULMS canonical identifiers and strict tenant authority.
  - https://standards.1edtech.org/edu-api/
  - https://www.1edtech.org/standards/edu-api
- **LTI 1.3 Core** is listed as Final. Use its secure tool-launch and service-integration model for external learning tools. Add LTI Advantage services (Deep Linking, Assignment and Grade Services, Names and Role Provisioning) only where workflows require them.
  - https://standards.1edtech.org/lti/
- **QTI 3.0** supports portable assessment items/tests and results workflows. Build controlled import/export, validation, accessibility and version mapping for assessment modules.
  - https://www.1edtech.org/standards/qti
  - https://www.imsglobal.org/spec/qti/v3p0/impl/
- **Caliper Analytics 1.0** supplies a common event vocabulary for learning activity measurement. Map ULMS learning events through an event adapter; do not make analytics depend on vendor-specific payloads.
  - https://www.imsglobal.org/caliper/caliperv1p0/ims-caliper-analytics-implementation-guide
- **Common Cartridge, Open Badges and Comprehensive Learner Record** should inform course portability and verifiable learner achievements. Certification/conformance must be tested separately; merely supporting a data format does not establish certification.

#### 3. Multi-tenant security and identity

OWASP identifies cross-tenant leakage, tenant impersonation, tenant-context injection, cache/storage/queue isolation and noisy-neighbour resource exhaustion as key multi-tenant risks. ULMS must derive tenant authority from verified identities and server-side membership, and enforce it consistently across HTTP, WebSockets, background jobs, event consumers, caches, object storage, integration providers and offline sync. Client-supplied tenant identifiers are selectors, never authorization proof.
- https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html

Security acceptance should include negative cross-tenant tests for every data path, tenant-aware rate/concurrency limits, explicit cross-tenant service identities, scoped object storage, and audit evidence for privileged cross-tenant operations.

#### 4. MongoDB-native architecture and operational reliability

MongoDB Atlas documents two common approaches: separate databases for smaller numbers of tenants with varied/strict isolation requirements, or shared collections for large and structurally uniform tenant populations. In the shared-collection model, tenant segmentation is logical and must be enforced by the application tier. ULMS should preserve its explicit tenant-scoped repository conventions and validate them with real replica-set integration tests rather than treating a tenant field as a security boundary.
- https://www.mongodb.com/docs/atlas/build-multi-tenant-arch/

MongoDB multi-document transactions are available on replica sets and sharded clusters. Use them where a workflow needs atomicity across documents (for example state transition + audit + outbox); avoid transactions as a substitute for sound document design.
- https://www.mongodb.com/docs/manual/core/transactions/
- https://www.mongodb.com/docs/manual/core/transactions-production-consideration/

#### 5. Accessibility, offline and device continuity

- **WCAG 2.2** is a W3C Recommendation. Make it the default acceptance target across every ULMS workspace, dashboard, modal, data table, form, chart and PWA state. Include keyboard operation, visible focus, contrast, accessible names, error announcements and non-pointer operation.
  - https://www.w3.org/TR/wcag/
- **Background Sync** can defer service-worker work until connectivity returns, but MDN marks the API as limited availability. ULMS offline synchronization must therefore retain a foreground retry/reconciliation path and must not depend on Background Sync being present.
  - https://developer.mozilla.org/en-US/docs/Web/API/Background_Synchronization_API

#### 6. Privacy and AI governance

For EU deployments and processing of EU residents' data, the GDPR principles include lawfulness, fairness and transparency, purpose limitation, data minimisation and storage limitation. Convert these into institutional data classification, lawful-purpose records, retention schedules, data-subject workflows, processor inventories and audit evidence.
- https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en

AI Act classification depends on intended purpose and context. Certain education use cases—including determining access/admission, evaluating learning outcomes, assessing education level and monitoring prohibited behaviour during tests—are listed as high-risk categories. ULMS must classify each AI feature individually; advisory information chatbots and tools that do not determine or materially influence access/outcomes may be treated differently. Require human oversight, traceability, risk controls and legal review where applicable; do not claim blanket compliance.
- https://ai-act-service-desk.ec.europa.eu/en/education-and-vocational-training
- https://ai-act-service-desk.ec.europa.eu/en/ai-act/annex-3
- https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai

#### 7. Operational metrics and service reliability

The new MAD-003 policy foundation defines bounded SLI/SLO evaluation for availability, error rate and p95 latency. It deliberately reports stale or low-sample telemetry as unknown. Next implementation stages are source instrumentation, durable rollups, versioned SLO registry, MAD charts, alert routing, incident workflow, and replica-set/load/browser acceptance. Never represent a policy evaluator as measured production uptime.

### Global research-to-workstream map

| Research domain | ULMS implementation targets |
|---|---|
| LMS / course delivery | LRN-001–LRN-008, ACA-004–ACA-006 |
| Assessment portability | ACA-008, LRN assessment, REC results |
| Higher-ed enterprise exchange | INT-001, DEV APIs, ACA/REC/PPL |
| Identity and tenant security | IAM-001–IAM-008, PLT-001, MAC |
| Finance and payments | FIN-001–FIN-007, INT-004 |
| Libraries and resources | LIB-001–LIB-005 |
| Communications | COM-001–COM-005 |
| Developer/extension ecosystem | DEV-001–DEV-004 |
| PWA and device continuity | OFF-001–OFF-004 |
| Platform administration | MAC-001–MAC-005, MAD-001–MAD-005 |
| Reliability and disaster recovery | OPS-001–OPS-006, MAD-003–MAD-004 |
| Privacy and governed AI | IAM, REC, ACA, analytics and platform governance |

No source above proves a ULMS feature is implemented. Product comparisons guide requirements; repository code, tests, security evidence and accepted end-to-end workflows determine implementation status.

## Recovered repository checkpoint after MAC-004 merge — 2026-12-21

- Recovered main is now `ee178c4bd5b4feafad166dc4e5326569582b4c55`.
- PR #307 (MAC-004 integration and infrastructure administration policy foundation) has merged after its exact-head CI, repository governance, dependency vulnerability audit and CodeQL all passed.
- A fresh row count of `DOCS/ULMS-91-Module-Catalog.md` is **13 In progress / 78 Planned / 0 whole modules verified complete**.
- MAC-004 remains a partial policy/authorization foundation. Durable registry, provider execution, infrastructure orchestration, audit/outbox, MAD telemetry and replica-set/browser acceptance remain open.
- This repository remains independently governed from `developulms/ulms`; the two code histories are not declared semantically equivalent.


## Cross-repository checkpoint after development MAD-003 merge — 2026-12-21

- `developulms/ulms` main: `5bfe25faaca9922be37383a897348445e7b72d90`; 91 modules, **42 In progress / 49 Planned / 0 whole modules verified complete**. MAC-004 and MAD-003 policy foundations are merged there.
- `helloinnovators4/ulms` main: `ee178c4bd5b4feafad166dc4e5326569582b4c55`; 91 modules, **13 In progress / 78 Planned / 0 whole modules verified complete**. MAC-004 policy and privileged authorization foundation PR #307 is merged there.
- The two repositories remain separate implementation histories. Different module totals and different code footprints are not proof of parity or a reason to overwrite either repository.
- MAD-003's SLI/SLO policy increment has been merged only into the development repository at this checkpoint. The recovered repository has not yet received that increment.
- Both catalogues preserve all 91 modules and 16 workstreams. Whole-module completion remains evidence-gated; neither count treats partial policy work as completed modules.
