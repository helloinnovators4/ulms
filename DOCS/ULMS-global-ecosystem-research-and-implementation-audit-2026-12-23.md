# ULMS global ecosystem research and implementation audit — 23 December 2026 refresh

> This is a dated supplement to the canonical 91-module register and the 23 December ecosystem audit. It records newly verified standards references, the live repository snapshot, and the actionable CI repair found during this review. It is not a certification, legal opinion, production-readiness statement, or declaration that all modules are complete.

## 1. Executive position

ULMS remains a university-wide, multi-tenant institutional ecosystem, not a course-only LMS. Preserve the approved React + TypeScript + Vite + Tailwind responsive web/PWA, NestJS + Fastify services, MongoDB-native data platform, deep tenant isolation, RBAC/ABAC, MFA, audit, integrations, offline/device capabilities, and the MAC/MAD control and operational-visibility split.

The canonical catalogue contains 91 atomic modules across 16 workstreams. The latest 23 December canonical audit records 91 In progress, 0 Planned, 0 fully accepted, and 0 verified complete. These are roadmap labels; they are not evidence that all 91 modules are operational. A policy evaluator, migration, route, workspace, or isolated API vertical slice is partial evidence only.

## 2. Live repository snapshot

Repositories and permissions were checked through the connected GitHub accounts on 23 December 2026.

| Repository | Default branch | Recursive tree entries | Reported repository size | Access |
|---|---|---:|---:|---|
| developulms/ulms | main | 1,233 | 15,872 KB | Admin/maintain/push |
| helloinnovators4/ulms | main | 530 | not re-read in this pass | Admin/maintain/push |

The primary repository tree contains the React application under `apps/web`, API/services and shared packages, `infra`, `tests`, `tooling`, and a substantial `docs/` hierarchy. It contains 324 paths matching test/spec filename patterns; this is a file count, not a test-pass count or feature count.

The primary repository's latest mainline commit at audit time was `4d0e42a4`, following staff/document/privacy/people evidence increments. The mainline latest five commits included PRs #1045–#1049. The active people API branch PR #1050 was open as a draft during this check. PRs #1051–#1053 were also open drafts for people lifecycle hardening, research source validation, and people catalogue reconciliation.

Do not blindly mirror the two repositories. Reconcile by unique source, commit, path, schema/migration, test and documentation evidence; retain any unique implementation until an equivalent is ported and accepted.

## 3. Global research — standards and reference architectures

### 3.1 Higher-education interoperability

1EdTech's current standards portal groups the ecosystem into integration, content and analytics standards. Important standards for ULMS include:
- **Edu-API** for higher-education enterprise data exchange between SIS, LMS and campus systems (organizations, courses, enrollments and outcomes).
- **LTI 1.3 / LTI Advantage** for secure third-party learning-tool launch, Names and Role Provisioning, Deep Linking, and Assignment and Grade Services.
- **QTI** for portable assessment items, tests and results.
- **CASE** for competency frameworks and academic standards.
- **Caliper Analytics** for interoperable learning activity events.
- **Common Cartridge** for learning content packaging.
- **Open Badges / Comprehensive Learner Record** for portable, verifiable achievements and learner records.

Primary references:
- https://standards.1edtech.org/
- https://www.1edtech.org/standards/edu-api
- https://www.1edtech.org/standards/lti
- https://www.1edtech.org/standards/qti
- https://www.1edtech.org/standards/case
- https://www.1edtech.org/standards/caliper
- https://www.1edtech.org/standards/common-cartridge
- https://www.1edtech.org/standards/open-badges
- https://www.1edtech.org/standards/clr

**ULMS implementation decision:** keep ULMS-owned canonical domain identifiers, data models, services and tenant ownership authoritative. External specifications are research references; optional compatibility adapters may be built only when explicitly required and must remain isolated from core execution. Do not claim conformance or certification without completing the applicable process. OneRoster's K–12 focus is a research distinction, not a reason to depend on Edu-API.

### 3.2 Accessibility and inclusive design

W3C recommends WCAG 2.2 for current accessibility work. The ULMS accessibility baseline must cover the full role journey, not only the public shell: MAC/MAD, data tables, multi-tab workspaces, dialogs, validation, charts, keyboard focus, authentication, PWA installation/update and offline conflict resolution.

Reference: https://www.w3.org/TR/WCAG22/

Acceptance should combine automated checks with keyboard-only, zoom/reflow, screen-reader and representative mobile testing. Do not infer conformance from an automated scan alone.

### 3.3 Application and API security

OWASP ASVS 5.0.0 is the stable application security verification baseline (published 30 May 2025). Use it to translate security requirements into verifiable design, implementation and test controls for browser clients and APIs.

Reference: https://asvs.owasp.org/

NIST SP 800-207 defines zero-trust architecture around protecting individual resources and continuously evaluating subject/device access rather than trusting network location. Apply this to user sessions, devices, background workers, integrations, MAC operations and service-to-service calls.

Reference: https://csrc.nist.gov/pubs/sp/800/207/final

**ULMS implementation decision:** keep trusted tenant context server-derived; bind authorization to subject, resource, action and environment; use step-up for privileged operations; require explicit workload identities for workers; audit grant, denial, approval, execution and revocation. Never treat a tenant ID supplied in a request body/header as authoritative.

### 3.4 Educational quality management

ISO 21001:2025 (Edition 2, July 2025) is the educational organizations management-system standard. It is relevant to institutional governance, learner-centred service quality, continual improvement, stakeholder needs and evidence-based processes.

Reference: https://www.iso.org/standard/21001

**ULMS implementation decision:** map institutional quality processes to configurable workflows, controlled evidence, review/approval, corrective action and reporting; do not present ULMS software functionality as ISO certification.

### 3.5 API contracts and extensibility

OpenAPI Specification 3.2.1 was published 10 September 2026. It provides a language-neutral contract for describing HTTP APIs and supports generated documentation, clients and test tooling.

Reference: https://spec.openapis.org/oas/latest.html

**ULMS implementation decision:** publish versioned, tenant-safe API contracts; validate request/response compatibility in CI; generate SDKs and conformance tests from the contract where practical; treat webhook payloads and event schemas as separately versioned contracts.

### 3.6 MongoDB-native persistence and event reliability

MongoDB supports multi-document ACID transactions on replica sets and sharded clusters. Standalone MongoDB does not support multi-document transactions; transaction-dependent workflows therefore require replica-set CI and acceptance environments.

References:
- https://www.mongodb.com/docs/manual/core/transactions/
- https://www.mongodb.com/docs/manual/core/transactions-production-consideration/
- https://www.mongodb.com/docs/manual/replication/

**ULMS implementation decision:** preserve MongoDB-native schema/index/migration discipline, tenant-scoped collections and indexes, transactional outbox/inbox, idempotent consumers, optimistic concurrency and replica-set race/rollback tests. Change Streams can support event delivery/observation, but they do not replace an application-level durable outbox contract.

### 3.7 PWA and offline operation

The Web App Manifest defines installable application metadata; service workers can provide offline and background behavior. Offline support must be treated as a data consistency and security feature, not simply an install prompt.

References:
- https://www.w3.org/TR/appmanifest/
- https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/What_is_a_progressive_web_app

