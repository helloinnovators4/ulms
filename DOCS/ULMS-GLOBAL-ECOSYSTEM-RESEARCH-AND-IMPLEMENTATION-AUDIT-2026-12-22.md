# ULMS global ecosystem research and implementation audit — 2026-12-22

**Audit date:** 2026-12-22  
**Primary repository:** developulms/ulms  
**Current primary mainline baseline:** ca23926dfee6f46698c787c6d4f8a80d528a4c43 (PR #1010 merge); **PR #993 baseline:** 1c35f3d76940603c34ce9ef8d1aa744fef47e8fe; **PR #989 baseline:** 0a9b7c33962aa29c273af46eed070fa94a8db0db; **PR #982 baseline:** e079f0e6d9a6dc845cc19642a70efc1c9d47e43e; **PR #976 baseline:** 6b29dcc5894bc422a1ac73126a89b136f1c9ec46; **PR #970 baseline:** b28e95a0f5e02e57dc13c3d0992685e16d244dd7; **PR #968 baseline:** 50eac33621e1434a22269b26f20298f1d0eb9877; **PR #967 baseline:** dd8e8cf51f22f6d2b909edf541a19942a9a4bae9; PR #964 merged FIN-002/PPL-004 policy hardening at 4d454609ee015eab0efba351a86854cba54443c5; PR #963 merged LIB-004 at dff7928fb1b75dd946af77712341b63a40550baa; PR #961 merged FIN-006 at 4cce20f494a83b86c80e4d9fdb878f36a822e5a1; PR #958 merged MAC-001 at 5c0cfe85c660ad25343b2c78bac1e84df0f0b83a; **PR #952 baseline:** 78d089429e028764f051a5e2fc062025288697e3; **PR #951 baseline:** 814b380f976340e939defae849c599975c7d5f80; **PR #950 baseline:** fc5c97a8335a8539a3a38316b6d408b0adf3ac90; **pre-PR #940 baseline:** 09c8894dab627571cbac280664341c82a1d54638  
**Companion repository:** helloinnovators4/ulms  
**Canonical module register:** docs/modules/catalog.md  
**Audit type:** repository-backed status and external ecosystem research; not a production-readiness, legal-compliance or standards-conformance certification.

## 1. Executive summary

ULMS is a multi-tenant, multi-dimensional university platform with a responsive React/PWA experience, NestJS/Fastify domain APIs, MongoDB-native persistence, governed identity/security, institutional integrations and platform-level MAC/MAD operations.

The mainline includes PR #940, #945, #948, #949, #950, #951, #952, #953, #955, #958, #961, #963, #964, #967, #968, #970, #976, #982, #989, #993, #997, #1001, #1007 and #1010. Current mainline is **91 In progress / 0 Planned / 0 fully accepted / 0 verified complete**. PR #1010 added a linked compensating-reversal policy to FIN-002; PR #1011 synchronized the global research audit and module documentation after that code merge. PR #967 merged the partial LRN-001 student course-space API/UI increment; PR #968 merged the partial MAC-003 security-policy command authorization foundation; PR #970 merged the partial LIB-005 fines/charges assessment policy. PR #976 merged MAD-001 serving-API liveness/readiness dashboard integration. The exact-head CI, CodeQL, dependency review and governance workflows passed for PR #976; PR #982 passed all five exact-head workflows including the API container build; the earlier three PRs also passed all five exact-head workflows. Whole-module accepted and verified count remains 0. These are catalogue delivery statuses, not percentages of production readiness. An In progress row may represent a policy helper, contract, UI/API slice, migration, tests or a partial vertical workflow. PR #945 added FIN-002's append-only student-ledger policy foundation; its initial exact-head CI failed on stale catalogue assertions. PR #948 corrected those assertions and passed exact-head CI, CodeQL, dependency review, API container and repository governance. PR #950 added REC-005, PR #951 added PPL-005, PR #952 added FIN-003 and PR #953 added OFF-003; each passed all five exact-head workflows. Whole-module accepted and verified count remains 0. These are catalogue delivery statuses, not percentages of production readiness. An In progress row may represent a policy helper, contract, UI/API slice, migration, tests or a partial vertical workflow.

The primary repository has substantial application and backend foundations. The recovered companion repository contains architecture-specific legacy API/security implementation and acceptance history. Both repositories are accessible to the connected GitHub accounts with admin/push permissions. Neither should be overwritten or treated as a byte-identical mirror.

The repository programme checkpoint after the 22 December documentation merge is:

- **PR #938** merged to main (commit 09c8894dab627571cbac280664341c82a1d54638): global ecosystem research, canonical module index, planned-module backlog and FIN-001 acceptance specification.
- **PR #940** superseded PR #939 and merged eight partial increments: COM-001, LIB-002, LRN-004, LRN-006, REC-001, REC-002, REC-003 and FIN-001. The merge commit is `745f3ece5420e552f8f616846118c844a119060c`; its post-merge workflows passed CI, CodeQL, dependency review, API container build and repository governance.
- **PR #945** merged FIN-002 Student billing and account ledger at `27c77edfabba12091295ffe19be69a9cef9915f6`. Its first exact-head CI run failed on stale catalogue assertions. PR #948 corrected the catalogue assertions and its exact head passed CI, CodeQL, dependency review, API container build and repository governance. FIN-002 remains partial: no persistence, authenticated APIs, transactional audit/outbox, provider settlement or Finance workspace is claimed.
- **PR #948** merged PPL-004 Staff assignments and availability at `48d4a82a797c9678b7048e0915913bfcdfd65f33`. The exact PR head passed CI, CodeQL, dependency review, API container build and repository governance. PPL-004 remains partial: durable availability and assignment storage, concurrency-safe conflict serialization, authenticated APIs, audit/outbox, timetable integration and staff workspace remain outstanding.
- **PR #936** and **PR #937** are overlapping earlier draft branches. PR #939 carries the selected changes onto a fresh main-based branch; do not merge the earlier branches independently without reconciling duplicate COM-001/catalogue paths.
- The historical failing pull-request run was PR #945, not PR #940: stale 66/25-vs-branch catalogue assertions failed before the catalogue baseline was corrected. PR #948's final exact head passed all five required workflows; the stale PR #945 failure is retained as historical evidence, not presented as a successful check.
- No module is promoted to fully implemented or verified complete by these catalogue updates.
## 2. Canonical 91-module register

The following counts were parsed directly from the row-level Markdown catalogue, not copied from historical audit summaries.

| Workstream | Total | In progress | Planned |
|---|---:|---:|---:|
| Platform and tenant foundations | 6 | 6 | 0 |
| Identity and access management | 8 | 8 | 0 |
| Academic administration | 8 | 8 | 0 |
| Learning operations | 8 | 8 | 0 |
| Grades and academic records | 5 | 5 | 0 |
| Student, staff and faculty | 5 | 5 | 0 |
| Finance and payments | 7 | 7 | 0 |
| Library services | 5 | 5 | 0 |
| Communication and notices | 5 | 5 | 0 |
| Master Admin Console | 5 | 5 | 0 |
| Master Admin Dashboard | 5 | 5 | 0 |
| Integration and orchestration | 5 | 5 | 0 |
| Developer ecosystem | 4 | 4 | 0 |
| Offline and device capabilities | 5 | 5 | 0 |
| Operations and reliability | 6 | 6 | 0 |
| Reporting, search and data insights | 4 | 4 | 0 |

### Counting and acceptance rules

1. One catalogue row is one atomic module; a route, screen, package, folder or workstream is not a module.
2. In progress means that implementation activity exists. It does not imply complete end-to-end capability.
3. Planned means the module remains in scope and must not be silently removed.
4. Implemented-but-unverified and verified acceptance must be tracked separately from the In progress/Planned planning label.
5. A module is accepted only when its module-specific workflows, UI/API contracts, tenant isolation, authorization, persistence/migrations/indexes, audit/outbox, failure handling, tests, accessibility and documentation meet the stated criteria.
6. Production readiness additionally requires live deployment, operations, backup/restore, security and recovery evidence.

## 3. What exists in the repositories

### 3.1 Frontend and whole-project user experience

The primary repository has a React/TypeScript/Vite/Tailwind application foundation, role-based navigation and workspaces, responsive domain workspaces, multi-card/multi-tab interaction patterns, a searchable 91-module explorer, route/catalogue traceability, accessibility work and frontend contract tests. Dedicated areas include academic administration, admissions/enrolment, Gradebook/results, Learning, MAC, MAD, Finance, Library, Transcripts and Devices/PWA foundations.

The frontend remains a partial programme: each domain screen must be connected to an authenticated tenant-scoped API and must present truthful loading, empty, unavailable, unauthorized and error states. A catalogue route or placeholder is not proof of operational workflow.

### 3.2 Platform and academic foundations

The primary repository contains NestJS/Fastify API foundations, OpenAPI setup, tenant-aware request context, organization hierarchy, academic calendars/terms, curriculum/course catalogue, course offerings, admissions/enrolment, assessment/Gradebook, moderation/result snapshots and release foundations. ACA-008 timetable workspace/API/persistence and conflict detection are partial implementations; authoritative room/staff/cohort registry integration, timezone/DST exceptions, concurrency and full browser/replica-set acceptance remain open.

### 3.3 Identity, security and tenant governance

Present foundations include OIDC Authorization Code + PKCE, issuer/discovery/JWKS and ID-token verification, verified tenant-session discovery/selection, logout/revocation evidence, immutable principal/tenant-context boundaries, RBAC/ABAC, privileged MFA step-up and grants, metadata-only audit envelopes and secret-reference policy.

Remaining acceptance includes production IdP provisioning and account lifecycle, refresh rotation and full session lifecycle, MFA enrollment/recovery, complete route/permission coverage and policy provisioning, durable privileged-grant approval/revocation, shared transactional audit writer and complete producer coverage, vault/KMS workload identity, and end-to-end browser plus replica-set tests across critical domains.

### 3.4 MongoDB-native data platform

Present foundations include the official MongoDB driver, tenant-scoped persistence boundaries, versioned migrations, replica-set transaction execution, outbox writer/dispatcher components and CI replica-set coverage. Production acceptance remains dependent on deployed topology/failover evidence, least-privilege runtime/migration identities, cross-tenant negative HTTP tests across every domain, backup/restore drills, measured RPO/RTO, disaster recovery and operational monitoring.

### 3.5 Learning, records, people and library

Learning includes assignment/submission, assessment/Gradebook, content metadata, attendance and discussion policy/workspace/API slices. Grade entry, independent moderation and integrity-protected result publication have partial work on active branches; they are not yet whole-module accepted. Student profiles and staff/academic-responsibility policies have partial implementation. Library catalog and digital-resource work are partial; circulation, physical holdings, loans, fines, acquisitions, inter-library operations and full licensing/entitlement acceptance remain in scope.

### 3.6 Finance, communications and analytics

Finance includes scholarship/waiver proposal and read-only reconciliation policies plus receipt settlement rules; authoritative fee schedules, student ledger, payment provider integration, refunds, ledger posting, financial approval and complete reporting remain open.

Communications includes tenant-scoped notification inbox/read-state and template foundations. Announcement publication, audience validation, scheduler, external email/SMS/push delivery, delivery receipts, retries, preferences and end-to-end audit are incomplete.

Analytics includes governed metric definitions, bounded cohort/dimension policy and export-response validation foundations. Authenticated query execution, lineage, data freshness, scheduled export workers, file storage/download authorization and complete MAD dashboards remain open.

### 3.7 MAC and MAD

MAC foundations include privileged platform administration, security policy/configuration, integration governance, environment inventory, Vercel sync intent and demo-data controls. Complete authenticated control-plane APIs, durable configuration registry, approval segregation, secret-provider integration, real Vercel sync/drift/rollback and deployment verification remain outstanding. Demo data must remain synthetic, isolated, reversible and disabled by default; production seeding is prohibited.

MAD foundations include tenant activity/onboarding, health/SLI/SLO and resource/financial metric policies. Authenticated telemetry ingestion, durable trends, governed thresholds, alert lifecycle, resource/financial data sources, dashboards/drill-downs and operations acceptance remain outstanding.

### 3.8 Offline, device and operations

PWA shell/installability, IndexedDB cache/queue foundations and deterministic conflict policies exist or are active in delivery branches. Full tenant/subject-partitioned offline data lifecycle, authenticated replay, idempotency, device registration/trust, device SDK/local bridge, conflict-resolution UX, sync recovery and telemetry remain open. Last-write-wins must not be used for grades, transcripts, financial ledgers or identity data.

CI and security workflows include frozen-lockfile installation, frontend typecheck/build/tests, API tests/container build, CodeQL, dependency review and governance. A green check is scoped to the exact commit and covered jobs; it is not universal module or production acceptance. Live branch protection/rulesets must be inspected and enforced rather than assumed.

## 4. Global research and architecture implications

### 4.1 Learning and higher-education interoperability

- **1EdTech Edu-API:** canonical exchange of higher-education organizations, courses, enrollments and outcomes between SIS/LMS/campus systems.
- **LTI 1.3 / LTI Advantage:** secure tool launch and delegated learning-tool services, including assignment/grade exchange.
- **QTI:** portable assessment items, tests and results.
- **Caliper Analytics:** interoperable learning activity events for analytics.
- **CASE:** competency and academic-standard framework exchange.
- **Common Cartridge:** portable course/content packaging.
- **Open Badges and Comprehensive Learner Record (CLR):** portable, verifiable achievement and learner records.
- **OneRoster:** relevant to K–12 roster/gradebook exchange, not a substitute for higher-education Edu-API.

**ULMS action:** build versioned provider adapters around stable internal domain contracts; preserve source/provenance, tenant scope, consent/legal basis, signatures, idempotency and replay protection. Prioritize Edu-API, LTI 1.3 Advantage, QTI and Caliper, then CLR/Open Badges and CASE. Keep standards mappings out of core domain logic and do not claim conformance without formal testing/certification.

Primary reference: https://standards.1edtech.org/  
LTI overview: https://www.1edtech.org/standards/lti

### 4.2 European student mobility and credentials

Erasmus Without Paper (EWP) connects participating higher-education mobility systems for secure student and document exchange. The institutional workflow includes agreements, nominations, learning agreements, changes, arrival/departure confirmations and transcript exchange. European Student Card infrastructure and European digital credential work are relevant to student identity, mobility and portable records.

**ULMS action:** model inbound/outbound mobility, partner institutions, agreements, nominations, learning agreements, course recognition and transcript exchange as governed domain workflows. Implement EWP/ESC and European credential integrations as separate provider adapters, with institution-owned records and audit/provenance.

References:
- https://erasmus-plus.ec.europa.eu/nl/european-student-card-initiative/ewp
- https://erasmus-plus.ec.europa.eu/nl/european-student-card-initiative/ewp/how-it-works

### 4.3 Privacy, data governance and AI

GDPR principles require lawfulness, fairness/transparency, purpose limitation, data minimisation, accuracy, storage limitation, integrity/confidentiality and accountability. ULMS should operationalise these with data inventories, purpose/legal-basis records, retention schedules, data-subject workflows, processor/subprocessor records, access controls, export/deletion workflows and incident response.

The EU AI Act Annex III identifies certain education uses as high-risk, including AI used for admission/access decisions, evaluation of learning outcomes, determining educational level and certain student monitoring/proctoring uses. Classification depends on intended purpose and the applicable legal provisions; not every educational AI feature is automatically high-risk.

**ULMS action:** AI-assisted admissions, grading, progression and proctoring require use-case classification, documented human oversight, traceability, contestability, bias evaluation, institution-level controls and legal review before deployment. Keep AI advisory unless explicit governance and lawful decision-making processes permit otherwise.

References:
- https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en
- https://ai-act-service-desk.ec.europa.eu/en/education-and-vocational-training
- https://ai-act-service-desk.ec.europa.eu/en/ai-act/annex-3

### 4.4 Accessibility and educational quality

WCAG 2.2 is the W3C Recommendation to use as the web accessibility target. Automated scans alone are insufficient: ULMS needs keyboard-only operation, screen-reader tests, focus visibility/order, zoom/reflow, contrast, target-size and mobile interaction checks across core workflows. ISO 21001:2025 is the current educational-organization management-system edition and can inform institutional quality, stakeholder and continual-improvement processes; product features do not confer certification.

References:
- https://www.w3.org/TR/WCAG22/
- https://www.iso.org/standard/21001

### 4.5 Mature LMS and extensibility benchmarks

Open edX documents extension points and advocates keeping core platform capabilities stable while extensions integrate at explicit boundaries. Its platform documentation describes multiple services and React micro-frontends. Canvas provides broad REST API documentation and an OpenAPI 3.0 generation path.

**ULMS action:** preserve the approved ULMS shell and design system while making domain workspaces independently extensible through stable APIs, versioned event schemas, capability discovery, plugin contracts, tenant-scoped credentials, sandboxing, audit, quotas and compatibility policy. Benchmark end-to-end workflows, API breadth, accessibility, portability, extensibility and operator experience—not superficial screen counts.

References:
- https://docs.openedx.org/projects/edx-platform/en/latest/concepts/extension_points.html
- https://docs.openedx.org/en/latest/developers/concepts/platform_overview.html
- https://canvas.instructure.com/doc/api/

### 4.6 MongoDB platform engineering

MongoDB supports multi-document ACID transactions on replica sets and sharded clusters. ULMS should use transactions only where cross-document invariants require them, keep transactions short, apply explicit read/write concerns, use tenant-scoped unique indexes, enforce schema validation, and couple domain mutations with transactional outbox events. Idempotent consumers, bounded retries and dead-letter/replay operations are required for reliable asynchronous delivery.

Reference: https://www.mongodb.com/docs/manual/core/transactions/

## 5. Whole-ecosystem delivery priorities

These workstreams proceed in parallel, with shared dependencies sequenced explicitly.

1. **Repository and catalogue integrity:** reconcile the 91 module IDs, counts, dependencies, acceptance documents and both repository mirrors; resolve duplicate/stale PR branches and preserve all unique original-repository assets.
2. **Whole-project frontend:** continue all domain and role workspaces, connect every viable UI to real APIs, replace local-only/policy-only interactions with persisted authenticated workflows, improve responsive behavior and accessibility, and preserve the approved design.
3. **Identity/security:** finish production IdP provisioning, refresh/session lifecycle, MFA enrollment/recovery, permission seeding/coverage, privileged grants, audit writer and secrets integration.
4. **Academic verticals:** complete calendar/term policy integration, timetable dependencies, course/offering/roster, admissions/enrolment, attendance and progression.
5. **Learning and records:** operationalise content, assignments, activities, Gradebook, grade entry, moderation, immutable result publication, academic records and official transcripts.
6. **People and library:** staff/faculty lifecycle, responsibilities, availability, credentials/documents, library circulation, digital entitlements and resource lifecycle.
7. **Finance:** fee structures, billing/ledger, payment providers, receipts, reconciliation, scholarships/waivers, refunds and controlled posting.
8. **Communications:** announcements, audience resolution, templates, channel adapters, scheduling, retries, receipts, preferences and notification history.
9. **MAC/MAD:** platform tenant/configuration/policy/approval/environment/deployment controls; telemetry, SLOs, resources, finance, alerts, onboarding and operator drill-downs.
10. **Integrations/developer ecosystem:** Edu-API, LTI, QTI, Caliper, EWP/ESC, webhooks, provider registry, API publication, SDKs, sandbox and extension lifecycle.
11. **Offline/device:** tenant-partitioned IndexedDB, durable queue, replay, conflict resolution, device registration/trust, SDK/local bridge and recovery UX.
12. **Operations/reliability:** production topology, observability, SLOs, backup/restore, DR, RPO/RTO, secrets, deployment/rollback, load/security testing and incident playbooks.

## 6. Cross-cutting acceptance gates

Every module must demonstrate:
- authenticated actor and trusted tenant context; no caller-controlled tenant ownership;
- RBAC/ABAC enforcement at API and UI boundaries, fail-closed behavior and least privilege;
- schema validation, migrations, indexes, optimistic concurrency and transaction boundaries where needed;
- audit evidence and transactional outbox for governed mutations;
- idempotency, retry/replay and failure/compensation behavior for async/external operations;
- unit, API, tenant-negative, replica-set, browser E2E and accessibility tests appropriate to risk;
- module documentation, runbooks, observability and support ownership;
- exact-head CI/security checks and explicit remaining limitations.

High-risk academic/financial mutations require human review and immutable history. Offline replay must not silently overwrite authoritative grades, transcripts, finance or identity records.

## 7. Two-repository reconciliation rules

- Preserve developulms/ulms as the current broader 91-module development baseline and helloinnovators4/ulms as a companion repository with distinct legacy architecture and acceptance history.
- Reconcile file-by-file and subsystem-by-subsystem; do not assume matching paths imply matching behavior.
- Maintain a disposition register for identical, primary-only, companion-only, divergent, superseded and unresolved assets.
- Preserve both test suites, migrations, security controls, CI configuration, docs and architecture-specific behavior.
- Do not copy root package manifests or lockfiles across incompatible Node/pnpm/workspace baselines.
- Resolve docs/ versus DOCS/ case differences intentionally.
- Mirror canonical module IDs and relevant decisions, but record per-repository commits, PRs and CI evidence separately.
- Never delete a unique source artifact without explicit reviewed disposition.

## 8. Immediate queue and current status integrity

- Mainline module counts are 84/7 after PR #964; this proposal branch moves LRN-001 into In progress and proposes 85/6. Keep these two figures explicitly separate until merge.
- Treat older dated audit documents and phase snapshots as historical, not current status authorities.
- PR #940 superseded PR #939 and merged the selected COM-001, LIB-002, LRN-004, LRN-006 and REC-001–003/FIN-001 increments; PR #936/#937 are superseded and must not be merged independently.
- PR #955/#958/#961/#963/#964 are merged; PR #965 (MAC-003) remains an open unverified proposal. No module is accepted by catalogue status change alone.
- Continue the existing in-progress modules while beginning planned modules with explicit dependencies and acceptance boundaries. Do not mark a module complete because its status changes from Planned to In progress.

## 9. Sources and repository evidence

Repository evidence:
- Canonical catalogue: https://github.com/developulms/ulms/blob/main/docs/modules/catalog.md
- Current README: https://github.com/developulms/ulms/blob/main/README.md
- Roadmap: https://github.com/developulms/ulms/blob/main/docs/roadmap/README.md
- Consolidated PR #939: https://github.com/developulms/ulms/pull/939
- Superseded drafts: PR #936 and PR #937 (closed after confirming all changed paths were included in PR #939).
- Companion repository: https://github.com/helloinnovators4/ulms

This audit is a dated snapshot. Recompute the catalogue from row-level source data and refresh repository heads, PR states, workflow results and parity evidence before future status claims.


## PR overlap review — 2026-12-22 follow-up

A changed-file comparison confirmed PR #936 and PR #937 overlapped on eight COM-001/catalogue/research paths but contained different policy/test implementations. The reconciliation copied every changed path from both PRs into PR #939, selected the broader COM-001 policy implementation from PR #936, and added persisted approval evidence validation plus immutable snapshot regression tests. All 15 PR #936 paths and all 8 PR #937 paths are present in PR #939's 22-file change set. The earlier draft PRs were closed as superseded; no unique changed file path was omitted.

## Parallel-module batch reconciliation — 2026-12-22

The historical branch proposed for PR #939 carried the eight module increments previously developed in PR #936: COM-001 announcement publication policy, LIB-002 digital library resources, LRN-004 assignments/submissions, LRN-006 learning Gradebook, REC-001 grade entry, REC-002 grade review/approval and REC-003 results publication. The canonical row-level split on that branch is 73 In progress / 18 Planned; the current main branch remains 66/25 until PR #939 is merged.

The COM-001 policy received additional hardening in the reconciled branch: persisted approval records are revalidated for identifier, canonical timestamp and creator/approver separation, and approval evidence is copied into an immutable snapshot. Regression tests were added for missing/malformed/self-approved evidence and mutation through shared references. These tests are pending exact-head CI; no test pass is claimed until the workflow reports success.



## 10. Consolidated delivery branch status

PR #939 (feat/parallel-modules-reconciled-20261222) is a main-based integration branch, not mainline. It carries the seven module increments and updates the row-level catalogue to 73 In progress / 18 Planned. The branch also corrects the frontend catalogue status test that had failed against the earlier 66/25 baseline. Exact-head CI is required before merge. The canonical main status remains 66/25 until merge.

The branch's eight modules remain partial. Their status must not be interpreted as whole-module acceptance. The 18 Planned modules remain in scope and are enumerated in docs/modules/PLANNED-MODULE-EXECUTION-BACKLOG-2026-12-22.md.


## 11. Standards and platform research refresh — 2026-12-22

This refresh is based on current primary-source specification and vendor documentation. Standards availability does not imply ULMS conformance or certification.

| Domain | Current primary-source finding | ULMS engineering consequence |
|---|---|---|
| Higher-education data exchange | 1EdTech Edu-API addresses exchange of organizations, courses, enrollments and outcomes between higher-education transactional systems. | Treat Edu-API as the priority higher-ed SIS/LMS exchange contract; version mappings and validate conformance independently. |
| External learning tools | LTI 1.3 uses the 1EdTech security framework; LTI Advantage adds Assignment and Grade Services, Names and Role Provisioning, and Deep Linking. | Use OIDC/OAuth2/JWT launch validation, scoped service access, signed claims, replay prevention and institution-controlled tool registration. |
| Assessment portability | QTI 3.0.1 is the published 1EdTech final release described in the current implementation guide. | Keep assessment item/test interchange separate from runtime assessment delivery; implement import/export validation and accessible item rendering. |
| Analytics interoperability | 1EdTech lists Caliper Analytics as an activity-data exchange standard. | Use governed event schemas and data minimization; do not make analytics events the source of truth for grades or attendance. |
| Credentials | 1EdTech lists CLR and Open Badges; Open Badges are based on W3C Verifiable Credentials. | Preserve issuer, subject, evidence, status/revocation and verification provenance; do not equate a badge with an official transcript. |
| Multi-tenancy | MongoDB Atlas documents shared collections with tenantId for large homogeneous tenant populations and separate databases for smaller populations with varied isolation requirements. | Select isolation tier by threat model, contractual needs, tenant scale and data residency; application-level tenant scoping must be enforced at every data access boundary. |
| Transactions | MongoDB supports multi-document ACID transactions on replica sets and sharded clusters; transactions are justified when invariants span documents. | Use short transactions for ledger/outbox or approval state changes; avoid transaction use as a substitute for sound document modeling. |
| European AI regulation | EU AI Act Annex III includes certain systems for admissions/access, learning outcome evaluation, educational level assessment and student prohibited-behaviour monitoring in education as high-risk use cases. | Classify each AI feature by intended purpose and applicable exemptions/timing; require human oversight, traceability, contestability and risk management where applicable. |

Primary sources:
- 1EdTech standards catalogue: https://standards.1edtech.org/
- Edu-API overview: https://www.1edtech.org/standards/edu-api
- LTI 1.3 and Advantage: https://www.1edtech.org/standards/lti
- QTI 3.0.1 implementation guide: https://www.imsglobal.org/spec/qti/v3p0/impl/
- EU AI Act Annex III: https://ai-act-service-desk.ec.europa.eu/en/ai-act/annex-3
- MongoDB multi-tenant architecture: https://www.mongodb.com/docs/atlas/build-multi-tenant-arch/
- MongoDB transactions: https://www.mongodb.com/docs/manual/core/transactions/

## 12. Exact-head verification correction

The consolidated PR #939 first failed its API test suite in COM-001 test 293 because the test supplied expectedVersion 0, which the transition input validator correctly rejects as an invalid version. The test was corrected to supply a positive but stale expectedVersion (2 against the current version 1), so it exercises the optimistic-concurrency conflict path rather than malformed-input validation. No production policy behavior was relaxed for this test. The next exact-head run must pass the full workflow before merge.



## 11. FIN-001 parallel implementation increment

On the consolidated PR #939 branch, FIN-001 Fee structure and pricing rules has moved from Planned to In progress because a real policy implementation and focused test suite were added:

- `services/api/src/finance/fee-schedule-policy.ts`
- `services/api/test/fee-schedule-policy.test.cjs`
- `docs/modules/FIN-001-fee-structure-and-pricing-rules.md`

The policy validates tenant/program/cohort/term identifiers, uppercase ISO 4217-shaped currency codes, real inclusive effective dates, unique bounded fee lines, integer minor-unit amounts, overflow-safe totals, due offsets, immutable normalized records, independent publication and optimistic versioned retirement.

The module remains partial. It still needs tenant-scoped reference resolution, MongoDB persistence/validators/indexes/migrations, overlap concurrency protection, authenticated RBAC/ABAC APIs, transactional audit/outbox, Finance workspace, FIN-002 billing integration, replica-set HTTP tests and browser/accessibility acceptance. No fee invoice, student ledger, payment or refund workflow is claimed as implemented by this policy increment.

The proposed branch catalogue is now **91 total; 74 In progress; 17 Planned; 0 fully implemented and accepted; 0 verified complete**. Mainline remains **66 In progress / 25 Planned** until PR #939 is merged.


### Additional primary-source research update

| Area | Verified source finding | Engineering decision |
|---|---|---|
| OAuth security | IETF RFC 9700 (January 2025) is the current OAuth 2.0 Security Best Current Practice; public clients MUST use PKCE and S256 is the recommended non-exposing method. | Continue OIDC Authorization Code + PKCE; verify S256, one-time transaction binding, issuer mix-up protections, redirect URI validation, refresh-token rotation and replay handling. |
| European mobility | European Commission Erasmus+ EWP guidance confirms institutions keep their existing mobility management system and connect it to the EWP network; workflows cover nomination, learning agreements, changes, arrival/departure and transcript exchange. | Integrate EWP as a mobility adapter with institution-controlled workflows and auditable partner exchange; do not make EWP the source of ULMS academic records. |
| GDPR | European Commission guidance describes seven GDPR principles, including purpose limitation, minimisation, storage limitation and accountability. | Implement purpose/legal-basis metadata, retention and deletion workflows, data inventory, processor controls, access logging and data-subject request handling as platform services. |
| Accessibility | WCAG 2.2 is a W3C Recommendation published 12 December 2024 and applies across device classes. | Use WCAG 2.2 AA as the engineering target with automated checks plus keyboard, screen-reader, zoom/reflow and mobile testing; no conformance claim without evaluation. |
| EU AI Act | European Commission AI Act guidance records staged applicability; core obligations and enforcement milestones apply from 2 August 2026, while certain Annex III high-risk rules have later application dates, including 2 December 2027 after the 2025 political agreement. | Classify each education AI use case by intended purpose and actual applicable date; maintain AI inventory, human oversight, traceability and contestability. Obtain legal review for high-risk deployments. |
| MongoDB reliability | MongoDB documents multi-document ACID transactions and confirms transactions require replica-set or sharded deployment; change streams are available on replica sets and sharded clusters. | Retain MongoDB-native design, use short transactions for cross-document invariants/outbox, and build replayable change/event consumers with idempotency and recovery. |

Additional primary sources:
- IETF RFC 9700 — OAuth 2.0 Security BCP: https://www.rfc-editor.org/rfc/rfc9700.html
- Erasmus Without Paper — how it works: https://erasmus-plus.ec.europa.eu/nl/european-student-card-initiative/ewp/how-it-works
- European Commission — GDPR principles: https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en
- W3C — WCAG 2.2 Recommendation: https://www.w3.org/TR/2024/REC-WCAG22-20241212/
- European Commission — AI Act implementation timeline: https://ai-act-service-desk.ec.europa.eu/en/ai-act/timeline/timeline-implementation-eu-ai-act
- MongoDB — transaction production considerations: https://www.mongodb.com/docs/manual/core/transactions-production-consideration/
- MongoDB — change streams: https://www.mongodb.com/docs/manual/changestreams/

### Current consolidated delivery status

PRs #940, #945, #948, #949, #950, #951, #952, #953, #955, #958, #961, #963 and #964 are merged. Current mainline is 85 In progress / 6 Planned, with 0 fully accepted or verified modules. The canonical catalogue and its mirror are byte-identical on this primary branch. FIN-002, REC-005, PPL-005, FIN-003, OFF-003, LIB-003, MAC-001, LIB-004 and the FIN-002/PPL-004 hardening increments remain partial policy or workflow slices, not complete end-to-end modules.


## 12.22 late checkpoint — FIN-002 and refreshed global research

### Mainline and active delivery

- PR #940 is merged to `main` at `745f3ece5420e552f8f616846118c844a119060c`.
- Its merge commit's push workflows passed: ULMS continuous integration, CodeQL, dependency review, API container image and repository governance.
- Mainline catalogue after PR #940: 74 In progress / 17 Planned.
- FIN-002 is on mainline through PR #945: append-only student-account ledger validation, minor-unit debit/credit arithmetic, duplicate/idempotency checks, immutable entries and one-time compensating reversals. PPL-004 is on mainline through PR #948: deterministic staff assignment policy with availability containment, unavailable-window exclusion and active-assignment conflict checks. Both remain partial; tenant persistence, concurrency guarantees, audit/outbox, APIs and browser/replica-set acceptance remain outstanding.
- FIN-002 is policy-only. No MongoDB persistence, unique index concurrency, trusted tenant binding, API, audit/outbox, Finance UI, payment settlement or replica-set acceptance is claimed.
- Whole-module acceptance remains 0. No module is promoted solely because a policy helper or isolated test exists.

### Updated global research and design implications

The external research is an implementation reference set, not a claim of standards certification or legal compliance.

| Domain | Current authoritative reference | ULMS implementation direction |
|---|---|---|
| Higher-education system interoperability | 1EdTech Edu-API v1.0: https://standards.1edtech.org/edu-api/ | Define canonical university organization, course, enrollment and outcome exchange contracts; adapter/version boundary and conformance tests. |
| Learning tool integrations | 1EdTech LTI 1.3 Advantage: https://standards.1edtech.org/lti/guides/implementation_guide/implementation-guide | OIDC/JWT-secured tool launch, scoped services, assignment/grade exchange, explicit registration and tenant-bound trust. |
| Learning content and assessment portability | 1EdTech QTI 3.0: https://www.imsglobal.org/spec/qti/v3p0/impl/ ; CASE and Open Badges: https://www.1edtech.org/specifications | Separate assessment item interchange, competency frameworks and verifiable credentials from internal source-of-truth records. |
| European academic mobility | Erasmus Without Paper: https://erasmus-plus.ec.europa.eu/nl/european-student-card-initiative/ewp/how-it-works | Mobility workflow and institutional exchange adapters; preserve institution authority and consent/legal basis. |
| Authentication and federation | IETF OAuth 2.0 Security BCP RFC 9700: https://www.rfc-editor.org/rfc/rfc9700.html | Authorization Code + PKCE, strict redirect/token validation, least-privilege scopes, modern threat mitigations and session lifecycle controls. |
| Cybersecurity governance | NIST CSF 2.0: https://www.nist.gov/publications/nist-cybersecurity-framework-csf-20 | Govern, identify, protect, detect, respond and recover controls mapped to platform risks and operational evidence. |
| Accessibility | W3C WCAG 2.2 Recommendation: https://www.w3.org/TR/2023/REC-WCAG22-20231005/ | Target WCAG 2.2 AA across responsive workspaces, keyboard/screen-reader behavior, focus, forms, contrast, zoom and mobile. No conformance claim without evaluation. |
| Privacy and data protection | GDPR principles: https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en | Purpose limitation, data minimisation, accuracy, retention, access controls, processor governance and data-subject workflows. |
| EU AI regulation | Current Commission AI Act implementation timeline: https://ai-act-service-desk.ec.europa.eu/en/ai-act/timeline/timeline-implementation-eu-ai-act | Inventory each AI use case, classify by intended purpose and applicable date, preserve human oversight, traceability, transparency and contestability. Re-check amendments and dates before deployment. |
| Money and currencies | SIX ISO 4217 maintenance agency: https://www.six-group.com/en/products-services/financial-information/market-reference-data/data-standards.html | Validate currency membership against versioned PLT-006 registry; three-letter shape checks are insufficient. Persist monetary values as integer minor units. |
| MongoDB transactional data | Transactions and production considerations: https://www.mongodb.com/docs/manual/core/transactions/ ; https://www.mongodb.com/docs/manual/core/transactions-production-consideration/ | Use replica-set transactions only where cross-document atomicity is needed; keep transactions bounded and make write concern/retry behavior explicit. |
| MongoDB event propagation | Change streams: https://www.mongodb.com/docs/manual/changestreams/ | Use durable resume-token handling, idempotent consumers, replay/recovery and tenant-safe event routing; change streams are not a replacement for a transactional outbox. |
| API contracts | OpenAPI 3.1: https://spec.openapis.org/oas/v3.1.0.html | Generate and validate REST contracts, client SDKs and conformance tests from versioned schemas. |
| Observability | OpenTelemetry semantic conventions: https://opentelemetry.io/docs/specs/semconv/ | Standardize traces, metrics and logs across API, worker, event, database and infrastructure boundaries for MAD operational visibility. |

### Ecosystem-wide engineering priorities

1. Preserve the 91 module IDs and all dependency edges. Do not equate catalogue status with completion.
2. Finish whole-project frontend coverage: each module must map to a real workspace route, responsive cards/tabs, role-aware states, API contracts and explicit backend readiness.
3. Close the common platform path: trusted tenant context → identity/authorization → domain service → MongoDB transaction → audit/outbox → worker/event → MAD observability.
4. Implement FIN-001 fee resolution before FIN-002 charge posting is wired to it; FIN-002 must integrate with verified FIN-003 settlement and FIN-005 award evidence without trusting client assertions.
5. Keep MAC configuration, secret references, feature flags, integrations and Vercel synchronization governed through platform control-plane APIs; never expose secrets in frontend bundles.
6. Treat offline storage and sync as conflict-aware workflows with explicit data-classification and privacy boundaries; do not cache sensitive academic records indiscriminately.
7. Require exact-head CI, CodeQL, dependency review, replica-set integration tests, browser/accessibility evidence and documentation sync before calling any module accepted.

### Companion repository reconciliation

The original `helloinnovators4/ulms` repository remains a separate parity target. A documentation parity snapshot was merged in companion PR #333 at `a7822a1e5bc67522e5980ec63a78bdff28fd4bb0`. It records the companion's local 75/16 catalogue versus the primary's post-PR #958 82/9 state at that time. This is not a full file-level or runtime parity claim. The companion retains its own architecture, phase history and acceptance evidence; preserve it and continue stable-ID reconciliation.



## Additional parallel module increment — PPL-004

PPL-004 Staff assignments and availability now has a pure policy foundation in `services/api/src/people/staff-assignment-policy.ts` with focused regression tests. It enforces tenant/staff/role/actor identifiers, canonical UTC intervals, full availability-window containment, unavailable-window exclusion and non-overlap against active scheduled assignments using half-open interval semantics. The module remains partial: trusted reference resolution, durable availability and assignment storage, concurrency-safe conflict serialization, authenticated APIs, transactional audit/outbox, timetable/leave integration, staff workspace and replica-set/browser acceptance remain outstanding.

PR #948 has merged, so **76 In progress / 15 Planned** is now the mainline catalogue status. PPL-004 remains partial and unaccepted. Whole-module acceptance remains zero.


## Additional parallel module increment — REC-005 Academic transcript management

**Branch:** `feat/rec-005-transcript-snapshot-mainline-20261222`  
**Proposed delivery status:** 77 In progress / 14 Planned. Mainline remains 76/15 until this increment is merged.

The branch adds `services/api/src/records/transcript-snapshot.mjs`, its declaration file and focused regression tests. The policy builds deterministic immutable transcript snapshots from finalized result records using a trusted tenant identifier supplied separately from client input. It validates strict object shapes, identifiers, course-offering/attempt uniqueness, bounded credit precision and explicit-timezone timestamps. It sorts records deterministically, calculates a canonical SHA-256 integrity digest and verifies it using constant-time digest comparison. The digest is an integrity checksum, not a digital signature or proof of issuer identity.

**Important verification correction:** the earlier draft implementation contained malformed escaped newline and regular-expression sequences in its timestamp validator. The new branch normalizes those source sequences and changes the API test script to include `*.test.mjs` suites, because the previous API test script only selected CommonJS tests. This prevents the transcript suite from being silently omitted by CI.

**Still outstanding:** trusted tenant-scoped result retrieval, authorization for student/registrar/issuer, immutable MongoDB revision persistence, transactional audit/outbox, official issuer signing and verification, revocation/reissue, accessible official document rendering, student/registrar workspaces, retention controls, replica-set concurrency and cross-tenant acceptance. REC-005 remains partial and unaccepted.

The branch synchronizes the canonical catalogue and mirror, frontend module data/integrity tests, route traceability, module register, roadmap workstream totals and the planned-module backlog. The backlog is regenerated from the actual 14 Planned rows rather than retaining stale FIN-002, PPL-004 or REC-005 entries.


## Global standards research refresh — 22 December 2026

This refresh uses current primary sources and distinguishes standards availability from ULMS implementation or certification.

| Research area | Current reference / finding | ULMS consequence |
|---|---|---|
| Higher-education data exchange | 1EdTech's standards portal identifies Edu-API for higher-education enterprise data, including organizations, courses, enrollments and outcomes. https://standards.1edtech.org/ ; https://www.1edtech.org/standards/edu-api | Model cross-system exchange contracts separately from internal domain persistence; preserve tenant/institution authority, versioning and privacy scope. |
| External learning tools | LTI 1.3 and LTI Advantage provide secure tool launch and services including Assignment and Grade Services, Names and Role Provisioning, and Deep Linking. https://www.1edtech.org/standards/lti ; https://standards.1edtech.org/lti/guides/implementation_guide/implementation-guide | Use OIDC/JWT/OAuth-based trust, registered tool identities, audience validation, tenant-scoped claims and service-specific scopes. LTI support or certification must be evidenced separately. |
| Assessment portability | QTI 3.0 supports exchange of assessment items/tests and results; its implementation guide includes accessible delivery considerations. https://www.1edtech.org/standards/qti ; https://www.imsglobal.org/spec/qti/v3p0/impl | Separate assessment authoring, delivery, response capture, scoring and result release; retain item version and scoring provenance. |
| Learning analytics | Caliper provides common vocabulary and metric profiles for activity events across learning resources. https://www.1edtech.org/standards/caliper | Map domain events to stable Caliper profiles where useful; do not make analytics events the source of truth for grades or attendance. |
| Competencies and credentials | 1EdTech portal covers CASE competency frameworks, Comprehensive Learner Record and Open Badges. Open Badges 3.0 is a final public release issued 29 June 2026. https://standards.1edtech.org/ ; https://www.imsglobal.org/spec/ob/v3p0 | Keep competency framework IDs and credential evidence portable; validate issuer trust and signature separately from local record integrity. |
| Browser-based authentication | IETF RFC 9700 is OAuth 2.0 Security BCP (January 2025). RFC 10017, OAuth 2.0 for Browser-Based Applications, was published August 2026 as BCP 212. https://www.rfc-editor.org/rfc/rfc9700.html ; https://www.rfc-editor.org/rfc/rfc10017.html | Refresh browser OIDC/session architecture against both BCPs, especially token exposure, refresh handling, redirect validation, PKCE, sender constraints and backend-for-frontend trade-offs. |
| Cybersecurity risk management | NIST CSF 2.0 provides a risk-outcome taxonomy for governance, identification, protection, detection, response and recovery. https://www.nist.gov/publications/nist-cybersecurity-framework-csf-20 | Maintain a control-to-risk-to-evidence register for platform, tenants, vendors, privileged access and incident response. |
| Accessibility | WCAG 2.2 is a W3C Recommendation; it addresses web content on desktop, tablet and mobile devices. https://www.w3.org/TR/WCAG22/ | Treat WCAG 2.2 AA as the product target, but only claim conformance after automated and manual evaluation across all workspaces. |
| EU data protection | European Commission GDPR principles include lawfulness/fairness/transparency, purpose limitation, data minimisation and storage limitation. https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en | Add purpose and retention metadata, data-subject workflows, privacy review and tenant-level processor/controller boundaries to domain data lifecycle design. |
| EU AI Act | The Commission AI Act Service Desk timeline reflects Digital Omnibus amendments: transparency rules and applicable enforcement began 2 August 2026; new prohibitions and a transitional deadline are listed for 2 December 2026; Annex III high-risk obligations are scheduled for 2 December 2027 and Annex I product-embedded high-risk obligations for 2 August 2028. https://ai-act-service-desk.ec.europa.eu/en/ai-act/timeline/timeline-implementation-eu-ai-act | Inventory each AI feature by intended purpose and provider/deployer role; record model, dataset, oversight, transparency, logging and human-review evidence. Re-check the current legal timeline before release; this audit is not legal advice. |
| API contracts | The OpenAPI specification portal currently lists 3.2.1 as the latest published line, alongside 3.1.2. https://spec.openapis.org/oas/ | Review tooling compatibility before choosing a document version; pin a supported version, validate schemas and generate conformance-tested clients. |
| MongoDB transactional persistence | MongoDB documents multi-document ACID transactions and states that standalone deployments do not support transactions; replica sets do. https://www.mongodb.com/docs/manual/core/transactions/ ; https://www.mongodb.com/docs/manual/core/transactions-production-consideration/ | Keep production and acceptance tests on replica sets; make transaction scope bounded, retry-aware and explicit about read/write concern. |
| MongoDB change streams | Change streams are available on replica sets and sharded clusters and provide a database change notification API. https://www.mongodb.com/docs/manual/changestreams/ | Use durable resume-token storage and idempotent consumers. A change stream does not replace a transactional outbox for atomically publishing domain intent. |
| Observability | OpenTelemetry semantic conventions 1.46.0 define shared names/attributes for spans, metrics and events across HTTP, databases, messaging and other systems. https://opentelemetry.io/docs/specs/semconv/ | Standardize cross-service correlation and operational telemetry so MAD can present comparable service/tenant health and reliable alert evidence. |
| Money and currencies | SIX is the ISO 4217 maintenance agency. https://www.six-group.com/en/products-services/financial-information/market-reference-data/data-standards.html | Currency validation must use a versioned ISO registry, not merely a three-letter regex; persist amounts in integer minor units with currency-specific scale. |

### Updated architecture decisions from the research

1. **Identity:** add RFC 10017 browser-app guidance to the existing OIDC/PKCE security review; browser token handling must be designed explicitly rather than assumed safe because PKCE is enabled.
2. **Interoperability:** use Edu-API for higher-ed enterprise data, LTI for learning tools, QTI for assessment exchange, Caliper for learning events, CASE for competencies and Open Badges/CLR for portable credentials. These are complementary, not competing schemas.
3. **Privacy and AI:** map GDPR purpose/retention obligations and AI Act role/risk obligations to MAC-governed feature configuration and audit evidence.
4. **API evolution:** review OpenAPI 3.2.1 support in the generator/validator chain before adopting it; do not upgrade only the spec header without validating all tooling.
5. **MongoDB reliability:** enforce replica-set integration tests for transaction workflows and durable outbox consumers; measure transaction retry/latency and change-stream resume health in MAD.
6. **Accessibility:** make WCAG 2.2 checks part of each module's acceptance, not a single global frontend checkbox.

## REC-005 branch status — 22 December 2026

PR #950 adds the transcript snapshot policy foundation and synchronized 91-module/frontend records. Its proposed 77/14 split is branch-only until exact-head CI and merge. The mainline baseline at this checkpoint remains 76/15. Whole-module accepted and verified count remains zero.


## PPL-005 mainline delivery branch — 22 December 2026

PR #950 merged REC-005 at `fc5c97a8335a8539a3a38316b6d408b0adf3ac90`, making 77 In progress / 14 Planned the mainline baseline. The new `feat/ppl-005-document-governance-mainline-20261222` branch adds PPL-005 and proposes 78/13.

The metadata policy and acceptance boundaries are described in `docs/modules/PPL-005-people-documents-and-credentials.md` and `docs/architecture/ppl-005-document-metadata-lifecycle.md`. This remains a partial policy increment; no object storage, scanner, authenticated access, durable retention enforcement, credential signature/issuer verification, workspace or replica-set/browser acceptance is claimed.


## FIN-003 payment processing — parallel planned-module increment

**Branch:** `feat/fin-003-payment-events-20261222`.  
**Merged in PR #952** at `78d089429e028764f051a5e2fc062025288697e3`; mainline now records 79 In progress / 12 Planned.

The branch adds `services/api/src/finance/payment-event-policy.ts` and focused tests. It creates trusted-tenant pending payment intents, binds provider payment references once, and applies provider events only with separate verification evidence supplied by a trusted provider adapter. It checks provider/merchant/event/payment reference alignment, exact amount and currency, canonical event timestamps, duplicate provider event IDs and monotonic state transitions. Browser/client success claims are rejected; event history is append-only and immutable.

This policy does not itself call providers or perform cryptography. Provider-specific API clients, webhook signature verification/key rotation, durable unique indexes and idempotency, transactional FIN-002 ledger/audit/outbox posting, reconciliation, receipts, refunds/disputes, student/Finance workspaces and replica-set/browser acceptance remain outstanding. A trusted adapter's `verified` evidence must never be accepted from an unauthenticated public client.


## OFF-003 durable offline synchronization — 22 December 2026

**Branch:** `feat/off-003-offline-sync-mainline-20261222`.  
**Merged in PR #953** at `10cb1bb9847c45ebab0583322443ec57c6d61212`; mainline now records 80 In progress / 11 Planned.

The branch adds a pure tenant/device-bound offline mutation-envelope policy and focused tests. Only public course content, internal preferences and draft workspaces are eligible; classification is derived by policy rather than supplied by the client. The policy bounds payload size and expiry, validates schema/version/sequence/digest/idempotency metadata, and records accepted/conflict/rejected sync outcomes bound to the exact operation. Conflicts are explicit and never silently resolved by last-write-wins.

IndexedDB persistence, encrypted local storage/device keys, Service Worker/background sync, durable server inbox/outbox, server-side payload canonicalization/digest recomputation, conflict UI, SDK integration and real-browser/replica-set acceptance remain outstanding. Sensitive official grades, attendance, transcripts, finance, identity and personnel records are excluded from generic offline storage.


## OFF-003 durable offline synchronization — 22 December 2026

**Branch:** `feat/off-003-offline-sync-mainline-20261222`.  
**Merged in PR #953** at `10cb1bb9847c45ebab0583322443ec57c6d61212`; mainline now records 80 In progress / 11 Planned.

The branch adds a pure tenant/device-bound offline mutation-envelope policy and focused tests. Only public course content, internal preferences and draft workspaces are eligible; classification is derived by policy rather than supplied by the client. The policy bounds payload size and expiry, validates schema/version/sequence/digest/idempotency metadata, and records accepted/conflict/rejected sync outcomes bound to the exact operation. Conflicts are explicit and never silently resolved by last-write-wins.

IndexedDB persistence, encrypted local storage/device keys, Service Worker/background sync, durable server inbox/outbox, server-side payload canonicalization/digest recomputation, conflict UI, SDK integration and real-browser/replica-set acceptance remain outstanding. Sensitive official grades, attendance, transcripts, finance, identity and personnel records are excluded from generic offline storage.


## LIB-003 circulation and loan management — 22 December 2026

**Branch:** `feat/lib-003-circulation-mainline-20261222`, based on current mainline after OFF-003 PR #953.  
**Proposed programme status:** 81 In progress / 10 Planned. Mainline remains 80/11 until this PR merges.

The branch adds a pure tenant-bound checkout/renewal/return/lost-item policy. Checkout requires trusted membership eligibility, copy availability and tenant loan policy; renewals require current eligibility, no pending hold, a fresh optimistic version and bounded due-date extension. Return/lost transitions are attributable, versioned and terminal. The policy does not create fines or post financial entries.

MongoDB loan/copy persistence, one-active-loan concurrency indexes, holds/reservations, overdue/fines and FIN-002 posting, notifications, librarian/student workspaces, transactional audit/outbox, replica-set and browser/accessibility acceptance remain outstanding.


## MAC-001 tenant administration — 22 December 2026

**Branch:** `feat/mac-001-tenant-admin-command-policy-20261222`, based on current mainline after LIB-003 PR #955.  
**Proposed programme status:** 82 In progress / 9 Planned. Mainline remains 81/10 until this branch merges.

The branch adds a pure privileged tenant-command authorization policy. It requires a platform-scoped tenant-management grant, fresh phishing-resistant MFA for both requester and independent approver, exact approval binding to target tenant/action/expected version, a documented reason, idempotency and a ten-minute command lifetime. Provisioning requires expectedVersion zero; existing tenant lifecycle commands require a positive version.

This does not execute tenant lifecycle transitions or implement tenant registry APIs, IAM-005 grant/session lookup, approval workflow persistence/quorum, provisioning saga, MongoDB command/idempotency persistence, transactional audit/outbox, command worker, MAC tenant workspace, infrastructure/secret/Vercel orchestration or replica-set/browser acceptance. The service must re-check tenant version and active grants inside the execution transaction.


## MAC-001 tenant administration console — 22 December 2026

**Merged:** PR #958 at `5c0cfe85c660ad25343b2c78bac1e84df0f0b83a`. **Mainline status:** 82 In progress / 9 Planned.

The merged pure privileged command policy requires platform-scoped tenant-management grant context, fresh phishing-resistant MFA for requester and independent approver, exact target tenant/action/version binding, reason, idempotency and short expiry. It authorizes an immutable command envelope; it does not execute tenant lifecycle transitions or complete MAC-001. IAM-005 grant/session lookup, signed OIDC assurance verification, approval persistence/quorum, tenant registry APIs, provisioning saga, MongoDB command/idempotency persistence, transactional audit/outbox, command worker, MAC workspace, infrastructure/secret/Vercel orchestration and replica-set/browser acceptance remain open.

## FIN-006 current-mainline proposal

PR #961 merged FIN-006 at `4cce20f494a83b86c80e4d9fdb878f36a822e5a1`, bringing mainline to 83 In progress / 8 Planned. This branch proposes LIB-004 at 84 In progress / 7 Planned; mainline remains 83/8 until the new LIB-004 PR is merged and verified. The policy scope remains captured-payment/ledger-bound refund requests, cumulative reservation checks, independent maker-checker review, provider reference binding and verified provider outcomes; durable reservations, transactional ledger/audit/outbox, provider adapters and Finance/MAC workspaces remain outstanding.


## LIB-004 reservations and holds — 22 December 2026

**Branch:** `feat/lib-004-reservations-after-fin006-merge-20261222`.  
**Proposed status:** 84 In progress / 7 Planned. Mainline is 83/8 after PR #961 until LIB-004 merges.

The pure policy creates trusted tenant/member/actor-bound hold requests from eligibility and item holdability evidence, enforces per-member active-hold limits and duplicate/idempotency checks, computes a deterministic FIFO position, assigns an available copy only to the oldest unexpired queued hold, records a pickup window, links fulfilment to the exact LIB-003 loan, and supports versioned cancellation and expiry. It does not provide durable queue sequence, concurrent copy reservation, transactional coordination with LIB-003, APIs, notifications, librarian/member workspaces, audit/outbox or replica-set/browser acceptance.

## Library interoperability research additions

- NISO Circulation Interchange Protocol (NCIP, ANSI/NISO Z39.83-1:2012 v2.02): https://www.niso.org/standards-committees/ncip and https://www.ncip.info/about-ncip.html . Use adapters for circulation, self-service and interlibrary-loan/resource-sharing exchanges; keep ULMS domain records authoritative and map external patron/item/transaction identifiers explicitly.
- NISO Standard Interchange Protocol (SIP): https://www.niso.org/standards-committees/sip . Treat self-service kiosks and RFID readers as device integrations with authenticated, replay-safe command boundaries rather than direct database clients.
- ISO 28560-1:2023: https://www.iso.org/standard/85148.html . Use the standard library RFID data model for item identity, circulation, acquisition, interlibrary loan, inventory, privacy and vendor interoperability.
- ISO 28560-2:2023: https://www.iso.org/standard/85149.html and ISO 28560-3:2024: https://www.iso.org/standard/89939.html . Keep encoding strategy behind device/provider adapters; do not couple the circulation domain to a single tag encoding or hardware vendor.

For ULMS, these standards inform LIB-001 holdings/item identity, LIB-003 checkout/return, LIB-004 holds and resource sharing, and integration/device workstreams. They do not replace tenant isolation, eligibility, authorization, privacy, audit, concurrency controls or module-specific acceptance.


## Regulatory and interoperability source refresh — 22 December 2026

The standards baseline should be checked against the live authoritative publications at each release. The following updates matter to current implementation planning:

- **1EdTech Edu-API v1.0 is Final.** The standards portal also lists the Edu-API Gradebook Service v1.0 as Public Candidate Final. ULMS should use Edu-API for higher-education enterprise exchange contracts, and keep Gradebook interoperability behind a versioned adapter until the service reaches final status. A conformance claim requires the relevant 1EdTech certification process; using a similar schema is not certification. Sources: https://standards.1edtech.org/edu-api/ and https://www.1edtech.org/standards/edu-api.
- **WCAG 2.2 is the current W3C Recommendation target** for responsive web/PWA accessibility. W3C reported WCAG 2.2 approval as ISO/IEC 40500:2025; the recommendation remains the source for success criteria and conformance testing. Sources: https://www.w3.org/TR/2023/REC-WCAG22-20231005/ and https://www.w3.org/press-releases/2025/wcag22-iso-pas/.
- **EU AI Act dates have been amended.** The Commission's current AI Act Service Desk timeline reflects the 2026 Digital Omnibus: transparency rules and applicable enforcement began 2 August 2026; the amended Article 5 prohibitions and specified Article 50(2) transition apply from 2 December 2026; certain Annex III high-risk use cases are scheduled for 2 December 2027; Annex I high-risk systems embedded in regulated products are scheduled for 2 August 2028. ULMS must classify each education-related AI use case by intended purpose and re-check the amended law, applicable standards and national guidance before release. Sources: https://ai-act-service-desk.ec.europa.eu/en/ai-act/timeline/timeline-implementation-eu-ai-act and https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai.
- **OAuth 2.0 security baseline:** RFC 9700 is the IETF Best Current Practice published in January 2025; use it to assess authorization flows, token handling, redirects, PKCE and deprecated modes. Source: https://www.rfc-editor.org/rfc/rfc9700.html.
- **GDPR engineering baseline:** apply lawfulness/fairness/transparency, purpose limitation, minimisation, accuracy, storage limitation, integrity/confidentiality and accountability across the student/staff record lifecycle. Source: https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en.
- **MongoDB transaction constraints:** multi-document transactions require replica-set or sharded deployment; keep transactions bounded and account for production runtime and retry constraints. Change streams are for durable event observation and do not replace the transactional outbox. Sources: https://www.mongodb.com/docs/manual/core/transactions-production-consideration/ and https://www.mongodb.com/docs/manual/changestreams/.
- **OpenTelemetry semantic conventions** provide common span/metric attribute names across HTTP, databases, messaging and runtime domains; standardize these for MAD telemetry and cross-service incident correlation. Source: https://opentelemetry.io/docs/specs/semconv/.
- **Erasmus Without Paper** connects higher-education institutions' existing mobility systems through a secure online exchange network; ULMS should preserve institutional source-of-truth ownership and map EWP contracts through dedicated adapters. Source: https://erasmus-plus.ec.europa.eu/european-student-card-initiative/ewp.

These updates are planning inputs only. They do not establish ULMS legal compliance, WCAG conformance, 1EdTech certification, OAuth certification or production readiness.


## Cross-repository reconciliation checkpoint — 22 December 2026

Both connected repositories are accessible, but their current contents are not at parity:

- Primary active delivery repository: `developulms/ulms`, default branch `main`. Its canonical register is 91 modules and, after PR #961, mainline is 83 In progress / 8 Planned. Current PR #963 proposes LIB-004, 84/7.
- Companion/recovered repository: `helloinnovators4/ulms`, default branch `main`. Its catalog file currently contains 91 rows at 75 In progress / 16 Planned (catalog content SHA `7eaed9379e5926bd41d437e6f3c9091bb4d44983`). Its README documents a different source layout, including `apps/api` and uppercase `DOCS/`, plus a distinct phase-based implementation history and extensive MongoDB/Gradebook acceptance work.
- The repositories therefore differ in catalogue status and architecture layout. A blind file copy or force-sync would risk losing unique implementation and test evidence. Keep both intact while reconciling stable module IDs, dependency graphs, API/data contracts, frontend surfaces, security decisions, migrations, tests, and acceptance evidence.
- The canonical 91-module register in `developulms/ulms` is the current programme-status source for the active delivery stream. The recovered repository's 32-module/phase snapshots are historical and must be mapped into the 91-module catalogue before status is changed.
- No file-level parity claim is made. A full reconciliation requires an explicit path map and a module-by-module evidence matrix; the repositories must not be declared identical until that comparison is completed.


## FIN-002 and PPL-004 hardening port — 22 December 2026

**Branch:** `feat/fin002-ppl004-policy-hardening-current-mainline-20261222`.  
**Proposed:** complementary policy increments for two existing In progress modules; catalogue totals remain 84/7.

### FIN-002 balanced double-entry journal policy

The branch ports the independent balanced-journal policy onto current mainline: tenant-bound single-currency double-entry validation, 2–100 postings, positive safe-integer minor units, strict object shape, bounded idempotency key and memos, immutable normalized postings, exact debit/credit equality and overflow checks. It complements the existing append-only per-student account ledger policy. Durable chart-of-accounts resolution, unique idempotency, journal persistence, transactional audit/outbox, concurrent posting and replica-set acceptance remain outstanding.

### PPL-004 effective-dated staff assignments and recurring availability

The branch ports a separate policy for effective-dated employment assignments and recurring weekly availability: trusted tenant injection, calendar-valid date ranges, IANA timezone validation, normalized weekly slots using half-open minute intervals, overlap rejection and bounded immutable conflict evaluation. It complements the existing UTC scheduled-assignment policy. Durable tenant-owned persistence, authorization, concurrent conflict serialization, audit/outbox, timetable/leave integration, workspace and replica-set/browser acceptance remain outstanding.


## Current programme checkpoint — post-PR #964 and LRN-001 parallel work

Primary mainline is `4d454609ee015eab0efba351a86854cba54443c5` after PR #964 merged FIN-002/PPL-004 policy hardening. The canonical mainline register remains **91 modules / 16 workstreams / 84 In progress / 7 Planned / 0 fully accepted / 0 verified complete**. PR #965 (MAC-003 privileged security policy administration) is open, but its exact-head checks have not been reported and it is not merge-ready.

This branch begins the previously Planned LRN-001 Course learning workspace in parallel. Its proposed catalogue is **85 In progress / 6 Planned**; this is branch-only until PR review and exact-head CI. The increment preserves the existing fail-closed course capability policy and adds an authenticated student course-space projection, strict response contracts, learner course cards, per-offering assignment filtering, service/contract tests and synchronized module documentation. It remains partial: instructor workspace, course content/resource lifecycle, attendance, discussions, assessment, gradebook integration, file delivery, LTI, browser E2E and replica-set acceptance are not included.

### Current 16-workstream mainline roll-up

| Workstream | Total | In progress | Planned |
|---|---:|---:|---:|
| Platform and tenant foundations | 6 | 6 | 0 |
| Identity and access management | 8 | 8 | 0 |
| Academic administration | 8 | 8 | 0 |
| Learning operations | 8 | 8 | 0 |
| Grades and academic records | 5 | 5 | 0 |
| Student, staff and faculty | 5 | 5 | 0 |
| Finance and payments | 7 | 7 | 0 |
| Library services | 5 | 4 | 1 |
| Communication and notices | 5 | 5 | 0 |
| Master Admin Console | 5 | 4 | 1 |
| Master Admin Dashboard | 5 | 4 | 1 |
| Integration and orchestration | 5 | 5 | 0 |
| Developer ecosystem | 4 | 3 | 1 |
| Offline and device capabilities | 5 | 5 | 0 |
| Operations and reliability | 6 | 6 | 0 |
| Reporting, search and data insights | 4 | 2 | 2 |

### Research refresh for implementation planning

- **1EdTech Edu-API and LTI:** use Edu-API for higher-education organization/course/enrolment/outcome exchange; use LTI 1.3 Advantage for registered tool launches and scoped assignment/grade services. QTI, CASE, Caliper, Common Cartridge, Open Badges and CLR remain complementary contracts, not interchangeable schemas. Sources: https://standards.1edtech.org/ ; https://www.1edtech.org/standards/edu-api ; https://www.1edtech.org/standards/lti ; https://www.1edtech.org/specifications .
- **Open Badges 3.0 / CLR:** preserve issuer, subject, criteria, evidence, proof and revocation/verification provenance; do not treat a badge as an official transcript. Source: https://www.1edtech.org/standards/clr .
- **European mobility:** EWP workflows include institutional agreements, nominations, learning agreements and changes, arrival/departure and transcript exchange. Keep institutional records authoritative and use dedicated mobility adapters. Source: https://erasmus-plus.ec.europa.eu/european-student-card-initiative/ewp/how-it-works .
- **Browser OAuth:** RFC 10017 (August 2026) supplements RFC 9700 with browser-specific threat and architecture guidance. Review BFF, token-mediating backend and browser-only patterns explicitly; do not assume PKCE alone protects long-lived browser token storage. Source: https://www.rfc-editor.org/rfc/rfc10017.html .
- **OpenAPI:** v3.2.1 is the published current specification line (10 September 2026); adopt only after validating generator, validator, documentation and client SDK compatibility. Source: https://spec.openapis.org/oas/v3.2 .
- **Accessibility:** WCAG 2.2 remains the target for responsive workspaces; evaluate full pages at every viewport and include keyboard, focus, accessible authentication, target size, screen-reader and reflow tests. Source: https://www.w3.org/TR/WCAG22/ .
- **GDPR:** operationalize purpose limitation, minimisation, accuracy, storage limitation, integrity/confidentiality and accountability through data inventory, retention, access, export/deletion and processor workflows. Source: https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en .
- **EU AI Act:** the Commission's updated timeline lists transparency obligations from 2 August 2026, certain amended prohibitions/transitions from 2 December 2026, Annex III high-risk obligations from 2 December 2027 and Annex I product-embedded high-risk obligations from 2 August 2028. Classify education AI by intended purpose and re-check amendments before release. Source: https://ai-act-service-desk.ec.europa.eu/en/ai-act/timeline/timeline-implementation-eu-ai-act .
- **MongoDB:** multi-document transactions require replica-set or sharded deployment; keep transactions bounded and pair durable event consumption with a transactional outbox, idempotency, resume-token persistence and replay/recovery. Sources: https://www.mongodb.com/docs/manual/core/transactions-production-consideration/ ; https://www.mongodb.com/docs/manual/changestreams/ .
- **Extensibility:** Open edX's documented extension points illustrate the open-closed principle: stable core contracts with separately governed extensions. ULMS should keep domain APIs/events stable and place vendor integrations at versioned adapter boundaries. Source: https://docs.openedx.org/projects/edx-platform/en/latest/concepts/extension_points.html .

These are engineering research inputs, not certification or legal-compliance claims.


## Current mainline checkpoint — after PR #967 (22 December 2026)

PR #967 merged LRN-001 at `dd8e8cf51f22f6d2b909edf541a19942a9a4bae9`. Its exact-head CI, CodeQL, dependency review, API container build and repository governance workflows all passed. It moves the canonical mainline register to **91 modules / 16 workstreams / 85 In progress / 6 Planned / 0 fully accepted / 0 verified complete**. The module remains partial and unaccepted: it provides an authenticated student course-space projection, learner course cards and assignment filtering, not the complete course learning environment.

PR #968 merged MAC-003 at `50eac33621e1434a22269b26f20298f1d0eb9877`; all five exact-head workflows passed. It adds the privileged version-bound security policy command authorization foundation and focused tests/documentation. The merge-commit push workflows are being checked separately; MAC-003 remains partial and unaccepted. The old PR #965 branch was closed as superseded.

The companion repository's documentation parity PR #333 merged at `a7822a1e5bc67522e5980ec63a78bdff28fd4bb0`, documenting its local 75/16 catalogue versus the primary's post-PR #958 82/9 state at that historical checkpoint. This is a documentation snapshot only; it is not file-level or runtime parity. The companion's local catalogue remains distinct and requires a new stable-ID reconciliation against the current primary 91-module register.


## Current primary mainline checkpoint — post-PR #968

PR #968 merged MAC-003 privileged security policy administration at `50eac33621e1434a22269b26f20298f1d0eb9877`. All five exact-head PR workflows passed. The canonical primary mainline now records **91 modules / 16 workstreams / 86 In progress / 5 Planned / 0 fully accepted / 0 verified complete**. MAC-003 is a partial command-authorization policy foundation; it does not yet include durable policy registry, persisted approvals/quorum, transactional audit/outbox, enforcement propagation, simulation/rollback, complete MAC workspace or replica-set/browser acceptance.

PR #967 previously merged LRN-001's partial student course-space API/UI increment. Both LRN-001 and MAC-003 remain In progress and unaccepted until their complete module acceptance gates are met.


## Additional parallel LIB-005 delivery — library fines and charges

PR #970 merged LIB-005 at `b28e95a0f5e02e57dc13c3d0992685e16d244dd7`; all five exact-head workflows passed. This moved the primary mainline from 86/5 to **87 In progress / 4 Planned**. LIB-005 remains partial and unaccepted.

The increment adds a pure tenant-bound fine/charge assessment policy. It derives overdue charges from authoritative LIB-003 loan events, applies UTC elapsed-day/grace/daily-rate/cap rules, and adds replacement charges for lost items or damage fees only from trusted post-return item inspection evidence. It validates tenant/loan/member/copy binding, policy version/effectivity, terminal-event version, currency shape, integer minor units, idempotency and safe arithmetic. Focused tests cover overdue, grace, cap, no-charge, returned/lost cutoff, damage evidence and fail-closed invalid cases.

The policy does not persist assessments, issue invoices, debit accounts, or post FIN-002 journal entries. Remaining work includes the tenant policy registry and currency lookup, authenticated APIs, durable idempotency, transactional assessment + FIN-002 journal + audit/outbox, scheduled overdue assessment, waivers/disputes, librarian/member workspace, replica-set race/rollback tests, browser E2E and WCAG 2.2 acceptance. LIB-005 remains partial and unaccepted.


## Current primary mainline checkpoint — post-PR #970 (22 December 2026)

PR #970 merged LIB-005 at `b28e95a0f5e02e57dc13c3d0992685e16d244dd7`. Exact-head CI, CodeQL, dependency review, API container build and repository governance all passed. The canonical primary catalogue is **91 modules / 16 workstreams / 87 In progress / 4 Planned / 0 fully accepted / 0 verified complete**. The four Planned modules are MAD-001, DEV-002, ANA-003 and ANA-004. Library workstream is now 5/5 In progress; MAC remains 5/5 In progress. No full-module acceptance is inferred from this status change.

PR #971 was closed without merge because its LRN-001 student course-space slice duplicated the already-merged PR #967 and its base had fallen behind main. The LRN-001 work already merged in PR #967 is preserved. Continue remaining LRN-001 content, authoring, resources, activities, instructor experience, assessment, gradebook integration, attendance, discussions, accessibility and replica-set/browser acceptance against current main rather than maintaining a duplicate branch.

The global research baseline remains the 16 workstreams in this audit. External design inputs include 1EdTech Edu-API, LTI 1.3 Advantage, QTI 3, CASE, Caliper, Common Cartridge, Open Badges 3.0 and CLR; Erasmus Without Paper and European Student Identifier; EUDI Wallet Architecture and Reference Framework; GDPR data-protection-by-design and purpose limitation; the EU AI Act's current application timeline; WCAG 2.2; OAuth 2.0 Security BCP (RFC 9700); Open edX extension points and micro-frontends; Moodle's plugin architecture; and MongoDB replica-set transactions, change streams and schema validation. These are architecture inputs; ULMS must implement adapters and controls and must not claim conformance without appropriate testing/certification.

Additional official research references:
- 1EdTech standards overview, Edu-API, LTI, QTI, Open Badges and CLR: https://standards.1edtech.org/ ; https://www.1edtech.org/standards/edu-api ; https://www.1edtech.org/standards/lti ; https://www.1edtech.org/standards/qti/index ; https://www.1edtech.org/standards/open-badges ; https://www.1edtech.org/standards/clr
- Open edX platform architecture and extension points: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html ; https://docs.openedx.org/projects/edx-platform/en/latest/concepts/extension_points.html
- Moodle modular plugin architecture: https://docs.moodle.org/dev/Moodle_architecture
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- GDPR principles and Regulation 2016/679: https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en ; https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/
- EU AI Act updated implementation guidance: https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai ; https://digital-strategy.ec.europa.eu/en/policies/guidelines-ai-high-risk-systems
- EUDI Wallet toolbox and Architecture Reference Framework: https://digital-strategy.ec.europa.eu/en/policies/eudi-wallet-toolbox ; https://docs.eudi.dev/
- Erasmus Without Paper and European Student Identifier: https://erasmus-plus.ec.europa.eu/european-student-card-initiative/ewp ; https://erasmus-plus.ec.europa.eu/european-student-card-initiative/card/european-student-identifier
- OAuth 2.0 Security Best Current Practice: https://www.rfc-editor.org/rfc/rfc9700.html
- MongoDB transactions, replica-set operations, change streams and schema validation: https://www.mongodb.com/docs/manual/core/transactions/ ; https://www.mongodb.com/docs/manual/replication/ ; https://www.mongodb.com/docs/manual/changestreams/ ; https://www.mongodb.com/docs/manual/core/schema-validation/


## Current primary mainline checkpoint — post-PR #970 (22 December 2026)

- **Primary mainline:** `developulms/ulms`, merge commit `b28e95a0f5e02e57dc13c3d0992685e16d244dd7` (PR #970).
- **Canonical catalogue:** 91 modules / 16 product workstreams / **87 In progress / 4 Planned / 0 fully accepted / 0 verified complete**. The four Planned modules are MAD-001, DEV-002, ANA-003 and ANA-004. The module register and frontend catalogue tests agree with 87/4.
- **PR #967 — LRN-001:** merged at `dd8e8cf51f22f6d2b909edf541a19942a9a4bae9`; all five exact-head workflows passed. Partial student course-space API and learner course-card/assignment-filtering workspace. Instructor course home, content/materials, lessons, assessment, discussions, gradebook integration, attendance, LTI, file delivery, browser E2E and replica-set acceptance remain open.
- **PR #968 — MAC-003:** merged at `50eac33621e1434a22269b26f20298f1d0eb9877`; all five exact-head workflows passed. Partial privileged, version-bound security-policy command authorization; durable policy registry, approval persistence/quorum, enforcement propagation, rollback/simulation, transactional audit/outbox and full MAC workspace remain open.
- **PR #970 — LIB-005:** merged at `b28e95a0f5e02e57dc13c3d0992685e16d244dd7`; all five exact-head workflows passed. Partial deterministic tenant-bound overdue/lost/damage fine/charge assessment policy; durable assessment persistence, FIN-002 posting, API/worker/workspace and replica-set/browser acceptance remain open.
- **PR #971** was closed without merge because the student course-space slice had already landed through PR #967; its diverged branch is not an additional delivery and must not be counted.
- **Companion repository:** `helloinnovators4/ulms` retains a separate 91-row catalogue at 75 In progress / 16 Planned in the latest inspected snapshot. Do not copy primary status counts into the companion catalogue without stable-ID reconciliation and companion-specific tests.

### Global research refresh — EUDI and portable credentials

The European Commission's EUDI Regulation page states that Member States must provide EU Digital Identity Wallets by the end of 2026, with the wallet rollout continuing through 2027. The framework enables selective disclosure and user-controlled sharing of identity attributes and documents; ULMS should integrate via standards-based issuer/verifier and identity-provider adapters rather than make the wallet the platform's sole identity authority. Sources: https://digital-strategy.ec.europa.eu/en/policies/eudi-regulation ; https://digital-strategy.ec.europa.eu/en/faqs/qa-digital-identity .

Europass European Digital Credentials for Learning (EDC) infrastructure supports electronically sealed, verifiable credentials, with open-source issuer/viewer/wallet components and a European Learning Model data model. This is directly relevant to transcripts, diplomas, micro-credentials, mobility records and portable achievement claims. Preserve institutional source-of-truth and signing authority; issue/revoke/reissue credentials through auditable workflows and validate trust independently of ULMS record integrity. Sources: https://europass.europa.eu/en/european-digital-credentials-learning ; https://europass.europa.eu/en/information-developers .

1EdTech's current standards portal identifies Edu-API for higher-education enterprise data, LTI for secure tool launches and service exchange, QTI for assessment exchange, CASE for competency frameworks, Caliper for learning activity analytics, and Open Badges/CLR for portable achievement records. These are complementary contracts, not interchangeable schemas; each integration needs versioned adapters, conformance tests and explicit data/consent scopes. Sources: https://standards.1edtech.org/ ; https://www.1edtech.org/standards/edu-api ; https://www.1edtech.org/standards/lti ; https://www.1edtech.org/specifications .

Current implementation implications remain: WCAG 2.2 as the accessibility target; GDPR purpose limitation, minimisation, accuracy, retention and accountability operationalised in data lifecycle controls; AI Act obligations classified by the intended purpose and current amended dates; and MongoDB replica-set transactions, schema validation and workload-driven indexes used with explicit retry, idempotency and transactional outbox behavior. Sources: https://www.w3.org/TR/WCAG22/ ; https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en ; https://ai-act-service-desk.ec.europa.eu/en/ai-act/timeline/timeline-implementation-eu-ai-act ; https://www.mongodb.com/docs/manual/core/transactions/ ; https://www.mongodb.com/docs/manual/core/schema-validation/ ; https://www.mongodb.com/docs/manual/indexes/ .


## MAD-001 serving-API health snapshot — PR #976 merged (22 December 2026)

PR #976 merged the MAD-001 serving-API health slice at `6b29dcc5894bc422a1ac73126a89b136f1c9ec46`. It extends the existing authenticated MAD workspace with strict no-store checks against `/health/live` and `/health/ready`, validates exact API response contracts, and displays the serving API instance's liveness and readiness separately. The requests omit credentials and do not send bearer tokens to the public health endpoints. Network failures and malformed responses remain `unknown`; readiness HTTP 503 is shown as `unavailable`. Request sequencing prevents a stale prior-session result from replacing the current view. Exact-head CI, CodeQL, dependency review and governance passed.

This is deliberately a narrow first increment, not a platform-wide health system. It does not report other API replicas, workers, queue/outbox lag, provider adapters, historical availability, latency distributions, resource utilization, incident state or SLO compliance. OPS-002 and OPS-003 still lack production telemetry collection/export and durable alert-state delivery; MAD-003/MAD-004 retain pure policy foundations only. Mainline is now **88 In progress / 3 Planned**. MAD-001 remains unaccepted; no full-module completion is claimed.


## Current primary mainline checkpoint — post-PR #976 (22 December 2026)

- **Mainline:** `developulms/ulms` at merge commit `6b29dcc5894bc422a1ac73126a89b136f1c9ec46`.
- **Canonical catalogue:** 91 modules / 16 workstreams / **88 In progress / 3 Planned / 0 fully accepted / 0 verified complete**. The remaining Planned modules are DEV-002, ANA-003 and ANA-004.
- **PR #976 — MAD-001:** merged at `6b29dcc5894bc422a1ac73126a89b136f1c9ec46`. The authenticated MAD workspace now polls the public API liveness and readiness endpoints with no-store requests, no bearer token forwarding, strict response contracts and stale-response guards. It reports only the API instance reached by the dashboard; it does not establish fleet-wide, worker, queue/outbox, provider, infrastructure, SLI/SLO history, capacity or incident health. The exact-head CI, CodeQL, dependency review and repository-governance workflows passed. MAD-001 remains partial and unaccepted.
- **Companion repository:** the latest inspected 91-row catalogue remains 75 In progress / 16 Planned; code and acceptance parity are not implied by the primary merge.


## DEV-002 parallel implementation proposal — current branch (22 December 2026)

This initial proposal was superseded by PR #982, which merged the DEV-002 credential-policy foundation, and PR #986, which merged registered-scope, strict-input and revocation-chronology hardening. Primary mainline now remains **89 In progress / 2 Planned**; no whole-module completion is implied.

The merged policy validates tenant/platform credential metadata, non-secret environment-bound key prefixes, one-way SHA-256 digest storage, unique scopes from a trusted DEV-001 registry, bounded quota and idempotency/expiry. Request evaluation uses constant-time digest comparison and trusted tenant/platform/environment/scope context, checks active/valid status and evaluates a bounded quota snapshot. PR #986 adds strict enumerable-data/dense-array validation, immutable validated snapshots, fail-closed registry drift and revocation chronology. Fixed quota-window reset times are aligned to the active window.

This is not a production credential system yet. Outstanding work includes cryptographically secure secret generation and one-time delivery, KMS/secret-manager integration, durable registry and migrations, IAM-005 grant/approval evidence, atomic distributed quota reservation, gateway middleware, rotation/cache invalidation, usage analytics, transactional audit/outbox, developer portal UI and replica-set/browser acceptance. The module remains partial and unaccepted.


## Current primary mainline checkpoint — post-PR #982 (22 December 2026)

- **Mainline:** `developulms/ulms` at merge commit `e079f0e6d9a6dc845cc19642a70efc1c9d47e43e` (PR #982).
- **Canonical catalogue:** 91 modules / 16 workstreams / **89 In progress / 2 Planned / 0 fully accepted / 0 verified complete**. The remaining Planned modules are ANA-003 and ANA-004.
- **PR #982 — DEV-002:** merged the tenant/platform API credential policy foundation. It validates trusted actor/scope, environment-matched non-secret prefixes, digest-only metadata, explicit scopes, quota/expiry and idempotency; evaluates presented hashes with constant-time comparison and supports optimistic reasoned revocation. It does not generate secrets, persist records, atomically reserve quota, enforce gateway requests or provide the developer portal. All five exact-head workflows passed.
- **Companion repository:** the latest inspected 91-row catalogue remains 75 In progress / 16 Planned. Do not copy primary status counts into the companion catalogue without stable-ID reconciliation and companion-specific tests.


## MAD-001 aggregate health policy — merged PR #989 (22 December 2026)

PR #989 merged the pure aggregate health snapshot policy and tests at `0a9b7c33962aa29c273af46eed070fa94a8db0db`, complementing the serving-API liveness/readiness UI already merged by PR #976. The mainline remains 89 In progress / 2 Planned. The policy validates 1–100 unique component observations, bounded identifiers/labels/source references, canonical UTC timestamps, optional P95/error/availability metrics, freshness, worst-case status and reconciled counts. Stale snapshots and component observations become unknown. It rejects tenant/user identifiers, credential fields, URLs, arbitrary fields, accessor properties and malformed metrics.

This branch does not change module counts, add live probes, collect telemetry, persist health history, provide fleet-wide aggregation or implement alert delivery. Exact-head CI and security checks are pending. MAD-001 remains In Progress and unaccepted.


## Current primary mainline checkpoint — post-PR #989 (22 December 2026)

- **Mainline:** `developulms/ulms` at merge commit `0a9b7c33962aa29c273af46eed070fa94a8db0db` (PR #989).
- **Canonical catalogue:** 91 modules / 16 workstreams / **89 In progress / 2 Planned / 0 fully accepted / 0 verified complete**. The remaining Planned modules are ANA-003 and ANA-004.
- **MAD-001:** PR #976 merged serving-instance liveness/readiness checks into the authenticated MAD workspace; PR #989 merged immutable aggregate health-snapshot validation and freshness/status/count policy. Both are partial. Live telemetry ingestion, cluster-wide/worker/provider probes, durable history, alerting, capacity and incident workflows remain open.
- **DEV-002:** PR #982 merged tenant/platform API credential metadata, digest, scope/quota evaluation and revocation policy. Secret issuance, durable registry, atomic quota reservation, gateway enforcement, audit/outbox and developer portal remain open.
- **ANA-003 / ANA-004:** PR #988 added security and lifecycle design specifications. Both remain Planned; no secure export workflow or cross-domain search service is claimed.
- **Companion repository:** the latest inspected 91-row catalogue remains 75 In progress / 16 Planned. Do not copy primary status counts into the companion catalogue without stable-ID reconciliation and companion-specific tests.


## Current post-PR #989 mainline and research checkpoint — 22 December 2026

Primary mainline is `0a9b7c33962aa29c273af46eed070fa94a8db0db` after PR #989 merged MAD-001 aggregate health-snapshot validation. The canonical 91-module register remains **89 In progress / 2 Planned / 0 fully accepted / 0 verified complete**. The only Planned modules are ANA-003 Secure export and scheduled report delivery, and ANA-004 Cross-domain search and discovery; their detailed dependency, security, architecture and acceptance specifications are now in `docs/modules/ANA-003-secure-export-and-scheduled-report-delivery.md` and `docs/modules/ANA-004-cross-domain-search-and-discovery.md`.

MAD-001 now has two merged partial increments: PR #976's authenticated workspace liveness/readiness polling for the serving API instance, and PR #989's immutable, bounded aggregate snapshot policy with freshness, component validation and worst-case status/count reconciliation. Neither supplies telemetry ingestion, fleet-wide/worker/provider probes, historical SLI/SLO, alert-state delivery, capacity or incident management. MAD-001 remains unaccepted.

DEV-002 remains partial after PR #982. The merged policy does not generate or deliver secrets, persist a credential registry, integrate KMS, atomically reserve distributed quotas, enforce credentials at the gateway, rotate/cache-invalidate keys, or provide transactional audit/outbox and developer portal workflows. PR #986 merged the follow-on registered-scope, strict input-shape and revocation chronology hardening. It still does not generate or deliver secrets, persist a credential registry, integrate KMS, atomically reserve distributed quotas, enforce credentials at the gateway, rotate/cache-invalidate keys, or provide transactional audit/outbox and developer portal workflows.


## Post-PR #986 security hardening checkpoint — 22 December 2026

PR #986 merged at `2095b8f5be329a43eb0cd05a9611fbf85dd32e9b`. Its final exact-head workflows all passed: CI, CodeQL, dependency review, API container build and repository governance. The earlier CI run on a pre-fix head failed because a newly added test block had escaped newline characters; the branch was repaired, the final head reran and passed. Do not treat the superseded failed run as the final verification result.

The merged DEV-002 policy now requires a trusted server-supplied DEV-001 registered-scope set at creation and evaluation; removed/unknown scopes fail closed. It rejects sparse, accessor-backed, duplicate and extended scope arrays, symbol keys and non-enumerable input fields, copies validated scopes/quota into an immutable snapshot, and rejects revocation timestamps before issuance. This remains a pure policy foundation: no secret generation/delivery, durable credential registry, IAM-005 grant/approval workflow, atomic quota reservation, gateway enforcement, rotation/cache invalidation, durable audit/outbox or developer portal is complete.

The 91-module mainline remains **89 In progress / 2 Planned / 0 fully accepted / 0 verified complete**. The only Planned modules are ANA-003 and ANA-004; PR #988 provides specifications only. The detailed [global ecosystem standards crosswalk](ULMS-global-ecosystem-standards-crosswalk-2026-12-22.md) is now in the repository and covers 16 workstreams and their external standards, architectural consequences and acceptance gaps.


## Current parallel ANA proposal checkpoint — 22 December 2026

Primary mainline is now **90 In progress / 1 Planned / 0 fully accepted / 0 verified complete** after PR #993 merged the first ANA-004 policy slice. The only Planned mainline module is now ANA-003. ANA-004 is In progress after PR #993 merged its policy foundation; whole-module acceptance remains outstanding.

- **PR #993 — ANA-004:** proposes a pure, tenant- and authorization-bound query/index policy. It bounds literal search requests, binds resource types and classifications to trusted context, produces minimal immutable index projections, orders source-version events and requires source-record reauthorization. It does not provide a search engine, durable index, outbox consumer, IAM-004 adapter, API route, UI, ranking/facets/autocomplete or operational SLO. At the latest check, API image build, CI, CodeQL and dependency review had succeeded; repository governance was still pending. Do not merge until the exact head's full required checks pass.
- **PR #994 — ANA-003:** proposes a pure secure-export request and execution-reauthorization policy with report/tenant/permission binding, opaque recipients, format/retention/schedule bounds and independent approval for sensitive exports. It does not provide persisted export jobs, transactional outbox, worker execution, managed encryption, artifact storage, COM-003 delivery, download grants, retention/deletion workers, API routes or UI. It is stacked on the ANA-004 proposal and is currently not mergeable; it has no published exact-head workflow runs. Review/merge only after ANA-004 is integrated and the branch is rebased or reconstructed cleanly, then require exact-head CI/security/governance checks.
- **PR #995 — backlog and research refresh:** corrects the stale planned-module sequence and adds the 22 December regulatory/identity refresh to the standards crosswalk. This is documentation-only; its checks are still running.

The policy slices are useful security boundaries, not complete module implementations. Keep ANA-003 and ANA-004 labelled Planned on mainline until their PRs merge; even after merge, whole-module acceptance remains blocked on persistence, service integration, user workflows and production acceptance evidence.


## Post-PR #993 ANA-004 implementation checkpoint — 22 December 2026

PR #993 merged at `1c35f3d76940603c34ce9ef8d1aa744fef47e8fe` after exact-head CI, CodeQL, dependency review, API container build and repository governance all passed. It added a pure tenant-safe cross-domain search policy: bounded literal query planning, trusted-context resource/classification restrictions, immutable minimal index projections, source-version ordering and candidate validation requiring source reauthorization. It does not include a search engine/index, durable outbox worker, IAM-004 adapter, API route, frontend, ranking/facets/autocomplete or operational SLO. ANA-004 is therefore In progress, not accepted.

PR #994 was a stacked proposal branch based on the pre-merge ANA-004 branch and became divergent after PR #993 was squash-merged. Do not merge it as-is. A clean-main ANA-003 branch now carries the secure-export policy, tests, module catalogue and documentation increments; it remains a proposal until its own exact-head checks pass.


## Post-PR #993 and current ANA-003 proposal status — 22 December 2026

The primary mainline baseline is `1c35f3d76940603c34ce9ef8d1aa744fef47e8fe`. The current 91-module register is **90 In progress / 1 Planned / 0 fully accepted / 0 verified complete**. Reporting/search now has 3 In progress and 1 Planned: ANA-004 moved to In progress after PR #993 merged; ANA-003 remains the sole Planned module on mainline.

PR #993's exact-head CI, CodeQL, dependency review, API container build and repository governance all passed before merge. The merged policy provides bounded literal query planning, trusted-context resource and classification restrictions, safe immutable index projections, source-version ordering and candidate checks requiring fresh source authorization. It is not a production search service: search backend, durable index, outbox worker, IAM-004 adapter, API, frontend, ranking/facets, lifecycle tombstones and operational SLO remain outstanding.

PR #997 is the clean-main ANA-003 policy proposal. It adds request planning, report/tenant/permission binding, opaque recipients, format/retention/schedule bounds, independent approval for sensitive exports and execution-time reauthorization. It does not provide persisted export jobs, transactional outbox, worker execution, managed encryption, artifact storage, COM-003 delivery, secure download grants, retention/deletion workers, API routes or UI. Mainline remains 90/1 until PR #997 is merged; even then ANA-003 remains partial and unaccepted.

The superseded stacked PR #994 and pre-merge documentation PR #995 were closed with comments directing review to PR #997. They were not merged. The previous PR #993 proposal-status section is superseded by this checkpoint.


## Final primary mainline checkpoint — after PR #997 (22 December 2026)

Primary code baseline is `3c0d3e202bc1119cc73ded118ba6941b08d1d758`; PR #1003 merged the synchronized status documentation at `aee5a5a5b605ad035c87afb52b67b2b3e3006d5e`. The canonical 91-module register is **91 In progress / 0 Planned / 0 fully accepted / 0 verified complete**. PR #993 merged ANA-004's first tenant-safe search policy foundation; PR #997 merged ANA-003's first secure-export request/approval/reauthorization policy foundation. Both exact-head pipelines passed CI, CodeQL, dependency review, API container build and repository governance.

**ANA-003 remaining work:** report execution adapter, durable export-job repository/migration/indexes, transactional outbox, worker, current row-level authorization, managed encryption/KMS, private artifact storage and digest, secure download grants, COM-003 delivery, retention/deletion/legal hold, API and accessible frontend, plus replica-set/browser/security acceptance.

**ANA-004 remaining work:** search backend and index mapping, durable ingestion/outbox consumer, source tombstones and rebuild, IAM-004 query/hydration integration, permission-aware pre-filtering, ranking/facets/autocomplete, API and accessible frontend, privacy-safe telemetry/freshness SLO, plus replica-set/browser/security acceptance.

The 91/0 catalogue is a programme progress split, not a completion claim. All 91 modules remain unaccepted and unverified as whole modules until their full workflow, persistence, authorization, tenant isolation, migration, observability, security, accessibility, integration and operational gates pass. Historical sections above preserve earlier point-in-time snapshots; this is the latest primary-mainline status.



## Post-PR #1001 OPS-003/MAD-001 hardening checkpoint — 22 December 2026

PR #1001 merged at `e401e9be8f2ea9641183f4c30b5a881cc3d44246` after all five exact-head workflows passed: ULMS CI, CodeQL, dependency review, API container build and repository governance. It hardens the deterministic health-alert policy parser so both alert rules and metric samples must be plain objects containing only approved enumerable data properties. Symbol keys, non-enumerable fields and accessor-backed getters are rejected without invoking getters. This reduces input-shape ambiguity but does not implement metric collection, durable alert-state persistence, deduplication storage, notification routing, escalation, acknowledgement, silencing, recovery history or incident management. OPS-003 and MAD-001 remain partial and unaccepted. The 91-module mainline remains **91 In progress / 0 Planned / 0 fully accepted / 0 verified complete**.


## Global ecosystem research refresh and post-PR #1007 implementation checkpoint — 22 December 2026

### External standards and reference architecture research

This refresh confirms the programme's integration and governance priorities against current primary-source documentation. These references are architectural inputs, not claims of ULMS certification or conformance.

- **Higher-education enterprise data:** 1EdTech Edu-API is the relevant higher-education exchange standard for organisations, courses, enrolments and outcomes between SIS, LMS and campus applications. Model ULMS academic and people domains around stable institutional identifiers, versioned mappings and explicit tenant boundaries. Source: https://standards.1edtech.org/
- **Learning tool integration:** LTI 1.3 / LTI Advantage uses OAuth2/JWT-based security and supports trusted launches plus assignment/grade exchange. Treat tool registration, key rotation, deployment/line-item scope and grade-return authorization as separate governed operations. Source: https://www.1edtech.org/standards/lti
- **Assessment interoperability:** QTI supports exchange of assessment items, tests, responses, scoring and results; Common Cartridge packages learning content; CASE provides machine-readable competency/standards references. Preserve source identifiers and versioned mappings rather than flattening standards into proprietary text. Sources: https://www.1edtech.org/standards/details and https://www.imsglobal.org/spec/qti/v3p0/oview/
- **Learning activity analytics and credentials:** Caliper provides a common event vocabulary for learning activity; Open Badges and Comprehensive Learner Record support portable/verifiable achievement records. Event collection must remain purpose-limited and separate from authoritative grades and records. Sources: https://www.1edtech.org/workstream/analytics and https://www.1edtech.org/standards/details
- **European identity and credentials:** EUDI Wallet framework supports user-controlled presentation of identity attributes and electronic attestations, including qualifications. ULMS should use an adapter boundary for wallet presentation and credential verification, disclose only required claims, and avoid binding the core identity model to one wallet vendor. Sources: https://digital-strategy.ec.europa.eu/en/policies/eudi-regulation and https://digital-strategy.ec.europa.eu/en/faqs/qa-digital-identity
- **Privacy and governance:** GDPR principles require lawful, fair and transparent processing, purpose limitation, data minimisation, storage limitation, accuracy, integrity/confidentiality and accountability. Apply these across student records, analytics, exports, logs, telemetry, support and AI features. Source: https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en
- **AI in education:** the EU AI Act specifically identifies certain education use cases—including admission/access decisions, learning-outcome evaluation, education-level placement and prohibited-behaviour monitoring during tests—as high-risk. Any ULMS AI capability touching these areas needs classification, human oversight, traceability, risk controls and deployment-specific legal review before activation. Sources: https://eur-lex.europa.eu/eli/reg/2024/1689 and https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32024R1689
- **Accessibility:** WCAG 2.2 is the current W3C Recommendation referenced here. All student, staff, admin and device workflows need keyboard, focus, contrast, target-size, accessible name/status and assistive-technology acceptance—not only visual review. Source: https://www.w3.org/TR/wcag/
- **Database and event processing:** MongoDB replica sets support multi-document transactions and change streams; transactions require replica-set/sharded deployment, so production acceptance must use a real replica set and exercise retry/rollback/idempotency. Sources: https://www.mongodb.com/docs/manual/core/transactions/ and https://www.mongodb.com/docs/manual/changestreams/
- **Observability:** OpenTelemetry supplies vendor-neutral APIs/SDKs, semantic conventions and collector components for generating, collecting and exporting traces, metrics and logs; it is not itself the telemetry storage or dashboard backend. OPS-002 therefore needs explicit collector, storage, retention, access and MAD integration. Source: https://opentelemetry.io/docs/what-is-opentelemetry/
- **Open-source architecture comparison:** Open edX documents stable API boundaries, independently deployed applications and React micro-frontends; Moodle documents a modular core with plugin-type-specific APIs. ULMS should borrow the extension-boundary and upgrade-safe principles without replacing its approved NestJS/MongoDB/React architecture or approved modular multi-card interface. Sources: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html, https://docs.openedx.org/projects/edx-platform/en/latest/concepts/extension_points.html and https://docs.moodle.org/dev/Moodle_architecture

### Whole-ecosystem workstream research map

1. **Platform and tenant foundations (6 modules):** tenant context, provisioning, configuration registry, feature policy, institutional hierarchy and localization. Critical research controls: tenant-scoped identifiers/indexes, immutable trusted context, transactional lifecycle/outbox, environment separation and policy versioning.
2. **Identity and access management (8):** authentication/session lifecycle, MFA, RBAC, ABAC, privileged access, user provisioning, audit and secrets. Critical controls: OIDC Authorization Code + PKCE, issuer/JWKS validation, step-up freshness, least privilege, workload identity, approval separation, revocation and tamper-evident audit.
3. **Academic administration (8):** calendars, organization, programs/curricula, catalog, cohorts/sections, admissions/enrolment, progression and timetable/rooms. Critical controls: effective-dated records, immutable academic period identifiers, capacity/eligibility rules, timetable conflict resolution and Edu-API mapping.
4. **Learning operations (8):** course workspace, content, activities, assignments, assessment/exams, gradebook, attendance and collaboration. Critical controls: LTI tool trust, QTI portability, content versioning, accessibility, learner privacy, submission integrity and grade provenance.
5. **Grades and academic records (5):** grade entry, review/approval, publication, academic records and transcripts. Critical controls: separation of duties, immutable grade revisions, moderation, publication windows, transcript provenance and verifiable credential export.
6. **Student/staff/faculty (5):** student profiles, staff/faculty profiles, responsibilities, assignments/availability and documents/credentials. Critical controls: purpose-based access, field-level disclosure, document expiry/verification, retention and lifecycle synchronization.
7. **Finance/payments (7):** fee/pricing, billing/ledger, payment processing, receipts, scholarships/waivers, refunds/adjustments and reconciliation. Critical controls: ledger immutability, idempotent provider callbacks, PCI boundary isolation, currency precision, reconciliation and refund authorization.
8. **Library services (5):** catalog/holdings, digital resources, circulation, reservations/holds and fines/charges. Critical controls: bibliographic identifiers, licensing/entitlements, loan-state concurrency, reservation queues and auditable charges.
9. **Communications (5):** announcements, audience segmentation, delivery orchestration, templates and preferences. Critical controls: audience authorization at send time, consent/preferences, delivery retries, suppression, deduplication and accessible templates.
10. **MAC (5):** tenant administration, configuration, security policies, integration/infrastructure administration and demo-data lifecycle. Critical controls: privileged command approvals, policy simulation, secret references, environment sync, immutable audit and synthetic-only non-production demo data.
11. **MAD (5):** platform health, tenant/onboarding visibility, service performance, resource capacity and finance/alerts. Critical controls: freshness/unknown states, source-attributed metrics, SLI/SLO history, tenant-safe aggregation, alert lifecycle and no false healthy state on missing data.
12. **Integration/orchestration (5):** provider adapters, webhook verification, durable events/outbox, payment orchestration and hosting orchestration. Critical controls: signature verification, replay windows, idempotency, transactional outbox/inbox, retries, dead-letter recovery and provider-neutral contracts.
13. **Developer ecosystem (4):** API gateway/contracts, credentials/scopes/quotas, SDK distribution/compatibility and extension registry/lifecycle. Critical controls: OpenAPI versioning, scoped credentials, secret rotation, quota atomicity, extension sandboxing, compatibility policy and deprecation lifecycle.
14. **Offline/device (5):** PWA shell, IndexedDB persistence, durable sync, conflict resolution and device SDK/registration. Critical controls: local encryption where appropriate, least-data caching, replay protection, device trust, deterministic conflict policies, sync cursors and revocation.
15. **Operations/reliability (6):** workers/jobs, centralized observability, health/alerts, backup/restore, deployment/environment and incident/DR. Critical controls: OpenTelemetry, backpressure, bounded queues, recovery objectives, restore drills, alert deduplication and incident evidence.
16. **Reporting/search/insights (4):** reporting framework, operational/academic analytics, secure exports/scheduled delivery and cross-domain search. Critical controls: purpose-bound query/export authorization, source reauthorization, safe derived indexes, freshness, privacy minimisation and accessible reports.

### Latest merged implementation increment: OPS-002

PR #1007 merged at `5f9580760c96e2f3bb6345fe4646c50c967e8666` after exact-head ULMS CI, CodeQL, dependency review, API container build and repository governance all passed. It adds a pure privacy-safe metric sample policy with a finite metric registry, producer/service and environment allowlists, bounded values and canonical observation windows, low-cardinality dimension allowlists, opaque provenance references, strict enumerable-data validation, immutable samples and homogeneous duplicate-free batches.

This is a policy/validation foundation only. It does not add runtime metric instrumentation, OTLP exporter/collector, durable time-series storage, ingestion endpoint, alert delivery, metric history or MAD data source. OPS-002 remains partial and unaccepted.

PR #1006 also merged the OPS-003 strict-input research checkpoint at `051e4531887d6bce50a469da31e54209391463b7`; it documents the already merged PR #1001 hardening and does not change module counts.

### Current primary mainline status

The canonical catalogue remains **91 In progress / 0 Planned / 0 fully accepted / 0 verified complete**. All 16 workstreams are represented in the 91-row catalogue. This means all modules are active/planned-for-delivery programme items; it does not mean all are implemented. Module-level acceptance still requires full workflow, persisted state, trusted authorization, tenant isolation, migrations/indexes, audit/outbox, integration, frontend, accessibility, security, operations and verified test evidence. The 91/0 status is a planning split, not a completion score.


## Post-PR #1009 mainline checkpoint and parallel FIN-002 development — 22 December 2026

### Mainline facts

- PR #1009 merged at `9dd518e02d35ec9c695affef1be3af895ed74ae9`. It synchronized the PPL-004 and FIN-002 module specifications and register; it was a documentation alignment change, not a new runtime implementation.
- PPL-004's underlying policy increments are in earlier merged implementation PRs #948 and #964. The current repository includes effective-dated staff assignments, tenant-supplied trusted context, IANA timezone validation, weekly availability normalization, conflict detection and strict input validation. The separate booking policy covers availability containment, unavailable windows and active scheduled assignment conflicts. Persistence, authenticated authorization, concurrent conflict serialization, audit/outbox, timetable integration and staff workspace acceptance remain open.
- FIN-002's underlying policy increments are in earlier merged implementation PRs #945 and #964. The current repository includes append-only integer-minor-unit journal validation, tenant-bound balanced single-currency double-entry postings, bounded idempotency-key shape, strict payload validation and immutable normalized records. It does not provide durable unique idempotency, chart-of-account resolution, transactional journal persistence, API, audit/outbox, finance UI, settlement or reconciliation.
- PR #1010 merged at `ca23926dfee6f46698c787c6d4f8a80d528a4c43` after exact-head ULMS CI, CodeQL, dependency review, API container build and repository governance all passed. It adds a pure linked compensating-reversal policy that revalidates the original tenant-bound journal, swaps debit/credit sides while preserving account/amount/currency/memo, requires a distinct idempotency key and reason, and returns immutable linked output. This remains policy-only: the transactional service must load posted state, prevent repeat reversal and persist journal/audit/outbox atomically.
- Mainline remains **91 In progress / 0 Planned / 0 fully accepted / 0 verified complete**. PR #1009 and #1010 did not change catalogue counts.

### Whole-ecosystem workstream inventory

The 91 modules remain grouped in 16 workstreams. Current catalogue distribution by workstream:
- Platform and tenant foundations: 6 modules
- Identity and access management: 8 modules
- Academic administration: 8 modules
- Learning operations: 8 modules
- Grades and academic records: 5 modules
- Student, staff and faculty: 5 modules
- Finance and payments: 7 modules
- Library services: 5 modules
- Communication and notices: 5 modules
- Master Admin Console: 5 modules
- Master Admin Dashboard: 5 modules
- Integration and orchestration: 5 modules
- Developer ecosystem: 4 modules
- Offline and device capabilities: 5 modules
- Operations and reliability: 6 modules
- Reporting, search and data insights: 4 modules

### Research references refreshed

- 1EdTech standards portal, including Edu-API, LTI, QTI, CASE, Common Cartridge, Caliper, Open Badges and CLR: https://standards.1edtech.org/ and https://www.1edtech.org/standards/edu-api
- LTI security and assignment/grade exchange: https://www.1edtech.org/standards/lti
- GDPR processing principles: https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en
- WCAG 2.2 W3C Recommendation: https://www.w3.org/TR/wcag/
- OpenTelemetry's vendor-neutral instrumentation/collection/export role, distinct from storage and visualization backends: https://opentelemetry.io/docs/what-is-opentelemetry/
- Open edX's documented stable APIs, independently deployed applications and micro-frontends: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html

### Next parallel implementation lanes

1. **FIN-002:** finish transactional journal and reversal persistence, tenant-scoped unique idempotency, chart/account references, immutable posting history and atomic audit/outbox; add replica-set race/retry/reversal tests.
2. **PPL-004:** bind staff/organization references to trusted tenant records, persist effective-dated assignments and availability, serialize conflicting updates, then wire staff/timetable APIs and workspaces.
3. **OPS-002/OPS-003/MAD:** turn policy foundations into real telemetry instrumentation/collector, durable history, alert lifecycle and authenticated MAD aggregation; do not report policy helpers as live monitoring.
4. **ANA-003/ANA-004:** implement durable export jobs/artifacts/delivery and actual search ingestion/query/hydration adapters, always re-authorizing at source.
5. **Whole frontend:** continue module route/workspace implementation against the approved multi-card/multi-tab UI, with live authorized APIs, no mock data, accessibility and offline/device integration.


## 2026-12-22 post-PR #1010/#1011 reconciliation

- Code baseline: `ca23926dfee6f46698c787c6d4f8a80d528a4c43` (PR #1010); documentation reconciliation: PR #1011.
- The row-level catalogue and per-workstream summary agree: 91 In progress, 0 Planned, 0 fully accepted, 0 verified complete. The MAD, Developer ecosystem and Analytics table rows were corrected to match the live catalogue.
- FIN-002 now includes a linked compensating reversal policy foundation. It still requires transactional posted-state loading, durable one-time reversal enforcement, unique idempotency, atomic audit/outbox persistence and replica-set race/retry acceptance.
- PR #1010 passed exact-head CI, CodeQL, dependency review, API container build and repository governance. PR #1011 passed exact-head CI, CodeQL, dependency review and governance.


## Global research refresh — standards, regulation and architecture (22 December 2026)

This section records a fresh check against primary standards bodies and regulators. Standards references guide architecture; they do not prove ULMS conformance or certification.

### Interoperability and academic data

- **1EdTech Edu-API:** the higher-education enterprise data exchange boundary for organizations, courses, enrollments and outcomes across SIS/LMS/campus systems. Use it to define canonical adapter contracts, not to expose internal MongoDB document structures.
- **LTI 1.3 / LTI Advantage:** secure launch and service integration for external learning tools. Keep platform/tool registration, issuer/audience validation, OAuth/OIDC trust, deployment context and per-tool authorization explicit.
- **QTI 3.0 / 3.0.1:** exchange of assessment items, tests, scoring/response-processing and results. Model assessment content separately from delivery sessions, grading policy and academic record publication.
- **CASE:** stable competency/framework identifiers and machine-readable relationships between outcomes, standards, courses and rubrics.
- **Caliper 1.2:** consistent learning activity event vocabulary. Map internal domain events to Caliper through adapters; do not make analytics depend on UI event scraping.
- **Common Cartridge:** portable packaging and exchange of learning content. Preserve source, license, manifest, version and import validation.
- **Open Badges 3.0 and Comprehensive Learner Record:** verifiable and portable learner achievements. Issuance must be bound to authorized institutional evidence, revocation/status, issuer identity and privacy-aware presentation.

The current 1EdTech portal groups Edu-API, LTI, OneRoster, QTI, CASE, Caliper and Common Cartridge by their interoperability role. Open Badges 3.0 is a final specification dated 29 June 2026; QTI 3.0.1 implementation guidance is published as final. Certification claims must follow 1EdTech's applicable membership/conformance process.

### Identity, credentials and security

- **OpenID Connect Core 1.0 (errata set 2):** identity layer over OAuth 2.0. Maintain issuer discovery, strict redirect URI allowlists, nonce/state/PKCE, signature and claim validation, token audience/expiry checks, session revocation and logout.
- **EUDI Wallet / Regulation (EU) 2024/1183:** support future credential presentation and selective disclosure through an adapter boundary. A university should request only attributes required for the stated purpose; do not treat wallet possession as blanket consent.
- **RBAC + ABAC:** use roles for coarse entitlement and trusted subject/resource/environment attributes for context. Re-evaluate authorization at each sensitive operation and when reading indexed/search results.
- **Privileged actions:** require step-up authentication, approvals where appropriate, immutable audit, separation of duties and time-bound grants.

### Privacy, accessibility and AI governance

- **GDPR:** design processing around lawfulness, fairness/transparency, purpose limitation, data minimisation, accuracy, storage limitation, integrity/confidentiality and accountability. Add per-domain retention schedules, data-subject request workflows, export/deletion/legal-hold controls and processor/subprocessor inventories. A generic audit log must not become an unlimited copy of personal data.
- **WCAG 2.2:** the W3C Recommendation applies across desktop, tablet and mobile interfaces. Make keyboard operation, visible/unobscured focus, target size, accessible authentication, error identification, status announcements, contrast and semantic structure part of every workspace's acceptance tests. Target WCAG 2.2 AA; do not claim conformance without audit evidence.
- **EU AI Act:** education AI used to determine admission/access, evaluate learning outcomes, assess education level or monitor prohibited behaviour during tests can fall within high-risk categories. ULMS must classify each AI use case by intended purpose, keep consequential decisions under meaningful human oversight, record provenance and decision evidence, assess data quality/bias, and provide appeal/correction paths. Do not equate an informational assistant with an AI system that makes or materially influences an admission or grading decision.
- **PCI DSS:** applies to entities that store, process or transmit cardholder data or can affect the cardholder-data environment. Prefer hosted/tokenized payment-provider flows so ULMS avoids handling raw card data; explicitly scope the remaining environment and verify provider responsibilities rather than assuming outsourcing removes all obligations.

### Data, eventing and operational architecture

- **MongoDB replica sets and transactions:** use transactions for cross-document invariants such as ledger posting, grade publication, approval/audit/outbox writes and payment state transitions. Treat retry/unknown commit outcomes as first-class; use unique idempotency keys and deterministic command fingerprints.
- **MongoDB Change Streams:** useful for reacting to committed collection/database/deployment changes on replica sets and sharded clusters. They complement, but do not replace, the transactional outbox: outbox events provide an application-owned contract, replay state and delivery lifecycle.
- **OpenTelemetry:** standardize generation, export and collection of traces, metrics and logs. It is not a storage backend or dashboard; ULMS still needs collector deployment, secure export, retention, alert evaluation and MAD visualization.
- **PWA/offline:** use service workers and IndexedDB for explicitly approved offline capabilities; queue signed/identified mutations with tenant/device binding, expiry, idempotency and conflict policies. Sensitive grade, finance and identity changes should remain online-only unless a separately threat-modelled workflow proves safe.
- **API contracts:** publish versioned OpenAPI contracts, stable error semantics, pagination, rate limits, idempotency and webhook signature/replay protection. Keep provider adapters isolated from domain logic.

### Module-to-research mapping

| ULMS workstream | Main research anchors | Concrete design consequence |
|---|---|---|
| PLT / IAM | OIDC, EUDI, GDPR | trusted identity/tenant context, scoped claims, credential adapters, privacy lifecycle |
| ACA / PPL / REC | Edu-API, CASE, EUDI, GDPR | canonical academic entities, portable records, provenance and retention |
| LRN | LTI, QTI, Common Cartridge, Caliper, WCAG | tool interoperability, assessment portability, accessible course workflows |
| FIN / INT | PCI DSS, MongoDB transactions, outbox | tokenized payments, atomic ledger/provider reconciliation, replay-safe events |
| LIB / COM | GDPR, WCAG, Edu-API | controlled circulation/communications, purpose-aware data and accessible interfaces |
| MAC / MAD | OIDC, RBAC/ABAC, MFA, OpenTelemetry | privileged control plane, audited commands, observable operational state |
| DEV | OpenAPI, OIDC/OAuth, LTI, webhooks | stable APIs, scoped credentials, developer lifecycle and adapter contracts |
| OFF | PWA/service workers, IndexedDB, GDPR | device-bound offline scope, local-data minimization, conflict/replay controls |
| OPS | OpenTelemetry, MongoDB replica sets/change streams | fleet telemetry, durable alerting, reliable event and recovery operations |
| ANA | Caliper, GDPR, WCAG | privacy-aware analytics, source authorization, accessible reporting and exports |

### Official primary references

- 1EdTech standards portal: https://standards.1edtech.org/
- 1EdTech specifications and conformance: https://www.1edtech.org/specifications
- Edu-API: https://www.1edtech.org/standards/edu-api
- LTI: https://standards.1edtech.org/lti/
- QTI 3.0 overview: https://www.imsglobal.org/spec/qti/v3p0/oview/
- QTI 3.0.1 implementation guide: https://www.imsglobal.org/spec/qti/v3p0/impl/
- CASE implementation guide: https://standards.1edtech.org/case/guides/standards/v1p1/impl
- Open Badges 3.0: https://www.imsglobal.org/spec/ob/v3p0
- OpenID Connect Core 1.0 errata set 2: https://openid.net/specs/openid-connect-core-1_0.html
- EUDI Regulation: https://digital-strategy.ec.europa.eu/en/policies/eudi-regulation
- EUDI Wallet: https://digital-strategy.ec.europa.eu/en/factpages/european-digital-identity-wallet
- GDPR principles: https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en
- EU AI Act education guidance: https://ai-act-service-desk.ec.europa.eu/en/education-and-vocational-training
- EU AI Act text: https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689
- WCAG 2.2 Recommendation: https://www.w3.org/TR/WCAG22/
- PCI DSS: https://www.pcisecuritystandards.org/standards/PCI-DSS/
- MongoDB transactions and replication: https://www.mongodb.com/docs/manual/replication/
- MongoDB Change Streams: https://www.mongodb.com/docs/manual/changestreams/
- OpenTelemetry overview: https://opentelemetry.io/docs/what-is-opentelemetry/

### Research-to-delivery controls

1. Keep a versioned standards register with specification version, status (final/draft), owner, impacted modules and last review date.
2. Use released specifications for production interfaces; label drafts and candidate specifications explicitly.
3. Add contract tests and conformance fixtures at each external adapter boundary.
4. Maintain a privacy/data inventory and retention schedule per domain.
5. Add accessibility and AI-risk gates to module acceptance, not only to release sign-off.
6. Do not claim compliance, certification, or production readiness based solely on documentation or policy helpers.


## Current verified mainline checkpoint — PR #1012 merged (22 December 2026)

- Primary repository: `developulms/ulms`.
- PR #1012 merged at `c4052927e234fe9818e7568a44bdf0e10ff88030`, integrating PPL-001's tenant-scoped student profile API, migration 0055, service/HTTP tests and student portal workspace.
- Exact-head workflows passed: continuous integration, CodeQL, dependency review, API container image and repository governance. The CI suite included 1,180 tests, zero failures, zero skips, a three-member MongoDB replica-set HTTP acceptance test and browser workspace contract tests.
- Canonical module catalogue remains 91 In progress / 0 Planned / 0 fully accepted / 0 verified complete. PPL-001 is a verified partial vertical slice, not whole-module acceptance.
- PPL-002 is being advanced in a separate mainline-based proposal. Its current increment is a pure policy foundation only; it is not an operational API or workspace.

### External research refresh — primary source verification

- 1EdTech's current standards portal groups Edu-API, LTI, CLR, Open Badges, CASE, Common Cartridge, QTI and Caliper as interoperable standards. ULMS should use versioned adapters and conformance fixtures rather than leak external identifiers into tenant-owned domain identity: https://standards.1edtech.org/ and https://www.1edtech.org/specifications
- LTI enables secure tool launch and exchange of user/course/role context; QTI 3.0 supports assessment content, test and results interchange. Apply these to LRN/INT/REC adapter boundaries: https://www.1edtech.org/standards/lti and https://www.imsglobal.org/spec/qti/v3p0/impl/
- WCAG 2.2 remains the W3C Recommendation for accessible web experiences across device types. Apply automated and manual accessibility acceptance to all 91 workspaces, including MAC/MAD: https://www.w3.org/TR/WCAG22/
- MongoDB Change Streams are available on replica sets and sharded clusters; consumers must be resumable, idempotent and tenant-authorized. This informs INT/OPS/MAD event pipelines: https://www.mongodb.com/docs/manual/changestreams/
- Open edX documents stable APIs, independently deployed applications and micro-frontends as decomposition strategies. ULMS can adopt the architectural lessons without copying its stack or changing the approved ULMS architecture: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html
- 1EdTech's own conformance process requires membership and certification; using a specification is not equivalent to certified conformance. ULMS must not claim certification without completing the relevant programme: https://www.1edtech.org/specifications

### Research-to-delivery controls

1. Keep a versioned standards register with specification version, final/draft status, owner, impacted modules and last review date.
2. Use released specifications for production interfaces; label drafts and candidate specifications explicitly.
3. Add contract tests and conformance fixtures at each external adapter boundary.
4. Maintain a privacy/data inventory and retention schedule per domain.
5. Add accessibility and AI-risk gates to module acceptance.
6. Do not claim compliance, certification, or production readiness based solely on documentation or policy helpers.


## Current mainline development checkpoint — PR #1012 and #1017 merged; COM-001 rebased proposal (22 December 2026)

- PR #1012 merged PPL-001 at `c4052927e234fe9818e7568a44bdf0e10ff88030`; all five exact-head workflows passed. It remains a partial vertical slice, not whole-module acceptance.
- PR #1017 merged PPL-002 policy foundation at `300dfe5cd98f0f70e2db3e900fb55436c8fbaa86`; all five exact-head workflows passed. It adds immutable profile normalization, employment lifecycle/date validation, affiliation constraints and privacy-conscious directory projection. It does not provide API, persistence, authorization, audit/outbox or Faculty workspace.
- COM-001 has been rebased onto the mainline containing both people increments. The older announcement branch used migration 0052, which conflicts with current mainline's academic timetables migration 0052. The current proposal allocates migration 0056 after communication preferences 0053, library catalog 0054 and student profiles 0055, and updates the migration registry and integration tests.
- The current COM-001 proposal mounts AnnouncementWorkspace on the current communications route and adds tenant-scoped listing, draft/scheduled creation, publish/withdraw lifecycle operations, optimistic version checks, strict schema/indexes and transactional outbox events. Scheduled publishing workers, authoritative audience membership/role resolution, delivery providers and full end-to-end acceptance remain open.
- Canonical catalogue remains 91 In progress / 0 Planned / 0 fully accepted / 0 verified complete. No policy-only or partial vertical slice is counted as a complete module.

### Standards-to-delivery verification refresh

1. 1EdTech's live standards portal identifies Edu-API, LTI, CLR, Open Badges, CASE, Common Cartridge, QTI and Caliper as current interoperability standards. Prioritize Edu-API/LTI/QTI/Caliper for the first higher-education integration adapters; keep K–12 OneRoster separate from higher-education Edu-API: https://standards.1edtech.org/
2. QTI 3.0.1 is a final release for digital exchange of assessment items, tests and results. Implement conformance fixtures at the assessment import/export boundary: https://www.imsglobal.org/spec/qti/v3p0/impl/
3. WCAG 2.2 remains the W3C Recommendation for web accessibility across device types. Add manual keyboard/screen-reader checks to automated tests for all 91 workspaces: https://www.w3.org/TR/WCAG22/
4. MongoDB Change Streams support subscriptions at collection, database and deployment scope on replica sets and sharded clusters. Design consumers for resumability, idempotency, backpressure and tenant authorization: https://www.mongodb.com/docs/manual/changestreams/
5. Open edX's current architecture documents stable APIs, independently deployed applications and micro-frontends. Adopt the decomposition lessons only; preserve ULMS's approved architecture and UX: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html
6. 1EdTech distinguishes using a specification from certified conformance; conformance requires the applicable membership and certification process. Do not claim ULMS conformance until independently verified: https://www.1edtech.org/specifications


## Live implementation and security follow-up — 2026-12-23

### Canonical catalogue re-read

The live development `docs/modules/catalog.md` was re-read from main. It reports **91 atomic modules; 91 In progress; 0 Planned; 0 fully implemented and verified; 0 verified complete**. The frontend data mirror `apps/web/src/module-catalog-data.ts` is the documented row-level mirror. A module's In progress status includes policy, contract, test, API, migration or UI slices and must not be interpreted as completion. Historical snapshots in prior dated entries are retained as history, not silently rewritten.

### Additional repository implementation inventory

The current development README and module catalogue document the following partial but substantive capabilities: React/Vite/Tailwind frontend foundations and responsive role/domain workspaces; NestJS/Fastify APIs; OIDC PKCE/JWKS/session foundations; trusted tenant context and tenant-scoped MongoDB collections; RBAC/ABAC and privileged access foundations; academic calendar/term, organization hierarchy, curriculum, course catalogue/offering, admissions/enrolment and timetable slices; learning course space, assignments/submissions, assessment/Gradebook, attendance/discussion/content policies; student profile API and workspace; finance reconciliation, scholarship/waiver and linked compensating-reversal policies; library catalogue/circulation/fines policy slices; notification/inbox/announcement foundations; analytics metric/search/export policy slices; MAC security/configuration/demo-data foundations; MAD health/tenant activity foundations; developer credential policy; PWA/IndexedDB/device foundations; MongoDB migrations, replica-set test topology and transactional outbox.

These are evidence of partial implementation only. The remaining lifecycle, worker, integration, UI, persistence, audit, replica-set HTTP, E2E, accessibility, production configuration and operational acceptance gaps remain module-specific.

### New source-level hardening increment

- PR #1012 merged the partial PPL-001 student profile API/workspace vertical slice. A subsequent CodeQL review comment identified an uncontrolled-input regular-expression performance risk in email validation.
- PR #1030 (`fix/ppl-001-email-validation-linear-20261223`) adds a deterministic bounded email parser and positive/negative/adversarial regression tests. It is intentionally draft pending API typecheck/build, focused tests, replica-set HTTP integration, exact-head CI, CodeQL, dependency review, API image and governance. Do not merge or count as accepted until checks pass.
- PR #1029 refund chronology remains draft. It is policy hardening only; atomic persistence/reservation, adapter verification, idempotent webhooks, ledger reversal/posting, reconciliation and replica-set/browser acceptance remain open.

### Open pull request discipline

At the 2026-12-23 recheck, 52 open development pull requests were returned and all 52 were drafts; there were no non-draft candidates for automatic merge. Do not convert drafts to ready or merge them simply to reduce backlog. Review each against exact-head CI, CodeQL, dependency review, API container build, MongoDB integration and explicit module acceptance.

### Research refresh

The 2026-12-23 global standards crosswalk delta records current primary-source checks for Edu-API/LTI, EWP, EUDI ARF, RFC 9700, WCAG 2.2/ISO status, GDPR principles, revised EU AI Act milestones, PCI DSS v4.0.1, ISO 20022:2026, MARC/BIBFRAME, Open edX and OpenTelemetry. It explicitly separates architecture guidance from certification, legal compliance and production acceptance.


## Companion execution evidence update — 2026-12-23

- Primary PR #1029 merged at `e517dc82751bf962efc87667e3e4cc912fa71166` with refund-policy timestamp chronology checks and regression tests. The companion has no corresponding refund-policy source/test path; no source-code port is claimed.
- Primary PR #1030 merged at `ef9b3cff4e31828ef7237b9249c47e904099805f` with bounded deterministic backend student-profile email validation. The companion has no corresponding student-profile service/test path; no source-code port is claimed.
- Primary PR #1031 merged at `8dccd9a7da28c8e72993420e84d3a050658276a2`. The refreshed global standards crosswalk and research/implementation audit were synchronized into the companion's existing research paths and verified byte-for-byte identical.
- Primary PR #1032 remains a draft frontend student-profile validation follow-up; the companion has no equivalent frontend contract/workspace. No source parity is claimed.
- Primary catalogue: 91 In progress / 0 Planned / 0 fully accepted / 0 verified complete. Companion catalogue remains independently governed at 75 In progress / 16 Planned. These are roadmap states, not acceptance counts.
- Research/documentation synchronization does not imply source-code, runtime or production parity. No whole module or live deployment is declared accepted.


### PR #1032 frontend contract validation update — 2026-12-23

- The PPL-001 frontend contract branch advanced to exact head `344968ba63d4df0f2a23b26b252b971841f57df9`. In addition to bounded deterministic email validation, response validation now rejects unsupported phone values; command and response contracts are aligned with the API's phone rules.
- The updated exact-head CI checks had not yet appeared at the latest verification. PR #1032 remains draft and unmerged. The original repository still has no equivalent frontend contract/workspace path, so no source mirror is applicable.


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
