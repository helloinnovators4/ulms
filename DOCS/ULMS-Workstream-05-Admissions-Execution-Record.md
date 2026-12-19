# ULMS Workstream 05 — Admissions execution record

**Scope:** Tenant-scoped intake configuration, applicant self-service, application review, eligibility, reasoned decisions, withdrawal and audited admissions-to-student handoff.

**Merge evidence:** PR [#275](https://github.com/helloinnovators4/ulms/pull/275) merged to `main` as `d84f7b91ae51d6e39fc56c3a375ad983e93f19e2`. Exact PR head `0d3c1a413f614fdae56e34ffefc948a58408526f` passed both push and pull-request CI runs, including docs check, lint, typecheck, 464 API tests, production build/PWA verification, three-member MongoDB replica-set transaction acceptance, CodeQL, dependency audit and canonical-register governance.

## Delivery staged in this increment

- Ported the Admissions workspace into the original repository's React application shell and activated the existing Admissions navigation destination.
- Connected the workspace to bearer-authenticated, credential-omitting, no-store API requests. The programme selector uses an adapter that maps the original repository's `program` registry records to the shared academic-programme response contract.
- Added tenant-scoped admissions API routes for programme discovery, intake creation/open/close, applicant submission and self-history, reviewer queues, review start, reasoned decisions, withdrawal and accepted-applicant provisioning.
- Adapted the source repository's admissions lifecycle to the original repository's request-scoped tenant context, restricted tenant collection wrapper, ABAC policy evaluator and transactional MongoDB API.
- Added strict schema validation and tenant-scoped unique/review/history indexes for admissions intakes and applications.
- Extended the original tenant resource registry through a guarded migration to support student records and bounded display-name/revision attributes without replacing its existing resource model.
- Added a tenant-scoped transactional outbox collection and writer. Admissions events are inserted in the same MongoDB transaction as lifecycle mutations and coupled to tenant audit evidence.
- Student provisioning requires one active tenant membership with the `student` role, verifies existing identity links, uses optimistic concurrency for membership/programme state, and creates the student resource and identity link in the same transaction.
- Added frontend contract/input tests and API validation/outbox-writer tests.

## Explicit non-completion boundaries

Workstream 05 remains **IN PROGRESS**. The following acceptance gates remain open:

1. Configure and verify the required tenant ABAC policies for each admissions action. The service fails closed when policy is absent or unavailable; this increment does not seed permissive grants.
2. Integrate and verify an outbox delivery worker and downstream event consumers; this increment persists durable transactional outbox events but does not claim delivery.
3. Add exact-head HTTP/MongoDB replica-set integration tests for tenant isolation, duplicate submission, lifecycle races, audit rollback and admissions-to-student provisioning.
4. Verify the complete browser journey for applicant, reviewer and registrar personas, including document evidence, accessibility and session/tenant-switch invalidation.
5. Verify the admissions-to-student identity/membership lifecycle in a live authenticated tenant deployment and synchronize the 91-module acceptance register.

The original repository uses an `apps/api` architecture and a `program` institutional-resource type; the development repository uses `services/api` and `academic_program`. The port deliberately adapts to the original schema rather than copying the source schema or overwriting its existing resource model.
