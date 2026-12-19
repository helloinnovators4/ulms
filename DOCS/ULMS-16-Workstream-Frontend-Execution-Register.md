# ULMS 16-workstream frontend execution register

**Execution baseline:** 2026-12-19  
**Canonical implementation repository:** `helloinnovators4/ulms`  
**Additional source repository:** `developulms/ulms`  
**Scope:** Whole-project frontend and operational lifecycle across the 16 agreed workstreams.

This register coordinates delivery; it does not replace the atomic module catalogue. The reconciled programme baseline is 91 atomic module IDs across 16 workstreams. The latest source acceptance snapshot (2026-12-19) records 11 roadmap labels as In progress, 80 Planned, and **0 modules verified by live acceptance**. Roadmap labels are not completion evidence. The 91-module register in the additional source repository must be reconciled into the canonical legacy DOC register through an explicit ID crosswalk; do not silently substitute the older 32-entry register or claim that the two catalogues are identical.

## Execution order and operational scope

| Order | Workstream | Required operational scope | Execution status |
|---:|---|---|---|
| 01 | Application Shell | Responsive approved multi-card/multi-tab shell; role- and tenant-aware navigation; deep links/history; accessible loading, empty, error and unavailable states; consistent session/tenant isolation; module-to-workspace traceability. | IN PROGRESS — tab strip implemented; exact-head CI, CodeQL, dependency audit and repository governance passed; live acceptance pending |
| 02 | Authentication and Identity | OIDC sign-in/callback, issuer/audience validation, session discovery, tenant membership selection, logout/revocation, expiry and cross-tab invalidation, MFA/step-up, recovery and identity provisioning; fail closed without trusted identity/tenant context. | IN PROGRESS — OIDC verification and discovery hardening submitted; full identity lifecycle remains open |
| 03 | Master Admin Console (MAC) | Privileged tenant/platform configuration, environment control, policy/grant administration, demo-data governance, integrations and deployment controls; fresh privileged authorization, separation of duties and immutable audit evidence. | PARTIAL — multiple privileged slices exist; full lifecycle incomplete |
| 04 | Master Admin Dashboard (MAD) | Authenticated read-only platform overview, tenant/service health, resource utilization, financial aggregates, operational alerts and drill-down; authoritative authorized metrics only, never client estimates or fixtures. | PARTIAL — bounded read-only overview exists |
| 05 | Admissions | Intake configuration, applicant self-service, application/document review, eligibility, reviewer decisions, offers and audited/idempotent admissions-to-student/identity/membership handoff. | PARTIAL — source repository has admissions slices; canonical reconciliation required |
| 06 | Academic Administration | Organization hierarchy, calendars/terms/policies, programme/curriculum versions, course catalogue, offerings, cohorts, enrolment, timetable and attendance dependencies; lifecycle, concurrency and tenant boundaries. | PARTIAL — several API-backed registers/lifecycles exist |
| 07 | Gradebook and Results | Assessment setup, enrolment roster, grading schemes, score entry, moderation, immutable result snapshots, controlled release/revocation, student result history and transcript/progression integration. | PARTIAL — substantial Gradebook/released-results slices; transcripts/progression remain open |
| 08 | Learning and Assessment | Course learning spaces, content/resources, activities, assignments, submissions/resubmissions, feedback, discussions, attendance and assessment-to-gradebook linkage. | PARTIAL — assignment/submission/feedback slice exists; broader learning operations open |
| 09 | Finance | Fees, billing schedules, invoices, payment-provider orchestration, receipts, refunds, holds, ledgers, reconciliation and financial reporting with idempotent audited transactions. | PLANNED — operational lifecycle not verified |
| 10 | Library | Catalogue/search, holdings, circulation, loans/returns, reservations, renewals, fines and learner/staff account integration. | PLANNED — operational lifecycle not verified |
| 11 | Student Services | Student portal/lifecycle, academic records, support/cases, advising, timetable/attendance, service requests and links to finance, library and communications. | PARTIAL — released-results and registration slices; full service workflows open |
| 12 | Staff and Faculty | Staff/faculty profiles, appointments, roles, workload, teaching assignments, availability, approvals and role-specific workspaces. | PARTIAL — profile/capability foundations; full lifecycle open |
| 13 | Communication | Notices, announcements, messaging, notification preferences, delivery status, templates, audience/tenant targeting and durable event-driven delivery. | PLANNED — operational lifecycle not verified |
| 14 | Reporting and Analytics | Authorized institutional/academic reports, filters, exports, scheduled delivery, data freshness/provenance and privacy-safe aggregation. | PLANNED — operational lifecycle not verified |
| 15 | PWA and Offline Experience | Install/update lifecycle, service-worker cache policy, offline-safe shell, IndexedDB persistence, encrypted/scope-bound data, durable sync queues, conflict handling and recovery. | PARTIAL — PWA shell/install foundations; offline sync and conflict lifecycle open |
| 16 | Device SDK and Integrations | Trusted-device enrollment/revocation, device posture/capabilities, SDK contracts, provider adapters, webhooks, durable events, developer APIs, hosting/payment integrations and observability. | PARTIAL — device/PWA/integration foundations; trusted-device and full adapter lifecycles open |

