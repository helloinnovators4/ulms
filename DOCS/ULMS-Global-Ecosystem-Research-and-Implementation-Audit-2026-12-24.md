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
