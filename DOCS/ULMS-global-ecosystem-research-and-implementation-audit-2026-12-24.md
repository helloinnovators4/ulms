# ULMS global ecosystem research and implementation audit — 24 December 2026

**Authority:** live `main` observations in `developulms/ulms` and `helloinnovators4/ulms`, with the 91-row canonical module catalogue in the development repository as the product-scope authority.  
**Purpose:** research-to-architecture crosswalk, implementation truth, parallel delivery priorities and repository parity.  
**Boundary:** this report is not a certification, legal opinion, security assessment, live deployment test or claim of production readiness.

## 1. Executive findings

ULMS is being developed as an independently operable, extensible, multi-tenant university technology ecosystem, not merely a course-delivery LMS. The product direction includes institutional administration, the complete student lifecycle, teaching and learning, assessment and records, research, finance, people operations, library, communications, analytics, platform governance, integrations, developer tooling, offline/device operation and independent infrastructure operations.

The current canonical register contains **91 atomic modules across 16 workstreams: 91 In Progress, 0 Planned, 0 fully implemented and verified**. “In Progress” records that implementation activity has started; it does not mean the module is complete. No whole module is currently declared production-accepted. See `docs/modules/catalog.md` in the development repository for row-level acceptance criteria and dependencies.

The programme has moved from the earlier 12 In Progress / 79 Planned baseline to all 91 modules being actively worked. Preserve every module ID and acceptance criterion. Do not equate the earlier baseline with the current mainline state.

The two repositories are both reachable and currently expose admin/maintain/push permissions through the connected GitHub accounts. They remain distinct codebases and histories. Access does not prove source parity, matching CI, or deployment parity. Reconcile subsystem-by-subsystem; never replace either tree wholesale.

## 2. Global research crosswalk

### 2.1 Higher-education platforms and institutional lifecycle

Research references include Moodle, Open edX, Sakai, Canvas and Frappe Education. Their useful patterns include modular extension points, course authoring and delivery separation, independent services, institutional workflows, configurable role workspaces and mature operational practices. ULMS should learn from their strengths without inheriting their product boundaries or copying their implementation wholesale.

**ULMS direction:** a canonical internal university domain model and independently implemented domain services. Institutional policy, data ownership, workflow state and audit must remain ULMS-controlled. Add modular extension points without allowing extensions to bypass tenant context, authorization, schema validation or audit.

### 2.2 Standards and interoperability — references, not architectural dependencies

| Research area | External reference | ULMS-owned implementation direction |
|---|---|---|
| Higher-education enterprise data | 1EdTech Edu-API | Own academic organization, course, enrollment and outcome domain model; versioned import/export adapters |
| Learning tool launch | LTI 1.3 / LTI Advantage | Own secure launch broker, trust registration, claims, scoped grants and audit; optional compatibility adapter |
| Assessment exchange | QTI 3 | Own item bank, assessment engine, scoring and result model; import/export compatibility |
| Learning analytics | Caliper | Own event taxonomy, collection, consent, lineage and analytics pipeline; optional mapping |
| Competencies | CASE | Own competency framework and curriculum mapping engine; compatibility mapping |
| Content exchange | Common Cartridge | Own content package and import pipeline with validation and malware scanning |
| Learner credentials | Open Badges 3.0 / CLR | Own credential issuance, signing, verification, revocation and learner record; standards-compatible formats |
| Mobility | Erasmus Without Paper | Own mobility and agreement lifecycle; optional network-facing exchange adapter |
| Digital identity | OIDC/OAuth 2.0, WebAuthn and related standards | Own identity/session policy and trust boundary; standards-compliant protocol implementation |

The official 1EdTech standards portal currently presents Edu-API, LTI, OneRoster, CLR, Open Badges, CASE, Common Cartridge, QTI and Caliper as distinct interoperability standards. LTI 1.3 Core is a final specification; QTI 3.0 is a published assessment exchange specification; Open Badges 3.0 is a final release. Standards conformance or certification must never be claimed without the relevant conformance process.

