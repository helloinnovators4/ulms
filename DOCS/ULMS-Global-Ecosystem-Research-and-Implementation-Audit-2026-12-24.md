# ULMS global ecosystem research and implementation audit — 24 December 2026

**Companion repository:** `helloinnovators4/ulms`  
**Primary implementation repository:** `developulms/ulms`  
**Canonical programme scope:** 91 atomic modules across 16 workstreams  
**Audit basis:** companion `main` README and PR metadata inspected on 2026-12-24, compared with the primary repository's current module catalogue and public primary-source research. This is not a production-readiness, legal-compliance, security-certification or standards-conformance statement.

## 1. Repository-specific truth

The companion repository is accessible and writable. Its README describes a narrower implementation than the current primary repository: a NestJS API foundation, bounded academic Gradebook workflows, OIDC and tenant/audit security foundations, MAC/MAD workspace foundations, and a static-shell PWA.

The README explicitly states that the repository is not production-ready. It also states that authenticated IndexedDB data, durable offline writes, tenant-aware replay, conflict resolution and the ULMS Device SDK/Local Bridge are not implemented. The bounded Gradebook is not a complete student records lifecycle or transcript service.

The current catalogue mirror PR #293 is still open and draft, was last based on an older 27 In progress / 64 Planned snapshot, and was reported non-mergeable when inspected. It must be reconciled with the primary repository's 24 December catalogue before merging. The primary repository currently records 91 In progress / 0 Planned / 0 whole modules fully implemented and verified. That primary count must not be copied as evidence that the companion repository has the same code or acceptance.

**Parity rule:** synchronize research, module IDs, scope, dependencies and acceptance criteria; port code only after file-by-file comparison, licence/provenance review and test adaptation; keep repository-specific CI, deployment and live-acceptance evidence separate.

## 2. Global research and ULMS-owned technology strategy

ULMS is to develop and own its internal services, schemas, protocols, engines and operational control planes. External standards and open-source projects are research inputs and optional interchange targets—not dependencies on another organisation's hosted API or runtime.

- **Higher education:** research 1EdTech Edu-API, OneRoster and LTI data models; own the canonical ULMS institutional model and use optional translation adapters only at the boundary.
- **Learning and assessment:** research QTI 3.x, Common Cartridge, CASE and Caliper; build ULMS-owned assessment, content, competency and telemetry engines with import/export validation.
- **Open-source learning platforms:** study Moodle, Open edX and Sakai for course delivery, extension points, plugins, assessment, content lifecycle and operations. Reuse only licence-reviewed code; do not copy their product assumptions or stack.
- **Credentials:** research Open Badges 3.0, Comprehensive Learner Record and W3C Verifiable Credentials 2.0. ULMS owns issuance policy, consent, signing keys, revocation/status and verification.
- **Identity/security:** apply OIDC/OAuth, PKCE, issuer/audience/nonce validation, key rotation, step-up authentication and workload identity. Map controls to OWASP ASVS 5.0 and API Security Top 10. Research SCIM-style provisioning without making it the authoritative institutional person model.
- **EU interoperability:** research EUDI Wallet education-qualification use cases and user-consented attribute disclosure; the institutional student record remains authoritative.
- **MongoDB-native platform:** tenant-scoped collections/indexes, replica-set transactions, migrations, idempotency, transactional outbox/inbox and change-stream consumers. Acceptance requires replica-set tests.
- **Events and observability:** research CloudEvents-style envelopes, schema versioning, idempotent consumers, replay/dead-letter controls and OpenTelemetry traces/metrics/logs. MAD consumes governed privacy-safe aggregates.
- **Deployment:** provider-neutral capability adapters for Vercel, Namecheap, Bluehost and future providers. MAC owns environment references, approvals, audit, provisioning state, drift and rollback; secrets remain in a broker.
- **PWA/device:** service workers, IndexedDB transactions and background sync are design inputs. Separate static asset caching from authenticated data; enforce tenant/user partitioning, revocation, replay idempotency and domain-specific conflict decisions.
- **Accessibility:** target WCAG 2.2 AA across responsive multi-card/tabbed workspaces, keyboard operation, focus management, semantic forms and assistive-technology/browser testing.

