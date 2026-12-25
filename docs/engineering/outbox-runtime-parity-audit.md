# Outbox runtime parity audit

**Audit date:** 2026-12-19  
**Scope:** Compare the transactional notification outbox writer in `helloinnovators4/ulms` with the privileged standalone outbox worker runtime in `developulms/ulms`.  
**Status:** Gap recorded; implementation parity is not yet established.

## Verified repository evidence

### Original repository: `helloinnovators4/ulms`

- `apps/api/src/communications/notifications-outbox-writer.ts` writes `communications.notification.*` events to the tenant-scoped `tenant_outbox_events` collection inside the caller's MongoDB transaction.
- The writer requires an established tenant request context and a supplied MongoDB session.
- It appends the notification audit event in the same transaction.
- `apps/api/src/app.module.ts` registers the notification writer and service.
- The 91-module catalogue records the transactional outbox writer and retry/lease/dead-letter dispatcher as in progress, while production transport and worker scheduling remain pending.

### Development repository: `developulms/ulms`

- `services/api/src/events/outbox-worker.service.ts` requires a verified system-worker credential, checks `outbox.dispatch`, `audit.write`, and `agent.execute`, and audits batch start, failure, and success.
- `services/api/src/events/outbox.dispatcher.ts` claims events under an owner lease, publishes through an injected transport, retries or dead-letters publish failures, and leaves failed acknowledgements to lease expiry for redelivery.
- `services/api/src/system-workers/outbox-worker.main.ts` validates the injected worker credential, separate agent and system-worker MongoDB URIs, issuer/audience/JWKS configuration, and bounded batch size before starting a standalone Nest application context.
- `services/api/src/system-workers/outbox-runtime.module.ts` creates a standalone dependency graph and deliberately avoids the HTTP application module and tenant request guards.

## Parity conclusion

The original repository's tenant-scoped transactional writer and the development repository's privileged dispatch runtime serve different security boundaries. Copying the development worker directly into the original application would be unsafe without adapting its database access, worker identity verification, audit implementation, event schema, transport contract, and dependency-injection graph.

The repositories are therefore **not yet functionally equivalent** for production outbox dispatch. The development worker's presence does not prove that the original writer's event schema is consumable by that worker.

## Required closure work

1. Define and document one versioned outbox event contract, including tenant identity, event ID, event type, schema version, aggregate identity, payload validation, timestamps, status, attempts, and availability/lease fields.
2. Implement a privileged worker runtime in the original repository using its own verified worker identity and least-privilege MongoDB credentials; do not reuse an end-user or tenant request identity.
3. Ensure worker access is tenant-safe while still allowing bounded cross-tenant dispatch. Every claimed event must retain its tenant identifier and be validated before publication.
4. Implement owner-token lease claiming, lease expiry/recovery, bounded retries, exponential backoff, dead-letter handling, and idempotent publication/consumer semantics.
5. Keep transport publication separate from acknowledgement. If acknowledgement fails after publication, allow lease-based redelivery and require idempotent consumers.
6. Audit worker start, success, failure, retry, dead-letter, and privileged actions. An audit failure must be surfaced rather than silently treated as success.
7. Add tests for invalid credentials, missing permissions, cross-tenant access, concurrent claims, lease expiry, retry limits, dead-letter transitions, transport failure, acknowledgement failure, audit failure, shutdown, and malformed events.
8. Add replica-set integration tests that exercise the real transaction and worker lifecycle, not only mocked repositories.
9. Wire a separately deployable worker process and document secret injection, URI roles, health/observability, scheduling, and rollback.
10. Update the 91-module catalogue and both repository workstream registers only after implementation, CI, security checks, and acceptance evidence exist.

## Verification boundary

This document records repository file evidence only. It does not claim that a production worker is deployed, that a live transport is configured, that all tenant-isolation scenarios pass, or that the complete ULMS ecosystem lifecycle is accepted. No module should be marked complete based on this audit alone.


## 2026-12-24 checkpoint update

The repository tree was re-inspected on 24 December. The original repository still has tenant-scoped outbox writers (including `apps/api/src/admissions/admissions-outbox-writer.ts` and `apps/api/src/communications/notifications-outbox-writer.ts`) and associated writer tests, but no standalone worker runtime, job queue runtime or outbox dispatcher source files matching the primary repository's `services/api/src/system-workers` and `services/api/src/events/outbox.dispatcher.ts` architecture.

