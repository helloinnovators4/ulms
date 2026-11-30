# Phase 69 — Tenant-Scoped Student Identity Binding and Self-Service Results

**Status:** MERGED — IMPLEMENTED BACKEND FOUNDATION. PR [#162](https://github.com/helloinnovators4/ulms/pull/162) merged as `d48d11d5b0ca78188756994322fddbfc2d8fdea1` on 2026-11-30. Exact-head CI runs [46442292283](https://github.com/helloinnovators4/ulms/actions/runs/46442292283) and [46442335183](https://github.com/helloinnovators4/ulms/actions/runs/46442335183) passed all six required gates; post-merge main CI run [46442528194](https://github.com/helloinnovators4/ulms/actions/runs/46442528194) also passed all six gates.  
**Delivery mapping:** DOC-052 Student Records and Enrolment; DOC-057 Grading, Results, and Transcripts.  
**Depends on:** Phase 56 trusted student resource projection, Phase 58 immutable student provenance, Phase 59 staff-authorized student history, Phase 63 institutional result-release governance, and Phase 68 released-only student history.

## Objective

Provide an explicit, verifiable binding between an authenticated tenant membership and one institutional student record. Expose a self-service read route that resolves the student's own identity from the verified OIDC actor and active tenant membership, never from a caller-selected student ID.

## Implemented scope

### Tenant-scoped identity-link storage

- Adds `tenant_student_identity_links` with strict MongoDB schema validation.
- Stores tenant, OIDC actor, active tenant membership, student resource, linking actor and link timestamp.
- Enforces one active student identity per actor/membership and one active account assignment per student within a tenant.
- Migration version `202611300009` is registered in the schema migration runner.
- Existing malformed or duplicate active link data blocks migration rather than being silently repaired.

### Controlled institutional identity assignment

- Adds `POST /academic/gradebook/students/:studentResourceId/identity-links`.
- Requires the separately governed `academic.records.student-identity.link` authorization action on the trusted active student resource.
- Accepts only target actor and membership identifiers; caller-supplied tenant, status, link actor and timestamps are rejected.
- Confirms exactly one active target membership in the selected tenant and checks its validity window.
- Unique-index conflicts fail closed.
- Successful link creation is tenant-audited. If audit persistence fails after insertion, the new link is rolled back; a failed rollback produces an explicit service-unavailable failure.

### Authenticated student's own released results

- Adds `GET /academic/gradebook/me/released-result-history`.
- Resolves the student only from the verified OIDC actor and active tenant membership; the route accepts no student resource identifier.
- Requires exactly one structurally valid active identity link matching the current tenant, actor and membership.
- Reuses Phase 68's separately authorized, tenant-scoped released-result read path.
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
9. Link assignment and result reads are audited; failed audit persistence triggers rollback of the new link.
10. No production demo data or synthetic student identities are created by this migration.

## Regression coverage

- Authorized identity-link creation with target membership verification.
- Rejection of missing, ambiguous or inactive target membership.
- Fail-closed self-service when the authenticated tenant membership has no active student identity link.
- Rollback of a newly inserted link when its success-audit event cannot be persisted.
- Strict schema creation, active uniqueness indexes and duplicate preflight.
- Migration-runner registration and expected migration version.

## Acceptance still outstanding

- Exact-head CI must pass dependency installation, documentation check, lint, typecheck, tests and production build; the resulting main commit must also pass CI.
- Browser-level student portal presentation and accessibility coverage remain outstanding.
- Define and test institutional identity proofing, correction, unlink/revoke, transfer, duplicate resolution and re-link approval workflows before broad rollout.
- Validate the new schema migration against a disposable MongoDB replica set and exercise transaction/index behavior; unit CI alone is not live-database acceptance.
- Confirm tenant policy provisioning for `academic.records.student-identity.link` and `academic.records.student-released-results.read` in the deployment's approved policy catalogue.
- Release notification/acknowledgement policy, programme and academic-period aggregation, credits/GPA/CGPA, transcript templates and issuance governance, appeals/resits, retention policy and institutional end-to-end acceptance remain outstanding.

## Follow-up hardening

Phase 71 separately tightened the self-service authorization boundary: the current membership and target linked membership must carry the `student` role, and self-service reads require `academic.records.student-released-results.self.read`, distinct from the staff read action. PR [#164](https://github.com/helloinnovators4/ulms/pull/164) merged as `d27bdca415f94663d4f8cd640f4ad365f4aa473c`; see [Phase 71 — Student Self-Service Authorization Hardening](ULMS-Phase-71-Student-Self-Service-Authorization-Hardening.md).

## Next increment

Phase 70 is now merged through PR [#163](https://github.com/helloinnovators4/ulms/pull/163) as `5e804d4e7fe305ad37050f7929a3c2f82bafa3bd`; it delivers the authenticated student released-results workspace. Subsequent work is tracked in Phase 71 and Phase 72. Do not expose draft results or introduce transcript issuance before transcript policy is approved.

## Module accounting

| Measure | Count |
|---|---:|
| Specified functional/platform modules | 32 |
| Complete modules | 0 |
| Foundation-only modules | 7 |
| Not started | 25 |
| Outstanding to complete | 32 |

This phase is a technical foundation increment, not a completed functional module and not production-readiness evidence.
