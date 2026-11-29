# Implementation Phase 12 — Effective MongoDB Audit Privilege Verification

**Status:** Verification tooling implemented; GitHub Actions [run 46218813546](https://github.com/helloinnovators4/ulms/actions/runs/46218813546) passed install, docs:check, lint, typecheck, tests, and build on final implementation commit `fbb6a68716d84038786f747f73f35e4b5ce2d9cf`. Live MongoDB execution remains pending.
**Requirement alignment:** Partial CL-008 and CL-026; supports SUPP-DOC-095, SUPP-DOC-100, and SUPP-DOC-117.
**Prerequisites:** Phase 09 migration reconciliation and Phase 10 runtime/migration connection separation.

## 1. Control objective

Application code that exposes only insert methods is not a database security boundary. MongoDB effective privileges can be inherited from built-in or custom roles, database-wide grants, wildcard resources, or multiple authenticated principals. The runtime identity must be able to append tenant and platform audit evidence but must not be able to update or remove either audit collection.

## 2. Implemented verifier

Run:

```sh
pnpm db:verify-audit-privileges
```

The command connects separately with `MONGODB_URI` and `MONGODB_MIGRATION_URI`, reads `connectionStatus` with `showPrivileges: true`, and evaluates the runtime connection's effective authenticated-user privileges for the configured database.

It fails closed when:
- Either connection string is missing or cannot connect.
- The connections authenticate as the same database principal.
- MongoDB does not return effective runtime privileges.
- Runtime lacks `insert` on `tenant_audit_events` or `platform_audit_events`.
- Any effective privilege grants `update` or `remove` on either audit collection, including database-wide, all-database, any-resource, or wildcard-action grants.

The policy evaluator has unit coverage for collection-scoped grants, inherited broad grants, wildcard actions, unrelated resources, missing insert access, and principal identity comparison. The verifier does not print credentials or authenticated usernames.

## 3. Operational procedure

1. Provision genuinely separate runtime and migration MongoDB principals through the approved infrastructure process.
2. Grant the runtime principal only the reviewed application actions; audit collections require `insert` but must not inherit `update` or `remove`.
3. Keep migration credentials outside API runtime workloads and limit their use to approved migration windows.
4. Run the verifier from the same network, secret scope, and deployment identity used by the API.
5. Retain the verifier output, deployment identity, role definitions, change approval, timestamp, and target environment as release evidence.
6. Repeat after role, inherited-role, user, cluster, or deployment-secret changes.

## 4. Scope limits and fail-closed interpretation

This tool verifies effective privileges visible to the authenticated runtime connection. It does not provision roles, prove migration-role least privilege, inspect external secret-manager policy, verify every production network path, or establish tamper resistance against database administrators. It is an operational acceptance command and is not run automatically by ordinary CI because CI has no production database credentials.

A passing unit test proves only the policy evaluator. A successful live command is required before CL-026 can be considered verified for a specific environment. CL-026 remains IN PROGRESS; CL-008 remains BLOCKED. No production-readiness claim is made.
