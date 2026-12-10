# Phase 94 — Locked Schema Migration Entrypoint Guard

**Status:** MERGED / VERIFIED; PR [#248](https://github.com/helloinnovators4/ulms/pull/248); merge commit `5293270ba65ef7a51689c28c874d79d29b5080c0`  
**Date:** 2026-12-10  
**Pull request:** [#248](https://github.com/helloinnovators4/ulms/pull/248)

## Security finding

The schema migration operations policy requires all production schema changes to run through `pnpm db:migrate`, which acquires a database-wide singleton migration lock before invoking the ordered migration registry. The lower-level `runSchemaMigrations` function is exported from its module for the CLI to call. Without a regression check, a future production script, worker or deployment hook could import and invoke that lower-level function directly, bypassing the documented lock entrypoint.

## Implemented guard

The new `schema-migration-entrypoint-boundary.spec.ts` recursively scans production TypeScript under `apps/api/src`, excluding test files. It fails if the `runSchemaMigrations` symbol appears in any production source file other than:
- `database/migrate.ts` — the approved CLI entrypoint, which acquires the singleton lock before invoking the runner.
- `database/schema-migration-runner.ts` — the function definition and migration registry.

The check intentionally rejects even aliased imports because the imported symbol name must appear in the importing source. Exact-head docs, lint, typecheck, unit/build verification, three-member MongoDB replica-set integration, CodeQL, dependency audit and repository governance checks passed before merge. Any future production entrypoint must be reviewed and explicitly authorized rather than silently bypassing the migration lock.

## Scope and limitations

This is a static source regression guard, not a runtime sandbox. It does not replace the database singleton lock, prove the lock's deployment configuration, or detect arbitrary dynamic code construction and reflection. The existing migration policy still requires production-like replica-set testing for concurrent attempts, failover, process termination and manual stale-lock recovery. Runtime and migration MongoDB credentials, role grants and network restrictions must be verified in the target environment.

This cross-cutting control does not complete a functional module. Canonical module accounting remains **32 specified / 0 complete / 7 foundation-only / 25 not started (0%)**.
