# ULMS global ecosystem research and implementation audit — 2026-12-23

> Companion-repository mirror of the canonical research snapshot maintained in `developulms/ulms`. Implementation and CI evidence remain repository-specific; this document does not assert code parity.

## Executive summary

ULMS is being developed as a university-wide, multi-tenant institutional platform, not merely a course-delivery LMS. Its 91 atomic product modules span 16 workstreams: platform/tenant foundations, identity/access, academic administration, learning, grades/records, people, finance, library, communications, MAC, MAD, integration, developer ecosystem, offline/device, operations, and analytics/search.

**Primary mainline snapshot:** 91 modules; 91 In progress; 0 Planned; 0 fully accepted; 0 verified complete. These are roadmap labels. They do not mean 91 working products. Every module remains subject to its own acceptance criteria.

**Latest implementation milestone:** PR #1012 merged as `c4052927e234fe981e7568a44bdf0e10ff88030`. It adds a PPL-001 tenant-scoped student-profile API/workspace vertical slice, migration 0055, service and HTTP tests, and frontend tests. The exact PR head passed CI, CodeQL, Dependency Review, API container build and repository governance. PPL-001 remains partial; the merge is not a full student-record lifecycle acceptance.

**Whole-frontend truth:** the React application contains broad route/navigation coverage and selected dedicated workspaces, but route presence is not API-backed implementation. The open programme work is tracked in issues #517 and #641. Generic domain workspace content remains a scope/governance surface where the real domain service is absent. Do not count static metadata, placeholder records, mock data or navigation as operational workflows.

## 1. Whole-ecosystem research

### 1.1 Higher-education interoperability

The 1EdTech standards portfolio includes Edu-API for higher-education enterprise data exchange; LTI for secure learning-tool launch and service integration; QTI for portable assessment items/tests/results; CASE for competencies and academic standards; Caliper for learning activity analytics; Common Cartridge for content packaging; Open Badges for verifiable credentials; and CLR for portable learner records.

Primary references:
- 1EdTech standards portal: https://standards.1edtech.org/
- Edu-API: https://www.1edtech.org/standards/edu-api
- LTI: https://www.1edtech.org/standards/lti
- QTI: https://www.1edtech.org/standards/qti
- CASE: https://www.1edtech.org/standards/case
- Caliper: https://www.1edtech.org/standards/caliper
- Common Cartridge: https://www.1edtech.org/standards/common-cartridge
- Open Badges: https://www.1edtech.org/standards/open-badges
- Comprehensive Learner Record: https://www.1edtech.org/standards/clr

**ULMS consequence:** maintain canonical ULMS identifiers and tenant ownership internally; implement external standards as versioned, validated adapters. Conformance must not be claimed without the applicable certification process.

### 1.2 European identity and data protection

The European Digital Identity framework is relevant to future wallet-based identity proofing, selective disclosure and portable attestations: https://digital-strategy.ec.europa.eu/en/policies/eudi-regulation

GDPR principles include lawfulness, fairness and transparency; purpose limitation; data minimisation; accuracy; storage limitation; integrity/confidentiality; and accountability. Official reference: https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en

**ULMS consequence:** student profiles, transcripts, financial data, analytics, exports, search indexes and audit records need purpose-aware access, data minimisation, retention/deletion policy, access logging and controlled disclosure. Do not expose personal or special-category information through general analytics or broad search.

### 1.3 Educational AI governance

The EU AI Act Annex III identifies certain education-related AI uses as high-risk, including specific admission/access decisions, evaluation of learning outcomes, educational placement/level assessment and monitoring prohibited behaviour during tests. Official resources:
- https://ai-act-service-desk.ec.europa.eu/en/education-and-vocational-training
- https://ai-act-service-desk.ec.europa.eu/en/ai-act/annex-3

**ULMS consequence:** classify AI features by intended purpose and applicable law before enabling them. Admissions, grading, progression and exam-integrity assistance require documented risk assessment, human oversight, traceability and appropriate user notices where applicable. Do not assume every AI feature in education is automatically high-risk.

### 1.4 Accessibility and inclusive design

WCAG 2.2 is the current W3C Recommendation: https://www.w3.org/TR/WCAG22/

**ULMS consequence:** apply WCAG 2.2 across every module and role journey, including MAC/MAD, multi-tab workspaces, forms, data tables, status changes, charts, PWA/offline workflows and administrative consoles. Automated checks must be supplemented by keyboard and assistive-technology testing.

### 1.5 Data persistence, events and reliability

MongoDB multi-document transactions provide atomic multi-document operations on replica sets and sharded clusters: https://www.mongodb.com/docs/manual/core/transactions/

Production transaction considerations: https://www.mongodb.com/docs/manual/core/transactions-production-consideration/

Change Streams support change notifications for collections, databases or deployments on replica sets and sharded clusters: https://www.mongodb.com/docs/manual/changestreams/

