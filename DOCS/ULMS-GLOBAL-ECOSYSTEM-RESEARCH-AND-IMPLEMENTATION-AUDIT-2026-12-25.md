# ULMS global ecosystem research and implementation checkpoint — 2026-12-25

> Scope: evidence-based repository checkpoint and research crosswalk for the ULMS 91-module programme and 16 workstreams.
> Primary: https://github.com/developulms/ulms
> Companion: https://github.com/helloinnovators4/ulms
> A roadmap label, policy helper, UI route, scaffold, migration, isolated test, draft PR or green CI run is not whole-module acceptance.

## 1. Executive implementation status

The primary repository's canonical docs/modules/catalog.md is the status authority. The latest inspected catalogue contains **91 atomic modules across 16 workstreams: 91 In Progress, 0 Planned, 0 fully implemented and verified, and 0 production-accepted**. In Progress includes partially implemented and active modules; it does not mean all 91 have complete workflows.

The companion repository has its own architecture, code layout, security and database acceptance history. Its older module snapshots and source code must be reconciled by stable module ID and capability evidence, not overwritten by a blind mirror. Catalogue synchronization does not imply source-code or runtime parity.

### Evidence-backed implementation inventory

| Area | Present in primary repository | Still not accepted |
|---|---|---|
| Frontend | React/TypeScript/Vite/Tailwind shell, role/domain workspaces, module explorer, accessible shared UI primitives, MAC/MAD and PWA/device interface foundations | Full live API-connected workflow coverage, browser/device E2E and WCAG 2.2 human acceptance for all modules |
| API/domain | NestJS/Fastify API, OpenAPI, tenant-aware request context; academic hierarchy/calendar/curriculum/course/offering, admissions/enrolment, Gradebook/results and selected learning/people slices | Full domain lifecycle integration and complete authorization/replica-set/browser acceptance |
| Identity/security | OIDC/PKCE/token validation foundations, tenant membership and authorization boundaries, RBAC/ABAC, privileged step-up/grants and audit components | Production IdP provisioning, complete route/worker/cache/search/export coverage, session lifecycle and full policy operations |
| MongoDB | Official driver boundary, tenant-scoped persistence, versioned migrations, replica-set transaction wrapper and transactional outbox/dispatcher | Production least-privilege role proof, all-domain cross-tenant HTTP tests, failover/retry/concurrency and backup/restore drills |
| Academic/learning | Calendar/term, organization hierarchy, curriculum/catalogue/offering, admissions/enrolment, assessment/Gradebook/results; learning course-space, content, assignment/submission and activity/telemetry slices | Complete academic progression, timetable, learning-content delivery, feedback and end-to-end learner/faculty journeys |
| Records/people | Student profile and records lifecycle slices, staff/personnel policy and assignment foundations | Full consent/privacy, records retention, staff workload/availability and browser acceptance |
| Finance/library | Fee/payment/refund/ledger/reconciliation and scholarship policy foundations; library catalogue/circulation/fines foundations | Authoritative posting, verified settlement/refunds, durable circulation/holds, approvals and complete reports |
| MAC/MAD | Privileged control/policy foundations, provider registry and metadata-only deployment/topology policies; dashboard health/metric policy and read-only views | Fully persisted control plane, vault-backed credentials, actual provider execution/sync/rollback, authoritative telemetry, alerts and operational SLOs |
| Communications | Notification/inbox/preferences and message/announcement contract/policy foundations | Audience-safe durable delivery, retry/receipt, consent enforcement and API/UI journeys |
| Integrations/developer | Event/outbox, webhook verification, provider contracts, API credential/SDK/extension metadata policies | Runtime gateway, secret lifecycle, provider connectors, durable webhooks, quota reservation, signed artifacts and sandbox execution |
| Offline/device | PWA installable shell, scoped local-cache and sync/device policy foundations | Encrypted durable queue, server replay, conflict UI, trusted device lifecycle and real-device recovery tests |
| Operations/analytics | Worker envelopes/privileged worker identity, telemetry/alert/backup/recovery policies, governed analytics/search/export policies | Durable worker runtime, telemetry ingestion/history, incident/restore execution, search index/worker, export artifacts and delivery |

Recent source-backed examples include PLT-001 tenant-safety policy/runtime foundation; PPL-001 student-profile API and UI slice; FIN-002 balanced-ledger/reversal policy; PPL-004 staff assignment/availability policy; COM-005 communication-preference policy; ANA-002 governed metric definitions; OPS-001 hardened tenant-bound worker envelope and privileged worker identity; OFF-002 scoped offline-cache list/delete; and MAC provider/topology policy foundations. These remain partial until their own acceptance gates pass.

## 2. Global research mapped to the 16 workstreams

| Workstream | Research focus | First-party ULMS outcome |
|---|---|---|
| 01 Platform and tenant foundations | SaaS tenancy, tenant provisioning, policy/configuration, resilience | Immutable tenant context, tenant registry, isolation and provisioning sagas |
| 02 Identity and access | OAuth/OIDC security, MFA, zero trust, privacy | Native identity/session lifecycle, RBAC/ABAC, step-up and audit |
| 03 MAC | Control planes, privileged operations, secret management | Native platform control plane, independent approvals, configuration and deployment governance |
| 04 MAD | SRE, OpenTelemetry, SLI/SLO and incident management | Authoritative health, tenant/service/resource/financial metrics and alerts |
| 05 Admissions | Higher-education intake, eligibility and human review | Application-to-offer and audited student handoff |
| 06 Academic administration | Academic calendars, curriculum, competency frameworks and scheduling | Organization, terms, programme, curriculum, course, offering, enrolment and timetable |
| 07 Gradebook and results | Assessment governance, moderation and immutable records | Native grading, moderation, result snapshots, release/revocation and progression |
| 08 Learning and assessment | Learning design, content lifecycle and assessment delivery | Native course spaces, content, activities, assignments, assessment and feedback |
| 09 Finance | Double-entry accounting, payment security and settlement | Fees, invoices, ledger, settlement, refunds, reconciliation and controls |
| 10 Library | NISO circulation/resource sharing and ISO 28560 RFID | Native catalogue, holdings, circulation, reservations, fines and optional device adapters |
| 11 Student services | Advising, support, case management and privacy | Student services, cases, advising and service requests |
| 12 Staff and faculty | HR lifecycle, workload and scheduling | Staff profiles, appointments, assignments, availability and approvals |
| 13 Communication | Durable messaging, deliverability and consent | Notices, announcements, messaging, audience resolution, delivery and receipts |
| 14 Reporting and analytics | Data governance, event semantics and privacy-safe statistics | First-party analytics, lineage, reporting, secure exports and search |
| 15 PWA and offline | W3C web platform, local data security and synchronization | Install/update, scoped persistence, durable sync and explicit conflict resolution |
| 16 Device SDK and integrations | Secure device lifecycle, webhook/event patterns and extensibility | ULMS Device SDK, developer APIs, extension registry and capability-based adapters |

