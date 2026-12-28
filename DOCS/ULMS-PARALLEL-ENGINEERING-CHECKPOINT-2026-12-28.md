# ULMS Parallel Engineering Checkpoint — 2026-12-28

## Purpose and evidence boundary

This checkpoint coordinates the 91-module ULMS programme across both connected repositories. It is a programme-control record, not a declaration that code has been implemented, tested, deployed or accepted. The repository trees, default branches, README files, catalogue headers and existing 2026-12-27 checkpoint were inspected through the connected GitHub accounts on 2026-12-28. The module count below is the latest dated catalogue snapshot inspected (2026-12-26), not a newly recomputed row-by-row status audit.

## Canonical programme accounting

- Scope: 91 unique atomic modules across 16 workstreams.
- Latest dated canonical catalogue snapshot inspected: 91 In progress, 0 Planned, 0 fully implemented and verified.
- Live/production acceptance: 0 verified in the 2026-12-27 checkpoint; no newer acceptance evidence was established in this checkpoint.
- The older 12 In progress / 79 Planned figure is superseded and must not be reported as current.
- In progress means partial or active delivery at varying maturity. It does not mean complete.
- Do not silently renumber, merge, delete or promote modules. Preserve IDs, dependencies, workstream labels, acceptance criteria and status semantics.
- Refresh the live-acceptance register and exact-head evidence before any status promotion.

## Repository operating model

Both repositories are accessible with write permission through their respective connected GitHub accounts. Both use `main` as the default branch. They are not byte-identical and must not be reconciled by wholesale tree copying:

- `developulms/ulms`: `apps/web`, `services/api`, `packages/`, `infra/`, lower-case `docs/`.
- `helloinnovators4/ulms`: `apps/web`, `apps/api`, `DOCS/` and additional companion-specific implementation and historical acceptance evidence.

Reconcile contracts, behavior, security boundaries, migrations, tests and acceptance evidence. Retain repository-specific implementation where architectures differ. Update the canonical source and its documented mirror together when changing catalogue or shared programme records.

## Sixteen concurrent workstreams

1. Application shell — authenticated lifecycle, navigation, responsive behavior, accessibility and deep links.
2. Authentication and identity — OIDC/session lifecycle, memberships, MFA, revocation and provisioning.
3. Master Admin Console — tenant governance, privileged configuration, secrets, environment management, integrations and deployment.
4. Master Admin Dashboard — evidence-backed platform/service health, tenant activity, capacity, finance metrics and alerts.
5. Admissions — applicant lifecycle, eligibility, review, offers and student handoff.
6. Academic administration — hierarchy, calendar, programmes, curriculum, courses, enrolment and timetable.
7. Gradebook and results — assessment, grading, moderation, publication, appeals, transcripts and progression.
8. Learning and assessment — course spaces, content, activities, assignments, feedback and interoperability.
9. Finance — fees, billing, payments, receipts, refunds, ledger and reconciliation.
10. Library — catalogue, holdings, digital resources, circulation, reservations, fines and licensing.
11. Student services — advising, support, cases and cross-domain workflows.
12. Staff and faculty — appointments, teaching assignments, workload and faculty services.
13. Communication — notices, audience authorization, templates, preferences, consent and durable delivery.
14. Reporting and analytics — authorized reporting, lineage, scheduled exports and privacy-safe aggregation.
15. PWA and offline — installability, approved local data, encryption, durable synchronization, conflicts and recovery.
16. Device SDK and integrations — device trust/revocation, SDK contracts, adapters, webhooks, APIs and observability.

A workstream may contain modules at different maturity levels. Report status at the atomic module level and preserve the distinction between foundations, partial workflows, verified modules and production acceptance.

## Parallel execution lanes

### Platform, tenancy and identity
- Enforce authenticated tenant context across HTTP, workers, event consumers, caches, search, files and exports.
- Complete OIDC session lifecycle, MFA enrollment/recovery, identity provisioning and least-privilege RBAC/ABAC.
- Give privileged workers scoped non-human identities and immutable audit attribution.
- Verify HTTP plus MongoDB replica-set cross-tenant negative tests.

### MongoDB, audit and reliability
- Use the official MongoDB driver and replica-set production assumptions.
- Verify tenant-scoped repositories, unique indexes, versioned migrations and transaction boundaries.
- Complete transactional outbox/inbox delivery, idempotency, bounded retries, dead-letter and replay controls.
- Test rollback, transient transaction retry, concurrency, failover and restore procedures.

### Academic, learning and records
- Integrate admissions-to-student handoff, curriculum/prerequisites, course offering, timetable, attendance and assessment.
- Complete moderation, appeals, result publication/revocation, progression, transcript and graduation lifecycle.
- Connect learning content, activities, assignments, feedback and discussions to authenticated tenant-safe persistence.