**ULMS consequence:** transaction-dependent workflows require replica-set integration tests; use idempotent event consumers and durable outbox/inbox patterns; do not treat standalone MongoDB tests as proof of transactional acceptance.

### 1.6 Observability

OpenTelemetry is a vendor-neutral framework/toolkit for generating, collecting and exporting traces, metrics and logs; it is not itself the storage or visualization backend: https://opentelemetry.io/docs/what-is-opentelemetry/

**ULMS consequence:** separate instrumentation/collection from storage, alerting and MAD visualization. Correlate API requests, worker executions and event processing while redacting tokens, secrets and personal data.

### 1.7 Extensible platform architecture

Open edX documents stable API boundaries, independently deployed applications and React micro-frontends as ways to decompose a large learning platform:
- https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html
- https://docs.openedx.org/en/latest/developers/concepts/platform_overview.html
- https://docs.openedx.org/projects/edx-platform/en/latest/concepts/extension_points.html

**ULMS consequence:** preserve the approved ULMS modular architecture and user interface. Adopt stable versioned APIs, extension points and domain-owned workspaces without copying another platform's stack or reducing ULMS to a generic LMS.

## 2. Research mapped to the 16 ULMS workstreams

| Workstream | Global research and engineering implications |
|---|---|
| Platform and tenant foundations | Tenant context, isolation, lifecycle, policy/configuration, tenant-scoped indexes and safe provisioning |
| Identity and access | OIDC, MFA/step-up, RBAC/ABAC, EUDI interoperability, credential lifecycle and audit |
| Academic administration | Edu-API, CASE, academic calendars, curricula, admissions, enrollment and timetable dependency integrity |
| Learning operations | LTI, QTI, Common Cartridge, Caliper, content lifecycle, assignments and assessment |
| Grades and academic records | Moderation, immutable grade history, result release, transcript snapshots, Open Badges and CLR |
| People | Student/staff identity links, privacy, field-level access, retention and lifecycle |
| Finance and payments | Payment-provider adapters, idempotency, ledger/reversal invariants, settlement and reconciliation |
| Library | Digital resource metadata, circulation, reservations, entitlement and licensed-resource integration |
| Communications | Audience resolution, independent approvals, localization, delivery orchestration, preferences and audit |
| MAC | Privileged platform control plane, tenant lifecycle, configuration, policy, environment/secret references and demo data governance |
| MAD | Evidence-backed health, tenant activity, performance, resources, financial metrics and alerts |
| Integration and orchestration | Versioned adapters, signed webhooks, durable events, retries, idempotency and dead-letter handling |
| Developer ecosystem | Versioned APIs, OAuth/API credentials, quotas, SDKs, extension registry and conformance testing |
| Offline and devices | PWA, IndexedDB, tenant/user-isolated caches, durable sync, conflict handling, revocation and device lifecycle |
| Operations and reliability | OpenTelemetry, SLOs, workers, backup/restore, incident response, deployment and rollback |
| Analytics, reporting and search | Privacy-aware event models, source-level authorization, secure exports, indexing and retention |

## 3. Current implementation evidence

### 3.1 Merged primary-repository increments

The following merged increments are evidence of partial implementation, not whole-module acceptance:

- PR #940: COM-001, LIB-002, LRN-004, LRN-006, REC-001, REC-002, REC-003 and FIN-001 partial increments.
- PRs #945/#948 and #964/#1010: FIN-002 ledger/reversal foundations and hardening.
- PR #948: PPL-004 staff assignment/availability policy.
- PR #950: REC-005 transcript snapshot foundation.
- PR #951: PPL-005 people document governance foundation.
- PR #952: FIN-003 payment provider event foundation.
- PR #953: OFF-003 offline mutation/conflict policy.
- PR #955: LIB-003 circulation lifecycle policy.
- PR #958: MAC-001 tenant administration foundation.
- PR #961: FIN-006 refund policy foundation.
- PR #963: LIB-004 reservation/hold foundation.
- PR #967: LRN-001 learning workspace vertical slice.
- PR #968: MAC-003 security-policy command authorization foundation.
- PR #970: LIB-005 fines/charges policy.
- PRs #976/#989: MAD-001 health snapshot/aggregate policy foundations.
- PRs #982/#986: DEV-002 credential scope and strict-input foundations.
- PR #993: ANA-004 tenant-safe search policy foundation.
- PR #997: ANA-003 secure-export request/approval/reauthorization policy foundation.
- PR #1001: OPS-003/MAD-001 strict alert and metric input hardening.
- PR #1007: OPS-002 privacy-safe metric sample policy.
- PR #1010: FIN-002 linked compensating-reversal policy.
- PR #1012: PPL-001 student profile API/workspace vertical slice.

### 3.2 PPL-001 latest verified milestone

PR #1012 merged at `c4052927e234fe981e7568a44bdf0e10ff88030`. It registers PeopleModule, uses migration 0055 after the already-used 0053/0054 sequence, provides tenant-scoped student self-service profile reads/writes, optimistic version checks, request replay protection, transactional outbox events, and mounts the student profile workspace.

