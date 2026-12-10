# ULMS Visual Architecture and Implementation Map

**Status:** Living architecture view. The target architecture is the approved platform direction; the delivery view is limited to repository-backed implementation evidence as of 2026-11-30.
**Related authority:** [Architecture Baseline](ULMS-Architecture-Baseline.md), [Domain Architecture and Threat Model](ULMS-Domain-Architecture-and-Threat-Model.md), [Module Delivery Register](ULMS-Module-Delivery-Register.md), and [Execution Closure Register](ULMS-Execution-Closure-Register.md).
**Terminology:** MAC = Master Admin Console (platform configuration and governance); MAD = Master Admin Dashboard (operational visibility).

## 1. Target platform architecture

This is the intended end-state architecture, not a claim that every box is implemented.

```mermaid
flowchart TB
  PEOPLE["University community<br/>Students · Faculty · Staff · Administrators"]
  EXPERIENCES["Experience layer<br/>React · TypeScript · Vite · Tailwind<br/>Responsive web · PWA · modular multi-card / multi-tab workspaces"]
  MAC["MAC<br/>Master Admin Console<br/>Platform configuration and governance"]
  MAD["MAD<br/>Master Admin Dashboard<br/>Platform health and operational visibility"]
  EDGE["Application edge<br/>REST · OpenAPI · WebSockets"]
  SECURITY["Identity and security<br/>OIDC · RBAC · ABAC · MFA<br/>Tenant isolation · privileged access · audit · secrets"]
  DOMAINS["Modular university domains<br/>Admissions · Registry · Curriculum · Teaching · Learning<br/>Assessment · Gradebook · Results · Transcripts<br/>Finance · HR · Library · Research · Communication · Reporting"]
  SHARED["Shared platform capabilities<br/>Tenant lifecycle · workflow · files · search<br/>notifications · reporting · configuration"]
  DATA["Native MongoDB data platform<br/>Tenant-scoped collections · replica set<br/>transactions · indexes · versioned migrations · outbox"]
  CONNECT["Integration ecosystem<br/>Provider adapters · webhooks · durable events<br/>payments · hosting · developer APIs · SDKs"]
  OFFLINE["Offline and device ecosystem<br/>IndexedDB · Service Workers · durable sync<br/>ULMS Device SDK · Local Device Bridge"]
  OPERATIONS["Infrastructure and operations<br/>Persistent app / workers · object storage<br/>monitoring · backups · disaster recovery · alerts"]
  ECOSYSTEM["Extended ecosystem<br/>Cloud & Hosting OS · AI Gateway · governed agents<br/>marketplace · partner / developer platforms"]

  PEOPLE --> EXPERIENCES
  PEOPLE --> MAC
  PEOPLE --> MAD
  EXPERIENCES --> EDGE
  MAC --> EDGE
  MAD --> EDGE
  EDGE --> SECURITY
  EDGE --> DOMAINS
  DOMAINS --> SHARED
  DOMAINS --> DATA
  SHARED --> DATA
  DOMAINS --> CONNECT
  CONNECT --> DATA
  EXPERIENCES <--> OFFLINE
  DATA <--> OPERATIONS
  SHARED <--> OPERATIONS
  SECURITY --> OPERATIONS
  ECOSYSTEM <--> CONNECT
  MAC --> SHARED
  MAD --> OPERATIONS
```

### Architectural boundaries

- **MAC configures; MAD observes.** They are separate operational responsibilities, not two names for the same console.
- **Tenant context is a security boundary.** Tenant-owned reads, writes, indexes, workflows, and audit evidence must retain tenant scope.
- **Domain modules use shared platform capabilities.** A module should not create a parallel identity, tenant, audit, integration, or workflow foundation.
- **MongoDB is the native system of record.** Transactional workflows require replica-set transaction support; migrations and indexes are versioned and controlled.
- **Offline synchronization is explicit.** Local state is not authoritative server state; synchronization must be durable, tenant-aware, and conflict-governed.
- **External integrations are adapter-based.** Provider-specific behavior must not leak into academic domain contracts.

## 2. Accomplished architecture — repository-verified delivery

This view shows the academic-results implementation slice that has been delivered. It does not imply that the entire target platform or the DOC-057 module is complete.

