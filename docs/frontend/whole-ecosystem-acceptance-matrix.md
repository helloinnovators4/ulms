# Whole-ecosystem frontend acceptance matrix

**Checkpoint:** 30 December 2026  
**Scope:** All 91 atomic modules and all 16 engineering workstreams  
**Status rule:** This document is an acceptance control, not a completion claim. A module remains *In progress* until every applicable gate below is evidenced against the current repository head and a live authenticated tenant.

## 1. Non-negotiable acceptance gates

A frontend increment is not complete because a route, card, mock dataset, static table, or design system component exists.

| Gate | Required evidence |
|---|---|
| F1 — Route and navigation | Reachable from the correct role workspace; direct route, browser refresh, back/forward and tab lifecycle work. |
| F2 — Authentication | Unauthenticated, expired, revoked and re-authenticated sessions behave safely; no stale protected data remains visible. |
| F3 — Tenant boundary | Tenant comes from trusted session/server context; switching tenant clears scoped state and cache; cross-tenant access is rejected by the server. |
| F4 — Authorization | Server-side RBAC/ABAC and object/field-level checks govern every read and mutation; hidden controls are not treated as security. |
| F5 — Real data contract | Typed request/response contract maps to an implemented API; no fabricated success, local-only business transaction or synthetic production record. |
| F6 — Lifecycle | Supported create/read/update/submit/approve/publish/cancel/archive/reverse operations have explicit state and concurrency handling. Only applicable operations are required. |
| F7 — Failure handling | Loading, empty, validation, forbidden, unauthorized, conflict, unavailable, retry and success states are accessible and actionable. |
| F8 — Audit and provenance | Mutations preserve actor, tenant, reason, correlation/idempotency and audit/outbox evidence where required by the domain. |
| F9 — Accessibility and responsive UI | Keyboard operation, labels, focus management, screen-reader status, contrast and mobile/tablet layouts pass automated and manual checks. |
| F10 — Offline/PWA | Only explicitly permitted data is cached; cache keys include tenant and principal scope; expiry, logout, revocation and conflict handling are tested. |
| F11 — Automated verification | Unit/contract/component tests, route integration, API integration and relevant security/tenant tests pass on the exact PR head. |
| F12 — Live acceptance | Browser-driven end-to-end acceptance against an authenticated non-production tenant and the real service stack is recorded. |

## 2. Completion and reporting rules

- The atomic module catalogue remains the authoritative inventory of 91 modules, identifiers, dependencies, workstreams, status and module-specific acceptance criteria.
- Keep every existing module identifier and dependency. Do not silently rename, merge, delete, duplicate or omit catalog entries.
- A module may have multiple frontend increments. Incremental PRs do not promote the module to complete.
- Record evidence against the exact commit SHA. A successful CI run on an earlier SHA is not evidence for the current head.
- A module is **Verified complete** only when its module-specific criteria and all applicable F1–F12 gates pass.
- A blocked integration must be labelled **Blocked — backend/API prerequisite**, with the missing endpoint/contract, owner and next dependency stated. Do not substitute mock data or pretend the workflow is operational.
- Distinguish **implemented**, **integrated**, **tested**, **live accepted** and **production enabled**. These are separate states.
- Do not expose platform-wide privileged controls in institutional role workspaces. MAC is the privileged control plane; MAD is operational visibility with separately authorized actions only.
- Synthetic demo fixtures must remain isolated from production data and tenant namespaces.

## 3. Sixteen parallel workstreams

Each workstream proceeds in parallel, with dependencies respected at API and data-contract boundaries.

