# ULMS global ecosystem standards and architecture crosswalk

**Research date:** 22 December 2026  
**Scope:** 91-module ULMS programme, 16 product workstreams, platform foundations, MAC/MAD, integrations, data governance, security, operations and user-facing workspaces.  
**Use:** Architecture and implementation guidance. This is not a declaration of conformance, certification, legal compliance or production readiness.

## Executive research findings

ULMS should remain a coherent university platform with a canonical internal domain model and explicit, versioned adapters at its boundaries. External standards should improve interoperability without becoming hidden assumptions in core business logic. Each adapter needs version pinning, schema validation, mapping tests, idempotency, audit, privacy controls and a deprecation path.

The most relevant ecosystem patterns are:

1. **Higher-education interoperability:** 1EdTech Edu-API for enterprise academic administration; LTI 1.3 Advantage for external learning tools; QTI 3 for assessment exchange; CASE 1.1 for competencies/outcomes; Common Cartridge for course/resource packaging; Caliper for learning-activity events; Open Badges and Comprehensive Learner Record for achievement portability.
2. **European mobility and credentials:** Erasmus Without Paper and European Student Identifier for mobility workflows; European Learning Model and Europass European Digital Credentials for learning opportunities, qualifications and verifiable credentials; EUDI Wallet Architecture and Reference Framework for future wallet-based identity and attribute exchange.
3. **Identity and API security:** OpenID Connect for interoperable authentication; OAuth 2.0 Security BCP (RFC 9700) for secure authorization flows; phishing-resistant authentication context and WebAuthn/FIDO authenticators for privileged access; scoped, expiring, revocable API credentials with server-owned scope registries and atomic quotas.
4. **Privacy, regulation and accessibility:** GDPR purpose limitation, minimisation, storage limitation and privacy by design; current EU AI Act requirements and the revised timeline for high-risk use cases; WCAG 2.2 as the accessibility baseline.
5. **Financial operations:** PCI DSS controls where cardholder-data environments are stored, processed, transmitted or security-impacting; ISO 20022 structured financial messages; SEPA Credit Transfer and Instant Credit Transfer scheme rules for euro payment integrations.
6. **Library interoperability:** MARC 21 for bibliographic/holdings exchange, BIBFRAME for linked bibliographic relationships and NCIP for circulation/resource-sharing workflows.
7. **Platform architecture:** Open edX's documented APIs, independently deployed applications and micro-frontends, alongside Moodle's plugin-oriented extension model, reinforce stable extension points and domain-owned interfaces instead of core forks.
8. **Data and operations:** MongoDB replica sets for production redundancy and multi-document transactions, schema validation for persistence contracts, change streams for durable event consumers, and OpenTelemetry for vendor-neutral traces, metrics and logs.

## Standards and architecture crosswalk

