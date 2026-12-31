# ULMS 91-module frontend coverage and readiness matrix

**Baseline:** Active enrolment register accessibility (PR #483) merged and exact-head CI-verified (2026-12-15);  Institutional resource register accessibility (PR #482) merged and exact-head CI-verified (2026-12-15);  Admissions, course catalogue, course offering and curriculum register accessibility (PR #481) merged and exact-head CI-verified (2026-12-15);  MAC demo-data lifecycle execution (PR #429) and MAC platform administrator grant inventory integration (PR #430), plus Learning student deadline-awareness and overdue submission gating (PR #436), protected instructor assignment closure lifecycle (PR #438), Learning assignment/submission/feedback workflow (PR #434), and MAC grant inventory search/filtering (PR #439), Learning assignment draft recovery (PR #441), faculty capability accuracy (PR #442), and student submission response integrity (PR #443), merged (2026-12-14); device persistent-storage confirmation (PR #423), academic organization lifecycle integration coverage (PR #431), Gradebook stale offering-selection reset after failed refresh (PR #418), and native PWA installation workflow (PR #424), including browser install-prompt handling and confirmed install-state reporting, are also merged; course/offering supporting-registry availability phase 185 (PR #414) and independent primary course/offering API availability phase 185 (PR #415), verified academic-term dependency register phase 186 (PR #416), and calendar-policy post-mutation refresh integrity phase 187 (PR #417) merged and CI-verified (2026-12-13); registrar enrolment availability and selected-register refresh integrity phase 183 (PR #412), independent curriculum prerequisite/history availability phase 184 (PR #413), student course-registration API availability correction phase 182 (PR #411), and MAC demo-data approval workflow phase 180 (PR #408) are also merged; PR #408's CodeQL check reported one new high-severity alert, which remains a separate security follow-up despite passing post-merge build, governance and TypeScript checks; Student self-service registration and withdrawal phase 168 (PR #382) and phase 160 registration, registrar enrolment and admissions workflows are also merged and CI-verified.  
**Active follow-up:** Device persistent-storage confirmation (PR #423) is merged; do not confuse browser persistence reporting with the still-unimplemented trusted-device enrollment and offline synchronization services. Continue tracking the separately recorded PR #408 CodeQL alert; do not infer module completion from merged regression coverage.  
**Merged implementation:** PR #429 adds the separately approved and independently executed MAC demo-data lifecycle (create, enable, disable, hide, unhide and remove) with fresh privileged MFA, transactionally coupled approval execution and integrity-hashed audit evidence; PR #430 connects the bounded, read-only platform administrator grant inventory to MAC with response validation, pagination and session-safe request cancellation. These are completed MAC slices, not completion of all privileged identity, tenant or platform operations. PR #434 adds the first tenant-scoped Learning & Teaching assignment vertical slice: assignment creation/publication, enrolled-student discovery, text submission/resubmission and instructor feedback/return. The Student Workspace links My learning and Assessments to this dedicated API-backed workspace; transcript/progression, student finance, library and student communications remain visibly pending. Student assignment discovery is additionally guarded against inactive or archived course offerings by resolving the authoritative active tenant offering register before querying assignments. This remains a partial Learning & Teaching workflow, not workstream completion.  
**Merged implementation:** Phase 195 (PR #441) preserves an instructor-created assignment draft when publication fails, validates draft and publish responses, and exposes a retry action so a transient publish failure does not lose the saved assignment. Phase 196 (PR #442) corrects faculty capability metadata: Learning spaces are marked partially API-backed for the assignment publishing/submission/resubmission/feedback slice, while broader course content, attendance, discussions and assessment-to-gradebook linkage remain explicitly pending. Phase 197 (PR #443) validates student submission mutation responses and assignment identity before updating local state; exact-head ULMS CI, CodeQL, dependency review and repository governance all passed before merge. These are bounded reliability/capability slices and do not change canonical module completion counts.
**Merged implementation:** Phase 209 (PR #463) validates MAC demo-data approval request responses as exact PENDING references, validates independent APPROVED/REJECTED decisions against the requested approval ID and decision, and validates requester status identity, lifecycle fields and canonical timestamps before changing UI state. The change passed exact-head ULMS CI, CodeQL, Dependency Review and repository governance before squash merge `95946a04c587ef09e3acb00a3b52d2924bc650cc` (2026-12-14).

**Source of truth:** `apps/web/src/module-catalog-data.ts` (91 canonical module records).  
**Purpose:** ensure every catalogue module has an identifiable frontend destination and that navigation coverage is never confused with a completed product workflow.

**Merged implementation:** Phase 194 (PR #439) adds accessible search across permission, administrator actor, issuer and grant reference, plus ACTIVE/SUSPENDED/REVOKED status filtering, clear-filters behavior, a no-match state and verified result counts to the bounded, read-only MAC platform grant inventory. Filtering is explicitly limited to the currently loaded server page; server pagination, recent-MFA authorization and session protections remain authoritative. No grant mutation controls or module completion status changes were introduced. Exact-head governance, dependency review, CodeQL and ULMS CI all passed before merge; merge commit `0d8494f71762e5988b36fa9716f10e87b19e1693` (2026-12-14).

## Executive status

- Canonical modules: **91**.
- Roadmap labels on the 2026-12-30 mainline catalogue checkpoint: **91 In progress**, **0 Planned**, **0 fully implemented and verified**. In Progress includes partial work; it is not acceptance.
- Workstreams: **16**.
- These labels are roadmap states, not proof of completed UI, API or acceptance criteria.
- All 91 module records are available through the searchable module catalogue and are grouped into their corresponding workspace scope.
- Module detail now resolves its canonical workstream to an existing operational workspace route. The catalogue exposes an explicit “Open workspace” action for each registered workstream; all 16 workstream-to-route mappings are covered by a Node regression test, and unknown workstreams fail closed rather than guessing a destination. This improves navigation traceability only; it does not mark a module workflow as implemented or API-connected.
- Role-based destinations and workspace navigation are present, including Student, Faculty, Academic Administration, University Management and Platform Operations.
- The University Overview now discovers the complete institutional workspace directory from the primary navigation registry, while keeping personal navigation, the module catalogue, MAC and MAD in their dedicated locations.
- The overview distinguishes API-backed functional slices (academic calendars, calendar policies, organizations, institutional resource registry, course catalogue/offering lifecycle, programme curriculum versions, registrar and authenticated student self-service enrolment, admissions intake/application and review, Gradebook assessment/result snapshots, institutional result release/history and student identity-link administration) from workspace foundations; MAC and MAD remain separately featured governance destinations.
- Automated frontend coverage checks validate all 54 application views against primary navigation and page metadata, all 43 generic domain workspace configurations, all 16 catalogue workstreams, and role/faculty/shortcut destination route integrity. These are navigation and scope safeguards, not workflow-completion evidence.
- Primary workspace navigation search indexes group headings, labels, route identifiers and each destination's descriptive text; regression tests cover descriptive matches and the application-level search-index wiring.
- The module catalogue reuses the tested domain-module filter for ID, name, workstream, dependency and acceptance-criteria search; changing filters clears stale selection, offers an explicit reset, and announces result counts accessibly.
- The Preferences workspace provides device-local comfortable/compact density and reduced-motion controls. Values are schema-normalized, safely persisted with storage-failure fallback, and applied through root presentation attributes only; they do not alter identity, tenant scope, permissions or institutional data.
- The academic calendar register supports client-side search across calendar name/year, policy code and term metadata, lifecycle filtering, explicit filter reset and accessible live result counts. It filters only the already-authorized tenant response; server-side tenant scoping remains authoritative.
- The academic calendar policy register supports client-side search across policy code/name, timezone and holiday codes/names, alongside server-backed lifecycle filtering, explicit reset, accessible result counts and a no-match state. All returned records remain tenant-scoped by the API.
- The academic organization hierarchy supports client-side search across organization name, code, type and parent identifier, plus type filtering, explicit reset and accessible result counts across active and archived views. Hierarchy and authorization rules remain server-enforced.
- The faculty role workspace is explicitly labelled as role-scoped navigation, not as proof of an authenticated session. Search and capability filters have accessible names; server authentication and domain permissions remain authoritative.
- Faculty and institutional role workspace discovery panels now expose a visible clear-filters action whenever search or capability filters are active, so users can restore the full destination list without first producing an empty result.
- The MAC platform audit console supports local search over already-loaded, integrity-verified events by action, outcome, actor, operation, target, reason, request and event identifiers. The UI explicitly states that search does not cover server pages that have not yet been loaded; server-side audit authorization and integrity verification are unchanged.
- The MAC demo-data inventory supports metadata-only search by dataset name/ID/environment and an explicit TEST/SANDBOX environment filter. The backend inventory read endpoint requires a verified platform-admin principal, signed recent MFA step-up and an active `platform.demo_data.manage` grant; it returns metadata only and transactionally audits decisions. The standard fixture-template endpoint returns a fresh in-memory TEST-only synthetic template under the same controls and does not persist or activate data. The approval workflow has server-owned, expiry-bound records, a metadata-only queue for independent approvers, separate `platform.demo_data.manage` and `platform.action.approve` grants, requester/approver separation, compare-and-set single decisions, requester-only status reads and transactional integrity-hashed audit events. The MAC console loads the independent queue, prevents local self-approval and lets requesters refresh their own decision status. Dataset creation/execution, enable/disable, hide/unhide and removal lifecycle endpoints were implemented in PR #429 with separate approval and execution, fresh privileged MFA, transaction-bound audit evidence and non-production safeguards. PR #463 hardens the frontend contract by validating pending request references, exact independent approval decisions and requester-owned status responses before updating the UI; approval remains a distinct decision step and must never be presented as execution.
- The Devices & Offline workspace now captures the browser-native `beforeinstallprompt` event, exposes an explicit Install ULMS action, reports accepted/dismissed/unavailable outcomes, confirms installation only after the browser `appinstalled` event, and removes event listeners on unmount. The application shell captures the native install prompt even before the Devices workspace is opened, and shares install availability/status with that workspace; only one prompt handler and one install action are rendered at a time. Browsers without a native prompt receive browser-menu guidance. This installs the application shell only; trusted-device enrollment, protected academic-data caching and durable synchronization remain pending.
- The Devices & Offline workspace reports live browser online state, standalone installation mode, service-worker registration and origin-wide storage estimates. It explicitly distinguishes application-shell caching from unavailable trusted-device enrollment, policy-approved academic-data caching and durable synchronization; no device or academic records are fabricated.
- The registrar enrolment workspace tracks active-student, active-offering and selected-offering enrolment-register API availability independently. It preserves valid prerequisite responses when another endpoint fails, shows counts only for verified data, and distinguishes an empty register from unavailable/unverified data; enrolment submission is disabled until all required API responses are verified. This is a frontend reliability correction, not completion of the registration-period, prerequisite, waitlist, fee-hold or timetable-conflict rules.
- The student self-service workspace now reuses the established lifecycle UI for searchable eligible offerings, active registrations, withdrawn-history visibility, reasoned withdrawal, optimistic concurrency and stale-mutation suppression. Waitlists, prerequisite evaluation, fee-hold clearance and timetable-collision checks remain explicitly unimplemented and are not represented as completed.  
- The current frontend's API-backed functional slices include authentication/session and tenant selection; academic calendar lifecycle, versioned policy and term-dependency workflows; academic organization hierarchy; institutional resource registry listing/registration/leaf archival; tenant-scoped academic course catalogue and course-offering create/edit/activate/close/complete/cancel lifecycle; registrar-controlled student enrolment into active offerings with active-student checks, duplicate prevention, reasoned withdrawal and re-enrolment; Gradebook active offering discovery, assessment setup/opening, permission-checked active enrollment roster, separately authorized minimal student identity projection, revision-protected draft score entry, immutable result snapshots, governed RELEASE/SUPERSEDE/REVOKE decisions and authenticated student released-results history. Dedicated MAC/MAD console interfaces and role workspaces are present, but their existence does not imply all privileged platform operations or telemetry APIs are operational. Each slice must continue to be judged against its own endpoint and acceptance tests.
- Gradebook draft submission validates and normalizes name/description lengths, finite positive maximum score, strictly positive finite weight within the remaining course budget, and optional due-date timestamps before making the API request.
- The Gradebook Roster tab loads active enrollment references for the selected offering through a separate `academic.gradebook.roster.read` permission. The API returns enrollment IDs only, rejects results above 200 instead of truncating, and records the read event transactionally. Student identity projection is available only through explicit active enrollment-to-student links and a separate permission. Draft score entry is also connected for open assessments; these slices do not imply full Gradebook completion.
- Student identity is fetched separately through `academic.gradebook.identity.read`. Enrollment records must carry an explicit `studentResourceId` referencing an active student resource in the same tenant; stale links fail closed, and active linked students cannot be archived. The UI strictly validates the minimal identity response and never infers names from enrollment IDs. Draft score entry uses its own separate permissions and revision-protected save API.
- Draft score entry is available for open assessments through separate `academic.gradebook.score.read` and `academic.gradebook.score.write` permissions. The API reads at most 200 active offering enrollments, validates finite scores against the assessment maximum, and uses an expected revision to prevent lost updates. Each score save increments a shared assessment serialization guard and commits the score plus outbox event in one MongoDB transaction. The Gradebook workspace also includes guarded assessment submission, independent moderation and return/reopen history, assessment publication, versioned grading schemes, weighted result calculation, immutable snapshots and governed institutional release. Certified transcripts, appeals/resits, cross-offering GPA/CGPA, progression and effective-period policy remain outstanding.
- Gradebook draft assessment submission validates and normalizes name/description lengths, finite positive maximum score, strictly positive finite weight within the remaining course budget, and optional due-date timestamps before making the API request. Blank, zero, negative, non-finite and over-budget weights are rejected with field-specific feedback and focused regression tests.
- The student released-results screen also summarizes the currently loaded official history pages (snapshot count, distinct course offerings and newest release timestamp). It deliberately does not infer GPA/CGPA or claim to produce a certified transcript.

- The Institutional Resource Registry workspace provides tenant-scoped listing, resource-type/status/search filters, registration of existing domain references and leaf-only archival. Client response validation rejects duplicate identifiers, malformed metadata, creator disclosure and mismatched parent references; the UI explicitly states that registry registration does not create or mutate the owning domain record.

## Verified backend surface boundary

The current API tree exposes controllers for health, authentication, academic calendars (including term dependency registration/list/release), academic calendar policies, academic organizations, institutional resource registry, course catalogue and offerings, programme curricula, admissions and Gradebook. Dedicated frontends now cover calendar policy/dependencies, course offerings, programme curriculum, registrar student enrolment, admissions intake/application/review, Gradebook and released student results. Most of the other 91-module catalogue still lacks complete domain APIs and workflows. Gradebook covers assessment submission/moderation, grading schemes, weighted results, immutable snapshots and governed result release; certified transcript issuance and downstream progression/GPA/appeals integrations remain outstanding.

Accordingly, workspace destinations for applicant document intake/verification, configurable multi-dimensional eligibility, interviews/committee scoring, offer acceptance, admissions-to-student-record provisioning, advanced student course selection, registration periods, prerequisites, capacity/waitlists, fee holds, timetable conflict checks, full programme/curriculum progression, learning content, timetable/attendance, broader student/staff lifecycle, finance, library, communications, research, quality, facilities, records, reporting, integrations, developer ecosystem, hosting, AI/agents, marketplace, partner onboarding, billing, and most MAC/MAD operations remain navigation/information-architecture coverage until their backend contracts exist and are integrated. Registrar enrolment, initial admissions application/review and authenticated student self-registration are implemented slices, not the complete admissions or student lifecycle.

No screen may show fabricated institutional records, pretend to complete a transaction, or bypass server-side tenant, RBAC/ABAC, MFA, privileged-access or audit enforcement.

## Module-by-module coverage

### Platform and tenant foundations (6)

**Frontend destinations:** Institution settings; Global tenant lifecycle; Authorization policies; Platform Operations

| Module ID | Module | Roadmap status |
|---|---|---|
| PLT-001 | Tenant context and isolation | In progress |
| PLT-002 | Tenant provisioning and lifecycle | In progress |
| PLT-003 | Platform configuration registry | In progress |
| PLT-004 | Feature flags and policy controls | In progress |
| PLT-005 | Institutional organization hierarchy | In progress |
| PLT-006 | Localization and regional settings | In progress |

### Identity and access management (8)

**Frontend destinations:** Identity & access management; Authorization policies; Preferences; Platform audit events

| Module ID | Module | Roadmap status |
|---|---|---|
| IAM-001 | Authentication and session lifecycle | In progress |
| IAM-002 | Multi-factor authentication | In progress |
| IAM-003 | Role-based access control (RBAC) | In progress |
| IAM-004 | Attribute-based access control (ABAC) | In progress |
| IAM-005 | Privileged access management | In progress |
| IAM-006 | User lifecycle and identity provisioning | In progress |
| IAM-007 | Security and administrative audit trail | In progress |
| IAM-008 | Secret and credential management | In progress |

### Academic administration (8)

**Frontend destinations:** Academic calendars; Organizations; Courses & curriculum; Admissions & applicants; Enrolment; Academic structure & curriculum; Timetabling & attendance

| Module ID | Module | Roadmap status |
|---|---|---|
| ACA-001 | Academic calendar and term management | In progress |
| ACA-002 | Faculty, school and department management | In progress |
| ACA-003 | Program and curriculum management | In progress |
| ACA-004 | Course catalog management | In progress |
| ACA-005 | Class, cohort and section management | In progress |
| ACA-006 | Student admission and enrollment | In progress |
| ACA-007 | Academic progression and standing | In progress |
| ACA-008 | Timetable and room scheduling | In progress |

### Learning operations (8)

**Frontend destinations:** Learning spaces; Learning content & resources; Assessment; Faculty Workspace

| Module ID | Module | Roadmap status |
|---|---|---|
| LRN-001 | Course learning workspace | In progress |
| LRN-002 | Learning content management | In progress |
| LRN-003 | Learning activities and resources | In progress |
| LRN-004  |  Assignment creation and submission  | In progress|
| LRN-005 | Assessment and examination management | In progress |
| LRN-006  |  Learning gradebook  | In progress|
| LRN-007 | Class attendance management | In progress |
| LRN-008 | Course discussions and collaboration | In progress |

### Grades and academic records (5)

**Frontend destinations:** Gradebook; Grades & transcripts; Records management; Student Workspace

| Module ID | Module | Roadmap status |
|---|---|---|
| REC-001  |  Grade entry  | In progress|
| REC-002  |  Grade review and approval  | In progress|
| REC-003  |  Results publication  | In progress|
| REC-004 | Academic record management | In progress |
| REC-005 | Academic transcript management | In progress |

### Student, staff and faculty (5)

**Frontend destinations:** Student Workspace; Faculty Workspace; Student records; Staff & faculty; Student services & support

| Module ID | Module | Roadmap status |
|---|---|---|
| PPL-001 | Student profile management | In progress |
| PPL-002 | Staff and faculty profiles | In progress |
| PPL-003 | Academic responsibilities | In progress |
| PPL-004 | Staff assignments and availability | In progress |
| PPL-005 | People documents and credentials | In progress |

### Finance and payments (7)

**Frontend destinations:** Finance; Platform billing & entitlements

| Module ID | Module | Roadmap status |
|---|---|---|
| FIN-001  |  Fee structure and pricing rules  | In progress|
| FIN-002 | Student billing and account ledger | In progress |
| FIN-003 | Payment processing | In progress |
| FIN-004 | Receipts and payment confirmations | In progress |
| FIN-005 | Scholarships, sponsorships and waivers | In progress |
| FIN-006 | Refunds and financial adjustments | In progress |
| FIN-007 | Finance reconciliation and reporting | In progress |

### Library services (5)

**Frontend destinations:** Library

| Module ID | Module | Roadmap status |
|---|---|---|
| LIB-001 | Library catalog and holdings | In progress |
| LIB-002  |  Digital library resources  | In progress|
| LIB-003 | Circulation and loan management | In progress |
| LIB-004 | Reservations and holds | In progress |
| LIB-005 | Library fines and charges | In progress |

### Communication and notices (5)

**Frontend destinations:** Communications; Notifications & messaging

| Module ID | Module | Roadmap status |
|---|---|---|
| COM-001  |  Notice and announcement publishing  | In progress|
| COM-002 | Audience targeting and segmentation | In progress |
| COM-003 | Notification delivery orchestration | In progress |
| COM-004 | Communication templates | In progress |
| COM-005 | User communication preferences | In progress |

### Master Admin Console (5)

**Frontend destinations:** Master Admin Console (MAC)

| Module ID | Module | Roadmap status |
|---|---|---|
| MAC-001 | Tenant administration console | In progress |
| MAC-002 | Platform configuration console | In progress |
| MAC-003 | Security policy administration | In progress |
| MAC-004 | Integration and infrastructure administration | In progress |
| MAC-005 | Demo-data lifecycle management | In progress |

### Master Admin Dashboard (5)

**Frontend destinations:** Master Admin Dashboard (MAD)

| Module ID | Module | Roadmap status |
|---|---|---|
| MAD-001 | Platform and service health overview | In progress |
| MAD-002 | Tenant activity and onboarding visibility | In progress |
| MAD-003 | Service performance and reliability metrics | In progress |
| MAD-004 | Resource utilization and capacity view | In progress |
| MAD-005 | Financial metrics and operational alerts | In progress |

### Integration and orchestration (5)

**Frontend destinations:** Integrations; Partner onboarding; Cloud & hosting; AI Gateway

| Module ID | Module | Roadmap status |
|---|---|---|
| INT-001 | Provider adapter framework | In progress |
| INT-002 | Webhook intake and verification | In progress |
| INT-003 | Durable event and transactional outbox | In progress |
| INT-004 | Payment orchestration | In progress |
| INT-005 | Hosting and infrastructure orchestration | In progress |

### Developer ecosystem (4)

**Frontend destinations:** Developer & Partner Portal; Marketplace & extensions; Governed agents & automation

| Module ID | Module | Roadmap status |
|---|---|---|
| DEV-001 | Developer API gateway and contracts | In progress |
| DEV-002 | API credentials, scopes and quotas | In progress |
| DEV-003 | ULMS SDK distribution and compatibility | In progress |
| DEV-004 | Extension registry and lifecycle | In progress |

### Offline and device capabilities (5)

**Frontend destinations:** Devices & Offline

| Module ID | Module | Roadmap status |
|---|---|---|
| OFF-001 | Progressive Web App shell and installability | In progress |
| OFF-002 | IndexedDB local persistence | In progress |
| OFF-003 | Durable offline synchronization engine | In progress |
| OFF-004 | Synchronization conflict resolution | In progress |
| OFF-005 | ULMS Device SDK and device registration | In progress |

### Operations and reliability (6)

**Frontend destinations:** Platform Operations; Platform audit events; Cloud & hosting; Analytics & reporting

| Module ID | Module | Roadmap status |
|---|---|---|
| OPS-001 | Background worker and job orchestration | In progress |
| OPS-002 | Centralized logs, metrics and traces | In progress |
| OPS-003 | Health checks and alert management | In progress |
| OPS-004 | Backup and restore operations | In progress |
| OPS-005 | Deployment and environment configuration | In progress |
| OPS-006 | Incident response and disaster recovery | In progress |

### Reporting, search and data insights (4)

**Frontend destinations:** Analytics & reporting; Search & discovery

| Module ID | Module | Roadmap status |
|---|---|---|
| ANA-001 | Institutional reporting framework | In progress |
| ANA-002 | Operational and academic analytics | In progress |
| ANA-003 | Secure export and scheduled report delivery | In progress |
| ANA-004 | Cross-domain search and discovery | In progress |

## Functional acceptance standard

A module is only frontend-functional when all applicable conditions are met:

1. A distinct, responsive workspace exists with its required user journeys and accessible navigation.
2. List, detail, create/edit, review, approval and lifecycle interactions are implemented where the domain requires them.
3. Data is loaded and mutated through a versioned API contract; loading, empty, unavailable, validation, conflict and authorization states are handled.
4. Tenant context is derived from the authenticated server session; the browser cannot select arbitrary tenant scope.
5. RBAC/ABAC and privileged actions are enforced server-side, with appropriate step-up/MFA and immutable audit evidence.
6. Forms validate input and display server validation without inventing success.
7. Unit, component, API integration and browser-level acceptance tests cover the supported journeys, including negative authorization and tenant-isolation cases.
8. The implementation status and docs are updated with the same change.

## Next implementation order

1. Complete academic delivery foundations: course catalogue and offerings, curriculum, remaining Gradebook transcript/progression/GPA/appeals integrations, admissions/enrolment, timetable/attendance and learning content.
2. Complete official records: transcript lifecycle, progression, student/staff profiles and records management.
3. Complete student services: finance/payment orchestration, library and communication/notification workflows.
4. Complete platform governance: MAC configuration control plane, tenant lifecycle, demo-data controls, environment registry and Vercel synchronization; MAD live operational telemetry.
5. Complete integrations/developer ecosystem, hosting, offline/device synchronization, reporting/search, AI gateway, agent governance, marketplace and partners.
6. Reconcile all screens against the 91 module acceptance criteria and close gaps only with verified test evidence.

## No-omission rule

The 91 canonical module IDs and their acceptance criteria remain the controlling inventory. New routes or visual navigation cards do not change the module count and must never be reported as completed modules by themselves.


- The Gradebook now discovers active course offerings through a dedicated tenant-scoped API and presents only validated, authorized offering choices. The API returns a bounded minimal display projection (offering ID, optional code/title), excludes inactive offerings, and does not expose tenant identifiers or internal guard metadata. The assessment service still rechecks active offering state and tenant ownership for every operation; the selector is discovery UX, not an authorization boundary. The Roster tab reads active enrollment references through its own permission and displays identifiers only until a separate identity request succeeds. The identity API returns only explicit active student links and minimal display attributes under its own permission. The same workspace provides a bounded draft score register, guarded submission, independent moderation and return/reopen history, grading-scheme versioning, weighted results, immutable snapshots and governed result release. Certified transcripts and downstream progression, GPA/CGPA, appeals/resits and effective-period applicability remain outstanding.


## Gradebook evidence update — Phase 144

- Gradebook now includes guarded assessment submission for complete active-enrollment score registers, with a 200-enrollment bound, transactional state transition/outbox event and post-submit score-write lock.
- Submission is a separate permissioned API operation and the frontend validates the response, refreshes the register and exposes no optimistic lifecycle mutation.
- This evidence does not complete Gradebook: independent moderation, grading schemes, weighted result calculation, immutable result snapshots, controlled publication/release history and student self-service results remain outstanding. Canonical module and roadmap counts are unchanged.


## Gradebook independent moderation evidence — Phase 145

- Added separate permissioned moderation approval/return APIs, mandatory reviewer separation, expected-version checks and required return reasons.
- Added append-only tenant-scoped moderation history with a strict migration and transactional outbox events.
- Returned work can be reopened only by its original submitter with a separate permission and reason; the workflow returns to open for score correction and resubmission.
- Replica-set HTTP coverage exercises return, reopen, correction, resubmission, independent approval and cross-tenant history denial. Frontend contract tests validate the immutable history projection.
- Grading schemes, deterministic results calculation, immutable snapshots, controlled release/revocation and student result history remain outstanding. Canonical module status remains 7 in progress, 84 planned, 0 fully implemented and 0 verified; LRN-005 is not complete.


## Gradebook weighted results — Phase 148

- Added an explicit assessment publication action available only after independent approval and verified distinct submitter/moderator attribution.
- Added a tenant-authorized weighted course-results API and connected the Gradebook Results tab.
- Calculation uses published assessments only, requires their weights to total exactly 100%, validates exactly one bounded score per active enrollment, rejects roster drift, and is bounded to 100 assessments and 200 enrollments.
- Results are rounded to two decimal places and expose enrollment IDs plus weighted percentages only; no student identity is inferred and no default grade scale is assumed.
- Result calculation is a live preview only. Course-offering-bound grading-scheme registry/mapping, immutable snapshots, institutional release ledger, student result history and self-service remain outstanding. LRN-005 remains incomplete.


## Gradebook course-offering grading scheme evidence — Phase 150

- The Grading tab is now API-backed: it lists immutable versions for the selected offering, creates draft versions, and exposes authorized activation/retirement actions.
- The API validates 2–20 grade bands, unique labels and thresholds, first threshold 0%, percentage limits 0–100 and grade points 0–10. Version allocation uses a tenant/course/version unique index.
- Activation atomically retires the previous active scheme and activates a draft; a partial unique index enforces at most one active scheme per tenant and offering. Retired versions cannot be edited or reactivated.
- Reads and lifecycle writes have separate permissions; writes and read evidence append transactional outbox events. The UI clears cached scheme data when the selected course offering changes and validates response shape before display.
- The active scheme is not yet applied to weighted percentages. Effective academic-period rules, result mapping, immutable snapshots, official release/revoke, student history and transcripts remain incomplete.
- This is Gradebook workflow progress only. The canonical 91-module register remains unchanged (7 in progress, 84 planned, 0 fully implemented, 0 verified at the prior verified baseline); do not infer module completion from this slice.


## Gradebook active scheme result mapping — Phase 151

- The Results workspace conditionally displays grade and grade-point columns only when an ACTIVE scheme is returned for the selected offering.
- The API maps the rounded weighted percentage using the highest grade-band minimum threshold not exceeding that value and includes exact scheme ID/version/name provenance.
- Without an active scheme, only weighted percentages are returned. The UI/API do not assume or seed a default institutional scale.
- Mapping is still a live calculation preview. Immutable snapshots, official release/revoke, student history and transcripts remain incomplete; no module completion status changes.


## Gradebook immutable result snapshots — Phase 152

- The Results workspace now exposes append-only snapshot creation and integrity-verified history with 50-record cursor pagination.
- Snapshots freeze source assessment IDs/count, result rows, exact grading-scheme version and band definition (or percentage-only null), creator/time and SHA-256 source hash.
- Server validates the hash for each history row and cursor anchor before returning data. A corrupted source fails closed; no update/delete API exists.
- UI displays snapshot provenance, captured enrollment result rows and hash, with no inferred student identity. Offering switches invalidate snapshot state.
- Institutional release/supersession/revocation, student result self-service and transcript lifecycle remain incomplete. No module completion status changes.


## Registrar student enrolment registration and withdrawal — Phase 158 (merged and CI-verified)

- PR #317 merged as `15d038fa219eda5a3ea713356819a4b2dca72c3b` after exact-head ULMS CI, CodeQL, Dependency Review and repository governance all passed.
- The Enrolment workspace lists only active tenant student records and active course offerings, registers a selected student to the selected offering, and lists only that offering's active enrolments.
- The API rechecks active student and offering state, enforces one active enrolment per student/offering with migration 0029, writes actor-attributed events transactionally, and supports reasoned optimistic-concurrency withdrawal and subsequent re-enrolment.
- The response projection omits student resource identifiers; UI contracts reject malformed, over-disclosing and cross-offering enrolment responses.
- Admissions intake, applicant document intake, eligibility rules, selection decisions, capacity/waitlists, prerequisites, tuition holds, timetable conflict checks and student self-service registration remain incomplete. ACA-006 remains In progress; no full-module completion is claimed.

## Institutional student result release lifecycle — Phase 154 (merged and CI-verified)

- Added API contracts for idempotent `RELEASE`, `SUPERSEDE` and `REVOKE` decisions over immutable result snapshots, with mandatory reasons and predecessor-linked integrity hashes.
- The effective release state is a versioned projection; release history is cursor-paginated and validates event integrity and predecessor continuity.
- A release requires the exact active enrollment roster, active student records, one unique active account-to-student identity link per enrollment, and an active student tenant membership for every linked account. Self-approval by the snapshot creator is blocked.
- The authenticated student history route resolves the student record through the verified tenant membership and explicit identity-link collection; no client-supplied student ID is accepted. It returns only rows belonging to that student and only from snapshots matching the current released state.
- Gradebook UI now displays current release state, supports reasoned idempotent release/supersede/revoke actions and pages append-only decision history. Existing Student Workspace self-service remains a separate view.
- Migration 0026 creates strict event, state and identity-link collections with tenant-scoped uniqueness/idempotency/history indexes.
- PR #312 merged as `53669bb0e25c57a7d4469535cf53c035d112a802` after exact-head ULMS CI, CodeQL, Dependency Review and repository governance all passed. Identity-link administration UI, transcript issuance, appeals/resits, cross-offering GPA/CGPA and broader student lifecycle remain incomplete. No 91-module completion status changes.
## Course catalogue and offering lifecycle — Phase 155 merged (PR #313)

- Replaces the Courses & Curriculum generic workspace route with a live course catalogue and course-offering workspace.
- Adds tenant-scoped academic course records with draft editing, activation and reasoned archival; archival is blocked by draft, active or closed offerings.
- Adds course offering creation from active course + published calendar term + active organization, plus draft edit, activation, closure, completion and reasoned cancellation.
- Registers term dependencies in the same transaction as offering creation. Closing releases the term dependency and increments the Gradebook guard revision on the same offering record; term completion and offering completion are coordinated.
- Adds migration 0027 for strict tenant-scoped academic courses and reuses the already registered AcademicOrganizationModule for organization lookup; only new course/offering controllers are registered in AcademicModule.
- PR #313 merged as `2438a96c04fcf10808bbbfba1cd8ed37d032bea3` after exact-head ULMS CI, CodeQL, Dependency Review and repository governance all passed. Migration, validation and replica-set HTTP lifecycle/tenant-isolation tests passed.
- Curriculum versions, prerequisites, instructor assignment, capacity/timetable, enrolment and finance integration remain incomplete. The 91-module catalogue counts are unchanged.


## Registrar student account identity-link administration — Phase 156 merged (PR #315)

- PR #315 merged as `c90e54413b61dcf3d79e9f1d3f6a58dcdcb296d2` after exact-head ULMS CI, CodeQL, Dependency Review and repository governance all passed. Added an audited, tenant-scoped offering status endpoint for student account-to-record links, bounded to the active roster and protected by a dedicated read permission.
- Gradebook Roster now supports authorized account linking by exact identity-provider subject ID and reasoned revocation. Membership and uniqueness checks remain server-authoritative.
- Status distinguishes active links, links with inactive memberships, unlinked student records and missing enrollment-to-student record references.
- Frontend contracts reject duplicate/malformed records and over-disclosing response fields. Replica-set HTTP coverage verifies status transitions, revocation/relinking, permission denial and tenant isolation.
- Student admission/enrollment provisioning, upstream enrollment-to-student linking, transcripts, appeals/resits, GPA/CGPA and wider module workflows remain incomplete. No catalogue module is marked complete by this phase.


## Programme and curriculum version management — Phase 157 merged (PR #316)

- The Academic Structure destination now routes to a dedicated Programme & Curriculum workspace rather than the generic domain-information shell.
- The workspace registers academic programmes under verified active faculty resources, composes draft curriculum versions from active catalogue courses, and supports draft editing, publication and reasoned retirement.
- API uses tenant-scoped programme/course references, optimistic concurrency, immutable published/retired versions, transactional outbox events and migration 0028. One published curriculum version per programme is enforced by a unique partial index.
- Course archival is blocked while draft or published curriculum versions still reference the course.
- PR #316 merged as `af1cae027b72ac4bf51352c0c0f07ba63aa08313` after exact-head TypeScript, production build, frontend/backend tests, replica-set HTTP integration, CodeQL, Dependency Review and repository governance passed.
- Prerequisite graphs, degree audits, progression rules, accreditation mapping, curriculum approval committees, admissions/cohort assignment, registration, timetable/attendance and transcript integration remain incomplete. The 91-module roadmap labels are unchanged.


## Student enrolment registration and withdrawal — Phase 158 merged and CI-verified

- The Enrolment navigation destination now opens a dedicated registrar workspace. It loads active students and active course offerings, lists the selected offering's active enrolments, registers a student and processes reasoned withdrawals.
- Course-offering activation now creates the corresponding active institutional resource record so enrolments can reference a real offering. Enrolment creation verifies the actual offering remains active, requires an explicit active student resource, rejects duplicate active student/offering pairs, and is protected by migration 0029's tenant/offering-scoped unique partial index.
- Withdrawal requires a bounded reason and the current resource timestamp; the state change and actor/reason event are committed through the existing transactional outbox.
- Frontend response contracts ensure enrolment lists are offering-bound and do not expose student resource identifiers. PR #317 merged as `15d038fa219eda5a3ea713356819a4b2dca72c3b` after exact-head TypeScript, build, frontend/backend tests, replica-set HTTP integration, CodeQL, dependency review and repository governance passed.
- Registration capacity, waitlists, prerequisites, student self-service course selection, cohort/programme rules, tuition/finance holds, timetable collision checks and full admissions remain incomplete. The canonical module labels now reflect partial delivery: 12 in progress and 79 planned. ACA-003 and ACA-006 are marked in progress; neither is marked complete.

## Admissions intake and applicant decision lifecycle — Phase 159 candidate

- Replaced the Admissions & Applicants generic route with a dedicated API-backed workspace for intake configuration, opening/closing, applicant submission, authenticated self-history, reviewer queue and reasoned decisions.
- Added tenant-scoped admissions intake/application collections with strict validators, unique intake and applicant/intake constraints, and review/self-history indexes in migration 0030.
- Eligibility is evaluated server-side against the configured accepted qualification codes and minimum score. Ineligible applications are retained with reasons but cannot be accepted.
- Reviewer and applicant actions use separate permissions and trusted subject context. Applicants cannot review or decide their own applications; state changes use optimistic concurrency and transactional outbox events.
- Added frontend contract, service, migration and real MongoDB replica-set HTTP coverage. Exact-head CI, CodeQL, dependency review and repository governance must pass before merge.
- Applicant document upload/verification, complex eligibility policies, interview/committee scoring, appeals, offer acceptance, admissions-to-student-record provisioning and broader student lifecycle remain incomplete. ACA-006 remains In Progress.

## Authenticated student self-service course registration — Phase 160 merged and CI-verified

- Student Portal now embeds a Course Registration workspace beside released-results history.
- The API resolves student identity only from the active tenant membership and exactly one valid active student identity link; no student record identifier is accepted from the client.
- Students can list only active offerings in their effective published programme curriculum and register only against those active offerings with active institutional-resource records.
- Duplicate active registrations are rejected by the tenant/offering/student partial unique index. Parent offering and student registry records are version-touched within the same MongoDB transaction.
- Self-read and self-register permissions are separate; student-level ABAC is evaluated against the resolved active student resource.
- Responses omit studentResourceId, tenantId and creator internals. Self-history reads and registration changes write transactional outbox events.
- Frontend contract/workspace tests, service tests and a MongoDB replica-set HTTP test cover identity, tenant isolation, permission boundaries, duplicate registration and safe projections.
- Registration periods, prerequisite validation, capacity/waitlists, fee holds, timetable conflict checks, academic progression and student-initiated withdrawal remain incomplete. ACA-006 remains In Progress.

## Student self-service enrolment withdrawal — Phase 161 candidate

- Student Portal now offers a reasoned withdrawal form for each active enrolment.
- The API resolves the student from trusted tenant membership and one active identity link, then scopes the withdrawal query to the exact active enrolment owned by that student.
- Withdrawal requires a canonical expectedUpdatedAt and 5–500 character reason; the active-to-archived transition and transactional outbox event commit together.
- Archived history remains visible to the same student, and the partial unique index allows a later re-registration without deleting the earlier record.
- Added service, workspace and MongoDB replica-set HTTP coverage for own-record isolation, required reason, optimistic concurrency, archived history and re-registration.
- Exact-head CI, CodeQL, dependency review and repository governance must pass before merge. Institutional approval/deadlines, refunds, finance holds, waitlist promotion, prerequisite reevaluation and timetable remediation remain incomplete.


## Applicant-facing admissions lifecycle visibility — Phase 163 candidate

- The authenticated applicant's own application list displays the recorded acceptance/rejection reason and decision timestamp, plus the recorded withdrawal reason where present. Withdrawal is a reasoned form requiring 5–500 characters, passed to the existing optimistic-concurrency-protected API.
- This is a read-only projection of the existing subject-scoped `GET /admissions/me/applications` response; it does not expose reviewer queue data or alter decision authority.
- Offer acceptance, admission-to-student provisioning, programme assignment, enrolment hand-off, document verification and broader admissions capabilities remain incomplete. No catalogue module completion status changes.


## Admissions programme and intake context — Phase 164 candidate

- Applicant self-service records and reasoned withdrawal confirmation now resolve programme and intake references to the human-readable programme name and intake code/name already loaded by the workspace. The reviewer queue also displays this context, and the withdrawal confirmation panel no longer presents opaque resource identifiers as the primary description.
- Unknown or not-loaded references remain visibly labelled as references rather than being silently mapped to another record. No additional applicant data is fetched and no backend authorization or tenancy behavior changes.
- Regression coverage verifies programme/intake resolution in applicant, reviewer and withdrawal views, including the expanded reviewer-table empty-state column span. This is a frontend usability correction only; it does not mark Admissions or the admissions-to-student hand-off complete.


## Gradebook assessment submission context isolation — Phase 165 candidate

- Assessment submission captures the selected course offering and guards its asynchronous response, register refresh and feedback with a mutation sequence.
- Changing the selected offering invalidates an in-flight submission response and clears its saving state; unmount also invalidates the response. A completion from an earlier offering can no longer update the newly selected offering's screen.
- Regression coverage verifies offering capture, invalidation and guarded completion. This is a frontend race-condition correction; it does not change assessment authorization or claim additional Gradebook workflow completion.


## Enrollment mutation context isolation — Phase 166 candidate

- Student enrolment and withdrawal actions capture their target offering before the request and guard asynchronous completion, register refresh, user feedback and saving-state cleanup with a dedicated mutation sequence.
- Changing the selected offering invalidates pending mutation feedback, clears the withdrawal dialog and prevents an earlier offering's action from changing the newly selected offering's screen. Unmount invalidates pending mutation work.
- Regression coverage verifies both mutation paths and invalidation. The server remains authoritative for enrolment, withdrawal, tenant scope and audit behavior; this is a frontend race-safety improvement and does not change module completion status.


## Assessment destination integration — Phase 168 candidate

- The primary Assessment navigation destination now opens the existing API-backed Gradebook assessment lifecycle workspace instead of the generic API-pending domain shell.
- The sidebar and Faculty workspace capability catalogue mark Assessment as an API-backed entry point. The Gradebook and Assessment destinations share the same tenant-scoped implementation, preventing duplicate disconnected assessment interfaces.
- Added route and faculty-capability regression tests. This integrates existing assessment definitions, submissions, marking, moderation and result lifecycle entry points; it does not claim that separate learning-content or full transcript domains are implemented.


## Released-results read lifecycle — Phase 169 candidate

- Student released-results requests are invalidated when the tenant-keyed workspace unmounts, so late responses cannot update state after leaving the student workspace or switching tenant context.
- The existing sequence guard continues to protect success, error and busy-state updates; the cleanup increments the sequence and releases the in-flight lock for the next mounted instance.
- This is a frontend lifecycle safety fix only. It does not expand result access or change server-side student identity, tenant authorization or release policy.


## Academic calendar policy mutation context isolation — Phase 172 candidate

- Policy draft save, publication and retirement now capture a mutation sequence and guard success feedback, refreshed policy state, errors and saving-state cleanup against stale completion.
- Unmounting the policy workspace invalidates outstanding policy mutations along with list and audit reads, preventing a prior tenant/workspace response from publishing into a later view.
- Added regression coverage. Server-side effective-date conflict validation, expected-version checks, retirement reasons and audit history remain authoritative.


## Course and offering mutation context isolation — Phase 170 candidate

- Course creation/update, course-offering creation/update and lifecycle actions now capture a mutation sequence and guard success feedback, post-mutation refresh, error feedback and saving-state cleanup against stale completion.
- Workspace unmount invalidates both registry reads and mutations. Late responses from a prior tenant/workspace instance cannot update the newly active interface.
- Regression coverage verifies all three mutation paths. Server-side tenant authorization and optimistic concurrency remain authoritative; this change does not broaden permissions or alter domain lifecycle rules.


## Academic term dependency mutation context isolation — Phase 171 candidate

- Dependency registration and release now use a dedicated mutation sequence and guard success feedback, refreshed dependency rows, error feedback and busy-state cleanup against stale completion.
- Unmounting the term-scoped dependency panel invalidates outstanding mutations as well as list reads, preventing late responses from publishing into a closed or replaced term context.
- Added regression coverage for registration and release. Existing reason requirements, server authorization and immutable release audit semantics are unchanged.


## Curriculum mutation context isolation — Phase 173 candidate

- Programme registration, curriculum version save/update and curriculum publish/retire actions now use a dedicated mutation sequence and guard late responses, refreshed records, errors and saving-state cleanup.
- Changing the selected programme invalidates pending curriculum mutation feedback; unmount invalidates all outstanding mutations alongside base catalogue reads.
- Regression coverage verifies the three mutation paths. Existing tenant-scoped API contracts, expected-version checks and server-enforced publication/retirement lifecycle rules remain authoritative.


## Admissions mutation context isolation — Phase 174 candidate

- Intake creation/open/close, applicant submission, reviewer transition, admission decision and applicant withdrawal now guard late responses with a dedicated mutation sequence.
- Unmounting the tenant-scoped admissions workspace invalidates outstanding mutations, preventing stale success/error feedback and saving-state updates after leaving the workspace.
- Regression coverage verifies all six mutation paths. Existing admission eligibility evaluation, expected-version checks, applicant/reviewer permission boundaries and reasoned audit records remain server-enforced.


## Student course registration mutation context isolation — Phase 175 candidate

- Student course registration and withdrawal now capture a mutation sequence and guard success feedback, refreshed student enrolment state, errors and per-offering saving indicators against stale completion.
- Unmounting the tenant-keyed student registration workspace invalidates outstanding mutations as well as list reads, preventing late responses from updating a closed student session.
- Regression coverage verifies both mutation paths. Student identity resolution, eligibility, tenant authorization and withdrawal reason/audit requirements remain server-enforced.


## Gradebook identity-link unmount invalidation — Phase 176 candidate

- Gradebook workspace unmount now invalidates both student-account-link reads and mutations in addition to the existing offering, roster, assessment, score, scheme, snapshot and release sequences.
- This closes a lifecycle gap where an identity-link response could complete after leaving Gradebook; offering changes already invalidated these sequences.
- Added a regression test for cleanup coverage. Server-side identity-link authorization and audit semantics are unchanged.


## Student course registration independent API availability — Phase 182 candidate

- Eligible course offerings and the current student enrolment history now maintain independent API availability states.
- A valid resource remains visible when the other resource is unavailable; the workspace no longer clears both datasets because one endpoint failed.
- Summary counts are shown only for verified resources. Unavailable offerings or enrolment history are explicitly identified rather than presented as empty results.
- Registration remains disabled until both API projections are validated, preserving the verified enrolment history needed for safe duplicate-registration context.
- Regression coverage verifies independent availability, truthful empty states and the registration readiness guard.
- This is a frontend reliability improvement only. Waitlists, prerequisite evaluation, fee-hold clearance, timetable-collision checks and broader authoritative registration rules remain incomplete; no module completion status or canonical catalogue count changes.

## Registrar enrolment independent availability and refresh integrity — Phase 183

- Registrar student records, active course offerings and the selected-offering enrolment register are tracked independently.
- Refresh invalidates the previously displayed register and reloads the currently selected offering; switching offerings cannot leave a previous register presented as belonging to the new selection.
- Registration remains gated on verified prerequisite resources and the selected offering's verified register.
- Unavailable API responses are not represented as empty lists or zero counts.

## Programme and curriculum independent registry availability — Phase 184

- Programme, course and faculty prerequisite registries load independently; a failure in one does not erase the other validated registries.
- Programme creation and curriculum version actions are gated on the specific validated registries they require.
- Curriculum history has its own loading, ready, unauthorized and unavailable state; only a validated response can produce a verified empty-history message.

## Course catalogue and offering independent availability — Phase 185

- The course catalogue and course-offering register remain independently viewable when one primary endpoint fails.
- Counts and empty states are only displayed as verified when the corresponding API response passes contract validation.
- Course and offering creation remain gated on their respective primary and supporting registry prerequisites.

## Academic term dependency verified empty state — Phase 186

- A term dependency register is empty only when a validated calendar- and term-bound response contains no dependencies.
- Unavailable, unauthorized and malformed responses have distinct states; dependency registration is disabled until the register is verified.
- Post-mutation refresh failure is reported separately from successful mutation acceptance.

## Student withdrawal verified-state guard — Phase 187 candidate

- Withdrawal is disabled while enrolment history is loading or unverified.
- The selected withdrawal target is reconciled with the latest verified active record and optimistic-concurrency timestamp before submission.
- Stale or no-longer-active modal snapshots are rejected in the frontend; server-side expected-version, identity, tenant and audit checks remain authoritative.

**Catalogue accounting:** Phases 183–187 are frontend reliability and stale-state safety improvements to existing slices. They do not add new domain capabilities, change the canonical 91-module scope or imply any module is complete. The current module catalogue remains 12 In progress and 79 Planned; those are roadmap statuses, not acceptance/completion counts.


## Learning assignment deadline interaction

The student assignment workspace now derives an explicit overdue state from the server-provided assignment deadline. Once a deadline has passed, the workspace displays the deadline-passed state and removes the submission/resubmission form; the submit handler also checks the currently loaded assignment before making a request. The API remains authoritative and independently rejects submissions after the configured deadline. This is deadline awareness only: extensions, late penalties, grace periods, timezone policy configuration and instructor override workflows remain outstanding.


## Learning assignment closure lifecycle

The instructor Learning workspace now exposes a Close assignment action only for published assignments. The tenant-scoped API performs a published-to-closed transition in a MongoDB transaction with compare-and-set concurrency protection and a transactional outbox event. Closed assignments remain discoverable as historical work but cannot accept new submissions. The UI validates both the mutation response and refreshed offering list before confirming closure. This is not a full Learning & Teaching workstream completion.


## Learning assignment draft recovery — Phase 195 merged

- Instructor assignment creation now retains a validated saved draft in the visible assignment list before attempting the separate publish operation.
- The interface clears the creation form only after the draft is verified. Publication is reported only after a validated published response.
- If publication fails, the saved draft remains visible with an explicit Publish draft retry action; the server's existing tenant and permission checks remain authoritative.
- Regression coverage verifies draft response validation, recoverable failure messaging, the retry action and publish response validation.
- PR #441 merged as `d1d72c943272bc359491a0adee74343fbf5c97fb` after exact-head TypeScript, build, frontend/backend tests, replica-set integration, CodeQL, dependency review and repository governance passed.
- This is lifecycle recovery for the existing Learning assignment slice, not completion of broader course content, attendance, discussions or the Learning workstream. The canonical roadmap remains 12 In progress and 79 Planned.


## MAD operational telemetry API boundary — Phase 198

The Master Admin Dashboard frontend requests `GET /platform/mad/overview` and strictly validates the aggregate response before displaying it. This endpoint is registered in both repository backends: the original repository mounts `MasterAdminDashboardController` from `apps/api/src/app.module.ts`, guarded by verified OIDC authentication and the platform-admin authorization guard; the development repository registers `MadOverviewController` in `services/api/src/platform-admin/platform-admin.module.ts`, with verified platform-admin identity, recent signed MFA step-up, active `audit.read` grant and transactional audit evidence. Both implementations return aggregate-only metrics and fail closed when database readiness, authorization or audit evidence cannot be confirmed. The original implementation has controller/service unit tests; the development implementation has service and contract tests. The earlier statement that no MAD overview controller or route was registered is stale and is corrected by this evidence.

The MAD endpoint is therefore present, but the currently exposed metric set is limited to platform grants, pending approvals, active tenant memberships, demo-data governance counts and platform-admin audit outcomes. It does not yet provide the broader service health/performance, resource utilization, infrastructure health, operational alerting and financial aggregates described in the platform dashboard vision. Those additional metrics must be backed by authoritative server-side data sources, explicit authorization scopes, bounded queries and tests; do not populate them from client-side estimates or demo fixtures. Production identity-provider configuration and live authenticated end-to-end acceptance also remain separate gates.


## Faculty capability label accuracy — Phase 200

- The Faculty workspace no longer labels student submission APIs as pending on every partially connected destination.
- The generic partial-integration label now directs users to the destination description for the precise remaining domain gaps.
- Learning and Assessment remain partial; broader course content, attendance, discussions and assessment-to-gradebook linkage remain explicitly pending.
- Added a regression test preventing the stale submission-pending label from returning.
- This is a frontend accuracy correction only; no canonical module status or completion count changes.

## Student portal service destination coverage — Phase 199

The student portal previously rendered released results, Learning and self-enrolment workspaces but did not expose its wider learner service destinations inside the portal itself. Added an in-workspace, responsive destination-card group for Learning, Assessments & Grades, Academic Records, Timetable & Attendance, Student Finance, Library Services, Notices & Messages, and Student Support. The Assessment card routes to the student Learning workspace rather than the staff Gradebook, and Academic Records links to the released-results section already mounted in the portal. Other cards route to their existing dedicated workspace shells.

Readiness is explicit: Learning, student assignment/submission/feedback and released results are marked partial; broader assessment and gradebook-linked results remain pending; timetable/attendance, finance, library, communications and student support are marked planned. Planned destinations remain navigation-only foundations until their tenant-scoped API and acceptance tests exist. No fabricated records, simulated payment actions or false completion states are introduced. Node regression tests verify all eight destinations are present exactly once, the five currently planned service domains remain marked planned, student Assessment does not route to the staff Gradebook, and Academic Records targets released results. This improves student-portal discoverability but does not change canonical module completion counts (12 In progress / 79 Planned).

## MAD API readiness fallback — Phase 201

- MAD now distinguishes an unregistered /platform/mad/overview backend route (HTTP 404) from authorization, database-readiness and invalid-response failures.
- The frontend explicitly explains that operational metrics cannot be displayed until the authenticated platform overview endpoint is deployed.
- The dashboard remains fail-closed and read-only; no fabricated platform, tenant, service, resource, financial or alert metrics are introduced.
- Added a regression test for the missing-route state.
- The secure MAD aggregate endpoint and its tenant-isolation, MFA, audit and MongoDB replica-set acceptance tests remain backend dependencies. No module completion count changes.



## Accessible admissions, course and curriculum registers — Phase 202

- PR #481 adds descriptive screen-reader-only captions and explicit `scope="col"` semantics to all six admissions intake, applicant application, admissions reviewer, course catalogue, course offering and curriculum-version tables.
- Regression tests assert the expected captions and all 38 explicit column-header declarations; the admissions regression assertion was updated to match the new accessible markup without weakening its expected content.
- Exact-head workspace installation, typecheck, build and test job, TypeScript/JavaScript analysis, CodeQL, dependency review and repository governance all passed before squash merge `bfe77128eb1a5f772cded7ddeda95885b0b03e10` (2026-12-15).
- This is a frontend accessibility and regression-coverage improvement only. It does not change the canonical 91-module scope, roadmap labels or module completion status.


## Institutional resource register accessibility — Phase 203

- PR #482 adds a descriptive screen-reader-only caption and explicit `scope="col"` semantics to all six institutional resource register columns.
- A focused regression test verifies the caption and all six column-header declarations.
- Exact-head workspace installation, typecheck, build and test, TypeScript/JavaScript analysis (where configured), CodeQL, dependency review and repository governance passed; squash merge `551efb4fe55a2655f16f205d1dac3ba1a76aa750` (2026-12-15).
- This is a verified accessibility improvement, not completion of the institutional resource domain or any additional canonical module.


## Active enrolment register accessibility — Phase 204

- PR #483 adds a descriptive screen-reader-only caption and explicit `scope="col"` semantics to the five active enrolment register columns.
- A focused regression test verifies the caption and all five column headers.
- Exact-head workspace installation, typecheck, build and test, CodeQL, dependency review and repository governance passed before squash merge `22268212baaa9ddd5cdaf7f31874bde673849dda` (2026-12-15).
- This is a verified accessibility improvement; it does not mark enrolment lifecycle or any additional canonical module as complete.


## Learning assignment register accessibility — Phase 205

- PR #486 adds descriptive screen-reader-only captions and explicit `scope="col"` semantics to both student and instructor assignment tables in `LearningWorkspace.tsx`.
- Regression coverage verifies both captions and all eight column headers.
- Exact-head workspace installation, typecheck, build and test, CodeQL, dependency review and repository governance passed before squash merge `0bc945a1bdfbb2e80476f24a1bff12991cdfddfb` (2026-12-15).
- This improves accessibility of the existing partial Learning & Teaching slice; it does not mark the broader Learning & Teaching workstream complete.


## Student course registration table accessibility — Phase 206

- PR #490 adds a descriptive caption and explicit `scope="col"` semantics to the student enrolment history table and explicit column-header semantics to the active course-offering table.
- Regression coverage verifies both tables and all nine headers.
- Exact-head workspace installation, typecheck, build and test, CodeQL, dependency review and repository governance passed before squash merge `3ea8f0efb22fdbcd31d2cc9af9b7f84dd4f9160d` (2026-12-15).
- This is an accessibility improvement to the existing student registration workflow, not a declaration that all registration or student lifecycle capabilities are complete.


## Gradebook register table accessibility — Phase 207

- PR #493 adds descriptive captions and explicit column-header semantics to the assessment register, enrolment roster, draft score register and nested snapshot result table in the Gradebook workspace.
- Regression coverage checks the four previously uncaptained registers and all eight Gradebook tables.
- Exact-head workspace installation, typecheck, build and test, CodeQL, dependency review and repository governance passed before squash merge `03088e46d84ced052cf412c1f828935d3b9e0821` (2026-12-15).
- This is a verified accessibility improvement; assessment, moderation, publication and transcript lifecycle capabilities remain subject to the 91-module coverage matrix.


## Published student results table accessibility — Phase 208

- PR #496 adds explicit `scope="col"` semantics to the three published-result table headers while preserving its existing descriptive caption.
- A focused regression test verifies the caption and all three scoped column headers.
- Exact-head workspace installation, typecheck, build and test, CodeQL, dependency review and repository governance passed before squash merge `7069f9486c835498195d8003171a0cad466552c9` (2026-12-15).
- This is an accessibility improvement to the existing released-results workspace, not a declaration that transcript, progression or GPA workflows are complete.


## Master Admin Dashboard audited aggregate overview — Phase 210

- PR #497 connects the existing MAD operations overview to the authenticated `GET /platform/mad/overview` API and merged as `2d9bf990a2d1ee1cb7ab2f1baba6c22d1d2e6cf0` (2026-12-15).
- The endpoint returns aggregate-only counts for active platform grants, independent pending demo-data approvals, active tenant memberships, isolated TEST/SANDBOX demo datasets and platform-administrator audit outcomes over the preceding 24 hours.
- Access requires a verified platform-administrator principal, recent signed MFA step-up and the separate `audit.read` grant. The read and integrity-protected audit evidence are committed in one MongoDB transaction; missing authorization, inconsistent aggregate invariants or audit persistence failures fail closed.
- Exact-head ULMS continuous integration, CodeQL, dependency review and repository governance all completed successfully before merge.
- This operationalizes the MAD aggregate overview slice only. It does not complete live service telemetry, infrastructure/resource utilization, financial metrics, alerting, tenant-level drill-down or the broader MAD workstream; no tenant/member identifiers or demo fixture records are exposed by this endpoint.


## Application calendar and organization register accessibility — Phase 212

- The application-shell academic calendar register now has a descriptive screen-reader-only caption and explicit `scope="col"` semantics on all five column headers.
- The application-shell academic organization hierarchy register now has a descriptive screen-reader-only caption and explicit `scope="col"` semantics on all five column headers.
- Added `application-register-table-accessibility.test.mjs` to guard both live app-shell tables against missing captions or unscoped column headers.
- This closes two identified table-semantics gaps in the shared application shell. Exact-head CI is required before merge. It does not claim complete browser accessibility, calendar end-to-end acceptance, or any additional module completion.


## Academic policy editor action naming — Phase 213

- The icon-only close control in the academic calendar policy editor now exposes a context-specific accessible name for create versus edit mode.
- Repeated holiday removal controls now identify the holiday code (or its stable visible ordinal while a code is blank) in their accessible names.
- Added a regression assertion to the existing policy workspace test suite.
- This improves keyboard/screen-reader action identification in the policy editor; it does not claim complete policy workflow browser acceptance.


## Academic register row-action naming — Phase 214

- Calendar term actions identify the affected term and code for activation, dependency management, completion and cancellation.
- Calendar lifecycle/history actions identify the affected academic calendar by name.
- Organization hierarchy actions identify the affected organization by code for editing, moving, archiving, restoring and cancelling row edits.
- All 18 original click handlers are retained; regression coverage verifies contextual names and exactly one functional handler per action.
- This improves assistive-technology navigation for repeated actions in long registers. It does not claim browser E2E acceptance or complete academic module verification.


## Device installation-state reconciliation — Phase 215

- Reconcile the application-owned `appinstalled` state with the browser's standalone display-mode detection in the Devices & Offline workspace.
- Use the reconciled state consistently for readiness, install status, action disabling and confirmation messaging. This prevents a browser-installed app from being presented as not installed when the app-level event state has not yet updated.
- Add a regression test for the combined state and its UI consequences.
- Scope boundary: this is install-state accuracy only. It does not implement trusted-device enrollment, encrypted academic-data caching, or durable offline synchronization; those remain backend/API-dependent work.


## Learning instructor action accessibility — Phase 217

- The repeated instructor assignment actions now identify the specific assignment by title and stable record identifier: review submissions, publish draft and close assignment.
- Repeated submission review actions identify the submission and attempt for return-for-revision and mark-reviewed decisions.
- Existing mutation handlers, lifecycle guards, offering scope checks and response validation remain unchanged.
- A focused regression test verifies each contextual accessible name and preserves the original click-handler wiring.
- This is an accessibility improvement to the partial Learning & Teaching assignment workflow. It does not complete course content, attendance, discussions, assessment-to-gradebook linkage or any canonical module.


## Gradebook row-action accessibility — Phase 218

- Repeated assessment actions identify the assessment by name and stable identifier for open and submit-for-moderation actions.
- Student account link and revocation actions identify the student record/account context; draft score actions identify the enrollment.
- Independent moderation approve/return, returned-assessment reopen and approved-assessment publication actions identify the assessment.
- Results release, supersession and revocation actions identify the exact immutable snapshot.
- Regression coverage verifies contextual accessible names and retained action-handler wiring. Existing permission, lifecycle, tenant, reason, idempotency and API validation behavior remains unchanged.
- Scope boundary: this improves assistive-technology navigation in existing Gradebook workflows. It does not complete transcripts, GPA/CGPA, progression, appeals/resits or all academic-record modules.


## Academic calendar policy row-action accessibility — Phase 219

- Repeated policy register actions now identify the exact policy code and version for audit-history inspection, draft editing, publication and retirement.
- Existing policy mutation and audit-history handlers remain unchanged; server-side authorization, lifecycle and optimistic-concurrency controls remain authoritative.
- Added regression coverage for all four contextual names and retained handler wiring.
- This improves assistive-technology navigation in the existing policy administration workflow. It does not complete academic calendar governance or the ACA-001 acceptance criteria; authenticated browser E2E and the remaining cross-domain dependency integrations are still outstanding.


## Admissions-to-student handoff boundary — Phase 220

- The Admissions workspace now explicitly states that an accepted decision does not create a student resource, provision an identity-provider account, grant student tenant membership or enrol the applicant.
- This is a truthful capability boundary, not a delivered handoff. The current admissions decision transaction records the decision and outbox event only. Student self-enrolment separately requires an active student tenant membership and exactly one valid active student identity link.
- A future handoff must be a privileged, reasoned, idempotent and audited server-side workflow with transactionally consistent student-resource/identity-link creation, tenant membership and identity-provider orchestration, outbox events, concurrency protection, retry/reconciliation and real replica-set/HTTP tenant-isolation acceptance.
- No module status changes. ACA-006 remains In progress; no full admissions-to-student lifecycle completion is claimed.


## Evidence amendment — 16 December 2026

**Additional merged frontend lifecycle reliability slice:** PR #537, squash merge `adde66f59c1c0a2e50df70e2f05afeda3b79c605`, corrects shared authenticated API response handling. HTTP 401 expires the local session, clears active tenant context and authenticated workspace state, and prompts fresh sign-in. HTTP 403 remains an authorization denial and does not destroy a valid session. Regression tests cover the classifier and application cleanup. Exact-head ULMS CI, CodeQL, Dependency Review and Repository Governance passed before merge.

This improves a cross-cutting frontend lifecycle but does not change the 91-module roadmap labels or constitute live identity-provider acceptance. Module completion still requires each module's dedicated API-backed workflow and all lifecycle gates in this matrix.
