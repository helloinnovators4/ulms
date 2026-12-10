# Phase 90 — Tenant-Scoped MongoDB Cursor Encapsulation

**Status:** MERGED / VERIFIED  
**Date:** 2026-12-10  
**Pull request:** [#242](https://github.com/helloinnovators4/ulms/pull/242)  
**Merge commit:** `5af6eb639fe5b286872edb442af8f398f1588704`

## Security finding

The canonical tenant-scoped repository added a verified `tenantId` predicate before returning the native MongoDB Node.js driver `FindCursor`. In MongoDB driver 7.10.0, `FindCursor.filter()` is a public method that replaces the cursor query. Returning that native cursor therefore exposed an API that could replace the repository-enforced predicate after it had been applied.

The repository also stored its native MongoDB `Collection` and tenant identifier in TypeScript `private` properties. TypeScript privacy is compile-time only; those fields remain ordinary JavaScript properties at runtime. That did not satisfy the intended encapsulation boundary.

## Implemented correction

PR #242 makes the tenant-scoped read/write wrapper enforce its boundary at runtime:

1. Adds `TenantScopedFindCursor`, a restricted facade over the native cursor.
2. Stores the native cursor in an ECMAScript `#cursor` private field.
3. Exposes only `sort`, `limit`, and `toArray`, the operations used by current ULMS tenant-scoped read call sites.
4. Stores the underlying MongoDB `Collection` and captured tenant identifier in ECMAScript `#collection` and `#tenantId` private fields.
5. Keeps the tenant predicate in the repository query and preserves tenant-scoped read, insert, update and delete behavior.

## Regression coverage and verification

Regression tests assert that:
- The returned cursor does not expose a `filter` replacement method.
- The raw cursor is not exposed as an enumerable/public instance property.
- The repository does not expose public `collection` or `tenantId` properties.
- Existing tenant predicate composition and tenant-ownership mutation protections remain in place.
- Cursor sort/limit chaining remains compatible with existing repository operations.

Exact-head PR CI on `d895c7dd7758a07a935bf4a57ab40905a6c07832` passed:
- Documentation register verification.
- Dependency installation, lint, typecheck, unit tests and production build.
- Three-member MongoDB replica-set transactional audit rollback integration.
- CodeQL analysis.
- High-severity pnpm lockfile vulnerability audit.
- Repository-governance checks.

Post-merge verification against merge commit `5af6eb639fe5b286872edb442af8f398f1588704` also passed:
- ULMS CI [run 48618656883](https://github.com/helloinnovators4/ulms/actions/runs/48618656883), including the three-member MongoDB replica-set job.
- CodeQL [run 48618625034](https://github.com/helloinnovators4/ulms/actions/runs/48618625034).
- Dependency audit [run 48618624751](https://github.com/helloinnovators4/ulms/actions/runs/48618624751).
- Repository governance [run 48618625172](https://github.com/helloinnovators4/ulms/actions/runs/48618625172).

## Scope and remaining acceptance

This closes the identified native-cursor filter replacement and runtime property exposure paths in `TenantScopedCollection`. It is not proof that every MongoDB access path, external integration, cache, worker, export or deployment boundary has passed end-to-end tenant-isolation testing. Continue the whole-project review of raw collection access and tenant context propagation. Live institutional MongoDB role verification, production deployment, penetration testing, enrollment lifecycle serialization, and broader tenant-isolation acceptance remain open.

This is a cross-cutting security foundation, not completion of a functional ULMS module. Canonical module accounting remains **32 specified / 0 complete / 7 foundation-only / 25 not started (0%)**.

## Subsequent runtime-encapsulation phases

The follow-on reviews continued the same runtime-boundary principle:
- Phase 91 / PR [#244](https://github.com/helloinnovators4/ulms/pull/244) moved verified request tenant membership state to ECMAScript private field `#verified`; see [Phase 91](ULMS-Phase-91-Runtime-Private-Tenant-Request-Context.md).
- Phase 92 / PR [#245](https://github.com/helloinnovators4/ulms/pull/245) moved MongoDB client/database handles to ECMAScript private fields and constrained test injection; see [Phase 92](ULMS-Phase-92-Runtime-Private-MongoDB-Handles.md).

Together, Phases 90–92 harden three specific runtime object boundaries. They do not establish end-to-end tenant isolation across all platform services or production deployment readiness.
