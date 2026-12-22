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
    "status": "Planned",
    "acceptance": "Authorized learners and instructors access the correct course workspace."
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
    "acceptance": "Assignments support deadlines, submissions, resubmissions and feedback."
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
    "acceptance": "Assessment outcomes are aggregated using documented grading rules."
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
    "acceptance": "Authorized staff enter grades with validation, attribution and change history."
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
    "acceptance": "Configurable review/approval gates prevent unauthorized grade release."
  },
  {
    "id": "REC-003",
    "workstream": "Grades and academic records",
    "name": "Results publication",
    "dependencies": [
      "REC-002"
    ],
    "status": "In progress",
    "acceptance": "Approved results are released to intended learners with publication audit."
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
    "status": "Planned",
    "acceptance": "Official transcripts are generated from verified records with integrity controls."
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
    "acceptance": "Tenant-scoped student profile API resolves self-service identity through active membership and identity links, supports registrar operations, optimistic versions, idempotent writes and transactional outbox; authenticated student workspace uses a shared tenant-bound response contract. Permission catalogue/grant provisioning, exact-head replica-set HTTP and browser acceptance remain outstanding."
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
    "acceptance": "Strict immutable draft profile and independent approval-evidence policy with bounded staff identifiers/names, effective-dated faculty/school/department/research/administrative affiliations and sensitive-field rejection. Remaining: authenticated tenant-scoped API, person/organization reference resolution, permissions, MongoDB validation/indexes/migration, transactional outbox, lifecycle service, dedicated staff workspace, replica-set HTTP tenant-negative tests, browser and WCAG acceptance."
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
    "acceptance": "A pure policy validates effective-dated staff responsibility assignments using inclusive date-only ranges, open-ended assignments, stable responsibility keys and exact overlap detection for the same staff member, organizational unit and responsibility. Remaining: trusted tenant binding, staff/unit reference validation, versioned MongoDB persistence with concurrent overlap protection, authenticated RBAC/ABAC APIs, approvals, audit/outbox, Faculty workspace integration and replica-set/browser acceptance."
  },
  {
    "id": "PPL-004",
    "workstream": "Student, staff and faculty",
    "name": "Staff assignments and availability",
    "dependencies": [
      "PPL-002"
    ],
    "status": "Planned",
    "acceptance": "Work assignments and availability are recorded with conflict validation."
  },
  {
    "id": "PPL-005",
    "workstream": "Student, staff and faculty",
    "name": "People documents and credentials",
    "dependencies": [
      "PPL-001",
      "PPL-002"
    ],
    "status": "Planned",
    "acceptance": "Documents have access controls, metadata, retention and audit history."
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
    "acceptance": "Fee schedules are versioned by program, cohort, term and applicable conditions."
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
    "acceptance": "Append-only student account ledger policy validates immutable tenant/account/currency scope, positive integer-minor-unit debit/credit entries, canonical effective/recorded timestamps, source and idempotency identifiers, safe balance arithmetic and exact one-time compensating reversals; authenticated tenant reference resolution, MongoDB persistence/unique indexes, transactional audit/outbox, fee/payment integration, Finance workspace and replica-set/browser acceptance remain outstanding."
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
    "status": "Planned",
    "acceptance": "Payments use provider adapters, idempotency, secure status handling and reconciliation."
  },
  {
    "id": "FIN-004",
    "workstream": "Finance and payments",
    "name": "Receipts and payment confirmations",
    "dependencies": [
      "FIN-003"
    ],
    "status": "In progress",
    "acceptance": "Every tenant request and async task is bound to trusted tenant context; cross-tenant negative tests pass."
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
    "status": "Planned",
    "acceptance": "Refunds/adjustments require authorization, reason codes and ledger consistency."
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
    "acceptance": "Licensed digital content is discoverable and access-controlled."
  },
  {
    "id": "LIB-003",
    "workstream": "Library services",
    "name": "Circulation and loan management",
    "dependencies": [
      "LIB-001",
      "PPL-001"
    ],
    "status": "Planned",
    "acceptance": "Check-out, return, renewal and loan rules update item availability correctly."
  },
  {
    "id": "LIB-004",
    "workstream": "Library services",
    "name": "Reservations and holds",
    "dependencies": [
      "LIB-001",
      "LIB-003"
    ],
    "status": "Planned",
    "acceptance": "Eligible users can place, queue and cancel holds consistently."
  },
  {
    "id": "LIB-005",
    "workstream": "Library services",
    "name": "Library fines and charges",
    "dependencies": [
      "LIB-003",
      "FIN-002"
    ],
    "status": "Planned",
    "acceptance": "Overdue charges follow policy and reconcile to financial accounts."
  },
  {
    "id": "COM-001",
    "workstream": "Communication and notices",
    "name": "Notice and announcement publishing",
    "dependencies": [
      "IAM-003"
    ],
    "status": "In progress",
    "acceptance": "Authorized publishers create, schedule, update and withdraw notices."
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
    "acceptance": "Tenant-scoped in-app inbox, authorization, read state, pagination and transactional outbox persistence are implemented; external channel delivery, retries/receipts and user preferences remain open."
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
    "acceptance": "Authenticated self-service preference API with tenant-scoped strict MongoDB storage, unique tenant/subject key, immutable channel matrix, mandatory system in-app delivery, optimistic concurrency and transactional outbox metadata; responsive authenticated preference workspace is added. Remaining: apply preferences in each notification dispatch adapter, consent/version history, provider privacy controls and replica-set/browser acceptance."
  },
  {
    "id": "MAC-001",
    "workstream": "Master Admin Console",
    "name": "Tenant administration console",
    "dependencies": [
      "PLT-002",
      "IAM-005"
    ],
    "status": "Planned",
    "acceptance": "Privileged operators provision and manage tenants with auditable controls."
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
    "status": "Planned",
    "acceptance": "Privileged security policies can be managed with approval and audit controls."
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
    "status": "Planned",
    "acceptance": "Dashboard presents authoritative health state and operational status."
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
    "status": "Planned",
    "acceptance": "Credentials are scoped, revocable, rotated and usage-limited."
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
    "acceptance": "IndexedDB cache partitions approved read-only course/catalogue/content/calendar data by tenant and user, enforces sensitive-field and size limits, bounded TTL, lifecycle cleanup and stored-entry integrity revalidation; browser E2E, quota/migration/cross-tab handling and durable sync/conflict resolution remain outstanding."
  },
  {
    "id": "OFF-003",
    "workstream": "Offline and device capabilities",
    "name": "Durable offline synchronization engine",
    "dependencies": [
      "OFF-002",
      "INT-003"
    ],
    "status": "Planned",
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
    "acceptance": "Every tenant request and async task is bound to trusted tenant context; cross-tenant negative tests pass."
  },
  {
    "id": "OPS-001",
    "workstream": "Operations and reliability",
    "name": "Background worker and job orchestration",
    "dependencies": [
      "INT-003"
    ],
    "status": "In progress",
    "acceptance": "A deterministic tenant-bound job-envelope policy derives tenant identity from trusted server context, rejects caller tenant overrides, validates stable job/idempotency identifiers and bounded JSON payloads, deeply detaches/freezes payloads, and computes capped exponential retry delays. Remaining: MongoDB persistence/leases, worker runtime, handler authorization, transactional outbox scheduling, retry/dead-letter lifecycle, replica-set crash/concurrency tests and MAC/MAD visibility."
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
    "status": "Planned",
    "acceptance": "Exports are authorized, logged, scoped and securely delivered."
  },
  {
    "id": "ANA-004",
    "workstream": "Reporting, search and data insights",
    "name": "Cross-domain search and discovery",
    "dependencies": [
      "IAM-004",
      "PLT-001"
    ],
    "status": "Planned",
    "acceptance": "Search results respect tenant boundaries and record-level permissions."
  }
];
