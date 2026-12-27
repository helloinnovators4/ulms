# ULMS Whole-Ecosystem Live Audit and Research Addendum — 2026-12-26

> Evidence checkpoint: 2026-12-26. This is a repository and research addendum, not a production-readiness declaration. A source file, route, policy helper, migration, test, draft PR or green CI run does not by itself complete a module.

## 1. Canonical programme status

The live canonical 91-module catalogue in the development repository contains 91 unique atomic module rows. All 91 are labelled **In progress**, 0 are labelled Planned, and 0 are marked fully implemented and verified. Production acceptance is 0. In progress includes partial foundations and active work; it is not a completion claim.

The canonical catalogue and the frontend module-catalogue data are separate artifacts that must remain synchronized. Status promotion requires module-specific acceptance evidence, not a documentation-only status edit.

## 2. Live dual-repository evidence

Both repositories were successfully retrieved through their connected GitHub accounts on 2026-12-26. Both report public visibility, default branch `main`, and administrative/push permissions for the respective connected account.

| Evidence | developulms/ulms | helloinnovators4/ulms |
|---|---:|---:|
| Default branch | main | main |
| Repository size reported by GitHub | 10,963 KB | 14,175 KB |
| Recursive tree entries | 1,296 | 567 |
| Frontend source files under apps/web/src | 297 | 102 |
| API source files under services/api/src / apps/api/src | 318 | 180 |
| Test-named files in recursive tree | 344 | 113 |
| Open PRs returned in first page | 26 | 12 |

The development repository uses `services/api`, while the recovered repository uses `apps/api`. Counts are repository-tree inventory only, not lines of production code, test pass counts, or feature completeness.

Both repositories show recent commits with matching commit subjects and close timestamps, but different commit SHAs. This does not establish identical trees or identical source history. The primary development repository uses `services/api`, `docs/`, and a broader monorepo layout. The recovered repository retains `apps/api`, `DOCS/`, additional historical documentation and legacy implementation. Preserve unique capability and test evidence in each repository.

The first returned open-PR page contains draft work in both repositories. Drafts must not be treated as merged delivery. Check PR head/base, exact-head CI, dependencies, conflicts and supersession before merging or closing anything.

## 3. Implementation evidence and limits

The development repository tree contains:
- React/TypeScript/Vite/Tailwind web workspaces, role navigation, domain workspaces, module catalogue and a substantial contract/accessibility test inventory.
- NestJS/Fastify API services and academic, admissions, enrollment, learning, finance, people, communications, MAC/MAD, integrations, device and operations domain paths.
- MongoDB infrastructure, migration and replica-set integration-test paths.
- CI, package manifests, workspace configuration and research/architecture documentation.

The recovered repository tree contains:
- A separate React web and NestJS API implementation.
- Bounded authenticated Gradebook/results workflows, OIDC/tenant-membership and audit foundations, MongoDB transaction/replica-set test history, MAC/MAD and PWA shell foundations.
- Extensive implementation-phase documentation and unique legacy security/database evidence.

These are evidence of implementation surfaces, not proof that every module is operational. The README and module catalogue explicitly describe outstanding integrations and acceptance gates. Do not claim a capability is live without exercising its real authenticated API, tenant-scoped persistence, UI journey and relevant failure paths.

## 4. Global research crosswalk and decisions

### Higher-education interoperability
Use 1EdTech Edu-API as a higher-education enterprise data interoperability target; LTI 1.3/LTI Advantage for secure learning-tool launches and assignment/grade services; QTI 3 for portable assessment items and tests; and Caliper/CASE/CLR/Open Badges where the domain requires them. Keep ULMS canonical models independent of external formats and implement versioned, tenant-authorized adapters. Do not claim certification without the relevant conformance process.

### Open-source platform benchmarking
Benchmark Moodle's extension/plugin ecosystem, Open edX's modular services and React micro-frontends, and Frappe Education/ERPNext's integrated student, course, fee, admission and staffing workflows. Reuse patterns and interoperability ideas, not foreign stack dependencies or wholesale code. Review each project's licence and dependency/security posture before any code reuse.

### Security and institutional sovereignty
Use OAuth 2.0/OIDC security best practices, least privilege, short-lived credentials, server-side issuer/audience/signature validation, key rotation/revocation, phishing-resistant MFA where available, and OWASP ASVS as a testable security baseline. Tenant identity must be derived from authenticated membership, not caller-supplied tenant identifiers. Re-establish authorization for workers, event consumers, caches, search, files and exports. Keep platform-wide administration separate from institutional roles.

