# Implementation Phase 28 — Authorization Outcome Audit

**Status:** IMPLEMENTATION IN PROGRESS — CURRENT-HEAD CI/REVIEW PENDING  
**Date:** 2026-11-29  
**Dependency:** Phases 25–27 verified tenant context, trusted target resolution, tenant policy provider and fail-closed audit persistence.

## Objective

Stop conflating an explicit authorization denial with an inability to complete an authorization decision. Preserve the security default while making operational failures observable and accurately represented to callers and audit consumers.

## Delivered implementation

1. Adds AuthorizationService.evaluate, returning a typed decision with allowed and outcome SUCCESS, DENIED or FAILURE.
2. Invalid/cross-tenant input, explicit DENY policies and absence of a matching ALLOW remain DENIED.
3. Policy-provider exceptions and invalid provider results become FAILURE; they never grant access.
4. Retains isAllowed as a boolean compatibility adapter, returning false for both DENIED and FAILURE so existing internal callers remain fail-closed.
5. Updates AuthorizationGuard to persist authorization.allowed, authorization.denied or authorization.evaluation_failed with matching SUCCESS/DENIED/FAILURE outcome.
6. Returns HTTP 503 for authorization evaluation failures, rather than misreporting an infrastructure failure as HTTP 403. Explicit policy denials continue to return HTTP 403.
7. Audit persistence remains fail-closed: if the audit event cannot be durably appended, access is not granted and the guard returns service unavailable.
8. Adds tests for failure-vs-denial classification, boolean compatibility, guard audit outcome and 503 behavior.

## Security and operational boundaries

- FAILURE is never an allow outcome.
- Invalid tenant context and mismatched resource tenant remain DENIED before policy evaluation.
- No matching policy remains DENIED; no implicit ALLOW is introduced.
- The guard records the failure outcome before returning 503; audit failure itself remains fail-closed.
- No policy administration, privileged grants, or changes to MAC demo-data lifecycle controls are introduced.
- Live MongoDB/IdP acceptance and production readiness are not claimed.

## Verification

Full CI must pass dependency installation, docs:check, lint, typecheck, API/web tests and production build on the current PR head. Live environment acceptance remains separate.

## Explicit non-deliverables

General-purpose trusted resource loaders for all institutional domains, protected MAD workflows, handler-level audit coverage beyond the authorization guard, controlled policy provisioning, live MongoDB/IdP acceptance and production deployment remain outstanding. DOC-049, DOC-050 and DOC-070 remain FOUNDATION ONLY; no functional module is counted complete.
