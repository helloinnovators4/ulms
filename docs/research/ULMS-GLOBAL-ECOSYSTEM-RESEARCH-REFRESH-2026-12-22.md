# ULMS global ecosystem research refresh — 21 December 2026

This addendum extends the global ecosystem research baseline with current European higher-education interoperability, digital identity, credentials and AI-governance findings. It supplements, rather than replaces, the approved ULMS architecture.

## 1. European higher-education mobility: Erasmus Without Paper

The European Commission's Erasmus Without Paper (EWP) model allows a higher-education institution to retain its existing student-mobility management system and connect it to the EWP network. Digital exchanges cover partner agreements, student nominations, learning agreements, amendments, arrival/departure confirmations and transcripts of records.

**ULMS adoption decision**
- Build EWP as a versioned provider adapter in the integration/orchestration layer; do not make EWP a replacement for ULMS academic records.
- Model mobility workflows with explicit sending/receiving institution, student, agreement version, approval state, effective dates and immutable audit events.
- Use durable delivery, idempotency, correlation IDs, retries and reconciliation for partner-system exchanges.
- Map EWP exchanges to canonical ULMS mobility and transcript records; never silently overwrite authoritative local academic records.
- Keep institutional onboarding, partner credentials, endpoint configuration and operational health under MAC; expose delivery, failure and backlog visibility in MAD.

Reference: https://erasmus-plus.ec.europa.eu/european-student-card-initiative/ewp and https://erasmus-plus.ec.europa.eu/european-student-card-initiative/ewp/how-it-works

## 2. European Digital Identity Wallet and digital learning credentials

Regulation (EU) 2024/1183 establishes the European Digital Identity Framework and requires Member States to provide EU Digital Identity Wallets by the end of 2026. The framework includes secure identity, selective data sharing and electronic attestations of attributes, including academic qualifications. Europass European Digital Credentials for Learning (EDC) support electronically sealed, multilingual and verifiable diplomas, certificates, micro-credentials and other learning records.

**ULMS adoption decision**
- Keep OIDC/federated identity and ULMS account/session identity as separate concerns; add a wallet/credential adapter rather than hard-coding one wallet vendor.
- Design credential issuance and verification around issuer identity, credential schema/version, subject binding, proof/seal validation, validity period, revocation/status checks and audit provenance.
- Support learner-controlled presentation and selective disclosure; do not expose an entire student record when a credential claim is sufficient.
- Map degrees, transcripts, micro-credentials and verified achievements to ULMS records with a durable link to the source award and its revocation state.
- Treat wallet support as an interoperability capability, not a prerequisite for students who do not use a wallet.

References:
- Regulation (EU) 2024/1183: https://eur-lex.europa.eu/eli/reg/2024/1183/oj
- European Commission EUDI framework: https://digital-strategy.ec.europa.eu/en/policies/eudi-regulation
- Europass European Digital Credentials: https://europass.europa.eu/en/european-digital-credentials
- European Digital Credentials for Learning: https://europass.europa.eu/en/european-digital-credentials-learning

## 3. EU AI Act: education-specific governance

The European Commission's current implementation timeline reflects the AI Omnibus changes. The majority of AI Act provisions and transparency requirements apply from 2 August 2026. Rules for high-risk systems in Annex III areas—including specified education use cases—are scheduled to apply from 2 December 2027; high-risk AI embedded in regulated products has a later 2 August 2028 milestone.

The classification depends on the system's intended purpose and actual use. Not every AI feature in an LMS is automatically high-risk. Systems used for access/admission decisions, evaluating learning outcomes, assessing education level or monitoring prohibited behaviour during tests require particular scrutiny against the legal criteria.

**ULMS adoption decision**
- Maintain an AI-system inventory in MAC: purpose, provider/model, data classes, tenant scope, affected people, risk classification, owner, human oversight and lifecycle status.
- Keep AI suggestions separate from authoritative academic decisions. Require human review and appeal routes for consequential student decisions.
- Add provenance, explainability appropriate to the use case, logging, model/version tracking, evaluation, incident handling and opt-out/contestability where required.
- Perform legal classification and risk assessment before activating AI in admissions, grading, progression, proctoring or other consequential education workflows.
- Implement AI literacy and transparency requirements applicable to the actual roles and use cases; do not claim compliance based only on a policy document.