### Data and operations
Use MongoDB transactions for bounded multi-document invariants, with tenant-scoped repositories, unique constraints, versioned migrations and controlled indexes. Use transactional outbox/inbox, idempotent consumers, bounded retries, dead-letter/replay controls and reconciliation for cross-service effects. OpenTelemetry provides portable traces, metrics and logs; it does not itself provide telemetry storage, alerting or operational SLOs. Require tested backup restores and measured RPO/RTO before declaring disaster recovery ready.

### Privacy, accessibility and EU context
Treat GDPR principles—purpose limitation, data minimisation, accuracy, storage limitation, integrity/confidentiality and accountability—as design inputs, with institution-specific legal review. Target WCAG 2.2 AA and verify with automated checks plus keyboard, screen-reader, zoom and mobile testing. Assess AI use cases by purpose and applicable EU AI Act requirements; admission/access, assessment or learner-evaluation use cases may carry heightened obligations. Do not label ULMS legally compliant without a formal assessment.

### Offline and device safety
PWA installability is not offline workflow readiness. Offline writes require data classification, tenant/device partitioning, encryption, expiry, explicit conflict policy, idempotent replay, revocation and audit. Do not persist bearer/refresh tokens in generic offline storage. Never use generic last-write-wins for official academic, identity or financial records.

## 5. Whole-ecosystem capability map

The research and delivery scope covers:
1. Platform core, tenancy, configuration and governance.
2. Identity, access, MFA, privileged operations and audit.
3. MAC control plane and MAD operational visibility.
4. Institutional hierarchy, campuses, faculties and departments.
5. Admissions, applicant management and enrolment.
6. Student information, identity lifecycle and records.
7. Programmes, curriculum, courses, terms and timetables.
8. Registration, attendance, progression and academic standing.
9. Learning content, course spaces and learning activities.
10. Assessment, item banks, exams, moderation and gradebook.
11. Results, transcripts, credentials and graduation.
12. Finance, billing, payments, scholarships and accounting.
13. HR, staff, faculty, workload and payroll integration.
14. Library, digital resources and research services.
15. Communication, announcements, messaging and notifications.
16. Student services and case management.
17. Research, grants, ethics and scholarly outputs.
18. Analytics, reporting, data governance and BI.
19. Integration marketplace, APIs, webhooks and adapters.
20. AI agents, workflow automation and human approvals.
21. PWA, offline synchronization and device management.
22. Hosting, deployment, secrets, backup and disaster recovery.
23. Developer platform, extension SDK and partner ecosystem.
24. Accessibility, localization and internationalization.

The 16 workstreams remain the parallel execution coordination layer; they do not replace the 91 atomic module register.

## 6. Parallel execution plan

- **Platform/security:** finish tenant-context propagation across HTTP, workers, events, persistence, caches, search and exports; route authorization inventory; production identity/session lifecycle; privileged worker identity; audit atomicity; secrets and key rotation.
- **MongoDB/operations:** verify least-privilege runtime and migration roles; run replica-set rollback, failover, retry, concurrency, uniqueness and cross-tenant negative tests; execute backup/restore drills.
- **Academic/student:** complete admissions-to-student handoff, curriculum/prerequisite rules, timetable dependencies, attendance, assessment, moderation, progression, appeals, results, transcripts, credentials and graduation.
- **Learning:** complete content delivery, resources, assignments, assessment, gradebook integration, feedback, discussions and LTI interoperability.
- **Finance/library/people:** complete authoritative ledger posting, payment settlement, refund/reversal and reconciliation; HR/staff lifecycle; library holdings, circulation, reservations, fines and licensing.
- **MAC/MAD:** persist the configuration control plane; implement vault-backed secret references, provider execution, Vercel drift/sync/rollback, hosting lifecycle and authoritative tenant/service/resource/financial telemetry.
- **Communications/analytics:** complete audience-safe durable delivery, consent/preferences, event lineage, authorized search, reporting and secure export delivery.
- **Offline/device/developer:** implement tenant/device-partitioned offline queues, encryption, idempotent replay, conflict UI, device registration/revocation, SDK and extension lifecycle.
- **Frontend/docs:** connect every workspace to real APIs, preserve honest unavailable states, complete browser/device E2E and WCAG verification, and maintain module and repository parity registers.

