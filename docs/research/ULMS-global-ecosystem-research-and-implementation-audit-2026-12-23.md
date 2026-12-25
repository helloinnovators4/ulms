# ULMS global ecosystem research and implementation audit — 2026-12-23

## Executive summary

ULMS is being developed as a university-wide, multi-tenant institutional platform, not merely a course-delivery LMS. Its 91 atomic product modules span 16 workstreams: platform/tenant foundations, identity/access, academic administration, learning, grades/records, people, finance, library, communications, MAC, MAD, integration, developer ecosystem, offline/device, operations, and analytics/search.

**Primary mainline snapshot:** 91 modules; 91 In progress; 0 Planned; 0 fully accepted; 0 verified complete. These are roadmap labels. They do not mean 91 working products. Every module remains subject to its own acceptance criteria.

**Latest implementation milestone:** PR #1012 merged as `c4052927e234fe981e7568a44bdf0e10ff88030`. It adds a PPL-001 tenant-scoped student-profile API/workspace vertical slice, migration 0055, service and HTTP tests, and frontend tests. The exact PR head passed CI, CodeQL, Dependency Review, API container build and repository governance. PPL-001 remains partial; the merge is not a full student-record lifecycle acceptance.

**Whole-frontend truth:** the React application contains broad route/navigation coverage and selected dedicated workspaces, but route presence is not API-backed implementation. The open programme work is tracked in issues #517 and #641. Generic domain workspace content remains a scope/governance surface where the real domain service is absent. Do not count static metadata, placeholder records, mock data or navigation as operational workflows.

## 1. Whole-ecosystem research

### 1.1 Higher-education interoperability

The 1EdTech standards portfolio includes Edu-API for higher-education enterprise data exchange; LTI for secure learning-tool launch and service integration; QTI for portable assessment items/tests/results; CASE for competencies and academic standards; Caliper for learning activity analytics; Common Cartridge for content packaging; Open Badges for verifiable credentials; and CLR for portable learner records.

Primary references:
- 1EdTech standards portal: https://standards.1edtech.org/
- Edu-API: https://www.1edtech.org/standards/edu-api
- LTI: https://www.1edtech.org/standards/lti
- QTI: https://www.1edtech.org/standards/qti
- CASE: https://www.1edtech.org/standards/case
- Caliper: https://www.1edtech.org/standards/caliper
- Common Cartridge: https://www.1edtech.org/standards/common-cartridge
- Open Badges: https://www.1edtech.org/standards/open-badges
- Comprehensive Learner Record: https://www.1edtech.org/standards/clr

**ULMS consequence:** maintain canonical ULMS identifiers and tenant ownership internally; implement external standards as versioned, validated adapters. Conformance must not be claimed without the applicable certification process.

### 1.2 European identity and data protection

The European Digital Identity framework is relevant to future wallet-based identity proofing, selective disclosure and portable attestations: https://digital-strategy.ec.europa.eu/en/policies/eudi-regulation

GDPR principles include lawfulness, fairness and transparency; purpose limitation; data minimisation; accuracy; storage limitation; integrity/confidentiality; and accountability. Official reference: https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en

**ULMS consequence:** student profiles, transcripts, financial data, analytics, exports, search indexes and audit records need purpose-aware access, data minimisation, retention/deletion policy, access logging and controlled disclosure. Do not expose personal or special-category information through general analytics or broad search.

### 1.3 Educational AI governance

The EU AI Act Annex III identifies certain education-related AI uses as high-risk, including specific admission/access decisions, evaluation of learning outcomes, educational placement/level assessment and monitoring prohibited behaviour during tests. Official resources:
- https://ai-act-service-desk.ec.europa.eu/en/education-and-vocational-training
- https://ai-act-service-desk.ec.europa.eu/en/ai-act/annex-3

**ULMS consequence:** classify AI features by intended purpose and applicable law before enabling them. Admissions, grading, progression and exam-integrity assistance require documented risk assessment, human oversight, traceability and appropriate user notices where applicable. Do not assume every AI feature in education is automatically high-risk.

### 1.4 Accessibility and inclusive design

WCAG 2.2 is the current W3C Recommendation: https://www.w3.org/TR/WCAG22/

**ULMS consequence:** apply WCAG 2.2 across every module and role journey, including MAC/MAD, multi-tab workspaces, forms, data tables, status changes, charts, PWA/offline workflows and administrative consoles. Automated checks must be supplemented by keyboard and assistive-technology testing.

### 1.5 Data persistence, events and reliability

MongoDB multi-document transactions provide atomic multi-document operations on replica sets and sharded clusters: https://www.mongodb.com/docs/manual/core/transactions/

Production transaction considerations: https://www.mongodb.com/docs/manual/core/transactions-production-consideration/

Change Streams support change notifications for collections, databases or deployments on replica sets and sharded clusters: https://www.mongodb.com/docs/manual/changestreams/

**ULMS consequence:** transaction-dependent workflows require replica-set integration tests; use idempotent event consumers and durable outbox/inbox patterns; do not treat standalone MongoDB tests as proof of transactional acceptance.

### 1.6 Observability

OpenTelemetry is a vendor-neutral framework/toolkit for generating, collecting and exporting traces, metrics and logs; it is not itself the storage or visualization backend: https://opentelemetry.io/docs/what-is-opentelemetry/

**ULMS consequence:** separate instrumentation/collection from storage, alerting and MAD visualization. Correlate API requests, worker executions and event processing while redacting tokens, secrets and personal data.

### 1.7 Extensible platform architecture

Open edX documents stable API boundaries, independently deployed applications and React micro-frontends as ways to decompose a large learning platform:
- https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html
- https://docs.openedx.org/en/latest/developers/concepts/platform_overview.html
- https://docs.openedx.org/projects/edx-platform/en/latest/concepts/extension_points.html

**ULMS consequence:** preserve the approved ULMS modular architecture and user interface. Adopt stable versioned APIs, extension points and domain-owned workspaces without copying another platform's stack or reducing ULMS to a generic LMS.

## 2. Research mapped to the 16 ULMS workstreams

| Workstream | Global research and engineering implications |
|---|---|
| Platform and tenant foundations | Tenant context, isolation, lifecycle, policy/configuration, tenant-scoped indexes and safe provisioning |
| Identity and access | OIDC, MFA/step-up, RBAC/ABAC, EUDI interoperability, credential lifecycle and audit |
| Academic administration | Edu-API, CASE, academic calendars, curricula, admissions, enrollment and timetable dependency integrity |
| Learning operations | LTI, QTI, Common Cartridge, Caliper, content lifecycle, assignments and assessment |
| Grades and academic records | Moderation, immutable grade history, result release, transcript snapshots, Open Badges and CLR |
| People | Student/staff identity links, privacy, field-level access, retention and lifecycle |
| Finance and payments | Payment-provider adapters, idempotency, ledger/reversal invariants, settlement and reconciliation |
| Library | Digital resource metadata, circulation, reservations, entitlement and licensed-resource integration |
| Communications | Audience resolution, independent approvals, localization, delivery orchestration, preferences and audit |
| MAC | Privileged platform control plane, tenant lifecycle, configuration, policy, environment/secret references and demo data governance |
| MAD | Evidence-backed health, tenant activity, performance, resources, financial metrics and alerts |
| Integration and orchestration | Versioned adapters, signed webhooks, durable events, retries, idempotency and dead-letter handling |
| Developer ecosystem | Versioned APIs, OAuth/API credentials, quotas, SDKs, extension registry and conformance testing |
| Offline and devices | PWA, IndexedDB, tenant/user-isolated caches, durable sync, conflict handling, revocation and device lifecycle |
| Operations and reliability | OpenTelemetry, SLOs, workers, backup/restore, incident response, deployment and rollback |
| Analytics, reporting and search | Privacy-aware event models, source-level authorization, secure exports, indexing and retention |

## 3. Current implementation evidence

### 3.1 Merged primary-repository increments

The following merged increments are evidence of partial implementation, not whole-module acceptance:

