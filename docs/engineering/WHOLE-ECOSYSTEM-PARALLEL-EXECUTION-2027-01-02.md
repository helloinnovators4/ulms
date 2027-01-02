# ULMS whole-ecosystem parallel execution and repository parity checkpoint — 2 January 2027

**Purpose:** Companion-repository engineering control record. This document records current evidence and the work needed to keep both ULMS repositories aligned without copying incompatible code blindly. It is not a completion claim.

## Governing product scope

ULMS is one autonomous, seamlessly extensible, multi-tenant, multi-dimensional university ecosystem. The delivery target is a complete responsive React/TypeScript/Vite/Tailwind web and PWA frontend, integrated with the NestJS/Fastify API and MongoDB-native persistence.

The 91-module programme advances in parallel across dependency-aware workstreams. The approved dashboard, MAC/MAD design and ten AI product domains are retained. ULMS owns its canonical domain engines, data models, APIs, event contracts, identity/session services, assessment, analytics, credential registry, offline/device synchronization and developer ecosystem. External standards may inform interoperability but must not become core runtime dependencies.

MAC is the privileged platform control plane for tenant lifecycle, configuration, secrets references, hosting and deployment. MAD provides operational visibility. Demo fixtures remain isolated from production.

## Repository evidence at this checkpoint

Repository: https://github.com/helloinnovators4/ulms  
Default branch: `main`  
Audited main commit: `4fc2f88c9589b3c167f1050574d09fbb62da19ae`  
Audited recursive tree: 770 entries.

This repository has a distinct application layout: its API is under `apps/api` and its AI runtime is under `apps/api/src/ai`. It must not be treated as a path-compatible mirror of the newer `developulms/ulms` repository, whose API is under `services/api`.

The companion AI runtime includes ten server-owned product profiles, authenticated tenant-scoped conversation handling, an OpenAI-compatible provider gateway, provider status and usage foundations, opt-in memory and MongoDB migration support. Its own runtime README explicitly identifies the remaining gaps: validated domain connectors; durable worker execution, cancellation, retry and provider streaming; independently tested specialist evaluations and tenant isolation; approval-backed actions with MFA; provider cost/quota/retention/operations; live replica-set and deployed-provider acceptance; and a persistent MAC configuration resolver with secret-manager integration.

The companion module and frontend records do not establish whole-ecosystem live acceptance. Keep module verification evidence separate from route and component presence.

## Ten AI products to preserve

1. Autonomous ULMS Lecturer
2. AI Curriculum & Discovery
3. AI Exams & Assessment
4. AI Admissions
5. AI Programme Matching
6. AI Essay Coach
7. AI Career Intelligence
8. AI Student Support
9. AI Research Intelligence
10. AI Institutional Intelligence

All AI outputs remain advisory drafts. Academic, admissions, grading, progression, financial, employment and institutional decisions remain with authorized human decision-makers.

## Parallel execution workstreams

1. Whole-ecosystem dashboard, navigation, responsive frontend and approved visual parity.
2. Canonical 91-module catalogue, module-specific UI/API coverage and live acceptance.
3. Academic administration: organization, programmes, curriculum, courses, calendars, timetable and enrolment.
4. Learning operations: course spaces, content, assignments, assessment, attendance and collaboration.
5. Grades and records: entry, moderation, publication, transcripts and student self-service.
6. Admissions and student lifecycle: intakes, evidence, authorized review and provisioning.
7. People: student/staff/faculty profiles, responsibilities, assignments and records.
8. Finance: fees, ledgers, payment events, receipts, awards, refunds and reconciliation.
9. Library: catalogue, holdings, digital resources, circulation, reservations and fines.
10. Communications: audience controls, templates, notifications and preferences.
11. Identity/security: OIDC, sessions, MFA, RBAC/ABAC, privileged access, audit and secrets.
12. MongoDB platform: tenant-scoped collections, replica-set transactions, indexes, migrations, outbox/inbox and recovery.
13. MAC/MAD: tenant lifecycle, configuration, demo-data governance, hosting orchestration, deployment and operations.
14. ULMS AI: ten product workflows, provider gateway, validated connectors, worker orchestration, approvals, memory, evaluation and safe UX.
15. PWA/offline/device: IndexedDB, service workers, durable synchronization, conflict handling and device SDK.
16. Integrations/developer ecosystem: adapters, webhooks, events, APIs, SDKs, observability and deployment.

## Repository parity rules

- Keep equivalent product requirements, security invariants, module acceptance criteria and engineering checkpoint evidence synchronized in both repositories.
- Preserve each repository's native package layout, API boundaries, migration history, test runner and established architecture.
- Port a capability by mapping its domain contract, persistence, authorization, audit/outbox behavior, tests and frontend integration—not by copying files solely because names match.
- Compare exact main commits and branch histories before reconciliation. Preserve unique work and resolve semantic conflicts before merging.
- Do not report parity because both repositories contain a similarly named component or document.

## Acceptance and release gates

A module or AI product is **Verified** only when the exact candidate commit passes relevant build/type/lint/test checks; authenticated UI-to-API journeys; tenant-isolation and role/attribute authorization tests; MongoDB transaction/migration checks; audit/outbox integrity; responsive accessible browser tests; security/privacy and failure-path tests; deployment/operations checks; and accountable institutional-owner acceptance.

A provider configuration flag is not provider reachability. A screen is not a workflow. A passing CI run is not production acceptance. Never put provider credentials in repository or browser code.

## Immediate execution priorities

1. Reconcile the companion AI runtime against the newer shared-agent architecture at the contract level, then implement the missing worker, approval, cancellation, streaming and tool boundaries in the native `apps/api/src/ai` structure.
2. Implement authenticated, revisioned MAC configuration and secret-reference resolution with independent production approval, transactionally coupled audit/outbox and strict server-only secret access.
3. Expand domain connectors and product-specific workflows only through verified tenant-scoped services; preserve the human-decision boundary.
4. Bring module-specific frontend workflows, API contracts, authorization, persistence, tests and accessibility to parity in dependency order while continuing parallel module delivery.
5. Keep the approved dashboard, MAC/MAD visual references and ten AI product identities unchanged.
6. Reconcile both repositories against exact commit/tree evidence, maintain separate CI records, and merge only changes whose required checks pass.

## Current outcome

This checkpoint records the companion repository's native architecture and the parity work still required. It does **not** claim that the companion repository is fully synchronized, that any AI product is production-accepted, or that all 91 modules are complete.
