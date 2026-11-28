# ULMS Source Identifier Reconciliation and No-Omission Register

**Date:** 2026-11-28  
**Repository:** `helloinnovators4/ulms`  
**Status:** Collision identified and fully cross-referenced; canonical DOC-073–DOC-122 specifications remain OPEN

## 1. Executive finding

The supplied material contains two distinct document series that reuse DOC-073–DOC-122 for different subjects:

- The chronological master register assigns these identifiers to AI Gateway, governed agents, marketplace, developer and partner platforms, device integration, billing, engineering, quality assurance, deployment, operations, and ecosystem lifecycle.
- The separate “Remaining Documentation Pack — DOC-073–DOC-122” uses the same identifiers for academic structure, learning, assessment, security, operations, offline synchronization, and service lifecycle.

These are not equivalent documents. The current repository stores the second series as `DOCS/DOC-073.md`–`DOCS/DOC-122.md`; the master register gives those same IDs different canonical titles. A check that only counts headings and links cannot detect this collision.

## 2. Identifier policy

1. **DOC-001–DOC-122** are reserved for the chronological canonical register.
2. The separately numbered pack is identified as **SUPP-DOC-073–SUPP-DOC-122** in indexes, audits, and traceability records.
3. Existing standalone paths `DOCS/DOC-073.md`–`DOCS/DOC-122.md` are legacy source-pack paths. Their content is supplemental, not the canonical documents of the same number.
4. Do not overwrite or discard either series. Any future consolidation must preserve source provenance and be approved.
5. Canonical DOC-073–DOC-122 detailed specifications remain OPEN until authored or explicitly reconciled and accepted.

## 3. Complete 50-document crosswalk

