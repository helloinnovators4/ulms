# ULMS 91-module parallel execution register — 2026-12-20

**Programme scope:** 91 atomic modules across 16 workstreams.
**Original kickoff baseline:** 12 In progress / 79 Planned.
**Current delivery-branch snapshot:** 16 In progress / 75 Planned / 0 fully implemented and verified.
**Source of truth:** `docs/ULMS-91-Module-Catalog.md`; this register is a scheduling view only.

## Parallel execution rules

- Continue every module already marked In progress; never pause it to start a planned module.
- Advance all Planned modules in dependency-aware parallel waves. A wave is not a rigid waterfall: independent modules may proceed concurrently, and a module may start when all listed prerequisites are accepted or have a stable contract approved by the owning workstream.
- Shared foundations (tenant context, identity, authorization, audit, MongoDB Native persistence, outbox, API contracts and frontend shell) are built once and reused.
- Each module needs its own owner, branch/PR, vertical-slice acceptance evidence and exact-head CI before status promotion.
- Do not mark a module complete for a screen, route, scaffold, mock, fixture, or documentation alone.
- Keep MAC, MAD and PWA/device work active alongside their prerequisites; do not defer them to the end.

## Active modules retained

| Module ID | Workstream | Module | Status |
|---|---|---|---|
| PLT-001 | Platform and tenant foundations | Tenant context and isolation | In progress |
| PLT-002 | Platform and tenant foundations | Tenant provisioning and lifecycle | In progress |
| MAC-001 | Master Admin Console | Tenant administration console | In progress |
| PLT-005 | Platform and tenant foundations | Institutional organization hierarchy | In progress |
| IAM-003 | Identity and access management | Role-based access control (RBAC) | In progress |
| IAM-004 | Identity and access management | Attribute-based access control (ABAC) | In progress |
| ACA-001 | Academic administration | Academic calendar and term management | In progress |
| ACA-003 | Academic administration | Program and curriculum management | In progress |
| ACA-004 | Academic administration | Course catalog management | In progress |
| ACA-005 | Academic administration | Class, cohort and section management | In progress |
| ACA-006 | Academic administration | Student admission and enrollment | In progress |
| LRN-004 | Learning operations | Assignment creation and submission | In progress |
| LRN-005 | Learning operations | Assessment and examination management | In progress |
| COM-003 | Communication and notices | Notification delivery orchestration | In progress |
| COM-005 | Communication and notices | User communication preferences | In progress |
| INT-003 | Integration and orchestration | Durable event and transactional outbox | In progress |

## Planned module dependency waves

Dependencies are copied from the canonical module catalogue. Modules within each wave can proceed in parallel subject to shared-service contracts and code ownership.

### Wave 1 — 15 modules

| Module ID | Workstream | Planned module | Prerequisites | Acceptance gate |
|---|---|---|---|---|
| PLT-004 | Platform and tenant foundations | Feature flags and policy controls | IAM-003 | Flags are tenant/platform scoped, permission controlled and observable. |
| PLT-006 | Platform and tenant foundations | Localization and regional settings | None | Locale, timezone, currency and academic calendar settings are applied consistently. |
| IAM-001 | Identity and access management | Authentication and session lifecycle | None | Secure login, logout, session expiry, revocation and recovery are tested. |
| IAM-007 | Identity and access management | Security and administrative audit trail | PLT-001 | Security-relevant actions are attributable, searchable and protected from silent alteration. |
| IAM-008 | Identity and access management | Secret and credential management | PLT-001 | Secrets are injected from approved stores, rotated and excluded from logs/source control. |
| ACA-002 | Academic administration | Faculty, school and department management | PLT-005 | Academic organizational units have valid ownership, hierarchy and lifecycle. |
| LRN-001 | Learning operations | Course learning workspace | ACA-005, IAM-003 | Authorized learners and instructors access the correct course workspace. |
| LRN-006 | Learning operations | Learning gradebook | LRN-004, LRN-005 | Assessment outcomes are aggregated using documented grading rules. |
| LIB-001 | Library services | Library catalog and holdings | PLT-001 | Catalog records and physical/digital holdings are searchable and tenant-owned. |
| COM-001 | Communication and notices | Notice and announcement publishing | IAM-003 | Authorized publishers create, schedule, update and withdraw notices. |
| COM-002 | Communication and notices | Audience targeting and segmentation | PLT-001, IAM-004 | Messages reach only intended tenants, roles, cohorts and users. |
| OPS-001 | Operations and reliability | Background worker and job orchestration | INT-003 | Jobs are durable, retry-safe, observable and tenant-context aware. |
| OPS-004 | Operations and reliability | Backup and restore operations | PLT-001 | Backups are protected and restore procedures are regularly tested. |
| ANA-001 | Reporting, search and data insights | Institutional reporting framework | PLT-001, IAM-004 | Reports enforce tenant and role scope and expose documented definitions. |
| ANA-004 | Reporting, search and data insights | Cross-domain search and discovery | IAM-004, PLT-001 | Search results respect tenant boundaries and record-level permissions. |

