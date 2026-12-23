# ULMS global ecosystem research and dual-repository status — 2026-12-23

**Audit date:** 2026-12-23  
**Primary repository:** https://github.com/developulms/ulms  
**Companion repository:** https://github.com/helloinnovators4/ulms  
**Audit type:** research and repository-backed status reconciliation; not a legal, production-readiness or standards-conformance certification.

## Executive status

ULMS is a university-wide, multi-tenant institutional platform, not only a learning-management system. The 91-module scope spans 16 workstreams: platform/tenant foundations; identity/access; academic administration; learning; grades/records; people; finance; library; communications; Master Admin Console (MAC); Master Admin Dashboard (MAD); integrations; developer ecosystem; offline/device; operations/reliability; analytics/search.

### Repository status — keep the two baselines distinct

| Repository | Total modules | In progress | Planned | Fully accepted / verified |
|---|---:|---:|---:|---:|
| developulms/ulms (primary) | 91 | 91 | 0 | 0 |
| helloinnovators4/ulms (companion) | 91 | 75 | 16 | 0 |

These are catalogue planning labels, not implementation percentages. The primary's current mainline has all modules labelled In progress, but many are partial foundations or incomplete vertical slices. The companion retains 16 Planned modules. Do not copy primary status labels into the companion without reconciling actual files, module contracts, tests and acceptance evidence.

### Latest primary-repository milestone

Primary PR #1012 merged as `c4052927e234fe981e7568a44bdf0e10ff88030`, adding the PPL-001 tenant-scoped student-profile API/workspace vertical slice, migration 0055, service/HTTP/migration/frontend tests and docs. Its exact-head ULMS CI, CodeQL, Dependency Review, API container build and repository governance checks passed. This change is in the primary repository; it is not evidence that the companion has the same implementation. PPL-001 remains partial and unaccepted.

## Global research findings

### Higher-education interoperability

The 1EdTech standards ecosystem provides:
- **Edu-API** for higher-education organizations, courses, enrollments and outcomes exchange.
- **LTI 1.3 / Advantage** for secure tool launch and course/user context exchange.
- **QTI** for assessment item, test and result portability.
- **CASE** for competency and academic-standard frameworks.
- **Caliper Analytics** for learning-activity event vocabulary.
- **Common Cartridge** for content packaging and exchange.
- **Open Badges 3.0** for verifiable achievement credentials.
- **Comprehensive Learner Record (CLR 2.0)** for portable learner achievement records.

Primary sources: https://standards.1edtech.org/ ; https://www.1edtech.org/standards/edu-api ; https://www.1edtech.org/standards/lti ; https://www.1edtech.org/standards/qti ; https://www.1edtech.org/standards/case ; https://www.1edtech.org/standards/caliper ; https://www.1edtech.org/standards/common-cartridge ; https://www.1edtech.org/standards/open-badges ; https://www.1edtech.org/standards/clr

ULMS implication: keep ULMS domain IDs and trusted tenant ownership canonical; integrate external formats through versioned adapters. Do not claim certification without completing the relevant conformance process.

### European identity and privacy

The European Digital Identity Regulation establishes the framework for EU Digital Identity Wallets, user-controlled data sharing and electronic attestations: https://digital-strategy.ec.europa.eu/en/policies/eudi-regulation

GDPR principles include lawfulness, fairness, transparency, purpose limitation, data minimisation, accuracy, storage limitation, integrity/confidentiality and accountability: https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en

ULMS implication: student/staff profiles, transcripts, financial data, analytics, search and exports require purpose-aware access, minimum necessary disclosure, retention/deletion rules, and auditable access. Wallet integration must support selective disclosure and never replace the ULMS tenant identity model.

### Educational AI governance

EU AI Act Annex III identifies certain educational uses as high-risk, including specific admission/access decisions, learning-outcome evaluation, education-level placement and monitoring prohibited test behaviour: https://ai-act-service-desk.ec.europa.eu/en/ai-act/annex-3 and https://ai-act-service-desk.ec.europa.eu/en/education-and-vocational-training

ULMS implication: classify each AI feature by intended purpose; require risk assessment, human oversight, traceability and appropriate user-facing governance for applicable high-risk systems. Not every educational AI feature is automatically high-risk.

### Accessibility and interface

WCAG 2.2 is the current W3C Recommendation: https://www.w3.org/TR/WCAG22/

ULMS implication: apply accessibility across all 91 modules, role workspaces, MAC/MAD, multi-tab interfaces, forms, tables, charts and PWA/offline journeys. Combine automated checks with keyboard and assistive-technology testing. Preserve the approved responsive multi-card/multi-tab design.

### MongoDB and reliable events

