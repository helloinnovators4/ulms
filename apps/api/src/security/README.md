# API security boundaries

## Authentication and tenant selection

The API has a provider-neutral OIDC JWT verifier and an opt-in bearer authentication guard. After authentication, `TenantContextGuard` treats `X-Tenant-ID` only as a requested tenant and verifies an active, time-valid membership for the verified JWT subject. The tenant ID is never trusted from a JWT claim, request body, query string, or UI state.

## Trusted request-scoped tenant context

After membership verification, the guard establishes a `TenantRequestContext` with request scope. It contains the verified actor, tenant, membership, and role identifiers. It is cleared before each tenant-selection attempt and cannot be read before establishment.

Tenant-owned repository construction now requires this context object:

```ts
database.tenantCollection('courses', tenantRequestContext)
```

Passing an arbitrary tenant-ID string is no longer supported by the repository factory. The context exposes only the verified tenant identifier to the scoped collection wrapper. The raw MongoDB `Db` handle remains private.

The one pre-context exception is the membership-selection lookup. It is a dedicated read-only method that queries only `tenant_memberships`, requires both verified actor subject and requested tenant as predicates, restricts status to ACTIVE, and limits results to two so duplicate active memberships fail closed. It does not return a generic collection or allow writes.

The request-scoped context is a security capability, not a source of institutional authorization. Role IDs are membership context only. The separate authorization guard verifies that its request snapshot agrees with the trusted context and that the resource belongs to the same tenant.

## Guard ordering and route policy

Protected routes must execute guards in this order:

1. `OidcAuthenticationGuard` — verifies bearer token and establishes request identity.
2. `TenantContextGuard` — verifies active membership and establishes request-scoped tenant context.
3. `AuthorizationGuard` — evaluates explicit permission policy against the trusted context and a server-loaded resource.

No tenant-owned routes are currently enabled. Do not attach guards to routes until a server-side resource loader and approved policy source are available and route-level tests verify the ordering. The policy provider currently returns no rules, so all protected actions remain denied.

## API request validation and health

The bootstrap enables Nest's global validation pipe with transformation, property whitelisting, rejection of unknown properties, and rejection of unknown values. Request DTOs must use validation decorators; this pipe is not a substitute for authorization or domain validation. The Fastify adapter limits request bodies to 1 MiB by default.

`GET /api/health` is a process liveness check. `GET /api/health/ready` performs a MongoDB ping and reports dependency readiness. Neither endpoint exposes tenant data.

## Remaining security controls

The request context and scoped collection wrapper do not yet cover aggregation, bulk operations, workers, events, caches, object storage, search, exports, analytics, or privileged platform support. Each requires its own integrity-protected tenant propagation and isolation controls before use. Live OIDC provider, MongoDB, and route-level integration testing remain outstanding. This code is not production readiness.


## Tenant audit evidence foundation (Phase 06)

`AuditEventService.append` records a tenant-scoped event only after a trusted `TenantRequestContext` exists. Actor, tenant, membership, event ID, and timestamp are generated or sourced by the server; the caller supplies only a bounded action, resource type/optional identifier, outcome, and optional request correlation ID. The service deliberately excludes arbitrary metadata and request payloads.

The MongoDB persistence boundary exposes only an `insertOne` operation for `tenant_audit_events` and checks event actor/tenant/membership against the trusted context. The versioned migration installs strict schema validation and tenant/time lookup indexes. A SHA-256 digest covers canonical event fields and detects changes when independently verified; it is not a keyed signature or tamper-proof protection against an administrator who can rewrite both event and digest.

Application-level append-only behavior does not replace MongoDB privilege controls. Production runtime credentials must not have update/remove privileges on `tenant_audit_events`, including inherited broad `readWrite` grants. Migration privileges should be held separately from runtime credentials. The repository does not yet provision or verify those roles.

Phase 07 instruments successful tenant membership selection and authorization allow/deny/context-mismatch/missing-requirement decisions. Phase 08 adds platform-scoped OIDC authentication success/failure evidence. Phase 09 adds platform-scoped failure evidence for invalid selection requests, missing or ambiguous/invalid active memberships, and membership-store lookup outages. A verified actor is included only when already established by OIDC; the requested tenant identifier is deliberately excluded. Failure evidence is synchronous and fail-closed, and public errors do not reveal tenant or membership existence. Raw tokens, authorization headers, JWT claims, request bodies, IP addresses, requested tenant identifiers, and arbitrary metadata are not recorded. The platform audit collection requires the explicit schema migration before protected routes can operate. No tenant business routes are enabled, so domain mutations are not yet instrumented. Phase 13 adds a bounded `platform.admin_action` evidence contract for MAC/MAD operations, with verified actor attribution, a closed operation/target vocabulary, digest coverage, and an additive strict-schema migration. No MAC route or MAD dashboard is enabled; approved platform authorization, step-up/approval controls, audit query/export access controls, retention/legal hold, SIEM, HMAC/hash-chain/WORM protection, and transactional outbox integration remain outstanding. See [Phase 06](../../../../DOCS/ULMS-Implementation-Phase-06-Tenant-Audit-Evidence-Foundation.md), [Phase 07](../../../../DOCS/ULMS-Implementation-Phase-07-Tenant-Security-Event-Instrumentation.md), and [Phase 08](../../../../DOCS/ULMS-Implementation-Phase-08-Platform-Authentication-Audit-Context.md).