**ULMS implementation decision:** isolate IndexedDB records by tenant and user; encrypt or minimize sensitive local data as appropriate; use durable, idempotent mutation queues; define conflict/replay semantics; invalidate local data on logout, tenant switch, membership revocation or device removal.

## 4. Research mapped to the ULMS ecosystem

| Workstream | Research-informed direction | Key acceptance evidence |
|---|---|---|
| Platform / tenancy | Tenant lifecycle, immutable context, scoped configuration and feature flags | Cross-tenant negative tests, provisioning saga, lifecycle audit |
| Identity / access | OIDC, MFA, RBAC/ABAC, zero-trust workload identity | Real IdP tests, session revocation, privilege and device checks |
| Academic administration | Edu-API, CASE, versioned calendars, curriculum and progression | Validated dependencies, capacity/prerequisite rules, transactional lifecycle |
| Learning | Secure tool delegation, native assessment runtime, first-party event pipeline | ULMS-owned tool permissions, assessment lifecycle and learning telemetry; optional edge-format mapping only |
| Grades / records | Immutable grade history, moderated release, first-party credential registry | Independent review, transcript snapshots, credential issuance/verification/revocation and authorized disclosure |
| People | Effective-dated responsibilities, privacy and document governance | Field-level authorization, lifecycle, retention, audit |
| Finance | Provider adapters, idempotent payment events, ledger and reconciliation | Balanced journal invariants, settlement/reversal and duplicate-event tests |
| Library | Catalog metadata, circulation, reservations, licensed content | Tenant-safe holdings/loan/hold/fine lifecycle |
| Communications | Audience resolution, approvals, localization, preferences | Verified audience, scheduled delivery, reasoned withdrawal, delivery audit |
| MAC | Privileged platform control plane, configuration and demo-data governance | Step-up, independent approvals, audit, safe environment sync |
| MAD | Platform/tenant health and operational visibility | Real telemetry, freshness, alert lifecycle, no fabricated metrics |
| Integrations | Versioned adapters, signed webhooks, durable events | Signature, replay protection, retry/dead-letter and contract tests |
| Developer ecosystem | API credentials, quotas, SDKs and extension registry | Scoped credential lifecycle, version compatibility and audit |
| Offline / devices | PWA, isolated local data, durable sync and revocation | Tenant/user isolation, conflict replay, logout and revocation tests |
| Operations | OpenTelemetry, SLOs, backup/restore and incident response | Trace/metric/log correlation, alerting, restore drills |
| Analytics / search | Privacy-aware events, authorization-aware search and secure exports | Source authorization, redaction, retention and export reauthorization |

## 5. Implementation status — evidence-based interpretation

### Verified repository structure and technology

The active main branch contains:
- React/TypeScript/Vite web application and PWA assets.
- NestJS/Fastify API workspace and modular service structure.
- MongoDB migrations, transaction/runtime foundations and tenant-scoped data access patterns.
- Shared packages, CI workflows, container build, dependency review and CodeQL.
- MAC authorization, environment and demo-data workspaces; MAD operations overview.
- Dedicated workspaces for admissions, academic calendar, timetable, curriculum, course offerings, enrollment, faculty, gradebook, student records/results, library, communications, people, devices and analytics-related capabilities.
- A large architecture, engineering, frontend, research and 91-module documentation library.

### Module completion status

The latest canonical 23 December audit states:
- 91 modules in progress;
- 0 planned;
- 0 fully accepted;
- 0 verified complete.

This does not mean zero code is implemented. It means no module has yet been evidenced as meeting its complete end-to-end acceptance contract. The repository has many meaningful partial vertical slices, policy foundations, schemas, routes, workspaces and tests. These must remain labelled partial until all required server, persistence, authorization, tenant, audit/event, failure, browser, accessibility and operational criteria are satisfied.

### Recent merged implementation evidence

The latest 23 December audit records meaningful increments across:
- Platform tenant lifecycle/configuration, access policy and audit.
- Academic calendar, organizations, curriculum, offerings, admissions, enrollment and timetable.
- Learning assignments/submissions, gradebook assessment, moderation and result release.
- Records/transcript snapshot foundations.
- People profile and document governance.
- Finance fee, ledger, payment and refund policy foundations.
- Library catalog, circulation, holds and fines.
- Communications audience/template/publishing foundations.
- MAC privileged tenant/security/demo-data foundations.
- MAD health/metrics/alerts, operations workers, analytics exports/search.
- Offline persistence and synchronization policy.

Use the canonical 91-module register and module evidence in `docs/research/ULMS-global-ecosystem-research-and-implementation-audit-2026-12-23.md` for exact PR-to-module mapping. Do not derive a module-completion count by adding merged PRs.

## 6. Live CI repair found during this refresh

The inspected CI run was:
https://github.com/developulms/ulms/actions/runs/51260705861

Typecheck and workspace build passed; CodeQL, Dependency Review, API container build and repository governance passed. The test job failed.

The log identified a root cause affecting multiple unrelated API integration suites: the new `StaffProfileRecordService` imports `staff-profile-record-policy.mjs`, but the Nest build did not copy source `.mjs` runtime assets into `services/api/dist`. The compiled service then failed at runtime with `Cannot find module './staff-profile-record-policy.mjs'`. This caused academic calendar lifecycle/race, academic tenant isolation, term dependency and admissions integration suites to fail before their tests could exercise their own behavior.

The same run also exposed stale frontend test expectations for the newly added staff-profile API. The current staff workspace correctly describes a partial tenant-scoped read/update API, not a complete staff directory or employment lifecycle.

**Repair action and verification update (23 December 2026):** commit `55e09362fae991beba6755cdfe3a1a3c24c5bac0` configures Nest CLI to copy `**/*.mjs` runtime assets into `dist`. A live branch check confirms the PPL-002 feature branch contains this change in `services/api/nest-cli.json` (`assets: [{ include: "**/*.mjs", outDir: "dist" }]`). The exact PR #1050 head `72400b1b4f86d4071b2be9f78698c2655af0a9ce` is a descendant of that repair commit, and its ULMS continuous integration workflow completed successfully, along with CodeQL, dependency review, repository governance, typecheck/build and API-image checks on 23 December 2026. This closes the previously reported CI failure for that exact head. It does not prove production runtime behavior or close the remaining replica-set/browser acceptance gaps.

## 7. Parallel delivery priorities

1. **PPL-002 / people API:** rerun CI after the Nest asset-copy fix; verify API runtime, tenant negative tests, optimistic concurrency, request replay and outbox behavior; then complete staff directory, identity links, employment lifecycle and credential governance as separate slices.
2. **Whole-project frontend:** continue all 91 workspaces in parallel using dedicated, API-backed domain components; keep shell/navigation distinct from operational completion; cover all role journeys, mobile/PWA, keyboard and WCAG 2.2.
3. **Academic calendar:** repair and pass replica-set lifecycle, policy pinning races, rollback and downstream dependency adapter tests.
4. **Communications:** progress COM-001 from policy/schema/workspace to persistence, service/controller, trusted audience resolution, independent approval, reasoned withdrawal, scheduled publication and delivery handoff.
5. **Finance:** finish ledger/reversal invariants, payment lifecycle, refund and reconciliation workflows with idempotency and replica-set acceptance.
6. **MAC/MAD/operations:** integrate environment configuration and secret references safely; build evidence-backed telemetry ingestion and real alert lifecycle.
7. **Offline/device:** complete tenant/user-isolated IndexedDB, durable mutation replay, conflict resolution and revocation.
8. **Analytics/search:** connect policy foundations to authorized indexed search, durable secure exports and reauthorization at delivery.
9. **Integration/developer ecosystem:** build ULMS-owned academic data models, secure tool delegation, assessment engines, learning-event pipelines, internal API contracts, webhook security and SDK generation; treat external standards as research inputs only.

