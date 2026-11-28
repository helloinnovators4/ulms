# Implementation Phase 06 — Tenant Audit Evidence Foundation

**Status:** Implemented; GitHub Actions [run 46185958331](https://github.com/helloinnovators4/ulms/actions/runs/46185958331) passed install, docs:check, lint, typecheck, tests, and build on commit `71e09f92ab1ee5967fb47516eea208d2ed5526d8`.
**Prerequisites:** Phases 01–05: MongoDB foundation, OIDC membership verification, deny-by-default authorization, trusted request-scoped tenant context, and versioned database migrations.
**Requirement alignment:** Partial implementation evidence for SUPP-DOC-095 (Audit, Evidence, and Administrative Accountability), canonical security/privacy requirements pending full CL-021/CL-024 decomposition, and CL-008.

## 1. Delivered

- Added typed tenant audit event contract with schema version, unique event ID, server-generated timestamp, verified actor, tenant and membership attribution, action, resource type, optional resource identifier, outcome, optional request correlation ID, and integrity digest.
- Added `AuditEventService`, which requires an established trusted request-scoped tenant context. Callers cannot supply actor, tenant, membership, event ID, or timestamp.
- Added strict field bounds and outcome validation. The event contract deliberately excludes arbitrary payload/metadata fields, credentials, bearer tokens, request bodies, and free-form sensitive data.
- Added a dedicated `MongoDatabaseService.appendTenantAuditEvent` operation. It verifies that event attribution exactly matches the trusted context and exposes only MongoDB `insertOne` for audit events; no audit update/delete method or raw collection is exposed.
- Added deterministic SHA-256 integrity digest creation and verification over canonical event fields. This detects accidental or unauthorized record changes when verified against the stored digest.
- Added versioned migration `202611280002` creating/upgrading `tenant_audit_events` with strict JSON Schema validation, unique event IDs, tenant/time and tenant/actor/time indexes, and preflight of existing records and duplicate event identifiers before strict validator/index enforcement.
- Registered and exported the audit service as a request-scoped dependency through its `TenantRequestContext` dependency.
- Added tests for trusted attribution, no-context denial, invalid field rejection, digest verification/tamper detection, audit schema creation, existing-record preflight, duplicate event ID preflight, and migration runner registration.

## 2. Event contract and integrity boundary

Audit records are tenant-scoped and include:
- `eventId`, `schemaVersion`, server-generated `occurredAt`.
- `actorId`, `tenantId`, and `membershipId` from verified request context.
- `action`, `resourceType`, optional `resourceId`.
- `outcome` (`SUCCESS`, `DENIED`, or `FAILURE`).
- Optional bounded `requestId`.
- `integrityHash`, SHA-256 over a deterministic canonical representation of the event.

The SHA-256 digest is an unkeyed integrity checksum, not a digital signature, HMAC, hash chain, trusted timestamp, or proof against a database administrator who can modify both the event and digest. Do not describe it as tamper-proof. Stronger tamper evidence requires approved key custody/rotation or external immutable/WORM evidence storage and independent verification.

## 3. Append-only and access-control limits

At the application service boundary, events are append-only: the exposed operation inserts a new record and provides no update/delete/read/export API. This does not alone make the collection immutable against database credentials or administrators.

Before production use:
1. Configure the runtime database principal with only the required collection-level `insert` privilege for `tenant_audit_events` (and `find` only if a separately approved verifier/reader needs it); do not grant `update` or `remove` on this collection.
2. Ensure no inherited broad `readWrite` role grants update/remove on the audit collection.
3. Use a separate migration/operator principal for `createCollection`, `collMod`, and index creation; do not give schema-administration privileges to the runtime principal.
4. Verify effective privileges and negative update/delete attempts against a live MongoDB environment.

The current MongoDB client configuration does not provision these roles or enforce privilege separation automatically. This phase supplies the application boundary and the database schema only.

## 4. Coverage limits — no false audit-completeness claim

This is an audit event foundation, not a completed audit programme:
- No existing authentication, authorization, membership, data mutation, export, integration, policy, MAC/MAD, or privileged administration flow is automatically instrumented.
- The service must be explicitly called by future route/service implementations after the relevant action and outcome are known. Failure semantics and transactional coupling to domain writes still need design; an event insert failure must not be silently ignored.
- No platform-level audit context exists yet; this phase requires a verified tenant membership context.
- No audit query, evidence export, access logging, legal hold, retention/deletion schedule, archival, SIEM forwarding, alerting, or audit review workflow exists.
- No reason code is stored; a controlled reason taxonomy must come from approved requirements rather than invented free-text fields.
- No HMAC/key-management, hash chaining, external immutable storage, independent timestamping, or automated integrity-verification job exists.
- No transaction/outbox ensures atomicity between a future domain mutation and its audit event.
- No live MongoDB privilege, replica-set, failure-injection, or concurrent request-scope integration test has been completed.

## 5. Verification and rollout

The repository migration command remains explicit: `pnpm db:migrate`. It now includes versions `202611280001` (tenant membership) and `202611280002` (tenant audit events). API startup does not automatically mutate schema.

Before production use, perform an approved backup, migration review, least-privilege database role setup, effective-privilege verification, live replica-set tests, audit write failure tests, retention/privacy/legal review, and independent tamper-evidence design approval.

**Acceptance status:** Tenant-scoped append-only application write foundation, strict audit schema, and unkeyed integrity digest implemented. Repository CI passed in run 46185958331. Live MongoDB privilege/integration verification remains pending. SUPP-DOC-095, CL-008, MAC/MAD privileged audit, and production audit accountability remain OPEN/BLOCKED. Not production-ready.
