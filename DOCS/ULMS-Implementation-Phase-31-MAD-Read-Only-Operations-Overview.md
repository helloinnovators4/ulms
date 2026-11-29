# Implementation Phase 31 — MAD Read-Only Operations Overview

**Status:** IMPLEMENTED FOUNDATION — MERGED INTO MAIN  
**Date:** 2026-11-29  
**Dependency:** Phase 21–23 MAC demo-data lifecycle controls, Phase 28–30 explicit authorization outcomes and Phase 29 trusted tenant membership target loading.  
**Merge evidence:** PR [#71](https://github.com/helloinnovators4/ulms/pull/71), merge commit `ae3fc34f4591c9613212b1b50103d19d6c3a8d0f`; CI run [46271437105](https://github.com/helloinnovators4/ulms/actions/runs/46271437105) passed dependency installation, docs:check, lint, typecheck, tests and build.

## Objective

Deliver the first protected Master Admin Dashboard (MAD) operational overview without adding privileged mutation routes. The dashboard is a read-only aggregate view; MAC remains the controlled console for demo-data lifecycle operations.

## Delivered implementation

1. Adds `GET /platform/mad/overview`, protected by verified OIDC authentication and the platform-admin authorization guard.
2. Extends the platform-admin action decorator with an optional server-defined singleton target ID. When present, the guard ignores caller-supplied target metadata and audits only the static server-defined target.
3. Requires the `audit.read` platform permission and recent configured MFA step-up for the MAD overview route.
4. Adds a bounded MongoDB read model that counts active platform grants, pending approvals, active tenant memberships, demo datasets by enabled/disabled/hidden/visible and TEST/SANDBOX status, and platform-admin action outcomes.
5. Returns counts and an as-of timestamp only; it does not expose actor IDs, grant references, approval IDs, fixture records or other raw personal/institutional data.
6. Records successful and failed MAD data reads as integrity-protected platform audit events. Audit persistence failure returns HTTP 503; database/readiness failure is also audited as FAILURE and fails closed.
7. Adds API service/controller tests, guard tests proving caller-supplied targets cannot override static route metadata, and MongoDB query tests proving active records are evaluated against the requested time.

## MAC/MAD separation and demo-data governance

- MAC remains responsible for demo dataset creation, enable/disable, hide/unhide and permanent removal through its separate approval and audit lifecycle.
- MAD exposes only aggregate demo-data status counts; it cannot mutate, seed, reveal or remove demo fixture records.
- Demo datasets remain synthetic TEST/SANDBOX data and tenant fixture consumption remains read-only and policy-gated.
- The overview is read-only and does not create tenant, membership, grant, approval or demo-data records.

## Security and operational boundaries

- The route requires an OIDC subject, an active `audit.read` platform grant and recent MFA.
- The target `master-admin-dashboard` is fixed in server-side route metadata; request-supplied target IDs are ignored for this route.
- All counts are bounded aggregate queries; no unbounded document or event listing is exposed.
- Live MongoDB read-privilege verification, production IdP acceptance, complete MAD UI workflows and production deployment remain separate acceptance gates.

## Verification

PR #71 CI run [46271437105](https://github.com/helloinnovators4/ulms/actions/runs/46271437105) passed dependency installation, docs:check, lint, typecheck, API/web tests and production build.

## Module accounting

This enabling operational dashboard foundation does not complete a functional module. DOC-049, DOC-050, DOC-070 and DOC-071 remain FOUNDATION ONLY; the catalogue remains 32 specified, 0 complete, 4 foundation-only, 28 not started and 32 outstanding.
