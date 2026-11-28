WE WANT TO DEVELOP AN AUTONOMOUS SEAMLESSLY EXTENSIBLE, MULTI-TENANT, MULTI-DIMENSIONAL, UNIVERSITY LMS (ULMS), WITH MODULAR, MULTI-CARD, WITH MULTI-TABBED USER INTERFACES. MAKE IT CLEAN, CLEAR, AND PROFESSIONAL
................................
THE ULMS SHALL be developed using the following architecture:
Application layer
React.
TypeScript.
Vite.
Tailwind CSS.
Responsive web and PWA experiences.
Dedicated application interfaces for specialised operations.
Backend layer
Node.js.
TypeScript.
NestJS.
Fastify adapter.
Modular business domains.
REST APIs.
OpenAPI.
WebSockets.
Background workers.
Data layer
MongoDB NATIVE.
Replica-set production deployment.
Tenant-scoped collections.
Transactional business workflows.
Controlled indexes.
Versioned schema migrations.
Transactional outbox.
Identity and security
RBAC.
ABAC.
Tenant isolation.
MFA.
Privileged access controls.
Audit.
Secret management.
Integration layer
Provider adapters.
Webhooks.
Durable events.
Payment orchestration.
Hosting orchestration.
Developer APIs.
SDKs.
Offline and hardware
IndexedDB.
Service Workers.
Durable synchronisation.
ULMS Device SDK.
Local Device Bridge.
Infrastructure
GitHub.
GitHub Actions.
Vercel for suitable frontend workloads.
Persistent application and worker infrastructure.
MongoDB hosting.
Object storage.
Monitoring.
Backups.
Disaster recovery.
Ecosystem
MAC.
MAD.
Cloud & Hosting OS.
AI Gateway.
Governed agents.
Marketplace.
Partner and developer platforms.
..........................
WITH NO OMISSION, DO A HOLISTIC, AUTONOMOUS GLOBAL RESEARCH AND INVESTIGATION, TO FULLY PRODUCE A NEXT GENERATION LMS
…
ULMS — University Learning Management System
A next-generation, autonomous, extensible university platform
The goal is to build more than a conventional Learning Management System. ULMS should be a secure, multi-tenant university operating platform that brings together academic administration, teaching and learning, assessments, student services, institutional operations, integrations, and an extensible developer ecosystem.

The platform should be clean, clear, professional, and modular at every level: from the underlying architecture to the user interface.

The governing principle is to build one coherent platform with independently extensible modules, not a collection of disconnected applications.

I will treat your specified technology stack and ecosystem as the architectural requirements, preserve the full scope of your request, and distinguish between what should be built into the core platform and what should be delivered through extensions.

A complete production-ready ULMS requires implementation, testing, infrastructure, operational controls, and institutional validation. This response establishes the research-backed architecture, system boundaries, implementation strategy, and initial engineering specification needed to build it without compromising the long-term vision.

1. Research findings and architectural decisions
The most important architectural decision is how to combine university-wide capabilities with institution-specific flexibility.

ULMS should support universities, colleges, faculties, departments, campuses, academic programmes, and individual courses without requiring a separate application for each. At the same time, an institution must be able to control its own academic structure, policies, branding, integrations, and data.

The security model must account for this from the beginning. OWASP's multi-tenant security guidance identifies cross-tenant data leakage, privilege escalation, insecure background jobs, and shared-resource exhaustion as core risks. Tenant isolation must therefore be enforced across APIs, data access, storage, caching, asynchronous jobs, and administrative operations—not merely by adding a tenant ID to database documents. 

OWASP Cheat Sheet Series
+1

Architectural principles
Principle

ULMS implementation

Modular

Independently maintainable business domains with explicit contracts

Multi-tenant

Verified tenant context, configurable isolation, tenant-aware resource controls

Extensible

Versioned module, provider, event, API, and SDK contracts

Autonomous

Durable workflows, background workers, controlled automation, governed AI

Transactional

MongoDB replica-set transactions for critical business operations

Offline-capable

Local data, queued mutations, conflict resolution, durable synchronization

Secure by default

Deny-by-default authorization, least privilege, MFA, auditability

Globally deployable

Regional infrastructure, localization, accessibility, configurable compliance

User-centered

Responsive, role-aware, multi-card, multi-tab interfaces

The design should use a modular monolith as the initial backend deployment model, with independently scalable workers and the option to extract services when justified. This avoids premature distributed-system complexity while preserving modular boundaries.

