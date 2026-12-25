# ULMS Global Ecosystem Research & Implementation Audit — 2026-12-25

> Status: research and repository-evidence addendum. This document does not claim that planned capabilities are implemented or production accepted. Verify every module against the canonical 91-module catalogue and exact-head CI before changing its status.

## 1. Product and architecture objective

ULMS is an autonomous, seamlessly extensible, multi-tenant, multi-dimensional university technology ecosystem. It is not limited to an LMS. The product combines institutional administration, student information, learning, academic records, finance, HR, library, research, communications, analytics, platform governance, integration, deployment, mobile/offline and device capabilities.

Approved technical direction:
- Web/PWA: React, TypeScript, Vite, Tailwind; responsive, modular, multi-card and multi-tab workspaces.
- Backend: Node.js/TypeScript, NestJS/Fastify, REST/OpenAPI, WebSockets and background workers.
- Data: MongoDB-native persistence, replica-set production topology, tenant-scoped repositories/collections, controlled indexes, versioned migrations, transactions and transactional outbox/inbox.
- Security: immutable authenticated tenant context, RBAC/ABAC, MFA/step-up, privileged identities, audit, secrets and deny-by-default authorization.
- Integrations: versioned adapters, webhooks, durable events, payment/hosting orchestration, developer APIs and SDKs.
- Offline/device: PWA, IndexedDB, Service Workers, tenant-partitioned durable synchronization and ULMS Device SDK.
- Governance: MAC is the privileged control plane; MAD is the operational visibility plane. They share identity, authorization, audit and platform services.

## 2. Global research landscape and implications

### 2.1 Higher-education interoperability — 1EdTech
Research primary standards before building proprietary one-off connectors:
- Edu-API: exchange of higher-education enterprise data across SIS, LMS and campus applications, including organizations, courses, enrollments and outcomes.
- LTI 1.3 / LTI Advantage: secure tool launch, identity/context exchange and assignment/grade services.
- QTI 3: portable assessment items, tests, scoring/response processing and results.
- CASE: machine-readable competencies, learning outcomes, frameworks and rubric criteria.
- Caliper Analytics: interoperable learning activity events.
- Comprehensive Learner Record and Open Badges: portable evidence of learning, skills and achievement.
- Common Cartridge: portable learning content packages.

Design implication: keep ULMS canonical domain entities independent of standards; implement versioned import/export and adapter boundaries, validate payloads, preserve provenance, enforce tenant policy, and test conformance. Standards conformance must not be claimed without required certification.

References:
- https://www.1edtech.org/standards/edu-api
- https://standards.1edtech.org/
- https://www.1edtech.org/specifications
- https://www.imsglobal.org/spec/qti/v3p0/impl/
- https://www.imsglobal.org/spec/case/v1p1/
- https://www.1edtech.org/standards/details

### 2.2 Learning platforms and extensibility
Open edX demonstrates a modular platform combining a central application, independently deployable services and React micro-frontends. Moodle provides a mature plugin and extension ecosystem. Study their extension contracts, course authoring/delivery, roles, gradebook integration, content portability and upgrade discipline; do not copy their internal architecture wholesale.
- https://github.com/openedx/openedx-platform
- https://docs.openedx.org/
- https://moodledev.io/

ULMS implication: define stable module contracts, extension lifecycle/version compatibility, capability discovery, permissions, event contracts and upgrade tests. Avoid allowing extensions to bypass tenant context or audit.

### 2.3 Identity, security and governance
Use OIDC/OAuth 2.0 security best practices, short-lived credentials, server-side token validation, explicit audience/issuer checks, rotation/revocation, phishing-resistant MFA where available, least privilege and strong separation of platform and tenant administration. Apply OWASP ASVS as a testable application-security baseline and threat-model tenant boundaries, privileged actions, secrets, exports, offline data and background workers.
- https://openid.net/specs/
- https://www.oauth.net/2/
- https://owasp.org/www-project-application-security-verification-standard/
- https://cheatsheetseries.owasp.org/

ULMS implication: route-by-route authorization inventory; trusted tenant context must be derived from authenticated membership, never caller-supplied tenant headers/body; workers need scoped non-human identities; privileged actions need step-up, reason, audit and safe rollback.

### 2.4 Data, eventing and durable workflows
Use MongoDB replica-set transactions only for bounded atomic business operations; use transactional outbox/inbox, idempotency keys, unique constraints, retry classification, dead-letter handling and reconciliation for cross-service effects. Durable workflow engines can coordinate long-running provisioning, payment, integration and deployment operations. OpenTelemetry provides portable traces, metrics and logs.
- https://www.mongodb.com/docs/manual/replication/
- https://www.mongodb.com/docs/manual/core/transactions/
- https://opentelemetry.io/docs/
- https://docs.temporal.io/

ULMS implication: define delivery semantics explicitly; never assume exactly-once transport. Make handlers idempotent and preserve causation/correlation IDs. Test rollback and concurrent writes against a real multi-member replica set.

### 2.5 European higher education, privacy and digital credentials
Design for GDPR data minimisation, purpose limitation, retention/deletion, data-subject workflows, controller/processor roles and auditable exports. Include European Student Identifier and European Learning Model/European Digital Credentials for Learning as candidate interoperability tracks; validate institutional and jurisdictional requirements before asserting compliance.
- https://eur-lex.europa.eu/eli/reg/2016/679/oj
- https://education.ec.europa.eu/education-levels/higher-education/european-student-card-initiative
- https://europa.eu/europass/digital-credentials
- https://www.w3.org/TR/vc-data-model-2.0/

ULMS implication: institutional sovereignty, university-controlled academic rules and data, configurable retention/legal basis, portable verified credentials, and no global identity matching by default.

### 2.6 Accessibility, user experience and mobile
Adopt WCAG 2.2 AA as a design and verification target. Provide keyboard operation, semantic structure, accessible status/error feedback, responsive layouts, reduced motion and accessible assessment controls.
- https://www.w3.org/TR/WCAG22/

PWA shell installability is not equivalent to offline business functionality. Offline writes require explicit local data classification, tenant partitioning, expiry, encryption strategy, replay/idempotency, conflict policies, device revocation and audit. Do not use generic last-write-wins for official academic, identity or financial records. Never persist bearer tokens or refresh tokens in generic browser offline storage.

