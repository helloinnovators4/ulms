# ULMS Whole-Ecosystem Live Audit and Research Addendum — 2026-12-26

> Evidence checkpoint: 2026-12-26. This is a repository and research addendum, not a production-readiness declaration. A source file, route, policy helper, migration, test, draft PR or green CI run does not by itself complete a module.

## 1. Canonical programme status

The live canonical 91-module catalogue in the development repository contains 91 unique atomic module rows. All 91 are labelled **In progress**, 0 are labelled Planned, and 0 are marked fully implemented and verified. Production acceptance is 0. In progress includes partial foundations and active work; it is not a completion claim.

The canonical catalogue and the frontend module-catalogue data are separate artifacts that must remain synchronized. Status promotion requires module-specific acceptance evidence, not a documentation-only status edit.

## 2. Live dual-repository evidence

Both repositories were successfully retrieved through their connected GitHub accounts on 2026-12-26. Both report public visibility, default branch `main`, and administrative/push permissions for the respective connected account.

| Evidence | developulms/ulms | helloinnovators4/ulms |
|---|---:|---:|
| Default branch | main | main |
| Repository size reported by GitHub | 10,963 KB | 14,175 KB |
| Recursive tree entries | 1,296 | 567 |
| Frontend source files under apps/web/src | 297 | 102 |
| API source files under services/api/src / apps/api/src | 318 | 1 direct path inventory count* |
| Test-named files in recursive tree | 344 | 113 |
| Open PRs returned in first page | 26 | 12 |

*The original repository uses `apps/api`; its API source tree was inventoried separately and is not directly comparable to the development repository's `services/api` layout. Its wider `apps/api` subtree contains 193 paths. Counts are repository-tree inventory only, not lines of production code, test pass counts, or feature completeness.

Both repositories show recent commits with matching commit subjects and close timestamps, but different commit SHAs. This does not establish identical trees or identical source history. The primary development repository uses `services/api`, `docs/`, and a broader monorepo layout. The recovered repository retains `apps/api`, `DOCS/`, additional historical documentation and legacy implementation. Preserve unique capability and test evidence in each repository.

The first returned open-PR page contains draft work in both repositories. Drafts must not be treated as merged delivery. Check PR head/base, exact-head CI, dependencies, conflicts and supersession before merging or closing anything.

## 3. Implementation evidence and limits

The development repository tree contains:
- React/TypeScript/Vite/Tailwind web workspaces, role navigation, domain workspaces, module catalogue and a substantial contract/accessibility test inventory.
- NestJS/Fastify API services and academic, admissions, enrollment, learning, finance, people, communications, MAC/MAD, integrations, device and operations domain paths.
- MongoDB infrastructure, migration and replica-set integration-test paths.
- CI, package manifests, workspace configuration and research/architecture documentation.

The recovered repository tree contains:
- A separate React web and NestJS API implementation.
- Bounded authenticated Gradebook/results workflows, OIDC/tenant-membership and audit foundations, MongoDB transaction/replica-set test history, MAC/MAD and PWA shell foundations.
- Extensive implementation-phase documentation and unique legacy security/database evidence.

These are evidence of implementation surfaces, not proof that every module is operational. The README and module catalogue explicitly describe outstanding integrations and acceptance gates. Do not claim a capability is live without exercising its real authenticated API, tenant-scoped persistence, UI journey and relevant failure paths.

## 4. Global research crosswalk and decisions

### Higher-education interoperability
Use 1EdTech Edu-API as a higher-education enterprise data interoperability target; LTI 1.3/LTI Advantage for secure learning-tool launches and assignment/grade services; QTI 3 for portable assessment items and tests; and Caliper/CASE/CLR/Open Badges where the domain requires them. Keep ULMS canonical models independent of external formats and implement versioned, tenant-authorized adapters. Do not claim certification without the relevant conformance process.

### Open-source platform benchmarking
Benchmark Moodle's extension/plugin ecosystem, Open edX's modular services and React micro-frontends, and Frappe Education/ERPNext's integrated student, course, fee, admission and staffing workflows. Reuse patterns and interoperability ideas, not foreign stack dependencies or wholesale code. Review each project's licence and dependency/security posture before any code reuse.

### Security and institutional sovereignty
Use OAuth 2.0/OIDC security best practices, least privilege, short-lived credentials, server-side issuer/audience/signature validation, key rotation/revocation, phishing-resistant MFA where available, and OWASP ASVS as a testable security baseline. Tenant identity must be derived from authenticated membership, not caller-supplied tenant identifiers. Re-establish authorization for workers, event consumers, caches, search, files and exports. Keep platform-wide administration separate from institutional roles.

### Data and operations
Use MongoDB transactions for bounded multi-document invariants, with tenant-scoped repositories, unique constraints, versioned migrations and controlled indexes. Use transactional outbox/inbox, idempotent consumers, bounded retries, dead-letter/replay controls and reconciliation for cross-service effects. OpenTelemetry provides portable traces, metrics and logs; it does not itself provide telemetry storage, alerting or operational SLOs. Require tested backup restores and measured RPO/RTO before declaring disaster recovery ready.