The backend should remain NestJS with Fastify, and the frontend should remain React, TypeScript, Vite, and Tailwind CSS as specified. The API contract should be OpenAPI-first, with generated client SDKs and contract tests. OpenAPI provides a machine-readable description that allows API consumers to integrate without needing access to backend source code. 

OpenAPI Initiative Publications
+1

2. ULMS system architecture
ULMS ecosystem
Universities · Partners · Developers · Devices · AI agents

Experience layer

Student portal

Faculty portal

Administration

Developer & partner

Application & access layer

React · TypeScript · Vite · Tailwind · PWA

NestJS · Fastify · REST · OpenAPI · WebSockets

Identity · Tenant context · RBAC · ABAC · Policy enforcement

Modular business platform

Academic core

Learning & assessment

Administration

Ecosystem services

Data & integration layer

MongoDB · Object storage · Transactional outbox · Event processing

Provider adapters · Payment orchestration · Device synchronization

Infrastructure & operations

GitHub Actions · Vercel · Persistent compute · MongoDB hosting · Monitoring · Backups · Disaster recovery

2.1 Application interfaces
ULMS should provide dedicated experiences for different operational needs while sharing one design system, identity system, and application platform.

Interface

Primary users

Main purpose

Student Workspace

Students

Courses, assessments, grades, schedules, academic progress

Faculty Workspace

Lecturers, instructors

Teaching, grading, course management, student engagement

Academic Administration

Registrars, department administrators

Admissions, enrolment, curriculum, timetables, records

University Management

Executives, finance, HR, institutional leadership

Operations, reporting, resources, governance

Platform Console

ULMS platform operators

Tenant provisioning, platform health, subscriptions, policy

Developer & Partner Portal

Developers, integrators, partners

API credentials, SDKs, extensions, webhooks, marketplace

Each interface is a specialized application shell, not a separate business system.

The student interface should prioritize learning. The registrar interface should prioritize academic workflows and records. The platform console should prioritize security, operations, and tenant management.

3. Modular business domains
The business platform should be organized into bounded modules. Each module owns its business rules, data access, authorization requirements, events, and public interfaces.

Academic and institutional core
01. Institutional Identity

Universities, campuses, faculties, departments, programmes, academic calendars, institutional configuration.

02. Admissions and Student Records

Applications, applicant evaluation, offers, enrolment, student profiles, academic records, transfers, graduation, alumni.

03. Academic Structure

Courses, programmes, prerequisites, curricula, credit systems, course sections, cohorts, teaching assignments.

04. Learning Management

Course spaces, learning materials, content authoring, lessons, activities, learning paths, discussions, announcements.

05. Assessment and Results

Assignments, examinations, rubrics, submissions, grading, moderation, gradebooks, result approval, transcripts.

06. Timetabling and Attendance

Class schedules, rooms, instructor availability, attendance registers, timetable conflicts, academic events.

07. Communication and Collaboration

Messaging, discussion forums, announcements, notifications, academic groups, virtual-class integrations.

University operations
Domain

Capabilities

Finance

Tuition, fees, invoices, scholarships, refunds, reconciliation, financial reporting

Human resources

Staff profiles, departments, roles, employment records, workload

Library

Catalogues, circulation, reservations, digital resources, external library adapters

Student services

Advising, counselling referrals, support tickets, accommodation, accessibility services

Research

Research projects, supervisors, grants, publications, research administration

Quality assurance

Accreditation evidence, curriculum reviews, programme outcomes, compliance reporting

Facilities

Rooms, laboratories, equipment, bookings, maintenance

Institutional analytics

Enrolment, progression, retention, completion, financial and operational indicators

These domains must integrate through published contracts rather than direct access to one another's collections.

Ecosystem and platform domains
Domain

Responsibility

Tenant management

Institution provisioning, configuration, lifecycle, entitlements

Identity and access

Authentication, membership, RBAC, ABAC, MFA, privileged access

Integration platform

Provider adapters, webhooks, events, API credentials

Payment orchestration

Payment providers, reconciliation, refunds, financial events

Hosting orchestration

Managed deployments, resource provisioning, lifecycle automation

Developer platform

APIs, SDKs, app registration, sandbox environments

Marketplace

Extensions, discovery, installation, licensing, reviews

AI Gateway

Model routing, policy enforcement, quotas, cost tracking

Governed agents

Authorized workflows, tool access, approvals, execution records

Device platform

Device registration, offline access, synchronization, device policies

MAC — Master Admin Console

