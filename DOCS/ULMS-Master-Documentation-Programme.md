# ULMS — Master Documentation Programme (Consolidated)

> Consolidated source artifact. This document preserves the submitted paste, including its opening MAC/MAD clarification and original document register/content. It is not a replacement for the separately maintained numbered documents unless explicitly approved. Audit findings are recorded in `DOCS/ULMS Master Documentation-Audit.md`.

---

MAC is Master Admin Console
MAD is Master Admin Dashboard
Understood. MAC and MAD are now defined as core ULMS platform components:

MAC — Master Admin Console: The privileged administrative interface for managing the entire ULMS platform, including tenants, platform configuration, security policies, integrations, infrastructure, and ecosystem governance.

MAD — Master Admin Dashboard: The centralized operational dashboard for monitoring platform health, tenant activity, service performance, resource utilization, financial metrics, and operational alerts.

Updated ULMS architecture
ULMS Platform

Global administration and operational intelligence

MAC

Master Admin Console

Platform administration

Tenant provisioning

Security and access policies

Module and extension governance

Infrastructure configuration

MAD

Master Admin Dashboard

Platform health and availability

Tenant activity and usage

Resource utilization

Financial and operational metrics

Alerts and performance trends

University Tenant Environment

Institution-specific administration, teaching, learning, and services

How MAC and MAD work together
The MAC controls and configures the platform. The MAD provides visibility into its operational state.

For example, when a new university is provisioned through MAC, MAD should display its onboarding progress, resource consumption, service health, and operational status.

Both interfaces must use the same underlying platform services, authorization policies, audit infrastructure, and tenant-management domain.

Important distinction: MAC and MAD are platform-level interfaces, not university-level administration tools. A university registrar or institution administrator should not automatically have access to either interface.

The Master Admin Console should enforce privileged access controls, while the Master Admin Dashboard should apply tenant-aware visibility and prevent unauthorized access to institution-specific information.

This definition will be reflected in the ULMS architecture, module boundaries, and implementation roadmap.
............................
# ULMS — Master Documentation Programme

**Project:** University Learning Management System  
**Document ID:** ULMS-DOC-000  
**Version:** 1.0  
**Status:** Initial baseline  
**Document owner:** ULMS Architecture and Engineering  
**Scope:** Global, autonomous, multi-tenant university platform

---

# PART I — CHRONOLOGICAL MASTER DOCUMENT REGISTER

## Phase 0 — Initiation and governance

| ID | Document |
|---|---|
| DOC-001 | Project Charter and Strategic Vision |
| DOC-002 | Product Vision, Objectives, and Success Criteria |
| DOC-003 | Stakeholder Register and Governance Framework |
| DOC-004 | Business Requirements Specification |
| DOC-005 | Scope, Assumptions, Constraints, and Exclusions |
| DOC-006 | Project Delivery Strategy and Implementation Roadmap |
| DOC-007 | Documentation Standards and Change Control |

## Phase 1 — Research and requirements

| ID | Document |
|---|---|
| DOC-008 | Global LMS and University Platform Research |
| DOC-009 | Competitive and Capability Analysis |
| DOC-010 | Institutional Operating Model |
| DOC-011 | User Personas, Roles, and Journey Maps |
| DOC-012 | Functional Requirements Specification |
| DOC-013 | Non-Functional Requirements Specification |
| DOC-014 | Globalization, Localization, and Accessibility Requirements |
| DOC-015 | Regulatory and Compliance Requirements |
| DOC-016 | Risk Register and Mitigation Strategy |

## Phase 2 — Architecture and system design

| ID | Document |
|---|---|
| DOC-017 | System Architecture Specification |
| DOC-018 | Architecture Decision Records |
| DOC-019 | Domain-Driven Design and Bounded Contexts |
| DOC-020 | Multi-Tenancy and Tenant Isolation Specification |
| DOC-021 | Identity, Authentication, and Authorization Specification |
| DOC-022 | MongoDB Data Architecture and Schema Specification |
| DOC-023 | Transaction Management and Data Integrity Specification |
| DOC-024 | Event-Driven Architecture and Transactional Outbox |
| DOC-025 | API, OpenAPI, and SDK Standards |
| DOC-026 | WebSocket and Real-Time Communication Specification |
| DOC-027 | Background Workers and Workflow Engine |
| DOC-028 | Integration and Provider Adapter Architecture |
| DOC-029 | Extensibility and Plugin Architecture |
| DOC-030 | AI Gateway and Governed Agent Architecture |
| DOC-031 | Offline, PWA, Device SDK, and Local Device Bridge |
| DOC-032 | Cloud & Hosting OS Architecture |
| DOC-033 | Security Architecture and Threat Model |
| DOC-034 | Observability and Operational Architecture |
| DOC-035 | Deployment and Disaster Recovery Architecture |

## Phase 3 — Product and interface design

| ID | Document |
|---|---|
| DOC-036 | Product Information Architecture |
| DOC-037 | Design System and Visual Identity |
| DOC-038 | Application Shell and Navigation Specification |
| DOC-039 | Multi-Card and Multi-Tabbed Workspace Specification |
| DOC-040 | Student Workspace Specification |
| DOC-041 | Faculty Workspace Specification |
| DOC-042 | Academic Administration Interface |
| DOC-043 | University Management Interface |
| DOC-044 | MAC — Master Admin Console Specification |
| DOC-045 | MAD — Master Admin Dashboard Specification |
| DOC-046 | Developer and Partner Portal Specification |
| DOC-047 | Responsive Design and Accessibility Specification |
| DOC-048 | UX Research and Usability Testing Plan |

## Phase 4 — Business module specifications

| ID | Document |
|---|---|
| DOC-049 | Institutional Identity and Tenant Management |
| DOC-050 | Identity and Access Management |
| DOC-051 | Admissions and Applicant Management |
| DOC-052 | Student Records and Enrolment |
| DOC-053 | Academic Structure and Curriculum |
| DOC-054 | Course and Learning Management |
| DOC-055 | Learning Content and Digital Resources |
| DOC-056 | Assessment and Examination Management |
| DOC-057 | Grading, Results, and Transcripts |
| DOC-058 | Timetabling and Attendance |
| DOC-059 | Communication and Collaboration |
| DOC-060 | Finance and Payment Orchestration |
| DOC-061 | Human Resources and Staff Management |
| DOC-062 | Library and Digital Resource Management |
| DOC-063 | Student Services and Support |
| DOC-064 | Research and Research Administration |
| DOC-065 | Quality Assurance and Accreditation |
| DOC-066 | Facilities and Asset Management |
| DOC-067 | Institutional Analytics and Reporting |
| DOC-068 | Notifications and Messaging |
| DOC-069 | Search and Discovery |

## Phase 5 — Platform ecosystem specifications

| ID | Document |
|---|---|
| DOC-070 | MAC — Master Admin Console Functional Specification |
| DOC-071 | MAD — Master Admin Dashboard Functional Specification |
| DOC-072 | Cloud & Hosting OS Functional Specification |
| DOC-073 | AI Gateway Functional Specification |
| DOC-074 | Governed Agents and Automation Specification |
| DOC-075 | Marketplace and Extension Distribution |
| DOC-076 | Developer Platform and API Management |
| DOC-077 | Partner Platform and Provider Onboarding |
| DOC-078 | Device Platform and Hardware Integration |
| DOC-079 | Global Tenant Provisioning and Lifecycle Management |
| DOC-080 | Platform Billing, Entitlements, and Usage Metering |

## Phase 6 — Engineering and implementation

| ID | Document |
|---|---|
| DOC-081 | Repository Structure and Monorepo Strategy |
| DOC-082 | Frontend Engineering Standards |
| DOC-083 | Backend Engineering Standards |
| DOC-084 | MongoDB Migration and Index Management |
| DOC-085 | API Implementation and Contract Testing |
| DOC-086 | Event Processing and Worker Implementation |
| DOC-087 | Authentication and Authorization Implementation |
| DOC-088 | Frontend State and Data Management |
| DOC-089 | Offline Synchronization Implementation |
| DOC-090 | Extension SDK and Module Development Guide |
| DOC-091 | CI/CD and GitHub Actions Specification |
| DOC-092 | Environment Configuration and Secret Management |
| DOC-093 | Infrastructure as Code and Deployment Automation |
| DOC-094 | Coding Standards and Pull Request Workflow |

## Phase 7 — Quality assurance and validation

| ID | Document |
|---|---|
| DOC-095 | Quality Assurance Strategy |
| DOC-096 | Unit, Integration, and Contract Testing |
| DOC-097 | End-to-End Testing Strategy |
| DOC-098 | Tenant Isolation and Security Testing |
| DOC-099 | Performance and Load Testing |
| DOC-100 | Offline and Synchronization Testing |
| DOC-101 | Accessibility and Usability Testing |
| DOC-102 | AI and Agent Safety Testing |
| DOC-103 | Disaster Recovery and Backup Validation |
| DOC-104 | User Acceptance Testing |
| DOC-105 | Production Readiness Review |

## Phase 8 — Deployment and operations

| ID | Document |
|---|---|
| DOC-106 | Environment and Release Management |
| DOC-107 | Production Deployment Runbook |
| DOC-108 | Monitoring, Alerting, and Incident Response |
| DOC-109 | Backup, Restore, and Disaster Recovery Runbook |
| DOC-110 | Tenant Onboarding and Offboarding |
| DOC-111 | Security Operations and Access Reviews |
| DOC-112 | Data Retention, Export, and Deletion |
| DOC-113 | Service Level Objectives and Service Level Agreements |
| DOC-114 | Support, Escalation, and Service Desk Procedures |
| DOC-115 | Business Continuity and Operational Resilience |

## Phase 9 — Ecosystem growth and continuous improvement

| ID | Document |
|---|---|
| DOC-116 | Marketplace Governance and Extension Certification |
| DOC-117 | Developer Documentation and SDK Publishing |
| DOC-118 | AI Governance and Model Lifecycle Management |
| DOC-119 | Global Expansion and Regional Deployment |
| DOC-120 | Technical Debt and Architecture Evolution |
| DOC-121 | Product Analytics and Continuous Improvement |
| DOC-122 | Long-Term Maintenance and Version Support |

---

# PART II — FOUNDATIONAL DOCUMENTS

# DOC-001 — Project Charter and Strategic Vision

## 1.1 Project purpose

ULMS is a next-generation, autonomous, seamlessly extensible, multi-tenant, multidimensional university platform designed to support academic institutions, their communities, and their operational ecosystems.

The platform will provide a unified foundation for learning, academic administration, institutional operations, and ecosystem services.

It will support multiple universities through a common platform while preserving institutional autonomy, data isolation, configurable policies, and independent operational requirements.

## 1.2 Strategic vision

To establish a globally deployable university platform that enables institutions to manage teaching, learning, administration, and institutional operations through a unified, extensible, and secure digital environment.

## 1.3 Mission

Deliver a modular university platform that:

1. Simplifies academic and institutional operations.
2. Improves the quality and accessibility of learning.
3. Reduces duplicated administrative work through governed automation.
4. Enables institutions to configure and extend their own environments.
5. Provides developers and partners with stable integration interfaces.
6. Supports secure multi-tenant operation at global scale.
7. Preserves institutional ownership of academic decisions and records.

## 1.4 Strategic objectives

| Objective | Expected outcome |
|---|---|
| Unified academic operations | Connected academic records, learning, assessments, and administration |
| Multi-tenant platform | Multiple institutions operate securely on shared infrastructure |
| Modular extensibility | New capabilities can be added without destabilizing existing modules |
| Governed autonomy | Repetitive workflows can execute reliably under defined policies |
| Global accessibility | Institutions can configure language, time zone, academic calendars, and accessibility requirements |
| Offline capability | Learning can continue during intermittent connectivity |
| Developer ecosystem | External developers can build and distribute approved extensions |
| Operational resilience | Platform services can be monitored, recovered, and maintained |

## 1.5 Technology commitments

The following technologies are mandatory architectural requirements:

**Frontend**
- React
- TypeScript
- Vite
- Tailwind CSS
- Responsive web applications
- Progressive Web App capabilities
- Dedicated specialized application interfaces

**Backend**
- Node.js
- TypeScript
- NestJS
- Fastify adapter
- Modular business domains
- REST APIs
- OpenAPI
- WebSockets
- Background workers

**Data**
- MongoDB native
- Replica-set production deployment
- Tenant-scoped collections
- Transactional business workflows
- Controlled indexes
- Versioned schema migrations
- Transactional outbox

**Infrastructure and ecosystem**
- GitHub and GitHub Actions
- Vercel for suitable frontend workloads
- Persistent application and worker infrastructure
- MongoDB hosting
- Object storage
- Monitoring, backups, and disaster recovery
- MAC, MAD, Cloud & Hosting OS, AI Gateway, governed agents, marketplace, and developer platforms

## 1.6 Project boundaries

ULMS will provide a shared platform foundation and institution-specific application experiences.

It will not assume that all universities use identical academic policies, grading systems, organizational structures, or regulatory requirements.

It will not grant unrestricted authority to autonomous agents or platform administrators.

It will not treat a user-supplied tenant identifier as sufficient authorization.

## 1.7 Definition of project success

The project will be considered successful when:

- A university can be provisioned and configured without creating a separate application codebase.
- Users can operate within the correct institutional context.
- Academic workflows function correctly across the core modules.
- Cross-tenant access is prevented and independently tested.
- Extensions can be developed and installed through governed interfaces.
- Offline learning and synchronization work reliably within defined limitations.
- The platform can be deployed, monitored, restored, and upgraded.
- The platform can support additional institutions without requiring architectural redesign.

---

# DOC-002 — Product Vision, Objectives, and Success Criteria

## 2.1 Product vision

ULMS will provide one coherent digital environment for the university community, with specialized interfaces for students, faculty, institutional administrators, platform administrators, developers, and partners.

The product will support a multidimensional operating model in which users, institutions, academic structures, modules, workflows, and resources are connected through consistent platform services.

## 2.2 Product dimensions

The term multidimensional will be implemented through the following dimensions:

| Dimension | Description |
|---|---|
| Institutional | Universities, campuses, faculties, departments, programmes |
| Academic | Academic years, semesters, courses, sections, cohorts |
| User | Students, lecturers, administrators, researchers, partners |
| Functional | Learning, administration, finance, research, services |
| Temporal | Current, historical, scheduled, and future academic activity |
| Operational | Platform health, tenant activity, resource utilization |
| Ecosystem | Modules, extensions, APIs, integrations, devices, agents |

## 2.3 User value proposition

**Students:** One accessible workspace for learning, academic progress, assessments, and services.

**Faculty:** One environment for teaching, course management, assessment, grading, and student engagement.

**Institutional administrators:** A connected system for managing academic and operational workflows.

**Platform administrators:** Centralized control over tenant provisioning, platform configuration, security, and service operations.

**Developers and partners:** Stable APIs, SDKs, extension contracts, and governed distribution.

## 2.4 Product success metrics

The following are proposed initial targets. They must be validated against the actual deployment scale and institutional needs.

| Metric | Proposed target |
|---|---|
| Tenant isolation | Zero unauthorized cross-tenant access |
| Core API availability | At least 99.9% monthly availability |
| Standard API response | 95th percentile under 500 ms for defined workloads |
| Critical transaction integrity | 100% successful consistency validation |
| Offline synchronization | 100% of accepted mutations accounted for |
| Accessibility | WCAG 2.2 AA target |
| Critical security findings | Zero unresolved critical findings at production release |
| Backup restoration | Successful restoration demonstrated before production |
| Extension compatibility | Automated compatibility validation for supported versions |

These are engineering targets, not claims of current platform performance.

## 2.5 Product principles

1. Institutional autonomy.
2. Secure multi-tenancy.
3. Modular business ownership.
4. Consistent user experience.
5. Governed automation.
6. Explicit human accountability.
7. Accessible and offline-capable learning.
8. Stable and versioned interfaces.
9. Observable and recoverable operations.

---

# DOC-003 — Stakeholder Register and Governance Framework

## 3.1 Stakeholder groups

| Stakeholder | Primary responsibility |
|---|---|
| Platform owner | Strategic direction and investment |
| Product leadership | Product scope, prioritization, acceptance |
| Architecture leadership | System architecture and technical decisions |
| Security leadership | Security policy, threat assessment, privileged access |
| Institutional leadership | University-specific policy and governance |
| Registrar | Academic records and academic administration |
| Faculty | Teaching, assessment, grading |
| Students | Learning and academic participation |
| Platform operations | Infrastructure, monitoring, incident response |
| Developers | Module and extension development |
| Partners | Integration and service delivery |
| Compliance stakeholders | Regulatory and institutional compliance |

## 3.2 Governance principles

- Platform-wide policies are controlled through the platform governance process.
- Institution-specific policies are controlled by authorized institutional administrators.
- Academic decisions remain under institutionally authorized personnel.
- Changes to shared architecture require documented impact assessment.
- Security-sensitive changes require appropriate security review.
- Production releases require documented validation and approval.
- Extensions must operate within approved permission boundaries.

## 3.3 MAC and MAD governance

MAC — Master Admin Console — is the privileged platform administration interface.

MAD — Master Admin Dashboard — is the operational visibility and monitoring interface.

MAC controls platform configuration and authorized administrative actions.

MAD presents operational status, performance, tenant activity, resource utilization, and approved financial and service metrics.

The two interfaces must use shared platform services while retaining separate operational responsibilities.

## 3.4 Decision-making authority

| Decision | Accountable authority |
|---|---|
| Product scope | Product leadership |
| Architecture | Architecture leadership |
| Security policy | Security leadership |
| Institutional academic policy | Individual institution |
| Platform release | Platform engineering leadership |
| Tenant-specific configuration | Authorized institution administrator |
| Extension approval | Platform ecosystem governance |
| Autonomous workflow approval | Authorized business owner and security governance |

---

# DOC-004 — Business Requirements Specification

## 4.1 Business problem

Universities operate across fragmented academic, administrative, communication, and operational systems.

ULMS aims to provide a unified platform capable of supporting these functions while preserving institutional flexibility and enabling controlled extensibility.

## 4.2 Business requirements

| ID | Requirement |
|---|---|
| BR-001 | Support multiple independent universities on one platform |
| BR-002 | Preserve institutional data isolation |
| BR-003 | Support institution-specific academic structures and policies |
| BR-004 | Provide dedicated interfaces for specialized operational roles |
| BR-005 | Support end-to-end academic workflows |
| BR-006 | Support university administrative and operational workflows |
| BR-007 | Enable approved automation of repetitive business processes |
| BR-008 | Provide extension and integration capabilities |
| BR-009 | Support offline learning and durable synchronization |
| BR-010 | Provide centralized platform administration through MAC |
| BR-011 | Provide centralized operational monitoring through MAD |
| BR-012 | Support developer and partner ecosystems |
| BR-013 | Support institution-specific data residency and governance requirements |
| BR-014 | Support global deployment and localization |
| BR-015 | Provide operational resilience and disaster recovery |

## 4.3 Business acceptance criteria

The business requirements will be considered satisfied when the platform demonstrates:

1. A complete student learning workflow.
2. A complete faculty teaching and grading workflow.
3. A complete institutional administration workflow.
4. Secure tenant provisioning and lifecycle management.
5. Governed extension installation and operation.
6. Authorized autonomous workflow execution.
7. Production deployment and recovery.
8. Institutional acceptance of the delivered capabilities.

---

# PART III — DOCUMENT CONTROL

## 5.1 Document lifecycle

Every ULMS document must follow this lifecycle:

1. Draft
2. Under review
3. Approved
4. Implemented or operationalized
5. Superseded or retired

## 5.2 Document identification

Every document must contain:

- Unique document ID.
- Title.
- Version.
- Status.
- Owner.
- Approval authority.
- Creation and revision dates.
- Dependencies.
- References.
- Acceptance criteria.
- Change history.

## 5.3 Requirement traceability

Each requirement must have a unique identifier and be traceable through:

**Business requirement → Functional requirement → Architecture component → Implementation task → Test case → Acceptance evidence**

This traceability is mandatory for security, tenant isolation, data integrity, financial workflows, academic records, and other critical capabilities.

## 5.4 Change control

Changes affecting architecture, security, data ownership, API contracts, or tenant isolation must be documented and reviewed before implementation.

Changes that affect multiple institutions must include a compatibility and migration assessment.

---

# END OF INITIAL DOCUMENTATION BASELINE

This document establishes the master register and the foundational project documents. It is not a declaration that the entire ULMS documentation set has been completed.

The remaining documents will be developed in the chronological order defined in Part I, with the next deliverable being DOC-005: Scope, Assumptions, Constraints, and Exclusions.
......................................
# ULMS Master Documentation — Installment 2

**Document IDs:** ULMS-DOC-005 through ULMS-DOC-016  
**Version:** 1.0  
**Status:** Proposed baseline for review  
**Dependencies:** DOC-001 through DOC-004

---

# DOC-005 — Scope, Assumptions, Constraints, and Exclusions

## 5.1 Purpose

Define the boundaries of the ULMS programme so that all architectural and implementation decisions remain aligned with the intended product.

## 5.2 Included scope

### Platform foundation
- Multi-tenant platform and tenant lifecycle.
- Identity, authentication, authorization, and privileged access.
- Modular business architecture.
- API and event infrastructure.
- Database architecture, migrations, and transactional workflows.
- Security, auditing, monitoring, and recovery.

### University operations
- Admissions and student records.
- Academic structure and curriculum.
- Course and learning management.
- Assessments, examinations, grading, and transcripts.
- Timetabling, attendance, and communication.
- Finance, staff management, library, student services, research, quality assurance, facilities, and institutional analytics.

### Platform ecosystem
- MAC — Master Admin Console.
- MAD — Master Admin Dashboard.
- Cloud & Hosting OS.
- AI Gateway and governed agents.
- Marketplace and extension platform.
- Developer and partner platforms.
- Device SDK and Local Device Bridge.
- Offline synchronization and PWA capabilities.

### Infrastructure
- GitHub and GitHub Actions.
- Vercel for suitable frontend workloads.
- Persistent backend and worker infrastructure.
- MongoDB hosting and object storage.
- Monitoring, backups, and disaster recovery.

## 5.3 Assumptions

| ID | Assumption |
|---|---|
| ASM-001 | ULMS will serve multiple independent institutions. |
| ASM-002 | Institutions may have different academic structures and policies. |
| ASM-003 | Users may hold multiple roles and institutional memberships. |
| ASM-004 | The backend will use MongoDB as its primary application database. |
| ASM-005 | Critical workflows require durable state and recoverability. |
| ASM-006 | Institutions may require different deployment and data-residency arrangements. |
| ASM-007 | AI and autonomous agents will operate under explicit permissions. |
| ASM-008 | MAC and MAD are platform-level interfaces. |

These assumptions must be validated during requirements discovery.

## 5.4 Constraints

- React, TypeScript, Vite, Tailwind CSS, Node.js, NestJS, Fastify, and MongoDB are required.
- MongoDB must use replica-set production deployment.
- REST APIs must have OpenAPI contracts.
- Critical business workflows must support transactional integrity.
- Tenant isolation must apply to every tenant-owned access path.
- The frontend must support responsive web and PWA experiences.
- Platform services must be independently testable and operationally observable.

## 5.5 Exclusions

The following are not assumed to be included without separate requirements approval:

- Manufacturing proprietary hardware.
- Building a new payment network.
- Replacing every external university system.
- Providing unrestricted autonomous academic decision-making.
- Guaranteeing compliance with every jurisdiction without assessment.
- Providing unlimited compute, storage, or AI usage.
- Replacing external identity, library, or video-conferencing providers where integration is preferable.

## 5.6 Scope acceptance

The scope is approved when each included domain has an identified owner, requirements, dependencies, delivery phase, and acceptance criteria.

---

# DOC-006 — Project Delivery Strategy and Implementation Roadmap

## 6.1 Delivery strategy

ULMS will be delivered incrementally using a modular architecture and independently testable business capabilities.

The initial backend should be a modular monolith with separately deployable workers where required. Service extraction should occur only when justified by scaling, security, operational ownership, or deployment requirements.

## 6.2 Delivery stages

| Stage | Deliverable |
|---|---|
| 1 | Requirements and architecture baseline |
| 2 | Tenant, identity, security, and data foundation |
| 3 | Academic core and learning workflows |
| 4 | University operational domains |
| 5 | Platform ecosystem and extensibility |
| 6 | Offline, devices, and autonomous workflows |
| 7 | Production validation and controlled rollout |

## 6.3 Delivery controls

Each stage must have:

- Approved requirements.
- Defined dependencies.
- Engineering tasks.
- Automated tests.
- Security review.
- Demonstrable acceptance criteria.
- Deployment and rollback procedures.
- Documentation updates.

## 6.4 Release strategy

Use development, staging, and production environments.

Production releases must use protected deployment workflows, versioned artifacts, migration validation, and controlled rollback procedures.

---

# DOC-007 — Documentation Standards and Change Control

## 7.1 Required document structure

Every engineering document must include:

1. Document ID and title.
2. Purpose and scope.
3. Dependencies.
4. Definitions and terminology.
5. Requirements.
6. Design or implementation specification.
7. Security and operational considerations.
8. Acceptance criteria.
9. References.
10. Revision history.

## 7.2 Requirement identifiers

Requirements must use unique identifiers.

Examples:

- `BR-001`: business requirement.
- `FR-001`: functional requirement.
- `NFR-001`: non-functional requirement.
- `SEC-001`: security requirement.
- `DATA-001`: data requirement.
- `API-001`: API requirement.
- `OPS-001`: operational requirement.
- `TEST-001`: test requirement.

