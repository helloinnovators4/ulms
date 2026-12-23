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


## Execution and research delta — 2026-12-23 07:04 +03:00

### New merged delivery since the earlier audit snapshot

- Development PR #1027 merged: COM-001 now rejects manual publication before the persisted scheduled `publishAt` instant while preserving optimistic concurrency, tenant-scoped persistence, transactional write and outbox behavior. This is a lifecycle correctness fix, not completion of COM-001; scheduled worker execution, audience resolution, end-to-end API/replica-set/browser tests and notification delivery remain open.
- Development PR #1028 merged: verified payment-provider events must fall within the payment intent's persisted creation/expiry window. Legitimately delayed webhook delivery remains supported when the provider occurrence time is inside that window. This is payment-intent policy hardening, not payment orchestration acceptance; durable persistence, cryptographic adapter verification, idempotent ingestion, ledger posting, settlement and reconciliation remain open.
- Development PR #1029 is an open draft for refund lifecycle timestamp ordering. It rejects reviews, provider submissions and verified outcomes that predate their required preceding state. It is not merged or verified; atomic reservations, adapter verification, webhook idempotency, ledger reversal/posting, reconciliation and replica-set HTTP/browser acceptance remain open.

### Updated global research implications

The 2026-12-23 research refresh expands the standards crosswalk across current 1EdTech interoperability, accessibility and procurement references, database transaction/change-stream guidance, observability and regional privacy/AI governance. Treat these as architecture and procurement inputs, not ULMS certification or legal-compliance claims. Keep WCAG 2.2 as the design/test baseline, and validate applicable jurisdictional accessibility requirements separately. Standards adapters require explicit version/profile mapping, schema and contract tests, security review and conformance evidence before any certification claim.

### Exact-head CI observation

- Development code head observed: `d4f7f96da603e183143cf8480f6594070039b4fe`. Its ULMS continuous-integration and API-container-image workflows completed successfully; repository governance completed successfully; CodeQL was still in progress at the observation time.
- Original repository head observed: `894aa9597dd3892a3b147f1853ff1ef2e700c248`. ULMS CI, CodeQL, dependency vulnerability audit and repository governance completed successfully.
- These workflow outcomes apply only to the named commits and configured checks. They do not constitute live deployment acceptance or whole-module completion.

### Programme status unchanged

The development catalogue remains 91 In progress / 0 Planned / 0 fully accepted / 0 verified complete. The companion catalogue remains 75 In progress / 16 Planned / 0 fully accepted / 0 verified complete. All 91 live-acceptance states remain unverified. No module status is promoted by the above policy fixes or documentation updates.


## Execution and research delta — 2026-12-23 07:30 +03:00

### New verified repository changes

- Development PR #1031 merged as `8dccd9a7da28c8e72993420e84d3a050658276a2`. It refreshes the global standards crosswalk and implementation audit with higher-education interoperability, EWP, EUDI, OAuth security, WCAG, GDPR/AI governance, PCI DSS, ISO 20022, library metadata, Open edX, OpenTelemetry and MongoDB change-stream implications.
- The refreshed 22 December crosswalk and audit were mirrored into the original repository's existing `DOCS/` paths. Both pairs were fetched after writing and confirmed byte-for-byte identical.
- Development PR #1030 merged as `ef9b3cff4e31828ef7237b9249c47e904099805f`. It replaces PPL-001's backtracking email regex with a deterministic bounded parser and adds valid/invalid/adversarial test cases. Review also corrected the date and phone regex patterns to preserve their original validation behavior.
- Exact-head checks on PPL-001 commit `dab1aa03920c9b83c729bb12f930592c853ebb9c` all passed: CodeQL, production API image, repository governance, TypeScript/JavaScript analysis, workspace install/typecheck/build and dependency review.
- The PPL-001 source change has not been mirrored into the original repository: a matching student-profile source path was not found in its current default-branch tree. Do not claim code parity for this slice.

### Current implementation and acceptance boundary

The canonical development catalogue still records 91 In progress / 0 Planned / 0 fully implemented and verified / 0 production-accepted. The 91 module rows and their acceptance criteria remain authoritative. PR #1030 is a PPL-001 security-hardening increment only; PR #1031 is documentation/research only. Neither changes module completion counts.

The original repository retains its separate legacy 32-module/38-workspace delivery history and companion 16-workstream register. Its 75 In progress / 16 Planned counts are not interchangeable with the development repository's 91-module catalogue. Keep the inventories separate until each individual capability is reconciled and accepted.

### Parallel execution priorities

Continue whole-project frontend operationalization in parallel with platform/tenant lifecycle, identity/MFA/RBAC/ABAC, academic and learning lifecycle, student/staff records, finance/refunds/payments, library/communications, MAC/MAD, integrations/developer ecosystem, offline/device, operations/reliability and reporting/search/analytics. Prioritize API-backed role/domain workflows and real lifecycle integration over navigation-only coverage. Keep MAC-controlled configuration and Vercel synchronization, isolated non-production demo-data governance, MongoDB replica-set transaction tests, outbox/audit, accessibility and exact-head CI as shared acceptance constraints.

