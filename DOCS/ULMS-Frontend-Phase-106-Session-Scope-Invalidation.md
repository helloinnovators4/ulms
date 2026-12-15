# Frontend Phase 106 — Synchronous Session-Scope Invalidation

**Status:** Implemented on review branch; exact-head CI and merge are pending.

## Objective

Prevent a pending student self-service results request from being committed to the UI after the authenticated OIDC account changes.

## Change

- Replace passive-effect scope synchronization with a layout-effect boundary so token changes invalidate the request sequence and clear prior account data during the commit phase, before the browser paints the new authenticated view.
- Preserve the existing tenant-change invalidation, server-side membership checks, strict response validation, and no-student-ID self-service API contract.
- Add a regression test that changes the access token while a request is unresolved, then resolves the old request and verifies that no old-account result or success notice is rendered.

## Security boundary

This is client-side stale-response suppression, not an authorization control. The API remains responsible for validating the bearer token, active tenant membership, verified student role, policy action, release state, and integrity evidence. No result is made visible solely because the client has a tenant identifier.

## Verification

Pending exact-head repository CI: documentation check, lint, typecheck, unit tests, production build, MongoDB replica-set integration, CodeQL, dependency audit and governance.

## Scope boundary

This increment improves one existing frontend race condition. It does not complete student identity proofing, enrollment lifecycle, academic appeals, transcripts, or the whole ULMS frontend.