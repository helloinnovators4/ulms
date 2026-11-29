# Implementation Phase 35 — Authorization Policy Rule Integrity

**Status:** IMPLEMENTED FOUNDATION — MERGED INTO MAIN  
**Date:** 2026-11-29  
**Dependency:** Phase 26 tenant-scoped policy provider, Phase 28 typed authorization outcomes, and Phase 34 trusted institutional resource targets.  
**Scope:** Fail-closed validation of every policy record returned by the tenant-scoped policy provider.

## Objective

Prevent malformed persisted policy rows from being silently ignored during evaluation. A malformed ALLOW or DENY rule must never be treated as if it were absent, particularly when another matching ALLOW rule exists.

## Delivered implementation

1. Validate every returned policy rule before matching any rule.
2. Enforce bounded non-empty rule identifiers, actions and resource types, and the supported ALLOW/DENY effect vocabulary.
3. Validate optional role lists for bounded size, non-empty bounded strings and duplicate entries.
4. Validate condition maps for bounded property counts, supported operators, finite numeric scalars, bounded one-of lists and boolean existence predicates.
5. If any returned rule violates the policy contract, return the typed FAILURE outcome; the guard retains its existing fail-closed HTTP 503 and durable failure-audit behavior.
6. Preserve deny-overrides, effective-window filtering in the database provider, tenant-scoped queries and the existing boolean compatibility API.

## Security boundary

- Invalid policy data is an evaluation failure, not an implicit non-match or an implicit grant.
- A malformed DENY cannot be hidden by a valid ALLOW in the same provider response.
- No policy-management or policy-provisioning route is added. Policy administration remains unavailable until its independent MAC authorization, approval and audit lifecycle is implemented.
- No tenant business routes or production demo-data seeding are introduced.
- MAC remains the sole authority for synthetic demo-data lifecycle operations; tenant fixture consumption remains read-only and explicitly policy-gated.

## Verification

Automated tests cover malformed scalar values, duplicate role identifiers, unsupported condition operators, empty one-of lists, oversized identifiers and mixed valid-ALLOW/malformed-DENY responses. PR [#82](https://github.com/helloinnovators4/ulms/pull/82) merged as `f77576c0211fdba96d0218de3c370920379cedf3`; CI run [46288069983](https://github.com/helloinnovators4/ulms/actions/runs/46288069983) passed dependency installation, docs:check, lint, typecheck, tests and production build.

## Module accounting

This is an enabling authorization foundation, not a completed functional module. The catalogue remains 32 specified, 0 complete, 4 foundation-only, 28 not started and 32 outstanding. Live MongoDB privilege verification, production IdP/MFA acceptance, policy provisioning and institutional workflow acceptance remain open.
