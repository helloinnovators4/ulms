# Phase 68 — Student Released-Result History and Identity-Bound Self-Service

**Status:** Backend implementation in review; exact-head CI and merge pending.  
**Delivery mapping:** DOC-052 Student Records and Enrolment; DOC-057 Grading, Results, and Transcripts.  
**Depends on:** Phase 56 trusted student resource projection, Phase 58 immutable student provenance, Phase 59 staff-authorized student result history, and Phase 63 institutional result-release governance.

## Objective

Expose only currently effective, institutionally released student results through the existing staff academic-record workflow and a new identity-bound self-service route. A student must not select another student's record by changing a URL parameter.

## Implemented scope

### Staff-authorized released-result history

- `GET /academic/gradebook/students/{studentResourceId}/released-result-history` remains a separately authorized staff academic-record read.
- The Gradebook workspace includes the staff-facing released-results panel, validated response handling, bounded cursor continuation, and state clearing when tenant/student scope changes.
- The service considers only immutable snapshots with trusted student-resource provenance.
- It verifies each snapshot SHA-256 source hash and resolves the current tenant-scoped release-state pointer.
- A snapshot is returned only when the effective state is RELEASED and names that exact snapshot and source hash.
- Revoked, superseded, unreleased, missing or unverifiable results are suppressed or fail closed.
- Only the requested student's result rows are returned; peer rows and internal student-resource IDs are omitted.
- Cursor pagination scans bounded pages of 100 candidate snapshots and validates cursor anchors.

### Trusted account-to-student identity links

- Adds `tenant_student_identity_links` with strict MongoDB schema validation.
- Stores tenant, OIDC actor, active tenant membership, student resource, link actor and link timestamp.
- Enforces one active student identity per actor/membership and one active account assignment per student within a tenant.
- Migration version `202611300009` is registered in the schema migration runner.
- Existing malformed or duplicate active link data blocks migration rather than being silently repaired.
- Adds `POST /academic/gradebook/students/:studentResourceId/identity-links`.
- Requires the separately governed `academic.records.student-identity.link` authorization action on the trusted active student resource.
- Accepts only target actor and membership identifiers; caller-supplied tenant, status, link actor and timestamps are rejected.
- Confirms exactly one active target membership in the selected tenant and checks its validity window.
- Unique-index conflicts fail closed; successful linking is tenant-audited.

### Authenticated student's own released results

- Adds `GET /academic/gradebook/me/released-result-history`.
- Resolves the student only from the verified OIDC actor and active tenant membership; the route accepts no student resource identifier.
- Requires exactly one structurally valid active identity link.
- Reuses the existing separately authorized, tenant-scoped released-result read path.
- Returns only the effective RELEASED snapshot, checks snapshot and release-event integrity, filters peer rows and omits internal student identifiers.
- Missing, ambiguous, malformed or revoked identity links fail closed.

## Security and privacy invariants

1. OIDC identity and active tenant membership are established before controller execution.
2. Tenant predicates are enforced by the tenant-scoped collection wrapper.
3. A student cannot choose a student ID in the self-service route.
4. Identity-link assignment is separately policy-controlled; default authorization remains deny-by-default.
5. The target membership must be unique, active and within its validity window.
6. Unique indexes prevent one account from being linked to multiple students and prevent a student from being assigned to multiple active accounts in one tenant.
7. No identity is inferred from email, display name, student number, or OIDC subject.
8. No historical identity links are backfilled or guessed.
9. Link assignment and result reads are audited.
10. No production demo data or synthetic student identities are created by this migration.

## Regression coverage added

- Authorized identity-link creation with target membership verification.
- Rejection of missing/ambiguous/inactive target membership.
- Fail-closed self-service when the authenticated tenant membership has no active student identity link.
- Strict schema creation, active uniqueness indexes and duplicate preflight.
- Migration-runner registration and expected migration version.

Existing release-history tests continue to cover current release selection, peer-row/internal-ID exclusion, revoked-state suppression, snapshot/event integrity and bounded cursor behavior. The full exact-head CI run remains the authoritative merge gate.

## Acceptance still outstanding

- Exact-head CI must pass dependency installation, documentation check, lint, typecheck, tests and production build; the resulting main commit must also pass CI.
- Browser-level student portal presentation and accessibility coverage are not part of this backend increment.
- Define and test institutional identity proofing, correction, unlink/revoke, transfer, duplicate resolution and re-link approval workflows before broad rollout.
- Validate the new schema migration against a disposable MongoDB replica set and exercise transaction/index behavior; unit CI alone is not live-database acceptance.
- Confirm tenant policy provisioning for `academic.records.student-identity.link` and `academic.records.student-released-results.read` in the deployment's approved policy catalogue.
- Release notification/acknowledgement policy, programme and academic-period aggregation, credits/GPA/CGPA, transcript templates and issuance governance, appeals/resits, retention policy and institutional end-to-end acceptance remain outstanding.

## Next increment

Phase 69 should implement the student-facing released-results experience on the approved ULMS interface: show only the authenticated student's released results, include release/version context, support bounded cursor continuation, clear state on tenant/membership changes, and provide accessible loading, empty, unavailable and revoked states. Do not expose draft results or introduce transcript issuance before transcript policy is approved.

## Module accounting

| Measure | Count |
|---|---:|
| Specified functional/platform modules | 32 |
| Complete modules | 0 |
| Foundation-only modules | 7 |
| Not started | 25 |
| Outstanding to complete | 32 |

This phase is a technical foundation increment, not a completed functional module and not production-readiness evidence.