### Reporting rule

Merged commits and passing CI apply to their exact changed scope. They do not establish live authenticated deployment acceptance, provider certification, legal compliance, or whole-module completion. Preserve the above status until all module-specific acceptance evidence is present.


### Follow-up finance policy review — 2026-12-23 07:25 +03:00

- PR #1029 refund lifecycle timestamp-ordering hardening has been moved from draft to ready-for-review after its exact-head CodeQL, production API image, repository governance, dependency review, workspace install/typecheck/build and TypeScript/JavaScript analysis checks all completed successfully.
- PR #1029 remains unmerged. Its body still identifies MongoDB replica-set HTTP/browser acceptance and the persisted refund lifecycle as outstanding; do not treat the policy-only helper and passing static/build checks as full refund acceptance. Merge remains gated on the stated review/acceptance requirements.


### Merge-state correction — 2026-12-23 07:24 +03:00

A subsequent GitHub refresh shows PR #1029 has now merged to development main at `e517dc82751bf962efc87667e3e4cc912fa71166` (merged 2026-12-23 04:23:42 UTC). Its exact-head CodeQL, API image, governance, dependency review, workspace install/typecheck/build and TypeScript/JavaScript analysis checks had all completed successfully before merge. This is still only refund timestamp-ordering policy hardening; persisted refund reservations, provider adapter verification, idempotent webhook ingestion, ledger reversal/posting, reconciliation and end-to-end replica-set/browser acceptance remain outstanding. This correction supersedes the immediately preceding note that PR #1029 was unmerged.


### Frontend/API validation parity follow-up — 2026-12-23 07:26 +03:00

- PR #1032 now carries the frontend half of PPL-001 email-validation hardening: the student-profile command and response contract use the bounded deterministic parser, with malformed, overlength and adversarial-input tests. It also aligns the phone character-class pattern with the API. The PR remains draft while exact-head checks run.
- PR #1033 adds a follow-up to both the API and frontend parser design: explicit dot-atom local-part validation, rejecting leading/trailing/consecutive dots and unsupported local-part characters. It is a deliberately constrained contact-email validator; quoted local parts and internationalized domain names are not accepted by this implementation. API and frontend changes are kept in separate PRs because they target different delivery scopes.
- At this observation, PR #1032 checks were queued/in progress and PR #1033 checks were queued. No pass or merge is claimed for either PR. PPL-001 remains In progress.


### Frontend catalogue reconciliation and PPL-001 follow-ups — 2026-12-23 07:28 +03:00

