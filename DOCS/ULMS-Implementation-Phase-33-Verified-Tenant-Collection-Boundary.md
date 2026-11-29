# Implementation Phase 33 — Verified Tenant Context-Bound Collection Boundary

**Status:** IMPLEMENTED FOUNDATION — MERGED INTO MAIN  
**Date:** 2026-11-29  
**Dependency:** Phase 04 verified request-scoped tenant context, Phase 11 tenant isolation verification, and Phase 29 trusted membership target loading.  
**Merge evidence:** PR [#77](https://github.com/helloinnovators4/ulms/pull/77), merge commit `748ef24f7b5d94eebd91f447c7ea17569f0e418e`; CI runs [46275558999](https://github.com/helloinnovators4/ulms/actions/runs/46275558999) and [46275574726](https://github.com/helloinnovators4/ulms/actions/runs/46275574726) passed dependency installation, docs:check, lint, typecheck, API/web tests and production build.

## Objective

Close the remaining construction bypass in the tenant-scoped MongoDB collection wrapper. A scoped collection must derive its tenant predicate from an established `TenantRequestContext`; callers must not be able to construct the repository with an arbitrary tenant-ID string.

## Delivered implementation

1. Changes `TenantScopedCollection` construction to require a `TenantRequestContext` instance.
2. Rejects an unestablished or non-context argument before retaining the underlying collection.
3. Derives the immutable tenant predicate from `requireTenantId()` on that verified request context.
4. Updates `MongoDatabaseService.tenantCollection()` to pass the request context itself rather than extracting and passing a tenant string.
5. Adds regression tests proving raw string construction and unestablished context construction are rejected.
6. Adds a factory-level test proving the MongoDB collection query is scoped to the tenant derived from the verified context.
7. Preserves existing protections: caller filters are AND-composed with the tenant predicate; inserts are stamped; tenant ownership cannot be changed; replacement updates remain rejected; and reads/updates/deletes remain tenant-scoped.

## Security boundaries

- This prevents accidental or direct raw-tenant-string construction through the exported scoped collection class.
- It does not make every raw MongoDB collection access tenant-safe, nor does it create an academic domain schema, institutional resource API, or business workflow.
- Only trusted server-side guards should establish the request context after verified OIDC identity and active membership selection.
- No new tenant routes or write surfaces are exposed by this phase.
- MAC demo-data governance remains separate: MAC owns approved create/enable/disable/hide/unhide/remove operations; tenant fixture consumption remains read-only, policy-gated and synthetic TEST/SANDBOX only.

## Verification

PR #77 CI runs [46275558999](https://github.com/helloinnovators4/ulms/actions/runs/46275558999) and [46275574726](https://github.com/helloinnovators4/ulms/actions/runs/46275574726) passed dependency installation, docs:check, lint, typecheck, API/web tests and production build. Live MongoDB isolation/privilege verification remains a separate acceptance gate.

## Module accounting

This security foundation does not complete a functional module. The catalogue remains 32 specified, 0 complete, 4 foundation-only, 28 not started and 32 outstanding. DOC-049, DOC-050, DOC-070 and DOC-071 remain FOUNDATION ONLY.