Privileged platform-level administration for tenant provisioning and lifecycle, platform configuration, security and access policies, integrations, infrastructure, and ecosystem governance.

MAD — Master Admin Dashboard

Centralized operational visibility into platform health and availability, tenant activity and usage, service performance, resource utilization, financial and operational metrics, alerts, and trends.

MAC controls and configures the platform; MAD reports on its operational state. Both use shared platform services, authorization policies, audit infrastructure, and the tenant-management domain. They are core platform interfaces, not university-level administration tools. Tenant provisioning through MAC should be reflected in MAD through onboarding progress, resource consumption, service health, and operational status. Institution administrators do not automatically receive platform access.

4. Multi-tenancy and global deployment
ULMS must support multiple institutions sharing the platform without compromising institutional autonomy.

4.1 Tenant hierarchy
The recommended logical hierarchy is:

ULMS Platform

Global services and platform governance

Institution / Tenant

Identity, policies, configuration, data, entitlements

Campus

Academic units

Programmes · Courses · Sections · Users

A user may belong to several institutions, with different roles and permissions in each. A lecturer might be a student at another institution. A platform operator may administer infrastructure without having permission to read university grades.

Tenant context must be verified by the backend from the authenticated identity and current membership. A tenant ID supplied by the browser is a selector, never proof of authorization. 

OWASP Cheat Sheet Series

4.2 MongoDB native data architecture
MongoDB remains the native database. No relational database should be introduced as a substitute for the specified core data layer.

Recommended production configuration:

MongoDB replica set for production availability and transaction support.

Native MongoDB driver with TypeScript, using a dedicated data-access layer.

Tenant-aware collection access and explicitly defined collection ownership.

Multi-document transactions for critical business workflows.

Versioned schema migrations and database validation rules.

Explicit indexes, query plans, retention rules, and capacity monitoring.

Object storage for large documents, recordings, media, and other binary content.

MongoDB supports multi-document ACID transactions on replica sets and sharded clusters. The design should use transactions where multiple documents must change atomically, while preferring single-document atomic updates for simpler operations. 

MongoDB Docs
+1

Tenant isolation strategy

Use a hybrid approach:

Tenant tier

Storage strategy

Standard institutions

Shared collections with mandatory tenant scoping

Institutions requiring stronger isolation

Dedicated tenant database or dedicated deployment

Highly regulated institutions

Dedicated infrastructure, credentials, and applicable encryption boundaries

The default shared collection strategy must not rely on developers remembering to add tenant filters. All tenant-owned database operations should go through a scoped repository or equivalent enforced boundary.

Example:

interface TenantContext {
  tenantId: string;
  userId: string;
  membershipId: string;
  permissions: string[];
}

interface TenantDocument {
  _id: string;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  schemaVersion: number;
}

The tenant ID is immutable for ordinary business operations. Moving data between tenants must be a separately authorized, audited migration.

For a course collection:

db.courses.createIndex(
  { tenantId: 1, code: 1 },
  { unique: true }
);

This enforces course-code uniqueness within an institution rather than globally.

Additional indexes should reflect actual access patterns. Every index has storage and write costs, so ULMS should not automatically index every field.

4.3 Transactional business workflows
Critical workflows should be designed as explicit state transitions.

For example, a student enrolment workflow:

Validate the student, course, prerequisites, and academic period.

Verify that the actor has permission to enrol the student.

Check capacity and conflicting enrolments.

Atomically create the enrolment and update any required capacity records.

Record the corresponding domain event in the transactional outbox.

Commit the transaction.

Publish the event asynchronously.

Trigger notifications, analytics, and external integrations.

The outbox record must be committed with the business change. Otherwise, a successful enrolment could be recorded without its corresponding event, or an event could be published for an enrolment that later fails.

The event consumer must support retries, deduplication, and idempotency. MongoDB change streams can support event publication and change propagation, but the transactional outbox remains the durable business-event record. 

MongoDB Docs

4.4 Global and regional operation
ULMS should be designed for deployment across different countries and institutional environments.

This requires:

Institution-specific time zones, academic calendars, currencies, languages, and grading systems.

UTC storage for timestamps, with local-time presentation.

Configurable data residency and retention policies.

Regional object storage and deployment options.

Tenant-specific service quotas and resource limits.

Global platform monitoring with tenant-scoped operational access.

Regional disaster recovery and tested restoration procedures.

The architecture should distinguish global platform configuration from institution-owned configuration. A global default may be overridden by an institution only where the platform's policy allows it.

