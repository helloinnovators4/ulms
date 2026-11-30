# Phase 64 — Course-Result Release-History Cursor Pagination

**Status:** IMPLEMENTED FOUNDATION — merged through PR [#149](https://github.com/helloinnovators4/ulms/pull/149), merge commit `0789df0a6be928474f6f11d87b161dc635471859`. Both exact-head CI runs [46424349274](https://github.com/helloinnovators4/ulms/actions/runs/46424349274) and [46424404449](https://github.com/helloinnovators4/ulms/actions/runs/46424404449) passed dependency installation, docs:check, lint, typecheck, tests, and production build.
**Delivery mapping:** DOC-057 Grading, Results, and Transcripts. This is a bounded history-read capability, not module completion.
**Module accounting:** 32 total, 0 complete, 7 foundation-only, 25 not started.

## Purpose

Phase 63 established the immutable tenant-scoped institutional release-event ledger. Its history endpoint initially returned only the first 50 events. That bounded response protected resource usage but did not provide a continuation path, so older release decisions could not be reviewed through the API. Phase 64 adds deterministic, integrity-verified keyset continuation.

## API contract

`GET /academic/gradebook/offerings/:courseOfferingId/results/release-history?cursor=<releaseEventId>`

- The cursor is optional; omitting it requests the newest page.
- Each page returns at most 50 events and fetches 51 to determine whether another page exists.
- Response adds `hasMore` and `nextCursor`; the cursor is the final displayed event ID only when another page exists.
- Continuation is anchored to a persisted event loaded by verified tenant and course offering scope.
- Ordering is deterministic descending by `occurredAt`, then `releaseEventId`; the next-page predicate uses the same compound ordering.
- Malformed, expired, unknown, cross-tenant/course, or integrity-invalid cursor anchors fail closed; they never restart at page one.
- Every returned event is checked for tenant, course, schema version, and SHA-256 integrity before it is exposed.
- Existing tenant-scoped event index ordering supports the keyset query; no new collection or migration is introduced.

## Security and integrity

- Course-offering access is evaluated using the existing deny-by-default authorization action.
- The tenant-scoped collection injects tenant scope; the cursor anchor is additionally checked against verified tenant and course identifiers.
- Cursor input is only a release-event UUID. It cannot supply actor, tenant, timestamp, sort direction, or filters.
- Tampered history and anchor records fail closed rather than being returned.
- Read operations retain audit evidence.

## Acceptance coverage

- First page fetches 51 and returns at most 50.
- Valid cursor continues after the exact compound sort anchor.
- Equal timestamps use the release-event ID tie-breaker.
- `hasMore` and `nextCursor` are correct at the 50/51 boundary.
- Malformed and expired cursors are rejected without fallback to page one.
- Cross-tenant/course and integrity-invalid anchors fail closed.
- Corrupt returned events are rejected.
- Controller forwards the query cursor without allowing caller-controlled tenant or actor attribution.

## Explicit non-goals

- No changes to release decisions, approval separation, immutable event creation, or current-release state.
- No official transcript generation or issuance.
- No student self-service exposure.
- No promotion of DOC-057 to COMPLETE.

Phase 63 release governance remains the prerequisite and is merged. DOC-056 and DOC-057 remain FOUNDATION ONLY until their complete functional acceptance criteria are met.
