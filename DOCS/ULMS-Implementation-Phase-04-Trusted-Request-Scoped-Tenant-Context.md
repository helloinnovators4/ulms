# Implementation Phase 04 — Trusted Request-Scoped Tenant Context

**Status:** Implemented; GitHub Actions CI passed on the Phase 04 branch in [run 46183832108](https://github.com/helloinnovators4/ulms/actions/runs/46183832108) (install, docs:check, lint, typecheck, tests, build).
**Prerequisites:** Phase 01 MongoDB foundation, Phase 02 OIDC identity and membership, Phase 03 deny-by-default authorization.
**Scope:** Remove arbitrary tenant-ID strings from tenant repository construction and bind tenant-scoped access to verified per-request membership context.

## 1. Delivered

- Added `TenantRequestContext`, a NestJS request-scoped provider that stores actor ID, tenant ID, membership ID, and immutable deduplicated role IDs.
- Context access fails until active membership has been verified; context is cleared before each tenant selection attempt.
- `TenantContextGuard` now establishes the trusted context only after the verified JWT subject has one active, valid membership in the requested tenant.
- `MongoDatabaseService.tenantCollection` now accepts `TenantRequestContext`, not a string tenant ID, and derives the tenant scope only from an established context.
- Removed the membership service's use of the general tenant repository factory before trusted context exists.
- Added a dedicated, read-only membership-selection query. It always constrains tenant ID, actor ID, and ACTIVE status and limits results to two; duplicate active memberships fail closed.
- Membership validation additionally confirms returned tenant and actor match the lookup, membership identifier and role IDs are valid, and optional validity dates are current.
- `AuthorizationGuard` now requires the same established context and compares actor, tenant, and membership snapshots before evaluating policy. Resource tenant must equal the trusted context tenant.
- Registered the request-scoped context in NestJS. Guards that depend on it inherit request scope.
- Updated security documentation and phase records; added lifecycle, stale-context, membership, guard, and repository-factory tests.

## 2. Security contract

The client may request a tenant using `X-Tenant-ID`, but this value is only a selector. The only code path that establishes request context is the tenant membership guard after OIDC identity verification and successful active membership lookup. The context is not populated from JWT tenant claims, query/body parameters, or UI state.

The membership-selection lookup is intentionally a narrow pre-context exception. It is not a generic collection factory: it only reads active membership candidates for the verified actor and requested tenant. All ordinary tenant-owned repository factories require the established request context.

Role IDs in this context are not grants. Phase 03's default policy source still returns no policies; authorization therefore remains deny-by-default.

## 3. Guard order

For any future tenant-owned route, apply guards in this order:
1. OIDC bearer authentication.
2. Tenant context / active membership.
3. Authorization policy.
4. Route handler, after a server-side tenant-scoped resource loader has supplied the resource descriptor.

No tenant-owned routes are enabled by this phase. No global guards are enabled. Do not enable routes until route-level integration tests prove this order and test cross-tenant identifiers, missing context, stale context, policy denial, and forged resource descriptors.

## 4. Tests and verification boundaries

Unit tests cover context establishment, immutable role snapshots, clearing, access before establishment, stale context removal, membership integrity, request/resource tenant agreement, and repository factory refusal without trusted context. GitHub Actions run 46183762731 passed dependency installation, docs:check, lint, typecheck, tests, and build. They do not prove actual NestJS request-scope isolation under concurrent requests, MongoDB membership query behavior against a live database, OIDC interoperability, or full HTTP guard ordering. These require integration tests.

## 5. Explicitly outstanding

- Verify request-scoped provider isolation under concurrent HTTP requests in a NestJS/Fastify integration test.
- [Partially implemented in Phase 05] Add the tenant-membership schema, duplicate preflight, and unique indexes. MongoDB replica-set tests for membership lookup, index enforcement, migrations, and tenant isolation remain outstanding.
- Complete resource loaders and apply ordered guards to a minimal reviewed route only after policy governance exists.
- Implement approved institutional role/permission catalogue and MAC/MAD privileged access and separation-of-duties controls from canonical requirements.
- Propagate tenant context securely to workers/events, caches, object storage, search, exports, and analytics.
- Implement governed policy persistence, audit, approvals, revocation, and cache invalidation.
- Complete adversarial penetration and production deployment verification.

**Acceptance status:** Trusted request-context and repository-factory contract implemented; Phase 04 CI passed. Live integration verification remains pending. Not production-ready.


## Cross-cutting hardening — Phase 90

Phase 90 (PR [#242](https://github.com/helloinnovators4/ulms/pull/242), merge `5af6eb639fe5b286872edb442af8f398f1588704`) closes two runtime encapsulation gaps in the tenant-scoped MongoDB repository: the native driver's `FindCursor.filter()` could replace the enforced tenant query, and TypeScript-only private fields left the raw collection and tenant identifier accessible as ordinary JavaScript properties. The repository now returns a minimal cursor facade and stores its native cursor, raw collection and tenant ID in ECMAScript private fields. Exact-head and post-merge CI, CodeQL, dependency audit, governance and three-member replica-set integration checks passed. See [Phase 90](ULMS-Phase-90-Tenant-Scoped-Cursor-Encapsulation.md).

This hardening does not replace full source-to-deployment tenant-isolation review or live production acceptance. Tenant context propagation to workers, caches, object storage, search, exports and analytics remains a separate architecture/verification boundary.
