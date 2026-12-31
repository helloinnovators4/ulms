# 91-module frontend traceability matrix

**Source of truth:** `apps/web/src/module-catalog-data.ts`, `apps/web/src/ModuleCatalogWorkspace.tsx` (`getModuleWorkspaceId`) and `apps/web/src/WorkspaceNavigation.tsx` (`WorkspaceId`) on the same commit as this document. The route mapping is repository-specific and must match the workspace registry used by this application.

**Purpose:** expose the complete module-to-workspace route mapping without confusing route presence with implementation or acceptance. This is a traceability baseline, not a completion claim.

## Verified catalogue snapshot

- Catalogue rows parsed from source: **91**
- Roadmap labels: **91 In progress / 0 Planned**
- Workstream routes mapped: **16**
- Module acceptance states in this matrix: **0 verified; 91 not verified**
- Each route is a navigation destination only. It does not prove a module-specific API, persisted transaction, authorization policy, audit event, browser journey, or deployed lifecycle.

## Module-to-route matrix

| Module ID | Module | Workstream | Roadmap status | Frontend route | Dependencies | Acceptance |
|---|---|---|---|---|---|---|
| PLT-001 | Tenant context and isolation | Platform and tenant foundations | In progress | `tenant-management` | IAM-001 | Not verified |
| PLT-002 | Tenant provisioning and lifecycle | Platform and tenant foundations | In progress | `tenant-management` | IAM-006 | Not verified |
| PLT-003 | Platform configuration registry | Platform and tenant foundations | In progress | `tenant-management` | IAM-001 | Not verified |
| PLT-004 | Feature flags and policy controls | Platform and tenant foundations | In progress | `tenant-management` | IAM-003 | Not verified |
| PLT-005 | Institutional organization hierarchy | Platform and tenant foundations | In progress | `tenant-management` | — | Not verified |
| PLT-006 | Localization and regional settings | Platform and tenant foundations | In progress | `tenant-management` | — | Not verified |
| IAM-001 | Authentication and session lifecycle | Identity and access management | In progress | `identity-access` | — | Not verified |
| IAM-002 | Multi-factor authentication | Identity and access management | In progress | `identity-access` | IAM-001 | Not verified — service-level signed OIDC step-up and audited denial policy exists; factor lifecycle and full route coverage remain open |
| IAM-003 | Role-based access control (RBAC) | Identity and access management | In progress | `identity-access` | IAM-001 | Not verified |
| IAM-004 | Attribute-based access control (ABAC) | Identity and access management | In progress | `identity-access` | IAM-001, PLT-001 | Not verified |
| IAM-005 | Privileged access management | Identity and access management | In progress | `identity-access` | IAM-002, IAM-003, IAM-004 | Not verified |
| IAM-006 | User lifecycle and identity provisioning | Identity and access management | In progress | `identity-access` | IAM-001, PLT-001 | Not verified |
| IAM-007 | Security and administrative audit trail | Identity and access management | In progress | `identity-access` | PLT-001 | Not verified — versioned metadata-only audit envelope with trusted attribution, sensitive-field rejection and integrity digest; transactional writer and full coverage remain open |
| IAM-008 | Secret and credential management | Identity and access management | In progress | `identity-access` | PLT-001 | Not verified |
| ACA-001 | Academic calendar and term management | Academic administration | In progress | `academic-structure` | PLT-005, PLT-006 | Not verified |
| ACA-002 | Faculty, school and department management | Academic administration | In progress | `academic-structure` | PLT-005 | Not verified |
| ACA-003 | Program and curriculum management | Academic administration | In progress | `academic-structure` | ACA-002 | Not verified |
| ACA-004 | Course catalog management | Academic administration | In progress | `courses` | ACA-002, ACA-003 | Not verified |
| ACA-005 | Class, cohort and section management | Academic administration | In progress | `courses` | ACA-004 | Not verified |
| ACA-006 | Student admission and enrollment | Academic administration | In progress | `admissions` | IAM-006, ACA-001, ACA-005 | Not verified |
| ACA-007 | Academic progression and standing | Academic administration | In progress | `academic-structure` | ACA-006, REC-004 | Not verified |
| ACA-008 | Timetable and room scheduling | Academic administration | In progress | `timetable-attendance` | ACA-005, PPL-004 | Not verified |
| LRN-001 | Course learning workspace | Learning operations | In progress | `learning-content` | ACA-005, IAM-003 | Not verified — authenticated student course-space API and validated learner course cards/assignment filtering are a partial vertical slice; instructor workspace, course content, resource lifecycle, LTI, browser and replica-set acceptance remain open |
| LRN-002 | Learning content management | Learning operations | In progress | `learning-content` | LRN-001 | Not verified — policy foundation only; API, persistence, object storage/scanning, audience authorization and workspace remain open |
| LRN-003 | Learning activities and resources | Learning operations | In progress | `learning-content` | LRN-001 | Not verified |
| LRN-004 | Assignment creation and submission | Learning operations | In progress | `assessments` | LRN-001, LRN-002 | Not verified — Tenant-scoped assignment APIs and LearningWorkspace support draft creation, publication, closure, student submission/resubmission, instructor review/return, deadline checks, identity-bound enrollment and transactional outbox events. File/rubric integrations, complete course workspace linkage, richer grading integration and replica-set/browser/accessibility acceptance remain open. |
| LRN-005 | Assessment and examination management | Learning operations | In progress | `assessments` | ACA-005, LRN-001 | Not verified |
| LRN-006 | Learning gradebook | Learning operations | In progress | `gradebook` | LRN-004, LRN-005 | Not verified — Authenticated Gradebook workspace and API provide course-offering/roster selection, assessment registers, grading schemes, draft score entry, assessment submission, moderation, immutable result snapshots and release lifecycle. End-to-end grading policy, institutional configuration, integration coverage, replica-set/browser/accessibility and production acceptance remain open. |
| LRN-007 | Class attendance management | Learning operations | In progress | `timetable-attendance` | ACA-005, PPL-004 | Not verified |
| LRN-008 | Course discussions and collaboration | Learning operations | In progress | `learning-content` | LRN-001, COM-003 | Not verified |
| REC-001 | Grade entry | Grades and academic records | In progress | `gradebook` | LRN-006, IAM-003 | Not verified — Gradebook APIs and workspace support tenant-scoped draft score entry/revision for active enrollments, bounded roster projections, identity-link separation, optimistic concurrency and transactional outbox events. Full institutional grading configuration, audit review, replica-set/browser and production acceptance remain open. |
| REC-002 | Grade review and approval | Grades and academic records | In progress | `gradebook` | REC-001, IAM-004 | Not verified — Gradebook APIs and workspace support submitted-assessment moderation, independent approve/return decisions, reasoned immutable moderation history, controlled reopen by original submitter and optimistic lifecycle checks. Institutional moderation policy, appeals, full audit/replica-set/browser/accessibility and production acceptance remain open. |
| REC-003 | Results publication | Grades and academic records | In progress | `student-results` | REC-002 | Not verified — Gradebook APIs and workspace create integrity-protected weighted result snapshots and idempotent RELEASE/SUPERSEDE/REVOKE events; student workspace exposes released-results history and export. Transcript integration, institutional policy, communication delivery, revocation propagation, replica-set/browser/accessibility and production acceptance remain open. |
| REC-004 | Academic record management | Grades and academic records | In progress | `transcripts` | ACA-006, REC-003 | Not verified |
| REC-005 | Academic transcript management | Grades and academic records | In progress | `transcripts` | REC-004 | Not verified — deterministic immutable snapshot policy; transactional persistence, issuer authorization/signing, official rendering, revocation, workspaces and replica-set/browser acceptance remain outstanding |
| PPL-001 | Student profile management | Student, staff and faculty | In progress | `student-records` | IAM-006, PLT-001 | Not verified |
| PPL-002 | Staff and faculty profiles | Student, staff and faculty | In progress | `staff` | IAM-006, PLT-001 | Not verified — immutable proposal and independent approval policy; tenant API, persistence, lifecycle, dedicated workspace and end-to-end acceptance remain open |
| PPL-003 | Academic responsibilities | Student, staff and faculty | In progress | `staff` | PPL-002, ACA-002 | Not verified — immutable effective-date/overlap policy only; tenant persistence, authenticated API, RBAC/ABAC, approvals, audit/outbox, Faculty workspace and replica-set/browser acceptance remain open |
| PPL-004 | Staff assignments and availability | Student, staff and faculty | In progress | `staff` | PPL-002 | Not verified — UTC scheduling plus effective-dated recurring availability policies; persistence, authorization, concurrency-safe booking, audit/outbox, staff workspace and replica-set/browser acceptance remain outstanding |
| PPL-005 | People documents and credentials | Student, staff and faculty | In progress | `staff` | PPL-001, PPL-002 | Not verified — metadata quarantine/release/revocation policy; encrypted storage, scanning, authorization, retention enforcement, credential verification and workspaces remain outstanding |
| FIN-001 | Fee structure and pricing rules | Finance and payments | In progress | `finance` | ACA-003, PLT-006 | Not verified |
| FIN-002 | Student billing and account ledger | Finance and payments | In progress | `finance` | FIN-001, PPL-001 | Not verified — append-only account ledger and balanced double-entry journal policy tests; durable posting, authenticated APIs, audit/outbox, fee/payment integration and workspace remain outstanding |
| FIN-003 | Payment processing | Finance and payments | In progress | `finance` | FIN-002, INT-001, INT-004 | Not verified — trusted provider-event policy; provider adapters, durable idempotency, ledger/audit/outbox transaction, reconciliation and payment workspace remain outstanding |
| FIN-004 | Receipts and payment confirmations | Finance and payments | In progress | `finance` | FIN-003 | Not verified |
| FIN-005 | Scholarships, sponsorships and waivers | Finance and payments | In progress | `finance` | FIN-002, IAM-004 | Not verified |
| FIN-006 | Refunds and financial adjustments | Finance and payments | In progress | `finance` | FIN-002, FIN-003 | Not verified — captured-payment/ledger-bound request, maker-checker review and verified provider outcome; durable reservation, transactional posting, API/workspace and replica-set/browser acceptance remain outstanding |
| FIN-007 | Finance reconciliation and reporting | Finance and payments | In progress | `finance` | FIN-002, FIN-003, FIN-006 | Not verified |
| LIB-001 | Library catalog and holdings | Library services | In progress | `library` | PLT-001 | Not verified — tenant-scoped catalog API and authenticated responsive search/create workspace; holdings, digital entitlements, replica-set HTTP negative tests, browser E2E and WCAG 2.2 remain open |
| LIB-002 | Digital library resources | Library services | In progress | `library` | LIB-001, IAM-003 | Not verified — A deterministic tenant-bound digital-resource license policy validates resource ownership, license status/window, permitted view/download/offline actions, audience roles and concurrency limits with focused unit tests. Persistent license registry, trusted entitlement resolution, atomic session leases, secure content delivery, MAC/MAD, offline enforcement and provider/browser/replica-set acceptance remain open. |
| LIB-003 | Circulation and loan management | Library services | In progress | `library` | LIB-001, PPL-001 | Not verified — trusted checkout/renewal/return/lost policy; persistence, inventory concurrency, holds, fines, notifications and librarian/student workspaces remain outstanding |
| LIB-004 | Reservations and holds | Library services | In progress | `library` | LIB-001, LIB-003 | Not verified — trusted FIFO hold lifecycle, copy allocation and LIB-003 checkout linkage; durable queue, transaction, APIs, notices, workspace and replica-set/browser acceptance remain outstanding |
| LIB-005 | Library fines and charges | Library services | In progress | `library` | LIB-003, FIN-002 | Not verified — deterministic tenant-bound overdue/lost/damage assessment policy and tests are a partial foundation; persistence, FIN-002 posting, API, worker, workspace and replica-set/browser acceptance remain open |
| COM-001 | Notice and announcement publishing | Communication and notices | In progress | `communications` | IAM-003 | Not verified — tenant-scoped API and AnnouncementWorkspace proposed on current mainline; scheduled publication worker, authoritative audience resolution, delivery integration and browser/replica-set acceptance remain open |
| COM-002 | Audience targeting and segmentation | Communication and notices | In progress | `communications` | PLT-001, IAM-004 | Not verified — policy foundation only; persistence, API, delivery integration and browser/replica-set acceptance remain open |
| COM-003 | Notification delivery orchestration | Communication and notices | In progress | `notifications` | COM-001, INT-001 | Not verified |
| COM-004 | Communication templates | Communication and notices | In progress | `communications` | COM-001 | Not verified — API validation/rendering policy for localized plain-text templates added; tenant persistence, immutable lifecycle, authorization, audit/outbox and delivery integration remain open |
| COM-005 | User communication preferences | Communication and notices | In progress | `communications` | IAM-001 | Not verified — tenant-scoped self-service preference API, strict persistence and responsive authenticated preference workspace; dispatch integration, consent/version history and provider privacy controls remain open |
| MAC-001 | Tenant administration console | Master Admin Console | In progress | `tenant-lifecycle` | PLT-002, IAM-005 | Not verified — two-person tenant command authorization policy; registry/provisioning APIs, MAC workspace, durable audit/outbox and replica-set/browser acceptance remain outstanding |
| MAC-002 | Platform configuration console | Master Admin Console | In progress | `tenant-management` | PLT-003, IAM-005 | Not verified — metadata-only config revision policy with secret-reference and independent production approval; MAC UI/Vercel sync remains open |
| MAC-003 | Security policy administration | Master Admin Console | In progress | `policies` | IAM-003, IAM-004, IAM-005 | Not verified — privileged version-bound security policy command authorization is a partial policy foundation; durable registry, approval persistence, propagation, MAC workspace and replica-set/browser acceptance remain open |
| MAC-004 | Integration and infrastructure administration | Master Admin Console | In progress | `partners` | INT-001, IAM-005 | Not verified |
| MAC-005 | Demo-data lifecycle management | Master Admin Console | In progress | `mac` | PLT-001, IAM-005 | Not verified |
| MAD-001 | Platform and service health overview | Master Admin Dashboard | In progress | `mad` | OPS-002, OPS-003 | Not verified — PR #976 adds strict no-store live liveness/readiness checks for the serving API instance; cluster-wide telemetry, worker/provider status, SLI/SLO history and alerts remain open |
| MAD-002 | Tenant activity and onboarding visibility | Master Admin Dashboard | In progress | `mad` | PLT-002, INT-003 | Not verified |
| MAD-003 | Service performance and reliability metrics | Master Admin Dashboard | In progress | `mad` | OPS-002 | Not verified — deterministic SLI/SLO policy only; telemetry ingestion, durable rollups, SLO registry, charts/alerts and end-to-end acceptance remain open |
| MAD-004 | Resource utilization and capacity view | Master Admin Dashboard | In progress | `mad` | OPS-002, OPS-003 | Not verified |
| MAD-005 | Financial metrics and operational alerts | Master Admin Dashboard | In progress | `mad` | FIN-007, OPS-002 | Not verified — aggregate policy only; ingestion, durable aggregation, dashboards and alerts remain open |
| INT-001 | Provider adapter framework | Integration and orchestration | In progress | `partners` | PLT-003 | Not verified |
| INT-002 | Webhook intake and verification | Integration and orchestration | In progress | `partners` | INT-001 | Not verified |
| INT-003 | Durable event and transactional outbox | Integration and orchestration | In progress | `partners` | PLT-001 | Not verified |
| INT-004 | Payment orchestration | Integration and orchestration | In progress | `partners` | INT-001, INT-002 | Not verified — pure policy only; provider runtime, persistence, verified callbacks, outbox, retries, reconciliation and frontend remain open |
| INT-005 | Hosting and infrastructure orchestration | Integration and orchestration | In progress | `hosting` | PLT-003, IAM-005 | Not verified |
| DEV-001 | Developer API gateway and contracts | Developer ecosystem | In progress | `developer` | IAM-003, INT-001 | Not verified |
| DEV-002 | API credentials, scopes and quotas | Developer ecosystem | In progress | `developer` | IAM-005, DEV-001 | Not verified — metadata, request-evaluation and optimistic revocation policy with focused tests; secret issuance, durable registry, atomic quotas, gateway enforcement, audit/outbox and browser/replica-set acceptance remain open |
| DEV-003 | ULMS SDK distribution and compatibility | Developer ecosystem | In progress | `developer` | DEV-001 | Not verified |
| DEV-004 | Extension registry and lifecycle | Developer ecosystem | In progress | `developer` | DEV-001, DEV-003 | Not verified |
| OFF-001 | Progressive Web App shell and installability | Offline and device capabilities | In progress | `devices` | PLT-003 | Not verified |
| OFF-002 | IndexedDB local persistence | Offline and device capabilities | In progress | `devices` | OFF-001, IAM-001 | Not verified — approved read-only IndexedDB cache with tenant/user partitioning, TTL and sensitive-field validation; browser E2E and sync/conflict workflows remain open |
| OFF-003 | Durable offline synchronization engine | Offline and device capabilities | In progress | `devices` | OFF-002, INT-003 | Not verified — tenant/device-bound mutation envelope and conflict outcomes; IndexedDB queue, encryption, Service Worker, durable server sync and device acceptance remain outstanding |
| OFF-004 | Synchronization conflict resolution | Offline and device capabilities | In progress | `devices` | OFF-003 | Not verified — conflict decision policy only; replay integration, persistence and user resolution remain open |
| OFF-005 | ULMS Device SDK and device registration | Offline and device capabilities | In progress | `devices` | IAM-005, OFF-001 | Not verified |
| OPS-001 | Background worker and job orchestration | Operations and reliability | In progress | `hosting` | INT-003 | Not verified — trusted tenant job-envelope policy validates tenant identity, bounded JSON payloads, idempotency identifiers and capped retry settings; durable persistence, worker runtime and replica-set acceptance remain outstanding |
| OPS-002 | Centralized logs, metrics and traces | Operations and reliability | In progress | `hosting` | PLT-003 | Not verified |
| OPS-003 | Health checks and alert management | Operations and reliability | In progress | `hosting` | OPS-002 | Not verified |
| OPS-004 | Backup and restore operations | Operations and reliability | In progress | `hosting` | PLT-001 | Not verified |
| OPS-005 | Deployment and environment configuration | Operations and reliability | In progress | `hosting` | PLT-003 | Not verified |
| OPS-006 | Incident response and disaster recovery | Operations and reliability | In progress | `hosting` | OPS-002, OPS-004 | Not verified |
| ANA-001 | Institutional reporting framework | Reporting, search and data insights | In progress | `reporting` | PLT-001, IAM-004 | Not verified |
| ANA-002 | Operational and academic analytics | Reporting, search and data insights | In progress | `reporting` | ANA-001, MAD-001 | Not verified |
| ANA-003 | Secure export and scheduled report delivery | Reporting, search and data insights | In progress | `records-management` | ANA-001, COM-003 | Not verified — pure export request/approval/reauthorization policy only; job persistence, artifact storage, COM-003 delivery, API/UI and acceptance remain open |
| ANA-004 | Cross-domain search and discovery | Reporting, search and data insights | In progress | `search` | IAM-004, PLT-001 | Not verified — pure tenant/IAM-bound query plan, safe index projection, source-version ordering and candidate reauthorization policy only; search backend, worker, API/UI and IAM-004 adapter remain open |

