# Implementation Phase 28 — Authorization Evaluation Outcome Audit

**Status:** IMPLEMENTATION IN PROGRESS — PR VALIDATION PENDING  
**Date:** 2026-11-29  
**Dependency:** Phase 27 trusted tenant authorization target resolution and existing fail-closed audit foundations.

## Objective

Distinguish an ordinary authorization denial from an authorization infrastructure/evaluation failure. Preserve deny-by-default behavior and ensure protected routes produce accurate, durable tenant audit evidence without leaking policy/provider internals.

## Delivered implementation

1. Adds AuthorizationService.evaluate(), returning a bounded decision result with allowed and an outcome of SUCCESS, DENIED or FAILURE.
2. Invalid or cross-tenant decision input is classified as DENIED before policy-provider access.
3. A missing matching grant remains DENIED; a policy-provider exception or invalid provider result is classified as FAILURE.
4. Retains the existing isAllowed() boolean API as a compatibility wrapper so existing service consumers remain deny-by-default.
5. Updates AuthorizationGuard to persist authorization.allowed, authorization.denied or authorization.evaluation_failed with corresponding SUCCESS, DENIED or FAILURE outcomes.
6. A provider/evaluation failure is audited and returns HTTP 503 rather than being mislabeled as an ordinary policy denial (HTTP 403).
7. Audit persistence remains fail-closed: a request is never authorized when required decision evidence cannot be persisted.
8. Adds service and guard regression tests for provider failure classification, ordinary denials, invalid tenant context, malformed provider responses, boolean API compatibility and fail-closed audit behavior.

## Security and privacy boundaries

- No provider exception text, policy contents, credentials or internal stack details are written to tenant audit payloads.
- No authorization rule is converted into ALLOW when evaluation fails.
- Invalid input and cross-tenant contexts remain denials and do not consult the policy provider.
- A successful policy decision is not returned to the caller unless its audit event is durably persisted.
- This phase does not add policy administration, privileged grants or changes to MAC demo-data lifecycle controls.
- Live MongoDB/IdP acceptance and production readiness are not claimed.

## Verification

Full CI must pass dependency installation, docs:check, lint, typecheck, API/web tests and production build on the current PR head. Live environment acceptance remains separate.

## Explicit non-deliverables

General-purpose trusted resource loaders for all institutional domains, protected MAD workflows, handler-level audit coverage beyond the authorization guard, controlled policy provisioning, live MongoDB/IdP acceptance and production deployment remain outstanding. DOC-049, DOC-050 and DOC-070 remain FOUNDATION ONLY; no functional module is counted complete.