All five reported exact-head workflows passed: ULMS CI, CodeQL, Dependency Review, API container build and repository governance.

Still open: permission catalogue/grant lifecycle, field-level privacy/consent/legal-basis handling, broader student-record lifecycle, browser E2E and full operational/replica-set acceptance. PPL-001 remains partial and unaccepted.

### 3.3 Frontend reality

The React application includes the approved shell, role-aware navigation, a 91-module catalogue, selected dedicated academic/identity/MAC/MAD workspaces and API-backed vertical slices. However, the whole-project frontend issue #517 and whole-project authenticated lifecycle issue #641 remain open. The generic DomainWorkspace is not an operational domain service. Each module needs its own real API-backed workflow, authorization, tenant scope, audit/event behavior, error states, tests and acceptance evidence.

### 3.4 COM-001 integration gap discovered

The repository contains:
- deterministic COM-001 publication policy and policy tests;
- strict tenant-announcements collection migration 0056;
- an AnnouncementWorkspace frontend component.

But the module contract still requires the production persistence/service/controller layer, trusted audience resolution, independent approval workflow, transactional audit/outbox, scheduled publication worker and COM-003 delivery orchestration. The current workspace's direct publish/withdraw controls do not yet demonstrate the independent-approval and auditable-withdrawal-reason policy. The frontend and policy/API contract must be reconciled before treating COM-001 as operational.

## 4. Programme status and acceptance rules

- Primary canonical catalogue: 91 In progress / 0 Planned.
- Fully implemented and accepted modules: 0.
- Verified complete modules: 0.
- All 91 modules remain subject to module-specific acceptance.
- A merged policy, schema, screen, route, scaffold or passing generic CI does not by itself complete a module.
- Required acceptance evidence includes server-side authorization, trusted tenant context, persisted state, transactional audit/outbox where required, failure/concurrency behavior, module tests, browser accessibility and operational evidence.

## 5. Priority execution lanes

1. **Whole-project frontend:** work issue #517/#641 from real API contracts; replace generic API-pending shells only as the backend slice is genuinely ready.
2. **Communications:** implement COM-001 persistence/controller/service, audience verification, independent approval, reasoned withdrawal, scheduler and delivery handoff; align the workspace.
3. **People:** extend PPL-001 privacy, consent/legal basis, authorized staff views, status lifecycle and browser acceptance; proceed with PPL-002/PPL-003.
4. **Finance:** complete transactional FIN-002 ledger/reversal, FIN-003 payment lifecycle and reconciliation.
5. **MAC/MAD/Operations:** finish MAC environment/configuration orchestration and Vercel secret-reference sync; deliver real telemetry ingestion, storage, alert state and MAD service/fleet views.
6. **Offline/device:** evolve policy-only OFF-003 into durable IndexedDB queue, replay, tenant/user isolation, conflict resolution and revocation.
7. **Analytics/search:** connect ANA-004 to indexed tenant-authorized queries and ANA-003 to durable export jobs/artifacts and access-controlled delivery.
8. **Academic calendar:** finish automatic downstream dependency adapters, cancellation compensation and replica-set race/rollback acceptance.

## 6. Repository and governance

- Primary: https://github.com/developulms/ulms
- Companion: https://github.com/helloinnovators4/ulms
- Preserve unique work in both repositories and reconcile by commit/path/test evidence, not by blind mirroring.
- The current canonical module catalogue and frontend traceability matrix are the source for primary programme accounting.
- Main-branch protection and Dependency Graph configuration remain owner-level governance work; verify actual settings in both repositories before claiming enforcement.
- No production deployment is claimed by this audit.

## 7. Research sources and implementation caveat

The standards and official documentation above are architecture and compliance inputs. They do not prove ULMS conformance, certification, legal compliance or production deployment. Each adoption must have an explicit ULMS module owner, versioned contract, implementation, test evidence and acceptance record.

---
Audit prepared 2026-12-23 from current primary mainline and official standards/documentation references.


## PPL-003 implementation evidence and acceptance boundary — 23 December 2026

Current mainline includes a pure policy foundation for effective-dated academic responsibilities in `services/api/src/people/responsibility-assignments.mjs`, its declaration file and `services/api/test/responsibility-assignments.test.mjs`. The policy validates immutable responsibility assignments, inclusive date ranges, open-ended intervals, stable responsibility keys and deterministic overlap detection.

PPL-003 remains partial and unaccepted. Outstanding work includes trusted tenant binding, staff and organizational-unit reference validation, versioned MongoDB persistence, concurrent overlap protection, authenticated RBAC/ABAC APIs, independent approvals, audit/outbox integration, Faculty workspace integration, and replica-set/browser acceptance. Historical PR #715 contains the same policy files already on mainline and must not be cherry-picked or reintroduced as duplicate code.


## Standards research refresh — 23 December 2026

