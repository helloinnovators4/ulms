# Phase 85 — Commit Acknowledgement Loss After Server Commit

**Status:** implementation on PR branch; awaiting exact-head CI.  
**Scope:** exercise a real TCP response-loss boundary in the disposable three-member MongoDB replica-set integration environment.  
**Module accounting:** unchanged — **32 specified / 0 complete / 7 foundation-only / 25 not started (0%)**.

## Objective

Close the specific gap left by Phases 83 and 84: simulate the MongoDB server completing a transaction commit, then lose the corresponding commit response before it reaches the driver. The driver must retry commit without rerunning the transaction callback, and the tenant-scoped Gradebook score plus matching SUCCESS audit event must exist exactly once.

## Implementation

- Discover the current replica-set primary from the integration topology.
- Start a small test-only TCP proxy bound to loopback; the proxy forwards MongoDB wire-protocol frames to the selected primary.
- Detect the OP_MSG command whose first BSON key is `commitTransaction` and remember its request identifier.
- Forward the commit request to MongoDB and wait until the backend sends the corresponding response frame. This means the server has processed the commit command.
- Drop that response and destroy the client/backend socket pair exactly once, simulating post-commit acknowledgement loss rather than pre-command connection failure.
- Allow the driver's retry on a new connection to pass through to the same primary.
- Run the tenant-scoped score upsert and audit insert through a separately initialized MongoDatabaseService connected through the proxy.
- Assert the response was dropped, the transaction callback ran exactly once, the score is committed, and exactly one matching SUCCESS audit event exists.
- Close the proxy, service and topology client in cleanup; restore process environment variables.

## Acceptance boundary

Passing this test demonstrates the driver's commit retry behavior when the backend has produced the commit response but the client does not receive it. Combined with Phases 81–84, the suite distinguishes transient callback retry, primary stepdown during an open transaction, labelled unknown commit results, pre-command connection loss, and post-commit acknowledgement loss.

It does **not** establish arbitrary network partitions, process crashes at every commit boundary, prolonged outages, all replica-set topologies, sustained production load, production operations, or institutional acceptance. The proxy is a focused deterministic fault injector, not a substitute for production-like network chaos testing.

## Safety and module scope

The proxy is test code and binds only to loopback in the disposable CI environment. It does not alter production runtime configuration, database deployment settings, or user data. No functional module is marked complete; DOC-056 and DOC-057 remain foundation-only.
