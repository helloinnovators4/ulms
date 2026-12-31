# 91-module frontend traceability and live-acceptance register

**Source of truth:** this repository's `apps/web/src/module-catalog-data.ts`, `apps/web/src/ModuleCatalogWorkspace.tsx` and `apps/web/src/WorkspaceNavigation.tsx`. Keep the 91 module IDs synchronized across repositories, but verify repository-specific workspace routes and implementation evidence independently.

## Baseline

- Catalogue entries: **91**; unique IDs: **91**.
- Current roadmap labels (reconciled 2026-12-26 against the canonical developulms/ulms catalogue): **91 In progress**, **0 Planned**. Older dated reconciliation notes below are historical snapshots, not current status.
- Modules verified by this register: **0**. No module is promoted to verified.
- A workspace route is a navigation destination only. It does not prove a dedicated domain UI, API contract, authorization, tenant isolation, audit/outbox behavior, persistence, end-to-end tests or live deployment.

## Per-module traceability

| ID | Module | Workstream | Workspace route | Declared dependencies | Roadmap label | Live acceptance |
|---|---|---|---|---|---|---|
| PLT-001 | Tenant context and isolation | Platform and tenant foundations | tenant-management | IAM-001 | In progress | Not verified |
| PLT-002 | Tenant provisioning and lifecycle | Platform and tenant foundations | tenant-management | IAM-006 | In progress | Not verified |
| PLT-003 | Platform configuration registry | Platform and tenant foundations | tenant-management | IAM-001 | In progress | Not verified |
| PLT-004 | Feature flags and policy controls | Platform and tenant foundations | tenant-management | IAM-003 | In progress | Not verified |
| PLT-005 | Institutional organization hierarchy | Platform and tenant foundations | tenant-management | — | In progress | Not verified |
| PLT-006 | Localization and regional settings | Platform and tenant foundations | tenant-management | — | In progress | Not verified |
| IAM-001 | Authentication and session lifecycle | Identity and access management | identity-access | — | In progress | Not verified |
| IAM-002 | Multi-factor authentication | Identity and access management | identity-access | IAM-001 | In progress | Not verified |
| IAM-003 | Role-based access control (RBAC) | Identity and access management | identity-access | IAM-001 | In progress | Not verified |
| IAM-004 | Attribute-based access control (ABAC) | Identity and access management | identity-access | IAM-001, PLT-001 | In progress | Not verified |
| IAM-005 | Privileged access management | Identity and access management | identity-access | IAM-002, IAM-003, IAM-004 | In progress | Not verified |
| IAM-006 | User lifecycle and identity provisioning | Identity and access management | identity-access | IAM-001, PLT-001 | In progress | Not verified |
| IAM-007 | Security and administrative audit trail | Identity and access management | identity-access | PLT-001 | In progress | Not verified |
| IAM-008 | Secret and credential management | Identity and access management | identity-access | PLT-001 | In progress | Not verified |
| ACA-001 | Academic calendar and term management | Academic administration | academic-structure | PLT-005, PLT-006 | In progress | Not verified |
| ACA-002 | Faculty, school and department management | Academic administration | academic-structure | PLT-005 | In progress | Not verified |
| ACA-003 | Program and curriculum management | Academic administration | academic-structure | ACA-002 | In progress | Not verified |
| ACA-004 | Course catalog management | Academic administration | courses | ACA-002, ACA-003 | In progress | Not verified |
| ACA-005 | Class, cohort and section management | Academic administration | courses | ACA-004 | In progress | Not verified |
| ACA-006 | Student admission and enrollment | Academic administration | admissions | IAM-006, ACA-001, ACA-005 | In progress | Not verified |
| ACA-007 | Academic progression and standing | Academic administration | academic-structure | ACA-006, REC-004 | In progress | Not verified |
| ACA-008 | Timetable and room scheduling | Academic administration | timetable-attendance | ACA-005, PPL-004 | In progress | Not verified |
| LRN-001 | Course learning workspace | Learning operations | learning-content | ACA-005, IAM-003 | In progress | Not verified |
| LRN-002 | Learning content management | Learning operations | learning-content | LRN-001 | In progress | Not verified |
| LRN-003 | Learning activities and resources | Learning operations | learning-content | LRN-001 | In progress | Not verified |
| LRN-004  |  Assignment creation and submission  |  Learning operations  | assessments |  LRN-001, LRN-002  | In progress |  Not verified |
| LRN-005 | Assessment and examination management | Learning operations | assessments | ACA-005, LRN-001 | In progress | Not verified |
| LRN-006  |  Learning gradebook  |  Learning operations  | gradebook |  LRN-004, LRN-005  | In progress |  Not verified |
| LRN-007 | Class attendance management | Learning operations | timetable-attendance | ACA-005, PPL-004 | In progress | Not verified |
| LRN-008 | Course discussions and collaboration | Learning operations | learning-content | LRN-001, COM-003 | In progress | Not verified |
| REC-001  |  Grade entry  |  Grades and academic records  | gradebook |  LRN-006, IAM-003  | In progress |  Not verified |
| REC-002  |  Grade review and approval  |  Grades and academic records  | gradebook |  REC-001, IAM-004  | In progress |  Not verified |
| REC-003  |  Results publication  |  Grades and academic records  | student-results |  REC-002  | In progress |  Not verified |
| REC-004 | Academic record management | Grades and academic records | transcripts | ACA-006, REC-003 | In progress | Not verified |
| REC-005 | Academic transcript management | Grades and academic records | transcripts | REC-004 | In progress | Not verified |
| PPL-001 | Student profile management | Student, staff and faculty | student-records | IAM-006, PLT-001 | In progress | Not verified |
| PPL-002 | Staff and faculty profiles | Student, staff and faculty | staff | IAM-006, PLT-001 | In progress | Not verified |
| PPL-003 | Academic responsibilities | Student, staff and faculty | staff | PPL-002, ACA-002 | In progress | Not verified |
| PPL-004 | Staff assignments and availability | Student, staff and faculty | staff | PPL-002 | In progress | Not verified |
| PPL-005 | People documents and credentials | Student, staff and faculty | staff | PPL-001, PPL-002 | In progress | Not verified |
| FIN-001  |  Fee structure and pricing rules  |  Finance and payments  |  finance  |  ACA-003, PLT-006  | In progress |  Not verified |
| FIN-002 | Student billing and account ledger | Finance and payments | finance | FIN-001, PPL-001 | In progress | Not verified |
| FIN-003 | Payment processing | Finance and payments | finance | FIN-002, INT-001, INT-004 | In progress | Not verified |
| FIN-004 | Receipts and payment confirmations | Finance and payments | finance | FIN-003 | In progress | Not verified |
| FIN-005 | Scholarships, sponsorships and waivers | Finance and payments | finance | FIN-002, IAM-004 | In progress | Not verified |
| FIN-006 | Refunds and financial adjustments | Finance and payments | finance | FIN-002, FIN-003 | In progress | Not verified |
| FIN-007 | Finance reconciliation and reporting | Finance and payments | finance | FIN-002, FIN-003, FIN-006 | In progress | Not verified |
| LIB-001 | Library catalog and holdings | Library services | library | PLT-001 | In progress | Not verified |
| LIB-002  |  Digital library resources  |  Library services  |  library  |  LIB-001, IAM-003  | In progress |  Not verified |
| LIB-003 | Circulation and loan management | Library services | library | LIB-001, PPL-001 | In progress | Not verified |
| LIB-004 | Reservations and holds | Library services | library | LIB-001, LIB-003 | In progress | Not verified |
| LIB-005 | Library fines and charges | Library services | library | LIB-003, FIN-002 | In progress | Not verified |
| COM-001  |  Notice and announcement publishing  |  Communication and notices  |  communications  |  IAM-003  | In progress |  Not verified |
| COM-002 | Audience targeting and segmentation | Communication and notices | communications | PLT-001, IAM-004 | In progress | Not verified |
| COM-003 | Notification delivery orchestration | Communication and notices | notifications | COM-001, INT-001 | In progress | Not verified |
| COM-004 | Communication templates | Communication and notices | communications | COM-001 | In progress | Not verified |
| COM-005 | User communication preferences | Communication and notices | communications | IAM-001 | In progress | Not verified |
| MAC-001 | Tenant administration console | Master Admin Console | tenant-lifecycle | PLT-002, IAM-005 | In progress | Not verified |
| MAC-002 | Platform configuration console | Master Admin Console | tenant-management | PLT-003, IAM-005 | In progress | Not verified |
| MAC-003 | Security policy administration | Master Admin Console | policies | IAM-003, IAM-004, IAM-005 | In progress | Not verified |
| MAC-004 | Integration and infrastructure administration | Master Admin Console | partners | INT-001, IAM-005 | In progress | Not verified |
| MAC-005 | Demo-data lifecycle management | Master Admin Console | mac | PLT-001, IAM-005 | In progress | Not verified |
| MAD-001 | Platform and service health overview | Master Admin Dashboard | mad | OPS-002, OPS-003 | In progress | Not verified |
| MAD-002 | Tenant activity and onboarding visibility | Master Admin Dashboard | mad | PLT-002, INT-003 | In progress | Not verified |
| MAD-003 | Service performance and reliability metrics | Master Admin Dashboard | mad | OPS-002 | In progress | Not verified |
| MAD-004 | Resource utilization and capacity view | Master Admin Dashboard | mad | OPS-002, OPS-003 | In progress | Not verified |
| MAD-005 | Financial metrics and operational alerts | Master Admin Dashboard | mad | FIN-007, OPS-002 | In progress | Not verified |
| INT-001 | Provider adapter framework | Integration and orchestration | partners | PLT-003 | In progress | Not verified |
| INT-002 | Webhook intake and verification | Integration and orchestration | partners | INT-001 | In progress | Not verified |
| INT-003 | Durable event and transactional outbox | Integration and orchestration | partners | PLT-001 | In progress | Not verified |
| INT-004 | Payment orchestration | Integration and orchestration | partners | INT-001, INT-002 | In progress | Not verified |
| INT-005 | Hosting and infrastructure orchestration | Integration and orchestration | hosting | PLT-003, IAM-005 | In progress | Not verified |
| DEV-001 | Developer API gateway and contracts | Developer ecosystem | developer | IAM-003, INT-001 | In progress | Not verified |
| DEV-002 | API credentials, scopes and quotas | Developer ecosystem | developer | IAM-005, DEV-001 | In progress | Not verified |
| DEV-003 | ULMS SDK distribution and compatibility | Developer ecosystem | developer | DEV-001 | In progress | Not verified |
| DEV-004 | Extension registry and lifecycle | Developer ecosystem | developer | DEV-001, DEV-003 | In progress | Not verified |
| OFF-001 | Progressive Web App shell and installability | Offline and device capabilities | devices | PLT-003 | In progress | Not verified |
| OFF-002 | IndexedDB local persistence | Offline and device capabilities | devices | OFF-001, IAM-001 | In progress | Not verified |
| OFF-003 | Durable offline synchronization engine | Offline and device capabilities | devices | OFF-002, INT-003 | In progress | Not verified |
| OFF-004 | Synchronization conflict resolution | Offline and device capabilities | devices | OFF-003 | In progress | Not verified |
| OFF-005 | ULMS Device SDK and device registration | Offline and device capabilities | devices | IAM-005, OFF-001 | In progress | Not verified |
| OPS-001 | Background worker and job orchestration | Operations and reliability | hosting | INT-003 | In progress | Not verified |
| OPS-002 | Centralized logs, metrics and traces | Operations and reliability | hosting | PLT-003 | In progress | Not verified |
| OPS-003 | Health checks and alert management | Operations and reliability | hosting | OPS-002 | In progress | Not verified |
| OPS-004 | Backup and restore operations | Operations and reliability | hosting | PLT-001 | In progress | Not verified |
| OPS-005 | Deployment and environment configuration | Operations and reliability | hosting | PLT-003 | In progress | Not verified |
| OPS-006 | Incident response and disaster recovery | Operations and reliability | hosting | OPS-002, OPS-004 | In progress | Not verified |
| ANA-001 | Institutional reporting framework | Reporting, search and data insights | reporting | PLT-001, IAM-004 | In progress | Not verified |
| ANA-002 | Operational and academic analytics | Reporting, search and data insights | reporting | ANA-001, MAD-001 | In progress | Not verified |
| ANA-003 | Secure export and scheduled report delivery | Reporting, search and data insights | records-management | ANA-001, COM-003 | In progress | Not verified |
| ANA-004 | Cross-domain search and discovery | Reporting, search and data insights | search | IAM-004, PLT-001 | In progress | Not verified |