Work must proceed in parallel where dependencies permit. Security, tenant isolation, financial integrity, audit and required human approvals are non-bypassable gates.

## 7. Whole-module acceptance standard

A module is complete only when its scope, domain model, API contract, persistence/migrations/indexes, tenant and authorization controls, audit/events, idempotency/concurrency/failure recovery, unit/contract/integration tests, real MongoDB replica-set tests where applicable, browser E2E, accessibility, telemetry, runbook and synchronized documentation pass. Exact-head CI must pass. Production acceptance additionally requires live authenticated deployment and operational evidence.

## 8. Source register

- 1EdTech standards portal: https://standards.1edtech.org/
- 1EdTech Edu-API: https://www.1edtech.org/standards/edu-api
- 1EdTech LTI: https://www.1edtech.org/standards/lti
- 1EdTech security framework: https://www.1edtech.org/standards/security-framework
- QTI 3.0 implementation guide: https://www.imsglobal.org/spec/qti/v3p0/impl/
- Open edX architecture: https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html
- Moodle developer documentation: https://moodledev.io/
- Frappe Education: https://docs.frappe.io/education/introduction
- OAuth 2.0 Security BCP (RFC 9700): https://www.rfc-editor.org/rfc/rfc9700.html
- OWASP ASVS: https://owasp.org/www-project-application-security-verification-standard/
- OWASP Multi-Tenant Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
- MongoDB transactions: https://www.mongodb.com/docs/manual/core/transactions/
- OpenTelemetry: https://opentelemetry.io/docs/
- GDPR: https://eur-lex.europa.eu/eli/reg/2016/679/oj
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- EU AI Act education and vocational training: https://ai-act-service-desk.ec.europa.eu/en/education-and-vocational-training
- NISO NCIP: https://www.niso.org/standards-committees/ncip
- ISO 28560-1: https://www.iso.org/standard/85148.html

Research informs design; it does not establish certification, legal compliance, security assurance or production readiness.

## 9. Verified standards and regulatory refresh — 2026-12-26

This section records a fresh check against primary standards bodies and regulators. It supplements the earlier crosswalk; it does not certify ULMS or replace institution-specific legal/security review.

### 9.1 Browser authentication — IETF RFC 10017 / BCP 212

RFC 10017, OAuth 2.0 for Browser-Based Applications, is an IETF Best Current Practice published in August 2026. Its BFF pattern keeps OAuth access/refresh tokens server-side, uses a protected cookie session and forwards API requests through a controlled backend. The RFC strongly recommends BFF for business applications, sensitive applications and applications handling personal data. It also documents the higher operational/proxy burden, the need for explicit CSRF protection, secure/HttpOnly cookies, careful SameSite policy, strict outbound destination allowlists and the privacy implications of observing all proxied requests.

ULMS decision: add a formal threat-modelled architecture decision for the React web application and each institutional integration. Compare same-origin server-side sessions/BFF with a token-mediating backend; do not assume PKCE alone eliminates browser token theft. The decision must document token custody, session revocation, CSRF, XSS/CSP, cookie flags, origin/subdomain trust, refresh-token lifecycle, API audiences/scopes, proxy destination/method allowlists, rate limiting, telemetry redaction and privacy impact. The WordPress public OIDC client remains a distinct integration and must not be conflated with the first-party browser session design.

### 9.2 EU AI Act timeline and education use cases

The European Commission's current AI Act page confirms that the AI Act became applicable on 2 August 2026 subject to exceptions. Rules for high-risk AI use cases in Annex III sensitive areas, including education, have been extended to 2 December 2027 following the AI Omnibus entering into force on 27 July 2026. Annex III includes specified education uses such as admissions/access decisions and evaluation of learning outcomes. The Act also prohibits emotion recognition in workplaces and education institutions, subject to the precise statutory scope and exceptions.

ULMS decision: maintain an AI system/use-case inventory with intended purpose, affected users, provider/deployer role, data categories, human oversight, logging, transparency, AI literacy, risk classification and change control. Treat admissions ranking, learner evaluation, progression recommendations, exam monitoring and staff-management use cases as mandatory legal review triggers; do not assume all AI features are high-risk, and do not claim compliance based on this engineering register. Prohibit disallowed emotion-recognition use cases in education contexts.

