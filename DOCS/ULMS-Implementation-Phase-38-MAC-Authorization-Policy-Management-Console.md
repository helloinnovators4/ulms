# Implementation Phase 38 — MAC Authorization Policy Management Console

**Status:** IMPLEMENTED FOUNDATION — MERGED INTO MAIN  
**Date:** 2026-11-30  
**Dependencies:** Phase 37 OIDC-authenticated MAC policy API; Phase 36 exact-payload-bound approval/provisioning service; Phase 35 policy-rule integrity.

## Objective

Provide an authenticated MAC workspace for the policy lifecycle already enforced by the platform services, without weakening authorization or creating tenant-facing policy mutation routes.

## Delivered

1. Add a dedicated Authorization Policies workspace to the existing MAC/tenant/MAD navigation.
2. Add a policy editor for tenant, policy identifier, effect, action, resource type, status and canonical UTC validity window.
3. Add an approval-request flow that submits the complete policy payload and displays the returned approval reference.
4. Add an independent decision flow that accepts the approval reference and lets a separately authenticated platform administrator approve or reject it.
5. Add an apply flow that resubmits the exact policy payload and approval reference; the API verifies the digest and consumes the approval once.
6. Reuse the existing in-memory OIDC access token; do not persist or expose credentials in the UI.
7. Add component tests for no-session behavior, approval request, exact-payload application, independent decision submission and bearer-token propagation.

## Security and operational boundaries

- UI is a control-plane convenience, not an authorization boundary. OIDC, recent MFA, platform grants, approval scope, separation of duties, expiry, exact-target digest and audit remain server-enforced.
- The requester and approver must sign in as distinct administrator identities. The approval reference can be copied to the second administrator; it is not an access token.
- The apply request must match the complete approved policy payload; changes require a new approval.
- No tenant-facing policy mutation API, grant bootstrap, automatic policy seed or production demo-data seed is introduced.
- Existing MAC-managed demo-data create, enable/disable, hide/unhide and remove controls remain unchanged; tenant fixture access remains read-only and policy-gated.

## Verification

The web component tests cover unauthenticated no-request behavior, verified bearer-token propagation, policy approval request payload, exact payload plus approval reference on apply, and independent decision submission. PR [#87](https://github.com/helloinnovators4/ulms/pull/87) merged as `7e16a218e729ad59da52f5b83f13ac1c0efb86e1`. CI runs [46357622836](https://github.com/helloinnovators4/ulms/actions/runs/46357622836) and [46357640034](https://github.com/helloinnovators4/ulms/actions/runs/46357640034) passed dependency installation, docs:check, lint, typecheck, tests and production build. Live IdP/MFA, MongoDB privileges and operational acceptance remain separate requirements.

## Module accounting

DOC-070 MAC remains FOUNDATION ONLY. The UI increment does not complete the MAC functional module or any other functional module. Canonical catalogue: 32 specified, 0 complete, 4 foundation-only, 28 not started, 32 outstanding.