References:
- European Commission AI regulatory framework: https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai
- AI Act implementation timeline: https://ai-act-service-desk.ec.europa.eu/en/ai-act/timeline/timeline-implementation-eu-ai-act

## 4. Interoperability standard selection

The 1EdTech standards portal currently presents the following families as core education interoperability options:
- **Edu-API** for higher-education enterprise data exchange across organisations, courses, enrolments and outcomes.
- **LTI 1.3 / LTI Advantage** for secure tool launches and learning-tool services, including assignment/grade exchange.
- **QTI 3.0** for portable assessment items, tests and results, with accessible assessment support.
- **Caliper Analytics** for consistent learning-activity event data.
- **CASE** for competencies and academic standards.
- **Open Badges and CLR** for verifiable, portable achievement and learner records.
- **Common Cartridge** for content packaging and exchange.
- **OneRoster 1.2** where K–12 roster/gradebook exchange is needed; it is not a substitute for higher-education Edu-API.

**ULMS adoption decision:** implement adapters and canonical mappings at bounded integration seams. Preserve ULMS domain ownership and tenant isolation. Standards adoption does not imply 1EdTech certification or conformance.

References:
- Standards portal: https://standards.1edtech.org/
- Edu-API: https://www.1edtech.org/standards/edu-api
- LTI: https://www.1edtech.org/standards/lti
- QTI 3.0: https://www.imsglobal.org/spec/qti/v3p0/impl/

## 5. Privacy, accessibility, offline and data foundations

- **GDPR:** Articles 5 and 25 require purpose limitation, data minimisation and data protection by design/default. Translate this into domain-level field minimisation, role/attribute-based access, retention, subject rights, audit and controlled exports.
- **WCAG 2.2:** use the current W3C Recommendation as the accessibility target. Combine automated checks with keyboard, screen-reader, zoom/reflow and real workflow testing; do not equate automated linting with conformance.
- **PWA/offline:** service workers can be stopped by the browser and restarted for events; they are not permanent background daemons. ULMS synchronization must use durable local queues, idempotent commands, explicit conflict policy, bounded retries and visible reconciliation state.
- **MongoDB:** multi-document ACID transactions are appropriate when a business invariant spans documents/collections. Prefer single-document atomicity or embedding where appropriate; run replica-set transaction tests for workflows that require multi-document atomicity.

References:
- GDPR Articles 5 and 25: https://eur-lex.europa.eu/eli/reg/2016/679
- WCAG 2.2: https://www.w3.org/TR/wcag/
- MDN offline/background operation: https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation
- MongoDB transactions: https://www.mongodb.com/docs/manual/core/transactions/

## 6. Repository audit correction after recent merges

The development repository mainline also includes the subsequent verified delivery and reconciliation changes:
- PR #900: corrected the ecosystem research/audit baseline and catalogue status reporting.
- PR #901: corrected repository-access documentation after write access to the recovered repository was verified.
- PR #902: expanded the global ecosystem research refresh and recorded the post-reconciliation delivery checkpoint.
- PR #903: added the OFF-005 Ed25519 device proof-of-possession challenge/verifier foundation, with unit tests and explicit production-integration boundaries.
- PR #904: corrected the stale research-refresh module-count snapshot to the canonical 55/36 baseline.
- PR #905: added the OPS-006 disaster-recovery readiness evaluator and focused tests; the PR passed all five observed required workflows and was squash-merged (commit `6e3f85477d41f05e5f8e098d80fd0076551c8983`). This remains an implementation foundation, not a production recovery service or accepted module.
- PR #906: added the Open edX, Moodle, Sakai and Frappe Education comparison and ULMS architecture lessons; all four observed required workflows passed and the PR was squash-merged (commit `189d8ea9d176c33aa6a80d296df22c7fbe59f1ce`).
- Recovered repository PR #313: reconciled the canonical 91-module catalogue, frontend catalogue data, traceability matrix and integrity tests.

