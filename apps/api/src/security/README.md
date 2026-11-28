# Tenant request context

The tenant guard accepts tenant identity only from `request.user.tenantId`, which must be set by a verified authentication strategy. It deliberately does not trust tenant IDs in headers, query strings, or request bodies.

The guard is not applied globally in the starter: authentication is not implemented yet. Attach it to tenant-protected routes only after a real authentication strategy is configured. Until then, do not expose tenant data routes. Data access must still enforce tenant scope at the repository/query boundary; a request guard alone is not data isolation.

## API request boundary

The bootstrap enables Nest's global validation pipe with transformation, property whitelisting, rejection of unknown properties, and rejection of unknown values. Request DTOs must use validation decorators; do not treat this pipe as a substitute for authorization or domain validation. The Fastify adapter also limits request bodies to 1 MiB by default in this starter. Adjust that limit only with a documented endpoint-specific need.

The current `GET /api/health` endpoint is a process liveness check only. It does not prove MongoDB, queues, object storage, or other dependencies are ready. Do not use it as a dependency-readiness signal.

## Tenant filter helper

`withTenantScope(tenantId, filter)` adds the authenticated tenant predicate to a Mongo-style filter and rejects a conflicting top-level `tenantId`. It is a small guardrail, not complete isolation: it does not validate aggregation pipelines, nested operators, updates, deletes, counts, bulk writes, or direct collection access. Do not use it as a substitute for a tenant-aware repository layer that owns all database access and tests every operation.
