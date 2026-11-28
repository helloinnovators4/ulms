# ULMS Domain Architecture, Tenant Boundaries, and Threat Model

**Status:** Architecture baseline v0.1. Provisional decisions are labeled.  
**Traceability:** Requirements ULMS-001–ULMS-069 in ULMS-Requirements-Traceability-Baseline.md.  
**Terminology:** MAC = Master Admin Console; MAD = Master Admin Dashboard.

## 1. Goals and constraints

ULMS is a multi-tenant, multi-dimensional university platform with modular multi-card/multi-tab interfaces and an ecosystem including MAC, MAD, Cloud & Hosting OS, AI Gateway, governed agents, marketplace, partner platform, and developer platform.

Preserve the stated stack: React/TypeScript/Vite/Tailwind; responsive web and PWA; Node.js/TypeScript/NestJS/Fastify; modular domains; REST/OpenAPI, WebSockets, workers; native MongoDB with production replica set, tenant-scoped collections, transactions, controlled indexes, migrations, and transactional outbox; RBAC/ABAC, tenant isolation, MFA, privileged access, audit, secrets; provider adapters, webhooks, durable events, payments/hosting orchestration, APIs/SDKs; IndexedDB, service workers, durable sync, Device SDK and Local Device Bridge; GitHub/Actions, suitable Vercel frontend workloads, persistent app/worker infrastructure, MongoDB hosting, object storage, monitoring, backups, and disaster recovery.

## 2. Logical architecture

```mermaid
flowchart TB
  subgraph Experience
    Web[React / Vite / Tailwind Web + PWA]
    Specialist[Specialist Workspaces]
    MAC[MAC — Master Admin Console]
    MAD[MAD — Master Admin Dashboard]
    Device[ULMS Device SDK / Local Device Bridge]
  end
  subgraph Entry
    Edge[TLS / Edge Protection]
    API[NestJS + Fastify API]
    WS[Authenticated WebSocket Gateway]
  end
  subgraph Platform
    Identity[Identity, MFA, Tenant Context]
    Authz[RBAC + ABAC Policy]
    Audit[Audit and Privileged Access]
    Events[Outbox, Durable Events, Webhooks]
    Jobs[Background Workers]
    AI[AI Gateway + Governed Agents]
  end
  subgraph Domains
    Org[Institution / Organization / Academic Structure]
    Learning[Courses, Content, Enrolment, Learning]
    Assessment[Assessment, Gradebook, Credentials]
    Services[Student Services, Communications, Reporting]
    Finance[Payments and Reconciliation]
    Hosting[Cloud & Hosting OS]
    Ecosystem[Marketplace, Partner, Developer Platform]
  end
  subgraph Data
    Mongo[MongoDB Replica Set]
    Object[Tenant-scoped Object Storage]
    Local[IndexedDB + Service Worker Cache]
  end
  Web --> Edge
  Specialist --> Edge
  MAC --> Edge
  MAD --> Edge
  Device --> API
  Edge --> API
  Edge --> WS
  API --> Identity
  WS --> Identity
  Identity --> Authz
  API --> Domains
  WS --> Domains
  Domains --> Mongo
  Domains --> Events
  Events --> Jobs
  Jobs --> Domains
  Domains --> Object
  Authz --> Audit
  AI --> Authz
  Web --> Local
```

This is a logical diagram, not a deployment topology. Modules may be deployed together initially while preserving domain ownership and contracts.

## 3. Domain ownership

