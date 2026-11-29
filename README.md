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

The API currently exposes only health endpoints; no tenant-owned business routes are enabled. Security foundations now include configurable OIDC JWT verification, active tenant membership checks, deny-by-default authorization, trusted request-scoped tenant context, tenant-scoped MongoDB access, and an explicit versioned tenant-membership schema migration. These foundations are not a complete identity/session lifecycle, institution-specific authorization policy, academic persistence layer, or production-ready tenant service. Run `pnpm db:migrate` explicitly against the intended database before relying on the tenant-membership schema. Do not deploy this starter as a production service.
