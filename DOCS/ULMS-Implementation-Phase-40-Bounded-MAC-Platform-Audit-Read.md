# Implementation Phase 40 — Bounded MAC Platform Audit Read Workspace

**Status:** MERGED INTO MAIN — CI VERIFIED  
**Date:** 2026-11-30  
**Requirement alignment:** CL-025 (P0), CL-008 (P0), DOC-070 MAC administration and DOC-095 audit/evidence.  
**Dependencies:** Existing platform audit schema, integrity digest, audit-read permission mapping, OIDC verification, platform-admin MFA guard and Phase 39 typed audit outcomes.

## Objective

Provide an authenticated, read-only MAC workspace for bounded retrieval of platform audit events, with integrity verification and fail-closed audit-of-audit behavior. This is a first bounded read slice; it does not claim complete CL-025 security-event coverage.

## Delivered

1. Add a MAC-only GET /api/platform/mac/audit/events endpoint protected by OIDC authentication, platform-admin authorization, the audit.read operation, the fixed platform-audit-events target and recent MFA.
2. Require an explicit ISO-8601 UTC range no longer than 31 days; page size defaults to 50 and is capped at 100; optional pagination cursor must be a UUID.
3. Query only the platform audit collection, sort by event identifier, and verify every returned event's integrity digest before returning any record.
4. Return a bounded event projection without exposing the integrity hash; no update, delete, export, raw token, raw request body or arbitrary metadata operation is introduced.
5. Record the read outcome as SUCCESS or FAILURE. If the event query, integrity check or audit persistence fails, the request fails closed and no event data is returned.
6. Add a MAC navigation entry and a read-only event-search UI with bounded date range and cursor pagination.
7. Add service tests for successful reads, validation bounds, readiness failure, query/integrity failure and audit persistence failure.

## Security and operational boundaries

- Authorization and recent MFA remain server-enforced; client navigation is not an access-control boundary.
- The API accepts only verified actor attribution from the OIDC request.
- The range and page size are bounded. The cursor is an event UUID; results are ordered by event ID, not chronological time.
- The existing platform audit schema and event integrity digest are reused; no schema migration, new permission, bootstrap grant, seed data, export route, retention policy or telemetry assumption is introduced.
- Platform audit read/export, support access, configuration changes and security-incident instrumentation are not fully covered. CL-025 remains IN PROGRESS.
- Live IdP/MFA acceptance, live MongoDB least-privilege verification, external immutable evidence, retention governance and production deployment remain outstanding.

## Verification

PR [#92](https://github.com/helloinnovators4/ulms/pull/92) merged to main as `c9becef8bc96c2416afe4eec0a55bb4c2ab9e055`. CI run [46360163382](https://github.com/helloinnovators4/ulms/actions/runs/46360163382) passed dependency installation, docs:check, lint, typecheck, tests and production build. An initial lint run found one unused destructuring binding; it was corrected and the final-head CI passed all six gates. Live IdP/MFA, MongoDB and production acceptance remain outstanding.

## Module accounting

This is an audit/security foundation increment, not a completed functional module. DOC-070 MAC and DOC-071 MAD remain FOUNDATION ONLY. Canonical catalogue remains 32 specified, 0 complete, 4 foundation-only, 28 not started, 32 outstanding.