### 2.7 University enterprise domains to benchmark
Benchmark domain coverage and lifecycle completeness across:
- SIS: applicant → admission → offer → acceptance → registration → progression → completion → graduation → alumni.
- Academic: programmes, curriculum versions, course catalogue, prerequisites, credit rules, timetable, attendance, assessment, moderation, board decisions, results, transcript and credential.
- Finance: fee schedules, invoices, receivables, payment allocation, settlement, scholarship/waiver approval, refund, reversal, reconciliation, accounting exports and financial aid.
- HR: positions, contracts, recruitment, onboarding, workload, leave, payroll integrations and staff lifecycle.
- Library: acquisition, catalogue, holdings, circulation, renewals, fines, licensing, discovery and standards-based metadata.
- Research: proposals, ethics, grants, projects, outputs, repositories, ORCID and research reporting.
- Student services: advising, cases, wellbeing referrals with strict access controls, accommodation, housing, transport and career services.
- Governance: policy lifecycle, approvals, records retention, quality assurance, accreditation and compliance evidence.

These are research/coverage targets, not claims that ULMS already implements each lifecycle.

## 3. Whole ecosystem capability map

1. Platform core, tenancy, configuration and governance.
2. Identity, access, MFA, privileged operations and audit.
3. MAC control plane and MAD observability.
4. Institution, campus, faculty, department and organizational hierarchy.
5. Admissions, applicant management and enrolment.
6. Student information, identity lifecycle and records.
7. Programmes, curriculum, courses, terms and timetables.
8. Registration, attendance, progression and academic standing.
9. Learning content, course spaces and learning activities.
10. Assessment, item banks, exams, moderation and gradebook.
11. Results, transcripts, credentials and graduation.
12. Finance, billing, payments, scholarships and accounting.
13. HR, staff, faculty, workload and payroll integration.
14. Library, digital resources and research services.
15. Communication, announcements, messaging and notifications.
16. Student services and case management.
17. Research, grants, ethics and scholarly outputs.
18. Analytics, reporting, data governance and BI.
19. Integration marketplace, APIs, webhooks and adapters.
20. AI agents, workflow automation and human approvals.
21. PWA, offline synchronization and device management.
22. Hosting, deployment, secrets, backup and disaster recovery.
23. Developer platform, extension SDK and partner ecosystem.
24. Accessibility, localization and internationalization.

## 4. Repository evidence observed on 2026-12-25

### Primary repository
- Repository: https://github.com/developulms/ulms
- Root manifest identifies pnpm 10.17.1 and Node >=22.
- Root scripts expose recursive build, typecheck and test.
- README documents React/Vite/Tailwind frontend foundations, NestJS/Fastify API, MongoDB platform, OIDC/tenant security, academic/learning slices, finance policies, MAC/MAD, communications, integrations, analytics and PWA/offline foundations.
- README explicitly distinguishes partial foundations from complete lifecycle and production acceptance.
- README reports 51 numbered MongoDB migrations in the audited tree and replica-set transaction/outbox foundations. Migration count is a repository snapshot, not an acceptance claim.
- Canonical module catalogue is docs/modules/catalog.md. Its status must be read directly before every status report.

### Companion repository
- Repository: https://github.com/helloinnovators4/ulms
- Root README describes a bounded Gradebook vertical slice, OIDC and tenant membership foundations, audit persistence, and explicit operational gaps.
- Companion README states that authenticated offline data, durable offline writes, replay/idempotency, conflict resolution and Device SDK/Local Bridge are not implemented.
- Companion README requires live database privilege verification and explicitly says not to deploy the starter as a production service.
- Preserve companion-only implementation and test evidence during reconciliation; do not overwrite it wholesale.

### Evidence discipline
- A policy function or UI screen is a partial implementation unless persistence, authorization, integration and acceptance gates are met.
- A merged PR is not automatically a completed module.
- A successful CI run proves only the checks actually run on that exact commit.
- No production readiness, standards certification, privacy compliance or disaster-recovery readiness may be inferred from architecture documents.

## 5. Implementation gaps and parallel execution tracks

### Track A — Platform, identity and tenant security
Complete immutable tenant context across HTTP, workers, integrations, events and persistence; full route authorization; IdP lifecycle; MFA enrollment/recovery; privileged worker identities; audit atomicity; replica-set tenant-isolation tests; secret rotation; migration/index governance.

### Track B — MAC, MAD and operations
Complete configuration registry and authenticated APIs; safe secret references; provider-specific Vercel synchronization with drift detection and rollback; hosting adapters; deployment state machine; approval and audit; worker health; SLOs; alerts; tenant onboarding/resource metrics; backup/restore and disaster recovery.

### Track C — Academic and student lifecycle
Complete identity proofing policy decisions, admissions-to-registration lifecycle, curriculum versioning, prerequisite/credit enforcement, timetable conflict handling, attendance, assessment, examination operations, moderation, board decisions, results release, appeals, transcripts, credentials and graduation.

### Track D — Enterprise services
Complete append-only finance persistence and ledger posting, payment provider adapters, settlement/reconciliation, refunds and reversals; HR/staff lifecycle; library acquisitions/catalogue/circulation/licensing; communications delivery; student services; research management.

### Track E — Experience, integrations and intelligence
Complete all role workspaces and responsive UI, accessibility verification, search/indexing, reporting/export pipelines, analytics lineage, LTI/Edu-API/QTI/CASE/Caliper adapters, durable webhooks, developer SDK, PWA offline policy, device registration/revocation and conflict resolution.

### Track F — Cross-cutting quality
Every module must have: scope and owner; domain model; API contract; persistence/migration/indexes; tenant and authorization tests; audit/events; UI; unit/integration/e2e tests; accessibility; observability; runbook; documentation; exact-head CI; acceptance evidence.

## 6. 16 coordinated workstreams

1. Application shell and design system.
2. Authentication and identity.
3. Master Admin Console.
4. Master Admin Dashboard.
5. Admissions.
6. Academic administration.
7. Gradebook and results.
8. Learning and assessment.
9. Finance.
10. Library.
11. Student services.
12. Staff and faculty.
13. Communication.
14. Reporting and analytics.
15. PWA and offline experience.
16. Device SDK and integrations.

These workstreams must progress in parallel while respecting shared dependency order. Platform security, tenant isolation, eventing and data foundations are shared prerequisites; domain UI work must not wait unnecessarily where safe contracts exist.

## 7. Repository reconciliation policy

- Keep both repositories independently buildable and preserve unique changes.
- Compare branch histories and changed files before cherry-picking or porting.
- Reconcile package/runtime baselines deliberately; do not blindly copy lockfiles or downgrade the primary Node/pnpm baseline.
- Keep a parity register with per-file/module status and source commit.
- Prefer small topic branches and reviewable PRs.
- Merge only when exact-head required CI and security checks pass and no unresolved dependency remains.
- Never force-push shared branches or overwrite unrelated work.
- Mirror documentation updates to both repositories while recording each commit/PR separately.

