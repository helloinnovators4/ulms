# ULMS independent native technology ownership decision

**Decision date:** 2026-12-23  
**Applies to:** the complete ULMS ecosystem, all 91 atomic modules and all 16 workstreams  
**Status:** architecture decision; implementation and module acceptance remain separate gates

## 1. Decision

ULMS will independently design, build, operate, secure and evolve its own education-platform technologies. ULMS must not depend on another LMS, education vendor, standards body's hosted API, proprietary integration service or third-party learning platform to execute its core academic, learning, assessment, analytics, credential, identity or institutional workflows.

The previous shorthand that ULMS should "use Edu-API, LTI, QTI, Caliper, Open Badges or CLR" is superseded by this decision when it implies calling another party's API or making another party's platform a runtime dependency.

International standards, specifications, public research, open-source source code and competitor products may be studied as engineering references. They are not ULMS runtime authorities. ULMS owns its canonical data, identifiers, domain rules, protocol implementations, execution services, user experiences, keys, operational controls and product roadmap.

## 2. Meaning of independence

Independence means:

1. Core user journeys continue to operate when all external education-platform APIs and vendor integrations are unavailable.
2. ULMS owns its canonical domain models, service contracts, event envelopes, identifiers, validation rules and versioning policy.
3. ULMS controls identity, tenant context, authorization, assessment execution, scoring, academic records, analytics, credentials and audit.
4. ULMS can deploy, monitor, back up, restore, migrate and evolve its ecosystem without another LMS or standards vendor operating a required control plane.
5. External connectivity is implemented only through optional, replaceable adapters controlled by ULMS institutions and administrators.
6. Compatibility formats are boundary concerns: importing/exporting a file or implementing a published wire format does not transfer authority over ULMS data or workflows to an external provider.

Independence does not mean inventing every cryptographic primitive, database, browser standard or network protocol. Use mature, reviewed foundational technology where appropriate; own the education-domain technology and its operational lifecycle.

## 3. Standards and external products: research-only or optional boundary compatibility

The following are engineering references, not required external API dependencies:

| Research reference | Capability ULMS owns | Independence rule |
|---|---|---|
| Edu-API | Institutional academic data model and exchange service | ULMS academic registry is authoritative; no Edu-API host is required |
| LTI | Tool registration, trust, launch, scoped capabilities and extension runtime | Build ULMS-native tool protocol and runtime; optional LTI compatibility only if explicitly approved |
| QTI | Item bank, question model, test authoring, delivery, scoring and results | Build native assessment engine; QTI may be an import/export format, not a required execution service |
| Caliper | Learning activity event envelope, collection, processing and analytics | Build native event taxonomy and analytics pipeline; no Caliper endpoint is required |
| Open Badges / CLR | Achievement, credential, transcript and verification lifecycle | Build ULMS-owned credential and learner-record services; optional standards-compatible export only |
| CASE | Competency framework, rubric and outcome model | Build native competency graph and mapping services |
| Common Cartridge | Course/content packaging and import/export | Build native content package lifecycle; compatibility is optional |
| OIDC/OAuth and W3C credentials | Mature security and data-model foundations | Use reviewed standards/primitives where useful without outsourcing ULMS identity or credential authority |

A compatibility adapter must be separately deployed/configured, disabled by default where it is not needed, permission-scoped, audited, rate-limited, versioned and removable without breaking core workflows. No direct third-party API call may be introduced into a domain service as a hidden dependency.

## 4. ULMS-owned technology portfolio

### 4.1 Institutional and academic data technology

Build the ULMS Institutional Core:
- canonical tenant, institution, campus, faculty, school, department and organizational hierarchy;
- academic calendar, term, programme, curriculum, course, offering, cohort and section models;
- admissions, applications, eligibility, enrollment, registration, progression and standing engines;
- effective-dated records, immutable academic history, policy evaluation and lifecycle orchestration;
- native academic data exchange contracts, versioning, validation and change events.

### 4.2 Native learning technology

Build:
- course authoring and versioned content lifecycle;
- learning paths, lessons, learning objects, resources and reusable content;
- learner/instructor workspaces, activities, assignments and submissions;
- discussion, collaboration, attendance and feedback services;
- accessibility-aware content rendering and learner experience;
- ULMS-owned tool/extension runtime with signed manifests, explicit capabilities, tenant-scoped permissions, resource limits, sandboxing, lifecycle and audit.

