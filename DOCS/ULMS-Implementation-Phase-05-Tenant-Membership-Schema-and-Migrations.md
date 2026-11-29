# Implementation Phase 05 — Tenant Membership Schema and Migration Governance

**Status:** Implemented; GitHub Actions [run 46184646853](https://github.com/helloinnovators4/ulms/actions/runs/46184646853) passed install, docs:check, lint, typecheck, tests, and build on commit `9eb3425c8383905e7eb5c82df15b93fb3b7191b8`.
**Prerequisites:** Phase 01 MongoDB foundation, Phase 02 OIDC membership boundary, Phase 03 deny-by-default authorization, Phase 04 trusted request-scoped tenant context.
**Scope:** Establish versioned, explicit, repeatable MongoDB schema migration for tenant membership records; enforce membership invariants and indexes without silently rewriting legacy data.

## 1. Delivered

- Added shared MongoDB database-name validation used by both application connection setup and migration CLI.
- Added an explicit migration command: `pnpm db:migrate` (requires `MONGODB_URI`, and optionally `MONGODB_DATABASE`).
- Added a versioned `schema_migrations` history with a unique version index. A migration is recorded only after successful application; already-recorded versions are skipped.
- Added migration `202611280001` for `tenant_memberships`. The shared migration runner was subsequently extended in Phase 06 with migration `202611280002` for tenant audit events.
- New membership collections are created with strict MongoDB JSON Schema validation. Existing collections are preflighted before strict validation is changed.
- Preflight rejects malformed legacy membership records, duplicate active memberships for the same tenant/actor, and duplicate membership identifiers within a tenant. It does not silently choose, delete, merge, or rewrite records.
- Adds a tenant/actor/status lookup index, unique tenant/membership ID index, and unique partial index enforcing at most one ACTIVE membership per tenant/actor.
- Migration is explicit, not automatically run during API startup. This avoids unexpected production schema mutation during application deployment.
- Added unit tests for collection creation, strict validation, legacy-data preflight, duplicate detection, index properties, migration history/idempotency, and shared database-name validation.

## 2. Membership data contract

Required fields:
- `tenantId`: non-empty string, maximum 128 characters.
- `actorId`: non-empty string, maximum 256 characters.
- `membershipId`: non-empty string, maximum 128 characters; unique within a tenant.
- `status`: `ACTIVE`, `SUSPENDED`, or `REVOKED`.
- `roleIds`: array of non-empty strings, each maximum 128 characters. An empty array remains structurally valid and confers no authorization by itself.

Optional fields:
- `validFrom`: BSON date.
- `validUntil`: BSON date.

Other fields remain permitted for forward-compatible membership metadata. This migration does not invent institutional role names, permission grants, identity-provider claims, or academic rules.

## 3. Index and uniqueness contract

| Index | Purpose |
|---|---|
| `tenantId + actorId + status` | Supports membership lookup used by the tenant-context guard |
| Unique `tenantId + membershipId` | Prevents membership identifier collisions within a tenant |
| Unique partial `tenantId + actorId` where status is ACTIVE | Enforces at most one active membership for an actor in a tenant |

The unique active-membership index aligns with the guard's fail-closed behavior. Historical suspended/revoked membership records may remain, subject to tenant-local membership ID uniqueness.

## 4. Execution and rollout

1. Back up the target database and verify restore capability before production schema changes.
2. Deploy code compatible with the membership schema.
3. Run `pnpm db:migrate` using the intended database credentials and environment variables.
4. Inspect migration history and index definitions; verify the migration version is recorded.
5. If preflight blocks, review and repair records through an approved, auditable data-remediation procedure, then rerun. The migration deliberately does not mutate legacy records.
6. Deploy/enable any membership-consuming route only after the migration and integration checks have passed.

Do not run this migration against production until backup/restore, change approval, maintenance/rollout, and operational ownership are in place.

## 5. Failure and safety behavior

- Missing or invalid database configuration fails the command.
- A migration is not marked applied if validation, duplicate preflight, collection modification, or index creation fails.
- Existing malformed data and duplicate keys stop the migration with a generic diagnostic; no record content is printed.
- Operations are repeatable after partial completion: collection creation, validator application, and index creation are idempotent; history is recorded after success.
- Concurrent runners converge through idempotent DDL/index operations and the unique migration-version record. Operationally, deployments should still serialize migration execution.
- API startup does not implicitly mutate schema. Until migrations are run, no tenant data routes are enabled.

## 6. Verification boundaries and outstanding work

GitHub Actions run [46184646853](https://github.com/helloinnovators4/ulms/actions/runs/46184646853) passed dependency installation, docs:check, lint, typecheck, tests, and build. Unit tests validate the migration plan and command wiring at source level. They do not exercise a real MongoDB server, duplicate-key/index-build behavior, MongoDB server-version compatibility, replica-set rollout, concurrent migration processes, or production backup/restore. Add MongoDB replica-set integration tests before production use.

Still outstanding:
- Migration governance for all domain collections and future schema versions.
- Transaction/replica-set capability checks and transactional outbox.
- Tenant-local unique indexes and same-tenant reference validation for each domain.
- Migration locking/serialization at deployment orchestration level and migration approval/audit evidence.
- Operational rollback/forward-fix runbooks for every future migration.
- Live migration verification against representative legacy data and a production-like replica set.

**Acceptance status:** Versioned tenant-membership migration and database-level constraints implemented; repository CI passed. Live MongoDB integration verification remains pending. Not production-ready.