5. Identity, security, and governance
Security is a foundational business capability, not a later implementation phase.

5.1 Authorization model
ULMS should combine RBAC and ABAC.

RBAC determines what a role is permitted to do.

ABAC determines whether the action is permitted in the specific context.

For example, a lecturer may have the grade.assign permission but may only assign grades to students in an authorized course section during the permitted grading period.

The authorization decision should consider:

Authenticated user or service identity.

Tenant membership and membership status.

Role and permission assignments.

Resource ownership and academic relationships.

Resource state and academic period.

Applicable institutional policies.

Device or session risk where required.

Every privileged action should be auditable.

5.2 Security controls
Control

Required behavior

MFA

Required for privileged access; configurable institutional policies

Privileged access

Separate administrative permissions, short-lived elevation, explicit approval where required

Audit

Append-only business and security audit records

Secrets

Centralized secret management, rotation, restricted access

API security

Authentication, authorization, rate limits, scoped credentials

Data protection

Encryption in transit and at rest, controlled exports

Session management

Revocation, expiry, secure refresh, suspicious-session controls

Tenant isolation

Verified tenant context across every tenant-owned access path

Secure development

Dependency scanning, code review, secret scanning, security testing

The platform must maintain separate privileges for institution administrators and ULMS platform administrators. Institution-level administrators must not acquire platform-wide access merely because they administer a large university. 

OWASP Cheat Sheet Series

5.3 Privacy and institutional governance
Before international deployment, establish a jurisdiction-specific compliance programme covering:

Personal information and student records.

Educational records and institutional confidentiality.

Data retention, deletion, export, and portability.

Accessibility and inclusive learning.

Electronic signatures and assessment integrity.

Financial records and payment handling.

AI-assisted decisions and automated profiling.

ULMS should provide configurable policy controls and evidence of compliance, but it should not claim universal legal compliance without assessment of the applicable laws and institutional requirements.

6. Autonomous and extensible platform design
Autonomy means that the platform can execute authorized work reliably without requiring a human to manually coordinate every step. It does not mean unrestricted self-modification or unsupervised control over sensitive university operations.

6.1 Workflow engine
The workflow engine should support:

Durable execution state.

Scheduled and event-triggered workflows.

Retry policies and dead-letter handling.

Idempotent actions.

Timeouts and cancellation.

Human approval steps.

Workflow versioning.

Tenant-aware execution limits.

Complete execution history.

Example: when a student is admitted, ULMS can automatically create the student record, initiate enrolment preparation, assign the correct academic cohort, provision access, and issue a notification.

Financial transactions, grade publication, admissions decisions, and privileged access changes should retain explicit authorization and approval controls.

6.2 Modular extension system
Every extension should declare:

Module identifier and version.

Required platform version.

Permissions requested.

Events consumed and published.

API endpoints and data contracts.

UI contributions.

Dependencies.

Configuration schema.

Upgrade and rollback behavior.

Extensions should not receive unrestricted database access or arbitrary access to other modules' internal data.

The preferred extension lifecycle is:

01
Develop

Build against the published SDK and extension contract.

02
Validate

Check permissions, compatibility, security, and automated tests.

03
Publish

Register a signed, versioned package in the marketplace.

04
Install

An authorized institution selects and configures the extension.

05
Operate

Monitor health, usage, permissions, upgrades, and failures.

Module composition, extension packaging, and delivery belong to the module/extension governance and developer-platform capabilities; they are not the meanings of MAC or MAD. MAC is the privileged platform control plane, while MAD is the operational dashboard. Both must enforce server-side authorization, tenant-aware visibility, and audited privileged actions.

6.3 AI Gateway and governed agents
The AI Gateway should centralize model access, credentials, usage limits, policy enforcement, and cost accounting.

Governed agents should have:

Explicitly defined objectives.

Limited, approved tools.

Tenant and user authorization context.

Data-access restrictions.

Execution budgets and rate limits.

Human approval for sensitive operations.

Recorded inputs, actions, outputs, and decisions.

A kill switch and revocation mechanism.

AI should initially assist with content authoring, tutoring, course recommendations, support, administrative assistance, and analytics. High-impact academic decisions should not be delegated to autonomous agents without an institution-approved governance framework.

7. Multi-card, multi-tab user interface
The interface should feel like a professional university workspace rather than a collection of unrelated dashboards.

7.1 Design system
Use a consistent visual language across all application interfaces:

Neutral backgrounds with restrained institutional accent colors.

Clear typography, strong hierarchy, and generous spacing.