## 3. The 16 workstreams

| Workstream | Modules | Focus |
|---|---:|---|
| Platform and tenant foundations | 6 | Tenant context/isolation, lifecycle, configuration, policies, hierarchy, localization |
| Identity and access management | 8 | Authentication, MFA, RBAC, ABAC, privileged access, lifecycle, audit, secrets |
| Academic administration | 8 | Calendar, organization, curriculum, catalogue, offerings, admissions, progression, timetable |
| Learning operations | 8 | Course spaces, content, assessment, assignments, submissions, attendance, discussions, pathways |
| Grades and academic records | 5 | Gradebook, moderation, result release, transcript/record snapshots, credentials |
| Student, staff and faculty | 5 | Profiles, assignments, people records, documents, privacy and lifecycle |
| Finance and payments | 7 | Billing, ledger, payment events, settlement, scholarships/waivers, refunds, reconciliation |
| Library services | 5 | Resources, circulation, reservations, fines, digital access |
| Communication and notices | 5 | Notices, audience, inbox/notifications, preferences, delivery |
| Master Admin Console (MAC) | 5 | Tenant/platform control, configuration, security, integration and deployment governance |
| Master Admin Dashboard (MAD) | 5 | Health, tenant activity, performance, resources/finance, alerts |
| Integration and orchestration | 5 | Adapters, webhooks, events, payment/hosting, automation |
| Developer ecosystem | 4 | API contracts, credentials, SDKs, extensions |
| Offline and device capabilities | 5 | PWA, offline data, sync/conflicts, device identity, local bridge/SDK |
| Operations and reliability | 6 | Observability, incidents/alerts, backup/restore, deployment, workers, resilience |
| Reporting, search and data insights | 4 | Analytics, governed reporting, secure export, search |
| **Total** | **91** | **All workstreams remain in scope** |

## 4. Primary repository implementation snapshot (not companion acceptance)

The primary repository README and module catalogue describe partial foundations in React/TypeScript/Vite/Tailwind; NestJS/Fastify/OpenAPI; MongoDB-native tenant repositories, migrations, replica-set transactions and outbox; OIDC/PKCE, tenant context, RBAC/ABAC, privileged access and audit; academic calendar, hierarchy, curriculum, courses, admissions, assessment and records; finance/library/communications; MAC/MAD; integrations/developer APIs; analytics/search/export; and PWA/offline/device work.

These are not proof that the same code exists in this companion repository. The companion README separately records its bounded Gradebook and static-shell PWA limits. The primary's 91 In progress / 0 Planned / 0 verified status is a programme tracking classification, not a companion-repository delivery count.

## 5. Parallel execution and parity controls

Continue all 16 workstreams in dependency-aware lanes: tenancy/security; MAC platform control plane; academic and learning workflows; records/people; finance/library/communications; MAD/analytics; developer/integration/operations; offline/device; and complete frontend integration. Existing in-progress work remains active while partial and not-yet-built modules are started in parallel.

For every module, require:
- an owned implementation and versioned contract;
- tenant-safe authorization and privacy controls;
- transactional audit/outbox where required;
- meaningful API, unit, integration and browser/device tests;
- dependency and failure-mode handling;
- operational documentation and evidence;
- replica-set and live acceptance where applicable.

Do not count scaffolds, mocks, policy-only helpers, docs-only changes or a green generic CI run as a completed module. Do not weaken tenant isolation, audit, approval, privacy or production safety to make a check green.

## 6. Primary research references