## 7.3 Change management

Every material change must record:

- What changed.
- Why it changed.
- Which requirements are affected.
- Which modules and interfaces are affected.
- Security and data implications.
- Migration or compatibility implications.
- Approval and implementation status.

---

# DOC-008 — Global LMS and University Platform Research

## 8.1 Research objective

Establish the requirements and design decisions needed for a globally deployable university platform.

Research must cover academic operations, university administration, interoperability, multi-tenancy, security, extensibility, accessibility, offline learning, and operational resilience.

## 8.2 Research workstreams

| Workstream | Required findings |
|---|---|
| Academic LMS | Course delivery, content, assessment, grading, student engagement |
| Student administration | Admissions, enrolment, records, progression, graduation |
| Institutional operations | Finance, HR, library, research, facilities, student services |
| Interoperability | API standards, learning content portability, identity federation |
| Security | Tenant isolation, privileged access, audit, data protection |
| Global deployment | Localization, regional hosting, data residency |
| Accessibility | Assistive technology, keyboard navigation, accessible assessments |
| Offline learning | Content availability, synchronization, conflict resolution |
| Ecosystem | Developer APIs, SDKs, marketplace, integration governance |
| Autonomous operations | Durable workflows, agent permissions, human approval |

## 8.3 Research methodology

Each research workstream must:

1. Define research questions.
2. Identify authoritative sources.
3. Compare relevant platform capabilities.
4. Distinguish mandatory requirements from optional features.
5. Identify architectural implications.
6. Record unresolved decisions.
7. Produce traceable recommendations.

## 8.4 Research sources

Use official standards, product documentation, security guidance, institutional requirements, and independently validated technical evidence.

Primary references include:

- <https://www.imsglobal.org/>
- <https://www.1edtech.org/>
- <https://www.w3.org/TR/WCAG22/>
- <https://cheatsheetseries.owasp.org/>
- <https://www.mongodb.com/docs/manual/>
- <https://spec.openapis.org/oas/latest.html>

Research status: the workstreams are defined; exhaustive comparative research remains a deliverable.

---

# DOC-009 — Competitive and Capability Analysis

## 9.1 Objective

Compare ULMS capabilities with established LMS and university platforms to identify functional coverage, differentiators, interoperability requirements, and implementation priorities.

## 9.2 Comparison dimensions

| Dimension | Evaluation criteria |
|---|---|
| Learning | Course management, content, activities, assessments |
| Academic administration | Student records, enrolment, curriculum, results |
| User experience | Role-based interfaces, accessibility, responsive design |
| Extensibility | APIs, plugins, SDKs, developer ecosystem |
| Multi-tenancy | Institutional isolation and configuration |
| Automation | Workflow support, event processing, governed agents |
| Offline | PWA, local storage, synchronization |
| Operations | Monitoring, scalability, recovery, deployment |
| Governance | Security, auditing, institutional controls |

## 9.3 Candidate comparison set

The research should include Moodle, Canvas, Blackboard, Open edX, and relevant university ERP and student information systems.

No competitor capability should be assumed without verification against current documentation.

## 9.4 Required output

Produce a capability matrix with:

- Verified capability.
- Evidence source.
- Availability or licensing conditions.
- ULMS equivalent.
- Required differentiation.
- Implementation priority.

---

# DOC-010 — Institutional Operating Model

## 10.1 Objective

Define how institutions, academic structures, users, policies, and operational services interact within ULMS.

## 10.2 Institutional hierarchy

```text
ULMS Platform
  └── Institution
       ├── Campus
       ├── Faculty
       │    └── Department
       ├── Academic Programme
       │    └── Course
       │         └── Course Section
       └── Administrative Units
```

The hierarchy is configurable. Institutions may use different organizational structures.

## 10.3 Operating responsibilities

### Platform
- Global service operation.
- Tenant provisioning.
- Platform security.
- Extension governance.
- Infrastructure management.

### Institution
- Academic policy.
- Student and staff records.
- Institutional configuration.
- Course delivery.
- Academic approvals.
- Institution-specific compliance.

### Faculty and department
- Curriculum management.
- Course assignments.
- Academic administration.
- Assessment and grading oversight.

### Individual users
- Learning.
- Teaching.
- Administrative duties.
- Authorized access to records and services.

## 10.4 Acceptance criteria

The operating model must support different institutional hierarchies without requiring changes to the core application code.

---

# DOC-011 — User Personas, Roles, and Journey Maps

## 11.1 User categories

| Category | Primary capabilities |
|---|---|
| Student | Learning, assessment, academic records, services |
| Lecturer | Teaching, course management, grading |
| Department administrator | Academic coordination and records |
| Registrar | Admissions, enrolment, academic records |
| Finance officer | Fees, invoices, reconciliation |
| University executive | Institutional reporting and oversight |
| Institution administrator | Tenant-specific configuration |
| Platform administrator | Global platform administration |
| Developer | Extension development and API access |
| Partner | Approved integration and service delivery |

## 11.2 Journey requirements

The product must document complete journeys for:

- Student admission and enrolment.
- Course participation and assessment.
- Lecturer course preparation and grading.
- Registrar academic administration.
- Institutional onboarding.
- Extension development and installation.
- Platform incident detection and resolution.
- Offline learning and synchronization.

Each journey must identify entry conditions, user actions, system responses, exceptions, authorization requirements, and completion criteria.

---

# DOC-012 — Functional Requirements Specification

## 12.1 Requirement format

Every functional requirement must be uniquely identified and testable.

Example:

**FR-001 — Tenant-scoped access**

The system shall restrict access to tenant-owned resources according to the authenticated user's verified institutional membership and authorization policy.

**Acceptance criteria:**
- Requests without valid tenant context are rejected.
- Requests using unauthorized tenant context are rejected.
- Background workers enforce the same isolation.
- WebSocket subscriptions enforce the same isolation.
- Security tests verify cross-tenant access prevention.

## 12.2 Functional requirement groups

- Identity and access.
- Tenant management.
- Academic administration.
- Learning and assessment.
- Finance and operations.
- Integration and ecosystem.
- AI and autonomous workflows.
- Offline and device management.
- Monitoring and platform administration.

## 12.3 Traceability

Every functional requirement must map to:

- A business requirement.
- One or more architecture components.
- An implementation task.
- One or more acceptance tests.

---

# DOC-013 — Non-Functional Requirements Specification

## 13.1 Performance

Define measurable response-time targets for:

- Interactive APIs.
- Search.
- Reporting.
- Background workflows.
- WebSocket events.
- Offline synchronization.

Targets must be validated through workload modeling and performance testing.

## 13.2 Availability

Define service-level objectives for:

- Authentication.
- Academic workflows.
- Learning content.
- Assessments.
- Tenant administration.
- Background processing.

## 13.3 Scalability

The platform must support horizontal scaling of stateless application instances and independently scalable background workers.

MongoDB scaling must be based on measured workload, tenant isolation requirements, and operational constraints.

## 13.4 Reliability

Critical workflows must support:

- Durable execution.
- Idempotency.
- Controlled retries.
- Failure recovery.
- Auditability.
- Data integrity validation.

## 13.5 Accessibility and usability

The platform should target WCAG 2.2 AA and support keyboard navigation, screen readers, responsive layouts, and accessible forms.

---

# DOC-014 — Globalization, Localization, and Accessibility Requirements

## 14.1 Localization

ULMS must support institution-specific:

- Language.
- Time zone.
- Date and time formats.
- Currency.
- Number formats.
- Academic calendars.
- Grading scales.
- Terminology.

## 14.2 Internationalization

The application must avoid hard-coded language strings and region-specific assumptions.

Text layouts must support translation expansion and right-to-left presentation where required.

## 14.3 Accessibility

Accessibility requirements apply to:

- Student interfaces.
- Faculty interfaces.
- Administrative interfaces.
- MAC and MAD.
- Assessment workflows.
- Developer and partner portals.

Accessibility must be validated through automated testing and manual testing with representative assistive technologies.

---

# DOC-015 — Regulatory and Compliance Requirements

## 15.1 Compliance strategy

ULMS must maintain a jurisdiction-specific compliance register.

Each applicable obligation must identify:

- Jurisdiction.
- Regulatory requirement.
- Affected data and processes.
- Responsible owner.
- Required control.
- Evidence.
- Review frequency.

## 15.2 Compliance areas

- Personal data protection.
- Educational records.
- Data residency.
- Financial records.
- Accessibility.
- Electronic transactions.
- Research data.
- AI governance.
- Institutional retention requirements.

## 15.3 Data governance

The platform must support configurable retention, export, correction, deletion, and access policies.

Legal holds and mandatory retention obligations must be handled through controlled procedures.

---

# DOC-016 — Risk Register and Mitigation Strategy

## 16.1 Initial risk register

| ID | Risk | Mitigation |
|---|---|---|
| RSK-001 | Cross-tenant data leakage | Enforced tenant context, scoped data access, isolation testing |
| RSK-002 | Excessive architectural complexity | Modular monolith and staged service extraction |
| RSK-003 | Unbounded scope | Requirements traceability and release boundaries |
| RSK-004 | MongoDB transaction contention | Workload modeling, bounded transactions, index validation |
| RSK-005 | Offline synchronization conflicts | Versioned mutations, idempotency, explicit conflict handling |
| RSK-006 | Uncontrolled autonomous actions | Policy enforcement, approval gates, execution budgets |
| RSK-007 | Extension security vulnerabilities | Permission contracts, sandboxing, signing, certification |
| RSK-008 | Regional compliance failures | Jurisdiction-specific compliance assessment |
| RSK-009 | Production recovery failure | Tested backups, restoration, disaster recovery exercises |
| RSK-010 | Incomplete requirements | Structured discovery, stakeholder validation, traceability |
| RSK-011 | Inconsistent academic workflows | Institutional policy configuration and acceptance testing |
| RSK-012 | Operational overload | Capacity planning, service ownership, observability |

## 16.2 Risk management

Each risk must be assigned:

- Probability.
- Impact.
- Risk owner.
- Mitigation actions.
- Residual risk.
- Review date.
- Status.

## 16.3 Acceptance criteria

The risk register must be reviewed before architecture approval, major releases, and production deployment.

---

# END OF INSTALLMENT 2

**Completed in this installment:** DOC-005 through DOC-016.

**Next chronological installment:** DOC-017 through DOC-035 — System Architecture, Architecture Decision Records, Domain-Driven Design, Multi-Tenancy, Identity, MongoDB Data Architecture, Transactions, Events, APIs, Workers, Integrations, Extensibility, AI, Offline, Infrastructure, Security, Observability, and Disaster Recovery.
............................

# ULMS — Architecture Specification Pack
## DOC-017–DOC-035

**Status:** Baseline architecture specification  
**Scope:** Platform architecture, tenancy, domains, data, APIs, events, integrations, offline operation, AI, and extensibility  
**Architecture principle:** Secure tenant isolation, modular boundaries, explicit contracts, auditable operations, and incremental evolution.

---

# SUPP-DOC-017 — System Context and Architecture Overview

## 1. Purpose

Define the system boundary, major actors, platform capabilities, and architectural relationships for the University Learning Management System (ULMS).

## 2. System actors

- **Platform Master Administrator:** Operates platform-wide settings, infrastructure, tenant provisioning, and privileged controls through the Master Admin Console (MAC).
- **Platform Operations Administrator:** Monitors platform health, service activity, incidents, and operational indicators through the Master Admin Dashboard (MAD).
- **Institution Administrator:** Manages one institution’s users, academic structure, policies, and configuration.
- **Academic Staff:** Creates and manages courses, learning activities, assessments, and learner support.
- **Learner:** Accesses learning materials, submits work, receives feedback, and tracks progress.
- **External Identity Provider:** Authenticates users through supported federation protocols.
- **External Service Provider:** Supplies integrations such as payment, messaging, video, storage, analytics, or hosting.
- **Developer or Partner:** Uses approved APIs, SDKs, webhooks, and extension interfaces.

## 3. Logical architecture

```text
Users and External Systems
           |
     Web / PWA / SDK
           |
    Edge and API Entry
           |
  Identity + Tenant Context
           |
  Application Domain Modules
     |       |        |
   APIs   Events   Background Jobs
     |       |        |
  MongoDB  Event Outbox  Object Storage
           |
 Observability / Security / Operations
```

## 4. Core architectural layers

1. **Experience layer:** Responsive React interfaces, PWA capabilities, role-specific workspaces, and accessible components.
2. **API and edge layer:** Request validation, authentication, rate limits, routing, version negotiation, and request correlation.
3. **Application layer:** NestJS domain modules, use cases, authorization checks, and orchestration.
4. **Domain layer:** Academic, identity, tenancy, assessment, finance, content, integration, and other business concepts.
5. **Persistence layer:** MongoDB, object storage, search indexes, cache, and durable event records.
6. **Execution layer:** Background workers, scheduled jobs, event consumers, and integration adapters.
7. **Platform layer:** Deployment, secrets, monitoring, backups, recovery, and security controls.

## 5. Architecture rules

- Domain modules communicate through documented interfaces, not direct access to another module’s internal implementation.
- Tenant identity is derived from a trusted authentication and routing context, never accepted solely from a client-supplied tenant identifier.
- Every protected operation performs authorization at the server.
- Long-running work is handled by durable background execution where appropriate.
- External providers are accessed through adapters rather than embedded throughout domain logic.
- Platform administration and institution administration are separate authorization domains.
- All important mutations are traceable through audit records and correlation identifiers.

## 6. Acceptance criteria

- A system-context diagram and module dependency map are maintained.
- Each major capability has a named owning module.
- Tenant context, authorization, event delivery, and audit responsibilities are explicit.
- No domain depends on another domain’s private database schema.

---

# SUPP-DOC-018 — Multi-Tenant Isolation and Tenant Lifecycle

## 1. Purpose

Specify how institutions are provisioned, isolated, configured, suspended, and retired.

## 2. Tenant model

A tenant represents an institution or independently governed organization. A tenant record includes:

- Immutable tenant identifier
- Display name and legal or institutional metadata
- Lifecycle status
- Approved domain names and identity settings
- Region and data-handling configuration, where supported
- Feature entitlements and usage limits
- Tenant-specific branding and configuration
- Creation, update, suspension, and retirement metadata

Tenant identifiers are stable, non-reusable identifiers. Tenant names and domains are mutable and must not be used as database ownership keys.

## 3. Isolation controls

- Every tenant-owned record includes a required `tenantId`.
- Tenant-scoped repository methods require tenant context.
- Tenant filters are applied server-side and cannot be removed by client input.
- Unique indexes include `tenantId` when uniqueness is tenant-scoped.
- Object-storage paths and access policies are tenant-aware.
- Cache keys, search filters, exports, reports, and background jobs preserve tenant context.
- Cross-tenant operations are restricted to explicitly authorized platform services.
- Tenant context is revalidated when processing queued work.

## 4. Tenant lifecycle

1. **Requested:** Provisioning request submitted.
2. **Provisioning:** Tenant record and required resources created.
3. **Active:** Tenant may use enabled services.
4. **Restricted:** Selected capabilities disabled due to policy, billing, or risk.
5. **Suspended:** Tenant access blocked, with defined administrative exceptions.
6. **Retiring:** Data export, retention, and deletion workflow underway.
7. **Retired:** Tenant is inactive; retained records follow legal and contractual policy.

Transitions require authorization, validation, audit records, and idempotent execution.

## 5. Provisioning workflow

- Validate tenant request and authorized requester.
- Allocate immutable tenant ID.
- Apply tenant defaults and entitlements.
- Create required indexes, storage configuration, and identity settings.
- Create initial tenant administrator through a secure invitation flow.
- Verify provisioning health.
- Emit a tenant-created event.
- Record completion or recoverable failure.

## 6. Cross-tenant access

Cross-tenant support, analytics, or incident access must be explicitly granted, purpose-limited, time-bounded where feasible, and audited. Support access must not silently impersonate institution users.

## 7. Acceptance criteria

- Automated tests prove that a tenant cannot read or mutate another tenant’s records.
- Tenant context is mandatory for tenant-owned application operations.
- Provisioning and suspension are repeatable and auditable.
- Tenant retirement follows documented retention and export rules.

---

# SUPP-DOC-019 — Domain-Driven Design and Module Boundaries

## 1. Purpose

Define bounded contexts and prevent uncontrolled coupling as the platform expands.

## 2. Core bounded contexts

| Context | Primary responsibility |
|---|---|
| Platform and Tenancy | Tenant lifecycle, entitlements, platform configuration |
| Identity and Access | Authentication, authorization, roles, permissions, sessions |
| Institutional Structure | Faculties, schools, departments, programs, campuses |
| Academic Calendar | Terms, periods, academic dates, scheduling rules |
| Course and Curriculum | Courses, sections, outcomes, curriculum mappings |
| Enrollment | Registration, rosters, eligibility, add/drop |
| Learning Delivery | Modules, lessons, activities, learning paths |
| Assessment | Tests, assignments, rubrics, attempts, grading |
| Gradebook | Grade calculations, grade publication, academic results |
| Learner Records | Progress, transcripts, completion records |
| Content and Media | Files, media metadata, content access policies |
| Communication | Announcements, messages, notifications |
| Scheduling | Timetables, events, room and resource reservations |
| Finance | Fees, invoices, payment records, refunds |
| Integration | Provider adapters, webhooks, external mappings |
| Analytics and Reporting | Aggregated metrics, reports, exports |
| AI Services | Model routing, governed AI capabilities, evaluation |
| Marketplace and Extensions | Extension catalog, installation, permissions |
| Device and Offline | Device registration, offline queue, synchronization |
| Audit and Compliance | Security events, audit records, retention controls |

## 3. Module contract

Each module must define:

- Purpose and ownership
- Domain entities and value objects
- Public application interfaces
- Events published and consumed
- Data ownership and repository boundary
- Authorization requirements
- Failure and retry behavior
- Observability requirements
- Tests and acceptance criteria

## 4. Dependency rules

- Shared libraries may contain stable primitives, not business workflows.
- Modules must not import another module’s private implementation.
- Circular module dependencies are prohibited.
- Cross-module workflows use application orchestration, explicit contracts, or events.
- Data ownership remains with the owning module.
- A module may expose read models or query interfaces for approved cross-domain use.

## 5. Evolution strategy

Begin with a **modular monolith** organized by domain. Extract a module into a separate service only when justified by scale, isolation, operational ownership, or deployment requirements. Service extraction must preserve contracts and tenant security.

## 6. Acceptance criteria

- A dependency graph is checked in and reviewed.
- Each module has an accountable owner.
- Cross-module calls are visible and documented.
- Automated checks detect forbidden imports and circular dependencies.

---

# SUPP-DOC-020 — Identity, Authentication, and Authorization Architecture

## 1. Purpose

Define secure identity and access across platform, institution, and learner contexts.

## 2. Identity principles

- Authentication establishes who the user is.
- Authorization determines what the authenticated principal may do.
- Tenant context determines the institutional boundary of the operation.
- User identity, tenant membership, and role assignment are separate concepts.
- Privileged platform access is distinct from institutional administration.

## 3. Authentication capabilities

- Password-based authentication where enabled
- Multi-factor authentication
- Federated identity using supported standards such as OpenID Connect or SAML
- Secure invitation and account recovery flows
- Session revocation and device/session visibility
- Service identities for integrations and workers
- Step-up authentication for sensitive actions

## 4. Authorization model

Use **RBAC plus ABAC**:

- **RBAC:** Roles group permissions.
- **ABAC:** Contextual conditions restrict permission based on tenant, resource ownership, status, relationship, or other policy attributes.

Authorization must be evaluated server-side at the operation and resource level. Hiding a UI control is not authorization.

## 5. Privileged access

- Require MFA for privileged accounts.
- Apply least privilege and separation of duties.
- Use explicit elevation for sensitive administrative operations.
- Record actor, target, purpose, and outcome for privileged actions.
- Support emergency access through a controlled, audited procedure.
- Prevent ordinary institution administrators from gaining platform-wide authority.

## 6. Session and token rules

- Use short-lived access credentials and secure renewal mechanisms.
- Protect browser sessions with secure cookie settings where cookie-based sessions are used.
- Do not store long-lived secrets in browser storage.
- Revoke sessions on account disablement, credential compromise, or relevant security events.
- Validate issuer, audience, expiry, signature, and intended use for tokens.
- Never accept a role or tenant claim solely because it was submitted by the client.

## 7. Acceptance criteria

- Authorization tests cover role, resource, tenant, and state conditions.
- Privileged actions require the configured assurance level.
- Session revocation is effective within the documented service objective.
- Access-denied outcomes are logged without leaking protected data.

---

# SUPP-DOC-021 — MongoDB Data Architecture and Persistence Standards

## 1. Purpose

Set consistent persistence rules for MongoDB while preserving tenant isolation and domain ownership.

## 2. Database principles

- Use MongoDB as the primary operational database.
- Use a production replica set and tested backup/restore procedures.
- Organize collections around domain ownership and access patterns.
- Keep tenant-owned records explicitly tenant-scoped.
- Use transactions for multi-document operations that require atomicity.
- Avoid using transactions as a substitute for sound domain boundaries.

## 3. Common record metadata

Tenant-owned records should include, as applicable:

- `_id`
- `tenantId`
- `createdAt`, `createdBy`
- `updatedAt`, `updatedBy`
- `version` or concurrency token
- `status`
- `schemaVersion`
- Deletion or retention metadata, where policy requires it

Do not duplicate sensitive identity data unnecessarily across collections.

## 4. Index policy

- Every index must support a defined query, uniqueness rule, or retention requirement.
- Tenant-scoped indexes should lead with or otherwise reliably constrain by `tenantId`.
- Uniqueness constraints must reflect the correct tenant boundary.
- Index changes require migration planning and production impact review.
- Monitor index size, selectivity, and query performance.

## 5. Transactions and consistency

Use transactions for critical multi-document invariants, such as enrollment plus capacity allocation, or payment state plus ledger-like records. Use idempotent workflows and compensating actions for external systems that cannot participate in a database transaction.

## 6. Schema evolution

- Use versioned, repeatable migrations.
- Prefer additive changes before destructive changes.
- Support compatibility during rolling deployments.
- Validate records at application boundaries.
- Document backfills, rollback constraints, and operational impact.

## 7. Acceptance criteria

- Collections have owners, schemas, indexes, and retention rules.
- Tenant isolation is tested at repository and API levels.
- Migration execution is observable and recoverable.
- Restore tests verify data integrity and application compatibility.

---

# SUPP-DOC-022 — API Architecture and Versioning

## 1. Purpose

Define consistent external and internal API behavior.

## 2. API standards

- REST APIs use OpenAPI as the contract source.
- JSON request and response bodies use consistent naming and validation.
- APIs have documented authentication, authorization, pagination, filtering, and error behavior.
- Breaking changes require a new API version or an explicitly approved migration path.
- Internal APIs follow the same security and validation standards as public APIs.

## 3. API request requirements

A request may include:

- Correlation or request ID
- Idempotency key for supported mutation operations
- API version
- Pagination cursor or page parameters
- Conditional headers for concurrency control

Tenant context is resolved by trusted server logic. A client-provided tenant identifier is only a selector and must be checked against the authenticated principal’s memberships and permissions.

## 4. Error model

Errors should provide a stable machine-readable code, safe human-readable message, request ID, and relevant field-level validation details. They must not expose stack traces, secrets, internal hostnames, or protected records.

## 5. API lifecycle

1. Define the use case and authorization rules.
2. Publish or update the OpenAPI contract.
3. Implement validation and domain behavior.
4. Add unit, integration, contract, and security tests.
5. Document compatibility and deprecation.
6. Release with monitoring and rollback guidance.

## 6. Acceptance criteria

- OpenAPI documents are generated and validated in CI.
- Public endpoints have documented authorization and error behavior.
- Breaking changes are detected or reviewed.
- Rate limits and abuse controls exist for sensitive or high-volume endpoints.

---

# SUPP-DOC-023 — Event-Driven Architecture and Transactional Outbox

## 1. Purpose

Define durable event publication and asynchronous processing.

## 2. Event envelope

Events should include:

- Event ID
- Event type and schema version
- Occurrence timestamp
- Tenant ID when tenant-scoped
- Actor or initiating service, where appropriate
- Aggregate or resource identifier
- Correlation and causation identifiers
- Payload subject to data-minimization rules

## 3. Transactional outbox

For a domain mutation that must produce an event:

1. Update domain records.
2. Write the outbox record in the same database transaction.
3. Commit the transaction.
4. Publish the outbox event asynchronously.
5. Mark delivery state and retain evidence according to policy.

This avoids the failure mode where data commits but the corresponding event is lost.

## 4. Consumer requirements

- Consumers are idempotent.
- Duplicate delivery is expected.
- Ordering is guaranteed only where explicitly designed.
- Retries use bounded backoff.
- Poison messages are quarantined for inspection.
- Replay operations are authorized and audited.
- Tenant context is validated before processing tenant-owned events.

## 5. Event governance

Events are contracts, not database change streams exposed as business APIs. Avoid sensitive payloads; prefer stable identifiers and retrieve authorized data when needed.

## 6. Acceptance criteria

- Event publication survives application restarts.
- Duplicate delivery does not duplicate business effects.
- Failed messages are observable and recoverable.
- Event schemas are versioned and compatibility-tested.

---

# SUPP-DOC-024 — Background Jobs and Workflow Orchestration

## 1. Purpose

Specify durable execution for work that should not depend on a single HTTP request.

