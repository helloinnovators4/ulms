# ULMS Documentation — Canonical Register and Supplemental Source Packs

  [Implementation Phase 01 — Tenant Safe MongoDB Foundation](ULMS-Implementation-Phase-01-Tenant-Safe-MongoDB-Foundation.md) — MongoDB lifecycle, restricted tenant-scoped collection operations, readiness semantics, automated tests, and explicit security limitations.
- [Implementation Phase 02 — OIDC Authentication and Tenant Membership](ULMS-Implementation-Phase-02-OIDC-Authentication-and-Tenant-Membership.md) — provider-neutral JWT/JWKS verification, bearer guard, active membership checks, tenant context, configuration, and remaining authorization gates.
- [Implementation Phase 03 — Deny-by-Default Authorization Foundation](ULMS-Implementation-Phase-03-Deny-by-Default-Authorization.md) — provider-neutral RBAC/ABAC policy contract, resource-level guard, deny-overrides, tests, and explicit limits.
- [Implementation Phase 04 — Trusted Request-Scoped Tenant Context](ULMS-Implementation-Phase-04-Trusted-Request-Scoped-Tenant-Context.md) — request-scoped membership capability, tenant-context-only repository factory, read-only membership selection, and security tests.
- [Implementation Phase 05 — Tenant Membership Schema and Migration Governance](ULMS-Implementation-Phase-05-Tenant-Membership-Schema-and-Migrations.md) — explicit versioned migration runner, membership schema validation, duplicate-data preflight, and tenant-local unique indexes.
- [Implementation Phase 06 — Tenant Audit Evidence Foundation](ULMS-Implementation-Phase-06-Tenant-Audit-Evidence-Foundation.md) — trusted tenant attribution, append-only application write boundary, schema migration, and integrity digest with explicit limitations.
- [Implementation Phase 07 — Tenant Security-Event Instrumentation](ULMS-Implementation-Phase-07-Tenant-Security-Event-Instrumentation.md) — synchronous membership-selection and authorization-decision evidence with fail-closed audit persistence.
- [Implementation Phase 08 — Platform Authentication Audit Context](ULMS-Implementation-Phase-08-Platform-Authentication-Audit-Context.md) — separate platform-scoped OIDC authentication success/failure evidence, strict schema migration, and fail-closed identity establishment.
- [Implementation Phase 09 — Tenant Membership Selection Failure Audit](ULMS-Implementation-Phase-09-Tenant-Membership-Selection-Failure-Audit.md) — privacy-safe platform evidence for invalid, missing, ambiguous, and unavailable membership selection.
- [Implementation Phase 13 — MAC/MAD Privileged-Action Audit Foundation](ULMS-Implementation-Phase-13-MAC-MAD-Privileged-Action-Audit.md) — bounded, integrity-protected platform administrator action evidence and additive schema migration.

