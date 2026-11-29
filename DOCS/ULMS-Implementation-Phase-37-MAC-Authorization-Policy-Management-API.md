# Implementation Phase 37 — MAC Authorization Policy Management API

**Status:** IMPLEMENTED FOUNDATION — MERGED INTO MAIN  
**Date:** 2026-11-29  
**Dependencies:** Phase 36 approved tenant policy provisioning service; platform grant and independent approval lifecycle; OIDC authentication; Phase 35 policy rule integrity.  
**Scope:** Expose the existing policy provisioning service through authenticated MAC-only endpoints. No tenant-facing policy mutation API.

## Objective

Make the Phase 36 controlled policy lifecycle operable by MAC administrators without duplicating or bypassing the platform grant, MFA, approval, exact-target and audit controls.

## Delivered implementation

1. Add MacAuthorizationPolicyController under /platform/mac/authorization-policies, protected by OIDC bearer authentication.
2. Add a policy-scoped approval decision method that verifies the approval record is specifically for platform.policy.update and platform_policy before delegating to the existing independent-approver workflow.
3. Expose three lifecycle operations: request a policy-change approval, approve/reject a policy-scoped request, and apply the exact approved policy payload.
4. Parse effective dates only from canonical UTC ISO timestamps and reject impossible or non-canonical dates before calling the service.
5. Derive administrator identity and MFA claims only from the verified OIDC request identity; do not accept actor identity, grant permissions, approver identity or tenant authority from the request body.
6. Reuse Phase 36 service validation, platform.policy.manage requester/apply grant, platform.action.approve independent approver grant, recent MFA, SHA-256 complete-target binding, one-time approval consumption and transactional policy/audit persistence.
7. Register the controller in the API application module and add route and policy-scope negative-path tests.

## Security boundaries

- These are MAC/platform control-plane endpoints, not tenant-user policy mutation endpoints.
- Request and apply operations require recent configured MFA and an active platform.policy.manage grant.
- Approval decisions require a distinct identity with recent MFA and platform.action.approve; approval scope must be the policy-update operation.
- Approval is short-lived, single-use and bound to the exact policy target; changed payloads require a new approval.
- The requester cannot approve their own request; the persistence layer enforces separation of duties.
- No bootstrap grant, automatic policy seeding or production demo-data seeding is introduced.
- MAC remains the only authority for synthetic demo-data create, enable/disable, hide/unhide and removal. Tenant fixture access remains read-only and policy-gated.

## Verification

Controller tests cover verified identity propagation, canonical UTC date parsing, malformed dates, approval decision scope and required approval references. Approval tests prove unrelated approval types cannot be decided through the policy endpoint. PR [#86](https://github.com/helloinnovators4/ulms/pull/86) merged as `c98b217cb384f3b92e5232fb9071e470e66f1640`; CI runs [46298673383](https://github.com/helloinnovators4/ulms/actions/runs/46298673383) and [46298679596](https://github.com/helloinnovators4/ulms/actions/runs/46298679596) passed dependency installation, docs:check, lint, typecheck, tests and production build.

## Module accounting

This is an enabling MAC API foundation, not a completed functional module. The canonical catalogue remains 32 specified, 0 complete, 4 foundation-only, 28 not started and 32 outstanding. MAC UI completion, broader platform administration, live MongoDB transaction/privilege verification, production IdP/MFA acceptance and operational acceptance remain open.
