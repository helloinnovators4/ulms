# Implementation Phase 42 — Bounded MAC Audit Export

**Status:** IMPLEMENTED — PR OPEN; ALL SIX CI GATES PASSED  
**Date:** 2026-11-30  
**Requirement alignment:** CL-025 (P0), CL-008 (P0), DOC-095 audit/evidence.  
**Dependency:** Phase 40 bounded integrity-verified audit read and Phase 41 request-correlation continuity.

## Objective

Provide an explicit MAC platform audit-export capability while preserving high-impact approval separation, bounded data exposure, integrity verification and immutable audit-of-audit evidence.

## Delivered

1. Adds MAC-only `GET /api/platform/mac/audit/events/export`.
2. Requires the dedicated `audit.export` permission, verified OIDC identity, recent configured MFA and the existing independently approved, one-time high-impact operation flow.
3. Requires the same strict ISO UTC date range (maximum 31 days), page size (maximum 100) and UUID cursor as the audit-read endpoint.
4. Reuses the integrity-verified platform audit query and removes integrity hashes from exported event records.
5. Records correlated SUCCESS or FAILURE with operation `audit.export`; audit persistence failure blocks disclosure.
6. Returns a JSON attachment with a fixed server-defined filename and no caller-controlled output path or format.

## Security and privacy boundaries

- No caller-controlled actor, target, request ID, permission or export format.
- No unbounded/full-database export; the export is a bounded page and supports cursor-based continuation.
- No integrity hash, token, request body or secret is exported.
- Existing one-time independent approval is consumed by the platform authorization guard before controller execution.
- No schema migration, automatic seed, production configuration or tenant-facing endpoint.
- This is a MAC security foundation increment and does not complete DOC-070 or any functional module.

## Verification

Service regression tests cover export SUCCESS, request correlation, integrity-hash exclusion and FAILURE audit outcome. PR [#98](https://github.com/helloinnovators4/ulms/pull/98) CI run [46363658736](https://github.com/helloinnovators4/ulms/actions/runs/46363658736) passed dependency installation, docs:check, lint, typecheck, tests and production build on the final PR head. Merge remains pending. Live IdP/MFA, MongoDB least-privilege, retention, external evidence and production acceptance remain open.

## Module accounting

The canonical functional/platform catalogue remains 32 specified, 0 complete, 4 foundation-only, 28 not started and 32 outstanding. Phase 42 does not change module completion counts.