MongoDB transactions provide atomic multi-document operations on replica sets and sharded clusters: https://www.mongodb.com/docs/manual/core/transactions/ . Production considerations: https://www.mongodb.com/docs/manual/core/transactions-production-consideration/ . Change Streams provide collection/database/deployment change notifications on replica sets and sharded clusters: https://www.mongodb.com/docs/manual/changestreams/

ULMS implication: transaction-dependent finance, grades, identity, lifecycle and audit flows require replica-set integration tests. Use idempotent event consumers and durable outbox/inbox processing; a standalone database test is not transaction acceptance.

### Observability and extensibility

OpenTelemetry is a vendor-neutral framework/toolkit for generating, collecting and exporting traces, metrics and logs; it is not the storage or visualization backend: https://opentelemetry.io/docs/what-is-opentelemetry/

Open edX provides useful architectural lessons on stable APIs, independently deployed applications and React micro-frontends: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html and https://docs.openedx.org/projects/edx-platform/en/latest/concepts/extension_points.html

ULMS implication: keep instrumentation separate from telemetry storage and MAD; use stable versioned domain APIs and extension boundaries without copying another platform's architecture or changing the approved ULMS design.

## Research mapped to the 16 workstreams

| Workstream | Required design implications |
|---|---|
| Platform and tenant foundations | Trusted tenant context, tenant lifecycle, configuration, policy, isolation and safe provisioning |
| Identity and access | OIDC, MFA/step-up, RBAC/ABAC, EUDI adapters, credential lifecycle and audit |
| Academic administration | Edu-API, CASE, academic calendars, curricula, admissions, enrollment and timetable dependency integrity |
| Learning operations | LTI, QTI, Common Cartridge, Caliper, content, assignments and assessment |
| Grades and academic records | Moderation, immutable grade history, result release, transcripts, Open Badges and CLR |
| People | Student/staff identity links, privacy, field-level access, consent/legal basis and retention |
| Finance and payments | Provider adapters, idempotency, ledger/reversal invariants, settlement and reconciliation |
| Library | Digital resources, circulation, reservations, entitlement and licensed-resource integration |
| Communications | Audience resolution, independent approval, localization, delivery, preferences and audit |
| MAC | Privileged platform control plane, tenant lifecycle, configuration, policies, environment/secret references and demo-data governance |
| MAD | Evidence-backed health, tenant activity, performance, resources, finance and alerts |
| Integration and orchestration | Versioned adapters, signed webhooks, durable events, retries and dead-letter handling |
| Developer ecosystem | Versioned APIs, credentials, quotas, SDKs and extension registry |
| Offline and devices | PWA, IndexedDB, tenant/user-isolated caches, durable sync, conflict handling and revocation |
| Operations and reliability | OpenTelemetry, SLOs, workers, backup/restore, incident response, deployment and rollback |
| Analytics, reporting and search | Privacy-aware event models, source-level authorization, secure exports, indexing and retention |

## Cross-repository implementation and reconciliation rules

1. Preserve unique implementation and test history in each repository. No blind mirror or force-overwrite.
2. Compare module IDs, API contracts, migrations, tests, UI routes, permissions and acceptance evidence.
3. Record per-repository status independently.
4. Only promote a module when the relevant API/UI workflow, tenant isolation, authorization, persistence, audit/outbox, failure handling and tests are verified.
5. MAC remains the platform control plane; MAD remains operational visibility.
6. Keep both visual documentation collections distinct but interconnected: master ULMS visual architecture and the 91-module programme visuals, including MAC, MAD and PWA/offline/device capabilities.

## Priority delivery lanes

- Whole-project frontend: replace generic API-pending shells with real domain-specific workflows, tied to trusted API and permission contracts.
- Communications: implement COM-001 persistence/controller/service, audience verification, independent approval, transactional audit/outbox, scheduler and COM-003 delivery handoff; align the frontend controls with the policy.
- People: extend PPL-001 privacy/consent/legal basis, authorized staff views, record lifecycle and browser acceptance; continue PPL-002/PPL-003.
- Finance: complete transactional FIN-002 ledger/reversal, FIN-003 payment lifecycle and reconciliation.
- MAC/MAD/Operations: finish environment/secret-reference orchestration and Vercel sync; add real telemetry ingestion, storage, alert state and MAD service/fleet views.
- Offline/device: turn OFF-003 policy into durable IndexedDB queue/replay, tenant/user isolation, conflict resolution and revocation.
- Analytics/search: connect ANA-004 to indexed tenant-authorized search and ANA-003 to durable export jobs/artifacts.
- Academic calendar: finish downstream dependency adapters, cancellation compensation and replica-set race/rollback acceptance.

## Acceptance caveat

This audit is a research and repository-status record. It does not certify legal compliance, standards conformance, production deployment or full module completion. Current companion catalogue status remains 75 In progress / 16 Planned; all module acceptance states remain evidence-dependent.

---
Audit prepared 2026-12-23.
