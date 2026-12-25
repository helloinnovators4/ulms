# ULMS global ecosystem research refresh and implementation checkpoint — 2026-12-25

**Scope:** whole 91-module university technology ecosystem, 16 workstreams, dual-repository implementation and global technical research.
**Primary repository:** https://github.com/developulms/ulms
**Companion repository:** https://github.com/helloinnovators4/ulms

> This is a repository and research checkpoint, not a production deployment report, legal opinion, standards certification or full-module acceptance claim.

## 1. Programme status

The canonical module catalogue contains 91 unique modules across 16 workstreams. Current status in both repositories: **91 In progress / 0 Planned / 0 whole modules verified complete**. This programme classification is intentionally conservative: partial code, policies, documentation or green pull requests do not by themselves establish a complete operational module.

The catalogues were updated with current-main PLT-003 and PLT-006 implementation evidence. Both remain In progress.

## 2. Whole-ecosystem research map

### Comparative platform research

- **Moodle:** study its application-core/plugin model, extension lifecycle, common permission/configuration/upgrade conventions and the separation between core and extensions. ULMS should use the architectural lesson—stable extension contracts and lifecycle governance—without inheriting Moodle's runtime or depending on its APIs. Source: https://docs.moodle.org/dev/Moodle_architecture
- **Open edX:** study the LMS/Studio split, independently deployed applications, React micro-frontends, background workers, course authoring and analytics. The lesson is to separate bounded capabilities and frontends while preserving stable internal contracts. Sources: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html and https://docs.openedx.org/en/latest/developers/concepts/platform_overview.html
- **Frappe Education / ERPNext:** study its integrated coverage of student and teacher records, admissions, fees, course scheduling, exams and student self-service. The lesson is lifecycle breadth and shared institutional records; ULMS should own its own domain model, service layer and accounting/finance workflows. Sources: https://docs.frappe.io/education/introduction and https://docs.frappe.io/erpnext/education-module-in-erpnext
- **AIMS and ACMIS:** retain the comparative research objective: identify useful university lifecycle workflows and operational shortcomings, then exceed them. Neither system is the architecture ceiling or a technology dependency.

### Standards and interoperability

1EdTech Edu-API describes higher-education administrative data exchange; QTI describes assessment exchange; Open Badges/CLR describe portable achievement and learner-record credentials. These are useful reference models and optional import/export or compatibility formats. **They are not mandatory runtime APIs or dependencies for ULMS.** Sources: https://standards.1edtech.org/edu-api/ and https://www.1edtech.org/specifications and https://www.1edtech.org/standards/open-badges

### Security, data and operations

- **Tenant isolation:** derive tenant context from authenticated identity and current membership; enforce it across database queries, caches, object storage, queues, background workers, audit and onboarding/offboarding. Treat client tenant IDs as selectors, never proof of authority. OWASP specifically calls out async-work context, cross-tenant leakage, noisy-neighbor controls and lifecycle risks. Source: https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
- **Zero trust:** authenticate and authorize subjects and devices for each protected resource; do not infer trust from network location. Source: https://csrc.nist.gov/pubs/sp/800/207/final
- **MongoDB Native:** use replica-set transactions for atomic multi-document workflows; use change streams where useful for durable downstream processing and synchronization, with resume/recovery and idempotency. Sources: https://www.mongodb.com/docs/manual/core/transactions/ and https://www.mongodb.com/docs/manual/changestreams/
- **Privacy:** embed GDPR lawfulness, purpose limitation, minimisation, accuracy, storage limitation and accountability into data lifecycle and audit design. Source: https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en
- **Accessibility:** make WCAG 2.2 the baseline for every responsive workspace, modal, keyboard flow, PWA state and dashboard. Source: https://www.w3.org/TR/WCAG22/
- **Authentication:** WebAuthn Level 3 is a W3C Recommendation (25 August 2026); assess scoped public-key credentials/passkeys for privileged and user authentication. Source: https://www.w3.org/TR/webauthn-3/
- **Observability:** use vendor-neutral traces, metrics and logs, with tenant-safe cardinality and redaction. Source: https://opentelemetry.io/docs/what-is-opentelemetry/
- **AI governance:** education-related AI can trigger high-risk obligations under the EU AI Act; design human oversight, traceability, risk controls, data governance and transparency before enabling consequential automation. Source: https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng

## 3. ULMS target ecosystem architecture

The research maps to these owned capabilities:

1. **Experience layer:** React/TypeScript workspaces, responsive web, PWA, accessibility, role-specific and multi-dimensional interfaces.
2. **Institutional domain layer:** student, staff, faculty, admissions, academic structures, curriculum, teaching, assessment, records, finance, library, communications and reporting.
3. **Platform control layer:** MAC for privileged configuration, tenant lifecycle, security, provider and deployment governance; MAD for platform health, tenant activity, service performance, resource and financial visibility. MAC and MAD remain distinct.
4. **Identity and policy layer:** tenant-bound identity, RBAC/ABAC, MFA, privileged system-worker identities, device trust, policy evaluation and immutable audit.
5. **Data layer:** MongoDB Native replica-set production topology, scoped collections, migrations, strict validators, controlled indexes, transactions and retention.
6. **Orchestration layer:** transactional outbox/inbox, durable workers, leases, heartbeats, retries, dead-letter recovery, idempotency, webhooks and internal event contracts.
7. **Offline/device layer:** tenant/user-partitioned IndexedDB, durable mutation queue, conflict resolution, device registration and secure sync.
8. **Developer/integration layer:** native APIs, SDKs, extension contracts, provider adapters and optional standards-based exchange.
9. **Operations/deployment layer:** OpenTelemetry-aligned observability, backup/restore, disaster recovery, provider-neutral release orchestration, secret references and environment isolation.
10. **Governance layer:** privacy, accessibility, AI governance, source/IP ownership, supply-chain security and auditable change control.

## 4. Sixteen workstreams

| Workstream | Modules |
|---|---:|
| Academic administration | 8 |
| Communication and notices | 5 |
| Developer ecosystem | 4 |
| Finance and payments | 7 |
| Grades and academic records | 5 |
| Identity and access management | 8 |
| Integration and orchestration | 5 |
| Learning operations | 8 |
| Library services | 5 |
| Master Admin Console | 5 |
| Master Admin Dashboard | 5 |
| Offline and device capabilities | 5 |
| Operations and reliability | 6 |
| Platform and tenant foundations | 6 |
| Reporting, search and data insights | 4 |
| Student, staff and faculty | 5 |
| **Total** | **91** |

## 5. Verified implementation evidence at this checkpoint

### Primary repository
- Primary main is at `70a483b69c4a24b27f567bb6150143744c5762cc`; development-dependency PR #1129 is merged.
- Post-merge ULMS CI, CodeQL, API container image and repository governance all passed.
- Primary PLT-003 PR #1139 merged as `44a5f70d5c4d2811f6283d4b04cdabda2b070024`. It adds MongoDB migration 0058, strict versioned configuration storage, revision/current/history indexes, fail-closed migration checks, immutable bounded JSON policy and hostile-input tests.
- All five exact-head PR checks passed before merge. Post-merge repository governance and API container image passed; ULMS CI and CodeQL were still running at the latest check.
- Primary catalogue commit `b663b5360037d6366d9091285809da8f40dfae6e` records merged PLT-003 and PLT-006 evidence.
- OFF-002 PR #1140 merged as `a1caa8d1fa153ed7b42521ada0d360ca31036653`, initially adding a second IndexedDB store. Reconciliation PR #1141 merged as `e5d763e0f61c760b08b1bc44578be22273ed2b6c`: it removed the duplicate store/helper/tests and extended the canonical scoped cache with tenant/subject/kind-scoped list and delete operations plus tests. Post-merge governance passed; ULMS CI and CodeQL were still running at the latest checkpoint.
- Primary catalogue commit `7bcc8d815c06d4019c17557691aa01f1631eb8a3` and companion catalogue commit `0777e36a0eed6ebcc67a6c748391324c6fc96569` record the canonical OFF-002 reconciliation. OFF-002 remains In progress.

