# Implementation Phase 29 — Trusted Tenant Membership Target Loader

**Status:** IMPLEMENTED FOUNDATION — MERGED INTO MAIN  
**Date:** 2026-11-29  
**Dependency:** Phase 27 trusted authorization target loading and Phase 28 authorization outcome audit.  
**Merge evidence:** PR [#49](https://github.com/helloinnovators4/ulms/pull/49), merge commit `904230ba88a8f52844611959645cab81ee07c6f3`; CI run [46268428138](https://github.com/helloinnovators4/ulms/actions/runs/46268428138) passed dependency installation, docs:check, lint, typecheck, tests and build.

## Objective

Extend the trusted authorization target boundary from MAC demo datasets to the current tenant membership record, without allowing callers to choose another actor, tenant or membership or to supply authorization attributes.

## Delivered implementation

1. Adds `loadCurrentMembershipTarget()` to the trusted tenant authorization target loader.
2. Requires an already established verified `TenantRequestContext`.
3. Queries membership candidates using only the verified actor ID and tenant ID; callers cannot pass an actor or tenant selector.
4. Requires exactly one active candidate and exact agreement with the verified membership ID.
5. Revalidates persisted role IDs against the verified request roles, rejecting stale or mismatched membership state.
6. Enforces persisted `validFrom` and `validUntil` windows at evaluation time.
7. Constructs a `tenant_membership` authorization resource using only persisted membership fields and verified context.
8. Adds tests for unverified context, ambiguous memberships, identifier/role mismatch, and expired/not-yet-effective memberships.

## Security boundaries

- No client-supplied tenant ID, actor ID, membership ID or resource attributes are accepted by this loader.
- Missing, ambiguous, stale, expired or inconsistent membership state returns no target and must be treated as a denial.
- The loader is read-only and writes no membership or institutional data.
- The new target type is a foundation for future protected tenant workflows; this phase does not add membership administration routes or UI.
- MAC demo-data controls remain independently governed by MAC approvals and audit; tenant fixture consumption remains read-only.
- No protected MAD dashboard, generic loader for every academic entity, controlled policy administration, or production acceptance is claimed.

## Verification

PR #49 CI run [46268428138](https://github.com/helloinnovators4/ulms/actions/runs/46268428138) passed dependency installation, docs:check, lint, typecheck, API/web tests and production build. Live MongoDB membership-query behavior, production IdP acceptance and end-to-end institutional workflows remain separate acceptance gates.

## Module accounting

This enabling authorization foundation does not complete a functional module. DOC-049, DOC-050 and DOC-070 remain FOUNDATION ONLY; the catalogue remains 32 specified, 0 complete, 3 foundation-only, 29 not started and 32 outstanding.
