# ULMS autonomous technology ownership and AIMS/ACMIS research — 2026-12-24

**Decision status:** binding product-architecture direction; implementation remains evidence-gated.
**Programme scope:** 91 atomic modules across 16 workstreams.
**Repositories:** `developulms/ulms` (primary delivery baseline) and `helloinnovators4/ulms` (recovered companion).
**Purpose:** preserve the user's independent-technology requirement, record the AIMS/ACMIS lessons, and translate global research into ULMS-owned engineering outcomes.

## 1. Binding direction: ULMS develops and owns its technology

ULMS is not to be a thin client, API aggregator, reseller, or hosted dependency of another LMS, SIS, standards body, or vendor. Core academic, learning, assessment, analytics, credentials, identity, finance, library, communications, integration, offline/device and governance capabilities must be first-party ULMS technology.

The native ULMS ecosystem must be capable of operating with external compatibility adapters disabled. External standards, products and research may inform requirements and interoperability testing, but may not become:
- a required runtime service or source of truth;
- a mandatory third-party API, hosted platform, identity provider, analytics collector or credential service;
- the owner of ULMS tenant data, academic rules, permissions, keys or operational control;
- a substitute for ULMS-owned domain models, workflows, engines, SDKs or deployment capabilities.

Optional adapters may be added only as replaceable edge components when an institution explicitly needs a partner exchange. ULMS-native workflows must continue to work if every adapter is disabled.

### 1.1 Independent technology versus interoperability

These are separate capabilities:
1. **Native ownership:** ULMS defines and runs its own canonical domain models, service contracts, event schemas, assessment runtime, analytics pipeline, credential issuer/verifier, identity and authorization, extension system, device SDK and operations control plane.
2. **Optional interoperability:** ULMS may import/export or speak partner protocols through isolated adapters. The adapter maps to and from ULMS canonical models; it never dictates the internal model.
3. **Independent conformance:** ULMS maintains its own test fixtures and protocol validators. Do not claim third-party certification unless the relevant programme is actually completed.
4. **IP governance:** review the terms, copyright, patents, trademarks and implementation licences of every reference specification and source repository before reuse. Do not copy proprietary specification prose, diagrams, code or test suites into ULMS without permission and legal review. Write original ULMS requirements and implementations.

## 2. Global research: capability lessons, not dependencies

| Research area | External research reference | What ULMS should independently develop |
|---|---|---|
| Higher-education administration | Edu-API capability map | Native institution, campus, programme, course, offering, enrolment, outcome and academic-record domain services |
| Learning-tool security | LTI 1.3 / Advantage | Native tool registry, launch broker, signed context, scoped trust grants, tool sandbox, revocation and grade-return workflow |
| Assessment portability | QTI 3.0 / 3.0.1 | Native item bank, assessment authoring, test assembly, delivery engine, accommodations, scoring, moderation and result evidence |
| Learning analytics | Caliper 1.2 | Native event taxonomy, event collection, session correlation, consent/purpose controls, metric definitions, lineage and query engine |
| Competencies | CASE | Native competency/framework registry, versioned outcomes, mapping, rubric and curriculum alignment |
| Content portability | Common Cartridge | Native content package, manifest, versioning, import validation, export and provenance |
| Credentials | Open Badges 3.0, CLR 2.0, W3C Verifiable Credentials | Native credential schema, issuer keys, signed claims, status/revocation, learner wallet/export, presentation and verifier |
| Identity and federation | OIDC, OAuth 2.0 Security BCP, EUDI Wallet | Native account/session/authorization lifecycle; optional federation and wallet adapters; separate authentication from credential presentation |
| Privacy and governance | GDPR, EU AI Act, NIST Zero Trust | Tenant-level data inventory, purpose/lawful-basis controls, retention, rights workflows, privileged access, human review and audit |
| Accessibility | WCAG 2.2, EN 301 549 | Shared accessible component system and automated plus manual acceptance across all workspaces |
| Observability | OpenTelemetry | Native telemetry schema, collector/processing/retention/access controls, SLI/SLO evaluator and MAD views; optional OTLP export |
| Finance | PCI DSS, ISO 20022 | Native fee, invoice, ledger, settlement, refund and reconciliation lifecycle; provider/bank adapters at the edge; avoid raw card-data handling |
| Library | MARC 21, BIBFRAME, NCIP, ISO 28560 | Native catalogue, holdings, licence/entitlement, circulation, reservations, fines and RFID/device boundary |
| Offline/device | W3C web platform, Service Workers, IndexedDB | Native offline policy, tenant/device partitioning, protected local storage, durable idempotent sync, conflict resolution and Device SDK |
| Platform architecture | Moodle, Canvas, Open edX, Sakai, ERPNext Education | Learn from modularity, plugin governance, domain separation, lifecycle completeness and documented contracts; preserve approved ULMS stack |