### 9.3 Interoperability, assessment and accessibility

- 1EdTech Edu-API: target versioned adapters for higher-education transactional data exchanged between student information systems, learning platforms and campus services. Keep ULMS canonical domain models independent from external payloads and validate tenant authorization at adapter boundaries.
- LTI 1.3 / LTI Advantage: use for secure tool launch and permitted learning-service exchange; validate issuer, deployment, audience, message type, nonce/state and service scopes.
- QTI 3.0: use for portable assessment items/tests and results interchange; preserve accessibility metadata and validate imported package content before persistence.
- WCAG 2.2 / ISO/IEC 40500:2025: retain WCAG 2.2 AA as the engineering target. Verify keyboard operation, focus visibility, target size, screen readers, zoom/reflow and mobile interaction with manual as well as automated testing.

### 9.4 Security verification and operations

- OWASP ASVS 5.0.0: translate applicable requirements into testable security controls and release evidence rather than using a generic secure label.
- NIST SP 800-207 Zero Trust: do not trust a user, service, device or network location implicitly. Re-evaluate identity, device, resource and policy context before access; apply this to workers, event consumers, caches, exports and service-to-service paths.
- OpenTelemetry: standardize traces, metrics and logs with consistent correlation/context propagation. OpenTelemetry is instrumentation/collection/export infrastructure, not a storage backend, alert manager or SLO implementation; choose and operate those components separately.
- MongoDB transactions: use transactions for bounded multi-document invariants and test rollback, transient retry, failover, unique-index contention and idempotent outbox delivery against replica sets. Transactions do not replace tenant-scoped filters or application-level authorization.

### 9.5 Primary sources checked

- IETF RFC 10017 / BCP 212 (August 2026): https://www.rfc-editor.org/rfc/rfc10017.html
- IETF RFC 9700 OAuth 2.0 Security Best Current Practice: https://www.rfc-editor.org/rfc/rfc9700.html
- European Commission AI Act framework and updated timeline: https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai
- EU AI Act Annex III: https://ai-act-service-desk.ec.europa.eu/en/ai-act/annex-3
- 1EdTech Edu-API: https://www.1edtech.org/standards/edu-api
- 1EdTech LTI: https://www.1edtech.org/standards/lti
- 1EdTech QTI 3.0 implementation guide: https://www.imsglobal.org/spec/qti/v3p0/impl/
- WCAG 2.2 / ISO/IEC 40500:2025: https://www.w3.org/TR/WCAG22/ and https://www.iso.org/standard/91029.html
- OWASP ASVS 5.0.0: https://asvs.owasp.org/
- NIST SP 800-207: https://csrc.nist.gov/pubs/sp/800/207/final
- OpenTelemetry overview: https://opentelemetry.io/docs/what-is-opentelemetry/
- MongoDB transactions: https://www.mongodb.com/docs/manual/core/transactions/

## 10. Follow-up implementation activity — 2026-12-26

A defensive hardening increment was committed to the existing OFF-002 IndexedDB branch in the development repository:

- Commit 89acf3332d0b4f25bf90b39d9802683a2ac98dab: snapshot tenant/subject identity using exact own enumerable data properties; reject accessors, symbols, hidden fields, unexpected keys and non-plain identity objects without executing getters.
- Commit 4d6e03ca22fed01fc059f21487574084065a3ec3: add regression tests for getter non-execution and rejection of noncanonical identity objects.
- Commit fb67d90a7b06679cf9fe67f583b07ab27b6d962f: prove that mutating the caller's original identity object cannot retarget an already-created store.
- Branch: feature/off-002-indexeddb-local-persistence; PR #701 remains a draft stacked on the LIB-002 branch. The new exact-head CI result was not yet available at the time of this audit. Do not mark OFF-002 verified or merge it based on these commits alone.

The OFF-002 implementation continues to be explicitly limited to approved public/published data categories. IndexedDB in this increment is not encrypted, and no sensitive student, grade, transcript, assessment, financial, health or personal-contact data may be cached. Durable synchronization and conflict resolution remain separate acceptance scopes.


## 11. OFF-002 canonical implementation, CI evidence and repository parity — 2026-12-26

