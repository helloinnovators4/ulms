# Phase 74 — Grade Assessment Submission and Score Serialization

**Status:** IMPLEMENTED IN REPOSITORY; production/replica-set concurrency acceptance remains OPEN.
**Implementation:** PR [#199](https://github.com/helloinnovators4/ulms/pull/199), merge commit `d148298b76300150da7528b14e39aff31985e091`.
**Related hardening:** PR [#198](https://github.com/helloinnovators4/ulms/pull/198) establishes the canonical persisted assessment-state contract.
**Module mapping:** DOC-056 Assessment and Examination Management; DOC-057 Grading, Results, and Transcripts.
**Module accounting:** unchanged — 32 specified, 0 complete, 7 foundation-only, 25 not started.

Phase 74 is an independent gradebook-integrity hardening increment. It does not implement, unblock, supersede or imply completion of Phase 73 institutional identity proofing, which remains DECISION REQUIRED.

## 1. Risk addressed

Before this increment, score entry checked that an assessment was OPEN, then wrote the score separately. Submission separately read the roster and score entries before changing the assessment to SUBMITTED. Those independent operations could interleave: a score write could pass its OPEN check, submission could validate the current score set and commit SUBMITTED, and the earlier score request could then write a late score after submission.

## 2. Transactional write protocol

### Draft score write

1. Authenticate and authorize the actor for the course offering and score-write action.
2. Resolve the enrollment inside the verified tenant and confirm it belongs to the authorized course offering.
3. Start a MongoDB transaction and read the assessment with the required tenant, offering, assessment and OPEN predicates.
4. Validate the score against the assessment maximum and validate the persisted update timestamp.
5. Conditionally update the parent assessment document while retaining status OPEN. This shared write is the serialization point with submission.
6. Upsert the tenant-scoped score entry in the same transaction, relying on the existing unique tenant/assessment/enrollment index.
7. Commit, then append the existing audit event.

### Assessment submission

1. Authenticate and authorize the actor for assessment submission.
2. Start a MongoDB transaction and conditionally transition the assessment from OPEN to SUBMITTED.
3. Read the active roster and bounded score-entry set; require a non-empty supported roster and exactly one draft score for every active enrollment, with no foreign roster entry.
4. If validation fails, throw inside the transaction so the status transition aborts. If validation passes, commit.
5. Append the existing submission audit event after commit.

## 3. Concurrency guarantee

Both paths write the same assessment document in their transaction. MongoDB's transaction conflict/retry behavior forces a losing concurrent operation to re-evaluate the assessment status. If submission commits first, a retried score write no longer finds an OPEN assessment. If a score write commits first, submission's retried transaction evaluates the committed score set before it can submit. A score cannot be committed after a successful submission transition through these service paths.

This guarantee depends on MongoDB transaction support and the configured production replica-set topology. It is not a substitute for live concurrency acceptance.

## 4. Tenant and data integrity controls

- All service collection operations remain tenant-scoped through the verified request context.
- The score upsert does not mutate tenant ownership; the tenant-scoped collection wrapper supplies the tenant predicate.
- The existing unique score-entry index prevents duplicate assessment/enrollment entries.
- The assessment update remains conditional on status OPEN.
- The score write and assessment transition are transactionally coupled; incomplete submission aborts the transition. Phase 75 additionally commits each corresponding SUCCESS audit event in the same transaction, so audit insertion failure aborts the business mutation.

## 5. Verification evidence

Exact-head CI runs [46578028185](https://github.com/helloinnovators4/ulms/actions/runs/46578028185) and [46578034494](https://github.com/helloinnovators4/ulms/actions/runs/46578034494), and post-merge main CI [46578175019](https://github.com/helloinnovators4/ulms/actions/runs/46578175019), passed all six gates: dependency installation, docs:check, lint, typecheck, tests and build.

## 6. Explicit remaining gates

- Phase 78 now runs five real concurrent score/submission attempts on a MongoDB 7 single-node replica set (CI [46583249154](https://github.com/helloinnovators4/ulms/actions/runs/46583249154)). Production-topology/load, primary-failover and enrollment-lifecycle acceptance remain open.
- Coordinate enrollment-registry mutations with submission if/when enrollment create, withdraw, transfer or archive workflows become writable; the current roster read is not part of the gradebook transaction.
- Phase 75 (PR #206, merged as `1f6e94bcd5670b60e0c88c379521b6f05edaeb06`) now couples score/submission SUCCESS audit evidence to the same MongoDB transaction. Exact-head CI run [46581103902](https://github.com/helloinnovators4/ulms/actions/runs/46581103902) passed all six gates. The remaining audit-related acceptance is live replica-set/failover verification, transaction retry behavior and operational recovery.
- Verify operational transaction timeout, retry limits, write concern, observability and recovery behavior in deployed environments.
- Preserve the existing gradebook workflow rules and all tenant authorization gates.

## 7. Scope and non-claims

No new schema migration, workflow status, grading rule, user interface, or functional module was added. This increment does not complete DOC-057 or DOC-080 and does not change module counts. It hardens one concurrency boundary within the existing gradebook slice.