## 8. Acceptance and reporting rules

Use these statuses consistently:
- **Planned:** no implementation evidence.
- **In progress:** implementation work exists or is underway; incomplete.
- **Partial:** a bounded slice exists but the whole module is incomplete.
- **Implemented:** scoped functionality exists in code.
- **Integrated:** real authenticated UI/API/persistence flow works.
- **Verified:** exact-head automated and relevant integration tests pass.
- **Accepted:** defined operational/business acceptance criteria are met.
- **Production ready:** deployment, security, operations, backup/restore and monitoring evidence is complete.

Do not count subfeatures or merged PRs as whole completed modules. For every report, state the catalogue snapshot date, counts, evidence links and unresolved gates.

## 9. Next engineering actions

1. Refresh the 91-module catalogue and 16-workstream register from both repositories.
2. Inventory all open PRs, drafts and branch dependencies; identify stale, conflicting and independently mergeable work.
3. Run exact-head CI on candidate changes; inspect failed jobs and fix root causes.
4. Advance MAC deployment/configuration and platform security in dependency order.
5. In parallel, continue bounded domain slices for academic, finance, library, communication, analytics, PWA and developer integration.
6. Reconcile companion-only Gradebook/security/offline work without discarding evidence.
7. Update parity register, research crosswalk and acceptance evidence after each merged change.

## 10. Research references

The URLs in sections 2.1–2.6 are primary standards/specification and project documentation sources. Recheck current versions and certification status before implementing a standards adapter or making a compliance claim.


## Companion repository-specific notes

The companion repository README records a bounded Gradebook workflow and student released-results workspace, OIDC membership and audit foundations, and a static-shell PWA. It explicitly marks full identity proofing, complete records/transcripts, authenticated offline data, durable offline writes, synchronization conflict handling and Device SDK/Local Bridge as outstanding. Treat these explicit boundaries as acceptance requirements when porting features to the primary repository.


## Live implementation and parity checkpoint — 2026-12-25