The current canonical programme baseline is **91 modules / 16 workstreams / 55 In progress / 36 Planned / 0 fully implemented and verified** (21 December 2026). This supersedes the earlier 52/39 snapshot above. Status describes roadmap work state; it does not imply production readiness. The OFF-005 proof verifier, LIB-001, PPL-002 and INT-004 increments remain partial foundations, not accepted modules.

## 7. Priority workstream consequences

1. **International mobility and credentials:** add EWP and EDC/EUDI adapters to integration/developer workstreams; connect to student, academic records, transcripts and partner institutions.
2. **AI governance:** strengthen MAC AI inventory/approval and MAD risk/usage visibility before enabling consequential education AI.
3. **Interoperability:** prioritize Edu-API, LTI, QTI and Caliper in the standards adapter backlog; use OneRoster only where institutional context warrants it.
4. **Trust and privacy:** add credential verification, selective disclosure, consent/provenance and retention to identity, records and transcript modules.
5. **Offline reliability:** ensure sync semantics are durable and server-authoritative; never treat a locally queued operation as committed.
6. **Evidence:** add conformance fixtures, contract tests, partner sandbox tests and module-specific acceptance evidence before marking any integration complete.

This research refresh is a design and backlog input, not a legal opinion, standards certification or claim that ULMS currently implements EWP, EUDI, EDC or AI Act compliance.


## 8. Open-source higher-education and LMS ecosystem comparison

This comparison is an architectural and product-capability review, not a recommendation to copy another platform wholesale. Reuse must pass license, dependency, security, accessibility, maintenance and tenant-isolation review.

### Open edX — learning platform and React micro-frontends
Open edX documents a platform composed of a Django-based core, independently deployable applications and React micro-frontends. Its frontend-platform provides shared services such as authenticated API clients, analytics, logging, internationalization and application initialization.

**ULMS lessons**
- Preserve shared frontend platform services for authentication, tenant context, telemetry, localization and error handling rather than reimplementing these separately in each workspace.
- Keep learning-content authoring and learner delivery as separate capabilities with explicit contracts.
- Use independently deployable frontends only where operational ownership and release cadence justify the complexity; ULMS's approved workspace shell remains the integration point.
- Review API stability before adopting external integrations; an available REST endpoint is not automatically a stable contract.

References: https://docs.openedx.org/en/latest/developers/concepts/platform_overview.html, https://github.com/openedx/frontend-platform, https://docs.openedx.org/projects/edx-platform/en/release-teak/concepts/extension_points.html

### Moodle — plugin architecture and extension governance
Moodle documents an application core surrounded by typed plugins, with plugin-specific APIs and common installation, upgrade, permission and configuration mechanisms. Its architecture guidance emphasizes extension through plugins instead of modifying core code.

**ULMS lessons**
- Adopt a governed extension contract: manifest, stable API version, declared permissions, lifecycle hooks, migration policy, compatibility constraints and security review.
- Keep institution-specific extensions outside core domain modules.
- MAC should own extension registration, enablement, version compatibility and emergency disablement; MAD should expose failures and extension health.
- Do not treat plugin isolation as automatic: every extension still needs tenant-context enforcement, resource quotas and audit.

Reference: https://docs.moodle.org/dev/Moodle_architecture

### Sakai — campus learning, roles and interoperability
Sakai describes a campus learning environment spanning course design, assessment, feedback, messaging, discussions, configurable roles and permissions, LTI and deeper APIs. Its project is community-developed and institution-governed.

**ULMS lessons**
- Validate faculty workflows as end-to-end teaching journeys: course resources, assessment, submissions, feedback, discussions and release controls.
- Treat role and permission administration as a platform capability with auditable institutional governance.
- Use LTI for external learning tools while retaining ULMS as the authoritative owner of academic records and tenant policy.
- Maintain accessible workflows and institution-specific configuration without forking core product behavior.

References: https://github.com/sakaiproject/sakai, https://www.sakailms.org/sakai-lms-features/

### Frappe Education — academic administration and finance
Frappe Education is a separate open-source education-management application for the Frappe/ERPNext ecosystem. Its documented capabilities include student and teacher records, admissions, programmes/courses, attendance, fees, scheduling and a student portal; ERPNext supplies broader accounting and business processes.

