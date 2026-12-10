# Phase 96 — AST-Based MongoDB Driver Loading Boundary Guard

**Status:** IMPLEMENTED; pull request checks pending  
**Date:** 2026-12-10  
**Scope:** API production TypeScript outside `apps/api/src/database/`

## Audit finding

Phase 95 prevented unsafe static MongoDB imports but explicitly left dynamic `import()`, CommonJS `require()`, TypeScript import-equals and driver re-exports outside its detection coverage. These are avoidable alternate loading paths around the persistence-layer architecture boundary.

## Implemented regression guard

The Phase 95 source guard now uses the repository's existing TypeScript compiler API to parse source syntax instead of regular-expression matching. It scans production TypeScript files outside the database layer and rejects:
- default, namespace and side-effect MongoDB imports;
- runtime imports and type imports of unapproved symbols;
- MongoDB driver re-exports;
- TypeScript `import = require('mongodb')`;
- literal dynamic `import('mongodb')` and CommonJS `require('mongodb')` calls.

It continues to permit only type-only named imports of `Document`, `Filter` and `ClientSession`. Added focused fixtures exercise allowed type-only imports, unsafe values, namespace/default/side-effect imports, re-exports, dynamic loading and CommonJS loading.

## Security scope and limitations

This is a static architecture regression guard, not a sandbox or proof of tenant isolation. It scans TypeScript source under `apps/api/src`, excluding tests and the intentionally privileged database layer. It does not detect aliased or computed loader functions, computed module specifiers, reflective loading, `eval`, JavaScript files, generated code, or code outside the scanned tree. It does not replace code review, tenant-scoped repository tests, runtime role verification, or production-like integration tests.

## Remaining acceptance work

- Inspect every database-layer public method for tenant predicate enforcement, session propagation and bounded operations.
- Verify tenant-context propagation through workers, schedulers, events, webhooks, cache, storage, search, exports and analytics before those execution paths are enabled.
- Test cross-tenant read/write denial through real HTTP routes and a three-member MongoDB replica set.
- Verify runtime and migration principals and audit collection privileges against the deployed MongoDB environment.
- Implement and verify the full identity, session, MFA and privileged-worker lifecycle.

This cross-cutting guard does not complete a functional module. Canonical accounting remains **32 specified / 0 complete / 7 foundation-only / 25 not started (0%)**.