## 3. Research findings and architectural decisions

### Interoperability without dependency lock-in
1EdTech's portfolio covers Edu-API, LTI, OneRoster, QTI, CASE, Caliper, Common Cartridge, CLR and Open Badges. These are optional compatibility targets. ULMS core domain models, workflows, credentials and events remain first-party and must run when external adapters are disabled.

### Learning-platform architecture
Open edX documents a modular platform with a central platform, independently deployed applications and React micro-frontends. Reuse the lesson of stable service contracts and modular ownership; do not copy its Python/Django implementation into ULMS's approved NestJS/TypeScript stack.

### Tenant security
Tenant context must derive from authenticated identity and membership, never an arbitrary client-supplied tenant header. Re-establish and re-authorize tenant scope in workers, event consumers, caches, search, files and exports. Cross-tenant platform operations require explicit, narrow and audited system authority.

### MongoDB correctness
Use single-document atomicity where it fits the aggregate; use multi-document transactions for cross-collection invariants. Change Streams can propagate committed database changes but do not replace a transactional outbox, consumer idempotency, durable retries or replay controls.

### Accessibility, privacy and AI governance
Use WCAG 2.2 as the accessibility target, with automated tests plus keyboard, screen-reader, zoom and mobile testing. Treat privacy as a domain invariant: purpose limitation, minimization, access logging, retention, export/deletion workflows and tenant-specific legal configuration.

Classify AI capabilities by intended purpose and jurisdiction. Education use cases affecting admission/access, learning-outcome evaluation or certain examination/proctoring decisions may trigger high-risk obligations under the EU AI Act. Not every AI feature is automatically high-risk. Require human oversight, traceability, documented risk controls and legal review before deployment.

### Observability and operations
OpenTelemetry provides vendor-neutral traces, metrics and logs; it is not itself a storage, alerting or dashboard backend. ULMS must own telemetry retention, access, data quality, SLO definitions and MAD's authoritative operational metrics. Backups are not accepted until restore drills and measured RPO/RTO are evidenced.

## 4. Research source register

- 1EdTech standards: https://standards.1edtech.org/ and https://www.1edtech.org/standards/details
- Edu-API v1.0: https://standards.1edtech.org/edu-api/specifications/standards/v1p0/
- QTI 3.0.1 implementation guide: https://www.imsglobal.org/spec/qti/v3p0/impl/
- Open edX platform architecture: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html
- OWASP Multi-Tenant Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
- OAuth 2.0 Security Best Current Practice (RFC 9700): https://www.rfc-editor.org/rfc/rfc9700.html
- W3C WCAG 2.2: https://www.w3.org/TR/WCAG22/
- GDPR principles: https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en
- EU AI Act education and vocational training: https://ai-act-service-desk.ec.europa.eu/en/education-and-vocational-training and https://ai-act-service-desk.ec.europa.eu/en/ai-act/annex-3
- MongoDB transactions: https://www.mongodb.com/docs/manual/core/transactions/
- MongoDB Change Streams: https://www.mongodb.com/docs/manual/changestreams/
- OpenTelemetry concepts: https://opentelemetry.io/docs/what-is-opentelemetry/
- NISO NCIP: https://www.niso.org/standards-committees/ncip
- ISO 28560-1: https://www.iso.org/standard/85148.html
- UCISA Higher Education Reference Models: https://www.ucisa.ac.uk/Communities/Enterprise-Architecture/HERM
- EDUCAUSE Higher Education Reference Models: https://library.educause.edu/resources/2021/9/the-higher-education-reference-models
- Moodle architecture: https://docs.moodle.org/dev/Moodle_architecture
- Open edX self-managed deployment: https://openedx.org/get-started/self-managed/
- Frappe Education/ERPNext: https://docs.frappe.io/erpnext/education-module-in-erpnext

Research informs design; it does not establish standards conformance, certification, legal compliance or production readiness.

## 5. Parallel execution plan and dependency controls

1. **Security and platform:** complete immutable tenant context across HTTP, workers, events, storage, cache and search; deny-by-default authorization; route inventory; production identity/session lifecycle.
2. **Data and operations:** least-privilege MongoDB runtime role; replica-set rollback, retries, election, cross-tenant negative and concurrent uniqueness tests; backup/restore and disaster recovery drills.
3. **Academic vertical slices:** admissions-to-student handoff; timetable dependencies; learning content/activity/assignment/assessment; Gradebook-to-transcript/progression; student/staff lifecycle.
4. **Finance and library:** durable ledger and compensating reversals; verified provider events; payment/refund/reconciliation; circulation/hold concurrency and audited fines.
5. **MAC/MAD:** persistent configuration registry, vault-backed secret references, provider execution, Vercel drift/sync/rollback, tenant provisioning saga and authoritative health/resource/finance telemetry.
6. **Communications and analytics:** audience-safe announcements, durable delivery/retry; first-party learning events; source authorization; search/index workers, lineage and encrypted export artifacts.
7. **Offline/device and developer platform:** classification-aware tenant/device partitioning, encryption, idempotent replay, explicit conflict resolution, device registration/revocation, SDK and extension lifecycle.
8. **Frontend and documentation:** connect workspaces to real APIs; preserve truthful unavailable states; complete WCAG 2.2 and browser/device journeys; keep both repository registers synchronized.

Never bypass identity, tenant isolation, audit, financial integrity or human approval to accelerate dependent features.

## 6. Shared whole-module acceptance standard

A module is complete only after real user journeys; authenticated tenant-scoped APIs; authoritative persistence and migrations/indexes; RBAC/ABAC and audit/outbox; idempotency/concurrency/failure recovery; unit and contract tests; HTTP plus MongoDB replica-set integration and cross-tenant negative tests; browser E2E and accessibility; telemetry/runbooks; and synchronized catalogue/docs. Exact-head CI must pass in both repositories. Production acceptance additionally requires live authenticated deployment and operational recovery evidence.

## 7. Two-repository synchronization contract

- Maintain both repositories; do not force-push, overwrite or blindly copy entire trees.
- Compare branch heads, open PRs, migrations, dependency versions, domain contracts, tests and docs before every port.
- Map stable 91-module IDs and acceptance evidence explicitly; adapt implementation to each repository's architecture.
- Keep commit, PR and CI evidence repository-specific. A green check in one repository does not substitute for the other.
- Declare capability parity only after both source implementations and tests are reconciled. Catalogue parity alone is not code/runtime parity.

## 8. Immediate next engineering priorities

- Revalidate all open primary and companion PRs and their exact-head CI before merge.
- Continue strict-input and tenant-boundary hardening already underway.
- Connect policy slices to durable persistence, authenticated APIs, audit/outbox, workers and user interfaces.
- Prioritize vertical slices with real end-to-end acceptance rather than multiplying isolated policy scaffolds.
- Keep the 91-module register at 91 In Progress / 0 Planned / 0 accepted until evidence supports a change.

