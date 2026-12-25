# ULMS global ecosystem research and implementation checkpoint — 2026-12-25

> Scope: evidence-based repository checkpoint and research crosswalk for the ULMS 91-module programme and 16 workstreams.
> Primary: https://github.com/developulms/ulms
> Companion: https://github.com/helloinnovators4/ulms
> A roadmap label, policy helper, UI route, scaffold, migration, isolated test, draft PR or green CI run is not whole-module acceptance.

## 1. Executive implementation status

The primary repository's canonical docs/modules/catalog.md is the status authority. The latest inspected catalogue contains **91 atomic modules across 16 workstreams: 91 In Progress, 0 Planned, 0 fully implemented and verified, and 0 production-accepted**. In Progress includes partially implemented and active modules; it does not mean all 91 have complete workflows.

The companion repository has its own architecture, code layout, security and database acceptance history. Its older module snapshots and source code must be reconciled by stable module ID and capability evidence, not overwritten by a blind mirror. Catalogue synchronization does not imply source-code or runtime parity.

### Evidence-backed implementation inventory

| Area | Present in primary repository | Still not accepted |
|---|---|---|
| Frontend | React/TypeScript/Vite/Tailwind shell, role/domain workspaces, module explorer, accessible shared UI primitives, MAC/MAD and PWA/device interface foundations | Full live API-connected workflow coverage, browser/device E2E and WCAG 2.2 human acceptance for all modules |
| API/domain | NestJS/Fastify API, OpenAPI, tenant-aware request context; academic hierarchy/calendar/curriculum/course/offering, admissions/enrolment, Gradebook/results and selected learning/people slices | Full domain lifecycle integration and complete authorization/replica-set/browser acceptance |
| Identity/security | OIDC/PKCE/token validation foundations, tenant membership and authorization boundaries, RBAC/ABAC, privileged step-up/grants and audit components | Production IdP provisioning, complete route/worker/cache/search/export coverage, session lifecycle and full policy operations |
| MongoDB | Official driver boundary, tenant-scoped persistence, versioned migrations, replica-set transaction wrapper and transactional outbox/dispatcher | Production least-privilege role proof, all-domain cross-tenant HTTP tests, failover/retry/concurrency and backup/restore drills |
| Academic/learning | Calendar/term, organization hierarchy, curriculum/catalogue/offering, admissions/enrolment, assessment/Gradebook/results; learning course-space, content, assignment/submission and activity/telemetry slices | Complete academic progression, timetable, learning-content delivery, feedback and end-to-end learner/faculty journeys |
| Records/people | Student profile and records lifecycle slices, staff/personnel policy and assignment foundations | Full consent/privacy, records retention, staff workload/availability and browser acceptance |
| Finance/library | Fee/payment/refund/ledger/reconciliation and scholarship policy foundations; library catalogue/circulation/fines foundations | Authoritative posting, verified settlement/refunds, durable circulation/holds, approvals and complete reports |
| MAC/MAD | Privileged control/policy foundations, provider registry and metadata-only deployment/topology policies; dashboard health/metric policy and read-only views | Fully persisted control plane, vault-backed credentials, actual provider execution/sync/rollback, authoritative telemetry, alerts and operational SLOs |
| Communications | Notification/inbox/preferences and message/announcement contract/policy foundations | Audience-safe durable delivery, retry/receipt, consent enforcement and API/UI journeys |
| Integrations/developer | Event/outbox, webhook verification, provider contracts, API credential/SDK/extension metadata policies | Runtime gateway, secret lifecycle, provider connectors, durable webhooks, quota reservation, signed artifacts and sandbox execution |
| Offline/device | PWA installable shell, scoped local-cache and sync/device policy foundations | Encrypted durable queue, server replay, conflict UI, trusted device lifecycle and real-device recovery tests |
| Operations/analytics | Worker envelopes/privileged worker identity, telemetry/alert/backup/recovery policies, governed analytics/search/export policies | Durable worker runtime, telemetry ingestion/history, incident/restore execution, search index/worker, export artifacts and delivery |

Recent source-backed examples include PLT-001 tenant-safety policy/runtime foundation; PPL-001 student-profile API and UI slice; FIN-002 balanced-ledger/reversal policy; PPL-004 staff assignment/availability policy; COM-005 communication-preference policy; ANA-002 governed metric definitions; OPS-001 hardened tenant-bound worker envelope and privileged worker identity; OFF-002 scoped offline-cache list/delete; and MAC provider/topology policy foundations. These remain partial until their own acceptance gates pass.

## 2. Global research mapped to the 16 workstreams