This directory contains the canonical DOC-001–DOC-122 register and source-preserved supplemental specifications. The source contains 106 supplemental detailed sections originally numbered DOC-017–DOC-122; these are distinguished as SUPP-DOC-017–SUPP-DOC-122 and must not be confused with canonical document IDs. Legacy standalone paths DOC-073.md–DOC-122.md are retained for compatibility, but their contents are supplemental.
- [SUPP-DOC-073 — Academic Structure and Institutional Governance](DOC-073.md)
- [SUPP-DOC-074 — Academic Calendar and Term Management](DOC-074.md)
- [SUPP-DOC-075 — Curriculum and Program Management](DOC-075.md)
- [SUPP-DOC-076 — Course Catalog and Course Lifecycle](DOC-076.md)
- [SUPP-DOC-077 — Enrollment, Registration, and Rosters](DOC-077.md)
- [SUPP-DOC-078 — Learning Delivery and Course Spaces](DOC-078.md)
- [SUPP-DOC-079 — Learning Content and Activity Management](DOC-079.md)
- [SUPP-DOC-080 — Assessment and Examination Management](DOC-080.md)
- [SUPP-DOC-081 — Gradebook, Results, and Academic Records](DOC-081.md)
- [SUPP-DOC-082 — Attendance and Participation](DOC-082.md)
- [SUPP-DOC-083 — Student Progression, Completion, and Graduation](DOC-083.md)
- [SUPP-DOC-084 — Learning Support and Student Case Management](DOC-084.md)
- [SUPP-DOC-085 — Messaging and Course Discussions](DOC-085.md)
- [SUPP-DOC-086 — Notifications and User Preferences](DOC-086.md)
- [SUPP-DOC-087 — Timetabling and Scheduling](DOC-087.md)
- [SUPP-DOC-088 — Resource and Facility Booking](DOC-088.md)
- [SUPP-DOC-089 — Integration Catalog and Provider Adapters](DOC-089.md)
- [SUPP-DOC-090 — Standards and Interoperability](DOC-090.md)
- [SUPP-DOC-091 — Tenant Lifecycle and Isolation](DOC-091.md)
- [SUPP-DOC-092 — Identity, Authentication, and Session Management](DOC-092.md)
- [SUPP-DOC-093 — Authorization, RBAC, and ABAC](DOC-093.md)
- [SUPP-DOC-094 — MAC and MAD Administration](DOC-094.md)
- [SUPP-DOC-095 — Audit, Evidence, and Administrative Accountability](DOC-095.md)
- [SUPP-DOC-096 — Privacy, Consent, and Data Governance](DOC-096.md)
- [SUPP-DOC-097 — Security Threat Model and Controls](DOC-097.md)
- [SUPP-DOC-098 — Secure Development and Dependency Management](DOC-098.md)
- [SUPP-DOC-099 — API Design and Contract Governance](DOC-099.md)
- [SUPP-DOC-100 — Data Model, Indexing, and Migration Governance](DOC-100.md)
- [SUPP-DOC-101 — Backup, Restore, and Disaster Recovery](DOC-101.md)
- [SUPP-DOC-102 — Observability and Service Health](DOC-102.md)
- [SUPP-DOC-103 — Incident Response and Security Operations](DOC-103.md)
- [SUPP-DOC-104 — Performance, Capacity, and Resilience](DOC-104.md)
- [SUPP-DOC-105 — Accessibility and Inclusive Design](DOC-105.md)
- [SUPP-DOC-106 — Localization, Time, and Regionalization](DOC-106.md)
- [SUPP-DOC-107 — AI Gateway and Model Provider Governance](DOC-107.md)
- [SUPP-DOC-108 — Governed Agents and Tool Execution](DOC-108.md)
- [SUPP-DOC-109 — AI Evaluation, Safety, and Monitoring](DOC-109.md)
- [SUPP-DOC-110 — Analytics, Reporting, and Data Products](DOC-110.md)
- [SUPP-DOC-111 — Marketplace and Extension Governance](DOC-111.md)
- [SUPP-DOC-112 — Developer Platform and SDK Governance](DOC-112.md)
- [SUPP-DOC-113 — Environment and Configuration Management](DOC-113.md)
- [SUPP-DOC-114 — CI/CD and Release Engineering](DOC-114.md)
- [SUPP-DOC-115 — Frontend and PWA Delivery](DOC-115.md)
- [SUPP-DOC-116 — Backend Services and Worker Operations](DOC-116.md)
- [SUPP-DOC-117 — MongoDB Operations and Data Protection](DOC-117.md)
- [SUPP-DOC-118 — Object Storage and File Lifecycle](DOC-118.md)
- [SUPP-DOC-119 — Hosting and Cloud Operations](DOC-119.md)
- [SUPP-DOC-120 — Offline Mode, Synchronization, and Device Bridge](DOC-120.md)
- [SUPP-DOC-121 — Quality Assurance, Acceptance, and Readiness Gates](DOC-121.md)
- [SUPP-DOC-122 — Service Lifecycle, Governance, and Continuous Improvement](DOC-122.md)

## Identifier collision and canonical DOC-017–DOC-122 status

The chronological master register reserves DOC-017–DOC-122 for different titles than the supplemental architecture/UX/engineering/governance and academic/learning/security/operations sections in the source. Supplemental content is labelled SUPP-DOC-017–SUPP-DOC-122 in the consolidated master. The standalone files linked above are SUPP-DOC-073–SUPP-DOC-122; their legacy filenames are retained for source-path compatibility. Canonical DOC-017–DOC-122 detailed specifications remain OPEN; do not treat supplemental documents as substitutes without approved reconciliation.

- [Complete 106-document source-ID crosswalk and no-omission register](ULMS-Source-ID-Reconciliation.md)

## Traceability

- [Requirement-to-Evidence Traceability Register — canonical DOC-001–DOC-122](ULMS-Requirement-to-Evidence-Traceability-Register.md)
- [Source Identifier Reconciliation — complete 106-row canonical/supplemental crosswalk](ULMS-Source-ID-Reconciliation.md)

## Execution control

- [Execution Closure Register — work packages, dependencies, statuses, and evidence rules](ULMS-Execution-Closure-Register.md)

## Master documentation pack

