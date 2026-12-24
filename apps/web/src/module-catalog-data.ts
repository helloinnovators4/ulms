export type ModuleStatus = "In progress" | "Planned";
export type ModuleRecord = { id: string; workstream: string; name: string; dependencies: string[]; status: ModuleStatus; acceptance: string };
export const MODULE_CATALOG: readonly ModuleRecord[] = [
  {
    "id": "PLT-001",
    "workstream": "Platform and tenant foundations",
    "name": "Tenant context and isolation",
    "dependencies": [
      "IAM-001"
    ],
    "status": "In progress",
    "acceptance": "Every tenant request and async task is bound to trusted tenant context; cross-tenant negative tests pass."
  },
  {
    "id": "PLT-002",
    "workstream": "Platform and tenant foundations",
    "name": "Tenant provisioning and lifecycle",
    "dependencies": [
      "IAM-006"
    ],
    "status": "In progress",
    "acceptance": "Privileged tenant lifecycle transition policy is implemented as a foundation for guarded state changes and is being integrated with the tenant registry; full provisioning saga, API lifecycle, bootstrap, audit/outbox and replica-set/browser acceptance remain outstanding."
  },
  {
    "id": "PLT-003",
    "workstream": "Platform and tenant foundations",
    "name": "Platform configuration registry",
    "dependencies": [
      "IAM-001"
    ],
    "status": "In progress",
    "acceptance": "MongoDB migration and immutable configuration-value policy foundation are in progress, including scoped records, revision/current indexes and validation; authenticated API, atomic version promotion, audit/outbox, MAC and Vercel synchronization remain outstanding."
  },
  {
    "id": "PLT-004",
    "workstream": "Platform and tenant foundations",
    "name": "Feature flags and policy controls",
    "dependencies": [
      "IAM-003"
    ],
    "status": "In progress",
    "acceptance": "Deterministic scoped feature-flag policy evaluator is in progress, with fail-closed evaluation and rollout constraints; persistent registry, trusted context integration, MAC administration, cache consistency and full acceptance remain outstanding."
  },
  {
    "id": "PLT-005",
    "workstream": "Platform and tenant foundations",
    "name": "Institutional organization hierarchy",
    "dependencies": [],
    "status": "In progress",
    "acceptance": "Tenant-scoped campus/faculty/school/department hierarchy supports validated creation, inline name updates with optimistic concurrency, permission-guarded leaf-only soft archival, parent-first restoration and transactional subtree reparenting; active-child/active-parent safeguards, cycle/depth validation, descendant ancestry recalculation, parent-version serialization, optimistic concurrency and transactional outbox events; full lifecycle acceptance remains outstanding."
  },
  {
    "id": "PLT-006",
    "workstream": "Platform and tenant foundations",
    "name": "Localization and regional settings",
    "dependencies": [],
    "status": "In progress",
    "acceptance": "Regional formatting and settings validation foundation is in progress for BCP 47 locale, IANA timezone, ISO 4217 currency and academic calendar boundaries; tenant persistence, cross-domain adoption, audited MAC administration and browser/replica-set acceptance remain outstanding."
  },
  {
    "id": "IAM-001",
    "workstream": "Identity and access management",
    "name": "Authentication and session lifecycle",
    "dependencies": [],
    "status": "In progress",
    "acceptance": "Browser OIDC Authorization Code + PKCE, issuer/discovery/JWKS validation, ID-token verification, verified tenant-session discovery/selection, authenticated session lookup, access-token expiry handling and audited logout/revocation are implemented with focused tests; refresh-token rotation, idle/absolute expiry, account-wide session invalidation, recovery and production IdP provisioning remain outstanding."
  },
  {
    "id": "IAM-002",
    "workstream": "Identity and access management",
    "name": "Multi-factor authentication",
    "dependencies": [
      "IAM-001"
    ],
    "status": "In progress",
    "acceptance": "Privileged MAC services evaluate signed OIDC ACR/AMR/auth_time against explicit MFA method and freshness policy and transactionally audit step-up decisions; provider enrollment/challenge/recovery, complete sensitive-route inventory and live IdP/browser acceptance remain outstanding."
  },
  {
    "id": "IAM-003",
    "workstream": "Identity and access management",
    "name": "Role-based access control (RBAC)",
    "dependencies": [
      "IAM-001"
    ],
    "status": "In progress",
    "acceptance": "Role grants are least-privilege, scoped and enforced on APIs and UI actions."
  },
  {
    "id": "IAM-004",
    "workstream": "Identity and access management",
    "name": "Attribute-based access control (ABAC)",
    "dependencies": [
      "IAM-001",
      "PLT-001"
    ],
    "status": "In progress",
    "acceptance": "Policies evaluate trusted subject, resource, action and environment attributes."
  },
  {
    "id": "IAM-005",
    "workstream": "Identity and access management",
    "name": "Privileged access management",
    "dependencies": [
      "IAM-002",
      "IAM-003",
      "IAM-004"
    ],
    "status": "In progress",
    "acceptance": "Existing trusted platform-admin identity and signed MFA step-up foundations are extended with immutable, independently approved, tenant/platform-scoped privileged grants, explicit justification, bounded four-hour validity and deterministic actor/permission/scope/expiry evaluation. Durable request/approval/revocation lifecycle, approval quorum, grant APIs, break-glass, session binding, full audit lifecycle, MAD visibility and replica-set/end-to-end acceptance remain outstanding."
  },
  {
    "id": "IAM-006",
    "workstream": "Identity and access management",
    "name": "User lifecycle and identity provisioning",
    "dependencies": [
      "IAM-001",
      "PLT-001"
    ],
    "status": "In progress",
    "acceptance": "A tenant-bound lifecycle policy creates bounded invitations, allows only the invited subject to accept before expiry, supports suspension/reactivation and terminal deactivation, and rejects stale versions; invitation token issuance, identity linking, persistence, authorization, audit and end-to-end provisioning remain outstanding."
  },
  {
    "id": "IAM-007",
    "workstream": "Identity and access management",
    "name": "Security and administrative audit trail",
    "dependencies": [
      "PLT-001"
    ],
    "status": "In progress",
    "acceptance": "A versioned metadata-only audit envelope validates trusted actor/tenant attribution, action/outcome/resource, correlation and reason, rejects sensitive metadata, and computes a deterministic SHA-256 integrity digest; shared transactional writer, full producer coverage, keyed tamper evidence, retention/legal hold, search and end-to-end MAC/MAD acceptance remain outstanding."
  },
  {
    "id": "IAM-008",
    "workstream": "Identity and access management",
    "name": "Secret and credential management",
    "dependencies": [
      "PLT-001"
    ],
    "status": "In progress",
    "acceptance": "Immutable metadata-only secret reference policy validates secret-store references, secret class, tenant/platform scope, owner and consumer allowlists, lifecycle/version and bounded rotation schedule; provider-backed retrieval, workload identity, automated rotation, revocation, key hierarchy, MAC/MAD, audit and end-to-end acceptance remain outstanding."
  },
  {
    "id": "ACA-001",
    "workstream": "Academic administration",
    "name": "Academic calendar and term management",
    "dependencies": [
      "PLT-005",
      "PLT-006"
    ],
    "status": "In progress",
    "acceptance": "Tenant-scoped calendar lifecycle, immutable revision history and paginated history UI; guarded draft revision restore (PR #145); reasoned scheduled-term cancellation, tenant-scoped dependency registry and shared transactional term guard (PRs #143, #147); effective-dated institutional policy authoring/editing/publication/retirement, immutable calendar policy pinning, transactional audit/history APIs (PRs #135–#142); policy-enforced registration/examination windows and holiday boundaries (PR #149); policy pinning and term-window frontend (PR #151); retirement HTTP route exposure and malformed-body 400 handling (PRs #153, #156); real replica-set policy lifecycle persistence/audit/outbox/tenant-isolation test (PR #155); and real replica-set retirement-versus-new-pin race test (PR #157). Remaining: actual downstream registration/examination scheduling integration, automatic dependency adapters in timetable/course offering/enrolment/attendance/assessment/finance, cancellation compensation, policy and cancellation/restore frontend administration, live replica-set policy/audit/restore race and rollback acceptance, and production audit-role enforcement. ACA-001 remains in progress; none of these increments completes the module."
  },
  {
    "id": "ACA-002",
    "workstream": "Academic administration",
    "name": "Faculty, school and department management",
    "dependencies": [
      "PLT-005"
    ],
    "status": "In progress",
    "acceptance": "Reuses the tenant-scoped campus/faculty/school/department hierarchy API and workspace with guarded lifecycle, optimistic concurrency and outbox; academic-specific programme/staff ownership, effective-dated leadership and full replica-set/browser acceptance remain outstanding."
  },
  {
    "id": "ACA-003",
    "workstream": "Academic administration",
    "name": "Program and curriculum management",
    "dependencies": [
      "ACA-002"
    ],
    "status": "In progress",
    "acceptance": "Tenant-scoped programme resources and versioned curricula support draft creation/editing, requirement composition, publication and retirement through authenticated APIs and the dedicated curriculum workspace; admission, progression and full academic-rule integration remain outstanding."
  },
  {
    "id": "ACA-004",
    "workstream": "Academic administration",
    "name": "Course catalog management",
    "dependencies": [
      "ACA-002",
      "ACA-003"
    ],
    "status": "In progress",
    "acceptance": "Tenant-scoped course records support validated creation/editing and guarded activation/archive in the dedicated course catalogue; prerequisite graph enforcement, equivalencies and complete catalogue governance remain outstanding."
  },
  {
    "id": "ACA-005",
    "workstream": "Academic administration",
    "name": "Class, cohort and section management",
    "dependencies": [
      "ACA-004"
    ],
    "status": "In progress",
    "acceptance": "Course offerings are created and edited against active courses, published calendar terms and tenant organizations, with guarded activation/close/complete/cancel lifecycle actions; section/cohort management, capacity, timetable, staff assignment and room-conflict workflows remain outstanding."
  },
  {
    "id": "ACA-006",
    "workstream": "Academic administration",
    "name": "Student admission and enrollment",
    "dependencies": [
      "IAM-006",
      "ACA-001",
      "ACA-005"
    ],
    "status": "In progress",
    "acceptance": "Admissions supports tenant-scoped intakes, eligibility-checked applicant submissions, reviewer decisions and applicant self-history/withdrawal; active course-offering enrollment supports trusted student identity, duplicate protection and reasoned withdrawal. Admission-to-student provisioning, prerequisites, capacity/waitlists, fee holds, timetable checks and full lifecycle coordination remain outstanding."
  },
  {
    "id": "ACA-007",
    "workstream": "Academic administration",
    "name": "Academic progression and standing",
    "dependencies": [
      "ACA-006",
      "REC-004"
    ],
    "status": "In progress",
    "acceptance": "Pure versioned academic-progression policy evaluator validates GPA/credit/term thresholds, returns explainable unmet criteria and blocks automatic positive outcomes for pending grades, active appeals or unresolved transfer credit; tenant-scoped persistence, institutional policy authoring, review/override workflows, event integration and replica-set/browser acceptance remain outstanding."
  },
  {
    "id": "ACA-008",
    "workstream": "Academic administration",
    "name": "Timetable and room scheduling",
    "dependencies": [
      "ACA-005",
      "PPL-004"
    ],
    "status": "In progress",
    "acceptance": "Tenant-scoped timetable create/list/get/update/publish API, strict MongoDB migration 0052, transactional writes and outbox, trusted tenant context, authorization, optimistic concurrency, and responsive timetable workspace with deterministic weekly room/staff/cohort conflict detection are implemented (PR #846, merge 8d5563140495a69942f2e9833b5664af3909e6bf). Remaining: authoritative room/staff/cohort registry validation, academic-term dependency integration, history/cancellation/archive lifecycle, timezone/DST/date-specific exceptions, replica-set concurrent create/update and cross-tenant HTTP negative tests, explicit permission seeding, and full browser E2E plus WCAG 2.2 acceptance. ACA-008 remains in progress; this is not whole-module acceptance."
  },
  {
    "id": "LRN-001",
    "workstream": "Learning operations",
    "name": "Course learning workspace",
    "dependencies": [
      "ACA-005",
      "IAM-003"
    ],
    "status": "In progress",
    "acceptance": "Student course-space API resolves the authenticated student's active tenant membership and exactly-one active identity link, filters active enrolments, and returns tenant-matched academic course offerings/course records in a bounded transaction. LearningWorkspace renders strictly validated course cards and filters student assignments by offering. Service and contract tests cover permission denial, foreign-tenant enrolments, missing/mismatched records, deduplication and empty results. Remaining: instructor-facing course home, learning content/materials, lessons/resources, attendance, discussions, assessment, gradebook integration, file delivery, timetable/calendar, progress tracking, messaging, LTI, browser E2E and replica-set acceptance."
  },
  {
    "id": "LRN-002",
    "workstream": "Learning operations",
    "name": "Learning content management",
    "dependencies": [
      "LRN-001"
    ],
    "status": "In progress",
    "acceptance": "Immutable versioned learning-content metadata and draft/publish/archive policy with safe HTTPS links, MIME/size/SHA-256 constraints, learner/staff audience metadata and permissioned transitions. Remaining: authenticated tenant API, persistence/migration/indexes, object-store scanning and byte verification, current enrolment/staff authorization, workspace, audit/outbox and replica-set/browser/WCAG acceptance."
  },
  {
    "id": "LRN-003",
    "workstream": "Learning operations",
    "name": "Learning activities and resources",
    "dependencies": [
      "LRN-001"
    ],
    "status": "In progress",
    "acceptance": "Learning activity lifecycle and completion policy foundation: strict activity-type, text, UTC availability-window and completion-mode validation; fail-closed student/staff scope and availability checks; monotonic, idempotent completion transitions. Remaining: tenant-scoped activity/resource APIs, MongoDB persistence/indexes/migrations, activity publication lifecycle, per-learner completion ledger, audit/outbox, dedicated responsive learner/instructor workspace, API/replica-set/browser acceptance."
  },
  {
    "id": "LRN-004",
    "workstream": "Learning operations",
    "name": "Assignment creation and submission",
    "dependencies": [
      "LRN-001",
      "LRN-002"
    ],
    "status": "In progress",
    "acceptance": "Tenant-scoped assignment APIs and LearningWorkspace support draft creation, publication, closure, student submission/resubmission, instructor review/return, deadline checks, identity-bound enrollment and transactional outbox events. File/rubric integrations, complete course workspace linkage, richer grading integration and replica-set/browser/accessibility acceptance remain open."
  },
  {
    "id": "LRN-005",
    "workstream": "Learning operations",
    "name": "Assessment and examination management",
    "dependencies": [
      "ACA-005",
      "LRN-001"
    ],
    "status": "In progress",
    "acceptance": "Tenant-scoped Gradebook assessment API: draft creation/listing, 100% weight-budget enforcement, guarded draft-to-open transition, active offering checks, transactional outbox, strict MongoDB validators/indexes and replica-set HTTP tenant-isolation tests (PR #175); initial responsive Gradebook assessment workspace with offering lookup, draft form, weight indicators and lifecycle controls (PR #176). Remaining: full course-offering/term administration, scheduling, roster eligibility, attempts, score entry, submission completeness, moderation, grading schemes, immutable result snapshots, release workflows, student results and full recovered workspace parity. LRN-005 remains in progress."
  },
  {
    "id": "LRN-006",
    "workstream": "Learning operations",
    "name": "Learning gradebook",
    "dependencies": [
      "LRN-004",
      "LRN-005"
    ],
    "status": "In progress",
    "acceptance": "Authenticated Gradebook workspace and API provide course-offering/roster selection, assessment registers, grading schemes, draft score entry, assessment submission, moderation, immutable result snapshots and release lifecycle. End-to-end grading policy, institutional configuration, integration coverage, replica-set/browser/accessibility and production acceptance remain open."
  },
  {
    "id": "LRN-007",
    "workstream": "Learning operations",
    "name": "Class attendance management",
    "dependencies": [
      "ACA-005",
      "PPL-004"
    ],
    "status": "In progress",
    "acceptance": "Deterministic attendance mark/correction policy foundation and unit tests; tenant-scoped session/roster API, transactional persistence/audit/outbox, corrections workflow, reporting, offline capture and complete instructor/student workspaces remain outstanding."
  },
  {
    "id": "LRN-008",
    "workstream": "Learning operations",
    "name": "Course discussions and collaboration",
    "dependencies": [
      "LRN-001",
      "COM-003"
    ],
    "status": "In progress",
    "acceptance": "Immutable thread/post/moderation policy contracts and unit tests; tenant-scoped persistence, membership authorization, subscriptions, notification fan-out, moderation queues and complete learner/instructor workspaces remain outstanding."
  },
  {
    "id": "REC-001",
    "workstream": "Grades and academic records",
    "name": "Grade entry",
    "dependencies": [
      "LRN-006",
      "IAM-003"
    ],
    "status": "In progress",
    "acceptance": "Gradebook APIs and workspace support tenant-scoped draft score entry/revision for active enrollments, bounded roster projections, identity-link separation, optimistic concurrency and transactional outbox events. Full institutional grading configuration, audit review, replica-set/browser and production acceptance remain open."
  },
  {
    "id": "REC-002",
    "workstream": "Grades and academic records",
    "name": "Grade review and approval",
    "dependencies": [
      "REC-001",
      "IAM-004"
    ],
    "status": "In progress",
    "acceptance": "Gradebook APIs and workspace support submitted-assessment moderation, independent approve/return decisions, reasoned immutable moderation history, controlled reopen by original submitter and optimistic lifecycle checks. Institutional moderation policy, appeals, full audit/replica-set/browser/accessibility and production acceptance remain open."
  },
  {
    "id": "REC-003",
    "workstream": "Grades and academic records",
    "name": "Results publication",
    "dependencies": [
      "REC-002"
    ],
    "status": "In progress",
    "acceptance": "Gradebook APIs and workspace create integrity-protected weighted result snapshots and idempotent RELEASE/SUPERSEDE/REVOKE events; student workspace exposes released-results history and export. Transcript integration, institutional policy, communication delivery, revocation propagation, replica-set/browser/accessibility and production acceptance remain open."
  },
  {
    "id": "REC-004",
    "workstream": "Grades and academic records",
    "name": "Academic record management",
    "dependencies": [
      "ACA-006",
      "REC-003"
    ],
    "status": "In progress",
    "acceptance": "Tenant-scoped immutable result snapshots and release ledger, integrity verification, student identity links, authorized student history and released-results workspace; full cross-domain academic record, corrections, official transcript coordination and registrar acceptance remain outstanding."
  },
  {
    "id": "REC-005",
    "workstream": "Grades and academic records",
    "name": "Academic transcript management",
    "dependencies": [
      "REC-004"
    ],
    "status": "In progress",
    "acceptance": "Deterministic immutable transcript snapshot policy validates trusted tenant binding, finalized-result identifiers, course offering/attempt uniqueness, bounded credit precision, timezone-aware timestamps, strict input shape and canonical SHA-256 integrity checks; transactional storage, issuer authorization/signing, revocation/reissue, official rendering, student/registrar workspaces and replica-set/browser acceptance remain outstanding."
  },
  {
    "id": "PPL-001",
    "workstream": "Student, staff and faculty",
    "name": "Student profile management",
    "dependencies": [
      "IAM-006",
      "PLT-001"
    ],
    "status": "In progress",
    "acceptance": "Tenant-scoped student profile API resolves self-service identity through active membership and identity links, supports registrar operations, optimistic versions, idempotent writes and transactional outbox; authenticated student workspace uses a shared tenant-bound response contract. PR #1030 adds deterministic bounded API email validation; PR #1032 adds the matching frontend command/response contract validator and malformed/adversarial regression tests; PR #1033 adds matching dot-atom local-part validation to API and frontend. Exact-head checks passed for those increments, and the underlying profile vertical slice passed three-member replica-set HTTP acceptance. PR #1104 merged after all five exact-head workflows passed; it adds descriptor-based student profile command snapshots, rejects accessors/symbols/hidden/unknown properties and hostile reflection, rejects body-supplied student identity in favor of the trusted route, and applies the same boundary to self-service updates. Remaining: permission catalogue/grant provisioning, student identity lifecycle completion, browser E2E and privacy/records-lifecycle acceptance."
  },
  {
    "id": "PPL-002",
    "workstream": "Student, staff and faculty",
    "name": "Staff and faculty profiles",
    "dependencies": [
      "IAM-006",
      "PLT-001"
    ],
    "status": "In progress",
    "acceptance": "Strict immutable draft profile and independent approval-evidence policy with bounded staff identifiers/names, effective-dated affiliations and sensitive-field rejection. PRs #1039/#1040 harden hostile payload boundaries; PR #1037 adds the workspace destination. PR #1050 (merged) adds authenticated tenant-scoped read/update APIs, active staff-resource binding, explicit read/manage authorization, optimistic concurrency, idempotent writes, transactional outbox, tenant-scoped indexes/migration and a responsive Staff & Faculty workspace. PR #1061 (merged) binds idempotency replay to the optimistic version. PR #1094 adds descriptor-based safe snapshots, rejects hidden/accessor fields and fails closed on hostile proxy reflection; all five exact-head workflows passed, but the PR remains draft and unmerged. Remaining: independently executable approval workflow, full employment/appointment lifecycle, staff directory/search and identity provisioning, permission catalogue/grant provisioning, replica-set HTTP cross-tenant negative tests, browser E2E, WCAG and privacy/records-lifecycle acceptance."
  },
  {
    "id": "PPL-003",
    "workstream": "Student, staff and faculty",
    "name": "Academic responsibilities",
    "dependencies": [
      "PPL-002",
      "ACA-002"
    ],
    "status": "In progress",
    "acceptance": "A pure policy validates effective-dated staff responsibility assignments using inclusive date-only ranges, open-ended assignments, stable responsibility keys and exact overlap detection for the same staff member, organizational unit and responsibility. PR #1046 rejects hostile object/array input and bounds conflict analysis. Remaining: trusted tenant binding, staff/unit reference validation, versioned MongoDB persistence with concurrent overlap protection, authenticated RBAC/ABAC APIs, approvals, audit/outbox, Faculty workspace integration and replica-set/browser acceptance."
  },
  {
    "id": "PPL-004",
    "workstream": "Student, staff and faculty",
    "name": "Staff assignments and availability",
    "dependencies": [
      "PPL-002"
    ],
    "status": "In progress",
    "acceptance": "UTC staff scheduling plus trusted-tenant effective-dated employment and IANA-timezone recurring availability policies. PR #1044 hardens assignment and availability input boundaries. Persistence, authorization, concurrency-safe booking, audit/outbox, timetable integration and staff workspace remain outstanding."
  },
  {
        "id": "PPL-005",
        "workstream": "Student, staff and faculty",
        "name": "People documents and credentials",
        "dependencies": [
            "PPL-001",
            "PPL-002"
        ],
        "status": "In progress",
        "acceptance": "Tenant-bound document metadata policy validates strict payload shape, opaque storage references, allowlisted media types, bounded size, SHA-256 checksum, canonical dates, classification and retention references; records begin quarantined, release requires a clean scan assertion and independent reviewer, and revocation is attributable and terminal. PR #1049 adds hidden-property/symbol rejection; PR #1051 adds persisted lifecycle revalidation and monotonic transition chronology. Encrypted storage, scanning, authenticated authorization, durable persistence, retention enforcement, issuer-signed credential verification, user workspaces and replica-set/browser acceptance remain outstanding."
    },
  {
    "id": "FIN-001",
    "workstream": "Finance and payments",
    "name": "Fee structure and pricing rules",
    "dependencies": [
      "ACA-003",
      "PLT-006"
    ],
    "status": "In progress",
    "acceptance": "Tenant/program/cohort/term-scoped fee schedules use explicit ISO currency and integer minor units, effective dates, immutable fee lines, independent versioned publication and retirement; persistent authenticated billing integration and acceptance remain required."
  },
  {
    "id": "FIN-002",
    "workstream": "Finance and payments",
    "name": "Student billing and account ledger",
    "dependencies": [
      "FIN-001",
      "PPL-001"
    ],
    "status": "In progress",
    "acceptance": "Append-only student account policy validates tenant/account/currency scope, integer-minor-unit debit/credit entries, balance arithmetic and exact reversals; balanced journal policy validates tenant-bound single-currency postings, safe integer amounts, immutable entries and equal debit/credit totals. PR #1010 adds compensating journal reversals with side-swapped postings, preserved account/amount/currency/memo, distinct idempotency key and required reason. PR #1096 adds strict own-property descriptor validation and immutable null-prototype snapshots at the student-ledger input boundary, rejecting inherited, symbol, accessor and hidden fields and failing closed on hostile proxy reflection. An initial branch iteration exposed test cases accidentally appended to production source; this was corrected before the current head. At exact head 3a2f299aecc8fbd49f98a7e1197ab16c50eaa28a, all five workflows passed: ULMS CI, CodeQL, API container, dependency review and repository governance. PR #1096 remains draft and unmerged. Durable transactional posting, unique database idempotency, posted-state/duplicate-reversal enforcement, authenticated APIs, fee/payment integration, audit/outbox, Finance workspace and replica-set/browser acceptance remain outstanding."
  },
  {
    "id": "FIN-003",
    "workstream": "Finance and payments",
    "name": "Payment processing",
    "dependencies": [
      "FIN-002",
      "INT-001",
      "INT-004"
    ],
    "status": "In progress",
    "acceptance": "Payment intent policy binds tenant-owned provider references and accepts only matching trusted-adapter verification evidence, amount/currency and monotonic terminal states; PR #1028 enforces provider-event occurrence within the persisted intent creation/expiry window. Provider-specific signature verification, durable idempotency, ledger/audit/outbox posting, reconciliation and Finance workspace remain outstanding."
  },
  {
    "id": "FIN-004",
    "workstream": "Finance and payments",
    "name": "Receipts and payment confirmations",
    "dependencies": [
      "FIN-003"
    ],
    "status": "In progress",
    "acceptance": "A pure policy creates immutable tenant/invoice/attempt-bound receipts only from successful settlement evidence with provider event and verification provenance. Remaining: trusted callback and settlement integration, tenant-scoped receipt persistence, unique indexes, atomic audit/outbox, authenticated issuance/retrieval, ledger reconciliation and replica-set/browser acceptance."
  },
  {
    "id": "FIN-005",
    "workstream": "Finance and payments",
    "name": "Scholarships, sponsorships and waivers",
    "dependencies": [
      "FIN-002",
      "IAM-004"
    ],
    "status": "In progress",
    "acceptance": "Awards and waivers follow eligibility, approval and audit rules."
  },
  {
    "id": "FIN-006",
    "workstream": "Finance and payments",
    "name": "Refunds and financial adjustments",
    "dependencies": [
      "FIN-002",
      "FIN-003"
    ],
    "status": "In progress",
    "acceptance": "Refund request policy binds a request to a captured tenant-owned payment and matching original FIN-002 ledger credit; reserves requested/approved/submitted/settled amounts to prevent over-refund; enforces maker-checker separation, provider-reference binding and matching trusted-adapter verification. PR #1029 enforces review-after-request, submission-after-approval and verified-outcome-after-submission chronology. PR #1091 adds primary-repository-only strict input snapshots that reject non-enumerable and hostile proxy-backed records; All five exact-head workflows (ULMS CI, CodeQL, API container, dependency review and governance) passed; PR #1091 remains a draft and unmerged. No matching refund-policy implementation path has yet been verified in the companion repository. Durable reservations, transactional ledger/audit/outbox, provider refund adapters, APIs, workspaces and replica-set/browser acceptance remain outstanding."
  },
  {
    "id": "FIN-007",
    "workstream": "Finance and payments",
    "name": "Finance reconciliation and reporting",
    "dependencies": [
      "FIN-002",
      "FIN-003",
      "FIN-006"
    ],
    "status": "In progress",
    "acceptance": "Deterministic read-only reconciliation preview matches trusted provider/account/reference, currency, direction and minor-unit amounts; supports split settlements and explicit unmatched, ambiguous, partial, amount, currency and direction exceptions with per-currency totals; tenant-scoped ingestion, persistent batch lifecycle, maker-checker approval, ledger posting, audit/outbox, reporting and replica-set/browser acceptance remain outstanding."
  },
  {
    "id": "LIB-001",
    "workstream": "Library services",
    "name": "Library catalog and holdings",
    "dependencies": [
      "PLT-001"
    ],
    "status": "In progress",
    "acceptance": "Tenant-scoped catalog API and authenticated responsive library workspace support create/search for books, journals, theses, media and digital materials with strict MongoDB validation, unique tenant/accession and tenant search indexes, trusted tenant context, permission checks, bounded validation, escaped search, transactional outbox and migration 0054. Remaining: physical holdings/copies, digital entitlements, update/withdraw lifecycle, permission provisioning, replica-set HTTP tenant-negative tests, browser E2E and WCAG 2.2 acceptance."
  },
  {
    "id": "LIB-002",
    "workstream": "Library services",
    "name": "Digital library resources",
    "dependencies": [
      "LIB-001",
      "IAM-003"
    ],
    "status": "In progress",
    "acceptance": "A deterministic tenant-bound digital-resource license policy validates resource ownership, license status/window, permitted view/download/offline actions, audience roles and concurrency limits with focused unit tests. Persistent license registry, trusted entitlement resolution, atomic session leases, secure content delivery, MAC/MAD, offline enforcement and provider/browser/replica-set acceptance remain open."
  },
  {
    "id": "LIB-003",
    "workstream": "Library services",
    "name": "Circulation and loan management",
    "dependencies": [
      "LIB-001",
      "PPL-001"
    ],
    "status": "In progress",
    "acceptance": "Tenant-bound checkout, renewal, return and lost-item policies enforce active membership evidence, copy availability, tenant loan-policy limits, no pending holds on renewal, optimistic versions, immutable lifecycle events and no implicit fine charge. PR #1097 adds descriptor-based null-prototype snapshots to the shared strict-record boundary for commands, eligibility, availability, holds and policy evidence; rejects inherited, symbol, accessor and non-enumerable properties; and fails closed on hostile proxy reflection. Exact-head workflows are in progress (dependency review and governance passed; CI, CodeQL and API container still running). Durable atomic copy reservation, unique idempotency, concurrent checkout/return transaction handling, hold queue atomicity, fine assessment, authorization and replica-set/browser acceptance remain outstanding."
  },
  {
    "id": "LIB-004",
    "workstream": "Library services",
    "name": "Reservations and holds",
    "dependencies": [
      "LIB-001",
      "LIB-003"
    ],
    "status": "In progress",
    "acceptance": "Trusted tenant/member/actor policy creates FIFO hold requests from verified eligibility and holdable-item policy, enforces active-hold limits/idempotency and queue expiry; assigns available copies only to the oldest queued hold, binds a pickup deadline, links fulfilment to the exact LIB-003 loan, and supports terminal versioned cancellation/expiry. Durable queue sequencing, copy/loan transactions, APIs, audit/outbox, notices, workspaces and replica-set/browser acceptance remain outstanding."
  },
  {
    "id": "LIB-005",
    "workstream": "Library services",
    "name": "Library fines and charges",
    "dependencies": [
      "LIB-003",
      "FIN-002"
    ],
    "status": "In progress",
    "acceptance": "Deterministic tenant-bound assessment policy derives overdue charges from authoritative LIB-003 loan events, applies UTC elapsed-day/grace/daily-rate/cap rules, and adds lost-item replacement or trusted post-return damage charges. Validates tenant, loan, member, copy, policy version/effectivity, terminal-event version, ISO currency shape, integer minor units, idempotency and safe arithmetic. Durable policy registry, currency resolution, APIs, persistence, FIN-002 journal posting, audit/outbox, scheduled assessment, waivers/disputes, workspaces, replica-set and browser acceptance remain outstanding."
  },
  {
    "id": "COM-001",
    "workstream": "Communication and notices",
    "name": "Notice and announcement publishing",
    "dependencies": [
      "IAM-003"
    ],
    "status": "In progress",
    "acceptance": "Tenant-scoped immutable policy supports draft, independent approval, scheduled/immediate publication and audited withdrawal; merged PR #759 adds a frontend command/response contract with strict data-only payload validation, trusted tenant/actor binding, same-tenant non-duplicate audience scopes (maximum 100), bounded content, explicit-offset timestamps, idempotency/version checks and tenant-bound response/lifecycle validation. Adversarial regression tests cover accessors, hidden/symbol/inherited/unknown fields and sparse/custom arrays. PR #1093 adds primary-only strict announcement draft, approval and transition record snapshots, rejecting inherited, symbol, non-enumerable and accessor fields and hostile proxy reflection; All five exact-head workflows (ULMS CI, CodeQL, API container, dependency review and repository governance) have passed; PR #1093 remains draft and unmerged. The companion repository has a different API source layout and no equivalent communications policy path has been mapped. Backend persistence, publisher authorization, trusted audience resolution, scheduled publication worker, withdrawal API, audit/outbox, delivery integration and production acceptance remain open."
  },
  {
    "id": "COM-002",
    "workstream": "Communication and notices",
    "name": "Audience targeting and segmentation",
    "dependencies": [
      "PLT-001",
      "IAM-004"
    ],
    "status": "In progress",
    "acceptance": "Tenant-scoped audience policy normalizes immutable rules for user, role, cohort, department and campus selectors; verified active memberships are matched within the audience tenant, explicit exclusions win, and tenant-wide targeting requires an independent approver. Persistence, trusted membership resolution, authenticated APIs, COM-001/COM-003 delivery integration, audit/outbox and production browser/replica-set acceptance remain outstanding."
  },
  {
    "id": "COM-003",
    "workstream": "Communication and notices",
    "name": "Notification delivery orchestration",
    "dependencies": [
      "COM-001",
      "INT-001"
    ],
    "status": "In progress",
    "acceptance": "Tenant-scoped in-app inbox, authorization, read state, pagination and transactional outbox persistence are implemented. Companion PR #363 hardens notification-create inputs with descriptor-based snapshots and hostile-object regression tests; its exact-head workflows have not yet been reported. External channel delivery, retries/receipts, provider adapters and complete preference/announcement integration remain open."
  },
  {
    "id": "COM-004",
    "workstream": "Communication and notices",
    "name": "Communication templates",
    "dependencies": [
      "COM-001"
    ],
    "status": "In progress",
    "acceptance": "Policy validates stable identifiers, canonical BCP 47 locales, positive versions, declared/required placeholders and bounded scalar plain-text rendering; tenant-scoped persistence, immutable publication lifecycle, authorization, audit/outbox, delivery integration and full acceptance remain open."
  },
  {
        "id": "COM-005",
        "workstream": "Communication and notices",
        "name": "User communication preferences",
        "dependencies": [
            "IAM-001"
        ],
        "status": "In progress",
        "acceptance": "Authenticated self-service preference API with tenant-scoped strict MongoDB storage, unique tenant/subject key, immutable channel matrix, mandatory system in-app delivery, optimistic concurrency and transactional outbox metadata; responsive authenticated preference panel. Primary PR #1088 merged after five exact-head workflows passed and enforces recipient-aware in-app preference suppression. Companion PR #362 also merged, adding tenant-scoped preference APIs and workspace, strict MongoDB persistence/migration, mandatory system notices, optimistic concurrency, audit/outbox and optional in-app suppression. Companion PR #364 hardens both preference command and nested matrix snapshots against hidden/accessor/inherited/symbol/proxy-backed inputs; its exact-head workflows are queued or in progress. Email/push dispatch adapters, consent/version history, provider privacy controls and replica-set/browser acceptance remain outstanding; COM-005 remains partial."
    },
  {
    "id": "MAC-001",
    "workstream": "Master Admin Console",
    "name": "Tenant administration console",
    "dependencies": [
      "PLT-002",
      "IAM-005"
    ],
    "status": "In progress",
    "acceptance": "Privileged tenant-command policy requires platform-scoped tenant-management grant, fresh phishing-resistant MFA for requester and independent approver, exact approval scope, expected tenant version, reason, idempotency and ten-minute expiry. Tenant registry, lifecycle execution/provisioning saga, authenticated MAC APIs/workspace, durable approval/audit/outbox, infrastructure orchestration and replica-set/browser acceptance remain outstanding."
  },
  {
    "id": "MAC-002",
    "workstream": "Master Admin Console",
    "name": "Platform configuration console",
    "dependencies": [
      "PLT-003",
      "IAM-005"
    ],
    "status": "In progress",
    "acceptance": "A metadata-only configuration revision policy validates platform/tenant scope, versioned Vercel targets, safe public values, IAM-008 secret references and independent production approval; MAC UI, transactional revision store, Vercel sync, drift detection, rollback and post-deploy verification remain outstanding."
  },
  {
    "id": "MAC-003",
    "workstream": "Master Admin Console",
    "name": "Security policy administration",
    "dependencies": [
      "IAM-003",
      "IAM-004",
      "IAM-005"
    ],
    "status": "In progress",
    "acceptance": "Pure fail-closed privileged command policy for RBAC, ABAC, MFA, session, tenant-isolation and API-access policy create/update/retire. Requires platform-scoped policy-management grant and fresh phishing-resistant MFA; independent approver(s) with separate grants and fresh MFA; one approval for restrictive/neutral changes and two for weakening; exact policy, scope, action, version, revision and payload-digest binding; reason, idempotency, 15-minute command expiry and execution-time version/digest recheck. Durable policy registry, signed IAM grant/session/MFA verification, approval persistence/quorum, transactional audit/outbox, enforcement propagation, simulation/rollback, MAC workspace and replica-set/browser acceptance remain outstanding."
  },
  {
    "id": "MAC-004",
    "workstream": "Master Admin Console",
    "name": "Integration and infrastructure administration",
    "dependencies": [
      "INT-001",
      "IAM-005"
    ],
    "status": "In progress",
    "acceptance": "Immutable provider registration metadata, tenant/platform scope, secret-reference-only configuration, bounded capabilities and independently approved lifecycle policy with unit tests; authenticated MAC workspace/API, durable registry, runtime connectors, hosting orchestration, audit/outbox, MAD health and replica-set/browser acceptance remain outstanding."
  },
  {
    "id": "MAC-005",
    "workstream": "Master Admin Console",
    "name": "Demo-data lifecycle management",
    "dependencies": [
      "PLT-001",
      "IAM-005"
    ],
    "status": "In progress",
    "acceptance": "Platform-scoped synthetic TEST/SANDBOX datasets; validated demo-only fixtures; production environment rejected; create/enable/disable/hide/unhide/remove via two-person approval and transactional integrity-audited execution; disabled-by-default creation and metadata-only inventory. Service/repository and replica-set HTTP test foundations exist. Browser lifecycle, all-consumer tenant isolation, production-path exclusion, retention/monitoring, accessibility/load and exact-head replica-set acceptance remain open."
  },
  {
    "id": "MAD-001",
    "workstream": "Master Admin Dashboard",
    "name": "Platform and service health overview",
    "dependencies": [
      "OPS-002",
      "OPS-003"
    ],
    "status": "In progress",
    "acceptance": "PR #976 adds validated no-store liveness/readiness checks for the serving API instance to the authenticated MAD workspace. This increment adds an immutable aggregate snapshot policy for 1–100 component observations, unique service IDs, UTC timestamps, opaque source references, bounded P95/error/availability metrics, stale-to-unknown semantics and worst-case status/counts. The policy validates supplied observations only; telemetry ingestion, dependency probes, durable history, authenticated fleet-wide aggregation, alerts and complete dashboard acceptance remain outstanding."
  },
  {
    "id": "MAD-002",
    "workstream": "Master Admin Dashboard",
    "name": "Tenant activity and onboarding visibility",
    "dependencies": [
      "PLT-002",
      "INT-003"
    ],
    "status": "In progress",
    "acceptance": "Authenticated MAD overview reports bounded tenant lifecycle totals, 24-hour tenant creation and explicitly labelled recorded activity-projection events, with aggregate integrity checks, audit and typed frontend visibility. Projection/outbox coverage, provisioning telemetry, freshness and replica-set/browser acceptance remain outstanding."
  },
  {
    "id": "MAD-003",
    "workstream": "Master Admin Dashboard",
    "name": "Service performance and reliability metrics",
    "dependencies": [
      "OPS-002"
    ],
    "status": "In progress",
    "acceptance": "Deterministic SLI/SLO policy validates bounded request counters, reconciled success/failure totals, p95 latency, observation windows and freshness; returns healthy/degraded/unknown without treating stale or low-volume telemetry as healthy. Source telemetry ingestion, durable rollups, versioned SLO registry, MAD charts/alerts, audit/outbox and replica-set/browser/load acceptance remain outstanding."
  },
  {
    "id": "MAD-004",
    "workstream": "Master Admin Dashboard",
    "name": "Resource utilization and capacity view",
    "dependencies": [
      "OPS-002",
      "OPS-003"
    ],
    "status": "In progress",
    "acceptance": "Deterministic source-attributed capacity policy validates resource type/unit, capacity, usage, canonical observation windows and sample size; returns healthy/warning/critical/unknown with headroom and freshness safeguards. Telemetry ingestion, durable trends, governed inventory/threshold registry, MAD workspace, alerts, audit/outbox and replica-set/browser/load acceptance remain outstanding."
  },
  {
    "id": "MAD-005",
    "workstream": "Master Admin Dashboard",
    "name": "Financial metrics and operational alerts",
    "dependencies": [
      "FIN-007",
      "OPS-002"
    ],
    "status": "In progress",
    "acceptance": "Source-attributed aggregate financial metric evaluation with currency/unit validation, freshness and sample-size safeguards, explicit healthy/warning/critical/unknown states and immutable results. Remaining: authenticated metric ingestion, currency-aware aggregation, durable history, MAC-governed thresholds, MAD dashboards, alert lifecycle/delivery, audit/outbox and replica-set/browser/load acceptance."
  },
  {
    "id": "INT-001",
    "workstream": "Integration and orchestration",
    "name": "Provider adapter framework",
    "dependencies": [
      "PLT-003"
    ],
    "status": "In progress",
    "acceptance": "Immutable versioned provider adapter contract foundation validates canonical HTTPS endpoints, secret-store references, declared capabilities, tenant-scoped isolation, mutation idempotency and bounded retry policy; runtime registry, concrete connectors, credential exchange/rotation, health/circuit breakers, MAC/MAD integration and provider conformance acceptance remain outstanding."
  },
  {
    "id": "INT-002",
    "workstream": "Integration and orchestration",
    "name": "Webhook intake and verification",
    "dependencies": [
      "INT-001"
    ],
    "status": "In progress",
    "acceptance": "A reusable verifier authenticates exact raw-body HMAC, bounded timestamp, header uniqueness and stable event envelope; HTTP intake, tenant secret resolution, durable idempotency, replay monitoring and replica-set acceptance remain outstanding."
  },
  {
    "id": "INT-003",
    "workstream": "Integration and orchestration",
    "name": "Durable event and transactional outbox",
    "dependencies": [
      "PLT-001"
    ],
    "status": "In progress",
    "acceptance": "Committed business changes publish durable events with idempotent consumers."
  },
  {
    "id": "INT-004",
    "workstream": "Integration and orchestration",
    "name": "Payment orchestration",
    "dependencies": [
      "INT-001",
      "INT-002"
    ],
    "status": "In progress",
    "acceptance": "Pure policy creates immutable tenant/provider-bound payment intents and enforces pending/terminal callback transitions, UUID idempotency, duplicate event handling and expiry; provider execution, persistence, verified callback integration, outbox, retries, reconciliation, frontend and acceptance remain open."
  },
  {
    "id": "INT-005",
    "workstream": "Integration and orchestration",
    "name": "Hosting and infrastructure orchestration",
    "dependencies": [
      "PLT-003",
      "IAM-005"
    ],
    "status": "In progress",
    "acceptance": "A provider-neutral hosting manifest validator and deterministic tenant-bound provisioning policy validate provider/version/status, supported regions/resources/capabilities, secret-reference-only credentials, artifact/config revisions, cost ceilings and idempotency; production plans require independent fresh approval, network isolation, backup/recovery objectives and demo-data exclusion. Remaining: persistent registry/plans, vault-backed provider adapters, idempotent infrastructure execution, actual quota/cost enforcement, rollback, RBAC/ABAC, audit/outbox, MAC/MAD integration and provider/replica-set/browser acceptance."
  },
  {
    "id": "DEV-001",
    "workstream": "Developer ecosystem",
    "name": "Developer API gateway and contracts",
    "dependencies": [
      "IAM-003",
      "INT-001"
    ],
    "status": "In progress",
    "acceptance": "Versioned APIs expose documented, authorized and rate-controlled contracts."
  },
  {
    "id": "DEV-002",
    "workstream": "Developer ecosystem",
    "name": "API credentials, scopes and quotas",
    "dependencies": [
      "IAM-005",
      "DEV-001"
    ],
    "status": "In progress",
    "acceptance": "Tenant/platform-scoped API credential metadata policy validates one-way SHA-256 digest and non-secret environment-bound prefix, explicit unique scopes, bounded quota, idempotency and expiry; request evaluation uses constant-time digest comparison and checks trusted tenant/platform context, environment, scope, status, validity and quota snapshot; optimistic revocation is attributable and reasoned. Durable registry, KMS/secret generation and one-time delivery, IAM-005 grant/approval integration, atomic distributed quota reservation, gateway middleware, rotation/cache invalidation, usage analytics, audit/outbox and replica-set/browser acceptance remain outstanding."
  },
  {
    "id": "DEV-003",
    "workstream": "Developer ecosystem",
    "name": "ULMS SDK distribution and compatibility",
    "dependencies": [
      "DEV-001"
    ],
    "status": "In progress",
    "acceptance": "An immutable SDK release-manifest validator checks package identity, semantic version, release channel, API major support, runtime ranges, SRI metadata and lifecycle chronology; a consumer compatibility evaluator enforces prerelease opt-in and deprecation support windows. Artifact publication/signing, byte-level SRI verification, dependency resolution, installation, live registry and full consumer acceptance remain outstanding."
  },
  {
    "id": "DEV-004",
    "workstream": "Developer ecosystem",
    "name": "Extension registry and lifecycle",
    "dependencies": [
      "DEV-001",
      "DEV-003"
    ],
    "status": "In progress",
    "acceptance": "A deterministic immutable extension-manifest validator and fail-closed activation policy enforce platform/tenant scope, independent fresh approval, API/runtime compatibility, prerelease opt-in, explicit allowlisted capabilities, artifact digest and provenance references, and bounded resource declarations. Remaining: persistent registry, trusted publisher onboarding, signature/SBOM verification, scanning, credential scopes, RBAC/ABAC, sandbox execution, network isolation, audit/outbox, MAC lifecycle UX, rollback and replica-set/browser acceptance."
  },
  {
    "id": "OFF-001",
    "workstream": "Offline and device capabilities",
    "name": "Progressive Web App shell and installability",
    "dependencies": [
      "PLT-003"
    ],
    "status": "In progress",
    "acceptance": "Vite PWA manifest and service worker provide a standalone installable ULMS shell, precached application assets, API navigation-fallback exclusion, install/update/ offline-ready prompts, native browser install lifecycle and verified production build artifacts (PR #424, merge 2300873968769ccffd57483826171e75963e452e). Remaining: supported-browser/device installability and offline-startup E2E matrix, service-worker upgrade/rollback recovery, and accessibility verification across install/update states. Protected academic-data caching and durable synchronization belong to OFF-002/OFF-003 and are not claimed here. OFF-001 remains in progress, not whole-module accepted."
  },
  {
    "id": "OFF-002",
    "workstream": "Offline and device capabilities",
    "name": "IndexedDB local persistence",
    "dependencies": [
      "OFF-001",
      "IAM-001"
    ],
    "status": "In progress",
    "acceptance": "Mainline `apps/web/src/scoped-offline-cache.mjs` provides an IndexedDB-backed allowlisted cache for published course catalogues, learning content and academic calendars; it partitions by tenant and subject, enforces bounded TTL/payload size, validates stored entries, supports scoped purge and exposes lifecycle cleanup for tenant changes/session expiry. PR #1112 merged after all four exact-head workflows passed; it replaces getter-invoking JSON serialization/traversal with descriptor-based snapshots, rejects accessors without invoking getters, symbols, hidden fields, unsafe prototypes, sparse/extended arrays, hostile proxies and sensitive student/academic/financial fields, and snapshots stored entries and trusted lifecycle scope. A separate OFF-002 adapter branch PR #724 adds a versioned store API and stronger per-record policies but remains draft, dirty/non-mergeable and unpromoted. Still outstanding: reconcile/promote one canonical storage adapter, browser quota/upgrade/recovery acceptance, cross-browser E2E, online revalidation and OFF-003 sync integration. Browser-local partitioning is not server authorization or encryption. OFF-002 remains in progress."
  },
  {
    "id": "OFF-003",
    "workstream": "Offline and device capabilities",
    "name": "Durable offline synchronization engine",
    "dependencies": [
      "OFF-002",
      "INT-003"
    ],
    "status": "In progress",
    "acceptance": "Queued changes synchronize reliably with retry and observability."
  },
  {
    "id": "OFF-004",
    "workstream": "Offline and device capabilities",
    "name": "Synchronization conflict resolution",
    "dependencies": [
      "OFF-003"
    ],
    "status": "In progress",
    "acceptance": "Deterministic version-aware conflict policy permits local apply only on unchanged server version and low-risk disjoint merges only; protected academic, financial and identity domains require manual review. Remaining: OFF-003 replay integration, durable conflict records, user resolution workspace, transactional revalidation/audit and multi-worker replica-set/browser/WCAG/load acceptance."
  },
  {
    "id": "OFF-005",
    "workstream": "Offline and device capabilities",
    "name": "ULMS Device SDK and device registration",
    "dependencies": [
      "IAM-005",
      "OFF-001"
    ],
    "status": "In progress",
    "acceptance": "Pure policies support pending tenant/subject-bound device registration, independent approve/suspend/reactivate/revoke transitions with optimistic versions, and Ed25519 proof-of-possession challenges. Remaining: trusted challenge persistence and one-time consumption, device registry/key lifecycle, authenticated APIs, device-bound sessions, MAC/MAD inventory, SDK interfaces and replica-set/browser acceptance."
  },
  {
    "id": "OPS-001",
    "workstream": "Operations and reliability",
    "name": "Background worker and job orchestration",
    "dependencies": [
      "INT-003"
    ],
    "status": "In progress",
    "acceptance": "PR #721 provides the tenant-bound job-envelope policy; PR #1103 merged after five exact-head workflows passed and hardens nested JSON payload validation. PR #1110 merged after all five exact-head workflows passed; it extends descriptor-safe snapshots to the complete outer envelope, retry policy and nested payload without invoking property getters. PR #1114 hardens privileged system-worker identity/permission snapshots against hostile reflection and is under exact-head CI. Remaining: MongoDB durable persistence/leases, worker runtime, handler authorization, transactional outbox scheduling, retry/dead-letter lifecycle, replica-set crash/concurrency tests and MAC/MAD visibility. OPS-001 remains in progress."
  },
  {
    "id": "OPS-002",
    "workstream": "Operations and reliability",
    "name": "Centralized logs, metrics and traces",
    "dependencies": [
      "PLT-003"
    ],
    "status": "In progress",
    "acceptance": "Global HTTP telemetry emits bounded, correlated, privacy-safe structured completion events; distributed traces, metrics, collectors, alerting and operational acceptance remain outstanding."
  },
  {
    "id": "OPS-003",
    "workstream": "Operations and reliability",
    "name": "Health checks and alert management",
    "dependencies": [
      "OPS-002"
    ],
    "status": "In progress",
    "acceptance": "API liveness remains dependency-independent; readiness checks actual MongoDB and authentication configuration. A deterministic immutable alert-policy foundation validates approved dependency/API/worker/outbox metrics, severity, thresholds and duration, evaluates pending/firing/resolved state with stable fingerprints, and rejects tenant/user labels; durable alert state, metrics collection, notifications/escalation, silencing, MAD integration and operational acceptance remain outstanding."
  },
  {
    "id": "OPS-004",
    "workstream": "Operations and reliability",
    "name": "Backup and restore operations",
    "dependencies": [
      "PLT-001"
    ],
    "status": "In progress",
    "acceptance": "A policy validates immutable checksum-backed backup manifests, secret-store encryption references, retention chronology, tenant/platform restore scope, two-person approval, RPO and maintenance windows; storage, scheduling, KMS, restore execution, drills and measured RPO/RTO remain outstanding."
  },
  {
    "id": "OPS-005",
    "workstream": "Operations and reliability",
    "name": "Deployment and environment configuration",
    "dependencies": [
      "PLT-003"
    ],
    "status": "In progress",
    "acceptance": "A metadata-only deployment release policy validates versioned plans, independent author/approver/deployer identities, fresh approval, secret-reference-only sensitive variables, same-artifact Development-to-Preview-to-Production promotion, rollback artifact availability and production demo-data exclusion. Persistent MAC configuration, vault integration, Vercel execution, atomic approval/audit/outbox, drift/rollback orchestration and full tenant/environment/replica-set/browser/provider acceptance remain outstanding."
  },
  {
    "id": "OPS-006",
    "workstream": "Operations and reliability",
    "name": "Incident response and disaster recovery",
    "dependencies": [
      "OPS-002",
      "OPS-004"
    ],
    "status": "In progress",
    "acceptance": "A deterministic metadata-only readiness evaluator validates scoped, independently approved recovery plans, bounded RTO/RPO, escalation contacts, accountable procedures, backup/restore and observability evidence, review freshness and successful exercises. Persisted trusted evidence, incident workflows, transactional approval/audit/outbox, recovery orchestration/failover, measured exercises and full tenant-isolated HTTP/replica-set/browser and MAC/MAD acceptance remain outstanding."
  },
  {
    "id": "ANA-001",
    "workstream": "Reporting, search and data insights",
    "name": "Institutional reporting framework",
    "dependencies": [
      "PLT-001",
      "IAM-004"
    ],
    "status": "In progress",
    "acceptance": "A deterministic immutable report-definition policy validates identifiers, permission scopes, bounded columns, non-sensitive field/dimension paths, query windows, row caps, visibility, cohort thresholds and lifecycle. Remaining: MongoDB persistence/migrations/indexes, authenticated approval APIs, report execution/source adapters/lineage, record-level authorization, result-time cohort and inference suppression, ANA-002/MAD integration, accessible builder/preview/export/scheduling and replica-set/browser acceptance."
  },
  {
    "id": "ANA-002",
    "workstream": "Reporting, search and data insights",
    "name": "Operational and academic analytics",
    "dependencies": [
      "ANA-001",
      "MAD-001"
    ],
    "status": "In progress",
    "acceptance": "Metrics are reproducible, time-bounded and traceable to source data."
  },
  {
    "id": "ANA-003",
    "workstream": "Reporting, search and data insights",
    "name": "Secure export and scheduled report delivery",
    "dependencies": [
      "ANA-001",
      "COM-003"
    ],
    "status": "In progress",
    "acceptance": "Pure export request policy validates trusted tenant/report permissions, output formats, opaque recipients, approval, retention/schedules and execution reauthorization; persistence, worker, artifact storage, COM-003 delivery and API/UI remain open."
  },
  {
    "id": "ANA-004",
    "workstream": "Reporting, search and data insights",
    "name": "Cross-domain search and discovery",
    "dependencies": [
      "IAM-004",
      "PLT-001"
    ],
    "status": "In progress",
    "acceptance": "Policy foundation builds bounded literal query plans from trusted tenant/IAM context, validates tenant-bound safe index projections, restricts resource/classification scope, enforces source-version ordering and requires source reauthorization. Search backend, ingestion worker, API/UI, IAM-004 adapter and durable synchronization remain outstanding."
  }
];
