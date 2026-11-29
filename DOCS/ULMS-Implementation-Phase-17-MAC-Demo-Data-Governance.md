# Implementation Phase 17 — MAC Demo Data Governance

**Status:** Internal demo-data control-plane foundation implemented in Phase 17. Phase 21 subsequently added a limited authenticated demo-data API; no MAC application/UI is delivered and production acceptance remains open.  
**Dependency:** Phase 16 platform administrator grant lifecycle and independent approval workflow.  
**Migration:** `202611290006`.  
**Functional module impact:** DOC-070 MAC moves to FOUNDATION ONLY; it is not complete. Overall module delivery remains 0 complete, 3 foundation-only, 29 not started, 32 outstanding.

## Delivered

- Adds the isolated `platform_demo_datasets` collection. Demo fixtures are never written into institutional domain collections.
- Adds deterministic, fictional fixtures for an institution, student, course and enrolment. Every record is explicitly tagged `demoOnly: true`, uses synthetic identifiers, and reserves example email addresses under `example.invalid`.
- Adds a MAC-oriented internal service for dataset inventory, registration, availability toggle, visibility toggle and permanent removal.
- New datasets are created disabled and hidden. MAC must explicitly enable and unhide a dataset before test consumers may use it.
- Supports independent operations: `platform.demo_data.create`, `platform.demo_data.enable`, `platform.demo_data.disable`, `platform.demo_data.hide`, `platform.demo_data.unhide`, and `platform.demo_data.remove`.
- Dataset mutations require the dedicated `platform.demo_data.manage` permission, recent configured OIDC MFA, independent Phase 15 approval, and one-time approval consumption.
- Inventory reads require the same dedicated platform permission and recent MFA; inventory access is audited. Inventory returns metadata and record counts only, never fixture contents.
- Each successful create, toggle, hide/unhide or remove mutation is transactionally coupled to its success audit event. Audit failure aborts the mutation.
- Permanent removal is only possible when the dataset is already disabled and hidden; the deletion and audit event share one MongoDB transaction.
- The persistence layer independently enforces the demo-only marker, synthetic fixture ID prefix, bounded records, restricted attribute keys and reserved synthetic email domains.
- The demo-data service and persistence boundary fail closed when `NODE_ENV=production`. No automatic production seeding is possible.
- Migration extends existing strict grant, approval and platform-audit validators, creates a strict isolated dataset collection, and adds a unique dataset reference index.
- Adds unit, persistence and migration tests. The standard CI test suite exercises these tests.

## MAC control semantics

| MAC action | Result | Data retained? |
|---|---|---|
| Turn on | Marks the selected test/sandbox dataset enabled | Yes |
| Turn off | Disables availability without deleting data | Yes |
| Hide | Hides the dataset from ordinary test-consumer listings | Yes |
| Unhide | Makes the dataset visible to authorized test consumers | Yes |
| Remove | Permanently deletes the dataset, only after it is disabled and hidden | No |

Visibility and availability are independent. A hidden dataset may be disabled or enabled, but test consumers must enforce both `enabled=true` and `hidden=false` before exposing records. The management service itself does not provide a consumer endpoint.

## Security and isolation invariants

- Demo fixtures are stored only in `platform_demo_datasets`; they are not copied to tenant/student/course/enrolment production collections.
- Production runtime refuses demo dataset registration, state changes and removal.
- Dataset identifiers and fixture identifiers are server-validated and unique within the dataset.
- Every mutation requires a high-impact approval bound to the exact operation and dataset ID. Dataset creation approval is bound to a canonical SHA-256 digest of the full fixture manifest (name, description, environment, identifiers, entity types, display names and attributes), preventing fixture content substitution between approval and execution.
- The approval requester and approver remain distinct under the existing approval workflow.
- All successful mutations have transactionally coupled platform audit evidence; generic direct audit append is blocked for demo mutations.
- Inventory reads are permission-gated and audit-recorded.
- No real personal, authentication, payment, medical, government ID, phone or address data is accepted in fixture attributes.

## Explicit acceptance boundaries

- No MAC frontend, routes, controllers, navigation, or end-user controls are enabled. This phase provides the internal service foundation only.
- No demo-data consumer integration exists. Future consumers must filter strictly on enabled, visible, demo-only datasets and must never mix demo fixtures into real institutional records.
- No automatic seeding occurs at application startup. Test harnesses must explicitly create fixtures through the test-only fixture set and authorized service workflow.
- Production-like sandbox operation requires a separately isolated non-production database/environment and approved MAC grants. The service intentionally refuses `NODE_ENV=production`.
- The existing operational bootstrap for `platform.demo_data.manage` and `platform.action.approve` remains outstanding.
- The approval request/decision/rejection/consumption audit-coupling gap identified during Phase 17 has been addressed by Phase 18; see `ULMS-Implementation-Phase-18-Platform-Approval-Audit-Coupling.md`. Live MongoDB transaction acceptance remains outstanding.
- Live MongoDB transaction, migration and privilege validation remain outstanding.

**Module accounting:** DOC-070 is FOUNDATION ONLY, not COMPLETE. This implementation does not change the 32-module denominator and does not count as a completed module. CL-010 remains BLOCKED until the full privileged MAC application, trusted target loaders, route/UI authorization, audit handling and acceptance are delivered.
