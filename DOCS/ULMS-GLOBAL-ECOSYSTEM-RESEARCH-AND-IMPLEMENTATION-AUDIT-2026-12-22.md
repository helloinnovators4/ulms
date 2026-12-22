# ULMS global ecosystem research and implementation audit — 2026-12-22

**Audit date:** 2026-12-22  
**Primary repository:** developulms/ulms  
**Main baseline:** 39aaf54b987b13389fb9bd41c9253abaa5917701 (base SHA reported by current open PRs)  
**Companion repository:** helloinnovators4/ulms  
**Canonical module register:** docs/modules/catalog.md  
**Audit type:** repository-backed status and external ecosystem research; not a production-readiness, legal-compliance or standards-conformance certification.

## 1. Executive summary

ULMS is a multi-tenant, multi-dimensional university platform with a responsive React/PWA experience, NestJS/Fastify domain APIs, MongoDB-native persistence, governed identity/security, institutional integrations and platform-level MAC/MAD operations.

The current canonical catalogue contains **91 atomic modules across 16 workstreams: 74 In progress, 17 Planned, 0 fully implemented and accepted, and 0 verified complete**. These are catalogue delivery statuses, not percentages of production readiness. An In progress row may represent a policy helper, contract, UI/API slice, migration, tests or a partial vertical workflow.

The primary repository has substantial application and backend foundations. The recovered companion repository contains architecture-specific legacy API/security implementation and acceptance history. Both repositories are accessible to the connected GitHub accounts with admin/push permissions. Neither should be overwritten or treated as a byte-identical mirror.

Historical note: the earlier PR #936 and #937 branches were closed without merge after their useful work was reconciled into PR #940. PR #939 was also closed as a duplicate after PR #940 became the authoritative integration review. PR #940 remains open and is the current review path.
- **PR #936** is a 31-commit draft proposing seven partial increments (COM-001, LIB-002, LRN-004, LRN-006, REC-001, REC-002, REC-003) and a 73/18 catalogue count.
- **PR #937** is an 8-commit ready-for-review PR proposing a COM-001 policy foundation and a 67/24 count.
- Both use the same main base SHA and touch the same eight COM-001/catalogue/research paths. PR #936 already includes COM-001 in its broader seven-module proposal. Their catalogue and policy changes must be reconciled; do not merge both unchanged or treat either branch count as current main.
- At this audit snapshot, neither PR had returned combined commit-status records through the connected status endpoint. Required exact-head checks must be inspected before any merge decision.

## 2. Canonical 91-module register

The following counts were parsed directly from the row-level Markdown catalogue, not copied from historical audit summaries.

| Workstream | Total | In progress | Planned |
|---|---:|---:|---:|
| Platform and tenant foundations | 6 | 6 | 0 |
| Identity and access management | 8 | 8 | 0 |
| Academic administration | 8 | 8 | 0 |
| Learning operations | 8 | 5 | 3 |
| Grades and academic records | 5 | 1 | 4 |
| Student, staff and faculty | 5 | 3 | 2 |
| Finance and payments | 7 | 3 | 4 |
| Library services | 5 | 1 | 4 |
| Communication and notices | 5 | 4 | 1 |
| Master Admin Console | 5 | 3 | 2 |
| Master Admin Dashboard | 5 | 4 | 1 |
| Integration and orchestration | 5 | 5 | 0 |
| Developer ecosystem | 4 | 3 | 1 |
| Offline and device capabilities | 5 | 4 | 1 |
| Operations and reliability | 6 | 6 | 0 |
| Reporting, search and data insights | 4 | 2 | 2 |
| **Total** | **91** | **66** | **25** |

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

- Correct stale README/roadmap count references to the catalogue's current 66/25 baseline.
- Treat older dated audit documents and phase snapshots as historical, not current status authorities.
- Reconcile PR #936 and PR #937 because they overlap on COM-001 policy, module catalog, frontend catalogue data/integrity tests and the 22-Dec research file.
- Inspect exact-head checks and review the combined code diff before merging; no successful CI status was returned by the connected combined-status query at this checkpoint.
- Continue the existing in-progress modules while beginning planned modules with explicit dependencies and acceptance boundaries. Do not mark a module complete because its status changes from Planned to In progress.