---
Prepared 2026-12-25 from repository README/catalogue/audit evidence and official public research references. This checkpoint does not claim that open PRs are merged, CI is green, modules are complete, or ULMS is production-ready.

## Live repository execution refresh — 2026-12-25, later checkpoint

### Canonical module and repository status
- Re-read the primary canonical catalogue at `docs/modules/catalog.md`: **91 atomic modules; 91 In progress; 0 Planned; 0 fully implemented and verified; 0 production accepted**. Every row remains in progress because the catalogue records active/partial implementation, not whole-module acceptance.
- A fresh open-PR search returned 70 primary-repository results and 12 companion-repository results (search snapshot; counts are not module counts). All are review/merge workflow inventory, not completion evidence.
- The companion canonical catalogue is `DOCS/ULMS-91-Module-Catalog.md`; it reports the same 91/91 programme label snapshot but has separate source-code, test, merge and acceptance evidence. Never treat mirrored catalogue text as code parity.

### Current parallel PR evidence — primary repository
- **LIB-004 — PR #1144**: strict immutable snapshots for hold requests and every tenant-scoped queue row, duplicate hold/idempotency rejection, hostile reflection/accessor/hidden/sparse-array regression tests. All five observed exact-head workflows passed (ULMS CI, CodeQL, API container, dependency review, repository governance). It remains a draft and unmerged; durable queue sequencing, transactional copy/loan assignment, APIs, audit/outbox, notices, workspaces and replica-set/browser acceptance remain open.
- **ACA-006 — PR #1145**: strict admissions request snapshots and dense bounded qualification-code arrays, with hostile reflection/accessor/hidden/unknown/symbol-field tests. All five observed exact-head workflows passed. It remains a draft and unmerged; applicant-to-student provisioning, prerequisite/capacity/waitlist/fee/timetable coordination and full lifecycle acceptance remain open.
- **PPL-005 — PR #1147**: descriptor-based document metadata snapshots and explicit Proxy rejection across create/release/revocation/persisted records. All five observed exact-head workflows passed. It remains a draft and unmerged; encrypted object storage, scanning, persistence, authorization, retention and full workflows remain open.
- **OFF-004 — PR #1143**: local queue integration for versioned course-progress conflicts, convergence, monotonic retry with fresh idempotency keys and tenant/subject-scoped manual review. Four observed exact-head workflows passed (ULMS CI, CodeQL, dependency review, repository governance); no API-container run was present in the returned run set. It remains a draft stacked on OFF-003/OFF-002; authenticated server version/ETag contract, audit events, review UI and browser/API acceptance remain open.
- **ANA-003 — PR #1146**: strict secure-export metadata snapshots. Initial exact-head CI failed two tests because tests expected proxy records to be accepted while implementation deliberately rejects proxies, and a nested report-column array lacked an explicit Proxy rejection. Corrective commit `61c0a770abe12f0b5adc38410794862cb3c7593e` aligns the tests with fail-closed Proxy rejection and rejects proxied report-column arrays. New exact-head workflow runs had not yet appeared at this checkpoint; validation is pending, not passed.
- PRs remain drafts unless explicitly changed by their owners/review workflow. Do not mark draft PRs merge-ready or merge them merely because checks pass; preserve dependency-stack and scope review.

### Corrective work performed during this refresh
- On branch `feature/ana-export-record-snapshot`, updated `services/api/src/analytics/secure-export-policy.ts` to reject Proxy-backed report-column arrays before reflection.
- Updated `services/api/test/secure-export-policy.test.cjs` so proxy-backed request and trusted-context records are expected to fail closed, matching the strictRecord boundary.
- The changes are committed at `61c0a770abe12f0b5adc38410794862cb3c7593e`; exact-head CI/security validation is pending.
- No module status was promoted, no production deployment was performed, and no credentials or provider settings were changed.

### Research coverage crosswalk — all 16 programme workstreams
1. Application shell/design system: React/TypeScript/Vite/Tailwind, responsive workspaces, design tokens, WCAG 2.2.
2. Authentication/identity: OIDC/OAuth security BCP, MFA/step-up, session revocation, least privilege and tenant membership.
3. MAC: control-plane design, privileged approvals, secrets/vault references, tenant provisioning and provider-neutral deployment.
4. MAD: OpenTelemetry, SLI/SLO, health/readiness, resource and financial telemetry, alert lifecycle.
5. Admissions: applicant lifecycle, eligibility, reviewer decisions, identity provisioning and interoperable SIS data.
6. Academic administration: academic calendars, programme/curriculum versioning, course catalogue, enrolment, timetable and room/staff/cohort conflicts.
7. Gradebook/results: assessment governance, moderation, immutable result snapshots, appeals, transcript and credential portability.
8. Learning/assessment: learning design, content/resource lifecycle, assignments, assessment, QTI and LTI compatibility.
9. Finance: double-entry ledger, fee schedules, payment security, settlement, refunds, scholarships and reconciliation.
10. Library: catalogue/holdings, circulation, reservations, NCIP and RFID metadata compatibility.
11. Student services: advising, case management, service requests and purpose-limited sensitive access.
12. Staff/faculty: profiles, appointment lifecycle, responsibility assignment, workload and availability.
13. Communication: consent/preferences, audience resolution, durable delivery, retries and receipts.
14. Reporting/analytics: governed metrics, data lineage, privacy-preserving cohorts, search and secure exports.
15. PWA/offline: installability, local data classification, tenant/subject partitioning, durable sync and conflict resolution.
16. Device SDK/integrations: device identity/revocation, webhooks, event contracts, provider adapters, developer APIs and extension lifecycle.

Cross-cutting research remains: GDPR and EU data protection; EU AI Act risk classification for relevant education use cases; WCAG 2.2; OWASP ASVS and multi-tenant threat modelling; MongoDB replica-set transaction/outbox semantics; OpenTelemetry; 1EdTech Edu-API/LTI/QTI/CASE/Caliper/CLR/Open Badges; Open edX/Moodle/Sakai architecture lessons; UCISA/EDUCAUSE higher-education reference models; NISO library interoperability; and independent hosting, backup/restore and disaster recovery. These are research targets and design inputs, not claims of ULMS certification or compliance.

### Next execution order
Continue independent parallel work in academic, admissions, finance, library, analytics, communications, offline/device and MAC/MAD while keeping shared prerequisites strict: immutable tenant context; route/worker/cache/search/export authorization; MongoDB replica-set integrity and least-privilege roles; audit/outbox; provider secret isolation; exact-head CI; browser/device acceptance; synchronized 91-module evidence. Fix failing checks at their source, re-run exact-head workflows, and only promote a module when its complete acceptance criteria are met.


## 8. Official-source verification refresh — 2026-12-25

This refresh rechecked primary standards and vendor documentation. It adds no certification or compliance claim.