| # | Workstream | Frontend acceptance focus |
|---:|---|---|
| 1 | Whole-ecosystem shell and navigation | Authenticated shell, role-aware navigation, workspace tabs, search, responsive layout and error boundaries. |
| 2 | Academic administration | Organizations, academic calendars, terms, policies, curriculum, programmes and governance workflows. |
| 3 | Timetabling and attendance | Scheduling, rooms, cohorts, staff assignments, attendance capture, corrections and audit. |
| 4 | Admissions and enrolment | Applicant lifecycle, decisions, offers, registration, course selection and enrolment changes. |
| 5 | Learning management | Course spaces, materials, activities, discussions, submissions and participation. |
| 6 | Assessment and examinations | Assessment setup, submission, marking, moderation, appeals, release and result history. |
| 7 | Student records and services | Student profile, lifecycle, released results, transcript, support case and service request. |
| 8 | Staff and faculty | Profiles, appointments, roles, workload, teaching assignments and staff self-service. |
| 9 | Finance and payments | Fee schedules, accounts, ledger, invoices, provider payment, receipts, awards, refunds and reconciliation. |
| 10 | Library and resources | Catalogue, holdings, loans, returns, reservations, digital entitlements and resource booking. |
| 11 | Communications and collaboration | Audience resolution, announcements, messaging, delivery, preferences, consent and moderation. |
| 12 | Institutional records and quality | Document lifecycle, retention, legal hold, accreditation, quality review and controlled export. |
| 13 | Analytics and institutional intelligence | Governed metric definitions, provenance, freshness, privacy thresholds, dashboards and exports. |
| 14 | AI education ecosystem | AI Lecturer and the nine other principal AI product domains, with consent, tenant policy, provenance, evaluation and human oversight. |
| 15 | MAC, MAD and platform governance | Tenant lifecycle, privileged policy, environment controls, grants, audit, operational visibility and approvals. |
| 16 | Integrations, developer ecosystem and operations | API/SDK, webhooks, provider adapters, hosting, deployment, device lifecycle, PWA sync, observability and reliability. |

## 4. Recent frontend delivery evidence (29–30 December 2026)

The following increments have been merged into their respective repository main branches after exact-head CI/security workflow checks passed:

| Repository | PR | Increment | Remaining acceptance boundary |
|---|---:|---|---|
| developulms/ulms | #1342 | Tenant-scoped student records workspace | Authenticated browser/API lifecycle and live tenant acceptance. |
| developulms/ulms | #1343 | Tenant-scoped communications audience workspace | Audience resolution, consent enforcement and live delivery acceptance. |
| developulms/ulms | #1344 | Authenticated notification preferences workspace | Provider delivery and end-to-end preference enforcement. |
| developulms/ulms | #1345 | Tenant-scoped attendance operations workspace | Real timetable/attendance lifecycle and audit acceptance. |
| developulms/ulms | #1348 | Safe MAC grant inventory refresh and retry | Privileged-session/MFA acceptance and audit verification. |
| developulms/ulms | #1349 | Enrolment register search accessibility | Browser acceptance in an authenticated tenant. |
| developulms/ulms | #1350 | Student assignment search accessibility | Learning-workspace browser acceptance. |
| developulms/ulms | #1351 | Announcement register search accessibility | Tenant audience and delivery lifecycle remain separate gates. |
| developulms/ulms | #1352 | Course register filter accessibility | Browser acceptance for course and offering filters. |
| developulms/ulms | #1346 | Whole-ecosystem frontend acceptance matrix | Documentation control only; it does not itself implement modules. |
| developulms/ulms | #1347 | Route-coverage tests for generic domain fallback destinations | Proves route resolution only; generic fallback is not a dedicated operational workspace. |
| helloinnovators4/ulms | #473 | Enrolment register search accessibility | Browser acceptance in an authenticated tenant. |
| helloinnovators4/ulms | #474 | Student course registration search accessibility | Student self-registration lifecycle acceptance. |
| helloinnovators4/ulms | #475 | Student notification readiness correction | Notification inbox/preferences end-to-end acceptance. |
| helloinnovators4/ulms | #476 | Course register filter accessibility | Browser acceptance for course and offering filters. |
| helloinnovators4/ulms | #471 | Mirrored whole-ecosystem frontend acceptance matrix | Documentation control only; it does not itself implement modules. |

