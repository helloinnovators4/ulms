# Implementation Phase 25 — MAC Navigation and Tenant Demo-Fixture Consumer

**Status:** IMPLEMENTED FOUNDATION — MERGED INTO MAIN  
**Date:** 2026-11-29  
**Dependency:** Phase 21 MAC demo-data API, Phase 22 standard synthetic fixture template, Phase 23 console shell, Phase 24 OIDC browser session, and the verified tenant-membership/request-context foundation.
**Merge evidence:** PR [#35](https://github.com/helloinnovators4/ulms/pull/35), merge commit `d00b87f35a15b4a47465ecc3bbb58127c6cd39b1`; CI run [46249691462](https://github.com/helloinnovators4/ulms/actions/runs/46249691462) passed dependency installation, docs:check, lint, typecheck, tests and build.

## Objective

Connect the existing MAC demo-data governance foundation to a navigable application workspace and provide a tenant-scoped, read-only consumer for MAC-approved synthetic datasets. MAC remains the authority for dataset lifecycle; a tenant cannot activate, hide, unhide, edit or remove a dataset.

## Delivered in this phase

1. Adds application navigation between the Master Admin Console and a tenant test-fixture workspace.
2. Adds a tenant fixture consumer UI that sends the OIDC bearer token, a requested tenant identifier and a selected MAC dataset identifier to the API.
3. Adds an authenticated API route at `GET /api/tenant/demo-fixtures/:datasetId`, protected by OIDC verification and verified active tenant membership.
4. Adds a database read boundary that returns records only when the dataset is explicitly enabled, visible, and in TEST or SANDBOX; rejects malformed, non-demo-only, oversized or potentially sensitive fixture records.
5. Adds tenant-context policy evaluation for `demo_data.consume`; the default policy source remains deny-by-default until an authorized institutional policy provider explicitly grants the action.
6. Adds integrity-protected tenant audit evidence for successful, denied and failed fixture-consumption attempts; audit persistence failure blocks the response.
7. Keeps consumption read-only. Fixture records remain in the separate platform demo-data registry; no writes, copies or seed operations are made against institutional tenant collections.
8. Adds API and web tests for navigation, verified tenant headers, policy denial, hidden/disabled dataset denial, record validation and audit failure.

## Security and data-isolation boundaries

- The browser-supplied tenant ID is only a selector. The API clears untrusted request tenant fields and independently verifies exactly one active membership before establishing request-scoped tenant context.
- The API never trusts the tenant ID without the OIDC identity and active membership check.
- MAC enable/disable and hide/unhide states gate availability; a dataset must be enabled and visible to be consumable.
- A tenant policy decision for `demo_data.consume` is required. The existing default policy source returns no grants, so the consumer fails closed until approved policy integration exists.
- Only records explicitly marked `demoOnly: true` and passing the bounded allowlist validation are returned.
- TEST/SANDBOX records are never inserted into production institutional records; consumption is a read-only fixture manifest response.
- No automatic demo seeding, cross-tenant data sharing, production data mutation, or production deployment is claimed.

## Acceptance and verification

- API and web unit tests are added; CI run [46249691462](https://github.com/helloinnovators4/ulms/actions/runs/46249691462) passed docs:check, lint, typecheck, tests and build.
- Missing OIDC token, missing/ambiguous/suspended tenant membership, invalid tenant identifier, disabled/hidden dataset, production environment, policy denial and audit persistence failure must not disclose fixture records.
- MAC lifecycle remains independently approved and audited.
- The tenant consumer must not write to institutional tenant collections.
- Phase 26 PR #36 adds the read-only tenant-scoped MongoDB policy provider. Live MongoDB migration, controlled policy provisioning, identity-provider and operational acceptance remain separate requirements.

## Explicit non-deliverables

Full MAC platform-administration route coverage, tenant fixture materialization into domain-specific test databases, policy administration/provisioning, MAD dashboard, live MongoDB/IdP acceptance, upstream SSO logout, refresh-token rotation and production deployment remain outstanding. DOC-049, DOC-050 and DOC-070 remain FOUNDATION ONLY; this phase does not complete any functional module.
