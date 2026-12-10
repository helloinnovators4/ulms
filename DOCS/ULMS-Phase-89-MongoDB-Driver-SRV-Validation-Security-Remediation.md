# Phase 89 — MongoDB Node.js Driver SRV Validation Security Remediation

## Status

**Merged** through PR [#236](https://github.com/helloinnovators4/ulms/pull/236) as `fd6f65faeaf7b1a08624ef80d6f3c629af2ff3ba`. Exact-head PR and push CI passed, and post-merge main CI run [48609951914](https://github.com/helloinnovators4/ulms/actions/runs/48609951914) completed successfully. Production acceptance still requires inspection of the installed driver and Node.js runtime in every deployed environment; source merge does not prove deployment remediation.

## Security finding

GitHub-reviewed advisory GHSA-qmhq-mh7j-xr7c / CVE-2026-126837 identifies a critical flaw in MongoDB Node.js driver versions >=3.3.3 and <7.8.0. A crafted DNS SRV target can bypass the driver's parent-domain validation and redirect database traffic to an attacker-controlled host. The vendor fixed this in driver 7.8.0.

The original ULMS repository resolved `mongodb@6.22.0` from its `^6.17.0` API dependency and was therefore within the affected range. A grouped dependency update to 6.22.0 is not a remediation for this critical finding.

## Remediation in this change

- Pin `apps/api` to MongoDB Node.js driver `7.10.0`, which is beyond the fixed release and includes later 7.9 security fixes.
- Update the pnpm v9 lockfile with the matching BSON 7.3.4 and MongoDB connection-string URL 7.0.2 dependency graph.
- Raise the root and API Node.js engine baseline to `>=20.19.0`, matching the driver runtime requirement.
- Inject the Node.js `os` runtime adapter into `MongoClient` explicitly. MongoDB driver 7.6+ can otherwise emit a misleading missing `client.driver` metadata error in Jest's CommonJS runtime, preventing replica-set tests from connecting.
- Preserve the existing MongoDB replica-set test topology and transaction/audit acceptance tests.

## Acceptance gates

1. Frozen-lockfile install succeeds.
2. API and workspace lint/typecheck/build pass.
3. Full API tests pass, including the three-member MongoDB replica-set audit rollback test.
4. CodeQL, Dependency Review and repository governance pass on the exact PR head.
5. Post-merge main workflows pass.
6. Before production acceptance, inspect the installed driver version in each deployed environment and verify the actual Node.js runtime meets the engine requirement.

## Explicit non-claims

This change does not execute a production deployment, rotate production secrets, prove every deployment has been upgraded, or close the broader MongoDB production-readiness gaps. Keep deployment verification separate from source-code merge acceptance.

## References

- GitHub Security Advisory: https://github.com/advisories/GHSA-qmhq-mh7j-xr7c
- MongoDB Node.js Driver upgrade guide: https://www.mongodb.com/docs/drivers/node/current/reference/upgrade/
- MongoDB Node.js Driver release notes: https://github.com/mongodb/node-mongodb-native/releases