Work must continue in parallel without discarding existing in-progress modules. Each new slice must add tests, migration/schema evidence, API/workspace integration and documentation updates. Keep a single canonical status source and reconcile the module catalogue, frontend matrix and workstream register from actual merged evidence.

## 8. Source and governance notes

This research is based on primary standards and platform documentation linked above. Standards references are design inputs, not proof of ULMS conformance. Product comparisons should focus on verified public architecture and workflow documentation; do not copy proprietary implementation details or code without compatible licensing review.

Repository reconciliation remains evidence-driven. Mainline status, branch/PR status, exact-head CI and deployment status must be reported separately. No production deployment, standards certification or full module acceptance is claimed by this supplement.


### 3.8 Privacy and student-record governance by jurisdiction

ULMS must implement privacy controls as configurable institutional and tenant policy, not assume one jurisdiction applies to every deployment.

- **Canada / PIPEDA:** the Office of the Privacy Commissioner describes ten fair-information principles, including accountability, identified purposes, consent, collection/use/retention limitation, accuracy, safeguards, openness, individual access and challenge mechanisms. Applicability must be assessed by the institution's legal context; PIPEDA does not automatically displace substantially similar provincial regimes.
- **Quebec / Law 25:** the Commission d'accès à l'information describes privacy-incident assessment, notification where serious-harm risk exists, and a register of incidents including those that do not meet that threshold. Its guidance says the register must be maintained for at least five years from awareness of the incident. ULMS should therefore support configurable incident classification, documented risk assessment, notices, evidence, retention and access controls; institutional counsel must determine the applicable duties.
- **United States / FERPA:** postsecondary students are eligible students; FERPA rights transfer to the student upon attendance at a postsecondary institution, regardless of age. Record access, correction requests, disclosure exceptions, consent and disclosure logs need institution-configurable controls.
- **European Union / GDPR:** purpose limitation, data minimisation, accuracy, storage limitation, integrity/confidentiality and accountability should shape data collection, retention, exports and processor integrations where GDPR applies.

Primary references:
- https://www.priv.gc.ca/en/privacy-topics/privacy-laws-in-canada/the-personal-information-protection-and-electronic-documents-act-pipeda/p_principle/
- https://www.cai.gouv.qc.ca/protection-renseignements-personnels/sujets-et-domaines-dinteret/principaux-changements-loi-25
- https://www.cai.gouv.qc.ca/protection-renseignements-personnels/information-entreprises-privees/incidents-confidentialite-mesures-securite-entreprises
- https://studentprivacy.ed.gov/faq/what-ferpa
- https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en

**ULMS implementation decision:** add a jurisdiction-aware privacy policy registry with lawful-purpose metadata, configurable retention schedules, subject access/correction/export workflows, disclosure history, incident register, privacy-impact assessment records, processor/subprocessor inventory and legal-hold controls. Do not encode legal deadlines as universal constants or claim legal compliance from software features alone.


### 2.1 Repository comparison refresh

A fresh recursive tree read of both default branches on 23 December 2026 found:

| Repository | Tree entries | `apps/` paths | `services/` paths | `docs/` paths | Test/spec-named paths |
|---|---:|---:|---:|---:|---:|
| developulms/ulms | 1,233 | 304 | 550 | 343 | 324 |
| helloinnovators4/ulms | 530 | 292 | 0 | 18 | 106 |

The older `helloinnovators4/ulms` tree is materially smaller and currently has no `services/` path in its default-branch tree. This is a structural comparison only: matching paths do not prove equivalent content, and absent paths do not prove that no backend code exists elsewhere or on another branch. Before any merge or overwrite, compare unique frontend files, package manifests, workflows, docs (including uppercase `DOCS/`), assets, commits and license/provenance. Preserve unique UI and design work until a file-level diff and acceptance pass proves parity. Do not replace the active 1,233-path repo with the smaller tree.


### 3.9 Payment security and financial-system boundaries

PCI DSS is the payment-card data security baseline for entities that store, process or transmit cardholder data or sensitive authentication data, and entities that can affect the security of the cardholder-data environment.

Reference: https://www.pcisecuritystandards.org/standards/PCI-DSS/

**ULMS implementation decision:** keep cardholder data out of ULMS wherever possible. Use hosted/tokenized payment-provider flows; store provider references and minimal reconciliation metadata rather than PAN or sensitive authentication data. Separate payment authorization, capture, settlement, refund, reversal and ledger posting; use signed provider webhooks, idempotency keys, immutable financial journals and reconciliation. Determine PCI scope with the institution and acquiring/payment providers; do not claim PCI DSS compliance based on using a payment adapter.

### 3.10 AI governance and automated decision support

The European Commission's AI Act Service Desk publishes a progressive implementation timeline. The current timeline reflects the Digital Omnibus on AI amendments: the majority of rules and transparency obligations apply from 2 August 2026; specified Annex III high-risk obligations are scheduled for 2 December 2027; high-risk AI embedded in regulated products under Annex I is scheduled for 2 August 2028. Applicability depends on the system's role, risk classification, provider/deployer status and the relevant transitional provisions.

References:
- https://ai-act-service-desk.ec.europa.eu/en/ai-act/faq/when-does-ai-act-go-effect-what-its-timeline-implementation
- https://ai-act-service-desk.ec.europa.eu/en/ai-act/eu-ai-act-implementation-timeline

**ULMS implementation decision:** classify each AI-enabled feature by intended purpose and deployment context before release. Keep human review for consequential academic, admissions, employment, financial-aid and disciplinary decisions; disclose AI interaction where required; log model/version, inputs and outputs with privacy controls; evaluate bias, accuracy, robustness and drift; provide appeal/override routes; govern vendor models and data-processing terms. AI-generated recommendations must not silently become authoritative student or employment records.

### 2.2 Exact blob-path and content-identity comparison

To distinguish directory/tree entries from actual file blobs, a second comparison enumerated every blob in each complete recursive Git tree on 23 December 2026. Both GitHub responses reported `truncated=false`.

| Measure | `developulms/ulms` | `helloinnovators4/ulms` |
|---|---:|---:|
| Blob/file paths | 1,160 | 505 |
| Recursive tree entries (including directories) | 1,233 | 530 |
| Shared blob paths | 93 | 93 |
| Shared paths with identical blob SHA | 44 | 44 |
| Shared paths with different blob SHA | 49 | 49 |
| Paths unique to this repository | 1,067 | 412 |

The Jaccard similarity of the two blob-path sets is 5.9%. This measures path overlap only. Of the 93 shared paths, 44 have byte-identical Git blob content and 49 differ. The repositories therefore cannot be treated as mirrors, and the original repository's unique files must be inventoried before any cleanup or consolidation.

Tree SHAs at comparison time:
- `developulms/ulms`: `4d0e42a410c8564b4e933bea5b14add7bdb3800d`
- `helloinnovators4/ulms`: `85db1bcd1f0e051bd49ed21b1ad7f7f09cb57da7`

