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

The API exposes health endpoints, protected platform administration, read-only tenant demo-fixture routes, and a bounded tenant-scoped academic Gradebook workflow. Implemented academic routes cover assessment setup and moderation/publication, weighted course results, immutable snapshots, institutional result release, staff-authorized student history, and currently released student-result history. These are bounded academic foundations, not a complete student records lifecycle, transcript service, or production-ready tenant application. A bounded authenticated student self-service released-results workspace is implemented through Phases 69–71; it does not constitute a complete student portal or records lifecycle. Security foundations now include configurable OIDC JWT verification, active tenant membership checks, deny-by-default authorization, trusted request-scoped tenant context, tenant-scoped MongoDB access, explicit versioned tenant-membership, tenant-audit, and platform-authentication-audit schema migrations, and separate tenant/platform audit event foundations with unkeyed SHA-256 integrity digests. The membership-selection and authorization guards emit synchronous tenant audit events; the OIDC guard emits platform authentication success/failure events, and failed tenant selection emits privacy-safe platform evidence using verified actor attribution. Request correlation IDs are server-generated, and platform/tenant audit digests are verified at the MongoDB append boundary. Request identity is established only after authentication evidence persistence. These security boundaries fail closed if evidence persistence fails; academic Gradebook operations have dedicated authorization and tenant audit evidence; business-domain workflows outside this bounded academic vertical slice remain unimplemented and are not represented as delivered. The digest is not tamper-proof against a database administrator, and runtime database role provisioning is not included. Run `pnpm db:verify-audit-privileges` with the deployed runtime and migration credentials after role provisioning; a passing live check is required and is not implied by CI. These foundations and the bounded Gradebook vertical slice are not a complete identity/session lifecycle, institution-specific authorization policy, complete academic persistence/domain lifecycle, or production-ready tenant service. Run `pnpm db:migrate` explicitly against the intended database with the separate `MONGODB_MIGRATION_URI` before relying on the membership or audit schemas. Do not deploy this starter as a production service.


The security implementation is tracked in [DOCS/README.md](DOCS/README.md), including reconciled Phases 09–14, Phase 39 accurate privileged inventory read outcomes, and Phase 40 bounded MAC platform audit reads. The current web client exposes MAC demo-data governance, authorization policies, platform audit events, tenant test fixtures, the MAD operations overview, and staff-facing Academic Gradebook workflows including institutional release and released-only student history. These workspaces require configured OIDC, platform grants/MFA where applicable, and live API/database dependencies. Student self-service is limited to identity-bound, currently released results; institutional identity proofing, correction, transfer, duplicate resolution, re-link approval, appeals, and transcript issuance remain outstanding. Demo fixtures remain isolated test data and are not automatically seeded into production. The repository remains an implementation foundation, not a production-ready ULMS.

## Student identity lifecycle boundary

Phases 69–71 provide tenant-bound identity linking and authenticated self-service for currently released results; Phase 72 adds audited identity-link revocation with audit-failure rollback. This is a partial foundation, not institutional identity proofing or a complete student records lifecycle. Identity proofing is planned as Phase 73 and remains blocked on institution-approved evidence classes, assurance levels, reviewer/approver roles, legal basis, retention/deletion, exceptions and audit visibility. No biometric collection, government-ID requirement, verification vendor, retention duration or cross-tenant identity matching is assumed. See [the Phase 73 decision record](DOCS/ULMS-Phase-73-Institutional-Student-Identity-Proofing-Policy.md).


## Web application, PWA and offline capability boundary

The web client includes the initial Tailwind CSS responsive shell foundation and an installable static-shell PWA. The service worker precaches versioned static build assets only, excludes `/api` and `/auth` from navigation fallback, has no runtime data cache, and presents prompt-based updates. The production build verifies the generated manifest, icon, service worker and static-only cache boundary. This does not mean authenticated university data or academic workflows work offline.

The offline synchronization and Device SDK security contract is documented in [DOCS/ULMS-Offline-Synchronization-and-Device-Security-Contract.md](DOCS/ULMS-Offline-Synchronization-and-Device-Security-Contract.md). IndexedDB-backed authenticated data, durable mutation queues, background synchronization, conflict resolution, and the ULMS Device SDK/Local Bridge are not implemented. They remain blocked on explicit institutional/product/security decisions and acceptance. Credentials must not be persisted in browser offline storage; official academic, financial and identity records must not use generic last-write-wins synchronization.

**Current acceptance status (2026-12-01):** TOOL-001 is VERIFIED CLOSED: `pnpm-lock.yaml` is committed and CI requires `pnpm install --frozen-lockfile` (PR #201). WEB-001 remains open for complete design-system/component migration and responsive/accessibility/browser acceptance. PWA-001 remains open for HTTPS deployment, real-browser installability, Cache Storage/network inspection, update/rollback and device/browser acceptance. OFFLINE-001 remains open because IndexedDB-backed authenticated data, durable offline writes, tenant-aware partitioning, replay/idempotency, conflict resolution and recovery are not implemented. DEVICE-001 remains open. Phase 74 hardens Gradebook score/submission concurrency through transactional serialization. Phase 75 (PR #206, merge commit `1f6e94bcd5670b60e0c88c379521b6f05edaeb06`) moves score and submission SUCCESS audit events into the same MongoDB transactions as their business mutations; exact-head CI passed all six gates. Phase 76 (PR #208, merge commit `b02edf31046bbdebb61c5a0adb5d264b37e775cf`) adds explicit audit-failure propagation tests for both transactions; its exact-head CI passed all six gates. Phase 77 (PR #212, merge commit `098824056b857752d45898e30aeab07121cd5d5c`) verifies actual MongoDB replica-set transaction rollback; both standard and integration CI jobs passed. Phase 78 (PR #214, merge commit `2d0dcf18b02529ef6c8505e203448b3c60c9854d`) adds five concurrent real-service score/submission race checks on that replica set; both CI jobs passed. The five concurrent score/submission race checks now pass on the single-node replica set. Production-topology/load acceptance, primary failover during active transactions and enrollment-lifecycle coordination remain open. The static-shell PWA is not offline academic workflow support. The repository is not production-ready.