**ULMS lessons**
- Keep academic fee schedules, student billing, payment orchestration and the financial ledger as separate but connected domains.
- Model student lifecycle and academic scheduling as explicit workflows, not generic CRUD pages.
- Evaluate education-specific operational journeys for the student and staff workspaces.
- Do not import its data model or assumptions without mapping them to ULMS multi-tenant identity, academic structures and MongoDB-native transaction boundaries.

References: https://github.com/frappe/education, https://docs.frappe.io/education/introduction, https://docs.frappe.io/erpnext/education-module-in-erpnext

### Cross-platform architectural conclusions

| Capability | Research-informed ULMS direction |
|---|---|
| Frontend platform | Shared React/TypeScript shell, common authenticated API client, tenant-aware navigation, localization, telemetry and design-system primitives |
| Extensibility | Versioned extension/plugin contracts with permissions, lifecycle, migration and compatibility governance |
| Learning operations | Separate authoring, delivery, assessment, feedback and analytics contracts |
| Academic administration | Canonical student, staff, course, programme, term, timetable, attendance and financial domain boundaries |
| Interoperability | Edu-API for higher-education enterprise data, LTI for tool integration, QTI for assessment exchange and Caliper for learning events |
| Governance | MAC for tenant/platform policy and extension controls; MAD for operational health, usage, failure and delivery visibility |
| Security | Enforce tenant scope in APIs, background jobs, storage, caches, exports and extension execution; verify with same-role integration tests |
| Reuse | Prefer standards and bounded adapters over copying entire application subsystems; audit each candidate's license and security posture |

No platform reviewed here removes the need for ULMS's own multi-tenant controls, MongoDB-native transaction model, institutional governance, MAC/MAD, offline synchronization or complete 91-module scope.

## 9. Global ecosystem research refresh — 22 December 2026

This dated refresh adds current primary-source checks and translates them into ULMS delivery constraints. It does not certify ULMS against any standard or imply that an adapter is implemented.

### 9.1 Higher-education interoperability and credentials

The 1EdTech standards portal currently groups the relevant standards as follows:
- **Edu-API:** higher-education enterprise data exchange, including organizations, courses, enrollments and outcomes.
- **LTI 1.3 / LTI Advantage:** secure tool launch and exchange of user/course context, assignments and grades.
- **OneRoster:** K–12 roster, gradebook and class data exchange; use only where partner context requires it, not as the primary university enterprise model.
- **QTI:** assessment item, test and result interchange.
- **Caliper Analytics:** standardized learning activity event data.
- **Open Badges and Comprehensive Learner Record:** portable learner achievement and credential records; Open Badges 3.0 reached final release on 29 June 2026.
- **CASE and Common Cartridge:** competency framework and learning-content interchange.

ULMS implementation consequence: create independently versioned adapters and conformance fixtures under INT/DEV; keep institutional identity, enrolment and academic record ownership inside the tenant's ULMS domain. Do not claim conformance until the relevant certification process is completed.

Primary sources: https://standards.1edtech.org/ ; https://www.1edtech.org/standards/lti ; https://www.imsglobal.org/spec/ob/v3p0

### 9.2 European mobility and student identity

Erasmus Without Paper connects each higher-education institution's existing mobility-management system to the EWP network. Mobility exchanges include institutional agreements, student nomination, three-party learning agreements, arrival/departure confirmations, change approvals and transcripts of records. The European Student Card Initiative describes its next programme phase as ESCI+ for 2028–2034.

ULMS implementation consequence: mobility should be a governed institutional integration linked to student lifecycle, academic calendar, course equivalency, learning agreements and transcript services. Partner approval and exchanged data must be auditable; EWP should not become an alternative source of truth for local academic records.

Primary sources: https://erasmus-plus.ec.europa.eu/european-student-card-initiative/ewp/how-it-works ; https://erasmus-plus.ec.europa.eu/european-student-card-initiative

### 9.3 AI Act and accessibility baseline

The European Commission's current AI Act overview states that high-risk AI system obligations apply from 2 December 2027, including risk assessment/mitigation, dataset quality, logging, technical documentation, deployer information, human oversight, robustness, cybersecurity and accuracy. Transparency obligations are described as applying from August 2026. Education use cases must be classified by their actual intended purpose and risk category; not every educational AI feature is automatically high-risk.

