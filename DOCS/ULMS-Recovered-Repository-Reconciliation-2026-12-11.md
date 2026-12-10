# Recovered repository reconciliation — 2026-12-11

## Purpose and governing rule

This record compares the two ULMS repositories after recovery of the original repository. It establishes a safe reconciliation baseline. Neither repository is to be overwritten wholesale: preserve unique implementation, tests, decisions, documentation, and commit history from both until a verified file- and subsystem-level crosswalk identifies the canonical result.

- Recovered original: [helloinnovators4/ulms](https://github.com/helloinnovators4/ulms)
- Current development repository: [developulms/ulms](https://github.com/developulms/ulms)
- Both repositories are accessible and writable through their respective connected GitHub accounts; both use `main` as the default branch.
- The recovered original mainline now includes Frontend Phase 104 (PR #260, merge `9ba63ba7facec12786532905efba1c49b91f7ea0`) and Phase 98 raw MongoDB collection boundary (PR #261, merge `79599687a22359075a53557d2a457537a5d748e6`). The latter passed exact-head ULMS CI, three-member MongoDB replica-set integration, CodeQL, dependency audit, and repository governance before merge. Post-merge checks were queued/in progress at the time of this snapshot.

## Verified baseline differences

| Dimension | Current development repository | Recovered original repository | Reconciliation rule |
|---|---|---|---|
| Atomic module inventory | `docs/modules/catalog.md`: 91 atomic modules across 16 product-domain groupings; 6 in progress, 85 planned, 0 fully implemented, 0 verified | Existing delivery/closure registers report 32 specified, 0 complete, 7 foundation-only, 25 not started | These are different counting baselines. Do not replace 91 with 32 or add them together. Build a stable-ID crosswalk first. |
| Workspace navigation | Module catalogue and workspace foundation documented in `docs/` | `apps/web/src/WorkspaceNavigation.tsx` contains 38 canonical workspace destinations, including MAC and MAD | Workspace destinations are UI entry points, not atomic product modules. Map each destination to one or more module IDs. |
| Documentation root | `docs/` | `DOCS/` | Preserve both histories while consolidating to the approved canonical documentation layout through reviewed migrations and link checks. |
| Runtime toolchain | Root manifest pins pnpm 10.17.1 and Node.js >=22 | Root manifest pins pnpm 9.15.0 and Node.js >=20.19.0 | Do not copy manifests or lockfiles blindly. Compare workspace dependencies and CI, choose a supported common baseline, regenerate lockfiles, and verify all workflows. |
| Backend/frontend layout references | Current README describes `apps/`, `services/`, `packages/`, `infra/`, `tooling/`, and `tests/`; module documentation refers to a `services/api` scaffold | Original README documents `apps/web` and `apps/api` | Reconcile actual tracked trees and import/build boundaries before moving or renaming packages. |
| Implemented vertical slices | Current repo documents an evolving academic-calendar/organization foundation and the 91-module planning baseline | Original README documents a bounded Gradebook vertical slice, OIDC/tenant/security/audit foundations, MAC/MAD and student released-results workspaces | Preserve the original's verified implementation and tests; compare file-by-file before transplanting or replacing any subsystem. |

## Counting semantics — keep separate

Three independently evidenced counts currently coexist:

1. **91 atomic product modules** — the current development repository's versioned module catalogue. It is the planning/dependency unit for the 91-module programme.
2. **32 specified modules** — the recovered original's earlier delivery-register accounting, with 7 foundation-only and 25 not started. It is not yet mapped one-to-one to the 91 atomic IDs.
3. **38 workspace destinations** — the recovered original's React navigation destinations. A workspace can cover several modules, and a module may surface in multiple workspaces.

These counts must remain separately labelled until a reviewed crosswalk records stable IDs, relationships, overlap, supersession, and evidence. Foundation scaffolds, navigation screens, and shared services do not by themselves complete a functional module.

## Product and architecture invariants to preserve

- React, TypeScript, Vite, Tailwind, responsive web/PWA, modular multi-card and multi-tab interfaces.
- Node.js, TypeScript, NestJS with Fastify, modular APIs, OpenAPI, WebSockets and background workers.
- MongoDB-native persistence, replica-set transactions, tenant-scoped data access, versioned migrations, controlled indexes and transactional outbox.
- Trusted tenant context, tenant isolation, RBAC, ABAC, MFA, privileged access, immutable audit evidence and secret management.
- MAC as the platform control/configuration plane and MAD as operational visibility, using shared policy, audit and platform services.
- MAC-governed synthetic demo data isolated from production; no automatic production seeding.
- Offline/device foundations, durable synchronization, integrations, provider adapters, developer APIs and SDKs.
- Full frontend scope and the complete 91-module catalogue. A navigation shell or foundation-only screen is not completion of its domain workflow.

## Reconciliation execution sequence

1. **Freeze neither repository.** Keep both mainlines and all useful branches/history intact; no force-push or wholesale replacement.
2. **Build the 91-to-32-to-38 crosswalk.** Map each atomic module ID to legacy module/document IDs and workspace IDs. Record one-to-many mappings and unresolved requirements explicitly.
3. **Inventory tracked source by subsystem.** Compare frontend, API/domain services, MongoDB boundary/migrations, identity/security, MAC/MAD, integrations, PWA/offline, tests, CI and infrastructure. Use commit/file evidence, not README claims alone.
4. **Select canonical implementations per subsystem.** Prefer the implementation with stronger functional coverage, tenant/security guarantees, tests and maintainable architecture; retain unique features from the other repository.
5. **Reconcile toolchain and package layout.** Resolve Node/pnpm versions, workspace roots, package names, TypeScript configuration, dependency overrides and lockfiles in a dedicated change with reproducible CI.
6. **Transfer changes through reviewable PRs.** Preserve attribution/history where possible. Require docs checks, lint, typecheck, unit tests, production builds, MongoDB replica-set integration, CodeQL, dependency audit and repository governance.
7. **Synchronize documentation and status registers.** Update architecture, module crosswalk, roadmap, delivery/closure registers and visual maps together. Change completion counts only when module-level acceptance evidence exists.

## Current limitations and open work

- A complete 91-module-to-32-register-to-38-workspace crosswalk has not yet been produced.
- A complete tracked-tree comparison and subsystem-by-subsystem source selection have not yet been completed.
- The differing Node/pnpm baselines and documentation roots remain unresolved.
- No wholesale source-code migration from one repository into the other is claimed by this record.
- Production topology, deployment, backup/restore, failover/load, live least-privilege database roles and full institutional workflow acceptance remain separate gates.

This document is a verified starting point for reconciliation, not a declaration that the repositories have already been merged or that ULMS is production-ready.



## Crosswalk evidence update

The recovered original's module register explicitly defines its earlier functional/platform catalogue as **DOC-049–DOC-080 (32 entries)**. Its React workspace navigation exposes **38 destinations**, and the navigation metadata references those 32 unique DOC identifiers (with some destinations sharing a specification and two destinations labelled as cross-cutting/test utility rather than a DOC module).

The current development repository's 91 atomic IDs are therefore best treated as a finer-grained planning decomposition against the earlier 32 broader specification entries—not as an extra 91 modules to add to 32. A proposed 91-row mapping now bridges atomic module IDs to the recovered original's 38 workspace IDs and derives the corresponding DOC references: [PR #167](https://github.com/developulms/ulms/pull/167), merged as `49c2bd8d6bff8378b13448b94eb1df85cf6ac578`; [crosswalk document](https://github.com/developulms/ulms/blob/main/docs/modules/repository-workspace-crosswalk.md).

This is a traceability proposal, not proof that every legacy DOC acceptance criterion has been fully decomposed. The crosswalk explicitly identifies eight workspace destinations without a dedicated atomic module in catalog v0.1.0 (including the tenant fixture utility), and calls for specification-level review before any catalogue scope or completion status changes. The legacy 32-entry register's **0 complete / 7 foundation-only / 25 not started** status remains unchanged.