Consistent navigation, card layouts, tabs, tables, and forms.

Accessible color contrast and keyboard navigation.

Responsive layouts for desktop, tablet, and mobile.

Context-aware actions rather than cluttered toolbars.

The design system should define reusable tokens for typography, spacing, colors, borders, shadows, icons, and component states.

7.2 Multi-card workspace
ULMS Workspace

Search courses, tasks, students...

Good morning
Your academic workspace

Student
5
Active courses

3
Upcoming tasks

My courses

View all

Introduction to Computing

Next: Programming fundamentals

Research Methods

Next: Research proposal

Upcoming

MON

30
Mathematics assignment

Submission deadline · 10:00 AM

This is the proposed visual direction for the student workspace. The actual interface should use real institutional data, role-aware navigation, and consistent component behavior.

7.3 Multi-tab operation
Tabs should allow users to work across multiple business contexts without losing progress.

Examples:

A lecturer can have a course, gradebook, and student record open simultaneously.

A registrar can switch between admissions, enrolment, and academic records.

A student can move between course content, assignments, and grades.

Tabs must preserve relevant state, respect authorization changes, and clearly indicate unsaved work.

On mobile, the interface should prioritize one active workspace and use compact navigation rather than attempting to reproduce the full desktop layout.

7.4 Application shell
The shared shell should provide:

Institution and campus selector.

Role-aware navigation.

Global search.

Workspace tabs.

Notifications.

User profile and security settings.

Contextual help.

Accessibility controls.

Dedicated interfaces should share the same underlying component library and authorization model, while allowing specialized workflows.

8. Offline learning and device ecosystem
Offline capability is a first-class requirement, particularly for students and institutions with unreliable connectivity.

The PWA architecture should use Service Workers for application caching and IndexedDB for structured local data. Service Workers can intercept requests and serve cached resources when network connectivity is unavailable. 

MDN

8.1 Offline capabilities
The initial offline experience should support:

Previously downloaded course content.

Cached schedules and learning resources.

Local notes and reading progress.

Draft assignment responses.

Queued submissions where permitted.

Local synchronization status.

Safe recovery from interrupted synchronization.

Not every operation should be available offline. High-stakes examinations, payment operations, grade publication, and privileged administrative actions should require appropriate online validation.

8.2 Synchronization protocol
The synchronization system should use a durable local outbox and server-side idempotency.

Each offline mutation should contain:

interface OfflineMutation {
  mutationId: string;
  tenantId: string;
  resourceType: string;
  resourceId: string;
  operation: string;
  payload: unknown;
  baseVersion: number;
  createdAt: string;
}

The server must independently verify tenant membership, permissions, resource state, and the submitted version.

The synchronization process should:

Persist the local mutation.

Detect network availability.

Submit mutations in dependency order.

Deduplicate repeated requests.

Validate the base version.

Accept, reject, or flag conflicts.

Update the local record.

Retain a synchronization receipt.

The device SDK and Local Device Bridge should expose approved interfaces for device registration, synchronization, hardware integrations, and local service discovery. Device credentials must be revocable, and offline permissions must be limited by an institution-defined policy.

9. Infrastructure and deployment
The hosting architecture should separate the frontend, persistent application services, workers, data, and operational systems.

GitHub

Source code · CI · Security checks · Release management

Vercel

Suitable frontend workloads and static assets

Persistent compute

NestJS APIs, WebSockets, background workers

MongoDB hosting

Replica sets, transactions, indexes, backups

Object storage

Documents, media, exports, backups

Observability and recovery

Metrics · Logs · Traces · Alerts · Backup verification · Disaster recovery

9.1 Vercel and persistent services
Vercel should be used for suitable frontend workloads and static delivery, as requested.

The NestJS API, persistent WebSocket services, and background workers should run on persistent application infrastructure or another appropriate long-running compute platform.

Vercel Functions have execution-duration and payload limits that vary by plan and configuration. These constraints make them unsuitable as the sole execution environment for every long-running or durable workload. 

Vercel
+1

9.2 CI/CD and operations
GitHub Actions should automate:

Type checking and linting.

Unit and integration tests.

Security and dependency scanning.

Build and artifact verification.

Database migration validation.

Deployment to development, staging, and production.

Release verification and rollback.

Production deployment should use protected environments and controlled access to secrets. GitHub Actions environments support deployment protection rules and environment-specific secrets. 

GitHub Docs

Operational requirements include:

Application and worker health checks.

