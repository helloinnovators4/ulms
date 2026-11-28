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

Phase 07 instruments successful tenant membership selection and authorization allow/deny/context-mismatch/missing-requirement decisions. Evidence persistence is synchronous and fail-closed: tenant context is cleared or the authorization decision is not returned if the audit write fails. These events use trusted request context and request correlation IDs. Phase 08 adds a separate platform audit context and collection for OIDC authentication success/failure. Successful events use the verified JWT subject; failed events carry no actor attribution because the identity is unverified. Raw tokens, headers, claims, and request bodies are never recorded. The OIDC guard establishes request identity only after the success event is persisted; audit write failure returns service unavailable. The platform audit collection requires the explicit schema migration before protected routes can operate. No tenant business routes are enabled, so domain mutations are not yet instrumented. Failed tenant membership selection, exports, integrations, MAC/MAD actions, audit reads/exports, retention/legal hold, SIEM, HMAC/hash-chain/WORM protection, and transactional outbox integration remain outstanding. See [Phase 06](../../../../DOCS/ULMS-Implementation-Phase-06-Tenant-Audit-Evidence-Foundation.md), [Phase 07](../../../../DOCS/ULMS-Implementation-Phase-07-Tenant-Security-Event-Instrumentation.md), and [Phase 08](../../../../DOCS/ULMS-Implementation-Phase-08-Platform-Authentication-Audit-Context.md).


## Failed tenant membership selection evidence (Phase 09)

After OIDC verification, tenant-selection failures are recorded in the platform audit collection using the verified actor subject, a bounded reason code, server request correlation ID, and server-generated event ID/time. The raw `X-Tenant-ID` value is deliberately excluded: it is caller-controlled and may contain sensitive or hostile input. Missing and malformed selectors, unavailable/inactive/expired/duplicate memberships, and membership database lookup failures are distinguished only by bounded internal reason codes; client responses do not disclose whether a tenant or membership exists. A membership lookup infrastructure failure returns service unavailable.

Failure evidence is synchronously persisted. If the platform audit write fails, the guard fails closed with service unavailable. An unverified or missing actor is never attributed. The existing successful membership event remains tenant-scoped and is emitted only after a valid trusted context is established. Migration `202611280004` expands the platform audit schema without rewriting the already-versioned authentication migration `202611280003`; it preflights legacy records before applying the stricter validator. Run `pnpm db:migrate` before deploying this code to any environment that invokes tenant selection.

This phase adds unit coverage for missing/malformed selectors, no active membership (including inactive/expired/duplicate cases collapsed to a generic external result), membership lookup outages, audit persistence outages, verified/unverified actor attribution, schema evolution, and migration registration. Unit tests do not replace live MongoDB, HTTP concurrency, or production privilege tests.


Fastify request correlation IDs are generated server-side with `randomUUID()`; client-supplied request-ID headers are disabled so audit correlation values cannot be chosen or overwritten by callers.