- [Consolidated Master Documentation Programme (DOC-001–DOC-122)](ULMS-Master-Documentation-Programme.md)
- [Master Documentation Audit and Closure Findings](ULMS-Master-Documentation-Audit.md)

## Architecture and audit documents

- [ULMS Architecture Baseline](ULMS-Architecture-Baseline.md)
- [ULMS Requirements Traceability Baseline](ULMS-Requirements-Traceability-Baseline.md)
- [ULMS Domain Architecture and Threat Model](ULMS-Domain-Architecture-and-Threat-Model.md)
- [Current Repository Audit and Implementation Blockers](ULMS-Repository-Audit-and-Implementation-Blockers.md)
- [Audit Closure and Delivery Plan](ULMS-Audit-Closure-and-Delivery-Plan.md)
- [MAC and MAD — Core Platform Component Definition](ULMS-MAC-MAD-Core-Platform-Definition.md)

## Requirement extraction artifacts

- [Source requirement and acceptance-criteria traceability (CSV)](ULMS-Source-Requirement-Traceability.csv) — 733 initially extracted list statements, verbatim, with reconciled source IDs (`DOC-001`–`DOC-016` and `SUPP-DOC-017`–`SUPP-DOC-122`), preserved legacy IDs, section/line provenance, and open design, implementation, test, and evidence statuses; this is not complete requirement decomposition.
- [Source extraction coverage (CSV)](ULMS-Source-Extraction-Coverage.csv) — coverage row for all 122 reconciled source IDs; preserves legacy IDs, explicitly flags documents with no matching list under scanned requirement/acceptance headings, and must reconcile exactly to the extracted-statement counts.

- [Implementation Phase 10 — Separate MongoDB Migration Identity](ULMS-Implementation-Phase-10-Separate-MongoDB-Migration-Identity.md) — require a dedicated migration URI and keep elevated schema migration credentials out of the API runtime.

## Implementation Phase 09 — Failed Tenant Membership Selection Audit

- [Phase 09 implementation record](ULMS-Implementation-Phase-09-Failed-Tenant-Membership-Audit.md) — platform-scoped evidence for failed tenant selection, privacy-safe reason codes, fail-closed persistence, and immutable migration evolution.

- [Implementation Phase 10 — Separate MongoDB Migration Identity](ULMS-Implementation-Phase-10-Separate-MongoDB-Migration-Identity.md) — dedicated migration credentials, never falling back to runtime credentials.
- [Implementation Phase 11 — Request-Scoped Tenant Isolation Verification](ULMS-Implementation-Phase-11-Request-Scoped-Tenant-Isolation-Verification.md) — concurrent HTTP-level request-scope isolation test.
- [Implementation Phase 12 — Effective MongoDB Audit Privilege Verification](ULMS-Implementation-Phase-12-Effective-MongoDB-Audit-Privileges.md) — live effective-privilege verifier for append-only runtime audit access.
- [Implementation Phase 13 — MAC/MAD Privileged-Action Audit Foundation](ULMS-Implementation-Phase-13-MAC-MAD-Privileged-Action-Audit.md) — platform administrator event contract, integrity coverage, and migration.
- [Implementation Phase 14 — Platform Admin Authorization and Approval Gates](ULMS-Implementation-Phase-14-Platform-Admin-Authorization-and-Approval.md) — independent platform grants, OIDC MFA step-up, one-time dual-actor approval enforcement, and strict persistence collections.
- [Implementation Phase 15 — Platform Approval Issuance and Decision](ULMS-Implementation-Phase-15-Platform-Approval-Issuance-and-Decision.md) — bounded pending approval requests, distinct MFA approver permission, atomic decision transition, and migration `202611290004`.