This addendum records a fresh check of official standards sources. These standards are design and interoperability inputs; ULMS must not claim conformance or certification until the relevant implementation and formal conformance evidence exist.

### Higher-education and learning interoperability

- **1EdTech Edu-API:** use as the higher-education administrative data exchange reference for organizations, courses, enrollments and outcomes across SIS, LMS and campus applications. Official portal: https://standards.1edtech.org/ and https://www.1edtech.org/specifications
- **LTI 1.3 / LTI Advantage:** use the OAuth 2.0/JWT security model and plan for Assignment and Grade Services (AGS), Names and Role Provisioning Services (NRPS), and Deep Linking. Official specification overview: https://www.1edtech.org/standards/lti
- **QTI:** use for portable assessment items, tests and results; include accessible assessment content in the exchange design. Official portal: https://standards.1edtech.org/
- **CASE:** use for machine-readable competency and academic-standard frameworks, stable identifiers and curriculum/assessment alignment. Official portal: https://www.1edtech.org/standards/details
- **Caliper Analytics:** use a standard event vocabulary for learning activity instrumentation and cross-platform analytics, while keeping ULMS tenant authorization and data minimization rules authoritative. Official portal: https://www.1edtech.org/standards/details
- **Open Badges 3.0 and Comprehensive Learner Record 2.0:** update the credential roadmap to support verifiable achievement assertions, learner-controlled portable records and alignment with W3C Verifiable Credentials. Official references: https://www.1edtech.org/standards/open-badges and https://standards.1edtech.org/clr/

### Accessibility and regulatory engineering

- **WCAG 2.2:** retain as the product accessibility target for all responsive web and PWA workflows, including focus visibility, target size, accessible authentication and keyboard operation. W3C Recommendation: https://www.w3.org/TR/WCAG22/
- **ISO/IEC 40500:2025 and EN 301 549:2026:** include these references in the accessibility procurement and assurance crosswalk; verify the exact applicable edition and jurisdictional adoption before writing contractual claims. W3C WAI overview: https://www.w3.org/WAI/standards-guidelines/wcag/

### Architecture consequences for ULMS

1. Add versioned adapters and contract tests rather than coupling domain services directly to vendor-specific payloads.
2. Keep Edu-API and LTI integration identities separate from end-user sessions; validate issuer, audience, nonce, deployment and tenant binding on every trust boundary.
3. Preserve authoritative ULMS identifiers and map external identifiers explicitly; never infer tenant membership from an external roster payload alone.
4. Treat Caliper events as governed telemetry: minimize personal data, apply tenant/retention policies and avoid using analytics events as a replacement for transactional audit records.
5. Design credential issuance and learner records around verifiable claims, revocation/status checks, issuer trust and learner-controlled disclosure.
6. Include WCAG 2.2 checks in component, browser and release acceptance—not only in design documentation.
7. Maintain standards-version metadata and adapter conformance evidence per integration. Standards listing or a successful smoke test is not formal certification.

### Fresh official references checked

- 1EdTech Standards Portal: https://standards.1edtech.org/
- 1EdTech LTI: https://www.1edtech.org/standards/lti
- 1EdTech CLR: https://standards.1edtech.org/clr/
- 1EdTech Open Badges: https://www.1edtech.org/standards/open-badges
- W3C WCAG 2.2: https://www.w3.org/TR/WCAG22/
- W3C WAI WCAG overview: https://www.w3.org/WAI/standards-guidelines/wcag/


### Data platform and observability research refresh

- **MongoDB transactions:** use multi-document ACID transactions only where the domain invariant spans documents/collections; keep single-document atomic operations and data modelling as the default where possible. Replica-set and sharded-cluster transaction semantics, read/write concerns and retry behaviour must be included in integration acceptance. Official manual: https://www.mongodb.com/docs/manual/core/transactions/
- **MongoDB change streams:** use change streams on replica-set deployments for durable downstream reaction to committed database changes, with resume-token handling, idempotent consumers, tenant-aware filtering and operational monitoring. They are not a substitute for transactional outbox records when the application needs an explicit domain-event contract. Official manual: https://www.mongodb.com/docs/manual/changestreams/
- **OpenTelemetry:** instrument traces, metrics and logs with shared context propagation; use the Collector to process/export signals to the selected observability backend. The Collector is not itself the storage or dashboard backend. Official references: https://opentelemetry.io/docs/concepts/signals/ and https://opentelemetry.io/docs/what-is-opentelemetry/

### Additional official references checked

- MongoDB Transactions: https://www.mongodb.com/docs/manual/core/transactions/
- MongoDB Change Streams: https://www.mongodb.com/docs/manual/changestreams/
- OpenTelemetry Signals: https://opentelemetry.io/docs/concepts/signals/
- OpenTelemetry overview: https://opentelemetry.io/docs/what-is-opentelemetry/


## Global standards and regulatory research refresh — 2026-12-23