## Platform administrator authorization gates (Phase 14)

`PlatformAdminAuthorizationService` maps each bounded operation to one explicit platform permission and queries only `platform_admin_grants` for an ACTIVE grant whose validity window includes the current time. No tenant role or membership is consulted. `PlatformAdminAuthorizationGuard` is opt-in, requires verified OIDC identity, explicit action metadata, and a server-loaded typed target. It requires configured ACR, recent `auth_time`, and strong AMR MFA evidence. High-impact operations require an approval record whose requester, approver, operation, target, and expiry are checked in a single atomic consume operation. The migration creates strict grant/approval collections and indexes, with preflight for existing data. No grants are seeded and no routes are enabled. The approval issuance workflow, production IdP claim validation, route-specific target loaders, action-handler outcome audit, break-glass, and live database validation remained outstanding at Phase 14. Phase 15 subsequently added the internal approval state machine, and Phase 16 added the internal grant issue/suspend/revoke/renew lifecycle with transactional success audit. Operational bootstrap of grant managers/approvers, approval request/decision audit coupling, target loaders, route integration, and live database validation remain open; see [Phase 14](../../../../DOCS/ULMS-Implementation-Phase-14-Platform-Admin-Authorization-and-Approval.md), [Phase 15](../../../../DOCS/ULMS-Implementation-Phase-15-Platform-Approval-Issuance-and-Decision.md), and [Phase 16](../../../../DOCS/ULMS-Implementation-Phase-16-Platform-Administrator-Grant-Lifecycle.md).


## Platform approval issuance (Phase 15)

The internal `PlatformAdminApprovalService` creates ten-minute pending requests only for high-impact operations when the requester has the mapped active platform grant and recent configured OIDC ACR/AMR step-up evidence. A distinct approver must hold the dedicated `platform.action.approve` grant and satisfy the same step-up policy. MongoDB conditionally transitions only unexpired PENDING records; the existing authorization service consumes only APPROVED records once. Migration `202611290004` preflights and extends strict grant/approval validators. These methods are not exposed by controllers. Do not add routes until grant lifecycle governance, append-only approval decision evidence with transactional/outbox coupling, target loaders, production IdP validation, and route-level tests are delivered. See [Phase 15](../../../../DOCS/ULMS-Implementation-Phase-15-Platform-Approval-Issuance-and-Decision.md).


## Platform administrator grant lifecycle (Phase 16)

The internal `PlatformAdminGrantService` supports grant issue, suspend, revoke, and renewal only for a separate active `platform.grant.manage` administrator grant, recent configured OIDC MFA, and a separately approved one-time action. Grant issuance approvals bind subject, permission, unique grant reference, and expiry; renewal approvals bind the reference and proposed expiry. Self-directed changes and application issuance of `platform.grant.manage` or `platform.action.approve` are prohibited. Successful grant mutation and the corresponding platform audit event commit in one MongoDB transaction; audit failure aborts the mutation. Expired ACTIVE grants remain ineffective through the validity-window check and must be explicitly revoked through the separately approved, transactionally audited revocation flow before replacement; no implicit status mutation occurs. Migration `202611290005` preflights the strict grant, approval, and audit validators plus duplicate grant references before altering any validator. No controllers, routes, UI, or bootstrap grants are enabled. MongoDB transaction support, operational bootstrap, production IdP claims, and live migration/privilege verification remain prerequisites. See [Phase 16](../../../../DOCS/ULMS-Implementation-Phase-16-Platform-Administrator-Grant-Lifecycle.md).


## MAC demo-data governance (Phase 17)