- PR #940: COM-001, LIB-002, LRN-004, LRN-006, REC-001, REC-002, REC-003 and FIN-001 partial increments.
- PRs #945/#948 and #964/#1010: FIN-002 ledger/reversal foundations and hardening.
- PR #948: PPL-004 staff assignment/availability policy.
- PR #950: REC-005 transcript snapshot foundation.
- PR #951: PPL-005 people document governance foundation.
- PR #952: FIN-003 payment provider event foundation.
- PR #953: OFF-003 offline mutation/conflict policy.
- PR #955: LIB-003 circulation lifecycle policy.
- PR #958: MAC-001 tenant administration foundation.
- PR #961: FIN-006 refund policy foundation.
- PR #963: LIB-004 reservation/hold foundation.
- PR #967: LRN-001 learning workspace vertical slice.
- PR #968: MAC-003 security-policy command authorization foundation.
- PR #970: LIB-005 fines/charges policy.
- PRs #976/#989: MAD-001 health snapshot/aggregate policy foundations.
- PRs #982/#986: DEV-002 credential scope and strict-input foundations.
- PR #993: ANA-004 tenant-safe search policy foundation.
- PR #997: ANA-003 secure-export request/approval/reauthorization policy foundation.
- PR #1001: OPS-003/MAD-001 strict alert and metric input hardening.
- PR #1007: OPS-002 privacy-safe metric sample policy.
- PR #1010: FIN-002 linked compensating-reversal policy.
- PR #1012: PPL-001 student profile API/workspace vertical slice.

### 3.2 PPL-001 latest verified milestone

PR #1012 merged at `c4052927e234fe981e7568a44bdf0e10ff88030`. It registers PeopleModule, uses migration 0055 after the already-used 0053/0054 sequence, provides tenant-scoped student self-service profile reads/writes, optimistic version checks, request replay protection, transactional outbox events, and mounts the student profile workspace.

All five reported exact-head workflows passed: ULMS CI, CodeQL, Dependency Review, API container build and repository governance.

Still open: permission catalogue/grant lifecycle, field-level privacy/consent/legal-basis handling, broader student-record lifecycle, browser E2E and full operational/replica-set acceptance. PPL-001 remains partial and unaccepted.

### 3.3 Frontend reality

The React application includes the approved shell, role-aware navigation, a 91-module catalogue, selected dedicated academic/identity/MAC/MAD workspaces and API-backed vertical slices. However, the whole-project frontend issue #517 and whole-project authenticated lifecycle issue #641 remain open. The generic DomainWorkspace is not an operational domain service. Each module needs its own real API-backed workflow, authorization, tenant scope, audit/event behavior, error states, tests and acceptance evidence.

### 3.4 COM-001 integration gap discovered

The repository contains:
- deterministic COM-001 publication policy and policy tests;
- strict tenant-announcements collection migration 0056;
- an AnnouncementWorkspace frontend component.

But the module contract still requires the production persistence/service/controller layer, trusted audience resolution, independent approval workflow, transactional audit/outbox, scheduled publication worker and COM-003 delivery orchestration. The current workspace's direct publish/withdraw controls do not yet demonstrate the independent-approval and auditable-withdrawal-reason policy. The frontend and policy/API contract must be reconciled before treating COM-001 as operational.

## 4. Programme status and acceptance rules

- Primary canonical catalogue: 91 In progress / 0 Planned.
- Fully implemented and accepted modules: 0.
- Verified complete modules: 0.
- All 91 modules remain subject to module-specific acceptance.
- A merged policy, schema, screen, route, scaffold or passing generic CI does not by itself complete a module.
- Required acceptance evidence includes server-side authorization, trusted tenant context, persisted state, transactional audit/outbox where required, failure/concurrency behavior, module tests, browser accessibility and operational evidence.

## 5. Priority execution lanes

1. **Whole-project frontend:** work issue #517/#641 from real API contracts; replace generic API-pending shells only as the backend slice is genuinely ready.
2. **Communications:** implement COM-001 persistence/controller/service, audience verification, independent approval, reasoned withdrawal, scheduler and delivery handoff; align the workspace.
3. **People:** extend PPL-001 privacy, consent/legal basis, authorized staff views, status lifecycle and browser acceptance; proceed with PPL-002/PPL-003.
4. **Finance:** complete transactional FIN-002 ledger/reversal, FIN-003 payment lifecycle and reconciliation.
5. **MAC/MAD/Operations:** finish MAC environment/configuration orchestration and Vercel secret-reference sync; deliver real telemetry ingestion, storage, alert state and MAD service/fleet views.
6. **Offline/device:** evolve policy-only OFF-003 into durable IndexedDB queue, replay, tenant/user isolation, conflict resolution and revocation.
7. **Analytics/search:** connect ANA-004 to indexed tenant-authorized queries and ANA-003 to durable export jobs/artifacts and access-controlled delivery.
8. **Academic calendar:** finish automatic downstream dependency adapters, cancellation compensation and replica-set race/rollback acceptance.

## 6. Repository and governance

- Primary: https://github.com/developulms/ulms
- Companion: https://github.com/helloinnovators4/ulms
- Preserve unique work in both repositories and reconcile by commit/path/test evidence, not by blind mirroring.
- The current canonical module catalogue and frontend traceability matrix are the source for primary programme accounting.
- Main-branch protection and Dependency Graph configuration remain owner-level governance work; verify actual settings in both repositories before claiming enforcement.
- No production deployment is claimed by this audit.

## 7. Research sources and implementation caveat

The standards and official documentation above are architecture and compliance inputs. They do not prove ULMS conformance, certification, legal compliance or production deployment. Each adoption must have an explicit ULMS module owner, versioned contract, implementation, test evidence and acceptance record.

---
Audit prepared 2026-12-23 from current primary mainline and official standards/documentation references.


## PPL-003 implementation evidence and acceptance boundary — 23 December 2026

Current mainline includes a pure policy foundation for effective-dated academic responsibilities in `services/api/src/people/responsibility-assignments.mjs`, its declaration file and `services/api/test/responsibility-assignments.test.mjs`. The policy validates immutable responsibility assignments, inclusive date ranges, open-ended intervals, stable responsibility keys and deterministic overlap detection.

PPL-003 remains partial and unaccepted. Outstanding work includes trusted tenant binding, staff and organizational-unit reference validation, versioned MongoDB persistence, concurrent overlap protection, authenticated RBAC/ABAC APIs, independent approvals, audit/outbox integration, Faculty workspace integration, and replica-set/browser acceptance. Historical PR #715 contains the same policy files already on mainline and must not be cherry-picked or reintroduced as duplicate code.


## Standards research refresh — 23 December 2026

This addendum records a fresh check of official standards sources. These standards are design and interoperability inputs; ULMS must not claim conformance or certification until the relevant implementation and formal conformance evidence exist.

### Higher-education and learning interoperability

- **1EdTech Edu-API:** use as the higher-education administrative data exchange reference for organizations, courses, enrollments and outcomes across SIS, LMS and campus applications. Official portal: https://standards.1edtech.org/ and https://www.1edtech.org/specifications
- **LTI 1.3 / LTI Advantage:** use the OAuth 2.0/JWT security model and plan for Assignment and Grade Services (AGS), Names and Role Provisioning Services (NRPS), and Deep Linking. Official specification overview: https://www.1edtech.org/standards/lti
- **QTI:** use for portable assessment items, tests and results; include accessible assessment content in the exchange design. Official portal: https://standards.1edtech.org/
- **CASE:** use for machine-readable competency and academic-standard frameworks, stable identifiers and curriculum/assessment alignment. Official portal: https://www.1edtech.org/standards/details
- **Caliper Analytics:** use a standard event vocabulary for learning activity instrumentation and cross-platform analytics, while keeping ULMS tenant authorization and data minimization rules authoritative. Official portal: https://www.1edtech.org/standards/details
- **Open Badges 3.0 and Comprehensive Learner Record 2.0:** update the credential roadmap to support verifiable achievement assertions, learner-controlled portable records and alignment with W3C Verifiable Credentials. Official references: https://www.1edtech.org/standards/open-badges and https://standards.1edtech.org/clr/

### Accessibility and regulatory engineering

- **WCAG 2.2:** retain as the product accessibility target for all responsive web and PWA workflows, including focus visibility, target size, accessible authentication and keyboard operation. W3C Recommendation: https://www.w3.org/TR/WCAG22/
- **ISO/IEC 40500:2025 and EN 301 549:2026:** include these references in the accessibility procurement and assurance crosswalk; verify the exact applicable edition and jurisdictional adoption before writing contractual claims. W3C WAI overview: https://www.w3.org/WAI/standards-guidelines/wcag/

### Architecture consequences for ULMS

1. Add versioned adapters and contract tests rather than coupling domain services directly to vendor-specific payloads.
2. Keep Edu-API and LTI integration identities separate from end-user sessions; validate issuer, audience, nonce, deployment and tenant binding on every trust boundary.
3. Preserve authoritative ULMS identifiers and map external identifiers explicitly; never infer tenant membership from an external roster payload alone.
4. Treat Caliper events as governed telemetry: minimize personal data, apply tenant/retention policies and avoid using analytics events as a replacement for transactional audit records.
5. Design credential issuance and learner records around verifiable claims, revocation/status checks, issuer trust and learner-controlled disclosure.
6. Include WCAG 2.2 checks in component, browser and release acceptance—not only in design documentation.
7. Maintain standards-version metadata and adapter conformance evidence per integration. Standards listing or a successful smoke test is not formal certification.