- [Implementation Phase 16 — Platform Administrator Grant Lifecycle](ULMS-Implementation-Phase-16-Platform-Administrator-Grant-Lifecycle.md) — dual-approved grant issue/suspend/revoke/renew workflows, transactionally coupled success audit evidence, and strict migration `202611290005`.
- [Implementation Phase 17 — MAC Demo Data Governance](ULMS-Implementation-Phase-17-MAC-Demo-Data-Governance.md) — isolated synthetic test fixtures, MAC-oriented dataset inventory, approved enable/disable, hide/unhide and remove controls, and transactionally coupled audit evidence. No production seeding or MAC routes are enabled.
- [Implementation Phase 18 — Platform Approval Audit Coupling](ULMS-Implementation-Phase-18-Platform-Approval-Audit-Coupling.md) — transactionally coupled approval request, approval, rejection and one-time consumption audit events; strict migration `202611290007`. No privileged routes are enabled.
- [Implementation Phase 19 — Platform Admin Bootstrap Readiness](ULMS-Implementation-Phase-19-Platform-Admin-Bootstrap-Readiness.md) — defines fail-closed out-of-band bootstrap, independent grant-manager/approver, rotation, recovery, and operational acceptance controls. This is a design foundation only; no bootstrap path or grant is provisioned.
- [Implementation Phase 20 — Platform Admin Grant Inventory](ULMS-Implementation-Phase-20-Platform-Admin-Grant-Inventory.md) — adds an internal, read-only, MFA- and grant-manager-authorized inventory with bounded filters, cursor pagination, explicit metadata projection, strict audit migration `202611290008`, and audited access. No route/UI is enabled.
- [Implementation Phase 21 — MAC Demo Data Management API](ULMS-Implementation-Phase-21-MAC-Demo-Data-Management-API.md) — authenticated MAC API endpoints for isolated demo-data inventory, independently approved create/enable/disable/hide/unhide/remove operations; PR #26 merged, CI run [46233931980](https://github.com/helloinnovators4/ulms/actions/runs/46233931980) passed.
- [Implementation Phase 22 — MAC Standard Demo Fixture Catalog](ULMS-Implementation-Phase-22-MAC-Standard-Demo-Fixtures.md) — MFA- and permission-protected standard synthetic fixture manifest, audited template access, fresh dataset identifiers, and no-persistence behavior.
- [Implementation Phase 23 — MAC Demo Data Governance Console](ULMS-Implementation-Phase-23-MAC-Demo-Data-Governance-Console.md) — responsive MAC dataset inventory, fixture preview, independent approval workflow, and approved lifecycle controls; OIDC session provider integration is delivered in Phase 24.
- [Implementation Phase 24 — OIDC Web Session Provider](ULMS-Implementation-Phase-24-OIDC-Web-Session-Provider.md) — browser authorization-code PKCE, state/nonce validation, JWKS-backed ID-token verification, in-memory access-token session, and MAC console integration.
- [Implementation Phase 25 — MAC Navigation and Tenant Demo-Fixture Consumer](ULMS-Implementation-Phase-25-MAC-Navigation-and-Tenant-Fixture-Consumer.md) — MAC/tenant workspace navigation, verified tenant membership, read-only consumption of enabled visible synthetic datasets, deny-by-default policy checks and tenant audit evidence.
- [Implementation Phase 26 — Tenant-Scoped Authorization Policy Provider](ULMS-Implementation-Phase-26-Tenant-Scoped-Authorization-Policy-Provider.md) — read-only tenant/action/resource/effective-window policy lookup, strict policy registry migration 202611290009, deny-by-default behavior and provider/migration tests; PR #36 merged with all six CI gates passing.
- [Implementation Phase 27 — Trusted Tenant Authorization Target Loader](ULMS-Implementation-Phase-27-Trusted-Tenant-Authorization-Target-Loader.md) — merged trusted tenant authorization target loader; resource identifiers resolved against verified tenant context and persisted dataset state, fail-closed consumption and DENY-first policy lookup. PR #38 merged with all CI gates passing.
- [Implementation Phase 28 — Authorization Evaluation Outcome Audit](ULMS-Implementation-Phase-28-Authorization-Evaluation-Outcome-Audit.md) — merged explicit SUCCESS/DENIED/FAILURE evaluation outcomes, failure-specific tenant audit evidence and HTTP 503 on policy-provider failure; PR #44 and all six CI gates passed.
- [Implementation Phase 29 — Trusted Tenant Membership Target Loader](ULMS-Implementation-Phase-29-Trusted-Tenant-Membership-Target-Loader.md) — merged current-membership target loader derives actor/tenant from verified context, verifies persisted membership ID, roles and effective window; PR #49 and all six CI gates passed.
- [Implementation Phase 30 — Platform Admin Authorization Outcome Audit](ULMS-Implementation-Phase-30-Platform-Admin-Authorization-Outcome-Audit.md) — merged typed SUCCESS/DENIED/FAILURE and fail-closed audit semantics to MAC/platform-admin authorization; strict audit schema migration `202611290010`; PR #58 and all six CI gates passed; subsequent runtime-input hardening rejects malformed operation, target and clock values before database access. Runtime-input hardening PR #65 and all six CI gates passed.
- [Implementation Phase 31 — MAD Read-Only Operations Overview](ULMS-Implementation-Phase-31-MAD-Read-Only-Operations-Overview.md) — merged protected aggregate overview API; OIDC, recent MFA, `audit.read`, fixed target, bounded read-only counts and fail-closed audit. PR #71 and all six CI gates passed.
- [Implementation Phase 32 — MAD Read-Only Overview UI](ULMS-Implementation-Phase-32-MAD-Read-Only-Overview-UI.md) — merged authenticated MAD workspace using the in-memory OIDC token; GET-only refresh, strict payload validation, aggregate-only metrics and no demo-data mutation. PR #73 and all six CI gates passed.
- [Implementation Phase 33 — Verified Tenant Context-Bound Collection Boundary](ULMS-Implementation-Phase-33-Verified-Tenant-Collection-Boundary.md) — merged; tenant-scoped MongoDB repositories derive tenant scope only from an established request context, rejecting raw tenant-string construction. PR #77 and both current-head CI runs passed all six gates.
- [Implementation Phase 34 — Trusted Institutional Resource Target Loading](ULMS-Implementation-Phase-34-Trusted-Institutional-Resource-Target-Loading.md) — merged PR #80; strict tenant-owned resource registry, migration `202611290011`, verified-context lookup, allowlisted policy attributes; CI run [46286979543](https://github.com/helloinnovators4/ulms/actions/runs/46286979543) passed all six gates.
- [Implementation Phase 35 — Authorization Policy Rule Integrity](ULMS-Implementation-Phase-35-Authorization-Policy-Rule-Integrity.md) — rejects malformed persisted policy rules as typed evaluation FAILURE; invalid rules cannot be silently ignored beside an ALLOW rule. merged PR [#82](https://github.com/helloinnovators4/ulms/pull/82), merge commit `f77576c0211fdba96d0218de3c370920379cedf3`; CI run [46288069983](https://github.com/helloinnovators4/ulms/actions/runs/46288069983) passed all six gates.
- [Implementation Phase 36 — Controlled Tenant Authorization Policy Provisioning](ULMS-Implementation-Phase-36-Controlled-Tenant-Policy-Provisioning.md) — internal MAC policy approval and exact-target provisioning foundation; policy replacement and integrity-protected audit are transactionally coupled; PR [#83](https://github.com/helloinnovators4/ulms/pull/83) merged as `b396bcffbd365341c05ef94cd93cd6c1add51b32`; CI runs [46297080749](https://github.com/helloinnovators4/ulms/actions/runs/46297080749) and [46297113475](https://github.com/helloinnovators4/ulms/actions/runs/46297113475) passed all six gates; no new route or automatic seeding.
- [Implementation Phase 37 — MAC Authorization Policy Management API](ULMS-Implementation-Phase-37-MAC-Authorization-Policy-Management-API.md) — OIDC-authenticated MAC-only policy approval request, policy-scoped independent decision and exact approved policy application; PR [#86](https://github.com/helloinnovators4/ulms/pull/86) merged as `c98b217cb384f3b92e5232fb9071e470e66f1640`; CI runs [46298673383](https://github.com/helloinnovators4/ulms/actions/runs/46298673383) and [46298679596](https://github.com/helloinnovators4/ulms/actions/runs/46298679596) passed all six gates.
- [Implementation Phase 38 — MAC Authorization Policy Management Console](ULMS-Implementation-Phase-38-MAC-Authorization-Policy-Management-Console.md) — Authenticated MAC workspace for tenant policy request, independent approval and exact-payload application; PR [#87](https://github.com/helloinnovators4/ulms/pull/87) merged as `7e16a218e729ad59da52f5b83f13ac1c0efb86e1`; CI runs [46357622836](https://github.com/helloinnovators4/ulms/actions/runs/46357622836) and [46357640034](https://github.com/helloinnovators4/ulms/actions/runs/46357640034) passed all six gates.
- [Implementation Phase 39 — Accurate Privileged Inventory Read Audit Outcomes](ULMS-Implementation-Phase-39-Accurate-Privileged-Inventory-Read-Audit-Outcomes.md) — Typed SUCCESS/DENIED/FAILURE evidence for MAC demo-data/template and platform grant inventory reads; PR [#90](https://github.com/helloinnovators4/ulms/pull/90) merged as `8df2c561e3768b29d90839a83f37a7dcecf9cf1f`; CI run [46358699899](https://github.com/helloinnovators4/ulms/actions/runs/46358699899) passed all six gates.
- [Implementation Phase 40 — Bounded MAC Platform Audit Read Workspace](ULMS-Implementation-Phase-40-Bounded-MAC-Platform-Audit-Read.md) — MAC-only bounded, integrity-verified, fail-closed audit reads; PR [#92](https://github.com/helloinnovators4/ulms/pull/92) merged as `c9becef8bc96c2416afe4eec0a55bb4c2ab9e055`; CI run [46360163382](https://github.com/helloinnovators4/ulms/actions/runs/46360163382) passed all six gates.
- [Implementation Phase 41 — Audit-Read Request Correlation](ULMS-Implementation-Phase-41-Audit-Read-Request-Correlation.md) — Propagates server-generated request IDs into SUCCESS/FAILURE audit-of-audit evidence; PR [#94](https://github.com/helloinnovators4/ulms/pull/94) merged as `ae91870a05bab9ca19837395cee780bdba23bc7f`; CI run [46362062331](https://github.com/helloinnovators4/ulms/actions/runs/46362062331) passed all six gates.
- [Implementation Phase 42 — Bounded MAC Audit Export](ULMS-Implementation-Phase-42-Bounded-MAC-Audit-Export.md) — MAC-only, approval-separated bounded audit export; PR [#98](https://github.com/helloinnovators4/ulms/pull/98) merged as `b5f7ab4d03fd0191ca8bba6098357e90b971cfac`; CI run [46363658736](https://github.com/helloinnovators4/ulms/actions/runs/46363658736) passed all six gates.

- [Implementation Phase 57 — Student Identity-Aware Academic Workspace UI](ULMS-Phase-57-Student-Identity-Aware-Academic-Workspace-UI.md) — adds a separately authorized identity-loading action and validated privacy-safe student labels to the Academic Gradebook workspace while preserving immutable enrolment-keyed results; PR [#129](https://github.com/helloinnovators4/ulms/pull/129) merged as `265f17c52d28670cbc0173bf0ceb7cdc60172cf4`; CI run [46383477844](https://github.com/helloinnovators4/ulms/actions/runs/46383477844) passed.
- [Implementation Phase 56 — Trusted Student Identity Projection](ULMS-Phase-56-Trusted-Student-Identity-Projection.md) — adds a strict tenant-scoped student resource extension and separately authorized, audited roster identity projection; PR [#127](https://github.com/helloinnovators4/ulms/pull/127) merged as `f35c03f03c520e5edbdb62d6b4b2910382d57547`; CI runs [46381815657](https://github.com/helloinnovators4/ulms/actions/runs/46381815657) and [46381825276](https://github.com/helloinnovators4/ulms/actions/runs/46381825276) passed all required gates.
- [Implementation Phase 55 — Immutable Result Snapshot Workspace UI](ULMS-Phase-55-Immutable-Result-Snapshot-Workspace-UI.md) — adds authenticated snapshot creation and integrity-verified history to the approved Academic Gradebook workspace; PR [#125](https://github.com/helloinnovators4/ulms/pull/125) merged as `12dd30e47799d101cb2194bc3476a82ec4054d6a`; CI runs [46379852470](https://github.com/helloinnovators4/ulms/actions/runs/46379852470) and [46379860722](https://github.com/helloinnovators4/ulms/actions/runs/46379860722) passed all six gates.
- [Implementation Phase 54 — Immutable Academic Course Result Snapshots](ULMS-Phase-54-Immutable-Academic-Course-Result-Snapshots.md) — adds append-only course-result snapshots containing source assessment IDs, exact grading-scheme version and band definitions, result rows and SHA-256 integrity verification; PR [#123](https://github.com/helloinnovators4/ulms/pull/123) merged as `c9c0b229709a26284fec52e32a760a109d638a0d`; CI runs [46379238342](https://github.com/helloinnovators4/ulms/actions/runs/46379238342) and [46379248450](https://github.com/helloinnovators4/ulms/actions/runs/46379248450) passed all six gates.
- [Implementation Phase 53 — Active Grading Scheme Mapping in Course Results](ULMS-Phase-53-Active-Grading-Scheme-Result-Mapping.md) — maps weighted results using the active versioned institutional scale, returns exact scheme provenance, and shows grade/grade-point in the academic workspace; PR [#121](https://github.com/helloinnovators4/ulms/pull/121) merged as `fba748c3d12ed1534b216cbb55be3d8645f30142`; CI runs [46378489706](https://github.com/helloinnovators4/ulms/actions/runs/46378489706) and [46378497731](https://github.com/helloinnovators4/ulms/actions/runs/46378497731) passed all six gates.
- [Implementation Phase 52 — Grading Scheme Activation and Retirement Lifecycle](ULMS-Phase-52-Grading-Scheme-Activation-Retirement-Lifecycle.md) — adds transactional activation/retirement, enforces one active version per course offering, extends strict MongoDB validation and exposes lifecycle controls in the workspace; PR [#119](https://github.com/helloinnovators4/ulms/pull/119) merged as `bd3cf3c6ddeabce9229b1d78b084444843badc3d`; CI runs [46377691594](https://github.com/helloinnovators4/ulms/actions/runs/46377691594) and [46377698600](https://github.com/helloinnovators4/ulms/actions/runs/46377698600) passed all six gates.
- [Implementation Phase 51 — Institutional Grading Scheme Workspace UI](ULMS-Phase-51-Institutional-Grading-Scheme-Workspace-UI.md) — adds authenticated loading and creation of immutable grading-scheme drafts, displays grade bands and version status, and clears data on tenant/course context changes; PR [#117](https://github.com/helloinnovators4/ulms/pull/117) merged as `4acc9f8022543e70e7309d9e719c08c3f8fe28d1`; CI run [46376775608](https://github.com/helloinnovators4/ulms/actions/runs/46376775608) passed all six gates.
- [Implementation Phase 50 — Versioned Institutional Grading Scheme Registry](ULMS-Phase-50-Versioned-Institutional-Grading-Scheme-Registry.md) — tenant-scoped immutable draft grading-scheme versions, validated grade bands, unique versioning and audited read/create APIs; PR [#115](https://github.com/helloinnovators4/ulms/pull/115) merged as `6f617c629e2bd05d8910072c740177daf752c1fb`; CI run [46376197059](https://github.com/helloinnovators4/ulms/actions/runs/46376197059) passed all six gates.
- [Implementation Phase 49 — Weighted Course Results Workspace UI](ULMS-Phase-49-Weighted-Course-Results-Workspace-UI.md) — adds a privacy-safe weighted course-results panel to the approved Academic Gradebook workspace, validates bounded API responses and clears results when tenant/course context changes; PR [#113](https://github.com/helloinnovators4/ulms/pull/113) merged as `e89355ef447dccc321c23cbbba09183417823854`; CI runs [46374934803](https://github.com/helloinnovators4/ulms/actions/runs/46374934803) and [46374942087](https://github.com/helloinnovators4/ulms/actions/runs/46374942087) passed all six gates.
- [Implementation Phase 48 — Weighted Course Results Calculation API](ULMS-Phase-48-Weighted-Course-Results.md) — calculates weighted results from fully published assessments, enforces 100% weights and complete active-roster score coverage, returns IDs only, and audits the calculation; PR [#111](https://github.com/helloinnovators4/ulms/pull/111) merged as `d9cf9885b342505a78166ca77c9fe3e37090418e`; CI run [46374288173](https://github.com/helloinnovators4/ulms/actions/runs/46374288173) passed all six gates.
- [Implementation Phase 47 — Grade Results Review and Moderation UI](ULMS-Phase-47-Grade-Results-Moderation-UI.md) — assessment submission, review, independent moderation, revision and publication UI; PR [#108](https://github.com/helloinnovators4/ulms/pull/108) merged as `39ad029fe5e4f662e0b41fea44d72846ff11f8d4`; CI run [46370784387](https://github.com/helloinnovators4/ulms/actions/runs/46370784387) passed all six gates.
- [Implementation Phase 46 — Grade Submission, Independent Moderation and Publication](ULMS-Phase-46-Grade-Submission-Moderation-Publication.md) — controlled submission, independent moderation, rejection/revision and publication workflow; PR [#106](https://github.com/helloinnovators4/ulms/pull/106) merged as `b94d6a77e112e1385132955c667e28a640cd10f3`; CI run [46369940780](https://github.com/helloinnovators4/ulms/actions/runs/46369940780) passed all six gates.
- [Implementation Phase 45 — Trusted Academic Course Roster Read](ULMS-Phase-45-Trusted-Academic-Course-Roster-Read.md) — bounded active-enrolment roster read and gradebook UI selection; PR [#104](https://github.com/helloinnovators4/ulms/pull/104) merged as `5f78026989f8f21efb0c66ab42d44ae121a019a1`; CI run [46368723831](https://github.com/helloinnovators4/ulms/actions/runs/46368723831) passed all six gates; returns IDs only, not student PII.
- [Implementation Phase 44 — Academic Gradebook Workspace UI](ULMS-Phase-44-Academic-Gradebook-Workspace-UI.md) — authenticated academic workspace for assessment listing, setup, opening and draft score entry; PR [#102](https://github.com/helloinnovators4/ulms/pull/102) merged as `d0597928d182ccad37a1d79e1c19ef021009e23c`; CI run [46367920357](https://github.com/helloinnovators4/ulms/actions/runs/46367920357) passed all six gates; not module completion.
- [Implementation Phase 43 — Academic Gradebook Foundation](ULMS-Phase-43-Academic-Gradebook-Foundation.md) — tenant-scoped academic API foundation: assessment setup, controlled opening, draft score entry, trusted course-offering/enrolment resolution, strict migrations, deny-by-default authorization and tenant audit. PR [#100](https://github.com/helloinnovators4/ulms/pull/100) merged as `27b3977fc3aa562fcddb2fd44e94ba0c3e64bc17`; CI run [46366668170](https://github.com/helloinnovators4/ulms/actions/runs/46366668170) passed all six gates. DOC-056 and DOC-057 remain FOUNDATION ONLY.
- [Approved Visual Design Baseline and Academic/Institutional Module Specifications](ULMS-Visual-Design-Baseline-and-Academic-Module-Specifications.md) — preserves the user-approved interface concept, shared shell, MAC/MAD distinction, conceptual layouts, responsive/accessibility rules, and expanded requirements for grade entry/results, transcripts, staff/faculty, finance, library, communication, reporting, and records management. This is a requirements/design document, not implementation evidence.

- [Implementation Phase 58 — Immutable Student Provenance in Academic Result Snapshots](ULMS-Phase-58-Immutable-Student-Provenance-in-Result-Snapshots.md) — merged additive strict-validator extension capturing verified active student-resource provenance inside immutable snapshot hashes without exposing internal identity keys in standard snapshot responses; PR [#131](https://github.com/helloinnovators4/ulms/pull/131) merged as `5d6c0a3280633aeb774c37cb724e30b4c02c200f`; CI runs [46385248137](https://github.com/helloinnovators4/ulms/actions/runs/46385248137) and [46385240491](https://github.com/helloinnovators4/ulms/actions/runs/46385240491) passed all required gates.

- [Implementation Phase 59 — Student Academic Result History API](ULMS-Phase-59-Student-Academic-Result-History-API.md) — merged separately authorized and bounded tenant-scoped academic-history endpoint using integrity-verified immutable snapshots; only the requested student's result rows are returned, with student self-service explicitly not enabled. PR [#133](https://github.com/helloinnovators4/ulms/pull/133) merged as `eb0245c3fe7d2082c4ff8d6283d5d7d02fe46301`; CI runs [46386366318](https://github.com/helloinnovators4/ulms/actions/runs/46386366318) and [46386357911](https://github.com/helloinnovators4/ulms/actions/runs/46386357911) passed all required gates.

- [Implementation Phase 60 — Student Academic History Workspace UI](ULMS-Phase-60-Student-Academic-History-Workspace-UI.md) — merged staff-facing history panel using the separately authorized API, strict response validation, peer-result exclusion and tenant-context clearing; student self-service remains disabled. PR [#135](https://github.com/helloinnovators4/ulms/pull/135) merged as `81c319bfb0d477d2fdcfc968318d1c717fe46510`; CI runs [46387190423](https://github.com/helloinnovators4/ulms/actions/runs/46387190423) and [46387181473](https://github.com/helloinnovators4/ulms/actions/runs/46387181473) passed all required gates.

## Module delivery and roadmap status

- [ULMS Module Delivery Register](ULMS-Module-Delivery-Register.md) — authoritative 32-entry functional/platform module inventory, evidence-based built/partial/remaining counts, per-module status, counting rules and delivery waves. Technical foundation phases are tracked separately from completed product modules.

- [Phase 62 — Course Result Snapshot History Pagination](ULMS-Phase-62-Course-Result-Snapshot-History-Pagination.md) — merged through PR [#142](https://github.com/helloinnovators4/ulms/pull/142), with tenant/course-scoped keyset pagination, integrity-verified cursor anchors, bounded 50-snapshot pages and Gradebook load-more UI; both latest-head CI runs passed all six required gates.
- [Phase 63 — Institutional Course-Result Release Governance](ULMS-Phase-63-Institutional-Course-Result-Release-Governance.md) — implementation in progress; tenant-scoped immutable release events, independent approval, atomic state/event/audit transactions, idempotency, supersession/revocation, and verified released-results reads. Transcript issuance remains blocked; module counts unchanged.
- [Phase 61 — Student Academic History Cursor Pagination](ULMS-Phase-61-Student-Academic-History-Cursor-Pagination.md) — merged tenant-scoped keyset pagination, integrity-verified cursor anchors, strict cursor input validation, 100/101 page-boundary coverage and staff-facing Gradebook load-more UI. PRs [#137](https://github.com/helloinnovators4/ulms/pull/137) and [#139](https://github.com/helloinnovators4/ulms/pull/139) merged; all six required CI gates passed.