| Domain | Owns | Must not own |
|---|---|---|
| Tenant & Institution | Tenant lifecycle, institution profile/settings | Platform operator credentials |
| Identity & Membership | Identities, memberships, authentication factors, sessions | Academic records |
| Authorization & Policy | Roles, permissions, ABAC policies, privileged grants | Domain business state |
| Academic Structure | Faculties/schools, departments, programs, terms, cohorts, configurable hierarchy | Authentication credentials |
| Course & Learning | Course shells, sections, content references, activities, progress | Payment provider secrets |
| Enrolment | Registration/enrolment state and eligibility links | Grade calculation rules |
| Assessment & Gradebook | Assessments, submissions, rubrics, marks, grade calculations and approvals | Identity provider state |
| Credentials | Completion evidence, awards, issuance/revocation | Tenant billing |
| Student Services | Advising/case workflows, requests, communications preferences | Global platform control plane |
| Finance & Payments | Tenant billing config, invoices, payment intents, reconciliation/refunds | Raw payment-card data |
| Integration Platform | Provider connections, webhook delivery, adapter contracts | Unbounded domain collection access |
| Reporting & Analytics | Authorized read models and exports | Source-of-truth domain writes |
| Device & Offline Sync | Device registration, sync cursors, mutation envelopes, conflicts | Authorization bypass |
| Cloud & Hosting OS | Resource lifecycle, provisioning plans, quotas, provider adapter state | Uncontrolled academic-record access |
| AI Gateway & Agents | Model routing, policy, tool grants, budgets, run records | Authority to bypass domain APIs |
| Marketplace | Listings, package versions, reviews, entitlements | Uncontrolled code execution |
| Partner & Developer Platform | Partner/app registrations, credentials, scopes, quotas, SDK/API lifecycle | Implicit tenant access |
| MAC — Master Admin Console | Privileged platform control plane: tenant provisioning/lifecycle, platform configuration, security/access policies, integrations, infrastructure, and ecosystem governance | Institution-admin privilege inheritance; unapproved or unaudited high-impact actions |
| MAD — Master Admin Dashboard | Tenant-aware operational visibility: platform health, tenant activity, service performance, resource utilization, financial/operational metrics, alerts, and trends | Cross-tenant disclosure through summaries, drill-downs, exports, logs, or alerts |

**Boundary rule:** domains own their writes. Other domains use explicit APIs, events, or authorized read models rather than directly modifying another domain's collections.

## 4. Tenant and multidimensional model

### Tenant context

Resolve tenant context from authenticated identity, membership, verified host/domain, or an authorized platform selection flow. A client-supplied tenant ID is only a requested scope and must be checked against active membership and grants.

Canonical context includes actor ID, tenant ID, membership ID, active role IDs, verified policy attributes, request/correlation ID, authentication strength/time, and delegation grant ID where applicable. Establish it at a trusted boundary and propagate it to workers/events in integrity-protected envelopes. Never trust tenant scope from an untrusted payload alone.

### Tenant-owned records

Tenant-owned documents require tenant ID, stable identity, audit metadata, and schema version. Conceptual envelope:

```ts
type TenantRecord = {
  _id: string;
  tenantId: string;
  createdAt: Date;
  createdBy: string;
  updatedAt: Date;
  updatedBy: string;
  schemaVersion: number;
};
```

Finalize fields and BSON types per domain. Missing tenant scope is prohibited except in explicitly documented migration/system collections.

### Multidimensional organization

Do not hard-code one hierarchy. Model a tenant-configurable typed hierarchy/graph with validated node types, parent-child rules, effective dates, and scoped memberships. Dimensions may include institution, campus, faculty/school, department, program, cohort, term, course, section, and delivery mode. Tenants need not use every dimension. Policies govern visibility and authority by dimension. Reports must preserve filters and prevent disclosure through small-group aggregates.

### Isolation strategy

**Provisional default:** shared MongoDB deployment with tenant-scoped collections and mandatory tenant predicates, consistent with the brief. This is not a claim that shared collections suit every tenant or jurisdiction. Provide a documented stronger-isolation path (separate database/deployment) for contractual, regulatory, scale, or residency needs.

Controls must cover query/update predicates; tenant-local uniqueness; same-tenant reference validation; aggregation joins; cache/search/object/export/analytics/event/log boundaries; tenant context in workers and scheduled tasks; and time-bounded, purpose-bound, audited platform support. Tenant export/deletion must address retention, legal holds, backup expiry, and downstream providers.

## 5. MongoDB and consistency

- Use native MongoDB and a production replica set.
- Prefer data models that keep tightly coupled atomic state together; use multi-document transactions only when business invariants require them.
- For every transaction, document invariants, collections, contention, retries, and idempotency.
- Commit outbox records atomically with business state; make relays retry-safe and consumers idempotent.
- Use ordered, repeatable migrations and expand/contract sequencing for rolling releases.
- Treat indexes as reviewed assets: owner, purpose, uniqueness, tenant prefix, cardinality, rollout, and query-plan evidence.
- Store large files in object storage; MongoDB stores metadata, access policy, integrity hashes, and lifecycle references.
- Never log secrets or unnecessary sensitive content.

### Implemented repository boundary (implementation phase 01)