### Fresh official references checked

- 1EdTech Standards Portal: https://standards.1edtech.org/
- 1EdTech LTI: https://www.1edtech.org/standards/lti
- 1EdTech CLR: https://standards.1edtech.org/clr/
- 1EdTech Open Badges: https://www.1edtech.org/standards/open-badges
- W3C WCAG 2.2: https://www.w3.org/TR/WCAG22/
- W3C WAI WCAG overview: https://www.w3.org/WAI/standards-guidelines/wcag/


### Data platform and observability research refresh

- **MongoDB transactions:** use multi-document ACID transactions only where the domain invariant spans documents/collections; keep single-document atomic operations and data modelling as the default where possible. Replica-set and sharded-cluster transaction semantics, read/write concerns and retry behaviour must be included in integration acceptance. Official manual: https://www.mongodb.com/docs/manual/core/transactions/
- **MongoDB change streams:** use change streams on replica-set deployments for durable downstream reaction to committed database changes, with resume-token handling, idempotent consumers, tenant-aware filtering and operational monitoring. They are not a substitute for transactional outbox records when the application needs an explicit domain-event contract. Official manual: https://www.mongodb.com/docs/manual/changestreams/
- **OpenTelemetry:** instrument traces, metrics and logs with shared context propagation; use the Collector to process/export signals to the selected observability backend. The Collector is not itself the storage or dashboard backend. Official references: https://opentelemetry.io/docs/concepts/signals/ and https://opentelemetry.io/docs/what-is-opentelemetry/

### Additional official references checked

- MongoDB Transactions: https://www.mongodb.com/docs/manual/core/transactions/
- MongoDB Change Streams: https://www.mongodb.com/docs/manual/changestreams/
- OpenTelemetry Signals: https://opentelemetry.io/docs/concepts/signals/
- OpenTelemetry overview: https://opentelemetry.io/docs/what-is-opentelemetry/


## Execution and research delta — 2026-12-23 07:04 +03:00

### New merged delivery since the earlier audit snapshot

- Development PR #1027 merged: COM-001 now rejects manual publication before the persisted scheduled `publishAt` instant while preserving optimistic concurrency, tenant-scoped persistence, transactional write and outbox behavior. This is a lifecycle correctness fix, not completion of COM-001; scheduled worker execution, audience resolution, end-to-end API/replica-set/browser tests and notification delivery remain open.
- Development PR #1028 merged: verified payment-provider events must fall within the payment intent's persisted creation/expiry window. Legitimately delayed webhook delivery remains supported when the provider occurrence time is inside that window. This is payment-intent policy hardening, not payment orchestration acceptance; durable persistence, cryptographic adapter verification, idempotent ingestion, ledger posting, settlement and reconciliation remain open.
- Development PR #1029 is an open draft for refund lifecycle timestamp ordering. It rejects reviews, provider submissions and verified outcomes that predate their required preceding state. It is not merged or verified; atomic reservations, adapter verification, webhook idempotency, ledger reversal/posting, reconciliation and replica-set HTTP/browser acceptance remain open.

### Updated global research implications

The 2026-12-23 research refresh expands the standards crosswalk across current 1EdTech interoperability, accessibility and procurement references, database transaction/change-stream guidance, observability and regional privacy/AI governance. Treat these as architecture and procurement inputs, not ULMS certification or legal-compliance claims. Keep WCAG 2.2 as the design/test baseline, and validate applicable jurisdictional accessibility requirements separately. Standards adapters require explicit version/profile mapping, schema and contract tests, security review and conformance evidence before any certification claim.

### Exact-head CI observation

- Development code head observed: `d4f7f96da603e183143cf8480f6594070039b4fe`. Its ULMS continuous-integration and API-container-image workflows completed successfully; repository governance completed successfully; CodeQL was still in progress at the observation time.
- Original repository head observed: `894aa9597dd3892a3b147f1853ff1ef2e700c248`. ULMS CI, CodeQL, dependency vulnerability audit and repository governance completed successfully.
- These workflow outcomes apply only to the named commits and configured checks. They do not constitute live deployment acceptance or whole-module completion.

### Programme status unchanged

The development catalogue remains 91 In progress / 0 Planned / 0 fully accepted / 0 verified complete. The companion catalogue remains 75 In progress / 16 Planned / 0 fully accepted / 0 verified complete. All 91 live-acceptance states remain unverified. No module status is promoted by the above policy fixes or documentation updates.


## Execution and research delta — 2026-12-23 07:30 +03:00

### New verified repository changes

- Development PR #1031 merged as `8dccd9a7da28c8e72993420e84d3a050658276a2`. It refreshes the global standards crosswalk and implementation audit with higher-education interoperability, EWP, EUDI, OAuth security, WCAG, GDPR/AI governance, PCI DSS, ISO 20022, library metadata, Open edX, OpenTelemetry and MongoDB change-stream implications.
- The refreshed 22 December crosswalk and audit were mirrored into the original repository's existing `DOCS/` paths. Both pairs were fetched after writing and confirmed byte-for-byte identical.
- Development PR #1030 merged as `ef9b3cff4e31828ef7237b9249c47e904099805f`. It replaces PPL-001's backtracking email regex with a deterministic bounded parser and adds valid/invalid/adversarial test cases. Review also corrected the date and phone regex patterns to preserve their original validation behavior.
- Exact-head checks on PPL-001 commit `dab1aa03920c9b83c729bb12f930592c853ebb9c` all passed: CodeQL, production API image, repository governance, TypeScript/JavaScript analysis, workspace install/typecheck/build and dependency review.
- The PPL-001 source change has not been mirrored into the original repository: a matching student-profile source path was not found in its current default-branch tree. Do not claim code parity for this slice.

### Current implementation and acceptance boundary

The canonical development catalogue still records 91 In progress / 0 Planned / 0 fully implemented and verified / 0 production-accepted. The 91 module rows and their acceptance criteria remain authoritative. PR #1030 is a PPL-001 security-hardening increment only; PR #1031 is documentation/research only. Neither changes module completion counts.

The original repository retains its separate legacy 32-module/38-workspace delivery history and companion 16-workstream register. Its 75 In progress / 16 Planned counts are not interchangeable with the development repository's 91-module catalogue. Keep the inventories separate until each individual capability is reconciled and accepted.

### Parallel execution priorities

Continue whole-project frontend operationalization in parallel with platform/tenant lifecycle, identity/MFA/RBAC/ABAC, academic and learning lifecycle, student/staff records, finance/refunds/payments, library/communications, MAC/MAD, integrations/developer ecosystem, offline/device, operations/reliability and reporting/search/analytics. Prioritize API-backed role/domain workflows and real lifecycle integration over navigation-only coverage. Keep MAC-controlled configuration and Vercel synchronization, isolated non-production demo-data governance, MongoDB replica-set transaction tests, outbox/audit, accessibility and exact-head CI as shared acceptance constraints.

### Reporting rule

Merged commits and passing CI apply to their exact changed scope. They do not establish live authenticated deployment acceptance, provider certification, legal compliance, or whole-module completion. Preserve the above status until all module-specific acceptance evidence is present.


### Follow-up finance policy review — 2026-12-23 07:25 +03:00

- PR #1029 refund lifecycle timestamp-ordering hardening has been moved from draft to ready-for-review after its exact-head CodeQL, production API image, repository governance, dependency review, workspace install/typecheck/build and TypeScript/JavaScript analysis checks all completed successfully.
- PR #1029 remains unmerged. Its body still identifies MongoDB replica-set HTTP/browser acceptance and the persisted refund lifecycle as outstanding; do not treat the policy-only helper and passing static/build checks as full refund acceptance. Merge remains gated on the stated review/acceptance requirements.


### Merge-state correction — 2026-12-23 07:24 +03:00

A subsequent GitHub refresh shows PR #1029 has now merged to development main at `e517dc82751bf962efc87667e3e4cc912fa71166` (merged 2026-12-23 04:23:42 UTC). Its exact-head CodeQL, API image, governance, dependency review, workspace install/typecheck/build and TypeScript/JavaScript analysis checks had all completed successfully before merge. This is still only refund timestamp-ordering policy hardening; persisted refund reservations, provider adapter verification, idempotent webhook ingestion, ledger reversal/posting, reconciliation and end-to-end replica-set/browser acceptance remain outstanding. This correction supersedes the immediately preceding note that PR #1029 was unmerged.


### Frontend/API validation parity follow-up — 2026-12-23 07:26 +03:00