```mermaid
flowchart TB
  subgraph SNAPSHOTS["Result snapshot foundation"]
    CREATE["Course result snapshot creation"]
    IMMUTABLE["Immutable snapshot + integrity hash"]
    HISTORY["Tenant / course-scoped history"]
    PAGES["Bounded keyset pagination<br/>integrity-verified cursor anchors"]
    CREATE --> IMMUTABLE --> HISTORY --> PAGES
  end

  subgraph RELEASE["Institutional result-release governance — Phases 63–65 (merged)"]
    PERMISSION["Dedicated release / supersede / revoke permissions"]
    SOURCE["Verify tenant, course offering,<br/>snapshot ownership and recomputed hash"]
    APPROVAL["Separation of duties<br/>snapshot creator cannot approve"]
    CHOICE["RELEASE · SUPERSEDE · REVOKE"]
    TRANSACTION["MongoDB ClientSession transaction"]
    LEDGER["Append-only release-event ledger"]
    POINTER["Versioned effective-release state"]
    SUCCESS_AUDIT["Success audit evidence"]
    PERMISSION --> SOURCE --> APPROVAL --> CHOICE --> TRANSACTION
    TRANSACTION --> LEDGER
    TRANSACTION --> POINTER
    TRANSACTION --> SUCCESS_AUDIT
  end

  subgraph HISTORY_PAGE["Phase 64 — merged release-history pagination"]
    CURSOR["Verified event cursor anchor"]
    KEYSET["Compound keyset query<br/>occurredAt + releaseEventId"]
    PAGE["50-event page · fetch 51<br/>hasMore · nextCursor"]
    CURSOR --> KEYSET --> PAGE
  end

  subgraph CHAIN["Phase 65 — release ledger chain integrity"]
    MONO["Monotonic committed timestamps"]
    LINK["Verify predecessor links<br/>within pages and across cursors"]
    MONO --> LINK
  end

  subgraph RELEASE_UI["Phase 66 — staff-facing Gradebook release workspace"]
    PANEL["Current release state + reasoned decisions"]
    ACTIONS["RELEASE · SUPERSEDE · REVOKE<br/>server-authorized, idempotent actions"]
    HISTORY_UI["Validated event history<br/>cursor continuation"]
    PANEL --> ACTIONS
    PANEL --> HISTORY_UI
  end

  subgraph RELEASE_RELIABILITY["Phase 67 — release UI reliability hardening"]
    RETRY["Exact-intent idempotency key reuse"]
    SCOPE["Ignore stale tenant/course responses"]
    RETRY --> SCOPE
  end

  subgraph STUDENT_RELEASED["Phase 68 — merged staff-authorized released student history"]
    STUDENT_SCOPE["Active trusted student resource + dedicated permission"]
    STUDENT_SNAPSHOTS["Student-linked immutable snapshots"]
    EFFECTIVE["Current RELEASED state pointer only"]
    VERIFY_EVENT["Verify snapshot hash + release-event provenance/hash"]
    PRIVACY["Filter to one student; omit peer rows and internal ID"]
    PAGE_STUDENT["Bounded keyset pages · 100 candidate snapshots"]
    STUDENT_UI["Gradebook staff-facing released-results panel"]
    UI_SCOPE["Tenant/student scope reset + stale-response rejection"]
    STUDENT_SCOPE --> STUDENT_SNAPSHOTS --> EFFECTIVE --> VERIFY_EVENT --> PRIVACY --> PAGE_STUDENT --> STUDENT_UI --> UI_SCOPE
  end

  subgraph STUDENT_IDENTITY["Phase 69 — tenant-scoped student identity binding"]
    IDENTITY_LINK["Strict tenant identity link<br/>verified OIDC actor + membership + student resource"]
    LINK_POLICY["Dedicated identity-link authorization<br/>active membership + validity window"]
    SELF_READ["/me/released-result-history<br/>no caller-supplied student ID"]
    LINK_AUDIT["Audited link creation<br/>rollback if audit persistence fails"]
    IDENTITY_LINK --> LINK_POLICY --> SELF_READ
    LINK_POLICY --> LINK_AUDIT
  end

  subgraph STUDENT_PORTAL["Phase 70 — student released-results workspace"]
    PORTAL_UI["My released results<br/>authenticated student workspace"]
    VALIDATE["Validate response, snapshot hash<br/>release event, version and timestamp"]
    RESULTS_UI["Weighted result · grade · grade point<br/>grading scheme + release context"]
    PORTAL_PAGE["Bounded cursor continuation<br/>including empty filtered pages"]
    PORTAL_SCOPE["Clear tenant/account state<br/>ignore stale responses"]
    PORTAL_UI --> VALIDATE --> RESULTS_UI --> PORTAL_PAGE --> PORTAL_SCOPE
  end

  subgraph CONSUMERS["Governed result consumers"]
    CURRENT["Authorized current released-results read"]
    RELEASE_HISTORY["Bounded, integrity-verified release history"]
    TRANSCRIPTS["Official transcript issuance<br/>NOT IMPLEMENTED / NOT ENABLED"]
  end

  PAGES --> SOURCE
  PAGES --> PANEL
  ACTIONS --> PERMISSION
  PANEL --> RETRY
  RELEASE_HISTORY --> HISTORY_UI
  POINTER --> CURRENT
  LEDGER --> MONO
  LEDGER --> CURSOR
  LEDGER --> RELEASE_HISTORY
  POINTER --> EFFECTIVE
  PAGES --> STUDENT_SNAPSHOTS
  IDENTITY_LINK --> STUDENT_SCOPE
  SELF_READ --> EFFECTIVE
  STUDENT_UI --> PORTAL_UI
  CURRENT -. "Future dependency only" .-> TRANSCRIPTS
```

