# Implementation Phase 36 — Controlled Tenant Authorization Policy Provisioning

**Status:** IMPLEMENTATION COMPLETE — PR VALIDATION PENDING  
**Date:** 2026-11-29  
**Dependencies:** Phases 14–18 platform administrator grants, MFA step-up, independent approval and transactional audit; Phase 26 tenant policy registry; Phase 28 typed authorization outcomes; Phase 35 persisted-rule integrity.  
**Scope:** MAC-only policy-provisioning service and authenticated MAC API endpoints. No tenant-facing policy mutation route is enabled.

## Objective

Provide a controlled, approval-gated path for MAC administrators to provision or replace tenant-scoped authorization policy records without bypassing platform authorization, two-person approval, tenant scoping, strict schema validation or audit evidence.

## Delivered implementation

1. Add an internal PlatformAuthorizationPolicyService for policy change approval requests and approved policy replacement.
2. Require a verified platform administrator identity, configured recent MFA and the existing platform.policy.manage grant for requests.
3. Require the independent platform.action.approve grant and recent MFA through the existing approval state machine; the requester cannot approve their own request.
4. Bind approval to a SHA-256 digest of the complete normalized policy target: tenant, policy, effect, action, resource type, roles, conditions, status and effective window.
5. Recompute the target at execution and consume only the exact one-time approval for platform.policy.update / platform_policy.
6. Validate policy identifiers, tenant, action, resource type, effect, status, effective dates, role lists and supported condition operators before persistence.
7. Persist tenant policy replacement and its integrity-protected platform audit event in one MongoDB transaction.
8. Preserve the existing strict tenant policy collection validator and unique (tenantId, id) index.
9. Expose OIDC-authenticated MAC-only endpoints to request a policy approval, decide only a policy-scoped approval through a distinct approver, and apply the exact approved policy payload. All endpoints delegate authorization, MFA, grant, scope and one-time consumption checks to the existing platform services.

## Security boundaries and limitations

- The MAC controller is exposed under `/platform/mac/authorization-policies`; it is OIDC-authenticated and is not a tenant-facing API. Each operation is additionally gated by verified identity, recent MFA, mapped platform grants, distinct approval and exact-target consumption.
- Policy administration remains MAC/platform-only; tenant users retain read-only policy evaluation.
- No grants, policies or approvals are seeded automatically. Existing out-of-band grant-manager and approver bootstrap controls remain required.
- An approval is single-use, short-lived and bound to the exact policy payload. Changing any target field requires a new approval.
- Policy replacement and its success audit commit together. Approval consumption is a separate existing audited transaction; a later persistence failure therefore fails closed and requires a fresh approval.
- Existing deny-by-default, DENY-overrides, tenant-scoped reads and malformed-rule FAILURE behavior remain unchanged.
- No production demo-data seeding or tenant business routes are introduced. MAC retains demo-data create/enable/disable/hide/unhide/remove authority.

## Verification

Unit tests cover policy approval requests, MFA enforcement, malformed policy rejection, exact-target authorization consumption, denied approval consumption and transactional policy/audit persistence. CI on the final PR head must pass dependency installation, docs:check, lint, typecheck, tests and production build before autonomous merge.

## Module accounting

This is an enabling MAC foundation, not a completed functional module. The canonical catalogue remains 32 specified, 0 complete, 4 foundation-only, 28 not started and 32 outstanding. Live MongoDB transaction/privilege verification, production IdP/MFA acceptance, policy-management UI, operational bootstrap and institutional workflow acceptance remain open.
