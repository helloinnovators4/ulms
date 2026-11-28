# Implementation Phase 10 — Separate MongoDB Migration Identity

**Status:** Implemented on branch; GitHub Actions [run 46189894260](https://github.com/helloinnovators4/ulms/actions/runs/46189894260) passed install, docs:check, lint, typecheck, tests, and build on commit `f502e6cd53c49fe0e9b730c4f5fde07b96e88fd0`.  
**Requirement alignment:** Partial CL-008, CL-026, SUPP-DOC-100, and SUPP-DOC-117.  
**Prerequisite:** Explicit versioned migration runner and production MongoDB runtime foundation.

## 1. Problem

The migration CLI previously reused `MONGODB_URI`, the same connection setting used by the API runtime. This encouraged one credential to carry both routine application access and elevated schema-management permissions.

## 2. Change

- `MONGODB_URI` is reserved for the API runtime.
- `MONGODB_MIGRATION_URI` is required by `pnpm db:migrate`.
- The migration CLI never falls back to `MONGODB_URI`.
- `MONGODB_DATABASE` selects the target database for both identities, unless a safe database path is included in the respective URI.
- The environment template, runtime guide, and root README describe the split.
- Unit tests cover missing migration URI, supported MongoDB schemes, and rejection of unsupported schemes. GitHub Actions run 46189894260 passed the complete repository pipeline on the implementation commit.

## 3. Required production deployment controls

The two variables must contain genuinely different database principals in production. The runtime principal should have only the permissions required by deployed API paths, with insert-only access to tenant/platform audit collections and no update/remove privileges there. The migration principal is elevated and must be used only in controlled migration windows, not injected into API runtime workloads. Credentials must be independently stored, rotated, monitored, and revoked.

## 4. Limits

This phase separates configuration and execution paths only. It does not create MongoDB users or roles, define a verified role provisioning script, test effective privileges, prove replica-set/cluster behavior, or enforce deployment secret separation. No live MongoDB instance is available in this repository CI. CL-026 remains IN PROGRESS and CL-008 remains BLOCKED until those controls are provisioned and independently verified.