### Companion repository
- Companion main is at `38505557001eb84f5d3b2cfba309d7f7aa395f96` after the catalogue checkpoint; the prior six security/validation PR merges are recorded separately.
- PLT-006 PR #380 merged as `d537febb36790c058929c3f724969e9aeae7558b`. It adds regional locale/timezone/currency handling, descriptor-safe settings snapshots, strict date-only validation and hostile-input tests.
- All five exact-head PR checks passed before merge. Post-merge repository governance passed; ULMS CI and CodeQL were still running, while the post-merge dependency audit was cancelled at the latest check.
- Companion catalogue commit `38505557001eb84f5d3b2cfba309d7f7aa395f96` records merged PLT-003/PLT-006 evidence.

### Existing implementation foundations (not whole-module acceptance)
React/TypeScript/Vite/Tailwind/PWA shell; NestJS/Fastify APIs; OIDC/PKCE and tenant authorization foundations; academic calendar, curriculum, admissions, enrolment and timetable workflows; course, assignment and gradebook increments; result snapshots and publication; communications inbox/preferences/outbox; IndexedDB/offline foundations; job-envelope and MAC/MAD policy foundations; finance and library policy/workflow increments.

## 6. Parallel execution priorities

1. Platform/tenant/identity security: complete trusted context propagation and schema-derived tenant-isolation acceptance.
2. Durable operations: MongoDB-backed job persistence, claim/lease/heartbeat/ack lifecycle, worker identity, retries, outbox scheduling and crash recovery.
3. Academic and learning lifecycle: connect admissions through graduation with transactional enrollment, assessment, grade moderation, results and transcripts.
4. Offline/device: durable synchronization, replay protection, conflict handling, device trust and real-browser acceptance.
5. MAC/MAD: persistent configuration lifecycle, provider adapters, approvals, worker orchestration, drift visibility and health dashboards.
6. Finance/library/communications/records: complete transactional workflows, reconciliation, audit, user interfaces and tenant isolation.
7. Developer/integration ecosystem: native SDKs, event contracts, extension compatibility, import/export and provider certification.
8. Operations/governance: observability, backup/restore, accessibility, privacy, AI oversight, supply-chain and deployment acceptance.

## 7. Acceptance rule

A module is not complete because it has a policy file, migration, test fixture, documentation page, green CI run or open pull request. Whole-module acceptance requires an integrated user lifecycle, trusted authorization and tenant isolation, durable persistence, audit/outbox consistency, failure/recovery behavior, automated tests (including replica-set and browser tests where applicable), operational observability and evidence that the feature works in its target environment.

**No omission policy:** keep all 91 modules in the canonical register, maintain all 16 workstreams, reconcile both repositories semantically, and report only verified commits, merges and checks. Do not force-merge stale branches or bypass required CI.


## 8. Later primary/companion parity and official research refresh — 2026-12-25

### Corrected repository access and ownership evidence

The connected GitHub account for `helloinnovators4` now verifies admin, maintain, push, pull and triage permissions on `helloinnovators4/ulms`. The `developulms` account separately verifies admin/write permissions on `developulms/ulms`. Both repositories are therefore writable through their respective authorized connections. Do not retain older statements that the companion is read-only; those statements described a different connection context and are superseded by this access check.

### Latest observed mainline snapshots

- Primary `developulms/ulms` main: `1bc02580d8dd28329f687d09dfdbe7499c7ad011`, 25 December 2026.
- Companion `helloinnovators4/ulms` main: `8464955bd8185093decb76526dfaaaa40eea045b`, 25 December 2026.
- Primary open PR count observed: 73. Companion open PR count observed: 13. Counts are point-in-time only.
- Companion's existing PR #391 is the global research mirror; PR #392 is the canonical 91-module catalogue sync; PR #390 is a tenant-scoped academic calendar API first slice. Keep these separate and review their dependency and acceptance evidence.

