# Deployment Phase 109 — MAC Production Start Manifest

**Status:** implementation branch; exact-head CI pending.  
**Control plane:** Master Admin Console (MAC), DOC-072 — Cloud & Hosting OS.

## Delivered in this increment

- Replaces the stale null API production start command in the MAC deployment manifest with the repository-verified command: `pnpm --filter @ulms/api start:prod`.
- Adds focused regression coverage proving the manifest contains the production command and continues to represent provider credentials and deployment execution as disconnected.
- Preserves the secret boundary: the manifest lists server-side secret variable names, never MongoDB connection strings or secret values.
- Reconciles Phase 107 and Phase 108 documentation with the merged production entrypoint.

## Security and execution boundary

This remains a planning manifest. It does not connect a provider, persist deployment configuration, store credentials, provision resources, deploy the application, or verify a live runtime. Deployment execution must remain server-side and MAC-only, with platform-scoped authorization, recent MFA, approval where required, audit evidence, tenant isolation and secure secret references. Ordinary institutional users must not receive infrastructure permissions.

## Acceptance

- Regression test verifies the API production start command is present.
- Regression test verifies credentials remain disconnected and secret values are absent.
- Full repository CI, MongoDB integration, CodeQL, dependency audit and repository governance must pass on the exact PR head before merge.