- Development mainline frontend coverage matrix and Phase 122 checkpoint were refreshed to state the current canonical 91 In progress / 0 Planned / 0 fully verified baseline, preserving older counts as historical snapshots. The 91-module catalogue guard already verifies 91 unique IDs, 16 workstreams, resolved acyclic dependencies and the current status split.
- The canonical module catalogue and frontend module data were updated to record the merged PPL-001 email-validation hardening (PR #1030), payment-intent chronology (PR #1028) and refund chronology (PR #1029), without changing any module status. A duplicated FIN-002 acceptance sentence was removed while updating its ledger acceptance notes.
- PR #1032 aligns the frontend student-profile command/response contract with the bounded API email parser; exact-head dependency review and governance passed at observation, while TypeScript/JavaScript analysis and workspace install/typecheck/build were still in progress.
- PR #1033 adds API-side dot-atom local-part validation and regression tests; dependency review and governance passed at observation, while API image, TypeScript/JavaScript analysis and workspace install/typecheck/build were still in progress.
- API and frontend parser implementations were fetched from their PR branches and their validation logic was compared; both currently use the same bounded local-part/domain rules. No test result or merge is claimed for PRs #1032/#1033 until their exact-head checks complete.
- Open PR inventory at the latest observation: 53 open, all 53 draft. No PR was eligible for automatic merge at that observation.


### Comparative LMS architecture findings — 2026-12-23

The refreshed standards crosswalk now includes a comparative platform-pattern section based on current official documentation:

- Moodle's plugin architecture separates plugin types and shared install/upgrade/permission/configuration conventions; reuse the stable extension-governance pattern, not its PHP implementation.
- Canvas documents REST APIs, OAuth 2.0, OpenAPI generation, scoped developer keys and LTI tool placements; apply least-privilege API scopes, versioning, revocation and audit to ULMS developer integrations.
- Open edX documents stable APIs, independently deployed applications and React micro-frontends; use these patterns to guide independently extensible ULMS workspaces without abandoning the approved architecture.
- The 1EdTech portal groups Edu-API, LTI, QTI, Caliper, CASE, Common Cartridge, learner records and credential standards; implement versioned adapters by use case and do not claim certification without formal conformance.

Primary sources: https://docs.moodle.org/dev/Moodle_architecture ; https://docs.moodle.org/dev/Web_services ; https://developerdocs.instructure.com/services/canvas ; https://www.sso.canvaslms.com/doc/api/file.developer_keys.html ; https://docs.openedx.org/en/latest/developers/references/developer_guide/architecture.html ; https://docs.openedx.org/en/latest/developers/concepts/platform_overview.html ; https://standards.1edtech.org/ ; https://www.1edtech.org/specifications .


### PPL-001 frontend validation merge correction — 2026-12-23 07:29 +03:00

- PR #1032 merged to development main at `d6df51dd67db22081121cf970ae317c0daa85e14`. Its exact-head CodeQL, dependency review, TypeScript/JavaScript analysis, workspace install/typecheck/build and governance checks completed successfully. It aligns the frontend student-profile command and response contract with the bounded API email parser and adds malformed, overlength and adversarial-input tests.
- PR #1033 remains draft. It adds the stricter dot-atom local-part validation to the API parser and tests; CodeQL, API image, dependency review, TypeScript/JavaScript analysis and governance passed at the latest observation, while workspace install/typecheck/build remained in progress. The frontend side already contains the same local-part logic through PR #1032. Do not claim API/frontend parity for this stricter refinement until PR #1033 passes and merges.


### PPL-001 API/frontend validator parity completion — 2026-12-23 07:31 +03:00

- PR #1033 merged to development main at `d86ef95435d7377e86c496e0695a271121db8fcc` after exact-head CodeQL, API image build, dependency review, TypeScript/JavaScript analysis, workspace install/typecheck/build and governance all passed.
- The merged API and frontend validators now share the bounded deterministic email rules, including dot-atom local-part syntax, domain-label constraints, separator and length limits, and rejection of control/whitespace characters. Regression tests cover malformed leading/trailing/consecutive local-part dots and adversarial input.
- This parser is intentionally constrained: quoted local parts and internationalized domain names are not accepted. Any future support must be explicitly designed and tested consistently in API and frontend.
- PR #1030, #1032 and #1033 are merged security/contract-hardening increments. PPL-001 remains In progress: identity provisioning, permission catalogue/grant lifecycle, privacy/consent and records lifecycle, complete browser E2E and production operational acceptance remain outstanding.


### Latest mainline and pull-request inventory — 2026-12-23 07:32 +03:00

- PR #1032 merged at `d6df51dd67db22081121cf970ae317c0daa85e14`; PR #1033 merged at `d86ef95435d7377e86c496e0695a271121db8fcc`. Their exact-head configured checks passed before merge.
- The current open PR inventory is **51 open / 51 draft / 0 ready-for-review**. This is a point-in-time inventory, not a statement that all drafts are mergeable; each requires current-head review and acceptance evidence.
- Current canonical catalogue remains **91 In progress / 0 Planned / 0 fully verified / 0 production-accepted**.
- Latest documentation/catalogue updates have been committed on main. Their own follow-on governance/typecheck/build workflows were queued at the latest observation; do not report those documentation commits as fully CI-verified until those workflows complete.


## Superseding verification checkpoint — 2026-12-23 08:10 +03:00

- PPL-001 frontend contract PR #1032 merged to `developulms/ulms` main at `d6df51dd67db22081121cf970ae317c0daa85e14`. Its exact-head CodeQL, ULMS CI, dependency review and repository governance checks passed. It aligns command/response email validation with the bounded API parser, adds response-side phone validation and regression coverage.
- PPL-001 API local-part parity PR #1033 merged at `d86ef95435d7377e86c496e0695a271121db8fcc`. Exact-head CodeQL, API image, ULMS CI, dependency review and repository governance checks passed. Frontend and API now reject malformed dot-atom local parts consistently. Quoted local parts and internationalized domains remain unsupported by explicit validator scope.
- The #1032 and #1033 changes are PPL-001 security/contract increments only. They do not complete identity provisioning, permissions/grants, privacy/consent, student lifecycle, full browser acceptance or production operations.
- The new regional privacy/records/AI governance crosswalk at `docs/research/ULMS-regional-privacy-records-and-AI-governance-crosswalk-2026-12-23.md` is present in both repositories and has matching content. It covers Quebec Law 25, applicable Canadian PIPEDA obligations, U.S. FERPA, EU GDPR/AI Act and WCAG 2.2. This is engineering research, not a legal applicability decision or compliance certification.
- Current primary catalogue remains 91 In progress / 0 Planned / 0 fully verified / 0 production-accepted. The original repository's catalogue remains independently governed; do not infer source or roadmap parity from the matching research document.
- Current open PR inventory observed after these merges: 51 open, all 51 drafts, 0 ready-for-review. This is a timestamped snapshot; each draft still requires independent diff, dependency, exact-head CI and acceptance review.
- No whole module, whole frontend, production deployment or ecosystem-wide authenticated acceptance is claimed by these merges.