This exact blob comparison supplements (and does not replace) the earlier tree-entry counts in section 2.1. The file-path comparison does not classify renames or semantic equivalence.


### 3.11 Standards publication-state and conformance guardrails

The current 1EdTech portal distinguishes specification maturity and certification status. On the 23 December 2026 source check, Edu-API Specification v1.0 is listed as **Final**, while the Edu-API Best Practices and Implementation Guide v1.0 is **Candidate Final**; its conformance and certification guide is listed as **Final**. LTI 1.3 Advantage includes Assignment and Grade Services 2.0, Names and Role Provisioning Services 2.0 and Deep Linking 2.0. The 1EdTech standards portal describes OneRoster as the K–12 roster/grade interchange counterpart to higher-education Edu-API.

References:
- https://standards.1edtech.org/edu-api/
- https://www.1edtech.org/standards/edu-api
- https://www.1edtech.org/standards/lti
- https://standards.1edtech.org/

**ULMS implementation decision:** store a version, maturity label, selected profile and conformance test status for every external-standard adapter. Candidate-final guidance must be explicitly identified as such. 1EdTech states that an organization must be a member and complete the relevant certification process to claim conformance; ULMS must not advertise certification based only on implementing an API or passing internal tests.

W3C's WCAG overview advises using WCAG 2.2 to maximize future applicability. WCAG 2.2 has testable success criteria at A, AA and AAA levels and is backward-compatible with 2.1 and 2.0. ULMS engineering should target WCAG 2.2 AA across all role journeys, while recording automated and manual results separately. W3C also identifies ISO/IEC 40500:2025 as the same text as the October 2023 WCAG 2.2 Recommendation; the December 2024 update is expected to be available as ISO/IEC 40500:2026 by late 2026.

References:
- https://www.w3.org/WAI/standards-guidelines/wcag/
- https://www.w3.org/TR/WCAG22/

OpenAPI Specification 3.2.1 is dated 10 September 2026. Treat it as the current API-description baseline for new API contract work, but do not upgrade generated clients or validators without checking the supported tooling ecosystem and backwards compatibility.

Reference: https://spec.openapis.org/oas/latest.html


### 3.12 Security governance and technical verification

The NIST Cybersecurity Framework 2.0 has six concurrent, continuous Functions: Govern, Identify, Protect, Detect, Respond and Recover. It is an outcome-based risk framework, not a prescribed control checklist. OWASP ASVS 5.0.0 is the current stable release and provides testable requirements for web applications and services.

References:
- https://www.nist.gov/publications/nist-cybersecurity-framework-csf-20
- https://www.nist.gov/cyberframework/faqs
- https://asvs.owasp.org/

**ULMS implementation decision:** map organizational security objectives and risk ownership to NIST CSF 2.0; map implementable API, identity, session, input-validation, file-upload, logging and authorization controls to version-pinned ASVS requirements. Keep a control-to-test matrix with evidence, owner, last-tested commit and exception expiry. CI results are evidence for specific automated checks, not proof that every control or business workflow is secure.

### 3.13 Privacy and jurisdiction-aware institutional data governance

PIPEDA's accountability principle requires an organization to designate responsibility, protect personal information including information transferred to third-party processors, maintain privacy policies/practices and operate a privacy-management program. The EU GDPR remains the baseline EU personal-data regulation; FERPA governs education records for covered US educational institutions and contexts. Quebec's Law 25 introduces privacy governance and privacy-impact-assessment obligations, including in relevant cases involving systems handling personal information and transfers outside Quebec.

References:
- https://www.priv.gc.ca/en/privacy-topics/privacy-laws-in-canada/the-personal-information-protection-and-electronic-documents-act-pipeda/p_principle/principles/p_accountability/
- https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/
- https://studentprivacy.ed.gov/ferpa
- https://www.cai.gouv.qc.ca/

**ULMS implementation decision:** make privacy obligations configurable by tenant jurisdiction, institutional role and processing purpose. Maintain data inventories, processing purposes, legal basis/authority where applicable, retention schedules, data-subject request workflows, breach workflows, processor/subprocessor registers, cross-border transfer assessments, and privacy impact assessments. Enforce least-privilege access and audit for student, staff, health/accommodation, financial and disciplinary records. Do not treat PIPEDA, GDPR, FERPA or Quebec Law 25 as universally applicable to every tenant; applicability needs legal review for each deployment.

### 3.14 Payment data and finance-system boundaries

PCI DSS v4.0.1 is listed by the PCI Security Standards Council as the current published PCI DSS standard in its document library. The standard applies to entities that store, process or transmit cardholder data or sensitive authentication data, and entities able to affect the security of the cardholder-data environment.

References:
- https://www.pcisecuritystandards.org/standards/PCI-DSS/
- https://www.pcisecuritystandards.org/document_library/

**ULMS implementation decision:** prefer hosted/tokenized payment-provider flows; avoid storing PAN or sensitive authentication data. Keep provider tokens/references, authorization/capture/settlement/refund/reversal state and immutable financial journals distinct. Verify signed webhooks, idempotency, reconciliation and accounting-period controls. Determine PCI scope with the institution and payment providers; do not claim compliance because a provider adapter exists.

### 3.15 Current AI Act milestone check

The European Commission's current AI Act timeline states that the majority of rules and transparency requirements apply from 2 August 2026; specified Annex III high-risk obligations are scheduled for 2 December 2027, and Annex I high-risk AI embedded in regulated products for 2 August 2028. The Service Desk timeline also lists a 2 December 2026 transition for specified prohibitions and certain pre-existing synthetic-content systems. Applicability and transition rules depend on the AI system's role and classification.

References:
- https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai
- https://ai-act-service-desk.ec.europa.eu/en/ai-act/timeline/timeline-implementation-eu-ai-act
- https://ai-act-service-desk.ec.europa.eu/en/ai-act/faq/when-does-ai-act-go-effect-what-its-timeline-implementation

**ULMS implementation decision:** classify AI features before release; record purpose, provider/deployer role, model/version, data sources and risk classification; provide human review, contestability and override for consequential admissions, grading, disciplinary, employment and financial decisions; protect prompts and outputs as potentially personal data; and monitor accuracy, bias, robustness and drift. Do not silently convert AI suggestions into authoritative institutional records.

### 3.16 Operational MongoDB and event-integrity guidance

MongoDB's official production guidance states that standalone deployments do not support multi-document transactions; transactions require a multi-node replica set or supported sharded deployment. MongoDB recommends designing schemas to minimize unnecessary distributed transactions because transactions have additional performance cost. Replica sets provide redundancy and high availability.

References:
- https://www.mongodb.com/docs/manual/core/transactions-production-consideration/
- https://www.mongodb.com/docs/manual/core/transactions/
- https://www.mongodb.com/docs/manual/replication/

**ULMS implementation decision:** production acceptance must use a real replica-set topology, verify transaction rollback/commit semantics, pass session objects to every transactional operation, and test retry/idempotency behavior. Use an outbox for durable domain events and consumers with deduplication/inbox semantics. Model data to minimize cross-document transaction scope; establish backup/restore, failover and change-stream monitoring tests.

### 3.17 Standards and regulatory research-to-delivery traceability

