# Implementation Phase 20 — Platform Administrator Grant Inventory

**Status:** IMPLEMENTED FOUNDATION MERGED INTO MAIN — PR #24; migration `202611290008`; CI run [46232480649](https://github.com/helloinnovators4/ulms/actions/runs/46232480649) passed. Live environment acceptance remains pending.  
**Date:** 2026-11-29  
**Dependency:** Phase 19 bootstrap/rotation readiness, merged into the stacked Phase 17 feature branch  
**Scope:** Internal, read-only, audited grant inventory service. No controller, route, UI, bootstrap grant, or production operation is enabled.

## Delivered in this phase branch

1. Adds `PlatformAdminGrantInventoryService` as a separate read-only service; grant mutation remains in `PlatformAdminGrantService`.
2. Requires a verified platform administrator identity, recent configured MFA, and the existing `platform.grant.manage` permission before any grant query.
3. Adds the low-impact `platform.grant.read` operation mapped only to `platform.grant.manage`; it does not require a mutation approval, and it cannot issue, renew, suspend, or revoke grants.
4. Supports bounded filters by subject actor, permission, and effective status; supports a maximum page size of 100 and stable grant-reference cursor pagination.
5. Uses a server-owned projection containing only actor, permission, stored status, validity window, grantor, and grant reference. It never returns MongoDB internals or credentials.
6. Derives `EXPIRED` for an ACTIVE persisted grant whose expiry has passed without silently mutating stored grant state.
7. Records successful and denied inventory access as integrity-protected platform audit events. Audit persistence failure fails closed.
8. Adds persistence and service tests for query bounds, projection, stable pagination, MFA/authorization denial, expiry presentation, and audit failure.
9. Registers the service in the API dependency-injection module. No route is exposed.
10. Adds strict, additive platform-audit validator migration `202611290008` for `platform.grant.read`, preflighting existing audit records before `collMod`, and registers it in the migration runner.

## Security invariants

- Read access is not inferred from tenant membership, institution roles, email domain, or UI visibility.
- Only an active `platform.grant.manage` permission authorizes the inventory operation.
- Recent ACR/AMR MFA step-up is required on every inventory request.
- The service is read-only and has no collection update/delete path.
- Filters and cursors are validated server-side; page size is clamped by rejection, not silently expanded.
- The persistence query projects an explicit allowlist of metadata fields.
- Read access is audited; if audit evidence cannot be written, the request does not return grant data.
- No grant manager, approver, or recovery identity is seeded by this phase.
- No MAC/MAD route or client-side control is enabled by this phase.

## Automated acceptance requirements

- A caller without `platform.grant.manage` receives no inventory data and produces a denied-access audit event.
- Missing, stale, or insufficient MFA returns no inventory data and does not query the grants collection.
- Invalid page sizes, cursors, actor filters, permission filters, and statuses are rejected before database access.
- Query results use an explicit metadata projection and stable ascending grant-reference cursor pagination.
- Effective ACTIVE and EXPIRED status is computed using the request's single captured `now` value.
- Expired records remain persisted as ACTIVE until the separately governed revocation workflow changes them.
- A read event is emitted for successful and denied authorization; audit failure prevents disclosure.
- Existing grant issue/suspend/revoke/renew transactional audit behavior remains unchanged.
- Run docs:check, lint, typecheck, unit tests, build, and all PR checks after the final branch commit.

## Explicit non-deliverables

- No grant bootstrap, identity-provider selection, external authority, emergency access, or first-admin provisioning.
- No grant mutation, bulk export, raw grant collection exposure, or unrestricted search.
- No MAC/MAD controller, endpoint, page, navigation, or UI.
- No live MongoDB replica-set, database privilege, production IdP, or deployment acceptance is claimed.

## Exit criteria

The phase is accepted only after current-head CI passes, review and dependency-stack checks are complete, documentation and module counts are synchronized, and live environment acceptance is separately evidenced. This phase is an internal service foundation, not completion of DOC-070 MAC or any other functional module.