| ULMS domain | Global reference | ULMS application and design consequence |
|---|---|---|
| Academic administration and SIS exchange | 1EdTech Edu-API | Build a versioned adapter for institution, person, organization, course, section, enrolment and academic record exchange. Keep tenant IDs and ULMS resource IDs canonical internally; map external identifiers at adapter boundaries. |
| Learning tool integration | LTI 1.3 / LTI Advantage | Use secure OIDC/OAuth-based launches, signed context, role and membership claims, explicit tool registrations, least-privilege scopes and controlled grade return. Treat each tool as an untrusted integration boundary. |
| Assessment authoring and delivery | QTI 3 | Support portable assessment item/test packages, response processing, accommodations and result reporting through validated import/export profiles. Do not treat arbitrary HTML as a QTI assessment. |
| Curriculum, competencies and outcomes | CASE 1.1 | Assign stable framework/item identifiers and versioned relationships. Align courses, content, assignments and results to competency identifiers without hard-coding one institution's taxonomy. |
| Course and learning-resource portability | Common Cartridge / Thin Common Cartridge | Support manifest validation, package scanning, resource dependency checks, content provenance and safe import/export. Preserve LTI links and CASE references where present. |
| Learning analytics | Caliper Analytics | Emit privacy-reviewed, semantically consistent learning events from activities, reading, assessment, grading and tool launches. Separate activity telemetry from official grades and academic records. |
| Badges, achievements and learner records | Open Badges 3.0 / CLR | Provide issuer, recipient, achievement criteria, evidence, verification and learner-controlled sharing. Keep award issuance distinct from grade publication and degree conferral. |
| Digital credentials and European qualification data | W3C Verifiable Credentials 2.0 / Europass EDC / European Learning Model | Map diplomas, transcripts, micro-credentials, qualifications and accreditation to verifiable credential profiles. Support issuer/holder/verifier roles, signatures/seals, status and verification without making a credential the only authoritative record. |
| European student mobility | Erasmus Without Paper / European Student Identifier | Build an EWP adapter for mobility agreements, nominations, learning agreements and transcript exchange. Store ESI as a scoped external identifier linked to the local student identity; do not use it as the ULMS tenant or student primary key. |
| Digital identity and wallet integration | OpenID Connect / EUDI Wallet ARF | Design provider adapters for OIDC discovery, issuer trust, attribute provenance, consent and selective disclosure. Keep identity proofing, authentication, authorization and institutional enrolment as separate concerns. |
| Authentication and privileged access | OAuth 2.0 Security BCP (RFC 9700), OIDC EAP, WebAuthn/FIDO2 | Require phishing-resistant MFA for high-impact platform operations, bind step-up context to the requested action, verify issuer/audience/nonce and token freshness, and prevent bearer-token leakage. |
| Developer APIs | OpenAPI, OAuth 2.0 Security BCP, DEV-001/DEV-002 | Register route scopes centrally; bind credentials to tenant/platform, environment, scope, expiry and quotas; hash high-entropy secrets; use atomic quota reservation and revocation propagation before production gateway enforcement. |
| Finance and payment orchestration | PCI DSS, ISO 20022, SEPA SCT/SCT Inst | Prefer hosted/tokenized payment capture; avoid storing cardholder data; isolate provider adapters; use idempotent payment intents, settlement/reconciliation, refunds, chargebacks and immutable financial audit. Support ISO 20022/SEPA message mapping where relevant to bank transfers. |
| Library catalogue and circulation | MARC 21, BIBFRAME, NCIP | Preserve MARC import/export, map bibliographic works/instances/agents to a normalized internal model, and expose circulation/resource-sharing adapters. Keep holdings, licences, loans, fines and patron identity separately governed. |
| Accessibility and inclusive design | WCAG 2.2 | Apply accessible names, keyboard navigation, focus visibility, target sizes, contrast, captions, error identification and responsive reflow across all cards, tabs, dialogs, tables and workflows. Combine automated scans with manual keyboard and assistive-technology testing. |
| Privacy and responsible AI | GDPR; EU AI Act | Record purpose and lawful basis, minimise collected fields, define retention and access, support data-subject workflows, and perform DPIA/risk review where required. Classify AI features before deployment; education-related high-risk use cases require governance, human oversight and evidence. |
| Observability and reliability | OpenTelemetry; MongoDB change streams and transactions | Instrument traces, metrics and logs with correlation IDs and privacy-safe attributes. Use replica-set transactions for atomic business workflows and outbox/inbox delivery; use change streams only with durable resume/checkpoint and idempotent consumers. |
| Extensible LMS architecture | Open edX architecture / Moodle plugin architecture | Keep domain modules independently evolvable through stable APIs, provider adapters and documented extension contracts. Avoid direct forks or UI coupling to external LMS internals. |
| Offline and device workflows | Service Workers, IndexedDB, Background Sync patterns | Use an explicit offline capability matrix, encrypted/local least-privilege data, durable operation queues, idempotency keys, conflict resolution and visible sync state. Offline writes must not bypass server authorization or academic-record approval. |

## Whole-ecosystem implementation priorities

### 1. Platform, tenancy and identity

- Preserve immutable tenant context from ingress through guards, domain services, repositories, events, jobs and integration callbacks.
- Bind every external identifier to tenant, issuer/provider and identifier namespace; never assume identifiers are globally unique.
- Require explicit privileged platform scope, recent phishing-resistant MFA, maker-checker approval and immutable audit for high-impact MAC actions.
- Keep secrets in a managed secret store; never put credential values, access tokens or payment data in logs or analytics.

### 2. Academic and learning workflows

- Keep course, course offering, enrolment, learning activity, assessment, grade, result, transcript and credential as separate versioned concepts.
- Support LTI/QTI/CASE/Caliper through adapters with schema validation and conformance fixtures.
- Separate provisional grades, moderation/approval, publication and transcript issuance. An LMS gradebook is not automatically an official transcript.
- Preserve accessibility and accommodation metadata through assessment import/export and activity delivery.

### 3. Finance and payment workflows

- Keep invoices, charges, payments, allocations, refunds, reversals, settlements and reconciliation as separate ledger events.
- Use idempotency and provider reference uniqueness to prevent duplicate payment capture or refund.
- Keep cardholder data outside ULMS wherever possible; document PCI DSS scope with the chosen payment architecture and assessor.
- Use explicit currency, rounding, tax, fee and payment-state rules; reconcile provider settlement against the ULMS ledger.