### 2.1 Key specification findings

- Edu-API is intended for higher-education administrative data exchange, not as a replacement for ULMS's internal domain model.
- LTI 1.3 uses modern OAuth 2.0 and OpenID Connect security patterns for tool launch and service access. ULMS should own the trust registry, policy, launch lifecycle and native tool runtime.
- QTI represents assessment items, tests and result data, including accessibility-related delivery needs. ULMS should own its authoring, delivery, scoring and academic approval lifecycle.
- Caliper provides a vocabulary and event model for learning interactions. ULMS must generate authoritative events from server-side domain actions rather than relying on client-side click tracking.
- Open Badges 3.0 and CLR 2.0 provide portable achievement/learner-record concepts. W3C Verifiable Credentials Data Model 2.0 is a W3C Recommendation; ULMS should independently own issuer identity, signing-key custody, status, disclosure and verification.
- 1EdTech specification access and implementation rights are subject to its specification licence and any third-party IPR notices. Free-to-download does not mean public-domain or permission to copy specification text, implementation code, trademarks or certification tests. Keep ULMS's own protocol design and IP record distinct.

## 3. AIMS and ACMIS case study: lessons for institutional sovereignty

### 3.1 What the evidence supports

The Ugandan AIMS (Academic Information Management System) has a documented E-Kampus lineage associated with Kyambogo University and Zeenode-led development/operation. The Office of the Auditor General's December 2021 AIMS Information Systems Audit cites **The Academic Information Management System Project Report 2020 by Zeenode** as the source of its logical architecture diagram. The original Zeenode report itself has not yet been retrieved; the audit is a secondary technical window, not a substitute for the original report.

The audit documents a multi-site hosting/replication design, application and database layers, institutional integrations and intended academic/administrative functions. It also records serious governance and operational risks at the time, including disputed source-code/IP ownership, unclear data ownership/control, vendor-held database and administrator access, limited audit visibility, change-control weaknesses, interruption associated with a payment dispute, and data migration/records integrity concerns.

Makerere University's September 2021 DICTS notice states that the AIMS student-facing service was switched off by Zeenode after Makerere disengaged the vendor. DICTS retained restricted access to complete outstanding university-data downloads. This does **not** prove that every record had been fully migrated at switch-off.

Makerere's December 2021 announcement describes ACMIS as a collaborative successor developed with university ICT teams and managed through a public-university consortium. This is evidence of a shift in development/governance model; it does not, by itself, prove that all ACMIS source-code/IP ownership, infrastructure independence, migration completeness or security outcomes are settled.

### 3.2 Lessons ULMS must operationalise

1. **Source-code and IP ownership:** contracts, repositories, build pipelines, signing keys, package registries and deployment artefacts must remain under ULMS/institution-controlled accounts and explicit ownership terms.
2. **Data sovereignty:** each university controls its tenant data, academic rules, exports, retention and lawful processing. Vendor/platform operators receive only minimum, time-bound, audited access.
3. **No vendor lock-in:** provide complete documented exports, database backups, schema/migration history, key rotation and a tested exit/migration path.
4. **Operational continuity:** no supplier payment, contract or account dispute may silently disable institutional access to its own records. Define continuity, escrow/backup, emergency access and transition obligations.
5. **Auditability:** record privileged access, configuration changes, data exports, grade/result approvals, finance events, migrations and operator actions. Make audit evidence independently verifiable.
6. **Migration integrity:** use source-to-target counts, checksums, identity reconciliation, referential-integrity checks, exception registers, reconciliation sign-off and rollback/retention plans.
7. **Institutional governance:** universities control their academic calendars, curricula, progression, grading, fee policy, records and local configuration within platform-wide security boundaries.
8. **Shared platform, separate tenants:** common platform services must not become cross-tenant data access. Platform administration and institutional administration are separate privilege domains.
9. **Disaster recovery:** institution-owned recovery procedures, backup portability, tested restores, measured RPO/RTO and continuity exercises are required.
10. **Exit is a product feature:** tenant offboarding, platform migration and vendor replacement must be designed, automated, tested and documented from the beginning.

AIMS is a functional and risk-governance reference, not a system to copy. ACMIS is a collaborative governance reference, not a technical ceiling. ULMS is intended to go beyond both with independent ownership, deployment, data control and full lifecycle services.

## 4. ULMS native architecture and ownership boundaries

### 4.1 Canonical native layers