EN 301 549 v4.1.1 was published in September 2026 and updates the web-content benchmark to WCAG 2.2. The Commission's harmonisation page still identifies v3.2.1 as the currently harmonised version for the Web Accessibility Directive until a new reference is published in the Official Journal.

ULMS implementation consequence: MAC should govern AI inventory, risk classification, approval, model/provider provenance and prohibited use cases; MAD should expose usage, incidents and drift. Human review, explanation, traceability and appeal must be designed into consequential workflows. Build toward WCAG 2.2 while separately tracking the legally harmonised EN 301 549 reference and applicable national/EAA requirements.

Primary sources: https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai ; https://accessible-eu-centre.ec.europa.eu/content-corner/news/european-accessibility-standard-en-301-549-has-been-updated-2026-09-07_en ; https://digital-strategy.ec.europa.eu/en/policies/web-accessibility-directive-standards-and-harmonisation

### 9.4 Multi-tenant security and MongoDB reliability

OWASP's Multi-Tenant Application Security Cheat Sheet highlights cross-tenant leakage, tenant impersonation/context injection, broken isolation across database/cache/storage/compute, noisy-neighbour abuse, privilege escalation and incomplete tenant onboarding/offboarding. Tenant context must be established from trusted identity and enforced consistently across every access path.

MongoDB's current Node.js driver guidance states that multi-document transactions are ACID, the convenient transaction API retries certain transient errors, and parallel operations inside one transaction are not supported. The core API requires explicit retry handling for TransientTransactionError and UnknownTransactionCommitResult. Retryable writes require a replica set or sharded deployment and do not make writes inside a transaction individually retryable.

ULMS implementation consequence: use single-document atomicity where appropriate; use replica-set transactions only for multi-document business invariants. Never parallelize operations inside a session transaction. Make outbox dispatch and external side effects idempotent, and test primary step-down, retry and unknown commit outcomes in acceptance suites.

Primary sources: https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html ; https://www.mongodb.com/docs/drivers/node/current/crud/transactions/ ; https://www.mongodb.com/docs/manual/core/retryable-writes/

### 9.5 Open-source platform architecture comparison

- **Open edX:** a modular monolith supported by independently deployed applications and React micro-frontends; its frontend platform centralizes authenticated API, analytics, logging, internationalization and application initialization. ULMS should keep equivalent shared services in its approved shell and split deployment only when ownership and release cadence justify it.
- **Moodle:** its developer API guidance separates low-level data access from component APIs that enforce validation and permissions, with external/web-service APIs covered by tests. ULMS extensions should use explicit contracts, capability checks, lifecycle/versioning and testable APIs rather than direct core mutation.
- **Sakai:** supports course design, assessment/feedback, messaging/discussion, configurable roles and permissions, LTI and deeper campus APIs. Validate full faculty journeys, not isolated screens.
- **Frappe Education:** covers student/teacher records, admissions, programmes/courses, attendance, fees, scheduling and student self-service; ERPNext supplies broader accounting. Frappe Learning is a separate LMS application. ULMS should retain bounded academic/finance domains rather than importing a foreign data model wholesale.

Primary sources: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html ; https://github.com/openedx/frontend-platform ; https://docs.moodle.org/dev/API ; https://www.sakailms.org/sakai-lms-features/ ; https://docs.frappe.io/education/introduction ; https://docs.frappe.io/learning/introduction

### 9.6 ULMS execution implications

1. Prioritize standards adapters and test fixtures for Edu-API, LTI 1.3, QTI, Caliper, Open Badges/CLR and EWP; avoid claiming certification without conformance evidence.
2. Add credential provenance, consent, selective disclosure and retention controls to identity, records, transcript and mobility workflows.
3. Keep AI risk inventory/approval and human-oversight controls in MAC/MAD before enabling consequential educational decisions.
4. Adopt WCAG 2.2 as the engineering target and keep legal harmonisation tracking explicit.
5. Enforce tenant identity through APIs, background workers, object storage, caches, exports, webhooks and extension execution.
6. Use MongoDB replica-set tests for multi-document invariants, explicit transaction retry semantics and transactional outbox/inbox delivery.
7. Continue the approved React/TypeScript workspace shell with shared auth, tenant context, localization, telemetry, offline durability and accessible reusable components.
8. Treat all research as architecture/backlog input. Do not change the 91-module scope or mark a module complete without implementation, security, integration, browser and documentation evidence.