### Wave 2 — 11 modules

| Module ID | Workstream | Planned module | Prerequisites | Acceptance gate |
|---|---|---|---|---|
| PLT-003 | Platform and tenant foundations | Platform configuration registry | IAM-001 | Configuration is versioned, validated, scoped and safely auditable. |
| IAM-002 | Identity and access management | Multi-factor authentication | IAM-001 | MFA enrollment, challenge, recovery and privileged-user enforcement work. |
| IAM-006 | Identity and access management | User lifecycle and identity provisioning | IAM-001, PLT-001 | Invitations, activation, suspension, deactivation and identity linking are controlled. |
| LRN-002 | Learning operations | Learning content management | LRN-001 | Versioned learning materials support access rules and lifecycle management. |
| LRN-003 | Learning operations | Learning activities and resources | LRN-001 | Activities expose defined instructions, availability and completion states. |
| LRN-008 | Learning operations | Course discussions and collaboration | LRN-001, COM-003 | Course conversations are permission-scoped, moderated and auditable. |
| REC-001 | Grades and academic records | Grade entry | LRN-006, IAM-003 | Authorized staff enter grades with validation, attribution and change history. |
| FIN-001 | Finance and payments | Fee structure and pricing rules | ACA-003, PLT-006 | Fee schedules are versioned by program, cohort, term and applicable conditions. |
| LIB-002 | Library services | Digital library resources | LIB-001, IAM-003 | Licensed digital content is discoverable and access-controlled. |
| COM-004 | Communication and notices | Communication templates | COM-001 | Approved templates support localization, variables and version history. |
| ANA-003 | Reporting, search and data insights | Secure export and scheduled report delivery | ANA-001, COM-003 | Exports are authorized, logged, scoped and securely delivered. |

### Wave 3 — 8 modules

| Module ID | Workstream | Planned module | Prerequisites | Acceptance gate |
|---|---|---|---|---|

| IAM-005 | Identity and access management | Privileged access management | IAM-002, IAM-003, IAM-004 | Sensitive platform actions require elevated authorization, MFA and audit evidence. |
| REC-002 | Grades and academic records | Grade review and approval | REC-001, IAM-004 | Configurable review/approval gates prevent unauthorized grade release. |
| PPL-001 | Student, staff and faculty | Student profile management | IAM-006, PLT-001 | Student identity and profile data are validated, tenant-scoped and permissioned. |
| PPL-002 | Student, staff and faculty | Staff and faculty profiles | IAM-006, PLT-001 | Staff/faculty records, affiliations and status are maintained securely. |
| INT-001 | Integration and orchestration | Provider adapter framework | PLT-003 | External providers are integrated through versioned, replaceable adapter contracts. |
| OFF-001 | Offline and device capabilities | Progressive Web App shell and installability | PLT-003 | Application shell supports installable responsive web experience. |
| OPS-002 | Operations and reliability | Centralized logs, metrics and traces | PLT-003 | Services emit correlated, privacy-safe operational telemetry. |
| OPS-005 | Operations and reliability | Deployment and environment configuration | PLT-003 | Environment configuration is reproducible, secret references are externally managed, and approved versioned changes synchronize to Vercel Development, Preview and Production with deployment verification and rollback. |

### Wave 4 — 19 modules

