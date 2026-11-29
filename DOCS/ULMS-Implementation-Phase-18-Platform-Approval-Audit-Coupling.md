# Implementation Phase 18 — Platform Approval Audit Coupling

**Status:** Internal approval lifecycle audit foundation implemented; CI run [46228562617](https://github.com/helloinnovators4/ulms/actions/runs/46228562617) passed docs:check, lint, typecheck, tests and build. Phase 21 later adds a demo-data-scoped approval decision API only; no general platform-admin UI or full administrative routes are delivered. Production acceptance remains open.  
**Dependency:** Phase 15 approval state machine, Phase 16 grant lifecycle and Phase 17 MAC demo-data governance.  
**Migration:** `202611290007`.  
**Module accounting:** 32 functional modules total; 0 complete; 3 foundation-only; 29 not started; 32 outstanding. DOC-070 MAC remains FOUNDATION ONLY.

## Delivered

- Approval request creation and its `platform.approval.request` success event are inserted in one MongoDB transaction.
- Independent approval decisions emit `platform.approval.approve`; rejections emit `platform.approval.reject`. The conditional PENDING/unexpired/distinct-actor state transition and corresponding success event commit in one transaction.
- One-time approval consumption emits `platform.approval.consume` in the same transaction as the APPROVED-to-CONSUMED state transition.
- If a conditional state transition changes no record, no success event is inserted.
- If audit insertion fails, the transaction aborts; the approval request/decision/consumption state change does not commit.
- Each event uses a server-generated event UUID/time and an integrity digest. Actor attribution comes from the already verified step-up identity. The event target is the server-generated approval UUID; approval request/decision details remain in the correlated approval record.
- The MongoDB persistence boundary independently validates event operation, outcome, actor, approval reference, target category, timestamp equality and integrity hash.
- Generic non-transactional platform audit append does not accept approval lifecycle events. They can only be written through the transaction-bound persistence methods.
- The approval service continues to require requester grant + recent MFA; the decision service requires the dedicated `platform.action.approve` grant, recent MFA and a distinct approver. Approval operation, target, expiry and one-time-use checks remain enforced.
- The authorization service records consumption evidence before the protected action handler proceeds. If the protected handler later fails, the approval remains consumed and that failure must be recorded by the future action-handler audit integration; this phase does not claim action-handler outcome coupling.
- Migration `202611290007` extends the existing strict platform audit operation enum additively, preflighting all existing audit records before any validator DDL.
- Unit, transaction-bound persistence, migration and schema-runner tests cover event integrity, request/decision/rejection/consumption coupling, no-op decisions, failure propagation and migration preflight.

## Event model

| Lifecycle transition | Event | Actor recorded | Transaction contents |
|---|---|---|---|
| PENDING request created | `platform.approval.request` | Verified requester | Approval insert + audit insert |
| PENDING → APPROVED | `platform.approval.approve` | Verified independent approver | Conditional state update + audit insert |
| PENDING → REJECTED | `platform.approval.reject` | Verified independent approver | Conditional state update + audit insert |
| APPROVED → CONSUMED | `platform.approval.consume` | Verified requester | Conditional state update + audit insert |

All events target the generated approval UUID in the platform audit stream. The event is a success record only; failed/no-op attempts do not receive a false success event.

## Security invariants

- Approval IDs must be UUIDs and are generated server-side for requests.
- The requester cannot approve or reject their own request.
- Approval decisions require active `platform.action.approve` grant and recent configured OIDC ACR/AMR MFA.
- Approval requests require the operation-specific active platform grant and recent MFA.
- Approval lifetime remains bounded to ten minutes by the service (persistence allows no more than fifteen minutes).
- State transitions are conditional and one-time; audit and state share the same MongoDB session/transaction.
- The persistence boundary refuses approval lifecycle events submitted through the generic audit append method.
- Transaction availability is mandatory; standalone MongoDB deployments cannot support these operations and fail closed.

## Acceptance boundaries

- No approval controller, API route, MAC/MAD UI or privileged platform route is enabled.
- No live MongoDB replica-set transaction test or production migration has been run.
- The operational bootstrap/rotation of `platform.action.approve` and `platform.grant.manage` remains outstanding.
- Trusted target loaders, approver governance/delegation, break-glass, grant inventory/read APIs and action-handler outcome auditing remain outstanding.
- A consumed approval is not rolled back if the later protected operation fails; a future handler/outbox phase must record operation failure separately. This is deliberate one-time approval behavior.
- External WORM evidence, HMAC/key custody, hash chaining, retention/legal hold, SIEM/alerting, audit read/export authorization and effective production MongoDB privilege verification remain open.
- CL-008 and CL-010 remain BLOCKED; CL-025 and CL-026 remain IN PROGRESS; DOC-095 remains OPEN.

**No functional module is marked complete by this phase.** Phase implementation and CI evidence do not equal merge, deployment or production acceptance.
