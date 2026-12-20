# 91-module frontend traceability matrix

**Source of truth:** `apps/web/src/module-catalog-data.ts` and `apps/web/src/module-workspace-route.mjs` on the same commit as this document.

**Purpose:** expose the complete module-to-workspace route mapping without confusing route presence with implementation or acceptance. This is a traceability baseline, not a completion claim.

## Verified catalogue snapshot

- Catalogue rows parsed from source: **91**
- Roadmap labels: **24 In progress / 67 Planned**
- Workstream routes mapped: **16**
- Module acceptance states in this matrix: **0 verified; 91 not verified**
- Each route is a navigation destination only. It does not prove a module-specific API, persisted transaction, authorization policy, audit event, browser journey, or deployed lifecycle.

## Module-to-route matrix

| Module ID | Module | Workstream | Roadmap status | Frontend route | Dependencies | Acceptance |
|---|---|---|---|---|---|---|
| PLT-001 | Tenant context and isolation | Platform and tenant foundations | In progress | `tenant` | IAM-001 | Not verified |
| PLT-002 | Tenant provisioning and lifecycle | Platform and tenant foundations | In progress | `tenant` | IAM-006 | Not verified — provisioning API and audit transaction added; MAC workflow and acceptance remain open |
| PLT-003 | Platform configuration registry | Platform and tenant foundations | In progress | `macConfig` | IAM-001 | Not verified — dedicated MAC registry workspace and privileged versioned read/publish APIs committed; browser E2E and replica-set HTTP acceptance remain open |
| PLT-004 | Feature flags and policy controls | Platform and tenant foundations | In progress | `tenant` | IAM-003 | Not verified — MAC management and deterministic preview API added; tenant runtime evaluation, cache invalidation, UI and replica-set acceptance remain open |
| PLT-005 | Institutional organization hierarchy | Platform and tenant foundations | In progress | `tenant` | — | Not verified |
| PLT-006 | Localization and regional settings | Platform and tenant foundations | In progress | `tenant` | — | Not verified — MAC regional settings API added; workspace UI, tenant default propagation and replica-set HTTP acceptance remain open |
| IAM-001 | Authentication and session lifecycle | Identity and access management | In progress | `identityAccess` | — | Not verified — authenticated session/logout endpoints and live replica-set revocation acceptance added; login/refresh/recovery and browser E2E remain open |
| IAM-002 | Multi-factor authentication | Identity and access management | Planned | `identityAccess` | IAM-001 | Not verified |
| IAM-003 | Role-based access control (RBAC) | Identity and access management | In progress | `identityAccess` | IAM-001 | Not verified |
| IAM-004 | Attribute-based access control (ABAC) | Identity and access management | In progress | `identityAccess` | IAM-001, PLT-001 | Not verified |
| IAM-005 | Privileged access management | Identity and access management | Planned | `identityAccess` | IAM-002, IAM-003, IAM-004 | Not verified |
| IAM-006 | User lifecycle and identity provisioning | Identity and access management | Planned | `identityAccess` | IAM-001, PLT-001 | Not verified |
| IAM-007 | Security and administrative audit trail | Identity and access management | In progress | `identityAccess` | PLT-001 | Not verified — privileged audit read/export uses separate grants, recent MFA step-up, bounded query/pagination and transactional access evidence; integrity verification/tamper detection tests added, while authenticated replica-set acceptance and UI filtering remain open |
| IAM-008 | Secret and credential management | Identity and access management | In progress | `identityAccess` | PLT-001 | Not verified — MAC metadata-only API accepts approved vault references, enforces provider/scheme and rotation bounds, and never returns the secret reference; provider integration, runtime injection, rotation execution and frontend remain open |
| ACA-001 | Academic calendar and term management | Academic administration | In progress | `academicAdmin` | PLT-005, PLT-006 | Not verified |
| ACA-002 | Faculty, school and department management | Academic administration | In progress | `academicAdmin` | PLT-005 | Not verified — protected tenant-scoped hierarchy API and academic organization workspace exist; replica-set, cross-tenant and end-to-end acceptance remain open |
| ACA-003 | Program and curriculum management | Academic administration | In progress | `academicAdmin` | ACA-002 | Not verified |
| ACA-004 | Course catalog management | Academic administration | In progress | `academicAdmin` | ACA-002, ACA-003 | Not verified |
| ACA-005 | Class, cohort and section management | Academic administration | In progress | `academicAdmin` | ACA-004 | Not verified |
| ACA-006 | Student admission and enrollment | Academic administration | In progress | `academicAdmin` | IAM-006, ACA-001, ACA-005 | Not verified |
| ACA-007 | Academic progression and standing | Academic administration | Planned | `academicAdmin` | ACA-006, REC-004 | Not verified |
| ACA-008 | Timetable and room scheduling | Academic administration | Planned | `academicAdmin` | ACA-005, PPL-004 | Not verified |
| LRN-001 | Course learning workspace | Learning operations | Planned | `learning` | ACA-005, IAM-003 | Not verified |
| LRN-002 | Learning content management | Learning operations | Planned | `learning` | LRN-001 | Not verified |
| LRN-003 | Learning activities and resources | Learning operations | Planned | `learning` | LRN-001 | Not verified |
| LRN-004 | Assignment creation and submission | Learning operations | In progress | `learning` | LRN-001, LRN-002 | Not verified |
| LRN-005 | Assessment and examination management | Learning operations | In progress | `learning` | ACA-005, LRN-001 | Not verified |
| LRN-006 | Learning gradebook | Learning operations | Planned | `learning` | LRN-004, LRN-005 | Not verified |
| LRN-007 | Class attendance management | Learning operations | Planned | `learning` | ACA-005, PPL-004 | Not verified |
| LRN-008 | Course discussions and collaboration | Learning operations | Planned | `learning` | LRN-001, COM-003 | Not verified |
| REC-001 | Grade entry | Grades and academic records | Planned | `records` | LRN-006, IAM-003 | Not verified |
| REC-002 | Grade review and approval | Grades and academic records | Planned | `records` | REC-001, IAM-004 | Not verified |
| REC-003 | Results publication | Grades and academic records | Planned | `records` | REC-002 | Not verified |
| REC-004 | Academic record management | Grades and academic records | Planned | `records` | ACA-006, REC-003 | Not verified |
| REC-005 | Academic transcript management | Grades and academic records | Planned | `records` | REC-004 | Not verified |
| PPL-001 | Student profile management | Student, staff and faculty | Planned | `students` | IAM-006, PLT-001 | Not verified |
| PPL-002 | Staff and faculty profiles | Student, staff and faculty | Planned | `students` | IAM-006, PLT-001 | Not verified |
| PPL-003 | Academic responsibilities | Student, staff and faculty | Planned | `students` | PPL-002, ACA-002 | Not verified |
| PPL-004 | Staff assignments and availability | Student, staff and faculty | Planned | `students` | PPL-002 | Not verified |
| PPL-005 | People documents and credentials | Student, staff and faculty | Planned | `students` | PPL-001, PPL-002 | Not verified |
| FIN-001 | Fee structure and pricing rules | Finance and payments | Planned | `finance` | ACA-003, PLT-006 | Not verified |
| FIN-002 | Student billing and account ledger | Finance and payments | Planned | `finance` | FIN-001, PPL-001 | Not verified |
| FIN-003 | Payment processing | Finance and payments | Planned | `finance` | FIN-002, INT-001, INT-004 | Not verified |
| FIN-004 | Receipts and payment confirmations | Finance and payments | Planned | `finance` | FIN-003 | Not verified |
| FIN-005 | Scholarships, sponsorships and waivers | Finance and payments | Planned | `finance` | FIN-002, IAM-004 | Not verified |
| FIN-006 | Refunds and financial adjustments | Finance and payments | Planned | `finance` | FIN-002, FIN-003 | Not verified |
| FIN-007 | Finance reconciliation and reporting | Finance and payments | Planned | `finance` | FIN-002, FIN-003, FIN-006 | Not verified |
| LIB-001 | Library catalog and holdings | Library services | Planned | `library` | PLT-001 | Not verified |
| LIB-002 | Digital library resources | Library services | Planned | `library` | LIB-001, IAM-003 | Not verified |
| LIB-003 | Circulation and loan management | Library services | Planned | `library` | LIB-001, PPL-001 | Not verified |
| LIB-004 | Reservations and holds | Library services | Planned | `library` | LIB-001, LIB-003 | Not verified |
| LIB-005 | Library fines and charges | Library services | Planned | `library` | LIB-003, FIN-002 | Not verified |
| COM-001 | Notice and announcement publishing | Communication and notices | In progress | `communications` | IAM-003 | Not verified — tenant-scoped authoring/lifecycle API, strict schema migration and communications workspace mounted; scheduler, audience delivery and acceptance remain open |
| COM-002 | Audience targeting and segmentation | Communication and notices | Planned | `communications` | PLT-001, IAM-004 | Not verified |
| COM-003 | Notification delivery orchestration | Communication and notices | In progress | `communications` | COM-001, INT-001 | Not verified |
| COM-004 | Communication templates | Communication and notices | Planned | `communications` | COM-001 | Not verified |
| COM-005 | User communication preferences | Communication and notices | In progress | `communications` | IAM-001 | Not verified |
| MAC-001 | Tenant administration console | Master Admin Console | In progress | `mac` | PLT-002, IAM-005 | Not verified — tenant provisioning/lifecycle API increment; workspace and full acceptance remain open |
| MAC-002 | Platform configuration console | Master Admin Console | Planned | `mac` | PLT-003, IAM-005 | Not verified |
| MAC-003 | Security policy administration | Master Admin Console | Planned | `mac` | IAM-003, IAM-004, IAM-005 | Not verified |
| MAC-004 | Integration and infrastructure administration | Master Admin Console | Planned | `mac` | INT-001, IAM-005 | Not verified |
| MAC-005 | Demo-data lifecycle management | Master Admin Console | Planned | `mac` | PLT-001, IAM-005 | Not verified |
| MAD-001 | Platform and service health overview | Master Admin Dashboard | Planned | `mad` | OPS-002, OPS-003 | Not verified |
| MAD-002 | Tenant activity and onboarding visibility | Master Admin Dashboard | Planned | `mad` | PLT-002, INT-003 | Not verified |
| MAD-003 | Service performance and reliability metrics | Master Admin Dashboard | Planned | `mad` | OPS-002 | Not verified |
| MAD-004 | Resource utilization and capacity view | Master Admin Dashboard | Planned | `mad` | OPS-002, OPS-003 | Not verified |
| MAD-005 | Financial metrics and operational alerts | Master Admin Dashboard | Planned | `mad` | FIN-007, OPS-002 | Not verified |
| INT-001 | Provider adapter framework | Integration and orchestration | Planned | `integrations` | PLT-003 | Not verified |
| INT-002 | Webhook intake and verification | Integration and orchestration | Planned | `integrations` | INT-001 | Not verified |
| INT-003 | Durable event and transactional outbox | Integration and orchestration | In progress | `integrations` | PLT-001 | Not verified |
| INT-004 | Payment orchestration | Integration and orchestration | Planned | `integrations` | INT-001, INT-002 | Not verified |
| INT-005 | Hosting and infrastructure orchestration | Integration and orchestration | Planned | `integrations` | PLT-003, IAM-005 | Not verified |
| DEV-001 | Developer API gateway and contracts | Developer ecosystem | Planned | `developer` | IAM-003, INT-001 | Not verified |
| DEV-002 | API credentials, scopes and quotas | Developer ecosystem | Planned | `developer` | IAM-005, DEV-001 | Not verified |
| DEV-003 | ULMS SDK distribution and compatibility | Developer ecosystem | Planned | `developer` | DEV-001 | Not verified |
| DEV-004 | Extension registry and lifecycle | Developer ecosystem | Planned | `developer` | DEV-001, DEV-003 | Not verified |
| OFF-001 | Progressive Web App shell and installability | Offline and device capabilities | In progress | `devices` | PLT-003 | Not verified — installable manifest/icons, prompt-based install and update flows, app-shell caching and API cache exclusion are implemented; device data sync and offline record policies remain separate modules |
| OFF-002 | IndexedDB local persistence | Offline and device capabilities | Planned | `devices` | OFF-001, IAM-001 | Not verified |
| OFF-003 | Durable offline synchronization engine | Offline and device capabilities | Planned | `devices` | OFF-002, INT-003 | Not verified |
| OFF-004 | Synchronization conflict resolution | Offline and device capabilities | Planned | `devices` | OFF-003 | Not verified |
| OFF-005 | ULMS Device SDK and device registration | Offline and device capabilities | Planned | `devices` | IAM-005, OFF-001 | Not verified |
| OPS-001 | Background worker and job orchestration | Operations and reliability | Planned | `platformOperations` | INT-003 | Not verified |
| OPS-002 | Centralized logs, metrics and traces | Operations and reliability | Planned | `platformOperations` | PLT-003 | Not verified |
| OPS-003 | Health checks and alert management | Operations and reliability | Planned | `platformOperations` | OPS-002 | Not verified |
| OPS-004 | Backup and restore operations | Operations and reliability | Planned | `platformOperations` | PLT-001 | Not verified |
| OPS-005 | Deployment and environment configuration | Operations and reliability | Planned | `platformOperations` | PLT-003 | Not verified |
| OPS-006 | Incident response and disaster recovery | Operations and reliability | Planned | `platformOperations` | OPS-002, OPS-004 | Not verified |
| ANA-001 | Institutional reporting framework | Reporting, search and data insights | Planned | `reporting` | PLT-001, IAM-004 | Not verified |
| ANA-002 | Operational and academic analytics | Reporting, search and data insights | Planned | `reporting` | ANA-001, MAD-001 | Not verified |
| ANA-003 | Secure export and scheduled report delivery | Reporting, search and data insights | Planned | `reporting` | ANA-001, COM-003 | Not verified |
| ANA-004 | Cross-domain search and discovery | Reporting, search and data insights | Planned | `reporting` | IAM-004, PLT-001 | Not verified |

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