The API now has a NestJS-managed MongoDB client lifecycle and a restricted `TenantScopedCollection` wrapper. The wrapper enforces tenant predicates on its supported read/write/delete operations, stamps tenant IDs during insert, rejects tenant-ownership mutation and replacement updates, and does not expose aggregation, bulk, or raw collection methods. The database service keeps its raw `Db` handle private. The health endpoint separates process liveness from MongoDB readiness; readiness performs a live ping, and production startup requires `MONGODB_URI`. CI passed in [run 46176316155](https://github.com/helloinnovators4/ulms/actions/runs/46176316155).

**Important limitation:** the follow-on identity phase now adds configurable OIDC JWT verification and a `TenantContextGuard` that checks active membership after the verified JWT subject requests a tenant through `X-Tenant-ID`. The provider is not selected/configured, the guards are not globally applied or attached to tenant routes, and RBAC/ABAC is not implemented. The code and repository checks passed in [CI run 46177603189](https://github.com/helloinnovators4/ulms/actions/runs/46177603189). Phase 04 replaces the string argument with a request-scoped TenantRequestContext established only after verified identity and active membership. The membership lookup is a dedicated read-only pre-context query constrained by actor, tenant, and ACTIVE status. The wrapper and guards remain security primitives, not complete tenant isolation. Do not expose tenant-owned routes until provider integration, deny-by-default authorization, and trusted context propagation are implemented. Aggregation, bulk operations, migrations, worker execution, caches, object storage, exports, and analytics need separate tenant controls before use.

## 6. Threat model

### Assets
Academic records, identities/sessions, grades/submissions, financial records, private files, platform/hosting credentials, provider secrets, agent grants, device credentials, audit evidence, backups, and control-plane state.

### Trust boundaries
1. Browser/PWA/local device ↔ public API.
2. Tenant actor ↔ tenant data.
3. Tenant administrator ↔ platform operator.
4. API ↔ worker/event transport.
5. ULMS ↔ third-party providers/webhooks.
6. Agent/model provider ↔ ULMS tools/data.
7. Local Device Bridge ↔ devices/local network.
8. Runtime ↔ database, object storage, secrets, deployment control plane.
9. Production ↔ backups/DR environment.

| Threat | Main controls | Verification |
|---|---|---|
| Cross-tenant object access | Verified tenant context, service authorization, tenant-aware repositories | Negative tests for CRUD, nested resources, exports, admin paths |
| Missing tenant filter in query/aggregation | Scoped repository patterns, code review/static checks | Test queries, joins/lookups, bulk operations |
| Privilege escalation/role confusion | RBAC + ABAC, least privilege, separation of duties, MFA | Permission matrix and adversarial tests |
| Compromised operator or MAC/MAD misuse | Separate privileged sessions, JIT grants, approvals, reason codes, audit | Privileged workflow exercise |
| Session/recovery/MFA bypass | Secure lifecycle, MFA, recovery controls, rate limits, anomaly signals | Auth, recovery, revocation, fixation tests |
| Webhook forgery/replay | Signature verification, replay window, idempotency | Forged, replayed, delayed, duplicate tests |
| Lost/duplicate event or job | Outbox, idempotent consumers, retries, dead-letter policy | Crash injection across commit/publish/consume |
| Offline conflict or stale authorization | Mutation envelope, server reauthorization, conflict rules, revocation | Concurrent edits, revoked user/device, tenant switch |
| Local device compromise | Pairing, capability limits, signed updates, local trust boundary | Malicious/unpaired device tests |
| Agent prompt injection/excess authority | Untrusted-content handling, tool allowlists, scoped grants, confirmation, budgets, kill switch | Red-team exfiltration and unauthorized-write scenarios |
| Provider secret leak | Secret manager, scoped credentials, rotation, redaction | Secret scans, log inspection, rotation drills |
| Malicious marketplace extension | Signed/versioned packages, sandbox, capability grants, review/revoke | Isolation and malicious package simulation |
| Payment duplication/fraud | Provider idempotency, signed callbacks, reconciliation, financial audit | Duplicate callback, timeout, refund tests |
| File leakage/malicious upload | Tenant-scoped access, signed URLs, scanning/content controls | Cross-tenant, expired URL, MIME/malware tests |
| Data loss/ransomware/migration damage | Backups, least privilege, restore/DR exercises | Timed restore against declared RPO/RTO |
| Availability exhaustion/noisy tenant | Quotas, rate limits, isolation, backpressure, monitoring | Load/abuse and fairness tests |
| Analytics/log leakage | Data minimization, redaction, aggregation thresholds | Data-flow review and synthetic leakage tests |
| Supply-chain compromise | Dependency review, CI least privilege, artifact provenance, protected releases | Workflow/dependency checks and credential recovery drill |

### Security invariants

- Deny by default; authorize every server operation and resource access.
- Hiding a UI control is not a security control.
- Client-claimed tenant IDs, roles, or attributes are not authoritative.
- Platform support is exceptional, explicitly granted, and audited.
- Agents, workers, integrations, and devices have separate identities and scoped permissions.
- Sensitive changes have actor, reason/context, correlation ID, and audit outcome.
- Logs/telemetry must not become a secondary store of sensitive tenant content.
- Offline writes remain untrusted until server-side reauthorization and validation.

## 7. Interface architecture

Provide role/task-oriented workspaces for learners, instructors, academic administrators, tenant administrators, finance/service operators, partner/developer users, and platform operators. The exact role catalogue is tenant-configurable, not a universal policy.

Cards are independently permissioned, configurable, accessible, and testable modules. Tabs support direct links, keyboard operation, focus management, loading/error/empty states, and permission-aware content. MAC and MAD are separate privileged product surfaces. Specialist interfaces may include gradebook, assessment authoring, enrolment processing, finance/reconciliation, integration configuration, hosting provisioning, privileged support, and agent oversight.

Target WCAG 2.2 AA as a project objective, subject to validation against applicable law and procurement. Include keyboard-only flows, accessible tab semantics, non-color status, reduced motion, responsive layouts, and screen-reader review.

## 8. API, event, and worker contracts

REST is versioned and described by OpenAPI; validate inputs/outputs at boundaries. WebSocket subscriptions are authorized by tenant/resource/action and revalidated after role changes and reconnect. Durable event envelopes include event ID, type/version, tenant scope where applicable, actor/service identity, timestamp, correlation/causation IDs, and payload schema. Avoid secrets and unnecessary personal data in event metadata. Workers validate envelopes and share API authorization rules. Webhooks are authenticated, replay-safe, observable, and bounded in retry. SDKs are contract-tested against OpenAPI and have compatibility/deprecation policy.

## 9. Deployment and operations boundaries

Even if initially deployed as a modular monolith, separate concerns: suitable frontend/PWA workloads; persistent API/WebSocket runtime; independent durable workers; MongoDB replica set; tenant-scoped object storage; least-privilege GitHub Actions; separated environments and release permissions; monitoring for service health, latency/errors, queue lag, database health, tenant fairness, audit integrity, and security signals.

No provider, region, compliance regime, RPO/RTO, or scale target is selected here. Record these as decisions, not assumptions.

## 10. Decision log

| Decision | Provisional position | Finalize when |
|---|---|---|
| Deployment architecture | Modular monolith first; preserve domain boundaries and separate worker processes | Team, throughput, operational capability known |
| Tenant storage | Shared scoped collections by default; stronger isolation option | Tenant contracts, residency, scale assessed |
| Academic hierarchy | Tenant-configurable typed graph/hierarchy | Institution examples/reporting validated |
| Identity provider | Unselected; standards-based integration and MFA required | Federation and lifecycle needs known |
| Event transport | Outbox required; transport unselected | Durability and operating model compared |
| Job queue | Unselected; durable retry/idempotency/dead-letter required | Hosting and throughput designed |
| Search/analytics | Unselected; tenant/row/field controls mandatory | Query and governance needs known |
| Object storage | Provider unselected; tenant access/lifecycle required | Residency, cost, recovery assessed |
| AI providers | Provider-neutral gateway | Data-processing and model-risk review |
| Region/residency | Unselected | Legal, institutional, partner requirements |
| RPO/RTO/SLO | Unselected | Before production readiness |
| Compliance | Jurisdictions not specified | Legal/privacy/security discovery |

## 11. Architecture exit checklist

- [ ] Every requirement maps to domain/service, data boundary, API/event, interface, security control, test, and milestone.
- [ ] Tenant context and cross-tenant negative tests exist before tenant data is exposed.
- [ ] Domain ownership and cross-domain contracts are approved.
- [ ] Threats have owners, severity, mitigation, and verification evidence.
- [ ] Identity, privileged access, audit, secrets, and incident response are reviewed.
- [ ] MongoDB transaction, migration, index, outbox, backup, and restore designs are validated.
- [ ] Offline sync, conflict, revocation, and device trust boundaries are specified.
- [ ] AI, marketplace, payments, webhooks, and hosting actions have scoped permissions and abuse controls.
- [ ] API/event schemas and compatibility policy are versioned.
- [ ] Operational targets and unresolved provider/compliance decisions are recorded.

## 12. Research validation

This is an architecture synthesis, not legal compliance advice or a vendor-specific deployment prescription. Before production, validate against current official MongoDB replica-set/transaction docs, NestJS/Fastify compatibility, OpenAPI, OWASP API Security, NIST identity/access-control guidance, WCAG, and selected provider documentation. Record URLs, versions, access dates, requirement IDs, and decision impact in a research register.


### Implemented authorization foundation (phase 03)

The API now includes a default-empty policy source and deny-by-default authorization evaluator. A decision requires an explicit matching ALLOW rule; any matching DENY rule overrides. Role intersections and resource/subject/context attribute predicates are supported. An opt-in NestJS guard requires verified identity, active membership context, a server-supplied resource descriptor, and exact tenant agreement. No institutional role/permission grants are seeded or inferred. The guard is registered but not global and no tenant route is enabled. The policy source is not a persistent or governed policy store. Trusted request-scoped tenant context propagation and removal of string-based repository construction remain outstanding. Do not enable tenant routes until policy governance, trusted context, route resource loading, and end-to-end isolation tests are complete.


### Implemented trusted request-scoped tenant context (phase 04)

The API now has a request-scoped TenantRequestContext containing the verified actor, tenant, membership, and immutable role IDs. TenantContextGuard clears stale context and establishes it only after active membership verification. MongoDatabaseService.tenantCollection requires this context object and cannot be constructed from an arbitrary tenant-ID string. The sole pre-context membership lookup is a dedicated read-only query constrained by verified actor, requested tenant, and ACTIVE status, with duplicate candidates denied. AuthorizationGuard compares request snapshots and resource tenant against the same context. No tenant routes are enabled; Phase 03's policy provider remains empty and denies all protected actions. CI verification for Phase 04 is pending; live provider/database, concurrent request-scope, and route-level integration tests remain outstanding.


### Implemented tenant-membership schema and migration foundation (phase 05)

The database now includes an explicit versioned migration runner and a tenant-membership migration (`202611280001`). It creates or upgrades `tenant_memberships` with strict MongoDB JSON Schema validation, preflights existing records before enforcing the validator, rejects duplicate active memberships and tenant-local membership identifiers, and creates tenant/actor/status lookup and unique indexes. Migration history is recorded only after successful application. Run `pnpm db:migrate` explicitly; API startup does not mutate database schema. This is the first domain-specific migration only, not a complete migration/index governance system. No live MongoDB replica-set migration test or production backup/restore rehearsal has yet been completed.


## Implemented tenant audit evidence foundation (phase 06)

The repository now contains a tenant-scoped audit append foundation. Events derive actor, tenant, and membership from the verified request context; IDs and timestamps are server-generated; event fields are bounded; and MongoDB persistence exposes only an attribution-checked insert operation. Migration `202611280002` adds strict schema validation and tenant/time indexes. A canonical SHA-256 digest can detect event changes when verified.

This is not a claim of immutable or complete audit. The digest is unkeyed and can be recomputed by an actor able to rewrite the database. Application-level insert-only APIs do not enforce MongoDB update/remove denial. Runtime DB privilege separation, automatic instrumentation of high-risk actions, platform/MAC/MAD audit, read/export/access logging, retention/legal hold, external WORM/HMAC/hash-chain evidence, and transactional outbox coupling remain outstanding. No tenant routes are enabled.


## Platform audit boundary extension — Phase 09

Failed tenant membership selection occurs after OIDC verification but before trusted tenant context establishment. It is recorded in `platform_audit_events`, not `tenant_audit_events`. Only the verified actor, bounded reason code, server-generated event ID/time, and server-generated request correlation ID are retained. The caller-controlled tenant selector and tenant/membership identifiers are excluded, and client-facing denial responses do not reveal tenant or membership existence. Lookup infrastructure failure is distinct and returns service unavailable. Evidence persistence is synchronous and fail-closed. Fastify client-supplied request-ID headers are disabled. The MongoDB append boundary verifies canonical tenant/platform event digests before insert; the digest remains unkeyed SHA-256 and cannot resist an administrator who can rewrite both event and digest. This extension does not implement MAC/MAD privileged actions, audit reads/exports, retention/legal hold, external WORM evidence, or database role enforcement.