**Independence rule:** ULMS must not make its core dependent on another vendor's API, hosted service, proprietary SDK, or remote runtime. Implement ULMS-owned technology first. Compatibility adapters are optional boundary modules that can be disabled or replaced without changing core domain behavior. Reimplementing a published standard still requires checking its license, intellectual-property notices, security model and certification rules.

### 2.3 Security, identity and privacy

Research anchors:
- OWASP Application Security Verification Standard (ASVS) 5.0.0 as a testable application-security requirements catalogue.
- NIST SP 800-207 as a zero-trust architecture reference.
- OIDC/OAuth security best practices, phishing-resistant MFA and WebAuthn where suitable.
- GDPR and applicable national/EU education-record and data-protection obligations.

**ULMS requirements:** immutable trusted tenant context on every HTTP and asynchronous execution path; deny-by-default RBAC/ABAC; separate platform and tenant authorities; signed and fresh MFA for privileged actions; least-privilege worker identities; credential references rather than raw secrets; append-only attributable audit; explicit retention, export, erasure and legal-hold policy; security tests for cross-tenant access and confused-deputy paths.

### 2.4 Accessibility and inclusive design

W3C WCAG 2.2 is the current normative accessibility baseline referenced in this audit. Apply keyboard operation, visible focus, semantic structure, accessible names, contrast, zoom/reflow, accessible authentication, error identification, reduced motion and assistive-technology testing across all workspaces. Automated checks alone are insufficient; include human keyboard and screen-reader review.

### 2.5 Data platform, events and distributed operations

MongoDB official documentation confirms multi-document ACID transactions and change streams on replica sets and sharded clusters. ULMS should use MongoDB Native persistence with explicit transaction boundaries, schema validators, controlled compound indexes, versioned migrations, tenant-scoped repositories and a transactional outbox/inbox.

Do not use change streams as a substitute for durable business-event semantics. Use outbox records committed atomically with domain writes; make dispatch idempotent, leased, observable, retry-bounded and dead-letter capable. Validate transaction behavior on replica sets and test rollback, duplicate delivery, worker crashes and tenant isolation.

### 2.6 Extensibility, hosting and infrastructure sovereignty

Use patterns from Open edX independent applications and documented extension points, and Moodle's plugin architecture, as research references. ULMS needs versioned internal contracts, capability manifests, sandboxed extension boundaries, compatibility policy, lifecycle management and an auditable developer ecosystem.

Hosting research should cover Vercel, Namecheap, Bluehost and alternative cloud/shared-hosting providers without assuming any account is connected. MAC must own provider registry, capability metadata, environment promotion, credential references, approvals, deployment plans, durable workers, rollback and evidence. A registry or topology selector is not a live provider integration or a deployment.

## 3. The 16 workstreams and canonical scope

The 91-module register is grouped as follows:

| Workstream | Modules |
|---|---:|
| Platform and tenant foundations | 6 |
| Identity and access management | 8 |
| Academic administration | 8 |
| Learning operations | 8 |
| Grades and academic records | 5 |
| Student, staff and faculty | 5 |
| Finance and payments | 7 |
| Library services | 5 |
| Communication and notices | 5 |
| Master Admin Console (MAC) | 5 |
| Master Admin Dashboard (MAD) | 5 |
| Integration and orchestration | 5 |
| Developer ecosystem | 4 |
| Offline and device capabilities | 5 |
| Operations and reliability | 6 |
| Reporting, search and data insights | 4 |
| **Total** | **91** |

All 91 are In Progress on the 24 December canonical mainline snapshot. Keep row-level implementation and acceptance gaps in the canonical catalogue; this summary is not a replacement for the module register.

## 4. What is implemented — repository evidence and limits

### Frontend
Present foundations include React, TypeScript, Vite and Tailwind; responsive role/domain workspaces; navigation and module catalogue exploration; accessibility and frontend contract tests; Academic, Admissions, Gradebook/results, Learning, MAC, MAD, Finance, Library, Transcripts and Devices/PWA interface foundations.

