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
