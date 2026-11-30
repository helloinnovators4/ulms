# Phase 70 — Student Released-Results Workspace

**Status:** MERGED — IMPLEMENTED UI FOUNDATION. PR [#163](https://github.com/helloinnovators4/ulms/pull/163) merged as `5e804d4e7fe305ad37050f7929a3c2f82bafa3bd` on 2026-11-30. Exact-head CI runs [46444067652](https://github.com/helloinnovators4/ulms/actions/runs/46444067652) and [46444056755](https://github.com/helloinnovators4/ulms/actions/runs/46444056755), plus post-merge main CI [46443940416](https://github.com/helloinnovators4/ulms/actions/runs/46443940416), passed dependency installation, docs:check, lint, typecheck, tests and build.  
**Delivery mapping:** DOC-052 Student Records and Enrolment; DOC-057 Grading, Results, and Transcripts.  
**Depends on:** Phase 68 released-only student academic-history read model and Phase 69 tenant-scoped identity binding.

## Objective

Provide an accessible student-facing workspace for viewing only the current, institutionally released academic results associated with the authenticated OIDC actor and active tenant membership.

## Implemented scope

- Adds a dedicated **My released results** workspace to the ULMS application navigation.
- Calls only `GET /api/academic/gradebook/me/released-result-history`; the browser never supplies a student resource ID.
- Sends the bearer token and selected tenant header; requires an authenticated session and a valid tenant identifier.
- Validates the response envelope, snapshot identifiers, assessment provenance, grading-scheme metadata, result bounds, source hash, release event identifier, release version and timestamp before rendering.
- Displays weighted result percentage, available grade and grade point, grading-scheme version, release timestamp, snapshot identifier, release-event identifier and source SHA-256.
- Does not display enrollment IDs, internal student resource IDs, peer results, draft marks, unpublished results or stale release history.
- Supports bounded cursor continuation, including pages whose scanned candidate snapshots contain no currently released results.
- Clears visible results, errors and cursors when the selected tenant changes.
- Ignores stale asynchronous responses after tenant or token scope changes.
- Provides explicit loading, no-results, unlinked-account, access-denied, unavailable and malformed-response states.
- Uses responsive metric cards and accessible headings, labels, status announcements and disclosure for release verification details.

## Security and privacy invariants

1. The server resolves the student's identity from the verified actor and active tenant membership; the UI cannot select another student.
2. The browser does not treat a selected tenant as proof of membership; the API verifies the membership.
3. Only Phase 68's effective RELEASED read model is consumed.
4. Client validation is defense in depth and never substitutes for server authorization or integrity checks.
5. Tenant changes clear results and invalidate pending responses.
6. No draft, unpublished, revoked, superseded or unverifiable result is displayed.
7. No identity-link provisioning, proofing or correction is performed from the student results screen.

## Regression coverage

- Navigation to the student results workspace.
- No API call without a verified OIDC access token.
- Authenticated request includes bearer and tenant headers.
- Valid released result rendering and internal enrollment-ID exclusion.
- Missing identity-link guidance.
- Malformed source-hash rejection without data display.
- Empty filtered page continuation.
- Stale response suppression after tenant change.

## Acceptance still outstanding

- Browser-based accessibility testing with assistive technology and mobile-device verification remain outstanding.
- Browser-based accessibility testing with assistive technology and mobile-device verification remain outstanding.
- Institutional user testing and approved wording for academic-result disputes, appeals, correction requests and release notifications remain outstanding.
- Student identity proofing, unlink/revoke/transfer and re-link approval workflows remain outside this UI increment.
- This workspace is not a transcript issuer and does not calculate GPA/CGPA, credits, programme completion or academic standing unless those institutional policies and data sources are separately approved and implemented.

## Next increment

Phase 71 is merged through PR [#164](https://github.com/helloinnovators4/ulms/pull/164) as `d27bdca415f94663d4f8cd640f4ad365f4aa473c`; it requires the verified student role and a distinct self-read policy action. Phase 72 should close the institutional identity lifecycle and student support loop: approved identity proofing, link correction/revocation/transfer, audited re-link approval, and a student-initiated correction/appeal request workflow with explicit status and deadlines. Do not silently modify immutable results; corrections must use the governed academic moderation and release lifecycle.

## Module accounting

| Measure | Count |
|---|---:|
| Specified functional/platform modules | 32 |
| Complete modules | 0 |
| Foundation-only modules | 7 |
| Not started | 25 |
| Outstanding to complete | 32 |

This phase is a UI foundation increment, not a completed functional module and not production-readiness evidence.