Every external reference used in architecture or code should be recorded with publisher, canonical URL, version/date, maturity/status, applicability assumptions, affected ULMS modules, implementation control, test evidence and next review date. Recheck mutable regulatory timelines and standards before each major release. Research references are not certificates, legal opinions or product compliance claims.

### 3.18 Canada and Quebec privacy-policy status — 23 December 2026 source refresh

The Office of the Privacy Commissioner of Canada states that Quebec's Law 25 is fully in force as of 22 September 2024, including the final data-portability phase. Its published material highlights privacy by default, privacy impact assessments, transborder data flows, proactive audits and safeguards for research disclosures. The OPC has also recommended stronger privacy-by-design and privacy-impact-assessment obligations for high-risk AI systems.

A Government of Canada departmental briefing published in 2026 describes PIPEDA as the federal private-sector privacy baseline where it applies, notes that substantially similar provincial laws can govern in-province activities, and records the federal government's plan to modernize privacy laws including PIPEDA. Do not assume that a proposed federal modernization is already enacted law.

Primary references:
- https://www.priv.gc.ca/en/privacy-and-transparency-at-the-opc/proactive-disclosure/opc-parl-bp/ethi_20251006/is_20251006/
- https://ised-isde.canada.ca/site/minister-industry/en/minister-industry-and-minister-responsible-canada-economic-development-quebec-regions-appearance

**ULMS implementation decision:** retain jurisdiction-aware privacy configuration and make Quebec Law 25 controls explicit for Quebec deployments: privacy officer designation and contact, privacy-by-default settings, privacy impact assessment workflow, cross-border transfer assessment and safeguards, incident/breach response, access/correction/portability request handling, retention controls, and audit evidence. Map federal PIPEDA and other provincial rules only where legally applicable. Treat AI impact assessments and human review as governance controls; obtain deployment-specific legal review rather than presenting software controls as legal compliance certification.


## 3.19 Official-source currency check — 23 December 2026

This section records a dated source check. It supplements the existing research crosswalk; it does not certify product conformance or replace deployment-specific legal review.

### Standards and technical baselines

- **1EdTech research:** these specifications describe ecosystem capabilities and design constraints. ULMS must independently build university information services, secure tool delegation, assessment authoring/delivery/scoring, competency management, learning analytics and credential issuance/verification. Optional import/export compatibility may be considered separately; no external API or service is a core dependency.
- **OpenAPI:** the official specification catalogue lists OpenAPI 3.2.1, dated 10 September 2026, as the latest version. ULMS should version API contracts, lint them, generate clients/SDKs and run provider/consumer contract tests. Do not upgrade generated tooling without validating NestJS/Fastify compatibility.
- **Accessibility:** WCAG 2.2 is a W3C Recommendation. Use it as the frontend acceptance target, combining automated checks with manual keyboard, focus, screen-reader, zoom/reflow and authentication-flow testing.
- **Security:** OWASP ASVS 5.0.0 is the stable release published 30 May 2025. Map requirements to application controls and test evidence. NIST CSF 2.0 remains the organization-level cybersecurity risk-management framework; it complements rather than replaces technical verification.
- **Educational quality:** ISO 21001:2025, second edition published July 2025, is an educational-organization management-system reference. Treat it as a governance and continuous-improvement crosswalk, not as a software certification claim.
- **Observability:** OpenTelemetry semantic conventions are versioned and evolving; the official page reports 1.46.0. Pin the semantic-convention version used by instrumentation and dashboards, and record intentional deviations.
- **MongoDB:** multi-document transactions require a replica set or supported sharded deployment; standalone MongoDB is not a valid transaction-acceptance environment. Design to minimize transaction scope and test commit, abort, retry, failover and idempotent event delivery.

### EU AI Act — corrected enacted timeline

Regulation (EU) 2026/1744 (Digital Omnibus on AI) entered into force on 27 July 2026. The European Commission's current timeline states that Annex III high-risk use cases, including applicable education use cases, are scheduled to apply from 2 December 2027; Annex I high-risk systems embedded in regulated products are scheduled for 2 August 2028. The transition for certain pre-existing synthetic-content systems under Article 50(2) reaches 2 December 2026. These are distinct obligations and dates; classify each ULMS AI feature by intended purpose, provider/deployer role and applicable provisions. Do not treat the high-risk extension as postponing all AI Act requirements.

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

1. **Academic interoperability:** publish Edu-API-aligned resource models and mappings for organizations, courses, enrollments and outcomes; maintain explicit identity and tenant mapping; validate import/export round trips.
2. **Learning interoperability:** build ULMS-owned secure tool registration and launch grants, key management, replay protection, scoped delegation, assessment authoring/runtime/scoring, and competency models. External LTI/QTI/CASE compatibility is optional and isolated; none is a core runtime dependency.
3. **Credential portability:** build a first-party ULMS credential registry with issuer governance, subject binding, achievement criteria, evidence, validity, revocation and verification; external Open Badges/CLR compatibility is optional and isolated.
4. **API governance:** pin OpenAPI contract versions; require breaking-change review, schema lint, generated-client builds, backward-compatibility tests and tenant-aware authorization tests.
5. **Accessibility:** add WCAG 2.2 acceptance to every module workspace, not only the global shell; include manual assistive-technology checks and accessible authentication.
6. **Security and privacy:** map ASVS controls to code/test evidence; maintain CSF 2.0 governance, risk ownership and incident response; make Québec PIA/transfer agreement workflows configurable by jurisdiction and institution type.
7. **AI governance:** inventory every AI-enabled workflow, classify intended purpose and risk, preserve model/version and decision provenance, provide meaningful human review/override and contestability for consequential academic, admissions, employment and financial decisions.
8. **Data integrity and operations:** require replica-set integration tests, transaction abort/commit and retry tests, outbox/inbox deduplication, backup/restore drills, failover exercises and OpenTelemetry trace/metric/log correlation.
9. **Educational quality:** map institutional policy, learner/stakeholder needs, outcome measurement, corrective action and continual improvement to ISO 21001:2025 concepts where adopted by the institution.

Every row in the standards-to-delivery register must carry: source publisher, canonical URL, version/date, maturity, applicability assumptions, affected module IDs, implementation owner, acceptance tests/evidence, and next review date. External standards and legislation must not be described as implemented merely because a link or policy document exists.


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


## 3.21 Standards and operational-reference validation — 23 December 2026

This validation adds primary-source checkpoints to the research register; it does not assert ULMS conformance or legal compliance.