- PR #1032 now carries the frontend half of PPL-001 email-validation hardening: the student-profile command and response contract use the bounded deterministic parser, with malformed, overlength and adversarial-input tests. It also aligns the phone character-class pattern with the API. The PR remains draft while exact-head checks run.
- PR #1033 adds a follow-up to both the API and frontend parser design: explicit dot-atom local-part validation, rejecting leading/trailing/consecutive dots and unsupported local-part characters. It is a deliberately constrained contact-email validator; quoted local parts and internationalized domain names are not accepted by this implementation. API and frontend changes are kept in separate PRs because they target different delivery scopes.
- At this observation, PR #1032 checks were queued/in progress and PR #1033 checks were queued. No pass or merge is claimed for either PR. PPL-001 remains In progress.


### Frontend catalogue reconciliation and PPL-001 follow-ups — 2026-12-23 07:28 +03:00

- Development mainline frontend coverage matrix and Phase 122 checkpoint were refreshed to state the current canonical 91 In progress / 0 Planned / 0 fully verified baseline, preserving older counts as historical snapshots. The 91-module catalogue guard already verifies 91 unique IDs, 16 workstreams, resolved acyclic dependencies and the current status split.
- The canonical module catalogue and frontend module data were updated to record the merged PPL-001 email-validation hardening (PR #1030), payment-intent chronology (PR #1028) and refund chronology (PR #1029), without changing any module status. A duplicated FIN-002 acceptance sentence was removed while updating its ledger acceptance notes.
- PR #1032 aligns the frontend student-profile command/response contract with the bounded API email parser; exact-head dependency review and governance passed at observation, while TypeScript/JavaScript analysis and workspace install/typecheck/build were still in progress.
- PR #1033 adds API-side dot-atom local-part validation and regression tests; dependency review and governance passed at observation, while API image, TypeScript/JavaScript analysis and workspace install/typecheck/build were still in progress.
- API and frontend parser implementations were fetched from their PR branches and their validation logic was compared; both currently use the same bounded local-part/domain rules. No test result or merge is claimed for PRs #1032/#1033 until their exact-head checks complete.
- Open PR inventory at the latest observation: 53 open, all 53 draft. No PR was eligible for automatic merge at that observation.


### Comparative LMS architecture findings — 2026-12-23

The refreshed standards crosswalk now includes a comparative platform-pattern section based on current official documentation:

- Moodle's plugin architecture separates plugin types and shared install/upgrade/permission/configuration conventions; reuse the stable extension-governance pattern, not its PHP implementation.
- Canvas documents REST APIs, OAuth 2.0, OpenAPI generation, scoped developer keys and LTI tool placements; apply least-privilege API scopes, versioning, revocation and audit to ULMS developer integrations.
- Open edX documents stable APIs, independently deployed applications and React micro-frontends; use these patterns to guide independently extensible ULMS workspaces without abandoning the approved architecture.
- The 1EdTech portal groups Edu-API, LTI, QTI, Caliper, CASE, Common Cartridge, learner records and credential standards; implement versioned adapters by use case and do not claim certification without formal conformance.

Primary sources: https://docs.moodle.org/dev/Moodle_architecture ; https://docs.moodle.org/dev/Web_services ; https://developerdocs.instructure.com/services/canvas ; https://www.sso.canvaslms.com/doc/api/file.developer_keys.html ; https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html ; https://docs.openedx.org/en/latest/developers/concepts/platform_overview.html ; https://standards.1edtech.org/ ; https://www.1edtech.org/specifications .


### PPL-001 frontend validation merge correction — 2026-12-23 07:29 +03:00

- PR #1032 merged to development main at `d6df51dd67db22081121cf970ae317c0daa85e14`. Its exact-head CodeQL, dependency review, TypeScript/JavaScript analysis, workspace install/typecheck/build and governance checks completed successfully. It aligns the frontend student-profile command and response contract with the bounded API email parser and adds malformed, overlength and adversarial-input tests.
- PR #1033 remains draft. It adds the stricter dot-atom local-part validation to the API parser and tests; CodeQL, API image, dependency review, TypeScript/JavaScript analysis and governance passed at the latest observation, while workspace install/typecheck/build remained in progress. The frontend side already contains the same local-part logic through PR #1032. Do not claim API/frontend parity for this stricter refinement until PR #1033 passes and merges.


### PPL-001 API/frontend validator parity completion — 2026-12-23 07:31 +03:00

- PR #1033 merged to development main at `d86ef95435d7377e86c496e0695a271121db8fcc` after exact-head CodeQL, API image build, dependency review, TypeScript/JavaScript analysis, workspace install/typecheck/build and governance all passed.
- The merged API and frontend validators now share the bounded deterministic email rules, including dot-atom local-part syntax, domain-label constraints, separator and length limits, and rejection of control/whitespace characters. Regression tests cover malformed leading/trailing/consecutive local-part dots and adversarial input.
- This parser is intentionally constrained: quoted local parts and internationalized domain names are not accepted. Any future support must be explicitly designed and tested consistently in API and frontend.
- PR #1030, #1032 and #1033 are merged security/contract-hardening increments. PPL-001 remains In progress: identity provisioning, permission catalogue/grant lifecycle, privacy/consent and records lifecycle, complete browser E2E and production operational acceptance remain outstanding.


### Latest mainline and pull-request inventory — 2026-12-23 07:32 +03:00

- PR #1032 merged at `d6df51dd67db22081121cf970ae317c0daa85e14`; PR #1033 merged at `d86ef95435d7377e86c496e0695a271121db8fcc`. Their exact-head configured checks passed before merge.
- The current open PR inventory is **51 open / 51 draft / 0 ready-for-review**. This is a point-in-time inventory, not a statement that all drafts are mergeable; each requires current-head review and acceptance evidence.
- Current canonical catalogue remains **91 In progress / 0 Planned / 0 fully verified / 0 production-accepted**.
- Latest documentation/catalogue updates have been committed on main. Their own follow-on governance/typecheck/build workflows were queued at the latest observation; do not report those documentation commits as fully CI-verified until those workflows complete.


## Superseding verification checkpoint — 2026-12-23 08:10 +03:00

- PPL-001 frontend contract PR #1032 merged to `developulms/ulms` main at `d6df51dd67db22081121cf970ae317c0daa85e14`. Its exact-head CodeQL, ULMS CI, dependency review and repository governance checks passed. It aligns command/response email validation with the bounded API parser, adds response-side phone validation and regression coverage.
- PPL-001 API local-part parity PR #1033 merged at `d86ef95435d7377e86c496e0695a271121db8fcc`. Exact-head CodeQL, API image, ULMS CI, dependency review and repository governance checks passed. Frontend and API now reject malformed dot-atom local parts consistently. Quoted local parts and internationalized domains remain unsupported by explicit validator scope.
- The #1032 and #1033 changes are PPL-001 security/contract increments only. They do not complete identity provisioning, permissions/grants, privacy/consent, student lifecycle, full browser acceptance or production operations.
- The new regional privacy/records/AI governance crosswalk at `docs/research/ULMS-regional-privacy-records-and-AI-governance-crosswalk-2026-12-23.md` is present in both repositories and has matching content. It covers Quebec Law 25, applicable Canadian PIPEDA obligations, U.S. FERPA, EU GDPR/AI Act and WCAG 2.2. This is engineering research, not a legal applicability decision or compliance certification.
- Current primary catalogue remains 91 In progress / 0 Planned / 0 fully verified / 0 production-accepted. The original repository's catalogue remains independently governed; do not infer source or roadmap parity from the matching research document.
- Current open PR inventory observed after these merges: 51 open, all 51 drafts, 0 ready-for-review. This is a timestamped snapshot; each draft still requires independent diff, dependency, exact-head CI and acceptance review.
- No whole module, whole frontend, production deployment or ecosystem-wide authenticated acceptance is claimed by these merges.


## New code-audit finding — PPL-001 response phone validation, 2026-12-23

- A source review found the frontend student-profile response validator had an over-escaped whitespace token in its phone character class. As a result, valid phone strings containing spaces could be rejected even though the command validator accepted them.
- PR #1035 (`fix(ppl-001): align response phone validation with command contract`) corrected the response regex and added regression tests for valid international formats and unsupported characters. It merged at `3ccc1ab121a6763f905843322e259d069f41c5d5` after exact-head CI, CodeQL, dependency review and repository governance passed.
- This is a contract-parity defect, not a backend phone validation vulnerability and not a completed PPL-001 module. Keep command/response/API validators aligned and retain regression tests.


## Acceptance checkpoint — 2026-12-23 08:20 +03:00

- PPL-001 response-phone validation PR #1035 merged at `3ccc1ab121a6763f905843322e259d069f41c5d5`. Exact-head ULMS CI, CodeQL, dependency review and repository governance checks passed. The frontend response validator now correctly accepts supported whitespace in international phone formats and rejects unsupported characters.
- Regional privacy and repository-parity documentation PR #1036 merged at `e890307e79524b75550c007cc9b3c76a6bb091e6`. Exact-head ULMS CI, CodeQL, dependency review and repository governance checks passed.
- PR #1037 adds the Staff & Faculty Profiles destination to the faculty workspace, with capability status explicitly marked as API-pending. It is an interface discovery improvement only, not implementation of PPL-002–PPL-005. Exact-head checks are still running.
- Current open PR inventory: 53 open, 53 drafts, 0 ready-for-review at this checkpoint. This count is time-bound and must be refreshed before any later decision.
- Mainline primary catalogue remains 91 In progress / 0 Planned / 0 verified-complete / 0 production-accepted. Frontend matrix remains 91 route mappings / 0 verified acceptance / 91 not verified.
- Do not retain the older statement that PR #1035 is open, nor the older 51-PR inventory, as current status. Those entries are superseded by this checkpoint.
- No whole module, whole frontend, production deployment or ecosystem-wide authenticated acceptance is claimed.


## Global standards and regulatory research refresh — 2026-12-23

This refresh uses current official standards-owner and regulator sources. It records design inputs and implementation obligations; it does not claim ULMS certification or legal compliance.

### Learning interoperability and digital credentials
- **Edu-API**: use the higher-education enterprise exchange model for organizations, courses, enrollments and outcomes. Keep it distinct from OneRoster, which is positioned for K–12 roster/gradebook exchange.
- **LTI 1.3 / LTI Advantage**: plan secure tool launch, Assignment and Grade Services, Names and Role Provisioning, and Deep Linking. Apply OAuth 2.0/JWT security, issuer/audience validation, nonce/state, key rotation and tenant-specific tool registrations.
- **QTI, CASE and Common Cartridge**: build versioned import/export adapters, validation reports and immutable source provenance rather than one-off format conversions.
- **Caliper**: map learning events to a governed event vocabulary and consent-aware analytics pipeline.
- **CLR 2.0 and Open Badges 3.0**: model portable learner records and verifiable achievement credentials; retain issuer, criteria, evidence, subject binding, status/revocation and verification metadata.

Official references:
- 1EdTech standards catalogue: https://standards.1edtech.org/
- LTI: https://www.1edtech.org/standards/lti
- Open Badges: https://www.1edtech.org/standards/open-badges
- CLR 2.0: https://standards.1edtech.org/clr/

### International mobility
- Erasmus Without Paper is a system-to-system network; institutions retain their existing mobility systems and exchange approvals and records through APIs.
- Model the lifecycle explicitly: inter-institutional agreement, nomination, tripartite learning agreement, changes, arrival/departure confirmations and transcript of records.
- Use durable idempotent exchange, partner identity verification, signed approvals, version history, retry/dead-letter handling and reconciliation.

Official reference: https://erasmus-plus.ec.europa.eu/european-student-card-initiative/ewp/how-it-works

### Privacy, identity, accessibility and AI governance
- Québec Law 25 / section 17: before communicating personal information outside Québec or entrusting an outside-Québec provider with processing/storage, perform a privacy impact assessment; evaluate sensitivity, purpose, safeguards and foreign legal framework; ensure adequate protection and a written agreement reflecting mitigations.
- GDPR: keep lawful basis, purpose limitation, minimization, retention, rights handling, processor contracts, transfer controls and security evidence as first-class data-governance workflows.
- FERPA and PIPEDA must be treated as jurisdictional policy overlays, not as one universal consent flag.
- WCAG 2.2 is the recommended accessibility baseline; test keyboard access, focus visibility, target size, authentication accessibility, error identification and assistive technology across every role workspace.
- **EU AI Act date correction**: current European Commission guidance following the AI Omnibus states that Annex III high-risk use-case rules, including relevant education use cases, apply from **2 December 2027**; Annex I product-embedded high-risk rules apply from **2 August 2028**. Earlier draft/transition summaries that state a different Annex III date are superseded. ULMS should maintain an AI-system inventory, purpose and risk classification, human oversight, logging, data governance, transparency, monitoring and appeal paths where applicable.

Official references:
- Québec statutory text (section 17): https://www.publicationsduquebec.gouv.qc.ca/fileadmin/Fichiers_client/lois_et_reglements/RecueilsAnnuels/fr/rla_en_2021.pdf
- GDPR: https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/
- WCAG 2.2: https://www.w3.org/TR/wcag/
- European Commission AI Act timeline: https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai
- European Commission AI Act FAQ: https://digital-strategy.ec.europa.eu/en/faqs/navigating-ai-act

### Finance, data architecture and observability
- ISO 20022: implement against the current approved message catalogue and message usage guides; version each payment adapter and preserve original message references for reconciliation.
- MongoDB: replica sets support multi-document transactions; change streams are available on replica sets and sharded clusters and notify on majority-committed changes. Use the transactional outbox as the business-event source of truth; change streams are a delivery/notification mechanism, not a replacement for outbox durability or idempotent consumers.
- OpenTelemetry: standardize traces, metrics and logs with correlated context across web, API, workers, integrations and infrastructure; dashboards and alert backends remain separate products.

Official references:
- ISO 20022 message catalogue: https://www.iso20022.org/catalogue-messages
- MongoDB transactions: https://www.mongodb.com/docs/manual/core/transactions/
- MongoDB change streams: https://www.mongodb.com/docs/manual/changestreams/
- OpenTelemetry signals: https://opentelemetry.io/docs/concepts/signals/

### ULMS implementation implications
1. Create a standards-version register and per-adapter conformance test suites; never imply certification merely because a format is supported.
2. Add tenant-scoped partner registrations, key rotation, webhook signature verification, idempotency keys, replay protection and event delivery monitoring to INT/DEV.
3. Extend records and privacy controls with classification, lawful-purpose metadata, retention schedules, legal holds, export/erasure workflows and cross-border transfer assessments.
4. Make accessibility a release gate for every workspace and shared component, not a one-time audit.
5. Add AI governance controls to MAC and expose operational inventory/risk status in MAD.
6. Preserve MongoDB transaction/outbox atomicity and use OpenTelemetry trace context across asynchronous event boundaries.
7. Revisit finance message versions and reconciliation mappings whenever the ISO 20022 catalogue changes.

Research is not a substitute for jurisdiction-specific legal review, payment-provider certification, 1EdTech conformance testing or production acceptance.

### Comparative platform architecture research — official documentation refresh, 2026-12-23

This refresh compares extension and service-boundary patterns from Moodle, Open edX and Sakai. These are references, not replacements for ULMS's approved React/TypeScript + NestJS/Fastify + MongoDB architecture.

- **Moodle:** its official architecture describes a core surrounded by typed plugins with consistent installation, upgrade, permission and configuration behavior. Its External Services framework supports external systems and Moodle's own AJAX/mobile clients. ULMS should keep extensions behind versioned domain contracts and make OpenAPI APIs the supported surface for web, PWA, mobile and partner clients. References: https://docs.moodle.org/dev/Moodle_architecture and https://docs.moodle.org/dev/Web_services
- **Open edX:** current documentation describes a central LMS/Studio platform supplemented by independently deployed applications and React micro-frontends, with stable documented APIs where possible. ULMS should use bounded domains and extract services/workers only when ownership, scale, security or release needs justify it—not make every screen a microservice. References: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html and https://docs.openedx.org/en/latest/developers/concepts/platform_overview.html
- **Sakai:** current developer guidance emphasizes shared kernel services for user management, authorization, content, session and scheduling; business rules belong in services; request-specific state must not leak through singleton fields or ThreadLocal. ULMS should use shared platform services and explicit immutable tenant/actor/request context across HTTP, workers and events. References: https://github.com/sakaiproject/sakai/blob/master/AGENTS.md and https://github.com/sakaiproject/sakai
- **1EdTech:** the standards portal identifies Edu-API for higher-education academic enterprise data; LTI for secure tool launch; QTI for assessment portability; CASE for competencies; Caliper for learning analytics events; CLR/Open Badges for credentials; Common Cartridge for content packaging; and OneRoster mainly for K–12 roster/gradebook interchange. ULMS should prioritize Edu-API for university SIS/LMS/campus integration, LTI 1.3/Advantage for external tools, QTI for assessments, CASE for competency alignment, Caliper for analytics and CLR/Open Badges for learner records. Do not substitute OneRoster for higher-ed Edu-API. References: https://standards.1edtech.org/ , https://www.1edtech.org/standards/lti , https://www.1edtech.org/standards/qti and https://www.1edtech.org/workstream/analytics

#### Cross-platform architecture decisions

1. Preserve ULMS's approved technology choices; import proven boundaries and patterns, not upstream stacks or framework dependencies.
2. Keep shared platform services for identity, tenant context, authorization, audit, events, content, scheduling, secrets and observability.
3. Make every module's API contract, authorization, audit behavior, event contract, lifecycle and UI state explicit and testable.
4. Build plugin/provider adapters through versioned capability contracts and conformance suites; do not allow arbitrary modules to bypass platform governance.
5. Select interoperability standards by institutional context and data exchange; require conformance tests and versioned mappings.
6. A catalogue item, route, policy, API endpoint or isolated test is a partial increment until the complete tenant-safe user and operational lifecycle passes acceptance.


## Independent native-technology ownership and 24 December 2026 execution refresh

### Binding architecture decision

ULMS core capabilities are to be designed, implemented, operated and governed as first-party ULMS technology. ULMS must not require a 1EdTech, vendor, competitor or external education-platform API to run its core academic, learning, assessment, analytics, credentials, identity, integration, device or institutional workflows.

External specifications and products are research references. ULMS develops its own domain models, services, protocols, event pipelines, assessment runtime, credential issuer/verifier, identity and authorization platform, extension framework, device SDK and operations control plane. Compatibility import/export or protocol adapters may be added only as optional, replaceable boundary modules when an institution explicitly needs interoperability. They must not become core dependencies, authorities for tenant membership, or sources of truth. Native ULMS workflows must remain fully functional with all external adapters disabled.

This decision is recorded in the architecture ownership document and merged in both repositories on 23 December 2026:
- https://github.com/developulms/ulms/pull/1072
- https://github.com/helloinnovators4/ulms/pull/359

### Updated standards research (official sources checked 24 December 2026)

- 1EdTech's current standards portal groups Edu-API (higher-education administrative data), LTI (tool launch/integration), QTI (assessment interchange), CASE (competency frameworks), Caliper (learning activity analytics), CLR/Open Badges (credentials/learner records), and Common Cartridge (content packaging). These are useful capability maps; ULMS owns its own native implementations and may provide optional compatibility only. https://standards.1edtech.org/ and https://www.1edtech.org/specifications
- LTI Core 1.3 is listed as Final and describes secure launches and service integrations. ULMS native tool execution and authorization must not depend on LTI; an optional LTI adapter can be considered separately. https://standards.1edtech.org/lti/ and https://www.1edtech.org/standards/lti
- QTI 3.0 is a final public specification for exchange of assessment items, tests and results, including accessible delivery options. ULMS must own its assessment item model, authoring, scheduling, delivery, scoring and results engine; any QTI import/export is optional. https://www.1edtech.org/standards/qti/index and https://www.imsglobal.org/spec/qti/v3p0/oview/
- Open Badges 3.0 and CLR 2.0 use JSON/JSON-LD achievement assertions and verifiable credential techniques. ULMS must own credential issuance, signing, key lifecycle, verification, status/revocation, evidence and learner disclosure; optional format compatibility must not outsource trust decisions. https://www.1edtech.org/standards/open-badges
- Caliper describes a shared vocabulary for learning activity measurement. ULMS's first-party event contract is already merged, but durable source authorization, persistence, processing, retention and MAD analytics remain outstanding. https://www.1edtech.org/standards/details
- MongoDB multi-document transactions provide atomic multi-document operations; transactions are available on replica sets and sharded clusters. ULMS acceptance must run against a replica-set environment and verify rollback, retries and isolation. https://www.mongodb.com/docs/manual/core/transactions/ and https://www.mongodb.com/docs/manual/replication/
- WCAG 2.2 remains the W3C-recommended current accessibility target for product development. https://www.w3.org/TR/WCAG22/

### New verified repository activity

- Primary repository PR #1072 merged the independent native-technology ownership decision; companion repository PR #359 merged the corresponding decision. The architecture document and canonical 91-module catalogue were verified byte-identical across the two repositories at the last parity check. This does not establish full source-tree parity.
- Primary PR #1067 merged on 24 December 2026 at 117ea0b1f290f891c379e6cd919dd0c142bfc5da7. It adds focused current-main LRN-004 submission lifecycle service tests and acceptance documentation. Its exact-head CI, CodeQL, Dependency Review, API container image and repository governance workflows all completed successfully. LRN-004 remains partial: replica-set HTTP concurrency/tenant-isolation/rollback tests, verified unique-index race coverage, secure attachment scanning/storage, late-policy extensions, gradebook/notification integration and browser acceptance remain outstanding.
- Primary PR #1069 established the first-party learning telemetry event contract; #1070 hardened opaque identifier boundaries. These are contract/security foundations, not a persisted analytics pipeline or dashboard.

### Current programme accounting and repository boundary

The primary mainline catalogue contains 91 atomic modules across 16 workstreams, currently labelled 91 In progress, 0 Planned, 0 fully accepted. These are programme labels, not implementation completion. No module is to be promoted to complete without its full module-specific acceptance evidence. The two repositories' 91-module catalogue blob hashes match; their entire codebases are not thereby synchronized. Reconcile source by source, preserve unique work, and do not blindly mirror or cherry-pick duplicate commits.

At this 24 December check, the connected GitHub listing returned 55 open PRs in developulms/ulms and 7 in helloinnovators4/ulms. Most are drafts or stacked branches; each requires current-head CI, base/mergeability and diff review. Do not equate open PR count with completed modules.

### Execution order (parallel workstreams, shared gates)

1. Platform/tenant + identity/security + MongoDB replica-set foundations.
2. MAC deployment operation lifecycle, provider registry and secret-reference boundaries; then provider-specific execution adapters and verified deployment/rollback.
3. Whole-project frontend #517/#641, replacing generic placeholders only when the matching authenticated API workflow exists.
4. Academic and People lifecycles; preserve PPL-001/PPL-002/PPL-003/PPL-005 as partial until full privacy, authorization, audit and browser acceptance.
5. Learning, assessment and records: assignment/submission, content runtime, examination, gradebook, moderation, transcript and credential lifecycles.
6. Finance, library and communications: transactional ledger/reversals, payment reconciliation, circulation, approval-based announcements and delivery orchestration.
7. First-party integration/developer platform, offline/device synchronization, durable analytics/search and MAD.
8. Operations: observability, SLOs, backup/restore drills, incident recovery and deployment acceptance.

Every lane must preserve trusted tenant context, authorization, privacy, audit/outbox, idempotency, concurrency behavior, accessibility, API/UI parity, tests and operational evidence. No external education API is a prerequisite for native ULMS functionality.

---
Refresh prepared 2026-12-24. Research references are not certification, conformance, legal-compliance or production-deployment claims.


## Live repository and standards refresh — 2026-12-25 (08:17 +03:00)

### Current repository evidence

- Both repositories were rechecked through their connected GitHub accounts. Both are public, default branch `main`, and the connected accounts have admin/maintain/push permissions. This confirms write access, not repository parity.
- Primary `developulms/ulms` main now includes the Gradebook academic-term dependency adapter in the same MongoDB transaction as assessment persistence and the outbox event. It fails closed when the course offering has no valid academic-term reference. Focused service and replica-set HTTP integration coverage was added. This closes the primary assessment-adapter source gap only; it does not complete Gradebook or ACA-001.
- Companion `helloinnovators4/ulms` has a materially different source tree and package baseline. Its inspected Gradebook API still writes assessments and audit evidence transactionally, but the inspected API source tree has no matching academic-term dependency service, migration or assessment registration adapter.
- The companion's frontend course-offering contract exposes `academicTermId`, while the inspected institutional-resource authorization projection and strict migration allowlist expose `academicYear` and `termCode`. These fields must not be assumed equivalent. Trace the authoritative course-offering read/write path and canonical term identity before porting or implementing the adapter.
- Both repositories' current canonical programme model is 91 modules across 16 workstreams, 91 In progress / 0 Planned / 0 fully verified. This is a conservative tracking classification, not a claim that 91 modules are implemented. The older 25/66 execution-PR snapshot is not the current mainline catalogue.
- Open pull requests at the initial audit observation: primary 71 and companion 11. The term-dependency research PRs #1155 and #384 were merged after all four observed checks passed. Interim audit PRs #1156 and #385 were superseded and closed after those merges advanced main; refreshed audit PR #1157 (primary) and PR #387 (companion) carry the updated research. Companion PR #386 was closed as superseded when its branch update was not reflected in the pull-request head; PR #387 was opened against the same updated branch head. PR inventory must be refreshed before later merge decisions.

### Academic-term dependency adapter follow-up

Primary implementation evidence:
- `services/api/src/academic/academic-term-dependency.service.ts`
- `services/api/src/academic/gradebook.service.ts`
- `services/api/test/gradebook-assessment-http.integration.test.cjs`
- `services/api/test/academic-term-dependency-guard.integration.test.cjs`

Companion source audit evidence:
- `apps/api/src/academic/gradebook.service.ts`
- `apps/api/src/academic/gradebook.service.spec.ts`
- Companion academic API tree currently has no corresponding dependency service or migration.

Required companion work, in order:
1. Resolve the authoritative course-offering term identity and map it to the canonical academic calendar/term resource without conflating `academicTermId`, `academicYear` and `termCode`.
2. Define tenant-scoped dependency persistence, strict schema validation and unique/guard indexes using the companion migration conventions.
3. Implement a shared term dependency registry and serialization guard that is transactionally coupled to Gradebook assessment creation and terminal assessment lifecycle transitions.
4. Couple domain audit and any event/outbox write to the same transaction, preserving companion-specific authorization, audit and tenant-collection abstractions.
5. Add rollback, duplicate registration, cross-tenant isolation, concurrent term cancellation, legacy-record and idempotent release tests against the companion's MongoDB replica-set test topology.
6. Reconcile API/frontend contract and documentation only after the backend identity mapping is established. Do not copy the primary service wholesale or silently change the companion's package/lockfile baseline.

Primary remaining term adapters:
- Attendance: no registration call was found in the inspected primary source tree.
- Finance: no registration call was found; define the term-bound fee/invoice/ledger lifecycle before adding a dependency.
- Course offering and enrolment already have adapters; do not duplicate them. Timetable adapter exists and has focused test evidence. Continue full replica-set lifecycle acceptance.

### Official global research source validation

These current official sources were rechecked as design inputs; they do not establish ULMS certification or compliance:

- 1EdTech Edu-API v1.0 is listed Final; its Best Practices and Implementation Guide v1.0 is Candidate Final; its Conformance & Certification Guide is Final; and its Gradebook Service v1.0 is Public Candidate Final. Keep candidate service support explicitly labelled and do not claim conformance without the formal certification process. https://standards.1edtech.org/edu-api/ and https://standards.1edtech.org/edu-api/specifications/standards/v1p0/
- 1EdTech LTI supports secure learning-tool integration, including role/context exchange and grade return. Treat it as an optional adapter, not a dependency for native ULMS learning. https://www.1edtech.org/standards/lti
- NIST SP 800-207 defines zero-trust architecture around resource-focused access and explicit subject/device authentication and authorization; network location must not confer implicit trust. https://csrc.nist.gov/pubs/sp/800/207/final
- OWASP ASVS 5.0.0 is the stable application-security verification release. Map applicable requirements to testable ULMS controls; do not describe an internal mapping as OWASP certification. https://asvs.owasp.org/
- WCAG 2.2 is the W3C-recommended current accessibility target. Retain WCAG 2.2 AA as the engineering baseline and supplement automated checks with manual keyboard, screen-reader and real-browser acceptance. https://www.w3.org/TR/WCAG22/
- MongoDB documents multi-document ACID transactions and their availability on replica sets and sharded clusters; change streams are available on replica sets and sharded clusters. Keep transactional outbox records as the durable business-event source and use change streams as a delivery/notification mechanism, not as a substitute for outbox/idempotency. https://www.mongodb.com/docs/manual/core/transactions/ and https://www.mongodb.com/docs/manual/changestreams/

### Whole-ecosystem execution priorities

Continue all 16 workstreams in parallel behind shared acceptance gates:
1. Platform and tenant foundations.
2. Identity and access management.
3. Master Admin Console (MAC).
4. Master Admin Dashboard (MAD).
5. Admissions.
6. Academic administration.
7. Gradebook and academic records.
8. Learning and assessment.
9. Finance and payments.
10. Library services.
11. Student services.
12. Staff and faculty.
13. Communications.
14. Reporting and analytics.
15. PWA and offline.
16. Device SDK and integrations.

The highest-value shared blockers remain trusted tenant-context propagation across HTTP/workers/events/caches/search/files/exports; complete route-level RBAC/ABAC and MFA/privileged identity; MongoDB replica-set lifecycle/rollback/concurrency tests; transactional outbox/inbox and idempotent recovery; API-to-frontend contract parity; provider/deployment and secret governance; accessibility; backup/restore and live authenticated acceptance.

### Reporting and change-control rules

- Keep both repositories independently buildable with their own Node/pnpm versions, lockfiles, scripts, migrations, tests and source layouts.
- Reconcile file-by-file and subsystem-by-subsystem; never replace one repository wholesale with the other.
- Keep module status synchronized to implementation evidence. Partial policy, route, screen, scaffold, documentation or isolated CI does not equal module completion.
- A green check in one repository does not substitute for the other. Recheck exact PR head, base, mergeability, required checks and post-merge workflows.
- No production deployment, destructive database operation, tenant mutation or credential exposure is implied by this audit.


## Additional global research coverage — 2026-12-25

The global standards inventory is expanded beyond LMS-only integration:

- **Higher-education interoperability:** Edu-API v1.0 is listed Final in the 1EdTech standards portal. It targets exchange of organizations, courses, enrollments and outcomes between higher-education administrative and learning systems. The Best Practices and Implementation Guide is listed Candidate Final. Do not describe ULMS as certified without the applicable formal conformance process. https://standards.1edtech.org/edu-api/ https://standards.1edtech.org/edu-api/specifications/standards/v1p0/
- **Learning tool integration:** LTI 1.3 and LTI Advantage provide secure tool launch, role/context exchange, deep linking and assignment/grade services. Treat LTI as an adapter boundary; ULMS native learning must remain usable without external tools. Prefer LTI 1.3; avoid introducing deprecated LTI 1.1 for new integrations. https://www.1edtech.org/standards/lti
- **Roster exchange:** OneRoster 1.2 remains relevant to K-12 and mixed education ecosystems, but it is not a substitute for higher-education Edu-API. Use an explicit mapping adapter only where an institution's partner requires it. https://www.1edtech.org/specifications
- **Learning analytics:** Caliper Analytics 1.2 provides a common event vocabulary for learning activity analytics. Map internal domain events to Caliper through a governed adapter; do not make analytics depend on a third-party event schema. https://www.1edtech.org/specifications
- **Learner credentials:** Comprehensive Learner Record and Open Badges provide portable achievement/credential models. Keep issuance, verification, revocation, issuer authority and learner consent in a dedicated credential service. https://www.1edtech.org/specifications
- **Security and API lifecycle:** NIST SP 800-207 supplies the zero-trust architecture model. NIST SP 800-228 (June 2025) adds practical API protection guidance for cloud-native systems, covering API inventory/contracts, request validation, identity and authorization, service-to-service controls, rate limiting, timeouts and circuit breakers. Map these to ULMS CI and runtime policy checks. https://csrc.nist.gov/pubs/sp/800/207/final https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-228-upd1.pdf
- **Application security:** OWASP ASVS 5.0.0 is a verification catalogue, not a certification claim. Select applicable controls by risk and link each to code, test and operational evidence. https://asvs.owasp.org/
- **Accessibility:** WCAG 2.2 is the accessibility engineering target. Automated scanning is insufficient by itself; require keyboard, screen-reader, zoom/reflow and assistive-technology acceptance. https://www.w3.org/TR/WCAG22/
- **Data and event durability:** MongoDB multi-document transactions are available on replica sets and sharded clusters. ULMS transactional outbox/inbox and idempotent consumers remain the domain-event source of truth; change streams are a delivery/notification mechanism, not a replacement for durable event records. https://www.mongodb.com/docs/manual/core/transactions/ https://www.mongodb.com/docs/manual/changeStreams/
- **Observability:** OpenTelemetry provides vendor-neutral traces, metrics and logs. Establish tenant-safe correlation and redaction rules; telemetry must not leak student records, tokens, secrets or cross-tenant identifiers. https://opentelemetry.io/docs/

### Research-to-implementation rule

Each adopted standard must have: (1) a bounded ULMS adapter or internal control, (2) versioned contract and ownership, (3) tenant/privacy/security review, (4) automated conformance tests where possible, and (5) an explicit status of planned / partial / implemented / accepted. Standards adoption alone does not establish certification or module completion.


## Global standards and companion API source refresh — 2026-12-25

### Verified current official research references

- **Edu-API:** 1EdTech describes Edu-API as its higher-education academic enterprise data interoperability standard, intended to exchange core data between administrative and teaching/learning systems. Use this as the preferred higher-education enterprise exchange boundary; keep internal ULMS domain contracts canonical. https://www.1edtech.org/standards/edu-api
- **LTI:** use LTI for secure external learning-tool launch and integration, never as a replacement for native ULMS learning. https://www.1edtech.org/standards/lti
- **OneRoster 1.2:** 1EdTech classifies OneRoster as the K–12 roster, gradebook and class interchange counterpart to Edu-API. Use only as a partner-specific adapter for K–12/mixed environments, not as the higher-ed core model. https://www.1edtech.org/specifications
- **Caliper Analytics 1.2:** use a governed adapter from internal domain events to standardized learning activity analytics. https://www.1edtech.org/specifications
- **CLR 2.0 and Open Badges 3.0:** 1EdTech's current CLR page lists CLR 2.0 Final and describes learner-controlled, portable, verifiable achievement records compatible with W3C Verifiable Credentials. Design issuance, issuer authority, learner consent, verification and revocation as a dedicated credential capability. https://www.1edtech.org/standards/clr https://www.1edtech.org/standards/open-badges
- **Conformance:** 1EdTech states that claiming conformance requires membership and completion of the applicable certification process. ULMS must not use certification or certified-logo claims based only on implementing a specification. https://www.1edtech.org/specifications
- **NIST SP 800-228:** the current NIST page includes the 13 March 2026 update to SP 800-228 and identifies API risks and recommended controls across API lifecycle stages. Map these to contract validation, authN/authZ, service identity, rate limits, timeout/circuit-breaker policy, runtime monitoring and CI. https://csrc.nist.gov/pubs/sp/800/228/upd1/final
- **OWASP ASVS 5.0.0:** stable application-security verification catalogue. Map selected requirements to code owners, tests and operational evidence; no certification claim. https://asvs.owasp.org/
- **MongoDB:** multi-document ACID transactions support cross-document atomic operations; change streams are available on replica sets and sharded clusters. Preserve ULMS outbox/inbox as durable event state and use change streams only as a delivery/notification mechanism. https://www.mongodb.com/docs/manual/core/transactions/ https://www.mongodb.com/docs/manual/changeStreams/

### Companion repository: additional concrete source findings

The current companion source tree shows a frontend/API contract gap that is broader than a missing Gradebook call:

- `apps/web/src/CourseOfferingWorkspace.tsx` requests `/academic/courses`, `/academic/course-offerings` and `/academic/calendars`; it builds offering mutations from `calendarId` and `termCode`.
- `apps/web/src/course-offering-input.d.mts` exposes `calendarId` and `termCode`; `apps/web/src/course-offering-contract.d.mts` and `apps/web/src/course-offering-contract.mjs` expose `academicTermId`.
- The workspace derives the calendar/term pair by splitting `academicTermId` at `:`. This is a frontend representation convention, not proof that the backend persists or validates a canonical term reference.
- `apps/api/src/app.module.ts` currently registers Gradebook, Admissions and Communications controllers, but no academic calendar/course-offering controller or academic calendar/term service was found in the inspected API module.
- `apps/api/src/security/tenant-authorization-target-loader.ts` and the strict `tenant_resource_registry` migration accept `academicYear` and `termCode` attributes, but not a canonical calendar UUID / term reference. The registry does include `term` and `course_offering` resource types.
- `AcademicTermDependenciesWorkspace` expects `/academic/calendars/:calendarId/terms/:termCode/dependencies`, and its UI says course offerings/enrolments register automatically. The companion API currently has no corresponding academic controller or dependency service in the inspected source tree.

This is an API contract and domain persistence gap, not merely a missing assessment registration method. Do not add a one-off Gradebook dependency check against caller-provided strings. First establish the authoritative calendar/term and course-offering resource API, persisted tenant-scoped canonical IDs, strict migration/indexes and transaction ownership. Then wire Gradebook, enrolment and later timetable/attendance/finance dependency registrations to that shared service. Preserve existing legacy fields during a versioned migration; never reinterpret `academicYear` as a term ID or infer a calendar identity from a display string.

### Companion academic API implementation order

1. Define canonical `AcademicCalendar`, `AcademicTerm` and `CourseOffering` persistence contracts with UUID resource identity, tenant ownership, lifecycle state, optimistic concurrency and explicit parent references.
2. Add strict versioned migrations and indexes for calendars, terms, offerings and dependency registrations; plan backfill and rollback for any existing institutional-resource projections.
3. Add authenticated controllers and services using the verified tenant context, fresh authorization targets, bounded reads, immutable tenant ownership and transactional audit/outbox writes.
4. Implement calendar/term lifecycle and offering create/list/read/update/activate/close transitions with term validity and organization/course relationship checks.
5. Implement shared dependency registry with unique registration identity and guarded term lifecycle transitions. Register/release dependencies inside the same transaction as the domain lifecycle transition.
6. Wire Gradebook assessment creation/terminal transitions, enrolment, timetable, attendance and finance only after the canonical registry exists.
7. Add replica-set HTTP tests for cross-tenant access, transaction rollback, concurrent term cancellation vs registration, duplicate/idempotent operations, archived/legacy references and optimistic concurrency.
8. Verify frontend contract end-to-end, keyboard/screen-reader accessibility and authenticated tenant journeys.

Do not claim the companion academic administration workstream or Gradebook complete until these backend APIs, migrations, tests and live journeys exist.


## Standards and cross-repository delivery refresh — 2026-12-25

### Standards status correction

- 1EdTech Edu-API v1.0 is Final and defines higher-education data exchange for people, organizations, academic sessions, course offerings and enrollments. The Edu-API Gradebook Service v1.0 is currently listed as Public Candidate Final, not Final. ULMS may implement a versioned compatibility adapter, but must label this service status accurately and must not claim conformance or certification without the formal 1EdTech certification process.
- NIST SP 800-228-upd1 has a March 13, 2026 update adding API risk categories and recommended controls by API lifecycle stage. Incorporate pre-runtime inventory/schema checks and runtime identity, authorization, validation, monitoring and resilience controls into the ULMS API assurance plan.
- OWASP ASVS 5.0.0 remains the stable application-security verification catalogue. WCAG 2.2 remains the W3C Recommendation accessibility target.
- MongoDB change streams are available on replica sets and sharded clusters. ULMS must preserve transactional outbox records as durable event state and use change streams only as a delivery/notification mechanism.

Official sources:
- https://standards.1edtech.org/edu-api/specifications/standards/v1p0/
- https://standards.1edtech.org/edu-api/
- https://csrc.nist.gov/pubs/sp/800/228/upd1/final
- https://asvs.owasp.org/
- https://www.w3.org/TR/wcag/
- https://www.mongodb.com/docs/manual/changestreams/

### Primary repository delivery — LRN-007 initial attendance API

Primary developulms/ulms has opened PR #1158 (feat/lrn-007-attendance-api-20261225) against main. It is an initial implementation increment and is not merged or accepted yet.

Prepared source changes:
- Tenant-scoped attendance session and record API endpoints for create/list/open/close/cancel, record/correct and record listing.
- Strict MongoDB migration 0059 with session and record validators and indexes.
- Session creation validates an active course offering and canonical calendarId:termCode reference.
- Attendance dependency registration is coupled to session persistence and outbox/activity events in one transaction.
- Attendance capture resolves active enrollment through the tenant resource registry rather than trusting a supplied student identifier.
- Existing attendance policy governs marking, correction, excuse permissions, reason and optimistic revision.
- Focused migration and service tests accompany the existing attendance policy tests.

At this refresh, CI is running. Do not mark LRN-007 complete or accepted. Remaining work includes permission catalogue/grant provisioning, staff assignment checks, immutable correction history, command idempotency, recurrence/timezone/DST, bulk capture, replica-set HTTP tenant/rollback/concurrency tests, instructor/student workspaces, offline capture, reporting and accessibility.

### Companion parity implications

The companion helloinnovators4/ulms must not receive a blind copy of the primary implementation. Its apps/api has a distinct NestJS/MongoDB service layout and currently lacks the complete academic calendar/course-offering API boundary identified in the previous source audit. Before an attendance API can safely be ported:
1. Establish canonical tenant-owned academic calendar, term and course-offering persistence and authenticated APIs.
2. Align the frontend academicTermId contract with persisted canonical calendar/term identity; do not infer identity from display strings or conflate academicYear and termCode.
3. Implement a shared term dependency registry and transaction serialization guard.
4. Then add attendance session/record persistence, enrollment eligibility, transaction-bound outbox/activity events and replica-set tests using the companion repository's own abstractions.
5. Keep the companion's independent package baseline, migration registry, lockfile, tests and frontend architecture.

### Status and evidence rules

PR #1158, its running checks and source changes are not merged code. A module remains In progress until all documented acceptance gates pass. Policy helpers, API routes, migrations, UI workspaces and passing unit tests are individual evidence items, not whole-module completion.
