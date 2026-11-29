# Implementation Phase 28 — Authorization Evaluation Outcome Audit

**Status:** IMPLEMENTED FOUNDATION — MERGED INTO MAIN  
**Date:** 2026-11-29  
**Dependency:** Phase 27 trusted tenant authorization target resolution and the existing fail-closed tenant audit foundations.
**Merge evidence:** PR [#44](https://github.com/helloinnovators4/ulms/pull/44), merge commit `ad0889dda65baf8e398e40d5c76b735f856728bd`; CI run [46267752151](https://github.com/helloinnovators4/ulms/actions/runs/46267752151) passed dependency installation, docs:check, lint, typecheck, tests and build.  
**Merge evidence:** PR [#44](https://github.com/helloinnovators4/ulms/pull/44), merge commit `ad0889dda65baf8e398e40d5c76b735f856728bd`; CI run [46267752151](https://github.com/helloinnovators4/ulms/actions/runs/46267752151) passed dependency installation, docs:check, lint, typecheck, tests and build.

## Objective

Distinguish an ordinary authorization denial from an authorization infrastructure/evaluation failure. Preserve deny-by-default behavior and ensure protected routes produce accurate, durable tenant audit evidence without leaking policy/provider internals.

## Delivered implementation

1. Adds `AuthorizationService.evaluate()`, returning a bounded decision result with `allowed` and an outcome of `SUCCESS`, `DENIED` or `FAILURE`.
2. Invalid or cross-tenant decision input is classified as `DENIED` before policy-provider access.
3. A missing matching grant remains `DENIED`; a policy-provider exception or invalid provider result is classified as `FAILURE`.
4. Retains the existing `isAllowed()` boolean API as a compatibility wrapper so existing service consumers remain deny-by-default without requiring immediate migration.
5. Updates `AuthorizationGuard` to persist `authorization.allowed`, `authorization.denied` or `authorization.evaluation_failed` with the corresponding `SUCCESS`, `DENIED` or `FAILURE` outcome.
6. A provider/evaluation failure is audited and returns HTTP 503 rather than being mislabeled as an ordinary policy denial (HTTP 403).
7. Audit persistence remains fail-closed: a request is never authorized when the required decision evidence cannot be persisted.
8. Adds focused service and guard tests for provider failure classification, malformed provider responses, ordinary denials, invalid tenant context, boolean API compatibility and fail-closed audit behavior.

## Security and privacy boundaries

- No provider exception text, policy contents, credentials or internal stack details are written to tenant audit payloads.
- No authorization rule is converted into an ALLOW when evaluation fails.
- Invalid input and cross-tenant contexts remain denials and do not consult the policy provider.
- A successful policy decision is not returned to the route until its audit evidence is persisted.
- This phase does not add policy administration/provisioning, generic institutional resource loaders, protected MAD workflows or production acceptance.

## Acceptance and verification

- PR #44 CI run [46267752151](https://github.com/helloinnovators4/ulms/actions/runs/46267752151) passed dependency installation, docs:check, lint, typecheck, API/web tests and production build.
- Live MongoDB audit privilege verification, production IdP acceptance, policy provisioning and operational/production acceptance remain separate gates.

## Module accounting

This enabling security phase does not complete a functional module. DOC-049, DOC-050 and DOC-070 remain FOUNDATION ONLY; the canonical catalogue remains 32 specified, 0 complete, 3 foundation-only, 29 not started and 32 outstanding.