- **Open edX architecture:** the official architecture guide describes the LMS and Studio, independently deployed applications and React micro-frontends communicating through documented APIs. ULMS application: preserve bounded domain APIs and reusable frontend platform primitives while keeping the agreed ULMS backend stack. https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html
- **1EdTech interoperability research:** the standards portal distinguishes higher-education data exchange, secure tool integration, competency frameworks, assessment exchange, learning analytics and portable credentials. ULMS uses these as reference models only and develops its own corresponding technologies. Compatibility profiles are optional and isolated. https://standards.1edtech.org/ and https://www.1edtech.org/standards/open-badges
- **QTI 3.0:** the official overview covers exchange of assessment items, tests, scoring/response-processing information and results. Application: assessment import/export acceptance, accessibility and preservation of scoring semantics. https://www.imsglobal.org/spec/qti/v3p0/oview/
- **Open Badges / CLR:** 1EdTech describes signed, verifiable learner achievements and bundled longitudinal records. Application: credential issuance and transcript export must retain issuer, learner, achievement criteria, evidence and verification status. https://www.1edtech.org/standards/open-badges and https://www.1edtech.org/standards/clr
- **Accessibility:** WCAG 2.2 is a W3C Recommendation; W3C reported its approval as ISO/IEC 40500:2025. Application: use WCAG 2.2 AA as the target for all user-facing workspaces, with keyboard/focus, target size, authentication, error identification, reflow and assistive-technology testing. https://www.w3.org/TR/WCAG22/ and https://www.w3.org/press-releases/2025/wcag22-iso-pas/
- **Application security:** OWASP ASVS 5.0.0 is the current stable ASVS version identified by the official project. Application: convert applicable requirements into traceable controls and security tests for the React client, NestJS APIs, identity, integrations and operations. https://asvs.owasp.org/
- **Cybersecurity governance:** NIST CSF 2.0 supplies a risk-outcome taxonomy for governing, identifying, protecting, detecting, responding and recovering. Application: map ULMS control owners, evidence and remediation to CSF outcomes; it is not a substitute for detailed technical control baselines. https://www.nist.gov/cyberframework
- **Observability:** OpenTelemetry defines vendor-neutral generation, collection and export of traces, metrics and logs; it is not itself an observability backend. Application: standardize instrumentation and context propagation, then select a supported backend and build MAD's operational views from governed telemetry. https://opentelemetry.io/docs/what-is-opentelemetry/
- **MongoDB transactions:** MongoDB documents ACID multi-document transactions on replica sets and sharded clusters. Application: use transactions for genuinely multi-document invariants, keep transaction callbacks retry-safe, and prove behavior with replica-set integration tests rather than mocks alone. https://www.mongodb.com/docs/manual/core/transactions/

### Canadian and Quebec privacy implementation notes

ULMS deployment and data-controller roles must be reviewed by qualified privacy counsel for each institution and jurisdiction. For Quebec operations, maintain a Law 25 implementation register for privacy governance, privacy impact assessments where required, privacy by default, cross-border disclosures, incident response and data-subject rights. For applicable federal commercial activities, assess PIPEDA obligations. Do not treat one jurisdiction's consent, retention or breach rule as a universal default. Record legal basis, responsible institution, data residency, subprocessors, purpose, retention, access/correction/deletion/export rights and evidence for each data flow. AI-enabled decisions affecting learners require documented risk assessment, transparency, meaningful human review and contestability where applicable.

### Validation boundaries

1. The presence of a standard in this document is research evidence, not a conformance claim.
2. A UI or API field named after a standard is not an implementation of that standard.
3. Legal applicability depends on controller/processor role, institution, location, activity and data category; obtain institution-specific legal review.
4. Every adopted requirement must map to module IDs, versioned implementation decisions, automated tests, operational evidence and a review date.


## 23 December 2026 — additional official-source validation

The following clarifications strengthen the global research baseline and are implementation guidance, not legal advice or conformance claims.

### Education quality and institutional governance

- **ISO 21001:2025, second edition (published July 2025),** is the current Educational Organizations Management Systems standard identified by ISO; it replaces the withdrawn 2018 edition. Map institutional quality objectives, learner/stakeholder needs, process ownership, documented information, evaluation and continual improvement to the quality/accreditation, reporting, records and governance workstreams. ULMS should support evidence and workflow traceability rather than claim that software alone makes an institution ISO-certified. https://www.iso.org/standard/21001

### Payment security

- **PCI DSS** defines baseline technical and operational requirements for entities that store, process or transmit payment account data, or can affect the cardholder-data environment. The PCI SSC publication describes v4.0.1 as a limited revision to v4.0. ULMS should prefer provider-hosted/tokenized payment capture so the platform avoids storing cardholder data; scope the actual PCI assessment to the provider/institution architecture and use a qualified assessor where required. Never place PAN, CVV or authentication data in application logs, analytics, general-purpose audit metadata or support tickets. https://www.pcisecuritystandards.org/standards/PCI-DSS/ and https://blog.pcisecuritystandards.org/just-published-pci-dss-v4-0-1

### United States education records

- **FERPA** applies to covered U.S. educational institutions and protects education records; the U.S. Department of Education explains that rights transfer to the student when they turn 18 or attend a postsecondary institution at any age. ULMS therefore needs institution- and jurisdiction-aware disclosure, consent/exception handling, guardian relationship rules, access logging and rights-holder resolution. Do not apply FERPA globally or assume a parent automatically retains access to a postsecondary student's records. https://studentprivacy.ed.gov/faq/what-ferpa

### Quebec privacy controls — operational distinctions

- The Commission d'accès à l'information du Québec describes privacy impact assessments for information-system projects involving personal information and cross-border communications. For private-sector organizations, cross-border disclosures require an assessment of sensitivity, purpose, safeguards and the recipient jurisdiction, and a written agreement; public bodies have their corresponding obligations under the public-sector access/privacy statute. Privacy-by-default requirements also have scope and exceptions, so do not encode them as an undifferentiated rule for every internal or institutional workflow. https://www.cai.gouv.qc.ca/protection-renseignements-personnels/sujets-et-domaines-dinteret/principaux-changements-loi-25 and https://www.cai.gouv.qc.ca/protection-renseignements-personnels/information-entreprises-privees/utilisation-communication-renseignements-personnels

### AI governance in education

- The EU AI Act Annex III identifies certain education and vocational-training AI uses as high-risk, including systems used for admission/access decisions, assignment to educational institutions and evaluating learning outcomes where the statutory conditions apply. This is not a blanket classification of every AI feature in an LMS. ULMS must inventory each AI use case, intended purpose, affected people, decision impact, human oversight, transparency, logging, risk controls and applicable jurisdiction before enabling it. https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689

### MongoDB deployment and transaction design

- MongoDB confirms that multi-document transactions require a replica set or sharded cluster; standalone deployments do not support them. Its production guidance recommends treating transactions as a correctness tool for genuine multi-document invariants, not as a substitute for sound data modelling. ULMS acceptance must include real replica-set tests for atomic state + audit + outbox behavior, retries, duplicate delivery, rollback and tenant-boundary negative cases. https://www.mongodb.com/docs/manual/core/transactions/ and https://www.mongodb.com/docs/manual/core/transactions-production-consideration/

### Research-to-module traceability updates

- Map ISO 21001 evidence to quality/accreditation, institutional reporting, records management and governance.
- Map PCI DSS scope decisions to FIN payment orchestration, provider adapters, secrets, audit redaction and incident response.
- Map FERPA rights-holder logic to student/guardian identity, student records, transcripts, communications and controlled disclosure.
- Map Quebec privacy obligations to jurisdiction profiles, privacy impact assessment workflow, data-flow/subprocessor inventory, cross-border transfer agreements, privacy defaults, retention and rights-request processing.
- Map AI Act use-case assessment to admissions, progression, assessment, analytics and AI gateway modules; keep high-impact decisions subject to accountable human review.
- Map MongoDB transaction requirements to the shared persistence conventions, transactional outbox/inbox, migration discipline and replica-set integration acceptance.


### Hosting and infrastructure provider capability research — implementation update

