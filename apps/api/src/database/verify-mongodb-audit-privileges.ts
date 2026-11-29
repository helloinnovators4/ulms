import { MongoClient, Document } from 'mongodb';
import { resolveMongoDatabaseName, resolveMongoMigrationUri } from './mongo-database-config';
import {
  hasDistinctAuthenticatedPrincipals,
  inspectAuditPrivileges,
  MongoAuthenticatedUser,
  MongoPrivilege,
} from './mongo-audit-privilege-policy';

interface ConnectionSecurityStatus {
  authInfo?: {
    authenticatedUsers?: MongoAuthenticatedUser[];
    authenticatedUserPrivileges?: MongoPrivilege[];
  };
}

async function readSecurityStatus(client: MongoClient): Promise<ConnectionSecurityStatus> {
  const result = await client.db('admin').command({
    connectionStatus: 1,
    showPrivileges: true,
  } as Document);
  return result as ConnectionSecurityStatus;
}

async function verify(): Promise<void> {
  const runtimeUri = process.env.MONGODB_URI?.trim();
  if (!runtimeUri) throw new Error('MONGODB_URI is required for privilege verification');

  const migrationUri = resolveMongoMigrationUri(process.env.MONGODB_MIGRATION_URI);
  const databaseName = resolveMongoDatabaseName(runtimeUri, process.env.MONGODB_DATABASE);
  const migrationDatabaseName = resolveMongoDatabaseName(migrationUri, process.env.MONGODB_DATABASE);
  if (databaseName !== migrationDatabaseName) {
    throw new Error('Runtime and migration connections must target the same configured database');
  }
  const runtimeClient = new MongoClient(runtimeUri, {
    appName: 'ulms-audit-privilege-verifier-runtime',
    serverSelectionTimeoutMS: 5000,
  });
  const migrationClient = new MongoClient(migrationUri, {
    appName: 'ulms-audit-privilege-verifier-migration',
    serverSelectionTimeoutMS: 5000,
  });

  try {
    await Promise.all([runtimeClient.connect(), migrationClient.connect()]);
    const [runtimeStatus, migrationStatus] = await Promise.all([
      readSecurityStatus(runtimeClient),
      readSecurityStatus(migrationClient),
    ]);
    const runtimeUsers = runtimeStatus.authInfo?.authenticatedUsers ?? [];
    const migrationUsers = migrationStatus.authInfo?.authenticatedUsers ?? [];
    const runtimePrivileges = runtimeStatus.authInfo?.authenticatedUserPrivileges;

    if (!hasDistinctAuthenticatedPrincipals(runtimeUsers, migrationUsers)) {
      throw new Error('Runtime and migration connections must authenticate as distinct MongoDB principals');
    }
    if (!Array.isArray(runtimePrivileges)) {
      throw new Error('MongoDB did not return effective runtime privileges; grant visibility is required for verification');
    }

    const checks = inspectAuditPrivileges(runtimePrivileges, databaseName);
    const failures: string[] = [];
    for (const check of checks) {
      if (!check.insertAllowed) failures.push(`${check.collection}: runtime insert privilege is missing`);
      for (const action of check.forbiddenActions) {
        failures.push(`${check.collection}: runtime unexpectedly has ${action} privilege`);
      }
    }
    if (failures.length > 0) {
      throw new Error(failures.join('; '));
    }

    process.stdout.write(
      'PASS: runtime and migration connections use distinct authenticated principals. ' +
      'Runtime can insert audit evidence and has no effective update/remove privilege on either audit collection.\n',
    );
  } finally {
    await Promise.all([
      runtimeClient.close().catch(() => undefined),
      migrationClient.close().catch(() => undefined),
    ]);
  }
}

void verify().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : 'Unknown verification failure';
  process.stderr.write(`FAIL: MongoDB audit privilege verification: ${message}\n`);
  process.exitCode = 1;
});
