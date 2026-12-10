# Phase 93 — MongoDB Client Construction Boundary Guard

**Status:** MERGED / VERIFIED  
**Date:** 2026-12-10  
**Pull request:** [#247](https://github.com/helloinnovators4/ulms/pull/247)  
**Merge commit:** `afac80a4bb10c162f199f9768526300deeb6ceea`

## Audit inventory

A source search of the canonical API found production `MongoClient` construction in three intentional entry points:
1. `database/mongo-database.service.ts` — the application runtime persistence service.
2. `database/migrate.ts` — the dedicated schema-migration CLI, using the separate migration connection string.
3. `database/verify-mongodb-audit-privileges.ts` — the operational verifier that compares runtime and migration MongoDB principals.

Other constructor occurrences are in integration/unit test files.

Exact-head PR verification passed ULMS CI (including the three-member replica-set integration), CodeQL, dependency vulnerability audit and repository governance. Post-merge main verification, three-member MongoDB replica-set integration and CodeQL were started on the merge commit; their final outcomes are tracked in the subsequent phase records. Migration modules receive a `Db` from the dedicated migration runner and use raw collection operations to create validators, indexes, migration history and the migration lock. These privileged operations are intentionally separate from tenant request repositories.

## Implemented guard

The merged `mongo-client-construction-boundary.spec.ts` recursively scans production TypeScript under `apps/api/src`, excluding test files, and fails if a direct `new MongoClient(...)` construction appears outside the three reviewed entry points. The allowlist is explicit so a new runtime or operational client path requires a deliberate security review and test update.

## Security scope and limitations

This is a regression guard for direct constructor placement, not a sandbox or proof of tenant isolation. It does not detect every possible alias, dynamic import, indirect factory, raw `Db` or `Collection` reference, or code outside the scanned API source tree. The next audit must continue with:
- complete direct driver, raw database and raw collection access inventory;
- tenant context propagation across HTTP, workers, scheduled tasks, events, caches, object storage, search, exports and analytics;
- proof that migration credentials are separate and least-privileged for schema changes;
- production verification of runtime and migration roles, including audit insert-only requirements;
- cross-tenant negative tests against a production-like three-member replica set.

This guard does not complete a functional module. Canonical module accounting remains **32 specified / 0 complete / 7 foundation-only / 25 not started (0%)** until the module acceptance criteria are met.
