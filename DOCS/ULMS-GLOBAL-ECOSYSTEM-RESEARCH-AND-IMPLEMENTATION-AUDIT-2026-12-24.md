# ULMS global ecosystem research and dual-repository execution audit — 2026-12-24

**Purpose:** current research map, implementation evidence, parallel delivery priorities and reconciliation controls for the complete ULMS ecosystem.
**Companion/recovered repository:** https://github.com/helloinnovators4/ulms
**Primary delivery repository:** https://github.com/developulms/ulms
**Canonical scope:** 91 atomic modules across 16 workstreams.
**Audit limitation:** repository and documentation audit only. No live production deployment, legal compliance, standards certification or full-module acceptance is inferred.

## 1. Executive status

The primary repository's canonical `docs/modules/catalog.md` in the primary delivery repository records 91 In progress, 0 Planned, 0 fully implemented and verified as of 2026-12-23. These are roadmap labels, not delivery completion. Every module remains subject to module-specific live acceptance.

Recent primary-repository evidence:
- PR #1067 (commit `117ea0b1f290f891c379e6cd919dd0c142bfc5da`) adds LRN-004 submission lifecycle tests and acceptance documentation; exact-head CI, CodeQL, Dependency Review, API container and governance passed. LRN-004 remains partial.
- PR #1069 (commit `1cc58dde23483b9e275d2becc4b55ae97d624228`) adds a first-party learning telemetry event contract and validation tests. Durable source authorization, persistence, processing, retention and MAD visualisation remain outstanding.
- PR #1070 is an open draft identifier-boundary hardening change at the latest inspected catalogue checkpoint; it must be rechecked before further edits.
- PR #1072 and companion PR #359 record the binding independent-native-technology ownership decision in both repositories.
- PR #1061 hardens PPL-002 idempotency replay; PR #1063 adds a provider-family/capability catalogue, not a working deployment engine.
- The latest inspected primary documentation commit is `ce76c6b1aee15863b7a9c9db48c999891facd420`.

The companion repository has its own architecture, source layout and extensive earlier acceptance history. Its 91-module register and implementation evidence must be mapped into the primary canonical module IDs. Neither repository is a safe blind mirror of the other.

## 2. Binding technology ownership decision

ULMS core capabilities must be first-party ULMS technology. The native academic, learning, assessment, analytics, credentials, identity, integration, device and institutional workflows must run with all external compatibility adapters disabled.

External standards and platforms are research inputs. Optional, replaceable import/export or protocol adapters may be added when an institution requires them, but they must not become core dependencies, sources of truth, tenant authorities or mandatory runtime services.

ULMS owns its domain models, service contracts, event pipeline, assessment runtime, credential issuer/verifier, identity and authorization services, extension framework, device SDK and operations control plane.

## 3. Global research mapped to the 16 workstreams

| Workstream | Global research themes | First-party ULMS engineering outcome |
|---|---|---|
| 01 Platform and tenant foundations | SaaS tenancy, domain boundaries, policy/configuration, resilient provisioning | Immutable tenant context, tenant registry, configuration and feature policy, isolation tests |
| 02 Identity and access | OIDC/OAuth security, MFA, NIST zero trust, GDPR | ULMS identity/session lifecycle, RBAC/ABAC, step-up, lifecycle, audit |
| 03 MAC | Control planes, privileged operations, secrets, deployment governance | Native privileged console, approval separation, configuration registry, secret references |
| 04 MAD | SRE, OpenTelemetry, SLI/SLO, incident management | Authoritative metrics, tenant/service health, alerts, financial/resource visibility |
| 05 Admissions | Institutional admission models, privacy, human review | Intake, application, eligibility, review, offer and audited student handoff |
| 06 Academic administration | Academic calendars, curriculum, competency frameworks, scheduling | Organization, terms, programme, curriculum, courses, offerings, enrolment and timetable |
| 07 Gradebook and results | Assessment governance, moderation, immutable records | Native grading, moderation, snapshots, release/revocation, transcript/progression |
| 08 Learning and assessment | Learning design, content lifecycle, assessment delivery, activity telemetry | Native course spaces, content, activities, assignments, assessment and feedback |
| 09 Finance | Double-entry accounting principles, payment security, ISO 20022 | Fees, invoices, ledger, verified settlement, refunds, reconciliation and controls |
| 10 Library | NISO circulation/resource sharing, ISO 28560 RFID | Catalogue, holdings, circulation, reservations, fines, licensing and device adapters |
| 11 Student services | Student lifecycle, advising, service management, privacy | Student records, cases, advising, support and service requests |
| 12 Staff and faculty | HR lifecycle, workload and scheduling | Staff profiles, appointments, assignments, availability and approvals |
| 13 Communication | Durable messaging, deliverability, consent/preferences | Notices, announcements, messaging, audience resolution, delivery and receipts |
| 14 Reporting and analytics | Data governance, event semantics, privacy-preserving statistics | First-party analytics, lineage, reporting, secure exports and search |
| 15 PWA and offline | W3C web platform, service workers, local data security | Install/update, scoped persistence, durable sync, explicit conflict handling |
| 16 Device SDK and integrations | Secure device lifecycle, webhook/event patterns, extensibility | ULMS Device SDK, developer APIs, extension registry, capability-based provider adapters |

### Research source register

