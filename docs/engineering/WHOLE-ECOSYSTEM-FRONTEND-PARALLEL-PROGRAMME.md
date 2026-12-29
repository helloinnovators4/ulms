# ULMS Whole-Ecosystem Frontend — Parallel Delivery Programme

**Status:** Active engineering programme / delivery control document  
**Scope:** Whole ULMS ecosystem, including all 91 catalogue modules, platform consoles, AI products, institutional workspaces and cross-cutting capabilities.  
**Repository policy:** Keep `developulms/ulms` and `helloinnovators4/ulms` reconciled. Neither repository is declared disposable or an overwrite target.

## 1. Delivery objective

Deliver one coherent, responsive, accessible, multi-tenant ULMS frontend in which every in-scope module has an intentional user experience and a verified integration boundary. Work is parallel across workstreams; it must not be reduced to a one-module-at-a-time queue.

A screen is not considered operational merely because it renders. A module reaches **frontend operational acceptance** only when its routes, role-aware navigation, user journeys, validation, loading/empty/error states, authorization-aware affordances, API contracts, responsive behavior and automated tests are implemented and verified. Backend-dependent journeys remain explicitly blocked until their service contracts and live dependencies are available.

## 2. Parallel workstreams

| Workstream | Scope | Required frontend outcome |
|---|---|---|
| WS01 — Platform shell | App shell, navigation, identity context, tenant switching, global search, notifications | Consistent shell, route guards, accessible navigation and tenant-aware context |
| WS02 — Student experience | Dashboard, enrolment, learning, timetable, attendance, assessments, results, records, fees, library, support | Complete student journeys with clear status and next actions |
| WS03 — Teaching and faculty | Teaching dashboard, course spaces, content, assignments, marking, moderation, attendance, advising | Role-specific teaching and academic workflows |
| WS04 — Academic administration | Admissions, registration, curriculum, programmes, courses, calendars, timetables, examinations, results, progression, graduation | End-to-end academic administration workspaces |
| WS05 — Institutional administration | Registry, departments, staff, HR, facilities, procurement, inventory, records and governance | Department-scoped administrative journeys |
| WS06 — Finance | Fees, billing, scholarships, waivers, payments, reconciliation, ledger and finance reporting | Traceable finance workflows with approval and exception states |
| WS07 — Library and knowledge | Catalogue, discovery, circulation, reservations, digital resources and repository | Search-to-circulation and resource-access journeys |
| WS08 — Communication and collaboration | Announcements, messaging, events, notifications, collaboration and service requests | Unified communication experiences with delivery/read states |
| WS09 — Analytics and reporting | Academic, operational, financial, quality and institutional intelligence | Filterable, export-aware, permission-scoped reporting |
| WS10 — AI education products | AI Lecturer, Curriculum & Discovery, Exams & Assessment, Admissions, Programme Matching, Essay Coach, Career Intelligence, Student Support, Research Intelligence and Institutional Intelligence | Ten discoverable, differentiated product workspaces with safe human-review boundaries |
| WS11 — MAC | Tenant provisioning, platform configuration, environment controls, integrations, infrastructure, security policies, demo-data governance | Privileged control plane; never expose platform-only controls to ordinary tenant users |
| WS12 — MAD | Platform health, tenant activity, service performance, resource utilization, finance metrics and alerts | Read-oriented operational visibility backed by governed metrics |
| WS13 — Offline and device | PWA installability, offline shell, IndexedDB, sync queue, conflict handling and Device SDK surfaces | Honest online/offline states, durable sync feedback and explicit conflict resolution |
| WS14 — Developer and integration | API catalogue, webhooks, credentials, app integrations, SDK documentation and integration health | Secure developer workflows and observable integration status |
| WS15 — Design system and accessibility | Tokens, components, responsive layouts, typography, keyboard support, contrast and localization | Reusable, consistent UI; Google Fonts usage aligned with the ecosystem design direction |
| WS16 — Quality and release | Route inventory, contract tests, component tests, E2E, performance, security and release evidence | Repeatable acceptance gates and auditable release readiness |

## 3. Parallel execution model

