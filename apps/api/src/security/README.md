# Tenant request context

The tenant guard accepts tenant identity only from `request.user.tenantId`, which must be set by a verified authentication strategy. It deliberately does not trust tenant IDs in headers, query strings, or request bodies.

The guard is not applied globally in the starter: authentication is not implemented yet. Attach it to tenant-protected routes only after a real authentication strategy is configured. Until then, do not expose tenant data routes. Data access must still enforce tenant scope at the repository/query boundary; a request guard alone is not data isolation.