### 4. Library and research services

- Normalize bibliographic works, editions/instances, holdings, licences, patrons and circulation transactions.
- Preserve original MARC payload and transformation provenance when importing.
- Do not infer access rights from catalogue presence; enforce licence, campus, role, time and resource entitlements.
- Keep circulation/fines policy distinct from charge posting and financial settlement.

### 5. MAC, MAD and operations

- MAC remains the privileged control plane: tenant provisioning, policy, environment, integration and platform configuration.
- MAD remains the operational visibility plane: service health, tenant activity, performance, resources, finance and alerts.
- Keep health snapshots, telemetry-derived SLOs and alert state distinct. A successful health endpoint is not fleet-wide health or historical uptime.
- Adopt OpenTelemetry instrumentation with trace/metric/log correlation, retention, access control, sampling and data minimisation.
- Alert on actionable symptoms and service objectives; define owner, severity, deduplication, escalation, acknowledgement and recovery.

### 6. Developer and integration ecosystem

- Publish versioned OpenAPI contracts and stable SDKs; maintain provider adapters and webhooks with signature verification, replay protection and idempotent processing.
- Treat external callbacks as untrusted input. Validate signatures, timestamps, tenant mapping, event versions and replay keys.
- Use current registered API scopes rather than arbitrary caller-provided strings; enforce quotas atomically before route execution.
- Document extension points, compatibility policy, rate limits, sandbox/test credentials and migration windows.

### 7. Data, privacy and AI governance

- Use MongoDB replica-set deployment for production multi-document transactions; set explicit read/write concerns and retry policy.
- Enforce schema validation, tenant-aware indexes, bounded queries, versioned migrations and retention policies.
- Use transactional outbox/inbox for cross-domain event delivery; never claim an event is delivered merely because it was written to a log.
- Treat learning analytics as purpose-limited processing; minimise event attributes and apply retention/aggregation.
- Before enabling AI in admissions, assessment, learner monitoring, progression or resource allocation, classify the use case under the current AI Act and implement risk management, human oversight, logging, data governance and appeal/review paths as applicable.

## Key implementation gaps to close

1. Standards adapters and contract test suites are not yet evidence of certification. Establish a conformance plan per selected profile.
2. OPS-002/OPS-003 need production telemetry collection, alert lifecycle and retention before MAD can claim fleet-wide observability.
3. DEV-002 still needs a durable registry, IAM-005 grant/approval, atomic quotas, gateway enforcement, secret delivery/rotation, audit/outbox and developer portal.
4. Finance needs provider-level settlement/reconciliation and a documented PCI scope decision; payment policy helpers alone are not payment processing.
5. Library needs catalogue ingestion/export, licensing/entitlement, circulation and resource-sharing adapters beyond policy slices.
6. EWP/ESI, EUDI Wallet, ELM and EDC integrations require issuer/holder/verifier trust, provenance, consent and revocation/status handling.
7. PWA/offline workflows require replay-safe conflict resolution and server-side authorization on every sync operation.
8. All workstreams require module-specific acceptance evidence, tenant-isolation integration tests, security tests, accessibility tests and operational runbooks before being marked complete.

## Primary research references

### 1EdTech education interoperability
- Edu-API: https://www.1edtech.org/standards/edu-api
- LTI: https://www.1edtech.org/standards/lti
- QTI: https://www.1edtech.org/standards/qti
- CASE: https://www.1edtech.org/standards/case
- Caliper Analytics: https://www.1edtech.org/standards/caliper
- Common Cartridge: https://www.1edtech.org/standards/cc
- Open Badges: https://www.1edtech.org/standards/open-badges
- Comprehensive Learner Record: https://www.1edtech.org/standards/clr

### Identity, credentials and European mobility
- OpenID Connect Core: https://openid.net/specs/openid-connect-core-1_0.html
- OAuth 2.0 Security BCP, RFC 9700: https://www.rfc-editor.org/rfc/rfc9700.html
- OpenID Connect EAP ACR values: https://openid.net/specs/openid-connect-eap-acr-values-1_0-final.html
- W3C Verifiable Credentials Data Model 2.0: https://www.w3.org/TR/vc-data-model/
- EUDI Wallet Toolbox and ARF: https://digital-strategy.ec.europa.eu/en/policies/eudi-wallet-toolbox
- Erasmus Without Paper: https://erasmus-plus.ec.europa.eu/european-student-card-initiative/ewp
- European Student Identifier: https://erasmus-plus.ec.europa.eu/european-student-card-initiative/card/european-student-identifier
- Europass European Digital Credentials: https://europass.europa.eu/en/european-digital-credentials-learning
- European Learning Model: https://europass.europa.eu/en/qdr-european-learning-model

