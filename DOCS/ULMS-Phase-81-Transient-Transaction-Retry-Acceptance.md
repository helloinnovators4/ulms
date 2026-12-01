# Phase 81 — Transient Transaction Callback Retry Acceptance

**Status:** MERGED through PR [#222](https://github.com/helloinnovators4/ulms/pull/222), merge commit `8c5ed155ebae5840f16546cb3ada86424ae0ab7f`. Exact-head push CI [46710694726](https://github.com/helloinnovators4/ulms/actions/runs/46710694726) and PR CI [46710733383](https://github.com/helloinnovators4/ulms/actions/runs/46710733383) passed both standard verification and three-member MongoDB integration jobs.  
**Scope:** MongoDB transaction resilience for the Gradebook score + audit atomicity boundary.  
**Module accounting:** unchanged — **32 specified / 0 complete / 7 foundation-only / 25 not started (0%)**.

## Objective

Close one bounded part of the outstanding transaction-recovery gap: prove that the MongoDB Node.js driver's `ClientSession.withTransaction` retries the complete callback after a server-labelled transient transaction error, and that the retried transaction commits the tenant-scoped score and its SUCCESS audit event exactly once.

## Implementation

- Enable MongoDB's test-only `enableTestCommands` parameter on the three isolated CI mongod processes.
- Configure the primary's `failCommand` failpoint to inject exactly one `WriteConflict` (error code 112) carrying the `TransientTransactionError` label on an insert.
- Execute the score upsert and audit insert inside the existing `MongoDatabaseService.withTenantTransaction` wrapper.
- Count callback executions; assert the callback is retried, the score is persisted with the expected value, and exactly one matching audit event exists.
- Disable the failpoint in a `finally` block and close the independent test client even if assertions fail.

## Security and isolation

The failpoint is enabled only in the ephemeral CI MongoDB processes launched by the replica-set workflow. It is not enabled by application runtime configuration or production deployment. The test uses a unique database name and tenant-scoped collection access; no production data or credentials are used.

## Acceptance boundary

**This phase is intended to verify:** callback retry after an explicitly labelled transient write conflict and atomic persistence of the score + audit event after retry.

**This phase does not prove:** that an already in-flight transaction survives an actual primary stepdown, network partition, process crash, unknown commit result, or production-cluster failover. Those remain separate acceptance tests. It also does not prove production topology/load, enrollment lifecycle coordination, backup/restore, monitoring, or institutional acceptance.

The MongoDB driver remains responsible for retrying according to its transaction API semantics. The test verifies observed behavior of the pinned dependency and CI server version; it does not introduce a custom retry loop or retry non-transient errors.

## Module status

This is cross-cutting database resilience and automated acceptance work. It adds no completed functional module and does not promote DOC-056 Assessment and Examination Management or DOC-057 Grading, Results, and Transcripts beyond foundation-only.

