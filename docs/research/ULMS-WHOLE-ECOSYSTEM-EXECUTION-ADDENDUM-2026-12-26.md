# ULMS Whole-Ecosystem Execution Addendum — 2026-12-26

## Evidence scope

This addendum records a fresh GitHub inspection and research refresh on 2026-12-26. It supplements, and does not replace, the canonical 91-module catalogue, 16-workstream execution register, live acceptance register, or repository parity register.

## Current programme truth

- Canonical catalogue: 91 unique atomic modules.
- Current canonical status: 91 In progress, 0 Planned, 0 fully implemented and verified.
- Production/live acceptance: 0 modules accepted.
- The earlier 12 In progress / 79 Planned snapshot is historical and superseded.
- "In progress" includes partial policy, contract, UI, API, persistence and test foundations; it is not a completion claim.
- The 16 workstreams coordinate parallel delivery and do not replace the 91 atomic module inventory.

## Live repository inspection

Both default branches are reachable and writable through their respective connected GitHub accounts.

| Measure | developulms/ulms | helloinnovators4/ulms |
|---|---:|---:|
| Default branch | main | main |
| Repository size reported by GitHub | 10,963 KB | 14,175 KB |
| Recursive tree entries observed | 1,297 | 568 |
| Open pull requests in first returned page | 30 | 12 |
| Latest inspected main commit | cd88eae6 | 5996a762 |

Tree counts are snapshots, not measures of feature completeness. The repositories intentionally differ in layout, toolchain and historical code. The development repository uses services/api and docs/; the recovered repository uses apps/api and retains DOCS/ plus distinct security, Gradebook and replica-set history. Preserve unique code, tests and acceptance evidence; reconcile by subsystem and contract, not wholesale copying.

## Main-branch CI evidence

At the time of inspection, the latest observed main-branch workflows succeeded:

- developulms/ulms commit cd88eae6: ULMS continuous integration, CodeQL and repository governance.
- helloinnovators4/ulms commit 5996a762: ULMS CI, CodeQL, dependency vulnerability audit and repository governance.

This establishes successful workflows for those exact commits only. It does not establish production deployment, complete module acceptance, or passing checks on every open PR.

## Active change-stack observations

- developulms/ulms PR #1171 (COM-002 explicit audience resolution) is based on PR #1169's audience-gate branch. PR #1169 is still a draft. Preserve the dependency stack; do not merge #1171 independently or claim COM-002 complete.
- developulms/ulms PR #1172 is a draft based on the standalone university publishing modules branch. It remains unmerged.
- Multiple older documentation and implementation drafts remain open in both repositories. Review each against current main, dependencies, exact-head CI, mergeability and supersession before merging or closing.
- No blanket synchronization is performed by this addendum.

## Global research crosswalk and engineering decisions

### Higher-education interoperability
- 1EdTech Edu-API is the higher-education enterprise data exchange target for people, organizations, academic sessions, course offerings and enrollments.
- LTI 1.3 / LTI Advantage is the secure external learning-tool launch and service-integration target.
- QTI 3 is the portable assessment item and test interchange target.
- Keep ULMS canonical domain models independent of external formats; implement versioned, tenant-authorized adapters and validate conformance separately.

### Platform and modularity
- Moodle demonstrates core-plus-plugin extensibility; preserve stable extension contracts and avoid modifying core behavior for institution-specific extensions.
- Open edX demonstrates documented service boundaries and React micro-frontends around a learning platform; apply bounded domain APIs and modular frontend workspaces without importing its Python/Django stack.
- Frappe Education/ERPNext demonstrates integrated education administration across student, admission, attendance, fees and staff workflows; use it as workflow coverage research, not as a reason to abandon the approved ULMS stack.
- Review licensing, dependency health, security posture and provenance before reusing any code.

### Security and sovereignty
- Use OAuth 2.0 Security Best Current Practice (RFC 9700), OIDC validation, least privilege, short-lived credentials, key rotation/revocation and phishing-resistant MFA where available.
- Tenant context must come from authenticated membership, not caller-supplied tenant identifiers. Re-authorize workers, events, caches, search, files and exports.
- Use OWASP ASVS and the OWASP multi-tenant security guidance as testable engineering baselines.
- Keep platform-wide administration separate from institutional roles; privileged actions require explicit authorization, audit and separation of duties.

### Data, reliability and operations
- Use MongoDB transactions for bounded multi-document invariants, tenant-scoped repositories, unique constraints, versioned migrations and controlled indexes.
- Use transactional outbox/inbox, idempotent consumers, bounded retries, dead-letter/replay controls and reconciliation for cross-service effects.
- OpenTelemetry is instrumentation and telemetry plumbing, not a complete storage, alerting or SLO platform.
- Verify backup restoration and measured RPO/RTO before declaring disaster recovery ready.

### Privacy, accessibility and EU obligations
- Use GDPR principles as design constraints, with institution-specific legal review.
- Target WCAG 2.2 AA and combine automated checks with keyboard, screen-reader, zoom and mobile testing.
- Assess AI use cases against applicable EU AI Act requirements. Admissions, access, assessment and learner-evaluation use cases need careful classification and governance.
- Do not claim legal compliance, certification or conformance without formal assessment.