### Verified implementation increments

| Increment | Delivered capability | Delivery evidence |
|---|---|---|
| Phase 61 | Student academic-history cursor pagination and hardening | PRs [#137](https://github.com/helloinnovators4/ulms/pull/137) and [#139](https://github.com/helloinnovators4/ulms/pull/139), merged |
| Phase 62 | Course-result snapshot-history pagination and Gradebook load-more flow | PR [#142](https://github.com/helloinnovators4/ulms/pull/142), merged |
| Phase 63 | Institutional result-release ledger, independent approval, atomic state/event/success-audit transaction, idempotency, supersession/revocation, authorized released-results/history reads | PR [#146](https://github.com/helloinnovators4/ulms/pull/146), merged as `8e5b21d683beedd4d4f03da8af27e93242279c81`; CI runs [46421458135](https://github.com/helloinnovators4/ulms/actions/runs/46421458135) and [46421471310](https://github.com/helloinnovators4/ulms/actions/runs/46421471310) passed all six required gates |
| Phase 64 | Deterministic tenant/course-scoped release-history keyset pagination, verified anchors/events, 50-row pages, continuation metadata, fail-closed invalid cursors | PR [#149](https://github.com/helloinnovators4/ulms/pull/149), merged as `0789df0a6be928474f6f11d87b161dc635471859`; CI runs [46424349274](https://github.com/helloinnovators4/ulms/actions/runs/46424349274) and [46424404449](https://github.com/helloinnovators4/ulms/actions/runs/46424404449) passed all six required gates |
| Phase 66 | Staff-facing Gradebook workspace for current institutional release state, reasoned RELEASE/SUPERSEDE/REVOKE actions, idempotency, and cursor-paginated release-event history | PR [#153](https://github.com/helloinnovators4/ulms/pull/153), merged as `895bcece9128fbd4cf919f2084e2d69e1effae5e`; CI runs [46428783983](https://github.com/helloinnovators4/ulms/actions/runs/46428783983) and [46428799993](https://github.com/helloinnovators4/ulms/actions/runs/46428799993) passed all six required gates |
| Phase 67 | Exact-intent idempotency retry continuity and stale tenant/course response isolation in the staff-facing institutional release workspace | PR [#155](https://github.com/helloinnovators4/ulms/pull/155), merged as `7d5d4ae6f74d15faf0f5314bd3c05e491fa35e4d`; CI runs [46430206703](https://github.com/helloinnovators4/ulms/actions/runs/46430206703) and [46430246681](https://github.com/helloinnovators4/ulms/actions/runs/46430246681) passed all six required gates |
| Phase 68 | Staff-authorized released-only student history API and Gradebook panel; exact effective release pointer, immutable snapshot and release-event integrity verification; revoked/superseded suppression, peer-row exclusion, cursor pagination and stale tenant/student response protection | PR [#158](https://github.com/helloinnovators4/ulms/pull/158), merged as `85a9567bc815e1700befa0b969f868d4907078e9`; CI runs [46438140891](https://github.com/helloinnovators4/ulms/actions/runs/46438140891) and [46438155666](https://github.com/helloinnovators4/ulms/actions/runs/46438155666) passed all six required gates |
| Phase 69 | Strict tenant-scoped account-to-student identity links, authorized membership-bound assignment, active membership validity checks, `/me/released-result-history` without caller-selected student ID, audit-failure rollback | PR [#162](https://github.com/helloinnovators4/ulms/pull/162), merged as `d48d11d5b0ca78188756994322fddbfc2d8fdea1`; exact-head CI [46442292283](https://github.com/helloinnovators4/ulms/actions/runs/46442292283), [46442335183](https://github.com/helloinnovators4/ulms/actions/runs/46442335183), and post-merge CI [46442528194](https://github.com/helloinnovators4/ulms/actions/runs/46442528194) passed all six gates |\n| Phase 70 | Authenticated student released-results workspace, strict response validation, release provenance display, bounded continuation, tenant/account scope clearing and stale-response rejection | Implementation in review on branch `phase-70-student-released-results-workspace`; exact-head CI/PR evidence pending |
| Phase 65 | Monotonic event timestamps and predecessor-link continuity checks within and across paginated release-history pages; reject missing, reordered, and dangling ledger links | PR [#151](https://github.com/helloinnovators4/ulms/pull/151), merged as `e2295a578537994c2dbae147d879800064c9b379`; CI runs [46425937761](https://github.com/helloinnovators4/ulms/actions/runs/46425937761) and [46426013461](https://github.com/helloinnovators4/ulms/actions/runs/46426013461) passed all six required gates |

## 3. What is not yet accomplished

The following must not be inferred from the diagrams above:

- The complete university LMS domain catalogue is not complete.
- DOC-056 Assessment and Examination Management and DOC-057 Grading, Results, and Transcripts remain **FOUNDATION ONLY**.
- Official transcript aggregation and issuance are not implemented or enabled. Phase 68 adds staff-authorized released-only history; Phase 69 adds the identity-bound `/me/released-result-history` API, and Phase 70 adds its student-facing UI. Institutional identity proofing, correction, unlink/revoke/transfer and formal re-link approval workflows remain outstanding.
- GPA/CGPA, credit calculations, course-attempt/resit/appeal history, awards/standing, programme and academic-period aggregation, eligibility/hold rules, approved transcript templates, and transcript revocation/reissue governance require further authoritative domain work.
- Full MAC/MAD experiences, all university functional workspaces, all integration adapters, offline/device synchronization, and production infrastructure acceptance must be tracked against their own implementation evidence.
- A successful CI run is not production deployment or institutional acceptance.

## 4. Canonical module accounting

The current canonical register remains:

- **Total modules:** 32
- **Complete:** 0
- **Foundation only:** 7
- **Not started:** 25

The arithmetic is explicit: 0 + 7 + 25 = 32. Phase-level implementation increments do not automatically promote a functional module to COMPLETE. See the [Module Delivery Register](ULMS-Module-Delivery-Register.md) for per-module status.

## 5. Design and governance invariants

1. Preserve the approved clean, professional, modular, multi-card, multi-tab interface direction across responsive web and PWA experiences.
2. Keep MAC platform configuration and privileged governance separate from MAD operational monitoring.
3. Enforce tenant and actor attribution from trusted server context, never caller-supplied body fields.
4. Keep immutable academic evidence immutable; corrections are represented through linked lifecycle events, not destructive edits.
5. Require explicit authorization and auditable state transitions for institutional release.
6. Do not generate an official transcript from an assessment publication or an unreleased result snapshot.
7. Demo data remains synthetic, isolated, non-production, and MAC-managed (enable/disable, hide/unhide, remove); never seed production automatically.
8. Treat architecture diagrams as explanatory views; the source code, tests, migration history, and closure register remain the evidence of actual implementation.


## 3. Application shell foundations — 2026-12-01

The React application now has an incremental Tailwind CSS foundation: Tailwind 4.3.5 is integrated through its Vite plugin, ULMS theme tokens reuse the existing approved palette, and the session bar/workspace navigation adapt for narrow screens. Tailwind Preflight is excluded so the existing workspace component styles are preserved while the shared design system is migrated incrementally. PR #187 merged as `0cb9cc4a64f6583528f9af71b35c1ec0fa27a2fa`; exact-head CI passed all six gates.

The web client also has a generated PWA manifest and Workbox service worker. The offline cache is intentionally limited to static build assets; runtime caching is empty; API and auth navigation paths are denied the application-shell fallback. Service-worker updates are user-prompted. PR #188 merged as `439167b8327b28609cfcf935e45b8f038a7aac7c`; exact-head CI passed all six gates.

**Not delivered by these increments:** full design-system/component migration, browser accessibility/installability acceptance, IndexedDB, durable offline mutation queue, background sync, tenant-aware offline storage, conflict resolution, or offline academic workflows. The PWA foundation must not be represented as an offline-ready university application.

## 6. Application shell implementation update — 2026-12-01

The approved React workspace now includes the first incremental Tailwind CSS 4.3.5 foundation and ULMS theme tokens. Responsive utilities currently cover the session bar and workspace navigation; Tailwind Preflight remains excluded to avoid changing established workspace component styling during migration. PR #187 merged as `0cb9cc4a64f6583528f9af71b35c1ec0fa27a2fa`.

The web build generates a standalone PWA manifest and Workbox service worker. It precaches only static build assets, configures no runtime caching, denies `/api` and `/auth` navigation fallback, and presents user-prompted updates. PR #188 merged as `439167b8327b28609cfcf935e45b8f038a7aac7c`. PR #190 adds a post-build regression verifier for manifest fields, icon, service worker, navigation exclusions and no-runtime-cache strategy; it merged as `d271ea160651fc264e7c79622a53cfa9134da674`, with exact-head CI [46570224386](https://github.com/helloinnovators4/ulms/actions/runs/46570224386) and main CI [46570203630](https://github.com/helloinnovators4/ulms/actions/runs/46570203630) passing all six gates.

**Not yet delivered or accepted:** complete Tailwind design-system/component migration, responsive/accessibility acceptance of all workspaces, browser installability and Cache Storage inspection, IndexedDB, durable offline mutation queue, background sync, tenant/account partitioning, conflict resolution, offline academic workflows, and ULMS Device SDK. The static-shell PWA is not an offline-ready university application. Preserve the existing approved interface direction. Module accounting remains 32 / 0 / 7 / 25.


## Frontend implementation update — Phase 99

The web application now uses a shared ULMS header and grouped, searchable sidebar representing the complete canonical DOC-049–DOC-080 module catalogue. Existing MAC/MAD, tenant fixture, gradebook and student released-results workspaces remain connected; other destinations are explicitly identified as foundation-only or planned and do not pretend to provide live workflows. Responsive mobile navigation, skip navigation, active-route semantics and reduced-motion handling are included. This is an application-shell foundation; the domain workflows, shared component system, accessibility/browser acceptance and full PWA/offline implementation remain open. See [Frontend Phase 99](ULMS-Frontend-Phase-99-Complete-Workspace-Shell.md).


## Frontend design-system update — Phase 100

Introduced reusable React primitives for page headers, section cards, metric cards, semantic status badges, live-region feedback states, responsive semantic data tables and labelled/validated form fields. The planned-workspace view is the first migrated consumer; broad migration of domain screens, tabs/dialogs/charts and full accessibility/browser acceptance remain open. See [Frontend Phase 100](ULMS-Frontend-Phase-100-Shared-UI-Primitives.md).


## Frontend composition update — Phase 101

Introduced accessible keyboard-operable workspace tabs, responsive one-to-four-column dashboard grids, split primary/contextual layouts and native progress cards. MAD is the first operational dashboard migrated: its summary metrics, demo-data governance and platform-admin audit aggregates now use shared components and separate tabs. Its verified OIDC token, API contract validation, read-only boundary and aggregate-only data policy are preserved. See [Frontend Phase 101](ULMS-Frontend-Phase-101-Accessible-Tabs-and-Dashboard-Layouts.md).


The student released-results workspace is also migrated to shared page headers, section cards, status/feedback/form primitives and accessible result tables. Authenticated self-service API access, tenant-scoped requests, strict payload validation, cursor pagination, stale-response protection and omission of enrollment identifiers from visible rows are retained.


## Frontend academic workspace update — Phase 102

The existing gradebook page now uses the shared page header, section-card, labelled form-field and feedback components. Its existing assessment lifecycle, tenant-scoped roster, draft score entry, independent moderation, weighted results, immutable result snapshots and institutional release/history journeys are retained. This is a progressive frontend migration, not a module-completion claim. See [Phase 102](ULMS-Frontend-Phase-102-Gradebook-Workspace-Migration.md).


## Gradebook data presentation update — Phase 103

Assessment workflows, active roster and weighted course results now use shared accessible data tables. Student identity remains an explicitly requested projection; empty roster/result states and assessment lifecycle statuses are explicit. See [Phase 103](ULMS-Frontend-Phase-103-Gradebook-Data-Tables.md).


## Shareable workspace navigation — Phase 104

The React shell now resolves workspace selection from a validated `workspace` query parameter, writes selections into browser history, and restores state on back/forward navigation. The resolver uses the canonical navigation catalogue and falls back safely for unknown identifiers. This is a cross-cutting navigation capability, not evidence that the planned destination's domain workflow is implemented. See [Phase 104](ULMS-Frontend-Phase-104-Shareable-Workspace-Routes.md).