**Not established:** all 91 modules having complete operational screens, every screen being connected to live authenticated APIs, complete browser accessibility acceptance, or a live authenticated production lifecycle.

### Backend and academic workflows
Present foundations include NestJS/Fastify, REST/OpenAPI, tenant-aware request context, academic calendar/term lifecycle, organization hierarchy, curriculum/course catalogue/course offerings, admissions/enrollment, timetable, assignments/submissions, assessment/Gradebook, moderation and released-result snapshots.

**Not established:** full end-to-end student lifecycle, complete academic rules integration, full examination delivery, all domain APIs and durable cross-domain orchestration.

### Identity, security and governance
Present foundations include OIDC Authorization Code + PKCE, issuer/discovery/JWKS and ID-token verification, verified tenant-session discovery/selection, logout/revocation, immutable principal/tenant-context boundaries, RBAC/ABAC foundations, privileged MFA step-up/grants, metadata-only audit envelopes and secret-reference policy.

**Outstanding:** production identity-provider provisioning, complete refresh/session lifecycle, MFA enrollment/recovery, full route-by-route permission coverage, durable privileged grant lifecycle, shared audit producer coverage, keyed tamper evidence and vault/KMS workload identity.

### MongoDB and event infrastructure
Present foundations include official MongoDB driver integration, tenant-scoped persistence boundaries, versioned migrations, replica-set transaction wrapper, transactional outbox/dispatcher components and CI replica-set coverage.

**Outstanding:** production topology/failover and backup/restore drills, measured RPO/RTO, disaster recovery, complete domain-by-domain cross-tenant negative tests, operational monitoring and production workload identity.

### Finance, library, communications, analytics
Present partial slices include finance reconciliation and scholarship/waiver policies; library catalogue/resources/circulation policy; announcements, inbox and communication preferences; analytics metric governance, reporting and search/export policies.

**Outstanding:** complete ledger/payment/refund settlement, full library operations, audience-safe communication delivery and receipts, complete governed analytics query execution, lineage and exports.

### MAC and MAD
MAC foundations include privileged administration, audit, configuration and hosting-provider registry slices. MAD foundations include tenant activity/onboarding visibility and health/aggregate metric slices.

**Outstanding:** complete platform control plane, Vercel environment synchronization, certified/live provider adapters, durable deployment worker, rollback, full platform-wide health/SLI/SLO and incident workflows, authoritative resource and financial metrics.

### Offline and device operations
PWA shell/installability, device/offline interface and local persistence/synchronization foundations exist. Durable tenant-partitioned replay, conflict handling, device lifecycle, revocation, background sync and browser/device acceptance remain open.

## 5. Current delivery evidence observed on 24 December

Recent mainline merges recorded by the canonical catalogue:
- PR #1085: PLT-001 tenant-membership claim hardening.
- PR #1088: COM-005 in-app recipient preference enforcement.
- PR #1090: ANA-002 metric input and sensitive-field hardening.

The catalogue records five exact-head workflows passing for each of those merges. They are partial increments, not module acceptance.

Open parallel work observed:
- PR #1064: privileged MAC hosting-provider registry API. It persists validated provider metadata and audit evidence; it does not connect to provider APIs or deploy infrastructure.
- PR #1075: deterministic MAC provider topology selection policy. It chooses metadata-based provider coverage; it explicitly returns `executionAuthorized: false`.
- PRs #1091 and #1092: FIN-006 and LIB-003 strict-input snapshot hardening, drafts with exact-head checks reported green.
- PRs #1093–#1095: COM-001, PPL-002 and PPL-001 strict record/input hardening, drafts with exact-head checks reported green.

A green exact-head workflow is evidence for that commit and its covered checks only. Draft status, stacked dependencies, mergeability, current base SHA and post-merge CI must be checked before merging. Do not bypass repository gates.

## 6. Parallel execution plan

Continue every workstream concurrently using bounded, dependency-aware branches:

