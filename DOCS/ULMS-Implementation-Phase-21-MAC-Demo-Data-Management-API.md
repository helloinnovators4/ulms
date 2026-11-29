# Implementation Phase 21 — MAC Demo Data Management API

**Status:** IMPLEMENTED FOUNDATION MERGED INTO MAIN — PR [#26](https://github.com/helloinnovators4/ulms/pull/26), merge commit 93b8d6eb91faab8e7cb0d69df15d4bf3ad1b4f97; CI run [46233931980](https://github.com/helloinnovators4/ulms/actions/runs/46233931980) passed docs:check, lint, typecheck, tests and build.  
**Date:** 2026-11-29  
**Dependency:** Phase 17 isolated demo-data governance foundation, Phase 18 transactional approval audit, Phase 19 bootstrap readiness and Phase 20 grant inventory.  
**Functional module accounting:** 32 total; 0 complete; 3 foundation-only; 29 not started; 32 outstanding. DOC-070 MAC remains FOUNDATION ONLY.

## Delivered in this phase branch

1. Adds authenticated `/platform/mac/demo-data` API endpoints through the existing verified OIDC authentication guard.
2. Adds metadata-only dataset inventory for the MAC control plane.
3. Adds independently approved dataset creation, with exact fixture-manifest binding delegated to the existing service.
4. Adds separately approved enable/disable controls.
5. Adds separately approved hide/unhide controls.
6. Adds separately approved permanent removal.
7. Adds an independent approval-decision endpoint backed by `PlatformAdminApprovalService`; the existing service enforces distinct requester/approver identities, active approval permission, recent MFA, one-time decision transitions, and a trusted database lookup that restricts this route to demo-dataset operations before decision.
8. Keeps all authorization, recent MFA, non-production enforcement, approval binding, transactional audit and fixture validation in `PlatformDemoDataService`; the controller does not access MongoDB.
9. Creates datasets disabled and hidden by default, preserving the production fail-closed policy and isolated registry.
10. Adds controller tests for verified identity forwarding, exact-target approval requests, independent approval decisions, state-change/removal outcomes, rejected mutations and missing identity.
11. Audits denied demo inventory reads and fails closed if denial evidence cannot be persisted. Registers the controller in the API module. No tenant data write, fixture consumption into institutional records, or automatic production seeding is introduced.

## API surface

| Method | Path | Purpose |
|---|---|---|
| GET | `/platform/mac/demo-data` | List metadata-only demo dataset inventory |
| POST | `/platform/mac/demo-data/approvals` | Request an independent approval for a specific action and target |
| POST | `/platform/mac/demo-data/approvals/:approvalId/decision` | Approve or reject a pending action as a separately authorized approver |
| POST | `/platform/mac/demo-data/datasets` | Create a validated synthetic dataset, initially disabled and hidden |
| PATCH | `/platform/mac/demo-data/datasets/:datasetId/enabled` | Enable or disable a dataset |
| PATCH | `/platform/mac/demo-data/datasets/:datasetId/visibility` | Hide or unhide a dataset |
| DELETE | `/platform/mac/demo-data/datasets/:datasetId` | Permanently remove a dataset after separate approval |

Mutation requests must carry the approval identifier returned by the approval workflow. Approval remains operation- and target-bound and one-time. The API does not bypass the service authorization layer.

## Security and isolation invariants

- Every endpoint requires a verified bearer token through the existing OIDC guard.
- The service requires recent configured MFA and the `platform.demo_data.manage` platform grant for each operation.
- High-impact mutations require a distinct independent approval bound to the exact action and target. The MAC demo-data decision route refuses approval IDs belonging to tenant, identity, grant, audit, or other non-demo operations.
- Dataset IDs, fixture manifests, demo-only markers, attribute allowlists and payload bounds are validated by the service/persistence layer.
- New datasets start disabled and hidden.
- The demo registry is separate from institutional collections; no cross-write or fixture consumer is introduced.
- Demo-data operations remain disabled in production.
- Mutations and their integrity-protected audit events remain transactionally coupled.
- Audit or authorization failures do not produce a success response.
- The controller exposes no raw fixture records in the inventory response.

## Acceptance requirements

- OIDC rejects missing, malformed, expired and invalid bearer tokens before controller execution.
- Missing/stale MFA, missing grant, wrong target, missing/expired/reused approval and production environment all fail closed.
- Every mutation maps to its own approved operation and target; approval cannot be replayed for another operation or dataset.
- Inventory access is metadata-only; successful and denied reads are audited, and audit failure prevents disclosure.
- Dataset creation remains disabled/hidden by default.
- Removal is only possible through the distinct approved removal operation.
- API tests, existing service/persistence tests, docs:check, lint, typecheck, unit tests and build pass on the final PR head.
- Live MongoDB replica-set transaction behavior, IdP integration and production environment checks remain separately required.

## Explicit non-deliverables

- No MAC React UI, navigation, dashboard, or operator workflow screen.
- No MAD dashboard or telemetry pipeline.
- No fixture consumption into institutional student, course, enrolment or tenant collections.
- No production demo dataset seeding or production enablement.
- No bootstrap administrator or grant is provisioned.
- No live deployment or production acceptance is claimed.

## Exit criteria

Phase 21 is merged as an API foundation. DOC-070 remains FOUNDATION ONLY until the actual MAC application, navigation, complete platform workflows, integration and operational acceptance are delivered. DOC-070 remains FOUNDATION ONLY until the actual MAC application, navigation, complete platform workflows, integration and operational acceptance are delivered.