## 9. Sources and repository evidence

Repository evidence:
- Canonical catalogue: https://github.com/developulms/ulms/blob/main/docs/modules/catalog.md
- Current README: https://github.com/developulms/ulms/blob/main/README.md
- Roadmap: https://github.com/developulms/ulms/blob/main/docs/roadmap/README.md
- PR #936: https://github.com/developulms/ulms/pull/936
- PR #937: https://github.com/developulms/ulms/pull/937
- Companion repository: https://github.com/helloinnovators4/ulms

This audit is a dated snapshot. Recompute the catalogue from row-level source data and refresh repository heads, PR states, workflow results and parity evidence before future status claims.


## PR overlap review — 2026-12-22 follow-up

A direct changed-file and patch comparison confirms that PR #936 and PR #937 both change the same eight paths: structured module catalogue data, catalogue integrity tests, frontend traceability, COM-001 module specification, canonical catalogue, 22-Dec research status, announcement policy source and announcement policy tests. Their patches are **not identical**. PR #936 changes 15 files and supplies a broader 172-line announcement policy plus 99 lines of focused tests while carrying six other module increments. PR #937 changes 8 files and supplies a shorter 38-line policy and 8-line test file; its catalogue and research changes do not match PR #936's 73/18 proposal. This is a substantive branch reconciliation, not a harmless duplicate PR. Preserve both sets of useful work, select one canonical COM-001 implementation, rebase/reconcile the seven-module increment, and rerun exact-head checks before merging either.


## 22 December 2026 — consolidated parallel-delivery checkpoint

