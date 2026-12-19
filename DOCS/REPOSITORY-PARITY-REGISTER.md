# Repository parity register

**Baseline observed:** 2026-12-19  
**Canonical product:** one ULMS ecosystem, represented in two GitHub repositories.

## Repositories

| Repository | Default branch | Observed repository size | Access |
|---|---|---:|---|
| `helloinnovators4/ulms` | `main` | 4,136 KB | Admin / push |
| `developulms/ulms` | `main` | 7,881 KB | Admin / push |

Both repositories are reachable and writable through the connected GitHub accounts. This register records an inspection snapshot; it does not assert that the repositories are currently byte-for-byte synchronized.

## Verified differences requiring reconciliation

1. The original repository README describes a bounded Gradebook/security foundation and explicitly warns that the application is not production-ready. It uses `DOCS/` and records a 32-module delivery register plus 38 workspace destinations.
2. The development repository README describes the broader 91-module atomic catalogue, 16-workstream execution direction, and frontend coverage through Phase 122. It uses `docs/`.
3. Root package manifests are not equivalent:
   - Original: pnpm 9.15.0, Node >=20.19.0, scripts include lint, docs:check, db:migrate and db:verify-audit-privileges.
   - Development: pnpm 10.17.1, Node >=22.0.0, scripts use workspace filters and omit the original repository's explicit docs and database verification scripts.
4. The development repository README documents the React/Vite/Tailwind/PWA shell, NestJS/Fastify API, MongoDB foundations, MAC/MAD and frontend phase records. These are not evidence that every catalogue module or lifecycle is complete.
5. The original repository contains significant security, Gradebook, audit and replica-set acceptance history. Those capabilities and their evidence must not be discarded during reconciliation.

## Synchronization rules

- Preserve both repositories' unique implementation, tests, documentation, CI history and acceptance evidence. Do not replace one tree wholesale with the other.
- Reconcile file-by-file and subsystem-by-subsystem; resolve case-sensitive `DOCS/` versus `docs/` paths deliberately.
- Keep the root toolchain and lockfile coherent. Do not copy a package manifest without reconciling its scripts, workspace layout, Node/pnpm baseline, dependencies and lockfile.
- Treat the 32-module delivery register, 38 workspace destinations and 91-module atomic catalogue as distinct inventories. Never add their counts together or report scaffolds/workstreams as completed modules.
- Keep the approved whole-project frontend direction, all 16 workstreams, MAC/MAD, tenant isolation, MongoDB-native persistence and the full ecosystem lifecycle in scope.
- Demo data must remain synthetic, isolated and non-production; never seed production automatically.
- Mark a capability complete only when implementation, integration, tests and acceptance evidence support that status. Distinguish implemented, partial, blocked, unverified and production-accepted.
- Keep this register mirrored in both repositories and update it whenever a parity batch is completed.

## Immediate reconciliation sequence

1. Inventory both default-branch trees, workflows, open PRs, recent commits and module/workstream registers.
2. Build a path-level disposition map: identical, original-only, development-only, divergent, obsolete or unresolved.
3. Reconcile shared contracts and security boundaries before copying UI or domain code.
4. Reconcile frontend workspaces against the 91-module catalogue and the 16 workstreams; connect each screen to real authenticated API capabilities or label it honestly as pending.
5. Run each repository's own frozen-lockfile install, documentation checks, lint, typecheck, tests, build, security analysis and MongoDB replica-set integration gates where configured.
6. Verify deployment and live authenticated lifecycle acceptance separately from CI. Do not claim production readiness without that evidence.

## Current execution status

This initial parity record is committed to both default branches. A full tree-level comparison, cross-repository code synchronization, CI execution and live deployment acceptance have **not** yet been verified by this record.
