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
    "acceptance": "Tenant creation, activation, suspension and retirement are authorized, audited and repeatable."
  },
  {
    "id": "PLT-003",
    "workstream": "Platform and tenant foundations",
    "name": "Platform configuration registry",
    "dependencies": [
      "IAM-001"
    ],
    "status": "In progress",
    "acceptance": "Configuration is versioned, validated, scoped and safely auditable."
  },
  {
    "id": "PLT-004",
    "workstream": "Platform and tenant foundations",
    "name": "Feature flags and policy controls",
    "dependencies": [
      "IAM-003"
    ],
    "status": "In progress",
    "acceptance": "MAC feature flag management and deterministic evaluation preview are implemented; tenant runtime evaluation, cache invalidation and full acceptance remain open."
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
    "acceptance": "MAC regional settings API validates locale, time zone, currency and academic-year start month; frontend propagation and full acceptance remain open."
  },
  {
    "id": "IAM-001",
    "workstream": "Identity and access management",
    "name": "Authentication and session lifecycle",
    "dependencies": [],
    "status": "In progress",
    "acceptance": "Secure login, logout, session expiry, revocation and recovery are tested."
  },
  {
    "id": "IAM-002",
    "workstream": "Identity and access management",
    "name": "Multi-factor authentication",
    "dependencies": [
      "IAM-001"
    ],
    "status": "Planned",
    "acceptance": "MFA enrollment, challenge, recovery and privileged-user enforcement work."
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
    "status": "Planned",
    "acceptance": "Sensitive platform actions require elevated authorization, MFA and audit evidence."
  },
  {
    "id": "IAM-006",
    "workstream": "Identity and access management",
    "name": "User lifecycle and identity provisioning",
    "dependencies": [
      "IAM-001",
      "PLT-001"
    ],
    "status": "Planned",
    "acceptance": "Invitations, activation, suspension, deactivation and identity linking are controlled."
  },
  {
    "id": "IAM-007",
    "workstream": "Identity and access management",
    "name": "Security and administrative audit trail",
    "dependencies": [
      "PLT-001"
    ],
    "status": "In progress",
    "acceptance": "Security-relevant actions are attributable, searchable and protected from silent alteration."
  },
  {
    "id": "IAM-008",
    "workstream": "Identity and access management",
    "name": "Secret and credential management",
    "dependencies": [
      "PLT-001"
    ],
    "status": "In progress",
    "acceptance": "MAC can publish versioned platform/tenant vault references, enforce provider/scheme and rotation metadata, and read metadata without disclosing secret references or values. Actual provider-side injection/rotation, Vercel sync, runtime consumption and acceptance remain open."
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
    "acceptance": "Tenant-scoped campus/faculty/school/department hierarchy supports validated creation, listing, updates, subtree reparenting, archive/restore, optimistic concurrency and transactional outbox events through protected APIs and the academic organization workspace. Real replica-set acceptance, cross-tenant negative coverage and end-to-end operational verification remain open."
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
    "status": "Planned",
    "acceptance": "Progression rules calculate standing and flag exceptions with traceable decisions."
  },
  {
    "id": "ACA-008",
    "workstream": "Academic administration",
    "name": "Timetable and room scheduling",
    "dependencies": [
      "ACA-005",
      "PPL-004"
    ],
    "status": "Planned",
    "acceptance": "Schedules validate staff, cohort, room and time conflicts."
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
    "status": "Planned",
    "acceptance": "Versioned learning materials support access rules and lifecycle management."
  },
  {
    "id": "LRN-003",
    "workstream": "Learning operations",
    "name": "Learning activities and resources",
    "dependencies": [
      "LRN-001"
    ],
    "status": "Planned",
    "acceptance": "Activities expose defined instructions, availability and completion states."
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
    "status": "Planned",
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
    "status": "Planned",
    "acceptance": "Attendance is recorded, corrected and reported with role-based access."
  },
  {
    "id": "LRN-008",
    "workstream": "Learning operations",
    "name": "Course discussions and collaboration",
    "dependencies": [
      "LRN-001",
      "COM-003"
    ],
    "status": "Planned",
    "acceptance": "Course conversations are permission-scoped, moderated and auditable."
  },
  {
    "id": "REC-001",
    "workstream": "Grades and academic records",
    "name": "Grade entry",
    "dependencies": [
      "LRN-006",
      "IAM-003"
    ],
    "status": "Planned",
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
    "status": "Planned",
    "acceptance": "Configurable review/approval gates prevent unauthorized grade release."
  },
  {
    "id": "REC-003",
    "workstream": "Grades and academic records",
    "name": "Results publication",
    "dependencies": [
      "REC-002"
    ],
    "status": "Planned",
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
    "status": "Planned",
    "acceptance": "Student academic history is complete, versioned and access-controlled."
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
    "status": "Planned",
    "acceptance": "Student identity and profile data are validated, tenant-scoped and permissioned."
  },
  {
    "id": "PPL-002",
    "workstream": "Student, staff and faculty",
    "name": "Staff and faculty profiles",
    "dependencies": [
      "IAM-006",
      "PLT-001"
    ],
    "status": "Planned",
    "acceptance": "Staff/faculty records, affiliations and status are maintained securely."
  },
  {
    "id": "PPL-003",
    "workstream": "Student, staff and faculty",
    "name": "Academic responsibilities",
    "dependencies": [
      "PPL-002",
      "ACA-002"
    ],
    "status": "Planned",
    "acceptance": "Teaching, supervision and academic responsibilities have effective dates and ownership."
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
    "status": "Planned",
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
    "status": "Planned",
    "acceptance": "Charges and balances reconcile to student accounts with traceable adjustments."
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
    "status": "Planned",
    "acceptance": "Receipts are issued only for verified transactions and are auditable."
  },
  {
    "id": "FIN-005",
    "workstream": "Finance and payments",
    "name": "Scholarships, sponsorships and waivers",
    "dependencies": [
      "FIN-002",
      "IAM-004"
    ],
    "status": "Planned",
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
    "status": "Planned",
    "acceptance": "Institutional totals reconcile against payment-provider and ledger records."
  },
  {
    "id": "LIB-001",
    "workstream": "Library services",
    "name": "Library catalog and holdings",
    "dependencies": [
      "PLT-001"
    ],
    "status": "Planned",
    "acceptance": "Catalog records and physical/digital holdings are searchable and tenant-owned."
  },
  {
    "id": "LIB-002",
    "workstream": "Library services",
    "name": "Digital library resources",
    "dependencies": [
      "LIB-001",
      "IAM-003"
    ],
    "status": "Planned",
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
    "acceptance": "Tenant-scoped notice authoring API supports draft creation, validated edits, future scheduling metadata, immediate publication and withdrawal with optimistic concurrency and transactional outbox events; strict MongoDB schema/index migration and protected permissioned routes are registered. Scheduled publication worker, audience targeting/delivery, replica-set and end-to-end acceptance remain open; the communications notice workspace is mounted but still requires browser E2E and real permissioned-session verification."
  },
  {
    "id": "COM-002",
    "workstream": "Communication and notices",
    "name": "Audience targeting and segmentation",
    "dependencies": [
      "PLT-001",
      "IAM-004"
    ],
    "status": "Planned",
    "acceptance": "Messages reach only intended tenants, roles, cohorts and users."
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
    "status": "Planned",
    "acceptance": "Approved templates support localization, variables and version history."
  },
  {
    "id": "COM-005",
    "workstream": "Communication and notices",
    "name": "User communication preferences",
    "dependencies": [
      "IAM-001"
    ],
    "status": "In progress",
    "acceptance": "Tenant-scoped category mute preferences have authenticated read/update endpoints, strict MongoDB validation, unique tenant/actor indexing, transactional persistence and outbox evidence; frontend preference controls are integrated. Permitted delivery-channel controls and enforcement by delivery orchestration remain outstanding."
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
    "status": "Planned",
    "acceptance": "Platform configuration changes are validated, permissioned, versioned and synchronized to approved Vercel deployment environments with verification and audit."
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
    "status": "Planned",
    "acceptance": "Provider and hosting controls are safely managed and observable."
  },
  {
    "id": "MAC-005",
    "workstream": "Master Admin Console",
    "name": "Demo-data lifecycle management",
    "dependencies": [
      "PLT-001",
      "IAM-005"
    ],
    "status": "Planned",
    "acceptance": "Synthetic demo data can be enabled/disabled, hidden/unhidden and removed; production seeding is prohibited."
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
    "status": "Planned",
    "acceptance": "Provisioning progress and tenant activity are timely and attributable."
  },
  {
    "id": "MAD-003",
    "workstream": "Master Admin Dashboard",
    "name": "Service performance and reliability metrics",
    "dependencies": [
      "OPS-002"
    ],
    "status": "Planned",
    "acceptance": "Latency, errors and availability are measured with defined thresholds."
  },
  {
    "id": "MAD-004",
    "workstream": "Master Admin Dashboard",
    "name": "Resource utilization and capacity view",
    "dependencies": [
      "OPS-002",
      "OPS-003"
    ],
    "status": "Planned",
    "acceptance": "Resource consumption and capacity trends are traceable to source metrics."
  },
  {
    "id": "MAD-005",
    "workstream": "Master Admin Dashboard",
    "name": "Financial metrics and operational alerts",
    "dependencies": [
      "FIN-007",
      "OPS-002"
    ],
    "status": "Planned",
    "acceptance": "Authorized operational and financial indicators surface actionable alerts."
  },
  {
    "id": "INT-001",
    "workstream": "Integration and orchestration",
    "name": "Provider adapter framework",
    "dependencies": [
      "PLT-003"
    ],
    "status": "Planned",
    "acceptance": "External providers are integrated through versioned, replaceable adapter contracts."
  },
  {
    "id": "INT-002",
    "workstream": "Integration and orchestration",
    "name": "Webhook intake and verification",
    "dependencies": [
      "INT-001"
    ],
    "status": "Planned",
    "acceptance": "Inbound webhooks are authenticated, validated, deduplicated and replay-safe."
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
    "status": "Planned",
    "acceptance": "Payment workflows handle initiation, callbacks, retries, reconciliation and failures."
  },
  {
    "id": "INT-005",
    "workstream": "Integration and orchestration",
    "name": "Hosting and infrastructure orchestration",
    "dependencies": [
      "PLT-003",
      "IAM-005"
    ],
    "status": "Planned",
    "acceptance": "Provisioning actions are scoped, auditable, retry-safe and observable."
  },
  {
    "id": "DEV-001",
    "workstream": "Developer ecosystem",
    "name": "Developer API gateway and contracts",
    "dependencies": [
      "IAM-003",
      "INT-001"
    ],
    "status": "Planned",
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
    "status": "Planned",
    "acceptance": "Supported SDKs expose stable typed contracts and compatibility guidance."
  },
  {
    "id": "DEV-004",
    "workstream": "Developer ecosystem",
    "name": "Extension registry and lifecycle",
    "dependencies": [
      "DEV-001",
      "DEV-003"
    ],
    "status": "Planned",
    "acceptance": "Extensions are registered, permission-scoped, versioned and governed."
  },
  {
    "id": "OFF-001",
    "workstream": "Offline and device capabilities",
    "name": "Progressive Web App shell and installability",
    "dependencies": [
      "PLT-003"
    ],
    "status": "In progress",
    "acceptance": "Responsive application shell is installable with a versioned manifest, app icons, prompt-based service-worker updates and offline shell fallback; API routes and protected data are excluded from caching. Device registration, IndexedDB policy and durable synchronization remain separate modules."
  },
  {
    "id": "OFF-002",
    "workstream": "Offline and device capabilities",
    "name": "IndexedDB local persistence",
    "dependencies": [
      "OFF-001",
      "IAM-001"
    ],
    "status": "Planned",
    "acceptance": "Only approved data is cached locally with tenant/user isolation."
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
    "status": "Planned",
    "acceptance": "Conflicts follow explicit domain policies and preserve audit history."
  },
  {
    "id": "OFF-005",
    "workstream": "Offline and device capabilities",
    "name": "ULMS Device SDK and device registration",
    "dependencies": [
      "IAM-005",
      "OFF-001"
    ],
    "status": "Planned",
    "acceptance": "Supported devices register, authenticate and operate within device policy."
  },
  {
    "id": "OPS-001",
    "workstream": "Operations and reliability",
    "name": "Background worker and job orchestration",
    "dependencies": [
      "INT-003"
    ],
    "status": "Planned",
    "acceptance": "Jobs are durable, retry-safe, observable and tenant-context aware."
  },
  {
    "id": "OPS-002",
    "workstream": "Operations and reliability",
    "name": "Centralized logs, metrics and traces",
    "dependencies": [
      "PLT-003"
    ],
    "status": "Planned",
    "acceptance": "Services emit correlated, privacy-safe operational telemetry."
  },
  {
    "id": "OPS-003",
    "workstream": "Operations and reliability",
    "name": "Health checks and alert management",
    "dependencies": [
      "OPS-002"
    ],
    "status": "Planned",
    "acceptance": "Readiness/liveness and actionable alerts reflect actual dependencies."
  },
  {
    "id": "OPS-004",
    "workstream": "Operations and reliability",
    "name": "Backup and restore operations",
    "dependencies": [
      "PLT-001"
    ],
    "status": "Planned",
    "acceptance": "Backups are protected and restore procedures are regularly tested."
  },
  {
    "id": "OPS-005",
    "workstream": "Operations and reliability",
    "name": "Deployment and environment configuration",
    "dependencies": [
      "PLT-003"
    ],
    "status": "Planned",
    "acceptance": "Environment configuration is reproducible, secret references are externally managed, and approved versioned changes synchronize to Vercel Development, Preview and Production with deployment verification and rollback."
  },
  {
    "id": "OPS-006",
    "workstream": "Operations and reliability",
    "name": "Incident response and disaster recovery",
    "dependencies": [
      "OPS-002",
      "OPS-004"
    ],
    "status": "Planned",
    "acceptance": "Incident roles, recovery objectives and tested restoration procedures exist."
  },
  {
    "id": "ANA-001",
    "workstream": "Reporting, search and data insights",
    "name": "Institutional reporting framework",
    "dependencies": [
      "PLT-001",
      "IAM-004"
    ],
    "status": "Planned",
    "acceptance": "Reports enforce tenant and role scope and expose documented definitions."
  },
  {
    "id": "ANA-002",
    "workstream": "Reporting, search and data insights",
    "name": "Operational and academic analytics",
    "dependencies": [
      "ANA-001",
      "MAD-001"
    ],
    "status": "Planned",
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
