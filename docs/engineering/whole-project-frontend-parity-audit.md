# Whole-project frontend parity and acceptance audit

**Audit date:** 2026-12-19  
**Scope:** Static inspection of the current default-branch frontend application shells in both ULMS repositories.  
**Status:** Findings recorded; no claim of frontend completion or live-deployment acceptance.

## Repository observations

### `helloinnovators4/ulms`

Inspected:
- `apps/web/src/App.tsx`
- `apps/web/src/App.spec.tsx`
- `apps/web/src/WorkspaceNavigation.tsx` and workspace catalog references (where present)

The application shell provides:
- OIDC session provider and authenticated API request helper.
- Workspace navigation, multi-tab switching, shareable workspace query parameter, browser-history restoration, and close-tab behavior.
- MAC demo-data, authorization-policy, platform-audit, platform-grant and tenant-fixture consoles.
- MAD operations overview.
- Direct workspace routes for admissions, academic structure, course offerings, student records, notifications, gradebook, released student results, and device readiness.
- A planned-workspace fallback for capabilities not yet implemented as live workflows.
- PWA installation/update affordances.

The app-shell tests cover navigation, multi-tab behavior, browser history, a subset of authenticated workspaces, explicit planned-workspace messaging, and device readiness. The current test suite asserts a 40-workspace navigation catalog (updated after adding the canonical 91-module catalogue workspace). A workspace appearing in navigation is not evidence that its business workflow is implemented. A workspace appearing in navigation is not evidence that its business workflow is implemented.

### `developulms/ulms`

Inspected:
- `apps/web/src/App.tsx`
- `apps/web/src/module-catalog-data.ts`
- Related route imports and view definitions.

The application shell defines a broader 55-value view type and navigation groups across academic administration, teaching and learning, people and records, university services, platform operations, and platform governance. It imports direct workspace components for academic calendars and policies, organization hierarchy, institutional resources, course offerings, curriculum, enrolment, learning, admissions, gradebook, student results, faculty, roles, activity, notifications, chat agents, MAC, MAD, hosting, devices, and preferences.

The source also contains an explicit atomic module catalog and readiness/contract helpers. The presence of a component import or route name does not prove complete API integration, authorization enforcement, responsive accessibility, or live acceptance.

## Material parity gap

The two frontends are not currently demonstrably equivalent:
- Their application shells use different routing/navigation models and different view identifiers.
- Their route catalogs have different declared breadth (40-workspace test assertion in the original repository versus 55 view identifiers in the development repository).
- The development repository has additional direct workspace integrations visible in its application shell; the original repository intentionally renders planned-workspace placeholders for many capabilities.
- The repositories therefore require an explicit route-to-module reconciliation before any workspace can be described as complete in both.

Do not force-copy one application shell into the other. Reconcile module identifiers, route contracts, API paths, auth/session providers, role/tenant context, and UX behavior while preserving each repo's existing architecture and the approved modular, multi-card, multi-tab interface direction.

## Required frontend closure criteria

For every atomic module and every user-facing workspace, record:
1. Canonical module ID(s), workspace ID, role(s), tenant scope, and dependency modules.
2. Actual frontend component and route; no dead navigation entries or placeholder presented as an operational workflow.
3. Authenticated API contract, request/response validation, loading/empty/error/unauthorized states, and cancellation behavior.
4. Server-side authorization and tenant enforcement for every read and mutation; hiding a UI control is not authorization.
5. Create/read/update/archive or other complete lifecycle actions required by the module, including optimistic concurrency and audit where applicable.
6. Accessible keyboard navigation, focus handling, semantic labels, responsive layouts, and mobile/PWA behavior.
7. Unit/component tests, API integration tests, cross-tenant negative tests, and replica-set acceptance tests where persistence is involved.
8. End-to-end tests for role-specific journeys and the full institution lifecycle, from platform provisioning through tenant administration, academic operations, learner/staff services, reporting, billing/integrations, and retirement.
9. Operational telemetry, safe retries/idempotency, and user-visible failure recovery for asynchronous operations.
10. Evidence links to commits, CI runs, test reports, and live deployment acceptance before status changes.

## Immediate reconciliation sequence

