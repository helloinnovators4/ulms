# Deployment Phase 108 — NestJS Production Entrypoint

**Status:** implementation branch; CI verification pending.  
**Control plane:** Master Admin Console (MAC), DOC-072 — Cloud & Hosting OS.

## Delivered in this increment

- Adds the explicit API production process command `pnpm --filter @ulms/api start:prod`, invoking the compiled NestJS/Fastify entrypoint at `node dist/main.js`.
- Updates MAC deployment readiness so the API production start-command check reflects the repository-defined process command instead of a permanent blocker.
- Keeps runtime configuration server-side. The API continues to read `PORT` and `HOST` at process startup and retains its existing health and readiness endpoints.
- Keeps provider credentials optional for planning; no provider account is connected and no deployment is executed by this change.

## Remaining production gates

- A real production MongoDB replica-set URI must be provisioned only in server-side secret storage.
- OIDC issuer/audience/JWKS configuration and production identity-provider acceptance must be verified.
- Provider-specific build, routing, TLS, process supervision, health-check and rollback behavior must be validated against each actual hosting plan.
- MAC still needs persistent deployment targets, encrypted secret references, provider adapters, approvals, audit history, deployment execution, monitoring and rollback.

## Acceptance

CI must verify docs integrity, lint, typecheck, tests, production build, MongoDB integration, CodeQL, dependency audit and repository governance. This phase does not claim a production deployment.