This refresh uses current official standards-owner and regulator sources. It records design inputs and implementation obligations; it does not claim ULMS certification or legal compliance.

### Learning interoperability and digital credentials
- **Edu-API**: use the higher-education enterprise exchange model for organizations, courses, enrollments and outcomes. Keep it distinct from OneRoster, which is positioned for K–12 roster/gradebook exchange.
- **LTI 1.3 / LTI Advantage**: plan secure tool launch, Assignment and Grade Services, Names and Role Provisioning, and Deep Linking. Apply OAuth 2.0/JWT security, issuer/audience validation, nonce/state, key rotation and tenant-specific tool registrations.
- **QTI, CASE and Common Cartridge**: build versioned import/export adapters, validation reports and immutable source provenance rather than one-off format conversions.
- **Caliper**: map learning events to a governed event vocabulary and consent-aware analytics pipeline.
- **CLR 2.0 and Open Badges 3.0**: model portable learner records and verifiable achievement credentials; retain issuer, criteria, evidence, subject binding, status/revocation and verification metadata.

Official references:
- 1EdTech standards catalogue: https://standards.1edtech.org/
- LTI: https://www.1edtech.org/standards/lti
- Open Badges: https://www.1edtech.org/standards/open-badges
- CLR 2.0: https://standards.1edtech.org/clr/

### International mobility
- Erasmus Without Paper is a system-to-system network; institutions retain their existing mobility systems and exchange approvals and records through APIs.
- Model the lifecycle explicitly: inter-institutional agreement, nomination, tripartite learning agreement, changes, arrival/departure confirmations and transcript of records.
- Use durable idempotent exchange, partner identity verification, signed approvals, version history, retry/dead-letter handling and reconciliation.

Official reference: https://erasmus-plus.ec.europa.eu/european-student-card-initiative/ewp/how-it-works

### Privacy, identity, accessibility and AI governance
- Québec Law 25 / section 17: before communicating personal information outside Québec or entrusting an outside-Québec provider with processing/storage, perform a privacy impact assessment; evaluate sensitivity, purpose, safeguards and foreign legal framework; ensure adequate protection and a written agreement reflecting mitigations.
- GDPR: keep lawful basis, purpose limitation, minimization, retention, rights handling, processor contracts, transfer controls and security evidence as first-class data-governance workflows.
- FERPA and PIPEDA must be treated as jurisdictional policy overlays, not as one universal consent flag.
- WCAG 2.2 is the recommended accessibility baseline; test keyboard access, focus visibility, target size, authentication accessibility, error identification and assistive technology across every role workspace.
- **EU AI Act date correction**: current European Commission guidance following the AI Omnibus states that Annex III high-risk use-case rules, including relevant education use cases, apply from **2 December 2027**; Annex I product-embedded high-risk rules apply from **2 August 2028**. Earlier draft/transition summaries that state a different Annex III date are superseded. ULMS should maintain an AI-system inventory, purpose and risk classification, human oversight, logging, data governance, transparency, monitoring and appeal paths where applicable.

Official references:
- Québec statutory text (section 17): https://www.publicationsduquebec.gouv.qc.ca/fileadmin/Fichiers_client/lois_et_reglements/RecueilsAnnuels/fr/rla_en_2021.pdf
- GDPR: https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/
- WCAG 2.2: https://www.w3.org/TR/wcag/
- European Commission AI Act timeline: https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai
- European Commission AI Act FAQ: https://digital-strategy.ec.europa.eu/en/faqs/navigating-ai-act

### Finance, data architecture and observability
- ISO 20022: implement against the current approved message catalogue and message usage guides; version each payment adapter and preserve original message references for reconciliation.
- MongoDB: replica sets support multi-document transactions; change streams are available on replica sets and sharded clusters and notify on majority-committed changes. Use the transactional outbox as the business-event source of truth; change streams are a delivery/notification mechanism, not a replacement for outbox durability or idempotent consumers.
- OpenTelemetry: standardize traces, metrics and logs with correlated context across web, API, workers, integrations and infrastructure; dashboards and alert backends remain separate products.

Official references:
- ISO 20022 message catalogue: https://www.iso20022.org/catalogue-messages
- MongoDB transactions: https://www.mongodb.com/docs/manual/core/transactions/
- MongoDB change streams: https://www.mongodb.com/docs/manual/changestreams/
- OpenTelemetry signals: https://opentelemetry.io/docs/concepts/signals/

### ULMS implementation implications
1. Create a standards-version register and per-adapter conformance test suites; never imply certification merely because a format is supported.
2. Add tenant-scoped partner registrations, key rotation, webhook signature verification, idempotency keys, replay protection and event delivery monitoring to INT/DEV.
3. Extend records and privacy controls with classification, lawful-purpose metadata, retention schedules, legal holds, export/erasure workflows and cross-border transfer assessments.
4. Make accessibility a release gate for every workspace and shared component, not a one-time audit.
5. Add AI governance controls to MAC and expose operational inventory/risk status in MAD.
6. Preserve MongoDB transaction/outbox atomicity and use OpenTelemetry trace context across asynchronous event boundaries.
7. Revisit finance message versions and reconciliation mappings whenever the ISO 20022 catalogue changes.