## 2. Use cases

- Email and notification delivery
- File processing and malware scanning
- Report generation
- Data import and export
- Scheduled academic tasks
- Payment reconciliation
- Integration synchronization
- Event consumers and outbox publication
- AI processing and batch evaluation

## 3. Job contract

Each job defines:

- Job type and schema version
- Tenant and initiating actor, where applicable
- Input references, not unnecessary sensitive payloads
- Idempotency key
- Attempt count and retry policy
- Deadline or expiry
- Correlation identifier
- Result and failure classification

## 4. Reliability requirements

- Jobs are durable and observable.
- Workers can be restarted without losing accepted work.
- Retries are bounded and use backoff.
- Non-retryable failures are surfaced.
- Duplicate execution is safe.
- Jobs have timeouts, concurrency limits, and tenant-aware quotas.
- Long-running workflows expose status and cancellation where appropriate.

## 5. Acceptance criteria

- A worker restart does not silently discard accepted jobs.
- Failed jobs can be inspected and safely retried.
- Job execution preserves authorization and tenant boundaries.
- Queue depth, age, failure rate, and processing latency are monitored.

---

# SUPP-DOC-025 — Integration Platform and Provider Adapters

## 1. Purpose

Provide controlled integration with external systems without coupling core domains to vendor-specific behavior.

## 2. Integration categories

- Identity and federation
- Email, SMS, and push messaging
- Video conferencing and streaming
- Payment providers
- Storage and content delivery
- Learning tools and content standards
- Analytics and reporting
- Hosting and infrastructure providers
- Institutional information systems

## 3. Adapter pattern

Each provider adapter implements a defined internal contract. Domain modules depend on the contract, not on vendor SDKs or vendor-specific response formats.

## 4. Integration lifecycle

1. Register provider and supported capabilities.
2. Configure credentials through a secret-management process.
3. Validate connectivity and permissions.
4. Enable the integration for an approved tenant or platform scope.
5. Monitor health, quotas, errors, and provider changes.
6. Rotate credentials and revoke access when required.
7. Disable or remove the integration through a controlled workflow.

## 5. Webhooks

- Verify signatures and timestamps.
- Reject invalid or replayed requests.
- Persist accepted webhook events before processing.
- Apply idempotency and retry handling.
- Do not trust webhook tenant identifiers without server-side mapping and validation.

## 6. Acceptance criteria

- Provider-specific code is isolated behind adapters.
- Credentials are never committed to source control or exposed to clients.
- Webhook handling is durable, authenticated, and idempotent.
- Provider outages degrade gracefully and are observable.

---

# SUPP-DOC-026 — Payment Orchestration and Financial Records

## 1. Purpose

Define payment workflows without allowing payment-provider behavior to corrupt academic or financial records.

## 2. Scope

- Fee schedules and charges
- Invoices and payment intents
- Payment attempts and provider references
- Refunds and reversals
- Reconciliation
- Receipts and financial reporting
- Payment-provider configuration

## 3. Design rules

- Store provider references and necessary transaction metadata; do not store raw card data.
- Treat provider callbacks as untrusted until verified.
- Keep invoice state, payment state, and enrollment or service entitlement state distinct.
- Use idempotency keys for payment creation and provider operations where supported.
- Reconcile provider records against ULMS records.
- Apply role separation for payment configuration, refunds, and financial reporting.

## 4. Payment workflow

1. Create or identify the charge.
2. Create a payment intent through the provider adapter.
3. Record the provider reference and pending state.
4. Receive and verify provider confirmation.
5. Update payment state idempotently.
6. Emit a payment-state event.
7. Reconcile asynchronously.
8. Record refunds or reversals as separate auditable operations.

## 5. Acceptance criteria

- Duplicate callbacks do not duplicate payment effects.
- Payment state can be reconciled against provider records.
- Refunds and adjustments are authorized and auditable.
- No cardholder data is stored beyond the approved compliance scope.

---

# SUPP-DOC-027 — Content, File, and Media Architecture

## 1. Purpose

Define safe, scalable storage and delivery for learning content and user-submitted files.

## 2. Storage model

- Store file metadata and access policy in MongoDB.
- Store binary content in object storage.
- Use opaque object keys rather than user-controlled paths.
- Track tenant ownership, uploader, content type, size, checksum, scan state, and lifecycle state.
- Separate original uploads from derived or transcoded assets.

## 3. Upload workflow

1. Authorize upload intent.
2. Enforce size, type, quota, and tenant policy.
3. Issue a short-lived upload capability where supported.
4. Receive content into a quarantine state.
5. Scan and validate content.
6. Generate safe derivatives where required.
7. Mark content available only after successful validation.
8. Record access and lifecycle events.

## 4. Access control

- Use short-lived, scoped download links or an authorized content proxy.
- Re-check tenant and resource permissions before issuing access.
- Prevent public access by default.
- Apply retention and deletion policy to originals and derivatives.
- Avoid exposing internal storage locations.

## 5. Acceptance criteria

- Unscanned or rejected files cannot be served.
- Cross-tenant file access is blocked.
- Upload and download operations enforce quotas and authorization.
- File lifecycle, retention, and deletion are testable.

---

# SUPP-DOC-028 — Search, Indexing, and Discovery

## 1. Purpose

Provide relevant discovery across courses, content, users, and institutional resources without bypassing access controls.

## 2. Search principles

- Search indexes are derived data, not the source of truth.
- Every indexed item retains tenant and authorization metadata.
- Queries enforce tenant scope and access policy.
- Sensitive fields are excluded unless explicitly approved.
- Search results are revalidated before protected actions.

## 3. Index lifecycle

- Publish or consume domain events to update indexes.
- Make indexing idempotent.
- Support reindexing from authoritative data.
- Track index lag, failures, and schema version.
- Remove or update indexed records when source data is deleted or access changes.

## 4. Acceptance criteria

- Search cannot reveal another tenant’s records.
- Permission changes propagate within a defined objective.
- Indexes can be rebuilt from source data.
- Search failure does not corrupt authoritative records.

---

# SUPP-DOC-029 — Analytics, Reporting, and Data Export

## 1. Purpose

Define governed reporting for academic, operational, and platform insights.

## 2. Reporting domains

- Learning participation and progress
- Course and assessment outcomes
- Enrollment and completion
- Institutional operations
- Platform reliability and usage
- Finance, where authorized
- Compliance and audit reporting

## 3. Data principles

- Distinguish operational records from analytical aggregates.
- Use approved projections or analytical stores for expensive reporting.
- Apply tenant filters and row-level access controls.
- Minimize personal data and use aggregation where possible.
- Document metric definitions, refresh frequency, and known limitations.

## 4. Export controls

- Require authorization and purpose-appropriate access.
- Apply field-level restrictions and masking.
- Generate large exports asynchronously.
- Protect export files with scoped, expiring access.
- Audit creation, download, and expiration.
- Apply retention and deletion policy.

## 5. Acceptance criteria

- Report definitions are versioned and documented.
- Exports enforce tenant and field-level access rules.
- Large reports do not destabilize transactional workloads.
- Export access is auditable and time-limited.

---

# SUPP-DOC-030 — Offline-First PWA and Synchronization

## 1. Purpose

Enable supported learning activities during intermittent connectivity while preserving server authority and data integrity.

## 2. Offline capabilities

Capabilities must be explicitly classified as:

- **Available offline:** Safe to read or perform without a network.
- **Queued offline:** Recorded locally and synchronized later.
- **Online required:** Requires server validation or real-time state.

The interface must communicate which mode is active and whether a change is local, queued, synchronized, or rejected.

## 3. Client architecture

- React PWA with a service worker
- IndexedDB for approved local data and queued mutations
- Versioned local records and synchronization envelopes
- Background synchronization where supported
- Conflict detection and user-visible recovery
- Secure local logout and cache-clearing behavior

## 4. Synchronization rules

- The server remains authoritative for protected academic and financial state.
- Each queued mutation has a stable idempotency key.
- Sync requests include the expected resource version where concurrency matters.
- Conflicts are resolved by domain-specific rules, not a universal last-write-wins rule.
- Rejected changes are retained for user review only as policy permits.
- Sensitive local data is minimized and expires according to policy.

## 5. Acceptance criteria

- Offline changes survive application restart.
- Duplicate sync does not duplicate business effects.
- Conflict and rejection states are visible and recoverable.
- Logout and account changes do not expose cached data to another user.

---

# SUPP-DOC-031 — Device SDK and Local Device Bridge

## 1. Purpose

Support approved local hardware and device workflows while keeping device access controlled and auditable.

## 2. Components

- **ULMS Device SDK:** Stable application-facing APIs for supported device capabilities.
- **Local Device Bridge:** A local service or approved runtime component that communicates with devices.
- **Device Registry:** Tracks authorized device identity, capabilities, status, and ownership.
- **Policy Layer:** Determines which users, tenants, applications, and devices may interact.

## 3. Device security

- Require device registration and authenticated pairing.
- Use scoped device permissions.
- Do not expose arbitrary local filesystem, network, or operating-system access.
- Require explicit user consent for sensitive device operations.
- Record device identity, requesting principal, operation, and outcome.
- Support revocation, firmware or bridge version policy, and security updates.

## 4. Reliability

- Detect disconnected, unavailable, or unsupported devices.
- Use bounded retries and timeouts.
- Avoid silently repeating non-idempotent hardware actions.
- Provide diagnostic status without exposing secrets.

## 5. Acceptance criteria

- Device capabilities are explicitly declared and permissioned.
- Revoked devices cannot continue privileged operations.
- Device failures do not compromise core LMS data.
- Supported hardware and operating environments are documented.

---

# SUPP-DOC-032 — AI Gateway and Governed AI Services

## 1. Purpose

Provide controlled AI capabilities through a centralized gateway with policy, privacy, cost, and quality controls.

## 2. Gateway responsibilities

- Model and provider routing
- Authentication and tenant entitlements
- Prompt and input policy checks
- Data minimization and redaction
- Usage limits and cost tracking
- Output validation and safety controls
- Evaluation, monitoring, and audit metadata
- Provider failover where approved

## 3. AI use cases

Examples include tutoring support, content drafting, question generation, rubric assistance, search assistance, and administrative summarization. High-impact academic decisions must remain under authorized human oversight.

## 4. Data rules

- Do not send sensitive data to a model provider without an approved basis and configuration.
- Define retention and training-use terms for each provider.
- Keep provider credentials server-side.
- Treat model output as untrusted content.
- Prevent prompt injection from overriding system policy or tool permissions.
- Apply tenant isolation to retrieval, memory, and tool access.

## 5. Agent governance

Agents must have:

- A defined purpose and owner
- Explicit allowed tools and scopes
- Bounded execution time and cost
- Human approval for consequential actions
- Auditable tool calls and outcomes
- Safe failure and cancellation behavior

## 6. Acceptance criteria

- AI calls pass through the gateway or an approved equivalent control plane.
- Tenant-specific limits and policies are enforced.
- Sensitive data handling is documented per provider.
- AI output cannot independently publish grades or take consequential actions without authorized review.

---

# SUPP-DOC-033 — Marketplace, Extensions, and Developer Platform

## 1. Purpose

Enable third-party and institution-specific extensions without weakening platform security or stability.

## 2. Extension model

An extension includes:

- Publisher identity and ownership
- Version and compatibility declaration
- Requested permissions and scopes
- Configuration schema
- API and event contracts used
- Data access and retention declaration
- Support and security contact
- Installation and removal procedures

## 3. Extension controls

- Require review and approval appropriate to extension risk.
- Grant least-privilege scopes.
- Separate extension identity from user identity.
- Validate signed or otherwise trusted extension packages where applicable.
- Apply rate limits and resource quotas.
- Isolate execution when extensions run code.
- Maintain version compatibility and revocation controls.

## 4. Developer platform

Provide versioned APIs, SDKs, sandbox environments, examples, test credentials, webhook tooling, and clear deprecation policies. Production credentials must be separate from sandbox credentials.

## 5. Acceptance criteria

- Extensions cannot access data beyond granted scopes.
- Installation and removal are auditable.
- Revoked extensions lose access promptly.
- Extension compatibility and permissions are visible before installation.

---

# SUPP-DOC-034 — Cloud and Hosting Operations Architecture

## 1. Purpose

Define deployment and operations for the ULMS application, workers, data services, and platform control plane.

## 2. Workload separation

- Frontend static assets and PWA delivery
- API application runtime
- Background workers and scheduled jobs
- Database and data services
- Object storage and content delivery
- Observability and security services
- MAC and MAD platform administration interfaces

Vercel may serve suitable frontend workloads. Persistent APIs, workers, and other long-running workloads require hosting that supports their runtime and operational needs. MongoDB hosting must support the required replica-set and backup characteristics.

## 3. Environment strategy

Maintain separate development, test, staging, and production environments. Production credentials and data must not be copied into lower environments without approved controls and sanitization.

## 4. Deployment requirements

- Build artifacts are immutable and traceable to a source revision.
- CI validates tests, types, linting, dependency policy, and security checks.
- Deployments use controlled promotion and rollback.
- Database migrations are compatible with the deployment sequence.
- Secrets are injected through approved secret management.
- Health checks and post-deployment verification are required.

## 5. Resilience

- Define service objectives and recovery objectives.
- Monitor availability, latency, error rates, saturation, and queue health.
- Maintain tested backups and disaster-recovery procedures.
- Document dependencies, failure modes, and recovery ownership.
- Avoid single points of failure in critical production workflows.

## 6. Acceptance criteria

- Production deployment is repeatable from version-controlled configuration.
- Rollback and restore procedures are tested.
- Runtime, worker, database, and storage health are observable.
- Access to production infrastructure is least-privilege and audited.

---

# SUPP-DOC-035 — Observability, Audit, and Operational Control

## 1. Purpose

Make the system diagnosable, accountable, and operable without exposing sensitive information.

## 2. Observability signals

- **Logs:** Structured events with severity, service, environment, tenant context where appropriate, and correlation ID.
- **Metrics:** Request rates, latency, error rates, resource utilization, queue depth, job age, and business indicators.
- **Traces:** Cross-service request and workflow relationships.
- **Audit records:** Security- and compliance-relevant actions with actor, target, action, time, and outcome.

## 3. MAC and MAD responsibilities

- **MAC — Master Admin Console:** Privileged platform administration, tenant lifecycle controls, platform configuration, access governance, and approved operational actions.
- **MAD — Master Admin Dashboard:** Platform operational visibility, service health, usage indicators, incidents, queue health, and monitoring views.

MAC and MAD are platform-level interfaces. Institution-level administration remains separate and tenant-scoped.

## 4. Audit requirements

Audit records must be protected against unauthorized alteration and access. They should include the initiating principal, action, target, timestamp, outcome, and correlation identifier. Sensitive values, credentials, and unnecessary personal data must not be logged.

## 5. Incident operations

- Define severity levels and escalation ownership.
- Maintain runbooks for critical dependencies and common failure modes.
- Record incident timeline, impact, mitigation, and follow-up actions.
- Support controlled maintenance and emergency access.
- Review incidents for corrective engineering and policy actions.

## 6. Acceptance criteria

- Critical user and platform workflows have logs, metrics, and trace coverage.
- MAC actions are permissioned and audited.
- MAD exposes operational indicators without granting implicit administrative authority.
- Alert thresholds, runbooks, and escalation paths are documented.
- Audit retention and access rules are approved and enforced.

---

## Architecture sign-off checklist

- [ ] Tenant isolation and cross-tenant access controls are tested.
- [ ] Domain ownership and dependency rules are documented.
- [ ] Authentication, authorization, and privileged access are implemented.
- [ ] Data schemas, indexes, migrations, and retention policies are governed.
- [ ] APIs and events have versioned contracts.
- [ ] Background jobs and integrations are durable and idempotent.
- [ ] Offline and device capabilities enforce server-side policy.
- [ ] AI and extensions operate under explicit scopes and governance.
- [ ] Deployment, backup, recovery, and observability are operationally tested.
- [ ] MAC and MAD remain distinct, auditable platform-level interfaces.
..................................................................

# ULMS — User Experience and Interface Specification Pack
## DOC-036–DOC-048

**Status:** Baseline UX and interface specification  
**Applies to:** React, TypeScript, Vite, Tailwind CSS, responsive web and PWA interfaces  
**Design goal:** A clean, clear, professional, accessible, and extensible university platform with modular, multi-card, multi-tab workspaces.

---

# SUPP-DOC-036 — UX Principles and Experience Architecture

## 1. Purpose

Define experience principles that keep the ULMS usable across learner, academic, institutional, and platform-administration workflows.

## 2. Experience principles

1. **Task-first:** Prioritize the user’s next action over decorative information.
2. **Role-aware:** Present relevant tools based on verified permissions and user context.
3. **Consistent:** Reuse navigation, terminology, components, and interaction patterns.
4. **Progressive:** Show essential information first; reveal advanced controls when needed.
5. **Accessible:** Support keyboard, assistive technology, readable contrast, and reduced motion.
6. **Responsive:** Adapt layouts to mobile, tablet, desktop, and wide screens.
7. **Recoverable:** Preserve work where possible and provide clear recovery from errors.
8. **Transparent:** Explain system status, permissions, synchronization, and consequential actions.
9. **Tenant-safe:** Never expose another institution’s data through navigation, search, or UI state.
10. **Extensible:** Allow new modules to integrate without redesigning the entire interface.

## 3. Experience architecture

The interface is organized into:

- **Application shell:** Global navigation, tenant context, identity menu, notifications, and workspace frame.
- **Role workspace:** A role-appropriate home and navigation structure.
- **Module workspace:** A domain-specific work area.
- **Page composition:** Cards, tables, forms, tabs, panels, and task flows.
- **Reusable component system:** Standardized controls, layout primitives, feedback, and accessibility behavior.

## 4. User-context display

Where relevant, display the active institution, academic period, and current role. If a user belongs to multiple institutions, switching context must be explicit and must refresh tenant-scoped data.

## 5. Acceptance criteria

- Users can identify their current workspace and institution.
- Core workflows have consistent navigation and feedback.
- New modules can reuse the shell and design system.
- Interface visibility never substitutes for server-side authorization.

---

# SUPP-DOC-037 — Information Architecture and Navigation

## 1. Purpose

Define how users discover and move between ULMS capabilities.

## 2. Navigation levels

1. **Global shell:** Institution or platform context, primary navigation, help, notifications, and profile.
2. **Module navigation:** The selected domain’s major areas.
3. **Page navigation:** Tabs, sections, or subviews within a module.
4. **Local actions:** Contextual actions for a record or task.

## 3. Navigation rules

- Keep primary navigation stable within a role workspace.
- Use labels that describe user tasks rather than internal implementation terms.
- Show only destinations the user is authorized to access.
- Preserve useful navigation state when returning from a detail page.
- Provide breadcrumbs for deep or hierarchical workflows.
- Avoid relying on hover-only menus.
- Support keyboard navigation and predictable focus movement.
- Use a clear active state for the current destination.

## 4. Navigation state

Navigation state may include:

- Active institution and role
- Current module and page
- Selected tab
- Filter and sort state
- Relevant return destination

Do not place sensitive data or authorization decisions in client-side navigation state.

## 5. Search and quick access

Provide global search only for authorized resource types. Search results must be tenant-scoped and permission-filtered. Recent items and favorites must not bypass access checks.

## 6. Acceptance criteria

- A user can identify where they are and how to return.
- Navigation remains usable on narrow screens and with a keyboard.
- Unauthorized destinations are not exposed as usable links.
- Deep links verify access and handle expired or invalid context safely.

---

# SUPP-DOC-038 — Application Shell and Workspace Layout

## 1. Purpose

Specify the shared frame used by learner, staff, institution, and platform interfaces.

## 2. Shell regions

- **Header:** Product identity, active context, global actions, notifications, and user menu.
- **Primary navigation:** Main role-appropriate destinations.
- **Workspace header:** Page title, description, and relevant actions.
- **Main content:** Page content and modular cards or panels.
- **Optional secondary panel:** Contextual help, filters, details, or task information.
- **Footer or utility area:** Version, support, legal links, or system status where appropriate.

## 3. Layout behavior

- The shell must not obscure content at supported viewport sizes.
- Navigation may collapse into a drawer or compact rail on small screens.
- Main content must have a readable maximum width where appropriate.
- Dense administrative workflows may use wider layouts than learner-facing content.
- Sticky regions must not prevent keyboard focus or content access.
- Scroll ownership must be predictable; avoid nested scrolling unless necessary.

## 4. Context changes

Changing institution, role, or academic period must visibly update the context. The application must invalidate or reload data that belongs to the previous context.

## 5. Acceptance criteria

- Shared shell behavior is consistent across modules.
- The layout supports narrow and wide screens.
- Context changes cannot leave stale tenant data visible.
- Shell controls have accessible names and keyboard support.

---

# SUPP-DOC-039 — Design Tokens, Typography, Color, and Spacing

## 1. Purpose

Create a maintainable visual language across the ULMS interface.

## 2. Token categories

- Color roles: background, surface, text, muted text, border, primary, secondary, success, warning, danger, and information
- Typography: font family, size scale, weight, line height, and letter spacing
- Spacing: consistent scale for gaps, padding, and section rhythm
- Shape: border radius, border width, and elevation
- Motion: duration, easing, and reduced-motion behavior
- Layering: documented z-index levels for menus, dialogs, overlays, and notifications

## 3. Token requirements

- Use semantic tokens rather than hard-coded colors in components.
- Provide light and dark themes if both are supported by the product.
- Ensure text and interactive controls meet applicable contrast requirements.
- Do not use color alone to convey status.
- Define tokens centrally and document their intended use.
- Avoid excessive visual effects that reduce clarity or performance.

## 4. Typography

- Use a clear hierarchy for page title, section title, body, labels, metadata, and helper text.
- Keep body text readable across screen sizes.
- Do not use typography alone to communicate required fields or errors.
- Use tabular numerals where aligned numeric data improves readability.

## 5. Acceptance criteria

- Design tokens are versioned and centrally maintained.
- Components use semantic tokens.
- Contrast and responsive typography are tested.
- Theme changes do not break component states or status communication.

---

# SUPP-DOC-040 — Component Library and Design-System Governance

## 1. Purpose

Define the shared component library and rules for adding or changing components.

## 2. Component categories

- Layout: containers, grids, stacks, split panes
- Navigation: menus, tabs, breadcrumbs, pagination
- Data display: cards, tables, badges, lists, charts
- Inputs: text fields, selectors, date controls, uploads
- Feedback: alerts, toasts, progress indicators, empty states
- Overlays: dialogs, drawers, popovers, tooltips
- Specialized: grade displays, course selectors, academic-period controls

## 3. Component contract

Each component must document:

- Purpose and intended use
- Props and supported states
- Keyboard and screen-reader behavior
- Responsive behavior
- Loading, empty, error, and disabled states
- Validation rules, where applicable
- Test coverage and examples

## 4. Governance

- Prefer extending an existing component over creating a near-duplicate.
- Breaking changes require migration guidance.
- Domain-specific components may compose shared components but must not fork their core behavior without justification.
- Keep visual styling separate from domain business logic.
- Maintain a component catalogue and usage examples.

## 5. Acceptance criteria

- Components have documented contracts and examples.
- Shared controls behave consistently across modules.
- Component changes are reviewed for accessibility and responsive behavior.
- Duplicate components are identified and consolidated.

---

# SUPP-DOC-041 — Modular Cards and Dashboard Composition

## 1. Purpose

Specify reusable card-based composition for dashboards and workspaces.

## 2. Card structure

A card may include:

- Title and optional description
- Context or status indicator
- Main content
- Optional actions
- Optional footer or supporting metadata

Cards must not become arbitrary containers for unrelated controls. A card should represent a coherent information group or task.

## 3. Card types

- **Summary card:** Key metric or status
- **Task card:** Actionable item or workflow
- **Content card:** Learning resource or announcement
- **Data card:** Table, chart, or structured information
- **Progress card:** Completion or activity status
- **Configuration card:** Related settings

## 4. Composition rules

- Use a consistent spacing and alignment system.
- Prioritize content by importance, not by visual novelty.
- Avoid excessive card nesting.
- Provide loading, empty, error, and permission-denied states.
- Allow responsive reflow without changing semantic reading order.
- Do not expose sensitive details in dashboard previews beyond the user’s permissions.

## 5. Acceptance criteria

- Cards have consistent structure and interaction behavior.
- Dashboard layouts remain readable at supported widths.
- Card actions are keyboard accessible.
- Card content respects authorization and data minimization.

---

# SUPP-DOC-042 — Multi-Tabbed Workspaces and State Management

## 1. Purpose

Define tab behavior for multi-view workflows without confusing tabs with navigation.

## 2. Tab types

- **Page tabs:** Switch between related views within a page.
- **Record tabs:** Switch between sections of a selected record.
- **Workspace tabs:** Keep multiple work items open when the workflow requires it.

Use tabs only for closely related views. Use navigation for distinct destinations.

## 3. Interaction rules

- The active tab must be visually and programmatically identified.
- Tabs must support keyboard navigation and appropriate ARIA semantics.
- Tab labels should be concise and meaningful.
- Unsaved changes must be preserved, confirmed, or explicitly discarded before leaving.
- Tabs must not create duplicate authoritative copies of the same record.
- Workspace tab state may persist for convenience but must not persist authorization decisions.

## 4. State lifecycle

- Local tab state is appropriate for temporary view selection.
- URL state may be used for shareable or reloadable page tabs.
- Server state remains authoritative for business data.
- Tenant or role changes invalidate tabs that are no longer authorized.
- Closed tabs must release subscriptions and other resources.