- 1EdTech Edu-API v1.0 specifies higher-education enterprise data exchange, including persons, organizations, academic sessions, course offerings and enrolments; retain canonical ULMS entities and implement versioned REST/JSON adapters. https://standards.1edtech.org/edu-api/specifications/standards/v1p0/ and https://www.1edtech.org/standards/edu-api
- 1EdTech LTI supports secure learning-tool integration, trusted user/role context and assignment/grade exchange; isolate external-tool launch and grade passback behind tenant-authorized adapters. https://www.1edtech.org/standards/lti
- 1EdTech's standards portal distinguishes integration, content and analytics standards; select standards by actual domain need rather than implementing every specification indiscriminately. https://standards.1edtech.org/
- OWASP Multi-Tenant Security highlights tenant-context injection, cross-tenant leakage, asynchronous-work isolation, tenant-aware rate/resource controls and onboarding/offboarding risks. Turn these into explicit threat scenarios and negative tests across HTTP, workers, queues, caches and storage. https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
- OWASP ASVS 5.0.0 is the current stable release identified by the official project page (published 2025-05-30); use its machine-readable requirements as traceable security acceptance criteria. https://asvs.owasp.org/
- MongoDB documents multi-document ACID transactions and their configured read/write concern semantics; Change Streams are available on replica sets and sharded clusters. ULMS must test its exact deployment topology, transaction retry behavior, resume-token handling and idempotent downstream effects. https://www.mongodb.com/docs/manual/core/transactions/ and https://www.mongodb.com/docs/manual/changestreams/
- WCAG 2.2 is a W3C Recommendation; use it as the accessibility verification target for web and mobile interfaces, with criterion-level tests and manual assistive-technology review. https://www.w3.org/TR/WCAG22/
- UCISA HERM provides higher-education business/data reference models for whole-institution capability mapping. Use it as a completeness cross-check, not as a prescriptive ULMS data model. https://www.ucisa.ac.uk/Communities/Enterprise-Architecture/HERM

### Implementation consequences from this refresh
1. Add explicit tenant-context threat cases for asynchronous work, tenant quotas, offboarding and resource isolation.
2. Maintain a standards-adapter conformance matrix, including specification version, supported profile, data mapping, provenance, test fixtures and unsupported fields.
3. Test MongoDB behavior against the actual replica-set deployment, not a standalone database substitute.
4. Tie accessibility acceptance to WCAG 2.2 success criteria and observable user journeys.
5. Cross-check all institutional lifecycle capabilities against HERM while retaining ULMS's independent domain model.


## 9. Live implementation and pull-request checkpoint — 2026-12-25 (refresh)

### Canonical 91-module register
The current primary default-branch `docs/modules/catalog.md` was re-read for this checkpoint. It contains **91 unique module IDs: 91 In Progress, 0 Planned, 0 fully implemented and verified, and 0 production accepted**. “In Progress” includes policy-only, test-only, UI-only and partial vertical slices. It does not mean all 91 modules have complete working lifecycles. This snapshot supersedes older programme counts in historical PR descriptions and earlier research notes.

### Exact-head workflow observations
The following checks were fetched against the listed current PR head commits; these are CI observations, not whole-module acceptance:

| Work item | Repository PR | Exact-head observed checks | State |
|---|---|---|---|
| LRN-007 catalogue delimiter repair | primary #1161 | Repository governance, dependency review, CodeQL and ULMS CI: all passed | Draft, unmerged |
| LRN-007 catalogue parity | companion #392 | Repository governance, dependency vulnerability audit, CodeQL and ULMS CI: all passed | Draft, unmerged |
| LIB-004 hold queue input hardening | primary #1144 | Five observed workflows passed, including API container | Draft, unmerged |
| ACA-006 admissions input hardening | primary #1145 | Five observed workflows passed, including API container | Draft, unmerged |
| ANA-003 secure-export policy hardening | primary #1146 | Five observed workflows passed, including API container | Draft, unmerged |
| OFF-004 synchronization conflict increment | primary #1143 | Four observed workflows passed; API-container workflow was not present in the returned run set | Draft, unmerged |
| FIN-006 refund input hardening | primary #1091 | No workflow runs returned in the latest exact-head poll; validation status not established by that poll | Draft, unmerged |

Research-document PRs primary #1160 and companion #391 were updated with this audit refresh. Their latest heads did not return pull-request workflow runs in the check lookup; do not infer passing CI from an empty run list. All listed PRs remain drafts and none was merged in this checkpoint.

### Parallel implementation focus and remaining acceptance
1. **Tenant and identity foundation:** prove immutable tenant context across HTTP, workers, queue messages, caches, integration callbacks and exports; finish production IdP provisioning, refresh/revocation lifecycle, MFA enrollment/recovery, privileged worker identity and complete audit coverage.
2. **MongoDB and event infrastructure:** run migrations and cross-tenant negative tests against the intended replica-set topology; test transaction rollback, concurrent updates, outbox leases, retry/dead-letter handling, Change Stream resume and idempotent consumers.
3. **Academic and learning lifecycle:** connect admissions to student provisioning, course offering to registration and capacity, attendance correction history, assessment to moderation/results, transcript issuance and credential revocation.
4. **Finance:** complete invoice/receivable, payment provider, settlement, refund posting, ledger reconciliation and financial approval/audit lifecycles.
5. **Library and people:** finish durable queue/loan assignment, staff document storage/scanning/retention, authorization and complete self-service journeys.
6. **Communications and analytics:** persist/version/publish templates, safely render by channel, connect notice dispatch, durable secure exports, artifact storage and scheduled delivery.
7. **MAC/MAD and operations:** connect persistent configuration revisions, secret broker, provider adapters, Vercel drift/sync, worker orchestration, fleet telemetry, alerts, backup/restore drills and disaster recovery evidence.
8. **Offline and devices:** connect encrypted local storage, server inbox/outbox, replay, conflict-review UI, device registration/revocation and browser/device acceptance.
9. **Cross-cutting acceptance:** responsive authenticated browser E2E, WCAG 2.2 verification, load/failure tests, threat-model regression, data retention and operational runbooks.

### Evidence and promotion rules
- Keep policy foundations, API slices, UI slices and merged increments explicitly labelled as partial until full acceptance evidence exists.
- Update module status only from the canonical register and verified evidence; do not revive historical planned counts from old branch snapshots.
- Promote a PR out of draft only after the change is reviewable and its exact-head required checks pass. Merge only when repository protections permit.
- No production deployment, external standards certification, regulatory compliance, or measured recovery objective is claimed by this checkpoint.


## 10. COM-004 security increment and standards-source refresh — 2026-12-25