1. Produce a canonical mapping between the 91 atomic modules, all workspace IDs, and both frontend route catalogs.
2. Identify modules with no route, route-only placeholders, frontend-only mock behavior, missing APIs, missing server authorization, and incomplete lifecycle actions.
3. Prioritize shared foundations (authentication/session lifecycle, tenant context, permissions, audit, API client/error handling, navigation contracts) before expanding dependent workspaces.
4. Operationalize the whole project frontend in dependency order while preserving each repository's current architecture.
5. Mirror each accepted increment into both repositories and compare the resulting route/module mapping.
6. Run frontend tests, API tests, security/tenant tests, build checks, and deployment smoke tests in both repositories.
7. Mark a module complete only when its module-specific acceptance criteria and live authenticated journey are verified.

## Verification boundary

This audit is based on static source inspection. It does not assert that every route was rendered, every API endpoint was called, either app was built in this execution, or a live authenticated deployment was tested. It does not mark any atomic module complete.


## CI follow-up — 2026-12-19

The original repository's workspace-integrity spec used the global `test()` symbol in a Vitest test file. The declaration was corrected to the repository's imported `it()` API in commit [a6a40aae2b81e29056fa3b8a428ac9a7dc097420](https://github.com/helloinnovators4/ulms/commit/a6a40aae2b81e29056fa3b8a428ac9a7dc097420). The changed file was fetched after commit and the corrected declaration verified. The exact-head ULMS CI run [50468454085](https://github.com/helloinnovators4/ulms/actions/runs/50468454085), repository governance run [50468454084](https://github.com/helloinnovators4/ulms/actions/runs/50468454084), and dependency audit run [50468454137](https://github.com/helloinnovators4/ulms/actions/runs/50468454137) completed successfully. CodeQL run [50468454135](https://github.com/helloinnovators4/ulms/actions/runs/50468454135) was still in progress at the last status check and is not represented as passed.

The development repository's exact-head CI [50467060570](https://github.com/developulms/ulms/actions/runs/50467060570), CodeQL [50467060650](https://github.com/developulms/ulms/actions/runs/50467060650), and repository governance [50467060601](https://github.com/developulms/ulms/actions/runs/50467060601) completed successfully for commit [1c71c156f4a40ef3ac7ba052a209a7e625db91bf](https://github.com/developulms/ulms/commit/1c71c156f4a40ef3ac7ba052a209a7e625db91bf).

These are regression and repository-verification results only. They do not prove complete admissions or other business workflows, live authenticated deployment acceptance, or completion of any atomic module. The static audit scope and acceptance gates above remain in force.


## Follow-up verification — 2026-12-20

A fresh CI run on the original repository identified stale frontend test expectations after the navigation catalogue grew to 40 entries. The original app-shell tests were corrected to expect 40 destinations and the corresponding filtered total. The 91-module catalogue search test was corrected to allow multiple matches when the searched module ID is also referenced as a dependency; it still asserts that the exact module is present. The selected-module dependency assertion was scoped to the details panel to avoid duplicate IDs in the navigation list.

The affected test commits are `ee44dd0a9b97f31f1d4906b7bf62eba48f3bea57`, `ce9af389922d9acfb9c932a7003b20effb148753`, `e7e146d1fdd964005a1ffbbea9eb6025a53bbad2`, and `6ebc8734531ca04c3febadfcd44d7684fe2b657a`. The current CI run must pass at the final main-branch head before these corrections are considered accepted. This remains a test maintenance increment, not evidence that the whole frontend or all 91 modules are complete.


## Fresh default-branch inspection — 2026-12-20

A recursive Git tree inspection was completed for both current default-branch heads: 834 tracked files in `developulms/ulms` at `e08fd1510e82a93cc1198a61b3b722ec92d74e47`, and 480 tracked files in `helloinnovators4/ulms` at `c38638195ac4f1f680f3305533e780045bd6fcb5`. The development frontend contains dedicated workspace components for academic calendar policy, academic term dependencies, admissions, course offerings, curriculum, enrolment, learning, faculty, gradebook, student results, devices, hosting, MAC and MAD. The original frontend and API contain a separate application shell and backend domain/migration implementation. The different layouts require deliberate porting and contract mapping, not wholesale file replacement.

The latest observed workflow states are recorded in the parity register. Development CI and CodeQL were still running on its inspected head; original CI, dependency audit and governance succeeded while CodeQL remained in progress. No final all-checks-green claim is made for either inspected head.

This inspection is structural only. It does not execute either frontend, verify every route against live APIs, or prove module lifecycle acceptance. The route-to-module map, per-workspace API/auth/tenant/authorization checks, accessibility and responsive acceptance, cross-tenant negative tests, replica-set persistence acceptance, end-to-end institutional journeys and live deployment smoke tests remain required. Do not mark any of the 91 atomic modules complete based on file presence, route presence or this inventory.


## Whole-ecosystem frontend programme — live re-baseline (2026-12-29)

**Objective:** deliver a fully operational ULMS frontend across all 91 atomic modules and 16 workstreams. This is a parallel engineering programme, not a navigation-only or single-workspace exercise.

### Live source baseline

- `developulms/ulms` main: `b87ecbba5c246d6eb40dfd31b787b322020df873` (1,406 recursive tree entries; not truncated).
- `helloinnovators4/ulms` main: `7f155d4bf49438940ddc1cab184f8661616feddd` (616 recursive tree entries; not truncated).
- Primary `apps/web/src/App.tsx` declares a 55-value view type, broad workspace navigation, and direct components including academic, admissions, curriculum, learning, gradebook, library, devices, MAC/MAD, and `ChatAgentWorkspace`. The `agents` route mounts the chat agent. This is not proof that all ten AI product domains or the Autonomous ULMS Lecturer lifecycle are delivered.
- Companion frontend has a distinct application shell and 40-workspace navigation assertion. It has no matching ChatAgentWorkspace, AI-agent backend, or canonical AI ecosystem implementation in the inspected default-branch tree.
- Primary contains the ULMS WordPress plugin source; companion has WordPress strategy documentation but no equivalent plugin source.

### Confirmed delivery gaps

1. A route/view can still resolve to a planned-workspace fallback. Navigation breadth is not operational feature coverage.
2. The two app shells, route IDs, API client patterns, auth/session providers, and component boundaries differ. Reconcile contracts and preserve native architecture; do not wholesale-copy either shell.
3. First-class workspaces are required for all ten AI products: Autonomous ULMS Lecturer, AI Curriculum & Discovery, AI Exams & Assessment, AI Admissions, AI Programme Matching, AI Essay Coach, AI Career Intelligence, AI Student Support, AI Research Intelligence, and AI Institutional Intelligence.
4. The Lecturer must connect to governed agent execution and real academic/learning services. A chat panel alone is not autonomous teaching. Consequential official academic decisions remain institution-governed with appropriate human oversight.
5. Complete role journeys are required for students, lecturers/faculty, academic administrators, institutional management, finance, library, admissions, support, and privileged platform operators.
6. Each workspace requires authenticated API wiring, tenant context, server-enforced authorization, complete required lifecycle actions, validation, loading/empty/error/unauthorized states, accessible responsive interaction, audit, and asynchronous recovery.
7. PWA/offline requires tenant-bound local persistence, trust/encryption boundaries, durable sync, conflict handling, session invalidation, and user-visible recovery—not install/update affordances alone.
8. MAC is the privileged platform control plane; MAD is operational visibility and monitoring. Ordinary institutional roles must not gain privileged infrastructure controls.

### Parallel engineering lanes

- **FE-01 Application shell & design system:** navigation, responsive layout, tabs/history, typography, accessibility, shared UI primitives, role-aware composition.
- **FE-02 Identity & tenant experience:** OIDC/session lifecycle, active tenant context, permission-aware routes, session expiry and safe sign-out.
- **FE-03 Academic lifecycle:** organizations, academic years/terms, curriculum, courses/offerings, registration, enrolment, timetable, attendance, gradebook, review, publication, progression and transcripts.
- **FE-04 Teaching & learning:** course spaces, content, activities, assignments, discussions, assessment, learner progress and faculty workflows.
- **FE-05 Student & people services:** profiles, staff/faculty, admissions, student support, communications and notifications.
- **FE-06 Finance, library & institutional services:** fees, invoices, payment status, ledger/reconciliation, library catalogue/circulation/digital resources, facilities and records.
- **FE-07 AI Education Ecosystem:** all ten product workspaces first; shared orchestration, knowledge/RAG, learner intelligence, model gateway/metering, consent, safety/governance and evaluation.
- **FE-08 Platform ecosystem & governance:** MAC, MAD, tenants, integrations, developer portal, marketplace, hosting/deployment, billing, audit and operational tooling.
- **FE-09 PWA & device operations:** installation, offline-first journeys, local storage boundaries, sync, conflict resolution and device lifecycle.
- **FE-10 WordPress and external channels:** preserve the primary plugin and establish companion parity through native integration contracts and packaging/installation verification.

### Mandatory acceptance record

For each of 91 modules, map canonical module ID, workspace/route, roles, tenant scope, dependencies, component, API contract, authorization policy, lifecycle actions, audit requirements, accessibility/responsive/PWA behavior, tests, and evidence. Test actual authenticated journeys, including cross-tenant negative cases and persistence/replica-set acceptance where applicable. File presence, route presence, mock data, or compilation alone is not acceptance.

### Execution and reporting rules

- Work in parallel across lanes while respecting dependencies and preserving existing branch/PR work.
- Reconcile both repositories by module contracts and verified behavior; maintain a gap register and do not silently discard unique functionality.
- Distinguish planned, UI-present, API-integrated, tested, operationally accepted, and live-deployment verified states.
- Build/test each repository and run end-to-end smoke tests against a configured environment before claiming live operation.
- Do not fabricate production credentials, real financial transactions, irreversible institutional decisions, or external deployment cutovers.

**Verification boundary:** this 2026-12-29 baseline is a GitHub tree/source inspection. It does not claim either frontend was built or browser-tested in this execution, that the live authenticated lifecycle works, or that any additional module has achieved acceptance.


## Frontend parallel-delivery checkpoint — 2026-12-29 22:14 UTC+3

### Development-repository frontend increments

The following independently reviewable changes are open against `developulms/ulms` main and remain draft:

| PR | Lane | Current scope | Exact-head workflow evidence |
|---|---|---|---|
| #1342 | Student records | Authenticated tenant-scoped student profile read/update; optimistic version checks and request identifiers | CI, CodeQL, dependency review and governance: all successful |
| #1343 | Communications | Authenticated audience-segment create/list and aggregate-only preview | CI, CodeQL, dependency review and governance: all successful |
| #1344 | Notifications | Authenticated user's own channel/category preferences with mandatory system/security in-app delivery | CI, CodeQL, dependency review and governance: all successful |
| #1345 | Attendance | Tenant-scoped attendance sessions, open/close/cancel, record entry and reasoned revision-aware correction | CI, CodeQL, dependency review and governance: all successful |

The umbrella frontend programme is tracked in PR #1341. All five PRs (#1341–#1345) were inspected on their exact current heads; 20 workflow runs were observed and all completed successfully. These PRs remain draft/unmerged. The PR descriptions identify browser acceptance as pending. Workflow success is not a substitute for browser journeys, authenticated staging verification, tenant-isolation negative tests, or institutional acceptance. No module is promoted to complete.

### Companion-repository parity disposition

The companion default-branch frontend already contains native `StudentRecordsWorkspace`, `AuthenticatedNotificationsWorkspace`, and `CommunicationPreferencesPanel` sources and tests. Their existence is not proof of semantic parity with the new primary PRs: compare endpoint contracts, authorization, tenant/session invalidation, concurrency behavior, and lifecycle coverage before declaring parity or replacing native code.

The inspected companion frontend source inventory did not show dedicated counterparts for the new primary communication-audience segmentation or attendance-operations workspaces. Confirm backend endpoint availability and native application integration before starting those ports; do not copy primary components into a different shell or invent endpoints.

### Next execution order

1. Complete browser and authenticated staging acceptance for #1342–#1345, then promote only changes whose full required gates pass.
2. Run a field-by-field semantic comparison for companion student-record and notification-preference journeys.
3. Build companion-native audience and attendance increments only after verifying their API/security contracts.
4. Continue parallel delivery across finance, library, transcripts/records, institutional reporting, AI product workspaces, MAC/MAD, PWA/device and integration/developer lanes.
5. Keep the 91-module and 16-workstream traceability register authoritative; distinguish UI-present, API-integrated, tested, operationally accepted and live-deployment-verified states.

**Evidence boundary:** this checkpoint records GitHub PR metadata, exact-head workflow results and source-tree inventory. No local browser execution, staging deployment, or live institutional journey was performed in this checkpoint.