## 5. Acceptance criteria

- Tab selection is accessible and predictable.
- Unsaved work is protected by a defined policy.
- Deep links restore only valid, authorized tab state.
- Tab count and resource usage are bounded where workspaces can grow.

---

# SUPP-DOC-043 — Forms, Validation, and Data Entry

## 1. Purpose

Standardize data entry across institutional, academic, and platform workflows.

## 2. Form behavior

- Group fields by task and meaning.
- Label every field persistently.
- Explain required fields and constraints.
- Validate on the server regardless of client validation.
- Show field-level errors and a concise form-level summary where useful.
- Preserve valid user input after recoverable errors.
- Prevent accidental duplicate submission.

## 3. Validation model

- **Client validation:** Immediate usability feedback.
- **Server validation:** Authoritative enforcement.
- **Domain validation:** Business invariants, permissions, and state transitions.

The server must not trust client-computed totals, roles, tenant IDs, grades, payment states, or other authoritative values.

## 4. High-impact forms

For actions such as suspension, deletion, publishing grades, issuing refunds, or changing privileged access:

- Explain the consequence.
- Require appropriate permission and assurance.
- Request confirmation proportional to risk.
- Record the operation in the audit trail.
- Provide a clear result and recovery path where possible.

## 5. Acceptance criteria

- Forms are keyboard and screen-reader accessible.
- Errors identify the affected field and corrective action.
- Server validation covers all material constraints.
- High-impact actions have confirmation and audit behavior.

---

# SUPP-DOC-044 — Tables, Lists, Filtering, and Bulk Actions

## 1. Purpose

Define reliable data-dense interfaces for academic and administrative workflows.

## 2. Table requirements

- Use clear column labels and appropriate alignment.
- Support sorting only where the sort order is meaningful.
- Provide pagination or virtualization for large datasets.
- Preserve filters and sorting when navigating within the same workflow.
- Show loading, empty, error, and no-results states.
- Provide a mobile-friendly alternative when a wide table cannot be made usable.

## 3. Filtering

- Make active filters visible.
- Provide a clear way to remove filters.
- Distinguish applied filters from unsaved filter selections.
- Ensure server-side filtering enforces tenant and authorization constraints.
- Avoid presenting filtered totals as complete totals unless they are complete.

## 4. Bulk actions

- Require explicit selection.
- Show the number and scope of selected records.
- Revalidate permissions and record state on the server.
- Report per-record success or failure where partial completion is possible.
- Use asynchronous jobs for large operations.
- Audit sensitive bulk actions.

## 5. Acceptance criteria

- Large result sets remain performant.
- Filters and selections do not leak across tenants or users.
- Bulk actions are authorized, observable, and recoverable.
- Tables remain usable with keyboard and assistive technology.

---

# SUPP-DOC-045 — Notifications, Alerts, and System Feedback

## 1. Purpose

Provide clear, actionable feedback without overwhelming users.

## 2. Feedback types

- **Inline validation:** Correctable input issue
- **Toast:** Brief result or low-risk confirmation
- **Alert:** Important page-level information
- **Dialog:** Decision requiring focused attention
- **Notification center:** Persistent user-relevant updates
- **System status:** Connectivity, synchronization, maintenance, or service health

## 3. Feedback rules

- State what happened and what the user can do next.
- Use severity consistently.
- Do not rely on color or sound alone.
- Avoid exposing internal stack traces or sensitive information.
- Do not use transient notifications for critical information that must remain available.
- Prevent repeated alerts from creating noise.

## 4. Notification preferences

Where supported, users may manage categories and delivery channels. Security, legal, and critical service notifications may be mandatory according to policy.

## 5. Acceptance criteria

- Feedback is accessible and understandable.
- Critical notifications persist until acknowledged or resolved as defined.
- Notification preferences do not disable mandatory security messages.
- Failures provide a safe next step without leaking internal details.

---

# SUPP-DOC-046 — Responsive Design and Device Adaptation

## 1. Purpose

Ensure ULMS remains usable across desktop, tablet, and mobile devices.

## 2. Responsive rules

- Use content-driven breakpoints rather than device-name assumptions.
- Reflow cards and forms into a readable single-column layout when necessary.
- Collapse navigation without removing access to destinations.
- Preserve semantic reading and focus order when layouts change.
- Avoid horizontal scrolling except for content that genuinely requires it.
- Keep critical controls reachable without relying on hover.

## 3. Device-specific considerations

- **Mobile:** Prioritize essential tasks, touch target size, and compact navigation.
- **Tablet:** Support mixed reading and data-entry workflows.
- **Desktop:** Support dense administration, multi-panel layouts, and keyboard efficiency.
- **Wide screens:** Limit line length and avoid stretching content without purpose.

## 4. Acceptance criteria

- Core workflows are tested at representative narrow and wide viewport sizes.
- No essential action depends on hover.
- Responsive changes preserve content order and accessibility.
- Layouts do not require unsupported browser capabilities without a fallback.

---

# SUPP-DOC-047 — Accessibility and Inclusive Interaction

## 1. Purpose

Establish accessibility as a release requirement rather than a later enhancement.

## 2. Baseline

Target **WCAG 2.2 AA** for supported user-facing experiences, subject to applicable legal and institutional requirements.

## 3. Requirements

- Semantic HTML and meaningful headings
- Keyboard access to all interactive functionality
- Visible and unobscured focus
- Accessible names and descriptions
- Correct labels, instructions, and error associations
- Sufficient contrast and non-color status indicators
- Screen-reader announcements for relevant dynamic updates
- Accessible dialogs, menus, tabs, and data tables
- Reduced-motion support
- Captions, transcripts, or equivalent alternatives for supported media
- Accessible authentication and session recovery

## 4. Testing

Combine automated checks with manual keyboard testing and assistive-technology testing. Automated tools alone do not establish conformance.

## 5. Acceptance criteria

- Critical workflows pass documented accessibility checks.
- Known accessibility defects have severity and remediation owners.
- New shared components include accessibility tests.
- Accessibility regressions are release-blocking at the agreed severity threshold.

---

# SUPP-DOC-048 — UX Content, Localization, and Terminology

## 1. Purpose

Make interface language clear, consistent, and adaptable to institutional and regional needs.

## 2. Content principles

- Use concise, plain language.
- Prefer task-oriented labels and verbs.
- Explain uncommon academic or technical terms.
- Avoid ambiguous labels such as “Process” or “Manage” when a more specific action is available.
- Keep error messages respectful and actionable.
- Use consistent names for roles, academic objects, and system states.

## 3. Localization

- Externalize user-facing strings from application logic.
- Support locale-aware dates, times, numbers, and currency.
- Store timestamps consistently and display them in the user’s selected time zone.
- Avoid embedding locale-specific assumptions in domain logic.
- Allow institution-level terminology configuration only where it does not break shared semantics or reporting.
- Support text expansion and right-to-left layouts if those locales are added.

## 4. Academic terminology

The platform should distinguish concepts such as course, course section, program, term, academic year, assignment, assessment, grade, and completion. Institutions may configure display terminology, but the underlying domain meaning must remain stable.

## 5. Acceptance criteria

- User-facing strings are externalized and reviewed.
- Dates, times, numbers, and currencies use the selected locale.
- Terminology is documented and consistently applied.
- Localization does not alter authorization, grading, or other domain rules.

---

## UX and interface release checklist

- [ ] Navigation reflects role and tenant context.
- [ ] Shared shell and components are consistent.
- [ ] Cards and tabs have defined behavior and accessible states.
- [ ] Forms and bulk actions validate and authorize on the server.
- [ ] Tables and dashboards handle large and restricted datasets safely.
- [ ] Notifications communicate meaningful status without exposing secrets.
- [ ] Responsive behavior supports target viewports.
- [ ] Accessibility testing is part of release approval.
- [ ] Terminology, localization, and academic concepts are consistent.
....................................................................

# ULMS — Engineering and Delivery Specification Pack
## DOC-049–DOC-060

**Status:** Baseline engineering specification  
**Applies to:** React, TypeScript, Vite, Tailwind CSS, NestJS, Fastify, MongoDB, GitHub, GitHub Actions, and deployment environments  
**Purpose:** Make the ULMS codebase maintainable, testable, secure, and releasable as a multi-team platform.

---

# SUPP-DOC-049 — Engineering Principles and Quality Standards

## 1. Purpose

Define engineering practices that preserve correctness and extensibility as the ULMS grows.

## 2. Required principles

- **Correctness before convenience:** Enforce domain invariants on the server.
- **Explicit contracts:** Public module, API, event, and integration contracts must be documented.
- **Secure by default:** Deny access unless explicitly authorized.
- **Tenant-aware by design:** Tenant context is required wherever tenant-owned data is accessed.
- **Small, reviewable changes:** Prefer focused changes over broad, unreviewable modifications.
- **Automated verification:** Type checks, tests, linting, and security checks run in CI.
- **Observable behavior:** Important operations emit structured logs, metrics, and traces.
- **Recoverable operation:** Migrations, jobs, and deployments must have documented recovery procedures.

## 3. Definition of done

A change is complete only when:

1. Requirements and acceptance criteria are satisfied.
2. Relevant tests pass.
3. Authorization and tenant isolation are verified.
4. API, event, or schema contracts are updated.
5. User-facing changes meet accessibility and responsive requirements.
6. Observability and failure handling are adequate.
7. Documentation and release notes are updated where needed.
8. Code review and required approvals are complete.

## 4. Quality gates

A change must not be released when it introduces an unresolved critical security issue, known cross-tenant data exposure, data corruption risk, or unapproved breaking contract.

## 5. Acceptance criteria

- Definition of done is applied consistently.
- Quality gates are enforced automatically where feasible.
- Exceptions require a documented owner, rationale, and expiry or review date.

---

# SUPP-DOC-050 — Repository and Monorepo Organization

## 1. Purpose

Define repository organization for shared tooling and independently maintainable platform modules.

## 2. Recommended repository layout

```text
ulms/
├── apps/
│   ├── web/
│   ├── api/
│   ├── workers/
│   └── device-bridge/
├── packages/
│   ├── ui/
│   ├── design-tokens/
│   ├── api-client/
│   ├── contracts/
│   ├── config/
│   └── test-utils/
├── domains/
│   ├── identity/
│   ├── tenancy/
│   ├── academic/
│   ├── learning/
│   ├── assessment/
│   ├── finance/
│   └── ...
├── infrastructure/
├── docs/
├── scripts/
├── .github/
├── package.json
├── pnpm-workspace.yaml
└── README.md
```

This is a logical proposal, not a mandate to place every domain in a separate deployable service. A modular monolith may package multiple domains into one API application.

## 3. Repository rules

- Keep deployable applications separate from shared libraries.
- Keep domain logic separate from UI and infrastructure code.
- Do not place secrets, production data, or credentials in the repository.
- Assign ownership for critical modules and shared packages.
- Require review for changes to security-sensitive or foundational packages.
- Keep generated files clearly identified and reproducible.

## 4. Tooling

Use a consistent package manager and lockfile. Pin supported runtime and tool versions. Centralize shared lint, formatting, TypeScript, and test configuration while allowing justified application-specific overrides.

## 5. Acceptance criteria

- Repository ownership and module boundaries are documented.
- A clean checkout can install, build, and test the project.
- Shared package dependencies do not create circular imports.
- Generated artifacts can be reproduced from source.

---

# SUPP-DOC-051 — TypeScript, Coding, and Error-Handling Standards

## 1. Purpose

Standardize implementation practices across frontend, backend, workers, and shared packages.

## 2. TypeScript rules

- Enable strict type checking.
- Avoid `any`; use `unknown` and narrow safely when input is not trusted.
- Validate external data at runtime.
- Treat TypeScript types as compile-time guarantees, not runtime validation.
- Prefer explicit domain types over loosely structured objects.
- Avoid unsafe type assertions except where justified and documented.

## 3. Naming and organization

- Use consistent naming conventions for files, classes, functions, types, and constants.
- Name functions by their action and purpose.
- Keep modules cohesive and avoid oversized service classes.
- Prefer composition over inheritance for application behavior.
- Separate domain rules from framework-specific controllers and adapters.

## 4. Error handling

- Use typed or structured error categories.
- Distinguish validation, authorization, not-found, conflict, rate-limit, dependency, and unexpected errors.
- Convert internal errors to safe public responses at the API boundary.
- Never return stack traces, secrets, database details, or protected records to clients.
- Include correlation identifiers in operational logs and safe error responses.

## 5. Asynchronous behavior

- Await or explicitly manage asynchronous work.
- Do not start untracked background promises from request handlers.
- Use durable jobs for work that must survive process termination.
- Apply timeouts, cancellation, and bounded concurrency where appropriate.

## 6. Acceptance criteria

- Strict type checking passes in CI.
- Runtime validation exists at trust boundaries.
- Public errors follow the documented error model.
- Unhandled promise rejections and unsafe error leakage are tested or monitored.

---

# SUPP-DOC-052 — Frontend Engineering Standards

## 1. Purpose

Define maintainable React application practices for the ULMS web and PWA interfaces.

## 2. Component design

- Keep components focused on one clear responsibility.
- Separate presentation from domain decisions and API orchestration.
- Prefer shared design-system components for common controls.
- Keep component props explicit and typed.
- Avoid unnecessary global state.
- Provide loading, empty, error, and permission-denied states for data-driven views.

## 3. State ownership

- **Local component state:** Temporary UI state.
- **URL state:** Shareable or reloadable navigation and filter state.
- **Server state:** Authoritative remote data managed through an approved data-fetching layer.
- **Persistent local state:** Only data approved for local persistence, with clear expiry and logout behavior.

Do not treat client state as authoritative for permissions, grades, financial values, tenant membership, or workflow completion.

## 4. API access

- Use a shared typed API client.
- Centralize authentication handling, correlation IDs, error normalization, and request cancellation.
- Validate API responses where required by risk or contract.
- Avoid embedding API URLs or provider credentials throughout components.

## 5. Performance

- Use route-level and component-level code splitting where beneficial.
- Avoid unnecessary rerenders and oversized bundles.
- Lazy-load noncritical media and secondary interfaces.
- Measure performance against agreed user journeys and supported devices.

## 6. Acceptance criteria

- Frontend modules follow documented state ownership.
- Protected data is not persisted without an approved purpose.
- Core journeys meet agreed performance budgets.
- Frontend errors are observable without exposing sensitive content.

---

# SUPP-DOC-053 — Backend Engineering Standards

## 1. Purpose

Define consistent NestJS and Fastify application practices.

## 2. Application structure

A typical domain module contains:

- API controllers or transport handlers
- Application services or use cases
- Domain models and rules
- Repository interfaces
- Persistence adapters
- Input and output contracts
- Authorization policies
- Tests and module documentation

The exact structure may vary by domain, but ownership and dependency direction must remain explicit.

## 3. Request processing

A protected request should pass through:

1. Transport parsing and validation
2. Authentication
3. Tenant-context resolution
4. Authorization
5. Application use case
6. Domain validation
7. Persistence or external adapter
8. Audit and observability hooks
9. Safe response mapping

## 4. Backend rules

- Controllers remain thin and delegate business behavior.
- Domain rules do not depend directly on HTTP request objects.
- Database access is mediated by owning repositories or adapters.
- External calls have timeouts and bounded retries.
- Request cancellation is propagated when supported.
- Idempotency is implemented for operations that may be repeated.

## 5. Acceptance criteria

- Domain logic can be tested without booting the full HTTP server.
- Tenant and authorization checks are explicit.
- External dependencies have failure handling.
- Backend modules do not bypass domain ownership through direct collection access.

---

# SUPP-DOC-054 — Testing Strategy and Test Pyramid

## 1. Purpose

Define the verification strategy for application behavior, security, and operational reliability.

## 2. Test levels

| Level | Purpose |
|---|---|
| Unit | Domain rules, utilities, pure functions |
| Component | UI behavior and component states |
| Integration | Database, adapters, queues, and module collaboration |
| Contract | API, event, and provider compatibility |
| End-to-end | Complete user journeys across application boundaries |
| Security | Authorization, tenant isolation, abuse, and vulnerability checks |
| Performance | Latency, throughput, concurrency, and resource behavior |
| Recovery | Backup restore, retry, replay, and deployment recovery |

## 3. Test data

- Use synthetic or sanitized data.
- Include multiple tenants in isolation tests.
- Avoid production credentials and unnecessary personal information.
- Make test setup deterministic and repeatable.
- Clean up test resources without deleting shared or production data.

## 4. Required scenarios

- Unauthorized access and privilege escalation attempts
- Cross-tenant read and write attempts
- Duplicate requests and duplicate event delivery
- Concurrent updates and stale versions
- External provider timeout and outage
- Worker restart and retry
- Offline synchronization conflict
- Migration compatibility and rollback constraints
- Accessibility and responsive behavior for critical flows

## 5. Acceptance criteria

- Critical workflows have automated coverage at appropriate levels.
- Tests fail when tenant or authorization boundaries are violated.
- Flaky tests are tracked and resolved rather than ignored indefinitely.
- Release-blocking test suites are defined and enforced.

---

# SUPP-DOC-055 — CI/CD and GitHub Actions

## 1. Purpose

Automate validation, build, packaging, and controlled deployment.

## 2. Pull-request pipeline

Recommended checks:

1. Dependency installation from the lockfile
2. Formatting and linting
3. Type checking
4. Unit and component tests
5. Integration and contract tests
6. Build verification
7. Dependency and secret scanning
8. Static analysis and security checks
9. Migration and API contract validation
10. Review and required status checks

## 3. Deployment pipeline

- Build immutable artifacts.
- Associate artifacts with source revision and build metadata.
- Promote the same artifact through approved environments where feasible.
- Use environment-specific configuration and secret injection.
- Run health checks and post-deployment smoke tests.
- Stop promotion when release gates fail.
- Keep rollback procedures documented and tested.

## 4. Pipeline security

- Grant workflows minimum permissions.
- Protect deployment environments.
- Require approvals for production changes where appropriate.
- Pin or verify third-party actions according to organizational policy.
- Avoid exposing secrets in logs, artifacts, or pull-request workflows.
- Separate untrusted contribution validation from privileged deployment workflows.

## 5. Acceptance criteria

- Pull requests cannot merge while required checks fail.
- Production deployment is restricted to approved identities and workflows.
- Artifacts are traceable to source and build inputs.
- Pipeline failures and deployment outcomes are visible to maintainers.

---

# SUPP-DOC-056 — Database Migration and Release Compatibility

## 1. Purpose

Prevent schema changes from causing downtime, data loss, or incompatibility during rolling deployments.

## 2. Migration principles

- Every migration has a unique identifier, purpose, owner, and execution record.
- Migrations are repeatable or safely detectable as already applied.
- Destructive changes require explicit risk review and recovery planning.
- Large backfills run as observable, resumable jobs.
- Migration permissions are separated from normal application permissions where feasible.

## 3. Expand-and-contract pattern

1. Add the new schema or field while preserving compatibility.
2. Deploy code that can work with both old and new representations.
3. Backfill or transform existing data.
4. Verify completeness and correctness.
5. Switch reads and writes to the new representation.
6. Remove obsolete schema only after compatibility and rollback windows close.

## 4. Release sequencing

- Confirm backup and recovery readiness.
- Verify migration compatibility with the current and target application versions.
- Run migrations through a controlled process.
- Monitor migration progress and application health.
- Halt or roll back the release if integrity checks fail.
- Record the result and any follow-up cleanup.

## 5. Acceptance criteria

- Migrations are versioned and observable.
- Backfills can resume safely.
- Application and schema compatibility is tested.
- Destructive migrations have an approved recovery plan.

---

# SUPP-DOC-057 — Application Security Engineering

## 1. Purpose

Translate security architecture into implementation and release requirements.

## 2. Security controls

- Validate all untrusted inputs.
- Enforce authorization at every protected operation.
- Prevent injection, unsafe deserialization, cross-site scripting, cross-site request forgery where applicable, and insecure direct object references.
- Use secure headers and transport encryption.
- Apply rate limits and abuse controls to sensitive endpoints.
- Protect secrets and sensitive configuration.
- Keep dependencies patched according to risk.
- Restrict outbound network access where feasible.
- Use safe file upload and content-serving practices.

## 3. Secure development lifecycle

- Threat-model high-risk features before implementation.
- Review data classification and access requirements.
- Include security tests in acceptance criteria.
- Review findings and document risk acceptance.
- Verify fixes and monitor for regressions.

## 4. Security findings

Findings must include severity, affected components, exploitability, impact, remediation owner, and target resolution date. Critical unresolved issues block release unless an explicitly authorized exception process applies.

## 5. Acceptance criteria

- High-risk workflows have threat models and security tests.
- Security findings are tracked to verified resolution or approved exception.
- Secrets and sensitive values are not exposed through logs or client bundles.
- Security controls are reviewed during design and code review.

---

# SUPP-DOC-058 — Privacy, Data Governance, and Retention

## 1. Purpose

Define how ULMS collects, uses, accesses, retains, exports, and deletes personal and institutional data.

## 2. Data governance

Each data category must have:

- Business purpose
- Data owner
- Classification and sensitivity
- Authorized users and systems
- Storage and processing locations
- Retention period or retention rule
- Export and deletion procedure
- Legal or contractual constraints, where applicable

## 3. Data minimization

- Collect only data required for a defined purpose.
- Avoid duplicating personal data across modules.
- Restrict analytics and AI inputs to approved data.
- Mask or aggregate data where individual identity is not required.
- Limit access to exports and backups.

## 4. User and institution requests

Provide controlled workflows for applicable access, correction, export, retention, and deletion requests. Requests must be verified, authorized, logged, and executed according to applicable law and institutional policy.

## 5. Retention and deletion

- Define retention rules by data category.
- Apply retention to primary records, derived data, files, and exports.
- Document backup retention and deletion limitations.
- Preserve records where a valid legal, academic, security, or financial retention requirement applies.
- Record deletion or anonymization outcomes.

## 6. Acceptance criteria

- Data categories have owners and retention rules.
- Exports and deletion workflows enforce authorization.
- Privacy impact is reviewed for high-risk processing.
- Retention is tested across primary and derived storage.

---

# SUPP-DOC-059 — Release Management, Versioning, and Deprecation

## 1. Purpose

Control changes to applications, APIs, events, schemas, extensions, and operational configuration.

## 2. Versioning

Use documented versioning policies for:

- Application releases
- Public APIs and SDKs
- Event schemas
- Extension interfaces
- Database migrations
- Configuration formats

Version numbers must communicate compatibility according to the applicable policy.

## 3. Release stages

- Development
- Internal verification
- Staging or preproduction
- Production rollout
- Post-release monitoring
- Completion or rollback

## 4. Release requirements

Each release includes:

- Change summary
- Compatibility and migration notes
- Security and privacy impact
- Test evidence
- Deployment plan
- Rollback or mitigation plan
- Known issues
- Operational owner

## 5. Deprecation

- Announce deprecations with a migration path and target date.
- Provide compatibility windows appropriate to the interface.
- Measure usage before removing a public contract.
- Notify affected tenants, developers, or partners when applicable.
- Do not silently change the meaning of a stable API or event.

## 6. Acceptance criteria

- Releases are traceable and reproducible.
- Breaking changes have an approved migration plan.
- Rollback or mitigation is documented.
- Deprecations are communicated and monitored.

---

# SUPP-DOC-060 — Engineering Governance and Technical Decision Records

## 1. Purpose

Maintain a durable record of architecture decisions, engineering standards, and approved exceptions.

## 2. Technical Decision Record (TDR)

Each record should include:

- Identifier and title
- Status: proposed, accepted, superseded, or rejected
- Date and decision owner
- Context and constraints
- Options considered
- Decision and rationale
- Consequences and trade-offs
- Security, privacy, tenant, and operational implications
- Related documents and implementation work

## 3. Governance rules

- Record decisions that materially affect architecture, security, data, interfaces, or operations.
- Keep decisions concise and linked to implementation.
- Supersede outdated decisions rather than silently rewriting history.
- Assign an owner and review trigger for decisions that may expire.
- Require documented approval for exceptions to mandatory platform standards.

## 4. Review triggers

Revisit a decision when:

- A material requirement changes.
- A security or compliance risk changes.
- A dependency is retired or becomes unsuitable.
- Operational evidence contradicts the decision’s assumptions.
- A major scale, tenancy, or availability requirement changes.

## 5. Acceptance criteria

- Major architecture decisions have records.
- Decisions are searchable and linked to affected modules.
- Superseded decisions remain traceable.
- Exceptions have owners and review dates.

---

## Engineering and delivery release checklist

- [ ] Repository layout and module ownership are documented.
- [ ] TypeScript and coding standards are enforced.
- [ ] Frontend and backend boundaries are maintained.
- [ ] Tests cover critical workflows and tenant isolation.
- [ ] CI/CD checks and production permissions are controlled.
- [ ] Migrations are compatible, observable, and recoverable.
- [ ] Security and privacy reviews are integrated into delivery.
- [ ] Releases and deprecations are managed explicitly.
- [ ] Major decisions and exceptions are recorded.
..............................................................................

# ULMS — Implementation and Operational Readiness Pack
## DOC-061–DOC-072

**Status:** Baseline implementation and operations specification  
**Purpose:** Turn the architecture into a controlled, measurable, and supportable delivery program.

---

# SUPP-DOC-061 — Requirements Traceability and Acceptance Governance

## 1. Purpose

Ensure every requirement is linked to design, implementation, verification, and release evidence.

## 2. Requirement record

