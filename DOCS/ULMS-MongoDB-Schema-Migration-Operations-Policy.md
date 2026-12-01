# ULMS MongoDB Schema Migration Operations Policy

**Status:** Implemented in the migration CLI; production acceptance pending  
**Applies to:** `pnpm db:migrate` / `apps/api` schema migration runner  
**Database:** The database resolved from `MONGODB_MIGRATION_URI` and `MONGODB_DATABASE`

## Mandatory execution rule

Run schema migrations through the repository's `pnpm db:migrate` entrypoint only. The CLI obtains a database-wide singleton record in `schema_migration_locks` before invoking the ordered migration registry. MongoDB's unique `_id` index arbitrates concurrent attempts. The lock insert and owner-scoped delete request majority write concern.

A runner that cannot acquire the lock must stop before applying any migration. Do not bypass the lock by invoking `runSchemaMigrations` from another production script, shell, worker, or deployment hook. Deployment orchestration should still schedule one migration job per target database; the database lock is a second line of defense, not a reason to launch redundant jobs.

## Lock lifecycle and failure behavior

- Lock identifier: the fixed MongoDB ObjectId `000000000000000000000001`.
- Collection: `schema_migration_locks`.
- Owner: cryptographically random process token generated for each CLI invocation.
- Acquisition: insert the singleton record with majority write concern.
- Release: delete only the record matching both the singleton identifier and this process's owner token, with majority write concern.
- Duplicate-key acquisition: fail closed; do not run migrations.
- Failed migration: attempt owner-scoped release and propagate the migration failure when release succeeds. If release itself fails, surface the release failure and leave the lock for operator inspection.
- Unconfirmed release: fail the command and require operator inspection.
- No TTL, lease expiry, heartbeat takeover, or automatic stale-lock deletion is configured.

The lock has no TTL by design. An expiring lease can permit a second process to begin while a paused first process is still executing. A hard process termination may leave a persistent lock. This intentionally trades automatic recovery for protection against unsafe overlapping migrations.

## Operator recovery for an abandoned lock

1. Stop new deployment/migration attempts for the affected database.
2. Verify at the process, container, orchestration, and MongoDB operation levels that the original migration process is terminated and no migration operation remains in flight.
3. Identify the exact database and inspect the lock document, including owner and acquisition timestamp.
4. Obtain the normal production change approval and record the incident/change reference.
5. Only after steps 1–4, remove the exact singleton record using the approved database administration identity. Do not remove unrelated lock records.

Example inspection (read-only):

```javascript
db.schema_migration_locks.find(
  { _id: ObjectId("000000000000000000000001") },
  { _id: 1, owner: 1, acquiredAt: 1 }
)
```

Example deletion (restricted to an approved recovery after the checks above):

```javascript
db.schema_migration_locks.deleteOne({
  _id: ObjectId("000000000000000000000001"),
  owner: "<verified-abandoned-owner-token>"
})
```

Never automate the deletion based only on age. Preserve the inspected owner token and recovery evidence in the operational audit trail.

## Required privileges and acceptance

The migration database identity must be able to create/use `schema_migration_locks`, insert the singleton record, and delete only its owned record, in addition to the privileges required by individual migrations. Validate least privilege rather than granting broad database administration.

Before production approval, demonstrate:
- concurrent CLI attempts against one replica-set database: exactly one acquires the lock and the other exits before migration execution;
- majority write behavior during primary failover;
- least-privilege role compatibility for lock collection creation, insert, and delete;
- process termination while holding the lock and the documented manual recovery procedure;
- release after successful and failed migration execution;
- no production entrypoint bypasses the lock.

Unit tests are necessary but insufficient for these deployment and replica-set acceptance checks. Production readiness must not be inferred from CI alone.
