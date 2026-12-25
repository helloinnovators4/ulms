# ULMS whole-ecosystem global research and autonomous execution audit — 2026-12-25

**Scope:** 91 atomic modules, 16 workstreams, two independently governed repositories.
**Primary delivery:** `developulms/ulms`.
**Recovered companion:** `helloinnovators4/ulms`.
**Audit type:** source/documentation/repository metadata review plus current standards research. This is not a production, legal-compliance, certification or whole-module acceptance audit.

## 1. Executive findings

- The primary README describes a React/TypeScript/Vite/Tailwind web/PWA foundation; NestJS/Fastify API; MongoDB-native persistence; tenant/security foundations; partial academic, learning, finance, library, communications, people, analytics, MAC/MAD, offline and developer-platform work.
- The primary's authoritative `docs/modules/catalog.md` checkpoint dated 2026-12-25 says 91 modules: 91 In Progress, 0 Planned, 0 fully implemented and verified. This supersedes the older README summary dated 2026-12-22 (12 In Progress / 79 Planned), which is stale relative to the live catalogue. Status labels are not proof of implementation; 0 modules are accepted as complete.
- A large number of capabilities are partial vertical slices, policies, contracts, interfaces or test foundations. No module is promoted to complete merely because it has a route, screen, policy or green CI.
- The companion retains different source layout, API/security/Gradebook/replica-set acceptance history and package/toolchain. Its current catalogue independently reports 91 In Progress / 0 Planned / 0 fully implemented and verified; this is based on the companion's own live catalogue, not copied from the primary. Do not overwrite or blindly mirror either repository.
- Both repositories were visible through their respective connected GitHub accounts with admin/maintain/push permissions at this audit. Permission is not evidence of parity.
- The two package manifests are materially different: primary uses pnpm 10.17.1 and Node >=22; companion uses pnpm 9.15.0 and Node >=20.19. Keep each lockfile, workspace, scripts and CI model coherent.

## 2. Global research and design implications