### Privacy, AI, accessibility and operations
- GDPR principles: https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en
- EU AI Act implementation and timeline: https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- OpenTelemetry: https://opentelemetry.io/docs/what-is-opentelemetry/

### Finance, library and data platform
- PCI DSS: https://www.pcisecuritystandards.org/standards/pci-dss/
- ISO 20022: https://www.iso.org/standard/20022-1
- SEPA Instant Credit Transfer: https://www.europeanpaymentscouncil.eu/what-we-do/epc-payment-schemes/sepa-instant-credit-transfer-sct-inst/sepa-instant-credit-transfer
- MARC 21: https://www.loc.gov/marc/bibliographic/bdintro.html
- BIBFRAME: https://www.loc.gov/bibframe/faqs/
- NCIP: https://www.ncip.info/about-ncip.html
- MongoDB replica sets: https://www.mongodb.com/docs/manual/replication/
- MongoDB transaction production considerations: https://www.mongodb.com/docs/manual/core/transactions-production-consideration/
- MongoDB change streams: https://www.mongodb.com/docs/manual/changestreams/
- MongoDB schema validation: https://www.mongodb.com/docs/manual/core/schema-validation/

### LMS architecture comparisons
- Open edX platform architecture: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html
- Moodle architecture and plugins: https://docs.moodle.org/dev/Moodle_architecture



## Regulatory and identity refresh — 22 December 2026

### EU AI Act: operational timeline

The European Commission's current implementation guidance states that the AI Act's main application began on **2 August 2026**. Prohibitions, definitions and AI-literacy provisions applied from **2 February 2025**; governance and general-purpose AI obligations applied from **2 August 2025**. Under the currently published timeline, high-risk systems in Annex III (including relevant education use cases) apply from **2 December 2027**, while high-risk AI embedded in regulated products under Annex I applies from **2 August 2028**. The official timeline should be rechecked before each compliance release because implementation dates and guidance can change.

ULMS design consequences:
- Maintain an inventory of AI-assisted features and their purpose, data inputs, affected users, provider, model/version and deployment context.
- Perform a use-case-specific classification and impact assessment before enabling AI for admissions, learner evaluation, progression, proctoring or other consequential education decisions.
- Provide meaningful human review and contestability for consequential decisions; never let a model silently become the final authority for grades, admission, discipline or progression.
- Record model/provider provenance, version, prompt/configuration, decision support and human override metadata with privacy controls.
- Provide AI literacy, user-facing transparency and appropriate notices; restrict access to sensitive learner data and evaluate vendor/subprocessor roles.
- Treat the AI Act as a governance and product-design input, not a feature checkbox; map controls to each actual use case and applicable obligation.

Official sources:
- AI Act timeline: https://ai-act-service-desk.ec.europa.eu/en/ai-act/timeline/timeline-implementation-eu-ai-act
- European Commission regulatory framework: https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai

### European Digital Identity Wallet

The Commission's EUDI Regulation guidance states that Member States are required to provide EU Digital Identity Wallets by the end of 2026; wallet rollout and certification activity continues through 2027. ULMS should prepare for wallet-based identity and verifiable academic credentials through standards-based adapters, but must distinguish certified wallets from candidate implementations.

Design consequences:
- Keep OIDC authentication, institutional identity proofing and verifiable academic credential presentation as separate trust functions.
- Support selective disclosure and data minimization; do not request or retain more identity attributes than a workflow requires.
- Bind wallet assertions to issuer trust, status/revocation checks, audience, freshness and transaction purpose.
- Make credential issuance and verification auditable, with explicit learner consent and revocation/status handling.
- Map Open Badges 3.0 and CLR 2.0 achievements to W3C Verifiable Credentials without assuming every wallet supports every credential profile.

Official source: https://digital-strategy.ec.europa.eu/en/policies/eudi-regulation

### Standards release discipline

The 1EdTech standards portal currently identifies Edu-API as the higher-education enterprise data exchange, LTI for secure tool launch, QTI for assessment exchange, CASE for competency frameworks, Caliper for learning analytics, Open Badges for verifiable achievements and CLR for portable learner records. Use released specifications and their errata for production; treat proposals and drafts as research only. Open Badges 3.0 has a final release dated 29 June 2026, and QTI 3.0.1 is listed as a final release. Conformance claims require the applicable 1EdTech certification process.

