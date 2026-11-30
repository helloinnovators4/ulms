# Phase 67 — Institutional Release UI Retry and Scope Integrity

**Status:** IMPLEMENTED UI HARDENING — merged through PR [#155](https://github.com/helloinnovators4/ulms/pull/155), merge commit `7d5d4ae6f74d15faf0f5314bd3c05e491fa35e4d`. Both exact-head CI runs [46430206703](https://github.com/helloinnovators4/ulms/actions/runs/46430206703) and [46430246681](https://github.com/helloinnovators4/ulms/actions/runs/46430246681) passed dependency installation, docs:check, lint, typecheck, tests, and production build.
**Delivery mapping:** DOC-057 Grading, Results, and Transcripts. This is UI reliability hardening, not module completion.
**Module accounting:** 32 total, 0 complete, 7 foundation-only, 25 not started.

## Problem addressed

Phase 66 added the staff-facing institutional result-release workspace. Two reliability gaps remained in its client behavior:

1. Each click generated a new idempotency key. If the server committed a decision but the response was lost, retrying the same user intent could not replay the original idempotent request.
2. A request started in one tenant/course scope could complete after the user changed scope and repopulate the newly selected workspace with stale release state.

## Delivered change

- Bind a pending idempotency key to the exact tenant, course offering, snapshot, source hash, decision and normalized reason.
- Reuse the same key when the same intent is retried after a transport or response failure.
- Generate a new key when any part of the decision intent changes.
- Clear pending intent when tenant or course scope changes.
- Capture tenant/course scope at the start of release-state, release-history and decision requests.
- Ignore stale responses and errors after the selected scope changes; do not repopulate the new scope with data from the old request.
- Clear pending intent only after a validated committed decision response; a post-commit refresh failure remains distinguishable from a failed decision.

## Invariants

1. An exact retry uses the exact same idempotency key and payload.
2. A materially different decision intent never reuses a prior intent's key.
3. Idempotency state is scoped to the tenant and course offering and is cleared on scope changes.
4. An asynchronous response can update release UI state only while its originating tenant/course scope remains selected.
5. The backend remains authoritative for idempotency, authorization, valid transitions, audit and transactionality.

## Acceptance coverage

- First request fails at transport/HTTP level; retry of the same decision uses the identical idempotency key.
- Successful retry refreshes current release state and immutable history.
- The random key generator is called once for a retry sequence.
- A current-state response arriving after tenant context changes is ignored.
- Existing Phase 66 RELEASE/SUPERSEDE/REVOKE, authorization-denial, history-pagination, context-reset and committed-decision/refresh-failure tests remain passing.

## Non-goals

- No changes to backend decision or authorization semantics.
- No student self-service or transcript issuance.
- No change to canonical module accounting or DOC-057 completion status.

Phase 67 hardens the Phase 66 staff-facing UI. DOC-056 and DOC-057 remain FOUNDATION ONLY.