1. **Platform/security lane:** PLT-001–006, IAM-001–008, tenant propagation, identity, privileged access, audit and secrets.
2. **Academic/learning lane:** ACA-001–008, LRN-001–008, REC-001–005, timetable, admissions, assessments, grading, transcripts and progression.
3. **People/finance/library lane:** PPL-001–005, FIN-001–007 and LIB-001–005; connect authoritative student, staff, fee, payment and resource records.
4. **Communications/analytics lane:** COM-001–005 and ANA-001–004; enforce audience permissions, privacy, consent, lineage and retention.
5. **MAC/MAD/integration lane:** MAC-001–005, MAD-001–005 and INT-001–005; control-plane policy, operational visibility, adapters and durable orchestration.
6. **Developer/offline/operations lane:** DEV-001–004, OFF-001–005 and OPS-001–006; SDKs, extensions, device lifecycle, durable sync, monitoring, recovery and deployment.

Each increment must include module ID, acceptance criteria, trusted tenant context, authorization, strict input validation, persistence/migration/index impact, transactional audit/outbox, tests, frontend integration where relevant, documentation and exact-head CI evidence. Avoid simultaneous edits to shared migration registries, catalogues and route manifests; use explicit dependency stacking and reconcile before merge.

## 7. Acceptance gates — no false completion

A module may be marked accepted only after:
1. Functional requirements and all lifecycle transitions are implemented.
2. Authenticated API and real responsive UI are integrated.
3. Tenant isolation and cross-tenant negative tests pass.
4. RBAC/ABAC, MFA and privileged controls are verified.
5. MongoDB validators, indexes, migrations and transaction behavior are tested.
6. Audit/outbox, retries, idempotency and failure recovery are verified.
7. Unit, contract, HTTP replica-set integration and browser E2E tests pass.
8. WCAG 2.2 keyboard/assistive-technology review is completed.
9. Documentation, module catalogue and frontend traceability agree.
10. Exact-head CI, CodeQL, dependency review and governance checks pass.
11. Live deployment and operational evidence are recorded separately before production acceptance.

## 8. Two-repository synchronization

- Primary development register: `developulms/ulms/docs/modules/catalog.md`.
- Original repository keeps its own `DOCS/` conventions, legacy code, acceptance evidence and distinct toolchain.
- Mirror documentation and approved changes without deleting unique original work.
- For each paired update, fetch both resulting files and compare their content; separately compare implementation paths and tests.
- Do not claim parity from equal documentation alone.

## 9. Official research sources checked

- 1EdTech standards portal: https://standards.1edtech.org/
- 1EdTech standards catalogue: https://www.1edtech.org/specifications
- LTI overview: https://www.1edtech.org/standards/lti
- QTI 3.0 implementation guide: https://www.imsglobal.org/spec/qti/v3p0/impl/
- Open Badges 3.0: https://www.imsglobal.org/spec/ob/v3p0
- Erasmus Without Paper process: https://erasmus-plus.ec.europa.eu/european-student-card-initiative/ewp/how-it-works
- Open edX architecture: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html
- Moodle architecture: https://docs.moodle.org/dev/Moodle_architecture
- OWASP ASVS 5.0.0: https://asvs.owasp.org/
- NIST SP 800-207: https://csrc.nist.gov/pubs/sp/800/207/final
- W3C WCAG 2.2: https://www.w3.org/TR/WCAG22/
- MongoDB transactions: https://www.mongodb.com/docs/manual/core/transactions/
- MongoDB replication and change streams: https://www.mongodb.com/docs/manual/replication/

**Research caveat:** official standards and technical documentation are architecture inputs, not evidence that ULMS conforms to them. Validate versions, licenses, privacy rules, jurisdictional applicability and certification requirements at the time each adapter or feature is implemented.


## 10. Verified implementation delta — 24 December 2026, later checkpoint

The canonical mainline catalogue remains **91 In Progress / 0 Planned / 0 fully implemented and verified**. The following later pull-request evidence expands the implementation inventory but does not change module acceptance status:

- **OFF-002 — PR #724**, exact head `bfcf6181649d821fd37f0ba0532307c6b0fe8668`: push-triggered ULMS CI, CodeQL and repository governance passed. The branch adds tenant/verified-subject/store-partitioned IndexedDB, explicit allowlisted non-sensitive stores, bounded TTL and payload/resource limits, strict descriptor-based snapshots, transactional local CRUD and scoped cleanup. Still outstanding: opt-in domain adapters, logout/tenant-switch cleanup, browser quota/upgrade/recovery acceptance, online revalidation and synchronization integration. Browser-local partitioning is not server authorization or encryption.
- **OPS-001 — PR #721**, exact head `a07a9379ca8197271ae7c7177cb15ac4c0576a3e`: push-triggered ULMS CI, CodeQL and repository governance passed according to the updated PR record. Implemented policy slice binds tenant from trusted server context, validates stable idempotency/job identifiers, bounds JSON payloads and retry policy, and includes resource-exhaustion tests. Still outstanding: durable MongoDB persistence, queue/lease/heartbeat/ack lifecycle, worker runtime, trusted context rehydration, handler authorization, transactional outbox scheduling, replica-set concurrency/crash tests and MAD observability.
- **PPL-003 — PR #1099**: responsibility-assignment command snapshot hardening is present as a draft. It rejects hostile descriptors/proxies and mutation after validation; no claim of persistence, overlap protection, approval, audit/outbox or end-to-end acceptance.
- **REC-005 — PR #1098**: transcript input snapshot hardening is present as a draft. It does not implement transcript persistence, issuer signing, revocation/reissue, official rendering or browser/replica-set acceptance.
- **FIN-002 / LIB-003 / COM-001 / PPL-001 / PPL-002**: PRs #1096, #1097, #1093, #1095 and #1094 represent strict input/record hardening increments. PR #1096's five exact-head workflows passed; other PR check states must be read from their exact current heads before describing as passed.

These PRs remain separate, mostly draft branches and must be checked for base ancestry, dependency stacks, mergeability and current exact-head CI before merge. A passing policy test does not establish a durable service or whole-module completion.

## 11. Research updates and interpretation

Current official research pages checked on 24 December 2026:
- 1EdTech standards catalogue: https://standards.1edtech.org/ and https://www.1edtech.org/specifications. Edu-API v1.0 is listed Final; LTI Core v1.3.0 is Final; QTI 3.0.1 is Final; the portal separately lists standards and conformance/certification material. ULMS may implement its own domain and protocol capabilities and offer optional compatibility; do not claim certification without completing the relevant process.
- Open Badges v3.0 final release and implementation guide: https://www.imsglobal.org/spec/ob/v3p0 and https://www.imsglobal.org/spec/ob/v3p0/impl/. The guide documents alignment with Verifiable Credentials Data Model v2.0; review IPR and distribution notices before implementation.
- OWASP ASVS 5.0.0: https://asvs.owasp.org/ — stable security verification catalogue, useful as test requirements rather than a compliance claim.
- WCAG 2.2 W3C Recommendation: https://www.w3.org/TR/WCAG22/. W3C's accessibility overview notes ISO/IEC 40500:2025 adoption and the 2026 EN 301 549 relationship: https://www.w3.org/WAI/standards-guidelines/wcag/.
- Moodle's plugin architecture: https://docs.moodle.org/dev/Moodle_architecture; Open edX's independently deployed applications and stable documented service interfaces: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html. Treat these as extensibility patterns, not source to copy blindly.

**Research principle:** ULMS's internal domain model, workflow engines, event infrastructure, identity/authorization, credential system, analytics, device services and administration control plane remain first-party. Standards and external products are study references and optional edge compatibility targets. Evaluate license, IPR, data-protection, security and certification terms independently for each implementation.


### Additional authoritative research references checked — 24 December 2026

