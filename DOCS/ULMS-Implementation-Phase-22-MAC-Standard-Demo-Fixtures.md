# Implementation Phase 22 — MAC Standard Demo Fixture Catalog

**Status:** IMPLEMENTATION IN PROGRESS — CI AND REVIEW PENDING  
**Date:** 2026-11-29  
**Dependency:** Phase 21 authenticated MAC demo-data API, merged PR #26  
**Scope:** Expose the deterministic synthetic test fixture manifest through a MAC-authorized, audited API. No records are seeded automatically.

## Delivered in this phase branch

1. Promotes the standard fictional ULMS fixture manifest from a test-only location into the security-owned demo-data catalog.
2. Keeps a backwards-compatible test import so existing tests consume the canonical manifest rather than a duplicate copy.
3. Adds `GET /api/platform/mac/demo-data/fixtures/standard`, protected by the existing OIDC bearer guard.
4. Requires recent configured MFA and the existing `platform.demo_data.read` permission before the template is disclosed.
5. Audits both successful and denied fixture-template access; audit persistence failure fails closed.
6. Returns a fresh dataset UUID and four deterministic fictional records: institution, student, course and enrolment. All records are explicitly `demoOnly: true`; the sample email uses the reserved `example.invalid` domain.
7. Does not write any fixture records to a tenant or institutional collection. The response is only a manifest; creation still requires the separate MAC create request, independent approval, and existing demo registry transaction.
8. Adds service and controller tests for authorization, MFA, audit, synthetic record shape and no-persistence behavior.

## Lifecycle and isolation

- The template is not an active dataset and does not create database records.
- MAC must submit the returned manifest for a separate approval request and creation operation.
- Created datasets continue to start disabled and hidden.
- Enable/disable, hide/unhide and permanent removal remain separate, independently approved, audited operations.
- Production remains fail-closed for demo-data mutations and fixture-template disclosure.
- Demo records remain isolated in the dedicated demo registry and are never inserted into institutional domain collections.

## Acceptance requirements

- OIDC bearer authentication is required.
- Missing/stale MFA or missing `platform.demo_data.manage` authorization yields no template.
- Successful and denied access produce platform audit evidence; audit failure prevents disclosure.
- Dataset IDs are fresh UUIDs; fixture IDs and fictional data are deterministic.
- Every fixture is demo-only and contains no credentials, real contact details or sensitive personal attributes.
- Fetching a template does not persist data.
- Existing MAC approval, creation, enablement, visibility and removal tests remain green.
- Current-head CI must pass docs:check, lint, typecheck, unit tests and build before merge.

## Explicit non-deliverables

No automatic startup seeding, production fixture activation, institutional collection writes, grant bootstrap, frontend MAC shell, or live environment acceptance is claimed.