The development repository merged [developulms/ulms#940](https://github.com/developulms/ulms/pull/940) as `745f3ece5420e552f8f616846118c844a119060c` after all five required exact-head workflows passed. The merged delivery carries eight partial increments in parallel: COM-001 announcement publication policy, LIB-002 digital library resources, LRN-004 assignment lifecycle, LRN-006 gradebook, REC-001 grade entry, REC-002 independent review, REC-003 results publication, and FIN-001 fee-schedule policy.

- Development main now records **91 modules / 74 In progress / 17 Planned / 0 fully implemented and verified** after PR #940 merged.
- The recovered repository synchronization merged in PR #327 as `f4684ed468e7f56ddc889ca139271cccb4caed9a`; both mainline catalogues now record 74 In progress / 17 Planned. These are roadmap labels only. None of the eight modules is complete or production accepted.
- PR #940 exact tested head: `5acaccf57932f6f8a355fe84d831ca6613301b0f`; merge commit: `745f3ece5420e552f8f616846118c844a119060c`.
- All five required exact-head workflows passed: ULMS CI, API container image, CodeQL, dependency review and repository governance.
- The PR fixes the stale 73/18 frontend traceability assertions and includes FIN-001 in the 74-module in-progress roll-up. Exact-head tests must confirm the fix before merge.
- Open review inventory at this checkpoint: development repository 61 open PRs (60 drafts, one ready-for-review: #940); recovered original repository 7 open PRs (all drafts). This is a point-in-time search result, not a statement that all draft branches are independently mergeable or conflict-free.

### Repository mirror correction

The recovered repository had two catalogue documents with conflicting status counts:
- Canonical `DOCS/ULMS-91-Module-Catalog.md`: 91 rows, 74 In progress / 17 Planned.
- Lowercase duplicate `docs/modules/catalog.md`: 91 rows, 57 In progress / 34 Planned.

The lowercase duplicate has now been synchronized on branch `docs/dual-repo-global-research-reconcile-20261222` to the canonical DOCS catalogue. This corrects a documentation inconsistency only; it does not change module implementation status or prove code parity. The PR should verify both documents have identical row order, dependencies, statuses and acceptance text.

### Additional primary-source research validated 22 December 2026

| Domain | Primary source | ULMS engineering implication |
|---|---|---|
| Learning interoperability | 1EdTech Standards Portal: https://standards.1edtech.org/ | Implement Edu-API for higher-education enterprise data, LTI 1.3 Advantage for tool launches and grade services, QTI for assessments, Caliper for learning events, CASE for competency frameworks, and CLR/Open Badges for portable learner records. Certification is distinct from implementing a standard. |
| Identity federation | OpenID Connect Core: https://openid.net/specs/openid-connect-core-1_0.html | Keep authentication claims, issuer discovery, audience, nonce, key rotation and session lifecycle validation in a provider adapter boundary. |
| OAuth security | IETF RFC 9700: https://www.rfc-editor.org/rfc/rfc9700.html | Apply current OAuth security BCP, including PKCE, strict redirect handling, token replay protections and safe refresh-token lifecycle. |
| Application security | OWASP ASVS 5.0.0: https://asvs.owasp.org/ | Map security requirements to versioned, testable controls and attach evidence; do not claim certification. |
| Security management | ISO/IEC 27001:2022: https://www.iso.org/standard/27001 | Maintain risk assessment, control ownership, incident, supplier and continual-improvement processes around the platform. |
| Privacy management | ISO/IEC 27701:2025: https://www.iso.org/standard/27701 | Model controller/processor roles, processing records, privacy risk, retention and accountability. |
| EU data protection | European Commission GDPR principles: https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en | Enforce purpose limitation, minimisation, retention limits, transparency and accountability across academic, HR, finance and analytics data. |
| Accessibility | W3C WCAG 2.2: https://www.w3.org/TR/2024/REC-WCAG22-20241212/ | Treat WCAG 2.2 AA as the engineering target; automate where possible and retain manual keyboard, screen-reader, zoom/reflow and mobile checks. |
| European mobility | Erasmus Without Paper: https://erasmus-plus.ec.europa.eu/european-student-card-initiative/ewp/how-it-works | Keep the university's mobility system authoritative and connect through versioned partner APIs for nomination, learning agreements and mobility confirmations. |
| Finance messaging | ISO 20022:2026: https://www.iso.org/standard/20022-1 | Use canonical payment message mapping at provider/bank adapters; retain internal ledger invariants and reconciliation independently of provider formats. |
| Currency metadata | ISO 4217: https://www.iso.org/standard/64758.html | Validate currency membership and minor-unit exponent from a maintained registry; a three-letter regex alone is insufficient. |
| Data persistence | MongoDB transactions: https://www.mongodb.com/docs/manual/core/transactions/ | Use replica-set transactions only for genuine cross-document invariants; design idempotent retries and contention tests. |
| Event delivery | MongoDB change streams: https://www.mongodb.com/docs/manual/changestreams/ | Build resumable, idempotent consumers with durable checkpoints and replay controls. |
| AI regulation | EU AI Act timeline: https://ai-act-service-desk.ec.europa.eu/en/ai-act/timeline/timeline-implementation-eu-ai-act | Classify each education AI use case by intended purpose and risk; the current Commission timeline reflects staged applicability, including 2 December 2027 for certain high-risk education uses after the 2026 political agreement. Re-check the law before release. |

### Implementation priority resulting from this research

1. Preserve the existing MongoDB-native tenant-scoped repository boundary and complete the authenticated trusted-tenant path before exposing additional tenant-owned routes.
2. Keep MAC/MAD as first-class shared platform workspaces with the same authorization, audit, tenant and configuration services.
3. Build standards adapters behind versioned provider contracts; never let partner formats become the internal source of truth.
4. Complete lifecycle workflows in dependency order: identity and tenant context, domain APIs, real workspace journeys, transactional audit/outbox, negative tests, replica-set and browser acceptance.
5. Keep accessibility, offline data minimisation, device binding, conflict handling and observability in each relevant module's acceptance criteria.
6. Treat AI governance, data protection and retention as platform-wide controls, not isolated AI module checklists.

This update is a repository and standards research checkpoint, not a legal opinion, certification, production-readiness declaration or live module acceptance.
