# Implementation Phase 27 — Trusted Tenant Authorization Target Loader

**Status:** IMPLEMENTED FOUNDATION — MERGED INTO MAIN  
**Date:** 2026-11-29  
**Dependency:** Phase 25 tenant fixture consumer and Phase 26 read-only tenant-scoped policy provider.  
**Merge evidence:** PR [#38](https://github.com/helloinnovators4/ulms/pull/38), merge commit `b5b464a9c1f04c3eb91dbc28e4459340914a3098`; CI run [46266971663](https://github.com/helloinnovators4/ulms/actions/runs/46266971663) passed dependency installation, docs:check, lint, typecheck, tests and build.

## Objective

Ensure authorization attributes are resolved from verified request context and persisted resource state rather than being assembled from caller-controlled tenant IDs or resource attributes.

## Delivered implementation

1. Adds `TenantAuthorizationTargetLoader` as the trusted boundary for tenant demo-fixture authorization targets.
2. Accepts only a dataset identifier. It does not accept a tenant ID, actor ID, role list or resource attributes from the caller.
3. Requires an established verified `TenantRequestContext` before querying storage.
4. Resolves the dataset through the existing database read boundary, which returns only enabled, visible TEST/SANDBOX datasets and validates synthetic fixture records.
5. Derives the authorization resource tenant from the verified request context and the resource ID/environment from persisted dataset state.
6. Integrates the loader into `TenantDemoFixtureService`; authorization uses the resolved trusted resource and still requires a tenant-scoped policy decision before fixture contents are returned.
7. Keeps fixture consumption read-only. No institutional collection is written and production consumption remains denied.
8. Adds focused loader tests for missing context, malformed identifiers, absent/disabled/hidden datasets and trusted attribute derivation.

## Phase 26 policy-provider hardening

This phase also tightens the Phase 26 persistence boundary:

- Existing policy collections are accepted only when their validator exactly matches the expected strict policy schema; a merely strict but weaker validator is rejected.
- Policy conditions are schema-bounded to the supported equals/oneOf/exists operators and scalar values; role lists are unique and bounded.
- The bounded policy lookup sorts DENY before ALLOW before applying its 100-record limit, so a large set of ALLOW rows cannot crowd an applicable DENY rule out of the result window.
- Regression tests cover exact-validator migration idempotency and deny-priority ordering.

## Security boundaries

- Missing verified context, invalid identifiers, unavailable datasets and policy denial fail closed.
- The loader never trusts request-supplied authorization attributes.
- Dataset state is checked at read time; the MAC lifecycle remains independently approved and audited.
- Tenant policy remains read-only in this phase. No policy administration API or UI is added.
- Audit persistence remains fail-closed; fixture records are not returned when audit evidence cannot be recorded.

## Verification

PR #38 passed dependency installation, docs:check, lint, typecheck, API/web tests and production build (CI run [46266971663](https://github.com/helloinnovators4/ulms/actions/runs/46266971663)). Live MongoDB migration, production IdP, external policy provisioning and production acceptance remain separate gates.

## Explicit non-deliverables

This phase does not deliver a general-purpose loader for every institutional domain, protected MAD workflows, complete platform administration routes, policy administration, tenant fixture materialization, live MongoDB/IdP acceptance or production deployment. DOC-049, DOC-050 and DOC-070 remain FOUNDATION ONLY; no functional module is counted complete.
