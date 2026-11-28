# ULMS Requirements Traceability Baseline

**Status:** Baseline v0.1 — requirements captured; architecture and implementation require staged validation.  
**Source of truth:** The original ULMS prompt supplied by the product owner.  
**Terminology:** MAC = Master Admin Console; MAD = Master Admin Dashboard.

This document converts every explicit item in the original prompt into traceable requirements. It is not a claim that the product is implemented or production-ready. Each requirement must eventually link to design decisions, code, tests, operational controls, and acceptance evidence.

## 1. Product outcome

Develop an autonomous, seamlessly extensible, multi-tenant, multi-dimensional University Learning Management System (ULMS), with modular multi-card and multi-tab user interfaces. The experience must be clean, clear, and professional. “Autonomous” means governed automation with explicit authorization, auditability, human escalation, and bounded actions—not unrestricted agent access.

## 2. Requirement register

| ID | Original requirement | Traceable implementation area | Minimum acceptance evidence |
|---|---|---|---|
| ULMS-001 | Autonomous | Workflow orchestration; policy engine; governed agents; approvals; audit | Every automated action has identity, policy decision, scope, result, and escalation path; unauthorized actions are denied |
| ULMS-002 | Seamlessly extensible | Modular domain boundaries; versioned contracts; provider adapters; extension points | A new domain/provider can be added without changing unrelated domain contracts; compatibility tests pass |
| ULMS-003 | Multi-tenant | Tenant lifecycle; tenant context; tenant-scoped data and authorization | Cross-tenant access tests deny reads/writes across APIs, workers, files, caches, search, and exports |
| ULMS-004 | Multi-dimensional | Configurable academic/organizational dimensions and dimensions-aware reporting | Tenant-configured hierarchy/dimensions can be represented, queried, and permissioned without hard-coded institution assumptions |
| ULMS-005 | Modular multi-card UI | React component system; dashboard composition; role/task-based cards | Cards are independently permissioned, configurable, accessible, responsive, and testable |
| ULMS-006 | Multi-tabbed UI | Workspace/tab navigation; deep links; state persistence | Tabs support direct navigation, keyboard access, refresh/deep-link behavior, and permission-aware content |
| ULMS-007 | Clean, clear, professional | Design system; UX standards; accessibility; content design | Usability and accessibility review; responsive visual QA; consistent interaction patterns |
| ULMS-008 | React | Frontend application | React app builds, tests, and renders supported routes |
| ULMS-009 | TypeScript (application) | Frontend type system | Strict type checking passes; no unchecked build failures |
| ULMS-010 | Vite | Frontend build/dev toolchain | Reproducible Vite build and documented environment configuration |
| ULMS-011 | Tailwind CSS | Styling system | Tokenized, responsive styles; no conflicting ad-hoc design systems |
| ULMS-012 | Responsive web | Web application | Tested supported viewport sizes and accessible interaction patterns |
| ULMS-013 | PWA experiences | Manifest; service worker; installability; offline behavior | PWA installability and documented offline capability boundaries verified |
| ULMS-014 | Dedicated interfaces for specialised operations | Separate workspaces for high-complexity/privileged tasks | Specialist workflows have explicit entry points, permissions, and task-focused UX |
| ULMS-015 | Node.js | Backend runtime | Runtime version pinned and supported; deployment health checks pass |
| ULMS-016 | TypeScript (backend) | Backend type system | Strict type checking and build checks pass |
| ULMS-017 | NestJS | Backend framework | Domain modules, dependency boundaries, and test harness established |
| ULMS-018 | Fastify adapter | HTTP adapter | Version compatibility pinned; request lifecycle, validation, errors, and performance tested |
| ULMS-019 | Modular business domains | Domain modules/services | Domain ownership, interfaces, and dependency rules documented and enforced |
| ULMS-020 | REST APIs | API layer | Versioned routes, validation, authorization, error model, pagination, and contract tests |
| ULMS-021 | OpenAPI | API contract | OpenAPI generated/maintained in CI; breaking changes detected |
| ULMS-022 | WebSockets | Realtime gateway | Authenticated, tenant-scoped channels; reconnect and authorization tests |
| ULMS-023 | Background workers | Durable job processing | Retry, idempotency, dead-letter handling, monitoring, and tenant context verified |
| ULMS-024 | MongoDB NATIVE | Data platform | MongoDB is the native primary operational database; no silent substitution |
| ULMS-025 | Replica-set production deployment | Production MongoDB topology | Deployment runbook and health checks verify replica-set topology and failover |
| ULMS-026 | Tenant-scoped collections | Data access and collection design | Tenant key/index strategy documented; every tenant-owned query is scoped and tested |
| ULMS-027 | Transactional business workflows | Transaction boundaries and consistency | Business invariants and transaction scopes documented; failure/rollback tests pass |
| ULMS-028 | Controlled indexes | Index lifecycle and performance governance | Indexes are declared, reviewed, migration-managed, and monitored for query plans/cost |
| ULMS-029 | Versioned schema migrations | Migration runner and release process | Ordered, repeatable migrations with compatibility and rollback/forward-recovery plans |
| ULMS-030 | Transactional outbox | Event publication | State changes and outbox records commit atomically; relay is retry-safe and consumers idempotent |
| ULMS-031 | RBAC | Authorization | Role assignments and permission checks tested across APIs, UI, jobs, and admin tools |
| ULMS-032 | ABAC | Authorization policy | Attribute policies are explainable, centrally evaluated, and tested for allow/deny cases |
| ULMS-033 | Tenant isolation | Security architecture | Isolation controls cover data, files, events, cache, search, logs, analytics, and support access |
| ULMS-034 | MFA | Identity | Enrollment, recovery, enforcement policy, and privileged-account requirements tested |
| ULMS-035 | Privileged access controls | Admin access | Just-in-time/least-privilege controls, approval where appropriate, session protection, and audit |
| ULMS-036 | Audit | Audit service | Security and business events are attributable, tamper-resistant by design, access-controlled, and retained per policy |
| ULMS-037 | Secret management | Secret lifecycle | Secrets are not committed or logged; rotation, access scope, and incident response documented |
| ULMS-038 | Provider adapters | Integration architecture | Providers implement stable internal contracts; timeout/retry/circuit-breaker and conformance tests |
| ULMS-039 | Webhooks | Inbound/outbound webhook service | Signature verification, replay protection, retries, delivery status, and tenant scope tested |
| ULMS-040 | Durable events | Event backbone | Event schemas are versioned; delivery semantics, retention, retries, and dead-letter operations documented |
| ULMS-041 | Payment orchestration | Payments domain | Provider-neutral lifecycle, reconciliation, idempotency, refunds, and financial audit tested |
| ULMS-042 | Hosting orchestration | Hosting domain / Cloud & Hosting OS | Provisioning actions are policy-controlled, observable, retry-safe, and tenant-isolated |
| ULMS-043 | Developer APIs | Developer platform | API lifecycle, scopes, quotas, versioning, documentation, and revocation supported |
| ULMS-044 | SDKs | SDK packages | Supported language/runtime matrix, generated contract consistency, examples, and compatibility checks |
| ULMS-045 | IndexedDB | Offline client storage | Local data is scoped, bounded, schema-versioned, and safely cleared on logout/tenant switch |
| ULMS-046 | Service Workers | PWA/offline runtime | Cache policy avoids leaking tenant/private data; update and offline behavior tested |
| ULMS-047 | Durable synchronisation | Sync engine | Offline mutations use stable IDs, retry, conflict handling, ordering rules, and observable status |
| ULMS-048 | ULMS Device SDK | Device integration | Versioned device contract, authentication, capabilities, compatibility, and lifecycle documented |
| ULMS-049 | Local Device Bridge | Local device gateway | Explicit local trust boundary, pairing, permission, secure communication, and failure handling tested |
| ULMS-050 | GitHub | Source control | Repository structure, branch protection, code ownership, and contribution process documented |
| ULMS-051 | GitHub Actions | CI/CD | Automated lint, typecheck, tests, security checks, build, and gated deployment |
| ULMS-052 | Vercel for suitable frontend workloads | Frontend hosting | Suitability boundaries documented; only compatible frontend workloads deployed there |
| ULMS-053 | Persistent application infrastructure | Runtime hosting | Stateful services and durable APIs run on persistent, monitored infrastructure |
| ULMS-054 | Persistent worker infrastructure | Worker hosting | Workers run independently of frontend/serverless request lifetimes and support graceful shutdown |
| ULMS-055 | MongoDB hosting | Database operations | Managed/self-hosted choice documented with topology, access controls, backups, and recovery |
| ULMS-056 | Object storage | File/media storage | Tenant-scoped authorization, signed access, lifecycle, malware/content checks as appropriate, and recovery |
| ULMS-057 | Monitoring | Observability | Metrics, logs, traces, alerting, SLOs, and tenant-safe diagnostic practices defined |
| ULMS-058 | Backups | Data protection | Backup scope, encryption, retention, restore tests, and ownership documented |
| ULMS-059 | Disaster recovery | Resilience | RPO/RTO targets, failover/restore runbooks, dependencies, and regular exercises defined |
| ULMS-060 | MAC | Master Admin Console | Platform-level administration is isolated, privileged, audited, and distinct from tenant administration |
| ULMS-061 | MAD | Master Admin Dashboard | Global operational view is permission-filtered, tenant-safe, and linked to auditable actions |
| ULMS-062 | Cloud & Hosting OS | Hosting control plane | Tenant/resource lifecycle, quotas, policy, billing hooks, and provider abstraction specified |
| ULMS-063 | AI Gateway | AI access layer | Model/provider abstraction, policy enforcement, data controls, quotas, observability, and fallback tested |
| ULMS-064 | Governed agents | Agent runtime and governance | Agents have scoped tools, policy checks, approvals for sensitive actions, budgets, audit, and kill switch |
| ULMS-065 | Marketplace | Marketplace domain | Listings, discovery, entitlement, review, versioning, install/uninstall, and trust controls specified |
| ULMS-066 | Partner platform | Partner lifecycle | Partner identity, agreements, sandbox, credentials, scopes, onboarding, and revocation supported |
| ULMS-067 | Developer platform | Developer lifecycle | App registration, keys, scopes, quotas, sandbox, docs, support, and version policy supported |
| ULMS-068 | Global research and investigation | Research process | Findings cite authoritative sources with dates; assumptions, conflicts, and unresolved questions are labeled |
| ULMS-069 | Fully produce a next-generation LMS | Product delivery | Traceability from requirements through architecture, implementation, tests, deployment, and operational acceptance |

