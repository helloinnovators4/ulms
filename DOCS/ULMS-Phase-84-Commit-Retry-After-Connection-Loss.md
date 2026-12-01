# Phase 84 — Commit Retry After Connection Loss

**Status:** merged through PR [#228](https://github.com/helloinnovators4/ulms/pull/228), merge commit `351a33a3ffe66b40745363512b0891bceea90b97`. Exact-head PR CI [46717753590](https://github.com/helloinnovators4/ulms/actions/runs/46717753590) passed standard verification and the three-member MongoDB integration job.  
**Scope:** exercise the MongoDB driver's handling of a connection dropped during commitTransaction, distinct from a server-labelled unknown-commit response.  
**Module accounting:** unchanged — **32 specified / 0 complete / 7 foundation-only / 25 not started (0%)**.

## Objective

Verify that a tenant-scoped Gradebook score + SUCCESS audit transaction can complete when the server connection is dropped for one commitTransaction command, and that the driver retries the commit without replaying the transaction callback.

## Implementation

- Configure MongoDB's CI-only failCommand failpoint on the disposable three-member replica set for exactly one commitTransaction command with closeConnection enabled.
- Execute the score upsert and matching audit insert in MongoDatabaseService.withTenantTransaction.
- Assert the callback executes exactly once, the score is committed, and exactly one matching audit event persists.
- Disable the failpoint in finally and close the dedicated client.

## Acceptance boundary

Passing this test demonstrates recovery from a connection drop at the commit command boundary, where the client must treat the commit result as unknown and retry commit. It is distinct from Phase 83's explicit server-labelled UnknownTransactionCommitResult response.

The failpoint closes the connection at command interception; it does **not** prove the server committed and then lost only the acknowledgement. A post-commit response-loss test, arbitrary network partition, process crash, unknown commit under prolonged outage, and production topology/load remain separate acceptance items.

## Safety and module scope

The failpoint is enabled only on ephemeral CI MongoDB processes and is disabled in cleanup. No production runtime setting is changed. No functional module completion is claimed; DOC-056 and DOC-057 remain foundation-only.