## Evidence rules

1. **Route mapping** is derived only from the explicit workstream-to-route map. A route is not evidence that the underlying business process is executable.
2. **Roadmap status** is copied from the canonical module catalogue. “In progress” does not mean implemented, integrated, deployed, or accepted.
3. **Acceptance** remains “Not verified” until the module's actual user journey passes the acceptance rule below in an authenticated deployment.
4. **API, authorization, tenant context, persistence, audit/events, failure handling, tests and deployment** must be evidenced separately per module. This matrix intentionally does not infer those capabilities from labels, generic screens, or route registration.
5. Where a route currently renders a generic domain workspace, its own UI explicitly identifies disconnected/API-pending/non-executable states. Replace it with a domain-specific workflow only alongside the real API contract and tests; never simulate successful transactions.

## Required per-module evidence before promotion

For every row, attach references for:
- domain API contract and implementation;
- authenticated persona and server-enforced RBAC/ABAC;
- trusted tenant-context propagation and cross-tenant denial tests;
- real persistence and transaction/outbox behavior where applicable;
- auditable state transitions and immutable history where required;
- loading, empty, validation, permission-denied, conflict, retry and unavailable states;
- module-specific automated tests, including browser end-to-end coverage;
- deployment configuration and live health/acceptance evidence.

## Acceptance rule