### New primary-repository code increment
Primary PR #1162 (`fix/com004-render-input-snapshot-2026-12-25`) adds a defensive snapshot boundary to COM-004 plain-text template interpolation. It rejects Proxy-backed values, non-plain prototypes, symbol keys, non-enumerable properties and accessor properties; it renders from a fresh null-prototype snapshot rather than reading caller-owned values repeatedly. Regression tests cover getters, symbols, hidden fields, inherited records and hostile proxies. The PR is draft and its latest workflow poll returned no runs; code execution, typecheck, build and CI are therefore **not yet verified**. This is a focused security increment, not COM-004 completion. The companion repository has no matching policy file; this code was intentionally not copied into an unrelated location.

### Official standards and engineering-source refresh
- 1EdTech Edu-API v1.0 specifies higher-education exchange of people, organizations, academic sessions, course offerings and enrolments. ULMS should use it as an interoperability mapping at institutional boundaries while retaining ULMS's canonical model. https://standards.1edtech.org/edu-api/specifications/standards/v1p0/
- 1EdTech's standards portal describes LTI, OneRoster, QTI and Open Badges/CLR use cases; conformance certification requires the organization's membership and certification process. ULMS must not claim certification merely because it implements an API mapping. https://standards.1edtech.org/ and https://www.1edtech.org/specifications
- OWASP's multi-tenant guidance explicitly includes tenant-context injection, data leakage, async work, shared-resource poisoning, noisy-neighbor controls, onboarding/offboarding and tenant-scoped audit. Add tests for queue consumers, cache keys, storage boundaries, rate limits, credential scope and tenant deletion. https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
- OWASP ASVS 5.0.0 is the published stable release; map its requirements to versioned ULMS security acceptance evidence. https://asvs.owasp.org/
- MongoDB documents multi-document atomic transactions for replica sets and Change Streams for replica sets/sharded clusters. Verify retry, rollback, resume-token and idempotent consumer behavior in the target topology. https://www.mongodb.com/docs/manual/core/transactions/ and https://www.mongodb.com/docs/manual/changestreams/
- WCAG 2.2 is a W3C Recommendation with testable success criteria. Use it for keyboard, focus, touch target, form, error and assistive-technology acceptance across the authenticated app. https://www.w3.org/TR/wcag/
- Open Badges and Comprehensive Learner Records provide portable, verifiable achievement/credential models; map them to ULMS credential issuance and revocation without surrendering the institutional source of truth. https://www.1edtech.org/standards/open-badges

### Immediate consequence
The COM-004 interpolation boundary now has explicit hostile-object regression coverage in code, but the draft must pass exact-head CI and runtime tests before promotion. Its output remains plain text; HTML/email/SMS/push rendering must use channel-specific contextual escaping and delivery-specific acceptance rather than treating plain-text substitution as universally safe.


## 11. Additional official-source verification — 2026-12-25

This refresh adds current official references and clarifies architecture consequences:

- 1EdTech Edu-API v1.0 is a final higher-education interoperability specification for persons, organizations, academic sessions, course offerings and enrolments. It is an appropriate mapping at ULMS integration boundaries, not a reason to make a third-party system the ULMS source of truth. https://standards.1edtech.org/edu-api/specifications/standards/v1p0/ and https://www.1edtech.org/standards/edu-api
- 1EdTech LTI provides secure launch and exchange of user, role and course context with external learning tools; QTI covers assessment content and results exchange; CASE represents competencies and academic standards; Open Badges/CLR support portable achievement records. Use adapter contracts and validate each relevant specification version before implementation. https://www.1edtech.org/standards/lti https://www.1edtech.org/specifications https://www.1edtech.org/standards/case/about
- 1EdTech explicitly distinguishes open specifications from certification: an organization must meet membership and certification requirements to claim conformance. ULMS must not state certified/conformant without evidence. https://www.1edtech.org/specifications
- OWASP Multi-Tenant Security guidance reinforces server-verified tenant context, tenant-aware async work, cache/storage isolation, least-privilege service identities, scoped idempotency, onboarding/offboarding controls and tenant-aware audit. This directly supports the priority for immutable tenant context across the entire integration and worker path. https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
- OWASP ASVS 5.0.0 is the stable published verification baseline. Maintain a versioned requirements-to-tests mapping rather than a generic "secure" label. https://asvs.owasp.org/
- MongoDB multi-document ACID transactions are supported on replica sets and sharded clusters; transactions have performance costs and should complement sound document modeling. Change Streams are available on replica sets and sharded clusters. ULMS acceptance must test retry/rollback, majority durability policy, resume behavior and idempotent downstream effects against the actual replica-set deployment. https://www.mongodb.com/docs/manual/core/transactions/ https://www.mongodb.com/docs/manual/changestreams/
- WCAG 2.2 is the W3C recommended current target for accessible UI engineering; test keyboard/focus, touch target, forms, error handling, contrast and assistive-technology journeys. https://www.w3.org/TR/wcag/
- OpenTelemetry is vendor-neutral instrumentation for traces, metrics and logs, enabling observability backend choice without coupling application code to one vendor. https://opentelemetry.io/docs/what-is-opentelemetry/ https://opentelemetry.io/docs/concepts/signals/
- GDPR applies to personal-data processing within its scope; privacy controls must be designed into data classification, purpose limitation, access, retention, rights workflows and processor governance. https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/
- The EU AI Act (Regulation (EU) 2024/1689) is in force; EUR-Lex exposes a consolidated version dated 27 July 2026. ULMS AI features require role/use-case classification, risk assessment, human oversight and transparency controls according to the actual system and applicable obligations; do not make blanket compliance claims. https://eur-lex.europa.eu/eli/reg/2024/1689

These are research inputs and engineering baselines, not evidence that ULMS is certified, compliant, or production-ready.


## 12. Official-source research and CI correction checkpoint — 2026-12-25

### Refreshed authoritative sources
- 1EdTech Edu-API is intended to standardize exchange between higher-education transactional systems and teaching/learning tools. Its v1.0 specification includes persons, organizations, academic sessions, course offerings, class sections, education components and enrolments. ULMS should map these at adapter boundaries while keeping its own canonical records. https://www.1edtech.org/standards/edu-api and https://standards.1edtech.org/edu-api/specifications/standards/v1p0/
- 1EdTech's standards catalogue covers Edu-API, LTI, OneRoster, QTI and Open Badges; its conformance policy requires membership and completion of the applicable certification process before a product claims conformance. https://standards.1edtech.org/ and https://www.1edtech.org/specifications
- OWASP Multi-Tenant Security calls out tenant-context injection, cross-tenant leakage, cache/storage/queue isolation, asynchronous work, tenant-aware resource controls, offboarding and audit. In particular, derive tenant context from a server-verified principal and authorized membership; propagate it to async consumers without accepting an untrusted replacement. https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
- MongoDB documents Change Streams as available for replica sets and sharded clusters; replica-set transaction behavior must be tested on the actual topology, including rollback and consumer idempotency. https://www.mongodb.com/docs/manual/changestreams/ and https://www.mongodb.com/docs/manual/replication/
- WCAG 2.2 is a W3C Recommendation; use its testable success criteria for keyboard, focus, touch, forms, errors and assistive-technology journeys. https://www.w3.org/TR/wcag/
- The EU AI Act consolidated EUR-Lex text is dated 27 July 2026. Assess actual ULMS AI use cases and roles against applicable obligations; do not claim blanket compliance. https://eur-lex.europa.eu/legal-content/EN/ALL/?uri=CELEX%3A32024R1689