Research is not a substitute for jurisdiction-specific legal review, payment-provider certification, 1EdTech conformance testing or production acceptance.


## Official-source currency check — 23 December 2026

This dated source check supplements the existing research crosswalk. It does not certify product conformance or replace deployment-specific legal review.

### Standards and technical baselines

- **1EdTech:** use Edu-API for higher-education enterprise data exchange; LTI 1.3 / LTI Advantage for secure tool launch and grade services; QTI 3.0 for assessment interchange; CASE for competencies and academic standards; Caliper for learning analytics; CLR and Open Badges for portable learner achievements; and Common Cartridge where content packaging is required. Confirm release and certification requirements before claiming conformance.
- **OpenAPI:** the official specification catalogue lists OpenAPI 3.2.1, dated 10 September 2026, as the latest version. Version API contracts, lint them, generate clients/SDKs and run provider/consumer contract tests. Validate NestJS/Fastify and generator compatibility before upgrades.
- **Accessibility:** WCAG 2.2 is a W3C Recommendation. Use it as the frontend acceptance target, combining automated checks with manual keyboard, focus, screen-reader, zoom/reflow and authentication-flow testing.
- **Security:** OWASP ASVS 5.0.0 is the stable release published 30 May 2025. Map requirements to application controls and test evidence. NIST CSF 2.0 remains the organization-level cybersecurity risk-management framework.
- **Educational quality:** ISO 21001:2025, second edition published July 2025, is an educational-organization management-system reference, not a software certification.
- **Observability:** OpenTelemetry semantic conventions are versioned and evolving; the official page reports 1.46.0. Pin the semantic-convention version used by instrumentation and dashboards.
- **MongoDB:** multi-document transactions require a replica set or supported sharded deployment; standalone MongoDB is not a valid transaction-acceptance environment. Design to minimize transaction scope and test commit, abort, retry, failover and idempotent event delivery.

### EU AI Act — corrected enacted timeline

Regulation (EU) 2026/1744 (Digital Omnibus on AI) entered into force on 27 July 2026. The European Commission's current timeline states that Annex III high-risk use cases, including applicable education use cases, are scheduled to apply from 2 December 2027; Annex I high-risk systems embedded in regulated products are scheduled for 2 August 2028. The transition for certain pre-existing synthetic-content systems under Article 50(2) reaches 2 December 2026. These are distinct obligations and dates; classify each ULMS AI feature by intended purpose, provider/deployer role and applicable provisions.

### Québec Law 25 — primary legislative text

Section 17 of Québec's Act respecting the protection of personal information in the private sector requires a privacy impact assessment before communicating personal information outside Québec, including when entrusting an outside-Québec person or body to collect, use, communicate or keep the information. The assessment must consider sensitivity, purpose, safeguards (including contractual measures) and the destination jurisdiction's legal framework. Communication is conditional on adequate protection and a written agreement reflecting the assessment and risk mitigations. Apply the public-sector counterpart where the institution and processing fall under that statute. Do not reduce this to a generic data-residency toggle.

### Primary references checked

- 1EdTech standards portal: https://standards.1edtech.org/
- Edu-API: https://www.1edtech.org/standards/edu-api
- LTI: https://www.1edtech.org/standards/lti
- QTI: https://www.1edtech.org/standards/qti/index
- OpenAPI 3.2.1: https://spec.openapis.org/oas/v3.2
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- OWASP ASVS: https://asvs.owasp.org/
- NIST CSF 2.0: https://csrc.nist.gov/pubs/cswp/29/the-nist-cybersecurity-framework-csf-20/final
- ISO 21001:2025: https://www.iso.org/standard/21001
- OpenTelemetry semantic conventions: https://opentelemetry.io/docs/specs/semconv/
- MongoDB transaction production considerations: https://www.mongodb.com/docs/manual/core/transactions-production-consideration/
- European Commission AI Act timeline: https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai
- Regulation (EU) 2026/1744: https://eur-lex.europa.eu/eli/reg/2026/1744/oj/eng
- Québec Act respecting the protection of personal information in the private sector, section 17: https://www.legisquebec.gouv.qc.ca/en/pdf/cs/P-39.1.pdf

### ULMS implementation and acceptance crosswalk

