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
- `pnpm db:migrate` (explicit database schema migration; requires `MONGODB_URI`)

The API currently exposes only health endpoints; no tenant-owned business routes are enabled. Security foundations now include configurable OIDC JWT verification, active tenant membership checks, deny-by-default authorization, trusted request-scoped tenant context, tenant-scoped MongoDB access, explicit versioned tenant-membership and tenant-audit schema migrations, and a tenant-attributed insert-only audit event foundation with an unkeyed SHA-256 integrity digest. The membership-selection and authorization guards now emit synchronous audit events and fail closed if evidence persistence fails; business-domain events remain uninstrumented because no tenant business routes are enabled. The digest is not tamper-proof against a database administrator, and runtime database privilege separation is not configured. These foundations are not a complete identity/session lifecycle, institution-specific authorization policy, academic persistence layer, or production-ready tenant service. Run `pnpm db:migrate` explicitly against the intended database before relying on either schema. Do not deploy this starter as a production service.