Structured logs, metrics, and distributed traces.

Tenant-aware usage and quota monitoring.

Database backups and restoration testing.

Incident response procedures.

Disaster recovery exercises.

Versioned infrastructure configuration.

Capacity planning and load testing.

Backups are not sufficient by themselves. ULMS must demonstrate that data can be restored, that tenant boundaries remain intact after restoration, and that recovery meets agreed recovery time and recovery point objectives.

10. Engineering implementation roadmap
The implementation should proceed in controlled stages, with each stage producing a working, testable platform rather than an isolated collection of documents.

01
Foundation and architecture

Define requirements, domain boundaries, tenant isolation, data ownership, security policies, design system, and repository structure.

Exit criterion: architecture approved and core technical decisions validated.

02
Platform foundation

Implement identity, tenant provisioning, authorization, MongoDB infrastructure, audit, migrations, API contracts, and the shared application shell.

Exit criterion: isolated institutions can authenticate and operate securely.

03
Core academic LMS

Implement academic structure, student records, courses, enrolment, learning content, assessments, grading, and communication.

Exit criterion: a university can deliver and manage a complete academic course.

04
University operations

Add admissions, timetabling, finance, student services, analytics, institutional administration, and external integrations.

Exit criterion: operational workflows function across academic domains.

05
Autonomy and ecosystem

Introduce durable workflows, provider adapters, developer APIs, SDKs, marketplace, AI Gateway, governed agents, MAC, and MAD.

Exit criterion: extensions and authorized automations can operate under controlled contracts.

06
Offline and global production

Implement offline synchronization, device integrations, regional deployments, disaster recovery, accessibility validation, and production readiness.

Exit criterion: independently validated production readiness for the target institutions.

10.1 Minimum production acceptance criteria
The platform should not be considered ready for production until the following have been demonstrated:

Cross-tenant access tests fail safely across all tenant-owned resources.

Critical academic and financial workflows are transactionally correct.

APIs and events have documented, versioned contracts.

Authorization is enforced consistently in HTTP, WebSocket, worker, and device operations.

Offline mutations are idempotent and conflicts are handled safely.

Extensions cannot bypass platform permissions.

Production deployment, rollback, backups, and recovery are tested.

Performance is validated against an agreed workload and service-level objectives.

Accessibility, privacy, and institutional compliance requirements are assessed.

11. Research and validation requirements
The architecture above is based on targeted research into current official platform documentation and security guidance. It is an architectural synthesis, not a completed exhaustive investigation of every global LMS, regulatory regime, or possible technology.

Before committing to production implementation, the following research tracks should be completed:

Research track

Required output

Global LMS market

Capability comparison of major LMS and university platforms

Academic standards

Integration and interoperability requirements

Security and privacy

Threat model, compliance matrix, tenant isolation assessment

Database architecture

MongoDB schema, indexing, transaction, migration, and scaling validation

Infrastructure

Deployment topology, cost model, regional hosting, recovery plan

UX and accessibility

Role-based workflows, usability testing, accessibility requirements

AI and autonomy

Agent governance, model risk, data access, human approval policies

Ecosystem

Extension contracts, SDK strategy, marketplace governance

Useful primary references include:

OWASP Multi-Tenant Security Cheat Sheet

MongoDB Transactions

NestJS HTTP Adapters and Fastify

OpenAPI Specification

MDN: Offline and Background Operation

GitHub Actions Deployment Environments

Vercel Functions Limitations

12. What needs to be defined before implementation
The architecture is now sufficiently structured to begin engineering, but several decisions materially affect the system's implementation.

The most important are:

Whether ULMS is initially intended for one university or a commercial platform serving multiple independent universities.

Whether the first release must include university administration and finance or focus on the core learning platform.

MAC and MAD are defined as core ULMS platform components: Master Admin Console and Master Admin Dashboard. Remaining implementation decisions include the exact privileged role catalogue, metric definitions, approval thresholds, and permitted support visibility.

Which institution, academic system, and regulatory jurisdiction will serve as the initial deployment target.

The intended initial development team, delivery timeline, and infrastructure budget.

My recommendation is to start with the platform foundation and a complete academic learning workflow. This establishes the most difficult shared capabilities—tenant isolation, identity, academic structure, learning, assessments, and data integrity—before adding the larger university operations and ecosystem.

The next concrete engineering deliverable should be the ULMS technical architecture specification and repository blueprint, followed by the initial runnable React, TypeScript, Vite, NestJS, Fastify, and MongoDB implementation.