### 4.3 Native assessment and examination technology

Build an end-to-end assessment platform:
- question/item bank and metadata taxonomy;
- native item-definition schema and item version lifecycle;
- test blueprinting, assembly, randomization and controlled variants;
- browser/device delivery engine and secure examination sessions;
- autosave, submission integrity, accommodations and accessibility;
- deterministic scoring, rubric-based human marking and moderation;
- appeals, re-marking, result approval and immutable publication;
- question analytics, item quality, psychometrics and assessment security.

Do not require an external assessment vendor or external QTI service to author, deliver, score or publish ULMS assessments.

### 4.4 Native learning intelligence and analytics

Build the ULMS Learning Intelligence Platform:
- first-party event taxonomy and schema registry;
- tenant/user/device/service-bound event identity and correlation;
- event ingestion, validation, durable storage and replay;
- stream/batch processing and governed metric definitions;
- source lineage, quality checks, cohort privacy thresholds and access policies;
- dashboards, intervention signals, reporting and exports;
- retention, deletion, consent/purpose enforcement and audit.

Analytics must consume ULMS-owned domain events and approved data products. External analytics services must not be required for learning progress, institutional reporting or MAD.

### 4.5 Native credentials and lifelong records

Build:
- achievement and competency registry;
- degree, certificate, micro-credential and transcript issuance;
- issuer authority and signing-key lifecycle;
- tamper-evident credential envelope and verification engine;
- status, expiry, suspension, revocation and re-issuance;
- learner-controlled presentation, disclosure and export;
- comprehensive longitudinal learner record with provenance and issuer attribution.

ULMS remains the source of truth. Optional credential export/verification formats must not require an external wallet or issuer API for native ULMS operation.

### 4.6 Identity, security and trust

Build and own:
- institution and tenant identity lifecycle;
- session, federation, MFA and recovery policies;
- RBAC/ABAC and policy decision/enforcement points;
- privileged access, approvals, step-up and break-glass;
- workload identities for workers, scheduled jobs and agents;
- tenant-bound service-to-service trust;
- secret references, key management, rotation and revocation;
- privacy-aware immutable audit and evidence lifecycle.

No client-supplied tenant ID, role, identity claim or event metadata is authoritative without trusted server-side verification.

### 4.7 Integration, developer and extension technology

Build ULMS Integration Fabric:
- provider-neutral adapter SDK and registry;
- versioned internal API and event contracts;
- signed webhook producer/consumer with replay defense;
- durable outbox/inbox, retries, idempotency and dead-letter workflows;
- API credentials, scopes, quotas and revocation;
- developer portal, SDK generation, sandbox and conformance test harness;
- extension manifests, capability grants, sandbox execution and upgrade/rollback.

The integration fabric is an optional edge of the ecosystem, not a dependency for first-party workflows.

### 4.8 Offline, device and synchronization technology

Build:
- ULMS Device SDK and device registration/trust;
- tenant/user-partitioned local data storage;
- durable mutation queue, replay, idempotency and resumable sync;
- conflict detection, policy-based resolution and user review;
- offline authorization expiry, local data purge and revocation;
- explicit conflict rules for grades, identity, enrollment, attendance and finance.

Never use generic last-write-wins for authoritative academic, identity or financial records.

### 4.9 MAC, MAD and platform operations

MAC owns platform configuration and privileged control. MAD presents evidence-backed platform state. Both use shared policy, audit and tenant foundations.

MAC must govern tenants, environment configuration, secret references, integration settings, deployment targets, demo-data isolation, security policy and platform lifecycle. MAD must report tenant onboarding, service health, performance, resources, financial metrics, operational incidents and alerts. Neither console may bypass the platform's authorization or audit services.

## 5. Internal architecture and technical boundaries

- Frontend: React + TypeScript + Vite + Tailwind, responsive web/PWA, dedicated role/domain workspaces.
- Backend: Node.js + TypeScript + NestJS + Fastify, domain-owned modules, REST/OpenAPI contracts, WebSockets and background workers.
- Data: MongoDB-native persistence, replica-set production topology, tenant-scoped repositories/indexes, versioned migrations and transactions.
- Reliability: transactional outbox/inbox, idempotent consumers, optimistic concurrency, bounded retries, durable jobs and observable failure states.
- Security: trusted tenant context, RBAC/ABAC, MFA/step-up, privileged approvals, workload identity and audit.
- Operations: environment separation, secrets, CI/CD, deployment adapters, monitoring, backups, restore drills and disaster recovery.