### Offline and device security
- PWA installability is not offline workflow readiness.
- Offline writes require tenant/device partitioning, data classification, encryption, expiry, idempotent replay, revocation and explicit conflict resolution.
- Do not store bearer or refresh tokens in generic offline storage.
- Never apply generic last-write-wins to academic results, identity, approvals or financial records.

## Whole-ecosystem capability scope

1. Platform core, tenancy, configuration and governance.
2. Identity, access, MFA, privileged operations and audit.
3. MAC control plane and MAD operational visibility.
4. Institutional hierarchy, campuses, faculties and departments.
5. Admissions, applicants and enrolment.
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

## Parallel execution lanes

Run these lanes concurrently where dependencies permit:

- Platform/security: trusted tenant propagation through HTTP, workers, events, persistence, caches, search and exports; identity/session lifecycle; privileged worker identity; audit atomicity; secrets and key rotation.
- MongoDB/operations: runtime and migration role separation; replica-set rollback, failover, retry, concurrency, uniqueness and cross-tenant negative tests; backup/restore drills.
- Academic/student: admissions-to-student handoff, curriculum/prerequisites, timetable, attendance, assessment, moderation, progression, appeals, results, transcripts, credentials and graduation.
- Learning: course content, resources, activities, assignments, submissions, feedback, discussions, gradebook integration and LTI.
- Finance/library/people: immutable ledger, settlement, refund/reversal and reconciliation; staff lifecycle; holdings, circulation, reservations, fines and digital licensing.
- MAC/MAD: persistent configuration control plane, vault-backed secret references, provider execution, Vercel drift/sync/rollback, hosting lifecycle and authoritative operational telemetry.
- Communications/analytics: audience-safe durable delivery, preferences/consent, event lineage, authorized search, reporting and secure export delivery.
- Offline/device/developer: tenant/device-partitioned offline queues, encryption, idempotent replay, conflict UI, device registration/revocation, SDK and extension lifecycle.
- Frontend/docs: connect workspaces to real APIs, preserve honest unavailable states, complete browser/device E2E and WCAG checks, synchronize module and repository parity evidence.

## Module acceptance gate

A module is complete only when its scope, domain model, API contract, persistence/migrations/indexes, tenant and authorization controls, audit/events, idempotency/concurrency/failure recovery, unit/contract/integration tests, replica-set tests where applicable, browser E2E, accessibility, telemetry, runbook and synchronized documentation pass. Exact-head CI must pass. Production acceptance additionally requires live authenticated deployment and operational evidence.

## Primary research sources

- 1EdTech standards portal: https://standards.1edtech.org/
- Edu-API: https://www.1edtech.org/standards/edu-api
- Edu-API v1.0 specification: https://standards.1edtech.org/edu-api/specifications/standards/v1p0/
- LTI: https://www.1edtech.org/standards/lti
- QTI: https://www.1edtech.org/standards/qti/index
- Moodle architecture: https://docs.moodle.org/dev/Moodle_architecture
- Open edX architecture: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html
- Frappe Learning: https://docs.frappe.io/learning/introduction
- OAuth 2.0 Security BCP: https://www.rfc-editor.org/rfc/rfc9700.html
- OWASP ASVS: https://owasp.org/www-project-application-security-verification-standard/
- OWASP Multi-Tenant Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
- MongoDB transactions: https://www.mongodb.com/docs/manual/core/transactions/
- OpenTelemetry: https://opentelemetry.io/docs/
- GDPR: https://eur-lex.europa.eu/eli/reg/2016/679/oj
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- EU AI Act education and vocational training: https://ai-act-service-desk.ec.europa.eu/en/education-and-vocational-training

Research informs design; it does not establish certification, legal compliance, security assurance or production readiness.


## Standards and regulatory refresh — 2026-12-26

This refresh adds material published after the earlier checkpoint and corrects the EU AI Act timeline using the European Commission's current implementation page.

### Browser authentication — RFC 10017 / BCP 212

IETF RFC 10017, *OAuth 2.0 for Browser-Based Applications*, was published in August 2026 as Best Current Practice. ULMS must review its browser OAuth architecture against the documented patterns, including the Backend-for-Frontend (BFF) model. The RFC describes BFF as providing strong security guarantees and strongly recommends it for business applications, sensitive applications and applications handling personal data, while also documenting the operational complexity and proxying burden. ULMS handles student, staff, assessment and financial personal data; therefore the architecture decision must be explicitly threat-modelled. Do not silently assume PKCE alone settles the browser token-storage and refresh-token risks. Record whether each deployment uses same-origin server sessions/BFF or a browser OAuth client, document the trust boundaries, and add tests for CSRF, XSS token exposure, refresh rotation/reuse, logout/revocation and API audience/scope enforcement.

### EU AI Act timeline correction

