# ULMS Parallel Engineering Checkpoint — 2026-12-27

## Purpose and evidence boundary

This checkpoint records the live GitHub repository inspection performed on 2026-12-27 and establishes a coordinated parallel-delivery baseline. It supplements, and does not replace, the canonical 91-module catalogue, 16-workstream execution register, live-acceptance register, architecture records or repository-parity register.

All statements below are limited to repository metadata, default-branch trees, catalogues, acceptance registers and open pull-request metadata inspected through the connected GitHub accounts. A PR description is not independent test evidence. No production deployment or module acceptance is inferred.

## Canonical programme status

- 91 unique atomic modules.
- 91 In progress; 0 Planned.
- 0 fully implemented and verified.
- 0 modules live/production accepted.
- The older 12 In progress / 79 Planned snapshot is superseded.
- "In progress" includes policy, contract, UI, API, persistence and test foundations at different maturity levels. It is not a completion claim.
- The 16 workstreams coordinate parallel delivery; they do not replace the 91 atomic module inventory.

The current mainline catalogue mirror identifies the 91-module status as of 2026-12-26. The live acceptance register continues to mark every module Not verified.

## Repository state observed

| Measure | helloinnovators4/ulms (original repository) | helloinnovators4/ulms |
|---|---|---|
| Default branch | main | main |
| GitHub write permission | verified | verified |
| Recursive tree entries | 583 | 1,356 |
| Catalogue baseline | 91 In progress | synchronized 91 In progress |
| Live acceptance | 0 verified | 0 verified |

The repositories are not byte-identical and have distinct history and architecture. The development repository uses `apps/api`, `apps/web` and `DOCS/` and `docs/`; the original repository uses `apps/api` and retains `DOCS/` plus additional historical implementation and acceptance evidence. Reconcile by domain contract, behavior, security boundary, tests and acceptance evidence. Do not copy entire trees or overwrite repository-specific implementations.

## Current parallel delivery evidence

The following open companion-repository PRs were observed on 2026-12-27. They remain drafts unless separately changed; no completion claim is made:

- #1264 — OFF-002 IndexedDB transient-open and version-change recovery.
- #1263 — FIN-006 canonical UTC refund timestamps.
- #1262 — ACA-007 canonical UTC assessment due dates.
- #1261 — OPS-005 deployment-plan hostile-input hardening.
- #1260 — MAC/IAM-008 secret-reference policy input hardening.
- #1259 — PLT-001 tenant-selector header inspection hardening.
- #1258 — FIN-007 reconciliation policy acceptance coverage.
- #1257 — LIB-001 tenant catalog write-boundary hardening.
- #1256 — OPS-001 bounded tenant-aware job payload traversal.
- #1254 — FIN-006 refund request policy on current main.
- #1253 — LIB-005 deterministic fine assessment policy.
- #1252 — FIN-003 provider-neutral payment attempt policy.

Corresponding development-repository work observed includes #1264 (OFF-002), #1262 (ACA-007), #1261 (OPS-005), #1259 (PLT-001) and #1257 (LIB-001). Similar titles do not prove semantic parity. These PRs are independent, repository-specific increments. Similar titles do not prove semantic parity.

## Sixteen parallel workstreams

1. Application Shell — authenticated lifecycle, responsive navigation, accessibility and deep links.
2. Authentication and Identity — OIDC/session lifecycle, verified memberships, MFA, revocation and provisioning.
3. Master Admin Console (MAC) — tenant governance, privileged configuration, secrets, environment management, integrations and deployment.
4. Master Admin Dashboard (MAD) — authoritative platform/service health, tenant activity, capacity, finance metrics and alerts.
5. Admissions — intake, applicant self-service, eligibility, review, offers and student/identity handoff.
6. Academic Administration — organization hierarchy, calendar, programmes, curriculum, courses, enrolment and timetable.
7. Gradebook and Results — assessment, grade entry, moderation, publication, appeals, transcripts and progression.
8. Learning and Assessment — course spaces, content, activities, assignments, assessment, feedback and LTI.
9. Finance — fees, billing, payments, receipts, refunds, ledger and reconciliation.
10. Library — catalogue, holdings, digital resources, circulation, reservations, fines and licensing.
11. Student Services — advising, support, case management and cross-domain workflows.
12. Staff and Faculty — staff lifecycle, appointments, teaching assignments, workload and faculty services.
13. Communication — audience targeting, notices, templates, preferences, consent and durable delivery.
14. Reporting and Analytics — authorized reporting, scheduled exports, provenance, freshness and privacy-safe aggregation.
15. PWA and Offline Experience — installability, approved local data, encryption, durable synchronization, conflicts and recovery.
16. Device SDK and Integrations — device trust/revocation, SDK contracts, adapters, webhooks, APIs and observability.