Official sources:
- Standards portal: https://standards.1edtech.org/
- Open Badges 3.0 final specification: https://www.imsglobal.org/spec/ob/v3p0
- QTI 3.0.1 implementation guide: https://www.imsglobal.org/spec/qti/v3p0/impl
- CLR: https://www.1edtech.org/standards/clr

## Evidence and status discipline

A standards reference is an input to design, not proof that ULMS conforms. A policy helper, contract, UI card, mock test or catalogue status is not a production-ready module. Mark a module complete only after its full user workflow, persistence, authorization, tenant isolation, migration, observability, security, accessibility, integration and operational acceptance criteria have been tested and documented.


## Global research refresh — standards, regulation and architecture (22 December 2026)

This section records a fresh check against primary standards bodies and regulators. Standards references guide architecture; they do not prove ULMS conformance or certification.

### Interoperability and academic data

- **1EdTech Edu-API:** the higher-education enterprise data exchange boundary for organizations, courses, enrollments and outcomes across SIS/LMS/campus systems. Use it to define canonical adapter contracts, not to expose internal MongoDB document structures.
- **LTI 1.3 / LTI Advantage:** secure launch and service integration for external learning tools. Keep platform/tool registration, issuer/audience validation, OAuth/OIDC trust, deployment context and per-tool authorization explicit.
- **QTI 3.0 / 3.0.1:** exchange of assessment items, tests, scoring/response-processing and results. Model assessment content separately from delivery sessions, grading policy and academic record publication.
- **CASE:** stable competency/framework identifiers and machine-readable relationships between outcomes, standards, courses and rubrics.
- **Caliper 1.2:** consistent learning activity event vocabulary. Map internal domain events to Caliper through adapters; do not make analytics depend on UI event scraping.
- **Common Cartridge:** portable packaging and exchange of learning content. Preserve source, license, manifest, version and import validation.
- **Open Badges 3.0 and Comprehensive Learner Record:** verifiable and portable learner achievements. Issuance must be bound to authorized institutional evidence, revocation/status, issuer identity and privacy-aware presentation.

The current 1EdTech portal groups Edu-API, LTI, OneRoster, QTI, CASE, Caliper and Common Cartridge by their interoperability role. Open Badges 3.0 is a final specification dated 29 June 2026; QTI 3.0.1 implementation guidance is published as final. Certification claims must follow 1EdTech's applicable membership/conformance process.

### Identity, credentials and security

- **OpenID Connect Core 1.0 (errata set 2):** identity layer over OAuth 2.0. Maintain issuer discovery, strict redirect URI allowlists, nonce/state/PKCE, signature and claim validation, token audience/expiry checks, session revocation and logout.
- **EUDI Wallet / Regulation (EU) 2024/1183:** support future credential presentation and selective disclosure through an adapter boundary. A university should request only attributes required for the stated purpose; do not treat wallet possession as blanket consent.
- **RBAC + ABAC:** use roles for coarse entitlement and trusted subject/resource/environment attributes for context. Re-evaluate authorization at each sensitive operation and when reading indexed/search results.
- **Privileged actions:** require step-up authentication, approvals where appropriate, immutable audit, separation of duties and time-bound grants.

### Privacy, accessibility and AI governance

- **GDPR:** design processing around lawfulness, fairness/transparency, purpose limitation, data minimisation, accuracy, storage limitation, integrity/confidentiality and accountability. Add per-domain retention schedules, data-subject request workflows, export/deletion/legal-hold controls and processor/subprocessor inventories. A generic audit log must not become an unlimited copy of personal data.
- **WCAG 2.2:** the W3C Recommendation applies across desktop, tablet and mobile interfaces. Make keyboard operation, visible/unobscured focus, target size, accessible authentication, error identification, status announcements, contrast and semantic structure part of every workspace's acceptance tests. Target WCAG 2.2 AA; do not claim conformance without audit evidence.
- **EU AI Act:** education AI used to determine admission/access, evaluate learning outcomes, assess education level or monitor prohibited behaviour during tests can fall within high-risk categories. ULMS must classify each AI use case by intended purpose, keep consequential decisions under meaningful human oversight, record provenance and decision evidence, assess data quality/bias, and provide appeal/correction paths. Do not equate an informational assistant with an AI system that makes or materially influences an admission or grading decision.
- **PCI DSS:** applies to entities that store, process or transmit cardholder data or can affect the cardholder-data environment. Prefer hosted/tokenized payment-provider flows so ULMS avoids handling raw card data; explicitly scope the remaining environment and verify provider responsibilities rather than assuming outsourcing removes all obligations.

### Data, eventing and operational architecture