Each requirement must include:

- Unique ID and title
- Description and business rationale
- Requesting stakeholder and accountable owner
- Priority and release target
- Affected tenant types, roles, and domains
- Security, privacy, accessibility, and operational impact
- Dependencies and assumptions
- Acceptance criteria
- Test evidence and delivery status

## 3. Traceability chain

```text
Business Need
   → Requirement
   → Architecture / UX Decision
   → Work Item
   → Implementation
   → Test Evidence
   → Release
```

## 4. Change control

Changes to approved requirements must record the reason, affected requirements, scope and schedule impact, risk, and approval. Unapproved changes must not silently expand release scope.

## 5. Acceptance criteria

- Every release requirement has an owner and testable acceptance criteria.
- Critical requirements map to verification evidence.
- Unresolved requirements and assumptions are visible.
- Scope changes are recorded and approved.

---

# SUPP-DOC-062 — Delivery Roadmap and Incremental Implementation

## 1. Purpose

Sequence delivery so that foundational security and data correctness precede dependent features.

## 2. Recommended delivery phases

| Phase | Primary outcome |
|---|---|
| 0 — Discovery | Validated requirements, stakeholders, constraints, and success measures |
| 1 — Foundations | Repository, CI, identity, tenant context, audit, data standards |
| 2 — Academic core | Institutional structure, calendar, courses, enrollment |
| 3 — Learning core | Content, learning activities, submissions, assessment, gradebook |
| 4 — Operations | Notifications, reporting, integrations, support workflows |
| 5 — Platform expansion | MAC, MAD, hosting operations, developer APIs, extension controls |
| 6 — Advanced capabilities | Offline workflows, device bridge, AI gateway, marketplace |
| 7 — Scale and optimization | Performance, resilience, advanced analytics, service extraction if justified |

## 3. Phase gates

A phase advances only when its exit criteria are met, including:

- Accepted requirements and test evidence
- Security and tenant-isolation review
- Data migration and recovery readiness
- Operational monitoring and support readiness
- Documentation and training readiness
- Explicit approval of known limitations

## 4. Sequencing rules

- Implement identity, tenant isolation, audit, and data-access patterns before broad feature development.
- Deliver a complete vertical slice before building many disconnected modules.
- Validate academic workflows with representative institutions and roles.
- Do not make AI, device, or marketplace capabilities prerequisites for core learning operations.

## 5. Acceptance criteria

- The roadmap has named owners, dependencies, and measurable exit gates.
- Each phase delivers usable and testable functionality.
- High-risk foundations are verified before dependent modules launch.
- Scope and sequencing decisions are recorded.

---

# SUPP-DOC-063 — Product Backlog and Work Breakdown Standards

## 1. Purpose

Define how architecture and product requirements become actionable implementation work.

## 2. Work item hierarchy

- **Epic:** A significant outcome or capability.
- **Feature:** A cohesive user or platform capability.
- **Story:** A user-visible or system-visible behavior.
- **Task:** A bounded engineering, design, testing, or operational activity.
- **Defect:** A deviation from an approved requirement or expected behavior.

## 3. Work item contents

Every item should include:

- Objective and user or system value
- Scope and explicit exclusions
- Acceptance criteria
- Dependencies
- Tenant and permission implications
- Data and API changes
- Accessibility and responsive considerations
- Test strategy
- Observability and operational impact
- Documentation updates

## 4. Readiness and completion

A work item is ready when the objective, scope, dependencies, and acceptance criteria are clear. It is complete only when the definition of done in DOC-049 is satisfied.

## 5. Acceptance criteria

- Work items are traceable to requirements.
- Items are small enough to estimate, review, and test.
- Security and operational work is represented explicitly.
- Completion is based on evidence, not code merge alone.

---

# SUPP-DOC-064 — Environment and Configuration Management

## 1. Purpose

Control configuration across local development, test, staging, and production.

## 2. Environment separation

Each environment must have distinct:

- Credentials and secrets
- Database and storage resources
- Identity-provider configuration
- External integration endpoints
- Logging and monitoring destinations
- Access permissions and deployment controls

Production data must not be copied into lower environments without approved sanitization and access controls.

## 3. Configuration principles

- Validate required configuration at application startup.
- Separate nonsecret configuration from secrets.
- Never embed production secrets in source code, client bundles, or build logs.
- Use explicit defaults only when safe.
- Document configuration ownership, purpose, and allowed values.
- Make configuration changes auditable and reversible where possible.

## 4. Configuration rollout

High-risk changes require review, staged rollout where feasible, verification, and rollback or mitigation instructions.

## 5. Acceptance criteria

- Applications fail safely when required configuration is missing or invalid.
- Environment credentials are isolated.
- Configuration changes are traceable.
- Secret rotation and recovery procedures are documented.

---

# SUPP-DOC-065 — Support Model and Service Operations

## 1. Purpose

Define how users and institutions receive help and how operational issues are routed.

## 2. Support levels

- **Level 1 — User support:** Account access, navigation, basic usage, and known issues.
- **Level 2 — Institutional support:** Tenant configuration, academic workflows, and institution-specific troubleshooting.
- **Level 3 — Platform engineering:** Application defects, integrations, data integrity, and infrastructure incidents.
- **Specialist escalation:** Security, privacy, finance, legal, or provider-specific issues.

The organization may combine levels, but responsibilities and escalation paths must remain explicit.

## 3. Support case data

A support case should capture:

- Case ID and status
- Requester and authorized tenant context
- Issue category and severity
- Impacted capability
- Safe diagnostic evidence
- Assigned owner and escalation history
- Resolution and user communication
- Related incident or change, if applicable

## 4. Support access

Support personnel receive only the access needed for the case. Access to tenant data must be purpose-limited, approved where required, and audited. Credentials and secrets must never be requested from users.

## 5. Acceptance criteria

- Support ownership and escalation rules are documented.
- Cases can be linked to incidents and known defects.
- Support access is permissioned and auditable.
- Resolution and communication are recorded.

---

# SUPP-DOC-066 — Incident Response and Security Event Handling

## 1. Purpose

Coordinate response to service outages, data integrity issues, security events, and suspected tenant-isolation failures.

## 2. Incident record

Record:

- Incident identifier and severity
- Detection time and reporting source
- Affected services, tenants, and workflows
- Incident commander and response roles
- Timeline of actions and decisions
- Customer or institution impact
- Mitigation and recovery actions
- Communications and notifications
- Root cause and follow-up actions

## 3. Response lifecycle

1. Detect and validate.
2. Classify severity and establish ownership.
3. Contain impact and preserve evidence.
4. Investigate and identify affected scope.
5. Mitigate or restore service.
6. Verify data integrity and security boundaries.
7. Communicate status and required actions.
8. Complete a post-incident review and corrective work.

## 4. Security-specific requirements

- Preserve relevant evidence with controlled access.
- Revoke compromised credentials and sessions.
- Assess cross-tenant impact explicitly.
- Follow approved legal, contractual, and regulatory notification processes.
- Avoid publishing sensitive incident details in general operational channels.

## 5. Acceptance criteria

- Severity definitions and response roles are documented.
- Critical incident runbooks are tested.
- Incident records include a timeline and accountable follow-up work.
- Security incidents include a documented impact assessment.

---

# SUPP-DOC-067 — Backup, Restore, and Disaster Recovery

## 1. Purpose

Protect data and restore service after data loss, corruption, or infrastructure failure.

## 2. Recovery objectives

For each critical service and data category, define:

- **Recovery Point Objective (RPO):** Maximum acceptable data loss measured in time.
- **Recovery Time Objective (RTO):** Target time to restore service.
- Backup frequency and retention
- Restore owner and escalation path
- Dependencies and recovery order

RPO and RTO must be approved based on business impact; they must not be assumed from the technology choice.

## 3. Backup controls

- Use supported database backup mechanisms.
- Protect backups with encryption and restricted access.
- Separate backup credentials from ordinary application credentials.
- Protect backup configuration against unauthorized alteration.
- Include required database metadata, object storage, configuration, and key dependencies.
- Define retention and secure deletion rules.

## 4. Restore testing

- Test restoration into an isolated environment.
- Verify record counts, integrity checks, indexes, and application compatibility.
- Confirm tenant boundaries and access controls after restore.
- Record restore duration and observed data loss.
- Track failures to remediation.

## 5. Acceptance criteria

- Critical data has approved RPO and RTO values.
- Backups are monitored and access-controlled.
- Restore tests occur on a defined schedule.
- Recovery procedures include verification and communication steps.

---

# SUPP-DOC-068 — Capacity Planning and Performance Management

## 1. Purpose

Ensure ULMS can meet expected workload while protecting service stability and tenant fairness.

## 2. Capacity dimensions

- Concurrent authenticated users
- API request rate and latency
- Database read/write volume
- Storage capacity and file transfer volume
- Background job throughput and backlog
- Event delivery rate
- Search and reporting workload
- AI provider throughput and spend
- Tenant growth and usage distribution

## 3. Capacity process

1. Define workload assumptions and critical user journeys.
2. Establish baseline measurements.
3. Load-test representative workloads.
4. Identify bottlenecks and resource limits.
5. Define scaling and throttling actions.
6. Monitor production trends.
7. Reassess assumptions after material growth or architecture changes.

## 4. Fair-use controls

Apply tenant-aware quotas and concurrency limits where needed. A single tenant’s unusually high workload should not silently degrade service for all tenants.

## 5. Acceptance criteria

- Capacity assumptions are documented and tested.
- Critical workloads have performance targets.
- Capacity alerts have owners and response actions.
- Tenant fairness controls are tested.

---

# SUPP-DOC-069 — Service-Level Objectives and Reliability

## 1. Purpose

Define measurable reliability expectations for the ULMS platform and its critical workflows.

## 2. Service-level measures

For each critical service, specify:

- Availability objective
- Latency objective, including percentile
- Error-rate objective
- Data durability or processing objective where relevant
- Measurement window
- Exclusions and maintenance treatment
- Alert threshold and response owner

## 3. User-journey objectives

Measure outcomes for complete workflows, not only server health. Examples:

- User sign-in and institution context selection
- Course access
- Assignment submission
- Grade publication
- Payment confirmation
- Offline synchronization
- Tenant provisioning

## 4. Error budgets

Where error budgets are adopted, define how reliability performance affects release risk, feature delivery, and remediation priority. Do not treat an error budget as permission to ignore security or data-integrity defects.

## 5. Acceptance criteria

- Critical services and workflows have approved objectives.
- Objectives are measured from reliable telemetry.
- Alerts correspond to actionable symptoms or risks.
- Reliability reviews result in tracked improvements.

---

# SUPP-DOC-070 — Data Import, Export, and Migration Operations

## 1. Purpose

Support institutional onboarding and data exchange without compromising data quality or tenant isolation.

## 2. Import workflow

1. Authenticate and authorize the import request.
2. Validate file type, size, schema, and tenant scope.
3. Scan uploaded files where applicable.
4. Parse and map source fields.
5. Run validation and duplicate detection.
6. Present a preview with warnings and rejected records.
7. Obtain required confirmation.
8. Execute import in a controlled, resumable process.
9. Produce a result report and audit record.

## 3. Export workflow

- Verify requester permissions and export purpose.
- Apply field-level restrictions and tenant scope.
- Generate large exports asynchronously.
- Provide an expiring, scoped download.
- Record creation, access, and expiry.
- Apply retention and deletion policy.

## 4. Migration safeguards

- Use source-to-target mapping specifications.
- Define duplicate handling and conflict rules.
- Preserve source identifiers where needed for reconciliation.
- Reconcile counts and critical totals.
- Maintain a remediation process for rejected or ambiguous records.
- Do not silently overwrite authoritative records.

## 5. Acceptance criteria

- Import preview identifies errors before commit.
- Import operations are resumable and auditable.
- Exports enforce tenant and field-level permissions.
- Reconciliation evidence is retained.

---

# SUPP-DOC-071 — Accessibility, Compatibility, and Release Verification

## 1. Purpose

Define final verification across supported browsers, devices, assistive technologies, and user workflows.

## 2. Verification dimensions

- Supported browser and operating-system matrix
- Responsive viewport coverage
- Keyboard-only interaction
- Screen-reader workflows
- Color contrast and focus visibility
- Reduced-motion behavior
- Network interruption and recovery
- PWA installation and update behavior
- Offline synchronization, where supported
- Localization and time-zone behavior

## 3. Release verification

For each release:

- Identify affected user journeys and components.
- Run relevant automated and manual checks.
- Verify high-risk workflows and tenant boundaries.
- Review accessibility regressions.
- Record supported environments and known limitations.
- Confirm that release notes and support guidance are ready.

## 4. Acceptance criteria

- Supported environments are documented.
- Critical workflows are verified across the supported matrix.
- Accessibility defects are triaged by impact.
- Known limitations are communicated before release.

---

# SUPP-DOC-072 — Operational Readiness and Production Handover

## 1. Purpose

Ensure a capability is supportable before it becomes a production responsibility.

## 2. Required handover package

- Capability description and owner
- Architecture and dependency map
- Deployment and configuration instructions
- Runbooks and troubleshooting guidance
- Dashboards, alerts, and service objectives
- Backup and recovery requirements
- Security and privacy controls
- Known risks and limitations
- Support and escalation contacts
- Release and rollback instructions

## 3. Readiness review

The service owner, engineering owner, security representative, and operations representative review the handover according to the capability’s risk and criticality.

## 4. Production readiness gates

A capability must not be considered production-ready until:

- Critical acceptance criteria pass.
- Authorization and tenant isolation are verified.
- Monitoring and alert ownership are established.
- Backup and recovery needs are addressed.
- Support and incident procedures exist.
- Known risks are accepted by the authorized owner.
- Deployment and rollback have been exercised as appropriate.

## 5. Acceptance criteria

- Each production capability has a named service owner.
- Handover materials are accessible to authorized responders.
- Readiness decisions and exceptions are recorded.
- Operational ownership is explicit after release.

---

## Implementation and operations checklist

- [ ] Requirements trace through to implementation and verification.
- [ ] Delivery phases have exit gates and accountable owners.
- [ ] Work items include security, tenant, accessibility, and operational impact.
- [ ] Environments and configuration are separated and controlled.
- [ ] Support, incident response, and escalation paths are defined.
- [ ] Backup restoration and disaster recovery are tested.
- [ ] Capacity, performance, and reliability objectives are measured.
- [ ] Import, export, and migration workflows are auditable.
- [ ] Compatibility and accessibility are verified before release.
- [ ] Production handover includes ownership, runbooks, and recovery procedures.
..................................................................................


# University Learning Management System (ULMS)
## Remaining Documentation Pack — DOC-073–DOC-122

**Status:** Documentation baseline  
**Scope:** Functional specifications, security and governance, operations, validation, release, and service lifecycle  
**Terminology:** MAC = Master Admin Console; MAD = Master Admin Dashboard  
**Architecture baseline:** React, TypeScript, Vite, Tailwind CSS, responsive web/PWA; Node.js, TypeScript, NestJS, Fastify; MongoDB native driver on a production replica set; tenant-aware authorization; provider adapters; durable events; offline synchronization; and governed AI capabilities.

> These documents define requirements and evidence to be produced. They do not certify that implementation, integrations, compliance, or production readiness already exist.

---

# Part A — Academic and Learning Domain

## SUPP-DOC-073 — Academic Structure and Institutional Governance

**Purpose:** Define the academic hierarchy represented by ULMS.

**Requirements**
- Support configurable institutions, campuses, faculties, schools, departments, programs, cohorts, academic years, terms, courses, sections, and learning groups.
- Permit institution-specific naming and hierarchy rules without changing shared application code.
- Assign academic ownership, delegated administrators, and approval responsibilities at each level.
- Keep academic structures tenant-scoped; prevent cross-tenant references.
- Retain effective dates and historical structure versions so past records remain interpretable.

**Acceptance criteria**
- Authorized administrators can create, amend, archive, and view structures.
- Changes are validated against parent-child and effective-date rules.
- Historical enrollments and transcripts retain the structure applicable at the time.

## SUPP-DOC-074 — Academic Calendar and Term Management

**Purpose:** Define academic periods and their operational dates.

**Requirements**
- Configure academic years, terms, semesters, sessions, holidays, registration windows, add/drop periods, assessment periods, and result-release dates.
- Support institution and campus time zones, local calendars, and exceptions.
- Define date dependencies and prevent invalid overlapping or contradictory periods where policy disallows them.
- Version calendar changes and notify affected users.
- Preserve calendar snapshots referenced by historical courses and records.

**Acceptance criteria**
- Calendar changes are permission-controlled, audited, and visible to affected users.
- A date change triggers configured downstream recalculations or review tasks.
- Users see dates in their selected time zone, with the institution’s governing time zone clearly identifiable.

## SUPP-DOC-075 — Curriculum and Program Management

**Purpose:** Define programs, requirements, and progression rules.

**Requirements**
- Model program versions, required and elective courses, credit values, prerequisites, co-requisites, minimum grades, and completion rules.
- Support curriculum approval, publication, effective dates, and retirement.
- Evaluate student progress against the curriculum version applicable to the student.
- Support substitutions, waivers, transfer credits, and approved exceptions with evidence and audit history.
- Prevent silent changes to a curriculum version already used for student progression.

**Acceptance criteria**
- A program can be previewed and validated before publication.
- Progress evaluation explains each satisfied, unsatisfied, waived, or pending requirement.
- Approved exceptions identify the authorizer, rationale, effective date, and supporting evidence.

## SUPP-DOC-076 — Course Catalog and Course Lifecycle

**Purpose:** Specify the authoritative course catalog.

**Requirements**
- Maintain course identifiers, titles, descriptions, credit units, learning outcomes, level, delivery mode, prerequisites, and ownership.
- Support draft, review, approved, published, suspended, and retired states.
- Distinguish reusable course definitions from term-specific course offerings.
- Prevent duplicate identifiers within the configured uniqueness scope.
- Preserve prior course versions and their links to offerings, content, and results.

**Acceptance criteria**
- Catalog search supports filters, accessible labels, and institution-specific visibility.
- Course edits follow approval rules and preserve historical versions.
- Published courses cannot be deleted if referenced by academic records.

## SUPP-DOC-077 — Enrollment, Registration, and Rosters

**Purpose:** Define student registration and course participation.

**Requirements**
- Support application or eligibility imports, registration, add/drop, waitlists, capacity limits, overrides, withdrawals, and enrollment status changes.
- Validate prerequisites, program eligibility, schedule conflicts, financial or administrative holds, and registration windows according to institutional policy.
- Support bulk registration with preview, validation report, and recoverable error handling.
- Provide authoritative rosters to instructors and authorized staff.
- Maintain effective-dated enrollment history and reason codes.

**Acceptance criteria**
- Registration is atomic: users do not receive partial enrollment when a transaction fails.
- Bulk actions report successes, failures, and skipped records without exposing other tenants’ data.
- Every manual override records actor, reason, timestamp, and affected student/course.

## SUPP-DOC-078 — Learning Delivery and Course Spaces

**Purpose:** Define the learner and instructor course experience.

**Requirements**
- Provide course spaces with modules, announcements, learning activities, resources, due dates, and progress indicators.
- Support course templates and controlled copying between offerings.
- Allow instructors to configure course visibility, availability, completion rules, and learner access.
- Separate instructor-only material from learner-visible content.
- Support course state transitions, including preparation, active delivery, completion, and archival.

**Acceptance criteria**
- Learners see only the courses and materials they are authorized to access.
- Course copying identifies unsupported items and requires confirmation before applying changes.
- Archived course records remain available under institutional retention policy.

## SUPP-DOC-079 — Learning Content and Activity Management

**Purpose:** Define content authoring, publication, and learner interaction.

**Requirements**
- Support pages, files, links, video embeds, discussions, assignments, quizzes, learning packages, and configurable activity types.
- Track content versions, ownership, accessibility metadata, visibility, and release conditions.
- Validate file type, size, malware status, and storage authorization.
- Support draft, review, scheduled publication, withdrawal, and replacement.
- Preserve learner submissions and completion records when content is revised.

**Acceptance criteria**
- Instructors can preview content as a learner before publication.
- Content access is checked server-side, not solely by hiding interface controls.
- Replacing content does not silently alter a learner’s submitted work or recorded completion.

## SUPP-DOC-080 — Assessment and Examination Management

**Purpose:** Define assessment creation and delivery.

**Requirements**
- Support quizzes, assignments, practical assessments, exams, rubrics, question banks, randomization, time limits, attempts, accommodations, and availability windows.
- Apply configurable identity checks, proctoring integrations, and exam security controls only where institutionally approved.
- Support autosave, submission receipts, late rules, extensions, and authorized reopens.
- Separate assessment authoring permissions from grading and moderation permissions.
- Record exam incidents and administrative interventions.

**Acceptance criteria**
- A submitted attempt receives a durable receipt and cannot be silently overwritten.
- Time limits and availability are enforced by authoritative server time.
- Every override or reopened attempt is auditable and linked to a reason.

## SUPP-DOC-081 — Gradebook, Results, and Academic Records

**Purpose:** Define grade calculation and publication.

**Requirements**
- Support weighted and points-based grading, category totals, rubrics, extra credit, exemptions, late penalties, and institution-defined scales.
- Version grade formulas and recalculate only according to explicit policy.
- Support moderation, approval, release, correction, and appeal workflows.
- Separate provisional grades from official results.
- Preserve result history, calculation inputs, approval records, and transcript references.

**Acceptance criteria**
- Grade calculations are reproducible from recorded inputs and formula versions.
- Published results cannot be changed without authorized correction workflow.
- Learners can view released results and relevant feedback, but not restricted staff notes.

## SUPP-DOC-082 — Attendance and Participation

**Purpose:** Define attendance recording and participation tracking.

**Requirements**
- Support sessions, attendance states, authorized marking, bulk entry, learner correction requests, and attendance policies.
- Permit approved integrations for timetable, video meeting, or access-control attendance.
- Distinguish attendance evidence from engagement analytics.
- Provide correction history and prevent unauthorized alteration of finalized records.
- Apply privacy and retention rules to location or device-derived attendance evidence.

**Acceptance criteria**
- Attendance can be traced to a session, roster, recorder, and correction history.
- Imported attendance is clearly identified as imported and reconciled for duplicates.
- Learners can follow the institution’s defined dispute process.

## SUPP-DOC-083 — Student Progression, Completion, and Graduation

**Purpose:** Define progression and completion decisions.

**Requirements**
- Evaluate credits, required courses, GPA or equivalent measures, prerequisites, residency rules, and approved exceptions.
- Support academic standing, probation, progression review, completion checks, and graduation eligibility.
- Provide explainable results and allow authorized review of disputed or exceptional cases.
- Keep eligibility calculation separate from final institutional award approval.
- Retain the curriculum and policy versions used for each decision.

**Acceptance criteria**
- Each progression decision lists satisfied and unmet conditions.
- Graduation recommendations require authorized approval before finalization.
- Re-evaluation after a record correction produces a traceable decision history.

## SUPP-DOC-084 — Learning Support and Student Case Management

**Purpose:** Coordinate academic support and student assistance.

**Requirements**
- Support referrals, advising cases, accommodations, support plans, appointments, notes, and follow-up tasks.
- Apply field-level access restrictions to sensitive case information.
- Allow students to submit requests and track permitted status updates.
- Define escalation, reassignment, closure, and reopening rules.
- Keep support case data separate from general learning analytics unless an approved purpose permits linkage.

**Acceptance criteria**
- Only assigned or explicitly authorized roles can access restricted case details.
- Case status changes generate notifications according to user preferences and policy.
- Closed cases retain audit history and follow retention requirements.

---

# Part B — Communication, Scheduling, and Integrations

## SUPP-DOC-085 — Messaging and Course Discussions

**Purpose:** Define communication within ULMS.

**Requirements**
- Support course announcements, discussions, direct messages where enabled, group conversations, moderation, and reporting.
- Apply tenant, course, role, and enrollment boundaries to message access.
- Support attachments through controlled file storage and scanning.
- Provide reporting, blocking, retention, and legal-hold capabilities as policy requires.
- Prevent unauthorized bulk messaging and abusive automation.

**Acceptance criteria**
- Message visibility is checked on every read and write operation.
- Moderation actions are auditable and include a reason or policy reference.
- Deleted or hidden messages follow documented retention and legal requirements.

## SUPP-DOC-086 — Notifications and User Preferences

**Purpose:** Define event-driven notifications.

**Requirements**
- Support in-app, email, push, and institution-approved channels through provider adapters.
- Maintain user preferences, mandatory notification categories, quiet hours, language, and channel fallback rules.
- Use durable events, idempotent processing, retries, dead-letter handling, and delivery status tracking.
- Avoid sending sensitive information in notification previews.
- Provide templates, versioning, localization, and test-send controls.

**Acceptance criteria**
- A notification is not lost when a provider is temporarily unavailable.
- Duplicate event delivery does not create duplicate user-visible notifications where idempotency applies.
- Administrators can inspect delivery outcomes without exposing message secrets.

## SUPP-DOC-087 — Timetabling and Scheduling

**Purpose:** Define scheduling for courses, sessions, and resources.

**Requirements**
- Support recurring and one-off sessions, time zones, exceptions, instructor availability, room allocation, and online meeting links.
- Detect configurable conflicts involving students, instructors, rooms, and resources.
- Handle daylight-saving changes where applicable and display local times consistently.
- Integrate with approved calendar providers using least-privilege scopes.
- Preserve schedule change history and notify affected users.