The European Commission's current AI Act implementation page reports that, following the AI Omnibus Regulation entering into force on 27 July 2026, rules for certain high-risk areas including education are scheduled to apply from **2 December 2027**. The Act's Annex III includes AI used for admissions/access decisions, evaluation of learning outcomes, determining education level/access, and monitoring prohibited behaviour during tests. ULMS must maintain an AI use-case inventory, risk classification, human oversight, logging, data governance and provider documentation. This is a forward-looking readiness obligation; it is not a statement that all ULMS AI features are automatically high-risk or that the system is compliant.

### Accessibility and privacy

WCAG 2.2 remains the W3C Recommendation target and was approved as ISO/IEC 40500:2025. Maintain WCAG 2.2 AA as the engineering target, with manual keyboard, screen-reader, zoom/reflow and mobile testing in addition to automated checks. GDPR Article 5 principles (lawfulness, fairness, transparency, purpose limitation, minimisation, accuracy, storage limitation, integrity/confidentiality and accountability) should be translated into data lifecycle, retention, access, export and audit controls; legal applicability and compliance require qualified review.

### Updated primary sources

- IETF RFC 10017 / BCP 212, OAuth 2.0 for Browser-Based Applications (August 2026): https://www.rfc-editor.org/rfc/rfc10017.html
- IETF RFC 9700, OAuth 2.0 Security Best Current Practice (January 2025): https://www.rfc-editor.org/rfc/rfc9700.html
- European Commission, AI Act implementation timeline: https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai
- AI Act Annex III, education and vocational training: https://ai-act-service-desk.ec.europa.eu/en/ai-act/annex-3
- W3C WCAG 2.2 Recommendation: https://www.w3.org/TR/WCAG22/
- W3C, WCAG 2.2 approved as ISO/IEC 40500:2025: https://www.w3.org/press-releases/2025/wcag22-iso-pas/
- GDPR Regulation (EU) 2016/679, Article 5: https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/

Research updates inform implementation priorities. They do not constitute legal advice, certification or a compliance assessment.


## Sixteen workstream execution snapshot — 2026-12-26 recheck

The original repository's canonical frontend execution register defines these 16 workstreams. Its last detailed frontend status snapshot is dated 2026-12-24; the list below preserves those declared workstream statuses and does not imply a fresh live acceptance run for each workstream. The atomic module catalogue was rechecked on 2026-12-26 at 91 In progress / 0 Planned / 0 fully implemented and verified / 0 production-accepted.

| # | Workstream | Last recorded execution state | Principal remaining work |
|---:|---|---|---|
| 01 | Application Shell | In progress | Browser accessibility and live authenticated lifecycle acceptance |
| 02 | Authentication and Identity | Planned | Full OIDC/session, tenant membership, logout/revocation, MFA/step-up, recovery and provisioning lifecycle |
| 03 | Master Admin Console (MAC) | In progress | Full privileged configuration, approvals, environment/secret lifecycle, Vercel sync, deployment and rollback |
| 04 | Master Admin Dashboard (MAD) | In progress | Authoritative health, resource and financial metrics, alerts, provenance and live acceptance |
| 05 | Admissions | In progress | ABAC activation, outbox delivery, downstream student/identity provisioning and acceptance |
| 06 | Academic Administration | In progress | API/schema parity, ABAC, outbox, timetable/attendance and acceptance |
| 07 | Gradebook and Results | Partial | Moderation, immutable results, release/revocation, transcripts and progression |
| 08 | Learning and Assessment | Partial | Full course operations, content, activities, assessment and gradebook integration |
| 09 | Finance | Planned | Fees, billing, payments, receipts, refunds, ledger, reconciliation and reporting |
| 10 | Library | Planned | Catalogue, holdings, circulation, reservations, fines and digital resources |
| 11 | Student Services | Partial | Full student services/case/advising workflows and cross-domain integration |
| 12 | Staff and Faculty | Partial | Full staff lifecycle, appointments, workload, assignments, approvals and workspaces |
| 13 | Communication | Planned | Durable notices, audience targeting, templates, preferences and delivery |
| 14 | Reporting and Analytics | Planned | Authorized reporting, scheduled exports, provenance, freshness and privacy-safe aggregation |
| 15 | PWA and Offline Experience | Partial | Encrypted/scope-bound persistence, durable sync queues, conflict handling and recovery |
| 16 | Device SDK and Integrations | Partial | Device trust/revocation, SDK contracts, adapters, webhooks, APIs and observability |

**Status reconciliation rule:** these are frontend workstream execution labels from the 2026-12-24 register, not atomic module roadmap labels. A workstream marked Planned or Partial can still contain modules whose catalogue label is In progress because a foundation increment has started. Neither label establishes module acceptance.

## Browser OAuth architecture review gate

For ULMS browser applications handling student, staff, assessment and finance data, add an explicit RFC 10017 design review to IAM-001/IAM-002 and frontend release gates. Compare a same-origin BFF/session architecture against browser-only OAuth; document token custody, CSRF, XSS, refresh-token rotation/reuse, logout/revocation, cookie policy, API audience/scope, cross-tab lifecycle and operational complexity. The BFF is strongly recommended by RFC 10017 for business/sensitive/personal-data applications, but the selected architecture must be threat-modelled and tested rather than asserted from a standard citation alone.