- **Experience:** React/TypeScript/Vite/Tailwind web and PWA; role-specific student, faculty, registrar, finance, library, institutional leadership, developer and platform workspaces.
- **Domain services:** academic administration, admissions, learning, assessment, Gradebook, records/transcripts, people, finance, library, communications, reporting and student services.
- **Platform services:** tenant registry/context, identity/session, RBAC/ABAC, policy/configuration, audit, consent/privacy, feature flags, localization and secrets.
- **Data/event services:** MongoDB-native repositories and migrations, replica-set transactions, transactional outbox/inbox, durable workers, idempotency, event versioning and replay.
- **Integration edge:** versioned ULMS-owned provider adapters, webhooks, import/export, partner protocol bridges and payment/hosting connectors. No provider is authoritative for internal records.
- **Developer ecosystem:** ULMS API gateway, OpenAPI contracts, scoped credentials, SDKs, extension registry, sandbox, quotas, audit and revocation.
- **Operations:** MAC control plane, MAD visibility plane, observability, SLOs, backup/restore, incident response, deployment orchestration and disaster recovery.
- **Offline/device:** PWA shell, protected IndexedDB, tenant/device-bound sync, conflict workflow, device registration and ULMS Device SDK.

### 4.2 Independence acceptance tests

- All core student/academic/learning/assessment/finance/library/records workflows run with every external adapter disabled.
- A tenant can export all authorised records and provenance in documented machine-readable formats without a vendor service.
- A tenant can restore its data into a clean ULMS environment using documented backup and migration artefacts.
- Credentials can be issued and verified using ULMS-controlled keys and verifier logic.
- Learning events and analytics continue when third-party analytics services are unavailable.
- Assessment authoring, delivery, scoring and moderation work without external assessment APIs.
- Identity and authorization work with ULMS native accounts; external federation remains optional.
- MAC secrets/configuration and provider credentials never enter browser bundles or ordinary tenant workspaces.
- Every cross-tenant access attempt, privileged operation, background job and webhook is scoped, re-authorized and auditable.
- A full tenant exit and platform recovery exercise proves portability and continuity.

## 5. Whole ecosystem programme: 16 parallel workstreams

Parallel execution must respect dependencies and shared-file ownership. Continue active work while advancing planned work behind stable contracts.

1. Platform and tenant foundations — immutable tenant context, provisioning saga, configuration, policy, localization and tenancy isolation.
2. Identity and access — native identity/session lifecycle, MFA, RBAC/ABAC, privileged grants, federation boundary and audit.
3. Master Admin Console (MAC) — tenant/platform governance, environment configuration, secret references, security, integrations and deployment control.
4. Master Admin Dashboard (MAD) — tenant activity, health, SLI/SLO, capacity, finance metrics, alerts and incident visibility.
5. Admissions — intake, applicant lifecycle, eligibility, review, offers and student handoff.
6. Academic administration — organizations, terms, programmes, curriculum, courses, offerings, enrolment and timetable.
7. Gradebook and records — assessment governance, grading, moderation, result publication, transcript, progression and credentials.
8. Learning and assessment — course spaces, content, activities, assignments, assessment runtime, feedback and native learning telemetry.
9. Finance — fees, billing, double-entry ledger, payments, settlement, refunds, waivers and reconciliation.
10. Library — catalogue, holdings, digital resources, circulation, reservations, fines, licences and device integration.
11. Student services — student lifecycle, advising, cases, support, service requests and records.
12. Staff and faculty — profiles, appointments, responsibilities, workload, availability and documents.
13. Communications — notices, announcements, messaging, audience policy, preferences, delivery and receipts.
14. Reporting and analytics — native event model, governed metrics, lineage, search, exports and institutional reporting.
15. PWA and offline — safe local persistence, durable sync, explicit conflict handling, offline policy and accessibility.
16. Device SDK and integrations — device trust, developer APIs/SDKs, extension framework, webhooks and optional partner adapters.

## 6. Current implementation evidence and limits

