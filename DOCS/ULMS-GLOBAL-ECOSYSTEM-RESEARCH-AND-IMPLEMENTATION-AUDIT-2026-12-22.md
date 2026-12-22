# ULMS global ecosystem research and implementation audit — 2026-12-22

**Audit date:** 2026-12-22  
**Primary repository:** developulms/ulms  
**Current primary mainline baseline:** e079f0e6d9a6dc845cc19642a70efc1c9d47e43e (PR #982 merge); **PR #976 baseline:** 6b29dcc5894bc422a1ac73126a89b136f1c9ec46; **PR #970 baseline:** b28e95a0f5e02e57dc13c3d0992685e16d244dd7; **PR #967 baseline:** dd8e8cf51f22f6d2b909edf541a19942a9a4bae9; **PR #958 baseline:** 5c0cfe85c660ad25343b2c78bac1e84df0f0b83a; **PR #955 baseline:** 3a66296b889a1f9194c4bfa3de09556e792f3419; **PR #953 baseline:** 10cb1bb9847c45ebab0583322443ec57c6d61212; **PR #952 baseline:** 78d089429e028764f051a5e2fc062025288697e3; **PR #951 baseline:** 814b380f976340e939defae849c599975c7d5f80; **PR #950 baseline:** fc5c97a8335a8539a3a38316b6d408b0adf3ac90; **pre-PR #940 baseline:** 09c8894dab627571cbac280664341c82a1d54638  
**Companion repository:** helloinnovators4/ulms  
**Canonical module register:** docs/modules/catalog.md  
**Audit type:** repository-backed status and external ecosystem research; not a production-readiness, legal-compliance or standards-conformance certification.

## 1. Executive summary

ULMS is a multi-tenant, multi-dimensional university platform with a responsive React/PWA experience, NestJS/Fastify domain APIs, MongoDB-native persistence, governed identity/security, institutional integrations and platform-level MAC/MAD operations.

The primary development mainline now includes PR #950 (REC-005 transcript snapshot policy), PR #951 (PPL-005 people document governance), PR #952 (FIN-003 payment events), PR #953 (OFF-003 offline synchronization policy), PR #955 (LIB-003 circulation/loan policy), PR #958 (MAC-001 tenant command authorization), PR #967 (LRN-001 course spaces), PR #968 (MAC-003 security-policy command foundation) and PR #970 (LIB-005 fines/charges assessment policy), and records **87 In progress / 4 Planned / 0 fully accepted / 0 verified complete** after PR #970. The companion repository's own local mirrored catalogue remains at **75 In progress / 16 Planned**; this is a repository-specific status snapshot, not evidence that primary-only code is present here. These are programme labels, not evidence that the companion contains the primary-only code or that any whole module is accepted. These are catalogue delivery statuses, not percentages of production readiness. An In progress row may represent a policy helper, contract, UI/API slice, migration, tests or a partial vertical workflow.

The primary repository has substantial application and backend foundations. The recovered companion repository contains architecture-specific legacy API/security implementation and acceptance history. Both repositories are accessible to the connected GitHub accounts with admin/push permissions. Neither should be overwritten or treated as a byte-identical mirror.

The repository programme checkpoint after the 22 December documentation merge is:

- **PR #938** merged to main (commit 09c8894dab627571cbac280664341c82a1d54638): global ecosystem research, canonical module index, planned-module backlog and FIN-001 acceptance specification.
- **PR #940** superseded PR #939 and merged eight partial increments: COM-001, LIB-002, LRN-004, LRN-006, REC-001, REC-002, REC-003 and FIN-001. The merge commit is `745f3ece5420e552f8f616846118c844a119060c`; its post-merge workflows passed CI, CodeQL, dependency review, API container build and repository governance.
- **PR #945** merged FIN-002 Student billing and account ledger at `27c77edfabba12091295ffe19be69a9cef9915f6`. Its first exact-head CI run exposed stale catalogue assertions and failed; PR #948 corrected the catalogue baseline and passed exact-head CI, CodeQL, dependency review, API container and governance. FIN-002 remains partial: no persistence, authenticated APIs, transactional audit/outbox, provider settlement or Finance workspace is claimed.
- **PR #950** merged REC-005 Academic transcript management at `fc5c97a8335a8539a3a38316b6d408b0adf3ac90`; all five exact-head workflows passed.
- **PR #951** merged PPL-005 People documents and credentials at `814b380f976340e939defae849c599975c7d5f80`; all five exact-head workflows passed.
- **PR #936** and **PR #937** are overlapping earlier draft branches. PR #939 carries the selected changes onto a fresh main-based branch; do not merge the earlier branches independently without reconciling duplicate COM-001/catalogue paths.
- An earlier PR #940 pull-request CI run failed on a stale catalogue assertion before the final head was updated. The final merged main commit subsequently passed the push-triggered CI and all four other required workflows. The earlier failed run is retained as historical evidence, not the current mainline status.
- No module is promoted to fully implemented or verified complete by these catalogue updates.
## 2. Canonical 91-module register

The following counts were parsed directly from the row-level Markdown catalogue, not copied from historical audit summaries.

| Workstream | Total | In progress | Planned |
|---|---:|---:|---:|
| Platform and tenant foundations | 6 | 6 | 0 |
| Identity and access management | 8 | 8 | 0 |
| Academic administration | 8 | 8 | 0 |
| Learning operations | 8 | 7 | 1 |
| Grades and academic records | 5 | 5 | 0 |
| Student, staff and faculty | 5 | 5 | 0 |
| Finance and payments | 7 | 6 | 1 |
| Library services | 5 | 3 | 2 |
| Communication and notices | 5 | 5 | 0 |
| Master Admin Console | 5 | 4 | 1 |
| Master Admin Dashboard | 5 | 4 | 1 |
| Integration and orchestration | 5 | 5 | 0 |
| Developer ecosystem | 4 | 3 | 1 |
| Offline and device capabilities | 5 | 5 | 0 |
| Operations and reliability | 6 | 6 | 0 |
| Reporting, search and data insights | 4 | 2 | 2 |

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

- Correct README/roadmap/module-register count references to the reconciled 73/18 candidate baseline; main remains 66/25 until PR #939 merges.
- Treat older dated audit documents and phase snapshots as historical, not current status authorities.
- PR #939 consolidates the 15-file parallel-module batch from PR #936, including COM-001, LIB-002, LRN-004, LRN-006 and REC-001–003; PR #937 remains a draft overlap branch and must not merge independently.
- Run exact-head CI/security checks on PR #939 before merge; no module is accepted by the catalogue status change alone.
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

The companion repository's local canonical catalogue remains 75 In progress / 16 Planned, while primary development mainline is now 82 In progress / 9 Planned after PR #958. The companion's canonical uppercase catalogue is the source for its local lowercase duplicate; the duplicate was synchronized byte-for-byte in PR #331. FIN-002, REC-005, PPL-005, FIN-003 and OFF-003 are policy foundations only, not complete end-to-end workflows. REC-005, PPL-005 and OFF-003 primary-only policy code has not yet been ported into the companion source tree.


## 12.22 late checkpoint — FIN-002 and refreshed global research

### Mainline and active delivery

- PR #940 is merged to `main` at `745f3ece5420e552f8f616846118c844a119060c`.
- Its merge commit's push workflows passed: ULMS continuous integration, CodeQL, dependency review, API container image and repository governance.
- Mainline catalogue after PR #940: 74 In progress / 17 Planned.
- FIN-002 is on primary mainline through PR #945: append-only student-account ledger validation, minor-unit debit/credit arithmetic, duplicate/idempotency checks, immutable entries and one-time compensating reversals. The module remains partial; tenant persistence, database uniqueness under concurrency, audit/outbox, APIs and browser/replica-set acceptance remain outstanding.
- REC-005 is on primary mainline through PR #950: deterministic immutable transcript snapshot policy with tenant binding and SHA-256 integrity verification; storage, signing, issuer authorization, revocation/reissue, workspaces and replica-set/browser acceptance remain open.
- PPL-005 is on primary mainline through PR #951: tenant-bound document metadata, quarantine, independent release and terminal revocation policy; encrypted storage, scanning, retention enforcement, issuer-signed credential verification and user workflows remain open.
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

The original `helloinnovators4/ulms` repository remains a separate parity target. The current connected GitHub session has not yet established a verified file-by-file parity snapshot for its default branch. Do not infer it is identical to `developulms/ulms`, and do not overwrite it. Reconcile by stable module IDs, commit histories, architecture decisions, API contracts, tests and acceptance evidence; preserve unique legacy work.



## Cross-repository checkpoint and standards refresh — 22 December 2026

### Repository-specific status

- Primary `developulms/ulms` mainline: `5c0cfe85c660ad25343b2c78bac1e84df0f0b83a`; canonical 91-module catalogue 82 In progress / 9 Planned; 0 fully accepted or verified.
- Recovered `helloinnovators4/ulms` mainline latest inspected commit: `f9d5f232342e3f119f09a760173d30dc23a6c68d`; its uppercase catalogue mirror currently records 75 In progress / 16 Planned. The lowercase duplicate is byte-identical after PR #331; it is not yet a full mirror of primary's 80/11 register.
- Primary-only REC-005 and PPL-005 policy increments are merged but have not yet been ported to the companion source tree. Do not infer code parity from a shared module ID or catalogue label.
- Companion repository retains distinct OIDC/JWKS authentication, trusted tenant membership/context, deny-by-default authorization, tenant/platform audit evidence, MongoDB migration and raw-driver boundaries, multi-member replica-set Gradebook transaction/failover tests, MAC/MAD workspaces and its 38-destination navigation. Preserve these source/test/acceptance assets.
- The legacy 32-module delivery register, 38 workspace destinations and 91 atomic module catalogue are distinct inventories. The two repositories' Node/pnpm baselines and `DOCS/` versus `docs/` roots are also different; do not copy manifests or trees wholesale.
- The last full path-level parity snapshot in the register is historical (12-21). No new recursive tree comparison or semantic/runtime parity run is claimed in this checkpoint.

### Standards refresh

- 1EdTech standards portal: Edu-API, LTI, QTI, CASE, Caliper, CLR and Open Badges: https://standards.1edtech.org/
- LTI 1.3 / LTI Advantage service model: https://www.1edtech.org/standards/lti
- QTI assessment portability: https://www.1edtech.org/standards/qti
- Caliper learning-event vocabulary: https://www.1edtech.org/standards/caliper
- Open Badges 3.0 final release (June 2026): https://www.imsglobal.org/spec/ob/v3p0
- OAuth 2.0 security BCP RFC 9700 and browser-app BCP RFC 10017 (August 2026): https://www.rfc-editor.org/rfc/rfc9700.html ; https://www.rfc-editor.org/rfc/rfc10017.html
- NIST CSF 2.0: https://www.nist.gov/publications/nist-cybersecurity-framework-csf-20
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- GDPR principles: https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en
- EU AI Act amended implementation timeline: https://ai-act-service-desk.ec.europa.eu/en/ai-act/timeline/timeline-implementation-eu-ai-act
- OpenAPI 3.2.1 is listed as the latest published specification line: https://spec.openapis.org/oas/
- MongoDB replica-set transactions, production considerations and change streams: https://www.mongodb.com/docs/manual/core/transactions/ ; https://www.mongodb.com/docs/manual/core/transactions-production-consideration/ ; https://www.mongodb.com/docs/manual/changestreams/
- OpenTelemetry semantic conventions: https://opentelemetry.io/docs/specs/semconv/

The updated research is an implementation reference, not a claim of standards certification or legal compliance. Re-check the applicable AI Act timeline and other standards at the point of product release.


## Post-PR #953 global status — 22 December 2026

Primary development mainline is now 80 In progress / 11 Planned after PR #953 merged OFF-003 at `10cb1bb9847c45ebab0583322443ec57c6d61212`. The 91-module programme still has zero fully accepted and zero verified complete modules. PR #955 is open for LIB-003 and proposes 81/10; it is not merged and no acceptance is claimed.

The recovered companion repository's local catalogue remains 75/16. Its source, tests and acceptance assets remain distinct and must be preserved. The REC-005, PPL-005 and OFF-003 policy increments are primary-only until a stable-ID crosswalk and companion-specific tests are completed.


## Post-PR #955 and MAC-001 proposal — 22 December 2026

Primary development mainline is now 81 In progress / 10 Planned after PR #955 merged LIB-003 at `3a66296b889a1f9194c4bfa3de09556e792f3419`. The 91-module programme still has zero fully accepted and zero verified complete modules.

PR #958 merged MAC-001 tenant administration command authorization at `5c0cfe85c660ad25343b2c78bac1e84df0f0b83a`. All five exact-head workflows passed. Its policy requires platform-scoped tenant-management grant context, fresh phishing-resistant MFA for requester and independent approver, exact approval binding to target tenant/action/version, reason, idempotency and ten-minute expiry. It does not execute tenant provisioning/lifecycle or provide the complete MAC workspace.

The recovered companion local catalogue remains 75/16. Its source, tests and acceptance assets remain distinct and must be preserved. FIN-003, REC-005, PPL-005, OFF-003 and LIB-003 are primary-only policy increments until a stable-ID crosswalk and companion-specific tests are completed.


## Post-PR #958 current primary status — 22 December 2026

Primary development mainline is now 82 In progress / 9 Planned after PR #958 merged MAC-001 at `5c0cfe85c660ad25343b2c78bac1e84df0f0b83a`. All five exact-head workflows passed. The 91-module programme still has zero fully accepted and zero verified complete modules.

The recovered companion local catalogue remains 75/16. FIN-003, REC-005, PPL-005, OFF-003, LIB-003 and MAC-001 are primary-only partial increments until a stable-ID crosswalk and companion-specific tests are completed.


## Cross-repository status addendum — post-PR #967

Primary mainline is now 85 In progress / 6 Planned after PR #967 merged the LRN-001 student course-space API/UI slice at `dd8e8cf51f22f6d2b909edf541a19942a9a4bae9`. All five exact-head workflows passed. LRN-001 remains partial: instructor workspace, course content/resources, attendance, discussions, assessment, gradebook integration, LTI, browser E2E and replica-set acceptance remain outstanding.

The companion repository remains at its local 75/16 catalogue. Its PR #333 parity documentation recorded the prior 82/9 primary checkpoint and has now been superseded by this post-PR #967 status note. PR #968 merged MAC-003 on the primary at 86/5; all five exact-head workflows passed. No source-code parity or acceptance claim is made for the companion.


## Cross-repository status addendum — post-PR #968

Primary mainline is now 86 In progress / 5 Planned after PR #968 merged MAC-003 at `50eac33621e1434a22269b26f20298f1d0eb9877`. All five exact-head workflows passed. MAC-003 is a partial privileged command-authorization policy foundation; durable policy registry, persisted approvals/quorum, transactional audit/outbox, enforcement propagation, simulation/rollback, complete MAC workspace and replica-set/browser acceptance remain outstanding.

PR #967 previously merged LRN-001's partial student course-space API/UI increment. The companion repository remains at its local 75/16 catalogue and has not received either primary source-code increment. The parity documentation update is not a source-code synchronization or runtime acceptance claim.


## Current primary and companion checkpoint — 22 December 2026

Primary development mainline: `b28e95a0f5e02e57dc13c3d0992685e16d244dd7` (PR #970). Catalogue: 91 modules / 16 workstreams / 87 In progress / 4 Planned / 0 fully accepted / 0 verified complete. The four Planned modules are MAD-001, DEV-002, ANA-003 and ANA-004.

Recent partial mainline increments:
- PR #967 LRN-001 student course spaces — merged at `dd8e8cf51f22f6d2b909edf541a19942a9a4bae9`; all five exact-head workflows passed.
- PR #968 MAC-003 privileged security-policy command authorization — merged at `50eac33621e1434a22269b26f20298f1d0eb9877`; all five exact-head workflows passed.
- PR #970 LIB-005 deterministic tenant-bound fine/charge assessment — merged at `b28e95a0f5e02e57dc13c3d0992685e16d244dd7`; all five exact-head workflows passed.

Companion repository `helloinnovators4/ulms`: PR #333 merged the parity documentation at `a7822a1e5bc67522e5980ec63a78bdff28fd4bb0`. Its independent canonical catalogue remains 75 In progress / 16 Planned. The repositories are not code-identical. Preserve unique companion implementation/tests and reconcile each stable module ID and dependency independently.


## Cross-repository status addendum — post-PR #970 (22 December 2026)

Primary `developulms/ulms` mainline is `b28e95a0f5e02e57dc13c3d0992685e16d244dd7` after PR #970 merged LIB-005. The primary 91-module catalogue records **87 In progress / 4 Planned / 0 fully accepted / 0 verified complete**. PR #973 proposes DEV-002 API credential metadata, request-evaluation and revocation policy, with a branch proposal of 88/3; the PR is open and exact-head workflows are not yet visible. Do not report DEV-002 as merged or accepted.

The companion local canonical catalogue remains **75 In progress / 16 Planned**. PR #334 most recently updated the companion documentation to post-PR #968 status; this addendum supersedes that primary status snapshot. No primary-only source-code increment is automatically considered present in the companion. LRN-001, MAC-003 and LIB-005 require companion-specific design mapping, implementation, security tests and replica-set/browser acceptance before local status changes.

### Standards research refresh

The current primary research audit contains the full standards and architecture crosswalk. Key current references include 1EdTech Edu-API (higher-education organizations/courses/enrollments/outcomes), LTI 1.3/Advantage (secure tool launches and grade services), QTI 3.0 (assessment interchange), CASE 1.1 (competencies/outcomes), Caliper (learning activity events), CLR/Open Badges and Europass European Digital Credentials for Learning. GDPR principles require purpose limitation, data minimisation and storage limitation by design. WCAG 2.2 remains the frontend accessibility target. The European Commission's current AI Act timeline applies generally from 2 August 2026, with high-risk education-use rules scheduled from 2 December 2027 following the Omnibus changes. MongoDB replica-set transactions, schema validation and unique/partial/TTL index guidance remain the persistence baseline. These sources guide design; they do not certify legal or standards compliance.

Primary references:
- https://www.1edtech.org/standards/edu-api
- https://www.1edtech.org/standards/lti
- https://www.imsglobal.org/spec/qti/v3p0/impl/
- https://www.1edtech.org/standards/case
- https://www.1edtech.org/standards/details
- https://europass.europa.eu/en/european-digital-credentials-learning
- https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en
- https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai
- https://www.w3.org/TR/wcag/
- https://www.mongodb.com/docs/manual/core/transactions/


## Cross-repository status addendum — PR #975 and PR #976 (22 December 2026)

The primary mainline remains b28e95a0f5e02e57dc13c3d0992685e16d244dd7 after PR #970 merged LIB-005, with **87 In progress / 4 Planned / 0 fully accepted / 0 verified complete**. The companion's independent catalogue remains **75 In progress / 16 Planned**.

Two independent primary proposals are open against the same 87/4 baseline:
- PR #975 — DEV-002 tenant-scoped API credential policy foundation; proposes 88/3. It does not yet create a durable credential registry, reveal/generate secrets, enforce gateway quotas, integrate IAM-005 approval, or provide a developer portal.
- PR #976 — MAD-001 serving API liveness/readiness view; proposes 88/3. It validates no-store, credential-free checks against the existing API probes and explicitly limits claims to the serving API instance.

PR #973 was closed as superseded by PR #975. PR #971 was closed because its LRN-001 changes duplicated the already-merged PR #967. The two active proposals are not additive until a first merge and a fresh-base reconciliation of the second. Do not sum the proposal counts or claim companion parity.

The companion repository has not received the source-code increments in PR #975 or PR #976. Preserve its 75/16 local status and architecture-specific code, security, Gradebook and replica-set acceptance evidence until a stable-ID crosswalk, subsystem mapping, companion implementation and companion-specific tests are completed.


## Current primary/companion checkpoint — post-PR #976 (22 December 2026)

Primary mainline `developulms/ulms` is at `6b29dcc5894bc422a1ac73126a89b136f1c9ec46` after PR #976 merged the partial MAD-001 live health view. The primary 91-module register is **88 In progress / 3 Planned / 0 fully accepted / 0 verified complete**. The companion's independent catalogue remains **75 In progress / 16 Planned**.

PR #979 is the fresh-main DEV-002 proposal (89/2) and is not merged. Its current policy scope covers trusted actor/tenant/platform context, environment-bound non-secret key prefixes, digest-only credential metadata, explicit scopes, constant-time digest comparison, quota-window evaluation and optimistic revocation. Secure token generation/delivery, durable storage, atomic quota reservation, API gateway enforcement, audit/outbox, KMS/pepper lifecycle and portal UI remain open. PR #978 is a draft MAD-001 policy proposal; PR #975 and #977 were closed as superseded. PR #976 is merged and limited to the serving API's liveness/readiness overview.

### Current global research implications

1EdTech Edu-API, LTI, QTI, Caliper, CASE, CLR and Open Badges remain complementary interoperability contracts; Erasmus Without Paper remains the mobility exchange foundation. GDPR principles must be operationalized through purpose limitation, minimization, retention, access, accountability and security controls. The EU AI Act's education Annex III applies to specified intended uses, not all educational AI; classification must be purpose-based with human oversight and traceability. WCAG 2.2 remains the accessibility target. MongoDB replica-set transactions, schema validation, tenant-scoped indexes and idempotent outbox processing remain core implementation requirements.

Current primary references:
- https://standards.1edtech.org/
- https://erasmus-plus.ec.europa.eu/european-student-card-initiative/ewp
- https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en
- https://eur-lex.europa.eu/eli/reg/2024/1689/2026-07-27/eng
- https://ai-act-service-desk.ec.europa.eu/en/education-and-vocational-training
- https://www.w3.org/TR/WCAG22/
- https://www.mongodb.com/docs/manual/core/transactions/

The companion catalogue remains 75/16 because this documentation update does not port primary-only code or prove module acceptance. Preserve the companion's distinct architecture, security and Gradebook history during reconciliation.


## Current global implementation and parity checkpoint — post-PR #982 (22 December 2026)

The primary `developulms/ulms` mainline is now at `e079f0e6d9a6dc845cc19642a70efc1c9d47e43e` after PR #982 merged DEV-002. The canonical primary 91-module catalogue records **89 In progress / 2 Planned / 0 fully accepted / 0 verified complete**. The two remaining Planned modules are ANA-003 Secure export and scheduled report delivery, and ANA-004 Cross-domain search and discovery.

PR #982 passed all five exact-head workflows (CI, CodeQL, dependency review, API container build and repository governance). The merged increment is a partial policy foundation: tenant/platform-scoped digest-only credential metadata, strict persisted-record validation, constant-time digest comparison, trusted tenant/platform/environment/scope/validity checks, bounded quota-window evaluation and optimistic reasoned revocation. It does not generate or deliver secrets, persist a credential registry, integrate KMS, atomically reserve distributed quotas, enforce credentials at the gateway, rotate/cache-invalidate keys, or provide transactional audit/outbox and developer portal workflows.

PR #976 merged the first MAD-001 serving-API health-view slice at `6b29dcc5894bc422a1ac73126a89b136f1c9ec46`; it shows no-store liveness/readiness checks for the serving API instance and is not fleet-wide health monitoring. PR #978's separate snapshot-policy proposal and PR #979's stale DEV-002 branch were closed without merge. No closed proposal is counted as delivery.

The companion `helloinnovators4/ulms` local canonical catalogue remains **75 In progress / 16 Planned**. PR #335 merged documentation-only parity at `b653c42fcc11bf6f8c35b210fc4f1220cd049b8c`; it did not port primary-only source code. Stable-ID reconciliation, companion-specific design, tenant isolation, tests and acceptance remain required before local status changes.

### Remaining Planned-module research and delivery order

- **ANA-003 — Secure export and scheduled report delivery** depends on ANA-001 and COM-003. Research priorities: export-time record-level authorization, tenant-scoped recipient allowlists, signed expiring download links, encrypted-at-rest/transit artifacts, bounded export sizes, malware scanning where applicable, retention/automatic deletion, delivery idempotency, immutable audit and safe scheduled execution. Do not treat a report-definition policy as authorization to export data.
- **ANA-004 — Cross-domain search and discovery** depends on IAM-004 and PLT-001. Research priorities: tenant/record-level authorization at query time, permission-aware indexing and deletion, stable source provenance, PII minimisation, index freshness and rebuildability, query budgets, abuse controls and a clear separation between semantic relevance and access control. Vector/semantic retrieval must never bypass the same authorization predicates used by source records.
- Both modules remain Planned on primary mainline. Their dependencies and data ownership must be inspected before any implementation changes their catalogue status.


## Post-PR #986, #988 and #989 global research/parity checkpoint — 22 December 2026

Primary `developulms/ulms` mainline now records **89 In progress / 2 Planned / 0 fully accepted / 0 verified complete** after PR #986 merged DEV-002 registered-scope and strict-input hardening at `2095b8f5be329a43eb0cd05a9611fbf85dd32e9b`. The final exact-head CI, CodeQL, dependency review, API container and repository-governance workflows passed. PR #982 delivered the original tenant/platform credential policy; PR #986 added current registered-scope checks, strict enumerable-data/dense-array validation, immutable validated snapshots and revocation chronology. DEV-002 remains partial.

PR #989 added MAD-001 aggregate health-snapshot evaluation; PR #976's serving-API liveness/readiness UI remains partial. Neither completes fleet-wide telemetry, worker/provider probes, SLI/SLO history, durable alerts, capacity or incident lifecycle. PR #988 added specifications for ANA-003 secure export and ANA-004 cross-domain search; both remain Planned.

The companion `helloinnovators4/ulms` catalogue remains **75 In progress / 16 Planned**. These primary changes are not companion implementation. The [global standards and architecture crosswalk](ULMS-GLOBAL-ECOSYSTEM-STANDARDS-CROSSWALK-2026-12-22.md) is mirrored in this repository and maps the 16 workstreams to education, identity, mobility, credentials, finance, library, accessibility, privacy/AI, MongoDB, observability and LMS extension standards. It is design research, not a certification or compliance claim.


## Primary mainline follow-up — 22 December 2026 (after PR #993)

This follow-up supersedes the earlier primary 89/2 checkpoint in this document. The current primary development mainline is `developulms/ulms` at `1c35f3d76940603c34ce9ef8d1aa744fef47e8fe`, with **90 In progress / 1 Planned / 0 fully accepted / 0 verified complete**. PR #993 merged ANA-004's first tenant-safe cross-domain search policy slice. Its exact-head CI, CodeQL, dependency review, API container image and repository governance checks all passed.

### ANA-004 — merged partial implementation

The primary implementation now includes trusted-context bounded literal query planning, tenant/resource/classification constraints, safe immutable index projections, source-version ordering and candidate validation that still requires fresh source-record authorization. It is not a production search service: index backend/mapping, durable outbox ingestion and tombstones, IAM-004 adapter, authenticated API, React workspace, ranking/facets/autocomplete, source hydration, telemetry, replica-set and browser acceptance remain outstanding.

### ANA-003 — active primary proposal

Primary PR #999 proposes a secure-export request and execution-reauthorization policy foundation. Its proposal branch changes the proposed catalogue to **91 In progress / 0 Planned**, but mainline remains 90/1 until merge. The policy validates trusted tenant/report permissions, CSV/XLSX/PDF formats, opaque recipients, idempotency, row/byte/retention bounds, schedules, independent approval for confidential/aggregate exports, approval-reference binding, current authorization and cohort thresholds. It does not implement durable export jobs, transactional outbox/worker, encrypted object storage/KMS, download grants, COM-003 delivery, cancellation/deletion, API/UI or production acceptance. Exact-head checks are not yet confirmed passing.

### Companion repository status and parity

The companion `helloinnovators4/ulms` remains at **75 In progress / 16 Planned / 0 fully accepted / 0 verified complete**. PR #338 merged documentation-only parity and the whole-ecosystem standards crosswalk. No ANA-004 or ANA-003 primary source code has been ported into the companion. The local catalogue remains independent until companion-specific code, tests, tenant isolation, MongoDB replica-set and browser acceptance evidence justify a status change.

The global research baseline continues to cover all 16 ULMS workstreams and their interoperability, identity, mobility, credentials, accessibility, privacy/AI governance, MongoDB, PWA/offline, observability and LMS extension dependencies. See the mirrored [global standards and architecture crosswalk](ULMS-GLOBAL-ECOSYSTEM-STANDARDS-CROSSWALK-2026-12-22.md). This is research and repository evidence, not a certification of legal compliance, standards conformance or production readiness.
