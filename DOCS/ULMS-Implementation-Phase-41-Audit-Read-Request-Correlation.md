# Implementation Phase 41 — Audit-Read Request Correlation

**Status:** MERGED INTO MAIN — CI VERIFIED  
**Date:** 2026-11-30  
**Requirement alignment:** CL-025 (P0), CL-008 (P0), DOC-095 audit/evidence.  
**Dependencies:** Phase 40 bounded MAC audit-read workspace, server-generated request correlation IDs, platform audit event schema and fail-closed audit persistence.

## Objective

Preserve end-to-end request traceability for MAC platform audit reads by carrying the server-generated request ID from the authenticated HTTP request into the audit-of-audit event for both successful and failed reads.

## Delivered on this branch

1. The MAC audit-read controller passes the request ID already assigned by the server; it does not accept a caller-supplied correlation ID.
2. The audit-read service includes that request ID in the SUCCESS evidence after a successful bounded query.
3. The audit-read service includes the same request ID in FAILURE evidence when readiness, query or integrity verification fails.
4. Existing OIDC identity verification, platform authorization, recent MFA, bounded date/page/cursor validation, integrity verification and fail-closed audit persistence remain unchanged.
5. A regression test verifies that successful audit-read evidence contains the exact server-generated request ID.

## Security and privacy boundaries

- Request correlation IDs are server-generated and are not accepted from query parameters or request bodies.
- The actor remains derived only from the verified OIDC identity.
- No audit event contents, integrity hashes, tokens or request bodies are exposed.
- No schema migration, permission, route, seed, export capability or production configuration is added.
- This is a security-evidence foundation increment and does not complete DOC-070 MAC or any functional module.

## Verification

Focused regression coverage is included in `platform-audit-read.service.spec.ts`. PR [#94](https://github.com/helloinnovators4/ulms/pull/94) merged to `main` as `ae91870a05bab9ca19837395cee780bdba23bc7f`; CI run [46362062331](https://github.com/helloinnovators4/ulms/actions/runs/46362062331) passed dependency installation, docs:check, lint, typecheck, tests and production build. Live IdP/MFA, MongoDB least-privilege and production acceptance remain outstanding.

## Module accounting

The canonical functional/platform catalogue remains 32 specified, 0 complete, 4 foundation-only, 28 not started and 32 outstanding. Phase 41 does not change module completion counts.