- Higher-education interoperability capability map: [1EdTech standards portal](https://standards.1edtech.org/). Edu-API, LTI, QTI, CASE, Caliper, Common Cartridge, CLR and Open Badges are optional compatibility research; native ULMS workflows remain independent.
- Assessment portability and accessible item delivery: [QTI 3.0 implementation guide](https://www.imsglobal.org/spec/qti/v3p0/impl/).
- Higher-education enterprise architecture: [UCISA Higher Education Reference Models](https://www.ucisa.ac.uk/Communities/Enterprise-Architecture/HERM) and [EDUCAUSE Higher Education Reference Models](https://library.educause.edu/resources/2021/9/the-higher-education-reference-models).
- Multi-tenant security and noisy-neighbour controls: [OWASP Multi-Tenant Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html).
- Authentication and authorization protocol security: [IETF OAuth 2.0 Security Best Current Practice RFC 9700](https://www.rfc-editor.org/rfc/rfc9700.html).
- Accessibility: [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/).
- Data protection: [European Commission GDPR principles](https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en).
- AI governance: [EU AI Act education guidance](https://ai-act-service-desk.ec.europa.eu/en/education-and-vocational-training) and [Annex III](https://ai-act-service-desk.ec.europa.eu/en/ai-act/annex-3). Classify by intended purpose; require human oversight and legal review where applicable.
- Database correctness: [MongoDB transactions](https://www.mongodb.com/docs/manual/core/transactions/) and [Change Streams](https://www.mongodb.com/docs/manual/changestreams/). Change Streams do not replace transactional outbox.
- Library interoperability: [NISO NCIP](https://www.niso.org/standards-committees/ncip), [NISO SIP](https://www.niso.org/standards-committees/sip), [ISO 28560-1](https://www.iso.org/standard/85148.html).
- Observability: [OpenTelemetry overview](https://opentelemetry.io/docs/what-is-opentelemetry/) and [semantic conventions](https://opentelemetry.io/docs/specs/semconv/).
- Comparative platform research: [Moodle architecture](https://docs.moodle.org/dev/Moodle_architecture), [Open edX architecture](https://docs.openedx.org/en/latest/developers/concepts/platform_overview.html), and [Sakai project](https://github.com/sakaiproject/sakai). Reuse patterns only where licensing permits; do not copy code without license review.

Research informs design; it does not establish ULMS conformance, certification, legal compliance or production readiness.

## 4. Implementation inventory and acceptance boundaries

Documented primary foundations include:
- React/TypeScript/Vite/Tailwind shell, role workspaces, module explorer, frontend contract/accessibility tests, and MAC/MAD/device interface foundations.
- NestJS/Fastify API, OpenAPI, tenant-aware request context, academic hierarchy/calendar/curriculum/course/offering, admissions/enrolment, assessment/Gradebook and released-results slices.
- OIDC/PKCE and token validation foundations, tenant membership and authorization boundaries, RBAC/ABAC, privileged step-up/grants and audit components.
- MongoDB official driver, tenant-scoped persistence, versioned migrations, replica-set transaction wrapper and transactional outbox/dispatcher.
- Partial learning, finance, library, communications, people, analytics, MAC/MAD, offline and developer-ecosystem policies/contracts/workspaces.

Outstanding end-to-end gates include complete route/permission coverage; production IdP provisioning and session lifecycle; all-domain HTTP replica-set tenant-isolation and concurrency tests; backup/restore and disaster recovery; durable finance and library lifecycles; authenticated announcement delivery; analytics execution and export artifacts; MAC secret/configuration and provider deployment orchestration; MAD authoritative telemetry and alerts; secure offline persistence/replay/device trust; and full responsive browser/accessibility acceptance.

The companion repository documents distinct OIDC, tenant/MongoDB audit and Gradebook vertical slices, plus a static-shell PWA. Its README explicitly states that offline authenticated data, durable queues, conflict resolution and Device SDK/Local Bridge are not implemented. These are useful legacy implementation/evidence assets, not proof of parity with the primary repository.

## 5. Parallel execution priorities

1. **Security foundation:** finish immutable tenant context across HTTP, workers, events, storage, cache and search; complete deny-by-default authorization and route inventory; transactional audit/outbox; production IdP lifecycle.
2. **Data and operations:** enforce least-privilege MongoDB runtime roles; test replica-set rollback, retries, election, cross-tenant negatives and concurrent uniqueness; prove backup/restore, RPO/RTO and recovery.
3. **Academic vertical slices:** complete admissions-to-student handoff, timetable dependencies, learning content/activity/assignment/assessment, gradebook-to-transcript/progression and student/staff lifecycle.
4. **Finance and library:** durable ledger and compensating reversals; verified provider events; payment/refund/reconciliation; copy/loan/hold concurrency; fines and audited posting.
5. **MAC/MAD:** configuration registry and Vercel sync with drift/rollback; secret-provider integration; tenant provisioning saga; authoritative health/resource/finance telemetry and incident alerts.
6. **Communications and analytics:** audience-safe announcements, durable delivery/retry; first-party learning events, source-level authorization, query/index workers, lineage and secure export artifacts.
7. **Offline/device and developer platform:** safe data classification, tenant/device partitioning, encryption, idempotent replay, explicit conflict resolution, device registration/revocation, SDK and extension lifecycle.
8. **Frontend and documentation:** connect every workspace to real APIs; remove only true placeholders after service acceptance; preserve truthful unavailable states; finish WCAG 2.2 and browser/device journeys.

Parallel work is allowed, but dependency gates are mandatory. Never bypass identity, tenant isolation, audit or data integrity to accelerate a downstream feature.

## 6. Shared module acceptance standard

A module can be marked complete only after: real user journeys; authenticated tenant-scoped API; authoritative persistence and migrations/indexes; RBAC/ABAC and audit/outbox; idempotency/concurrency/failure recovery; unit and contract tests; HTTP plus MongoDB replica-set integration and cross-tenant negative tests; browser E2E and accessibility; operational telemetry/runbooks; and synchronized catalogue/docs. Exact-head CI must pass in both repositories. Production acceptance additionally requires live authenticated deployment and operational recovery evidence.

## 7. Two-repository reconciliation rules

- Maintain both repositories; do not force-push, overwrite or blindly copy entire trees.
- Compare default branch heads, open PRs, migrations, dependency versions, domain contracts, tests and docs before each port.
- Map stable 91-module IDs and acceptance evidence explicitly; adapt to each repository's architecture.
- Keep per-repository commit, PR and CI evidence. Passing checks in one repository never substitutes for the other.
- Only declare shared capability parity after both implementations and tests are reconciled. Full file-tree parity has not been established.

## 8. Repository administration blockers

The latest open repository issue reports both main branches unprotected and Dependency Graph enablement unconfirmed. Dependency Review has passed on recent PRs, so do not describe it as universally failing. Inspect and enforce required status checks, code-owner/security review, dependency alerts and least-privilege permissions through the repository owner controls.

## 9. Next execution checkpoint

Revalidate open PR #1070, inspect the latest default-branch heads in both repositories, continue the open whole-project frontend issue and academic calendar lifecycle issue, then deliver the next smallest high-value vertical slice with exact-head tests. Do not claim completion until the shared acceptance standard is met.

---
*Prepared 2026-12-24 from connected repository evidence and current official research references. This document is a research and execution register, not a claim that work described as outstanding has been implemented.*


## 10. Live revalidation and expanded global research — 24 December 2026

### Canonical programme and repository parity
- Re-fetched `docs/modules/catalog.md` on primary main: 91 module rows, 91 unique IDs, 91 In progress, 0 Planned, 0 complete/verified and 0 production-accepted. This is an active-delivery classification, not a completion claim.
- Re-fetched `DOCS/ULMS-91-Module-Catalog.md` on the companion repository. Its content is byte-for-byte identical to the primary catalogue at this checkpoint (same blob SHA `92cd94f3c39f084ada056780593f0849950bbd9e`). This confirms catalogue parity only, not source-tree or runtime parity.
- Current GitHub repository metadata reports admin/maintain/push access for the connected accounts on both `developulms/ulms` and `helloinnovators4/ulms`. This supersedes older read-only/pull-only access notes where they conflict with the current API evidence.
- The GitHub pulls API returned 63 open PRs in the primary repository and 7 in the companion repository; all 69 were drafts at the time checked. Many primary PRs are intentionally stacked; draft status is not acceptance or merge approval.

### Current implementation examples
The primary catalogue and source tree document partial foundations across all 16 workstreams: tenant and identity controls; academic calendar/curriculum/admissions/timetable; learning content/activities/assignments/gradebook; immutable grade review/results/transcript policies; people profiles/documents; fee schedules/payment/refunds/ledger; library resources/circulation/holds/fines; communication audience/templates/preferences; MAC configuration/security/provider/deployment; MAD metrics/health; native event/integration contracts; API/SDK/extensions; IndexedDB/PWA/sync/device policies; worker/backup/recovery; and reporting/search/analytics. All remain in progress and require their own end-to-end acceptance.

### Additional official research refresh
- **Tenant security and asynchronous work:** OWASP's Multi-Tenant Security Cheat Sheet explicitly calls out tenant context injection, cross-tenant leakage, cache/storage/queue isolation, noisy-neighbour controls and tenant-aware asynchronous work. ULMS must bind tenant context to authenticated producers and re-establish and re-authorize it in consumers; cross-tenant worker access must be explicit, minimal and audited. https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
- **Identity security:** IETF RFC 9700 is the current OAuth 2.0 Security Best Current Practice (January 2025). ULMS's identity/session implementation and any optional federation adapters should be reviewed against its updated threat model and deprecated insecure modes. https://www.rfc-editor.org/rfc/rfc9700.html
- **Accessibility:** WCAG 2.2 is a W3C Recommendation (12 December 2024) and should be the acceptance baseline across responsive workspaces, administrative consoles, keyboard/touch interaction and PWA states. Automated checks must be supplemented by human keyboard and assistive-technology testing. https://www.w3.org/TR/WCAG22/
- **Observability:** OpenTelemetry defines vendor-neutral generation, collection and export of traces, metrics and logs; it is not itself a storage/visualization backend. ULMS must retain ownership of telemetry data, retention, access controls and MAD's authoritative operational metrics. Optional OTLP export can be a replaceable boundary, not a runtime dependency. https://opentelemetry.io/docs/what-is-opentelemetry/
- **Education AI governance:** EU AI Act Annex III identifies specific education/vocational-training intended purposes, including admission/access decisions, evaluation of learning outcomes and certain exam-proctoring uses. Classification depends on intended purpose and the listed use case; not every AI feature in an education product is automatically high-risk. ULMS AI features need purpose-specific classification, human oversight, traceability, documentation, risk management and jurisdiction-specific legal review before release. https://ai-act-service-desk.ec.europa.eu/en/ai-act/annex-3 and https://ai-act-service-desk.ec.europa.eu/en/education-and-vocational-training
- **Library technology:** ISO 28560-1:2023 defines RFID data elements and implementation guidance for libraries, while NISO SIP is a widely used interface between integrated library systems and self-service devices. ULMS should implement its own catalogue/circulation/device model and keep optional RFID/SIP adapters at the edge. https://www.iso.org/standard/85148.html and https://www.niso.org/standards-committees/sip
- **Higher-education capability mapping:** 1EdTech's current standards portal distinguishes higher-education Edu-API from K–12 OneRoster and separately maps LTI, QTI, CASE, Caliper, CLR/Open Badges and Common Cartridge. These remain capability maps for ULMS-owned native engines, not mandatory external services. https://standards.1edtech.org/

### CI coverage gap and corrective work
The primary CI, CodeQL, Dependency Review, API-container and repository-governance workflows previously restricted pull-request events to target branch `main`. That prevented stacked PRs targeting intermediate implementation branches from receiving the same checks. A corrective workflow change removing the target-branch restriction was committed across the MAC deployment PR dependency chain (#1066, #1068 and #1078 base/head branches as applicable). Exact-head runs were observed starting for #1066, #1068 and #1078; their results were still pending/in progress at the time of this note. PR #1080's check-run query returned no runs; do not claim it passed. The root and downstream branches must be reconciled in dependency order and exact-head checks must finish before any merge.

### New MAC queue claim acceptance increment
- PR #1080: https://github.com/developulms/ulms/pull/1080
- Adds malformed tenant/operation identifier rejection before entering tenant context and focused tests for tenant-scoped read/write filters, permission denial, stale candidate versions, lost compare-and-set races, active leases and bounded queue/lease limits.
- It is stacked on PR #1078. It does not implement polling, lease heartbeat, step execution, provider side effects, retry/dead-letter processing or rollback.
- Source and test files were fetched back from the PR branch after commit. CI check runs were not returned for #1080 at this checkpoint; tests are not claimed as executed.

No production deployment, external standards certification, legal compliance or complete-module acceptance is inferred from this research/audit.


## Exact-head engineering verification update — 24 December 2026

- **PR #1066:** CI, CodeQL, Dependency Review, API-container and repository-governance checks all passed at the inspected head. The PR remains draft/stack root; no merge or production acceptance is implied.
- **PR #1068:** all five checks passed at its inspected head. It remains draft and depends on #1066.
- **PR #1078:** the initial run found the raw MongoDB boundary allowlist omitted the new dedicated MAC queue repository. The test allowlist was corrected without weakening tenant-scoped reads/writes. The corrected exact-head CI (typecheck, build and all tests), CodeQL, Dependency Review, API-container and governance checks all passed. It remains draft and depends on #1068.
- **PR #1080:** exact-head CI (typecheck, build and all tests), CodeQL, Dependency Review, API-container and governance checks all passed. It adds regression coverage for malformed tenant/operation identifiers, tenant-scoped reads/writes, permission denial, stale versions, compare-and-set races, active leases and bounded queue/lease parameters. It remains draft/stacked and must be reconciled after its parent chain.
- **PR #1081 — ANA-002:** adds strict own-data-property validation for metric definitions and dense native dimension arrays, rejecting symbol/accessor properties, sparse arrays, subclasses and extra array properties. Source/tests were fetched back from the branch. CI, CodeQL and API-container checks were still running at this checkpoint; no pass is claimed yet.
- **CI workflow correction:** the MAC dependency chain now carries pull-request workflow triggers without a main-only target filter. This enables stacked PRs to receive checks when their base branch contains the updated workflows. Exact-head status still must be checked per PR; the change does not retroactively guarantee checks on every historical stack.

All listed PRs remain draft. Passing CI does not authorize merging a draft, replace human review, complete a module, or establish production acceptance.


## 24 December follow-up — privacy hardening and exact-head CI

### Analytics privacy regression
- Primary repository PR #1082: https://github.com/developulms/ulms/pull/1082
- Hardened both metric-dimension and first-party learning-event attribute key checks against common underscored/hyphenated PII variants, including `student_id`, `staff_id`, `national_id`, `date_of_birth` and `passport_number`; added regression cases.
- PR #1082 was opened as a draft. Its five exact-head workflows were queued at the last observation; no CI success is claimed yet.
- The companion repository has the same first-party learning event contract and test paths, so the event-key guard and regression cases were mirrored directly to its main branch. The companion repository does not currently contain the primary repository's metric-definition policy source/test paths; those changes remain primary-only until the corresponding module exists there.

### MAC worker stack exact-head verification
- PR #1078 head `94c534189b0d837ddfdcce494fb20b85b5c0ac96`: CI, CodeQL, Dependency Review, API-container and repository-governance workflows all completed successfully.
- PR #1080 head `f8a2b2bf36a8e6a741bebcfff21a2306b0202ebf`: all five required workflows completed successfully.
- Both remain draft stacked PRs. Passing CI does not authorize merge, does not establish production acceptance, and does not complete the MAC deployment worker lifecycle.

### Additional primary-source research references
- OWASP's current multi-tenant guidance specifically addresses context injection, storage/cache/queue isolation, noisy-neighbour controls, tenant-aware asynchronous work, producer trust and consumer re-authorization. ULMS should use it as a threat-model checklist, not as a product dependency: https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
- OAuth 2.0 integrations and session boundaries should be assessed against IETF RFC 9700 (January 2025), which updates OAuth security threat guidance and deprecates weaker modes: https://www.rfc-editor.org/rfc/rfc9700.html
- WCAG 2.2 remains the W3C Recommendation baseline for responsive browser/PWA and console interfaces; automated checks need manual keyboard, focus, touch-target and assistive-technology validation: https://www.w3.org/TR/WCAG22/
- OpenTelemetry is a vendor-neutral instrumentation/collection/export framework for traces, metrics and logs, not the backend or visualization layer. ULMS retains ownership of telemetry storage, retention, tenant privacy and MAD dashboards: https://opentelemetry.io/docs/what-is-opentelemetry/
- 1EdTech's official standards portal maps Edu-API (higher-education academic enterprise data), LTI (tool launch), QTI (assessment exchange), CASE (competency frameworks), Caliper (learning analytics), CLR and Open Badges (verifiable achievements). ULMS builds its own native domain engines and uses these only as optional format/edge compatibility targets where chosen: https://standards.1edtech.org/
- ISO 28560-1:2023 defines RFID data elements and implementation guidance for library items and circulation. ULMS should keep RFID/device integrations behind a replaceable library-device boundary: https://www.iso.org/standard/85148.html
- EU AI Act Annex III specifically lists certain education uses such as admissions/access decisions, learning-outcome evaluation and exam-proctoring behaviour monitoring. Classification depends on intended purpose and the precise listed use case; do not label every education AI feature high-risk automatically. Obtain legal review for each intended use: https://ai-act-service-desk.ec.europa.eu/en/ai-act/annex-3 and https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-6

These references inform architecture and acceptance criteria; they do not prove ULMS conformance or certification.


## Global architecture research extension — 24 December 2026

### Comparative product and engineering research
- **Moodle:** its documented core-plus-plugin architecture demonstrates how stable extension contracts and consistent install/upgrade/permission handling keep custom functionality out of core. ULMS should reproduce the architectural lesson through its own typed module/extension contracts, permission model, lifecycle and compatibility rules—not Moodle code or APIs. Reference: https://docs.moodle.org/dev/Moodle_architecture
- **Open edX:** its documented mix of a modular platform core, independently deployed applications, React micro-frontends and event-bus messaging illustrates a staged decomposition strategy. ULMS should retain a coherent domain-first core, extract services only where independent deployment is justified, and use its own versioned event envelope and outbox. References: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html and https://docs.openedx.org/projects/openedx-events/en/latest/concepts/event-bus.html
- **Sakai and Canvas:** both are useful open-source product/UX and institutional workflow comparators. Their public descriptions and code/licensing are research inputs only; ULMS must not copy code without a deliberate license review and must not make either platform a runtime dependency. References: https://www.sakailms.org/ and https://github.com/instructure/canvas-lms
- **MongoDB architecture:** MongoDB documents the trade-offs between database-per-tenant and shared collections with a tenant key, warns against one collection per tenant in a shared database, and stresses that shared-collection isolation must be enforced by the application tier. MongoDB multi-document transactions provide ACID guarantees but should be used when atomicity spans documents/collections, not as a substitute for sound document modelling. ULMS's tenant boundary, indexes, replica-set acceptance and per-operation authorization remain mandatory. References: https://www.mongodb.com/docs/atlas/build-multi-tenant-arch/ and https://www.mongodb.com/docs/manual/core/transactions/
- **Security and identity:** OWASP's current multi-tenant guidance highlights tenant-context injection, cross-tenant leakage, cache/storage/queue isolation, noisy-neighbour controls and reauthorization in asynchronous consumers. OAuth/OIDC integrations should be assessed against IETF RFC 9700; standards are design constraints, not external runtime dependencies. References: https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html and https://www.rfc-editor.org/rfc/rfc9700.html
- **Accessibility and observability:** WCAG 2.2 is the current W3C Recommendation baseline for browser, PWA and admin interfaces. OpenTelemetry can provide vendor-neutral instrumentation/export, but ULMS must own tenant-safe telemetry storage, retention, access and MAD presentation. References: https://www.w3.org/TR/WCAG22/ and https://opentelemetry.io/docs/what-is-opentelemetry/
- **Education data exchange:** Edu-API, LTI, QTI, CASE, Caliper, CLR and Open Badges remain optional compatibility/export targets only. ULMS develops its own academic, learning, assessment, analytics and credential engines; no 1EdTech hosted API or service is required. References: https://standards.1edtech.org/ and https://openbadges.org/build
- **Library/device standards:** ISO 28560-1:2023 is a useful RFID data-format reference; device and circulation support should sit behind ULMS-owned replaceable hardware/protocol adapters. Reference: https://www.iso.org/standard/85148.html
- **EU AI governance:** Annex III includes certain intended educational uses involving admission/access, learning-outcome evaluation, education-level placement and test-behaviour monitoring. Risk classification is purpose- and use-case-specific; ordinary analytics or every AI feature is not automatically high-risk. Each proposed AI workflow needs purpose definition, impact assessment, human oversight, traceability and legal review. References: https://ai-act-service-desk.ec.europa.eu/en/ai-act/annex-3 and https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-6

### Architecture decisions retained for ULMS independence
1. Native domain models, APIs, persistence, workflows, authorization and UI remain ULMS-owned.
2. External standards are optional interchange formats, conformance targets or edge adapters; they are not mandatory upstream APIs.
3. Multi-tenant boundaries are derived from authenticated server context and re-established/reauthorized in every worker; tenant IDs supplied by clients are never authority.
4. MongoDB remains native: controlled collection strategy, tenant-aware indexes, migrations, replica-set transactions, outbox/inbox and recovery tests.
5. Extension points must be versioned, permissioned, observable, resource-bounded and revocable; no extension can bypass tenant isolation or audit.
6. Accessibility, privacy, security, operational resilience and evidence-based acceptance are release gates across every workstream.

### PR #1082 — additional privacy guard coverage
- The analytics privacy draft now additionally rejects common student/learner/staff/employee/person/user identifier and number variants, national identifiers, passport numbers and birth-date field names in metric dimensions and telemetry attribute keys.
- Regression tests were expanded in the primary PR branch. The first-party learning-event source and tests were mirrored to companion main because those exact paths exist there; metric-definition policy paths are still absent from the companion repository and were not fabricated.
- Latest exact-head primary PR #1082: `55f0aa1abb940efb8473646607747d94b5e855c6`. At this checkpoint Dependency Review and Repository Governance passed; ULMS CI, CodeQL and API-container workflows were still running. No full CI pass is claimed until all five finish.
- PR remains draft and unmerged. The change is a privacy-contract hardening increment, not a complete analytics module or a substitute for source-workflow authorization, persistence, retention and query-path controls.

These research findings inform ULMS's own design. They do not establish certification, legal compliance, production readiness or completed module acceptance.

## Follow-on research and tenant-boundary implementation checkpoint — 24 December 2026

### Additional global research
- MongoDB's current multi-tenant guidance differentiates shared collections in one database, separate databases per tenant and separate deployments. The shared-collection pattern relies on application-tier tenant enforcement; the documentation warns against one collection per tenant in one database. The architecture must be selected by tenant scale, workload, customization and isolation requirements, with an explicit migration path as requirements evolve. References: https://www.mongodb.com/docs/atlas/build-multi-tenant-arch/ and https://www.mongodb.com/docs/manual/core/moveable-collections/multi-tenant/
- MongoDB Search also documents tenant-aware search index patterns and isolation assumptions. Search/index filtering must not be mistaken for authorization; every search request still needs trusted tenant scoping and post-query access controls. Reference: https://www.mongodb.com/docs/search/deployment/multi-tenant-architecture/
- OWASP's refreshed multi-tenant guidance calls out tenant-aware queue depth, concurrency, retries, dead-letter access, idempotency and consumer-side reauthorization. ULMS worker consumers must treat shared queues as transport, not as tenant security boundaries. Reference: https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
- MongoDB multi-document transactions provide ACID guarantees, but single-document atomicity and deliberate data modelling should be preferred where sufficient. Transactions are required only where a workflow needs atomic changes across documents/collections; they do not replace idempotency, outbox delivery, retries or recovery. Reference: https://www.mongodb.com/docs/manual/core/transactions/
- Open edX's 2026 impact report highlights continued investment in composable frontend architecture, plugin slots, documented APIs and permission architecture. This supports ULMS's modular workspace and governed extension direction, while ULMS remains independent of Open edX services. Reference: https://openedx.org/wp-content/uploads/2026/11/2026-Digital-Impact-Report.pdf

### PLT-001 tenant-context guard hardening — draft PR #1085
- Identified a validation mismatch: the HTTP tenant guard previously used Array.prototype.some() for membership validation, which skips sparse-array holes, and did not enforce the same identifier length, membership-count, duplicate and accessor constraints as the downstream tenant-context service.
- Added request-boundary validation for bounded subject/tenant identifiers, a maximum of 100 memberships, ordinary dense arrays, unique memberships, and own enumerable data properties. Accessor-backed claims are rejected without invoking getters. An explicitly present active-tenant claim must be a bounded member of the authenticated membership list.
- Added regression tests for duplicate, sparse, decorated, oversized and accessor-backed claims, plus invalid subject and active-tenant claims.
- Primary PR: https://github.com/developulms/ulms/pull/1085 — draft, not merged. The branch is based directly on main and changes only the guard and focused test. Exact-head CI is pending/awaiting workflow results; no test pass is claimed yet.
- The companion repository did not expose the same guard/test paths at the checked paths; no duplicate implementation was fabricated. Its catalogue and research documentation continue to be synchronized where matching files exist.

### PR #1082 validation correction
- The analytics privacy branch was rebased onto the then-current mainline at head f351f09e68aca73a9646a6dfa6757133ca9ef822. API-container, Dependency Review and Repository Governance had passed; ULMS CI and CodeQL were still running at the last inspection. PR remains draft. The earlier head 55f0aa1... recorded in the previous checkpoint is superseded and must not be treated as the current head.

These changes are partial security hardening increments. They do not complete PLT-001 or analytics, and they do not establish production acceptance, certification or compliance.

## CI completion update — 24 December 2026
- Correction to the earlier PR #1082 pending-status note: exact-head workflows for head f351f09e68aca73a9646a6dfa6757133ca9ef822 subsequently completed successfully across all five required checks: ULMS continuous integration, CodeQL, dependency review, API container image and repository governance. PR #1082 remains a draft and unmerged.
- PR #1085 was rebased onto the current mainline after the catalog and audit documentation commits. Its rebased head is 5e1d5e167412b0e55e7c6a33e21a4eea9f325b46, one commit ahead and zero behind main at the time of rebasing. Its exact-head workflows must be rechecked; previous workflow results belong to the superseded head and are not validation evidence for the rebased commit.

## Final branch-head correction — 24 December 2026
- PR #1085 was rebased after the catalogue and audit documentation commits. The current head at this checkpoint is ff7afbd8b194531af44285fd1143f431bf63c2ad, one commit ahead and zero behind main.
- On this exact head, API container image, dependency review and repository governance have passed. ULMS CI and CodeQL remain in progress; the MongoDB replica-set setup completed in CI and the workspace setup is underway. No full exact-head validation is claimed yet.
- PR #1082's five required checks have all passed on head f351f09e68aca73a9646a6dfa6757133ca9ef822; it remains a draft and unmerged.

## Additional global research and implementation update — 24 December 2026

### Multi-tenant and database architecture
- MongoDB's current official guidance distinguishes a database per tenant from shared collections with a tenantId field. It advises choosing based on tenant count, workload uniformity, isolation and customization needs, and warns against a collection-per-tenant pattern within one database. Shared collections require strict application-tier enforcement for every query; database-per-tenant can offer stronger database-user boundaries for smaller/stable tenant populations. https://www.mongodb.com/docs/atlas/build-multi-tenant-arch/
- MongoDB documents multi-document ACID transactions across replica sets and sharded clusters, while recommending document-level atomicity and deliberate data modelling where sufficient. ULMS should use transactions for real multi-document invariants, not as a substitute for idempotency or recovery. https://www.mongodb.com/docs/manual/core/transactions/
- MongoDB's Node driver supports multiple connections for data separation and architecture-specific connection pools; this is a design option, not a reason to create unbounded per-tenant pools. https://www.mongodb.com/docs/drivers/node/current/connect/multiple-connections/

### Security, scale and operations
- OWASP's current multi-tenant cheat sheet highlights tenant-context injection, cross-tenant leakage, queue/cache/storage poisoning, offboarding gaps, noisy neighbours and tenant-aware asynchronous resource controls. ULMS workers must reauthorize tenant context at consumption and enforce per-tenant quotas at queues and shared bottlenecks. https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
- NIST's August 2026 initial public draft on multi-cloud architecture identifies identity, telemetry, configuration/change management, data protection and compliance as difficult cross-provider control planes. ULMS should model hosting providers behind native provider adapters and preserve one ULMS policy/audit plane; the draft is research input, not a certification requirement. https://www.nist.gov/news-events/news/2026/08/multi-cloud-architecture-challenges-draft-ir-8613-available-public-comment

### Accessibility and AI governance
- W3C recommends using WCAG 2.2 to maximize future applicability; its additions include focus visibility, target size and accessible authentication considerations. ULMS UI acceptance should include keyboard, focus, touch target, zoom/reflow and accessible authentication checks. https://www.w3.org/TR/WCAG22/
- EU AI Act Annex III includes specific education and vocational-training AI intended uses, such as systems used to determine access/admission, evaluate learning outcomes, assess appropriate education level, or monitor prohibited behaviour during tests. Classification depends on intended purpose and the Act's applicable conditions/exceptions; not every educational AI feature is automatically high-risk. https://eur-lex.europa.eu/eli/reg/2024/1689/2026-07-27/eng

### New implementation evidence
- Primary PR #1085 exact head 39fab47a82b194bad4c26991b6f0ef73130186ec passed all five required workflows: ULMS CI, CodeQL, dependency review, API container image and repository governance. It remains a draft and unmerged.
- Primary PR #1086 introduces COM-005 in-app preference enforcement and explicit UI delivery-capability messaging. Draft; exact-head validation pending.
- Companion notifications currently use a separate apps/api/src/communications implementation and do not yet have the same preference persistence/API contract. This is a known source-parity gap, not an excuse to fabricate identical file paths.

No module is promoted to complete and no production acceptance or deployment is claimed.

### Interoperability, identity, observability and library technology — additional research
- 1EdTech's standards portfolio covers higher-education enterprise data exchange (Edu-API), tool launch and integration (LTI), K–12 roster interchange (OneRoster), assessment exchange (QTI), credentials (Open Badges/CLR) and learning analytics (Caliper). These define useful data shapes, workflows and interoperability tests; ULMS will implement native domain models and services and offer optional compatibility adapters rather than depend on 1EdTech APIs. https://standards.1edtech.org/ and https://www.1edtech.org/standards/edu-api
- IETF RFC 9700 (January 2025) is the current OAuth 2.0 Security Best Current Practice, updating the threat model and deprecating insecure modes. ULMS identity and API authorization design should be assessed against its current recommendations while keeping ULMS's own identity, policy and audit plane. https://datatracker.ietf.org/doc/html/rfc9700
- OpenTelemetry is a vendor-neutral framework/toolkit for generating, collecting and exporting traces, metrics and logs; it is not itself a telemetry storage or visualization backend. ULMS should keep the telemetry pipeline portable and retain ownership of retention, access control, tenant-safe labels and MAD visualization. https://opentelemetry.io/docs/what-is-opentelemetry/
- ISO 28560-1:2023 defines RFID data elements and implementation guidance for library items, including circulation and inter-library loan use cases. ULMS library RFID should be a replaceable hardware/protocol adapter around the native catalog and circulation model. https://www.iso.org/standard/85148.html
- GDPR Article 25 requires data protection by design and by default, including appropriate technical and organisational measures and data minimisation. ULMS needs privacy-by-design controls for academic, financial, identity, analytics and notification data, with tenant-specific retention and access governance. https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/

## Exact-head CI and remediation correction — 24 December 2026
- PR #1085: the earlier head 39fab47a82b194bad4c26991b6f0ef73130186ec passed all required workflows. It was subsequently rebased onto the latest mainline to avoid accumulating documentation drift. Current head is 78dcaf41f522de8280d2a8c0b742ee33f7b03221. On this head, repository governance passed; dependency review was queued; ULMS workspace CI, API-container build and TypeScript/JavaScript analysis were still running at the last inspection. Prior-head successes are not current-head acceptance.
- PR #1086: CI on its earlier head found a TypeScript contract error because the preference document interface omitted the required tenantId field from TenantOwnedDocument. The interface was corrected and the branch rebased onto latest mainline. Current head is 7735b4cfeb3e9ca07ec566a4d7b447a351c6c306. Repository governance and dependency review passed; workspace typecheck/build/tests, API-container build and TypeScript/JavaScript analysis were still running at the last inspection. The earlier typecheck failure is fixed in the current branch; current-head validation remains pending.
- PR #1078 and #1080 continue to have all six observed check runs successful on their inspected heads; both remain draft and unmerged.
- PR #1082 continues to have all six observed check runs successful on head f351f09e68aca73a9646a6dfa6757133ca9ef822; it remains draft and unmerged.

No production deployment or production acceptance was performed in this checkpoint.

## Final check-state refresh — 24 December 2026
- PR #1085 current inspected head 03b0c15323fb0a8d3e8901fc6572816c6955f720: all six check runs completed successfully (workspace typecheck/build/tests, CodeQL, TypeScript/JavaScript analysis, API container image, dependency review and required governance documents). The PR remains draft and unmerged; passing CI is not production acceptance.
- PR #1086 current inspected head 0309ab7c071338df05e0191345dec04f3d36e084: CodeQL, TypeScript/JavaScript analysis, API container image, dependency review and required governance documents completed successfully. Workspace typecheck and build passed; its test step was still running at the last inspection. The earlier tenantId type error is fixed. The PR remains draft and unmerged.
- PRs #1078 and #1080 each have all six observed check runs successful on their inspected heads; both remain draft and unmerged.
- PR #1082 has all six observed check runs successful on its inspected head; it remains draft and unmerged.

No module has been marked complete; no production deployment or production acceptance was performed.

## Final CI completion — 24 December 2026
- PR #1086 head 0309ab7c071338df05e0191345dec04f3d36e084 subsequently completed all six observed check runs successfully: workspace typecheck/build/tests, CodeQL, TypeScript/JavaScript analysis, API container image, dependency review and required governance documents. It remains draft and unmerged.
- PR #1085 head 03b0c15323fb0a8d3e8901fc6572816c6955f720 also completed all six observed check runs successfully. It remains draft and unmerged.
- Passing CI validates these change sets against their configured workflows only. It does not complete the affected module, establish production acceptance or constitute a deployment.


## Live revalidation and independent-technology execution update — 24 December 2026 (11:20 UTC)

### Current canonical inventory and cross-repository correction
- Primary mainline `docs/modules/catalog.md` is the canonical 91-module register: 91 In progress, 0 Planned, 0 whole modules verified complete, 0 production-accepted. "In progress" means partial or active delivery, not completion.
- A live fetch found that the companion catalogue mirror had drifted from the primary file despite an earlier parity note. The companion mirror `DOCS/ULMS-91-Module-Catalog.md` has now been replaced with the canonical primary catalogue and fetched back. Both catalogue files now have identical blob SHA `f4e0c7008d4eac1a7d2127637823790d8f8d0d60`. This proves catalogue-document parity only, not source-code/runtime parity.
- Current open pull request search: primary repository 64 open, all 64 draft; companion repository 7 open, all 7 draft. No non-draft PR was available to merge. Draft stacks must be reviewed in dependency order; do not convert or merge them merely to reduce queue size.
- Repository metadata currently confirms admin/maintain/push access for the connected accounts on both repositories. Mainline workflow status and PR-head workflow status must be checked separately.

### New security correction on MAC worker recovery
- Primary PR #1084: https://github.com/developulms/ulms/pull/1084
- Review of `services/api/src/mac/mac-deployment-worker-recovery-policy.ts` found that a typed recovery context could still be influenced by inherited fields or accessor-backed properties. The validator enumerated own string keys but then read values normally, which could invoke getters; inherited fields were not excluded.
- Updated the PR branch to require a plain or null-prototype record, allow only the exact expected own keys, and accept only enumerable data descriptors. Getter/setter-backed fields, inherited values, symbols, non-enumerable extras and malformed objects now fail closed. Descriptor/proxy exceptions are caught and rejected. Added regression tests verifying inherited fields are rejected, getters are not invoked, and symbol/non-enumerable properties are rejected.
- Latest PR head after the code and test commits: `57a362477004d1db490f05d1cff01662d681d73e`. Five workflows (ULMS CI, CodeQL, dependency review, API container and repository governance) were queued when checked. They have not yet been confirmed passing. The PR remains a draft stacked on the MAC queue-claim work. This is a security-policy/test increment only; it does not implement the persistent worker poller, provider executor, durable retry/dead-letter store, cancellation persistence, reconciliation engine or rollback.
- Companion code was not fabricated: this specific MAC worker recovery path is being developed in the primary repository and its presence/parity in the companion must be established through an explicit code-and-test mapping before porting.

### Global research refresh: standards, governance and independent implementation
- **1EdTech interoperability portfolio:** the official portal currently separates Edu-API (higher-education administrative exchange), LTI 1.3 (secure platform/tool launch and service access), QTI (assessment representation/delivery), CASE (competency frameworks), Caliper (learning activity analytics), Common Cartridge, CLR and Open Badges. ULMS uses these as capability research only. ULMS-native academic records, tool registry/launch broker, assessment authoring/delivery/scoring, event model, competency registry and credential lifecycle must be developed and operated independently. Optional import/export bridges are isolated, replaceable edge adapters; disabling every bridge must not disable ULMS workflows. https://standards.1edtech.org/ and https://standards.1edtech.org/lti/
- **Specification licensing and IP:** 1EdTech's specification licence states that its produced materials are copyrighted, requires attribution for permitted specification use, grants a defined licence to develop products implementing specifications, and does not generally grant rights to modify or create derivative specification documents. Patent/IP notices also need review. ULMS should author its own specifications, requirements, data models and code; never copy 1EdTech specification text, diagrams, certification assets or source code without the relevant permission and legal review. This is an engineering/IP governance control, not a reason to rely on any 1EdTech service. https://www.1edtech.org/standards/specification-license and https://standards.1edtech.org/guides/governance
- **Verifiable credentials:** W3C Verifiable Credentials Data Model v2.0 became a W3C Recommendation on 15 May 2025. It describes issuer, holder and verifier roles, machine-verifiable claims and privacy/security considerations. ULMS should build its own credential issuance, holder export, verifier, status/revocation and key-custody services; compatibility formats can remain optional. https://www.w3.org/TR/vc-data-model/ and https://www.w3.org/news/2025/the-verifiable-credentials-2-0-family-of-specifications-is-now-a-w3c-recommendation/
- **Accessibility:** WCAG 2.2 is a W3C Recommendation (12 December 2024) and W3C encourages using the most current WCAG version. Acceptance must include keyboard operation, visible focus, target size, reflow/zoom, accessible authentication, screen-reader semantics and manual evaluation across responsive and PWA states. https://www.w3.org/TR/wcag/
- **Observability:** OpenTelemetry is a vendor- and tool-neutral framework/toolkit for generating, collecting and exporting traces, metrics and logs; it is not itself a storage or visualization backend. ULMS must own telemetry storage, retention, tenant privacy, alert policy and MAD dashboards. Optional OTLP export is replaceable and not a mandatory dependency. https://opentelemetry.io/docs/what-is-opentelemetry/ and https://opentelemetry.io/docs/concepts/semantic-conventions/
- **Identity security:** IETF RFC 9700 is OAuth 2.0 Security Best Current Practice (January 2025). Review native ULMS session/token boundaries and any optional federation adapters against its current threat model and deprecated insecure modes. https://www.rfc-editor.org/rfc/rfc9700.html
- **Tenant security:** OWASP's multi-tenant guidance emphasizes deriving tenant authority from verified identity, re-authorizing asynchronous consumers, isolating queues/caches/storage, and auditing explicit cross-tenant access. A tenant identifier in a client header or job payload is not authority. https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
- **MongoDB correctness:** multi-document transactions provide ACID guarantees across operations/collections when required; document-level atomicity and deliberate modelling should be preferred where sufficient. Change Streams expose replica-set/sharded deployment data changes but do not replace the transactional outbox, idempotent consumers or application authorization. https://www.mongodb.com/docs/manual/core/transactions/ and https://www.mongodb.com/docs/manual/changestreams/
- **Higher-education capability modelling:** UCISA's Higher Education Reference Models provide generalized business/data architecture for a whole-institution view. Use them to test whether ULMS scope covers institutional capabilities beyond student learning, while retaining ULMS's own domain model and governance. https://www.ucisa.ac.uk/Communities/Enterprise-Architecture/HERM
- **Modular learning platform research:** Open edX documents a platform core supported by independently deployed applications and micro-frontends. Moodle documents a core/plugin model. ULMS should learn the lessons of bounded extension contracts and staged decomposition, but keep its approved React/TypeScript and NestJS/Fastify architecture, its own extension registry, permission enforcement and versioned event contracts. https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html and https://docs.moodle.org/dev/Moodle_architecture

### Global ecosystem architecture decision
The product has three distinct levels:
1. **ULMS-native core:** original domain models, internal service contracts, event envelope, workflow engines, identity, authorization, persistence, SDKs and control planes owned and operated by ULMS.
2. **Optional compatibility edge:** import/export or partner protocol adapters, individually enabled by an institution, isolated from core workflows and replaceable without data loss.
3. **Independent acceptance:** ULMS-owned fixtures, validators, conformance tests, tenant-isolation tests and operational drills. Do not claim certification by an external standards body unless a formal certification process has actually been completed.

### Next parallel execution slices
- Continue the existing in-progress work in tenant-context and MAC deployment worker stacks; do not reset or replace active branches.
- In parallel, advance dependency-safe partial work in admissions/student handoff, timetable-to-course-offering dependencies, assignment/submission lifecycle, finance reconciliation/ledger persistence, library circulation concurrency, communication delivery, analytics query/export execution, PWA conflict persistence and device-key lifecycle.
- Every slice must include an identified module ID, code path, authenticated API, tenant-scoped persistence, permission/audit/outbox checks, failure/concurrency tests, browser journey and synchronized documentation.
- Run exact-head CI after each branch update. Keep results tied to the exact commit; do not carry a previous head's green checks forward after a rebase or new commit.
- No production deployment, external standards certification, legal compliance, full source-tree parity or whole-module acceptance is inferred from this update.

*This addendum records verified research and repository activity at the stated checkpoint. It does not claim that all remaining modules have been implemented.*


## Global research refresh and parallel engineering checkpoint — 24 December 2026

### Whole-university architecture research

The research baseline is expanded beyond LMS/SIS into the whole institution. UCISA's Higher Education Reference Models provide business-capability and data-reference models intended to describe a whole-institution view, map institutional objectives to people/process/information/technology, and identify common data concepts and ownership. ULMS uses this only as a completeness checklist; it will maintain its own domain vocabulary, capability model, canonical data contracts and governance. Source: https://www.ucisa.ac.uk/Communities/Enterprise-Architecture/HERM and https://www.ucisa.ac.uk/communities/enterprise-architecture/herm/

### Independent technology research crosswalk

- **Learning platform modularity:** Open edX documents a platform core supported by independently deployed applications and React micro-frontends. This is a useful decomposition lesson; ULMS retains its approved React/TypeScript and NestJS/Fastify architecture and owns its extension/runtime contracts. Source: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html
- **Interoperability capability landscape:** 1EdTech's current standards catalogue distinguishes Edu-API (higher-education academic enterprise data), LTI (trusted tool launch), QTI (assessment exchange), CASE (competency frameworks), Caliper (learning activity analytics), CLR and Open Badges (portable achievements). These are research references and optional edge compatibility targets only; no ULMS core workflow may require a 1EdTech API or hosted service. Source: https://standards.1edtech.org/ and https://www.1edtech.org/specifications
- **Credentials:** W3C Verifiable Credentials Data Model v2.0 is a W3C Recommendation dated 15 May 2025 and describes issuer, holder and verifier roles, claims and security/privacy considerations. ULMS will implement its own issuer, credential store/export, verifier, status/revocation and key custody; external format support is optional. Source: https://www.w3.org/TR/vc-data-model/
- **Identity and zero trust:** NIST SP 800-207 states that trust should not be inferred from network location or asset ownership; authentication and authorization for users and devices are separate resource-access decisions. ULMS must continuously bind trusted tenant, actor, device, workload and resource context. Source: https://csrc.nist.gov/pubs/sp/800/207/final
- **Tenant isolation:** OWASP's multi-tenant guidance is a security checklist for tenant context, authorization, cache/storage/queue boundaries and cross-tenant access testing. Client-supplied tenant identifiers and job payload tenant labels are not authorization. Source: https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
- **Accessibility:** W3C recommends using the most current WCAG version; WCAG 2.2 includes additional requirements relevant to focus, target size, authentication and accessible interaction. ULMS acceptance must include keyboard, screen reader, zoom/reflow and responsive/PWA testing, not only automated scans. Source: https://www.w3.org/TR/wcag/
- **Observability:** OpenTelemetry is a framework/toolkit for generating, collecting and exporting traces, metrics and logs; it is not itself a telemetry storage/visualization backend. ULMS must own retention, access controls, tenant privacy, alerting and MAD dashboards. Source: https://opentelemetry.io/docs/what-is-opentelemetry/
- **Database correctness:** MongoDB transactions provide multi-document ACID operations where required; Change Streams expose data changes but do not replace an application-level transactional outbox, idempotent consumers, tenant authorization or durable replay. Source: https://www.mongodb.com/docs/manual/core/transactions/ and https://www.mongodb.com/docs/manual/changestreams/

### Whole ecosystem coverage checklist

The capability review covers: platform and tenant lifecycle; identity and privileged security; MAC/MAD; admissions; student information; curriculum and academic administration; timetabling; learning content and course delivery; assessment and examination; grading, moderation and transcripts; credentialing; finance, ledger, fees, payment, refunds and reconciliation; library cataloguing, digital resources and circulation; people/HR and workload; student services; communications; analytics, reporting and search; integration/event infrastructure; developer APIs/SDK/extensions; PWA/offline synchronization and device identity; infrastructure orchestration; observability, backup, disaster recovery and institutional governance.

### New parallel FIN-006 code increment

- Primary PR #1091: https://github.com/developulms/ulms/pull/1091
- Branch: `fix/fin-006-strict-record-enumerability-20261224`; initial PR head `697754ff6fa77ba4e3d128e914fcb594063506cc`.
- The refund policy's `strictRecord` previously checked for own data descriptors and rejected symbols/accessors, but returned the original caller-owned object and accepted non-enumerable allowed properties. Reflection trap exceptions from hostile proxies were not normalized into the policy's fail-closed validation error.
- The new implementation snapshots only own enumerable data properties into a fresh null-prototype record, rejects hidden/accessor/inherited/unsupported fields, and converts reflection failures into a validation rejection. Tests cover a non-enumerable required field and a Proxy whose `ownKeys` trap throws.
- This is a primary-only partial FIN-006 hardening increment. The companion repository has FIN-006 catalogue/data descriptions but the corresponding `services/api/src/finance/refund-policy.ts` implementation path was not found. Do not copy the code into a guessed companion architecture; map its equivalent implementation first. The companion module catalogue and research/parity records must disclose this asymmetry.
- The PR was opened as a draft. At the initial check, no workflow runs/statuses were yet returned for the PR head; no test/CI pass is claimed. Keep FIN-006 In progress.

### Execution discipline

Continue MAC worker/queue/credential work and independent FIN-006, academic, library, offline and analytics slices in parallel where dependencies allow. Preserve stacked PR dependencies. A green check is valid only for the exact current head. Do not merge drafts, deploy production or mark a module complete without the complete module acceptance gates. Catalogue counts remain 91 In progress, 0 Planned, 0 verified complete and 0 production accepted.


### Follow-up exact-head validation — 24 December 2026

- **FIN-006 PR #1091** (`697754ff6fa77ba4e3d128e914fcb594063506cc`): all five exact-head workflows now pass — ULMS CI, CodeQL, API container, dependency review and repository governance. It remains a draft and unmerged; do not mark FIN-006 complete.
- **LIB-003 PR #1092** (`713821b6e5454682095369e03496cb587f0b1efb`): separate parallel hardening branch applies the same fail-closed own-enumerable-data snapshot pattern to circulation policy inputs, with tests for hidden checkout fields and throwing proxy reflection traps. At this checkpoint, repository governance and dependency review passed; ULMS CI, CodeQL and API container checks were still in progress. It remains a draft; no passing result is claimed for the outstanding checks.
- Companion code-path search did not find `services/api/src/finance/refund-policy.ts` or `services/api/src/library/circulation-policy.ts`. Both code increments are therefore recorded as primary-only, not falsely mirrored into guessed paths. The two module catalogues and both frontend module data registers disclose this asymmetry.
- The 91-module catalogue remains 91 In progress, 0 Planned, 0 verified complete and 0 production accepted. FIN-006 and LIB-003 remain In progress.


### LIB-003 exact-head workflow update — 24 December 2026

- PR #1092 remains draft at head `713821b6e5454682095369e03496cb587f0b1efb`. API container, dependency review and repository governance have passed; ULMS CI and CodeQL remain in progress at the latest observation. The module remains In progress.
- PR #1091 FIN-006 remains draft/unmerged with all five exact-head workflows passed. It is not a module completion or production acceptance.


### Final observed validation update — 24 December 2026

- **LIB-003 PR #1092** exact head `713821b6e5454682095369e03496cb587f0b1efb`: all five workflows passed (ULMS CI, CodeQL, API container, dependency review and repository governance). PR remains draft/unmerged; LIB-003 remains In progress.
- **FIN-006 PR #1091** exact head `697754ff6fa77ba4e3d128e914fcb594063506cc`: all five workflows passed. PR remains draft/unmerged; FIN-006 remains In progress.
- **MAC PR #1084** exact head `57a362477004d1db490f05d1cff01662d681d73e`: all five workflows passed. PR remains draft/unmerged in its dependency stack; it has not been merged or promoted to ready-for-review.
- These passing checks validate their individual PR changes only. They do not prove full module acceptance, production readiness, full repository parity or live deployment.


### Superseding workflow result — 24 December 2026

The earlier note that LIB-003 PR #1092 still had CI/CodeQL running is superseded. A subsequent exact-head check confirms all five workflows passed for head `713821b6e5454682095369e03496cb587f0b1efb`: ULMS CI, CodeQL, API container, dependency review and repository governance. PR #1092 remains draft and unmerged; LIB-003 remains In progress.


### COM-001 announcement lifecycle security increment — 24 December 2026

- Primary PR #1093: https://github.com/developulms/ulms/pull/1093. The correct module mapping is **COM-001 — Notice and announcement publishing**. The first PR title/description draft used an incorrect COM-006 label; it was corrected before the final catalogue update.
- The policy now snapshots only plain/null-prototype records with own enumerable data properties, rejects inherited/symbol/unknown/non-enumerable/accessor fields and fails closed when proxy reflection throws. The safe snapshots are used for draft creation, persisted approval, transition context and transition input; denied transition results no longer spread caller-owned objects.
- Regression tests cover hidden properties, accessors without invoking getters, inherited properties and hostile proxy reflection.
- At the latest exact-head check, dependency review and repository governance passed; ULMS CI, CodeQL and API container workflows were still in progress. PR remains draft/unmerged; no test-suite pass or module completion is claimed.
- The companion repository's API source tree currently exposes only an `analytics` directory at `services/api/src`; it has no verified communications policy path. This code change is primary-only. The canonical module catalogue mirror was synchronized from primary after this update; that proves catalogue-file parity only, not source-code parity.


### COM-001 latest workflow observation and queue snapshot — 24 December 2026

- Primary PR #1093 remains draft/unmerged. At the latest exact-head observation, API container, dependency review and repository governance completed successfully; ULMS CI and CodeQL were still in progress. Do not describe the PR as fully green until those exact-head checks complete.
- The current open PR queue is 67/67 drafts in `developulms/ulms` and 7/7 drafts in `helloinnovators4/ulms`. No open PR is currently non-draft, so there is no eligible ready-for-review merge queue. Do not bulk-merge draft stacks.
- Primary and companion canonical module catalogue files were synchronized again after the COM-001 status update. The latest mirror operation completed; verify the blob SHA before asserting parity in a later checkpoint. The companion API source directory has no mapped communications policy path, and the companion module-data file does not currently contain a COM-001 entry; these are documented mapping gaps, not proof of implementation parity.


### Global research source refresh — 24 December 2026

The following official references were rechecked during this checkpoint. They are research inputs for ULMS-owned designs, not dependencies on third-party APIs or hosted platforms.

1. **UCISA/CAUDIT/EDUCAUSE/EUNIS Higher Education Reference Models (HERM):** the model provides whole-institution business and data reference architectures; its capability model links people, process, information and technology. The UCISA page identifies HERM v2.6.1 as the latest listed release and says access to current model files is requested from UCISA. Use the capability approach to audit ULMS coverage; do not copy the proprietary/reference model as an assumed implementation. https://www.ucisa.ac.uk/communities/enterprise-architecture/herm/
2. **Open edX architecture:** its platform combines a core platform with independently deployed applications and React micro-frontends. This supports decomposition and bounded ownership as research lessons; ULMS retains its own React/TypeScript and NestJS/Fastify design. https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html and https://docs.openedx.org/projects/edx-platform/en/latest/references/docs/README.html
3. **MongoDB transactions:** multi-document ACID transactions are available across operations and collections, with guarantees conditioned by read/write concerns. Use transactions where business invariants span documents; do not use them as a substitute for idempotency, domain validation or a transactional outbox. https://www.mongodb.com/docs/manual/core/transactions/
4. **MongoDB Change Streams:** available on replica sets and sharded clusters; notifications are emitted after majority-committed changes. They require appropriate changeStream/find privileges. Use for downstream observation/recovery where useful, not as the only business-event delivery mechanism. https://www.mongodb.com/docs/manual/changestreams/
5. **OWASP Multi-Tenant Security Cheat Sheet:** validates server-derived tenant context on tenant-scoped requests, explicit treatment of tenant-aware asynchronous work, tenant-bound credentials and isolation of cross-tenant service identities. https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
6. **OAuth 2.0 Security BCP (RFC 9700, January 2025):** current IETF best-current-practice guidance updates OAuth threat modelling and deprecates insecure modes. Use it to review ULMS authorization-code/PKCE, token audience, refresh-token and client security. https://www.rfc-editor.org/rfc/rfc9700.html
7. **W3C Verifiable Credentials Data Model 2.0:** W3C Recommendation published 15 May 2025; provides issuer/holder/verifier concepts and security considerations. ULMS should own its credential issuance, verification, key custody and status services, with standards-format export only if desired. https://www.w3.org/TR/2025/REC-vc-data-model-2.0-20250515/
8. **OpenTelemetry:** a vendor-neutral framework/toolkit for generating, collecting and exporting traces, metrics and logs; it is not the storage or visualization backend. ULMS must separately govern telemetry storage, retention, tenant privacy and MAD dashboards. https://opentelemetry.io/docs/what-is-opentelemetry/
9. **NIST zero trust:** identity- and resource-centric policy must authenticate and authorize users, services and devices rather than trust network position. https://csrc.nist.gov/pubs/sp/800/207/final and https://www.nist.gov/news-events/news/2023/09/zero-trust-architecture-model-access-control-cloud-native-applications
10. **Accessibility:** WCAG 2.2 is the current W3C recommendation baseline for accessible web and PWA journeys; include manual keyboard, assistive-technology, zoom/reflow and authentication testing. https://www.w3.org/TR/WCAG22/

**Research conclusion:** ULMS's defensible independence is ownership of domain models, service implementations, security enforcement, data, events, developer contracts and operations. External standards may inform terminology or optional import/export adapters; they must not be required for core runtime operation. Respect third-party copyright, licensing and patent terms; do not reproduce protected specification text or diagrams as ULMS-owned assets.


### COM-001 final exact-head workflow result — 24 December 2026

The prior note that ULMS CI and CodeQL were still running is superseded. The latest exact-head run for primary PR #1093 completed all five workflows successfully: ULMS CI, CodeQL, API container, dependency review and repository governance. PR #1093 remains draft and unmerged. COM-001 remains In progress; passing PR workflows do not establish module completion or production acceptance.


### Uganda university-system case studies — expanded research checkpoint, 24 December 2026

The AIMS/ACMIS research is retained as a governance, ownership and operational case study, not as a source to copy implementation code.

**AIMS (Academic Information Management System).** The Auditor General's 2021 Information Systems Audit records that the AIMS programme evolved from Kyambogo's E-Kampus, was contracted through MoICT&NG to Zeenode for public-university deployment, and had disputed source-code/IP ownership. The audit states that the auditors were denied access to the operating system and database management system because the contract did not require independent external audits, limiting their ability to assess those controls. It also documents uncertainty over system ownership and intended functions including admissions, curriculum/programme management, student information, enrolment and registration. Sources: https://www.oag.go.ug/storage/reports/EDU_FIIT_PJCT_2020_21_1656574371.pdf and https://www.oag.go.ug/storage/megareports/AGRPT%40CON2021.pdf

Makerere DICTS publicly reported that the AIMS student portal was switched off by the vendor on 1 September 2021 while DICTS retained restricted access to complete outstanding university-data downloads. This is a concrete continuity/data-portability risk that ULMS must prevent through university-controlled data, tested exports, independent backups and exit procedures. Source: https://dicts.mak.ac.ug/index.php/articles/transitioning-aims-acmis

**ACMIS (Academic Management Information System).** Makerere's 20 December 2021 notice describes ACMIS as locally developed by Makerere DICTS, CoCIS, DICTS-Kyambogo and external participants, adopted through the Vice Chancellors forum and managed by a public-university consortium. This is a useful collaborative governance model; it does not by itself prove every institution's source-code rights, security posture or full migration history. Source: https://news.mak.ac.ug/2021/12/how-to-activate-your-mak-students-portal-acmis/

Makerere's March 2025 digital-transformation update reports ACMIS supporting its 74th and 75th graduation cohorts and describes additional university-developed systems for HR, finance, attendance, records, grants and hospital management. This demonstrates that the institutional digital ecosystem extends beyond a single SIS/LMS. It is an institutional report, not an independent technical audit of ACMIS. Source: https://news.mak.ac.ug/2025/03/vice-chancellor-updates-media-on-digital-transformation-dvcs-search-various-issues/

A 2024 Auditor General report, as summarized by Daily Monitor, reports that Makerere and Kyambogo moved away from AIMS citing limited customization and concerns about information integrity and interoperability. Treat the press summary as secondary evidence and the underlying audit report as the primary source to retrieve and review before turning the claims into requirements. Source: https://www.monitor.co.ug/uganda/news/national/shs37b-e-govt-systems-underused-says-new-ag-report-4942382

**ULMS design consequences:** (1) source-code and IP ownership must be explicit and institutionally governed; (2) tenant institutions own and can export their data without vendor permission; (3) independent backup, restore, continuity and exit drills are mandatory; (4) extension/customization points must be first-class, versioned and safe; (5) integrations must be observable, testable and replaceable; (6) institutional governance and consortium options must coexist with tenant autonomy; (7) audit evidence must include privileged database/infrastructure access and verifiable logs. ULMS must combine the useful whole-university scope and collaborative governance lessons while avoiding vendor-controlled lock-in and unverified assumptions about other systems.


### 91-module frontend data parity reconciliation — 24 December 2026

A row-by-row comparison found eight stale/different module entries between the two `apps/web/src/module-catalog-data.ts` files: PPL-001 through PPL-005, FIN-003, COM-001 and COM-005. The primary dataset was used as the canonical module-status source; COM-005 was corrected to record both merged increments (primary PR #1088 and companion PR #362), and stale PPL-005 wording about pending checks was removed. The complete canonical 91-row frontend module dataset was then mirrored to the companion repository and fetched back. Both files now have identical blob SHA `c76fd07c42d5d187fb8ec2b669820035dad68980`. This verifies 91-module frontend catalogue-data parity only; it does not prove source-code, API, runtime, configuration or deployment parity.


### PPL-002 staff-profile record hardening — 24 December 2026

- Primary PR #1094: https://github.com/developulms/ulms/pull/1094. A new PPL-002 hardening increment replaces returning the caller-owned input with a fresh null-prototype snapshot built from own enumerable data-property descriptors.
- Unsupported/inherited/symbol/non-enumerable/accessor fields are rejected; proxy reflection failures are converted into fail-closed validation errors. Tests cover hidden fields, accessors without invoking getters, a throwing ownKeys proxy and a proxy get trap that must not be invoked.
- PR #1050 (staff-profile API foundation) and PR #1061 (idempotency replay bound to expected version) are merged. PR #1055 was closed/superseded; the current canonical history is PR #1061.
- Latest exact-head PR #1094 workflows: API container, dependency review and repository governance passed; CodeQL and ULMS CI were still in progress. PR remains draft/unmerged. Do not mark PPL-002 complete.
- Companion repository API source has no mapped `people` directory. Its 91-module catalogue and frontend module-data file were updated to mirror the primary PPL-002 status, but no companion source implementation was fabricated. This is documentation parity, not source/runtime parity.


### PPL-001 / PPL-002 follow-on checkpoint — 24 December 2026

- **PPL-001 / PR #1095:** student profile commands are normalized through a strict descriptor-based snapshot; unknown, inherited, symbol, accessor and non-enumerable fields are rejected, hostile proxy reflection fails closed, and raw request bodies are no longer spread before validation. The student identifier is bound to the trusted route parameter or active self-service identity link. At the latest exact-head check, API container, dependency review and governance passed; CodeQL and ULMS CI remained in progress. PR remains draft/unmerged.
- **PPL-002 / PR #1094:** all five exact-head workflows now pass (ULMS CI, CodeQL, API container, dependency review and governance). PR remains draft/unmerged. The PPL-002 canonical history is PR #1050 merged and PR #1061 merged; PR #1055 was superseded/closed.
- **Related hardening queue:** PR #1091 (FIN-006), #1092 (LIB-003) and #1093 (COM-001) each have all five exact-head workflows passed; all three remain draft/unmerged. These are bounded security increments, not module completion.
- Primary open PR queue now reports 69 open / 69 draft; companion reports 7 open / 7 draft. No non-draft open PR is currently eligible for merge. Keep stacked drafts intact until dependency order and review requirements are satisfied.
- Both canonical catalogue files and both frontend module-data files were synchronized and re-fetched; the catalogue/data blob SHA pairs match. This proves these specific documentation/data-file mirrors only, not full source-code, configuration, CI or runtime parity.


### Primary-source AIMS audit findings — strengthened evidence note, 24 December 2026

The Office of the Auditor General of Uganda's FY2020/21 consolidated report contains a dedicated AIMS Information Systems Audit (section 5.2, printed pages 102–104; PDF page around 115). These are historical audit findings from that period, not assertions about the present state of AIMS or a legal determination of disputed ownership.

- **Source-code ownership was contested.** The audit says the framework contract acknowledged supplier/licensor IP rights in services and documentation, while a dispute over AIMS source-code ownership was before court; the report did not determine the case outcome.
- **Operational continuity was vendor-dependent.** The report records a two-week service interruption in December 2020 over a payment dispute and a per-student vendor charge. It also notes the maintenance contract's expiry and additional public expenditure to continue support.
- **Auditability was weak.** The contract lacked a third-party right-to-audit clause; the Auditor General reports being denied access to key system components and therefore unable to assure their adequacy.
- **Source-code escrow governance was deficient.** The audit says there was no evidence that the escrowed source code was kept current through continuous development or that all post-contract changes were copyrighted to the purchaser.
- **Data ownership and privileged control were misaligned.** The report says the universities' data owner was unclear, the vendor had unlimited application access, control of the database/operating-system environment, sole administrator privileges across institutions and the ability to issue user access rights. It separately records management's position that each institution owned its own data/processes, demonstrating the difference between contractual intent and operational control.
- **Exit/data-protection terms were missing.** The report found no clear contract provision governing institutional data return or secure destruction at contract termination.
- **Change governance was weak.** The report says live changes could be implemented without documented authorization from the ministry or institutional management.

Primary source: Office of the Auditor General, Report to Parliament for FY ended 30 June 2021, section 5.2, AIMS Information Systems Audit: https://www.oag.go.ug/storage/megareports/AGRPT%40CON2021.pdf (see PDF pp. 115–117 / printed pp. 102–104).

**ULMS controls derived from these findings:** institutional source/IP ownership must be explicit; all changes must be reviewed, attributable and versioned; institution-level data ownership must be enforced technically; vendors must never hold sole unrestricted production-admin authority; privileged access must be time-bound, least-privileged, independently auditable and revocable; audit access must be contractual and technically supported; escrow or source availability must be continuously verifiable; institutional data export/return/deletion must be contractual, automated and tested; continuity plans must survive payment/vendor disputes; and no service provider may unilaterally suspend access to institutional records.

This strengthens the earlier AIMS-to-ACMIS transition note: Makerere DICTS publicly reported that the AIMS student portal had become inaccessible after vendor disengagement while DICTS had restricted access to complete outstanding university-data downloads. Makerere's ACMIS announcement says the replacement was locally developed by Makerere DICTS/CoCIS, Kyambogo DICTS and external participants and was adopted through the public-university Vice Chancellors forum for consortium management. Those statements evidence the stated development/governance model, not independent proof of source-code rights, security certification or every institution's migration completeness.


### Final PPL-001 exact-head check — 24 December 2026

The earlier note that PR #1095's workflows were still running is superseded. The latest exact-head result is **5/5 passed**: ULMS CI, CodeQL, API container, dependency review and repository governance. PR #1095 remains draft and unmerged; PPL-001 remains In progress and has not been declared complete or production-accepted.


### Full repository tree parity audit and API-layout correction — 24 December 2026

A recursive Git tree comparison was performed against each repository's `main` branch. This corrects the earlier narrower observation that looked only at `services/api/src` in the companion repository.

- **Primary `developulms/ulms`:** 1,196 tracked files; 759 TypeScript/JavaScript source/config code files by extension; 533 files under `services/api`; 307 files under `apps`; 329 files under `docs`.
- **Companion `helloinnovators4/ulms`:** 517 tracked files; 259 TypeScript/JavaScript source/config code files by extension; 176 files under `apps/api` (172 under `apps/api/src`); 283 files under `apps`; 204 under `DOCS`; and only 2 files under `services/api`.
- The companion's actual backend source is primarily `apps/api/src`, not `services/api/src`. Its source directories include academic, admissions, communications, database, security and testing. It contains notification and communication-preference services, but no verified announcement-publication lifecycle policy equivalent to primary `services/api/src/communications/announcement-publication-policy.ts`.
- The companion `apps/api/src` tree does not currently contain a `people`, `finance` or `library` source directory. Consequently, the primary PPL-001/PPL-002, FIN-006 and LIB-003 source increments are not ported to a mapped equivalent in the companion. Do not treat catalogue/data mirroring as code parity.
- Both repositories have matching 91-module catalogue and frontend module-data blobs after the current synchronization. That is a narrow verified parity result only. Overall source, configuration, CI, deployment and runtime parity remain unverified and demonstrably incomplete by the tree inventory.

**Required reconciliation path:** build a file/module crosswalk between primary `services/api` and companion `apps/api`; compare equivalent domain implementations by behavior and tests rather than path names; port changes only when an equivalent bounded context exists; otherwise document a deliberate migration/retirement decision. Do not bulk-copy the primary monorepo into the companion or claim the repositories are equally implemented.


### Companion COM-003 implementation increment — 24 December 2026

- Companion PR #363: https://github.com/helloinnovators4/ulms/pull/363 hardens the existing `apps/api/src/communications/notifications.service.ts` create path using strict descriptor-based input snapshots.
- It rejects inherited, unsupported, symbol, accessor-backed and non-enumerable fields, fails closed on hostile proxy reflection, and uses copied values for authorization, membership, preferences, persistence and outbox writes. Adversarial Jest tests were added.
- The companion notification and preference services are real code in the legacy `apps/api` backend. This is a COM-003 notification input-boundary increment, not a COM-001 announcement publication implementation. It does not complete external channel delivery, retries/receipts, provider adapters or full replica-set/browser acceptance.
- At the first exact-head observation, PR #363 workflow runs had not yet been reported. PR remains draft/unmerged; COM-003 remains In Progress.


### FIN-002 student-ledger input hardening — 24 December 2026

- Primary PR #1096: https://github.com/developulms/ulms/pull/1096. Replaces shallow `Object.keys` input checking with strict own-property descriptor validation and a fresh null-prototype snapshot.
- Rejects inherited, symbol, accessor-backed and non-enumerable properties; avoids invoking getters and fails closed on proxy reflection exceptions. Added tests for all these cases, including a proxy get trap.
- Exact-head workflows were queued at last check (CodeQL, ULMS CI, dependency review, repository governance and API container); validation is pending. PR is draft/unmerged.
- Companion API source has no mapped finance directory. Catalogue and frontend module-data status are mirrored only; no source parity or FIN-002 completion is claimed.
- Remaining production scope includes authenticated account/tenant resolution, durable unique idempotency, transactional posting and audit/outbox, posting-state and one-time reversal enforcement, fee/payment integration, reconciliation and replica-set/browser acceptance.

### LIB-003 circulation evidence hardening — 24 December 2026

- Primary PR #1097: https://github.com/developulms/ulms/pull/1097. The shared circulation record validator now snapshots own enumerable data-property descriptors into a null-prototype object for checkout, renewal, return, lost-item, eligibility, availability, hold and policy evidence.
- It rejects inherited, symbol, accessor-backed and non-enumerable properties, does not invoke caller getters and converts proxy reflection exceptions into fail-closed validation errors. Added adversarial regression tests.
- Exact-head workflows: dependency review and repository governance passed; ULMS CI, CodeQL and API container were still running at last check. PR remains draft/unmerged.
- Companion API source currently has no mapped library directory; its catalogue and frontend module-data entries are mirrored only. No source/runtime parity is claimed.
- Remaining acceptance includes durable copy reservation, unique idempotency, concurrent checkout/return transaction handling, atomic hold queue sequencing, fine assessment, permission enforcement and replica-set/browser tests.

### FIN-002 CI correction — 24 December 2026

The first PR #1096 run failed because the adversarial test block was inadvertently appended to the TypeScript production policy instead of only the .test.cjs file. The job logs pinpointed TypeScript errors (test, entry and assert undefined in production source). The production source was corrected, the test cases remain in the test file, and the branch head advanced to 3a2f299aecc8fbd49f98a7e1197ab16c50eaa28a. All five workflows restarted and were queued at the latest observation. The failure is disclosed rather than overwritten as a pass.


## Global research refresh — cross-cutting architecture, governance and security (24 December 2026)

This refresh adds current primary-source findings to the existing global research crosswalk. These are design references, not permission to import third-party code or make ULMS dependent on another platform's API.

### Whole-university enterprise architecture

UCISA's Higher Education Reference Models (HERM) provide standardized business and data architecture views of higher education institutions and a whole-of-institution perspective. ULMS should use this kind of capability mapping as a completeness check across academic, research, finance, people, facilities, governance, student support and institutional operations; the ULMS domain model and module boundaries remain independently designed. Source: https://www.ucisa.ac.uk/Communities/Enterprise-Architecture/HERM

### Modular learning-platform architecture

Open edX documents a platform with a central platform component supported by independently deployed applications and React micro-frontends, using stable documented interfaces where appropriate. ULMS can learn from bounded services and independently deployable workspaces without reproducing another project's technology stack or adopting its APIs. Source: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html

### Multi-tenant security and identity

OWASP's multi-tenant guidance identifies tenant-context injection, cross-tenant leakage, IDOR, noisy-neighbour risks, tenant-aware asynchronous work and onboarding/offboarding as material threat areas. ULMS should derive tenant context from server-verified identity and membership, enforce tenant scope in every data/cache/storage/queue path, isolate cross-tenant operations behind explicit least-privileged service identities, and audit those operations. Client-supplied tenant identifiers are selectors, never proof of authority. Source: https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html

IETF RFC 9700 is the January 2025 OAuth 2.0 Security Best Current Practice. ULMS identity and delegated authorization designs should be threat-modelled against it, including removing deprecated insecure flows and hardening token and redirect handling. Source: https://www.ietf.org/rfc/rfc9700.html

NIST SP 1800-35 (June 2025) provides implementation patterns for zero-trust architectures across on-premises and multi-cloud environments. ULMS should continuously authorize access to resources, not infer trust from network location; apply this to MAC, service identities, deployment agents, devices and institutional administrators. Source: https://pages.nist.gov/zero-trust-architecture/

### Data consistency, eventing and observability

MongoDB documents multi-document ACID transactions for replica sets and sharded clusters, while cautioning that transaction overhead does not replace effective schema design. ULMS should use native MongoDB transactions where multi-document atomicity is necessary, backed by integration tests against a replica set, explicit transaction boundaries and tenant-scoped unique indexes. Source: https://www.mongodb.com/docs/manual/core/transactions/

MongoDB Change Streams provide database change notifications on replica sets and sharded clusters. They can support downstream observation and processing, but must not be mistaken for a durable business-event contract or a replacement for ULMS's transactional outbox, idempotent consumers, replay controls and audit trail. Source: https://www.mongodb.com/docs/manual/changestreams/

OpenTelemetry is a vendor- and tool-neutral framework for generating, collecting and exporting traces, metrics and logs; it is not itself a storage/visualization backend. ULMS should own the telemetry schemas, tenant privacy, retention and MAD experience, while preserving the ability to select or replace backends. Source: https://opentelemetry.io/docs/what-is-opentelemetry/

### Accessibility and portable credentials

WCAG 2.2 is a W3C Recommendation (12 December 2024) and should be the accessibility baseline for responsive web, PWA, administrative consoles and student workflows. Build automated checks and manual keyboard/screen-reader acceptance into each module rather than postponing accessibility to a final audit. Source: https://www.w3.org/TR/WCAG22/

W3C Verifiable Credentials Data Model v2.0 is a Recommendation (15 May 2025), describing issuer/holder/verifier roles and tamper-evident credential claims. ULMS should build its own credential issuance, key management, status/revocation, presentation and verification services; compatibility formats can be optional edge adapters. Source: https://www.w3.org/TR/vc-data-model/

1EdTech Open Badges 3.0's June 29, 2026 final release aligns achievement/skill claims with the VC Data Model v2.0. Treat it as a portability benchmark only. Before implementing any compatibility profile, review the applicable specification distribution, patent/IP notices and licensing; do not copy specification text, diagrams or reference implementation code into ULMS. Sources: https://www.imsglobal.org/spec/ob/v3p0 and https://www.1edtech.org/standards/open-badges

### Uganda AIMS/ACMIS governance evidence

The Office of the Auditor General's 2021 report records AIMS concerns around unclear system/data ownership, software source-code escrow not being kept current and the lack of adequate contractual audit provisions. Makerere DICTS publicly recorded the vendor disabling the AIMS student portal in September 2021 while the university retained restricted access to complete outstanding data downloads. These sources reinforce the requirement for institution-owned data, continuous source-code escrow/version custody, independent audit rights, tested export/restore, contractual exit assistance and continuity that cannot be disabled by a vendor dispute. Sources: https://www.oag.go.ug/storage/megareports/AGRPT%40CON2021.pdf and https://dicts.mak.ac.ug/index.php/articles/transitioning-aims-acmis

**Architecture decisions carried into ULMS:** own the core; use standards as non-binding research/optional adapters; establish whole-university capability traceability; enforce server-derived tenant identity; design explicit and auditable cross-tenant system identities; make financial and academic records immutable/auditable; use transactions plus outbox and idempotency; provide backend-neutral telemetry; build WCAG 2.2 into delivery; and guarantee university data portability, backup/restore and vendor-independent continuity.


### FIN-002 final exact-head workflow result — 24 December 2026

The current PR #1096 head is `3a2f299aecc8fbd49f98a7e1197ab16c50eaa28a`. All five workflows have now completed successfully: ULMS CI, CodeQL, API container, dependency review and repository governance. The PR remains draft and unmerged. The code increment is a pure policy-boundary hardening slice; it does not deliver durable transactional financial posting or full FIN-002 acceptance.


## 11. Live dual-repository refresh — 24 December 2026, 12:15 UTC

This is the newest live checkpoint and supersedes earlier open-PR counts and repository-head/access statements in this document. Earlier sections remain historical evidence.

### Current repository state

- Primary development repository developulms/ulms: default branch main, observed head 09c31f9d3a6755cded4e1fbaa851bba5c4a68961.
- Companion/recovered repository helloinnovators4/ulms: default branch main, observed head 83ba8105e47dbb3cdaf849050ee9655e6e1f9048.
- Connected GitHub metadata currently reports admin, maintain and push permission for both accounts. Older read-only or pull-only statements in this audit are superseded by this live API check.
- Open PR search returned 71 primary and 10 companion pull requests. The returned PRs are drafts. Drafts are not merged or accepted.
- The primary canonical catalogue and the companion catalogue both currently describe 91 unique modules, 91 In progress, 0 Planned and 0 fully implemented/verified. This classification means active tracking only. It does not prove that the two source trees are identical or that all 91 modules run.
- Do not infer semantic parity from matching catalogue counts or similar filenames. Preserve separate repository evidence and map implementations by module ID, API contract, domain behavior, tests and persistence model.

### Current primary implementation evidence

The primary mainline has merged partial increments:
- #1085 PLT-001 tenant-membership claim hardening (aabf1aae2b999483930ac8c66e2696a65b65a719).
- #1088 COM-005 recipient in-app preference enforcement (93ffe39f19ace03fb1ed9950222e28122d544a5a).
- #1090 ANA-002 metric input and sensitive-field hardening (45913fa5b4bcaa2fec864e68610b744702d2fbc0).

Open primary draft increments include #1091 FIN-006, #1092/#1097 LIB-003, #1093 COM-001, #1094 PPL-002, #1095 PPL-001 and #1096 FIN-002, plus MAC worker recovery/heartbeat work #1084. These remain partial increments and must be checked at exact head before promotion.

The companion mainline has current draft increments #363 for COM-003 notification input hardening and #364 for COM-005 preference input hardening. They are companion-specific apps/api/src changes and must not be blindly copied to the primary repository's different backend layout. The companion also has older parity/catalogue and regional-settings branches; reconcile them by dependency order and exact-head CI.

### Current research and design implications

The comparative research set remains Moodle, Open edX, Sakai and Frappe Education/ERPNext. Their documented patterns inform modular extension governance, independent learning/course-authoring services, university teaching workflows, and integrated academic/financial administration. ULMS must implement its own engines, schemas, trust boundaries and operational control plane; these products are not runtime dependencies.

Additional security and infrastructure references:
- OWASP Multi-Tenant Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
- MongoDB multi-tenant architecture and transaction guidance: https://www.mongodb.com/docs/atlas/build-multi-tenant-arch/ and https://www.mongodb.com/docs/manual/core/transactions/
- NIST Zero Trust implementation guide: https://pages.nist.gov/zero-trust-architecture/
- OpenTelemetry: https://opentelemetry.io/docs/what-is-opentelemetry/
- WCAG 2.2: https://www.w3.org/TR/WCAG22/

### Immediate execution and acceptance controls

Continue the 16 workstreams in parallel while maintaining one controlled shared-foundation lane for tenant context, identity, authorization, audit, migrations/indexes, MongoDB replica-set transactions and transactional outbox/inbox. Domain lanes must consume the shared contracts rather than create competing trust or persistence models.

For each module, retain implementation commit, exact-head CI, authenticated HTTP evidence, tenant/role negative tests, replica-set transaction/concurrency/rollback evidence where applicable, audit/outbox evidence, browser/PWA accessibility tests and operational recovery evidence. Keep catalogue status at In progress until that module's own acceptance gates pass. No production deployment or legal/standards certification is inferred.

No continuous background execution is implied. Tool-enabled work occurs during active execution sessions only.


## 14. Expanded global research register — 24 December 2026

### Comparative systems and transferable design lessons

| Research domain | Reference systems / practices | ULMS-native development outcome |
|---|---|---|
| University administration | AIMS/ACMIS comparative study, higher-education SIS patterns | Institution lifecycle, governance, academic structure and registrar workflows |
| Learning management | Moodle, Open edX, Sakai | Native course runtime, authoring, activity, assessment and collaboration engines |
| Academic records | Registrar, examination, transcript and progression systems | Authoritative, versioned, auditable student record ledger |
| Enterprise operations | ERPNext, Frappe Education and ERP patterns | Integrated finance, procurement, HR, inventory and institutional administration |
| Identity and trust | OIDC/OAuth concepts, NIST Zero Trust, OWASP guidance | ULMS identity, MFA, tenant-aware authorization, workload identity and policy evaluation |
| Data platform | MongoDB document modelling, replica sets, transactions, indexes and migrations | Native persistence contracts, tenant isolation profiles, transactional domain writes |
| Event architecture | Transactional outbox/inbox, durable delivery, idempotency and saga patterns | ULMS-owned event fabric and workflow orchestration |
| Integration | Webhooks, adapters, SDKs, schema/version governance | Independent integration runtime and developer ecosystem |
| Analytics | Institutional BI, learning analytics, event modelling | Native operational and academic intelligence with privacy controls |
| Search | Full-text, faceted, vector and hybrid retrieval | Unified, tenant-authorized search and discovery |
| Credentials | Credential lifecycle, signing, verification and revocation patterns | Native credential issuer, verifier and institutional trust registry |
| Offline and devices | PWA, IndexedDB, Service Workers, background sync | Durable local operation, conflict policy, device trust and revocation |
| Infrastructure | Cloud hosting, self-hosting, infrastructure as code, deployment pipelines | MAC-managed provider-neutral deployment and recovery |
| Security engineering | OWASP, NIST, secure SDLC, policy-as-code | Continuous threat controls, audit, supply-chain and runtime security |
| Observability | OpenTelemetry traces, metrics and logs | Platform telemetry, tenant-aware diagnostics and alerting |
| Accessibility | WCAG 2.2, keyboard and assistive-technology testing | Accessible UI acceptance across all institutional workspaces |

### Research conclusions that affect implementation

1. Prefer a modular core with explicit module contracts and upgrade-safe extension points. Avoid both a tightly coupled monolith and premature fragmentation into many independently operated services.
2. Separate learner-facing course delivery, course authoring and specialist workflows where their release and access requirements differ.
3. Choose tenant data isolation per institutional risk and workload. Support shared collections with strict tenant scoping where appropriate, and isolated databases or clusters where stronger separation is required. Do not use one collection per tenant in a shared database as a default pattern.
4. Treat tenant identity as a security boundary across HTTP, workers, scheduled jobs, queues, caches, object storage, analytics and search.
5. For multi-document business invariants, use replica-set transaction boundaries with explicit retry, idempotency and rollback semantics. Keep external provider calls outside database transactions; coordinate them through durable workflow state and reconciliation.
6. Make audit, outbox, idempotency and correlation first-class domain infrastructure rather than optional module features.
7. Design native interoperability formats and adapters as optional edge capabilities. Standards such as LTI, QTI, Caliper, CASE, Edu-API and Open Badges may inform compatibility profiles, but core ULMS operation must not require external APIs or vendor-hosted runtimes.
8. Keep MAC as the privileged control plane and MAD as the operational visibility plane. Separate institutional administration from platform-wide infrastructure privileges.
9. Treat offline writes as durable commands with device identity, tenant binding, version checks, conflict resolution and revocation; a cached read-only screen is not offline acceptance.
10. Make portability, backups, restore drills, export formats and provider exit procedures explicit requirements for institutional sovereignty.

### Primary research sources

- Moodle architecture and plugin governance: https://docs.moodle.org/dev/Moodle_architecture
- Open edX architecture: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html
- Sakai project: https://www.sakailms.org/
- Frappe Education: https://docs.frappe.io/education/introduction
- MongoDB multi-tenant architecture: https://www.mongodb.com/docs/atlas/build-multi-tenant-arch/
- MongoDB transactions: https://www.mongodb.com/docs/manual/core/transactions/
- OWASP Multi-Tenant Security: https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
- OWASP Zero Trust: https://cheatsheetseries.owasp.org/cheatsheets/Zero_Trust_Architecture_Cheat_Sheet.html
- OpenTelemetry: https://opentelemetry.io/docs/what-is-opentelemetry/
- WCAG 2.2: https://www.w3.org/TR/WCAG22/

### Research boundary

These are comparative research findings and architectural recommendations, not claims that ULMS has implemented or certified every capability. AIMS and ACMIS must be evaluated against the user's intended institutional workflows and available evidence; do not infer their exact product capabilities from the acronyms alone.


### Latest research-branch checkpoint — supersedes older PR-head snapshots

- Primary PR #1073 latest research commit: f28aa9473f0e180df119a6dad518f6b5dc3e2a80.
- Companion PR #365 latest research commit: 281220b0efdc850c4fb6d7226c23f94e4eb93f59.
- The latest exact-head checks for both research commits were still running or queued at the last poll. Earlier successful checks on older commit heads do not validate these newer commits.
- Latest open PR search returned 71 open drafts in developulms/ulms and 10 open drafts in helloinnovators4/ulms. Search results are point-in-time snapshots and must be refreshed before merge decisions.


## Session delta — live repository follow-up, 24 December 2026 (12:25 UTC)

This section supersedes earlier open-PR counts and workflow observations above where they conflict.

### Live programme and repositories
- Canonical catalogue remains 91 atomic modules across 16 workstreams: 91 In progress, 0 Planned, 0 fully implemented and verified. This is a tracking state, not a completion claim.
- Current open PR search returned 71 open PRs in developulms/ulms and 10 in helloinnovators4/ulms. They are primarily draft increments; do not merge on existence or stale CI alone.
- Three partial increments are merged on primary mainline: PLT-001 tenant-membership claim hardening (#1085), COM-005 in-app preference enforcement (#1088), and ANA-002 analytics input/sensitive-field hardening (#1090). None completes its module.
- Research PR #1073 (primary) and #365 (companion) remain draft/unmerged; their observed exact-head CI checks passed at this checkpoint.

### Parallel implementation updates
- Primary OPS-001: PR #721 head `7c46ea20959b8d5ec6fe2b6de5f4fec6864a85fd` adds strict own-descriptor snapshots for job envelopes and JSON payloads, rejects accessors/inherited/symbol/hidden fields, sparse/extended arrays and hostile proxy reflection, freezes the accepted snapshot, bounds payload size/depth and retry policy, and adds adversarial tests. Typecheck and build passed; test step failed in the web test suite with Vite dependency-scan errors reporting that the server was restarting/closed while resolving existing GradebookWorkspace contract imports. CodeQL, governance and dependency review passed. This failure is not attributed to the OPS policy without evidence; failed workflow jobs were rerun for diagnosis. PR remains draft and OPS-001 is incomplete: durable MongoDB job state, tenant/idempotency indexes, lease/heartbeat execution, authorized handlers, retry/dead-letter lifecycle and replica-set crash/concurrency acceptance remain open.
- Companion COM-003: PR #363 head `38edd24b7deb3d8a8bb82810d993a22e4149b78b` adds adversarial tests for proxy descriptor and prototype-inspection traps; it verifies authorization and persistence are not reached after failed reflection. Exact-head companion CI was queued/in progress at the last observation. PR remains draft and notification delivery lifecycle/provider adapters/receipt/retry acceptance remain open.
- Primary FIN-002 PR #1096 and LIB-003 PR #1097 remain separate strict-input hardening increments. Their code changes are not equivalent to durable finance posting or full circulation lifecycle acceptance.

### Architecture and sovereignty research reinforcement
- Current MongoDB guidance supports selecting tenant isolation by workload and risk: shared collections with strict tenant filtering for many structurally similar tenants; separate databases for smaller or more varied populations requiring stronger isolation; avoid collection-per-tenant as the default. Source: https://www.mongodb.com/docs/atlas/build-multi-tenant-arch/ and https://www.mongodb.com/docs/v8.0/core/moveable-collections/multi-tenant/
- Comparative university software engineering research highlights source-code inspectability, institutional ownership, local rule adaptability, auditability and internal operational capacity as important procurement/build considerations. Source: https://www.mdpi.com/2079-8954/14/8/992
- Open edX's current project description documents a modular monolith with independently deployable applications and React micro-frontends. This is a decomposition reference only; ULMS must keep its own runtime, domain contracts and data authority. Source: https://github.com/edx/edx-platform

### Acceptance boundary
All changes described here are partial implementation increments. No claim is made that any of the 91 modules is fully accepted, that the two source trees are identical, or that production deployment has occurred. Update module status only against exact-head CI and module-specific authenticated, tenant-isolation, persistence, browser and operational evidence.


## Follow-up delivery checkpoint — 24 December 2026

### Additional finance policy hardening
- Primary FIN-002 PR #1096 has a new exact head `80029f03a5e4e5f37858c6673464fa93e2dabdf5`.
- The append-only student-ledger policy now explicitly rejects using a non-reversal source type to reverse an existing entry. Regression tests cover reversal misuse, hostile Proxy prototype traps and property-descriptor traps.
- This is still a pure policy increment. It does not replace trusted tenant identity, authorization, durable idempotency, MongoDB transaction persistence, concurrency control, reconciliation or finance module acceptance.
- Exact-head CI for the new commit has been queued; no pass is claimed yet.

### Updated exact-head verification
- Companion COM-003 PR #363, commit `38edd24b7deb3d8a8bb82810d993a22e4149b78b`: CodeQL, static analysis, dependency audit, canonical-register verification, unit verification and replica-set jobs all reported success at the latest poll. PR remains draft and module incomplete.
- Primary OPS-001 PR #721, commit `7c46ea20959b8d5ec6fe2b6de5f4fec6864a85fd`: both workspace install/typecheck/build jobs failed on the latest completed rerun; CodeQL, governance and dependency review succeeded. A later exact-head run for the subsequent FIN-002 commit is separate and queued. OPS-001 must not be merged until the failure is diagnosed and a clean exact-head run passes.

### Current repository snapshot
- Latest open PR search returned 71 open primary PRs and 10 open companion PRs. All returned delivery/research PRs in these searches were drafts.
- Merged primary partial increments remain PLT-001 (#1085), COM-005 (#1088) and ANA-002 (#1090). They do not complete their respective modules.
- Canonical module status remains 91 in progress, 0 planned, 0 fully verified. This is a programme tracking classification only.

### Architectural research remains in force
ULMS remains an independent university technology ecosystem. External standards, vendors and open-source projects inform interoperability and design research, but native ULMS operation must not require them. Preserve institutional data sovereignty, configurable tenant isolation tiers, workload identity, durable workflows, auditability, provider portability, accessibility, offline operation and tested disaster recovery.


## Global research expansion — institutional data autonomy and reusable university architecture (24 December 2026)

### New research evidence
- **University data autonomy in the Netherlands (2026):** peer-reviewed research based on literature and interviews with Dutch university CIOs frames digital autonomy as a combination of data-governance, legal and philosophical strategies. For ULMS this reinforces that sovereignty is not achieved merely by self-hosting: tenant data control, jurisdictional/legal controls, portability, operational alternatives and explicit governance must be designed together. Source: https://research.rug.nl/en/publications/enacting-data-autonomy-strategies-the-case-of-universities-in-the/ (DOI 10.21827/yoda.2026.43823).
- **In-house university systems and reusable design decisions (2026):** a study of deployed university systems identifies recurring workflow patterns—data input, confirmation, notification and record keeping—and the value of making reusable design decisions explicit so systems can evolve across staff changes. ULMS should encode these as reusable workflow primitives, domain events, audit evidence and documented decision policies rather than duplicate bespoke flows in every module. Source: https://www.computer.org/csdl/proceedings-article/iisa/2026/11705504/2kbuvWc9ljq.
- **Higher Education Reference Model (HERM):** a capability reference can help ensure that an ecosystem spans teaching, research, administration, student services, finance, estates and governance. Use it as a completeness cross-check, not as a prescriptive vendor integration or a substitute for ULMS's own module catalogue. Source: https://enterprise-architecture.org/herm-higher-education-reference-models-in-essential/.
- **Higher-education ERP implementation research (2026):** implementation success depends on stakeholder participation, institutional workflow fit, training, change management, resource allocation and sustained leadership. ULMS therefore needs role-based workflow discovery, configurable institutional policies, accessibility and operational training alongside code. Source: https://link.springer.com/article/10.1007/s10257-026-00734-9.

### Architecture consequences for ULMS
1. Treat institutional sovereignty as a lifecycle property: data export, migration, independent backup/restore, key custody, audit access, deployment portability, jurisdiction and provider exit all need testable controls.
2. Maintain a university capability map in addition to the 91 atomic software modules. The 91-module register tracks implementation units; a capability map checks institutional completeness and prevents gaps outside the current inventory.
3. Model workflows with explicit state transitions, human approval points, delegated system actions, notifications, durable records and audit evidence. Keep policy decisions inspectable and versioned.
4. Make institutional variation configurable through governed policies and versioned settings; do not hard-code a single university's academic calendar, grading rules, organizational hierarchy, fee model or approval chain.
5. Include stakeholder and operational readiness in acceptance: user roles, support, training, accessibility, change management and delegated authority are part of production readiness.

### Technical research confirmations
- MongoDB multi-tenancy strategy depends on tenant count, workload uniformity, scaling and isolation requirements. Shared collections require application-enforced tenant predicates on every operation; separate databases/clusters can be appropriate for stricter isolation. Avoid one collection per tenant as a default. Source: https://www.mongodb.com/docs/atlas/build-multi-tenant-arch/.
- Multi-document transactions provide atomic commit/rollback for invariants that span documents and collections; use them deliberately for accounting, academic publication and transactional audit/outbox state. Source: https://www.mongodb.com/docs/manual/core/transactions/.
- MongoDB's movable-collections model (MongoDB 8.0+) provides additional options for distributing tenant workloads where a tenant-per-database layout is appropriate. Source: https://www.mongodb.com/docs/manual/core/moveable-collections/multi-tenant/.
- Browser offline persistence must account for origin-scoped storage, quota and eviction. Local persistence is not an authorization boundary; only explicitly classified data should be cached, and server-side authorization remains authoritative. Source: https://web.dev/learn/pwa/offline-data.

### Research-to-delivery traceability
- OFF-002 now applies own-data-property scope snapshots and hostile-object rejection before using tenant/subject values in IndexedDB keys and operations.
- The remaining OFF-002 acceptance gates remain browser integration, cross-browser quota/upgrade behavior, explicit domain adapters, logout/tenant-switch cleanup and online revalidation.
- These research findings do not alter the canonical 91-module count or promote any module to complete.


## Delivery checkpoint — OFF-002 scoped expiry lifecycle (24 December 2026)

### New implementation increment
Primary repository OFF-002 PR #724 now additionally implements:
- `purgeExpired(scope)`, which scans and deletes expired records only inside the verified tenant/subject IndexedDB partition, in a read-write transaction.
- Listing approved offline data triggers cleanup for that same scope before returning unexpired records.
- Expiry metadata fails closed: invalid/non-safe-integer expiry or clock values are treated as expired rather than being accepted as indefinitely valid.
- Deterministic unit tests cover expiry boundaries and invalid timestamp metadata.
- PR description and OFF-002 acceptance documentation now describe this increment and its remaining gates.

Latest implementation commit at this checkpoint: `f0989d79580c51ca2ef1d68d084cc60c3ba1164e`. Exact-head CI has been queued; no pass is claimed yet. OFF-002 remains in progress. Browser IndexedDB integration, quota/eviction and upgrade recovery, explicit domain adapters, logout/tenant-switch wiring, online revalidation and synchronization remain outstanding.

### Research traceability additions
The implementation reflects current OWASP guidance that tenant isolation must cover caches and asynchronous work as well as HTTP/database reads, and that tenant scope must derive from verified identity rather than client-supplied values. MongoDB's official transaction guidance supports atomic multi-document operations for cross-record invariants; its tenant architecture guidance says isolation strategy should depend on scale, workload and security requirements. Higher-education capability models should complement—not replace—the ULMS 91-module register.

Sources:
- OWASP Multi-Tenant Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
- MongoDB multi-tenant architecture: https://www.mongodb.com/docs/atlas/build-multi-tenant-arch/
- MongoDB transactions: https://www.mongodb.com/docs/manual/core/transactions/
- MongoDB movable collections: https://www.mongodb.com/docs/manual/core/moveable-collections/multi-tenant/
- UCISA Higher Education Reference Models: https://www.ucisa.ac.uk/Communities/Enterprise-Architecture/HERM
- W3C WCAG 2.2: https://www.w3.org/TR/WCAG22/

No module status is promoted by this documentation update. The 91-module inventory remains a tracking baseline; each module needs its own implementation and acceptance evidence.


## Global research update — 24 December 2026 (additional peer-reviewed and sector evidence)

### 1. University digital autonomy and source-code governance
A 2026 Dutch university study frames digital autonomy as a combination of data-governance, legal and philosophical strategies, not simply hosting data in a local data centre. The design implication for ULMS is to document institutional control over data, keys, processing purposes, source code, contractual exit, and operational decision rights. Source: Gstrein, Campbell-Verduyn and Stolk, *Enacting Data Autonomy Strategies: The case of universities in the Netherlands*, Yearbook on Data Autonomy (2026), DOI 10.21827/yoda.2026.43823: https://research.rug.nl/en/publications/enacting-data-autonomy-strategies-the-case-of-universities-in/.

A 2026 European university case study on embedded in-house administrative software reports benefits from institutional source-code access, rapid adaptation to local regulatory workflows, readable implementation and integrated architecture. It also warns that in-house ownership creates continuity risks if knowledge is concentrated in one developer. ULMS implications: readable code, institutional repository ownership, decision records, reproducible deployment, backup/restore drills, multiple maintainers, onboarding exercises and operational handover are acceptance requirements—not optional documentation. Source: López-Nores et al., *Rethinking Administrative Software Procurement in Medium-Sized Universities*, Systems 14(8), 992 (14 August 2026): https://www.mdpi.com/2079-8954/14/8/992.

### 2. Whole-of-university capability architecture
CAUDIT's Higher Education Reference Models v3.2.0 provide business capability, data, application and technology reference architectures; the announced next major version is intended to add a service reference model. ULMS should use HERM as a gap-discovery and stakeholder vocabulary tool, then map capabilities into ULMS-native modules and institutional configuration. HERM is not a replacement for the 91-module register and must not become a required external runtime. Source: https://www.caudit.edu.au/communities/caudit-higher-education-reference-models.

### 3. ERP implementation and institutional governance
A 2026 study of German higher-education ERP adoption identifies team composition/resources, change management, process fit, continuous training/support and sustained leadership commitment as recurring adoption factors. It also highlights tensions between standardized workflows and decentralized academic autonomy. ULMS implications: module acceptance must include process-owner validation, faculty/department-level configuration boundaries, role-specific training and change management; avoid hardcoding one institution's workflow as universal. Source: https://link.springer.com/article/10.1007/s10257-026-00734-9.

EDUCAUSE's service-layering argument supports a governance model between total centralization and uncontrolled decentralization: shared institutional services can coexist with bounded local unit autonomy. ULMS implication: tenant-wide platform policy and common identity/audit foundations, with institution/faculty/department-scoped workflows and delegated administration. Source: https://www.educause.edu/research-and-publications/books/tower-and-cloud/beyond-false-dichotomy-centralized-and-decentralized-it-deployment.

### 4. Dutch collective digital autonomy
Utrecht University's Institutions for Open Societies think paper proposes collective digital autonomy through shared governance, coordinated priorities, independent identity management, user-centred alternatives and controlled infrastructure. ULMS implications: maintain a vendor-neutral architecture, independent IAM and portability, but permit institutions to cooperate on reusable components and shared service layers without surrendering data or policy ownership. Source: https://www.uu.nl/sites/default/files/IOS%20Think%20Paper%207%20EN%20mobile.pdf.

### Research-to-delivery controls
- Add maintainability/knowledge-transfer checks to every major module's definition of done.
- Add a capability-gap review against HERM, but retain ULMS's own module taxonomy and acceptance authority.
- Add institutional and local-unit workflow configuration boundaries to academic, finance, HR and research modules.
- Require explicit process-owner, training and change-management evidence for major lifecycle releases.
- Preserve independent identity, source-code, data-export, key-custody, backup and recovery controls.
- No external standards, reference model, SaaS provider or API becomes a runtime prerequisite for core ULMS operation.

These are research recommendations; they do not imply that the corresponding product capabilities have already been implemented or accepted.


## Global research update — 24 December 2026 (capability modelling, tenant security and offline engineering)

### 1. Whole-university capability discovery
The University of Edinburgh's enterprise-architecture guidance describes capability modelling as an organisation-neutral view of what a university must be able to do, including curriculum design, student recruitment/enrolment, teaching, assessment, degree conferral and student wellbeing. This supports a crucial ULMS rule: the 91-module register is a delivery decomposition, not the entire institutional capability universe. Map each capability to processes, data, applications, owners and modules; explicitly review research, estates, advancement, legal, wellbeing and campus operations for omissions. Source: https://information-services.ed.ac.uk/enterprise-architecture/how-help/capability-modelling.

CAUDIT's Higher Education Reference Models provide business, data, application and technology reference models, with v3.2.0 as the latest listed release and a v4 development direction that includes a service reference model. Use these as discovery vocabulary and a gap-check, not as ULMS runtime dependencies or a substitute for ULMS's own module taxonomy. Source: https://www.caudit.edu.au/communities/caudit-higher-education-reference-models.

### 2. Multi-tenant security and asynchronous execution
The OWASP Multi-Tenant Security Cheat Sheet makes tenant isolation an end-to-end property: verified identity must determine tenant context; the context must be carried through APIs, databases, caches, storage, asynchronous jobs, resource limits and audit; and cross-tenant operations require explicit privileged identities. It also recommends tenant-aware queue and concurrency controls, revalidation of delayed work and scoped idempotency/retry/dead-letter state. This directly informs PLT-001, IAM, OPS-001, MAC, storage and analytics acceptance tests. Source: https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html.

MongoDB's official transaction guidance confirms multi-document ACID transactions for invariants that span multiple documents and collections on replica sets and sharded clusters. ULMS should use transactions selectively for atomic state transitions, not as a substitute for idempotent workflows, external-side-effect reconciliation or durable outbox processing. Source: https://www.mongodb.com/docs/manual/core/transactions/.

### 3. Offline-first product engineering
web.dev's PWA guidance distinguishes IndexedDB for structured records and blobs from Cache Storage for request/response resources. ULMS should preserve that separation: explicitly approved domain records in scoped IndexedDB stores; static app-shell assets in Cache Storage; no broad API-response caching; and explicit lifecycle rules for expiry, quota, eviction, tenant switching and logout. Source: https://web.dev/learn/pwa/offline-data.

### 4. ERP implementation and adoption
The University of Michigan's university ERP implementation guide describes strategy, readiness, governance, process definition, data migration, risk management, training, go-live and post-launch support as connected phases. The 2026 German HE ERP study adds evidence on team composition, process fit, change management, training/support and leadership commitment. ULMS acceptance must therefore include institutional process owners, data migration rehearsal, user training, operational support and measured adoption—not just API and UI tests. Sources: https://erp.umich.edu/files/ERP-Implementation-A-Guide-for-Universities.pdf and https://link.springer.com/article/10.1007/s10257-026-00734-9.

### Delivery implications added to the ULMS programme
- Build a capability-to-module crosswalk and record capability owner, data domains, process boundaries, application support and acceptance evidence.
- Add tenant-context propagation tests for queues, retries, dead-letter access, cache keys, object storage and scheduled jobs—not only HTTP controllers.
- Define explicit global, tenant-scoped and privileged cross-tenant job classes; delayed jobs must re-check current authorization where appropriate.
- Keep offline data storage, static asset caching and server synchronization as separate security and lifecycle concerns.
- Extend acceptance plans to include data migration, role-specific training, support readiness, institutional process-owner sign-off and post-launch monitoring.

These research-derived controls expand the programme's gap analysis; they do not imply that these capabilities are already implemented or accepted.


## Implementation checkpoint — REC-005 transcript input integrity (24 December 2026)

The development repository has a new draft implementation PR, [#1098](https://github.com/developulms/ulms/pull/1098), for REC-005. Code and focused tests now:
- copy approved own enumerable data properties into fresh snapshots before validation;
- avoid caller-owned property reads after descriptor inspection;
- reject sparse, accessor-backed, symbol/decorated or otherwise unsupported record arrays;
- fail closed on hostile proxy reflection; and
- prove that post-validation caller mutation cannot change the immutable transcript snapshot.

This is a security/input-integrity increment only. It does not provide transactional transcript persistence, issuer authorization or digital signing, revocation/reissue, official transcript rendering, registrar/student workspaces or full replica-set/browser acceptance. SHA-256 is a deterministic integrity checksum, not a signature. REC-005 remains In Progress and Not verified.

Repository parity: the companion mainline has no records/transcript domain directory or equivalent transcript snapshot implementation verified in its apps/api/src tree. The change is therefore recorded as primary-only; do not copy the code into the companion backend until its domain model, dependency structure and test conventions are mapped. Both repositories retain the same REC-005 scope and acceptance gaps.


## Incremental research and engineering audit — 24 December 2026, 12:50 UTC

### New source-backed conclusions
- Dutch university digital autonomy research (published 9 October 2026) argues that university autonomy under hyperscaler dependence requires intertwined data-governance, legal and philosophical strategies. ULMS implications: institutional data custody, export/exit plans, explicit contractual boundaries, source-code governance and the ability to operate across infrastructure providers. Source: https://research.rug.nl/en/publications/enacting-data-autonomy-strategies-the-case-of-universities-in-the/ (DOI: 10.21827/yoda.2026.43823).
- CAUDIT's Higher Education Reference Models provide a whole-institution vocabulary across business, data, application and technology architecture. ULMS should use HERM as a capability-gap crosswalk, not as an imported runtime or a replacement for the 91-module register. Source: https://www.caudit.edu.au/communities/caudit-higher-education-reference-models.
- OWASP's current multi-tenant guidance explicitly covers tenant-aware asynchronous work, per-tenant idempotency/retry/dead-letter state, resource limits, storage isolation, audit, offboarding and tenant-scoped restore. This reinforces the need to test the full job and recovery lifecycle, not only HTTP middleware. Source: https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html.
- MongoDB documents multi-document ACID transactions on replica sets and sharded clusters, while cautioning that transaction overhead makes good data modelling important. ULMS should reserve transactions for cross-document invariants and retain durable idempotency/outbox patterns for asynchronous side effects. Sources: https://www.mongodb.com/docs/manual/core/transactions/ and https://www.mongodb.com/docs/manual/core/transactions-production-consideration/.
- web.dev distinguishes Cache Storage for URL-addressed network resources from IndexedDB for structured application data. This supports separate ULMS PWA asset caching and tenant/user-bound offline data stores, with explicit storage quota and lifecycle handling. Source: https://web.dev/learn/pwa/offline-data.

### New implementation evidence and findings
- PR #1099 (PPL-003) adds descriptor-based snapshots for academic responsibility assignments, rejects hidden/accessor fields and decorated/sparse arrays, and fails closed on hostile Proxy reflection. It is an input-boundary hardening increment only; persistence, tenant binding, overlap concurrency protection, APIs, approval, audit/outbox and acceptance remain open. PR: https://github.com/developulms/ulms/pull/1099.
- PR #1098 (REC-005) now snapshots transcript input records and arrays before validation and includes hostile Proxy/mutation regression coverage. Its first CI run found one legacy diagnostic assertion mismatch; the diagnostic compatibility correction is committed at 9e250d546d82d52dde95058c8792f5bd4396bebf. Latest exact-head CI is still running; do not mark accepted until it passes.
- PR #721 (OPS-001) exact-head CI, CodeQL, dependency review and governance have passed on 88a61229574e1a7853df7def16a1f53d5a406c34. This remains a partial policy increment; durable worker lifecycle and replica-set crash/concurrency acceptance remain open.
- PR #1096 (FIN-002) and PR #1097 (LIB-003) have all five observed exact-head workflows passing on their current heads; both remain draft/unmerged partial increments.
- OFF-002 branch catalogue corrections exist, but no successful exact-head run for the corrected head has been observed in this audit window.
- PPL-003, REC-005, OPS-001, FIN-002, LIB-003 and OFF-002 remain In progress; none is declared module-complete by these increments.

### Governance note
These research sources inform ULMS design and acceptance. They do not authorize a claim of production readiness, full module completion, institutional deployment or live database acceptance. Keep the primary and companion repository documentation aligned while respecting their distinct source layouts.


## Live dual-repository evidence checkpoint — 24 December 2026 (15:55 UTC+03:00)

### Canonical programme status

The current development mainline catalogue `docs/modules/catalog.md` is the status authority: 91 unique atomic modules; 91 In progress; 0 Planned; 0 fully implemented and verified; 0 production-accepted. The 91 In progress labels represent active or partial delivery, not completion. Historical snapshots such as 12 In progress / 79 Planned and 26 / 65 are superseded and must not be presented as current.

The 16 product workstreams are: Platform and tenant foundations; Identity and access management; Academic administration; Learning operations; Grades and academic records; Student, staff and faculty; Finance and payments; Library services; Communication and notices; Master Admin Console (MAC); Master Admin Dashboard (MAD); Integration and orchestration; Developer ecosystem; Offline and device services; Operations and deployment; Reporting, search and data insights. Repository-foundation engineering is tracked separately and is not an extra product module.

### What the current source evidence supports

- **Platform and tenancy:** trusted request/async tenant-context foundations, tenant-scoped organization hierarchy lifecycle and concurrency controls exist. Full identity-provider binding, comprehensive tenant-negative HTTP tests, provisioning saga and live acceptance remain incomplete.
- **Identity and security:** browser OIDC Authorization Code + PKCE, token verification/session foundations, RBAC/ABAC evaluators, privileged MFA/approval policy foundations, audit-envelope and secret-reference policies exist. Production IdP provisioning, complete lifecycle/recovery, durable privileged workflows, full route coverage and independent security acceptance remain open.
- **Academic and learning:** academic calendar/term lifecycle, policy pinning, revision history, guarded restore/cancellation, course/curriculum/offering foundations, admissions/enrolment slices, learning course-space, assignments, assessment and gradebook slices exist. Cross-domain dependency automation, complete teaching/assessment lifecycle, full browser/replica-set acceptance and production operation remain open.
- **Records and people:** grade moderation/release/result snapshots, student/staff profile slices and transcript integrity policy foundations exist. Complete institutional records, credential issuance/revocation, remaining people lifecycle and end-to-end acceptance remain open.
- **Finance and library:** finance fee/journal/refund/reconciliation policies and library catalogue/circulation/holds/fines policies exist in part. Durable transactional posting, idempotency, inventory/copy reservation, atomic queue/concurrency handling, API/UI integration and acceptance remain incomplete.
- **Communications:** notification inbox/preferences and announcement policy/contract slices exist. Announcement publishing parity, external delivery adapters, scheduling, retries and complete end-to-end workflows remain open.
- **MAC/MAD and operations:** privileged command/configuration/demo-data policy foundations and API-instance health/aggregate metric policy slices exist. Tenant lifecycle orchestration, secret-safe configuration control plane, provider synchronization, fleet telemetry, alerts, deployment workers and full acceptance remain open.
- **Integrations, developer, offline and analytics:** provider/webhook/outbox/SDK/device/sync/search/report policy foundations are present in selected areas. Runtime connectors, durable workers, production transport, full offline conflict/revocation lifecycle, ingestion/query services and complete user workflows remain open.

### Repository topology and parity boundary

The repositories are both public, writable and use `main`, but they are not identical source trees. The primary repository uses `apps/api/src` for its API/security implementation; the companion repository uses `services/api/src` for its current domain API implementation. This mapping was directly checked against file existence on 24 December 2026. The current tracked-tree audit recorded 1,196 files in the primary and 517 in the companion. The 91-row catalogue and frontend module-data mirror have been synchronized, but this proves catalogue/data parity only—not source, runtime, configuration, migration, deployment or live-data parity. Map modules by capability and contract; do not copy paths blindly or invent missing companion implementations.

The latest observed mainline commits at this checkpoint were primary `0726638770c307065d8b3e137926e2c4da7f57d2` and companion `637022ba51b5daeda7af2dc32e3f5b12b8db89c9`. Both repositories contain the 24 December global architecture/security research refresh.

### Exact-head validation evidence

Companion PR #1096 (FIN-002 input-boundary hardening), exact head `3a2f299aecc8fbd49f98a7e1197ab16c50eaa28a`, was independently checked against all five required workflows: ULMS CI, CodeQL, API container, dependency review and repository governance; each returned completed/success. PR #1096 remains draft and unmerged. This is a hardened policy boundary, not a complete ledger, payment or finance module.

LIB-003 PR #1097 is still recorded by the current catalogue as in progress, with dependency review and repository governance passed while ULMS CI, CodeQL and API-container checks were still running at the catalogue's last recorded exact-head observation. Its current head must be rechecked before changing that status.

### Global research translated into ULMS-owned architecture

Research crosswalks now include UCISA HERM for whole-university capability completeness; Open edX's modular deployment model as an architectural comparison only; OWASP multi-tenant threat guidance; IETF RFC 9700 OAuth security; NIST SP 1800-35 zero-trust patterns; MongoDB replica-set transactions and Change Streams; OpenTelemetry's vendor-neutral telemetry model; WCAG 2.2; W3C Verifiable Credentials v2.0; 1EdTech Open Badges 3.0 portability; and public Uganda AIMS/ACMIS audit/transition evidence. These are research inputs and optional interoperability benchmarks, not ULMS runtime dependencies. ULMS must own its core implementations, schemas, policies, persistence, services and operations; any compatibility adapter is optional, replaceable and isolated.

### Delivery gates retained

A module is not complete because a route, screen, policy helper, migration, scaffold, unit test or green CI exists. Completion requires the module's actual lifecycle, trusted identity and tenant binding, server-side authorization, durable persistence/transactions/idempotency, audit/outbox, failure and concurrency handling, accessible responsive UI, tests, documentation and deployment evidence. Production acceptance additionally requires live authenticated tenant journeys, replica-set and cross-tenant tests, operational telemetry, recovery/rollback and verified deployment. Keep work parallel across independent slices, but serialize shared migrations and dependencies; never merge draft stacks or claim parity without checking exact source paths and heads.


## Late 24 December 2026 verification and additional hardening

### Corrected repository path mapping

A direct file-existence check corrected an earlier path assignment: the primary repository `helloinnovators4/ulms` contains the current security documentation under `apps/api/src`; the companion `developulms/ulms` contains the current domain implementation under `services/api/src`. The inverse paths tested returned 404. Treat these as repository-specific layouts and verify each path before parity changes. The two repositories remain different trees; a capability map, not a path-copy operation, is the parity mechanism.

### Additional hostile-input fixes applied to companion PR branches

A review of six draft hardening PRs found an edge case: calling `Array.isArray()` on a revoked JavaScript Proxy throws before the existing reflection-error guard. That can escape the intended domain validation exception boundary. The following draft branches now catch this inspection failure and include regression tests using revoked proxies:

- PR #1093 — announcement lifecycle record snapshot.
- PR #1094 — staff profile record snapshot.
- PR #1095 — student profile command snapshot.
- PR #1096 — student ledger command snapshot.
- PR #1097 — library circulation command snapshot.
- PR #1099 — responsibility assignment record and array snapshots.

PR #1098 (transcript snapshot) already performs the `Array.isArray()` inspection inside its guarded block and was not changed for this issue. These updates are pushed to their existing draft branches. Exact-head workflows are queued or running on several branches; no draft was promoted or merged. Do not treat these security hardening changes as module completion. The fix is limited to fail-closed validation of hostile runtime inputs and regression coverage.

### AIMS / ACMIS research: institutional ownership and transition risk

The Uganda Office of the Auditor General's public AIMS audit reports contested source-code intellectual-property ownership and uncertainty about whether the ministry or participating universities own the system. This is a material governance lesson for ULMS: contracts must explicitly define source-code ownership, modification rights, deployment rights, data custody, escrow/continuity, vendor exit, independent operation and recovery before institutional adoption. ULMS must preserve institutional sovereignty and explicit ULMS source/IP governance rather than assume that a system's public rollout means universities control its technology. Source: https://www.oag.go.ug/storage/reports/EDU_FIIT_PJCT_2020_21_1656574371.pdf

Busitema University's FY2023/24 annual report documents a transition effort from AIMS to ACMIS, including infrastructure preparation, technical committee participation, role creation and data migration planning. This supports a separate migration/transition workstream in ULMS research: source data inventory, semantic mapping, reconciliation, identity matching, validation, cutover, rollback and post-migration audit. It does not establish that ACMIS is fully operational at every institution. Source: https://busitema.ac.ug/sites/default/files/downloads/Busitema%20Report%20s3.pdf

### Refreshed standards and research references

- UCISA/CAUDIT/EDUCAUSE/EUNIS Higher Education Reference Models (HERM) 2.6.1: whole-institution capability and data vocabulary; use as a completeness crosswalk, not as ULMS runtime dependency. https://www.ucisa.ac.uk/communities/enterprise-architecture/herm/
- OWASP Multi-Tenant Application Security: server-verified tenant context, cross-tenant authorization, async job propagation, resource controls, storage boundaries, offboarding and audit. https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
- OWASP OAuth 2.0 and Zero Trust guidance: secure authorization flows, audience/scope validation and per-resource least-privilege decisions. https://cheatsheetseries.owasp.org/cheatsheets/OAuth2_Cheat_Sheet.html and https://cheatsheetseries.owasp.org/cheatsheets/Zero_Trust_Architecture_Cheat_Sheet.html
- MongoDB multi-document transactions and Change Streams: use transactions for cross-document invariants and outbox persistence; Change Streams are available on replica sets and sharded clusters and report majority-committed changes. https://www.mongodb.com/docs/manual/core/transactions/ and https://www.mongodb.com/docs/manual/changestreams/
- WCAG 2.2 is a W3C Recommendation (12 December 2024) and remains the frontend accessibility acceptance baseline. https://www.w3.org/TR/wcag/
- Open Badges 3.0 (Final Release, document version 1.4.5, 29 June 2026) aligns credential assertions with W3C Verifiable Credentials Data Model 2.0. Use only as a portability/conformance target around ULMS-owned credential issuance and verification. https://1edtech.github.io/openbadges-specification/ob_v3p0.html
- 1EdTech's implementation guide clarifies that Open Badges/CLR credential types sit above the generic VC envelope. ULMS should keep credential type schemas and institutional issuance policy as first-class owned capabilities. https://standards.1edtech.org/open-badges/guides/standards/v3p0/impl

### Updated delivery rule

For security-sensitive parsers and domain commands, tests must include revoked proxies as well as throwing `get`, `ownKeys`, `getPrototypeOf`, and `getOwnPropertyDescriptor` traps, accessor properties, inherited/symbol/non-enumerable keys, sparse arrays, post-validation mutation, and boundary values. The public API must return controlled client errors rather than leak raw reflection exceptions. Exact-head CI, CodeQL, dependency review, API-container and governance checks remain required before merge.


### Exact-head check status after revoked-Proxy regression updates — 24 December 2026

- PPL-003 PR #1099 head `98bd1e8524551566f35d257af5125674096d080d`: ULMS CI, CodeQL, API container, dependency review and repository governance all completed successfully. It remains a draft and has not been merged.
- FIN-002 PR #1096 head `1aafa4c6f2e6c59fceca0f1c09f355d57c1a75d2`: CodeQL, API container, dependency review and governance passed; ULMS CI was still in progress at the last check.
- LIB-003 PR #1097 head `a0c83543aa5c1218c111cc27f6a30eaa97955548`: CodeQL, API container, dependency review and governance passed; ULMS CI was still in progress at the last check.
- COM-001 PR #1093 head `9e390581e669a1795c2287037f633a4ddaf55702`: dependency review and governance passed; ULMS CI, CodeQL and API container were still in progress.
- PPL-002 PR #1094 head `e5324de09aa85c2574a3226f296e68029ff72d37`: dependency review, API container and governance passed; ULMS CI and CodeQL were still in progress.
- PPL-001 PR #1095 head `8582624eb3e6119275b1bad5b3fa95f72044c8b1`: dependency review, API container and governance passed; ULMS CI and CodeQL were still in progress.
- The two research documentation PRs #365 and #1073 were updated with this checkpoint; their required workflows were queued at the last check.

These are time-stamped observations, not permanent check states. Re-query the exact current head before merge. All six domain PRs remain draft; no draft has been merged or promoted to ready.


## 11. Live mainline reconciliation correction — 24 December 2026

- Re-fetched the canonical module catalogue from both repository default branches: `helloinnovators4/ulms:DOCS/ULMS-91-Module-Catalog.md` and `developulms/ulms:docs/modules/catalog.md`. Both returned the same blob SHA `1b96aea05539e3991d3657c74e283619b80d6883`; the catalogue records 91 unique modules, **91 In progress / 0 Planned / 0 fully implemented and verified / 0 production accepted**. Older 47/44, 45/46, 66/25 and 71/20 snapshots are historical branch checkpoints and must not be presented as current mainline counts.
- Added primary-repository PR #367, `fix(aca-006): harden admissions command input snapshots`, branch `fix/aca-admissions-input-snapshots-20261224`, exact head `eb9a55d445dd78dbf923ae9bf7326e8784561b76`. It snapshots admissions intake, application, lifecycle, withdrawal and decision inputs; rejects unknown/inherited/symbol/accessor/non-enumerable fields; fails closed on hostile/revoked proxies; and validates dense qualification-code arrays. It is a partial ACA-006 security increment, not module completion.
- The first PR CI run caught a TypeScript descriptor-typing error. The implementation was corrected and pushed to the same branch. The corrected exact-head workflows were queued at the time of this note; no passing result is claimed yet.
- A repository search did not find an equivalent admissions validation implementation in the companion default branch. Do not copy the code blindly: map the companion academic domain and add a repository-native equivalent only after confirming its route, DTO and service boundaries.
- Repository status is per-repository and per-commit. Matching catalog blob hashes establish catalogue parity only; they do not establish matching source code, frontend behavior, tests, deployment or production acceptance.


## 12. IAM authorization boundary hardening — 24 December 2026

- Primary repository PR #368 (`fix/iam-policy-hostile-object-boundary-20261224`) snapshots authorization decision inputs and persisted policy documents before evaluation.
- It rejects inherited, unknown, symbol, accessor-backed and non-enumerable fields without invoking getters; validates dense bounded arrays and scalar condition values; and fails closed on revoked proxies and hostile reflection.
- The change preserves deny-by-default, explicit deny-overrides, tenant equality and provider-failure outcomes. It does not enable tenant business routes or establish production readiness.
- Exact-head push CI was started for `18a785549d781d62eadd1977e5167759928a5896`; at documentation time the verify and MongoDB replica-set jobs were still running. No pass is claimed until both complete successfully.
- This is a separate IAM increment from ACA-006 admissions validation. Both remain draft PRs and do not change the module completion or production acceptance counts.
- A targeted code search in the companion repository did not surface a corresponding AuthorizationService implementation. Treat this as an unresolved parity investigation, not proof that no equivalent capability exists; inspect the companion domain architecture before porting.


## 13. Cross-repository workstream and verification correction — 24 December 2026

### Canonical 16-workstream order

The earlier research tables in these two repository documents use inconsistent workstream ordering. That is a documentation reconciliation defect. The following shared order is authoritative for future planning and reporting; module identity remains the canonical module ID in the 91-module catalogue, not a row number in a research table.

1. Platform and tenant foundations
2. Identity and access management
3. Academic administration
4. Learning operations
5. Grades and academic records
6. Student, staff and faculty
7. Finance and payments
8. Library services
9. Communication and notices
10. Master Admin Console (MAC)
11. Master Admin Dashboard (MAD)
12. Integration and orchestration
13. Developer ecosystem
14. Offline and device services
15. Operations and deployment
16. Reporting, search and data insights

Existing research material should be mapped to these canonical workstreams by module ID and capability. Do not silently renumber module IDs, discard earlier research, or assume a workstream table's position proves implementation.

### Latest IAM correction and CI state

- PR #368 initially failed TypeScript because the implementation referenced the shared `PolicyScalar` type without importing it. This defect was confirmed from the exact-head CI log.
- Corrected the import to use the existing exported type from `authorization.types.ts` and preserved the dense-array index regular expression.
- Latest IAM branch head is `40655cefc3b936eb0475fe52717950ea3a90941e`. New exact-head ULMS CI, CodeQL, dependency audit and repository governance runs were queued. Their results are not yet known; do not report the correction as passing until the new exact-head checks finish.
- The previous exact-head MongoDB replica-set job succeeded, including three-member replica-set initiation and transactional audit rollback. This does not substitute for the new commit's complete verification.

### Companion MAC recovery increment

- Companion PR #1084 adds a pure fail-closed MAC worker recovery policy: bounded retry/backoff, unknown-outcome reconciliation, permanent-failure dead-letter decisions, confirmed-success verification hold, ownership checks and lease-heartbeat bounds.
- It is policy plus tests only. A persistent poller, provider executor, durable retry scheduler, cancellation persistence, dead-letter store and rollback remain unimplemented. It is stacked on the privileged queue-claims PR #1078 and remains draft; no deployment or production infrastructure was touched.

### Current acceptance rule

A passing isolated policy test or CI job is evidence for that increment only. It does not complete a module. Full module acceptance still requires authenticated tenant-scoped user journeys, persistence and migrations/indexes, authorization and audit/outbox, concurrency and failure recovery, replica-set and cross-tenant negative tests, browser/accessibility tests, operational telemetry and synchronized evidence in both repositories. Production acceptance additionally requires live authenticated deployment and recovery evidence.


## 14. Live catalogue parity correction and COM-003 outbox increment — 24 December 2026

### Catalogue status is repository-specific

A fresh read of each default-branch `docs/modules/catalog.md` found 91 module rows in both repositories, but the status classifications are not identical:

- Primary `helloinnovators4/ulms`: 75 In progress, 16 Planned.
- Companion `developulms/ulms`: 91 In progress, 0 Planned.
- Both catalogues still record no whole modules as fully verified/production accepted.

The 16 status mismatches are: LRN-001, REC-005, PPL-004, PPL-005, FIN-003, FIN-006, LIB-003, LIB-004, LIB-005, MAC-001, MAC-003, MAD-001, DEV-002, OFF-003, ANA-003 and ANA-004. Module IDs and names match in the 91-row catalogue, but the status fields differ. Do not claim that the two default-branch catalogues are currently byte-identical or semantically reconciled. The current blob IDs are primary `93cff4bebfcfa09c10e1be0a6e3d14f6f5107233` and companion `1b96aea05539e3991d3657c74e283619b80d6883`.

These counts replace any older cross-repository status statement that implied both default-branch catalogues were identical. Status remains a planning classification, not a verification result. Reconciliation must inspect implementation evidence per repository and must not automatically promote all 16 statuses.

### IAM exact-head verification closed

Primary PR #368 head `40655cefc3b936eb0475fe52717950ea3a90941e` now has successful exact-head ULMS CI (including tests, build and MongoDB replica-set transactional rollback), CodeQL, dependency audit and repository governance. The missing `PolicyScalar` import was corrected before this passing run. PR remains draft and unmerged; the increment is not full IAM module acceptance.

### New COM-003 primary outbox hardening proposal

Primary PR #369, branch `fix/com-003-outbox-payload-snapshot-20261224`, adds strict descriptor-based snapshots of communications outbox envelopes and payloads, bounded JSON-only payload validation, cycle/proxy/accessor/sparse-array rejection, a 16 KiB payload cap, and adversarial regression tests. It preserves tenant-scoped persistence and audit append in the caller's transaction. Latest head at this update: `b690384e0b3a60f51021ef08f2c00e33678d7d7c`. CI and CodeQL were still running; do not claim they pass until exact-head results finish. PR #369 remains draft. External delivery, durable retries/receipts, provider adapters and operational acceptance remain open.

### Evidence discipline

Do not mark COM-003 or IAM complete based on these focused hardening increments. Module completion still requires full authenticated journeys, tenant isolation, durable processing and failure recovery, audit/outbox integrity, replica-set and cross-tenant tests, browser accessibility and operational acceptance.


## Follow-up verification — 24 December 2026, 17:01 UTC+3

This addendum supersedes earlier pending-check statements below where they conflict.

### Canonical programme status

Both default-branch canonical catalogue files were re-read and have the same blob SHA `1b96aea05539e3991d3657c74e283619b80d6883`: 91 atomic modules, 91 In progress, 0 Planned, 0 fully implemented and verified. The primary repository's older `docs/modules/catalog.md` is a historical snapshot and must not be used for current counts. The matching catalogue is not proof of source-code or runtime parity.

### Exact-head security verification

- Primary PR #367 (ACA-006 admissions input snapshots), head `eb9a55d445dd78dbf923ae9bf7326e8784561b76`: ULMS CI, MongoDB replica-set, CodeQL, dependency audit and governance passed.
- Primary PR #368 (IAM authorization input/policy snapshots), head `40655cefc3b936eb0475fe52717950ea3a90941e`: ULMS CI, MongoDB replica-set transactional rollback, CodeQL, dependency audit and governance passed.
- Primary PR #369 (COM-003 transactional notifications outbox payload snapshots), head `b690384e0b3a60f51021ef08f2c00e33678d7d7c`: ULMS CI, MongoDB replica-set transactional rollback, CodeQL, dependency audit and governance passed.
- Primary PR #370 (PLT-001 verified tenant membership input snapshots), head `c6a77270cb8be8dc697aabccd0298fc111036c39`: ULMS CI, CodeQL, dependency audit and repository governance passed.

All four remain draft and unmerged. Each is a focused increment, not a whole-module completion or production acceptance.

### Research crosswalk extension

The research crosswalk should additionally track the European Student Card Initiative / Erasmus Without Paper mobility flows, European Digital Identity Wallet / EUDI Architecture and Reference Framework, European Learning Model, Europass European Digital Credentials for Learning, and current Open Badges / Comprehensive Learner Record credential profiles. ULMS must implement its own identity, credential, student record and mobility engines; these specifications are optional exchange/conformance profiles. Do not make a wallet, identity provider, mobility network, badge issuer or hosted platform the sole authority for ULMS records.

For integrations, the native webhook boundary must authenticate exact raw-body signatures, enforce bounded timestamps and unique headers, bind tenant secrets server-side, persist idempotency/replay state durably, and only then enqueue processing. Payment settlement must be grounded in trusted provider verification, never client-supplied `verified` flags. For offline operations, server-side authorization and version checks remain mandatory on replay; local device state is not authoritative.

### Evidence and acceptance discipline

No module is marked complete or production accepted by this addendum. CI passing validates the tested commit and workflows only; it does not prove complete module scope, live provider connectivity, deployment readiness, institutional acceptance, backup restoration or disaster-recovery objectives. Continue to reconcile implementation and tests independently in both repositories.


## Exact-head verification refresh — 24 December 2026

### Primary repository
- PR #370 (PLT-001 tenant-context membership snapshots), exact head `7a18932861a0aba670f42df954d4d5aa599c84e5`: ULMS CI, CodeQL, dependency vulnerability audit and repository governance all completed successfully. The follow-up tests cover non-enumerable membership fields and extended role arrays. PR remains draft/unmerged; this is a security increment, not full tenant-isolation acceptance.
- PR #367 (ACA-006 admissions input snapshots), #368 (IAM authorization policy snapshots) and #369 (COM-003 notification outbox payload snapshots) retain their previously verified exact-head workflow results. All remain draft/unmerged and partial module increments.

### Companion repository
- PR #1096 (FIN-002 student account ledger input boundary), current exact head `1aafa4c6f2e6c59fceca0f1c09f355d57c1a75d2`: ULMS continuous integration, CodeQL, API container image, dependency review and repository governance all completed successfully. PR remains draft/unmerged; no ledger service or module completion is claimed.
- PR #1097 (LIB-003 circulation strict-record boundary), exact head `a0c83543aa5c1218c111cc27f6a30eaa97955548`: ULMS continuous integration, CodeQL, API container image, dependency review and repository governance all completed successfully. PR remains draft/unmerged; no full circulation lifecycle or module completion is claimed.

### Research implications refreshed from official sources
- OWASP's current Multi-Tenant Application Security Cheat Sheet explicitly addresses verified tenant context, asynchronous consumers, cache/session keys, object storage, offboarding, audit and tenant-aware quotas. ULMS acceptance must test these paths, not only HTTP middleware.
- NIST SP 800-207 remains the zero-trust reference: network location is not implicit trust; authenticate and authorize subjects and devices per resource access.
- WCAG 2.2 remains the preferred W3C accessibility baseline. Automated scans alone do not prove conformance; keyboard, focus, assistive technology, zoom/reflow and end-to-end workflows require validation.
- Open Badges 3.0's 29 June 2026 final release aligns with W3C Verifiable Credentials Data Model 2.0 and supports portable achievement claims and learner records. ULMS must retain its own credential authority, issuer keys, status and verification services; exchange compatibility is optional.
- Erasmus Without Paper is a higher-education mobility exchange network. ULMS should own mobility records and workflows and offer an optional integration boundary rather than depend on the network as its system of record.

### Acceptance discipline
A successful workflow validates only the tested commit and its configured checks. It does not prove complete module scope, live provider connectivity, live production database operation, browser acceptance, deployment, backup restoration or institutional acceptance. Keep every affected module In Progress until its complete acceptance evidence is recorded.


### Companion finance delivery — merged
- Companion PR #1029, `fix(finance): enforce refund lifecycle timestamp ordering`, merged on 23 December 2026 as `e517dc82751bf962efc87667e3e4cc912fa71166` after exact-head ULMS CI, CodeQL, API container, dependency review and governance passed. It rejects refund review, provider submission and verified provider outcomes that predate their required preceding lifecycle state. This is temporal policy hardening only, not complete refund orchestration, ledger reversal posting, provider cryptographic verification or reconciliation.


## Live repository checkpoint refresh — 24 December 2026 (latest audit)

### Open pull-request inventory
A fresh GitHub search for open pull requests returned 14 open PRs in `helloinnovators4/ulms` and 73 in `developulms/ulms` at this checkpoint. This is a live PR inventory, not a module count and not a measure of completed work. Older PR-count statements in this document are superseded by this checkpoint.

### Exact-head implementation verification
- Primary PR #370, head `7a18932861a0aba670f42df954d4d5aa599c84e5`: ULMS CI, CodeQL, dependency vulnerability audit and repository governance all passed.
- Companion PRs #1093 through #1099: all seven current exact heads passed the five configured workflow groups (ULMS CI, CodeQL, API container image, dependency review and repository governance). They cover announcement lifecycle input, staff profile, student profile, student ledger, circulation, transcript and responsibility-assignment boundary hardening. All remain draft/unmerged; each is a narrow security increment, not a completed module.
- Companion PR #721 (OPS-001), updated head `a07a9379ca8197271ae7c7177cb15ac4c0576a3e`: added pre-traversal limits for array items (100), object properties (100), total payload nodes (500) and aggregate UTF-8 text (64 KiB), with regression tests. Push-triggered ULMS CI, CodeQL and repository governance were queued at the last poll; do not mark this increment verified until they complete successfully.
- Companion PR #724 (OFF-002), head `def0cbdc07770e040c3ee2a846b7120a6279629c`: push-triggered ULMS CI, CodeQL and repository governance passed. The PR remains draft; browser-backed IndexedDB integration and end-to-end synchronization acceptance remain outstanding.
- Companion PR #721 and #724 remain drafts. No production acceptance is inferred from CI.

### Current official research references refreshed
- OWASP Multi-Tenant Application Security Cheat Sheet: `https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html`. Explicitly apply server-verified tenant context across APIs, queues, idempotency, retries, dead-letter access, cache, storage, onboarding/offboarding and audit. Shared queues are not isolation boundaries.
- NIST SP 800-207 Zero Trust Architecture: `https://csrc.nist.gov/pubs/sp/800/207/final`. Authenticate and authorize subjects/devices at resource access; network location must not confer implicit trust.
- W3C WCAG 2.2: `https://www.w3.org/TR/WCAG22/`. Use the latest W3C recommendation as the accessibility baseline and retain manual keyboard, focus, assistive-technology, zoom and workflow acceptance.
- 1EdTech Open Badges 3.0 final release (29 June 2026): `https://1edtech.github.io/openbadges-specification/ob_v3p0.html`. Aligns with W3C Verifiable Credentials Data Model 2.0. ULMS remains the authoritative issuer and verifier; compatibility is optional.
- European Commission Erasmus Without Paper: `https://erasmus-plus.ec.europa.eu/european-student-card-initiative/ewp`. The institution retains its own mobility management system and connects to an exchange network; ULMS must keep its own student mobility records authoritative.
- MongoDB transactions and Change Streams: `https://www.mongodb.com/docs/manual/core/transactions/` and `https://www.mongodb.com/docs/manual/changestreams/`. Keep multi-document consistency and resumable event observation within ULMS-owned persistence and event workflows.

### OPS-001 payload resource limits
The initial job-envelope policy bounded serialized payload bytes but did not bound array cardinality, object property cardinality or total nodes before recursive snapshot creation. PR #721 now adds pre-traversal cardinality/node/text limits and tests. The new head is pending exact-head CI at the time of this record. The durable job store, queue leases, worker runtime, handler authorization, transactional scheduling, retry/dead-letter persistence, replica-set concurrency and operational metrics remain unimplemented or unaccepted by this PR.

### Status semantics remain unchanged
The canonical catalogues still contain 91 modules, each classified In progress; 0 Planned; 0 fully verified; 0 production accepted. The exact matching catalogue blob SHA remains `1b96aea05539e3991d3657c74e283619b80d6883`. PR count, policy tests and CI results do not alter whole-module completion status.


## Additional institutional research crosswalk — 24 December 2026

### AIMS governance lessons (Uganda)
The Office of the Auditor General's FY2020/21 AIMS information-systems audit records a contested source-code ownership position, unclear system and university-data ownership, absence of an adequate third-party right-to-audit clause, and a failure to keep escrowed source code updated. The audit also records a service interruption associated with unpaid maintenance fees. These are findings from that audit period, not claims about the present-day status of every AIMS deployment. ULMS governance requirements therefore include explicit copyright/IP assignment and contributor terms, institutional data custody, continuous source escrow/mirror updates, third-party audit rights, vendor exit and transition rights, reproducible independent builds, documented support obligations and operational continuity plans. Source: `https://www.oag.go.ug/storage/reports/EDU_FIIT_PJCT_2020_21_1656574371.pdf`.

### ACMIS transition evidence
Busitema University's FY2023/24 annual report describes preparation for transition from AIMS to ACMIS, including server procurement, an implementation inception meeting, a joint technical committee, environment preparation and planned migration/role activities. It describes steps toward operationalization, not proof that ACMIS was fully operational at every institution. ULMS research must distinguish procurement, implementation preparation, migration, go-live and sustained production acceptance. Source: `https://busitema.ac.ug/sites/default/files/downloads/Busitema%20Report%20s3.pdf`.

### Global higher-education capability architecture
UCISA's Higher Education Reference Models provide business and data architecture for a whole-institution view; version 2.6.1 is the latest version identified on the UCISA page. Use it as a capability and data-domain crosswalk, not as an implementation dependency. Source: `https://www.ucisa.ac.uk/communities/enterprise-architecture/herm/`.

### Learning, assessment and analytics research
- 1EdTech QTI 3.0 provides exchange formats for assessment items, tests, results and usage data; ULMS should develop its own assessment engine and optionally implement import/export conformance. Source: `https://www.1edtech.org/standards/qti/index`.
- 1EdTech Caliper Analytics defines shared vocabularies and profiles for learning activity events; ULMS should own its event model and analytics pipeline and optionally map to Caliper. Source: `https://www.1edtech.org/standards/caliper`.
- OpenTelemetry is a vendor-neutral framework for generating, collecting and exporting traces, metrics and logs; it is not itself a telemetry database or dashboard. ULMS should keep backend choice independent. Source: `https://opentelemetry.io/docs/what-is-opentelemetry/`.

### Research-to-implementation rule
For every external reference, maintain a traceability record: capability or risk learned; ULMS-owned domain model/service; optional compatibility profile; data/identity/security boundary; tests and conformance evidence; and explicit statement of what remains independent when the external system is unavailable. Standards support must not turn external APIs into required ULMS runtime dependencies.


### OPS-001 exact-head completion update — 24 December 2026
Companion PR #721 head `a07a9379ca8197271ae7c7177cb15ac4c0576a3e` now has push-triggered ULMS continuous integration, CodeQL and repository governance completed successfully. This confirms the bounded job-envelope policy and regression-test changes on that exact commit. The PR remains draft; no durable worker store, runtime, lease/heartbeat persistence, replica-set concurrency or production acceptance is implied.


### Additional OFF-002 resource-exhaustion hardening — 24 December 2026
- Companion PR #724 adds a pre-serialization traversal budget: maximum 5,000 payload nodes and aggregate 256 KiB UTF-8 text/property-key bytes. The existing per-array (2,000 items), per-object (200 properties), depth (16) and serialized record-size limits remain in place.
- Added regression tests for excessive nested nodes and aggregate text. Latest head: `48c463dcf782f7efac0826e2361845cb8f7a4c0d`.
- Exact-head push workflows (ULMS CI, CodeQL, repository governance) were queued when last polled. The previous head `def0cbdc07770e040c3ee2a846b7120a6279629c` passed those three workflows, but that result does not verify the new head. Keep the new increment pending until all checks pass.
- OPS-001 companion PR #721 latest head `a07a9379ca8197271ae7c7177cb15ac4c0576a3e` passed ULMS CI, CodeQL and repository governance. Its pre-traversal limits (100 array items, 100 object properties, 500 nodes, 64 KiB aggregate text) are verified at that exact commit.
- These are hardening increments within OPS-001 and OFF-002; neither module is complete or production accepted.