The whole-ecosystem programme documentation PR (#1341) remains under review. PR #1347 is merged and tests route resolution for generic fallback destinations; it does not convert those destinations into dedicated operational workspaces. Successful CI, merge status, and a mounted route are not proof of a complete module. No increment above should be promoted to *Verified complete* without its module-specific live acceptance evidence.

## 5. Whole-ecosystem frontend inventory

The route shell currently exposes dedicated and domain-based workspace surfaces. A route or domain configuration alone is not evidence of an operational module.

The following areas require explicit traceability from each atomic module ID to its route/component, API contract, authorization boundary, tests and live acceptance evidence:

- Student and faculty portals; role-based workspace entry points.
- Academic calendars, policies, terms, organizations, curriculum, courses and offerings.
- Admissions, registration, enrolment and student lifecycle.
- Learning spaces, content, assignments, assessment, gradebook and released results.
- Finance, billing, payments, receipts, scholarships, refunds and reconciliation.
- Library, institutional resources and facilities.
- Staff profiles, responsibilities and HR workflows.
- Announcements, communications audiences, notifications and preferences.
- Research, quality, records management and institutional reporting.
- Search, developer portal, integrations, marketplace, partner onboarding and APIs.
- Devices, PWA installation, offline cache and synchronization.
- AI gateway, AI agents and the ten principal AI product domains.
- MAC privileged administration and MAD operational visibility.

## 6. Per-module traceability record

Maintain one row per atomic module ID in the programme tracker, using this minimum record:

| Field | Required value |
|---|---|
| Module ID / name / workstream | Exact values from the atomic module catalog. |
| Dependencies | Exact catalog dependency IDs and current dependency state. |
| Frontend route/component | Repository paths and reachable route. |
| API contract | Implemented endpoint, schema and version; otherwise explicit blocker. |
| Identity / tenant / permissions | Trusted context source and server enforcement evidence. |
| Lifecycle coverage | Supported transitions and prohibited transitions. |
| Tests | Test paths, command, exact commit SHA and workflow result. |
| Live acceptance | Environment, tenant class, scenario and evidence reference. |
| Remaining gaps | Concrete, actionable list; never leave an unverified module blank. |
| Status | Planned, In progress, Blocked, Integrated, Live accepted or Verified complete, with definitions applied consistently. |

## 7. Release and merge policy

1. Keep parallel work on isolated branches and small reviewable PRs.
2. Run the full applicable test suite after the final code change and verify the exact head SHA.
3. Review authorization, tenant isolation, accessibility, privacy, audit and data-loss risks before merge.
4. Merge only non-draft, reviewed PRs whose required checks pass and whose base/head are current. Do not merge drafts merely because CI is green.
5. After merge, verify mainline workflows and run the relevant browser/API acceptance checks.
6. Reconcile both ULMS repositories before declaring repository parity. Do not copy one branch wholesale over the other or overwrite unique work.
7. Update the atomic module catalogue, visual architecture documentation and programme tracker in the same delivery increment or a linked documentation PR.

## 8. Immediate next engineering sequence

- Run the 91-module route/component/API/permission/test traceability audit and replace the uninformative all-`In progress` catalogue labels with evidence-backed Planned, In progress, Blocked, Integrated, Live accepted and Verified complete states. Preserve all module IDs and dependencies.
- Deliver finance as a coordinated API + frontend workstream: first tenant-scoped fee-schedule and student-ledger HTTP services with authorization, MongoDB persistence/migrations/indexes, transaction/audit/outbox and replica-set tests; then connect dedicated Finance workspace screens to those verified contracts. Add payment-provider orchestration only behind explicit adapter, idempotency, webhook verification and reconciliation controls.
- Deliver the ten AI product workspaces as separate, typed product journeys on shared governed agent infrastructure; do not relabel the generic Chat Agent as ten completed products.
- Integrate the stacked learning/records/communications feature chains in dependency order. Update each base to current main, resolve conflicts, rerun required workflows on the exact head, and merge only after review and mergeability checks.
- Replace generic DomainWorkspace fallbacks with dedicated workspaces as each API contract becomes available; keep unavailable transactions explicitly disabled until the backend exists.
- Continue the other workstreams in parallel: library lifecycle, student services, reporting, MAC/MAD, PWA/offline synchronization, integrations and institutional records.
- Mirror accepted documentation and code changes into the original repository after checking its independent history and file layout.
- Validate the complete authenticated lifecycle in a real non-production tenant before any ecosystem-wide completion claim.

**Completion statement:** ULMS is a fully operational whole ecosystem only when all 91 atomic modules have passed their applicable module criteria and frontend acceptance gates, and the integrated system has passed authenticated tenant-isolated end-to-end acceptance. This checkpoint does not claim that state.