### COM-004 exact-head CI correction
The first COM-004 security implementation commit had an escaped placeholder regular expression that left template tokens unreplaced; the failing test output exposed the issue. The expression was corrected in commit `0ef152d6586c31e76113fb5428ff8c4a8efa935c`. At the latest exact-head poll, repository governance, dependency review and API container image checks were successful; CodeQL and ULMS continuous integration were still in progress. Do not mark the PR green until both finish successfully. PR #1162 remains draft and COM-004 remains In Progress.


## 13. Exact-head COM-004 security verification and parallel-branch reconciliation — 2026-12-25

### Corrected security increment CI result
The corrected COM-004 render-input snapshot commit `0ef152d6586c31e76113fb5428ff8c4a8efa935c` was polled again. All five associated pull-request workflows completed successfully: ULMS continuous integration, CodeQL, dependency review, repository governance and ULMS API container image. This is evidence for the focused security change only; it is not acceptance of the COM-004 module or its end-to-end dispatch lifecycle. PR #1162 remains draft pending integration/review and broader acceptance.

### Duplicate-work prevention and reconciliation findings
The open COM-004 branches are not interchangeable duplicates. PR #693 includes a wider localized-template API, migration, module wiring and frontend workspace change set. PR #720 contains a separate communications workspace, module-catalogue/docs changes and the template policy file. PR #1162 is a narrowly scoped security hardening change to that same policy file and its tests. The branches therefore overlap in parts but have different scopes and changed-file sets. Do not merge or close any of these branches based solely on title similarity. Reconcile their base/head ancestry and overlapping file diffs; preserve the strongest policy implementation and tests, then integrate the security fix into the canonical COM-004 delivery branch. Keep all module status In Progress until end-to-end persistence, publishing, variable escaping, dispatch/delivery, authorization, audit/outbox, tenant-isolation and browser/API acceptance are demonstrated.


## 14. Official global standards refresh — 25 December 2026

This addendum records a fresh check of primary standards and authoritative documentation. It adds engineering guidance; it does not certify ULMS, establish legal compliance, or promote any module to complete.

### Identity, access and application security
- **OAuth 2.0 Security BCP — RFC 9700 (January 2025):** use the IETF Best Current Practice as the baseline for OAuth client and authorization-server threat handling; review deprecated/insecure flows, redirect handling, token replay and sender constraints in the actual deployment profile. Source: https://www.rfc-editor.org/rfc/rfc9700.html
- **NIST SP 800-207 — Zero Trust Architecture:** authenticate and authorize subjects and devices per protected resource; network location or institutional ownership must not create implicit trust. Source: https://csrc.nist.gov/pubs/sp/800/207/final
- **WebAuthn Level 3:** W3C published Level 3 as a Recommendation on 25 August 2026. Evaluate scoped public-key credentials/passkeys for user and privileged authentication, while preserving user consent, recovery controls and institution-approved assurance policy. Source: https://www.w3.org/TR/2026/REC-webauthn-3-20260825/
- **OWASP ASVS 5.0.0:** use its verifiable requirements to map security controls to code owners, tests and release evidence; do not claim certification or comprehensive coverage from automated scans alone. Source: https://asvs.owasp.org/

### Higher-education interoperability and platform comparison
- **1EdTech Edu-API v1.0** is the relevant higher-education enterprise exchange model for persons, organizations, academic sessions, course offerings, sections, components and enrollments. Preserve ULMS canonical domain ownership and implement versioned edge adapters. Sources: https://www.1edtech.org/standards/edu-api and https://standards.1edtech.org/edu-api/specifications/standards/v1p0/
- **1EdTech LTI** provides secure tool launch and exchange of user, role, course and grade information. Treat LTI as an optional adapter contract, not as the internal ULMS learning domain model. Source: https://www.1edtech.org/standards/lti
- **Open edX architecture** demonstrates a learning platform with documented APIs, a central LMS/course-authoring core, independently deployed applications and React micro-frontends. Adopt the lesson of stable boundaries and independent user experiences without inheriting its runtime or making ULMS dependent on Open edX. Sources: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html and https://docs.openedx.org/en/latest/developers/concepts/platform_overview.html
- **Frappe Education / ERPNext** is a useful open-source comparison for integrated student records, admissions, courses, fees, scheduling and student self-service. Reuse requires licence, dependency, security and ownership review; the product is not a substitute for ULMS-native workflows. Source: https://docs.frappe.io/erpnext/education-module-in-erpnext

### Data integrity, privacy, accessibility and observability
- **MongoDB transactions and replica sets:** use multi-document transactions only where domain invariants require atomic multi-record changes; validate commit/rollback, retries, failover and idempotent downstream effects on the intended topology. Sources: https://www.mongodb.com/docs/manual/core/transactions/ and https://www.mongodb.com/docs/manual/replication/
- **MongoDB Change Streams:** available on replica sets and sharded clusters; use for change notification and recovery-aware consumers, not as a replacement for durable outbox/inbox, event versioning or idempotency. Source: https://www.mongodb.com/docs/manual/changestreams/
- **GDPR Article 5:** encode purpose limitation, minimisation, accuracy, storage limitation, integrity/confidentiality and accountability into data models, exports, analytics, audit retention and records lifecycle. Source: https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/
- **WCAG 2.2:** target WCAG 2.2 AA across responsive workspaces, keyboard/focus behavior, forms, tables, dialogs, mobile/PWA states and dashboards; automated scans must be supplemented by manual assistive-technology and task-based testing. Sources: https://www.w3.org/TR/WCAG22/ and https://www.w3.org/WAI/standards-guidelines/wcag/
- **OpenTelemetry:** standardize portable traces, metrics and logs; MAD must use authoritative telemetry, controlled cardinality, redaction and tenant-safe dimensions. OpenTelemetry is instrumentation/collection, not the storage or dashboard backend. Sources: https://opentelemetry.io/docs/what-is-opentelemetry/ and https://opentelemetry.io/docs/concepts/semantic-conventions/

### ULMS decisions reaffirmed
1. Keep the 91 atomic modules and 16 workstreams; no module status changes from this research addendum.
2. Keep MAC as privileged control plane and MAD as evidence-based operational visibility; never expose privileged infrastructure controls to ordinary institutional users.
3. Keep academic, learning, identity, finance, library, communications, records, analytics, integration, offline and device capabilities first-party. Standards and external systems are replaceable adapters.
4. Enforce tenant authority through HTTP, workers, outbox/inbox, cache, storage, search, analytics, export and device paths.
5. Keep each repository's package manager, lockfile, workspace, migrations, tests and runtime architecture independently coherent. Transfer unique source only after contract and dependency review.
6. Treat a passing CI run as evidence for its exact commit and covered tests only. Whole-module completion still requires integrated lifecycle and applicable security, tenant, persistence, browser, accessibility, recovery and deployment acceptance.


