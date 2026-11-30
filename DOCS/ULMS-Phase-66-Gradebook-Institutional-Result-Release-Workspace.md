# Phase 66 — Gradebook Institutional Result-Release Workspace

**Status:** IMPLEMENTED UI FOUNDATION — merged through PR [#153](https://github.com/helloinnovators4/ulms/pull/153), merge commit `895bcece9128fbd4cf919f2084e2d69e1effae5e`. Both exact-head CI runs [46428783983](https://github.com/helloinnovators4/ulms/actions/runs/46428783983) and [46428799993](https://github.com/helloinnovators4/ulms/actions/runs/46428799993) passed dependency installation, docs:check, lint, typecheck, tests, and production build.
**Delivery mapping:** DOC-057 Grading, Results, and Transcripts. This is a staff-facing workflow foundation, not module completion.
**Module accounting:** 32 total, 0 complete, 7 foundation-only, 25 not started.

## Purpose

Phases 63–65 delivered the tenant-scoped institutional release ledger, authorized release lifecycle API, cursor-paginated history and predecessor-chain integrity. The Gradebook workspace still explicitly stated that it did not publish or release results and provided no staff-facing interaction for the formal release workflow. Phase 66 connects the approved Gradebook workspace to those existing APIs without conflating assessment publication, immutable snapshot creation and institutional release.

## Delivered UI foundation

- Load and validate the authoritative current institutional release state for the selected tenant and course offering.
- Load and display the bounded, integrity-verified release-event history; continue with the opaque server cursor and append without duplicate event IDs.
- Require an explicit decision reason (5–2,000 characters) before a release lifecycle action.
- Offer RELEASE only when no release is currently effective or the previous release was revoked.
- Offer SUPERSEDE for a different immutable snapshot while a release is currently effective.
- Offer REVOKE for the currently effective release.
- Generate a fresh cryptographically random idempotency key for each submitted decision.
- Validate the decision response against the selected course offering, snapshot ID, source hash and requested event type.
- Refresh the authoritative state and history after a committed decision; if the refresh fails, report clearly that the decision was committed and that only the refresh failed.
- Clear release state, history, cursors and reason when tenant or course scope changes.
- Preserve server authority for authorization, creator self-approval prevention, snapshot verification, valid state transitions, transactionality and audit evidence. The UI never treats a button being visible as authorization.

## Security and integrity boundaries

1. Every request carries the OIDC bearer token and selected tenant context; the API independently verifies membership and permissions.
2. The API remains authoritative for academic.gradebook.course-results.release, .supersede, .revoke, and released-results/history read permissions.
3. Snapshot creator self-approval is denied by the API; client-side identity comparisons are not used as a security control.
4. Only immutable snapshots belonging to the selected course offering are offered for a decision.
5. The client does not supply actor, membership, tenant, event timestamp, integrity hash or release state.
6. A successful transition response is distinguished from a subsequent failed refresh; the UI does not claim that a committed decision failed.
7. Student self-service and student-facing release access are not introduced by this increment.

## Acceptance coverage

- Validate NOT_RELEASED, RELEASED and REVOKED current-state responses.
- Validate bounded event-history responses and reject malformed event fields.
- Load current state and event history with bearer and tenant headers.
- Submit a RELEASE decision with reason and a fresh idempotency key; refresh current state and history.
- Submit SUPERSEDE and REVOKE as distinct lifecycle transitions.
- Continue event history using the opaque cursor without duplicate display.
- Handle API authorization denial without optimistic state changes.
- Clear state on tenant/course context changes.
- Report committed-decision / failed-refresh conditions accurately.

## Non-goals

- No changes to backend release authorization or decision semantics.
- No student-facing results release or self-service portal.
- No GPA/CGPA, credit aggregation, programme/period result aggregation, resit/appeal workflow, award/standing or transcript issuance.
- No automatic transcript generation or issuance.
- No promotion of DOC-057 to COMPLETE.

Phase 66 is a staff-facing UI foundation over the Phase 63–65 API. DOC-056 and DOC-057 remain FOUNDATION ONLY until all their module-level acceptance criteria are met.