**Acceptance criteria**
- Conflicts are detected before final publication and clearly explained.
- Schedule changes update affected views and trigger configured notifications.
- Calendar integration failures do not corrupt the authoritative ULMS schedule.

## SUPP-DOC-088 — Resource and Facility Booking

**Purpose:** Define booking of institutional resources.

**Requirements**
- Model rooms, labs, equipment, capacity, accessibility, operating hours, and booking rules.
- Support requests, approvals, recurring bookings, cancellation, waitlists, and conflict resolution.
- Enforce tenant and campus ownership boundaries.
- Record booking changes and responsible users.
- Support optional integration with external facility systems through adapters.

**Acceptance criteria**
- A resource cannot be double-booked when the configured rule prohibits it.
- Approval and cancellation policies are enforced consistently.
- Resource administrators can audit booking history and exception decisions.

## SUPP-DOC-089 — Integration Catalog and Provider Adapters

**Purpose:** Define integration architecture and governance.

**Requirements**
- Maintain a catalog of providers, capabilities, scopes, data mappings, health state, and ownership.
- Use adapter interfaces so provider-specific behavior does not leak into core domain logic.
- Support configuration validation, credential rotation, version compatibility, and controlled enablement.
- Distinguish tenant-level integrations from platform-wide integrations.
- Require approval and security review for new providers or expanded scopes.

**Acceptance criteria**
- A provider can be replaced without rewriting unrelated domain modules.
- Disabled or failed integrations cannot continue performing unauthorized actions.
- Integration configuration changes are audited and can be rolled back.

## SUPP-DOC-090 — Standards and Interoperability

**Purpose:** Define standards-based learning interoperability.

**Requirements**
- Evaluate and support relevant standards such as LTI, OneRoster, SCORM, xAPI, and Caliper only where required by institutional use cases.
- Document supported profiles, versions, claims, mappings, limitations, and conformance tests.
- Protect launch flows and inbound data with signed requests, validation, replay protection, and tenant scoping.
- Provide import/export validation, error reporting, and reconciliation.
- Keep standard-specific code isolated behind versioned adapters.

**Acceptance criteria**
- Each claimed standard capability has automated conformance tests and documented limitations.
- Invalid or replayed requests are rejected and logged safely.
- Data imports provide a preview and reconciliation report before committing changes.

---

# Part C — Tenant, Identity, and Governance

## SUPP-DOC-091 — Tenant Lifecycle and Isolation

**Purpose:** Define tenant provisioning, operation, suspension, and retirement.

**Requirements**
- Support tenant creation, configuration, activation, suspension, restoration, export, and retirement.
- Apply tenant identity to every data access, event, job, file, cache key, and integration operation.
- Define tenant-specific limits, feature flags, retention policies, and branding.
- Prevent tenant administrators from modifying platform-level controls.
- Support verified tenant data export and controlled deletion workflows.

**Acceptance criteria**
- Automated tests verify tenant isolation across API, database, storage, jobs, events, and search.
- Suspended tenants cannot initiate prohibited operations.
- Tenant lifecycle actions require authorized approval and produce audit evidence.

## SUPP-DOC-092 — Identity, Authentication, and Session Management

**Purpose:** Define identity and authentication requirements.

**Requirements**
- Support institution-approved identity providers, local accounts where permitted, MFA, account recovery, session revocation, and secure logout.
- Apply secure password handling, rate limits, anti-enumeration controls, and risk-based authentication policy.
- Support account linking and identity reconciliation without accidental account merging.
- Define session lifetime, idle timeout, device/session visibility, and privileged-session requirements.
- Use secure cookies or approved token handling; never store long-lived secrets in browser storage.

**Acceptance criteria**
- Authentication flows are tested for success, failure, recovery, lockout, and revocation.
- Privileged operations require configured stronger authentication.
- Account linking requires proof of control of both identities or an authorized recovery process.

## SUPP-DOC-093 — Authorization, RBAC, and ABAC

**Purpose:** Define permission evaluation.

**Requirements**
- Combine role-based permissions with attributes such as tenant, institution, course, relationship, resource ownership, and record state.
- Define deny-by-default policy, permission inheritance, delegation, and separation of duties.
- Enforce authorization at service and data-access boundaries, not only in the UI.
- Provide explainable authorization decisions for administrators without revealing sensitive policy internals.
- Version policies and test changes before activation.

**Acceptance criteria**
- Every protected endpoint and background action has an authorization test.
- Unauthorized access is denied consistently across direct API and UI paths.
- Policy changes identify the approver, scope, version, and effective time.

## SUPP-DOC-094 — MAC and MAD Administration

**Purpose:** Specify the Master Admin Console and Master Admin Dashboard.

**Requirements**
- MAC provides authorized platform administration: tenant lifecycle, platform configuration, privileged access, integrations, policies, and governance workflows.
- MAD presents operational status, tenant/service health, workload trends, alerts, queues, incidents, and actionable summaries.
- Separate read-only visibility from privileged actions and require confirmation for high-impact changes.
- Provide scoped views, search, filters, exports, and audited administrative workflows.
- Prevent dashboard widgets from bypassing the underlying authorization model.

**Acceptance criteria**
- MAC actions are permission-checked, logged, and protected against accidental execution.
- MAD metrics show freshness, source, and known limitations.
- Tenant administrators cannot access platform-wide controls unless explicitly delegated.

## SUPP-DOC-095 — Audit, Evidence, and Administrative Accountability

**Purpose:** Define audit records and evidence management.

**Requirements**
- Record security-relevant authentication, authorization, data changes, administrative actions, exports, policy changes, and integration operations.
- Include actor, tenant, action, target, timestamp, outcome, correlation ID, and reason where applicable.
- Protect audit records against unauthorized alteration and define retention, export, and legal-hold rules.
- Redact credentials, tokens, secrets, and unnecessary sensitive content.
- Support authorized search and evidence export with access logging.

**Acceptance criteria**
- Audit events are emitted for all designated high-risk actions.
- Audit access is itself audited.
- Evidence exports are scoped, integrity-checked, and attributable to a requester.

## SUPP-DOC-096 — Privacy, Consent, and Data Governance

**Purpose:** Define personal-data governance.

**Requirements**
- Maintain data inventory, purpose, ownership, classification, retention, lawful basis or consent where applicable, and permitted recipients.
- Support access, correction, export, restriction, and deletion workflows according to applicable law and institutional policy.
- Minimize collection and avoid secondary use without approved purpose.
- Define rules for analytics, AI processing, cross-border transfers, and third-party processors.
- Maintain a record of processing activities and data-sharing agreements where required.

**Acceptance criteria**
- Data subject requests are tracked to completion with identity verification and approvals.
- Retention jobs are testable and produce evidence of execution.
- Sensitive data is not used for AI training or unrelated analytics without explicit authorization and policy approval.

---

# Part D — Security, Reliability, and Data Operations

## SUPP-DOC-097 — Security Threat Model and Controls

**Purpose:** Maintain a living threat model for ULMS.

**Requirements**
- Identify assets, trust boundaries, threat actors, abuse cases, attack paths, and mitigations.
- Cover tenant escape, privilege escalation, account takeover, malicious uploads, API abuse, supply-chain compromise, and AI misuse.
- Map controls to applicable security frameworks and institutional requirements.
- Assign risk owners, likelihood, impact, treatment, and review dates.
- Reassess after material architecture, provider, or threat changes.

**Acceptance criteria**
- High-risk threats have an owner, mitigation plan, and tracked residual risk.
- Threat-model updates are reviewed at design and release gates.
- Security exceptions have expiry dates and authorized risk acceptance.

## SUPP-DOC-098 — Secure Development and Dependency Management

**Purpose:** Define secure engineering practices.

**Requirements**
- Require code review, protected branches, secret scanning, dependency scanning, static analysis, and signed or attributable release artifacts.
- Pin and review dependencies; define update, vulnerability triage, and emergency patch procedures.
- Prohibit secrets in source control, build logs, client bundles, and test fixtures.
- Define secure coding guidance for React, TypeScript, NestJS, Fastify, MongoDB, and provider adapters.
- Maintain a software bill of materials for release artifacts where feasible and required.

**Acceptance criteria**
- CI blocks release on defined critical findings unless an approved exception exists.
- Exceptions identify risk owner, mitigation, expiry, and approver.
- Production dependencies can be traced to the released source revision and build.

## SUPP-DOC-099 — API Design and Contract Governance

**Purpose:** Standardize API behavior.

**Requirements**
- Define naming, versioning, pagination, filtering, sorting, errors, idempotency, correlation IDs, and compatibility rules.
- Maintain OpenAPI contracts and validate request and response schemas.
- Apply authentication, authorization, rate limits, input validation, and tenant context consistently.
- Define deprecation and migration policies.
- Avoid exposing database implementation details in public contracts.

**Acceptance criteria**
- API contract tests run in CI.
- Breaking changes require versioning or an approved migration plan.
- Error responses are stable, actionable, and do not disclose secrets or internal stack traces.

## SUPP-DOC-100 — Data Model, Indexing, and Migration Governance

**Purpose:** Define data-model lifecycle and migration safety.

**Requirements**
- Document entity ownership, tenant keys, references, validation, indexes, retention, and consistency requirements.
- Use MongoDB native driver patterns and avoid unreviewed schema assumptions.
- Define backward-compatible migration, backfill, verification, rollback, and dual-read/write procedures where needed.
- Test index creation and migration impact against representative data volumes.
- Preserve referential integrity through application-level validation and reconciliation jobs.

**Acceptance criteria**
- Every production migration has a tested plan, owner, and rollback or forward-recovery strategy.
- Migration verification checks record counts, invariants, and sampled correctness.
- Index and query changes are reviewed for latency and resource impact.

## SUPP-DOC-101 — Backup, Restore, and Disaster Recovery

**Purpose:** Define recoverability objectives and procedures.

**Requirements**
- Set approved RPO and RTO targets by service and data class.
- Define backup scope, frequency, encryption, retention, immutability, and access controls.
- Include database, object storage, configuration, encryption-key recovery, and critical integration state.
- Test restoration in an isolated environment and document dependencies.
- Define disaster declaration, communications, recovery sequencing, and return-to-service checks.

**Acceptance criteria**
- Restore tests demonstrate the approved RPO/RTO targets or record corrective action.
- Backups are monitored for completion, integrity, and recoverability.
- Recovery procedures are available to authorized responders if primary systems are unavailable.

## SUPP-DOC-102 — Observability and Service Health

**Purpose:** Define monitoring and diagnostic practices.

**Requirements**
- Standardize structured logs, metrics, traces, correlation IDs, service health, and dependency health.
- Define service-level indicators and objectives for critical user journeys.
- Exclude secrets and unnecessary personal data from telemetry.
- Provide tenant-aware operational views with aggregation and access controls.
- Set alert ownership, severity, runbook links, and escalation paths.

**Acceptance criteria**
- Critical journeys have measurable service indicators and actionable alerts.
- Alerts are tested and have an assigned response owner.
- Operators can trace a request across services without relying on sensitive payload logging.

## SUPP-DOC-103 — Incident Response and Security Operations

**Purpose:** Define response to service and security incidents.

**Requirements**
- Establish severity levels, incident roles, escalation, communications, evidence preservation, containment, and recovery.
- Define security incident handling separately where privacy or legal obligations apply.
- Maintain runbooks for account compromise, tenant isolation failure, data exposure, provider outage, and destructive change.
- Conduct post-incident reviews focused on causes, impact, corrective actions, and prevention.
- Track actions to verified closure.

**Acceptance criteria**
- Incident simulations exercise critical scenarios.
- Incident records include timeline, impact, decisions, and corrective-action owners.
- Required notifications are reviewed against applicable law and institutional policy.

## SUPP-DOC-104 — Performance, Capacity, and Resilience

**Purpose:** Define performance and resilience targets.

**Requirements**
- Set measurable latency, throughput, concurrency, availability, and resource-use targets for critical workloads.
- Test tenant growth, peak registration, exam concurrency, file access, notifications, and reporting.
- Define overload behavior, queue limits, backpressure, rate limiting, and graceful degradation.
- Identify single points of failure and dependency limits.
- Use representative data and document test assumptions.

**Acceptance criteria**
- Performance tests are repeatable and tied to release gates.
- Capacity limits and scaling triggers are documented.
- Critical workflows fail safely under overload rather than corrupting data.

## SUPP-DOC-105 — Accessibility and Inclusive Design

**Purpose:** Define accessibility requirements across ULMS.

**Requirements**
- Target WCAG 2.2 AA or the institution’s stricter approved standard.
- Support keyboard operation, screen readers, visible focus, contrast, zoom/reflow, captions, accessible errors, and reduced motion.
- Include accessibility requirements in design components, content authoring, assessment delivery, and reporting.
- Provide manual and automated accessibility testing.
- Define an accommodation workflow for documented learning needs while protecting sensitive details.

**Acceptance criteria**
- Critical journeys pass keyboard and screen-reader testing.
- Accessibility defects are triaged by severity and cannot be silently waived.
- Components include accessible usage guidance and regression tests.

## SUPP-DOC-106 — Localization, Time, and Regionalization

**Purpose:** Support regional and language differences.

**Requirements**
- Externalize interface strings, notification templates, validation messages, and user-facing errors.
- Support locale-aware dates, numbers, currencies, calendars, and time zones.
- Store timestamps in a consistent canonical form and render them according to user and institution settings.
- Support right-to-left layout where required.
- Define fallback language and translation review workflows.

**Acceptance criteria**
- No critical user-facing text is hard-coded outside approved localization mechanisms.
- Time-zone conversions are tested across date boundaries and daylight-saving transitions where relevant.
- Missing translations are detectable and use a documented fallback.

---

# Part E — AI, Analytics, and Extensibility

## SUPP-DOC-107 — AI Gateway and Model Provider Governance

**Purpose:** Govern access to AI models and services.

**Requirements**
- Route AI requests through a controlled gateway with provider adapters, tenant policy, model allowlists, quotas, and cost controls.
- Define data classification, retention, residency, logging, and provider training-use restrictions.
- Support timeout, retry, fallback, and provider health handling.
- Keep provider credentials server-side and rotate them securely.
- Record model/provider versions and policy decisions needed for audit and reproducibility.

**Acceptance criteria**
- AI features cannot call unapproved providers directly from the client.
- Requests are denied when tenant policy or data classification prohibits processing.
- Usage and cost are attributable to the authorized tenant and feature.

## SUPP-DOC-108 — Governed Agents and Tool Execution

**Purpose:** Define safe agent behavior and tool access.

**Requirements**
- Give each agent a declared purpose, allowed tools, data scope, permissions, and escalation conditions.
- Separate read, draft, recommend, and execute capabilities.
- Require human approval for high-impact actions such as grades, enrollment changes, payments, access grants, or record deletion.
- Apply input/output validation, prompt-injection defenses, rate limits, and execution budgets.
- Log agent identity, tool calls, approvals, outcomes, and policy denials without recording unnecessary sensitive content.

**Acceptance criteria**
- Agents cannot exceed their declared authorization even when prompted to do so.
- High-impact actions require explicit approval and produce an audit record.
- Tool failures or uncertain outputs are surfaced rather than represented as completed actions.

## SUPP-DOC-109 — AI Evaluation, Safety, and Monitoring

**Purpose:** Validate AI features before and after release.

**Requirements**
- Maintain test sets for correctness, bias, privacy, prompt injection, data leakage, refusal behavior, and task-specific quality.
- Define release thresholds, human review, rollback triggers, and model-change review.
- Monitor drift, complaints, unsafe outputs, latency, and cost.
- Provide user-facing disclosure where AI materially contributes to an output.
- Ensure AI-generated academic decisions remain subject to institutional policy and human accountability.

**Acceptance criteria**
- Each AI feature has documented evaluation results and an accountable owner.
- Material model or prompt changes trigger appropriate regression evaluation.
- Unsafe or degraded features can be disabled independently.

## SUPP-DOC-110 — Analytics, Reporting, and Data Products

**Purpose:** Define trusted reporting and analytics.

**Requirements**
- Establish metric definitions, source-of-truth ownership, refresh cadence, access rules, and data quality checks.
- Separate operational reporting from analytical workloads.
- Support tenant-scoped dashboards, exports, scheduled reports, and controlled aggregation.
- Apply privacy thresholds and suppress small groups where re-identification risk exists.
- Track report definitions and changes over time.

**Acceptance criteria**
- Published metrics have documented definitions and owners.
- Reports enforce row-level and field-level access controls.
- Data freshness and known limitations are displayed to users.

## SUPP-DOC-111 — Marketplace and Extension Governance

**Purpose:** Govern third-party and institution-built extensions.

**Requirements**
- Define extension registration, identity, permissions, scopes, review, installation, update, suspension, and removal.
- Require declared data access, event subscriptions, network destinations, and operational owner.
- Isolate extension execution and apply quotas and rate limits.
- Provide tenant-controlled enablement and platform-wide deny controls.
- Review extensions for security, privacy, accessibility, and supportability.

**Acceptance criteria**
- An extension cannot access data or capabilities beyond approved scopes.
- Installation and scope changes require authorized consent and are audited.
- Revoked extensions lose access promptly and leave a traceable record.

## SUPP-DOC-112 — Developer Platform and SDK Governance

**Purpose:** Provide safe developer-facing interfaces.

**Requirements**
- Publish API documentation, SDKs, examples, sandbox environments, version policy, and support channels.
- Use scoped credentials, quotas, key rotation, and developer organization management.
- Provide test fixtures and simulated events that do not expose production data.
- Define compatibility guarantees and deprecation periods.
- Prohibit embedding privileged secrets in client-side SDKs.

**Acceptance criteria**
- Developers can test supported workflows without production credentials.
- SDK releases are tied to API versions and tested against contracts.
- Credential creation, use, rotation, and revocation are auditable.

---

# Part F — Delivery, Operations, and Service Management

## SUPP-DOC-113 — Environment and Configuration Management

**Purpose:** Define environment separation and configuration control.

**Requirements**
- Separate local, development, test, staging, and production environments.
- Store secrets in approved secret-management systems and non-secret configuration in versioned configuration mechanisms.
- Prevent production data or credentials from entering lower environments without approved controls.
- Define configuration validation, rollout, rollback, and drift detection.
- Maintain environment ownership and access restrictions.

**Acceptance criteria**
- Environment configuration is reproducible and reviewed.
- Secret scanning and access controls cover all environments.
- Configuration changes can be traced to an authorized change record.

## SUPP-DOC-114 — CI/CD and Release Engineering

**Purpose:** Define the software delivery pipeline.

**Requirements**
- Use GitHub and GitHub Actions or approved equivalents for version control, automated checks, build, artifact creation, and deployment.
- Define branch protection, review requirements, artifact provenance, environment approvals, and release tagging.
- Support progressive rollout, feature flags, rollback, and release notes.
- Keep deployment credentials least-privileged and isolated by environment.
- Separate frontend hosting from persistent API, worker, and scheduled-job workloads.

**Acceptance criteria**
- A release is reproducible from its source revision and recorded build process.
- Production deployment requires configured checks and approvals.
- Rollback procedures are tested and do not rely on undocumented manual steps.

## SUPP-DOC-115 — Frontend and PWA Delivery

**Purpose:** Define the React/Vite frontend delivery model.

**Requirements**
- Build responsive interfaces using React, TypeScript, Vite, and Tailwind CSS with shared design tokens and accessible components.
- Define route-level loading, error, authorization, and empty states.
- Use service workers and installability features only with explicit caching and update policies.
- Keep static frontend hosting separate from APIs, workers, and persistent state.
- Define browser support, bundle budgets, and deployment cache invalidation.

**Acceptance criteria**
- Critical routes work at supported viewport sizes and browsers.
- Unauthorized data is not exposed through cached pages or client bundles.
- Frontend releases include smoke tests and rollback capability.

## SUPP-DOC-116 — Backend Services and Worker Operations

**Purpose:** Define NestJS/Fastify service and worker operations.

**Requirements**
- Establish service boundaries, module ownership, dependency rules, and internal API contracts.
- Define health checks, graceful shutdown, request limits, timeouts, and worker concurrency.
- Use durable queues or equivalent mechanisms for asynchronous work.
- Make jobs idempotent, observable, retryable, and safe to resume.
- Prevent long-running jobs from blocking request-serving processes.

**Acceptance criteria**
- Services pass health checks only when required dependencies are usable.
- Worker retries do not create duplicate side effects.
- Deployments and shutdowns preserve or safely recover in-flight work.

## SUPP-DOC-117 — MongoDB Operations and Data Protection

**Purpose:** Define production database operations.

**Requirements**
- Use MongoDB native driver with a production replica set and documented connection, pooling, timeout, and retry settings.
- Define database users, least privilege, encryption, network access, backups, monitoring, and maintenance.
- Document transaction boundaries, consistency assumptions, index management, and large-collection practices.
- Prohibit unbounded queries and unreviewed production data changes.
- Define failover, restore, and database incident procedures.

**Acceptance criteria**
- Database access is restricted by environment and service identity.
- Operational dashboards cover replication, storage, query performance, and capacity.
- Failover and restore procedures are tested and documented.

## SUPP-DOC-118 — Object Storage and File Lifecycle

**Purpose:** Define file and object storage.

**Requirements**
- Use approved object storage for uploads, learning media, exports, and generated artifacts.
- Define tenant-scoped access, signed access links, encryption, malware scanning, size limits, and content-type validation.
- Support lifecycle policies, retention, deletion, legal hold, and controlled export.
- Keep object metadata and access authorization consistent with ULMS records.
- Prevent public access by default.

**Acceptance criteria**
- Unauthorized users cannot retrieve objects by guessing identifiers or URLs.
- File uploads are validated before becoming available to other users.
- Deletion and retention jobs reconcile object storage with application metadata.

## SUPP-DOC-119 — Hosting and Cloud Operations

**Purpose:** Define hosting responsibilities and platform boundaries.

**Requirements**
- Assign suitable hosting to static frontend, persistent API services, workers, scheduled jobs, database, object storage, and observability.
- Evaluate Vercel for suitable frontend workloads and use appropriate persistent compute for services that require long-lived processes.
- Define network boundaries, domains, TLS, DNS, certificates, scaling, cost ownership, and provider exit options.
- Maintain infrastructure configuration as code where feasible.
- Document provider dependencies, service limits, and recovery options.

**Acceptance criteria**
- Each workload has a documented hosting decision and operational owner.
- Critical services do not depend on unsuitable execution lifetimes or storage assumptions.
- Infrastructure changes are reviewed, auditable, and recoverable.

## SUPP-DOC-120 — Offline Mode, Synchronization, and Device Bridge

**Purpose:** Define offline learning and connected-device behavior.

**Requirements**
- Identify which features and data may be available offline and which require live connectivity.
- Use IndexedDB and service workers with tenant/user-scoped storage, expiration, encryption where supported, and logout cleanup.
- Define synchronization queues, conflict resolution, duplicate prevention, and user-visible sync status.
- Treat device SDKs and local bridges as untrusted boundaries with explicit pairing, permissions, and revocation.
- Prevent offline state from bypassing server authorization or official academic record rules.

**Acceptance criteria**
- Offline edits reconcile deterministically or enter a visible conflict-resolution workflow.
- Logout, account switch, and device revocation prevent unauthorized reuse of cached data.
- Offline-created grades, attendance, or official records are not finalized without required server validation.

## SUPP-DOC-121 — Quality Assurance, Acceptance, and Readiness Gates

**Purpose:** Define verification required before release.

**Requirements**
- Establish unit, integration, contract, end-to-end, accessibility, security, performance, resilience, migration, and recovery test plans.
- Maintain traceability from requirements to tests, defects, and acceptance evidence.
- Define severity levels, release blockers, exception approval, and retest expectations.
- Include tenant-isolation and authorization tests in release-critical suites.
- Require operational runbooks, support ownership, and rollback readiness for production releases.

**Acceptance criteria**
- Every release-critical requirement has a test or approved verification method.
- Open defects are reviewed against documented release thresholds.
- A release decision records evidence, approvers, known risks, and rollback readiness.

## SUPP-DOC-122 — Service Lifecycle, Governance, and Continuous Improvement

**Purpose:** Define long-term ownership and evolution of ULMS.

**Requirements**
- Assign product, academic, engineering, security, privacy, operations, support, and data owners.
- Establish change control, roadmap governance, architecture review, policy review, and end-of-life procedures.
- Maintain service catalog, dependency map, support model, service objectives, and operational knowledge base.
- Define user feedback, incident learning, accessibility review, and periodic control reassessment.
- Govern deprecation, migration, archival, export, and retirement of features and services.

**Acceptance criteria**
- Every production service and critical data domain has a named accountable role.
- Periodic reviews produce tracked decisions and actions.
- Features and services can be retired without orphaning institutional records or breaking required exports.

---

## Completion and control note

The **DOC-073–DOC-122 range is now supplied**, completing the 122-item documentation register at the document-outline/specification level. Before treating this as a production-ready engineering baseline, the pack still needs institution-specific decisions, detailed schemas and API contracts, diagrams, test cases, implementation plans, and review/approval evidence. Those are follow-on artifacts that elaborate these documents rather than additional items in the 122-document register.
.....................................

# Canonical register entries awaiting detailed specification — DOC-017–DOC-122

The canonical chronological register remains DOC-001–DOC-122. The separately supplied material previously reused DOC-017–DOC-122 for different document titles. That material is preserved above as SUPP-DOC-017–SUPP-DOC-122. The entries below preserve the canonical register titles and mark the missing canonical detailed specifications as OPEN; they do not fabricate requirements.

