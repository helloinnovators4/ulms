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