- **MongoDB replica sets and transactions:** use transactions for cross-document invariants such as ledger posting, grade publication, approval/audit/outbox writes and payment state transitions. Treat retry/unknown commit outcomes as first-class; use unique idempotency keys and deterministic command fingerprints.
- **MongoDB Change Streams:** useful for reacting to committed collection/database/deployment changes on replica sets and sharded clusters. They complement, but do not replace, the transactional outbox: outbox events provide an application-owned contract, replay state and delivery lifecycle.
- **OpenTelemetry:** standardize generation, export and collection of traces, metrics and logs. It is not a storage backend or dashboard; ULMS still needs collector deployment, secure export, retention, alert evaluation and MAD visualization.
- **PWA/offline:** use service workers and IndexedDB for explicitly approved offline capabilities; queue signed/identified mutations with tenant/device binding, expiry, idempotency and conflict policies. Sensitive grade, finance and identity changes should remain online-only unless a separately threat-modelled workflow proves safe.
- **API contracts:** publish versioned OpenAPI contracts, stable error semantics, pagination, rate limits, idempotency and webhook signature/replay protection. Keep provider adapters isolated from domain logic.

### Module-to-research mapping

| ULMS workstream | Main research anchors | Concrete design consequence |
|---|---|---|
| PLT / IAM | OIDC, EUDI, GDPR | trusted identity/tenant context, scoped claims, credential adapters, privacy lifecycle |
| ACA / PPL / REC | Edu-API, CASE, EUDI, GDPR | canonical academic entities, portable records, provenance and retention |
| LRN | LTI, QTI, Common Cartridge, Caliper, WCAG | tool interoperability, assessment portability, accessible course workflows |
| FIN / INT | PCI DSS, MongoDB transactions, outbox | tokenized payments, atomic ledger/provider reconciliation, replay-safe events |
| LIB / COM | GDPR, WCAG, Edu-API | controlled circulation/communications, purpose-aware data and accessible interfaces |
| MAC / MAD | OIDC, RBAC/ABAC, MFA, OpenTelemetry | privileged control plane, audited commands, observable operational state |
| DEV | OpenAPI, OIDC/OAuth, LTI, webhooks | stable APIs, scoped credentials, developer lifecycle and adapter contracts |
| OFF | PWA/service workers, IndexedDB, GDPR | device-bound offline scope, local-data minimization, conflict/replay controls |
| OPS | OpenTelemetry, MongoDB replica sets/change streams | fleet telemetry, durable alerting, reliable event and recovery operations |
| ANA | Caliper, GDPR, WCAG | privacy-aware analytics, source authorization, accessible reporting and exports |

### Official primary references

- 1EdTech standards portal: https://standards.1edtech.org/
- 1EdTech specifications and conformance: https://www.1edtech.org/specifications
- Edu-API: https://www.1edtech.org/standards/edu-api
- LTI: https://standards.1edtech.org/lti/
- QTI 3.0 overview: https://www.imsglobal.org/spec/qti/v3p0/oview/
- QTI 3.0.1 implementation guide: https://www.imsglobal.org/spec/qti/v3p0/impl/
- CASE implementation guide: https://standards.1edtech.org/case/guides/standards/v1p1/impl
- Open Badges 3.0: https://www.imsglobal.org/spec/ob/v3p0
- OpenID Connect Core 1.0 errata set 2: https://openid.net/specs/openid-connect-core-1_0.html
- EUDI Regulation: https://digital-strategy.ec.europa.eu/en/policies/eudi-regulation
- EUDI Wallet: https://digital-strategy.ec.europa.eu/en/factpages/european-digital-identity-wallet
- GDPR principles: https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en
- EU AI Act education guidance: https://ai-act-service-desk.ec.europa.eu/en/education-and-vocational-training
- EU AI Act text: https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689
- WCAG 2.2 Recommendation: https://www.w3.org/TR/WCAG22/
- PCI DSS: https://www.pcisecuritystandards.org/standards/PCI-DSS/
- MongoDB transactions and replication: https://www.mongodb.com/docs/manual/replication/
- MongoDB Change Streams: https://www.mongodb.com/docs/manual/changestreams/
- OpenTelemetry overview: https://opentelemetry.io/docs/what-is-opentelemetry/

### Research-to-delivery controls

1. Keep a versioned standards register with specification version, status (final/draft), owner, impacted modules and last review date.
2. Use released specifications for production interfaces; label drafts and candidate specifications explicitly.
3. Add contract tests and conformance fixtures at each external adapter boundary.
4. Maintain a privacy/data inventory and retention schedule per domain.
5. Add accessibility and AI-risk gates to module acceptance, not only to release sign-off.
6. Do not claim compliance, certification, or production readiness based solely on documentation or policy helpers.


