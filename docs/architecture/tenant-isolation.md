# ULMS tenant context and isolation foundation

## Security boundary

Tenant selection is never proof of tenant membership. The trusted identity/session layer must validate the credential first and populate the request principal. Tenant context is then selected only from that principal's authorized tenant memberships. A caller-supplied `X-Tenant-ID` is an untrusted selector and is accepted only when the authenticated principal is a member.

## Implemented API foundation

- `UlmsAuthenticatedPrincipal` defines the trusted request identity contract.
- `TenantContextGuard` fails closed for protected routes when no authenticated principal and tenant membership are present.
- A requested `X-Tenant-ID` must be a single, non-empty, trimmed identifier of at most 128 characters and match an authorized tenant membership; malformed or repeated selectors are rejected rather than silently treated as absent.
- A single-tenant principal may use its only membership without sending the header; multi-tenant principals must select a tenant.
- `TenantContextInterceptor` propagates the validated tenant and subject through asynchronous request execution using Node.js `AsyncLocalStorage`.
- `TenantContextService.run()` validates bounded tenant/subject identifiers and validates an optional principal before storing it: tenant memberships, roles and permissions must be bounded, unique identifiers; the active tenant must be a member; MFA state must be boolean; and attributes must be a bounded plain record of finite scalar values without prototype-sensitive keys. It stores copied/frozen lists and a frozen null-prototype attribute record. Caller mutation after context establishment cannot change the stored tenant membership or entitlements. Snapshot creation reads own data properties only for both the context envelope and principal, rejects accessor-backed claims, sparse/decorated arrays and symbol properties, and does not invoke caller-provided getters.
- Entitlement arrays must be ordinary native arrays with enumerable own data indices; custom prototypes, sparse arrays, accessors, symbols, non-enumerable indices and extra properties are rejected.
- `TenantContextService.require()` fails closed when code attempts to access tenant context outside a tenant-bound execution.
- `withTenantScope()` adds the active tenant predicate to MongoDB filters and rejects a conflicting caller-supplied tenant identifier.
- Health probes are explicitly marked public and are not tenant business routes.

## Authentication integration requirement

A bearer authentication guard and `TrustedCredentialResolver` adapter boundary run before tenant membership enforcement. PR #54 adds an RS256 OIDC verifier with issuer/audience/time/signature checks and bounded HTTPS JWKS retrieval, plus a MongoDB-backed directory of active memberships. The verifier ignores tenant/role claims in tokens and reads server-controlled entitlements. The configured default remains fail-closed when issuer configuration or MongoDB is unavailable; no production OIDC issuer is configured. Session lifecycle, revocation/introspection and account-state lookup remain outstanding. Never populate the principal from request body fields or trust an unverified header.

## Repository access rules

- Tenant-owned collection operations must use a repository/data-access boundary that requires `TenantContextService`.
- The current `TenantMongoCollection` boundary scopes reads, updates, deletes, counts and aggregations to the active tenant; inserts derive `tenantId` from trusted context and reject conflicting payload values.
- Update operations reject tenant ownership reassignment. The current wrapper blocks cross-collection and write aggregation stages.
- Tenant-owned domain repositories must use this boundary. An automated API test now rejects direct `MongoService.db.collection()` access outside an explicit infrastructure allowlist (tenant collection factory, migrations, platform identity directory, outbox repository and append-only worker audit writer). The allowlist is intentionally narrow and every new entry requires review.
- Unique indexes for tenant-owned records must include tenantId where uniqueness is tenant-local.
- Cross-tenant references must be validated in the same authorized tenant scope.
- Background jobs, outbox messages, reports, exports, search and offline sync must carry an explicit tenantId and validate it at execution boundaries.
- The new `runVerifiedTenantJob()` primitive establishes background-job tenant context only after a trusted verifier authenticates an immutable job-envelope snapshot and the signed principal is a member of the envelope tenant. See [trusted tenant context for background jobs](tenant-job-context.md). This is a verification boundary only; a production queue/worker and cryptographic verifier are not configured.
- Platform-wide operations require separate explicit privileged authorization; they must not bypass tenant checks implicitly.


- Tenant update envelopes and operator maps must be plain records containing own enumerable data properties only; tenant ownership reassignment is rejected. Update pipelines remain disabled until an expression-aware ownership validator exists.
- Tenant aggregation validation recursively inspects own data properties, requires dense native arrays and plain objects, rejects accessor-backed or prototype-bearing structures, and blocks cross-collection and write stages even when nested inside expressions.
- An automated API test scans TypeScript source and rejects raw MongoDB collection access outside a narrow infrastructure allowlist. The outbox repository is a privileged cross-tenant infrastructure boundary and must not be copied by domain modules.

## Security verification coverage and remaining tests

Unit tests cover tenant context requirements, immutable principal snapshots, nested/asynchronous context isolation, tenant query scoping, tenant-scoped CRUD/aggregation, conflicting tenant filters, immutable tenant ownership and transaction-session propagation. OIDC tests cover RS256 signature, issuer, audience, expiry, key ID, JWKS cache/rotation, tenant-scoped entitlement lookup and fresh MFA authentication time. Dedicated guard tests cover membership selection, duplicate X-Tenant-ID headers and cross-tenant denial. The interceptor lifecycle suite verifies asynchronous request context and cleanup. PR #55 adds a live Nest/Fastify HTTP integration test against a MongoDB replica set: tenant-specific create/list, cross-tenant read/update denial, spoofed tenant rejection, mandatory multi-tenant selection and missing-credential rejection. The CI API suite passed 171 tests on the exact PR #55 head. Remaining verification should expand this coverage across more domain controllers, transaction rollback/concurrency, outbox consumers and background workers.