## Required acceptance evidence for every module

1. Dedicated frontend workflow and route, including loading, empty, validation, conflict, forbidden, unauthorized, offline, retry and server-error states where applicable.
2. Versioned API/OpenAPI contract and backend owner; real authenticated API calls with no fabricated success or mock production records.
3. Trusted server-validated tenant context on every read, mutation, async job and offline queue operation; cross-tenant negative tests.
4. Server-enforced RBAC/ABAC and privileged step-up/MFA controls; UI visibility is not a security boundary.
5. Persisted state transitions with concurrency protection, audit and transactional outbox/event evidence where required.
6. Unit/component, API contract, integration and browser E2E tests for the module lifecycle and denial/failure paths.
7. Exact-head CI/security/governance results and post-merge main verification.
8. Live deployment evidence for the authenticated persona, tenant, service readiness and durable operation.

## Repository-wide known blockers (do not infer as complete)

- Generic `DomainWorkspace` is an explicit governance/scope shell: it reports unavailable-for-transactions, API-pending records and non-executable workflows. Keep this honest; replace it only with domain-specific workflows connected to real contracts.
- Existing dedicated workspaces (including admissions, enrolment, learning, calendar governance, gradebook, MAC and MAD slices) must be preserved and assessed against remaining lifecycle gates rather than replaced with the generic shell.
- Admissions acceptance currently records the decision and provisions a student identity/record, while the UI explicitly states that course enrolment remains a separate student-controlled workflow. Validate the complete handoff across the authenticated student portal.
- Vercel deployment automation is manual and its smoke test checks the static frontend shell; it is not evidence of live OIDC/API/worker/MongoDB ecosystem readiness.
- The two source repositories `helloinnovators4/ulms` and `developulms/ulms` have materially different default-branch trees. Reconcile file-by-file before asserting source completeness; do not blindly overwrite either repository.

