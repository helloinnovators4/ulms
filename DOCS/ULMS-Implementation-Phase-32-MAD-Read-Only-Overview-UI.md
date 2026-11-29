# Implementation Phase 32 — MAD Read-Only Overview UI

**Status:** IMPLEMENTED UI FOUNDATION — MERGED INTO MAIN  
**Date:** 2026-11-29  
**Dependency:** Phase 31 protected MAD read-only overview API and the existing OIDC web session provider.  
**Merge evidence:** PR [#73](https://github.com/helloinnovators4/ulms/pull/73), merge commit `28a9f7de167e81b86de6982d4c0583e4d43f8b84`; CI run [46274552174](https://github.com/helloinnovators4/ulms/actions/runs/46274552174) passed dependency installation, docs:check, lint, typecheck, tests and build.

## Objective

Expose the Phase 31 aggregate MAD overview through the ULMS web workspace while preserving MAC/MAD separation and the API's authorization boundary.

## Delivered implementation

1. Adds a Master Admin Dashboard workspace to the authenticated application navigation.
2. Calls only `GET /api/platform/mad/overview`, using the in-memory access token supplied by the verified OIDC session provider.
3. Performs runtime validation of the aggregate response, including non-negative safe-integer counters and a valid generated-at timestamp; malformed payloads are rejected.
4. Displays active platform grants, pending approvals, active tenant memberships, MAC demo-data counts by lifecycle/environment, and platform-admin SUCCESS/DENIED/FAILURE totals.
5. Displays no actor identifiers, grant references, approval identifiers, fixture records, or raw institutional data.
6. Handles missing session, HTTP 401/403 authorization denial, HTTP 503 audit/database failure, malformed responses and retry through an explicit read-only refresh.
7. Adds component and application-navigation tests for unauthenticated behavior, aggregate rendering, authorization denial and GET-only refresh.

## MAC/MAD separation and demo-data governance

- MAC remains the only interface that requests and executes approved demo-data create, enable/disable, hide/unhide and permanent-removal operations.
- MAD is strictly read-only. It displays aggregate demo-data status counts and does not expose fixture contents or lifecycle controls.
- Demo datasets remain synthetic TEST/SANDBOX data; tenant consumption remains read-only and policy-gated.

## Security and operational boundaries

- The UI does not mint, persist or refresh credentials; it receives the current in-memory OIDC access token.
- The API remains authoritative for verified identity, platform-admin grant, recent MFA, `audit.read`, fixed target and audit persistence.
- A missing token or denied API response does not render cached metrics.
- Full MAD metrics/alerting pipeline, broader operational workflows, live MongoDB read-privilege verification, production IdP/MFA acceptance and production deployment remain open.

## Verification

PR #73 CI run [46274552174](https://github.com/helloinnovators4/ulms/actions/runs/46274552174) passed dependency installation, docs:check, lint, typecheck, API/web tests and production build.

## Module accounting

This is a UI foundation, not full module delivery. DOC-049, DOC-050, DOC-070 and DOC-071 remain FOUNDATION ONLY; the catalogue remains 32 specified, 0 complete, 4 foundation-only, 28 not started and 32 outstanding.
