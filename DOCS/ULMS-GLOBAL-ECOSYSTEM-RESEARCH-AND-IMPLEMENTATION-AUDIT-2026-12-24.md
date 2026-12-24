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