## Execution rule

Work in dependency-ordered vertical slices: shared authenticated session and tenant context → domain API contracts → complete persona journeys → audit/outbox and negative tests → production-like deployment acceptance. Prefer finishing an integrated lifecycle over adding more placeholder screens. Update this register only from merged, exact-head tested evidence.


## Canonical 91-module catalogue

The canonical atomic module inventory is mirrored at [ULMS-91-Module-Catalog.md](./ULMS-91-Module-Catalog.md). It is sourced from `developulms/ulms/docs/modules/catalog.md` and preserves all 91 module IDs, workstream assignments, dependencies, statuses and acceptance criteria. This live-acceptance register remains the evidence ledger: update a module to verified only when its required implementation, security, automated and live acceptance evidence is recorded. Do not infer completion from the catalogue's planned/in-progress labels or from frontend route coverage.

**Synchronization rule:** changes to the canonical catalogue must be reviewed and mirrored in both repositories in the same delivery batch. Keep repository-specific implementation evidence and commit SHAs distinct. The catalogue's 12/79 split dated 2026-12-19 is a historical snapshot, superseded by the 44/47 reconciliation dated 2026-12-21. Earlier 11/80 figures are also historical snapshots.


## Canonical status reconciliation — 21 December 2026

All 91 per-module roadmap labels in this register have been reconciled against `developulms/ulms/docs/modules/catalog.md`. The current canonical split is **44 In progress / 47 Planned**. All 91 live-acceptance states remain **Not verified**. This synchronization updates roadmap traceability only; it does not assert code parity or promote any module to accepted or complete. Older dated counts are historical snapshots.