## Global research refresh — 2026-12-23

This dated delta supplements the 22 December crosswalk. It records primary-source checks and the engineering consequences for the complete 91-module, 16-workstream ULMS programme. These references guide architecture and procurement; they do not establish certification, legal compliance or production readiness.

### Higher-education interoperability and mobility

- **1EdTech Edu-API** is the higher-education enterprise exchange standard for organizations, courses, enrolments and outcomes. Use it for SIS/campus-system integration; do not substitute K–12 OneRoster for higher-education semantics.
- **LTI 1.3 / LTI Advantage** provides secure tool launch and controlled exchange of user, role, course and grade context. Treat every external tool as an untrusted provider boundary.
- **QTI** handles portable assessment items, tests and results; **CASE** handles competencies and academic standards; **Caliper** handles learning-activity events; **Common Cartridge** handles portable course/resource packages; **CLR/Open Badges** support achievement portability.
- **Erasmus Without Paper (EWP)** is a system-to-system mobility network. Model inter-institutional agreements, nomination, tri-party learning-agreement approvals/changes, arrival/departure confirmation and transcript exchange as explicit partner workflows. Keep each partner institution's authority and signatures visible; a local workflow status is not proof of partner acceptance.
- **European Digital Identity Wallet (EUDI)** integration should follow the current Architecture and Reference Framework (ARF) and its issuer/wallet/relying-party trust model. Keep wallet attestations, issuer trust, consent/selective disclosure, status and verification separate from ULMS authentication and institutional enrolment.

### Security, identity and accessibility

- Use **OAuth 2.0 Security BCP RFC 9700** with OIDC for browser and API authorization. Privileged operations should require phishing-resistant step-up where feasible, action-bound freshness, separate request/approve/execute roles, revocation and immutable audit.
- Use **WCAG 2.2** as the product accessibility baseline across all 91 module workspaces, including keyboard access, focus visibility, target size, accessible names, reflow, error recovery and manual assistive-technology testing. WCAG 2.2 is also ISO/IEC 40500:2025; procurement profiles may additionally reference the applicable edition of EN 301 549.
- 1EdTech states that its specifications are free to download/use, but claiming 1EdTech conformance requires membership and completion of the relevant certification process. ULMS must not claim certification from implementing an API subset or passing internal tests.

### Privacy, AI governance and jurisdiction profiles

- Maintain jurisdiction-aware privacy profiles rather than a single global checkbox. GDPR principles include lawfulness/fairness/transparency, purpose limitation, data minimisation, accuracy, storage limitation, security and accountability. Determine applicable local laws, controller/processor roles, lawful basis, retention, data-subject workflows, transfer mechanisms and DPIA requirements for each tenant deployment.
- Recheck the **EU AI Act** timeline against the European Commission's updated implementation page. As of this research date, the page reflects the AI Omnibus changes: most rules apply from 2 August 2026; specified Annex III high-risk rules apply from 2 December 2027; high-risk AI embedded in regulated products follows 2 August 2028. Classify education use cases individually; admissions, assessment, progression, learner monitoring and resource allocation require particular scrutiny. This is an implementation planning reference, not legal advice.
- AI features must be disabled until a use-case assessment, data governance, human oversight, transparency, logging, appeal/review and supplier obligations are approved where applicable. Do not infer that all educational AI has the same legal classification.

### Finance, library and data/operations standards

- Use **PCI DSS v4.0.1** to scope any ULMS component that stores, processes or transmits cardholder/sensitive authentication data or can affect the cardholder-data environment. Prefer hosted/tokenized capture and keep raw card data out of ULMS. Scope must be validated with the acquiring/payment architecture and qualified assessor.
- **ISO 20022:2026** is the current 2026 edition family reference for structured financial-services messages. Map payment initiation, status, settlement and reconciliation at provider/bank adapter boundaries; preserve original message/provenance and idempotency identifiers.
- For library exchange, preserve MARC 21 bibliographic/authority/holdings provenance; evaluate BIBFRAME for linked bibliographic relationships and NCIP for circulation/resource-sharing interfaces. Keep catalogue presence separate from licence/entitlement checks.
- **OpenTelemetry** is a vendor-neutral instrumentation framework for traces, metrics and logs, not a telemetry storage/backend product. Define semantic conventions, tenant-safe attributes, sampling, retention, access and redaction before enabling collection. MongoDB change streams operate on replica sets/sharded clusters and require durable resume/checkpoint and idempotent consumers; they do not replace transactional outbox/inbox guarantees.

