# Implementation Phase 34 — Trusted Institutional Resource Target Loading

**Status:** IMPLEMENTED FOUNDATION — MERGED INTO MAIN  
**Date:** 2026-11-29  
**Dependency:** Phase 26 tenant-scoped deny-by-default policy provider, Phase 29 trusted membership target loading, and Phase 33 verified-context-bound tenant collection boundary.  
**Migration:** `202611290011`  \n**Merge evidence:** PR [#80](https://github.com/helloinnovators4/ulms/pull/80), merge commit `18b8d12dfa17eddd5e8f7e0aed8e76f0bc8a4b0f`; CI run [46286979543](https://github.com/helloinnovators4/ulms/actions/runs/46286979543) passed dependency installation, docs:check, lint, typecheck, API/web tests and production build.

## Objective

Add a read-only authorization target boundary for institutional resources. Callers provide only a resource UUID; the tenant, resource type, lifecycle status and policy attributes are derived from the established request context and the persisted tenant-owned resource registry.

## Delivered implementation

1. Adds a strict `tenant_resource_registry` collection with tenant-local unique resource IDs and bounded lookup indexes.
2. Restricts resource types to institution, campus, faculty, department, program, academic year, term, course, course offering and enrolment.
3. Restricts policy-visible attributes to a fixed allowlist; arbitrary properties are rejected by MongoDB schema validation and runtime validation.
4. Adds an explicit migration version `202611290011`; an existing collection with a weaker or different validator is rejected rather than silently accepted.
5. Adds a read-only MongoDB lookup that requires `TenantRequestContext` and uses the Phase 33 tenant-scoped collection wrapper.
6. Adds `loadInstitutionalResourceTarget()`, which validates the UUID, requires established context, loads only an ACTIVE resource in that tenant, validates persisted shape and returns a policy target with server-derived tenant/resource attributes.
7. Adds migration, loader and repository tests for tenant scoping, inactive/missing resources, malformed identifiers, unverified context and malformed persisted attributes.

## Security and data boundaries

- No caller-supplied tenant ID, actor ID, resource type or authorization attributes are accepted.
- Resource IDs are tenant-local; the database lookup always composes the verified tenant predicate.
- Only ACTIVE registry records can become authorization targets.
- The registry is metadata-only and is not a student/course/enrolment business store.
- No institutional write routes, CRUD workflows, fixture materialization or cross-tenant lookup are introduced.
- MAC remains the sole authority for approved synthetic demo-data lifecycle operations; tenant demo-fixture consumption remains read-only, policy-gated and isolated from institutional collections.
- No production demo-data seeding is introduced.

## Verification and acceptance boundary

PR #80 CI run [46286979543](https://github.com/helloinnovators4/ulms/actions/runs/46286979543) passed dependency installation, `docs:check`, lint, typecheck, API/web tests and production build on the final PR head. Live MongoDB migration/validator behavior, database role privileges, production IdP/MFA, tenant policy provisioning and end-to-end institutional workflows remain separate acceptance gates.

## Module accounting

This is an enabling authorization foundation, not a delivered functional module. DOC-049, DOC-050, DOC-070 and DOC-071 remain FOUNDATION ONLY. The catalogue remains 32 specified, 0 complete, 4 foundation-only, 28 not started and 32 outstanding.
