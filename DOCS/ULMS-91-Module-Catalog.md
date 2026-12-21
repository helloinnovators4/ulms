# ULMS atomic module catalog

**Catalog version:** 0.1.0  
**Current status (2026-12-21):** 91 atomic modules; 49 In progress, 42 Planned, 0 fully implemented and verified. This Markdown register is the canonical cross-repository module inventory. The development repository maintains a structured frontend mirror at `apps/web/src/module-catalog-data.ts`, checked against this register by CI; the original repository validates this Markdown source directly. Historical status snapshots in older roadmap entries remain historical.

This catalog decomposes the initial ULMS scope into individually trackable modules. It is a baseline for planning and dependency management, not a claim that every possible institutional requirement has been discovered. Add modules through documented scope changes; do not silently remove or merge requirements.

## Counting rules
- A row is one atomic module for this catalog version.
- Workstreams, screens, folders, packages and scaffolds are not counted as product modules.
- A module is built only when implementation exists; it is verified only when acceptance criteria, tests, security/tenant checks and documentation pass.
- A dependency reference identifies a prerequisite module.
- Status must be updated with commit, CI and test evidence.

## Initial module inventory

| Module ID | Workstream | Module | Dependencies | Status | Completion / acceptance evidence |
|---|---|---|---|---|---|
| PLT-001 | Platform and tenant foundations | Tenant context and isolation | IAM-001 | In progress | Every tenant request and async task is bound to trusted tenant context; cross-tenant negative tests pass. |
| PLT-002 | Platform and tenant foundations | Tenant provisioning and lifecycle | IAM-006 | In progress | Tenant creation, activation, suspension and retirement are authorized, audited and repeatable. |
| PLT-003 | Platform and tenant foundations | Platform configuration registry | IAM-001 | In progress | Configuration is versioned, validated, scoped and safely auditable. |
| PLT-004 | Platform and tenant foundations | Feature flags and policy controls | IAM-003 | In progress | Flags are tenant/platform scoped, permission controlled and observable. |
| PLT-005 | Platform and tenant foundations | Institutional organization hierarchy | — | In progress | Tenant-scoped campus/faculty/school/department hierarchy supports validated creation, inline name updates with optimistic concurrency, permission-guarded leaf-only soft archival, parent-first restoration and transactional subtree reparenting; active-child/active-parent safeguards, cycle/depth validation, descendant ancestry recalculation, parent-version serialization, optimistic concurrency and transactional outbox events; full lifecycle acceptance remains outstanding. |
| PLT-006 | Platform and tenant foundations | Localization and regional settings | — | In progress | Locale, timezone, currency and academic calendar settings are applied consistently. |
| IAM-001 | Identity and access management | Authentication and session lifecycle | — | In progress | Secure login, logout, session expiry, revocation and recovery are tested. |
| IAM-002 | Identity and access management | Multi-factor authentication | IAM-001 | In progress | MFA enrollment, challenge, recovery and privileged-user enforcement work. |
| IAM-003 | Identity and access management | Role-based access control (RBAC) | IAM-001 | In progress | Role grants are least-privilege, scoped and enforced on APIs and UI actions. |
| IAM-004 | Identity and access management | Attribute-based access control (ABAC) | IAM-001, PLT-001 | In progress | Policies evaluate trusted subject, resource, action and environment attributes. |
| IAM-005 | Identity and access management | Privileged access management | IAM-002, IAM-003, IAM-004 | In progress | Sensitive platform actions require elevated authorization, MFA and audit evidence. |
| IAM-006 | Identity and access management | User lifecycle and identity provisioning | IAM-001, PLT-001 | In progress | Invitations, activation, suspension, deactivation and identity linking are controlled. |
| IAM-007 | Identity and access management | Security and administrative audit trail | PLT-001 | In progress | Security-relevant actions are attributable, searchable and protected from silent alteration. |
| IAM-008 | Identity and access management | Secret and credential management | PLT-001 | In progress | Secrets are injected from approved stores, rotated and excluded from logs/source control. |
| ACA-001 | Academic administration | Academic calendar and term management | PLT-005, PLT-006 | In progress | Tenant-scoped calendar lifecycle, immutable revision history and paginated history UI; guarded draft revision restore (PR #145); reasoned scheduled-term cancellation, tenant-scoped dependency registry and shared transactional term guard (PRs #143, #147); effective-dated institutional policy authoring/editing/publication/retirement, immutable calendar policy pinning, transactional audit/history APIs (PRs #135–#142); policy-enforced registration/examination windows and holiday boundaries (PR #149); policy pinning and term-window frontend (PR #151); retirement HTTP route exposure and malformed-body 400 handling (PRs #153, #156); real replica-set policy lifecycle persistence/audit/outbox/tenant-isolation test (PR #155); and real replica-set retirement-versus-new-pin race test (PR #157). Remaining: actual downstream registration/examination scheduling integration, automatic dependency adapters in timetable/course offering/enrolment/attendance/assessment/finance, cancellation compensation, policy and cancellation/restore frontend administration, live replica-set policy/audit/restore race and rollback acceptance, and production audit-role enforcement. ACA-001 remains in progress; none of these increments completes the module. |
| ACA-002 | Academic administration | Faculty, school and department management | PLT-005 | In progress | Academic organizational units have valid ownership, hierarchy and lifecycle. |
| ACA-003 | Academic administration | Program and curriculum management | ACA-002 | In progress | Tenant-scoped programme resources and versioned curricula support draft creation/editing, requirement composition, publication and retirement through authenticated APIs and the dedicated curriculum workspace; admission, progression and full academic-rule integration remain outstanding. |
| ACA-004 | Academic administration | Course catalog management | ACA-002, ACA-003 | In progress | Tenant-scoped course records support validated creation/editing and guarded activation/archive in the dedicated course catalogue; prerequisite graph enforcement, equivalencies and complete catalogue governance remain outstanding. |
| ACA-005 | Academic administration | Class, cohort and section management | ACA-004 | In progress | Course offerings are created and edited against active courses, published calendar terms and tenant organizations, with guarded activation/close/complete/cancel lifecycle actions; section/cohort management, capacity, timetable, staff assignment and room-conflict workflows remain outstanding. |
| ACA-006 | Academic administration | Student admission and enrollment | IAM-006, ACA-001, ACA-005 | In progress | Admissions supports tenant-scoped intakes, eligibility-checked applicant submissions, reviewer decisions and applicant self-history/withdrawal; active course-offering enrollment supports trusted student identity, duplicate protection and reasoned withdrawal. Admission-to-student provisioning, prerequisites, capacity/waitlists, fee holds, timetable checks and full lifecycle coordination remain outstanding. |
| ACA-007 | Academic administration | Academic progression and standing | ACA-006, REC-004 | In progress | Progression rules calculate standing and flag exceptions with traceable decisions. |
| ACA-008 | Academic administration | Timetable and room scheduling | ACA-005, PPL-004 | In progress | Tenant-scoped timetable create/list/get/update/publish API, strict MongoDB migration 0052, transactional writes and outbox, trusted tenant context, authorization, optimistic concurrency, and responsive timetable workspace with deterministic weekly room/staff/cohort conflict detection are implemented (PR #846, merge 8d5563140495a69942f2e9833b5664af3909e6bf). Remaining: authoritative room/staff/cohort registry validation, academic-term dependency integration, history/cancellation/archive lifecycle, timezone/DST/date-specific exceptions, replica-set concurrent create/update and cross-tenant HTTP negative tests, explicit permission seeding, and full browser E2E plus WCAG 2.2 acceptance. ACA-008 remains in progress; this is not whole-module acceptance. |
| LRN-001 | Learning operations | Course learning workspace | ACA-005, IAM-003 | Planned | Authorized learners and instructors access the correct course workspace. |
| LRN-002 | Learning operations | Learning content management | LRN-001 | Planned | Versioned learning materials support access rules and lifecycle management. |
| LRN-003 | Learning operations | Learning activities and resources | LRN-001 | In progress | Activities expose defined instructions, availability and completion states. |
| LRN-004 | Learning operations | Assignment creation and submission | LRN-001, LRN-002 | Planned | Assignments support deadlines, submissions, resubmissions and feedback. |
| LRN-005 | Learning operations | Assessment and examination management | ACA-005, LRN-001 | In progress | Tenant-scoped Gradebook assessment API: draft creation/listing, 100% weight-budget enforcement, guarded draft-to-open transition, active offering checks, transactional outbox, strict MongoDB validators/indexes and replica-set HTTP tenant-isolation tests (PR #175); initial responsive Gradebook assessment workspace with offering lookup, draft form, weight indicators and lifecycle controls (PR #176). Remaining: full course-offering/term administration, scheduling, roster eligibility, attempts, score entry, submission completeness, moderation, grading schemes, immutable result snapshots, release workflows, student results and full recovered workspace parity. LRN-005 remains in progress. |
| LRN-006 | Learning operations | Learning gradebook | LRN-004, LRN-005 | Planned | Assessment outcomes are aggregated using documented grading rules. |
| LRN-007 | Learning operations | Class attendance management | ACA-005, PPL-004 | In progress | Attendance is recorded, corrected and reported with role-based access. |
| LRN-008 | Learning operations | Course discussions and collaboration | LRN-001, COM-003 | In progress | Course conversations are permission-scoped, moderated and auditable. |
| REC-001 | Grades and academic records | Grade entry | LRN-006, IAM-003 | Planned | Authorized staff enter grades with validation, attribution and change history. |
| REC-002 | Grades and academic records | Grade review and approval | REC-001, IAM-004 | Planned | Configurable review/approval gates prevent unauthorized grade release. |
| REC-003 | Grades and academic records | Results publication | REC-002 | Planned | Approved results are released to intended learners with publication audit. |
| REC-004 | Grades and academic records | Academic record management | ACA-006, REC-003 | In progress | Student academic history is complete, versioned and access-controlled. |
| REC-005 | Grades and academic records | Academic transcript management | REC-004 | Planned | Official transcripts are generated from verified records with integrity controls. |
| PPL-001 | Student, staff and faculty | Student profile management | IAM-006, PLT-001 | In progress | Student identity and profile data are validated, tenant-scoped and permissioned. |
| PPL-002 | Student, staff and faculty | Staff and faculty profiles | IAM-006, PLT-001 | Planned | Staff/faculty records, affiliations and status are maintained securely. |
| PPL-003 | Student, staff and faculty | Academic responsibilities | PPL-002, ACA-002 | Planned | Teaching, supervision and academic responsibilities have effective dates and ownership. |
| PPL-004 | Student, staff and faculty | Staff assignments and availability | PPL-002 | Planned | Work assignments and availability are recorded with conflict validation. |
| PPL-005 | Student, staff and faculty | People documents and credentials | PPL-001, PPL-002 | Planned | Documents have access controls, metadata, retention and audit history. |
| FIN-001 | Finance and payments | Fee structure and pricing rules | ACA-003, PLT-006 | Planned | Fee schedules are versioned by program, cohort, term and applicable conditions. |
| FIN-002 | Finance and payments | Student billing and account ledger | FIN-001, PPL-001 | Planned | Charges and balances reconcile to student accounts with traceable adjustments. |
| FIN-003 | Finance and payments | Payment processing | FIN-002, INT-001, INT-004 | Planned | Payments use provider adapters, idempotency, secure status handling and reconciliation. |
| FIN-004 | Finance and payments | Receipts and payment confirmations | FIN-003 | Planned | Receipts are issued only for verified transactions and are auditable. |
| FIN-005 | Finance and payments | Scholarships, sponsorships and waivers | FIN-002, IAM-004 | In progress | Awards and waivers follow eligibility, approval and audit rules. |
| FIN-006 | Finance and payments | Refunds and financial adjustments | FIN-002, FIN-003 | Planned | Refunds/adjustments require authorization, reason codes and ledger consistency. |
| FIN-007 | Finance and payments | Finance reconciliation and reporting | FIN-002, FIN-003, FIN-006 | In progress | Institutional totals reconcile against payment-provider and ledger records. |
| LIB-001 | Library services | Library catalog and holdings | PLT-001 | Planned | Catalog records and physical/digital holdings are searchable and tenant-owned. |
| LIB-002 | Library services | Digital library resources | LIB-001, IAM-003 | Planned | Licensed digital content is discoverable and access-controlled. |
| LIB-003 | Library services | Circulation and loan management | LIB-001, PPL-001 | Planned | Check-out, return, renewal and loan rules update item availability correctly. |
| LIB-004 | Library services | Reservations and holds | LIB-001, LIB-003 | Planned | Eligible users can place, queue and cancel holds consistently. |
| LIB-005 | Library services | Library fines and charges | LIB-003, FIN-002 | Planned | Overdue charges follow policy and reconcile to financial accounts. |
| COM-001 | Communication and notices | Notice and announcement publishing | IAM-003 | Planned | Authorized publishers create, schedule, update and withdraw notices. |
| COM-002 | Communication and notices | Audience targeting and segmentation | PLT-001, IAM-004 | Planned | Messages reach only intended tenants, roles, cohorts and users. |
| COM-003 | Communication and notices | Notification delivery orchestration | COM-001, INT-001 | In progress | Tenant-scoped in-app inbox, authorization, read state, pagination and transactional outbox persistence are implemented; external channel delivery, retries/receipts and user preferences remain open. |
| COM-004 | Communication and notices | Communication templates | COM-001 | In progress | Policy validates stable identifiers, canonical BCP 47 locales, positive versions, declared/required placeholders and bounded scalar plain-text rendering; tenant-scoped persistence, immutable publication lifecycle, authorization, audit/outbox, delivery integration and full acceptance remain open. |
| COM-005 | Communication and notices | User communication preferences | IAM-001 | In progress | Authenticated self-service preference API with tenant-scoped strict MongoDB storage, unique tenant/subject key, immutable channel matrix, mandatory system in-app delivery, optimistic concurrency and transactional outbox metadata; responsive authenticated preference workspace is added. Remaining: apply preferences in each notification dispatch adapter, consent/version history, provider privacy controls and replica-set/browser acceptance. |
| MAC-001 | Master Admin Console | Tenant administration console | PLT-002, IAM-005 | Planned | Privileged operators provision and manage tenants with auditable controls. |
| MAC-002 | Master Admin Console | Platform configuration console | PLT-003, IAM-005 | In progress | Platform configuration changes are validated, permissioned, versioned and synchronized to approved Vercel deployment environments with verification and audit. |
| MAC-003 | Master Admin Console | Security policy administration | IAM-003, IAM-004, IAM-005 | Planned | Privileged security policies can be managed with approval and audit controls. |
| MAC-004 | Master Admin Console | Integration and infrastructure administration | INT-001, IAM-005 | In progress | Metadata-only provider registration policy, explicit platform/tenant scope, secret-reference-only configuration, bounded capabilities and independently approved lifecycle transitions; dedicated platform-admin permissions and audit targets are added. Durable provider registry, MAC API/workspace, runtime connectors, hosting orchestration, audit/outbox persistence, MAD health and replica-set/browser acceptance remain outstanding. |
| MAC-005 | Master Admin Console | Demo-data lifecycle management | PLT-001, IAM-005 | In progress | Synthetic demo data can be enabled/disabled, hidden/unhidden and removed; production seeding is prohibited. |
| MAD-001 | Master Admin Dashboard | Platform and service health overview | OPS-002, OPS-003 | Planned | Dashboard presents authoritative health state and operational status. |
| MAD-002 | Master Admin Dashboard | Tenant activity and onboarding visibility | PLT-002, INT-003 | In progress | Provisioning progress and tenant activity are timely and attributable. |
| MAD-003 | Master Admin Dashboard | Service performance and reliability metrics | OPS-002 | In progress | Latency, errors and availability are measured with defined thresholds. |
| MAD-004 | Master Admin Dashboard | Resource utilization and capacity view | OPS-002, OPS-003 | In progress | Resource consumption and capacity trends are traceable to source metrics. |
| MAD-005 | Master Admin Dashboard | Financial metrics and operational alerts | FIN-007, OPS-002 | Planned | Authorized operational and financial indicators surface actionable alerts. |
| INT-001 | Integration and orchestration | Provider adapter framework | PLT-003 | In progress | External providers are integrated through versioned, replaceable adapter contracts. |
| INT-002 | Integration and orchestration | Webhook intake and verification | INT-001 | In progress | Inbound webhooks are authenticated, validated, deduplicated and replay-safe. |
| INT-003 | Integration and orchestration | Durable event and transactional outbox | PLT-001 | In progress | Committed business changes publish durable events with idempotent consumers. |
| INT-004 | Integration and orchestration | Payment orchestration | INT-001, INT-002 | Planned | Payment workflows handle initiation, callbacks, retries, reconciliation and failures. |
| INT-005 | Integration and orchestration | Hosting and infrastructure orchestration | PLT-003, IAM-005 | Planned | Provisioning actions are scoped, auditable, retry-safe and observable. |
| DEV-001 | Developer ecosystem | Developer API gateway and contracts | IAM-003, INT-001 | In progress | Versioned APIs expose documented, authorized and rate-controlled contracts. |
| DEV-002 | Developer ecosystem | API credentials, scopes and quotas | IAM-005, DEV-001 | Planned | Credentials are scoped, revocable, rotated and usage-limited. |
| DEV-003 | Developer ecosystem | ULMS SDK distribution and compatibility | DEV-001 | Planned | Supported SDKs expose stable typed contracts and compatibility guidance. |
| DEV-004 | Developer ecosystem | Extension registry and lifecycle | DEV-001, DEV-003 | Planned | Extensions are registered, permission-scoped, versioned and governed. |
| OFF-001 | Offline and device capabilities | Progressive Web App shell and installability | PLT-003 | In progress | Vite PWA manifest and service worker provide a standalone installable ULMS shell, precached application assets, API navigation-fallback exclusion, install/update/ offline-ready prompts, native browser install lifecycle and verified production build artifacts (PR #424, merge 2300873968769ccffd57483826171e75963e452e). Remaining: supported-browser/device installability and offline-startup E2E matrix, service-worker upgrade/rollback recovery, and accessibility verification across install/update states. Protected academic-data caching and durable synchronization belong to OFF-002/OFF-003 and are not claimed here. OFF-001 remains in progress, not whole-module accepted. |
| OFF-002 | Offline and device capabilities | IndexedDB local persistence | OFF-001, IAM-001 | In progress | Only approved data is cached locally with tenant/user isolation. |
| OFF-003 | Offline and device capabilities | Durable offline synchronization engine | OFF-002, INT-003 | Planned | Queued changes synchronize reliably with retry and observability. |
| OFF-004 | Offline and device capabilities | Synchronization conflict resolution | OFF-003 | Planned | Conflicts follow explicit domain policies and preserve audit history. |
| OFF-005 | Offline and device capabilities | ULMS Device SDK and device registration | IAM-005, OFF-001 | Planned | Supported devices register, authenticate and operate within device policy. |
| OPS-001 | Operations and reliability | Background worker and job orchestration | INT-003 | Planned | Jobs are durable, retry-safe, observable and tenant-context aware. |
| OPS-002 | Operations and reliability | Centralized logs, metrics and traces | PLT-003 | In progress | Services emit correlated, privacy-safe operational telemetry. |
| OPS-003 | Operations and reliability | Health checks and alert management | OPS-002 | In progress | Readiness/liveness and actionable alerts reflect actual dependencies. |
| OPS-004 | Operations and reliability | Backup and restore operations | PLT-001 | In progress | Backups are protected and restore procedures are regularly tested. |
| OPS-005 | Operations and reliability | Deployment and environment configuration | PLT-003 | Planned | Environment configuration is reproducible, secret references are externally managed, and approved versioned changes synchronize to Vercel Development, Preview and Production with deployment verification and rollback. |
| OPS-006 | Operations and reliability | Incident response and disaster recovery | OPS-002, OPS-004 | Planned | Incident roles, recovery objectives and tested restoration procedures exist. |
| ANA-001 | Reporting, search and data insights | Institutional reporting framework | PLT-001, IAM-004 | Planned | Reports enforce tenant and role scope and expose documented definitions. |
| ANA-002 | Reporting, search and data insights | Operational and academic analytics | ANA-001, MAD-001 | In progress | Metrics are reproducible, time-bounded and traceable to source data. |
| ANA-003 | Reporting, search and data insights | Secure export and scheduled report delivery | ANA-001, COM-003 | Planned | Exports are authorized, logged, scoped and securely delivered. |
| ANA-004 | Reporting, search and data insights | Cross-domain search and discovery | IAM-004, PLT-001 | Planned | Search results respect tenant boundaries and record-level permissions. |

## Catalog totals
- Product-domain groupings: 16 (the separate repository-foundation workstream is tracked in the roadmap and is not a product module).
- Atomic modules in catalog v0.1.0: 91.
- In-progress modules: 49 (PLT-001, PLT-002, PLT-003, PLT-004, PLT-005, PLT-006, IAM-001, IAM-002, IAM-003, IAM-004, IAM-005, IAM-006, IAM-007, IAM-008, ACA-001, ACA-002, ACA-003, ACA-004, ACA-005, ACA-006, ACA-007, ACA-008, LRN-003, LRN-005, LRN-007, LRN-008, REC-004, PPL-001, FIN-005, FIN-007, COM-003, COM-004, COM-005, MAC-002, MAC-004, MAC-005, MAD-002, MAD-003, MAD-004, INT-001, INT-002, INT-003, DEV-001, OFF-001, OFF-002, OPS-002, OPS-003, OPS-004, ANA-002).
- Planned modules: 42.
- Implemented modules: 0.
- Verified modules: 0.
- Remaining modules not yet implemented/verified: 91.
- Scaffolding status: responsive frontend workspace and searchable 91-module catalog explorer, plus backend foundations, exist; these do not count as completed domain modules.

## Current foundation evidence
- PLT-001 tenant context and isolation: in progress; request guard, AsyncLocalStorage context, tenant-scoped collection boundary and negative unit tests are committed. Authentication and full integration coverage remain pending.
- PLT-005 institutional organization hierarchy: in progress; tenant-scoped create/list/read, optimistic-concurrency name updates, leaf-only soft archival, archived-record browsing, parent-first restoration and safe subtree reparenting are implemented. Frontend includes inline editing, archive/restore controls and constrained Move workflow. Live replica-set coverage exercises tenant isolation and lifecycle concurrency. PRs #94–#103 deliver these increments; full lifecycle acceptance and production operational evidence remain pending.
- ACA-001 academic calendar and term management: in progress; tenant-scoped create/list/read, draft metadata/term updates, publish, exclusive scheduled-term activation, active-term completion, published-calendar archive (blocked while any term is active), and reopen of previously published calendars are implemented with dedicated permissions, optimistic concurrency and transactional outbox events. Focused service/validation tests, live replica-set tenant-isolation/lifecycle coverage and outbox rollback tests are included. Version history, term cancellation, institutional policies and guarded draft restore are implemented; dependent-domain integrations and full module acceptance remain outstanding.
- INT-003 transactional outbox: in progress; transaction-bound writer and retry/lease/dead-letter dispatcher are committed; production transport and worker scheduling remain pending.
- IAM-003 RBAC: in progress; route-level permission/role guard is committed. A trusted identity provider is not configured.
- IAM-004 ABAC: in progress; service-level policy evaluator is committed. Domain resource integration and broader policy tests remain pending.
- MongoDB migration/transaction foundations are supporting infrastructure and do not count as additional product modules.

## Dependency and scope governance
1. Implement shared identity, tenant context, authorization, audit and configuration before dependent domains.
2. Use MongoDB-native persistence, tenant-scoped access, transactional workflows and transactional outbox as defined in architecture documentation.
3. MAC and MAD must share platform services, authorization and audit infrastructure.
4. Demo-data lifecycle controls must never enable automatic production seeding.
5. Update this catalog and roadmap in the same change as approved scope or implementation-status changes.


## Cross-repository catalogue authority and synchronization

- Source repository/path: `developulms/ulms/docs/modules/catalog.md`.
- Exact mirror repository/path: `helloinnovators4/ulms/DOCS/ULMS-91-Module-Catalog.md`.
- The original repository's live-acceptance evidence ledger is `DOCS/ULMS-91-Module-Live-Acceptance-Register.md`.
- Preserve all 91 atomic IDs, dependencies, workstream labels, acceptance criteria and status semantics when updating this catalogue. Do not silently renumber, merge or delete modules.
- For each approved catalogue change, update the source and mirror in the same delivery batch, then fetch both files and verify identical content/blob SHA and the complete ordered list of unique module IDs.
- Keep implementation commits, CI results and live acceptance evidence repository-specific. A synchronized catalogue is not proof of implementation parity or module completion.


## Status synchronization — 21 December 2026

This mirror's 91 row-level roadmap statuses have been reconciled against the canonical development catalogue at `developulms/ulms/docs/modules/catalog.md`. Current split: **44 In progress / 47 Planned / 0 fully implemented and verified**. Acceptance remains independently evidenced; no module is promoted by this catalogue synchronization. Keep this mirror and its source synchronized in future catalogue changes.