| Module ID | Workstream | Planned module | Prerequisites | Acceptance gate |
|---|---|---|---|---|
| REC-003 | Grades and academic records | Results publication | REC-002 | Approved results are released to intended learners with publication audit. |
| PPL-003 | Student, staff and faculty | Academic responsibilities | PPL-002, ACA-002 | Teaching, supervision and academic responsibilities have effective dates and ownership. |
| PPL-004 | Student, staff and faculty | Staff assignments and availability | PPL-002 | Work assignments and availability are recorded with conflict validation. |
| PPL-005 | Student, staff and faculty | People documents and credentials | PPL-001, PPL-002 | Documents have access controls, metadata, retention and audit history. |
| FIN-002 | Finance and payments | Student billing and account ledger | FIN-001, PPL-001 | Charges and balances reconcile to student accounts with traceable adjustments. |
| LIB-003 | Library services | Circulation and loan management | LIB-001, PPL-001 | Check-out, return, renewal and loan rules update item availability correctly. |

| MAC-002 | Master Admin Console | Platform configuration console | PLT-003, IAM-005 | Platform configuration changes are validated, permissioned, versioned and synchronized to approved Vercel deployment environments with verification and audit. |
| MAC-003 | Master Admin Console | Security policy administration | IAM-003, IAM-004, IAM-005 | Privileged security policies can be managed with approval and audit controls. |
| MAC-004 | Master Admin Console | Integration and infrastructure administration | INT-001, IAM-005 | Provider and hosting controls are safely managed and observable. |
| MAC-005 | Master Admin Console | Demo-data lifecycle management | PLT-001, IAM-005 | Synthetic demo data can be enabled/disabled, hidden/unhidden and removed; production seeding is prohibited. |
| MAD-002 | Master Admin Dashboard | Tenant activity and onboarding visibility | PLT-002, INT-003 | Provisioning progress and tenant activity are timely and attributable. |
| MAD-003 | Master Admin Dashboard | Service performance and reliability metrics | OPS-002 | Latency, errors and availability are measured with defined thresholds. |
| INT-002 | Integration and orchestration | Webhook intake and verification | INT-001 | Inbound webhooks are authenticated, validated, deduplicated and replay-safe. |
| INT-005 | Integration and orchestration | Hosting and infrastructure orchestration | PLT-003, IAM-005 | Provisioning actions are scoped, auditable, retry-safe and observable. |
| DEV-001 | Developer ecosystem | Developer API gateway and contracts | IAM-003, INT-001 | Versioned APIs expose documented, authorized and rate-controlled contracts. |
| OFF-002 | Offline and device capabilities | IndexedDB local persistence | OFF-001, IAM-001 | Only approved data is cached locally with tenant/user isolation. |
| OFF-005 | Offline and device capabilities | ULMS Device SDK and device registration | IAM-005, OFF-001 | Supported devices register, authenticate and operate within device policy. |
| OPS-003 | Operations and reliability | Health checks and alert management | OPS-002 | Readiness/liveness and actionable alerts reflect actual dependencies. |
| OPS-006 | Operations and reliability | Incident response and disaster recovery | OPS-002, OPS-004 | Incident roles, recovery objectives and tested restoration procedures exist. |

### Wave 5 — 12 modules

| Module ID | Workstream | Planned module | Prerequisites | Acceptance gate |
|---|---|---|---|---|
| ACA-008 | Academic administration | Timetable and room scheduling | ACA-005, PPL-004 | Schedules validate staff, cohort, room and time conflicts. |
| LRN-007 | Learning operations | Class attendance management | ACA-005, PPL-004 | Attendance is recorded, corrected and reported with role-based access. |
| REC-004 | Grades and academic records | Academic record management | ACA-006, REC-003 | Student academic history is complete, versioned and access-controlled. |
| FIN-005 | Finance and payments | Scholarships, sponsorships and waivers | FIN-002, IAM-004 | Awards and waivers follow eligibility, approval and audit rules. |
| LIB-004 | Library services | Reservations and holds | LIB-001, LIB-003 | Eligible users can place, queue and cancel holds consistently. |
| LIB-005 | Library services | Library fines and charges | LIB-003, FIN-002 | Overdue charges follow policy and reconcile to financial accounts. |
| MAD-001 | Master Admin Dashboard | Platform and service health overview | OPS-002, OPS-003 | Dashboard presents authoritative health state and operational status. |
| MAD-004 | Master Admin Dashboard | Resource utilization and capacity view | OPS-002, OPS-003 | Resource consumption and capacity trends are traceable to source metrics. |
| INT-004 | Integration and orchestration | Payment orchestration | INT-001, INT-002 | Payment workflows handle initiation, callbacks, retries, reconciliation and failures. |
| DEV-002 | Developer ecosystem | API credentials, scopes and quotas | IAM-005, DEV-001 | Credentials are scoped, revocable, rotated and usage-limited. |
| DEV-003 | Developer ecosystem | ULMS SDK distribution and compatibility | DEV-001 | Supported SDKs expose stable typed contracts and compatibility guidance. |
| OFF-003 | Offline and device capabilities | Durable offline synchronization engine | OFF-002, INT-003 | Queued changes synchronize reliably with retry and observability. |