## 3. Cross-cutting acceptance gates

No domain is considered complete until its applicable gates are met:

1. Tenant and resource authorization is enforced server-side and tested against cross-tenant access.
2. APIs and events have versioned contracts, validation, documented errors, and compatibility tests.
3. State-changing workflows have idempotency and explicit consistency/transaction boundaries.
4. Security-sensitive operations are attributable, audited, and observable without leaking secrets or private tenant data.
5. User-facing workflows are accessible, responsive, and usable with keyboard and assistive technology.
6. Offline behavior states what is available, what is queued, how conflicts resolve, and when data is removed.
7. Operational readiness includes alerts, backups, recovery procedures, capacity assumptions, and ownership.
8. Automated actions are bounded by policy, authorization, budgets, and escalation/stop controls.

## 4. Architectural decision rules

- Preserve MongoDB as the native operational database and use a replica set in production where transaction support is required.
- Prefer domain-owned modules and explicit contracts over a single undifferentiated application module.
- Treat tenant identity as verified request context; client-provided tenant identifiers never grant access.
- Use RBAC and ABAC together: roles grant broad capabilities; attributes and resource context constrain them.
- Use REST/OpenAPI for request-response contracts, WebSockets for authorized realtime delivery, and durable events/outbox for asynchronous integration.
- Keep frontend hosting, persistent API hosting, worker hosting, database hosting, and object storage as separately evaluated deployment concerns.
- Treat AI and agent operations as privileged integrations, not as a bypass around normal authorization.
- Do not claim production readiness until threat modeling, performance testing, restore exercises, and operational acceptance are complete.