The internal `PlatformDemoDataService` exposes a MAC-oriented metadata inventory and controlled dataset registration, availability toggle, visibility toggle and permanent removal. It operates only on the isolated `platform_demo_datasets` registry; it never writes fixtures into institutional domain collections. New datasets are disabled and hidden. Mutations require the dedicated `platform.demo_data.manage` permission, recent configured MFA and independent one-time approval; each successful mutation and its audit event commit in one MongoDB transaction. Inventory reads are permission/MFA-gated and audited, and return metadata/counts without fixture payloads. Permanent removal requires the dataset to be disabled and hidden. Deterministic fictional institution/student/course/enrolment fixtures live in the testing package, are explicitly marked demo-only, and use reserved synthetic identifiers/domains. The persistence boundary and service refuse demo data operations in production. No MAC controller, route, UI, startup seeding or consumer integration is enabled; consumer filtering and production-like isolated sandbox provisioning remain open. See [Phase 17](../../../../DOCS/ULMS-Implementation-Phase-17-MAC-Demo-Data-Governance.md).


## Platform approval audit coupling (Phase 18)

Approval request, independent approval/rejection decision, and one-time consumption are persisted with their corresponding platform audit event in a single MongoDB transaction. Each event is integrity-protected, attributed to the verified requester/approver, and references the generated approval UUID. The persistence boundary blocks these event operations from the generic non-transactional audit append path. A no-op conditional state transition emits no success event; an audit insert failure aborts the transaction. This requires MongoDB replica-set or sharded transaction support and fails closed when unavailable. Approval consumption is a separate committed lifecycle event: if a later protected handler fails, the approval remains consumed and handler failure evidence must be recorded by future handler-level audit integration. No routes/UI are enabled. See [Phase 18](../../../DOCS/ULMS-Implementation-Phase-18-Platform-Approval-Audit-Coupling.md).


## Platform administrator grant inventory (Phase 20)

`PlatformAdminGrantInventoryService` provides a read-only, paginated metadata inventory separate from grant mutation. Each request requires a verified administrator identity, recent configured OIDC ACR/AMR MFA, and the existing `platform.grant.manage` permission through the new low-impact `platform.grant.read` operation. Filters are bounded to actor, permission, and effective status; page size is 1–100; cursor pagination uses the unique grant reference index. The persistence layer uses an explicit allowlist projection and never returns raw MongoDB documents. Persisted ACTIVE grants past their expiry are presented as EXPIRED without mutating the record. Successful and denied inventory access is integrity-audited; audit persistence failure prevents disclosure. Strict audit migration `202611290008` adds the operation to the existing platform audit validator after legacy-record preflight. The migration is registered in the schema migration runner. The service is registered in the API module but has no controller, route, or UI. No grant bootstrap is created. See [Phase 20](../../../DOCS/ULMS-Implementation-Phase-20-Platform-Admin-Grant-Inventory.md).


## Controlled tenant policy provisioning foundation (Phase 36)

`PlatformAuthorizationPolicyService` is an internal MAC-only service for requesting independent approval and applying a tenant-scoped policy replacement. The request requires a verified platform identity, recent configured MFA and the mapped `platform.policy.manage` grant. Approval is handled by the existing separate `platform.action.approve` authority and cannot be granted by the requester. A canonical SHA-256 target binds the tenant, policy identifier, effect, action, resource type, role list, conditions, status and effective window; execution recomputes the digest and consumes only that exact one-time approval. Policy input is validated before write, and replacement plus its integrity-protected `platform.policy.update` audit event commit in one MongoDB transaction. The service is registered internally only: no controller, route, tenant-facing mutation API, UI, grant bootstrap or automatic policy seeding is enabled. A failed write after the separate approval-consumption transaction remains fail-closed and requires a fresh approval. Live MongoDB transaction/privilege and production IdP acceptance remain open. See [Phase 36](../../../../DOCS/ULMS-Implementation-Phase-36-Controlled-Tenant-Policy-Provisioning.md).


## MAC policy management API (Phase 37)

`MacAuthorizationPolicyController` exposes only platform control-plane routes under `/platform/mac/authorization-policies`: POST `approvals`, POST `approvals/:approvalId/decision`, and POST `apply`. OIDC authentication establishes the actor; actor IDs, grants, approval authority and tenant authority are never accepted from the request body. Request/apply use the Phase 36 service and require recent configured MFA plus `platform.policy.manage`. The decision route calls a dedicated policy-scoped method that confirms the stored approval is exactly `platform.policy.update` against `platform_policy`, then requires a different recently MFA-authenticated actor with `platform.action.approve`. The persistence layer independently prevents requester self-approval. Effective dates must be canonical UTC timestamps. No tenant-facing policy mutation API, bootstrap grants or automatic policy seeding are introduced. The existing MAC demo-data API remains the sole authority for synthetic dataset lifecycle operations; tenant fixture consumption remains read-only and policy-gated. See [Phase 37](../../../DOCS/ULMS-Implementation-Phase-37-MAC-Authorization-Policy-Management-API.md).