- ULMS now has a provider-independent deployment architecture and a capability-based hosting-provider manifest policy. The provider-family catalogue currently recognises AWS, Azure, GCP, Cloudflare, Vercel, Netlify, GitHub Pages, Namecheap, Bluehost, Render, Railway and DigitalOcean.
- Treat provider names as catalogue identifiers only. A manifest must declare supported resource types and capabilities; static-site support must not imply Node.js/API, worker, private-network, database, queue, secrets or observability support. Runtime and managed-service claims require provider-specific adapter evidence, account verification and sandbox certification.
- Production deployment must remain gated by independent approval, current authorization, tenant-bound configuration, budget checks, network isolation, backup/recovery controls and prohibition of synthetic demo data. Provider credentials belong in a secret manager and must never be copied into manifests, source control or logs.
- The merged capability catalogue is policy/test evidence, not an implemented provider connector, live plan discovery service, infrastructure provisioner or deployment engine. Each adapter requires its own integration tests, credential lifecycle, idempotent provisioning, rollback/compensation, drift detection and operational telemetry before production use.
- Traceability: MAC-002/MAC-003/MAC-004, PLT-003, IAM-008, OPS deployment/backup/monitoring, developer integrations and hosting workspace. PR #1062 established provider-independent architecture; PR #1063 extended the capability catalogue and validation tests.

### Comparative platform architecture research — official documentation refresh, 2026-12-23

This refresh compares the extension and service-boundary patterns of Moodle, Open edX and Sakai. These are reference patterns, not proposed replacements for ULMS's approved React/TypeScript + NestJS/Fastify + MongoDB architecture.

#### Moodle — modular extension and external-service contract

- Moodle's official developer architecture describes a core surrounded by typed plugins, with common installation, upgrade, permission and configuration behavior managed consistently. Its External Services framework is used by both external integrations and Moodle's own AJAX/mobile clients.
- ULMS implication: keep module extensions behind versioned domain contracts, capability registration, permission checks, configuration validation and lifecycle hooks. Avoid allowing modules to reach into another module's persistence implementation. Treat OpenAPI/API contracts as the supported integration surface for web, PWA, mobile and external partners.
- References: https://docs.moodle.org/dev/Moodle_architecture and https://docs.moodle.org/dev/Web_services

#### Open edX — modular monolith, independently deployed services and micro-frontends

- Current Open edX architecture documentation describes a central platform supporting LMS and Studio, supplemented by independently deployed applications and React micro-frontends. Its stated direction is to separate capabilities behind stable, documented APIs where possible.
- ULMS implication: use domain boundaries and separately deployable workers/services where operationally justified, while keeping a coherent application shell and shared design system. Avoid turning every screen or module into a separately deployed service by default; service extraction should follow domain ownership, scaling, security and release needs.
- References: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html and https://docs.openedx.org/en/latest/developers/concepts/platform_overview.html

#### Sakai — shared kernel services and explicit request context

- Sakai's current developer guidance emphasizes shared kernel services for user management, authorization, content, session and scheduling. It places business rules in services rather than controllers/repositories, discourages request-specific state in singleton fields or ThreadLocal storage, and promotes reusable web components.
- ULMS implication: MAC/MAD and all domain modules should consume shared identity, authorization, audit, content, scheduling and event services rather than inventing local versions. Tenant, actor, locale and request context must be explicit and immutable across HTTP, worker and event boundaries.
- References: https://github.com/sakaiproject/sakai/blob/master/AGENTS.md and https://github.com/sakaiproject/sakai

#### 1EdTech interoperability — standards selection by institutional context

- The current 1EdTech standards portal groups Edu-API as higher-education academic enterprise data exchange, LTI as secure learning-tool launch and data exchange, QTI as assessment-content/results exchange, CASE as competency/standards frameworks, Caliper as learning analytics events, CLR and Open Badges as learner credentials, Common Cartridge as learning-content packaging, and OneRoster primarily as K–12 roster/gradebook interchange.
- ULMS implication: these are research references only. Build ULMS-owned university information models, secure tool delegation, assessment technology, competency engine, learning-event pipeline and credential registry. Do not depend on these specifications, their APIs or hosted services for core operation; any compatibility adapter is optional, isolated and separately approved.
- References: https://standards.1edtech.org/ , https://www.1edtech.org/standards/lti , https://www.1edtech.org/standards/qti and https://www.1edtech.org/workstream/analytics

#### Cross-platform architecture decisions

1. Preserve ULMS's approved technology choices; import proven boundaries and patterns, not upstream stacks or framework dependencies.
2. Keep a shared platform kernel for identity, tenant context, authorization, audit, events, content, scheduling, secrets and observability.
3. Make every module's API contract, authorization, audit behavior, event contract, lifecycle and UI state explicit and testable.
4. Build plugin/provider adapters through versioned capability contracts and conformance suites; do not allow arbitrary modules to bypass platform governance.
5. Keep ULMS-owned canonical contracts and domain engines authoritative. Research external interoperability specifications for design insights; implement optional import/export or protocol adapters only as isolated, replaceable edge components when explicitly required.
6. Continue to treat global module completion as an evidence gate: a catalogue item, route, policy, API endpoint or isolated test is only a partial increment until the complete tenant-safe user and operational lifecycle passes acceptance.


### Standards and assurance delta — verified official-source refresh, 2026-12-23

- **1EdTech standards selection:** the current standards portal explicitly identifies Edu-API for higher-education enterprise data, LTI for secure tool integration, OneRoster for K–12 roster/gradebook exchange, CASE for competencies, QTI for assessment exchange, Caliper for learning analytics, and CLR/Open Badges for portable credentials. ULMS should use these specifications only to understand ecosystem capabilities and design risks. Build its own bounded contexts, canonical contracts and domain engines; do not make these standards, their APIs or hosted services core dependencies. References: https://standards.1edtech.org/ ; https://www.1edtech.org/standards/edu-api ; https://www.1edtech.org/standards/lti
- **Open Badges 3.0:** the current final specification is version 3.0, document version 1.4.5, issued 2026-06-29. Credential services should plan for verifiable credentials and portable achievement records, with issuer identity, evidence, status/revocation and verification lifecycle. Reference: https://www.imsglobal.org/spec/ob/v3p0
- **QTI 3.0 research:** its assessment-item, test, response-processing, result and accessibility concepts can inform ULMS's independent assessment engine. QTI import/export, if ever needed, is optional edge compatibility—not the native assessment model or a runtime dependency. Reference: https://www.imsglobal.org/spec/qti/v3p0/impl/
- **Accessibility:** use W3C WCAG 2.2 as the baseline for the responsive web, PWA and specialist consoles. Combine automated checks with manual keyboard, focus, screen-reader, zoom/reflow and cognitive-accessibility testing. Reference: https://www.w3.org/TR/wcag/
- **Application security:** use OWASP ASVS 5.0.0 as a traceable verification catalogue for web/API security requirements; link requirements to tests, threat models and release evidence rather than treating a passing static scan as complete assurance. Reference: https://asvs.owasp.org/
- **Cybersecurity governance:** map governance and operational controls to NIST CSF 2.0's Govern, Identify, Protect, Detect, Respond and Recover functions. Reference: https://www.nist.gov/publications/nist-cybersecurity-framework-csf-20
- **Operational telemetry:** use OpenTelemetry instrumentation for traces, metrics and logs, but remember OTel is not the storage or dashboard backend. MAD needs real instrumented signals, a supported telemetry pipeline, access controls, retention and SLO/error-budget semantics. Reference: https://opentelemetry.io/docs/what-is-opentelemetry/
- **MongoDB transaction boundary:** use multi-document transactions only for invariants that genuinely span documents/collections; transactions require replica-set or sharded deployment, and transaction retry/timeout/size constraints must be covered by integration acceptance. References: https://www.mongodb.com/docs/manual/core/transactions/ and https://www.mongodb.com/docs/manual/core/transactions-production-consideration/
- **Education AI risk:** classify AI use cases individually. EU AI Act Annex III identifies certain education uses such as admissions, assignment, evaluation of learning outcomes and level assessment as high-risk categories. General-purpose study assistance or administrative summarization is not automatically equivalent; apply the legal criteria and human oversight to each use case. Reference: https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng
- **Education quality management:** ISO 21001:2025 (second edition, published July 2025) is the current educational-organizations management-system reference. Use it for institutional process, learner/stakeholder needs and continual improvement governance, not as a software certification shortcut. Reference: https://www.iso.org/standard/21001