## DOC-017 — System Architecture Specification

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-017, now preserved as `SUPP-DOC-017`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-018 — Architecture Decision Records

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-018, now preserved as `SUPP-DOC-018`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-019 — Domain-Driven Design and Bounded Contexts

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-019, now preserved as `SUPP-DOC-019`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-020 — Multi-Tenancy and Tenant Isolation Specification

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-020, now preserved as `SUPP-DOC-020`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-021 — Identity, Authentication, and Authorization Specification

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-021, now preserved as `SUPP-DOC-021`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-022 — MongoDB Data Architecture and Schema Specification

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-022, now preserved as `SUPP-DOC-022`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-023 — Transaction Management and Data Integrity Specification

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-023, now preserved as `SUPP-DOC-023`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-024 — Event-Driven Architecture and Transactional Outbox

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-024, now preserved as `SUPP-DOC-024`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-025 — API, OpenAPI, and SDK Standards

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-025, now preserved as `SUPP-DOC-025`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-026 — WebSocket and Real-Time Communication Specification

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-026, now preserved as `SUPP-DOC-026`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-027 — Background Workers and Workflow Engine

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-027, now preserved as `SUPP-DOC-027`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-028 — Integration and Provider Adapter Architecture

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-028, now preserved as `SUPP-DOC-028`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-029 — Extensibility and Plugin Architecture

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-029, now preserved as `SUPP-DOC-029`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-030 — AI Gateway and Governed Agent Architecture

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-030, now preserved as `SUPP-DOC-030`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-031 — Offline, PWA, Device SDK, and Local Device Bridge

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-031, now preserved as `SUPP-DOC-031`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-032 — Cloud & Hosting OS Architecture

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-032, now preserved as `SUPP-DOC-032`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-033 — Security Architecture and Threat Model

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-033, now preserved as `SUPP-DOC-033`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-034 — Observability and Operational Architecture

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-034, now preserved as `SUPP-DOC-034`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-035 — Deployment and Disaster Recovery Architecture

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-035, now preserved as `SUPP-DOC-035`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-036 — Product Information Architecture

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-036, now preserved as `SUPP-DOC-036`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-037 — Design System and Visual Identity

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-037, now preserved as `SUPP-DOC-037`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-038 — Application Shell and Navigation Specification

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-038, now preserved as `SUPP-DOC-038`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-039 — Multi-Card and Multi-Tabbed Workspace Specification

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-039, now preserved as `SUPP-DOC-039`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-040 — Student Workspace Specification

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-040, now preserved as `SUPP-DOC-040`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-041 — Faculty Workspace Specification

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-041, now preserved as `SUPP-DOC-041`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-042 — Academic Administration Interface

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-042, now preserved as `SUPP-DOC-042`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-043 — University Management Interface

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-043, now preserved as `SUPP-DOC-043`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-044 — MAC — Master Admin Console Specification

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-044, now preserved as `SUPP-DOC-044`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-045 — MAD — Master Admin Dashboard Specification

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-045, now preserved as `SUPP-DOC-045`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-046 — Developer and Partner Portal Specification

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-046, now preserved as `SUPP-DOC-046`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-047 — Responsive Design and Accessibility Specification

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-047, now preserved as `SUPP-DOC-047`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-048 — UX Research and Usability Testing Plan

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-048, now preserved as `SUPP-DOC-048`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-049 — Institutional Identity and Tenant Management

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-049, now preserved as `SUPP-DOC-049`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-050 — Identity and Access Management

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-050, now preserved as `SUPP-DOC-050`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-051 — Admissions and Applicant Management

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-051, now preserved as `SUPP-DOC-051`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-052 — Student Records and Enrolment

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-052, now preserved as `SUPP-DOC-052`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-053 — Academic Structure and Curriculum

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-053, now preserved as `SUPP-DOC-053`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-054 — Course and Learning Management

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-054, now preserved as `SUPP-DOC-054`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-055 — Learning Content and Digital Resources

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-055, now preserved as `SUPP-DOC-055`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-056 — Assessment and Examination Management

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-056, now preserved as `SUPP-DOC-056`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-057 — Grading, Results, and Transcripts

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-057, now preserved as `SUPP-DOC-057`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-058 — Timetabling and Attendance

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-058, now preserved as `SUPP-DOC-058`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-059 — Communication and Collaboration

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-059, now preserved as `SUPP-DOC-059`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-060 — Finance and Payment Orchestration

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-060, now preserved as `SUPP-DOC-060`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-061 — Human Resources and Staff Management

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-061, now preserved as `SUPP-DOC-061`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-062 — Library and Digital Resource Management

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-062, now preserved as `SUPP-DOC-062`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-063 — Student Services and Support

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-063, now preserved as `SUPP-DOC-063`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-064 — Research and Research Administration

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-064, now preserved as `SUPP-DOC-064`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-065 — Quality Assurance and Accreditation

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-065, now preserved as `SUPP-DOC-065`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-066 — Facilities and Asset Management

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-066, now preserved as `SUPP-DOC-066`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-067 — Institutional Analytics and Reporting

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-067, now preserved as `SUPP-DOC-067`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-068 — Notifications and Messaging

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-068, now preserved as `SUPP-DOC-068`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-069 — Search and Discovery

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-069, now preserved as `SUPP-DOC-069`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-070 — MAC — Master Admin Console Functional Specification

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-070, now preserved as `SUPP-DOC-070`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-071 — MAD — Master Admin Dashboard Functional Specification

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-071, now preserved as `SUPP-DOC-071`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-072 — Cloud & Hosting OS Functional Specification

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-072, now preserved as `SUPP-DOC-072`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-073 — AI Gateway Functional Specification

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-073, now preserved as `SUPP-DOC-073`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-074 — Governed Agents and Automation Specification

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-074, now preserved as `SUPP-DOC-074`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-075 — Marketplace and Extension Distribution

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-075, now preserved as `SUPP-DOC-075`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-076 — Developer Platform and API Management

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-076, now preserved as `SUPP-DOC-076`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-077 — Partner Platform and Provider Onboarding

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-077, now preserved as `SUPP-DOC-077`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-078 — Device Platform and Hardware Integration

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-078, now preserved as `SUPP-DOC-078`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-079 — Global Tenant Provisioning and Lifecycle Management

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-079, now preserved as `SUPP-DOC-079`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-080 — Platform Billing, Entitlements, and Usage Metering

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-080, now preserved as `SUPP-DOC-080`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-081 — Repository Structure and Monorepo Strategy

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-081, now preserved as `SUPP-DOC-081`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-082 — Frontend Engineering Standards

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-082, now preserved as `SUPP-DOC-082`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-083 — Backend Engineering Standards

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-083, now preserved as `SUPP-DOC-083`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-084 — MongoDB Migration and Index Management

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-084, now preserved as `SUPP-DOC-084`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-085 — API Implementation and Contract Testing

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-085, now preserved as `SUPP-DOC-085`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-086 — Event Processing and Worker Implementation

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-086, now preserved as `SUPP-DOC-086`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-087 — Authentication and Authorization Implementation

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-087, now preserved as `SUPP-DOC-087`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-088 — Frontend State and Data Management

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-088, now preserved as `SUPP-DOC-088`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-089 — Offline Synchronization Implementation

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-089, now preserved as `SUPP-DOC-089`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-090 — Extension SDK and Module Development Guide

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-090, now preserved as `SUPP-DOC-090`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-091 — CI/CD and GitHub Actions Specification

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-091, now preserved as `SUPP-DOC-091`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-092 — Environment Configuration and Secret Management

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-092, now preserved as `SUPP-DOC-092`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-093 — Infrastructure as Code and Deployment Automation

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-093, now preserved as `SUPP-DOC-093`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-094 — Coding Standards and Pull Request Workflow

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-094, now preserved as `SUPP-DOC-094`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-095 — Quality Assurance Strategy

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-095, now preserved as `SUPP-DOC-095`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-096 — Unit, Integration, and Contract Testing

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-096, now preserved as `SUPP-DOC-096`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-097 — End-to-End Testing Strategy

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-097, now preserved as `SUPP-DOC-097`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-098 — Tenant Isolation and Security Testing

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-098, now preserved as `SUPP-DOC-098`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-099 — Performance and Load Testing

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-099, now preserved as `SUPP-DOC-099`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-100 — Offline and Synchronization Testing

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-100, now preserved as `SUPP-DOC-100`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-101 — Accessibility and Usability Testing

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-101, now preserved as `SUPP-DOC-101`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-102 — AI and Agent Safety Testing

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-102, now preserved as `SUPP-DOC-102`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-103 — Disaster Recovery and Backup Validation

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-103, now preserved as `SUPP-DOC-103`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-104 — User Acceptance Testing

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-104, now preserved as `SUPP-DOC-104`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-105 — Production Readiness Review

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-105, now preserved as `SUPP-DOC-105`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-106 — Environment and Release Management

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-106, now preserved as `SUPP-DOC-106`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-107 — Production Deployment Runbook

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-107, now preserved as `SUPP-DOC-107`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-108 — Monitoring, Alerting, and Incident Response

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-108, now preserved as `SUPP-DOC-108`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-109 — Backup, Restore, and Disaster Recovery Runbook

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-109, now preserved as `SUPP-DOC-109`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-110 — Tenant Onboarding and Offboarding

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-110, now preserved as `SUPP-DOC-110`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-111 — Security Operations and Access Reviews

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-111, now preserved as `SUPP-DOC-111`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-112 — Data Retention, Export, and Deletion

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-112, now preserved as `SUPP-DOC-112`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-113 — Service Level Objectives and Service Level Agreements

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-113, now preserved as `SUPP-DOC-113`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-114 — Support, Escalation, and Service Desk Procedures

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-114, now preserved as `SUPP-DOC-114`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-115 — Business Continuity and Operational Resilience

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-115, now preserved as `SUPP-DOC-115`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-116 — Marketplace Governance and Extension Certification

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-116, now preserved as `SUPP-DOC-116`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-117 — Developer Documentation and SDK Publishing

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-117, now preserved as `SUPP-DOC-117`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-118 — AI Governance and Model Lifecycle Management

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-118, now preserved as `SUPP-DOC-118`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-119 — Global Expansion and Regional Deployment

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-119, now preserved as `SUPP-DOC-119`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-120 — Technical Debt and Architecture Evolution

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-120, now preserved as `SUPP-DOC-120`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-121 — Product Analytics and Continuous Improvement

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-121, now preserved as `SUPP-DOC-121`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.

## DOC-122 — Long-Term Maintenance and Version Support

**Canonical register status:** OPEN — detailed canonical specification not supplied under this canonical identifier.

**Source reconciliation:** The supplied material contains supplemental content originally labelled DOC-122, now preserved as `SUPP-DOC-122`. That source content has a different title and is not automatically accepted as this canonical document.

**Required closure:** Review related source content; decompose all applicable requirements; define scope, actors, workflows, data/API contracts, security and tenant controls, dependencies, measurable acceptance criteria, tests, owner, approver, and implementation/evidence links. Record explicit accepted mappings, gaps, and decisions.

**Status:** OPEN — no detailed canonical specification or approval evidence is asserted here.



---

# ROADMAP EXECUTION STATUS SNAPSHOT — 2026-11-30