### Refreshed global standards and security research

- 1EdTech standards portal identifies Edu-API as higher-education enterprise data exchange across organizations, courses, enrolments and outcomes; LTI covers secure external tool launch and exchange; OneRoster is the K–12 counterpart. ULMS should use Edu-API as the higher-education SIS/LMS exchange target and LTI 1.3 for tool integration. https://standards.1edtech.org/
- 1EdTech roadmap describes Edu-API early-adopter implementations and certification-suite work, including a planned higher-education Gradebook Service. Keep the gradebook adapter versioned and do not hard-couple to evolving draft profiles. https://www.1edtech.org/standards/roadmap
- QTI 3.0.1 defines interchange of assessment items, tests, usage data and results reporting, with accessibility-related delivery support. Validate imported packages and never execute imported content as trusted application code. https://www.imsglobal.org/spec/qti/v3p0/impl/
- CASE 1.1 and Caliper support machine-readable learning outcomes/frameworks and learning activity analytics. Preserve framework identifiers, version/provenance and separation between analytics events and official grades/transcripts. https://www.imsglobal.org/spec/case/v1p1/impl/
- OWASP Multi-Tenant Security requires trusted server-derived tenant context and considers HTTP, queues, workers, caches, storage, resource controls, offboarding and audit. Re-establish authorization at delayed-work consumption and scope idempotency/deduplication and dead-letter access. https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
- OWASP Secure by Design recommends idempotent handlers, local ACID transactions, saga orchestration and compensating actions. ULMS should use outbox/inbox and reconciliation rather than claiming exactly-once transport across services. https://owasp.github.io/www-project-secure-by-design-framework/
- OWASP MCP security guidance is a relevant pattern for agent/tool isolation: derive tenant scope from validated identity, isolate model/tool state and require resource-bound authorization for each action; a broad prior approval must not authorize unrelated later operations. https://github.com/OWASP/MCP-Security-Testing-Guide/blob/main/04.%20Secure%20MCP%20Development.md

### Exact-head CI evidence observed in the primary repository

- Primary PR #1162 (COM-004 strict template-render input snapshot) exact head `0ef152d6586c31e76113fb5428ff8c4a8efa935c`: six checks completed successfully, including CI, CodeQL, dependency review, API container build, TypeScript/JavaScript analysis and governance. It remains a draft; this verifies a focused security increment, not COM-004 completion.
- Primary PR #1143 (offline conflict persistence/review) exact head `a790f6ff15b49acb45ada81d1339c706dde9bf4d`: eight reported checks completed successfully. It remains a draft and is based on the OFF-004 dependency branch rather than main; do not merge without reconciling its dependency stack.
- Primary PR #1160 research update has advanced to head `5133294874d301ed588f3105579f5167da05b007`; at the latest poll its governance, dependency review, CodeQL and CI runs had been queued. Wait for checks on this exact head before calling it green.

### Required cross-repository reconciliation method

1. Treat primary `docs/modules/catalog.md` and its matching frontend catalogue data as the canonical 91-module register for status reconciliation, while preserving companion-only module implementations and acceptance evidence.
2. Compare stable module IDs, files, migrations, API routes, tests, documentation and dependency ancestry across both repositories.
3. Transfer unique source implementations only after reviewing their contracts and dependencies; never overwrite a stronger or more complete implementation with an older mirror.
4. Keep separate commits and PRs in both repositories. Verify each repository's own CI and exact commit before merging.
5. Report source-code parity, catalogue parity and live-runtime parity as separate measures. Matching catalogues do not prove matching code or deployed behavior.
6. Maintain all 91 modules and 16 workstreams; preserve history and mark a module complete only after integrated lifecycle, tenant isolation, durable persistence, audit/outbox, failure recovery and applicable replica-set/browser/accessibility acceptance.

**No omission rule:** reconcile every unique branch and capability by evidence, not PR title or file-name similarity. Do not force-merge stale branches or bypass required CI.