## Shared completion gates

A workstream is complete only when every in-scope atomic module has evidence for all applicable gates:

1. **User journey:** real workflows for supported personas and the complete lifecycle (create/read/update/publish/approve/close/reopen/revoke or equivalent transitions).
2. **Real integration:** deployed API contracts and authoritative persistence; no mock success, hard-coded institutional records or UI-only mutation.
3. **Security:** authenticated principal, tenant isolation, server-side RBAC/ABAC, privileged step-up where required, input validation, secret boundaries and audit evidence.
4. **Reliability:** idempotency, optimistic concurrency, retry/recovery, stale-response protection and explicit failure states where relevant.
5. **Verification:** unit/component tests, HTTP/MongoDB replica-set integration tests, cross-tenant negative tests, browser end-to-end acceptance and accessibility checks.
6. **Operations:** deployment/runtime configuration, health/readiness, telemetry, backup/recovery and runbooks appropriate to the workflow.
7. **Documentation:** synchronized atomic module catalogue, coverage matrix, roadmap, API contracts and operator/user guidance.
8. **Release evidence:** exact-head typecheck, production build, PWA build, full test suite, CodeQL, Dependency Review and repository governance checks.

A route, card, screen, scaffold, catalogue entry, test fixture, static deployment or partial API connection is not a completed workflow. Report implementation separately from verification. Do not mark a module or workstream complete based on a green build alone.

## Workstream 01 implementation record

Branch: `workstream/01-application-shell`

- Added an application-level workspace tab strip, preserving the existing sidebar catalogue and approved navigation.
- Selecting a workspace opens/reuses a tab and updates the shareable `workspace` URL while preserving unrelated query parameters and the hash.
- Browser history restores the selected workspace and makes it available as a tab.
- Users can close inactive or active tabs; closing the active tab selects the adjacent remaining tab; the final open tab cannot be closed.
- Added accessible tab/tablist/tabpanel semantics, selected-state announcements, focus-visible styling and narrow-screen horizontal scrolling.
- Added component tests and application-shell lifecycle tests.

**Verification status:** EXACT-HEAD CI PASSED for commit `745870b3fea2fd8825c7f29c8b8e6fae0588999d`: ULMS CI (including verify and MongoDB replica-set jobs), CodeQL, dependency vulnerability audit and repository governance all succeeded. Browser accessibility and live authenticated lifecycle acceptance remain outstanding; therefore Workstream 01 remains IN PROGRESS, not complete.

## Execution policy

Work in the order above while implementing prerequisite fixes ahead of dependent journeys. Within each workstream, prioritize dependency blockers and complete vertical slices through UI, API, authorization, persistence, audit, tests and synchronized documentation. Preserve the approved interface and MongoDB-native architecture. Reconcile source-repository additions against canonical code before porting; never overwrite newer work or duplicate a merged slice. Update atomic module statuses only with exact implementation and verification evidence.


## Workstream 02 implementation record — authentication and identity

Branch: `workstream/02-authentication-identity`

- Hardened OIDC discovery and authorization-code token exchange with exact issuer matching, strict HTTPS endpoint validation, credential-free requests, cache disabled and redirect rejection.
- Added bounded RS256/JWKS ID-token signature verification with issuer, audience, authorized-party, expiration, issued-at, not-before and nonce validation.
- Bounded token/JWKS input and rejected unsupported algorithms, malformed key sets, unknown key IDs and malformed token responses.
- Added cryptographic regression coverage for signature tampering, issuer/audience/nonce/time/azp and JWKS failures.
- Workstream remains **IN PROGRESS**: MFA/step-up, recovery, identity provisioning, complete session revocation and cross-client invalidation, tenant-membership lifecycle, browser acceptance and live authenticated deployment remain outstanding.

**Verification rule:** each repository's exact PR head must pass its own typecheck, tests, production/PWA build, MongoDB replica-set integration, CodeQL, dependency review and governance checks. Green checks in the other repository are not substitutes.