1. **Inventory first, without stopping delivery:** reconcile the 91-module catalogue against routes, components, tests, API contracts and existing documentation. Preserve current implementations and record evidence for each module.
2. **Work in parallel:** keep existing in-progress modules moving while planned and partial modules are assigned to their workstreams. Shared foundations (navigation, design system, auth/tenant context, API client and test utilities) are coordinated to avoid conflicting implementations.
3. **Integrate continuously:** each workstream must publish route/contract ownership, shared-component dependencies and integration checkpoints. Prefer small, reviewable commits and branches over broad rewrites.
4. **Fix regressions at source:** reproduce, patch, add a regression test, and run the narrowest relevant checks followed by workspace checks.
5. **Promote by evidence:** update status only from repository evidence and successful checks. Do not equate a planned design, stub, mock, demo fixture or disconnected screen with a delivered operational capability.

## 4. Module-level acceptance checklist

- [ ] Module ID and catalogue title are mapped to a canonical route and owning workstream.
- [ ] Role and tenant access behavior is explicit; privileged controls are not exposed to ordinary users.
- [ ] Primary, secondary, empty, loading, error, success and permission-denied states are designed and implemented.
- [ ] Forms have client-side validation and server-error mapping; destructive and financial actions have appropriate confirmation and audit feedback.
- [ ] API calls use typed contracts and the shared authenticated client; no fabricated production data is presented as live data.
- [ ] Responsive behavior, keyboard navigation, focus management and accessible labels are verified.
- [ ] Unit/component tests and relevant route or end-to-end tests pass.
- [ ] User-facing documentation and module catalogue status match the implementation.
- [ ] Live acceptance dependencies and evidence are recorded separately from local/CI verification.

## 5. Cross-cutting engineering constraints

- Preserve React + TypeScript + Vite + Tailwind and existing workspace conventions.
- Reuse the established route, auth, tenant-context, API and design-system foundations rather than introducing competing frameworks.
- Enforce tenant boundaries in the UI for usability, while treating backend authorization as the security authority.
- Keep MAC and MAD distinct: MAC changes platform configuration; MAD provides governed operational visibility.
- Keep demo data synthetic, isolated and explicitly non-production. Never seed production automatically.
- Treat AI outputs as assistive; retain human approval for consequential academic, admissions, finance and institutional decisions.
- Offline writes must expose queue, sync and conflict states; never imply that unsynchronized work has reached the server.
- Do not expose secrets in browser code, logs, fixtures or generated documentation.
- Maintain Google Fonts consistently with the approved ecosystem visual direction, with sensible fallback fonts.

## 6. Status vocabulary

Use these states consistently in module tracking:

- **Planned:** no verified implementation slice.
- **In progress:** implementation exists but one or more acceptance criteria remain incomplete.
- **Implemented — unverified:** code exists, but required checks or integration evidence have not passed.
- **CI verified:** relevant automated checks pass; live external dependencies may still be unverified.
- **Live accepted:** the complete agreed user journey has passed against the intended authenticated environment with recorded evidence.
- **Blocked:** a named dependency, access requirement, policy decision or external service prevents progress. Record the owner and unblock condition.

Do not infer programme completion from the number of files, routes or cards.

## 7. Immediate execution priorities

1. Reconcile the current frontend route/component/test inventory against the complete 91-module catalogue in both repositories.
2. Preserve and extend existing functional slices before creating parallel replacements.
3. Close platform-shell, authenticated API, tenant-aware navigation and shared design-system gaps that block multiple workstreams.
4. Complete the ten AI product workspaces as differentiated, integrated experiences.
5. Advance MAC and MAD as separate but connected privileged platform workspaces.
6. Implement missing module journeys in parallel, prioritizing shared dependencies and user-facing end-to-end value.
7. Run typecheck, frontend tests, production build and PWA verification; record actual results and failures.
8. Reconcile commits and documentation across both repositories without force-overwriting divergent work.

## 8. Reporting requirements

Every engineering update must state: repository and branch; commit/PR; files changed; modules/workstreams affected; checks actually run and their outcomes; unresolved blockers; and the next parallel work items. Claims of deployment, live integration, acceptance or completion require direct evidence.

**This document defines the delivery programme; it is not itself proof that any module or workstream is complete.**