| Canonical ID | Canonical master-register title | Supplemental ID | Supplemental source-pack title | Disposition |
|---|---|---|---|---|
| DOC-073 | AI Gateway Functional Specification | SUPP-DOC-073 | Academic Structure and Institutional Governance | Supplemental content retained; canonical detail OPEN |
| DOC-074 | Governed Agents and Automation Specification | SUPP-DOC-074 | Academic Calendar and Term Management | Supplemental content retained; canonical detail OPEN |
| DOC-075 | Marketplace and Extension Distribution | SUPP-DOC-075 | Curriculum and Program Management | Supplemental content retained; canonical detail OPEN |
| DOC-076 | Developer Platform and API Management | SUPP-DOC-076 | Course Catalog and Course Lifecycle | Supplemental content retained; canonical detail OPEN |
| DOC-077 | Partner Platform and Provider Onboarding | SUPP-DOC-077 | Enrollment, Registration, and Rosters | Supplemental content retained; canonical detail OPEN |
| DOC-078 | Device Platform and Hardware Integration | SUPP-DOC-078 | Learning Delivery and Course Spaces | Supplemental content retained; canonical detail OPEN |
| DOC-079 | Global Tenant Provisioning and Lifecycle Management | SUPP-DOC-079 | Learning Content and Activity Management | Supplemental content retained; canonical detail OPEN |
| DOC-080 | Platform Billing, Entitlements, and Usage Metering | SUPP-DOC-080 | Assessment and Examination Management | Supplemental content retained; canonical detail OPEN |
| DOC-081 | Repository Structure and Monorepo Strategy | SUPP-DOC-081 | Gradebook, Results, and Academic Records | Supplemental content retained; canonical detail OPEN |
| DOC-082 | Frontend Engineering Standards | SUPP-DOC-082 | Attendance and Participation | Supplemental content retained; canonical detail OPEN |
| DOC-083 | Backend Engineering Standards | SUPP-DOC-083 | Student Progression, Completion, and Graduation | Supplemental content retained; canonical detail OPEN |
| DOC-084 | MongoDB Migration and Index Management | SUPP-DOC-084 | Learning Support and Student Case Management | Supplemental content retained; canonical detail OPEN |
| DOC-085 | API Implementation and Contract Testing | SUPP-DOC-085 | Messaging and Course Discussions | Supplemental content retained; canonical detail OPEN |
| DOC-086 | Event Processing and Worker Implementation | SUPP-DOC-086 | Notifications and User Preferences | Supplemental content retained; canonical detail OPEN |
| DOC-087 | Authentication and Authorization Implementation | SUPP-DOC-087 | Timetabling and Scheduling | Supplemental content retained; canonical detail OPEN |
| DOC-088 | Frontend State and Data Management | SUPP-DOC-088 | Resource and Facility Booking | Supplemental content retained; canonical detail OPEN |
| DOC-089 | Offline Synchronization Implementation | SUPP-DOC-089 | Integration Catalog and Provider Adapters | Supplemental content retained; canonical detail OPEN |
| DOC-090 | Extension SDK and Module Development Guide | SUPP-DOC-090 | Standards and Interoperability | Supplemental content retained; canonical detail OPEN |
| DOC-091 | CI/CD and GitHub Actions Specification | SUPP-DOC-091 | Tenant Lifecycle and Isolation | Supplemental content retained; canonical detail OPEN |
| DOC-092 | Environment Configuration and Secret Management | SUPP-DOC-092 | Identity, Authentication, and Session Management | Supplemental content retained; canonical detail OPEN |
| DOC-093 | Infrastructure as Code and Deployment Automation | SUPP-DOC-093 | Authorization, RBAC, and ABAC | Supplemental content retained; canonical detail OPEN |
| DOC-094 | Coding Standards and Pull Request Workflow | SUPP-DOC-094 | MAC and MAD Administration | Supplemental content retained; canonical detail OPEN |
| DOC-095 | Quality Assurance Strategy | SUPP-DOC-095 | Audit, Evidence, and Administrative Accountability | Supplemental content retained; canonical detail OPEN |
| DOC-096 | Unit, Integration, and Contract Testing | SUPP-DOC-096 | Privacy, Consent, and Data Governance | Supplemental content retained; canonical detail OPEN |
| DOC-097 | End-to-End Testing Strategy | SUPP-DOC-097 | Security Threat Model and Controls | Supplemental content retained; canonical detail OPEN |
| DOC-098 | Tenant Isolation and Security Testing | SUPP-DOC-098 | Secure Development and Dependency Management | Supplemental content retained; canonical detail OPEN |
| DOC-099 | Performance and Load Testing | SUPP-DOC-099 | API Design and Contract Governance | Supplemental content retained; canonical detail OPEN |
| DOC-100 | Offline and Synchronization Testing | SUPP-DOC-100 | Data Model, Indexing, and Migration Governance | Supplemental content retained; canonical detail OPEN |
| DOC-101 | Accessibility and Usability Testing | SUPP-DOC-101 | Backup, Restore, and Disaster Recovery | Supplemental content retained; canonical detail OPEN |
| DOC-102 | AI and Agent Safety Testing | SUPP-DOC-102 | Observability and Service Health | Supplemental content retained; canonical detail OPEN |
| DOC-103 | Disaster Recovery and Backup Validation | SUPP-DOC-103 | Incident Response and Security Operations | Supplemental content retained; canonical detail OPEN |
| DOC-104 | User Acceptance Testing | SUPP-DOC-104 | Performance, Capacity, and Resilience | Supplemental content retained; canonical detail OPEN |
| DOC-105 | Production Readiness Review | SUPP-DOC-105 | Accessibility and Inclusive Design | Supplemental content retained; canonical detail OPEN |
| DOC-106 | Environment and Release Management | SUPP-DOC-106 | Localization, Time, and Regionalization | Supplemental content retained; canonical detail OPEN |
| DOC-107 | Production Deployment Runbook | SUPP-DOC-107 | AI Gateway and Model Provider Governance | Supplemental content retained; canonical detail OPEN |
| DOC-108 | Monitoring, Alerting, and Incident Response | SUPP-DOC-108 | Governed Agents and Tool Execution | Supplemental content retained; canonical detail OPEN |
| DOC-109 | Backup, Restore, and Disaster Recovery Runbook | SUPP-DOC-109 | AI Evaluation, Safety, and Monitoring | Supplemental content retained; canonical detail OPEN |
| DOC-110 | Tenant Onboarding and Offboarding | SUPP-DOC-110 | Analytics, Reporting, and Data Products | Supplemental content retained; canonical detail OPEN |
| DOC-111 | Security Operations and Access Reviews | SUPP-DOC-111 | Marketplace and Extension Governance | Supplemental content retained; canonical detail OPEN |
| DOC-112 | Data Retention, Export, and Deletion | SUPP-DOC-112 | Developer Platform and SDK Governance | Supplemental content retained; canonical detail OPEN |
| DOC-113 | Service Level Objectives and Service Level Agreements | SUPP-DOC-113 | Environment and Configuration Management | Supplemental content retained; canonical detail OPEN |
| DOC-114 | Support, Escalation, and Service Desk Procedures | SUPP-DOC-114 | CI/CD and Release Engineering | Supplemental content retained; canonical detail OPEN |
| DOC-115 | Business Continuity and Operational Resilience | SUPP-DOC-115 | Frontend and PWA Delivery | Supplemental content retained; canonical detail OPEN |
| DOC-116 | Marketplace Governance and Extension Certification | SUPP-DOC-116 | Backend Services and Worker Operations | Supplemental content retained; canonical detail OPEN |
| DOC-117 | Developer Documentation and SDK Publishing | SUPP-DOC-117 | MongoDB Operations and Data Protection | Supplemental content retained; canonical detail OPEN |
| DOC-118 | AI Governance and Model Lifecycle Management | SUPP-DOC-118 | Object Storage and File Lifecycle | Supplemental content retained; canonical detail OPEN |
| DOC-119 | Global Expansion and Regional Deployment | SUPP-DOC-119 | Hosting and Cloud Operations | Supplemental content retained; canonical detail OPEN |
| DOC-120 | Technical Debt and Architecture Evolution | SUPP-DOC-120 | Offline Mode, Synchronization, and Device Bridge | Supplemental content retained; canonical detail OPEN |
| DOC-121 | Product Analytics and Continuous Improvement | SUPP-DOC-121 | Quality Assurance, Acceptance, and Readiness Gates | Supplemental content retained; canonical detail OPEN |
| DOC-122 | Long-Term Maintenance and Version Support | SUPP-DOC-122 | Service Lifecycle, Governance, and Continuous Improvement | Supplemental content retained; canonical detail OPEN |

## 4. What this means for completeness

- The chronological register contains 122 canonical entries.
- The detailed content in the colliding source pack is preserved as a separate 50-document supplemental series.
- The canonical detailed content for DOC-073–DOC-122 is not demonstrated by the supplemental pack merely because the numbers match.
- Related architecture or functional content elsewhere in DOC-001–DOC-072 may be linked after requirement-level review, but is not automatically a substitute.
- Requirement extraction counts are not proof of complete semantic decomposition; every statement still requires atomic IDs, ownership, priority, dependencies, design/code/test/evidence links, and disposition.

## 5. Verification boundaries

This reconciliation resolves identifier ambiguity and records every crosswalk pair. It does not claim that all requirements are fully decomposed, that software implements them, or that security, compliance, or production readiness has been verified.

## 6. No-omission rule

Every source document and requirement must remain identifiable, preserved, cross-referenced, assigned a status, and either verified with evidence or explicitly marked OPEN, BLOCKED, DECISION REQUIRED, DEFERRED, or NOT APPLICABLE with authorized rationale. No missing specification may be fabricated to make the register appear complete.