### Implementation traceability update — MAC deployment lifecycle work

- PR #1066 remains a **draft** and is not included in the 91-module completed count. Its proposed increment adds a deployment-operation state policy, tenant-scoped persistence through the shared tenant collection boundary, optimistic version checks, idempotency uniqueness, worker lease fencing, a migration and a replica-set integration test that is skipped when the dedicated test URI is not configured.
- A collision was identified with draft PR #1064: both branches initially claimed migration version 0058 and edited the migration registry. The #1066 branch was corrected to migration **0059** and the registry import/entry now references 0059. The current #1066 head has successful CI, CodeQL, API container-image, dependency-review and repository-governance workflow runs. This verifies the current branch's configured CI, not production deployment acceptance or completion of MAC hosting/deployment orchestration.
- Required next gates: reconcile/rebase after #1064's provider-registry migration lands; add authenticated controller/authorization and audit integration; verify tenant context and actor binding; execute the replica-set integration test against a real test URI; verify idempotent create replay semantics and transaction/outbox behavior; then browser/API acceptance of the MAC lifecycle. Do not mark MAC deployment complete until provider adapters, approvals, secrets, budget/policy checks, provisioning, rollback, drift detection and live telemetry are exercised end-to-end.


## Architecture decision — independent ULMS technology ownership (2026-12-23)

**Decision:** ULMS develops, owns, operates and evolves its own core technologies. External education platforms, standards organisations, hosted APIs and vendor services are research inputs and optional compatibility targets only. Core ULMS workflows must not require a third-party education API, SaaS identity provider, analytics service, credential issuer, assessment engine or learning platform to function.

### What independence means

1. **Own the platform kernel:** ULMS owns tenant context, identity/session lifecycle, authorization (RBAC/ABAC), policy evaluation, audit, secrets interfaces, event contracts, scheduling, workflow execution and observability conventions.
2. **Own domain engines:** ULMS owns academic structure, admissions, registration, curriculum, learning delivery, assessment, grade moderation, results, transcripts, people, finance, library, communications, records, research, facilities and institutional quality workflows.
3. **Own data and contracts:** ULMS owns canonical MongoDB data models, migrations, indexes, internal APIs, OpenAPI specifications, event schemas, versioning, retention and tenant-isolation rules. External schema names or payloads must not become canonical internal models by default.
4. **Own analytics and credentials:** ULMS owns event collection, taxonomy, processing, storage, query, dashboards and credential issuance/verification/revocation. Caliper and Open Badges/CLR may inform optional export/import mappings; ULMS does not depend on their hosted services.
5. **Own assessment and content:** ULMS owns question/item banks, test assembly, delivery, timing, accommodations, scoring, moderation, feedback, attempt records and content packaging. QTI-like formats may be implemented as optional import/export compatibility profiles, not as the assessment runtime.
6. **Own tool and integration security:** ULMS owns its internal app-launch/session grants, API gateway, OAuth/OIDC authorization server capabilities where in scope, webhook delivery, signing, replay protection, quotas and provider adapters. LTI-like or other partner protocols are optional edge adapters.
7. **Own device/offline operation:** ULMS owns the PWA, local data model, device identity, encrypted local persistence, durable mutation queue, sync protocol, conflict resolution and device revocation. Cloud services must not be required for local work already authorised and cached.
8. **Own platform operations:** MAC owns tenant/platform configuration, policy, environment references, deployment orchestration and provider-neutral resource plans; MAD reads governed first-party telemetry and operational aggregates. External hosting providers are replaceable execution targets, not the control plane.
9. **Open-source research is not dependency adoption:** study source code, architecture, algorithms, threat models, test suites and UX patterns. Before copying or adapting code, perform license, provenance, security and maintenance review. Prefer independent implementation from requirements when licensing or long-term control is uncertain.
10. **Optional compatibility boundary:** standards conformance, data import/export and external connectors live behind versioned adapters. They can be disabled or replaced without disabling the ULMS core.

### Reference-to-owned-technology map

| External reference used for research | ULMS-owned capability to build |
|---|---|
| Moodle / Open edX / Sakai | ULMS modular domain kernel, learning delivery, course authoring, plugin lifecycle and specialist workspaces |
| Edu-API / OneRoster | ULMS canonical institutional and academic information model, registry services and controlled data exchange |
| LTI | ULMS secure tool registration, launch grants, scoped delegation and isolated integration gateway |
| QTI | ULMS assessment authoring, item bank, test runtime, scoring and result lifecycle; optional exchange parser/exporter |
| Caliper | ULMS first-party learning event taxonomy, event pipeline, analytics warehouse/read models and governance |
| Open Badges / CLR | ULMS credential registry, issuer controls, evidence, verification, status and revocation |
| OIDC / OAuth / SAML / SCIM | ULMS-owned identity, sessions, authorization and provisioning core; optional federation/compatibility adapters |
| OpenTelemetry | ULMS-owned telemetry instrumentation conventions, collectors/pipeline configuration, storage integration and MAD dashboards |
| Cloud vendors (Vercel, AWS, Azure, GCP, Namecheap, Bluehost, etc.) | ULMS MAC provider-neutral deployment planner and separately certified provider drivers |

### Independence acceptance gates

- Core user journeys pass with external education-platform connectors disabled and without external education API credentials.
- Internal services use ULMS-owned versioned contracts and canonical data models.
- Every external adapter can be disabled, replaced or upgraded without schema leakage into core domains.
- Identity, authorization, tenant context, audit and event delivery work with first-party implementations; federation is optional.
- Assessment, analytics and credentials continue operating when external standards services are unavailable.
- Offline work, sync and conflict recovery are demonstrably first-party and tenant-safe.
- Provider adapters declare capability evidence; no static-hosting capability is inferred to imply API, worker, database, queue or private-network support.
- Security, accessibility, privacy, performance, backup/restore and disaster-recovery evidence is required for production acceptance.

**Implementation consequence:** revise all roadmap and code reviews so a standards/API integration is not counted as delivery of the underlying ULMS technology. A module is complete only when its first-party lifecycle works, is tenant-safe, is observable, is tested and has operational acceptance evidence. Compatibility adapters are separate increments.