Domain services must depend on ULMS-owned interfaces and shared internal contracts, not on external platform clients. Third-party adapters must be isolated behind explicit ports, have contract tests and fail closed or degrade gracefully according to the domain's risk.

## 6. Workstream mapping

The independent-technology decision applies to all 16 workstreams:

1. Platform and tenant foundations — native tenant registry, configuration and lifecycle.
2. Identity and access — native identity/session/policy/trust control.
3. Academic administration — native academic registry and lifecycle.
4. Learning operations — native learning, content, activity and extension engines.
5. Grades and academic records — native gradebook, moderation, results and transcripts.
6. People — native student/staff profile and responsibility lifecycle.
7. Finance and payments — native fees, ledger, reconciliation and provider adapters.
8. Library — native catalogue, holdings, circulation and entitlements.
9. Communications — native messaging, notices, templates, preferences and delivery orchestration.
10. MAC — native privileged platform control plane.
11. MAD — native operational intelligence and observability dashboard.
12. Integration — native adapter, webhook and event fabric.
13. Developer ecosystem — native API, SDK, credential and extension lifecycle.
14. Offline and devices — native device trust and synchronization.
15. Operations and reliability — native deployment, monitoring, backup and recovery controls.
16. Analytics and search — native event intelligence, governed metrics, search and reporting.

This decision adds no new module count and does not change the canonical 91-module inventory. It changes the architecture and acceptance criteria used to implement those modules.

## 7. Implementation sequence and parallel delivery

Continue active module work in parallel, subject to shared-contract and migration ownership:

1. Freeze and publish the internal domain/event contract conventions and dependency rules.
2. Continue platform identity, tenant isolation, MongoDB migration/transaction, audit and outbox foundations.
3. In parallel, implement independent academic, learning, people, finance, library and communication vertical slices against those contracts.
4. Build native assessment and credential engines as first-party domains, not wrappers around external APIs.
5. Build the first-party learning event pipeline and analytics products; integrate MAD only with governed metric contracts.
6. Build the developer/extension runtime and optional compatibility adapters after security boundaries are accepted.
7. Complete offline/device sync after tenant identity, authorization, conflict and revocation contracts are stable.
8. Prove each module with unit, service, HTTP, cross-tenant negative, replica-set, browser, accessibility, security and operational acceptance.

Shared catalogue, migration registry, route registry and traceability files require a designated integration owner and serial merge/rebase discipline. Independent module implementation can proceed in parallel; conflicting shared-file edits cannot.

## 8. Mandatory acceptance rules

A technology is not considered delivered because its interface, schema, document, route or stub exists. Acceptance requires:
- real first-party implementation with no mandatory external education API;
- authenticated end-to-end workflow for the relevant roles;
- tenant-isolation and authorization negative tests;
- MongoDB migration/index/transaction evidence where applicable;
- idempotency, concurrency, retry, rollback and recovery tests;
- audit and observability evidence;
- browser/mobile/accessibility acceptance for user-facing workflows;
- operational deployment, backup and restore evidence where applicable;
- synchronized module catalogue, workstream traceability and documentation.

A compatibility adapter is accepted separately from the native engine. Its failure must not make the native capability unavailable.

## 9. Research sources

Use these as public research references and specification sources, not runtime dependencies:
- 1EdTech standards overview: https://standards.1edtech.org/
- LTI overview: https://www.1edtech.org/standards/lti
- QTI 3 implementation guide: https://www.imsglobal.org/spec/qti/v3p0/impl/
- Open Badges 3 implementation guide: https://www.imsglobal.org/spec/ob/v3p0/impl/
- Open edX architecture reference: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- MongoDB transactions: https://www.mongodb.com/docs/manual/core/transactions/
- OWASP ASVS: https://asvs.owasp.org/
- NIST Zero Trust Architecture: https://csrc.nist.gov/pubs/sp/800/207/final

## 10. Repository and status integrity

This architecture decision is being recorded in both ULMS repositories. It does not claim that the two repositories are synchronized, that any module is complete, that external conformance has been certified, or that a production deployment has passed acceptance.

Keep the canonical 91-module catalogue and 16-workstream execution register authoritative. Record implementation evidence by module ID, commit, exact-head CI, tests and acceptance result. Preserve unique files and history from both repositories during reconciliation; do not overwrite either tree wholesale.
