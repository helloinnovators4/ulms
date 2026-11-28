# Implementation Phase 03 — Deny-by-Default Authorization Foundation

**Status:** Implemented; GitHub Actions CI passed on commit `883769ea95ed5587040ee63c05583fb70536899c` in [run 46183053713](https://github.com/helloinnovators4/ulms/actions/runs/46183053713) (install, docs:check, lint, typecheck, tests, build). This phase provides an authorization engine and opt-in NestJS guard. It does not define or grant institution-specific roles or permissions.

## 1. Delivered

- Typed authorization contract for actor, active membership, role identifiers, tenant context, resource identity/attributes, action, and policy rules.
- Provider-neutral policy source whose default implementation returns no rules and therefore grants no access.
- Deny-by-default evaluation: a grant requires an explicit matching ALLOW rule.
- Deny-overrides semantics: any matching DENY rule defeats all matching ALLOW rules.
- Role-intersection predicates and resource/subject/context attribute conditions for ABAC decisions.
- Restricted condition paths to known roots and own-properties; prototype-related path segments are rejected.
- Opt-in NestJS AuthorizationGuard and @RequirePermission(action, resourceType) metadata decorator.
- Guard requires verified JWT subject, active membership context, a server-supplied resource descriptor, and exact tenant agreement between request and resource.
- Registered policy source, authorization service, and guard in NestJS without globally enabling the guard or attaching it to routes.
- Unit tests for default denial, unknown action/resource denial, role mismatch, resource conditions, deny-overrides, cross-tenant mismatch, provider failure, unsafe attribute paths, missing metadata, and missing/mismatched resource context.

## 2. Policy contract and institutional decisions

A policy rule has a stable ID, effect (ALLOW or DENY), action, resource type, optional role IDs, and optional attribute conditions. Supported condition operators are exact equality, membership in a literal set, and existence. The evaluator does not infer privileges from role names, JWT claims, UI state, or membership presence.

No institutional role catalogue, permission matrix, privilege hierarchy, MAC/MAD grant, delegated authority, or separation-of-duties matrix is created in this phase. Those must be sourced from approved canonical ULMS requirements and institutional governance. Until an approved policy provider is implemented and populated, the default provider returns no policies and every protected action is denied.

The default policy source is an explicit extension point, not a persistent policy store. Policy administration, schema/versioning, approval workflows, cache invalidation, audit persistence, and policy simulation remain separate work.

## 3. Resource-level enforcement contract

A route using @RequirePermission must have an upstream server-side resource loader that populates request.authorizationResource from the authoritative tenant-scoped repository. It must not be copied from request body/query parameters. The descriptor includes tenant ID, resource type, stable resource ID, and approved attributes. The guard checks resource type and tenant before policy evaluation.

The guard is deliberately opt-in and no tenant-owned route is enabled by this phase. Do not add a route annotation until the resource loader, trusted tenant-context propagation, policy source, and negative tests for that route are reviewed.

## 4. Verification and limitations

CI run 46183053713 passed dependency installation, docs:check, lint, typecheck, tests, and build. Unit tests exercise policy decisions with mocked policy sources. They do not establish correctness of a production policy store, resource loader, MongoDB integration, OIDC provider integration, or end-to-end route ordering. No institutional grants are seeded. No global authorization guard is enabled. This phase is not production readiness.

## 5. Required next work

1. Complete trusted request-scoped tenant context propagation into all tenant-owned repository factories; eliminate arbitrary tenant-ID strings from domain repository construction.
2. Define and approve the institutional role/permission catalogue and MAC/MAD privileged-access and separation-of-duties rules from canonical requirements.
3. Implement versioned persistent policy storage, administrative approval/audit, cache invalidation, and policy decision observability.
4. Add route-level resource loaders and integration tests proving guard order and tenant isolation.
5. Add adversarial cross-tenant, privilege escalation, delegation, revocation, and concurrent policy-change tests before enabling tenant routes.


## Follow-on implementation — Phase 04 trusted request-scoped tenant context

Phase 04 replaces arbitrary tenant-ID strings in `MongoDatabaseService.tenantCollection` with a NestJS request-scoped `TenantRequestContext` established only after OIDC identity and active membership verification. The membership-selection path is a dedicated read-only query constrained by verified actor, requested tenant, and ACTIVE status; it is not a generic repository factory. The authorization guard now checks the same context against request snapshots and resource tenant. No tenant routes are enabled. See [Phase 04 implementation record](ULMS-Implementation-Phase-04-Trusted-Request-Scoped-Tenant-Context.md). CI verification for Phase 04 is pending.
