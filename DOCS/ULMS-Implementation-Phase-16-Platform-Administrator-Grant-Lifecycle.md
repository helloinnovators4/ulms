# Implementation Phase 16 — Platform Administrator Grant Lifecycle

**Status:** Internal grant lifecycle foundation implemented; not route-enabled and not production-ready.
**Branch:** `implementation/platform-admin-grant-lifecycle-2026-11-29`
**Dependency:** Phase 15 / PR #17 platform approval issuance.
**Requirement alignment:** Partial CL-008, CL-010, CL-025 and CL-026.

## Delivered

- Adds migration `202611290005`, which extends existing strict grant, approval, and platform-audit validators without rewriting historical migrations.
- Migration reads and preserves the current validators, verifies strict/error validation mode, preflights all three collections and duplicate grant references before changing any collection validator, then applies all extensions and creates a unique partial grant-reference index.
- Adds the dedicated `platform.grant.manage` permission and four explicit high-impact operations: `platform.grant.issue`, `platform.grant.suspend`, `platform.grant.revoke`, and `platform.grant.renew`.
- Grant issuance is bounded to one year, uses a server-generated UUID grant reference, rejects self-grants, and requires a current grant-manager permission plus recent configured MFA and a separately approved request.
- The approval target for issuance is a SHA-256 binding of subject actor, permission, grant reference, and expiry. Renewal approval binds the grant reference and proposed expiry. Suspend/revoke approvals bind the unique grant reference.
- Suspend, revoke, and renewal require the same distinct approver workflow, requester MFA, active `platform.grant.manage` authority, and one-time approval consumption.
- The application cannot grant `platform.grant.manage` or `platform.action.approve`; those sensitive bootstrap permissions remain outside the application grant lifecycle and require a separately governed operational process.
- Grant references are unique. Expired grants are ineffective through the validity-window check but retain their ACTIVE record status; an administrator must explicitly revoke the expired grant through the separately approved and audited revocation flow before issuing a replacement. No implicit grant state mutation occurs without a corresponding audit event.
- Each successful grant insert/status transition/renewal and its `platform.admin_action` event are persisted in one MongoDB transaction. The event includes actor, subject actor, permission, grant reference, operation, outcome and a digest covering those fields. If audit insertion fails, the transaction aborts.
- Grant lifecycle persistence has no unaudited mutation method. MongoDB transaction support (replica set or sharded cluster) is required.
- Adds service, transactional persistence, migration, and strict-schema tests. No HTTP controller, route, UI, bootstrap identity, or default grant is enabled.

## Security invariants

- Tenant/institution membership roles are never consulted.
- Grant management requires an explicit `platform.grant.manage` grant.
- Approval requires a different actor with `platform.action.approve`, and both requester and approver require recent configured OIDC ACR/AMR MFA evidence.
- Self-grant and self-directed grant status/renewal changes are denied.
- Protected bootstrap permissions cannot be granted by this service.
- Approval identifiers are consumed once by the existing atomic approval state machine.
- Grant data and successful mutation evidence commit or roll back together.
- Duplicate active grants and duplicate grant references are rejected by database indexes.

## Explicit acceptance gaps

- No grant manager or approver is seeded. The operational bootstrap and rotation procedure for `platform.grant.manage` and `platform.action.approve` remains to be designed, approved, and tested outside this application path.
- Approval request/decision/rejection events themselves are not yet transactionally coupled to audit evidence. This phase only transactionally couples successful grant mutations with their success events.
- There are no routes, MAC/MAD controls, grant inventory/read APIs, delegated approver catalogue, break-glass path, or production administrative UX.
- Production IdP ACR/AMR semantics, MongoDB transaction support, migration execution, duplicate-reference preflight, and effective runtime/migration privileges must be validated in each target environment.
- HMAC/key custody, hash chaining, external WORM evidence, retention/legal hold, SIEM/alerting, and audit read/export authorization remain open.

CL-008, CL-010, CL-025 and CL-026 remain BLOCKED/IN PROGRESS as recorded in the execution register. DOC-095 remains OPEN. No production-readiness claim is made.