A module may be marked verified only when its real user journey works in the deployed application with authenticated identities, server-enforced authorization, trusted tenant context, persisted state, auditability, tested failure states, and passing module-specific end-to-end tests. A successful build, route, mock, demo fixture, or roadmap status is insufficient.

## Synchronization

This document is maintained in both ULMS repositories using their established documentation roots:
- Development repository: `docs/frontend/91-module-frontend-traceability-matrix.md`
- Original repository: `DOCS/91-Module-Frontend-Traceability-Matrix.md`

Update the two copies together when the canonical catalogue or route map changes.


## PPL-001 rebased student-profile workspace increment — 2026-12-22

- Student portal profile workspace is mounted in the existing authenticated tenant session and uses the existing API request client.
- API module is registered in the current NestJS application; migration 0055 follows existing migration 0054 without rewriting migration history.
- Service, HTTP integration, migration and frontend contract/workspace tests are included in the proposed increment.
- This is not a claim of full student-record lifecycle acceptance or GDPR compliance; privacy controls, consent/legal basis, field-level authorization, retention and operational evidence remain required.


## PPL-001 — Student profile workspace mainline verification (22 December 2026)

PR #1012 merged the student profile workspace and API vertical slice at merge commit c4052927e234fe9818e7568a44bdf0e10ff88030. Exact-head CI, CodeQL, dependency review, API container image and repository governance all passed. CI included API typecheck/build, 1,180 tests with zero failures and zero skips, the three-member MongoDB replica-set HTTP acceptance test, and browser workspace contract tests. Full browser E2E, field-level privacy/consent lifecycle, authorization catalogue/grant provisioning and production operations remain outstanding; do not mark the module complete.