1. **Academic interoperability:** publish Edu-API-aligned resource mappings for organizations, courses, enrollments and outcomes; validate tenant and identity mapping and import/export round trips.
2. **Learning interoperability:** implement LTI 1.3 launch validation, key rotation, nonce/state replay protection, role/context mapping and scoped grade services; add QTI import/export validation and CASE competency mappings.
3. **Credential portability:** model issuer, subject, achievement, evidence, validity, revocation and verification for Open Badges / CLR; protect learner consent and disclosure.
4. **API governance:** pin OpenAPI contract versions; require breaking-change review, schema lint, generated-client builds, backward-compatibility tests and tenant-aware authorization tests.
5. **Accessibility:** add WCAG 2.2 acceptance to every module workspace, not only the global shell; include manual assistive-technology checks and accessible authentication.
6. **Security and privacy:** map ASVS controls to code/test evidence; maintain CSF 2.0 governance, risk ownership and incident response; make Québec PIA/transfer agreement workflows configurable by jurisdiction and institution type.
7. **AI governance:** inventory AI-enabled workflows, classify intended purpose and risk, preserve model/version and decision provenance, and provide human review, override and contestability for consequential decisions.
8. **Data integrity and operations:** require replica-set integration tests, transaction abort/commit and retry tests, outbox/inbox deduplication, backup/restore drills, failover exercises and OpenTelemetry trace/metric/log correlation.
9. **Educational quality:** map institutional policy, learner/stakeholder needs, outcome measurement, corrective action and continual improvement to ISO 21001:2025 concepts where adopted.

Every standards-to-delivery row must record publisher, canonical URL, version/date, maturity, applicability assumptions, affected module IDs, implementation owner, acceptance tests/evidence and next review date. Standards and legislation must not be described as implemented merely because a link or policy document exists.


## 3.20 Global open-source reference architecture scan — 23 December 2026

This scan compares mature open-source projects by bounded domain capability. ULMS should reuse proven standards, patterns and compatible components where they fit; it should not transplant another product's entire architecture or weaken the established React/TypeScript, NestJS/Fastify and MongoDB-native direction.

### Learning and academic delivery

- **Open edX:** its current architecture describes a modular monolith supported by independently deployed applications and React micro-frontends. Its LMS and Studio separate course delivery from authoring. Apply the lessons to LRN course authoring/delivery boundaries, independent assessment and discussion workspaces, stable APIs and shared frontend platform primitives. Do not import its Python/Django runtime into ULMS merely to copy a feature.
- **Moodle:** its architecture uses a core surrounded by plugin types with consistent installation, upgrade, permission and configuration APIs. Apply the extension-governance lesson to ULMS's developer ecosystem: versioned extension contracts, capability scopes, compatibility declarations, migrations, review and lifecycle controls. Avoid uncontrolled direct edits to core modules.
- **Sakai:** a university-oriented open-source platform emphasizes course design, assessment feedback, messaging/discussions, campus integrations and LTI. Use it as a reference for faculty collaboration and teaching workflows, not as a replacement for ULMS's broader institutional scope.

### Library, research and records

- **Koha:** a full integrated library system covers acquisitions, circulation, cataloguing, serials, authorities, reporting and offline circulation. Its documented interoperability protocols include MARC 21, UNIMARC, Z39.50, SRU/SW and SIP2/NCIP. Apply these to LIB cataloguing, holdings, lending, acquisitions and inter-library integrations; do not invent proprietary formats where established library protocols fit.
- **DSpace:** an institutional repository provides durable digital-resource access, preservation and interfaces including REST, OAI-PMH and SWORD. Apply this to institutional repositories, research outputs, digital records, metadata harvesting, preservation policies and durable export. Distinguish an institutional repository from operational records management and library circulation.

### Identity, authorization and workflow reliability

- **Keycloak:** reference for standards-based SSO, identity brokering, federation and fine-grained authorization. Its authorization services document RBAC, ABAC, user-, context-, rule- and time-based policies. Apply the interoperability lessons to OIDC/SAML provider adapters and policy boundaries; keep ULMS tenant membership, academic resource ownership and privileged governance authoritative in ULMS.
- **Open Policy Agent (OPA):** a general-purpose policy-as-code engine separates policy decisions from enforcement points. Evaluate for shared policy distribution and testable cross-service policy bundles only if it complements the existing authorization provider; avoid a second competing source of truth.
- **Temporal:** durable execution preserves workflow progress across process/network failures and retries activities. Evaluate against ULMS's existing outbox and background-job design for long-running tenant provisioning, payment settlement, admissions and records workflows. Do not introduce a second orchestration runtime unless operational ownership, idempotency, visibility and failure semantics justify it.

### Search, analytics and operational insight

- **OpenSearch:** distributed full-text, vector and analytics engine with dashboards, security and observability integrations. Evaluate for tenant-filtered search, research/records discovery and selected observability use cases. Enforce tenant and record-level authorization before indexing and at query time; support deletion/retention propagation and prevent cross-tenant embedding leakage.
- **Apache Superset:** open-source BI with SQL exploration, semantic metrics, charts, dashboards, API and security roles. Evaluate as an optional analyst-facing surface over governed reporting marts or warehouse views, not as a direct unrestricted connection to operational MongoDB collections. MAD remains the operational platform dashboard; institutional analytics remains separately permissioned.

### Primary references checked