The canonical mainline OFF-002 implementation is `apps/web/src/scoped-offline-cache.mjs` in `developulms/ulms`, recorded in the module catalogue and delivered through merged PRs #1112 and #1141. It is the authoritative path for tenant/subject-scoped approved offline content, payload validation, expiry, scope cleanup and lifecycle binding. A recursive tree audit of the current development `main` confirms the implementation and its declaration/tests are present.

Draft PR #1173 (`fix/off-002-canonical-input-snapshot-20261226`) hardens that canonical adapter. Its exact head is `fa6f026c4a8e65cafa82bc94609c65dcec574011`. Changes include exact own-data-property snapshots for `put`, `get`, `delete`, `list` and `clearScope`; strict required/optional key allowlists; rejection of accessors without executing getters, symbols, hidden/extra fields and inherited/custom prototypes; copied tenant/subject identifiers before asynchronous storage; and regression coverage for hostile object shapes, mutation after invocation and throwing proxy reflection traps.

All five checks on that exact PR head completed successfully: CodeQL, TypeScript/JavaScript analysis, workspace install/typecheck/build, required governance documents and dependency review. The PR remains draft and unmerged; checks passing do not replace maintainer review or end-to-end acceptance. The module remains In progress and is not production-accepted.

Repository parity gap: a recursive tree audit of `helloinnovators4/ulms` `main` confirms that `apps/web/src/scoped-offline-cache.mjs`, its declaration and its tests are not present there. That repository currently carries offline design/security contracts and module catalogue material, not the canonical implementation. Do not copy the files blindly: reconcile package scripts, runtime support, test conventions and integration boundaries, then port the same contract with repository-native tests.

Mainline CI evidence at this checkpoint:
- `developulms/ulms` main `7fe5eb3a5999f3885db25c1f5917039d30b7bf68`: ULMS CI and repository governance passed; CodeQL was still running at the last query.
- `helloinnovators4/ulms` main `2d82cb64ac0b94e9838e3f274f02aaa8e927ccf2`: ULMS CI, repository governance, dependency vulnerability audit and CodeQL passed.

Duplicate/stacked branch handling: draft PR #701 contains an alternative IndexedDB adapter plus Library circulation/loan and reservation/hold work. Its cache must not be merged as a competing OFF-002 implementation; salvage only non-duplicative requirements/tests, and review its Library changes independently against LIB-003/LIB-004 contracts. It remains stacked on draft PR #699, whose mergeability state is dirty. COM-002 PR #1171 is stacked on draft PR #1169; it must not be merged ahead of its dependency. Other draft branches require their own exact-head checks and dependency review before promotion.

Security scope remains unchanged: only allowlisted public/published content categories may be cached; browser storage is not encrypted by this increment; no student, grade, transcript, assessment, financial, health or personal-contact data may be cached. Server-side authorization/offline eligibility, durable synchronization, conflict resolution, device trust and production acceptance remain separate gates.


## 12. Whole-ecosystem standards and repository execution refresh — 2026-12-27

### Official standards and regulatory refresh

This refresh records the official-source position checked on 2026-12-27. It updates implementation guidance; it does not assert certification, legal compliance or production acceptance.

