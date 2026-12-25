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


## Live implementation checkpoint — 2026-12-25

- The current primary mainline catalogue contains 91 unique atomic module rows: 91 labelled In progress, 0 Planned, 0 fully implemented and verified. This is a programme tracking label snapshot, not 91 completed modules. No module has been promoted to complete.
- The 16-workstream frontend register at `docs/roadmap/16-workstream-frontend-execution-register-2026-12-19.md` is a historical 2026-12-19 baseline. Do not present its 12/79 counts as current; refresh it against the current catalogue and repository evidence.
- Primary PR [#1143](https://github.com/developulms/ulms/pull/1143) adds a bounded OFF-004 increment: validated server conflict snapshots, local durable-queue convergence/retry/manual-review integration, scoped conflict-review listing, explicit local resolution and fresh idempotency keys. It now requires versioned course-progress mutations to prevent unsafe unversioned conflict replay. The PR is draft, stacked on OFF-004/OFF-003/OFF-002, and exact-head CI/CodeQL are still running; it is not merged or accepted.
- Remaining OFF-004 acceptance: authenticated server version/ETag conflict contract, transactional audit events, user-facing accessible review UI, browser/API concurrency tests and end-to-end online/offline recovery.

## External standards validation refresh — 2026-12-25

The following primary sources were checked during this refresh. These are architecture and acceptance inputs, not evidence that ULMS already conforms to them.

- **Learning tool interoperability:** 1EdTech LTI provides a secure integration pattern for institutionally enrolled users, roles and grade return. Use it for approved third-party learning tools, with platform-controlled issuer/client registration and tenant-bound launch validation: https://www.1edtech.org/standards/lti
- **Application security verification:** OWASP ASVS 5.0.0 is the stable application-security requirements baseline; the automatically generated bleeding-edge branch is useful for preview only, not a production compliance claim: https://asvs.owasp.org/ and https://github.com/OWASP/ASVS/releases
- **Accessibility:** W3C recommends WCAG 2.2 as the current guideline for updated accessibility work. Add keyboard, focus, target-size, authentication and responsive workflow checks to each workstream acceptance suite: https://www.w3.org/TR/WCAG22/
- **Observability:** OpenTelemetry is a vendor-neutral framework for generating, exporting and collecting traces, metrics and logs; it is not itself a telemetry storage or visualization backend. Use semantic conventions consistently across ULMS services and MAC/MAD: https://opentelemetry.io/docs/what-is-opentelemetry/ and https://opentelemetry.io/docs/specs/semconv/
- **Digital credentials:** W3C Verifiable Credentials Data Model 2.0 is a Recommendation and a suitable interoperability reference for cryptographically verifiable education credentials, subject to privacy, issuer and revocation design: https://www.w3.org/news/2025/the-verifiable-credentials-2-0-family-of-specifications-is-now-a-w3c-recommendation/
- **MongoDB change propagation:** Change Streams are available on replica sets and sharded clusters and can support event-driven projections/notifications; use resume tokens, idempotent consumers, bounded processing and recovery controls rather than treating a stream as a transactional outbox replacement: https://www.mongodb.com/docs/manual/changestreams/

## New implementation checkpoint — LIB-004

Primary PR [#1144](https://github.com/developulms/ulms/pull/1144) adds defensive immutable snapshots for reservation/hold command records and queue entries, rejects proxy reflection failures, accessors, non-enumerable and symbol fields, and rejects sparse or hostile queue arrays before FIFO evaluation. It remains a draft with exact-head CI, CodeQL, dependency review, API-container and governance checks pending. This is a policy-hardening increment; durable transactional hold queue and circulation integration remain incomplete.

## Exact-head workflow refresh

- OFF-004 PR [#1143](https://github.com/developulms/ulms/pull/1143): CI, CodeQL, dependency review and governance passed on inspected head `a790f6ff15b49acb45ada81d1339c706dde9bf4d`; draft and stacked; not merged.
- Primary research PR [#1142](https://github.com/developulms/ulms/pull/1142): latest inspected head `90e0d915a50ab322b96db832c97406d13eec5ac2` passed CI, CodeQL, dependency review and governance.
- Companion research PR [#381](https://github.com/helloinnovators4/ulms/pull/381): latest inspected head `91ed99d0be68da8d86e519a7520b3f0e28342eb0` passed CI, CodeQL, dependency vulnerability audit and governance.
- LIB-004 PR [#1144](https://github.com/developulms/ulms/pull/1144): latest head `7499bf1824be8bd6a1e3e8021a3891fbae4f44a3`; checks queued/pending at this observation.

No module has been marked complete by these increments.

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


## Exact-head verification note — research checkpoint PR #1160

At the 2026-12-25 repository recheck, pull request #1160 targeted `main` at base commit `1bc02580d8dd28329f687d09dfdbe7499c7ad011` and its observed head was `66644276566bcad099c3a9622e156f66938cd615`. The pull request remained open and draft. At the time of inspection, the exact-head checks showed CodeQL, required governance documents, TypeScript/JavaScript analysis and dependency review completed successfully; workspace install, typecheck and build remained in progress. This is a point-in-time check snapshot, not an all-green or merge-readiness claim. Recheck the pull request's current head and checks before review or merge. The repository's main branch remains unchanged by this research addendum until the pull request is reviewed and merged.


## 14. Global research refresh and live delivery recheck — 2026-12-25 (later poll)

### New/confirmed official research observations

- The 1EdTech standards portal currently identifies Edu-API as the higher-education enterprise data exchange standard for organizations, courses, enrolments and outcomes across SIS, LMS and campus applications; LTI covers secure tool launch and exchange; OneRoster is the K–12 counterpart. ULMS should use Edu-API for higher-education domain exchange and LTI 1.3 for tool integration rather than incorrectly applying OneRoster as the primary university SIS contract. https://standards.1edtech.org/
- 1EdTech's roadmap lists Edu-API early-adopter implementations and certification-suite work, including a planned higher-education Gradebook Service. Treat this as a standards-evolution signal: keep the ULMS gradebook adapter versioned and avoid hard-coupling to an unstable draft/service profile. https://www.1edtech.org/standards/roadmap
- QTI 3.0.1 provides a public interchange specification for assessment items, tests, usage data and results reporting, including accessibility-related delivery support. Map QTI packages through a validation/scanning adapter; never execute imported content as trusted application code. https://www.imsglobal.org/spec/qti/v3p0/impl/
- CASE 1.1 and Caliper can link machine-readable outcomes/frameworks to learning activities and analytics. Preserve framework/item identifiers and versioned provenance, and keep analytics events distinct from authoritative grade or transcript records. https://www.imsglobal.org/spec/case/v1p1/impl/
- OWASP's current multi-tenant guidance explicitly extends isolation beyond HTTP and database queries to asynchronous work, queues, storage, caches, audit and tenant-aware resource controls. Classify each job as global, tenant-scoped or explicitly cross-tenant; authenticate its producer; re-establish and reauthorize scope at consumption; scope idempotency and dead-letter access. https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
- OWASP Secure by Design guidance reinforces idempotent handlers, local ACID transactions, saga orchestration and compensating actions for multi-service workflows. This supports ULMS transactional outbox/inbox plus explicit reconciliation rather than pretending cross-service delivery is exactly once. https://owasp.github.io/www-project-secure-by-design-framework/
- OWASP's MCP security testing guidance is a relevant design input for ULMS agent/tool execution: authenticate and authorize each operation, isolate tenant context in model/tool state, and do not treat a generic approval as permission for a later unrelated high-impact action. https://github.com/OWASP/MCP-Security-Testing-Guide/blob/main/04.%20Secure%20MCP%20Development.md

### Primary repository state recheck

- `developulms/ulms` main remains at `1bc02580d8dd28329f687d09dfdbe7499c7ad011`; no change to main is claimed by this checkpoint.
- The open pull request collection returned 73 PRs. This is a point-in-time count and must be refreshed before future integration decisions.
- PR #1162 (COM-004 render-input hardening) exact head `0ef152d6586c31e76113fb5428ff8c4a8efa935c`: all six checks completed successfully (CodeQL, workspace install/typecheck/build, TypeScript/JavaScript analysis, dependency review, API container image and required governance documents). It remains a draft and is not module acceptance.
- PR #1143 (offline conflict persistence/review) exact head `a790f6ff15b49acb45ada81d1339c706dde9bf4d`: all eight reported checks completed successfully; it remains a draft and targets the dependency branch `feature/off-004-sync-conflict-resolution`, not main. Its dependency chain must be reconciled before integration.
- PR #1161 is a one-line catalogue row-integrity correction and its exact-head checks were all successful. It remains a draft; review the row and table structure before promoting it.
- PRs #1144–#1147 are separate library, admissions, analytics and people security-hardening increments. Their changes overlap shared strict-record patterns but must be integrated against the relevant domain branch and tests, not cherry-picked blindly.
- PR #1160's latest observed head is `92c41e8b21340ddbb1b8a4d43c4b4f6438b9254b`. On that exact head, repository governance and dependency review passed; CodeQL and ULMS CI were still running at the last poll. Do not mark the research PR ready/merged until all required checks are green and the content is reviewed.

### Workstream-wide implementation implications

1. Standardize a versioned interoperability boundary for Edu-API, LTI 1.3, QTI 3, CASE, Caliper, credentials, library and finance formats; store source/version/provenance and validate every import/export.
2. Enforce immutable server-derived tenant context at HTTP, worker, queue, event, cache, storage and agent/tool boundaries; reauthorize delayed work and make idempotency/deduplication tenant-aware.
3. Use bounded local transactions and outbox/inbox within services; orchestrate long-running provisioning, payment, integration and deployment as sagas with explicit compensation and reconciliation.
4. Keep official academic outcomes and finance ledger records separate from analytics/telemetry and offline optimistic state.
5. For autonomous agents, use per-action capability grants, resource-bound approvals, expiry, actor identity, audit and policy checks at execution time; do not allow broad conversational intent to become unrestricted platform authority.
6. Treat standards mapping, OWASP controls and documented architecture as requirements; do not claim certification, legal compliance, security assurance or production readiness without corresponding evidence.


---

## 2026-12-25 global standards research addendum — interoperability, assessment, learning data and security

This addendum extends the ecosystem research with current primary-source standards review. These are architecture recommendations and conformance targets; they are not claims of ULMS certification or completed implementation.

### 1. Higher-education enterprise interoperability — 1EdTech Edu-API v1.0

Edu-API v1.0 defines a structured vocabulary and REST/JSON services for exchange of higher-education entities between systems of record and downstream consumers. The model includes persons, organizations, academic sessions, courses, course offerings, components and enrollments. Its published security requirements include OAuth 2.0 client-credentials support; the specification describes asynchronous binding work as not included in the v1.0 final release.

ULMS design consequence:
- Establish an explicit Edu-API adapter boundary rather than exposing internal MongoDB documents as the public integration contract.
- Map ULMS canonical entities to Edu-API resources with versioned mapping rules and tenant-bound authorization.
- Treat inbound roster/enrolment updates as idempotent commands with provenance, replay protection, audit and reconciliation.
- Keep ULMS-native lifecycle capabilities authoritative where institutional policy extends beyond the interoperability model.
- Do not claim Edu-API conformance until the applicable conformance guide and test suite are completed.

Primary sources: https://www.1edtech.org/standards/edu-api and https://standards.1edtech.org/edu-api/specifications/standards/v1p0/

### 2. External learning tools — LTI 1.3 and LTI Advantage

1EdTech describes LTI 1.3 as the modern OAuth 2.0/JWT-based security model for connecting remote learning tools. LTI Advantage includes Assignment and Grade Services (AGS), Names and Role Provisioning Services (NRPS), and Deep Linking.

ULMS design consequence:
- Build an LTI platform adapter with strict issuer/client/deployment registration, JWKS rotation, nonce/state validation, audience checks, replay prevention and tenant-bound deployment context.
- Map AGS grade events into the ULMS gradebook through explicit, versioned mappings and moderation/release rules; never let a tool directly publish official results.
- Use NRPS only with least-privilege scopes and purpose-limited disclosure.
- Treat deep-linked resources as external references with lifecycle, availability and security policy.
- Maintain per-tenant registration, key lifecycle, launch audit and tool revocation.

Primary sources: https://www.1edtech.org/standards/lti and https://www.imsglobal.org/spec/lti/v1p3/

### 3. Assessment portability — QTI 3.0

The 1EdTech QTI 3.0 specification supports exchange of assessment items, tests, usage data and results reporting. Its accessibility-oriented features support more portable assessment workflows.

ULMS design consequence:
- Define a QTI import/export boundary for item banks, tests and assessment packages.
- Preserve assessment versioning, item provenance, scoring rules and accessibility metadata.
- Validate archives, XML/JSON payloads, external references and resource limits before processing.
- Separate imported assessment content from approved/published assessment versions.
- Run interoperability fixtures against the QTI 3.0.1 specification before claiming support.

Primary source: https://www.imsglobal.org/spec/qti/v3p0/impl/

### 4. Learning analytics and experience records — Caliper and xAPI

1EdTech lists Caliper Analytics 1.2 as a final specification. The xAPI work has also progressed into the IEEE standards ecosystem; IEEE 39274-1-1:2025 describes interoperable JSON and REST mechanisms for recording learning experiences and exchanging them with a Learning Record Store.

ULMS design consequence:
- Keep operational audit events distinct from learning analytics events and official academic records.
- Introduce a tenant-aware event taxonomy and schema registry before accepting third-party event streams.
- Use Caliper/xAPI adapters for learning experience exchange where the use case requires them; do not make either the internal transactional event bus.
- Apply data minimisation, purpose limitation, pseudonymous identifiers, retention rules and consent/legal-basis controls.
- Avoid inferring high-stakes academic decisions directly from telemetry.

Primary sources: https://www.1edtech.org/specifications and https://standards.ieee.org/ieee/39274-1-1/11363/

### 5. Interoperability security — 1EdTech Security Framework

1EdTech's Security Framework describes common security patterns for education interoperability, including OAuth 2.0, JWT and OpenID Connect. It explicitly frames security as shared responsibility across the specification, product implementation, institutional review, supplier practices and ongoing risk management.

ULMS design consequence:
- Reuse the platform's trusted identity, tenant context, authorization and audit foundations for every interoperability adapter.
- Require explicit registration, credential rotation, scope minimisation, tenant binding and revocation.
- Treat partner-supplied role and membership assertions as untrusted until validated against configured trust relationships.
- Include negative tests for wrong issuer, audience, tenant, deployment, replay, expired keys and privilege escalation.

Primary source: https://www.1edtech.org/standards/security-framework

### 6. Programme mapping

| Standard / capability | Primary ULMS workstreams | Required implementation boundary |
|---|---|---|
| Edu-API | Academic administration; integration; developer ecosystem | Versioned higher-education REST adapter and canonical entity mappings |
| LTI 1.3 / Advantage | Learning; grades; integration; developer ecosystem | Secure platform registration, launches, AGS, NRPS and Deep Linking |
| QTI 3.0 | Learning; assessment; grades and records | Validated assessment import/export and versioned item/test lifecycle |
| Caliper / xAPI | Learning; reporting; integration | Governed event schemas, tenant-safe analytics and retention |
| 1EdTech Security Framework | Identity; platform; integration; operations | Shared OAuth/OIDC/JWT trust, scopes, audit and revocation |

### 7. Research-to-implementation controls

1. Standards are adapter contracts, not replacements for ULMS domain models or institutional rules.
2. Standards support must be tracked separately as planned, implemented, tested and formally certified.
3. No adapter may bypass immutable tenant context, RBAC/ABAC, audit, data minimisation or retention controls.
4. Integration tests must include cross-tenant denial, replay, malformed payload, credential rotation, idempotency, partial failure and recovery.
5. The standards registry should record version, profile, supported features, unsupported features, test evidence and certification status for every adapter.
6. No claim of conformance, certification or production readiness is valid without the corresponding evidence.



### 8. Accessibility and inclusive design — WCAG 2.2

W3C describes WCAG 2.2 as the current WCAG 2 recommendation, organised around perceivable, operable, understandable and robust content, with testable success criteria at A, AA and AAA levels. WCAG applies to dynamic web applications, mobile content and AI interfaces. ULMS programme acceptance should use WCAG 2.2 AA as the baseline target, with additional jurisdictional requirements (including EN 301 549 where applicable) tracked separately.

ULMS design consequence:
- Establish reusable accessible design-system primitives and interaction patterns.
- Test keyboard-only navigation, focus visibility/order, labels and errors, contrast, zoom/reflow, target size, authentication accessibility, screen-reader semantics, status announcements and accessible alternatives for charts.
- Include automated checks plus manual assistive-technology testing; automated scans alone do not prove conformance.
- Track each workspace and critical workflow against success criteria with evidence; do not make a blanket accessibility claim based on a single page.

Primary source: https://www.w3.org/WAI/standards-guidelines/wcag/

### 9. Zero-trust architecture — NIST SP 800-207

NIST SP 800-207 defines zero trust as resource-focused security that does not grant implicit trust based on network location or asset ownership. It requires access decisions to be made around subjects, devices and protected resources, with least privilege and continual evaluation.

ULMS design consequence:
- Treat humans, service identities, workers, devices, APIs, databases and cloud resources as separately governed principals/resources.
- Bind every request and background job to a verified identity and tenant scope; do not trust caller-supplied tenant identifiers or internal network location.
- Separate privileged control-plane functions from tenant-facing data-plane operations.
- Require explicit authorization at resource boundaries and auditable policy decisions.
- Add negative tests for lateral movement, confused-deputy behaviour, stale membership, revoked credentials, device/session invalidation and cross-tenant access.

Primary source: https://csrc.nist.gov/pubs/sp/800/207/final

### 10. Additional programme-wide acceptance gates

| Area | Baseline | Required evidence |
|---|---|---|
| Accessibility | WCAG 2.2 AA target | Per-workspace success-criteria matrix, automated and manual tests |
| Identity and infrastructure | NIST SP 800-207 principles | Resource-level authorization, least privilege, device/service identity and negative tests |
| Interoperability | Applicable 1EdTech / IEEE profiles | Versioned schemas, adapter tests, key lifecycle and conformance records |

## Global research refresh — data protection, security verification and standards status (2026-12-25)

### 11. Data protection and institutional governance — GDPR principles

The European Commission's GDPR guidance identifies lawfulness, fairness and transparency; purpose limitation; data minimisation; accuracy; storage limitation; integrity/confidentiality; and accountability as core processing principles. GDPR applicability depends on the actual controller/processor roles, processing activities and territorial scope; this architecture note is not a legal determination or certification.

ULMS design and acceptance consequences:
- Maintain a tenant-aware data inventory and processing-purpose register for student, applicant, staff, faculty, finance, library, learning analytics, support and device data.
- Record the institution's documented purpose and lawful-basis decisions for each processing activity; do not assume consent is the correct basis for every university process.
- Enforce data minimisation at API, persistence, analytics, export and AI-agent boundaries. Default analytics and demo environments to synthetic or appropriately anonymised data.
- Implement retention schedules and auditable disposal/archival workflows by data class and jurisdiction; legal holds and statutory academic-record retention must be explicit policy, not ad hoc deletion.
- Provide governed data-subject request workflows (access, correction, export, restriction and erasure where applicable), with institutional approvals and immutable evidence of execution.
- Record controller/processor/subprocessor responsibilities, hosting region, international-transfer review, encryption/key ownership, incident response and breach-escalation procedures.
- Support privacy-by-design reviews and DPIA workflows for high-risk processing, including profiling, sensitive student support records and AI-assisted decisions.
- Apply purpose-bound access, pseudonymisation where appropriate, and need-to-know defaults across MAC, MAD, support and analytics. Platform operators must not gain unrestricted access to tenant academic records merely because they administer infrastructure.

Primary sources: https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en and https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/

### 12. Application security verification — OWASP ASVS 5.0.0

OWASP identifies ASVS 5.0.0 as its stable release (published 30 May 2025) and positions ASVS as a requirements framework for designing, developing and testing web applications and services.

ULMS design consequence:
- Use ASVS 5.0.0 as a version-pinned verification catalogue for the web frontend, APIs, administrative control plane, identity flows and integration endpoints.
- Map each applicable requirement to implementation evidence, automated tests, manual review and an owner; distinguish not applicable from not implemented.
- Combine ASVS checks with NIST SP 800-207 zero-trust controls, tenant-isolation negative tests, secrets lifecycle checks, dependency review and secure deployment controls.
- Do not claim ASVS certification: it is a verification standard/checklist, and ULMS must report the exact assessed scope and evidence.

Primary source: https://asvs.owasp.org/ and https://github.com/OWASP/ASVS/releases

### 13. 1EdTech standards maturity and certification discipline

The current 1EdTech standards portal lists Edu-API Specification v1.0 as Final, while the Edu-API Best Practices and Implementation Guide v1.0 is Candidate Final and the Edu-API Gradebook Service v1.0 is Public Candidate Final. The LTI programme describes secure institutional tool integration and grade return. QTI 3.0.1 supports exchange of assessment items, tests, usage data and results. The 1EdTech standards index states that a conformance claim requires membership and completion of the applicable certification process.

ULMS design consequence:
- Keep an explicit standards register with specification version, status (Final/Candidate/Retired), supported profile, implementation owner, adapter version and last review date.
- Implement Edu-API v1.0 as a versioned exchange adapter; isolate Candidate Final guidance and Gradebook Service work behind opt-in feature flags until their status is revalidated.
- Use LTI 1.3/LTI Advantage for approved external learning tools; validate issuer, audience, deployment, key rotation, nonce/state, tenant, user membership, role and resource-link bindings.
- Use QTI 3.0.1 for portable assessment content and results; preserve ULMS-native grading policy, moderation and academic decision authority.
- Treat certification as a separate conformance programme. Passing ULMS unit or integration tests is not proof of 1EdTech certification.

Primary sources: https://standards.1edtech.org/edu-api/ ; https://www.1edtech.org/specifications ; https://www.1edtech.org/standards/lti ; https://www.imsglobal.org/spec/qti/v3p0/impl/

### 14. Research-to-implementation traceability gates

| Research area | Required ULMS artefact | Minimum acceptance evidence |
|---|---|---|
| GDPR/data protection | Data inventory, purpose/legal-basis register, retention and rights workflows | Tenant-aware access tests, retention/disposal tests, export/correction workflows, audit and privacy review |
| OWASP ASVS 5.0.0 | Version-pinned security requirements matrix | Requirement-to-code/test evidence, unresolved-risk register, scoped review report |
| 1EdTech interoperability | Standards registry and versioned adapters | Contract/schema tests, tenant-bound authorization, key lifecycle tests, import/export round trips |
| LTI 1.3 | Platform/tool registration and launch boundary | OIDC/OAuth/JWT validation, replay and cross-tenant negative tests, grade-return authorization |
| QTI 3.0.1 | Assessment import/export adapter | Item/test/results round trips, accessibility preservation and scoring equivalence tests |

This research refresh updates the engineering baseline only. It does not mark any ULMS module complete, establish legal compliance, or claim external certification.


## 15. Comparative platform architecture refresh — 25 December 2026

This refresh adds current official product and standards documentation to the comparative research baseline. It is an architecture-learning exercise, not a feature or certification claim.

### Moodle Workplace — multi-tenant governance

Moodle Workplace documents tenant-specific users, hierarchies, roles, themes, reports and learning entities within a shared instance. Its documentation also notes that some organisations may require separate sites when physical data separation is mandatory.

ULMS consequence: retain explicit tenant boundaries for identity, data, configuration, policy and reporting; document the isolation model and offer deployment/data-residency profiles rather than implying that logical partitioning satisfies every institution's sovereignty requirements. Tenant sharing must be an explicit, audited policy—not a default side effect.

Source: https://docs.moodle.org/503/en/Multitenancy

### Open edX — modularity and independently deployed capabilities

Open edX describes a platform combining a central modular platform with independently deployable applications and React micro-frontends, communicating through stable documented APIs. This demonstrates the value of separating specialised experiences while maintaining clear service contracts.

ULMS consequence: keep the React workspace modular and domain-oriented; extract independently deployable services only where ownership, scaling, security boundaries or release independence justify the operational cost. Establish versioned API contracts and avoid a distributed-monolith of tightly coupled services.

Sources: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html ; https://docs.openedx.org/en/latest/developers/concepts/platform_overview.html

### Frappe Education / ERPNext — integrated institutional operations

Frappe Education documents student and teacher management, admissions, courses, fees, scheduling and student self-service, with ERPNext providing adjacent accounting and business capabilities. Its framework also highlights app extensibility and multiple deployment/tenant models.

ULMS consequence: design complete institutional lifecycles across academic, people, finance and service domains, while retaining ULMS-native TypeScript/MongoDB foundations and clear bounded contexts. Reuse workflow and extensibility lessons; do not import another platform's assumptions or couple ULMS to its runtime.

Sources: https://docs.frappe.io/education/introduction ; https://docs.frappe.io/erpnext/education-module-in-erpnext ; https://docs.frappe.io/framework/user/en/basics/why

### Zero-trust implementation guidance

NIST SP 1800-35 (June 2025) provides implementation examples for zero-trust architectures across on-premises and multiple cloud environments, complementing SP 800-207's resource-centred model.

ULMS consequence: treat users, services, workers and devices as separately authenticated principals; bind each request/job to verified tenant and subject context; re-authorize sensitive actions at resource boundaries; and test identity, device, service and tenant claims independently. MAC workers must use narrow service identities, fencing, leases and auditable execution—not administrator credentials reused as automation tokens.

Source: https://pages.nist.gov/zero-trust-architecture/

### Current normative references reconfirmed

- Edu-API v1.0 is Final; the best-practices guide v1.0 is Candidate Final; Gradebook Service v1.0 is Public Candidate Final. Keep maturity status visible in the standards registry: https://standards.1edtech.org/edu-api/ and https://standards.1edtech.org/edu-api/specifications/standards/v1p0/
- LTI provides secure institutional tool integration and services for deep linking, grade exchange and names/roles: https://www.1edtech.org/standards/lti
- QTI supports exchange of assessment items, tests and results: https://www.1edtech.org/standards/qti/index
- OWASP ASVS 5.0.0 is a stable security verification standard, not an OWASP certification: https://asvs.owasp.org/
- GDPR principles include lawfulness, purpose limitation, minimisation, accuracy, storage limitation, integrity/confidentiality and accountability: https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en
- NIST SP 800-207 rejects implicit trust based only on network location or asset ownership: https://www.nist.gov/publications/zero-trust-architecture
- W3C advises using WCAG 2.2 for current accessibility work: https://www.w3.org/TR/WCAG22/

No research reference above independently establishes ULMS compliance, certification, production readiness or module acceptance. Those claims require implementation-specific evidence and appropriately scoped testing.
