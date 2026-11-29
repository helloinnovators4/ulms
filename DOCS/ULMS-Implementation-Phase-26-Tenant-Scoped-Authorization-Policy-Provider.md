# Implementation Phase 26 — Tenant-Scoped Authorization Policy Provider

**Status:** IMPLEMENTED FOUNDATION — MERGED INTO MAIN  
**Date:** 2026-11-29  
**Dependency:** Phase 25 verified tenant membership, request-scoped tenant context, deny-by-default policy evaluation and read-only MAC demo-fixture consumer.  
**Merge evidence:** PR [#36](https://github.com/helloinnovators4/ulms/pull/36), merge commit `8975b44475bcc7ab8218b443bef3f2f3dba30acc`; CI run [46265708543](https://github.com/helloinnovators4/ulms/actions/runs/46265708543) passed dependency installation, docs:check, lint, typecheck, tests and build.

## Objective

Replace the permanently empty authorization policy source with a read-only, tenant-scoped MongoDB policy provider while preserving deny-by-default behavior. The policy provider is an authorization data source, not a policy administration interface; no tenant or platform user receives policy-write capability in this phase.

## Delivered implementation

1. Adds tenant_authorization_policies, a dedicated collection with strict MongoDB JSON Schema validation. Each policy is explicitly scoped to one tenant and includes a bounded identifier, ALLOW/DENY effect, action, resource type, ACTIVE/DISABLED state and effective validity window.
2. Adds tenant/action/resource/effective-window filtering in the database boundary. A policy query uses the verified tenant context supplied by the authorization decision; callers cannot provide an independent tenant selector.
3. Limits policy retrieval to 100 records and projects only fields consumed by the evaluator. The unique (tenantId, id) index prevents duplicate policy identifiers within a tenant.
4. Wires AuthorizationPolicySource to the MongoDB-backed read provider. Missing database configuration yields no grants; provider exceptions continue to be caught by the authorization service and deny the request.
5. Registers migration 202611290009 in the ordered schema migration runner.
6. Adds focused provider and migration tests. Existing deny-overrides, cross-tenant rejection, role matching, attribute-condition checks and provider-failure denial remain authoritative.

## Security and operational boundaries

- Policies are read only. This phase does not add policy creation, modification, approval or deletion routes.
- A tenant policy cannot be loaded for a different tenant because the database query binds to input.context.tenantId, and the authorization service already rejects mismatched context/resource tenant IDs before provider access.
- Only ACTIVE policies whose validFrom is at or before the query time and whose validUntil is after it are considered.
- ALLOW and DENY rules are both returned to the existing evaluator; any matching DENY overrides every matching ALLOW.
- No policy is synthesized when the collection is empty or the database is unavailable.
- The migration creates a strict collection when absent; an existing collection without strict validation is rejected rather than silently weakened.
- Live MongoDB integration, policy provisioning through an independently approved operational process, identity-provider acceptance and production readiness are not claimed.

## Acceptance and verification

- Added provider tests for trusted tenant/action/resource binding and missing-provider deny behavior.
- Added migration tests for strict validator creation, indexes and rejection of non-strict pre-existing collections.
- Full repository CI passed on PR #36: dependency installation, docs:check, lint, typecheck, tests and build (run [46265708543](https://github.com/helloinnovators4/ulms/actions/runs/46265708543)).
- Live MongoDB migration and tenant-isolation acceptance remain separate gates.

## Explicit non-deliverables

This phase does not deliver policy administration UI/API, trusted resource loaders for every domain, full MAC tenant/platform administration, MAD operational dashboard, tenant provisioning/lifecycle workflows, fixture materialization, live IdP/MongoDB acceptance or production deployment. DOC-049, DOC-050 and DOC-070 remain FOUNDATION ONLY; no functional module is counted complete.