- **OAuth for browser applications:** IETF RFC 10017 / BCP 212, published August 2026, is now the browser-based OAuth Best Current Practice. ULMS handles sensitive student, staff, assessment and finance data; its identity design must therefore threat-model browser token custody and compare a Backend-for-Frontend (BFF) against direct browser clients. Review token exposure, XSS/CSRF, secure cookie attributes, refresh-token rotation and reuse detection, logout/revocation, issuer/JWKS validation, audience/scope binding and cross-tab lifecycle. PKCE alone is not a complete token-storage strategy. Source: https://www.rfc-editor.org/rfc/rfc10017.html
- **EU AI Act:** the European Commission's current timeline states the Act's general application date is 2026-08-02, with the amended Annex III high-risk obligations applying from 2027-12-02 and Annex I product-related obligations from 2028-08-02. Education-related use cases can include admissions/access, evaluation of learning outcomes, assigning educational level/access, and exam/prohibited-behaviour monitoring. ULMS must maintain an AI use-case inventory, risk classification, human-oversight and contestability controls, provenance/logging, data governance and provider documentation. Classify each use case; do not assume every AI feature is high-risk or claim compliance from this design note. Sources: https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai and https://eur-lex.europa.eu/eli/reg/2024/1689/2026-07-27/eng
- **Accessibility:** ISO/IEC 40500:2025 remains the published WCAG 2.2 international standard. ISO now lists ISO/IEC DIS 40500 (Edition 3) as a Draft International Standard under development, intended to replace the 2025 edition; it is not yet a published replacement. Continue engineering and acceptance against WCAG 2.2 AA, monitor the DIS process and reassess when the revised ISO text is final. In Europe, also map applicable EN 301 549 requirements. Sources: https://www.iso.org/standard/91029.html and https://www.iso.org/standard/94018.html
- **Higher-education interoperability:** 1EdTech Edu-API v1.0 is a Final specification for higher-education administrative exchange, including persons, organizations, academic sessions, course offerings, components and enrollments. Its primary v1.0 binding is synchronous REST/JSON; an asynchronous binding is being developed and is not included in the Final v1.0 specification. Keep the ULMS internal domain model canonical and implement Edu-API as a versioned adapter with mapping, consent/purpose, tenant trust, idempotency and conformance fixtures. Sources: https://standards.1edtech.org/edu-api/ and https://standards.1edtech.org/edu-api/specifications/standards/v1p0/
- **LTI and QTI:** retain LTI 1.3 / LTI Advantage for secure remote-tool launch, services and grade/assignment exchange, and QTI 3.0 for assessment item/test interchange and accessible assessment workflows. Treat each as a separately versioned and tested adapter rather than conflating their trust or payload models. Sources: https://www.1edtech.org/standards/lti and https://www.imsglobal.org/spec/qti/v3p0/impl/
- **Observability:** OpenTelemetry semantic conventions have mixed maturity status; reserved service, error and URL attributes are stable while other namespaces may remain development-stage. Pin convention versions, use stable semantic attributes where possible, and explicitly version internal conventions. OpenTelemetry instrumentation is not itself a metrics store, alert manager or SLO implementation. Source: https://opentelemetry.io/docs/specs/otel/semantic-conventions/

### Architecture decisions reaffirmed

1. Keep the ULMS internal domain model canonical; interoperability standards are adapters, not the database schema.
2. Enforce tenant and subject identity from trusted authentication context on every persistence, event, cache, report and provider boundary.
3. Separate MAC control-plane authority from MAD observability; both must use shared identity, policy, audit and event foundations.
4. Require maker-checker approval, immutable audit provenance and idempotent execution for privileged, financial and infrastructure mutations.
5. Keep offline eligibility classification-driven and allowlisted. Browser storage is not encrypted merely because it is tenant-partitioned.
6. Keep accessibility, privacy, security, AI governance and disaster recovery as acceptance gates throughout delivery, not post-launch documentation tasks.

### OFF-002 merge and parity evidence — 2026-12-27

The previously documented repository gap has been addressed:

- Development repository PR #1173 merged to `main` as `4bc2d0a8063be272884c2d3714fb6a899bb30a52`.
- Original repository PR #397 merged to `main` as `6288d37de3b52dc5296bbbcad5890fb79650e932`.
- Exact source blob SHA is identical in both repositories: `850ed7aacb0b81de247bdb8944e09beb494fec56`.
- Exact TypeScript declaration blob SHA is identical in both repositories: `25171b881d2a9989cf371f5e0494246d7c536cc7`.
- Both PR heads passed their exact-head CI, CodeQL, dependency and governance workflows before merge.
- Post-merge push workflows were still running when this note was written: development CI and CodeQL; original CI and CodeQL. The original dependency audit and both governance workflows had completed successfully. Re-poll before treating post-merge workflows as green.

The change snapshots public OFF-002 inputs before validation and asynchronous storage, rejects getters, symbols, hidden/extra fields, custom prototypes and hostile proxy reflection, and adds regression tests. This is an implementation-hardening increment, not full OFF-002 acceptance. The module remains In Progress; no production browser, encryption, durable synchronization, conflict-resolution or device-trust acceptance is claimed.

### FIN-006 validation caution

Draft PR #1091 (`81762222b02cf7c2bf0dd0cc608c5cd3016ab9b5`) contains a bounded refund-policy input-snapshot hardening increment. Its PR description previously stated that five exact-head workflows passed, but the live GitHub check-run/status query at this audit returned no check runs and a pending commit status. The PR is still draft and mergeability is false. Do not promote it until fresh exact-head checks and base-branch conflict/mergeability are verified. The change is primary-repository-only because no matching finance domain implementation was found in the original repository; do not blindly copy it without mapping and repository-native tests.