| Workstream | Research focus | First-party ULMS outcome |
|---|---|---|
| 01 Platform and tenant foundations | SaaS tenancy, tenant provisioning, policy/configuration, resilience | Immutable tenant context, tenant registry, isolation and provisioning sagas |
| 02 Identity and access | OAuth/OIDC security, MFA, zero trust, privacy | Native identity/session lifecycle, RBAC/ABAC, step-up and audit |
| 03 MAC | Control planes, privileged operations, secret management | Native platform control plane, independent approvals, configuration and deployment governance |
| 04 MAD | SRE, OpenTelemetry, SLI/SLO and incident management | Authoritative health, tenant/service/resource/financial metrics and alerts |
| 05 Admissions | Higher-education intake, eligibility and human review | Application-to-offer and audited student handoff |
| 06 Academic administration | Academic calendars, curriculum, competency frameworks and scheduling | Organization, terms, programme, curriculum, course, offering, enrolment and timetable |
| 07 Gradebook and results | Assessment governance, moderation and immutable records | Native grading, moderation, result snapshots, release/revocation and progression |
| 08 Learning and assessment | Learning design, content lifecycle and assessment delivery | Native course spaces, content, activities, assignments, assessment and feedback |
| 09 Finance | Double-entry accounting, payment security and settlement | Fees, invoices, ledger, settlement, refunds, reconciliation and controls |
| 10 Library | NISO circulation/resource sharing and ISO 28560 RFID | Native catalogue, holdings, circulation, reservations, fines and optional device adapters |
| 11 Student services | Advising, support, case management and privacy | Student services, cases, advising and service requests |
| 12 Staff and faculty | HR lifecycle, workload and scheduling | Staff profiles, appointments, assignments, availability and approvals |
| 13 Communication | Durable messaging, deliverability and consent | Notices, announcements, messaging, audience resolution, delivery and receipts |
| 14 Reporting and analytics | Data governance, event semantics and privacy-safe statistics | First-party analytics, lineage, reporting, secure exports and search |
| 15 PWA and offline | W3C web platform, local data security and synchronization | Install/update, scoped persistence, durable sync and explicit conflict resolution |
| 16 Device SDK and integrations | Secure device lifecycle, webhook/event patterns and extensibility | ULMS Device SDK, developer APIs, extension registry and capability-based adapters |

## 3. Research findings and architectural decisions

### Interoperability without dependency lock-in
1EdTech's portfolio covers Edu-API, LTI, OneRoster, QTI, CASE, Caliper, Common Cartridge, CLR and Open Badges. These are optional compatibility targets. ULMS core domain models, workflows, credentials and events remain first-party and must run when external adapters are disabled.

### Learning-platform architecture
Open edX documents a modular platform with a central platform, independently deployed applications and React micro-frontends. Reuse the lesson of stable service contracts and modular ownership; do not copy its Python/Django implementation into ULMS's approved NestJS/TypeScript stack.

### Tenant security
Tenant context must derive from authenticated identity and membership, never an arbitrary client-supplied tenant header. Re-establish and re-authorize tenant scope in workers, event consumers, caches, search, files and exports. Cross-tenant platform operations require explicit, narrow and audited system authority.

### MongoDB correctness
Use single-document atomicity where it fits the aggregate; use multi-document transactions for cross-collection invariants. Change Streams can propagate committed database changes but do not replace a transactional outbox, consumer idempotency, durable retries or replay controls.

### Accessibility, privacy and AI governance
Use WCAG 2.2 as the accessibility target, with automated tests plus keyboard, screen-reader, zoom and mobile testing. Treat privacy as a domain invariant: purpose limitation, minimization, access logging, retention, export/deletion workflows and tenant-specific legal configuration.

Classify AI capabilities by intended purpose and jurisdiction. Education use cases affecting admission/access, learning-outcome evaluation or certain examination/proctoring decisions may trigger high-risk obligations under the EU AI Act. Not every AI feature is automatically high-risk. Require human oversight, traceability, documented risk controls and legal review before deployment.

### Observability and operations
OpenTelemetry provides vendor-neutral traces, metrics and logs; it is not itself a storage, alerting or dashboard backend. ULMS must own telemetry retention, access, data quality, SLO definitions and MAD's authoritative operational metrics. Backups are not accepted until restore drills and measured RPO/RTO are evidenced.

## 4. Research source register

