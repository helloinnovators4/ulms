# Phase 95 — MongoDB Driver Import Boundary Guard

**Status:** IMPLEMENTED; pull request checks pending  
**Date:** 2026-12-10  
**Scope:** API production TypeScript outside `apps/api/src/database/`

## Audit finding

The persistence layer owns native MongoDB client, database and collection handles. Production services outside that layer should use the approved persistence/repository boundary rather than importing raw `Db`, `Collection` or `MongoClient` handles directly. The current API has a small set of legitimate driver type imports outside the database layer: `Document`, `Filter` and `ClientSession`. The guard preserves those types rather than blocking all MongoDB package references.

## Implemented regression guard

`apps/api/src/database/mongodb-driver-import-boundary.spec.ts` recursively scans production TypeScript under `apps/api/src`, excluding test files and the database layer itself. It inspects static MongoDB import and re-export declarations and permits only named imports of the approved type symbols `Document`, `Filter` and `ClientSession` outside the database layer. Namespace/default/side-effect imports and other named imports are rejected. Aliases do not bypass the check because the original imported symbol is inspected.

## Security scope and limitations

This is a source-level architecture regression check, not a sandbox or proof of tenant isolation. It does not detect dynamic imports, CommonJS `require`, computed module loading, indirect factories, raw driver access inside the intentionally privileged database layer, JavaScript files, generated code, or code outside `apps/api/src`. It does not replace code review, tenant-scoped repository tests, runtime role verification, or production-like integration tests.

The next acceptance work remains:
- inspect every database-layer public method for tenant predicate enforcement, session propagation and bounded operations;
- verify worker, scheduler, event, webhook, cache, storage, search, export and analytics tenant-context propagation;
- test cross-tenant read/write denial through real HTTP routes and a three-member MongoDB replica set;
- verify runtime and migration principals and audit collection privileges against the deployed MongoDB environment;
- implement and verify the full identity, session, MFA and privileged-worker lifecycle.

This cross-cutting guard does not complete a functional module. Canonical accounting remains **32 specified / 0 complete / 7 foundation-only / 25 not started (0%)**.