### Finance, library, people and student services
- Complete balanced immutable ledger, settlement, refund/reversal, provider callbacks and reconciliation.
- Complete staff/faculty lifecycle, effective-dated responsibilities and workload.
- Complete library holdings, circulation, reservations, fines and digital entitlements.
- Do not let previews or calculators create financial postings without authorized transactional persistence.

### MAC, MAD, integrations and operations
- Complete persistent versioned platform/tenant configuration and guarded MAC administration.
- Integrate vault-backed secret references, workload identity, rotation/revocation and controlled Vercel synchronization/drift handling.
- Implement provider-neutral deployment adapters and execution/rollback lifecycle without exposing privileged infrastructure controls to institutional users.
- Drive MAD from authoritative telemetry, tenant lifecycle and audited operational events.

### Communications, analytics, offline and developer ecosystem
- Complete audience authorization, consent/preferences and durable notification delivery.
- Add lineage, authorization, privacy-safe aggregation and secure export delivery to analytics.
- Complete device-bound offline partitions, encryption, idempotent replay, conflict UI and device revocation; PWA installability alone is not offline acceptance.
- Complete developer API contracts, SDK compatibility, extension registry and lifecycle governance.

### Frontend and documentation
- Connect workspaces to real authenticated APIs; distinguish loading, empty, unavailable, unauthorized and failed states.
- Remove false-success behavior and do not simulate academic, financial or administrative transactions.
- Preserve the approved modular, multi-card, multi-tab responsive web/PWA direction and system-wide Google Fonts requirement.
- Verify keyboard, screen reader, zoom/reflow, mobile and WCAG 2.2 AA behavior.
- Keep the Visual Architecture collection distinct from the 91 Modules Programme visuals while linking both.
- Synchronize module catalogues, frontend traceability, acceptance evidence and repository parity without erasing repository-specific truth.

## Delivery and merge controls

- Work in parallel only where shared contracts and dependencies permit.
- Before modifying an existing branch, inspect its exact head, diff, dependency stack, supersession, mergeability and exact-head workflows.
- Keep incomplete or stacked work in draft; do not merge dependent work before its base.
- Merge only independently reviewable changes whose required exact-head checks pass and whose dependencies are satisfied.
- Do not force-push, discard, close or overwrite unique work before reconciling its changes.
- A PR description, merged PR, screen, policy function, scaffold or green CI run is not proof of whole-module completion.
- After merge, verify mainline workflows and update both repositories' evidence records.

## Atomic module acceptance gate

A module may be marked complete only when its scope, domain model, API contract, persistence/migrations/indexes, tenant and authorization controls, audit/events, idempotency/concurrency/failure recovery, unit/contract/integration tests, replica-set tests where applicable, browser/device E2E, accessibility, telemetry, runbook and synchronized documentation pass. Exact-head CI must pass. Production acceptance additionally requires live authenticated deployment and operational evidence.

## Immediate execution order

1. Refresh exact mainline SHAs, catalogues, live-acceptance registers, open PRs, branch stacks and workflow conclusions in both repositories.
2. Reconcile duplicate, superseded and stacked branches before starting overlapping edits.
3. Continue shared security, tenant-context, MongoDB, audit/outbox and migration foundations in parallel with independent domain slices.
4. Connect partial domain services to authenticated APIs, persistence, audit/outbox and frontend journeys.
5. Close replica-set concurrency, rollback, retry and cross-tenant acceptance gaps.
6. Complete institutional journeys across admissions, academics, learning, records, finance, library, people, student services and communications.
7. Complete MAC/MAD, provider execution, offline/device and developer lifecycle integrations.
8. Reconcile each accepted increment into both repositories' catalogues, frontend traceability and live-acceptance evidence.

## Explicit non-claims

This checkpoint does not claim that all 91 modules are complete, that a live authenticated deployment exists, that external identity/provider accounts are configured, or that production MongoDB backup/restore and disaster recovery are accepted. External credentials, institutional policy decisions and live infrastructure acceptance remain dependent on their authorized owners and environments.

## References

- Development repository: https://github.com/developulms/ulms
- Companion repository: https://github.com/helloinnovators4/ulms
- Development canonical catalogue: https://github.com/developulms/ulms/blob/main/docs/modules/catalog.md
- Companion canonical catalogue: https://github.com/helloinnovators4/ulms/blob/main/DOCS/ULMS-91-Module-Catalog.md
- Companion previous checkpoint: https://github.com/helloinnovators4/ulms/blob/main/DOCS/ULMS-PARALLEL-ENGINEERING-CHECKPOINT-2026-12-27.md
- Development whole-project frontend acceptance issue: https://github.com/developulms/ulms/issues/641