## Current status

**In progress — initial enforcement primitives, OIDC verification boundary, server-controlled tenant memberships, automated repository-boundary test and live HTTP/MongoDB replica-set integration are committed.** Full tenant isolation is not yet production-complete: no production issuer or membership-provisioning workflow is configured, account/session/revocation controls remain outstanding, and the privileged worker runtime plus broader domain/background-job coverage are pending.

## Multi-tenant storage topology decision (research refresh: 2026-12-28)

This section records a design decision for future implementation and acceptance; it does not assert that every topology or control below is already deployed.

### Decision

ULMS uses a **tiered isolation strategy**, selected per tenant by explicit platform policy and recorded in the tenant registry:

1. **Pooled default:** shared database and shared collections with a mandatory trusted `tenantId` discriminator, when tenant workloads and isolation requirements are compatible. Every read, write, aggregation, export, search operation and asynchronous task must carry and enforce the validated tenant scope.
2. **Dedicated database option:** use a separate database for tenants whose isolation, customization, backup/restore or operational requirements justify the additional complexity. Database routing must be server-controlled and derived from the tenant registry, never from a caller-provided connection string or database name.
3. **Dedicated deployment/project option:** reserve separate clusters/projects and network boundaries for tenants whose contractual, regulatory, residency or threat-model requirements need stronger infrastructure isolation.
4. **No collection-per-tenant pattern:** do not create a separate collection for every tenant in one shared database as a general isolation strategy. It increases operational/index complexity without providing a sound database security boundary.

This is a policy-driven hybrid, not a promise that pooled and dedicated tenants are already provisioned end-to-end. Tenant migration between tiers requires a governed migration plan, verified copy/consistency checks, cutover, rollback and audit.

### Mandatory enforcement invariants

- Tenant identity comes from authenticated server-side membership and the immutable tenant context described above. A request header or body field is only an untrusted selector.
- Tenant-owned documents require a canonical tenant key. Tenant-local uniqueness uses compound indexes beginning with the tenant key where query patterns support it.
- Repositories, transactions, aggregation pipelines, change-stream consumers, scheduled jobs, outbox/inbox handlers, search/vector-search filters, exports and offline sync must enforce the same tenant boundary.
- Cross-tenant administration is a separate platform capability with explicit privileged authorization, step-up assurance where required, reason, audit record and narrowly scoped service identity.
- Database-per-tenant routing must be resolved from a trusted registry and must not silently fall back to a pooled database on lookup or connectivity failure.
- Tenant tier changes and tenant data movement are privileged, audited lifecycle operations. No automated cross-tier migration is implied by this decision.
- Resource quotas and noisy-neighbour controls are required independently of logical data isolation.

### Acceptance gates

Before a tenant topology is called production-ready, prove at minimum:

- Negative isolation tests for CRUD, counts, aggregations, references, transactions, search, exports and offline synchronization.
- Async propagation tests for queues, scheduled jobs, outbox/inbox and retry/dead-letter paths, including forged or stale tenant envelopes.
- Database-routing tests proving unknown, disabled or malformed tenant mappings fail closed without fallback.
- Index and migration checks for each supported topology, including tenant-local uniqueness and rollback safety.
- Backup/restore and tenant export/erasure exercises for pooled and dedicated tiers.
- Audited authorization tests for platform operators and worker identities.
- Capacity, noisy-neighbour and recovery tests appropriate to the tenant service tier.

### Research basis

MongoDB's current Atlas guidance describes shared collections with a tenant identifier as a scalable option when tenant structures and access requirements are sufficiently uniform; it also notes that logical isolation in this model must be enforced by the application tier. It describes database-per-tenant as an option for a smaller/stable tenant population with stricter access-control or customization needs, and warns against collection-per-tenant in one database. Its Search and Vector Search guidance likewise recommends tenant filtering and cautions against collection-per-tenant patterns. These recommendations inform the tiered policy above; they do not replace ULMS's own threat model or acceptance tests.

References:
- [MongoDB Atlas: Build a Multi-Tenant Architecture](https://www.mongodb.com/docs/atlas/build-multi-tenant-arch/)
- [MongoDB Search: Multi-Tenant Architecture](https://www.mongodb.com/docs/search/deployment/multi-tenant-architecture/)
- [MongoDB Vector Search: Multi-Tenant Architecture](https://www.mongodb.com/docs/vector-search/deployment/multi-tenant-architecture/)
- [AWS SaaS Lens: Preventing cross-tenant access](https://docs.aws.amazon.com/pdfs/wellarchitected/latest/saas-lens/saas-lens.pdf)

### Status

**Architecture decision documented; implementation and acceptance remain in progress.** The current repository boundary provides important tenant-context and query-scoping primitives, but this document does not claim that dedicated database/project provisioning, topology migration, full async coverage or all acceptance gates have been completed.