### Status interpretation

The canonical catalogue still tracks 91 atomic modules as In Progress, zero Planned, zero whole-module verified and zero production accepted. A green PR pipeline verifies only that change at its tested scope. It does not complete a module, prove all 16 workstreams are complete, or demonstrate live authenticated production operation.


## 13. MAC deployment operation security review — 2026-12-27

Draft PR #1066 (`implementation/mac-deployment-operation-policy`) adds deployment operation state transitions, worker lease fencing, a tenant-scoped persistence service, migration 0059 and replica-set integration tests. A targeted review identified a security hardening gap in the original pure-policy boundary: its plain-record predicate performed reflection on caller-supplied values and did not reject Proxy objects before reflective inspection; nested worker-lease records were also not snapshotted.

A bounded correction was committed to the PR branch:
- Commit `a2563554ed34bfd2d5f88c8562a4bcca6bbb3a45`: own-data-property snapshot helper for allowlisted records, proxy rejection before reflection, safe failure on reflection exceptions, and nested lease snapshots.
- Commit `2e7ceced7dd18f437b482c40f8b5b8cb4fd2cc35`: regression tests for proxy reflection traps, nested proxy leases, hidden fields and getters that must not execute.
- PR description updated to accurately state that the new head has no returned exact-head workflow runs yet.

This is not ready to merge. The PR remains draft and GitHub reports its mergeability as false/dirty against its recorded base. The updated head has no verified CI/typecheck/build/CodeQL/dependency/governance or replica-set test result at this checkpoint. The service-layer `create` input and nested payload still need a separate strict snapshot/validation boundary; trusted caller identity derivation, audit/outbox integration and durable worker execution also require review. The branch must be reconciled with current `main`, then all exact-head checks and security review repeated.

No deployment capability or production acceptance is claimed from this policy/persistence foundation.

## 13. Parallel-module review and post-merge verification — 2026-12-27

### OFF-002 cross-repository completion of the parity increment

The post-merge workflow rerun is now complete for both repositories:

- Development main merge commit 4bc2d0a8063be272884c2d3714fb6a899bb30a52: ULMS CI, repository governance and CodeQL all passed.
- Original main merge commit 6288d37de3b52dc5296bbbcad5890fb79650e932: ULMS CI, repository governance, CodeQL and dependency vulnerability audit all passed.
- The development repository governance job was initially cancelled by a superseding run; it was rerun and passed. Do not retain the earlier cancelled result as the final status.

The source and declaration files are byte-identical across the two repositories at the verified Git blob SHAs recorded in section 12. This is scoped file parity, not a claim that the full repositories or all modules are identical.

### PPL-005 stale-branch cleanup

A review of current mainline found that the canonical PPL-005 implementation is already present at services/api/src/people/person-document-policy.ts. It includes tenant-bound metadata, restrictive access policy, quarantine/release/revocation lifecycle, descriptor-based own-property snapshots and Proxy rejection. PR #1051 added persisted lifecycle revalidation and monotonic lifecycle timestamps; PR #1147 merged on 2026-12-25 as eceea522167a251cb5b26c2267881a32a6b75eec, adding Proxy rejection before reflection and adversarial tests. Its exact-head ULMS CI, CodeQL, API container and governance workflows passed after merge.

The older PR #730 branch contained a separate, narrower people-document-policy.ts implementation. It was compared against current main and closed as superseded on 2026-12-27 without merging. This avoids introducing a duplicate PPL-005 policy alongside the canonical lifecycle implementation. PPL-005 remains In Progress: encrypted object storage, malware scanning/content sniffing, fully authenticated authorization, durable persistence, retention/legal-hold execution, signed credential verification, user workspaces and replica-set/browser acceptance remain open.

### FIN-006 check status

Draft PR #1091 remains unmerged and unverified at its current head. The GitHub commit check/status endpoint returned no check runs and a pending status for the current PR head at the latest audit. Do not describe the PR as passing or promote it until fresh exact-head checks and mergeability are available.

### Standards tracking note