A workstream may contain modules at different maturity levels. Do not assign a single completion status without reconciling its constituent module evidence.

## Parallel execution lanes and priority gates

### A. Platform, tenancy and identity
- Enforce authenticated tenant context through HTTP, async workers, event consumers, caches, search, files and exports.
- Complete OIDC session lifecycle, refresh/revocation, MFA enrollment/recovery, identity provisioning and least-privilege RBAC/ABAC.
- Bind privileged worker identity to explicit service permissions and immutable audit attribution.
- Add authenticated HTTP plus MongoDB replica-set cross-tenant negative tests.

### B. MongoDB, audit and reliability
- Keep MongoDB official native driver and replica-set production assumptions.
- Verify tenant-scoped repositories, unique indexes, versioned migrations and transaction boundaries.
- Complete transactional outbox/inbox delivery, idempotency, bounded retry, dead-letter and replay controls.
- Test rollback, transient transaction retry, concurrency, failover and restore procedures.

### C. Academic, learning and records
- Close admissions-to-student handoff, curriculum/prerequisites, course offering, timetable, attendance and assessment integration.
- Complete moderation, appeals, results publication/revocation, progression, transcript and graduation lifecycle.
- Connect learning content, activities, assignments, feedback, discussions and gradebook to authenticated APIs and tenant-safe persistence.

### D. Finance, library and people
- Complete balanced immutable ledger, settlement, refund/reversal, provider callbacks and reconciliation.
- Complete staff/faculty lifecycle, effective-dated responsibilities and workload.
- Complete library holdings, circulation, reservations, fines and digital entitlements.
- Ensure no policy preview or calculator creates a financial posting without authorized transactional persistence.

### E. MAC, MAD, integrations and operations
- Complete persistent versioned platform/tenant configuration and guarded MAC administration.
- Integrate vault-backed secret references, workload identity, rotation/revocation and controlled Vercel sync/drift handling.
- Implement provider-neutral deployment adapters and execution/rollback lifecycle without exposing privileged infrastructure controls to institutional users.
- Drive MAD from authoritative telemetry, tenant lifecycle and audited operational events.

### F. Communications, analytics, offline and developer ecosystem
- Complete audience authorization, consent/preferences, durable notification delivery and retry/dead-letter lifecycle.
- Add lineage, authorization, privacy-safe aggregation and secure export delivery to analytics.
- Complete device-bound offline partitions, encryption, idempotent replay, conflict UI and device revocation; PWA installability alone is not offline acceptance.
- Complete developer API contracts, SDK compatibility, extension registry and lifecycle governance.

### G. Frontend and documentation
- Connect every workspace to real authenticated APIs; remove false success states and distinguish unavailable, loading, empty and failed states.
- Preserve the approved modular, multi-card, multi-tab interface and responsive PWA direction.
- Verify keyboard, screen reader, zoom/reflow, mobile and WCAG 2.2 AA behavior.
- Keep the Visual Architecture collection separate from the 91 Modules Programme visuals while linking both.
- Synchronize module catalogues, frontend traceability, acceptance evidence and repository parity without erasing repository-specific truth.

## Pull-request and merge discipline

- Re-check exact head SHA, changed files, dependency stack, supersession, mergeability and all required exact-head workflows before any merge.
- Keep incomplete or stacked work in draft; do not merge a dependent branch before its base.
- Merge only when the change is independently reviewable, required checks pass, dependencies are satisfied and the result does not regress either repository.
- Do not close or discard an older branch until its unique changes are reconciled.
- Similar PR descriptions across repositories are not proof that code, tests, migrations or behavior match.

## Module acceptance gate

A module is complete only when scope, domain model, API contract, persistence/migrations/indexes, tenant and authorization controls, audit/events, idempotency/concurrency/failure recovery, unit/contract/integration tests, replica-set tests where applicable, browser/device E2E, accessibility, telemetry, runbook and synchronized documentation pass. Exact-head CI must pass. Production acceptance additionally requires live authenticated deployment and operational evidence.

## Next execution order

1. Continue current-main security and contract hardening without duplicating stacked branches.
2. Complete integration paths behind existing policies: persistence, authorization, transactions, audit/outbox, HTTP and UI.
3. Close replica-set concurrency, rollback, retry and cross-tenant acceptance gaps.
4. Complete end-to-end institutional journeys across admissions, academics, learning, records, finance, library, people and communications.
5. Complete MAC/MAD, provider execution, offline/device and developer lifecycle integrations.
6. Reconcile each accepted increment into both repository evidence registers; never promote a module from a policy-only increment.

## Checkpoint conclusion

The connected repositories are accessible and the 91-module programme is represented in both. Engineering is actively progressing in parallel, but 0/91 modules are verified complete and 0/91 are production accepted. This checkpoint is an evidence and coordination update, not a declaration of implementation completion.