### Privacy, accessibility and EU context
Treat GDPR principles—purpose limitation, data minimisation, accuracy, storage limitation, integrity/confidentiality and accountability—as design inputs, with institution-specific legal review. Target WCAG 2.2 AA and verify with automated checks plus keyboard, screen-reader, zoom and mobile testing. Assess AI use cases by purpose and applicable EU AI Act requirements; admission/access, assessment or learner-evaluation use cases may carry heightened obligations. Do not label ULMS legally compliant without a formal assessment.

### Offline and device safety
PWA installability is not offline workflow readiness. Offline writes require data classification, tenant/device partitioning, encryption, expiry, explicit conflict policy, idempotent replay, revocation and audit. Do not persist bearer/refresh tokens in generic offline storage. Never use generic last-write-wins for official academic, identity or financial records.

## 5. Whole-ecosystem capability map

The research and delivery scope covers:
1. Platform core, tenancy, configuration and governance.
2. Identity, access, MFA, privileged operations and audit.
3. MAC control plane and MAD operational visibility.
4. Institutional hierarchy, campuses, faculties and departments.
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

The 16 workstreams remain the parallel execution coordination layer; they do not replace the 91 atomic module register.

## 6. Parallel execution plan

- **Platform/security:** finish tenant-context propagation across HTTP, workers, events, persistence, caches, search and exports; route authorization inventory; production identity/session lifecycle; privileged worker identity; audit atomicity; secrets and key rotation.
- **MongoDB/operations:** verify least-privilege runtime and migration roles; run replica-set rollback, failover, retry, concurrency, uniqueness and cross-tenant negative tests; execute backup/restore drills.
- **Academic/student:** complete admissions-to-student handoff, curriculum/prerequisite rules, timetable dependencies, attendance, assessment, moderation, progression, appeals, results, transcripts, credentials and graduation.
- **Learning:** complete content delivery, resources, assignments, assessment, gradebook integration, feedback, discussions and LTI interoperability.
- **Finance/library/people:** complete authoritative ledger posting, payment settlement, refund/reversal and reconciliation; HR/staff lifecycle; library holdings, circulation, reservations, fines and licensing.
- **MAC/MAD:** persist the configuration control plane; implement vault-backed secret references, provider execution, Vercel drift/sync/rollback, hosting lifecycle and authoritative tenant/service/resource/financial telemetry.
- **Communications/analytics:** complete audience-safe durable delivery, consent/preferences, event lineage, authorized search, reporting and secure export delivery.
- **Offline/device/developer:** implement tenant/device-partitioned offline queues, encryption, idempotent replay, conflict UI, device registration/revocation, SDK and extension lifecycle.
- **Frontend/docs:** connect every workspace to real APIs, preserve honest unavailable states, complete browser/device E2E and WCAG verification, and maintain module and repository parity registers.

Work must proceed in parallel where dependencies permit. Security, tenant isolation, financial integrity, audit and required human approvals are non-bypassable gates.

## 7. Whole-module acceptance standard

A module is complete only when its scope, domain model, API contract, persistence/migrations/indexes, tenant and authorization controls, audit/events, idempotency/concurrency/failure recovery, unit/contract/integration tests, real MongoDB replica-set tests where applicable, browser E2E, accessibility, telemetry, runbook and synchronized documentation pass. Exact-head CI must pass. Production acceptance additionally requires live authenticated deployment and operational evidence.

## 8. Source register

- 1EdTech standards portal: https://standards.1edtech.org/
- 1EdTech Edu-API: https://www.1edtech.org/standards/edu-api
- 1EdTech LTI: https://www.1edtech.org/standards/lti
- 1EdTech security framework: https://www.1edtech.org/standards/security-framework
- QTI 3.0 implementation guide: https://www.imsglobal.org/spec/qti/v3p0/impl/
- Open edX architecture: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html
- Moodle developer documentation: https://moodledev.io/
- Frappe Education: https://docs.frappe.io/education/introduction
- OAuth 2.0 Security BCP (RFC 9700): https://www.rfc-editor.org/rfc/rfc9700.html
- OWASP ASVS: https://owasp.org/www-project-application-security-verification-standard/
- OWASP Multi-Tenant Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
- MongoDB transactions: https://www.mongodb.com/docs/manual/core/transactions/
- OpenTelemetry: https://opentelemetry.io/docs/
- GDPR: https://eur-lex.europa.eu/eli/reg/2016/679/oj
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- EU AI Act education and vocational training: https://ai-act-service-desk.ec.europa.eu/en/education-and-vocational-training
- NISO NCIP: https://www.niso.org/standards-committees/ncip
- ISO 28560-1: https://www.iso.org/standard/85148.html

Research informs design; it does not establish certification, legal compliance, security assurance or production readiness.