### Architecture lessons from established LMS platforms

Open edX documents stable API communication among platform components and independently deployed applications/micro-frontends. Moodle demonstrates plugin-based extension. ULMS should adopt the principles—stable contracts, versioned adapters, isolated extensions and domain ownership—without copying their internal stacks or changing the approved ULMS architecture.

### Source register (primary references checked 2026-12-23)

- 1EdTech standards catalogue and certification: https://standards.1edtech.org/ and https://www.1edtech.org/specifications
- Edu-API: https://www.1edtech.org/standards/edu-api
- LTI: https://www.1edtech.org/standards/lti
- EWP process: https://erasmus-plus.ec.europa.eu/european-student-card-initiative/ewp/how-it-works
- EUDI ARF: https://eudi.dev/latest/main/01-introduction/ and https://digital-strategy.ec.europa.eu/en/policies/eudi-wallet-toolbox
- OAuth 2.0 Security BCP: https://www.rfc-editor.org/rfc/rfc9700.html
- WCAG 2.2: https://www.w3.org/TR/WCAG22/ and ISO status: https://www.w3.org/news/2025/web-content-accessibility-guidelines-wcag-2-2-approved-as-iso-iec-international-standard/
- GDPR principles: https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en
- EU AI Act current timeline: https://ai-act-service-desk.ec.europa.eu/en/ai-act/timeline/timeline-implementation-eu-ai-act and Commission policy: https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai
- PCI DSS: https://www.pcisecuritystandards.org/standards/PCI-DSS/ and document library: https://www.pcisecuritystandards.org/document_library/
- ISO 20022-1:2026: https://www.iso.org/standard/20022-1
- MARC 21: https://www.loc.gov/marc/bibliographic/bdintro.html; BIBFRAME/metadata standards: https://www.loc.gov/aba/about/catfaq.html
- Open edX architecture: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html
- OpenTelemetry: https://opentelemetry.io/docs/what-is-opentelemetry/
- MongoDB change streams: https://www.mongodb.com/docs/manual/changestreams/


## Comparative LMS and ecosystem research delta — 2026-12-23

### Open-source and commercial platform reference patterns

- **Moodle:** its official architecture documents a plugin-oriented core with plugin-type-specific APIs and shared installation/upgrade/permission/configuration conventions. ULMS should preserve stable extension contracts and lifecycle governance; do not copy Moodle's PHP implementation or plugin assumptions into the approved NestJS/React stack. Reference: https://docs.moodle.org/dev/Moodle_architecture and https://docs.moodle.org/dev/Web_services
- **Canvas LMS:** its developer documentation exposes REST APIs, OAuth 2.0 authorization, OpenAPI generation and scoped developer keys; LTI placements provide controlled external-tool integration. ULMS should apply least-privilege developer credentials, scopes, versioned API contracts, audit and revocation. Reference: https://developerdocs.instructure.com/services/canvas and https://www.sso.canvaslms.com/doc/api/file.developer_keys.html
- **Open edX:** current architecture uses stable documented APIs, independently deployed applications and React micro-frontends around a modular platform core. ULMS should preserve domain ownership and independently extensible frontend workspaces while keeping the approved modular monolith/service boundaries and shared security context. Reference: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html and https://docs.openedx.org/en/latest/developers/concepts/platform_overview.html
- **1EdTech standards ecosystem:** the current standards portal groups higher-education enterprise exchange (Edu-API), secure tool launch (LTI), assessments (QTI), activity analytics (Caliper), competency exchange (CASE), content packages, learner records and verifiable credentials. Select standards per bounded use case; use versioned adapters and certification evidence where conformance is claimed. Reference: https://standards.1edtech.org/ and https://www.1edtech.org/specifications

### Architecture decisions for ULMS

1. Keep internal domain models canonical; external standards are mapped at adapter boundaries with explicit schema/profile versions.
2. Make extension points permissioned, scoped, auditable, rate-limited and revocable; never allow plugins or third-party tools to bypass tenant context or domain authorization.
3. Maintain separate API and UI lifecycle ownership for academic administration, teaching/learning, finance, records, library and platform operations; shared navigation must not imply shared permissions.
4. Use OpenAPI contracts and generated SDKs where appropriate, but test authorization, tenant isolation, idempotency, versioning and error semantics beyond schema validity.
5. Keep MAC-controlled integration/developer credentials in a secret-reference model; never expose client secrets in browser bundles or VITE_* variables.

These comparisons are architectural research inputs, not a claim that ULMS is certified, feature-equivalent to Moodle/Canvas/Open edX, or production-ready.
