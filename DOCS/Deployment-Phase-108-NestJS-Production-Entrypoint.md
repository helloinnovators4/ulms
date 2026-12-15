# Deployment Phase 108 — NestJS Production Entrypoint

**Status:** merged through PR [#267](https://github.com/helloinnovators4/ulms/pull/267), merge commit `6b65d30bc09d3b99174a9bc27f4b9acc9a37fe19`; exact-head CI, CodeQL, dependency audit, governance and MongoDB replica-set integration passed.  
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

Verified on PR #267 head `2968db0b6c87560a58f590a75113c1eba91c353a`: docs integrity, lint, typecheck, tests, production build, three-member MongoDB replica-set integration, CodeQL, dependency audit and repository governance all passed. This phase does not claim a production deployment.