### 9.7 European Digital Identity, learning credentials and offline runtime

The European Digital Identity Wallet programme includes storage and selective sharing of digital documents such as university diplomas, with the EU Digital Identity Wallet Architecture and Reference Framework specifying interoperable exchanges. The European Digital Credentials for Learning infrastructure supports authentic, tamper-evident credentials in JSON-LD aligned with W3C Verifiable Credentials v1.1 and the European Learning Model; supported claims include degrees, diplomas, micro-credentials, certificates and examination results. The European Student Card Router supports institutional card issuance and real-time validation of student status; participating institutions must be authorized and manage API access under its institutional governance.

ULMS implementation consequence:
- Design credential issuance and verification as standards adapters attached to REC-005 transcripts, PPL student identity and institutional mobility—not as a replacement for the authoritative ULMS record.
- Support selective disclosure, issuer/subject binding, status/revocation checks, provenance, consent and retention; never expose an entire credential wallet when a verifier needs only a bounded claim.
- Model ESC/EWP connectivity as institution-controlled integration with authorized representatives, API credentials, expiry and audit.

Primary sources: https://commission.europa.eu/topics/digital-economy-and-society/european-digital-identity_en ; https://digital-strategy.ec.europa.eu/en/policies/eudi-wallet-implementation ; https://europass.europa.eu/uk/information-developers ; https://erasmus-plus.ec.europa.eu/european-student-card-initiative/card/how-it-works

Service-worker lifecycle research confirms that browsers may stop and restart service workers, and that in-memory state does not persist across those restarts. Background Sync can be retried, and a handler may restart from the beginning if interrupted. Durable work therefore belongs in persistent storage such as IndexedDB; each replay must be idempotent and safe to resume, with explicit server acknowledgement and conflict state.

ULMS implementation consequence:
- Never use service-worker memory as the offline command queue or as proof that a command completed.
- Persist queue identity, tenant/user partition, payload version, idempotency key, retry state and conflict status in IndexedDB.
- Make server-side replay idempotent, re-authorize against current membership/policy, and report committed status only after server acknowledgement.
- Treat browser background sync as a best-effort trigger, not a guaranteed scheduler; expose manual retry and reconciliation in the workspace.

Primary sources: https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation ; https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerGlobalScope ; https://web.dev/learn/pwa/service-workers

## 9.8 Delivery and research checkpoint — 22 December 2026

### Merged implementation evidence

- **OPS-005 deployment/environment policy** — PR #911 merged at `321a6465c79130e8a2cbaf83277fcf7ab281166d`. The metadata-only policy checks independent author/approver/deployer identities, fresh approval, secret-reference-only sensitive variables, same-artifact promotion, rollback artifact availability and production demo-data exclusion. It does not configure a vault, execute a Vercel deployment or persist a production approval workflow.
- **OPS-006 disaster-recovery readiness** — PR #905 merged at `6e3f85477d41f05e5f8e098d80fd0076551c8983`. It validates bounded recovery-plan metadata and evidence declarations; it is not incident management, failover or recovery orchestration.
- **DEV-003 SDK release compatibility policy** — PR #908 merged after its corrected exact-head checks passed. It validates immutable release metadata and declared consumer compatibility. It does not publish/sign packages, verify downloaded bytes, resolve dependency trees, install packages or provide a live registry.
- **European credentials and offline runtime research** — PR #912 merged at `8b21e5093e1d42d3c7118e1bf71a2a2aea180651`. It adds EUDI Wallet, European Digital Credentials for Learning, European Student Card Router and service-worker lifecycle findings.
- **OPS-005 catalogue synchronization** — PR #913 merged at `edae89a13deb989e1892a59880efcc98aa3ebc3e`; the primary catalogue now records 57 In progress / 34 Planned.
- **Research synchronization** — PR #907 merged at `e6ba4a8fe6d356757b4fd344223a2c2d82203fc4`; earlier open-source platform comparison and OPS-006 implementation checkpoint were recorded.

