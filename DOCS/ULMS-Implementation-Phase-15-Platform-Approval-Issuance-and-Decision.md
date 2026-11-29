# Implementation Phase 15 — Platform Approval Issuance and Decision State Machine

**Status:** Approval state-machine foundation implemented; not route-enabled and not production-ready.
**Branch:** `implementation/platform-admin-approval-lifecycle-2026-11-29`
**Dependency:** PR #16 / Phase 14 platform authorization.
**Requirement alignment:** Partial DOC-094 and DOC-095; supports CL-008 and CL-010.

## Delivered

- Additive migration `202611290004` extends the existing strict grant schema with the dedicated `platform.action.approve` permission and extends the approval schema with a `PENDING` state. Existing records are preflighted before either validator is changed.
- A request can be created only for a high-impact operation, a valid operation/target pairing, a requester with the mapped active platform grant, and a requester identity carrying recent configured ACR/AMR MFA evidence.
- Approval requests have server-generated UUIDs and a fixed ten-minute expiry. The persistence boundary rejects non-UUID IDs, invalid targets, invalid dates, and lifetimes above fifteen minutes.
- Approval/rejection requires a distinct actor with an active `platform.action.approve` grant and recent configured MFA. A single conditional MongoDB update transitions only an unexpired `PENDING` record whose requester differs from the approver and which has no prior approver.
- The existing authorization gate continues to consume only `APPROVED` records and atomically transitions them to `CONSUMED`; expired, rejected, mismatched, replayed, or self-approved records cannot authorize an operation.
- Added service, persistence, and migration tests. Migration registration is ordered after `202611290003`.

## Security boundaries retained

- No tenant or institution role is consulted.
- No approval can be created for a low-impact operation or an invalid target category.
- Request and decision services do not expose HTTP routes or UI controls.
- No grants are seeded and no default platform approver exists.
- The approval service is registered as an injectable provider only; this does not enable any platform endpoint.

## Explicit acceptance gaps

- At the close of Phase 15, there was no approver delegation catalogue, grant issuance/revocation API, grant lifecycle service, or break-glass process. Phase 16 subsequently added an internal dual-approved grant issue/suspend/revoke/renew service; operational bootstrap and the remaining governance controls are still open.
- Request/decision state changes are not yet coupled transactionally to platform audit evidence. Do not expose these methods through routes until an append-only approval-event contract and transaction/outbox strategy are implemented and tested.
- The dedicated `platform.action.approve` permission must be provisioned through a separately controlled administrative process; this phase does not create a bootstrap operator or self-service grant path.
- Production OIDC provider ACR/AMR semantics remain unvalidated.
- Route-specific target loaders, platform domain handlers, handler success/failure audit evidence, transactionally coupled domain mutations, and end-to-end route tests remain prerequisites.
- MongoDB live migration, replica-set atomicity, and effective privilege validation remain outstanding.

CL-010 and CL-008 remain BLOCKED; DOC-095 remains OPEN. No production-readiness claim is made.