- The canonical primary mainline catalogue currently has 91 unique atomic modules, all labelled In progress; 0 Planned, 0 fully implemented and verified. These are programme status labels, not completed functionality.
- The companion mainline has offline/device security contract documents and a DeviceWorkspace shell, but no matching offline durable queue or conflict-resolution runtime module. It must not be reported as code-parity equivalent to the primary OFF-004 branch.
- Primary PR [#1143](https://github.com/developulms/ulms/pull/1143) is a draft, stacked OFF-004 implementation adding local queue conflict persistence/review and version-fenced course-progress retry. Its checks are still running; no equivalent companion code has been ported or accepted.
- Companion work should first map the existing Gradebook/PWA/security model and its own test/runtime baseline, then implement an adapted vertical slice with separate exact-head CI and replica-set/browser acceptance. Do not copy the primary branch wholesale.
- The 16-workstream register found in the primary repository is dated 2026-12-19; its historical 12/79 snapshot is superseded by the current primary 91-module catalogue snapshot and should be refreshed separately.

## External standards validation refresh — 2026-12-25

These primary references inform the companion repository's roadmap; they are not conformance claims:

- 1EdTech LTI for secure third-party learning-tool launch, institutional role context and grade return: https://www.1edtech.org/standards/lti
- OWASP ASVS 5.0.0 stable baseline for verifiable application security requirements: https://asvs.owasp.org/
- WCAG 2.2 as the current W3C accessibility recommendation for refreshed interfaces: https://www.w3.org/TR/WCAG22/
- OpenTelemetry traces, metrics and logs with consistent semantic conventions; the framework is vendor-neutral and is not the storage/visualization backend: https://opentelemetry.io/docs/what-is-opentelemetry/ and https://opentelemetry.io/docs/specs/semconv/
- W3C Verifiable Credentials Data Model 2.0 for privacy-respecting, cryptographically verifiable academic credentials: https://www.w3.org/news/2025/the-verifiable-credentials-2-0-family-of-specifications-is-now-a-w3c-recommendation/
- MongoDB Change Streams for replica-set/sharded event observation with idempotent consumers and recovery: https://www.mongodb.com/docs/manual/changestreams/

## New primary-repository implementation checkpoint — LIB-004

Primary repository PR [#1144](https://github.com/developulms/ulms/pull/1144) now hardens reservation-hold queue input snapshots and rejects hostile reflection, accessor, hidden-field, symbol and sparse-array cases before FIFO evaluation. It is not companion code and must not be represented as companion parity. Port only after mapping the companion's equivalent library domain, authorization and transaction architecture.

Primary OFF-004 PR [#1143](https://github.com/developulms/ulms/pull/1143) passed the inspected CI, CodeQL, dependency review and governance checks but remains draft and stacked. The companion research PR [#381](https://github.com/helloinnovators4/ulms/pull/381) passed all inspected checks on head `91ed99d0be68da8d86e519a7520b3f0e28342eb0`.

The primary catalogue currently reports 91 modules in progress and zero accepted; these labels are not evidence of full implementation or acceptance.

## EU regulatory and credential ecosystem refresh — 2026-12-25

- **GDPR privacy by design/default:** incorporate purpose limitation, data minimisation, retention limitation, least-privilege access, pseudonymisation/encryption and demonstrable organisational measures throughout the platform lifecycle. This is a design baseline, not a legal compliance certification: https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en
- **EU AI Act:** as of this research date, the European Commission states the Act became applicable on 2 August 2026 with phased exceptions; AI literacy/prohibitions applied from 2 February 2025, GPAI governance from 2 August 2025, and high-risk education-use rules are scheduled from 2 December 2027 following the Omnibus timeline update. ULMS AI features therefore need a use-case inventory, risk classification, transparency, human oversight, traceability and institution-controlled enablement. Applicability must be assessed per intended use and role; this is not a legal opinion: https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai and https://ai-act-service-desk.ec.europa.eu/en/ai-act/timeline/timeline-implementation-eu-ai-act
- **European Digital Credentials for Learning (EDC):** Europass provides an infrastructure to issue, view, store, share and verify electronically sealed learning credentials, including diplomas, micro-credentials and transcripts. ULMS should investigate an adapter/issuer pathway, not hardwire a single wallet or credential vendor: https://europass.europa.eu/en/european-digital-credentials and https://europass.europa.eu/en/european-digital-credentials-learning

These requirements should become traceable controls and acceptance tests in IAM, REC, ANA, MAC, AI and credential modules. External standards references are research inputs, not evidence of ULMS compliance.

## Autonomous development checkpoint — 2026-12-25 (continued)

### Newly validated research sources
- 1EdTech Edu-API v1.0 specifies higher-education data exchange across SIS, LMS and campus applications, including persons, organizations, academic sessions, course offerings and enrollments: https://standards.1edtech.org/edu-api/specifications/standards/v1p0/
- 1EdTech LTI Core 1.3 supports secure launches and OAuth 2.0 / OpenID Connect integration: https://standards.1edtech.org/lti/
- 1EdTech QTI 3.0 enables digital exchange of assessment items, tests, usage data and results: https://www.imsglobal.org/node/196951
- Open Badges 3.0 aligns with Verifiable Credentials Data Model 2.0 and supports portable achievement credentials: https://www.imsglobal.org/spec/ob/v3p0
- OWASP ASVS 5.0.0 remains the stable application-security baseline: https://github.com/OWASP/ASVS

### Additional primary-repository implementation increments
- [PR #1144](https://github.com/developulms/ulms/pull/1144), LIB-004: reservation-hold request and queue input snapshots, strict property allowlists, tenant-bound queue projection, FIFO validation and adversarial tests. Initial CI failed in the test step. The failure was traced to the queue snapshot not checking duplicate idempotency keys while the regression test expects that invariant. The implementation now checks both hold IDs and idempotency keys. Latest rerun on head `5f0885cb72b6e633c006a362a32d42a37197a505`: CI and CodeQL were still running at this checkpoint; API container, dependency review and governance passed. Do not merge until the rerun passes.
- [PR #1145](https://github.com/developulms/ulms/pull/1145), ACA-006: strict immutable request snapshots for admissions intake, application, lifecycle, withdrawal and decision validation; dense bounded qualification-code arrays; adversarial proxy/accessor/hidden/unknown/symbol/sparse-array tests. Draft PR; exact-head checks queued at this checkpoint. End-to-end admissions provisioning and full lifecycle acceptance remain outstanding.
- [PR #1143](https://github.com/developulms/ulms/pull/1143), OFF-004: inspected CI, CodeQL, dependency review and governance passed; remains draft and stacked on unresolved OFF-003/OFF-002 dependency chain.

### Research-document PR verification
- Primary research [PR #1142](https://github.com/developulms/ulms/pull/1142), head `4d71583c06684c3402e9f42665067b756a82587e`: CI, CodeQL, dependency review and governance passed.
- Companion research [PR #381](https://github.com/helloinnovators4/ulms/pull/381), head `13d117e0d3d4983fe5ddc81096debc442a23bb70`: CI, CodeQL, dependency vulnerability audit and governance passed.
- These research PRs remain open; passing checks do not imply merged documentation or repository parity.

### Acceptance boundary
No PR in this checkpoint is claimed merged or deployed. The 91-module catalogue remains a programme inventory, not 91 completed modules. Continue implementation in parallel, preserve dependency order, and promote modules only after functional, security, tenant-isolation and integration acceptance.

## Further autonomous execution checkpoint — 2026-12-25

### New parallel implementation
- [PR #1146 — ANA secure export record snapshots](https://github.com/developulms/ulms/pull/1146): analytics secure-export metadata validation now constructs null-prototype snapshots from own property descriptors rather than returning caller-controlled records after validation. This prevents subsequent Proxy get traps from changing request, trusted-context, report, schedule or approval properties after the validation pass. Adds regression tests for proxy-backed requests/context and reflection failure. Draft; exact-head CI/CodeQL/dependency/governance checks queued at checkpoint. This is metadata-policy hardening, not export execution or delivery.
- [PR #1145 — ACA admissions request snapshots](https://github.com/developulms/ulms/pull/1145): first CI attempt failed three admissions tests. The failure log identified (a) a legacy contract where an untrusted client applicantSubjectId is accepted but ignored in favour of authenticated subject context, and (b) a missing withdrawal reason being expected to produce the explicit 5–500 character validation error. The validator allowlist and withdrawal validation were corrected on head `d3ef4df14b07d0b99ace48dcfc69da829c6ab279`. New exact-head CI was still running; no pass is claimed yet.
- [PR #1144 — LIB reservation hold snapshots](https://github.com/developulms/ulms/pull/1144): duplicate hold IDs and idempotency keys are checked before FIFO queue comparison. Exact-head checks on `737419bd219c6b7102a636cec701d6a7bcc6c1d3`: CI, CodeQL, dependency review, API container and governance all passed. PR remains draft and unmerged.
- [PR #1143 — OFF conflict persistence](https://github.com/developulms/ulms/pull/1143): inspected checks passed, but PR remains draft and stacked on its offline dependencies.

### Research audit and source refresh
- 1EdTech LTI supports secure learning-tool integration and grade return to institutional gradebooks: https://www.1edtech.org/standards/lti
- 1EdTech Edu-API supports higher-education data exchange between SIS, LMS and campus applications; 1EdTech standards portal: https://standards.1edtech.org/
- QTI 3.0 provides exchange of assessment items, tests, usage data and results: https://www.imsglobal.org/spec/qti/v3p0/impl/
- Open Badges v3.0 supports portable, verifiable achievement credentials: https://standards.1edtech.org/open-badges/
- MongoDB transactions provide multi-document ACID operations, and Change Streams are available on replica sets and sharded clusters: https://www.mongodb.com/docs/manual/core/transactions/ and https://www.mongodb.com/docs/manual/changestreams/
- EU AI Act timeline is progressive; current Commission service desk identifies 2 August 2026 as the majority-rules milestone and 2 December 2027 for Annex III high-risk systems, subject to Digital Omnibus updates: https://ai-act-service-desk.ec.europa.eu/en/ai-act/timeline/timeline-implementation-eu-ai-act
- Open edX architecture is a useful reference for stable APIs, independently deployed applications and micro-frontends, not a template to copy wholesale: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html

### Catalogue and acceptance status
The primary `docs/modules/catalog.md` still has 91 atomic module rows, all classified In progress; none is marked fully implemented and accepted. This is a programme tracking classification, not a verified feature count. Exact-head passing checks on one policy increment do not promote the entire module to complete. Continue preserving the difference between policy foundation, integrated service, user workflow, production deployment and acceptance.

## Exact-head verification correction — 2026-12-25

Subsequent GitHub Actions observations supersede the immediately preceding "running" state for these PR heads:

- [LIB-004 PR #1144](https://github.com/developulms/ulms/pull/1144), head `737419bd219c6b7102a636cec701d6a7bcc6c1d3`: CI, CodeQL, dependency review, API container and repository governance all passed. Draft, not merged.
- [ACA-006 PR #1145](https://github.com/developulms/ulms/pull/1145), head `d3ef4df14b07d0b99ace48dcfc69da829c6ab279`: CI, CodeQL, dependency review, API container and repository governance all passed after the initial three-test failure was corrected. Draft, not merged.
- [ANA-003 PR #1146](https://github.com/developulms/ulms/pull/1146), latest head `83261b42121f780e123fb2466d3ab7f09373a3e0`: dependency review, CI, API container, CodeQL and governance were queued/pending at the latest observation. No pass claimed for this head.
- [Primary research PR #1142](https://github.com/developulms/ulms/pull/1142), latest head `4825c9cbb073f68b8ab0de3684bd9589f580f8ae`: workflows queued after the latest research-document update.
- [Companion research PR #381](https://github.com/helloinnovators4/ulms/pull/381), latest head `93b736af087a5b34d2675417582c92ed53b00ed2`: workflows queued/running after the latest research-document update.
- OFF-004 PR #1143 remains a stacked draft; its previous inspected checks passed, but the dependency chain and remaining authenticated server/UI acceptance are not complete.

Passing CI verifies the code at the specified commit only. It does not imply the module is complete, the PR is merged, or production is deployed.

## Autonomous continuation checkpoint — 2026-12-25 (post-merge)

### Research clarifications
- 1EdTech Edu-API v1.0 is a final REST/JSON specification for higher-education entities including persons, organizations, academic sessions, course offerings and enrollments. The specification explicitly notes that its asynchronous binding is still under development and is not part of v1.0 Final. ULMS must not claim Edu-API asynchronous conformance based on an internal event bus. References: https://standards.1edtech.org/edu-api/specifications/standards/v1p0/ and https://www.1edtech.org/standards/edu-api
- LTI 1.3 and LTI Advantage provide secure tool launch, role provisioning, deep linking and assignment/grade services: https://www.1edtech.org/standards/lti
- QTI supports exchange of assessment items, tests and result data; 1EdTech provides conformance certification resources: https://www.1edtech.org/standards/qti/index
- OWASP ASVS 5.0.0 is the stable application-security verification baseline: https://asvs.owasp.org/
- WCAG 2.2 remains the current W3C Recommendation target. AccessibleEU reported EN 301 549 v4.1.1 in September 2026, adopting WCAG 2.2, while noting it is not yet the legal reference until cited in the EU Official Journal. ULMS should design toward WCAG 2.2 while separately tracking the applicable legal harmonised standard: https://www.w3.org/WAI/standards-guidelines/wcag/ and https://accessible-eu-centre.ec.europa.eu/content-corner/news/european-accessibility-standard-en-301-549-has-been-updated-2026-09-07_en

### Exact-head check corrections and merged research docs
- Primary research audit PR #1142 was merged after all exact-head checks passed. Merge commit: `45c0e6dc028c972970a7047692bc11821cb4383c`.
- Companion research audit PR #381 was merged after all exact-head checks passed. Merge commit: `39bdcf6794310222c044be5523da5dad14aac40b`.
- LIB-004 PR #1144 head `737419bd219c6b7102a636cec701d6a7bcc6c1d3`: CI, CodeQL, dependency review, API container and governance passed; remains draft/unmerged.
- ACA-006 PR #1145 head `d3ef4df14b07d0b99ace48dcfc69da829c6ab279`: CI, CodeQL, dependency review, API container and governance passed; remains draft/unmerged.
- ANA-003 PR #1146 head `83261b42121f780e123fb2466d3ab7f09373a3e0`: CI/typecheck/build, CodeQL, dependency review, API container and governance all passed; remains draft/unmerged.
- PPL-005 PR #1147 head `e62edaa0ca70d02b1fe3fa9717e5473186ab64f3`: checks queued at checkpoint; no pass claimed.
- FIN-006 PR #1091 is a draft with all five previously recorded exact-head workflows passed; GitHub currently reports it non-mergeable. Investigate branch conflict/base status before any readiness transition.
- OFF-004 PR #1143 remains a stacked draft. Its checks passing does not satisfy its dependent merge chain or authenticated server/UI acceptance.

### PPL-005 continuation — primary repository only
Draft PR #1147 hardens `person-document-policy.ts` by returning a null-prototype snapshot built from own property descriptors. Creation, release, revocation and persisted lifecycle validation no longer reread caller-controlled Proxy properties after validation; hostile reflection fails closed. Adversarial tests cover proxy-backed create/release/stored metadata and `ownKeys` failure.
The companion repository tree has no matching person-document policy path. This increment is therefore primary-only until a companion architecture mapping is designed and tested; no code parity is claimed.

### Programme status
The primary module catalogue contains 91 atomic module rows. All are currently labelled In progress; 0 Planned and 0 fully implemented/accepted. This is a programme tracking classification only. Modules remain incomplete until their service, persistence, authorization, user workflows, integration and acceptance gates are met. No production deployment is claimed.
## Standards and regulatory research refresh — 2026-12-25

- 1EdTech's official standards portal currently identifies Edu-API v1.0 as Final. Its synchronous REST/JSON service model is the v1.0 final exchange method; the asynchronous binding is still being developed and is explicitly not included in v1.0 Final. ULMS must not claim Edu-API asynchronous conformance from its own event bus. References: https://standards.1edtech.org/edu-api/ and https://standards.1edtech.org/edu-api/specifications/standards/v1p0/.
- OWASP ASVS 5.0.0 remains the stable release. The project's automatically refreshed bleeding-edge branch is useful for preview, but is not a stable production verification baseline. References: https://asvs.owasp.org/ and https://github.com/OWASP/ASVS/releases.
- Accessibility design target remains WCAG 2.2. AccessibleEU reports EN 301 549 v4.1.1 was published in September 2026 and adopts WCAG 2.2; until formal Official Journal citation, the legal reference remains EN 301 549 v3.2.1 based on WCAG 2.1 AA. ULMS should track technical accessibility target separately from the legally harmonised reference applicable to each deployment. Reference: https://accessible-eu-centre.ec.europa.eu/content-corner/news/european-accessibility-standard-en-301-549-has-been-updated-2026-09-07_en.
- The European Commission AI Act Service Desk now presents the progressive timeline with main roll-out through 2 August 2028: prohibited practices and AI literacy since 2 February 2025; GPAI governance/obligations since 2 August 2025; most rules and Article 50 transparency from 2 August 2026; additional listed transition provisions on 2 December 2026; Annex III high-risk obligations on 2 December 2027; Annex I product-embedded high-risk obligations on 2 August 2028. The timeline incorporates Digital Omnibus amendments; ULMS must recheck the official timeline before each compliance release. Reference: https://ai-act-service-desk.ec.europa.eu/en/ai-act/eu-ai-act-implementation-timeline.
- MongoDB retryable writes require replica-set or sharded topology; writes inside a multi-document transaction are not individually retryable, while transaction commit/abort operations are retryable. ULMS must combine transaction retry semantics with idempotent application commands and outbox delivery rather than assuming every transaction write is independently retried. Reference: https://www.mongodb.com/docs/manual/core/retryable-writes/.
- MongoDB Node.js driver transactions provide atomic multi-document changes: when an operation fails, the transaction aborts and changes are not visible. Use this for cross-record academic/finance workflows only where transaction boundaries and outbox append are correctly coupled. Reference: https://www.mongodb.com/docs/drivers/node/current/crud/transactions/.

### ULMS design implications
- Maintain an interoperability matrix distinguishing implemented adapters, contract tests, certified conformance and unimplemented bindings.
- Build an ASVS 5.0.0 traceability matrix across API, frontend, identity, data access, deployment and operational controls.
- Add WCAG 2.2 AA checks to component-level tests, workflows, PDFs and mobile/offline states; separately record current legal standard status per jurisdiction.
- Add AI system inventory, risk classification, transparency, human oversight, literacy and audit evidence to MAC governance. Do not treat every AI feature as the same risk category.
- For MongoDB, test retry/idempotency and transaction/outbox atomicity against a real replica set; do not rely on standalone MongoDB tests for these guarantees.


## Global research refresh — 25 December 2026

The following official references were rechecked for this update. Treat them as engineering inputs, not blanket certification or legal-compliance claims.

### Higher-education data interoperability
- **1EdTech Edu-API v1.0** remains the higher-education administrative interoperability baseline for persons, organizations, academic sessions, course offerings, enrollments and their relationships. Its synchronous REST/JSON specification is Final; the separate Best Practices and Implementation Guide is Candidate Final. Keep ULMS canonical domain records internally and expose standards through versioned adapters. Sources: https://standards.1edtech.org/edu-api/specifications/standards/v1p0/ and https://standards.1edtech.org/edu-api/.
- Edu-API explicitly distinguishes time-independent course templates from scheduled/delivered course offerings and describes offerings as enrollable. This reinforces the need for stable offering identity, academic-session relationships and explicit enrollment edges in both repositories. Source: https://standards.1edtech.org/edu-api/specifications/standards/v1p0/.

### Security and API lifecycle
- **NIST SP 800-228-upd1**, updated 13 March 2026, adds API risk categories and recommended controls by lifecycle stage. ULMS should map those controls to design review, schema validation, authentication/authorization, workload identity, rate limiting, runtime monitoring and CI evidence. Source: https://csrc.nist.gov/pubs/sp/800/228/upd1/final.
- **OWASP ASVS 5.0.0** is the stable application-security verification baseline. Maintain control-to-code-owner-to-test evidence and avoid claiming ASVS certification. Source: https://asvs.owasp.org/.
- **GDPR Article 5 principles** require lawful/fair/transparent processing, purpose limitation, minimisation, accuracy, storage limitation, integrity/confidentiality and accountability. ULMS data models, analytics, audit retention, exports, AI and student records need purpose and retention metadata plus institution-controlled governance. Source: https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en.

### Data integrity, events and observability
- MongoDB multi-document transactions provide atomicity across documents/collections on supported replica-set and sharded topologies; use them where domain invariants span multiple records. Avoid overusing transactions where aggregate modelling is sufficient. Source: https://www.mongodb.com/docs/manual/core/transactions/.
- MongoDB change streams are available on replica sets and sharded clusters. Use them as a change-notification mechanism, not a substitute for ULMS's durable outbox/inbox, event schema registry, idempotent consumers or replay controls. Source: https://www.mongodb.com/docs/manual/changestreams/.
- OpenTelemetry is a vendor-neutral framework/toolkit for generating, exporting and collecting traces, metrics and logs; it is not itself a storage or dashboard backend. MAD must consume authoritative telemetry and preserve tenant/privacy boundaries. Source: https://opentelemetry.io/docs/what-is-opentelemetry/.

### Accessibility and AI governance
- **WCAG 2.2** is a W3C Recommendation published 12 December 2024 and applies across desktop, mobile and other device contexts. ULMS should target WCAG 2.2 AA with automated checks plus keyboard, screen-reader and task-based manual acceptance. Source: https://www.w3.org/TR/WCAG22/.
- Education-related AI capabilities require intended-purpose classification, transparency and human oversight appropriate to the actual use case. Maintain an AI system inventory and recheck the official EU AI Act timeline before each compliance release; do not make blanket claims that all educational AI uses share one legal category. Source: https://ai-act-service-desk.ec.europa.eu/en/education-and-vocational-training and https://ai-act-service-desk.ec.europa.eu/en/ai-act/annex-3.

### Architecture decisions reaffirmed
1. ULMS owns its institutional, academic, learning, finance, library, identity, credential, communication, analytics, integration and offline/device capabilities. Third-party products are optional adapters, never required for core workflows.
2. Each repository retains its own source architecture, package baseline, migration runner, test conventions and security boundaries. Reconcile evidence and domain contracts; do not bulk-copy code.
3. MAC is the privileged control plane; MAD is an evidence-based observability plane. Keep secrets as references, require scoped authorization and audit privileged actions.
4. Tenant isolation must cover HTTP, background jobs, outbox/inbox, caches, search, files, analytics, exports and device synchronization.
5. A module is complete only after authenticated end-to-end workflows, strict persistence/migrations, authorization, audit/outbox, failure recovery, replica-set and cross-tenant tests, frontend accessibility, operations and synchronized documentation pass.


## Repository execution update — 25 December 2026

- Companion PR #389 merged as `23a2e54b092e569b6a97ceb22105f2e947be416d` after all four exact-head workflows passed (ULMS CI, CodeQL, dependency vulnerability audit and repository governance). It documents the canonical calendar/term/course-offering API prerequisite before attendance parity; it does not add runtime API behavior.
- Primary PR #1158 delivered the first attendance API increment and primary PR #1159 delivered the transactionally coupled correction ledger. These primary changes are evidence for domain requirements only; they have not been copied into this repository.
- The companion academic backend remains incomplete: canonical calendar/term persistence and API, course-offering lifecycle, dependency registry, transactional audit/outbox integration and replica-set HTTP acceptance remain required before attendance parity.
- Companion and primary package baselines, source layouts, migration runners, security controls and tests remain independently governed.

 
## 8. Live research and repository revalidation addendum — 25 December 2026

This addendum supersedes earlier source/status statements where the live source or current mainline evidence differs. It does not promote modules to complete.

### 8.1 Revalidated global standards and regulatory sources

- **1EdTech higher-education interoperability:** The official standards portal lists Edu-API for higher-education enterprise data, LTI for secure tool launch and exchange, plus the wider QTI, CASE, Caliper, Open Badges, CLR and Common Cartridge ecosystem. Edu-API v1.0 specifies OAuth 2.0 client-credentials security requirements. Keep ULMS canonical models independent of standards and implement versioned, tenant-authorized adapters; do not claim certification without the relevant conformance process. Sources: https://standards.1edtech.org/ ; https://standards.1edtech.org/edu-api/specifications/standards/v1p0/ ; https://www.1edtech.org/specifications
- **EU AI Act — important timeline correction:** Use the consolidated Regulation (EU) 2024/1689 as amended by Regulation (EU) 2026/1744 (consolidated text dated 27 July 2026), not older summary timelines. Annex III high-risk obligations apply from **2 December 2027**; Annex I product-related high-risk obligations apply from **2 August 2028**. Education use cases that determine admission/access, assign learners to institutions/programmes, evaluate learning outcomes, assess educational level, or monitor prohibited behaviour during tests can fall within Annex III high-risk categories. Each ULMS AI feature needs a documented intended-purpose and risk classification. Sources: https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai ; https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-113 ; https://eur-lex.europa.eu/eli/reg/2024/1689/2026-07-27/eng
- **GDPR:** Privacy by design/default and controller accountability must shape data models, exports, access controls, retention, deletion, audit and tenant configuration. Institutional legal basis and controller/processor roles must be documented rather than guessed by the platform. Source: https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/
- **Application security:** Pin OWASP ASVS **5.0.0** as a versioned verification baseline, mapping requirement IDs to threat models, tests and release evidence. Source: https://asvs.owasp.org/
- **Accessibility:** Use WCAG 2.2 as the accessibility target, including keyboard, focus, authentication, error feedback, timing and re-authentication. Source: https://www.w3.org/TR/WCAG22/
- **Digital credentials:** W3C Verifiable Credentials Data Model 2.0 and W3C Digital Credentials work are relevant to portable, verifiable credentials; design issuer, holder and verifier roles, status/revocation, privacy-preserving disclosure and accessible cross-device presentation. Sources: https://www.w3.org/TR/vc-data-model-2.0/ ; https://www.w3.org/TR/digital-credentials/
- **Open analytics:** Map learning and operational event collection to interoperable Caliper/xAPI concepts where appropriate, with explicit event purpose, retention and access control. Avoid unrestricted student surveillance. Source: https://edtechforlearning.org/projects-analytics/

### 8.2 Repository evidence and parity correction

The primary repository's fresh recursive mainline tree contains **60 numbered MongoDB migration files**, through migration 0060. This supersedes the earlier snapshot statement of 51 migrations in Section 4. The latest inspected files include 0058 platform configuration registry, 0059 learning attendance and 0060 learning attendance correction ledger. File count does not prove production migration execution.

The primary canonical catalogue contains **91 unique atomic module rows across 16 workstreams**, all marked In progress, with 0 Planned and 0 fully implemented and verified at the 25 December checkpoint. In progress includes partial foundations and active work; it does not mean functional completeness. The companion repository's older 75/16 catalogue is a historical companion snapshot and must not be conflated with the primary register.

The companion repository does not have source-code/runtime parity with the primary. A fresh recursive tree comparison found 1,292 primary entries, 567 companion entries, 115 shared paths, 1,177 primary-only paths and 452 companion-only paths; neither tree was truncated. The companion tree had zero files matching the primary numbered migration path `services/api/src/database/migrations/*.ts|*.js`. This does not prove that the companion has no database logic; it means its migration layout is not aligned to the primary path. Preserve companion-only code, tests, schema history and evidence. Reconcile module-by-module and file-by-file; do not overwrite or blindly copy migrations, lockfiles, runtime config or source trees.

### 8.3 Revised parallel delivery controls

Continue independent modules in parallel, reserving shared contracts for platform identity/tenant context, authorization, event envelopes, audit, MongoDB migrations and module catalogue ownership. Use short-lived feature branches, explicit dependency declarations, atomic vertical slices and one canonical status update per merged increment. Avoid multiple PRs independently rewriting the same catalogue/status files unless deliberately stacked.

Test hostile caller-controlled objects (getters, setters, symbol/non-enumerable keys, sparse arrays and unexpected prototypes) before using snapshots in authorization, accounting, academic or privileged operations. Use descriptor-based allowlisted snapshots where the threat model requires them; client-side validation is not a security boundary.

### 8.4 Updated priority order

1. Finish tenant context and authorization across HTTP, workers, integrations and offline replay.
2. Close identity/session/MFA lifecycle gaps and privileged actor/session binding.
3. Complete MAC control-plane persistence, queue/lease/credential execution, audit and provider adapters; tie MAD health and alerts to real telemetry.
4. Complete high-impact student/academic/grade/finance workflows with transactional audit/outbox and replica-set race/rollback tests.
5. Finish library, communication, HR, research and student-service lifecycles.
6. Finish offline durable writes, conflict review, device registration/revocation and replay safety.
7. Deliver integration conformance, reporting/search, observability, backup/restore and developer extension contracts.
8. Run accessibility, privacy, security, browser and live deployment acceptance before promoting any module.

**Status: research and evidence refresh only. No module completion or production acceptance is asserted by this addendum.**

 
### 8.5 Global higher-education platform benchmark refresh

Public product and developer materials reinforce several architectural patterns relevant to ULMS:

- **Ellucian Student / Banner / Colleague:** benchmark the end-to-end student lifecycle, student finance, HCM, role-based workspaces, institutional analytics, workflow automation and integration platform. Its current positioning also highlights policy-grounded AI agents. ULMS should benchmark lifecycle breadth and cross-domain workflows, while retaining university-controlled deployment/data governance and standards-based interoperability. Sources: https://www.ellucian.com/products/student/student-information-systems ; https://www.ellucian.com/products/platform ; https://www.ellucian.com/newsroom/ellucian-student-arrives-unified-ai-platform-built-future-higher-education
- **Workday Student:** benchmark the shared data model and integration of admissions, academic foundation, curriculum/registration, records, advising, student financials, HR, finance, payroll, grants and analytics. Workday's own implementation guidance warns that Student has significant dependencies on HCM and Financial Management and recommends an overarching plan for business processes, security and reporting. ULMS implication: shared platform foundations and domain dependency sequencing must precede broad lifecycle rollouts. Sources: https://www.workday.com/en-gb/topics/hr/higher-education-software.html ; https://doc.workday.com/admin-guide/en-us/student/setup-considerations--workday-student.html
- **Open edX:** benchmark extensible learning delivery, independently deployable services, APIs and React micro-frontends. Sources: https://docs.openedx.org/ ; https://github.com/openedx/openedx-platform
- **Moodle:** benchmark plugin lifecycle, role/capability model, activity modules and upgrade compatibility. Source: https://moodledev.io/

These are vendor/product research references, not independent certification or proof of customer outcomes. The intended ULMS differentiators remain modular institutional sovereignty, transparent module contracts, open standards, explicit multi-tenant isolation, self-host/deploy portability, complete cross-domain workflows and auditable AI automation.

 
### 8.6 Global architecture and product research source register

The following primary sources should remain part of the living architecture research register. Re-check versions and conformance requirements during each architecture decision record (ADR); this register is not a claim of product certification.

| Domain | Global reference | ULMS architecture implication |
|---|---|---|
| Higher-education interoperability | 1EdTech standards: https://www.1edtech.org/specifications | Standards adapters for Edu-API, LTI, QTI, CASE, Caliper, Open Badges and Comprehensive Learner Records; keep ULMS domain model canonical and version adapters. 1EdTech states conformance requires membership and certification; never claim it merely because an API is implemented. |
| Higher-ed platform services | Ellucian Platform: https://www.ellucian.com/products/platform | Benchmark shared workspaces, reporting/analytics, process automation and integration services; do not copy vendor-specific architecture. |
| Learning platform architecture | Open edX architecture: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html | Prefer stable documented APIs, independently deployable bounded services and micro-frontends where the operational cost is justified. |
| Learning extensibility | Moodle developer docs: https://moodledev.io/ | Benchmark plugin lifecycle, capability/role controls, upgrade compatibility and extension contracts. |
| Multi-tenant data architecture | MongoDB Atlas multi-tenant architecture: https://www.mongodb.com/docs/atlas/build-multi-tenant-arch/ | Select database-per-tenant versus shared collections by tenant count, isolation requirements, query consistency and operations; never rely on client-supplied tenantId. Shared-collection isolation is an application-enforced security boundary. |
| Transactions and event-driven data | MongoDB transactions: https://www.mongodb.com/docs/manual/core/transactions/ ; change streams: https://www.mongodb.com/docs/manual/changestreams/ | Use replica-set transactions for atomic cross-collection business invariants; use outbox/inbox and idempotent consumers for durable integration; change streams are a delivery/observation mechanism, not a substitute for transactional outbox semantics. |
| Application security | OWASP ASVS 5.0.0: https://asvs.owasp.org/ | Map version-pinned controls to code, test IDs, threat models, review evidence and release gates. |
| Accessibility | WCAG 2.2 Recommendation: https://www.w3.org/TR/WCAG22/ | Build accessibility into shared components and test automated plus human workflows for keyboard, focus, forms, authentication and responsive use. |
| Verifiable academic credentials | W3C VC Data Model 2.0: https://www.w3.org/TR/vc-data-model/ ; Open Badges 3.0: https://www.imsglobal.org/spec/ob/v3p0/main/ | Model issuer/holder/verifier, credential status, revocation, evidence, selective disclosure and interoperable achievement claims. |
| Observability | OpenTelemetry: https://opentelemetry.io/docs/what-is-opentelemetry/ ; semantic conventions: https://opentelemetry.io/docs/specs/semconv/ | Standardize traces, metrics and logs across web/API/workers/providers; avoid vendor lock-in and keep sensitive academic/identity fields out of telemetry attributes. |
| EU AI governance | Consolidated AI Act: https://eur-lex.europa.eu/eli/reg/2024/1689/2026-07-27/eng | Inventory each AI feature by intended purpose, provider/deployer role, risk class, human oversight, transparency, logging and evidence. Education admission/access, learner placement, outcome evaluation and exam behaviour monitoring require specific Annex III assessment. |
| EU privacy | GDPR: https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/ | Design for data minimisation, purpose limitation, access/export, retention/deletion, controller/processor allocation and auditable processing configuration. |

### 8.7 Global research synthesis and ULMS design decisions

1. **One coherent university lifecycle, not disconnected departmental products.** Connect recruitment/admissions, applicant decisions, enrolment, academic planning, teaching, assessment, results, progression, fees, graduation, alumni and credential verification through stable domain events and shared identity.
2. **Modular monolith first where it protects delivery; independently deploy services where boundaries justify it.** Avoid premature microservice proliferation. Domain boundaries, APIs, event contracts and deployment boundaries should be explicit and testable.
3. **Institutional sovereignty by design.** Support tenant-controlled data, academic policy, integrations, retention, regional deployment, export, backup/restore and documented exit paths. Keep platform-wide administration separate from institutional roles.
4. **Security is enforced at every boundary.** Tenant context must originate from a trusted authenticated principal or verified system-worker credential, be immutable through request/job execution, and be applied in repository filters, cache keys, events, search, files and offline replay. Authorization must be server-side and audited.
5. **Financial and academic invariants require durable transactions.** Fees, refunds, grade publication, transcript issuance, enrolment and progression need optimistic concurrency, idempotency, append-only audit and transactional outbox/inbox. Never let a policy-only function masquerade as persisted workflow.
6. **AI is a governed service layer, not a hidden authority.** Use explicit agent scopes, tool permissions, budgets, provenance, approvals, audit, prompt-injection isolation, retention controls and human review for consequential academic/financial decisions.
7. **Offline is a distributed-systems capability.** Use per-tenant/device encryption and identity, durable operation IDs, version preconditions, replay windows, revocation, conflict queues and explicit resolution. Never permit stale offline state to bypass server authorization.
8. **MAC and MAD are separate control and observation planes.** MAC performs privileged, audited configuration/operations; MAD reports measured health, tenant progress, cost and alerts. MAD must not expose secrets or become an unguarded write surface.
9. **Provider portability is capability-based.** Maintain provider manifests and adapters for Vercel, Namecheap, Bluehost and other hosting/infrastructure services, with capability discovery and safe failure. A registered provider manifest is not a live authenticated provider integration.
10. **Accessibility, localization and institutional policy are first-class.** Build keyboard/screen-reader accessibility, time zones, calendars, currencies, locale formatting and configurable institutional rules into the platform foundations rather than bolt-ons.

**Research limitation:** Vendor product pages are useful for capability benchmarking, not independent evidence of comparative quality, security or customer outcomes. Standards references establish design targets, not conformance. Regulatory applicability must be assessed for each institution, deployment, AI feature and data flow with qualified legal review where required.