The primary repository has a standalone worker entry point, a verified system-worker context, separate least-privilege MongoDB credentials, leased outbox claims, retry/dead-letter handling and audited dispatch. Its outbox migration uses `outbox_events`; the original repository's tenant-scoped writer uses `tenant_outbox_events`. Therefore the primary runtime cannot safely be pointed at the original writer's collection without a reviewed, versioned schema/transport adapter and tenant-boundary acceptance.

OPS-001 also has a new primary code-hardening PR: https://github.com/developulms/ulms/pull/1103. It rejects accessor-based and non-JSON job payload structures without invoking attacker-controlled getters and adds regression tests. This PR remains draft and its ULMS CI, CodeQL and API container image workflows were still running at the last exact-head inspection. It does not implement durable job persistence or complete OPS-001.

**Updated conclusion:** repository parity remains incomplete. The next safe step is to define a shared versioned outbox contract and implement a dedicated, least-privilege worker in the original repository, with explicit event-schema validation, tenant-aware authorization, leases, retry/dead-letter, idempotency, audit and replica-set tests. Do not copy the primary worker wholesale or mark OPS-001/INT-003 complete.


### Follow-up: primary payload hardening merged

Primary-repository PR #1103 has now been merged after all five exact-head workflows passed: ULMS CI, CodeQL, dependency review, repository governance and API container image. Merge commit: `59b565411bf7b24eacafed423b4810f16255a6c4`. The change rejects accessor-based and non-JSON job payload structures without invoking getters. This improves the primary worker's input boundary but does not close the original repository worker-runtime parity gap or complete OPS-001.


### Cross-repository student profile security checkpoint — 24 December

Primary repository PR #1104 introduces descriptor-based student profile command snapshots and trusted route identity enforcement. It remains draft/unmerged while five exact-head workflows are queued. This checkpoint records a primary-repository increment only; it is not evidence that the original repository has equivalent student-profile code or that cross-repository feature parity is complete. Compare the original repository's own people/profile architecture before porting changes.


### Primary repository late checkpoint — 24 December 2026

This checkpoint updates earlier pending statements for primary repository changes. It does not establish source-code parity or claim completion in this original repository.

- Primary mainline at inspection: `fb7b4f1b3e63c850c897beea7373feb2eccb49ea`; original mainline at inspection: `0ae7f45e1af677971f67b368e6599e047244dbdf`.
- Primary OPS-001 PR #1110 merged after five exact-head workflows passed, extending descriptor-safe snapshots to the complete job envelope, retry policy and nested payload. PR #1114 merged worker identity permission-array/proxy hardening. PR #1115 merged after all five exact-head workflows passed; it narrows agent execution privilege to agent-message processing, leaving generic webhook dispatch with only outbox-dispatch and audit-write permissions. None completes durable worker queue/runtime acceptance.
- Primary OFF-002 PR #1112 merged after four exact-head workflows passed. It hardens offline cache payloads, stored entries and trusted tenant/subject scope snapshots. It does not establish an equivalent implementation here.
- Primary PPL-001 PR #1104 merged after five exact-head workflows passed, but its source and route identity model must be compared with this repository's people/profile service before any port.
- The primary 91-module catalogue remains 91 In progress and 0 verified complete. PR #1118 is the current-mainline open/draft catalogue refresh at checkpoint; it records merged #1115.
- Earlier PR #1103 and #1104 checkpoint language in this file is historical and superseded by the merged states above.

**Parity remains incomplete.** The next safe step is a deliberate original-repository architecture assessment and versioned event contract, followed by an independently implemented tenant-authorized worker and replica-set acceptance tests. Never copy the primary worker or reuse its collection names without schema and authorization compatibility review.


### Cross-repository parity checkpoint — 24 December 2026

Primary repository has now merged the following additional, partial module increments: PPL-002 #1120, PPL-003 #1121, REC-005 #1122, LIB-003 #1123 and FIN-002 #1124. All five exact-head workflows passed for each. They add descriptor-safe detached input snapshots and hostile-proxy rejection to the named command/policy boundaries; they do not complete the respective modules or prove these changes exist here.

Primary mainline at this checkpoint: `14898a23c03a5242064845b6f1735b5f90d33b42`. Original mainline: `c7bc393b5ad642b0b47deb432ab734452f745a59`.

**Parity remains a separate engineering task.** Compare each original-repository domain contract, tenant context, persistence, audit/outbox, tests and frontend with the primary implementation before porting. Do not copy code blindly across different schemas or event collections. The primary 91-module register remains 91 In progress and 0 verified complete. PR #1126 is an open catalogue evidence refresh at this checkpoint.