## Canonical status reconciliation — 22 December 2026

All 91 per-module roadmap labels in this register have been synchronized to the canonical `developulms/ulms` catalogue: **75 In progress / 16 Planned**. FIN-004, OFF-005 and FIN-002 have partial foundations on main; none is whole-module complete. All 91 live-acceptance states remain **Not verified**. This update changes roadmap traceability only; it does not assert source-code parity, production readiness or module acceptance. Historical dated snapshots above remain historical.

## COM-003 focused security increment — 2026-12-28

Companion PR [#440](https://github.com/helloinnovators4/ulms/pull/440) merged to `main` as `96d1c0c1641c134eb6eab72b16f633eb83396ef8`. Exact-head CodeQL, canonical-register verification, dependency audit, TypeScript/JavaScript analysis, MongoDB replica-set and verification workflows passed. Notification creation now filters optional `validFrom` / `validUntil` membership bounds within the tenant transaction and revalidates the returned date values before inbox or outbox writes. This is a focused security increment only: delivery adapters, retries/receipts, provider lifecycle, full preference/announcement integration and end-to-end acceptance remain outstanding; COM-003 remains In progress and Not verified.

## COM-003 focused security increment — 2026-12-28

Companion PR [#440](https://github.com/helloinnovators4/ulms/pull/440) merged to `main` as `96d1c0c1641c134eb6eab72b16f633eb83396ef8`. Exact-head CodeQL, canonical-register verification, dependency audit, TypeScript/JavaScript analysis, MongoDB replica-set and verification workflows passed. Notification creation now filters optional `validFrom` / `validUntil` membership bounds within the tenant transaction and revalidates the returned date values before inbox or outbox writes. This is a focused security increment only: delivery adapters, retries/receipts, provider lifecycle, full preference/announcement integration and end-to-end acceptance remain outstanding; COM-003 remains In Progress and Not verified.

## ACA-006 admissions outbox transaction guard — 2026-12-28

Companion PR [#441](https://github.com/helloinnovators4/ulms/pull/441) merged as `bdd936df7f629eb21f7727163b2d73a0cdf3cba2`. Exact-head CodeQL, dependency audit, canonical-register verification, TypeScript/JavaScript analysis, docs/lint/typecheck/test/build verification and MongoDB replica-set transactional-audit rollback tests passed. Admissions outbox append now requires a live transaction session and uses it for both tenant-scoped event persistence and audit. ACA-006 remains In Progress and Not verified; admission-to-student provisioning and full lifecycle acceptance remain open.

## FIN-004 immutable receipt policy increment — 2026-12-28

Companion PR [#442](https://github.com/helloinnovators4/ulms/pull/442) introduces the companion-native pure immutable receipt policy and adversarial unit tests. It accepts only trusted successful settlement evidence and validates tenant/invoice/payment-attempt/issuer references, receipt number, positive safe integer minor units, ISO currency membership, provider event UUID, verification reference and canonical UTC timestamps. Receipt and settlement snapshots are frozen; unknown/sensitive/accessor/proxy-backed inputs are rejected. This policy does not verify provider signatures, persist receipts, post ledger entries or deliver a browser workflow. FIN-004 remains In Progress and Not verified pending authenticated tenant-scoped persistence, unique indexes, atomic audit/outbox, reconciliation, replica-set and browser acceptance.

## FIN-004 immutable receipt policy merged — 2026-12-28

Companion PR [#442](https://github.com/helloinnovators4/ulms/pull/442) merged as `f105cac392b1ebdd6551ffdb05c7009a9027f631`. Exact-head CodeQL, MongoDB replica-set, locked dependency audit, canonical project register verification, TypeScript/JavaScript analysis and verification workflows passed. The merged increment adds the companion-native pure immutable receipt policy and adversarial unit tests. It does not verify provider cryptography/API readback, persist settlement or receipt documents, reserve receipt numbers, write ledger/audit/outbox records, expose authenticated APIs or complete browser acceptance. FIN-004 remains In Progress and Not verified.

## FIN-003 companion payment-intent and verified-event policy — 2026-12-28

Companion PR [#443](https://github.com/helloinnovators4/ulms/pull/443) introduces a companion-native immutable tenant-bound payment intent and provider-event policy with Jest coverage. The policy requires trusted tenant scope, supported ISO currency, bounded idempotency and safe minor-unit amounts; binds a provider payment reference once; accepts only matching trusted-adapter verification evidence; rejects duplicate provider events, mismatched provider/account/payment/event/amount/currency, invalid event chronology, events outside the intent validity window and terminal-state regressions. It also rejects untrusted success flags and hostile Proxy/accessor/symbol/hidden/sparse/decorated records and freezes event history. This does not implement cryptographic/provider adapters, durable idempotency, persistence, atomic ledger/audit/outbox posting, authenticated APIs or browser/replica-set acceptance. FIN-003 remains In Progress and Not verified.
