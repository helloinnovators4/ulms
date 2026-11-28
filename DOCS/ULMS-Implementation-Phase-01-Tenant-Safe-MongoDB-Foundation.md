# Implementation Phase 01 — Tenant-Safe MongoDB Foundation

**Status:** Implemented; GitHub Actions CI passed on commit `56d44c6cef1f8fbfb1f5f1a148b3071471cdef49` in [run 46176316155](https://github.com/helloinnovators4/ulms/actions/runs/46176316155).  
**Branch:** `implementation/tenant-safe-mongodb-foundation-2026-11-28`  
**Scope:** Native MongoDB connection lifecycle, restricted tenant-scoped collection access, liveness/readiness semantics, and unit tests.

## 1. Delivered

- Added the official MongoDB Node.js driver to the API workspace.
- Added a NestJS-managed `MongoDatabaseService` that connects during module initialization when configured and closes the client during module shutdown.
- Requires `MONGODB_URI` in production; local/test environments without a URI may start, but database readiness remains false and tenant collection access fails closed.
- Accepts only `mongodb://` and `mongodb+srv://` schemes and requires a safe database name from the URI path or `MONGODB_DATABASE`.
- Keeps the raw MongoDB `Db` handle private.
- Adds `TenantScopedCollection` with only `find`, `findOne`, `countDocuments`, `insertOne`, `updateOne`, and `deleteOne`.
- Composes every read/write/delete filter with the immutable tenant predicate using `$and`, so a caller-supplied `$or` cannot replace the tenant constraint.
- Stamps the scoped tenant ID on inserts and rejects a conflicting tenant ID.
- Rejects replacement updates and attempts to set, unset, rename, or otherwise mutate the root tenant ownership path.
- Does not expose aggregation, bulk operations, replacement writes, or raw collection access through the scoped wrapper.
- Separates `GET /api/health` liveness from `GET /api/health/ready` dependency readiness. Readiness returns service unavailable until MongoDB is connected.
- Adds unit tests for scope composition, conflicting filters, insert stamping, tenant immutability, unsupported replacement updates, missing database configuration, production configuration requirements, and readiness semantics.

## 2. Configuration

| Variable | Requirement | Meaning |
|---|---|---|
| `MONGODB_URI` | Required in production | MongoDB connection URI; keep credentials in a secret manager |
| `MONGODB_DATABASE` | Optional if URI contains a database path | Explicit database name override |
| `NODE_ENV` | Set by deployment | Production requires a configured MongoDB URI |

Do not commit credentials or production connection strings. The URI is never included in application error messages.

## 3. Security properties and boundaries

The wrapper protects the supported collection operations from accidental omission of a tenant predicate. It also prevents a tenant-scoped update from changing record ownership. The database service does not expose the raw `Db` handle.

This phase alone did not implement authentication or membership. The subsequent Phase 02 implementation adds provider-neutral OIDC JWT verification and active tenant membership checks, but the identity provider is not configured, the guards are not applied to tenant routes, RBAC/ABAC is absent, and the repository factory now requires an established request-scoped tenant context (implemented in Phase 04). No tenant-owned API routes have been enabled.

Before tenant data endpoints are enabled, implement and test:

1. Configure and integration-test the institution-selected OIDC provider, issuer, audience, JWKS endpoint, key rotation, and token lifecycle.
2. Implement login/session/revocation/MFA lifecycle as required by the selected identity provider.
3. Apply the authentication, tenant membership, and authorization guards in order to protected routes only after resource loaders and route-level integration tests are complete.
4. Implement deny-by-default RBAC/ABAC and resource-level authorization.
5. [Implemented in Phase 04] Tenant repository construction now accepts only established trusted context, not an arbitrary string.
6. [Partially implemented in Phase 05 for `tenant_memberships` only] Versioned schema migration, strict collection validation, tenant-local membership uniqueness, and membership lookup indexes. Domain-specific schemas, indexes, references, migrations, tenant-safe aggregation/join patterns, workers, events, caches, search, object storage, exports, analytics, and platform support operations remain outstanding.
7. Cross-tenant adversarial integration tests against a real MongoDB replica set.

## 4. Deliberately not implemented in this phase

- Authentication, MFA, session management, membership verification, RBAC, or ABAC.
- Domain schemas, validation rules, migrations, or index deployment beyond the tenant-membership migration delivered in Phase 05.
- MongoDB transactions, transactional outbox, event transport, or workers.
- Aggregation, bulk operations, cross-collection joins, or tenant-aware export pipelines.
- Audit event persistence, security telemetry, rate limiting, or abuse controls.
- Academic domains, MAC, MAD, and user-facing tenant data endpoints.
- Production database provisioning, backup/restore, monitoring, or disaster recovery.

These are tracked as subsequent implementation work; absence is explicit rather than represented by placeholder APIs.

## 5. Verification

The implementation adds unit tests and is wired into the existing API test/build pipeline. GitHub Actions run 46176316155 passed dependency installation, documentation checks, lint, typecheck, tests, and builds. No live database, replica-set transaction, cross-tenant integration, deployment, backup, or disaster-recovery test is claimed by these unit tests.

**Acceptance status:** Code implementation present; CI and live-database verification pending. Not production-ready.