**Status source:** `main` after Phase 56 PR [#127](https://github.com/helloinnovators4/ulms/pull/127), merge commit `f35c03f03c520e5edbdb62d6b4b2910382d57547`; CI runs [46381815657](https://github.com/helloinnovators4/ulms/actions/runs/46381815657) and [46381825276](https://github.com/helloinnovators4/ulms/actions/runs/46381825276) passed all required gates. Live MongoDB/IdP/controlled policy-provisioning/production acceptance remains open.
**Authoritative module inventory:** [ULMS Module Delivery Register](ULMS-Module-Delivery-Register.md).

## Delivery status summary

| Measure | Verified status |
|---|---:|
| Canonical functional/platform module entries (DOC-049–DOC-080) | 32 |
| Fully completed modules | 0 |
| Foundation-only modules | 7 |
| Not-started modules | 25 |
| Outstanding modules (foundation-only + not started) | 32 |
| Module completion | 0% |
| Enabling implementation phases delivered in the current implementation line | 56 |
| Latest implemented phase | Phase 56 — trusted student identity projection for academic rosters; merged into `main` |
| Latest merged phase pull request | Phase 56 PR [#127](https://github.com/helloinnovators4/ulms/pull/127) MERGED into `main` as `f35c03f03c520e5edbdb62d6b4b2910382d57547`; CI runs [46381815657](https://github.com/helloinnovators4/ulms/actions/runs/46381815657) and [46381825276](https://github.com/helloinnovators4/ulms/actions/runs/46381825276) passed all required gates |
| Next planned phase | Phase 57 — identity-aware academic roster/results workspace UI; planned, not yet opened |
| Next phase pull request | Not yet opened; Phase 56 PR #127 is merged and all required CI gates passed |

The seven foundation-only modules are Institutional Identity and Tenant Management (DOC-049), Identity and Access Management (DOC-050), Student Records and Enrolment (DOC-052), Assessment and Examination Management (DOC-056), Grading, Results, and Transcripts (DOC-057), MAC (DOC-070), and MAD (DOC-071). MAC now has internal privileged authorization/approval/grant/audit, isolated demo-data governance, authenticated demo-data API routes, a limited demo-data console UI shell, OIDC web session provider, MAC/tenant workspace navigation and a tenant-scoped read-only fixture consumer. Phase 26 adds the merged read-only tenant-scoped policy provider. Phase 27 adds merged trusted target loading for fixture authorization and DENY-first policy lookup hardening. Phase 30 adds merged platform-admin SUCCESS/DENIED/FAILURE audit outcomes and strict migration `202611290010`. Phase 31 adds the protected read-only MAD overview API with bounded aggregate counts and audited fail-closed reads. Phase 36 adds the internal controlled policy provisioning foundation; Phase 37 exposes its approved lifecycle through MAC-only OIDC-authenticated endpoints; Phase 38 adds the authenticated MAC policy-management workspace and is merged. Phase 39 implements typed privileged inventory read outcomes under CL-025/CL-050 and is merged. Phase 40 adds a bounded MAC platform audit-read API/UI with integrity verification and fail-closed read auditing; Phase 41 adds request-correlation continuity to its audit-of-audit evidence. Full MAC administration workflows, full MAD UI workflows and live acceptance remain outstanding. None of these six is a completed functional module. MAD (DOC-071) now has a protected read-only aggregate overview API and web-workspace foundation; the full metrics/alerting pipeline and broader operational workflows remain outstanding.

| Phase 42 | IMPLEMENTED FOUNDATION — MERGED | Bounded MAC audit export with `audit.export`, recent MFA, one-time independent approval, max 100 records/page, 31-day range, UUID cursor, integrity verification and fail-closed SUCCESS/FAILURE export auditing. PR [#98](https://github.com/helloinnovators4/ulms/pull/98) merged as `b5f7ab4d03fd0191ca8bba6098357e90b971cfac`; CI run [46363658736](https://github.com/helloinnovators4/ulms/actions/runs/46363658736) passed all six gates. |
| Phase 43 | IMPLEMENTED FOUNDATION — MERGED | Tenant-scoped gradebook assessment list/create/open and draft-score entry; strict migration `202611300001`; trusted course-offering/enrolment targets; deny-by-default policy authorization and tenant audit. PR [#100](https://github.com/helloinnovators4/ulms/pull/100) merged as `27b3977fc3aa562fcddb2fd44e94ba0c3e64bc17`; CI run [46366668170](https://github.com/helloinnovators4/ulms/actions/runs/46366668170) passed all six gates. DOC-056 and DOC-057 remain FOUNDATION ONLY. |
| Phase 44 | IMPLEMENTED UI FOUNDATION — MERGED | Authenticated academic gradebook workspace UI for assessment listing/setup/opening and draft score entry; bearer/tenant headers, response validation, accessible status/error feedback and UI tests. PR [#102](https://github.com/helloinnovators4/ulms/pull/102) merged as `d0597928d182ccad37a1d79e1c19ef021009e23c`; CI run [46367920357](https://github.com/helloinnovators4/ulms/actions/runs/46367920357) passed all six gates. Module counts unchanged. |

## Roadmap phase execution

| Roadmap stage | Execution status | Evidence / limitation |
|---|---|---|
| Phases 01–08: tenant-safe database, OIDC/membership, deny-by-default authorization, trusted tenant context, migration governance, tenant audit, security-event instrumentation and platform authentication audit | IMPLEMENTED FOUNDATION; INTEGRATED STACK MERGED TO MAIN; LIVE ENVIRONMENT ACCEPTANCE PENDING | Phase records and CI evidence are in the execution closure register. Does not represent complete functional modules. |
| Phase 09: failed membership-selection audit | IMPLEMENTED AND RECONCILED | Competing variants were reconciled; the authoritative additive migration is retained. |
| Phases 10–12: separate migration identity, request-scoped tenant isolation verification and effective MongoDB audit privilege verification | IMPLEMENTED; LIVE ENVIRONMENT EVIDENCE PENDING | Automated checks exist; effective production privilege verification and operational evidence remain open. |
| Phase 13: MAC/MAD privileged-action audit foundation | IMPLEMENTED FOUNDATION | At the Phase 13 boundary no MAC/MAD UI or routes existed; later Phase 21/23 work delivers limited MAC demo-data API and console foundations, not complete administration. |
| Phase 14: platform admin authorization and approval gates | IMPLEMENTED FOUNDATION | Opt-in guard and internal authorization services; no privileged routes were enabled at this phase boundary. Later Phase 21 adds limited authenticated MAC demo-data routes; the global platform-admin guard remains opt-in. |
| Phase 15: approval issuance and decision state machine | IMPLEMENTED FOUNDATION; PHASE 18 AUDIT COUPLING DELIVERED | Internal service and request/decision/rejection/consumption transactional audit coupling exist; route and live-environment acceptance remain open. |
| Phase 16: platform administrator grant lifecycle | IMPLEMENTED FOUNDATION | Dual-approved issue/suspend/revoke/renew services and transactional mutation-success audit. Phase 20 adds the internal read-only grant inventory foundation; bootstrap, broader trusted targets, complete protected admin routes and live environment acceptance remain open. |
| Phase 17: MAC demo-data governance | IMPLEMENTED FOUNDATION | Isolated synthetic fixtures, MAC-oriented dataset inventory and approved enable/disable, hide/unhide and remove operations with transactional audit. Phase 21 adds limited demo-data API routes; Phase 23 adds a limited console UI shell. Production demo data remains refused. |
| Phase 18: platform approval audit coupling | IMPLEMENTED FOUNDATION | Request, approve, reject and consume state transitions are transactionally coupled to integrity-protected audit evidence; no Phase 18-specific routes/UI; live MongoDB acceptance remains open. |
| Phase 19 | DESIGN FOUNDATION MERGED INTO MAIN | PR #22 was included in the final Phase 01–20 promotion; CI passed. It defines fail-closed out-of-band bootstrap/rotation controls only; no executable bootstrap, grants, routes or operational acceptance. |
| Phase 20 | IMPLEMENTED FOUNDATION MERGED INTO MAIN | Internal read-only grant inventory with recent MFA, `platform.grant.manage`, bounded filters, stable cursor pagination, explicit metadata projection, derived expiry status, audited access, and strict migration `202611290008`. PR #24 merged; CI passed. No route/UI; live database and operational acceptance remain open. |
| Phase 21 | IMPLEMENTED FOUNDATION MERGED INTO MAIN | Authenticated MAC demo-data API for metadata inventory, independent approval requests/decisions, create, enable/disable, hide/unhide and remove. PR #26 merged; CI run [46233931980](https://github.com/helloinnovators4/ulms/actions/runs/46233931980) passed. Phase 23 later adds a limited MAC console UI shell; tenant fixture consumer and live environment acceptance remain open. |
| Phase 22 | IMPLEMENTED FOUNDATION MERGED INTO MAIN | MAC-authorized standard synthetic fixture-template endpoint with recent MFA, `platform.demo_data.read`, success/denial audit, fresh dataset ID and no-persistence behavior; four deterministic fictional records. PR #28 merged; CI run [46238250249](https://github.com/helloinnovators4/ulms/actions/runs/46238250249) passed. No automatic seeding; Phase 23 later adds a limited MAC console UI shell. |
| Phase 23 | IMPLEMENTED UI FOUNDATION MERGED INTO MAIN | Responsive MAC demo-data console shell with metadata inventory, standard fixture preview, independent approval workflow, and approved enable/disable, hide/unhide and remove controls. PR #31 merged; CI run [46238780992](https://github.com/helloinnovators4/ulms/actions/runs/46238780992) passed. Bearer token was initially supplied by an in-memory prop; Phase 24 later adds the integrated OIDC web session provider. Complete MAC navigation and full platform workflows remain outstanding. |
| Phase 24 | IMPLEMENTED FOUNDATION MERGED INTO MAIN | Public-client OIDC Authorization Code + PKCE, issuer discovery, state/nonce validation, JWKS-backed ID-token signature/claim verification, memory-only access-token lifecycle and MAC console sign-in/sign-out. PR #34 merged as `6ceda318aeb1ae7737913af8a0291e6abffb9611`; CI run [46242258083](https://github.com/helloinnovators4/ulms/actions/runs/46242258083) passed docs:check, lint, typecheck, tests and build. Production IdP registration, live IdP/MongoDB acceptance, upstream logout, refresh-token lifecycle and complete MAC workflows remain open. |
| Phase 25 | IMPLEMENTED FOUNDATION MERGED INTO MAIN | MAC/tenant workspace navigation; authenticated tenant fixture consumer; verified active membership; enabled/visible TEST/SANDBOX dataset gate; deny-by-default tenant policy check; tenant audit evidence; read-only response with no writes to institutional collections. PR #35 merge commit `d00b87f35a15b4a47465ecc3bbb58127c6cd39b1`; CI run [46249691462](https://github.com/helloinnovators4/ulms/actions/runs/46249691462) passed all six stages. Phase 26 supplies the read-only tenant-scoped policy provider; live MongoDB/IdP and controlled policy provisioning remain open. |
| Phase 26 | IMPLEMENTED FOUNDATION MERGED INTO MAIN | Strict tenant-scoped policy registry and read-only tenant/action/resource/effective-window lookup; migration `202611290009`; deny-by-default and deny-overrides preserved. PR #36 merge commit `8975b44475bcc7ab8218b443bef3f2f3dba30acc`; CI run [46265708543](https://github.com/helloinnovators4/ulms/actions/runs/46265708543) passed all six stages. Controlled policy provisioning and live MongoDB/IdP acceptance remain open. |
| Phase 27 | IMPLEMENTED FOUNDATION MERGED INTO MAIN | Trusted target loader accepts only dataset identifiers, derives tenant from verified request context and authorization attributes from persisted enabled/visible TEST/SANDBOX data; hardens policy validator equivalence and DENY priority before bounded lookup. PR #38 merged as `b5b464a9c1f04c3eb91dbc28e4459340914a3098`; CI run [46266971663](https://github.com/helloinnovators4/ulms/actions/runs/46266971663) passed all six gates. |
| Phase 28 | IMPLEMENTED FOUNDATION MERGED INTO MAIN | Authorization evaluation distinguishes SUCCESS, DENIED and FAILURE; provider/evaluation failures are durably audited as FAILURE and return HTTP 503, while ordinary policy denials remain HTTP 403. Existing boolean API and fail-closed behavior are preserved. PR #44 merged as `ad0889dda65baf8e398e40d5c76b735f856728bd`; CI run [46267752151](https://github.com/helloinnovators4/ulms/actions/runs/46267752151) passed all six gates. |
| Phase 29 | IMPLEMENTED FOUNDATION MERGED INTO MAIN | Adds `loadCurrentMembershipTarget()`, using only verified actor/tenant context; requires exactly one active persisted membership, exact membership-ID and role parity, and valid effective windows. No caller-selected membership or write operation. PR #49 merged as `904230ba88a8f52844611959645cab81ee07c6f3`; CI run [46268428138](https://github.com/helloinnovators4/ulms/actions/runs/46268428138) passed all six gates. |
| Phase 30 | IMPLEMENTED FOUNDATION MERGED INTO MAIN | Platform-admin authorization distinguishes SUCCESS, DENIED and FAILURE; integrity-protected denial/failure audit; HTTP 403/503 separation; strict additive migration `202611290010` preflights existing records and extends only the platform-admin validator branch; malformed runtime operation, target-type and clock values are denied before database access. PR #58 merged as `3352b5cc1287f3cfc7c3eef195a14a5dc8442b57`; CI run [46269672049](https://github.com/helloinnovators4/ulms/actions/runs/46269672049) passed all six gates. PR #65 merged the runtime-input hardening as `0d403ff4d8bc862bcf370dd0ed117a2244ba148d`; CI run [46270422461](https://github.com/helloinnovators4/ulms/actions/runs/46270422461) passed all six stages. |
| Phase 31 | IMPLEMENTED FOUNDATION MERGED INTO MAIN | Adds `GET /platform/mad/overview`, protected by verified OIDC, recent MFA and `audit.read`; server-defined singleton target; bounded read-only aggregate counts for platform grants, approvals, tenant memberships, MAC demo datasets and platform-admin audit outcomes; reads are audited and failures return HTTP 503. No mutation routes or raw records. PR #71 merged as `ae3fc34f4591c9613212b1b50103d19d6c3a8d0f`; CI run [46271437105](https://github.com/helloinnovators4/ulms/actions/runs/46271437105) passed all six gates. |
| Phase 32 | IMPLEMENTED UI FOUNDATION MERGED INTO MAIN | Adds an authenticated MAD web workspace using the in-memory OIDC token and only `GET /api/platform/mad/overview`; validates safe aggregate counts/timestamp and renders platform grants, approvals, memberships, MAC demo-data lifecycle/environment counts and platform-admin outcomes. Handles no-session, 401/403, 503 and malformed responses; refresh remains GET-only. No raw records or mutation controls. PR #73 merged as `28a9f7de167e81b86de6982d4c0583e4d43f8b84`; CI run [46274552174](https://github.com/helloinnovators4/ulms/actions/runs/46274552174) passed all six gates. |
| Phase 33 | IMPLEMENTED FOUNDATION MERGED INTO MAIN | Requires `TenantScopedCollection` construction to receive an established `TenantRequestContext`, derives tenant scope from that context, and rejects raw tenant-string/unestablished-context construction. Factory and repository regression tests added. No new tenant routes or academic domain schemas. PR #77 merged as `748ef24f7b5d94eebd91f447c7ea17569f0e418e`; CI runs [46275558999](https://github.com/helloinnovators4/ulms/actions/runs/46275558999) and [46275574726](https://github.com/helloinnovators4/ulms/actions/runs/46275574726) passed all six gates. |
| Phase 34 | IMPLEMENTED FOUNDATION MERGED INTO MAIN | Strict tenant-owned institutional resource registry, migration `202611290011`, verified-context-bound read-only target loading and allowlisted attributes. PR #80 merged as `18b8d12dfa17eddd5e8f7e0aed8e76f0bc8a4b0f`; CI run [46286979543](https://github.com/helloinnovators4/ulms/actions/runs/46286979543) passed all six gates. Live MongoDB migration/privilege and institutional workflow acceptance remain open. |
| Phase 35 | IMPLEMENTED FOUNDATION MERGED INTO MAIN | Validate every persisted tenant policy rule and fail closed on malformed policy data; PR #82 merged as `f77576c0211fdba96d0218de3c370920379cedf3`; CI run [46288069983](https://github.com/helloinnovators4/ulms/actions/runs/46288069983) passed all six gates. Broader MAD metrics/alerting, controlled policy provisioning, functional academic domain workflows and live operational acceptance remain. |
| Phase 36 | IMPLEMENTED FOUNDATION MERGED INTO MAIN | Internal MAC-only policy change approval and exact-payload-bound tenant policy replacement; transactionally coupled success audit; PR #83 merged as `b396bcffbd365341c05ef94cd93cd6c1add51b32`; CI runs [46297080749](https://github.com/helloinnovators4/ulms/actions/runs/46297080749) and [46297113475](https://github.com/helloinnovators4/ulms/actions/runs/46297113475) passed all six gates. No new public route or automatic seed. |
| Phase 37 | IMPLEMENTED FOUNDATION — MERGED INTO MAIN | OIDC-authenticated MAC-only policy approval request, policy-scoped independent approval decision and exact approved policy application; PR #86 merged as `c98b217cb384f3b92e5232fb9071e470e66f1640`; CI runs [46298673383](https://github.com/helloinnovators4/ulms/actions/runs/46298673383) and [46298679596](https://github.com/helloinnovators4/ulms/actions/runs/46298679596) passed all six gates. No tenant-facing mutation API. |
| Phase 38 | IMPLEMENTED FOUNDATION — MERGED INTO MAIN | Authenticated MAC policy-management workspace; request approval, independent administrator decision and exact-payload apply using the Phase 37 API. PR #87 merged as `7e16a218e729ad59da52f5b83f13ac1c0efb86e1`; CI runs [46357622836](https://github.com/helloinnovators4/ulms/actions/runs/46357622836) and [46357640034](https://github.com/helloinnovators4/ulms/actions/runs/46357640034) passed all six gates. DOC-070 remains FOUNDATION ONLY. |
| Phase 39 | IMPLEMENTED FOUNDATION — MERGED INTO MAIN | Typed SUCCESS/DENIED/FAILURE for MAC demo-data inventory/template and platform grant inventory; exact target attribution; fail-closed audit persistence; tests for denial, MFA, provider and database failures. PR [#90](https://github.com/helloinnovators4/ulms/pull/90) merged as `8df2c561e3768b29d90839a83f37a7dcecf9cf1f`; CI run [46358699899](https://github.com/helloinnovators4/ulms/actions/runs/46358699899) passed dependency installation, docs:check, lint, typecheck, tests and production build. CL-025 remains IN PROGRESS. |
| Phase 40 | IMPLEMENTED FOUNDATION — MERGED INTO MAIN | Bounded MAC platform audit read API/UI; 31-day range, max 100 records/page, UUID cursor, integrity verification and fail-closed audit-of-audit. PR #92 merged as `c9becef8bc96c2416afe4eec0a55bb4c2ab9e055`; CI run [46360163382](https://github.com/helloinnovators4/ulms/actions/runs/46360163382) passed all six gates. Broader CL-025 coverage remains open. |
| Phase 41 | IMPLEMENTED FOUNDATION — MERGED INTO MAIN | Propagate server-generated request correlation IDs into both SUCCESS and FAILURE audit-read evidence; regression coverage added. PR [#94](https://github.com/helloinnovators4/ulms/pull/94) merged as `ae91870a05bab9ca19837395cee780bdba23bc7f`; CI run [46362062331](https://github.com/helloinnovators4/ulms/actions/runs/46362062331) passed all six gates. |
| Phase 42 | IMPLEMENTED FOUNDATION — MERGED | Bounded MAC audit export with `audit.export`, recent MFA, one-time independent approval, max 100 records/page, 31-day range, UUID cursor, integrity verification and fail-closed SUCCESS/FAILURE export auditing. PR [#98](https://github.com/helloinnovators4/ulms/pull/98) merged as `b5f7ab4d03fd0191ca8bba6098357e90b971cfac`; CI run [46363658736](https://github.com/helloinnovators4/ulms/actions/runs/46363658736) passed all six gates. |


**Pull request governance:** PRs #1, #23–#29, #31–#38, #40–#41, #44, #47–#49, #51, #53, #55, #58, #61, #65, #67, #71–#75, #77 and #80 are merged into `main`; PRs #30, #39, #42–#46, #50, #54, #56, #57, #59, #60, #62, #63 and #66 were closed as superseded; PRs #2–#12 and #14–#21 were merged into their immediate stacked base branches in dependency order; PR #22 was included in the Phase 01–20 promotion. PR #13 and stale Phase 36 extension PR #85 were closed as superseded. Phase 37 PR #86, Phase 38 PR #87, Phase 39 PR #90 and Phase 40 PR #92 are merged. Phase 21 PR #26, Phase 22 PR #28 and Phase 23 PR #31 passed docs:check, lint, typecheck, tests and build. Phase 24 PR #34 merged as `6ceda318aeb1ae7737913af8a0291e6abffb9611`; CI run [46242258083](https://github.com/helloinnovators4/ulms/actions/runs/46242258083) passed all six stages. Phase 25 PR #35 merged as `d00b87f35a15b4a47465ecc3bbb58127c6cd39b1`; CI run [46249691462](https://github.com/helloinnovators4/ulms/actions/runs/46249691462) passed all six stages. Phase 26 PR #36 merged as `8975b44475bcc7ab8218b443bef3f2f3dba30acc`; CI run [46265708543](https://github.com/helloinnovators4/ulms/actions/runs/46265708543) passed all six stages. Documentation reconciliation PR #37 merged as `daabd2949e6f07d6e2ff2da0dfcd6c3b3a4e8fe5`. Phase 27 PR #38 merged as `b5b464a9c1f04c3eb91dbc28e4459340914a3098`; CI run [46266971663](https://github.com/helloinnovators4/ulms/actions/runs/46266971663) passed all six stages. Phase 28 PR #44 merged as `ad0889dda65baf8e398e40d5c76b735f856728bd`; CI run [46267752151](https://github.com/helloinnovators4/ulms/actions/runs/46267752151) passed all six gates. Phase 29 PR #49 merged as `904230ba88a8f52844611959645cab81ee07c6f3`; CI run [46268428138](https://github.com/helloinnovators4/ulms/actions/runs/46268428138) passed all six gates. This is not a production deployment or live-environment acceptance.

## Status interpretation

- IMPLEMENTED FOUNDATION: code and automated tests exist for the stated enabling capability; remaining acceptance boundaries are explicitly retained.
- OPEN / IN PROGRESS / BLOCKED: work-package state is governed by the execution closure register, not inferred from phase numbering.
- MODULE COMPLETE: reserved for a functional module with approved scope, implementation, tests, security and integration evidence, operational readiness where applicable, and acceptance. No DOC-049–DOC-080 module meets this criterion at this snapshot.
- CI PASS: proves only the checks executed by that workflow on that commit. It does not prove live MongoDB privilege configuration, production IdP semantics, successful deployment, module acceptance or production readiness.

This snapshot supersedes no source requirements or closure-item status. It supplements the roadmap with an evidence-based execution and module-delivery view. Refresh it whenever a phase or module changes state.


## Implementation roadmap execution snapshot — 2026-11-30

- Phases 01–56: merged enabling platform/security and initial academic-domain foundations; Phases 43–55 deliver gradebook/results and immutable snapshot foundations; Phase 56 adds a trusted student identity projection. None is a complete academic or student-record module. Phase 33 PR [#77](https://github.com/helloinnovators4/ulms/pull/77) merged as `748ef24f7b5d94eebd91f447c7ea17569f0e418e`; CI runs [46275558999](https://github.com/helloinnovators4/ulms/actions/runs/46275558999) and [46275574726](https://github.com/helloinnovators4/ulms/actions/runs/46275574726) passed all six gates.
- Phase 29: MERGED. PR [#49](https://github.com/helloinnovators4/ulms/pull/49), merge commit `904230ba88a8f52844611959645cab81ee07c6f3`; CI run [46268428138](https://github.com/helloinnovators4/ulms/actions/runs/46268428138) passed all six gates. Adds trusted current-membership target loading with persisted actor/tenant/membership/role/effective-window checks.
- Phase 30: MERGED. PR [#58](https://github.com/helloinnovators4/ulms/pull/58), merge commit `3352b5cc1287f3cfc7c3eef195a14a5dc8442b57`; CI run [46269672049](https://github.com/helloinnovators4/ulms/actions/runs/46269672049) passed all six gates. Adds typed platform-admin SUCCESS/DENIED/FAILURE decisions, guard-level success/denial/failure audit, HTTP 403/503 separation and strict platform audit schema migration `202611290010`.
- Phase 31: MERGED. PR [#71](https://github.com/helloinnovators4/ulms/pull/71), merge commit `ae3fc34f4591c9613212b1b50103d19d6c3a8d0f`; CI run [46271437105](https://github.com/helloinnovators4/ulms/actions/runs/46271437105) passed all six gates. Adds protected, read-only MAD aggregate overview with static target, bounded counts and audited fail-closed reads.
- Phase 32: MERGED. PR [#73](https://github.com/helloinnovators4/ulms/pull/73), merge commit `28a9f7de167e81b86de6982d4c0583e4d43f8b84`; CI run [46274552174](https://github.com/helloinnovators4/ulms/actions/runs/46274552174) passed all six gates. Adds the protected MAD aggregate overview UI.
- Phase 33: MERGED. PR [#77](https://github.com/helloinnovators4/ulms/pull/77), merge commit `748ef24f7b5d94eebd91f447c7ea17569f0e418e`; CI runs [46275558999](https://github.com/helloinnovators4/ulms/actions/runs/46275558999) and [46275574726](https://github.com/helloinnovators4/ulms/actions/runs/46275574726) passed all six gates. Tenant-scoped MongoDB collections now derive tenant scope only from an established request context; raw tenant-string construction is rejected.
- Phase 34: MERGED. PR [#80](https://github.com/helloinnovators4/ulms/pull/80), merge commit `18b8d12dfa17eddd5e8f7e0aed8e76f0bc8a4b0f`; CI run [46286979543](https://github.com/helloinnovators4/ulms/actions/runs/46286979543) passed all six gates. Adds a strict tenant-owned institutional resource registry, migration `202611290011`, verified-context-bound read-only lookup and allowlisted authorization attributes. Live MongoDB migration/privilege, production IdP/MFA and institutional workflow acceptance remain open.
- Phase 35: MERGED. PR [#82](https://github.com/helloinnovators4/ulms/pull/82), merge commit `f77576c0211fdba96d0218de3c370920379cedf3`; CI run [46288069983](https://github.com/helloinnovators4/ulms/actions/runs/46288069983) passed all six gates. Every persisted policy row is validated before matching; malformed rules produce typed FAILURE and cannot be silently ignored beside an ALLOW rule.
- Phase 36: MERGED. PR [#83](https://github.com/helloinnovators4/ulms/pull/83), merge commit `b396bcffbd365341c05ef94cd93cd6c1add51b32`; CI runs [46297080749](https://github.com/helloinnovators4/ulms/actions/runs/46297080749) and [46297113475](https://github.com/helloinnovators4/ulms/actions/runs/46297113475) passed all six gates. Adds the internal MAC-only approved tenant policy provisioning service, SHA-256 complete-payload binding and transactionally coupled replacement/audit.
- Phase 37: MERGED. PR [#86](https://github.com/helloinnovators4/ulms/pull/86), merge commit `c98b217cb384f3b92e5232fb9071e470e66f1640`; CI runs [46298673383](https://github.com/helloinnovators4/ulms/actions/runs/46298673383) and [46298679596](https://github.com/helloinnovators4/ulms/actions/runs/46298679596) passed all six gates. Adds OIDC-authenticated MAC-only policy approval, policy-scoped independent decision and exact approved policy application endpoints; no tenant-facing mutation API, grant bootstrap or automatic policy seeding.
- Phase 38: MERGED. PR [#87](https://github.com/helloinnovators4/ulms/pull/87), merge commit `7e16a218e729ad59da52f5b83f13ac1c0efb86e1`; CI runs [46357622836](https://github.com/helloinnovators4/ulms/actions/runs/46357622836) and [46357640034](https://github.com/helloinnovators4/ulms/actions/runs/46357640034) passed all six gates. Adds authenticated MAC policy request, independent decision and exact-payload apply UI.
- Phase 39: MERGED. PR [#90](https://github.com/helloinnovators4/ulms/pull/90), merge commit `8df2c561e3768b29d90839a83f37a7dcecf9cf1f`; CI run [46358699899](https://github.com/helloinnovators4/ulms/actions/runs/46358699899) passed all six gates. CL-050 distinguishes DENIED from FAILURE and records exact-target evidence for MAC demo-data/template and platform grant inventory reads.
- Phase 40: MERGED. PR [#92](https://github.com/helloinnovators4/ulms/pull/92), merge commit `c9becef8bc96c2416afe4eec0a55bb4c2ab9e055`; CI run [46360163382](https://github.com/helloinnovators4/ulms/actions/runs/46360163382) passed all six gates. Adds bounded integrity-verified MAC audit reads with fail-closed audit-of-audit.
- Phase 41: MERGED. PR [#94](https://github.com/helloinnovators4/ulms/pull/94), merge commit `ae91870a05bab9ca19837395cee780bdba23bc7f`; CI run [46362062331](https://github.com/helloinnovators4/ulms/actions/runs/46362062331) passed all six gates. Adds server-generated request correlation to SUCCESS and FAILURE audit-read evidence.
- Phase 42: MERGED. PR [#98](https://github.com/helloinnovators4/ulms/pull/98), merge commit `b5f7ab4d03fd0191ca8bba6098357e90b971cfac`; CI run [46363658736](https://github.com/helloinnovators4/ulms/actions/runs/46363658736) passed all six gates. Adds bounded MAC audit export with approval separation and fail-closed evidence.
- Phase 43: MERGED. PR [#100](https://github.com/helloinnovators4/ulms/pull/100), merge commit `27b3977fc3aa562fcddb2fd44e94ba0c3e64bc17`; CI run [46366668170](https://github.com/helloinnovators4/ulms/actions/runs/46366668170) passed all six gates. Adds tenant-scoped assessment setup/opening and draft grade-entry foundation.
- Phase 44: MERGED. PR [#102](https://github.com/helloinnovators4/ulms/pull/102), merge commit `d0597928d182ccad37a1d79e1c19ef021009e23c`; CI run [46367920357](https://github.com/helloinnovators4/ulms/actions/runs/46367920357) passed all six gates. Adds authenticated gradebook assessment/score-entry workspace UI; module counts unchanged.
- Phase 45: MERGED. PR [#104](https://github.com/helloinnovators4/ulms/pull/104), merge commit `5f78026989f8f21efb0c66ab42d44ae121a019a1`; CI run [46368723831](https://github.com/helloinnovators4/ulms/actions/runs/46368723831) passed all six gates. Adds trusted active-enrolment roster reads, a dedicated permission and privacy-safe grade-entry selection; module counts unchanged.
- Phase 46: MERGED. PR [#106](https://github.com/helloinnovators4/ulms/pull/106), merge commit `b94d6a77e112e1385132955c667e28a640cd10f3`; CI run [46369940780](https://github.com/helloinnovators4/ulms/actions/runs/46369940780) passed all six gates. Adds completeness-gated submission, independent moderation, revision and approved-only publication; module counts unchanged.
- Phase 47: MERGED. PR [#108](https://github.com/helloinnovators4/ulms/pull/108), merge commit `39ad029fe5e4f662e0b41fea44d72846ff11f8d4`; CI run [46370784387](https://github.com/helloinnovators4/ulms/actions/runs/46370784387) passed all six gates. Adds results review, independent moderation and publication UI; module counts unchanged.
- Phase 48: MERGED. PR [#111](https://github.com/helloinnovators4/ulms/pull/111), merge commit `d9cf9885b342505a78166ca77c9fe3e37090418e`; CI run [46374288173](https://github.com/helloinnovators4/ulms/actions/runs/46374288173) passed all six gates. Adds weighted course-result calculation from published assessments with exact weight and active-roster completeness validation; module counts unchanged.
- Phase 49: MERGED. PR [#113](https://github.com/helloinnovators4/ulms/pull/113), merge commit `e89355ef447dccc321c23cbbba09183417823854`; CI runs [46374934803](https://github.com/helloinnovators4/ulms/actions/runs/46374934803) and [46374942087](https://github.com/helloinnovators4/ulms/actions/runs/46374942087) passed all six gates. Adds the privacy-safe weighted course-results panel to the approved Academic Gradebook workspace; clears result data on tenant/course context changes; module counts unchanged.
- Phase 50: MERGED. PR [#115](https://github.com/helloinnovators4/ulms/pull/115), merge commit `6f617c629e2bd05d8910072c740177daf752c1fb`; CI run [46376197059](https://github.com/helloinnovators4/ulms/actions/runs/46376197059) passed all six gates. Adds immutable tenant-scoped draft grading-scheme versions and strict versioned storage; no result-to-grade mapping or module completion-count change.
- Phase 51: MERGED. PR [#117](https://github.com/helloinnovators4/ulms/pull/117), merge commit `4acc9f8022543e70e7309d9e719c08c3f8fe28d1`; CI run [46376775608](https://github.com/helloinnovators4/ulms/actions/runs/46376775608) passed all six gates. Adds authenticated grading-scheme draft listing/creation and responsive workspace rendering; no result-to-grade mapping or module completion-count change.
- Phase 52: MERGED. PR [#119](https://github.com/helloinnovators4/ulms/pull/119), merge commit `bd3cf3c6ddeabce9229b1d78b084444843badc3d`; CI runs [46377691594](https://github.com/helloinnovators4/ulms/actions/runs/46377691594) and [46377698600](https://github.com/helloinnovators4/ulms/actions/runs/46377698600) passed all six gates. Adds transactional grading-scheme activation/retirement with at most one active version per course offering; module counts unchanged.
- Phase 53: MERGED. PR [#121](https://github.com/helloinnovators4/ulms/pull/121), merge commit `fba748c3d12ed1534b216cbb55be3d8645f30142`; CI runs [46378489706](https://github.com/helloinnovators4/ulms/actions/runs/46378489706) and [46378497731](https://github.com/helloinnovators4/ulms/actions/runs/46378497731) passed all six gates. Maps weighted results through the active versioned institutional grading scheme with provenance; no GPA/CGPA or module completion-count change.
- Phase 54: MERGED. PR [#123](https://github.com/helloinnovators4/ulms/pull/123), merge commit `c9c0b229709a26284fec52e32a760a109d638a0d`; CI runs [46379238342](https://github.com/helloinnovators4/ulms/actions/runs/46379238342) and [46379248450](https://github.com/helloinnovators4/ulms/actions/runs/46379248450) passed all six gates. Adds append-only course-result snapshots with scheme/assessment provenance and integrity verification; no transcript or module completion-count change.
- Phase 55: MERGED. PR [#125](https://github.com/helloinnovators4/ulms/pull/125), merge commit `12dd30e47799d101cb2194bc3476a82ec4054d6a`; CI runs [46379852470](https://github.com/helloinnovators4/ulms/actions/runs/46379852470) and [46379860722](https://github.com/helloinnovators4/ulms/actions/runs/46379860722) passed all six gates. Adds authenticated snapshot creation/history in the approved gradebook UI; no transcript or module completion-count change.
- Phase 56: MERGED. PR [#127](https://github.com/helloinnovators4/ulms/pull/127), merge commit `f35c03f03c520e5edbdb62d6b4b2910382d57547`; CI runs [46381815657](https://github.com/helloinnovators4/ulms/actions/runs/46381815657) and [46381825276](https://github.com/helloinnovators4/ulms/actions/runs/46381825276) passed all required gates. Adds the trusted student identity projection for authorized academic rosters; DOC-052 moves to FOUNDATION ONLY; DOC-056/DOC-057 remain FOUNDATION ONLY.
- Functional/platform modules DOC-049–DOC-080: 32 specified, 0 complete, 7 foundation-only, 25 not started, 32 outstanding. Phase progress does not by itself make a module complete.
- MAC-governed synthetic demo data remains isolated and controlled through approved MAC lifecycle operations: create, enable/disable, hide/unhide and permanent removal. Tenant consumption remains read-only and requires verified membership plus an explicit tenant policy.
- No production readiness, live MongoDB/IdP acceptance, or complete MAC/MAD module delivery is asserted.


---

# Current execution snapshot — 2026-11-30

This execution snapshot supplements the chronological baseline above; it does not rewrite the original product requirements or imply that the programme is complete.

- **Latest merged increment at the snapshot baseline:** Phase 61 — Student Academic History Cursor Pagination, PR [#137](https://github.com/helloinnovators4/ulms/pull/137), merge commit `81ff9419576997dc19f7785fb2b5c54c343c5e4f`.
- **Phase 61 verification:** CI runs [46409296393](https://github.com/helloinnovators4/ulms/actions/runs/46409296393) and [46409306813](https://github.com/helloinnovators4/ulms/actions/runs/46409306813) passed dependency installation, docs:check, lint, typecheck, tests and production build. Follow-up hardening PR [#139](https://github.com/helloinnovators4/ulms/pull/139) also merged and passed all six gates in [CI run 46410190961](https://github.com/helloinnovators4/ulms/actions/runs/46410190961). The implementation adds tenant-scoped keyset continuation, integrity-verified cursor anchors, strict cursor input validation, bounded 100-snapshot API pages and a staff-facing “Load more academic history” action.
- **Current next increment:** Continue Phase 72 — Student Identity Lifecycle and Academic Support beyond the merged revocation slice: institutional identity proofing, correction, transfer, duplicate resolution, audited re-link approval and student correction/appeal workflows remain outstanding. The revocation foundation merged through PR #166; Phases 69, 70 and 71 are merged through PRs #162, #163 and #164. Post-merge main CI run [46448079430](https://github.com/helloinnovators4/ulms/actions/runs/46448079430) passed all six gates; module counts remain 32 total, 0 complete, 7 foundation-only, 25 not started.
- **Functional/platform module delivery:** 32 specified modules; 0 complete, 7 foundation-only, 25 not started. Foundation-only modules are not counted as built or complete. See [ULMS Module Delivery Register](ULMS-Module-Delivery-Register.md).
- **Governance boundary:** MAC (Master Admin Console) controls and configures the platform; MAD (Master Admin Dashboard) provides operational visibility. They remain distinct platform-level interfaces using shared platform services and security/audit foundations.
- **Demo-data boundary:** synthetic demo data remains isolated from production and managed through MAC controls (enable/disable, hide/unhide and remove); no automatic production seeding.
- **Source of current execution truth:** [Execution Closure Register](ULMS-Execution-Closure-Register.md), [Module Delivery Register](ULMS-Module-Delivery-Register.md), and [DOCS index](README.md). Refresh these together when implementation status changes.

## Mainline delivery evidence refresh — 2026-12-01

Current audited main revision: `d271ea160651fc264e7c79622a53cfa9134da674`. PRs #186–#190 are merged. This update records cross-cutting delivery evidence only; it does not change the 32-module acceptance denominator or imply functional-module completion. Tailwind is present as an initial responsive shell foundation; PWA static-shell configuration and build-artifact verification are present; full responsive/accessibility/browser acceptance and offline/device capabilities remain open. The authoritative current file inventory and detailed evidence are in [Audit Closure and Delivery Plan](ULMS-Audit-Closure-and-Delivery-Plan.md) and [Execution Closure Register](ULMS-Execution-Closure-Register.md). Current main CI run [46570203630](https://github.com/helloinnovators4/ulms/actions/runs/46570203630) passed all six repository gates. Canonical module accounting remains 32 specified, 0 complete, 7 foundation-only, 25 not started.