The primary repository's live 24 December catalogue records **91 In progress, 0 Planned, 0 whole modules verified complete, and 0 production-accepted**. "In progress" means partial/active delivery, not completion. The current source documents recent partial increments in:
- PLT-001 tenant-membership claim hardening (PR #1085);
- COM-005 recipient in-app preference enforcement (PR #1088);
- ANA-002 analytics metric input and sensitive-field hardening (PR #1090).

The repositories contain substantial foundations in the approved frontend, NestJS/Fastify API, OIDC/PKCE, tenant context, RBAC/ABAC, MongoDB driver/migrations/transactions/outbox, academic calendar/hierarchy/admissions, Gradebook/results, finance, library, communications, MAC/MAD, PWA/device and analytics/developer tooling. Each area still has documented lifecycle, authorization, persistence, browser, replica-set or operational acceptance gaps. Consult the current primary audit and canonical module catalogue for exact per-module evidence.

The recovered repository has distinct legacy source, tests, migration and acceptance evidence. Mirrored catalogue counts do not prove source-code parity. Keep separate CI, integration and live acceptance evidence per repository.

## 7. Execution and repository reconciliation rules

1. Re-fetch both default-branch heads and open PRs before editing.
2. Preserve each repository's architecture, package manager, Node/pnpm versions, lockfile, migrations, tests and path casing.
3. Map every source change to stable module IDs and the 16 workstreams.
4. Work in parallel only where dependencies and file ownership are clear; do not make competing edits to shared contracts/catalogues.
5. For each change, run frozen-lockfile install, documentation checks, lint, typecheck, unit/contract tests, build, security/dependency checks and relevant MongoDB replica-set integration tests.
6. Require exact-head CI before merge; do not merge drafts or unverified changes.
7. Keep acceptance evidence separate: unit tests, API tests, replica-set tests, browser E2E, accessibility, provider tests and live operational acceptance are distinct.
8. Synchronize documentation and catalogue mirrors without claiming source/runtime parity.
9. Keep production demo data disabled by default and synthetic demo tenants isolated.
10. Update this document with dated evidence rather than rewriting historical snapshots.

## 8. Primary research sources

- 1EdTech standards portal: https://standards.1edtech.org/
- Edu-API v1.0: https://standards.1edtech.org/edu-api/
- LTI 1.3 / Advantage: https://standards.1edtech.org/lti/
- LTI Advantage implementation guide: https://standards.1edtech.org/lti/guides/implementation_guide/implementation-guide
- QTI 3.0 overview: https://www.imsglobal.org/spec/qti/v3p0/oview/
- QTI 3.0.1 implementation guide: https://www.imsglobal.org/spec/qti/v3p0/impl/
- Caliper and standards catalogue: https://standards.1edtech.org/ and https://www.1edtech.org/standards/details
- CASE: https://standards.1edtech.org/case/
- Open Badges 3.0: https://www.imsglobal.org/spec/ob/v3p0
- CLR 2.0: https://standards.1edtech.org/clr/
- W3C Verifiable Credentials Data Model 2.0: https://www.w3.org/TR/vc-data-model/
- 1EdTech specification licence: https://www.1edtech.org/standards/specification-license
- 1EdTech use policy: https://www.1edtech.org/policy/how-to-use-1edtech-documents
- Open edX architecture: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html
- Moodle architecture: https://docs.moodle.org/dev/Moodle_architecture
- Frappe Education: https://docs.frappe.io/erpnext/education-module-in-erpnext
- NIST SP 800-207 Zero Trust: https://csrc.nist.gov/pubs/sp/800/207/final
- OAuth 2.0 Security BCP RFC 9700: https://www.rfc-editor.org/rfc/rfc9700.html
- OWASP Multi-Tenant Security: https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
- GDPR: https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/
- EU AI Act: https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- MongoDB transactions: https://www.mongodb.com/docs/manual/core/transactions/
- OpenTelemetry: https://opentelemetry.io/docs/what-is-opentelemetry/
- ISO 20022: https://www.iso.org/standard/20022-1
- NISO NCIP: https://www.niso.org/standards-committees/ncip
- ISO 28560: https://www.iso.org/standard/85148.html
- Makerere DICTS AIMS-to-ACMIS transition notice (1 Sep 2021): https://dicts.mak.ac.ug/articles/transitioning-aims-acmis
- Makerere ACMIS announcement (20 Dec 2021): https://dicts.mak.ac.ug/acmis/
- Uganda Office of the Auditor General AIMS Information Systems Audit (Dec 2021): https://www.oag.go.ug/storage/reports/EDU_FIIT_PJCT_2020_21_1656574371.pdf

## 9. Research limitations and next evidence

- The original Zeenode-authored *The Academic Information Management System Project Report 2020* has not been retrieved. The Auditor General audit cites it as the source of its logical architecture diagram. Obtain the original report, annexes and high-resolution architecture from the Ministry of ICT, Office of the Auditor General, Zeenode, NITA-U and Kyambogo.
- The AIMS/ACMIS case-study findings are bounded by available official audit and university notices; they do not establish final legal ownership of all code/IP or complete data migration.
- This document does not establish that ULMS is production-ready, fully compliant, standards-certified, or that any of the 91 modules is complete.
- The next engineering checkpoint is to revalidate the open primary/companion PR queues, complete the source-code and test parity map, and select the next dependency-safe vertical slice while preserving all in-progress work.

---
*This record formalises the independent-native-technology direction and translates research into ULMS-owned engineering requirements. It is not a claim that the listed future capabilities have already been implemented.*