## 5. Delivery sequence and exit criteria

| Stage | Deliverable | Exit criterion |
|---|---|---|
| 0 | Requirements traceability and research register | Every explicit prompt item has an ID and acceptance evidence |
| 1 | Domain map, tenant model, threat model, architecture decisions | Boundaries, trust zones, data ownership, and major trade-offs reviewed |
| 2 | Repository foundations and CI | Reproducible builds, lint/typecheck/tests, environment handling, and security checks |
| 3 | Identity, tenant lifecycle, RBAC/ABAC, audit | Core isolation and authorization tests pass |
| 4 | Academic core: institutions, organization, terms, courses, enrolment, content | Vertical slice supports a real learner/instructor workflow |
| 5 | Assessment, gradebook, communications, reporting | Core teaching workflow and auditability pass acceptance |
| 6 | Offline/PWA and device integration | Sync/conflict/revocation behavior tested under interrupted connectivity |
| 7 | Integrations, payments, hosting orchestration, developer APIs/SDKs | Provider contracts and failure modes verified |
| 8 | MAC/MAD, AI Gateway, governed agents, marketplace, partner platform | Privileged controls, approvals, audit, and tenant isolation verified |
| 9 | Production hardening and launch | Load/security tests, backups/restores, DR exercise, runbooks, and sign-off complete |

## 6. Research and implementation tracking

Maintain a separate evidence register with: claim/decision, source URL, publisher, publication or update date, access date, applicable ULMS requirement IDs, confidence, conflicts, and decision impact. Prefer official specifications, vendor documentation, standards bodies, and peer-reviewed research; use secondary sources to discover issues, not as the sole basis for security-critical decisions.

Maintain a decision log for choices not fixed by the original prompt, including: tenant deployment model (shared collections vs database-per-tenant or hybrid), identity provider, event transport, job queue, object storage, search, analytics, observability stack, hosting topology, supported locales, data residency, retention, and RPO/RTO. Do not silently assume these are already decided.

## 7. Known scope boundary

The original prompt specifies a broad product vision and technology constraints, but does not define institution-specific academic policies, jurisdictional compliance obligations, launch scale, service-level objectives, budget, provider selections, or detailed acceptance scenarios. These remain explicit discovery/decision items; they must not be fabricated. Where autonomous progress is possible, use documented provisional defaults and mark them as assumptions for review.