## 15. Evidence refresh — 26 December 2026

This dated addendum supplements the 25 December research snapshot; it does not rewrite historical evidence or imply module acceptance.

### New repository evidence

- The canonical inventory remains 91 atomic modules across 16 workstreams, with 91 tracked In Progress, 0 Planned and 0 fully implemented/verified. Status labels describe active or partial work, not completion.
- The active Library catalog workspace increment (LIB-001, PR #692) adds a tenant-keyed React workspace using authenticated catalog GET/POST operations, search and material-type filtering, bounded results, loading/empty/error/permission states and validated record creation. Acceptance still requires exact-head CI, browser E2E, replica-set HTTP acceptance, cross-tenant negative tests, pagination, holdings/circulation and digital licensing. The PR is stacked on COM-002 and must be reviewed with its dependency ancestry.
- The University Gateway WordPress integration (PR #1166) adds a plugin foundation, allowlisted read-only academic API routes, OIDC Authorization Code + PKCE, issuer/state/nonce/PKCE binding, RS256/JWKS token validation and encrypted short-lived access-token storage. It deliberately does not grant ULMS permissions from WordPress roles or expose direct database access. Live IdP validation, token lifecycle/logout, personal/teaching/applicant workflows, stronger tenant/revocation tests, accessibility/security review and production publication remain outstanding.
- Latest exact-head CI for LIB-001 commit 7c5e00e6c6608c1f27bf8677847d974f0f9bf17d had passed dependency review, repository governance and API container-image workflows; CodeQL and the main CI workflow were still running at the last inspection. Its prior main CI run had 580 tests passing and one stale catalogue traceability assertion failing; that assertion was corrected in the new commit and awaits the replacement run.
- WordPress Gateway PR #1166 CI workflows were queued at the last inspection. No production release is claimed.

### Continued architecture decisions

- Keep the university platform as the source of truth; external portals and CMS integrations remain adapters, never alternate identity or academic authorities.
- Do not use status synchronization as a substitute for source-code synchronization between repositories.
- Keep acceptance gates evidence-driven: exact commit, passing CI, replica-set and tenant-negative tests, browser/device workflows, security/accessibility review and operational runbooks.
- Continue parallel work across all 16 workstreams, prioritising cross-cutting tenant authority, identity, persistence, audit and event correctness while progressing domain interfaces and integrations.

### Research crosswalk remains applicable

The core research references in this report remain the baseline: Moodle and Open edX extensibility patterns; 1EdTech Edu-API/LTI interoperability; MongoDB replica-set transactions/change streams; OAuth 2.0 Security BCP (RFC 9700), WebAuthn Level 3, NIST SP 800-207, OWASP ASVS 5.0, OpenTelemetry, GDPR Article 5 and WCAG 2.2. These are engineering inputs, not evidence that ULMS already conforms to every requirement.


### 26 December CI failure analysis and regression repair

A subsequent exact-head run for the LIB-001 catalog workspace branch exposed an additional API test failure in `services/api/test/notice-audiences-service.test.cjs`. The fixture retained a mutable reference to the created audience object; the simulated update mutated that same object, so the test's supposed stale version timestamp was inadvertently advanced along with the stored record. The production service correctly compares the caller's `expectedUpdatedAt` against the current persisted version and raises a conflict on stale updates. The test was corrected to capture the original timestamp as an immutable string before the update and reuse that stale value for the conflict assertion. Repair commit: `2339ee68463ad07dde055a25fee8d1246b9826a7`. This is a test-fixture correction, not a production service change. A new exact-head CI result for this commit had not yet appeared at the time of this addendum; do not treat the repair as passing until the workflow runs.


### 26 December WordPress gateway CI diagnosis and PHP compatibility repair

The WordPress gateway CI run for the initial OIDC integration commit failed before plugin activation. The PHP 8.0, 8.2 and 8.4 syntax-lint jobs identified the same parser error in `integrations/wordpress/ulms-wp/includes/class-ulms-wp-plugin.php`: the `string|false` return declarations on the token decryption/accessor helpers were not accepted by the PHP 8.0 compatibility target. The two declarations now use `string|bool`, preserving the existing `false` sentinel behaviour while keeping the declared return type compatible with PHP 8.0. Repair commit: `89269f39e4e9156b2d02e38f770dcff71b39c69b`. This is a compatibility repair only; WordPress runtime activation and Plugin Check remain unverified until the new exact-head workflow completes. The original run also emitted npm dependency audit warnings (including high/critical advisories) in the ephemeral `@wordpress/env` CI install; these need separate dependency review rather than an unsafe forced upgrade.


### 26 December stacked COM-002/LRN-001 dependency-chain typecheck repair

The parent branch for the responsive LIB-001 workspace (PR #692) is the COM-002 audience-segmentation branch (PR #691), which itself depends on the LRN-001 course-learning workspace. Auditing the parent branch's failed exact-head CI revealed that `apps/web/src/LearningWorkspace.tsx` used a widened inline course-offering type, omitting required timestamps and allowing an unconstrained status string. The parent branch now imports and uses the shared `AcademicCourseOffering` contract, matching the validated contract correction already made on the child LIB-001 branch. Repair commit: `e40494106c84a4a3d0eda4d6f6818af02d0945c2`. New exact-head checks were queued at the time of this note; do not mark the parent branch passing until CI completes. This is a prerequisite-chain repair; the stacked PRs remain drafts and must not be merged out of order.


### 26 December 2026 global standards refresh: browser OAuth BCP (RFC 10017)

A newly published IETF Best Current Practice, RFC 10017 (August 2026), "OAuth 2.0 for Browser-Based Applications" (https://www.rfc-editor.org/rfc/rfc10017.html), materially sharpens the ULMS web/PWA authentication architecture. It orders the browser OAuth patterns by security: Backend for Frontend (BFF), token-mediating backend, then browser-based OAuth client. For the ULMS web application and privileged MAC/MAD surfaces—which handle sensitive student, staff, finance and institutional data—the preferred architecture is a BFF that acts as a confidential OAuth client, keeps access/refresh tokens server-side, exposes only a secure cookie-backed session to the browser, and proxies resource requests. The BFF must still enforce CSRF protections, strict origin boundaries, session rotation/revocation, tenant binding and server-side authorization; BFF does not neutralize malicious same-origin JavaScript that can issue actions as the user.

RFC 10017 explicitly rejects the implicit grant and resource-owner-password grant for browser OAuth, and says browser-based OAuth clients should use Authorization Code with PKCE. It also warns that browser-only OAuth clients are not recommended for business applications, sensitive applications or personal-data processing. Therefore: do not place ULMS access/refresh tokens in localStorage or IndexedDB; do not make a Service Worker the OAuth client/token vault; keep offline synchronization queues limited to explicitly approved, encrypted, tenant-bound business payloads and idempotency metadata, never credentials. Use the BFF/session architecture for web/PWA, and assess native-device OAuth separately under RFC 8252. This guidance is an architecture requirement and audit target, not a claim that the current application already satisfies it.

Related official references refreshed: RFC 9700 OAuth 2.0 Security BCP (January 2025, https://www.rfc-editor.org/rfc/rfc9700.html); 1EdTech Edu-API v1.0 higher-education entities and REST exchange (https://standards.1edtech.org/edu-api/specifications/standards/v1p0/); LTI 1.3 secure tool launch (https://standards.1edtech.org/lti/); MongoDB replica-set transactions (https://www.mongodb.com/docs/manual/core/transactions/) and change streams (https://www.mongodb.com/docs/manual/changestreams/). These reinforce standards-first adapters around an ULMS-owned core, atomic business transitions on replica sets, and durable integration/event processing.


## 16. WordPress gateway PHP syntax audit and repair — 26 December 2026

The exact-head WordPress gateway CI run `51990709890` failed on the `feature/ulms-wp-foundation` branch. Its PHP 8.0, 8.2 and 8.4 syntax-lint jobs all identified a PHP parse error in `integrations/wordpress/ulms-wp/includes/class-ulms-wp-plugin.php`, and the WordPress runtime could not activate the plugin. Root cause: an apostrophe in the single-quoted privacy-policy string (`WordPress's` in the phrase describing the authentication salt) terminated the PHP string early. The source phrase was corrected to `site authentication salt` in commit `de18e7dfc24ab91198c8abd1d4432dbcd3d9ec83` on `feature/ulms-wp-foundation`. A new exact-head workflow was created for that commit (`52000780718`); at the time of this record, its PHP 8.0/8.2/8.4, WordPress runtime and remaining checks were still running. An earlier successful run on parent commit `d78f21dde2eed47923f5a0b838bac8dbee97941c` is not evidence that the repair commit itself passed. Keep PR #1166 in draft pending exact-head checks and subsequent live IdP/E2E acceptance.


## 17. Communications parent-branch catalogue drift repair — 26 December 2026

A CI audit of PR #691 (`feature/com-002-audience-segmentation`) found that its module data and documentation still carried an older 28-In-progress/63-Planned snapshot, while its two integrity tests disagreed internally (25/66). The current mainline catalogue defines 91 unique atomic modules, all tracked In progress, none Planned, and none fully accepted. The parent branch was reconciled across `apps/web/src/module-catalog-data.ts`, both catalogue integrity tests, `docs/ULMS-91-Module-Catalog.md`, and `docs/frontend/91-module-frontend-traceability-matrix.md`. The latest repair commit is `ff6c2ca1e71f2a92e9b3491da93da0eaa2552a81`. Exact-head CI for that commit was queued at the time of this note; prior runs on the older branch head are not evidence of this repair passing. Dependent PR #692 remains stacked on PR #691 and must not be merged independently.


## 18. 26 December repository parity and exact-head CI follow-up

A direct comparison of the two repositories' canonical 91-module catalogues found 91 unique module IDs in each, with no IDs missing from either side and no duplicate IDs. The two catalogue headers had drifted in audit date (developulms mainline said 22 December; recovered mainline said 25 December); both were refreshed to 26 December 2026 without changing module scope or status. Catalogue date-refresh commits: developulms `7a068a58342e0e558511b3adebeb8f123028b2e3`; helloinnovators4 `f5944ed61ffce03e79dd2d7ff8784d3753117f47`. This confirms catalogue-ID parity only; it does not establish full source-code parity.

The WordPress gateway syntax repair on `feature/ulms-wp-foundation` commit `de18e7dfc24ab91198c8abd1d4432dbcd3d9ec83` subsequently passed the exact-head WordPress runtime activation, PHP 8.0/8.2/8.4 plugin smoke checks, and packaging workflow (`52000780718`). PR #1166 remains draft because live institutional IdP registration, refresh-token rotation/logout lifecycle, tenant/revocation E2E, accessibility and compatibility review, and production acceptance remain outstanding.

The communications parent branch PR #691 was reconciled to the 91/0 catalogue baseline at `ff6c2ca1e71f2a92e9b3491da93da0eaa2552a81`. Exact-head CI (`52000951464`) failed on a stale learning-workspace session-expiry assertion: the test expected the earlier copy, while `LearningWorkspace.tsx` correctly includes course offerings in the current expiry message. The assertion was corrected in commit `1ac5bec75b222a3bbffba591e8865d51e3147305`. A new exact-head workflow for `1ac5bec75b222a3bbffba591e8865d51e3147305` had not yet appeared at the time of this note; do not mark the branch green until it does. Governance, dependency review, API container and CodeQL had passed on the preceding catalogue-reconciliation commit, but main CI failed, so that earlier run is not a clean gate.


## 19. Follow-up to COM-002 exact-head CI — 26 December 2026

After section 18, the catalogue-reconciliation commit `ff6c2ca1e71f2a92e9b3491da93da0eaa2552a81` completed CI with a single test failure: `apps/web/src/learning-assignment-workspace.test.mjs` still asserted the old session-expiry message, while `LearningWorkspace.tsx` had the current wording that also names course offerings. The test assertion was updated to match the current workspace contract in commit `1ac5bec75b222a3bbffba591e8865d51e3147305` on `feature/com-002-audience-segmentation`. A fresh exact-head CI (`52001200836`) was running for that commit at the time of this note; governance had passed, CodeQL and API container checks were in progress, and dependency review was queued. The fix is committed, but the branch is not yet verified green. PR #691 remains a draft stacked on `feature/lrn-001-course-learning-workspace`; its child PR #692 must remain dependent on it.


## 20. COM-002 audience optimistic-concurrency test fixture repair — 26 December 2026

The exact-head CI for COM-002 commit `1ac5bec75b222a3bbffba591e8865d51e3147305` failed one service test: `replaces audience policy only with the current version` expected a stale-version `ConflictException`, but the test's `created` object was a mutable reference updated in place by the fake collection. The supposed stale timestamp therefore advanced with the record and was no longer stale. The fixture now snapshots `const staleVersion = created.updatedAt.toISOString()` before the update and reuses that immutable value for the conflict assertion. Repair commit: `408b397ea13ec899f39887003355e2ab65fb54d1` on `feature/com-002-audience-segmentation`. This is a test-fixture correction; the service's optimistic concurrency guard was not weakened or changed. A new exact-head CI result for `408b397ea13ec899f39887003355e2ab65fb54d1` was not yet visible when this entry was written; the branch remains unverified until its checks complete.