## PPL-002 — Staff and faculty profiles policy foundation (proposed PR #1013)

- Adds immutable normalization for staff identifiers, display names, employee numbers, job titles, employment statuses, date-only lifecycle dates and organizational affiliations.
- Enforces valid calendar dates, lifecycle constraints, unique organizational affiliations and at most one primary affiliation.
- Provides an allowlisted directory projection; employee number is omitted by default and undeclared contact/payroll/credential fields are not copied.
- This pure policy is not an authorization boundary and is not an operational staff profile service. Tenant ownership, organization-unit existence, persistence, audit/outbox, IAM provisioning, field-level access and the Faculty workspace remain unimplemented in this increment.


## COM-001 — current-mainline announcement workspace/API proposal (PR #1019)

- AnnouncementWorkspace is mounted on the existing communications route and uses the authenticated request client plus active tenant identifier.
- API exposes tenant-scoped listing, draft/scheduled creation and version-checked publish/withdraw lifecycle operations.
- Migration 0056 follows current mainline migrations 0052 academic timetables, 0053 communication preferences, 0054 library catalog and 0055 student profiles; migration registry and HTTP/migration tests use 0056.
- This is a partial increment. Automatic scheduled publication, provider delivery, verified audience membership/role/department/cohort resolution, full approval controls and complete browser/replica-set acceptance remain outstanding.


## PPL-001 student profile workspace — merged 2026-12-23

- PR #1012 merged as `c4052927e234fe981e7568a44bdf0e10ff88030`.
- StudentProfileWorkspace is mounted in the student portal and calls the tenant-scoped profile API through the shared authenticated request client.
- API writes use trusted tenant context, optimistic version checks, request replay protection and transactional outbox events; migration 0055 is registered after mainline migration 0054.
- Exact-head CI, CodeQL, Dependency Review, API container build and repository governance passed.
- Acceptance remains Not verified: permission provisioning, field-level privacy/consent/legal basis, complete student lifecycle, browser accessibility/E2E and production deployment evidence remain open.

## COM-001 frontend/API contract gap — audited 2026-12-23

- AnnouncementWorkspace exists and is mounted; migration 0056 and the deterministic independent-approval publication policy also exist.
- No production announcement controller/service was found in the current registered API modules. The workspace's direct publish and reasonless withdrawal controls do not match the policy's submit/independent-approve and reasoned-withdraw requirements.
- Treat the component as a UI foundation only. The next implementation must add the API/service, audience verification, approval and audit/outbox transaction, schedule worker/delivery handoff, and align the UI before the workflow can be accepted.