### Wave 6 — 6 modules

| Module ID | Workstream | Planned module | Prerequisites | Acceptance gate |
|---|---|---|---|---|
| ACA-007 | Academic administration | Academic progression and standing | ACA-006, REC-004 | Progression rules calculate standing and flag exceptions with traceable decisions. |
| REC-005 | Grades and academic records | Academic transcript management | REC-004 | Official transcripts are generated from verified records with integrity controls. |
| FIN-003 | Finance and payments | Payment processing | FIN-002, INT-001, INT-004 | Payments use provider adapters, idempotency, secure status handling and reconciliation. |
| DEV-004 | Developer ecosystem | Extension registry and lifecycle | DEV-001, DEV-003 | Extensions are registered, permission-scoped, versioned and governed. |
| OFF-004 | Offline and device capabilities | Synchronization conflict resolution | OFF-003 | Conflicts follow explicit domain policies and preserve audit history. |
| ANA-002 | Reporting, search and data insights | Operational and academic analytics | ANA-001, MAD-001 | Metrics are reproducible, time-bounded and traceable to source data. |

### Wave 7 — 2 modules

| Module ID | Workstream | Planned module | Prerequisites | Acceptance gate |
|---|---|---|---|---|
| FIN-004 | Finance and payments | Receipts and payment confirmations | FIN-003 | Receipts are issued only for verified transactions and are auditable. |
| FIN-006 | Finance and payments | Refunds and financial adjustments | FIN-002, FIN-003 | Refunds/adjustments require authorization, reason codes and ledger consistency. |

### Wave 8 — 1 modules

| Module ID | Workstream | Planned module | Prerequisites | Acceptance gate |
|---|---|---|---|---|
| FIN-007 | Finance and payments | Finance reconciliation and reporting | FIN-002, FIN-003, FIN-006 | Institutional totals reconcile against payment-provider and ledger records. |

### Wave 9 — 1 modules

| Module ID | Workstream | Planned module | Prerequisites | Acceptance gate |
|---|---|---|---|---|
| MAD-005 | Master Admin Dashboard | Financial metrics and operational alerts | FIN-007, OPS-002 | Authorized operational and financial indicators surface actionable alerts. |

## Scheduling integrity

- Planned modules in source catalogue: 75.
- Planned modules scheduled in waves: 75.
- Unscheduled planned modules: 0.
- Active modules retained separately: 14.
- Fully implemented and verified modules at this snapshot: 0.

All currently planned modules are assigned to a dependency wave.

## Per-module delivery gate

A module may move from Planned to In progress only when implementation starts on a tracked branch. It may move to Complete only after all applicable gates pass:

1. Responsive React/TypeScript/Tailwind workspace and complete user journeys, including loading, empty, error, denied, retry and conflict states.
2. NestJS/Fastify API, validated DTOs, OpenAPI contract and server-side authorization.
3. MongoDB Native persistence, tenant scoping, schema validation, indexes and versioned migrations.
4. Replica-set transaction behavior and transactional outbox/inbox where applicable.
5. Cross-tenant negative tests, authorization-denial tests, concurrency/idempotency tests and browser end-to-end coverage.
6. Accessibility, operational telemetry, recovery guidance and synchronized docs.
7. Exact-head required CI/security checks passing; deployment or live acceptance evidence where applicable.

## Reporting cadence

Update the canonical catalogue and this register after each verified delivery slice. Report both the original kickoff baseline and current counts when they differ. Record repository, branch, commit SHA, PR, checks, test evidence, blockers and next dependency-ready modules.