### Higher-education and learning interoperability
- [1EdTech Edu-API v1.0](https://standards.1edtech.org/edu-api/specifications/standards/v1p0/) models persons, organisations, academic sessions, course offerings and enrolments for higher-education system exchange. ULMS should keep its own canonical domain model and implement Edu-API only as an optional edge adapter.
- [1EdTech standards portal](https://standards.1edtech.org/) provides research inputs for LTI, QTI, CASE, Caliper, Common Cartridge, Open Badges and CLR. These are optional compatibility targets, not mandatory ULMS runtime dependencies.
- [QTI 3.0 implementation guide](https://www.imsglobal.org/spec/qti/v3p0/impl/) informs accessible assessment-item/test interchange. ULMS must own assessment authoring, delivery, scoring, moderation and result lifecycle.
- [UCISA HERM](https://www.ucisa.ac.uk/Communities/Enterprise-Architecture/HERM) and [EDUCAUSE higher-education reference models](https://library.educause.edu/resources/2021/9/the-higher-education-reference-models) inform institutional capability decomposition, not product outsourcing.

### Security, tenancy and identity
- [MongoDB multi-tenant architecture guidance](https://www.mongodb.com/docs/atlas/build-multi-tenant-arch/) highlights that tenancy model choice depends on scale, isolation and data variability. ULMS acceptance must test tenant context end-to-end across HTTP, workers, events, caches, search, files, analytics and exports.
- [MongoDB ACID transactions](https://www.mongodb.com/docs/manual/core/transactions/) support multi-document atomicity on replica sets and sharded clusters. Use transactions where business invariants span documents; pair domain writes with transactional outbox and idempotent consumers.
- [OAuth 2.0 Security BCP RFC 9700](https://www.rfc-editor.org/rfc/rfc9700.html) informs secure OAuth deployments. Production identity still requires issuer/client configuration, token/session lifecycle, MFA/step-up, revocation and route-level authorization acceptance.
- [OWASP ASVS 5.0](https://github.com/OWASP/ASVS) provides a versioned, testable catalogue of application-security verification requirements; map applicable controls to API, web, identity, authorization, session, data protection and operational tests rather than claiming certification.
- [OWASP Multi-Tenant Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html) explicitly covers tenant-context injection, asynchronous work, cache/storage boundaries, noisy-neighbour controls, tenant onboarding/offboarding and audit gaps. Treat queue consumers, retry/dead-letter paths and scheduled jobs as first-class tenant boundaries.
- [OAuth 2.0 Security BCP RFC 9700](https://www.rfc-editor.org/rfc/rfc9700.html) is the IETF Best Current Practice published January 2025; use it as the OAuth security baseline alongside OIDC Core, PKCE, issuer/audience validation and current membership checks.
- [OpenTelemetry](https://opentelemetry.io/docs/what-is-opentelemetry/) provides vendor-neutral instrumentation and collection/export of traces, metrics and logs; it is not itself a storage/visualization backend. Keep MAD telemetry portable and preserve tenant/privacy boundaries in attributes and exports.
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) became ISO/IEC 40500:2025 in October 2025; use WCAG 2.2 AA as the engineering target, with manual keyboard, screen-reader and real-browser acceptance beyond automated scans.

- [OWASP multi-tenant security guidance](https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html) informs tenant boundary threat modelling and negative tests.

### Privacy, accessibility, AI and operations
- [GDPR principles](https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en) require purpose limitation, minimisation, accuracy, retention and accountability to be designed into data lifecycle and exports.
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) is the accessibility baseline for all role workspaces, workflows, forms, tables, dialogs and offline states; automated checks must be supplemented by keyboard and assistive-technology testing.
- [EU AI Act education guidance](https://ai-act-service-desk.ec.europa.eu/en/education-and-vocational-training) and [Annex III](https://ai-act-service-desk.ec.europa.eu/en/ai-act/annex-3) inform intended-purpose classification and human oversight for potentially high-risk education uses. Do not claim legal compliance from a checklist.
- [OpenTelemetry](https://opentelemetry.io/docs/what-is-opentelemetry/) informs traces, metrics and logs. MAD needs authoritative, tenant-safe telemetry, SLI/SLO evaluation, alert lifecycle and operational history—not fabricated counters.
- [NISO NCIP](https://www.niso.org/standards-committees/ncip), [NISO SIP](https://www.niso.org/standards-committees/sip) and [ISO 28560](https://www.iso.org/standard/85148.html) inform optional library circulation/RFID interoperability.
- Comparative engineering references: [Moodle architecture](https://docs.moodle.org/dev/Moodle_architecture), [Open edX architecture](https://docs.openedx.org/en/latest/developers/concepts/platform_overview.html), and [Sakai](https://github.com/sakaiproject/sakai). Reuse only after licence/IP review.

**Binding ULMS ownership rule:** core academic, learning, assessment, finance, library, identity, analytics, credentials, communications, integration, offline/device and governance capabilities remain first-party ULMS technology. Optional adapters must be replaceable and disabling all adapters must not disable native ULMS workflows.

## 3. Sixteen-workstream research and delivery map

| # | Workstream | Required native capability / acceptance focus |
|---|---|---|
| 01 | Platform and tenant foundations | Immutable tenant authority, provisioning lifecycle, configuration/policy registry, isolation tests |
| 02 | Identity and access | Native account/session lifecycle, OIDC integration, MFA, RBAC/ABAC, privileged access, audit |
| 03 | Master Admin Console (MAC) | Tenant/config/security/integration/deployment control plane, approvals, secret references, audit |
| 04 | Master Admin Dashboard (MAD) | Authoritative health, tenant activity, SLI/SLO, capacity, finance metrics, alerts |
| 05 | Admissions | Intake, application, eligibility, human review, offer, student provisioning and audit |
| 06 | Academic administration | Organisation, terms, curriculum, courses, offerings, enrolment, timetable and dependencies |
| 07 | Gradebook and records | Grading, moderation, immutable snapshots, release/revocation, transcripts and progression |
| 08 | Learning and assessment | Course space, content, activities, assignments, assessment runtime, feedback and telemetry |
| 09 | Finance and payments | Fees, invoices, balanced ledger, settlement, receipts, refunds, reversals, reconciliation |
| 10 | Library services | Catalogue, holdings, digital entitlements, circulation, holds, fines and licensing |
| 11 | Student services | Student lifecycle, advising, cases, support, documents, retention and privacy rights |
| 12 | Staff and faculty | Profiles, appointments, assignments, availability, workload and approval lifecycle |
| 13 | Communications | Announcements, audience authorization, templates, preferences, delivery, retries and receipts |
| 14 | Reporting and analytics | Governed events, metric lineage, privacy-safe queries, search and secure export artifacts |
| 15 | PWA and offline | Install/update, protected local persistence, durable sync, conflict resolution and revocation |
| 16 | Device SDK and integrations | Device trust, developer APIs, extension lifecycle, webhooks, provider adapters and orchestration |

## 4. What is implemented — evidence-based classification

### Present foundations / partial slices documented on primary
- **Frontend:** React/TypeScript/Vite/Tailwind shell, role navigation/workspaces, 91-module explorer, responsive/accessibility foundations, contract tests, MAC/MAD and PWA/device interface foundations.
- **Backend:** NestJS/Fastify API, OpenAPI, tenant-aware request context; academic hierarchy/calendar/curriculum/course/offering; admissions/enrolment; assessment/Gradebook/results slices.
- **Identity/security:** OIDC/PKCE/token validation foundations, tenant membership and authorization boundaries, RBAC/ABAC, privileged step-up/grants and audit components. Production IdP rollout and complete route/policy coverage remain gates.
- **MongoDB:** official driver foundation, tenant-scoped persistence boundary, versioned migrations, replica-set transaction wrapper and transactional outbox/dispatcher. CI replica-set tests are not production failover/restore acceptance.
- **Academic/learning:** partial lifecycle slices for admissions, calendars, courses, enrolment, Gradebook, results, learning assignments/submissions, attendance and discussions.
- **Finance:** deterministic read-only reconciliation policy and scholarship/waiver proposal foundations; durable billing/ledger/payment workflows remain incomplete.
- **Library:** catalogue/fines policy and workspace/API slices; full holdings, digital access and circulation lifecycle remain incomplete.
- **MAC/MAD:** privileged grants, audit, demo-data governance, tenant onboarding/health views and partial aggregate metric policies; full control-plane and authoritative operations remain incomplete.
- **People/communications:** profile, assignment, inbox/preferences, announcement and template foundations; full lifecycle/delivery remains incomplete.
- **Analytics/developer:** governed metric/search/export policies, API credential scope policy and event/outbox foundations; execution, artifacts, gateway and SDK lifecycle remain incomplete.
- **Offline/device:** PWA/local persistence/sync interface foundations and conflict-decision policy; durable replay, tenant/device trust and operational acceptance remain incomplete.

### Explicitly not accepted
The canonical register records 0/91 fully verified modules. Whole-module acceptance requires real authenticated end-to-end workflows, server-side authorization, tenant-isolation negative tests, persistence/migrations, audit/outbox, concurrency/rollback, browser E2E, accessibility, operational recovery and deployment evidence as applicable.

## 5. Parallel execution plan

1. **Security/data spine:** complete tenant-context propagation and deny-by-default authorization; inventory every route, worker, event, cache, storage, search and export boundary; replica-set cross-tenant/concurrency/rollback tests; production least-privilege roles.
2. **Identity and platform operations:** trusted IdP configuration, MFA/step-up/revocation; tenant provisioning; MAC config/secret control and Vercel drift/rollback design; MAD telemetry and incident workflows.
3. **Academic vertical:** admissions-to-student handoff; term/timetable dependency enforcement; learning content/assignment/assessment; Gradebook-to-record/transcript/progression.
4. **Finance and library:** durable double-entry ledger and compensating reversals; verified provider callbacks and idempotency; catalogue/hold/loan concurrency, digital entitlements and fines.
5. **People and communications:** staff/faculty appointment and assignment lifecycle; audience-safe announcements, scheduled delivery, retries and receipts; student support and records lifecycle.
6. **Analytics and developer ecosystem:** authoritative event pipeline, source authorization, search workers/indexing, query lineage, encrypted export artifacts, gateway quotas, SDK and extension lifecycle.
7. **Offline/device and resilience:** data classification, tenant/user/device-partitioned local storage, durable replay, explicit conflict decisions, revocation, backup/restore and disaster recovery.
8. **Frontend integration:** replace API-pending generic shells only when real contracts/permissions exist; add honest loading/empty/error/conflict/offline states; preserve responsive multi-card/tabbed design and keyboard accessibility.

Parallel work is dependency-aware: foundational security/data changes are shared prerequisites; domain work can proceed concurrently behind stable contracts. Do not introduce fake data or simulated successful mutations.

## 6. Repository execution and safety controls

- Primary and companion repositories both have confirmed connected-account write permissions at this audit; both default branches are `main`.
- Primary uses pnpm 10.17.1 / Node >=22; companion uses pnpm 9.15.0 / Node >=20.19. Their package manifests and code layouts are not interchangeable.
- Keep repository-specific branches, tests, lockfiles, migration numbering and CI. Port changes subsystem-by-subsystem with semantic adaptation; preserve companion-only security and replica-set evidence.
- Every PR must be checked at its exact head for mergeability, CI, CodeQL, dependency review and governance. Resolve migration collisions and branch conflicts before merge. Recheck post-merge workflows.
- No secrets, production environment variables, destructive database actions, production tenant changes or deployment credentials are to be invented or exposed. Production deployments remain credential- and acceptance-gated.
- A successful documentation commit or CI workflow is not whole-module acceptance. Keep the module count at 0 accepted until evidence supports promotion.

## 7. Immediate audit conclusion

The ecosystem has meaningful engineering foundations and many partial vertical slices, but the 91-module programme is not complete and is not production-accepted. The highest-leverage parallel stream is to finish the shared security/data/identity spine while continuing academic, learning, finance, library, MAC/MAD, people, communications, analytics, offline and developer work behind verified contracts.

**Next execution checkpoint:** reconcile the current open PR/branch inventory and exact-head checks, then choose the smallest dependency-ready implementation increments. Update both repositories' parity register only after corresponding code/test evidence is present.


## 8. Follow-up source audit — Gradebook academic-term dependency (2026-12-25)

The companion repository's Gradebook API currently creates assessments in a tenant transaction and appends an audit event in that transaction, but the inspected API source does not register assessment dependencies with an academic-term dependency registry. The companion repository has a frontend dependency workspace and shared response contract, but the API tree does not contain the corresponding dependency service/collection lifecycle found in the primary repository.

A related contract discrepancy requires resolution before porting the primary implementation: the companion frontend course-offering contracts expose `academicTermId`, while the inspected institutional-resource authorization projection and its strict migration allowlist expose `academicYear` and `termCode` as separate attributes. These may represent different persistence models; the audit does not assume they are interchangeable. Trace the authoritative course-offering read/write path and canonical term resource identity first, then implement registry persistence, migration/indexes, transaction coupling, audit/outbox behavior and replica-set cross-tenant tests using the companion architecture.

No companion backend assessment adapter is claimed complete. This is a source audit and an explicit implementation task, not a whole-module completion claim.