ISO currently lists ISO/IEC 40500:2025 as the published WCAG 2.2 standard and ISO/IEC DIS 40500 Edition 3 as a draft replacement under development. Continue using WCAG 2.2 AA as the engineering baseline until the replacement is published. RFC 10017 (August 2026) remains the current IETF Best Current Practice for OAuth 2.0 browser-based applications; its BFF recommendation is especially relevant to ULMS personal-data and business workflows. See the official source links in section 12.


## 13. Parallel engineering execution checkpoint — 2026-12-27

### Merged independent hardening increments

The following independently scoped changes were reviewed against their PR diffs and exact-head automated checks, then merged to the development repository mainline:

| PR | Area | Merge commit | Verified scope |
|---|---|---|---|
| #1183 | Attendance session input boundary | `cbea5043500b1675680fbc391eea5e3fd7f41686` | Rejects Proxy-backed session input before reflection; snapshots supported own data fields and adds hostile-proxy tests. |
| #1184 | Staff assignment input boundary | `b79f09dfe41aad7e23012ff5fddd32e8eb25dbb4` | Rejects Proxy-backed assignment records and arrays; validates bounded dense arrays and accessor-free entries. |
| #1185 | Academic responsibility assignments | `39ac1aa5815ce47bd0e343328ca3826238d16fef` | Rejects Proxy-backed responsibility records and arrays; tests no trap execution. |
| #1186 | Learning-content policy | `26779e7f1e7bb03eddef87c9edb0b9fdb30e6e7c` | Rejects Proxy-backed content and permissions inputs; validates lifecycle metadata and snapshots permission lists. |
| #1178 | Library fines and charges | `5ada5208532898c3fd1f028397bd875e64941e61` | Adds strict record/array snapshots and rejects hostile charge-evidence inputs. |
| #1177 | Developer API credentials | `47e9527466f67217571a2a040b5bafd07dabec7b` | Snapshots credential policy records and rejects Proxy-backed credential/scope input. |
| #1180 | Offline sync and conflict policies | `e3e1969fa0eb40aead6f7d3a399fe7c5cbfb05ca` | Hardens OFF-003 mutation envelopes/outcome transitions and OFF-004 conflict evaluation against Proxy/accessor/array-shape attacks. |

Each listed PR had successful exact-head ULMS CI, API container, CodeQL, dependency review and repository governance checks before merge. These are bounded security/input-validation increments. They do not complete the associated modules or establish production acceptance.

### Repository parity — explicit current gap

The above seven code changes are merged to `developulms/ulms`. A symbol/path search of `helloinnovators4/ulms` did not find matching native policy implementations for these exact staff-assignment, responsibility-assignment, attendance, learning-content, library-charge, developer-credential and OFF-003/OFF-004 policy functions. The companion repository has related requirements, UI and architecture documentation, but its API layout and implementation lineage differ (`apps/api` versus `services/api` in the development repository). Therefore these changes have **not** been blindly copied into the original repository. Porting requires mapping each policy to the companion's actual module boundaries and writing repository-native tests. Do not count this as full two-repository code parity.

The OFF-002 scoped offline cache remains the exception with exact source and declaration blob parity already recorded in section 12.

### Additional open parallel work

- **ANA-003 private export artifact metadata:** PR #1179 adds a bounded metadata policy requiring tenant/job/format binding, private encrypted designation, opaque storage reference, digest, byte/row ceilings and retention-window checks. Its exact-head automated checks passed, but the PR remains draft pending deeper review of its trusted execution context and artifact lifecycle. Metadata validation does not prove that bytes were encrypted or that the digest matches stored bytes.
- **FIN-006 refund input snapshots:** PR #1091 remains draft and unverified at the current head; the live check endpoint did not expose completed exact-head checks. It is not merge-ready.
- **PPL-005:** the canonical document lifecycle policy is already on development mainline; the separate, narrower PR #730 was closed as superseded and was not merged. The remaining work is object storage, scanning, authenticated authorization, retention/legal-hold execution, signed credential verification, user workspaces and replica-set/browser acceptance.

### Programme status remains unchanged

The canonical programme still contains 91 modules labelled In Progress, zero Planned, zero whole modules fully verified, and zero production accepted. The 16 workstreams continue to be executed in parallel, with shared dependencies sequenced explicitly. A passing PR verifies only the tested increment. Module completion requires its full API, persistence, authorization, UI, audit/event, operational, security, accessibility and end-to-end acceptance criteria.