- Open edX architecture: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html
- Open edX platform overview: https://docs.openedx.org/en/latest/developers/concepts/platform_overview.html
- Moodle architecture: https://docs.moodle.org/dev/Moodle_architecture
- Sakai: https://www.sakailms.org/
- Koha capabilities and library protocols: https://koha-community.org/about/
- DSpace repository and interoperability: https://dspace.org/ and https://github.com/DSpace/DSpace
- Keycloak IAM: https://www.keycloak.org/
- Keycloak authorization services: https://www.keycloak.org/docs/latest/authorization_services/
- Open Policy Agent: https://www.openpolicyagent.org/docs
- Temporal durable execution: https://docs.temporal.io/durable-execution
- OpenSearch: https://docs.opensearch.org/latest/about/
- Apache Superset: https://superset.apache.org/docs/

### ULMS decisions from this scan

1. Keep the core platform and domain boundaries ULMS-native; use adapter/extension boundaries for external tools.
2. Create an extension certification checklist: declared capabilities, permissions, tenant-safety, event/API versioning, migration/rollback, audit, rate limits, compatibility and security review.
3. Add library interoperability requirements for MARC 21/UNIMARC and Z39.50/SRU/SIP2/NCIP where required by institutional workflows.
4. Add repository interoperability requirements for OAI-PMH/SWORD and durable metadata/bitstream preservation where research repository scope applies.
5. Keep OIDC/SAML identity-provider adapters separate from ULMS tenant membership and institutional authorization.
6. Compare OPA/Temporal with current policy and job infrastructure before adopting; document duplication and operational cost.
7. Separate operational MAD metrics from institution-level BI and learning analytics. Use governed, tenant-aware data products for analytics tools.
8. Treat search indexes and vector stores as derived sensitive data stores with authorization, retention, deletion, audit and tenant-isolation acceptance.
9. Record source project license, dependency health, release cadence, security policy and maintenance status before any code reuse. Prefer architectural learning over copying code unless license and compatibility review pass.

### Comparative platform architecture research — official documentation refresh, 2026-12-23

This refresh compares extension and service-boundary patterns from Moodle, Open edX and Sakai. These are references, not replacements for ULMS's approved React/TypeScript + NestJS/Fastify + MongoDB architecture.

- **Moodle:** its official architecture describes a core surrounded by typed plugins with consistent installation, upgrade, permission and configuration behavior. Its External Services framework supports external systems and Moodle's own AJAX/mobile clients. ULMS should keep extensions behind versioned domain contracts and make OpenAPI APIs the supported surface for web, PWA, mobile and partner clients. References: https://docs.moodle.org/dev/Moodle_architecture and https://docs.moodle.org/dev/Web_services
- **Open edX:** current documentation describes a central LMS/Studio platform supplemented by independently deployed applications and React micro-frontends, with stable documented APIs where possible. ULMS should use bounded domains and extract services/workers only when ownership, scale, security or release needs justify it—not make every screen a microservice. References: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html and https://docs.openedx.org/en/latest/developers/concepts/platform_overview.html
- **Sakai:** current developer guidance emphasizes shared kernel services for user management, authorization, content, session and scheduling; business rules belong in services; request-specific state must not leak through singleton fields or ThreadLocal. ULMS should use shared platform services and explicit immutable tenant/actor/request context across HTTP, workers and events. References: https://github.com/sakaiproject/sakai/blob/master/AGENTS.md and https://github.com/sakaiproject/sakai
- **1EdTech:** the standards portal identifies Edu-API for higher-education academic enterprise data; LTI for secure tool launch; QTI for assessment portability; CASE for competencies; Caliper for learning analytics events; CLR/Open Badges for credentials; Common Cartridge for content packaging; and OneRoster mainly for K–12 roster/gradebook interchange. ULMS should prioritize Edu-API for university SIS/LMS/campus integration, LTI 1.3/Advantage for external tools, QTI for assessments, CASE for competency alignment, Caliper for analytics and CLR/Open Badges for learner records. Do not substitute OneRoster for higher-ed Edu-API. References: https://standards.1edtech.org/ , https://www.1edtech.org/standards/lti , https://www.1edtech.org/standards/qti and https://www.1edtech.org/workstream/analytics

#### Cross-platform architecture decisions

1. Preserve ULMS's approved technology choices; import proven boundaries and patterns, not upstream stacks or framework dependencies.
2. Keep shared platform services for identity, tenant context, authorization, audit, events, content, scheduling, secrets and observability.
3. Make every module's API contract, authorization, audit behavior, event contract, lifecycle and UI state explicit and testable.
4. Build plugin/provider adapters through versioned capability contracts and conformance suites; do not allow arbitrary modules to bypass platform governance.
5. Select interoperability standards by institutional context and data exchange; require conformance tests and versioned mappings.
6. A catalogue item, route, policy, API endpoint or isolated test is a partial increment until the complete tenant-safe user and operational lifecycle passes acceptance.