- NIST SP 800-207, Zero Trust Architecture: https://csrc.nist.gov/pubs/sp/800/207/final. Apply resource-centric, continuously evaluated trust to human and non-human identities, devices, services and workloads; network location alone must never authorize access.
- IETF RFC 9700, OAuth 2.0 Security Best Current Practice (January 2025): https://datatracker.ietf.org/doc/html/rfc9700/. Review current threat mitigations and deprecated insecure modes against ULMS OIDC/OAuth session and token flows.
- European Commission GDPR principles: https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en. Translate purpose limitation, data minimisation, accuracy, storage limitation, integrity/confidentiality and accountability into tenant-level policy, data lifecycle and auditable workflows; this is not a legal compliance determination.
- MongoDB transactions: https://www.mongodb.com/docs/manual/core/transactions/ and replication/change streams: https://www.mongodb.com/docs/manual/replication/. Replica-set integration tests must validate actual transaction and failover behavior. Change streams are useful for reacting to committed database changes but do not replace the ULMS transactional outbox/inbox contract.
- Erasmus Without Paper process: https://erasmus-plus.ec.europa.eu/nl/european-student-card-initiative/ewp/how-it-works. Research mobility agreement, nomination, learning-agreement, arrival/departure and transcript workflows as domain capabilities; ULMS should own mobility records and only use an optional edge adapter for network exchange.


## 12. Repository state reconciliation — latest 24 December checkpoint

Primary repository main commit at inspection: `637022ba51b5daeda7af2dc32e3f5b12b8db89c9`. The canonical module catalogue at this mainline revision still states 91 unique modules, 91 In Progress, 0 Planned and 0 fully implemented/verified. This is a programme tracking classification, not a claim that every module has a complete implementation. The 16 workstreams remain the governing programme decomposition.

### Exact open-PR state observed

- **#1101 (this research audit)**: draft, head `f0b23bfa668f1791e8de7a787979143179072963`, base mainline `637022ba51b5daeda7af2dc32e3f5b12b8db89c9`; governance and dependency review succeeded, while ULMS CI and CodeQL were still running at the last inspection. Do not merge until both finish successfully and exact-head checks are re-read.
- **#1102 (catalogue/frontend traceability)**: draft, head `c538931a1acad7ab3cb4d85445014874fedd4232`, same mainline base; governance and dependency review succeeded, CodeQL succeeded, ULMS CI was still running. Re-read exact-head status before merge.
- **#724 (OFF-002)**: draft and reported `mergeable_state=dirty` / `mergeable=false` at inspection, despite earlier push-triggered CI/CodeQL/governance successes. Its branch base is behind current mainline. Do not merge; reconcile/rebase dependency ancestry and rerun checks first.
- **#721 (OPS-001)**: draft, `mergeable_state=clean` at inspection. It remains a policy/contract slice; durable job storage and runtime are still missing. Exact-head push checks previously passed, but pull-request checks and current mergeability must be revalidated before any merge.
- **#1091–#1099**: draft partial hardening changes with distinct base SHAs. Treat each as a dependency stack until ancestry and exact-head checks prove it is independently mergeable. Avoid merging overlapping or superseded variants blindly; notably #1091/#1096 overlap FIN-006/FIN-002 concerns and #1092/#1097 overlap LIB-003 concerns, and need file-level reconciliation.

### Companion repository parity boundary

