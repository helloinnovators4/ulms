# Phase 83 — Unknown Transaction Commit Result Retry

**Status:** implementation on PR branch; awaiting exact-head CI.  
**Scope:** verify MongoDB transaction commit retry semantics independently from transaction callback retry.  
**Module accounting:** unchanged — **32 specified / 0 complete / 7 foundation-only / 25 not started (0%)**.

## Objective

Exercise the MongoDB driver's handling of a server-labelled `UnknownTransactionCommitResult` during commit of a tenant-scoped Gradebook score + SUCCESS audit transaction. The expected behavior is to retry `commitTransaction` without replaying the transaction callback.

## Implementation

- Enable no additional runtime configuration; use the existing CI-only MongoDB failCommand capability on the disposable three-member replica set.
- Inject exactly one error-code 50 timeout response labelled `UnknownTransactionCommitResult` for `commitTransaction`.
- Run the score upsert and matching audit insert in `MongoDatabaseService.withTenantTransaction`.
- Assert the transaction callback ran exactly once, the score committed with its expected value, and exactly one matching audit event exists.
- Disable the failpoint in `finally` and close the dedicated MongoDB client.

## Acceptance boundary

Passing this test verifies the driver's commit-retry path for a server-labelled unknown commit result, and distinguishes it from Phase 81's `TransientTransactionError` callback retry and Phase 82's actual primary stepdown during an open transaction.

It does **not** simulate a lost network response after the server has committed, prove recovery under arbitrary network partitions or process crashes, or establish production topology/load/operations. A real lost-acknowledgement fault-injection scenario remains a separate acceptance item.

## Safety and module scope

The failpoint is configured only against the ephemeral CI replica set and is always disabled in cleanup. No production setting is changed. No functional module is marked complete; DOC-056 and DOC-057 remain foundation-only.