- 1EdTech standards: https://standards.1edtech.org/ and https://www.1edtech.org/standards/details
- Edu-API v1.0: https://standards.1edtech.org/edu-api/specifications/standards/v1p0/
- QTI 3.0.1 implementation guide: https://www.imsglobal.org/spec/qti/v3p0/impl/
- Open edX platform architecture: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html
- OWASP Multi-Tenant Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
- OAuth 2.0 Security Best Current Practice (RFC 9700): https://www.rfc-editor.org/rfc/rfc9700.html
- W3C WCAG 2.2: https://www.w3.org/TR/WCAG22/
- GDPR principles: https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en
- EU AI Act education and vocational training: https://ai-act-service-desk.ec.europa.eu/en/education-and-vocational-training and https://ai-act-service-desk.ec.europa.eu/en/ai-act/annex-3
- MongoDB transactions: https://www.mongodb.com/docs/manual/core/transactions/
- MongoDB Change Streams: https://www.mongodb.com/docs/manual/changestreams/
- OpenTelemetry concepts: https://opentelemetry.io/docs/what-is-opentelemetry/
- NISO NCIP: https://www.niso.org/standards-committees/ncip
- ISO 28560-1: https://www.iso.org/standard/85148.html
- UCISA Higher Education Reference Models: https://www.ucisa.ac.uk/Communities/Enterprise-Architecture/HERM
- EDUCAUSE Higher Education Reference Models: https://library.educause.edu/resources/2021/9/the-higher-education-reference-models
- Moodle architecture: https://docs.moodle.org/dev/Moodle_architecture
- Open edX self-managed deployment: https://openedx.org/get-started/self-managed/
- Frappe Education/ERPNext: https://docs.frappe.io/erpnext/education-module-in-erpnext

Research informs design; it does not establish standards conformance, certification, legal compliance or production readiness.

## 5. Parallel execution plan and dependency controls

1. **Security and platform:** complete immutable tenant context across HTTP, workers, events, storage, cache and search; deny-by-default authorization; route inventory; production identity/session lifecycle.
2. **Data and operations:** least-privilege MongoDB runtime role; replica-set rollback, retries, election, cross-tenant negative and concurrent uniqueness tests; backup/restore and disaster recovery drills.
3. **Academic vertical slices:** admissions-to-student handoff; timetable dependencies; learning content/activity/assignment/assessment; Gradebook-to-transcript/progression; student/staff lifecycle.
4. **Finance and library:** durable ledger and compensating reversals; verified provider events; payment/refund/reconciliation; circulation/hold concurrency and audited fines.
5. **MAC/MAD:** persistent configuration registry, vault-backed secret references, provider execution, Vercel drift/sync/rollback, tenant provisioning saga and authoritative health/resource/finance telemetry.
6. **Communications and analytics:** audience-safe announcements, durable delivery/retry; first-party learning events; source authorization; search/index workers, lineage and encrypted export artifacts.
7. **Offline/device and developer platform:** classification-aware tenant/device partitioning, encryption, idempotent replay, explicit conflict resolution, device registration/revocation, SDK and extension lifecycle.
8. **Frontend and documentation:** connect workspaces to real APIs; preserve truthful unavailable states; complete WCAG 2.2 and browser/device journeys; keep both repository registers synchronized.

Never bypass identity, tenant isolation, audit, financial integrity or human approval to accelerate dependent features.

## 6. Shared whole-module acceptance standard

A module is complete only after real user journeys; authenticated tenant-scoped APIs; authoritative persistence and migrations/indexes; RBAC/ABAC and audit/outbox; idempotency/concurrency/failure recovery; unit and contract tests; HTTP plus MongoDB replica-set integration and cross-tenant negative tests; browser E2E and accessibility; telemetry/runbooks; and synchronized catalogue/docs. Exact-head CI must pass in both repositories. Production acceptance additionally requires live authenticated deployment and operational recovery evidence.

## 7. Two-repository synchronization contract

- Maintain both repositories; do not force-push, overwrite or blindly copy entire trees.
- Compare branch heads, open PRs, migrations, dependency versions, domain contracts, tests and docs before every port.
- Map stable 91-module IDs and acceptance evidence explicitly; adapt implementation to each repository's architecture.
- Keep commit, PR and CI evidence repository-specific. A green check in one repository does not substitute for the other.
- Declare capability parity only after both source implementations and tests are reconciled. Catalogue parity alone is not code/runtime parity.

## 8. Immediate next engineering priorities

- Revalidate all open primary and companion PRs and their exact-head CI before merge.
- Continue strict-input and tenant-boundary hardening already underway.
- Connect policy slices to durable persistence, authenticated APIs, audit/outbox, workers and user interfaces.
- Prioritize vertical slices with real end-to-end acceptance rather than multiplying isolated policy scaffolds.
- Keep the 91-module register at 91 In Progress / 0 Planned / 0 accepted until evidence supports a change.

---
Prepared 2026-12-25 from repository README/catalogue/audit evidence and official public research references. This checkpoint does not claim that open PRs are merged, CI is green, modules are complete, or ULMS is production-ready.