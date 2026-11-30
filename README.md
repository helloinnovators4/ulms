# ULMS

University Learning Management System workspace. This repository is being built incrementally; documentation does not imply that planned capabilities are implemented or production-ready.

## Workspace

- `apps/web`: React + TypeScript + Vite client.
- `apps/api`: NestJS + TypeScript HTTP API foundation.
- `DOCS/`: requirements, architecture, threat model, and implementation audit.

## Prerequisites

- Node.js 20.11 or newer.
- pnpm 9.15.0 (the package manager version is pinned in the root manifest).

## Commands

- `pnpm install`
- `pnpm dev`
- `pnpm build`
- `pnpm typecheck`
- `pnpm test`
- `pnpm db:migrate` (explicit database schema migration; requires the separate `MONGODB_MIGRATION_URI`)

The API exposes health endpoints plus protected platform administration and read-only tenant demo-fixture routes. Tenant-owned academic/business domain routes remain disabled; no production-ready tenant service or academic persistence layer is claimed. Security foundations now include configurable OIDC JWT verification, active tenant membership checks, deny-by-default authorization, trusted request-scoped tenant context, tenant-scoped MongoDB access, explicit versioned tenant-membership, tenant-audit, and platform-authentication-audit schema migrations, and separate tenant/platform audit event foundations with unkeyed SHA-256 integrity digests. The membership-selection and authorization guards emit synchronous tenant audit events; the OIDC guard emits platform authentication success/failure events, and failed tenant selection emits privacy-safe platform evidence using verified actor attribution. Request correlation IDs are server-generated, and platform/tenant audit digests are verified at the MongoDB append boundary. Request identity is established only after authentication evidence persistence. These security boundaries fail closed if evidence persistence fails; business-domain events remain uninstrumented because no tenant business routes are enabled. The digest is not tamper-proof against a database administrator, and runtime database role provisioning is not included. Run `pnpm db:verify-audit-privileges` with the deployed runtime and migration credentials after role provisioning; a passing live check is required and is not implied by CI. These foundations are not a complete identity/session lifecycle, institution-specific authorization policy, academic persistence layer, or production-ready tenant service. Run `pnpm db:migrate` explicitly against the intended database with the separate `MONGODB_MIGRATION_URI` before relying on the membership or audit schemas. Do not deploy this starter as a production service.


The security implementation is tracked in [DOCS/README.md](DOCS/README.md), including reconciled Phases 09–14, Phase 39 accurate privileged inventory read outcomes, and Phase 40 bounded MAC platform audit reads. The current web client exposes MAC demo-data governance, authorization policies, platform audit events, tenant test fixtures, and the MAD operations overview. These workspaces require configured OIDC, platform grants/MFA where applicable, and live API/database dependencies; they do not represent completed academic or student-facing modules. Neither phase enables privileged routes or seeds platform-admin grants. The repository remains an implementation foundation, not a production-ready ULMS.