The original `helloinnovators4/ulms` has its own open PR stream (#363–#371) and a different backend source layout. Its API source tree is not a path-for-path mirror of the primary repository. Cross-repository parity therefore means equivalent domain capability, contracts, tests, security guarantees and documentation—not blindly copying files or asserting equal implementation. The companion research PR #371 is still draft; do not claim parity complete or merge without checking its current head, checks and target branch.

### Immediate autonomous queue

1. Reconcile all stacked PR bases, dependency ordering and overlapping diffs before merge.
2. Rebase the OFF-002 branch onto current main, preserve all tests, rerun browser-related and security checks, then integrate only when mergeable.
3. Extend OPS-001 from validated envelope policy into durable MongoDB job records, lease/heartbeat/ack/retry/dead-letter lifecycle and crash/concurrency tests.
4. Continue tenant-context propagation and negative cross-tenant tests through API, workers, integrations and data access.
5. For each partial domain slice, connect policy to authorized API, persistence, audit/outbox and frontend workflow before claiming operational completion.
6. Keep both repository catalogues and frontend module traceability aligned; compare semantics and test coverage rather than file names.

This checkpoint records observed GitHub metadata at inspection time only. PR states and workflow conclusions are mutable and must be re-fetched immediately before merging.


### 13. Further official standards and security-source findings

The current 1EdTech standards portal groups its ecosystem into integration (Edu-API, LTI, OneRoster), digital credentials (CLR, Open Badges), competencies (CASE), content/assessment (Common Cartridge, QTI) and learning analytics (Caliper): https://standards.1edtech.org/. Its specifications page states that documents are free to download/use, but conformance claims require 1EdTech membership and completion of the applicable certification process: https://www.1edtech.org/specifications. Therefore ULMS must not claim 1EdTech certification merely because it implements compatible data models or protocols. LTI describes secure tool launch and exchange; QTI covers assessment item/test/result exchange; CLR/Open Badges support portable achievements and credentials. See https://www.1edtech.org/standards/lti, https://www.imsglobal.org/spec/qti/v3p0/impl and https://www.imsglobal.org/spec/ob/v3p0.

Security and platform design sources rechecked: OWASP ASVS 5.0 is a requirements catalogue for web applications/services (https://github.com/OWASP/ASVS/); NIST's 2025 SP 1800-35 implementation guide provides 19 example Zero Trust implementations (https://pages.nist.gov/zero-trust-architecture/); MongoDB documents replica-set transactions, replication and change streams (https://www.mongodb.com/docs/manual/core/transactions/, https://www.mongodb.com/docs/manual/replication/, https://www.mongodb.com/docs/manual/changestreams/). Use these as design/test baselines, not compliance certifications or substitutes for ULMS-specific threat modelling and failure testing.


### Global research refresh and parallel implementation checkpoint — 24 December 2026

#### Additional official research translated into ULMS decisions

- **Moodle:** its core-plus-plugin architecture reinforces upgrade-safe extension boundaries. ULMS should use a governed native extension model: https://docs.moodle.org/dev/Moodle_architecture
- **Open edX:** its modular monolith, independently deployable applications and React micro-frontends demonstrate domain separation without forcing every capability into a distributed service: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html
- **Frappe Education / OpenEduCat:** useful comparative coverage for admissions, student/teacher administration, fees, timetables, attendance, library and wider university operations: https://github.com/frappe/education and https://openeducat.org/solutions/erp-for-universities/
- **MongoDB:** choose tenant architecture by scale, isolation and operational requirements; MongoDB documents shared-collection and database-per-tenant trade-offs and warns against one collection per tenant. Use multi-document ACID transactions for cross-document invariants, not indiscriminately for every operation: https://www.mongodb.com/docs/atlas/build-multi-tenant-arch/ and https://www.mongodb.com/docs/manual/core/transactions/
- **OWASP ASVS 5.0:** use its application-security verification requirements as a traceable engineering test baseline, not a certification claim: https://asvs.owasp.org/
- **NIST Zero Trust:** continuously verify users, workloads, devices and service-to-service requests; network location or a previous session is not blanket trust: https://csrc.nist.gov/glossary/term/zero_trust_architecture
- **W3C WCAG 2.2:** use WCAG 2.2 AA as the cross-workspace accessibility target with automated and manual acceptance; WCAG 2.2 is ISO/IEC 40500:2025: https://www.w3.org/WAI/standards-guidelines/wcag/

These sources inform requirements and tests only. ULMS retains its own canonical domain models, engines, data, policy, keys, workflows and runtime. Optional interoperability adapters remain replaceable and non-essential to native operation.

#### New exact-head implementation evidence in the development repository

The following changes merged after all five exact-head workflows passed:

- **PPL-002 — PR #1120:** descriptor-safe staff-profile command snapshots; rejects accessors, hidden/symbol/unknown fields and hostile proxy reflection. Staff approval, employment lifecycle, permission provisioning and full cross-tenant/browser acceptance remain open.
- **PPL-003 — PR #1121:** detached descriptor-safe responsibility assignment and array snapshots; hostile reflection fails closed. Tenant binding, reference validation, transactional overlap protection, APIs, approvals, audit/outbox and workspace acceptance remain open.
- **REC-005 — PR #1122:** safe detached transcript input/record snapshots and bounded arrays. Transactional transcript persistence, issuer authorization/signing, revocation/reissue, rendering and registrar/student workspaces remain open.
- **LIB-003 — PR #1123:** descriptor-safe circulation commands, eligibility, availability, holds and policy evidence. Durable atomic reservations, hold queues, authorization, fines integration and replica-set/browser acceptance remain open.
- **FIN-002 — PR #1124:** strict descriptor validation and immutable ledger input snapshots. Durable transactional posting, database idempotency, authenticated APIs, payment integration and audit/outbox acceptance remain open.

#### Current parallel work and validation boundary

- **LRN-003 — PR #1131:** merged after all six exact-head workflows passed. It adds descriptor-based snapshots for learning-activity creation and completion inputs, rejects accessors/hidden/symbol/unknown properties and hostile reflection, clones Date inputs and adds regression tests. Merge commit: b5cd1b76daef7f771c4a8cd45c0fc7db7b9752c7. This is a policy-boundary hardening increment, not full module acceptance.
- **LRN-003 — recovered-repository PR #377:** a matching native policy foundation and Jest regression suite are now open as a draft. Exact-head validation is pending; do not claim parity or merge until all required checks pass.
- **OFF-002 — development PR #724** and **OPS-001 — development PR #721** remain separate draft streams; persistence, synchronization/worker lifecycle and end-to-end acceptance gates remain open.
- **COM-001 — development PR #1128** remains a draft strict-input hardening increment.
- **Development catalogue/research PRs #1126 and #1127** remain drafts. The five checks observed on #1126 passed, but draft state is not treated as merge authorization.

#### Live scope and repository parity

The canonical catalogue still has **91 unique modules: 91 In Progress, 0 Planned, 0 whole modules verified complete**. All changes above are partial increments. No production deployment or whole-module acceptance is claimed.

At this checkpoint, development-repository main is 14898a23c03a5242064845b6f1735b5f90d33b42; original-repository main is c7bc393b5ad642b0b47deb432ab734452f745a59. Keep implementation evidence repository-specific. The two codebases have different layouts and histories; parity means equivalent capability, contracts, tenant/security guarantees, tests and documentation—not path equality or wholesale copying.

 
### Post-merge correction — 24 December 2026

- **LRN-003 parity:** recovered-repository PR #377 merged after the exact-head ULMS CI, TypeScript typecheck, Jest suite, production build, CodeQL, dependency audit, repository governance and MongoDB replica-set workflows passed. It adds the matching native learning-activity policy foundation, safe descriptor snapshots and regression tests. Merge commit: 3a885905c4e9866647bbfb90e158b86319431ae4. This creates policy-boundary parity only; neither repository has completed LRN-003.
- **Production dependency security update:** development-repository PR #1130 merged after all five exact-head workflows passed. It updates NestJS common/core/platform-fastify to 11.2.14, Fastify to 5.12.10 (including the upstream security release), and the MongoDB Node.js driver to 7.10.1. Merge commit: e52aa0542b36205f885a71e73730d8f8fcad2183.
- **Remaining dependency maintenance:** development-repository PR #1129's exact-head checks had passed before PR #1130 merged, but the branch then became dirty due to the shared lockfile. A Dependabot recreate request was issued to regenerate its React types and Nest testing updates against current main. No merge is claimed for #1129.
- **Programme status:** still 91 unique modules, all In Progress, zero verified complete. The new LRN-003 policy slices and dependency update do not change whole-module acceptance status.
- **Current mainline heads:** development repository bb489227c49c5d395bade9bf29a939505397154e; recovered repository 3a885905c4e9866647bbfb90e158b86319431ae4. These repositories remain separate code histories and must be reconciled by semantic capability and test evidence.