- 1EdTech standards: https://standards.1edtech.org/
- Edu-API: https://www.1edtech.org/standards/edu-api
- QTI 3.0: https://www.imsglobal.org/spec/qti/v3p0/impl/
- Open Badges 3.0: https://www.imsglobal.org/spec/ob/v3p0
- W3C Verifiable Credentials 2.0: https://www.w3.org/TR/vc-data-model/
- EU Digital Identity Wallet: https://digital-strategy.ec.europa.eu/en/faqs/qa-digital-identity
- OWASP ASVS: https://owasp.org/www-project-application-security-verification-standard/
- OWASP API Security: https://owasp.org/www-project-api-security/
- MongoDB transactions: https://www.mongodb.com/docs/manual/core/transactions/
- MongoDB change streams: https://www.mongodb.com/docs/manual/changeStreams/
- OpenTelemetry: https://opentelemetry.io/docs/what-is-opentelemetry/
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- PWA service workers: https://web.dev/learn/pwa/service-workers
- PWA offline data: https://web.dev/learn/pwa/offline-data
- Open edX architecture: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html
- Moodle standards: https://docs.moodle.org/503/en/Standards

## 7. Audit limitations

This checkpoint records the evidence inspected on 24 December 2026. It does not claim exhaustive review of all files, code, licences, branches, standards or deployment environments. The companion repository needs its own module-by-module code, CI and acceptance reconciliation; research and catalogue parity must never be presented as code parity.

## 8. European digital identity and education credentials — research refinement

The European Commission's EUDI Wallet technical material describes a three-party ecosystem: wallet providers, trusted issuers and relying/service providers. Its Architecture and Reference Framework defines common protocols, schemas and trust infrastructure so wallets can store, present and verify identity data and electronic attestations. Education diplomas and professional qualifications are explicit use cases; the DC4EU large-scale pilot tested issuing and verifying education credentials across the European ecosystem.

**ULMS design consequence:** universities remain authoritative issuers for their own academic records. ULMS should own the registrar approval process, credential schema registry, issuer identity and key lifecycle, signing, status/revocation, consent capture and verification evidence. A learner-controlled wallet presentation should disclose only the requested attributes. Optional OpenID4VCI/OpenID4VP, W3C VC and mdoc compatibility modules belong at the interoperability boundary; ULMS's internal student record and credential ledger must work without any external wallet provider or hosted service.

Research sources:
- European Commission EUDI Wallet technical specifications and Architecture and Reference Framework: https://ec.europa.eu/digital-building-blocks/sites/spaces/EUDIGITALIDENTITYWALLET/pages/869793973/Technical+Specifications
- European Commission EUDI Wallet implementation and large-scale pilots: https://digital-strategy.ec.europa.eu/en/policies/eudi-wallet-implementation
- DC4EU education and professional qualification pilot: https://ec.europa.eu/digital-building-blocks/sites/spaces/EUDIGITALIDENTITYWALLET/pages/920064520/LSP-DC4EU
- EUDI credential issuance and verification profiles (OpenID4VCI/OpenID4VP): https://ec.europa.eu/digital-building-blocks/sites/spaces/EUDIGITALIDENTITYWALLET/pages/930451131/PID+Identification+Manual
- W3C Verifiable Credentials Data Model 2.0: https://www.w3.org/TR/vc-data-model/

## 8. Live delivery evidence refresh — 24 December 2026

The primary repository's canonical mainline catalogue contains 91 unique atomic module rows: 91 are classified In progress, 0 Planned, 0 fully implemented and verified. This is a programme tracking classification, not a claim that all 91 modules have a working implementation or production acceptance.

Primary PR #1085 merged as `aabf1aae2b999483930ac8c66e2696a65b65a719` after exact-head CI, CodeQL, dependency review, API-container and repository-governance checks passed. It hardens the HTTP tenant-context guard against malformed subject and membership claims (identifier bounds, maximum memberships, duplicate/sparse/decorated/custom-prototype array rejection, safe own-property reads and active-tenant membership validation). It is only a PLT-001 request-boundary increment, not complete tenant isolation or tenant lifecycle acceptance.