These increments are evidence of foundations only. No whole module is promoted to Complete or Verified by these merges.

### Canonical programme status

As of 22 December 2026, the primary `docs/modules/catalog.md` and `apps/web/src/module-catalog-data.ts` contain 91 module records: 57 In progress, 34 Planned, 0 fully implemented and verified. Module status is a work-state signal, not an acceptance certificate. The recovered repository's catalogue mirror is being reconciled separately; matching catalogue data does not establish code parity.

### Standards and research priorities

1. **Higher-education interoperability:** prioritize Edu-API for university enterprise data; LTI 1.3/LTI Advantage for external learning tools; QTI for assessment exchange; Caliper for learning activity analytics; Open Badges 3.0 and CLR for portable credentials. OneRoster remains useful for K–12 partner integrations. Conformance claims require the applicable 1EdTech certification process.
2. **European mobility and credentials:** EWP is an institutional network connecting each university's existing mobility-management system. EUDI Wallet and European Digital Credentials for Learning support portable credential presentation. ULMS should remain authoritative for its own tenant records and implement institution-governed adapters, selective disclosure, provenance, revocation/status checks, consent and audit.
3. **AI governance:** the Commission's updated timeline places Annex III high-risk obligations, including relevant education systems, from 2 December 2027; product-regulated Annex I high-risk systems have a later 2 August 2028 date. Classify by intended purpose and legal category, not by the fact that a system is used in education. MAC should own AI inventory, risk approvals and provider controls; MAD should expose usage, incidents and drift.
4. **Accessibility:** engineer toward WCAG 2.2 and EN 301 549 v4.1.1. Track the distinction between publication of the updated standard and formal legal harmonisation; the cited WAD reference remains v3.2.1 until the Commission publishes a new Official Journal reference.
5. **Tenant security:** apply OWASP's tenant-isolation guidance across databases, caches, object storage, search, exports, queues, workers, webhooks and extension execution. Derive tenant context from verified identity and reject caller-supplied tenant overrides.
6. **MongoDB reliability:** use replica-set transactions only for multi-document invariants; pass the session to every transaction operation; do not parallelize operations inside a transaction. Test transient transaction errors, unknown commit outcomes, primary step-down, idempotent outbox delivery and duplicate processing.
7. **Frontend and offline:** keep the approved React/TypeScript multi-workspace shell with shared auth, tenant context, localization, telemetry and accessible components. Service workers may stop and restart, so durable queue state belongs in IndexedDB; background sync is best-effort, and replay must be idempotent, re-authorized and acknowledged by the server.
8. **Open-source architecture:** retain Open edX's shared frontend services and modular applications, Moodle's permission-aware component APIs, Sakai's complete teaching and campus integration journeys, and Frappe Education's explicit academic workflows as research references—not as substitute architectures.

### Primary research sources

- 1EdTech standards portal: https://standards.1edtech.org/
- LTI 1.3: https://www.1edtech.org/standards/lti
- Open Badges 3.0 final release: https://www.imsglobal.org/spec/ob/v3p0
- Erasmus Without Paper: https://erasmus-plus.ec.europa.eu/nl/european-student-card-initiative/ewp
- European Digital Identity Wallet: https://commission.europa.eu/topics/digital-economy-and-society/european-digital-identity_en
- European Digital Credentials for Learning: https://europass.europa.eu/uk/information-developers
- EU AI Act timeline: https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai
- EN 301 549 update: https://accessible-eu-centre.ec.europa.eu/content-corner/news/european-accessibility-standard-en-301-549-has-been-updated-2026-09-07_en
- OWASP Multi-Tenant Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
- MongoDB Node.js transactions: https://www.mongodb.com/docs/drivers/node/current/crud/transactions/
- Open edX architecture: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html
- Sakai features: https://www.sakailms.org/sakai-lms-features/
- Moodle developer API: https://docs.moodle.org/dev/API
- Frappe Education: https://docs.frappe.io/education/introduction
- Service-worker/offline operation: https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation

