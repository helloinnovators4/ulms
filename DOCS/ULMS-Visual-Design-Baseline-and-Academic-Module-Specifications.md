# ULMS Approved Visual Design Baseline and Academic/Institutional Module Specifications

**Status:** Approved design baseline; requirements elaboration for eight module areas  
**Date recorded:** 2026-11-30  
**Repository:** `helloinnovators4/ulms`  
**Authority:** User-approved ULMS visual concept. The approved concept is the design baseline and must not be replaced or visually rebranded without explicit user approval.

> **Implementation truth:** This document captures a forward-looking interface concept and planned capabilities. It is not evidence that every screen, workflow, data model, API, or module has been implemented, deployed, or made production-ready. Only repository code, passing tests, and verified deployment evidence can establish implementation status.

## 1. Purpose and preservation rule

This specification records the approved ULMS visual direction and expands the following eight areas into coherent functional requirements:

1. Grade entry, results and academic records
2. Transcripts — academic transcript management
3. Staff and faculty — staff profiles and academic responsibilities
4. Finance — fees, payments and financial administration
5. Library — library resources and circulation
6. Communication — notices, announcements and messaging
7. Reporting — institutional and academic reports
8. Records management — institutional records and documentation

The approved concept was explicitly accepted by the user with the instruction not to deviate from the design. Preserve its overall layout, navigation model, visual identity, dashboard style, workspace organization, and component consistency. Improvements may refine accessibility, responsiveness, clarity, and interaction quality, but must remain recognizably the same design system.

## 2. Source concept and visual reference status

The original generated concept was a visual preview derived from the then-current 32-module roadmap. It depicted a unified university management workspace with administrative and academic workspaces, including MAC, MAD, demo-data governance, authorization policies, audit events, and planned university modules.

The original rendered image is not currently stored as a verified repository asset in this documentation change. Consequently:
- This specification preserves the complete design direction and the visual structure that can be substantiated from the approved concept description.
- It does not claim to reproduce exact pixels, exact color hex values, or every tiny label from the original render.
- Do not invent exact color codes, dimensions, icon identities, or hidden screen elements and claim they came from the original image.
- If the original image is later supplied or recovered, add it as a versioned reference asset and cross-check this specification against it without redesigning it.

## 3. Visual design system — non-negotiable baseline

### 3.1 Overall character
- Professional, modern, calm institutional/university software.
- Neutral backgrounds with restrained institutional accent colors.
- Strong typographic hierarchy and clear page titles.
- Generous, consistent spacing; uncluttered composition.
- Consistent cards, tabs, tables, forms, status indicators, and action placement.
- High legibility and accessible contrast; avoid decorative effects that compete with operational information.
- Responsive desktop, tablet, and mobile layouts.
- Consistent interaction patterns across all workspaces.

### 3.2 Shared application shell

The shared shell is the consistent frame around role-specific workspaces.

**Top header**
- Institution and, where applicable, campus selector.
- Global search entry point.
- Workspace navigation/tabs.
- Notifications and alerts.
- User profile and security/account actions.
- Contextual help.
- Accessibility controls.

**Left navigation**
- Role-aware navigation, showing only workspaces and actions the signed-in user is authorized to access.
- Clear grouping of academic, institutional/administrative, and platform-control destinations.
- Active destination visibly identified.
- Navigation labels remain consistent across the product; do not rename areas casually.

**Main workspace**
- Page title and short contextual description.
- Breadcrumb or equivalent location context where useful.
- Primary action placed consistently.
- Summary/KPI cards where appropriate.
- Search, filters, and tabs above dense data lists.
- Tables/lists with clear empty, loading, error, and permission-denied states.
- Detail panels/forms use consistent spacing and field treatment.
- Confirmation for consequential actions; destructive actions require explicit confirmation and appropriate authorization.

**Responsive behavior**
- Desktop: persistent side navigation and full workspace layout.
- Tablet: compact/collapsible navigation while preserving workspace context.
- Mobile: compact header, accessible navigation drawer or equivalent, stacked cards, horizontally safe data presentation, and touch-sized controls.
- No core workflow may depend exclusively on hover.

### 3.3 Dashboard and card language
- KPI cards present a concise label, value, and optional context/trend.
- Cards are aligned to a consistent grid and spacing rhythm.
- Operational status, recent activity, approvals, alerts, and quick actions use consistent visual patterns.
- Charts must have titles, units, legends where needed, accessible textual summaries, and meaningful empty states.
- Status colors must be supplemented by text/icons so meaning is not conveyed by color alone.

### 3.4 Typography, color, and components
- Use a restrained institutional palette and neutral surface hierarchy.
- Maintain readable font sizes, weights, line lengths, and heading hierarchy.
- Do not introduce a competing theme, ornamental gradients, unrelated iconography, or a new navigation metaphor.
- Use one consistent component language for buttons, tabs, badges, cards, tables, dialogs, forms, pagination, and notifications.
- Color tokens and exact typography tokens must be taken from the approved source asset/design tokens if recovered; this document deliberately does not fabricate exact values.

### 3.5 Accessibility and usability
- Keyboard-operable navigation, dialogs, menus, forms, and tables.
- Visible focus indicators and logical focus order.
- Semantic headings and labels; errors linked to fields.
- Contrast meeting applicable WCAG AA targets.
- Screen-reader announcements for asynchronous status and validation feedback.
- Reduced-motion preference respected.
- Localization-ready dates, times, number formats, currency, and language strings.

## 4. Conceptual screen layouts (structural reference)

The following wireframes are structural records of the approved concept, not screenshots or pixel-perfect reproductions.

### 4.1 Shared application frame

```text
┌──────────────────────────────────────────────────────────────────────────┐
│ ULMS | Institution/Campus ▼ | Global Search | Workspace | Alerts | User │
├───────────────────┬──────────────────────────────────────────────────────┤
│ Role-aware        │ Breadcrumb / Workspace context                       │
│ navigation        │ Page title                         Primary action    │
│                   ├──────────────────────────────────────────────────────┤
│ Dashboard         │ KPI / summary cards                                  │
│ Academic          ├──────────────────────────────────────────────────────┤
│ Administration    │ Tabs / filters / search                              │
│ Services          ├──────────────────────────────────────────────────────┤
│ Reports           │ Main table, cards, chart, form, or detail workspace  │
│                   │                                                      │
│ MAC (authorized)  │ Recent activity / approvals / alerts as appropriate  │
│ MAD (authorized)  │                                                      │
└───────────────────┴──────────────────────────────────────────────────────┘
```

### 4.2 Student-facing academic workspace concept

The original concept included a student-oriented academic workspace with a greeting, a search prompt for courses/tasks/students, summary cards, course cards, and upcoming tasks. Example labels recorded from the concept:
- “Good morning”
- “Your academic workspace (Student)”
- “5 Active courses”
- “3 Upcoming tasks”
- “My courses” and “View all”
- “Introduction to Computing” with “Next: Programming fundamentals”
- “Research Methods” with “Next: Research proposal”
- “Upcoming”; “MON”; “30”
- “Mathematics assignment”
- “Submission deadline · 10:00 AM”

These are illustrative concept labels and example data, not live institutional data or proof of a functioning student module. Keep the same calm card-based hierarchy when implementing the real student workspace.

### 4.3 MAC and MAD remain distinct

- **MAC = Master Admin Console.** A privileged control plane for platform governance and high-impact administrative actions: demo-data governance, authorization policies, approval workflows, platform audit evidence, security controls, and configuration governance.
- **MAD = Master Admin Dashboard.** An operational and executive overview: platform/institution status, institution and campus summaries, module delivery status, activity, alerts, approvals, performance, compliance, and reports.
- MAC is not simply another name for MAD. Keep their navigation labels, purpose, access boundaries, and screen responsibilities distinct.
- MAC controls must be protected by OIDC authentication, server-enforced platform grants, recent MFA, least privilege, separation of duties, approval requirements for high-impact actions, and audit evidence.
- The demo-data controls remain MAC-governed: enable/disable, hide/unhide, remove; isolated synthetic data only; disabled and hidden by default; never automatically seed production.

### 4.4 Role-aware experiences

The shell adapts to authorized roles, potentially including Master Admin, University Admin, Campus Admin, Registrar, Faculty/School Admin, Programme Coordinator, Lecturer, Student, Finance Officer, Librarian, Records Officer, and other explicitly provisioned roles. These are role examples, not implicit grants. A user sees only the functions allowed by effective policy and scope.

## 5. Cross-module architecture and shared rules

### 5.1 Institutional hierarchy and scope
All relevant records must be scoped to the correct institution, campus, faculty/school, department, programme, cohort, course, and academic period as applicable. Never trust a client-supplied tenant or scope identifier without server-side authorization and membership validation.

### 5.2 Identity, authorization, and separation of duties
- Authentication establishes identity; authorization is evaluated independently for every action and resource.
- Enforce deny-by-default, least privilege, tenant isolation, and resource-level scope.
- Sensitive academic, financial, staff, library, communication, and records actions require explicit permission checks.
- Separate creation, review, approval, posting, publication, reversal, and deletion where the risk warrants it.
- High-impact actions use the existing MAC approval framework where applicable; never bypass it with a client-only check.
- Record attributable audit evidence for security-relevant and business-critical changes.

### 5.3 Audit and record integrity
Audit actor, action, target, scope, timestamp, outcome, and server-generated request correlation. Protect sensitive values and avoid secrets/payment credentials in logs. Corrections to published academic and financial records must be traceable; do not silently overwrite history.

### 5.4 Privacy and data protection
Apply data minimization, purpose limitation, retention schedules, lawful access, export controls, privacy-safe logging, and subject-rights workflows as applicable. Protect student, employee, financial, and library-circulation information. Use encryption in transit and at rest through the platform's approved infrastructure.

### 5.5 Shared UX states
Every module must design and test:
- Loading and background-processing state.
- Empty state with a useful next action.
- Validation and recoverable error state.
- Permission-denied state without leaking protected data.
- Conflict/concurrency state.
- Success confirmation and audit/reference identifier where appropriate.
- Pagination/filter reset and preserved search context.
- Accessible responsive layout.

## 6. Module specification A — Grade entry, results and academic records

**Purpose:** Govern assessment marks, moderation, grade calculation, approval, publication, student results, and the durable academic record.

**Primary users:** Lecturer, course coordinator, moderator, Head of Department, Faculty/School Admin, Registrar, authorized Student, and authorized auditor.

**Core capabilities**
1. Assessment structure: configure assessment components, weights, grading schemes, pass thresholds, grade scales, rounding rules, resit rules, and effective academic period.
2. Roster-aware grade entry: display only students enrolled/eligible in the relevant course offering; support individual entry and carefully controlled bulk entry/import.
3. Validation: enforce allowed ranges, required components, weight totals, duplicate prevention, eligibility rules, missing/absent/incomplete statuses, and explicit handling of exemptions or approved accommodations.
4. Draft and submission: save drafts, validate, submit for review, return for correction, and preserve version history.
5. Moderation: record moderator, decision, comments, adjustments, and evidence; prevent a lecturer from approving their own marks where separation of duties applies.
6. Approval and publication: authorized approval, release schedule, publication state, and student visibility only after formal release.
7. Result calculation: calculate totals and grades using versioned approved rules; record calculation version and reproducible inputs.
8. Academic record: maintain the student's course attempt, assessment outcomes, credits, grade, academic standing inputs, and links to source assessments.
9. Reassessment: manage resit, retake, deferred assessment, supplementary assessment, and approved mark changes without erasing prior attempts.
10. Appeals and corrections: controlled request, review, decision, reason, evidence, and traceable amendment.
11. Reporting: class performance, grade distribution, missing grades, moderation exceptions, pass/fail, and cohort summaries with scope controls.

**Primary screens**
- Gradebook overview (course, offering, academic period, status).
- Assessment scheme/configuration.
- Student roster and grade-entry grid.
- Individual student assessment detail.
- Validation issues and submission summary.
- Moderation queue and moderation detail.
- Approval queue and decision view.
- Publication/release manager.
- Student results view.
- Academic record timeline and grade-change history.
- Appeals/corrections queue.

**Key data concepts**
Institution, academic period, course, course offering, enrolment, assessment, assessment component, grading scheme/version, mark, grade, result, course attempt, moderation, approval, publication event, appeal, correction, and audit event.

**Controls and invariants**
- Never publish unapproved or incomplete results.
- Freeze or version the grading scheme used for each result calculation.
- Validate total weights and score boundaries server-side.
- Preserve original and amended values, reason, actor, time, and approvals.
- Prevent unauthorized cross-course, cross-campus, or cross-tenant access.
- Make bulk imports previewable and reject invalid rows atomically or report row-level outcomes with a safe retry strategy.
- Student access is read-only and limited to their own released results.
- A grade change after publication requires explicit reason and approval.

**Acceptance criteria**
- A lecturer can enter and save draft marks only for assigned offerings.
- Invalid marks and inconsistent weights are rejected with actionable errors.
- Submission creates a reviewable immutable version.
- Moderator and approver decisions are attributable and permission-checked.
- Publication changes student visibility only after approval.
- A correction leaves a complete before/after history.
- Recalculation is reproducible from the recorded grading-rule version.
- Automated tests cover role/scope boundaries, concurrency, missing marks, resits, moderation, publication, correction, and audit failure.

## 7. Module specification B — Transcripts

**Purpose:** Produce authoritative, secure, verifiable academic transcripts and manage transcript requests and issuance.

**Primary users:** Student, Registrar, Records Officer, authorized Faculty Admin, and verifier with a narrowly scoped verification capability.

**Core capabilities**
1. Assemble academic history by programme, academic period, course attempt, credit, grade, award, and standing.
2. Apply institution-approved transcript templates, grading legends, credit systems, and programme rules.
3. Support unofficial/student-view copies and formally issued official transcripts as distinct statuses.
4. Manage request, identity verification, eligibility/hold checks, fee clearance where policy requires it, review, approval, issuance, delivery, and cancellation.
5. Generate a document with unique reference/serial, issue date, issuing authority, and verification mechanism.
6. Reissue/reprint with explicit reason and linked issuance history; never silently replace a previously issued document.
7. Support sealed/digital delivery controls, recipient details, and delivery status.
8. Provide verification without exposing unrelated student data.
9. Support corrections through an approved academic-record correction process and issue a new transcript version.

**Primary screens**
- Transcript request portal.
- Registrar transcript work queue.
- Student academic-history preview.
- Transcript template and grading-legend configuration.
- Transcript review and approval.
- Issuance register and reissue history.
- Delivery tracking.
- Public/recipient verification page with minimal disclosure.

**Key data concepts**
Transcript request, transcript snapshot, transcript template/version, academic-history item, issue serial, digital document, signer/issuer, delivery record, verification event, and correction/reissue relation.

**Controls and invariants**
- Only released and authoritative academic records may appear.
- Unofficial and official copies must be visibly distinguished.
- Every official issuance must be reproducible and verifiable.
- Verification endpoints disclose only the minimum confirmation fields.
- Protect document storage and download URLs; use expiring, scoped access.
- Prevent unauthorized issuance and self-approval where required.
- Record all issuance, download, delivery, revocation, and reissue events.

**Acceptance criteria**
- A student can request a transcript and see request status.
- An authorized registrar can review eligibility and issue an approved transcript.
- An issued transcript has a unique reference and verification path.
- Reissue/correction preserves prior issuance history.
- Verification does not reveal sensitive unrelated records.
- Tests cover holds, fees if configured, permissions, document access, tampering, reissue, and audit evidence.

## 8. Module specification C — Staff and faculty

**Purpose:** Maintain authoritative staff profiles, organizational affiliations, appointments, academic responsibilities, teaching assignments, and workload context.

**Primary users:** HR-authorized staff, University Admin, Faculty/School Admin, Department Head, Registrar (limited academic responsibilities), and the staff member for permitted self-service.

**Core capabilities**
1. Staff identity and profile: staff number, names, contact channels, employment status, and protected personal information.
2. Organization: institution, campus, faculty/school, department, unit, position, rank, and reporting line.
3. Appointment lifecycle: appointment, contract dates, status, renewal, transfer, leave/suspension, and separation; integrate with HR/payroll rather than duplicating authoritative payroll data.
4. Academic qualifications, credentials, professional memberships, research/teaching interests, and verified supporting documents.
5. Academic responsibilities: course teaching, coordination, supervision, moderation, examination duties, advising, committee membership, and programme leadership.
6. Workload and allocation: planned vs assigned teaching/workload, capacity, workload policy, and conflict detection.
7. Timetable/availability integration and substitute/cover assignments.
8. Staff self-service for profile review and controlled change requests.
9. Approval workflows for appointment, role/assignment, and profile changes.
10. Search, directory, staff lists, and authorized reports.

**Primary screens**
- Staff directory and search.
- Staff profile with overview, appointment, qualifications, responsibilities, documents, and history tabs.
- Organization structure.
- Appointment/change workflow.
- Teaching and academic responsibility allocation.
- Workload dashboard.
- Staff availability and timetable view.
- Profile correction request queue.

**Key data concepts**
Staff member, employment/appointment, organization unit, position, qualification, credential, academic responsibility, teaching assignment, workload allocation, availability, document, and change request.

**Controls and invariants**
- Separate HR-sensitive data from general academic directory data.
- Do not expose compensation, identity documents, personal contact details, or protected attributes to unauthorized academic users.
- Verify credentials and record verification status/source.
- Prevent overlapping or invalid appointments and assignments according to policy.
- Maintain history of role and responsibility changes.
- Staff accounts/roles derive from approved identity and authorization processes; a staff profile does not automatically grant application permissions.

**Acceptance criteria**
- Authorized administrators can create and maintain scoped staff profiles.
- Faculty administrators can assign academic responsibilities only within their scope.
- Staff can submit profile corrections without directly overwriting protected fields.
- Workload conflicts are identified and explainable.
- Sensitive fields are hidden from unauthorized roles.
- Tests cover appointment lifecycle, scope, assignment conflicts, document access, and audit.

## 9. Module specification D — Finance

**Purpose:** Manage student fee assessment, billing, invoices, payments, allocation, reconciliation, refunds, waivers, and financial administration with auditable controls.

**Primary users:** Finance Officer, Bursar/Finance Manager, authorized Student, cashier/payment operations, authorized auditor, and approved integration services.

**Core capabilities**
1. Fee catalogue and fee schedules by programme, cohort, academic period, campus, residency/category where lawful, and effective date.
2. Student account and charge assessment, including tuition, registration, accommodation, library fines, and approved miscellaneous charges.
3. Invoice/statement generation, due dates, installment plans, sponsorship/scholarship credits, waivers, and holds.
4. Payment initiation through approved payment service providers; never store raw card credentials or security codes.
5. Payment confirmation through verified server-to-server callbacks/webhooks and idempotent processing.
6. Payment allocation to invoices/charges, unapplied funds, partial payments, overpayments, and receipts.
7. Reconciliation against provider/bank settlement records; exception queues and duplicate detection.
8. Refunds, reversals, charge adjustments, waivers, and write-offs with authorization and dual control as policy requires.
9. Financial holds and release rules integrated with registration and transcript eligibility, with explicit policy and appeal paths.
10. Finance reports: receivables, aging, collections, balances, waivers, refunds, reconciliation, and period summaries.
11. Multi-currency/tax support only where institution policy and jurisdiction require it; currency and rounding must be explicit.

**Primary screens**
- Finance dashboard.
- Fee catalogue and schedule configuration.
- Student account ledger.
- Invoice and statement view.
- Payment initiation/status and receipt.
- Payment allocation queue.
- Reconciliation workspace and exceptions.
- Refund/waiver approval queue.
- Financial holds and release controls.
- Finance reporting.

**Key data concepts**
Fee item, fee schedule/version, charge, invoice, account ledger entry, payment intent, provider transaction reference, payment, allocation, receipt, settlement, reconciliation batch, refund, waiver, sponsorship, financial hold, and audit event.

**Controls and invariants**
- Ledger entries are append-only; corrections use reversals/adjustments, not destructive edits.
- Verify payment provider signatures and idempotency keys; never trust browser redirect success as proof of payment.
- Separate payment initiation from settlement confirmation.
- Enforce least privilege and dual control for high-risk refunds, waivers, write-offs, and configuration.
- Do not store card PAN/CVV or payment secrets in ULMS.
- Reconcile provider, bank, and ledger totals; surface mismatches.
- Financial holds follow documented policy and must not be applied or removed silently.
- Never expose one student's account to another student.

**Acceptance criteria**
- Fee schedules calculate charges deterministically for their effective period.
- A payment is posted only after verified provider confirmation or approved manual process.
- Duplicate callbacks do not double-post.
- Refunds/waivers require configured approvals and create ledger evidence.
- Reconciliation identifies missing, duplicate, and mismatched transactions.
- Tests cover payment replay, provider signature failure, partial payments, reversals, scope, and audit.

## 10. Module specification E — Library

**Purpose:** Manage library catalogue, holdings, circulation, reservations, renewals, returns, fines, digital resources, and service reporting.

**Primary users:** Librarian, Library Admin, Student, Staff, and authorized integration services.

**Core capabilities**
1. Bibliographic catalogue with title, creator, edition, publisher, identifiers, subject, language, and classification.
2. Physical holdings/copies with barcode/RFID identifier, branch/location, status, condition, and availability.
3. Search and discovery with filters, availability, accessible formats, and links to licensed digital resources.
4. Patron eligibility and borrowing profiles by user category and policy.
5. Checkout, return, renewal, reservation/hold queue, transfer, lost/damaged item handling, and inventory.
6. Loan periods, renewal limits, borrowing limits, grace periods, and overdue rules.
7. Fine/fee assessment and finance integration; support waivers/adjustments under approval policy.
8. E-resource access governed by licensing, entitlement, and privacy.
9. Acquisitions/cataloguing integration and inventory audit.
10. Library notices and circulation reports.

**Primary screens**
- Library discovery/search.
- Catalogue record and holdings.
- Patron account and loan history (restricted).
- Circulation desk: checkout/return/renewal.
- Reservations queue.
- Inventory and item maintenance.
- Fines/waivers.
- Digital-resource access.
- Library operations dashboard.

**Key data concepts**
Bibliographic record, edition, holding, copy/item, branch, patron, loan, reservation, renewal, circulation event, fine, waiver, license, digital resource, and audit event.

**Controls and invariants**
- Enforce item availability and patron eligibility atomically to avoid double checkout.
- Separate catalogue data from copy/holding data.
- Minimize retention and visibility of patron borrowing history.
- Enforce licensed resource access and contractual restrictions.
- Never expose circulation history to unauthorized faculty or students.
- Fine changes and item status overrides are attributable and reviewable.

**Acceptance criteria**
- Search returns catalogue records and accurate copy availability.
- Concurrent checkout cannot issue the same copy twice.
- Renewal and reservation rules are enforced server-side.
- Returns update availability and queue progression correctly.
- Fine adjustments are permission-checked and audited.
- Tests cover concurrency, overdue rules, privacy, licensing, and branch scope.

## 11. Module specification F — Communication

**Purpose:** Deliver governed institutional notices, announcements, targeted messaging, course communications, and notification preferences.

**Primary users:** University/Campus Admin, Registrar, Faculty Admin, Lecturer, Student, staff, and authorized communications teams.

**Core capabilities**
1. Compose notices and announcements with title, body, attachments, audience, channel, priority, effective window, and expiry.
2. Audience targeting by institution, campus, role, faculty, department, programme, cohort, course, and explicitly selected groups.
3. Draft, review, approve, schedule, publish, amend, expire, and archive lifecycle.
4. Course announcements and permitted direct/group messaging.
5. Channels: in-app inbox, email, push, SMS, or other configured provider; channel availability is configuration-dependent.
6. Delivery tracking, retries, provider errors, bounce/opt-out handling, and deduplication.
7. Read/acknowledgment tracking for notices that require confirmation.
8. User preferences and lawful opt-out rules; mandatory operational/security notices follow applicable policy.
9. Templates, localization, accessibility, attachment scanning, and content moderation/governance.
10. Searchable communication archive and delivery reports.

**Primary screens**
- Communication dashboard.
- Notice composer and audience preview.
- Approval and scheduling queue.
- Published notices list and detail.
- Message inbox/conversation view.
- Recipient/delivery status.
- Templates and channel settings.
- Notification preferences.
- Archive and communication analytics.

**Key data concepts**
Notice, message, conversation, audience definition/snapshot, recipient, delivery attempt, channel, template/version, schedule, acknowledgment, preference, attachment, and audit event.

**Controls and invariants**
- Preview exact audience size and scope before sending.
- Enforce authorization and recipient membership server-side at send time.
- Prevent unauthorized mass messaging and cross-tenant recipients.
- Rate-limit and protect against spam/abuse.
- Sanitize content and scan attachments.
- Avoid exposing recipient lists or private messages to unauthorized users.
- Record who approved and published institutional notices.
- Provider delivery is asynchronous and must not be falsely represented as guaranteed delivery.

**Acceptance criteria**
- An authorized publisher can target and preview a scoped audience.
- Approval is enforced for configured notice categories.
- Scheduled delivery respects timezone and expiry.
- Retries are idempotent and visible.
- Users can manage permitted preferences.
- Tests cover audience isolation, consent/preferences, duplicate sends, provider failures, and accessibility.

## 12. Module specification G — Reporting

**Purpose:** Provide trusted institutional, academic, operational, and management reports based on governed data and role-appropriate scope.

**Primary users:** University leadership, Registrar, Faculty/School Admin, Programme Coordinator, Finance, HR-authorized staff, Librarian, and authorized analyst/auditor.

**Core capabilities**
1. Report catalogue with owner, purpose, description, data classification, allowed audience, and refresh/freshness definition.
2. Academic reports: enrolment, course participation, attendance, assessment, grade distributions, progression, completion, graduation, and outcomes.
3. Institutional reports: student population, staff, programme/course inventory, campus operations, capacity, and service usage.
4. Finance reports: receivables, collections, balances, aging, waivers, refunds, and reconciliation.
5. Library reports: holdings, circulation, reservations, overdue items, and resource utilization with privacy safeguards.
6. Operational reports: workflow queues, service status, notices, audit summaries, and module delivery status.
7. Filters by academic period, institution, campus, faculty, department, programme, cohort, and date range as authorized.
8. Dashboards, visualizations, tables, drill-down, saved views, and scheduled reports.
9. Export to approved formats with field-level minimization, row limits, watermark/classification, and audited access.
10. Data dictionary, metric definitions, lineage, freshness, and report version.
11. Anomaly/quality indicators and clear caveats where data is incomplete or provisional.

**Primary screens**
- MAD executive overview and operational summary.
- Report catalogue.
- Report builder/filter panel.
- Report results table/chart.
- Saved and scheduled reports.
- Export approval/history.
- Metric/data dictionary.
- Data quality and freshness dashboard.

**Key data concepts**
Report definition/version, metric, dimension, filter, dataset, data classification, execution, snapshot, schedule, export artifact, lineage, and audit event.

**Controls and invariants**
- Apply row-level and field-level authorization at query time and export time.
- Do not expose aggregate slices that enable re-identification of small groups.
- Distinguish provisional, stale, and finalized figures.
- Use approved metric definitions; no silent redefinition of KPI calculations.
- Bound expensive queries and exports; paginate and rate-limit.
- Audit sensitive report execution and exports.
- Never treat dashboard mock values or roadmap counts as live telemetry.

**Acceptance criteria**
- A role sees only authorized reports and data scopes.
- Report filters are validated and applied server-side.
- Metric definitions and refresh timestamps are visible.
- Exports enforce the same permissions as on-screen results.
- Small-cell/privacy thresholds are applied where required.
- Tests cover row/field security, query limits, stale data, export controls, and audit.

## 13. Module specification H — Records management

**Purpose:** Govern institutional records and documents throughout creation/capture, classification, review, approval, retention, access, legal hold, archival, and authorized disposition.

**Primary users:** Records Officer, Registrar, University/Campus Admin, Department Records Custodian, Legal/Compliance, and authorized staff.

**Core capabilities**
1. Capture documents and records with metadata, owner, originating unit, record series, classification, subject, dates, and related entity.
2. Classification and taxonomy aligned with institutional records policy.
3. Versioning, check-in/check-out or equivalent controlled editing, and immutable issued/final records.
4. Workflow for draft, review, approval, publication, supersession, and archival.
5. Retention schedules with trigger events, retention period, review date, and disposition authority.
6. Legal hold/investigation hold preventing premature destruction.
7. Access control by role, unit, classification, record type, and purpose; sensitive records receive stricter controls.
8. Secure storage, integrity verification, malware scanning, encryption, backup, and disaster recovery integration.
9. Search and retrieval with metadata filters, OCR/full-text where enabled, and access logging.
10. Disposition review, approval, destruction certificate, and evidence of lawful disposal.
11. Records transfer between departments/archives and preservation metadata.
12. Links to student, staff, finance, academic, governance, and correspondence records without creating uncontrolled duplicate sources of truth.

**Primary screens**
- Records dashboard and work queue.
- Records register/search.
- Record detail and metadata.
- Classification/taxonomy administration.
- Document upload/capture and version history.
- Review/approval workflow.
- Retention schedule and due-for-review queue.
- Legal hold register.
- Archive/transfer workspace.
- Disposition approval and destruction evidence.

**Key data concepts**
Record, document/blob, metadata, classification, record series, version, owner/custodian, retention schedule, trigger, legal hold, access event, archive transfer, disposition decision, destruction certificate, and audit event.

**Controls and invariants**
- A record is not equivalent to an arbitrary uploaded file; it must have ownership, classification, retention, and access metadata.
- Never destroy records subject to legal hold or unresolved retention review.
- Preserve immutable evidence for final/issued records; corrections create new versions or linked amendments.
- Enforce least-privilege access and log sensitive reads/downloads.
- Use malware scanning and content-type validation; do not trust filename extensions.
- Storage links must be scoped, short-lived where appropriate, and not publicly enumerable.
- Disposition requires policy-based eligibility and authorized approval.

**Acceptance criteria**
- Authorized users can register, classify, retrieve, and version records.
- Retention review correctly identifies eligible and held records.
- Legal hold blocks disposition.
- Disposition requires approval and generates evidence.
- Sensitive downloads are access-controlled and audited.
- Tests cover classification, retention, legal holds, version integrity, malware rejection, and access scope.

## 14. Cross-module integration map

| Source module | Consumer module | Integration contract |
|---|---|---|
| Academic structure, calendar, programmes, courses | Grades, transcripts, staff, finance, reporting | Stable institution/campus/programme/course/period identifiers and effective dates |
| Enrollment and registration | Grades, finance, library, reporting | Authoritative student-course eligibility and cohort scope |
| Assessment and examination | Grade entry/results | Approved assessment definitions, schedules, accommodations, and outcomes |
| Grade entry/results | Transcripts, progression, reporting | Released, versioned, auditable academic results |
| Staff and faculty | Courses, timetable, communication, reporting | Verified staff identity, appointment, and responsibility assignments |
| Finance | Registration, transcript requests, reporting | Ledger-backed balances, payment status, policy-controlled holds |
| Library | Finance, communication, reporting | Circulation status and approved fine/fee references |
| Communication | All modules | Governed audience resolution, templates, channel delivery, and acknowledgment |
| Records management | All modules | Authoritative document/record references, classification, retention, and access |
| Reporting | MAD and authorized workspaces | Governed metrics, freshness, lineage, scope, and export controls |
| MAC | All privileged platform controls | Platform-only governance, grants, MFA, approvals, audit, and demo-data controls |
| MAD | Executive/operational workspaces | Read-oriented summaries and operational indicators; not a bypass for source permissions |

## 15. End-to-end workflow examples

### 15.1 Assessment-to-transcript
Course offering and enrollment → assessment scheme → lecturer grade draft → validation → moderation → approval → publication → student results → authoritative academic record → transcript snapshot/issuance.

### 15.2 Student fee-to-payment
Approved fee schedule → student charge → invoice → payment initiation → provider confirmation → ledger posting/allocation → receipt → reconciliation → policy-based hold update.

### 15.3 Staff appointment-to-teaching allocation
Staff record and verified appointment → organization assignment → qualification/credential review → academic responsibility assignment → course allocation → timetable/workload conflict check → publication to authorized course workspace.

### 15.4 Institutional notice
Draft notice → audience preview → content/accessibility review → approval where required → schedule/publish → delivery attempts → acknowledgment/analytics → archive as institutional record where policy requires.

### 15.5 Records lifecycle
Capture → classify → metadata validation → review/approval → active record → retention trigger → legal-hold check → disposition review → authorized archival or destruction → evidence retention.

## 16. Delivery sequencing and dependency gates

Recommended dependency order, subject to the canonical roadmap and module register:
1. Confirm institutional structure, academic calendar, programme/course, enrollment, and identity/authorization foundations.
2. Build grade entry/results with immutable result history and approval/publication.
3. Build transcript generation on top of released authoritative results.
4. Build staff/faculty profiles and responsibility assignments; integrate with courses and timetable.
5. Build finance ledger, fee schedules, payment-provider abstraction, reconciliation, and approval controls.
6. Build library catalogue and circulation; integrate approved fines with finance.
7. Build communication audience resolution, notices, delivery providers, and preferences.
8. Build records management with classification, retention, legal holds, and disposition.
9. Build reporting incrementally from governed source data, not from copied or manually re-entered metrics; integrate into MAD.

A module may be marked complete only when its required workflows, data model, APIs, UI, authorization, tenant isolation, audit, migrations, tests, operational documentation, and acceptance criteria are implemented and verified. A concept screen, specification, partial UI, or foundation service is not a completed module.

## 17. Module status and count governance

- The canonical module delivery register currently contains **32 specified functional/platform modules**: **0 complete**, **7 foundation-only**, **25 not started as deliverable modules**, and **32 outstanding as complete deliverables**. These figures are synchronized to `DOCS/ULMS-Module-Delivery-Register.md` (snapshot 2026-11-30); foundation-only means partial enabling work, not a built or complete module. Update this paragraph whenever the canonical register changes.
- MAC (DOC-070) and MAD (DOC-071) are foundation-only in that register; their names or partial workspaces do not make them complete modules.
- The eight areas in this document are requirements specifications and must not be counted as built merely because this document exists.
- Keep the canonical DOC-001–DOC-122 register, source-ID crosswalk, traceability register, execution closure register, roadmap, and documentation index synchronized.
- Preserve the distinction between the 32-module delivery register, supplemental source-document identifiers, and implementation phase numbers.
- If the canonical register's identifiers or counts change after reconciliation, update every dependent document and report the before/after rationale.

## 18. Definition of ready and definition of done

**Definition of ready**
- Approved scope, actors, workflows, policies, data classification, dependencies, and acceptance criteria.
- Identified authoritative source of truth for each data element.
- Threat/privacy review and tenant-scope model.
- UX states and responsive layouts aligned to this visual baseline.
- API contract, migration plan, test plan, and operational ownership.

**Definition of done**
- End-to-end UI/API/data implementation with no mock-only claims.
- Server-enforced authentication, authorization, tenant/institution scope, and validation.
- Required audit evidence and separation of duties.
- Migration, backup/restore, retention, and operational controls.
- Automated unit, integration, API, security, accessibility, and workflow tests.
- Documentation, traceability, acceptance evidence, and synchronized status registers.
- CI gates pass on the final reviewed commit.
- No unresolved critical/high security or data-integrity defect.

## 19. Explicit exclusions and unresolved policy decisions

The requirements do not silently decide institution-specific policy. Before implementation, the authorized institution must define:
- Grading scales, credit systems, pass thresholds, resit/retake rules, moderation and appeal policy.
- Transcript templates, signatures, fee/hold rules, issuance channels, and verification disclosures.
- Staff/HR source of truth, employment-data visibility, credential verification, and workload policy.
- Fee schedules, tax/currency treatment, payment providers, reconciliation cadence, refunds, waivers, and write-off authority.
- Library classification, circulation periods, patron privacy, licensed-resource providers, and fine policy.
- Communication channels, consent/opt-out rules, mandatory notices, moderation, and retention.
- Report metric definitions, refresh SLAs, privacy thresholds, export approval, and retention.
- Records classification, retention schedules, legal holds, archive standards, and disposition authority.

No provider, jurisdiction-specific rule, production credential, payment integration, retention period, or institution policy is assumed to exist until explicitly configured and verified.

## 20. Change control

This is the canonical design-baseline and eight-area requirements expansion document. Changes must:
- Preserve the user-approved visual baseline.
- Identify the requirement, rationale, affected modules, risks, and migration impact.
- Reconcile all relevant canonical and supplemental documents.
- Update traceability, roadmap, module status, closure evidence, and documentation index.
- Never describe planned work as implemented.