Primary PR #1086's recipient in-app preference enforcement had all five exact-head workflows pass, but its branch became seven commits behind main after #1085 merged and GitHub reported it non-mergeable. Its changes were reapplied on current main in primary PR #1087. At the latest checkpoint #1087 was open/draft and its five exact-head workflows had been queued; no merge or test pass is claimed yet. Companion PR #360 independently starts the same COM-005 preference capability but remains draft and requires its own CI and acceptance.

Primary MAC deployment worker work remains split across a stacked chain: privileged queue discovery/leases, credential broker boundary, worker identity binding, lease audit history, recovery policy and acceptance. These are policy/security slices; persistent polling, real provider execution, secret-manager integration, durable retry/dead-letter, rollback and staging acceptance remain open. No provider deployment is claimed.

## 9. Official research source updates

- 1EdTech Edu-API v1.0 final: https://standards.1edtech.org/edu-api/ and https://www.1edtech.org/standards/edu-api. Use the higher-education transactional data model to inform ULMS's own Institutional Registry and Academic Data Fabric; keep compatibility at optional boundaries.
- 1EdTech LTI 1.3: https://standards.1edtech.org/lti/ and https://www.1edtech.org/standards/lti. Research secure tool launch and service integration, while ULMS owns its native tool runtime and capability broker.
- QTI 3.0 and implementation guide: https://www.1edtech.org/standards/qti/index and https://www.imsglobal.org/spec/qti/v3p0/impl/. ULMS should own item authoring, item bank, exam delivery, scoring and moderation, with validated exchange support.
- Caliper Analytics: https://www.1edtech.org/standards/caliper. Research the learning-event vocabulary; retain ULMS control over source authorization, event retention and learning intelligence.
- Open Badges 3.0 and CLR: https://www.1edtech.org/standards/open-badges and https://www.1edtech.org/standards/clr. ULMS owns issuer authorization, keys, consent, evidence, status/revocation and verification.
- W3C Verifiable Credentials 2.0: https://www.w3.org/TR/vc-data-model/. Treat the data model as an optional portability profile, not an external source of truth for student records.
- EUDI Wallet Toolbox: https://digital-strategy.ec.europa.eu/en/policies/eudi-wallet-toolbox. Its Architecture and Reference Framework, reference implementation and technical standards cover issuer/wallet/relying-party exchange; education and professional qualifications are pilot use cases. ULMS should implement its own issuer/verifier and allow learner-controlled disclosure.
- MongoDB transactions and change streams: https://www.mongodb.com/docs/manual/core/transactions/ and https://www.mongodb.com/docs/manual/changestreams/. Replica-set integration remains required for transaction and event acceptance.
- OWASP ASVS 5.0: https://asvs.owasp.org/. Use it as a traceable security verification catalogue alongside API-specific and cross-tenant negative tests.
- OpenTelemetry: https://opentelemetry.io/docs/what-is-opentelemetry/. It provides telemetry instrumentation/collection/export, not the backend or dashboard; ULMS retains storage, privacy, retention and MAD control.
- WCAG 2.2 Recommendation: https://www.w3.org/TR/WCAG22/. Use it for keyboard, focus, touch-target, accessible-authentication and responsive acceptance.

## 10. Repository parity rules

Keep the 91 module identifiers, workstream boundaries, dependencies and architecture decisions aligned across repositories. Keep source-code implementation, migration state, CI, security evidence, deployment and live acceptance repository-specific. A catalogue or research mirror is not source-code parity. Port a module only after file-by-file comparison, dependency/migration review, tests and a separate exact-head CI run in the target repository.

## 11. Mainline implementation refresh — 24 December 2026

The primary repository has now merged three partial module increments:

- **PLT-001 / PR #1085:** merged as `aabf1aae2b999483930ac8c66e2696a65b65a719` after exact-head CI, CodeQL, dependency review, API-container and governance passed. It hardens the HTTP tenant-context membership boundary, not the entire tenant-isolation lifecycle.
- **COM-005 / PR #1088:** merged as `93ffe39f19ace03fb1ed9950222e28122d544a5a` after all five exact-head workflows passed. It enforces tenant-scoped recipient in-app preferences transactionally and records durable suppression events. External channel delivery, consent/version history, provider adapters and complete acceptance remain outstanding.
- **ANA-002 / PR #1090:** merged as `45913fa5b4bcaa2fec864e68610b744702d2fbc0` after all five exact-head workflows passed. It hardens metric-definition and first-party event privacy boundaries against hidden/accessor/symbol properties, malformed dimension arrays and sensitive field-name variants. Analytics execution, persistence, source authorization, aggregation, retention and MAD visualization remain outstanding.

The companion repository has now merged **COM-005 / PR #362** as `a0675e80893942a0b86c1666d8afad03b0b8c5e1`. Its exact-head ULMS CI (including unit/browser tests and a three-member MongoDB replica-set transactional rollback job), CodeQL, dependency audit and repository governance all passed. It adds authenticated tenant-context-bound preference GET/PUT APIs, strict tenant-scoped MongoDB persistence/migration, mandatory system notices, optimistic concurrency, audit/outbox, recipient-aware optional in-app suppression and an authenticated preference workspace. This is a partial COM-005 implementation, not external channel delivery or whole-module acceptance.

The earlier companion PR #360 is closed as superseded by #362. The earlier primary COM-005 branches #1086/#1087 are closed as superseded by #1088. Earlier analytics PRs #1081/#1082/#1089 are closed as superseded by #1090. Merged changes are on their respective repository mainlines; closure of superseded branches does not remove merged code.

## 12. Additional global security and event research

- **WebAuthn Level 3** became a W3C Recommendation on 25 August 2026. It defines public-key credentials scoped to a relying party, user-agent-mediated authenticator access and user-consent-preserving operations. ULMS should research passkey-based MFA and phishing-resistant privileged step-up while retaining account recovery, device revocation, session binding and institutional policy in ULMS-owned IAM. Sources: https://www.w3.org/TR/webauthn-3/ and https://www.w3.org/news/2026/web-authentication-an-api-for-accessing-public-key-credentials-level-3-is-now-a-w3c-recommendation/.
- **NIST SP 800-207 Zero Trust Architecture** emphasizes resource-focused protection and no implicit trust based on network location or asset ownership. ULMS should apply continuous subject, tenant, workload and device verification to API routes, async workers, integrations and device sessions. Sources: https://csrc.nist.gov/pubs/sp/800/207/final and https://pages.nist.gov/zero-trust-architecture/.
- **CloudEvents** provides a common event envelope for interoperable event metadata. ULMS can use its concepts as an optional wire-format profile while owning the internal event registry, schema evolution, delivery, replay, idempotency, privacy and tenant-scoped authorization. Sources: https://github.com/cloudevents/spec and https://www.cncf.io/announcements/2024/01/25/cloud-native-computing-foundation-announces-the-graduation-of-cloudevents/.

These are research inputs, not evidence that passkeys, a complete zero-trust control plane or CloudEvents-compatible event exchange has already been implemented or certified.

## 13. Canonical catalogue and parity state

Both repositories now expose the same 91 atomic module identifiers and the same 16 workstream structure. Both current module catalogues and frontend module-catalogue data record 91 In progress / 0 Planned; the companion live-acceptance register records 0 verified. This is a programme tracking classification only, not code parity or a claim that all 91 modules are implemented. The repositories retain distinct application architectures, toolchains, source trees, migrations and CI histories. Repository parity remains file-by-file and capability-by-capability, not wholesale mirroring.
