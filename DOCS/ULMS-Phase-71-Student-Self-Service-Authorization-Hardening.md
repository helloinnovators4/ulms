# Phase 71 — Student Self-Service Authorization Hardening

**Status:** MERGED — IMPLEMENTED SECURITY FOUNDATION. PR [#164](https://github.com/helloinnovators4/ulms/pull/164) merged as `d27bdca415f94663d4f8cd640f4ad365f4aa473c` on 2026-11-30. Exact-head CI runs [46445537850](https://github.com/helloinnovators4/ulms/actions/runs/46445537850) and [46445659573](https://github.com/helloinnovators4/ulms/actions/runs/46445659573), plus post-merge main CI [46445877955](https://github.com/helloinnovators4/ulms/actions/runs/46445877955), passed all six required gates.  
**Delivery mapping:** DOC-052 Student Records and Enrolment; DOC-057 Grading, Results, and Transcripts.  
**Depends on:** Phase 69 tenant-scoped identity binding and Phase 70 student released-results workspace.

## Objective

Close a server-side authorization gap in the student self-service results path. The student's own result read must be governed independently from staff access and must require a verified student membership.

## Changes

- Require the current verified tenant membership to include the `student` role before resolving self-service results.
- Require the target membership selected during institutional identity linking to include the `student` role, in addition to being uniquely active and within its validity window.
- Apply the distinct authorization action `academic.records.student-released-results.self.read` to the linked student resource.
- Keep `academic.records.student-released-results.read` as the separate staff-facing action; self-service no longer delegates through the staff authorization path.
- Extract the shared released-only snapshot/state/event integrity reader behind the two independently authorized entry points, preserving peer-row filtering, internal-ID omission, bounded cursor pagination, revocation/supersession suppression and audit evidence.
- Add regression coverage for non-student membership denial, missing identity links, successful student-role self-read under the separate policy action, target membership role checks and audit behavior.

## Security invariants

1. A selected tenant is not proof of membership; the request context must already be established from verified OIDC identity and active membership.
2. The current membership must carry the `student` role.
3. The actor+membership pair must resolve to exactly one valid active student identity link in the current tenant.
4. The linked student resource must be active and tenant-owned.
5. The self-read policy action is distinct from the staff read policy action; default-deny behavior remains in force.
6. No student resource identifier is accepted from the self-service route.
7. Only the currently effective, integrity-verified RELEASED snapshot is exposed.
8. All returned rows remain scoped to the linked student; internal student identifiers and peer rows are omitted.
9. Read and identity-link audit requirements remain in force.

## Acceptance still outstanding

- Exact-head CI must pass dependency installation, documentation check, lint, typecheck, tests and production build; the resulting main commit must also pass CI.
- Confirm tenant policy catalogue provisioning for `academic.records.student-released-results.self.read`; this action must not inherit staff permissions.
- Validate against a disposable MongoDB replica set and exercise migration/index behavior in a real database environment.
- Browser accessibility testing, identity proofing, correction, unlink/revoke, transfer, duplicate resolution and audited re-link approval remain outstanding.
- The student workspace is not a transcript issuer and does not complete DOC-052 or DOC-057.

## Next increment

Phase 72 should implement the governed student identity lifecycle and support loop: institutional proofing, correction, unlink/revoke/transfer, duplicate resolution, audited re-link approval, and student-initiated correction/appeal requests with explicit status and deadlines. Immutable published results must only change through the governed moderation and release lifecycle.

## Module accounting

| Measure | Count |
|---|---:|
| Specified functional/platform modules | 32 |
| Complete modules | 0 |
| Foundation-only modules | 7 |
| Not started | 25 |
| Outstanding to complete | 32 |

This is a security-hardening increment; it does not complete a functional module or establish production readiness.
