# ULMS global ecosystem research and implementation audit — 2026-12-21 refresh

**Audit date:** 2026-12-21  
**Development repository:** `developulms/ulms`, default branch `main`  
**Audited development main commit:** `421701bc0c433a20ba3568c33c61591ec1681ec3`  
**Recovered repository:** `helloinnovators4/ulms`, default branch `main`  
**Audited recovered main commit:** `8742782506cc53a8f9790db5608d60594a119759`

This is an additive evidence and research refresh. It does not replace the canonical module catalogue, merge either repository, or claim production acceptance.

## 1. Corrected programme status and source-of-truth discrepancies

The current development repository catalogue at `docs/modules/catalog.md` declares **91 atomic modules: 40 In progress, 51 Planned, 0 fully implemented and verified**. The module catalog is the current row-level status source for that repository.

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
