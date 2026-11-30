# Phase 56 — Trusted Student Identity Projection for Academic Rosters

**Status:** IMPLEMENTATION PROPOSED — CI and review pending.  
**Delivery mapping:** DOC-052 Student Records and Enrolment; DOC-056 Assessment and Examination Management; DOC-057 Grading, Results, and Transcripts.  
**Depends on:** Phases 43–55 trusted roster, grade workflow, active grading schemes and immutable course-result snapshots.

## Objective

Provide an explicit, privacy-minimised link from a trusted active course enrolment to a trusted student resource so authorized academic staff can identify roster/result rows. Do not infer identity from OIDC subject IDs, email addresses, names, or unverified client-supplied values.

## Implemented foundation

- Extend the tenant institutional-resource registry with a `student` resource type and an optional `studentResourceId` link on an enrollment.
- Add a strict, versioned MongoDB validator migration that accepts only the exact existing validator before applying the extension; refuse unknown/weakened validators.
- Enforce tenant-local uniqueness for a student number when supplied.
- Add a separately authorized `academic.gradebook.student-identity.read` endpoint for an authorized course offering.
- Return only a linked active student resource's display name and optional student number; keep opaque enrolment ID as the row key.
- Return `student: null` for missing, malformed, archived, or wrong-type links; do not guess or join by names/email.
- Audit successful roster identity reads and preserve deny-by-default authorization.
- Add service, migration and migration-runner regression coverage.

## API

`GET /api/academic/gradebook/offerings/{courseOfferingId}/student-identities`

The response is a bounded roster of at most 200 rows. Identity is exposed only when the enrollment carries a valid trusted `studentResourceId` and that resource is active, tenant-scoped and typed as `student`.

## Data and privacy boundary

The projection deliberately excludes legal name, date of birth, address, email, phone, government identifiers, disability/health data and other unnecessary personal data. No student resource creation or enrollment-link mutation API is added here; trusted upstream institutional provisioning must establish those records and links. No account auto-linking is performed.

## Explicitly outstanding

Student record lifecycle/provisioning, identity reconciliation/account linking, student self-service results, release/consent policy, programme/period credit rules, GPA/CGPA, transcript issuance, appeals/resits and records retention remain outstanding. DOC-052, DOC-056 and DOC-057 remain FOUNDATION ONLY.

## Verification

Required CI gates: dependency installation, docs:check, lint, typecheck, tests and production build. Merge only after all required checks pass.
